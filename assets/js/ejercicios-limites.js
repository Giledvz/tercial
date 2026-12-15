/*
 * ejercicios-limites.js — generadores de la semana 21 (Matemáticas): los límites. Sustituir con los teoremas, los
 * indeterminados 0/0 (factorizar y el conjugado), un número entre 0, los límites al infinito, los laterales y la δ de
 * una recta, para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cuatro
 * generadores, con tres niveles cada uno. Todo sale exacto y sin calculadora: coeficientes enteros de −10 a 10,
 * raíces enteras y resultados enteros, fracciones reducidas o «No existe». Sólo la δ sale en decimales, y exactos.
 *
 *   lim-sustituir       el límite de una constante; de un polinomio (de grado 1 a 3); de una fracción cuyo de abajo no
 *                       da 0 (y de una que da 0 arriba: el límite es 0); de una raíz y de una potencia; y los teoremas,
 *                       con los límites de f y de g dados (suma, resta, un número por f, producto, cociente, potencia
 *                       y raíz). Los errores: con una constante, dar el número al que tiende x, multiplicarlos o 0; en
 *                       un polinomio, (−a)² como −a², sustituir −a, quedarse con el número solo, x² como 2x, olvidar el
 *                       coeficiente o el signo de un término; en una fracción, voltearla, sustituir −a, no dividir,
 *                       decir que no existe (o que 0 entre un número no existe); en una raíz, repartirla en la suma,
 *                       no sacarla o sacarla negativa; en una potencia, repartirla en la suma, multiplicar por el
 *                       exponente o elevar sólo el primer término; en los teoremas, el signo de un límite negativo,
 *                       olvidar el número que multiplica, voltear el cociente o sumar en vez de multiplicar.
 *   lim-indeterminados  0/0 con una diferencia de cuadrados, un trinomio (también con coeficiente principal), dos
 *                       trinomios, un factor común o una diferencia o suma de cubos (sola o entre una diferencia de
 *                       cuadrados); 0/0 con una raíz (el conjugado);
 *                       un número entre 0 (no existe); y qué sale al sustituir. Los errores: 0/0 = 0, 0/0 = 1, «no
 *                       existe» o «indeterminado» como respuesta; el signo de un factor; sustituir −a; voltear la
 *                       fracción; quedarse sólo con los números de los factores; el término de en medio de los cubos
 *                       (o su signo); con el conjugado, olvidar sumar las dos raíces, voltear o tomar el mismo signo;
 *                       con un número entre 0, decir 0, el número de arriba o «indeterminado».
 *   lim-infinito        uno entre x (y un número más k entre x); cocientes de polinomios por los grados (iguales,
 *                       el de arriba menor o mayor); y el costo promedio, con texto. Los errores: el mismo grado da 1,
 *                       el cociente de los números solos, el cociente al revés, contar términos en vez del grado,
 *                       confundir cuál grado es mayor, tomar los coeficientes principales cuando los grados no son
 *                       iguales; con el costo, el costo fijo, sumarlos, que se va a 0 o lo que cuesta con 100.
 *   lim-formal          (sólo en «Todo junto» y en el reto) los laterales de una función por pedazos, el límite que no
 *                       es lo que vale en el punto (nivel 2) y, en el nivel 3, la δ de una recta: con f(x) = mx + b,
 *                       δ = ε/|m|. Los errores: usar la otra fórmula, que no existe cuando sí coinciden, un solo lado
 *                       como límite, el promedio, sustituir −a; lo que vale en el punto; y con la δ, multiplicar por la
 *                       pendiente, dejar la misma ε, voltear, dividir entre el límite o dejarla negativa.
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
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  // «lím» con «x → a» abajo (limites.css). a: un número o '∞'.
  function lim(a) {
    return '<span class="lim"><span class="lim__op">lím</span><span class="lim__x">x → ' + (a === '∞' ? '∞' : num(a)) + '</span></span>';
  }
  function limLado(a, lado) {
    return '<span class="lim"><span class="lim__op">lím</span><span class="lim__x">x → ' + num(a) + '<sup>' + (lado < 0 ? MIN : '+') + '</sup></span></span>';
  }
  function gr(s) { return '<span class="lim-griega">' + s + '</span>'; }
  function negritas(s) { return '<b>' + s + '</b>'; }
  // Una fracción en la prosa (los pasos y los errores): «7/10», «−3/4» o un entero.
  function frL(n, d) { var g = mcd(n, d); n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? num(n) : num(n) + '/' + d; }
  // Un cociente en los pasos: «13/(−9) = −13/9» o, si ya está reducido, sólo «8/5». El resultado va en negritas.
  function cociente(n, d) {
    var tal = num(n) + '/' + par(d);
    return tal === frL(n, d) ? negritas(tal) : tal + ' = ' + negritas(frL(n, d));
  }
  // Un polinomio, de mayor a menor potencia: c[g] es el coeficiente de x^g. «3x² − 5x + 1», «−x³ + 8», «x».
  function pol(c) {
    var out = '', primero = true;
    for (var g = c.length - 1; g >= 0; g--) {
      var k = c[g];
      if (!k) continue;
      var a = Math.abs(k);
      var t = g === 0 ? String(a) : (a === 1 ? '' : a) + 'x' + (g > 1 ? '<sup>' + g + '</sup>' : '');
      out += primero ? (k < 0 ? MIN : '') + t : (k < 0 ? ' ' + MIN + ' ' : ' + ') + t;
      primero = false;
    }
    return primero ? '0' : out;
  }
  function valor(c, x) { var s = 0; for (var g = 0; g < c.length; g++) s += c[g] * Math.pow(x, g); return s; }
  // (x − r) como polinomio: [−r, 1].
  function por(p, q) {
    var r = [];
    for (var i = 0; i < p.length; i++) for (var j = 0; j < q.length; j++) r[i + j] = (r[i + j] || 0) + p[i] * q[j];
    return r;
  }
  function binom(r) { return [-r, 1]; }
  // «x − 3», «x + 2» o «x»: un factor (x − r), con espacios duros para que no se parta.
  function fac(r) { return r === 0 ? 'x' : 'x ' + (r > 0 ? MIN : '+') + ' ' + Math.abs(r); }
  function facP(r) { return r === 0 ? 'x' : '(' + fac(r) + ')'; }
  // El texto sin etiquetas, para la clave: «x^2-9», «√(x+5)-3».
  function plano(h) {
    return String(h).replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/<[^>]+>/g, '').replace(/[\s ]+/g, '').replace(/−/g, '-');
  }
  function claveA(a) { return a === '∞' ? 'inf' : String(a); }
  // La clave de un límite: «a|arriba|abajo» (o «a|expresión» si no es fracción).
  function claveLim(a, arriba, abajo) { return claveA(a) + '|' + plano(arriba) + (abajo === undefined ? '' : '|' + plano(abajo)); }

  /* ---------- Respuestas: { k: clave para comparar, h: lo que se ve } ---------- */
  function valFr(n, d) {
    var g = mcd(n, d);
    n /= g; d /= g;
    if (d < 0) { n = -n; d = -d; }
    return { k: 'q:' + n + '/' + d, h: d === 1 ? num(n) : (n < 0 ? MIN : '') + fr(Math.abs(n), d) };
  }
  function valNum(n) { return valFr(n, 1); }
  var NO_EXISTE = { k: 'ne', h: 'No existe' };
  var INDETERMINADO = { k: 'ind', h: 'Indeterminado' };
  // Una raíz que no sale exacta, como la deja quien se equivocó al sustituir: «√17».
  function valRaiz(n) {
    var r = Math.round(Math.sqrt(n));
    return r * r === n ? valNum(r) : { k: 'r:' + n, h: '√' + n };
  }
  // Un decimal exacto, en diezmilésimas: 250 → «0.025».
  function dec(n) {
    var s = (Math.abs(n) / 10000).toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
    return (n < 0 ? MIN : '') + s;
  }
  function valDec(n) { var g = mcd(n, 10000); return { k: 'q:' + n / g + '/' + 10000 / g, h: dec(n) }; }
  function valTxt(s) { return { k: 't:' + s, h: s }; }

  /* ---------- Lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: los límites de matematicas/limites.html: la escena del hoyo ((x² − 9)/(x − 3) en 3) y la del
     infinito ((2x + 3)/(x + 1)); los laterales del salto (x + 2 a la izquierda de 2 y x − 1 a la derecha); la recta de
     ε y δ (2x + 1 en 3); los teoremas (la constante 4 en −2, la x en 5, los datos lím f = 4 y lím g = −2, el
     polinomio 3x² − 5x + 1 en 2, la fracción (x² + 4)/(x + 3) en −1 y la raíz √(x² + 9) en 4); los 0/0 (x² + 5x
     entre x en 0, (x³ − 8)/(x − 2) en 2 y (√x − 2)/(x − 4) en 4); el número entre 0 ((x + 3)/(x − 2) en 2); al
     infinito (1/x, 5/x², (6x² − x)/(2x² + 5), (4x + 1)/(x² − 3), (x² + 1)/(x − 5) y (x² + 3x + 2)/(2x³)); las trampas
     (x + 1 salvo f(2) = 5, la constante 8 en 5) y los dos ejemplos ((x² − 3x − 10)/(x² − 25) en 5 y las playeras de
     1,500 + 50x pesos).
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-limites.html). Nace vacía.
     Cómo se arma la clave (las dos listas usan la misma). Se escribe el límite tal como lo escribe la práctica, sin
     espacios, con el guion de teclado como signo menos y ^ para las potencias; los polinomios van de mayor a menor
     potencia, sin coeficientes 1 («x^2», no «1x^2») y sin términos que valgan 0; una raíz de más de un término lleva
     paréntesis: «√(x+5)», y la de x sola, no: «√x».
       'a|arriba|abajo'    un límite de una fracción cuando x tiende a a (un entero, o «inf» si tiende a infinito),
                           se pida lo que se pida (el límite o qué sale al sustituir):
                           lím (x² − 9)/(x − 3) con x → 3 → '3|x^2-9|x-3';
                           lím (√x − 2)/(x − 4) con x → 4 → '4|√x-2|x-4';
                           lím (2x + 3)/(x + 1) con x → ∞ → 'inf|2x+3|x+1'; lím 1/x → 'inf|1|x';
                           y c ± k/x lleva arriba el número, el signo y k: lím (3 − 5/x²) → 'inf|3-5|x^2'.
       'a|expresión'       un límite que no es fracción: lím 4 con x → −2 → '-2|4';
                           lím (3x² − 5x + 1) con x → 2 → '2|3x^2-5x+1'; lím √(x² + 9) con x → 4 → '4|√(x^2+9)';
                           lím (2x − 1)³ con x → 2 → '2|(2x-1)^3'.
       'f=p;g=q'           un teorema con los datos lím f(x) = p y lím g(x) = q, pregunte la operación que pregunte:
                           'f=4;g=-2'.
       'a|izquierda;derecha'  los laterales de una función por pedazos (la fórmula para x < a; la de x ≥ a), se pida
                           el lateral que se pida o el límite: '2|x+2;x-1'.
       'a|fórmula;f(a)=v'  el límite de una función que en a vale otra cosa: '2|x+1;f(2)=5'.
       'δ|recta|a'         la δ de una recta en a, con cualquier ε: 'δ|2x+1|3'.
       'costo|fijo|cada'   el costo por pieza al infinito, (fijo + cada · x)/x: 'costo|1500|50'.
     Cada ejercicio lleva su clave: basta que esté en la lista para que no salga. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // las escenas
    '3|x^2-9|x-3', 'inf|2x+3|x+1',
    // por la izquierda y por la derecha; la definición formal
    '2|x+2;x-1', 'δ|2x+1|3',
    // los teoremas y sustituir
    '-2|4', '5|x', 'f=4;g=-2', '2|3x^2-5x+1', '-1|x^2+4|x+3', '4|√(x^2+9)',
    // 0/0: factor común, cubos y el conjugado; un número entre 0
    '0|x^2+5x|x', '2|x^3-8|x-2', '4|√x-2|x-4', '2|x+3|x-2',
    // al infinito
    'inf|1|x', 'inf|5|x^2', 'inf|6x^2-x|2x^2+5', 'inf|4x+1|x^2-3', 'inf|x^2+1|x-5', 'inf|x^2+3x+2|2x^3',
    // las trampas
    '2|x+1;f(2)=5', '5|8',
    // ejemplo 1 y ejemplo 2 (las playeras)
    '5|x^2-3x-10|x^2-25', 'costo|1500|50'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-limites.html): sus 143 claves
    '-1|(2x^2-x-4)^3', '-1|2x+7;x^2+4', '-1|3x-4;f(-1)=0', '-1|4x^3-2x+5', '-1|x+1|3x^2+2x-1', '-1|x+4|x+1',
    '-1|x^3+1|x+1', '-2|3x+1|x^2+1', '-2|3x+6|x^2-x-6', '-2|5;x+7', '-2|x+2|x^2-x-6', '-2|x^2', '-2|x^2+3x;f(-2)=4',
    '-2|x^2-4|x+2', '-3|x^2+7x', '-3|x^2+9|x+3', '-3|x^2-2x;-3x+6', '-3|√(x^2+7)', '-4|-x;x+4', '-4|x^3+4x^2|x+4',
    '-5|x^2+5x|x^2-5', '-5|x^3+125|x^2-25', '-6|x+6|x^2+6x', '-7|x^2-49|x+7', '-8|x', '0|3x^2+12x|2x',
    '0|5x^3-2x|x', '0|x-4;-x^2+3', '10|x^2-9x', '16|x-16|√x-4', '1|-x^2+3;x+1', '1|2-√(x+3)|x-1', '1|2x^2-5;-3x',
    '1|4x;x+5', '1|5-√(-x+26)|x-1', '1|x+1;x-2', '1|x-1|x^2+1', '1|x^2+x-2|x-1', '1|x^2-1|x^2-2x+1',
    '1|x^2-2;f(1)=2', '20|8x;10x', '25|√x-5|x-25', '2|-x+3;f(2)=3', '2|3;x-3', '2|5x^2-9x-2|x^2-4', '2|x+6;3x',
    '2|x^2+2x-8|x^2-4', '2|x^2-1;f(2)=7', '2|x^2-2x|x^2-4', '2|x^2-3x|x+1', '2|x^3-5|x^2+2x-3', '2|x^3-8|x^2-2x',
    '2|x^3;4x', '2|√(5x-1)-3|x-2', '2|√(x^3+1)', '36|√x-6|x-36', '3|-x^2+8x-10', '3|-x^2+9|x-3', '3|2x-1;f(3)=8',
    '3|2x-3|x^2-9', '3|2x^2-18|x-3', '3|2x^2-5x-3|x-3', '3|4x^2-36|x-3', '3|x-3|√(x+1)-2', '3|x^2+2x-15|x-3',
    '3|x^2+x-12|x-3', '3|x^2-3x|5x-15', '3|x^2-4|3x+1', '3|x^2-5x+6|x^2-7x+12', '3|x^2-6x+9|x-3', '3|x^2;-x+12',
    '3|x^3-27|x-3', '3|√(x+6)-3|x^2-9', '49|√x-7|x-49', '4|10;2x+3', '4|4x|x^2-16', '4|x+11|x-1', '4|x+1|x-4',
    '4|x^2+4|x^2-4x', '4|x^2+6x-40|x-4', '4|x^2-16|x-4', '4|√(2x+1)-3|x-4', '4|√(x+12)-4|x-4', '4|√(x+5)-3|x-4',
    '4|√x(x-1)', '5|-x+5|x^2-25', '5|x-5|x+5', '5|x^2-20;x', '5|x^2-5x|x-5', '5|x^2-8x+15|x-5', '6|2x-9', '6|4x-3',
    '6|x+3;2x-3', '6|x-1;2x-8', '6|√(x-2)-2|x-6', '7|(x-5)^4', '7|-2x+5', '7|12', '8|x-8|x^2-64', '9|√x+1|x-5',
    'costo|4800|35', 'f=12;g=-3', 'inf|(3x-1)^2|x^2+5', 'inf|(x+1)(2x-3)|x^2+4', 'inf|-2-30|x^2',
    'inf|-4x^3+7x|2x^3+x^2-1', 'inf|-5|x+2', 'inf|-9x^2+2|3x^2+x', 'inf|-x^2+6|x^2+2', 'inf|10x+24|x+4',
    'inf|10x^2+3|4x^2-7x', 'inf|2x+300|x+30', 'inf|2x^2+7|9x', 'inf|30x-9000|x', 'inf|3x^2+2x|6x^2-1',
    'inf|3x^2-2x+7|x^3', 'inf|3x^2|x^2+4', 'inf|4-20|x', 'inf|400x|x+18', 'inf|4x^2+1|2x^2-x', 'inf|4x^3+x|x^4-2',
    'inf|5x-2|x+3', 'inf|5x^3+1|x^2-x', 'inf|6x+10|2x', 'inf|6x^2-x+8|3x^3', 'inf|7+15|x', 'inf|x+3|x^2+1',
    'inf|x-8|2x^2+3x-5', 'inf|x^2-3|2x+1', 'inf|x^4|x^3+6x^2+2x-1', 'δ|-2x+9|6', 'δ|-4x-11|-6', 'δ|-5x+2|-7',
    'δ|-x+15|5', 'δ|10x+12|-1', 'δ|2x+3|7', 'δ|3x-5|8', 'δ|4x+1|-6', 'δ|4x|5', 'δ|5x-12|3', 'δ|6x-15|3',
    'δ|8x-30|4', 'δ|x+4|6'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }
  M.limites = { EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto, plano: plano, claveLim: claveLim };

  /* ---------- Ensamble ---------- */
  // Una opción se lee de cabeza: ningún número pasa de LIMITE.
  var LIMITE = 400;
  function legible(h, limite) {
    var n = String(h).replace(/<sup>\d<\/sup>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/(\d),(\d{3})/g, '$1$2').match(/\d+/g) || [];
    for (var i = 0; i < n.length; i++) if (+n[i] > (limite || LIMITE)) return false;
    return true;
  }
  // La correcta y tres falsas distintas (por clave y por lo que se ve): las «fijas» entran siempre, las «otras» se
  // eligen al azar y las de «respaldo» sólo si todavía faltan. Devuelve null si no se juntan cuatro.
  function armar(enunciado, correcta, grupos, meta, limite) {
    var vistas = {}, vistasH = {}, elegidas = [];
    vistas[correcta.k] = true;
    vistasH[correcta.h] = true;
    function toma(c) {
      if (elegidas.length >= 3 || !c || !c.val || vistas[c.val.k] || vistasH[c.val.h] || !legible(c.val.h, limite)) return;
      vistas[c.val.k] = true;
      vistasH[c.val.h] = true;
      elegidas.push(c);
    }
    (grupos.fijas || []).forEach(toma);
    barajar(grupos.otras || []).forEach(toma);
    (grupos.respaldo || []).forEach(toma);
    if (elegidas.length < 3 || !legible(enunciado, limite) || !legible(correcta.h, limite)) return null;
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
  // Lo que dicen los distractores de siempre del 0/0.
  var ERR_00 = {
    cero: '0/0 no es 0: es indeterminado. Dice que falta trabajo: factoriza y cancela.',
    uno: '0/0 no es 1: es indeterminado. Dice que falta trabajo: factoriza y cancela.',
    noExiste: '0/0 no dice que el límite no exista: dice que falta trabajo. Factoriza, cancela y sustituye otra vez.',
    indet: '0/0 es indeterminado, pero ésa no es la respuesta: dice que falta trabajo. El límite sí sale.'
  };

  /* ================= lim-sustituir ================= */
  function armaSustituir(nivel) {
    var que = sorteo(nivel === 1 ? [['constante', 1.1], ['polinomio', 2], ['teorema', 1.3]]
      : nivel === 2 ? [['constante', 0.5], ['polinomio', 1.3], ['fraccion', 1.5], ['teorema', 1], ['raiz', 0.8]]
        : [['polinomio', 1], ['fraccion', 1.3], ['raiz', 1], ['potencia', 1], ['teorema', 0.9]]);
    var a, enun, correcta, pasos, tail, fijas = [], otras = [], respaldo = [], claves, datos = { subtipo: que };
    var ask = 'El límite';
    if (que === 'constante') {
      var c = rint(-10, 10);
      do { a = rint(-10, 10); } while (a === c);
      enun = lim(a) + ' ' + num(c);
      correcta = valNum(c);
      pasos = ['El límite de una constante es la constante, tienda x a donde tienda: ' + negritas(num(c)) + '.'];
      tail = cola(pasos);
      fijas.push({ val: valNum(a), err: 'Ése es el número al que tiende x. Aquí no hay x que sustituir: la función siempre vale ' + num(c) + '.' + tail });
      if (c !== 0 && a !== 0 && a !== 1) otras.push({ val: valNum(c * a), err: 'No hay x: el ' + num(c) + ' no se multiplica por ' + num(a) + '.' + tail });
      if (c !== 0) otras.push({ val: valNum(0), err: 'Una constante no se va a 0: siempre vale ' + num(c) + '.' + tail });
      otras.push({ val: NO_EXISTE, err: 'Sí existe: una constante no cambia, así que su límite es ella misma.' + tail });
      if (c !== 0) respaldo.push({ val: valNum(c + a), err: 'No se suma nada: el límite de una constante es la constante.' + tail });
      claves = [claveLim(a, num(c))];
      datos.c = c; datos.a = a;
    } else if (que === 'polinomio') {
      var grado = nivel === 3 ? (coin(0.6) ? 3 : 2) : nivel === 2 ? 2 : (coin(0.35) ? 1 : 2);
      var co;
      if (grado === 1) { co = [rint(-9, 9), nz(-6, 6)]; a = rint(-5, 5); }
      else if (grado === 2) {
        co = [rint(-9, 9), rint(-6, 6), nivel === 1 ? azar([1, 1, 2, 3, -1, -2]) : nz(-5, 5)];
        a = nivel === 1 ? nz(-3, 3) : nz(-5, 5);
      } else {
        co = [rint(-9, 9), rint(-5, 5), rint(-4, 4), azar([1, 1, 2, -1, -2])];
        a = nz(-3, 3);
      }
      var P = pol(co), v = valor(co, a);
      enun = lim(a) + ' (' + P + ')';
      correcta = valNum(v);
      // La sustitución, término por término: «3(−2)² − 5(−2) + 1 = 12 + 10 + 1».
      var terminos = [], valores = [];
      for (var g = co.length - 1; g >= 0; g--) {
        if (!co[g]) continue;
        var k = co[g], pot = g === 0 ? '' : par(a) + (g > 1 ? '<sup>' + g + '</sup>' : '');
        terminos.push({ k: k, s: g === 0 ? String(Math.abs(k)) : (Math.abs(k) === 1 ? '' : Math.abs(k) + ' · ') + pot });
        valores.push(k * Math.pow(a, g));
      }
      var sust = terminos.map(function (t, i) { return (i ? (t.k < 0 ? ' ' + MIN + ' ' : ' + ') : (t.k < 0 ? MIN : '')) + t.s; }).join('');
      var vals = valores.map(function (x, i) { return i ? (x < 0 ? ' ' + MIN + ' ' : ' + ') + Math.abs(x) : num(x); }).join('');
      pasos = ['En un polinomio basta sustituir x = ' + num(a) + ': ' + sust + '.', (valores.length > 1 ? vals + ' = ' : 'Da ') + negritas(num(v)) + '.'];
      tail = cola(pasos);
      if (a < 0 && co[2]) fijas.push({ val: valNum(v - 2 * co[2] * a * a), err: '(' + num(a) + ')<sup>2</sup> = ' + a * a + ', positivo: el signo menos también se eleva.' + tail });
      otras.push({ val: valNum(valor(co, -a)), err: 'Sustituiste ' + num(-a) + ' en lugar de ' + num(a) + '.' + tail });
      if (co[0] !== v) otras.push({ val: valNum(co[0]), err: 'El límite no es el número solo: sustituye la x en todos los términos.' + tail });
      if (co[2] && Math.abs(a) !== 2 && a !== 0) otras.push({ val: valNum(v - co[2] * a * a + co[2] * 2 * a), err: 'x<sup>2</sup> es x · x: ' + par(a) + '<sup>2</sup> = ' + a * a + ', no 2 · ' + par(a) + '.' + tail });
      var mayor = co.length - 1;
      if (Math.abs(co[mayor]) !== 1) otras.push({ val: valNum(v - co[mayor] * Math.pow(a, mayor) + Math.pow(a, mayor) * Math.sign(co[mayor])), err: 'Te faltó multiplicar por el ' + Math.abs(co[mayor]) + ' del primer término.' + tail });
      if (co[1]) otras.push({ val: valNum(v - 2 * co[1] * a), err: 'Cuida el signo del término ' + pol([0, co[1]]) + ': con x = ' + num(a) + ' vale ' + num(co[1] * a) + '.' + tail });
      if (grado === 3) otras.push({ val: valNum(v - 2 * co[3] * Math.pow(a, 3)), err: '(' + num(a) + ')<sup>3</sup> = ' + num(Math.pow(a, 3)) + ': el cubo conserva el signo.' + tail });
      respaldo.push({ val: NO_EXISTE, err: 'Un polinomio siempre tiene límite: basta sustituir.' + tail });
      respaldo.push({ val: valNum(v + 1), err: 'Revisa la suma.' + tail });
      claves = [claveLim(a, P)];
      datos.co = co; datos.a = a; datos.v = v;
    } else if (que === 'fraccion') {
      // Arriba un polinomio de grado 1 o 2 y abajo uno de grado 1 que no da 0 en a. A veces arriba da 0: el límite es 0.
      var nCo, dCo, nv, dv, cero = coin(0.18);
      for (var intento = 0; intento < 200; intento++) {
        a = nivel === 2 ? nz(-4, 4) : nz(-6, 6);
        dCo = [rint(-8, 8), azar([1, 1, 1, 2, -1])];
        nCo = coin(nivel === 2 ? 0.5 : 0.7) ? [rint(-9, 9), rint(-6, 6), azar([1, 1, 2, -1, 3])] : [rint(-9, 9), nz(-6, 6)];
        if (cero) nCo[0] -= valor(nCo, a);
        nv = valor(nCo, a); dv = valor(dCo, a);
        if (dv !== 0 && Math.abs(nCo[0]) <= 10 && Math.abs(dCo[0]) <= 10 && Math.abs(nv) <= 60 && Math.abs(dv) <= 20 && (cero || nv !== 0)) break;
      }
      if (dv === 0 || (!cero && nv === 0)) return null;
      var arriba = pol(nCo), abajo = pol(dCo);
      enun = lim(a) + ' ' + fr(arriba, abajo);
      correcta = valFr(nv, dv);
      pasos = ['Abajo, con x = ' + num(a) + ', sale ' + num(dv) + ', que no es 0: se sustituye arriba y abajo.',
        'Arriba sale ' + num(nv) + ': ' + cociente(nv, dv) + '.'];
      tail = cola(pasos);
      if (nv === 0) {
        fijas.push({ val: NO_EXISTE, err: 'Arriba da 0, pero abajo no: 0 entre un número es 0, no 0/0.' + tail });
        fijas.push({ val: INDETERMINADO, err: 'Indeterminado es 0/0. Aquí abajo sale ' + num(dv) + ': 0 entre ' + num(dv) + ' es 0.' + tail });
      } else {
        fijas.push({ val: valFr(dv, nv), err: 'La volteaste: arriba va ' + num(nv) + ' y abajo ' + num(dv) + '.' + tail });
        otras.push({ val: NO_EXISTE, err: 'Abajo no da 0, así que el límite existe: se sustituye.' + tail });
      }
      var nm = valor(nCo, -a), dm = valor(dCo, -a);
      if (dm !== 0) otras.push({ val: valFr(nm, dm), err: 'Sustituiste ' + num(-a) + ' en lugar de ' + num(a) + '.' + tail });
      if (dv !== 1 && nv !== 0) otras.push({ val: valNum(nv), err: 'Te faltó dividir entre lo de abajo, ' + num(dv) + '.' + tail });
      if (dv !== -1 && nv !== 0) otras.push({ val: valFr(-nv, dv), err: 'Cuida los signos: ' + num(nv) + ' entre ' + num(dv) + '.' + tail });
      respaldo.push({ val: valNum(nv + dv), err: 'Es un cociente: se divide, no se suma.' + tail });
      respaldo.push({ val: valNum(nv - dv), err: 'Es un cociente: se divide, no se resta.' + tail });
      claves = [claveLim(a, arriba, abajo)];
      datos.n = nCo; datos.d = dCo; datos.a = a;
    } else if (que === 'raiz') {
      if (coin(0.55)) {
        // √(x² + k), con una terna: x → ±p, k = q², el límite es c.
        var t = azar([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [9, 12, 15], [12, 9, 15]]);
        a = (coin() ? 1 : -1) * t[0];
        var kk = t[1] * t[1], dentro = 'x<sup>2</sup> + ' + kk, ex = '√(' + dentro + ')';
        enun = lim(a) + ' ' + ex;
        correcta = valNum(t[2]);
        pasos = ['Se sustituye adentro de la raíz: ' + par(a) + '<sup>2</sup> + ' + kk + ' = ' + t[0] * t[0] + ' + ' + kk + ' = ' + t[2] * t[2] + '.', '√' + t[2] * t[2] + ' = ' + negritas(String(t[2])) + '.'];
        tail = cola(pasos);
        fijas.push({ val: valNum(t[0] + t[1]), err: 'La raíz no se reparte en una suma: √(' + t[0] * t[0] + ' + ' + kk + ') no es ' + t[0] + ' + ' + t[1] + '.' + tail });
        otras.push({ val: valNum(t[2] * t[2]), err: 'Ése es lo de adentro: falta sacar la raíz.' + tail });
        otras.push({ val: valNum(-t[2]), err: 'La raíz cuadrada que se escribe con √ es la positiva.' + tail });
        otras.push({ val: valRaiz(2 * a + kk >= 0 ? 2 * a + kk : 0), err: 'x<sup>2</sup> es x · x, no 2x.' + tail });
        respaldo.push({ val: NO_EXISTE, err: 'Adentro sale un número positivo: la raíz existe y basta sustituir.' + tail });
        claves = [claveLim(a, ex)];
        datos.k = kk; datos.a = a; datos.forma = 'x2+k';
      } else {
        // √(px + q), con pa + q = n².
        var p, q, n;
        for (var it = 0; it < 200; it++) {
          p = nz(-6, 6); a = nz(-6, 6); n = rint(1, 9); q = n * n - p * a;
          if (Math.abs(q) <= 20 && q !== 0) break;
        }
        var de = pol([q, p]), ex2 = '√(' + de + ')';
        enun = lim(a) + ' ' + ex2;
        correcta = valNum(n);
        if (q === 0 || Math.abs(q) > 20) return null;
        pasos = ['Se sustituye adentro de la raíz: ' + (Math.abs(p) === 1 ? (p < 0 ? MIN : '') : num(p) + ' · ') + par(a) + (q < 0 ? ' ' + MIN + ' ' : ' + ') + Math.abs(q) + ' = ' + num(p * a) + (q < 0 ? ' ' + MIN + ' ' : ' + ') + Math.abs(q) + ' = ' + n * n + '.', '√' + n * n + ' = ' + negritas(String(n)) + '.'];
        tail = cola(pasos);
        fijas.push({ val: valNum(n * n), err: 'Ése es lo de adentro: falta sacar la raíz.' + tail });
        otras.push({ val: valNum(-n), err: 'La raíz cuadrada que se escribe con √ es la positiva.' + tail });
        var otraR = q - p * a;
        otras.push({ val: otraR >= 0 ? valRaiz(otraR) : NO_EXISTE, err: 'Sustituiste ' + num(-a) + ' en lugar de ' + num(a) + '.' + tail });
        if (n > 1) otras.push({ val: valNum(n - 1), err: 'Revisa la cuenta de adentro: ' + num(p * a) + (q < 0 ? ' ' + MIN + ' ' : ' + ') + Math.abs(q) + ' = ' + n * n + '.' + tail });
        respaldo.push({ val: NO_EXISTE, err: 'Adentro sale ' + n * n + ', positivo: la raíz existe y basta sustituir.' + tail });
        respaldo.push({ val: valNum(n + 1), err: 'Revisa la cuenta de adentro: sale ' + n * n + '.' + tail });
        claves = [claveLim(a, ex2)];
        datos.p = p; datos.q = q; datos.a = a; datos.forma = 'px+q';
      }
    } else if (que === 'potencia') {
      var m, b, e = coin(0.55) ? 2 : 3, w;
      for (var ip = 0; ip < 200; ip++) {
        m = nz(-4, 4); b = nz(-9, 9); a = nz(-4, 4); w = m * a + b;
        if (w !== 0 && Math.abs(w) <= (e === 2 ? 12 : 5) && Math.abs(m * a) <= 12) break;
      }
      if (w === 0 || Math.abs(w) > (e === 2 ? 12 : 5)) return null;
      var base = pol([b, m]), ex3 = '(' + base + ')<sup>' + e + '</sup>', res = Math.pow(w, e);
      enun = lim(a) + ' ' + ex3;
      correcta = valNum(res);
      pasos = ['Adentro, con x = ' + num(a) + ': ' + num(m * a) + (b < 0 ? ' ' + MIN + ' ' : ' + ') + Math.abs(b) + ' = ' + num(w) + '.', par(w) + '<sup>' + e + '</sup> = ' + negritas(num(res)) + '.'];
      tail = cola(pasos);
      fijas.push({ val: valNum(Math.pow(m * a, e) + Math.pow(b, e)), err: 'La potencia no se reparte en una suma: primero se suma adentro y luego se eleva.' + tail });
      otras.push({ val: valNum(w * e), err: 'Elevar a la ' + e + ' no es multiplicar por ' + e + ': es ' + par(w) + (e === 2 ? ' · ' + par(w) : ' · ' + par(w) + ' · ' + par(w)) + '.' + tail });
      if (w < 0 && e === 2) otras.push({ val: valNum(-res), err: 'Un negativo al cuadrado da positivo.' + tail });
      otras.push({ val: valNum(m * Math.pow(a, e) + b), err: 'La potencia es de todo el paréntesis, no sólo de la x.' + tail });
      respaldo.push({ val: valNum(w), err: 'Falta elevar a la ' + e + '.' + tail });
      respaldo.push({ val: NO_EXISTE, err: 'Una potencia de un polinomio siempre tiene límite: basta sustituir.' + tail });
      claves = [claveLim(a, ex3)];
      datos.m = m; datos.b = b; datos.e = e; datos.a = a;
    } else {
      // Los teoremas: lím f = pf y lím g = qg, cuando x tiende a a.
      a = rint(-5, 5);
      var pf = nz(-9, 9), qg = nz(-9, 9);
      var ops = nivel === 1 ? ['suma', 'resta', 'kf']
        : nivel === 2 ? ['producto', 'cociente', 'kfg', 'resta']
          : ['cuadrado', 'raiz', 'cociente', 'kfg', 'producto'];
      var op = azar(ops), kf = azar([2, 3, 4, 5, -2, -3]);
      if (op === 'cociente') { for (var ic = 0; ic < 100 && (Math.abs(pf) === Math.abs(qg) || mcd(pf, qg) === 1 && Math.abs(qg) > 5); ic++) { pf = nz(-9, 9); qg = nz(-9, 9); } }
      if (op === 'raiz') pf = azar([1, 4, 9, 16, 25, 36, 49, 64, 81]);
      var datosTxt = 'Si ' + lim(a) + ' f(x) = ' + num(pf) + ' y ' + lim(a) + ' g(x) = ' + num(qg) + ':';
      var exT, resT, cuenta;
      if (op === 'suma') { exT = 'f(x) + g(x)'; resT = valNum(pf + qg); cuenta = num(pf) + ' + ' + par(qg) + ' = ' + num(pf + qg); }
      else if (op === 'resta') { exT = 'f(x) − g(x)'; resT = valNum(pf - qg); cuenta = num(pf) + ' − ' + par(qg) + ' = ' + num(pf - qg); }
      else if (op === 'kf') { exT = num(kf) + 'f(x)'; resT = valNum(kf * pf); cuenta = num(kf) + ' · ' + par(pf) + ' = ' + num(kf * pf); }
      else if (op === 'kfg') { exT = num(kf) + 'f(x) + g(x)'; resT = valNum(kf * pf + qg); cuenta = num(kf) + ' · ' + par(pf) + ' + ' + par(qg) + ' = ' + num(kf * pf + qg); }
      else if (op === 'producto') { exT = 'f(x) · g(x)'; resT = valNum(pf * qg); cuenta = num(pf) + ' · ' + par(qg) + ' = ' + num(pf * qg); }
      else if (op === 'cociente') { exT = fr('f(x)', 'g(x)'); resT = valFr(pf, qg); cuenta = cociente(pf, qg); }
      else if (op === 'cuadrado') { exT = '[f(x)]<sup>2</sup> − g(x)'; resT = valNum(pf * pf - qg); cuenta = par(pf) + '<sup>2</sup> − ' + par(qg) + ' = ' + (pf * pf) + ' − ' + par(qg) + ' = ' + num(pf * pf - qg); }
      else { exT = '√f(x) + g(x)'; resT = valNum(Math.sqrt(pf) + qg); cuenta = '√' + pf + ' + ' + par(qg) + ' = ' + Math.sqrt(pf) + ' + ' + par(qg) + ' = ' + num(Math.sqrt(pf) + qg); }
      enun = datosTxt + ' <span class="lim-junto">' + lim(a) + ' ' + (op === 'cociente' ? exT : '[' + exT + ']') + '</span>';
      correcta = resT;
      pasos = ['El límite se saca parte por parte, con los límites de f y de g' + (op === 'cociente' ? ', y el de abajo no es 0' : '') + '.', (cuenta.indexOf('<b>') >= 0 ? cuenta : cuenta.replace(/= ([^=]*)$/, '= ' + negritas('$1'))) + '.'];
      tail = cola(pasos);
      if (op === 'suma') { fijas.push({ val: valNum(pf - qg), err: 'Es una suma: ' + num(pf) + ' + ' + par(qg) + '.' + tail }); otras.push({ val: valNum(pf * qg), err: 'Es una suma, no un producto.' + tail }); otras.push({ val: valNum(-pf - qg), err: 'Cuida los signos.' + tail }); }
      if (op === 'resta') { fijas.push({ val: valNum(pf + qg), err: 'Restar ' + par(qg) + ' es sumar ' + num(-qg) + ': cuida el signo.' + tail }); otras.push({ val: valNum(qg - pf), err: 'Es f menos g, no g menos f.' + tail }); otras.push({ val: valNum(pf * qg), err: 'Es una resta, no un producto.' + tail }); }
      if (op === 'kf') { fijas.push({ val: valNum(pf), err: 'Falta multiplicar por ' + num(kf) + '.' + tail }); otras.push({ val: valNum(kf + pf), err: 'El ' + num(kf) + ' multiplica, no suma.' + tail }); otras.push({ val: valNum(-kf * pf), err: 'Cuida los signos.' + tail }); }
      if (op === 'kfg') { fijas.push({ val: valNum(pf + qg), err: 'Falta multiplicar f por ' + num(kf) + '.' + tail }); otras.push({ val: valNum(kf * (pf + qg)), err: 'El ' + num(kf) + ' sólo multiplica a f, no a g.' + tail }); otras.push({ val: valNum(kf * pf - qg), err: 'Es más g: suma ' + par(qg) + '.' + tail }); }
      if (op === 'producto') { fijas.push({ val: valNum(pf + qg), err: 'Es un producto: se multiplica, no se suma.' + tail }); otras.push({ val: valNum(-pf * qg), err: 'Cuida el signo: ' + num(pf) + ' · ' + par(qg) + '.' + tail }); otras.push({ val: valFr(pf, qg), err: 'Es un producto, no un cociente.' + tail }); }
      if (op === 'cociente') { fijas.push({ val: valFr(qg, pf), err: 'Lo volteaste: arriba va el de f.' + tail }); otras.push({ val: valNum(pf * qg), err: 'Es un cociente: se divide, no se multiplica.' + tail }); otras.push({ val: valFr(-pf, qg), err: 'Cuida los signos.' + tail }); otras.push({ val: NO_EXISTE, err: 'El de abajo da ' + num(qg) + ', no 0: el límite existe.' + tail }); }
      if (op === 'cuadrado') { fijas.push({ val: valNum(2 * pf - qg), err: 'Al cuadrado no es por 2: es ' + par(pf) + ' · ' + par(pf) + '.' + tail }); otras.push({ val: valNum(pf * pf + qg), err: 'Restar ' + par(qg) + ' es sumar ' + num(-qg) + '.' + tail }); if (pf < 0) otras.push({ val: valNum(-pf * pf - qg), err: 'Un negativo al cuadrado da positivo.' + tail }); }
      if (op === 'raiz') { fijas.push({ val: valNum(pf + qg), err: 'Falta sacar la raíz de ' + pf + '.' + tail }); otras.push({ val: valNum(Math.sqrt(pf) - qg), err: 'Es más g: suma ' + par(qg) + '.' + tail }); otras.push({ val: valRaiz(pf + qg > 0 ? pf + qg : 1), err: 'La raíz es sólo de f.' + tail }); }
      respaldo.push({ val: NO_EXISTE, err: 'Con los dos límites dados, el de la operación sí existe: parte por parte.' + tail });
      respaldo.push({ val: valNum(pf), err: 'Usa los dos límites, el de f y el de g.' + tail });
      claves = ['f=' + pf + ';g=' + qg];
      datos.f = pf; datos.g = qg; datos.op = op; datos.k = kf; datos.a = a;
    }
    datos.claves = claves;
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, { tema: 'Sustituir', ask: ask, texto: que === 'teorema', pasos: pasos, datos: datos });
  }

  /* ================= lim-indeterminados ================= */
  // Una fracción con un factor (x − r) que da 0 arriba y abajo: arriba = (x − r) · resto de arriba, abajo = (x − r) ·
  // resto de abajo. El límite es resto de arriba / resto de abajo, en r.
  function armaIndeterminados(nivel) {
    var que = sorteo(nivel === 1 ? [['cuadrados', 1.2], ['trinomio', 1.5], ['comun', 0.8], ['clasifica', 0.6]]
      : nivel === 2 ? [['trinomio', 0.8], ['dos', 1], ['comun', 0.4], ['conjugado', 1.2], ['entre0', 0.8], ['clasifica', 0.5]]
        : [['dos', 1], ['cubos', 1], ['principal', 0.6], ['conjugado', 1.3], ['entre0', 0.7], ['clasifica', 0.5]]);
    var r, arriba, abajo, enun, correcta, pasos, tail, fijas = [], otras = [], respaldo = [], claves, datos = { subtipo: que };
    var ask = 'El límite', texto = false;
    var dist00 = function (correctaV) {
      if (correctaV.k !== 'q:0/1') otras.push({ val: valNum(0), err: ERR_00.cero + tail });
      if (correctaV.k !== 'q:1/1') otras.push({ val: valNum(1), err: ERR_00.uno + tail });
      otras.push({ val: NO_EXISTE, err: ERR_00.noExiste + tail });
      respaldo.push({ val: INDETERMINADO, err: ERR_00.indet + tail });
    };
    var sustituye = function (r, nA, nB) {
      return 'Con x = ' + num(r) + ', arriba sale ' + num(nA) + ' y abajo ' + num(nB) + ': 0/0. Falta trabajo.';
    };
    if (que === 'cuadrados') {
      // (x² − r²)/(x − r) → 2r; (x² − r²)/(x + r) en −r → −2r; o (x − r)/(x² − r²) → 1/(2r).
      var s = rint(1, nivel === 1 ? 9 : 10), forma = azar(['a', 'a', 'b', 'c']);
      r = forma === 'b' ? -s : s;
      var dif = 'x<sup>2</sup> − ' + s * s;
      if (forma === 'c') { arriba = fac(r); abajo = dif; correcta = valFr(1, 2 * r); }
      else { arriba = dif; abajo = fac(r); correcta = valNum(2 * r); }
      enun = lim(r) + ' ' + fr(arriba, abajo);
      pasos = [sustituye(r, 0, 0), 'Diferencia de cuadrados: ' + dif + ' = (x + ' + s + ')(x − ' + s + '). Se cancela ' + facP(r) + '.',
        forma === 'c' ? 'Queda 1/' + facP(-r) + ': 1/(' + num(r) + (r > 0 ? ' + ' : ' − ') + s + ') = ' + negritas(frL(1, 2 * r)) + '.'
          : 'Queda ' + fac(-r) + ': ' + num(r) + (r > 0 ? ' + ' : ' − ') + s + ' = ' + negritas(num(2 * r)) + '.'];
      tail = cola(pasos);
      if (forma === 'c') {
        fijas.push({ val: valNum(2 * r), err: 'Lo volteaste: el factor que sobra, ' + fac(-r) + ', queda abajo.' + tail });
        otras.push({ val: valFr(1, r), err: 'Abajo queda ' + fac(-r) + ', que en ' + num(r) + ' vale ' + num(2 * r) + ', no ' + num(r) + '.' + tail });
      } else {
        fijas.push({ val: valNum(s * s), err: 'Después de cancelar queda ' + fac(-r) + ', una suma: ' + num(r) + (r > 0 ? ' + ' : ' − ') + s + ', no ' + num(r) + ' · ' + num(r) + '.' + tail });
        otras.push({ val: valNum(r), err: 'Queda ' + fac(-r) + ': sustituye en las dos partes, ' + num(r) + (r > 0 ? ' + ' : ' − ') + s + '.' + tail });
        otras.push({ val: valNum(-2 * r), err: 'Cuida el signo: ' + num(r) + (r > 0 ? ' + ' : ' − ') + s + ' = ' + num(2 * r) + '.' + tail });
      }
      dist00(correcta);
      claves = [claveLim(r, arriba, abajo)];
      datos.r = r; datos.forma = forma;
    } else if (que === 'trinomio' || que === 'principal') {
      // (x − r)(px − q)/(x − r): con p = 1 es un trinomio x² + bx + c; con p > 1 lleva coeficiente principal.
      var p = que === 'principal' ? azar([2, 3, 2, 4, 5]) : 1, s2, lado;
      for (var it = 0; it < 200; it++) {
        r = nivel === 1 ? rint(-6, 6) : rint(-8, 8);
        s2 = nivel === 1 ? rint(-6, 6) : rint(-9, 9);
        if (p * r !== s2 && r !== 0 && (p === 1 || mcd(p, s2) === 1) && Math.abs(p * r - s2) <= 20) break;
      }
      var tri = por(binom(r), [-s2, p]);        // (x − r)(px − s2)
      if (Math.abs(tri[0]) > 40 || Math.abs(tri[1]) > 20) return null;
      lado = coin(0.75) ? 'arriba' : 'abajo';
      arriba = lado === 'arriba' ? pol(tri) : fac(r);
      abajo = lado === 'arriba' ? fac(r) : pol(tri);
      var resto = p * r - s2;                    // (px − s2) en r
      correcta = lado === 'arriba' ? valNum(resto) : valFr(1, resto);
      enun = lim(r) + ' ' + fr(arriba, abajo);
      var otroF = p === 1 ? fac(s2) : '(' + pol([-s2, p]) + ')';
      pasos = [sustituye(r, 0, 0), 'Factoriza el trinomio: ' + pol(tri) + ' = ' + facP(r) + (p === 1 ? facP(s2) : otroF) + '. Se cancela ' + facP(r) + '.',
        lado === 'arriba' ? 'Queda ' + pol([-s2, p]) + ': ' + (p === 1 ? '' : p + ' · ') + par(r) + (s2 > 0 ? ' − ' + s2 : s2 < 0 ? ' + ' + (-s2) : '') + ' = ' + negritas(num(resto)) + '.'
          : 'Queda 1/' + (p === 1 ? facP(s2) : otroF) + ', y en ' + num(r) + ' da ' + negritas(frL(1, resto)) + '.'];
      tail = cola(pasos);
      var conSigno = p * r + s2;                 // el otro factor con el signo cambiado
      if (lado === 'arriba') {
        if (conSigno !== 0) fijas.push({ val: valNum(conSigno), err: 'Revisa el signo del otro factor: es ' + (p === 1 ? fac(s2) : pol([-s2, p])) + '.' + tail });
        otras.push({ val: valNum(-resto), err: 'Cuida los signos al sustituir: ' + (p === 1 ? '' : p + ' · ') + par(r) + (s2 > 0 ? ' − ' + s2 : s2 < 0 ? ' + ' + (-s2) : '') + '.' + tail });
        if (p * -r - s2 !== 0) otras.push({ val: valNum(-p * r - s2), err: 'Sustituiste ' + num(-r) + ' en lugar de ' + num(r) + '.' + tail });
        otras.push({ val: valFr(1, resto), err: 'El factor que sobra queda arriba, no abajo.' + tail });
      } else {
        if (conSigno !== 0) fijas.push({ val: valFr(1, conSigno), err: 'Revisa el signo del otro factor: es ' + (p === 1 ? fac(s2) : pol([-s2, p])) + '.' + tail });
        otras.push({ val: valNum(resto), err: 'Lo volteaste: el factor que sobra queda abajo.' + tail });
        otras.push({ val: valFr(-1, resto), err: 'Cuida los signos al sustituir.' + tail });
      }
      dist00(correcta);
      claves = [claveLim(r, arriba, abajo)];
      datos.r = r; datos.s = s2; datos.p = p; datos.lado = lado;
    } else if (que === 'dos') {
      // (x − r)(x − s)/((x − r)(x − t)) → (r − s)/(r − t).
      var s3, t3;
      for (var i2 = 0; i2 < 300; i2++) {
        r = nz(-7, 7); s3 = rint(-9, 9); t3 = rint(-9, 9);
        if (s3 !== r && t3 !== r && s3 !== t3 && Math.abs(r - s3) <= 14 && Math.abs(r - t3) <= 14) break;
      }
      if (s3 === r || t3 === r || s3 === t3) return null;
      var Nn = por(binom(r), binom(s3)), Dd = por(binom(r), binom(t3));
      var dosF = function (u) { return u === 0 ? 'x' + facP(r) : facP(r) + facP(u); };
      if (Math.abs(Nn[0]) > 40 || Math.abs(Dd[0]) > 40) return null;
      arriba = pol(Nn); abajo = pol(Dd);
      enun = lim(r) + ' ' + fr(arriba, abajo);
      correcta = valFr(r - s3, r - t3);
      pasos = [sustituye(r, 0, 0), 'Arriba, ' + arriba + ' = ' + dosF(s3) + '; abajo, ' + abajo + ' = ' + dosF(t3) + '. Se cancela ' + facP(r) + '.',
        'Queda ' + facP(s3) + '/' + facP(t3) + ': ' + cociente(r - s3, r - t3) + '.'];
      tail = cola(pasos);
      if (r + t3 !== 0) fijas.push({ val: valFr(r + s3, r + t3), err: 'Revisa los signos de los factores que quedan: ' + fac(s3) + ' y ' + fac(t3) + '.' + tail });
      otras.push({ val: valFr(r - t3, r - s3), err: 'La volteaste: arriba queda ' + fac(s3) + '.' + tail });
      if (t3 !== 0) otras.push({ val: valFr(s3, t3), err: 'No te quedes con los números de los factores: sustituye x = ' + num(r) + ' en ' + fac(s3) + ' y en ' + fac(t3) + '.' + tail });
      dist00(correcta);
      claves = [claveLim(r, arriba, abajo)];
      datos.r = r; datos.s = s3; datos.t = t3;
    } else if (que === 'comun') {
      // (px² + qx)/x en 0 → q; (px² + qx)/(kx) en 0 → q/k; (px² − prx)/(x − r) → pr.
      var pc = nz(-6, 6), forma2 = nivel === 1 ? azar(['a', 'c']) : azar(['a', 'b', 'c']);
      if (forma2 === 'c') {
        r = nz(-6, 6);
        var Nc = [0, -pc * r, pc];
        arriba = pol(Nc); abajo = fac(r);
        correcta = valNum(pc * r);
        enun = lim(r) + ' ' + fr(arriba, abajo);
        pasos = [sustituye(r, 0, 0), 'Factor común: ' + arriba + ' = ' + (Math.abs(pc) === 1 ? (pc < 0 ? MIN : '') : num(pc)) + 'x' + facP(r) + '. Se cancela ' + facP(r) + '.',
          'Queda ' + pol([0, pc]) + ': ' + (Math.abs(pc) === 1 ? (pc < 0 ? MIN : '') : num(pc) + ' · ') + par(r) + ' = ' + negritas(num(pc * r)) + '.'];
        tail = cola(pasos);
        fijas.push({ val: valNum(pc), err: 'Después de cancelar queda ' + pol([0, pc]) + ': falta sustituir x = ' + num(r) + '.' + tail });
        otras.push({ val: valNum(-pc * r), err: 'Cuida los signos.' + tail });
        if (Math.abs(r) !== 1) otras.push({ val: valNum(r), err: 'Te faltó el ' + num(pc) + ' del factor común.' + tail });
        claves = [claveLim(r, arriba, abajo)];
        datos.p = pc; datos.r = r; datos.forma = 'c';
      } else {
        r = 0;
        var qc = nz(-9, 9), kc = forma2 === 'b' ? azar([2, 3, 4, 5, -2]) : 1;
        while (forma2 === 'b' && Math.abs(qc) === Math.abs(kc)) qc = nz(-9, 9);
        arriba = pol([0, qc, pc]); abajo = pol([0, kc]);
        correcta = valFr(qc, kc);
        enun = lim(0) + ' ' + fr(arriba, abajo);
        pasos = [sustituye(0, 0, 0), 'Saca la x de arriba: ' + arriba + ' = x(' + pol([qc, pc]) + '). Se cancela la x.',
          'Queda ' + (kc === 1 ? pol([qc, pc]) : '(' + pol([qc, pc]) + ')/' + par(kc)) + ', y en 0 da ' + negritas(frL(qc, kc)) + '.'];
        tail = cola(pasos);
        fijas.push({ val: valFr(pc, kc), err: 'En 0, lo que queda es el número solo, ' + num(qc) + ': el término con x da 0.' + tail });
        if (kc !== 1) otras.push({ val: valNum(qc), err: 'Falta dividir entre el ' + num(kc) + ' de abajo.' + tail });
        otras.push({ val: valFr(pc + qc, kc), err: 'En x = 0, ' + pol([0, pc]) + ' vale 0.' + tail });
        claves = [claveLim(0, arriba, abajo)];
        datos.p = pc; datos.q = qc; datos.k = kc; datos.r = 0; datos.forma = forma2;
      }
      dist00(correcta);
    } else if (que === 'cubos') {
      // (x³ − s³)/(x − s) → 3s²; (x³ + s³)/(x + s) en −s → 3s²; (x − s)/(x³ − s³) → 1/(3s²); y entre una diferencia de
      // cuadrados: (x³ ∓ s³)/(x² − s²) en ±s → 3s²/(±2s).
      var sc = rint(1, 5), forma3 = azar(['dif', 'dif', 'suma', 'inv', 'cc', 'cc']), suma3 = forma3 === 'suma' || (forma3 === 'cc' && coin());
      r = suma3 ? -sc : sc;
      var cubo = 'x<sup>3</sup> ' + (suma3 ? '+ ' : '− ') + sc * sc * sc, val3 = 3 * sc * sc, cuad = 'x<sup>2</sup> − ' + sc * sc;
      var mediano = 'x<sup>2</sup> ' + (suma3 ? '− ' : '+ ') + (sc === 1 ? '' : sc) + 'x + ' + sc * sc;
      var tres = sc * sc + ' + ' + sc * sc + ' + ' + sc * sc;
      if (forma3 === 'inv') { arriba = fac(r); abajo = cubo; correcta = valFr(1, val3); }
      else if (forma3 === 'cc') { arriba = cubo; abajo = cuad; correcta = valFr(val3, 2 * r); }
      else { arriba = cubo; abajo = fac(r); correcta = valNum(val3); }
      enun = lim(r) + ' ' + fr(arriba, abajo);
      var deCubos = (suma3 ? 'Suma' : 'Diferencia') + ' de cubos: ' + cubo + ' = ' + facP(r) + '(' + mediano + ')';
      pasos = [sustituye(r, 0, 0),
        forma3 === 'cc' ? 'Arriba, ' + deCubos.charAt(0).toLowerCase() + deCubos.slice(1) + '; abajo, ' + cuad + ' = ' + facP(r) + facP(-r) + '. Se cancela ' + facP(r) + '.'
          : deCubos + '. Se cancela ' + facP(r) + '.',
        forma3 === 'inv' ? 'Queda 1/(' + mediano + '): 1/(' + tres + ') = ' + negritas(frL(1, val3)) + '.'
          : forma3 === 'cc' ? 'Queda (' + mediano + ')/' + facP(-r) + ': ' + cociente(val3, 2 * r) + '.'
            : 'Queda ' + mediano + ': ' + tres + ' = ' + negritas(String(val3)) + '.'];
      tail = cola(pasos);
      var v2 = 2 * sc * sc, v1 = sc * sc;
      var signoMedio = 'Cuida el signo de en medio: en ' + (suma3 ? 'la suma' : 'la diferencia') + ' de cubos es ' + (suma3 ? '−' : '+') + (sc === 1 ? '' : sc) + 'x, y en x = ' + num(r) + ' suma.';
      if (forma3 === 'inv') {
        fijas.push({ val: valNum(val3), err: 'Lo volteaste: el factor que sobra queda abajo.' + tail });
        otras.push({ val: valFr(1, v2), err: 'El factor de los cubos tiene tres términos: ' + mediano + '.' + tail });
        otras.push({ val: valFr(1, v1), err: signoMedio + tail });
      } else if (forma3 === 'cc') {
        fijas.push({ val: valNum(val3), err: 'Abajo también queda algo: ' + fac(-r) + ', que en x = ' + num(r) + ' vale ' + num(2 * r) + '.' + tail });
        otras.push({ val: valFr(2 * r, val3), err: 'La volteaste: arriba queda el factor de los cubos.' + tail });
        otras.push({ val: valFr(v2, 2 * r), err: 'El factor de los cubos tiene tres términos, con el de en medio: ' + mediano + '.' + tail });
        otras.push({ val: valFr(v1, 2 * r), err: signoMedio + tail });
      } else {
        fijas.push({ val: valNum(v2), err: 'El factor de los cubos tiene tres términos, con el de en medio: ' + mediano + '.' + tail });
        otras.push({ val: valNum(v1), err: signoMedio + tail });
        otras.push({ val: valNum(3 * sc), err: 'Revisa: ' + mediano + ' en x = ' + num(r) + ' da ' + tres + '.' + tail });
      }
      dist00(correcta);
      claves = [claveLim(r, arriba, abajo)];
      datos.r = r; datos.forma = forma3;
    } else if (que === 'conjugado') {
      // A: (√x − s)/(x − s²) en s² → 1/(2s). B: (x − s²)/(√x − s) → 2s. C: (√(x + c) − s)/(x − a) con a + c = s² →
      // 1/(2s). D: (s − √(x + c))/(x − a) → −1/(2s).
      var sk = rint(1, 6), forma4 = nivel === 2 ? azar(['A', 'A', 'B', 'C', 'C']) : azar(['A', 'B', 'C', 'C', 'D']), ck = 0, ak;
      if (forma4 === 'C' || forma4 === 'D') {
        for (var i4 = 0; i4 < 200; i4++) { sk = rint(2, 6); ck = nz(-9, 9); ak = sk * sk - ck; if (ak !== 0 && Math.abs(ak) <= 30) break; }
      } else ak = sk * sk;
      var raiz = ck === 0 ? '√x' : '√(' + pol([ck, 1]) + ')';
      var resta = raiz + ' − ' + sk, conj = raiz + ' + ' + sk, lineal = fac(ak);
      if (forma4 === 'A' || forma4 === 'C') { arriba = resta; abajo = lineal; correcta = valFr(1, 2 * sk); }
      else if (forma4 === 'B') { arriba = lineal; abajo = resta; correcta = valNum(2 * sk); }
      else { arriba = sk + ' − ' + raiz; abajo = lineal; correcta = valFr(-1, 2 * sk); }
      enun = lim(ak) + ' ' + fr(arriba, abajo);
      var adentro = ck === 0 ? 'x' : pol([ck, 1]);
      pasos = ['Con x = ' + num(ak) + ', ' + raiz + ' = ' + sk + ': sale 0/0, y hay una raíz.',
        'Multiplica arriba y abajo por el conjugado, ' + (forma4 === 'D' ? sk + ' + ' + raiz : conj) + ': ' + (forma4 === 'B' ? 'abajo' : 'arriba') + ' queda ' +
          (forma4 === 'D' ? sk * sk + ' − (' + adentro + ') = ' + MIN + '(' + lineal + ')' : ck === 0 ? lineal : '(' + adentro + ') − ' + sk * sk + ' = ' + lineal) + '. Se cancela ' + lineal + '.',
        forma4 === 'B' ? 'Queda ' + conj + ': ' + sk + ' + ' + sk + ' = ' + negritas(String(2 * sk)) + '.'
          : 'Queda ' + (forma4 === 'D' ? MIN : '') + '1/(' + (forma4 === 'D' ? sk + ' + ' + raiz : conj) + '): ' + (forma4 === 'D' ? MIN : '') + '1/(' + sk + ' + ' + sk + ') = ' + negritas(frL(forma4 === 'D' ? -1 : 1, 2 * sk)) + '.'];
      tail = cola(pasos);
      if (forma4 === 'B') {
        fijas.push({ val: valNum(sk), err: 'Queda ' + conj + ', y en x = ' + num(ak) + ' suma las dos: ' + sk + ' + ' + sk + '.' + tail });
        otras.push({ val: valFr(1, 2 * sk), err: 'Lo volteaste: el conjugado queda arriba.' + tail });
        otras.push({ val: valNum(sk * sk), err: 'Queda ' + conj + ': ' + sk + ' + ' + sk + ', no ' + sk + ' · ' + sk + '.' + tail });
      } else {
        var sg = forma4 === 'D' ? -1 : 1;
        fijas.push({ val: valFr(sg, sk), err: 'Abajo queda ' + conj + ', que en x = ' + num(ak) + ' suma las dos: ' + sk + ' + ' + sk + '.' + tail });
        otras.push({ val: valNum(sg * 2 * sk), err: 'Lo volteaste: el conjugado queda abajo.' + tail });
        if (forma4 === 'D') otras.push({ val: valFr(1, 2 * sk), err: 'Cuida el signo: arriba quedó ' + MIN + '(' + lineal + ').' + tail });
        else otras.push({ val: valFr(1, sk * sk), err: 'Abajo queda ' + conj + ': ' + sk + ' + ' + sk + ', no ' + sk + ' · ' + sk + '.' + tail });
      }
      otras.push({ val: NO_EXISTE, err: 'El conjugado cambia el signo de en medio. Con el mismo signo, abajo vuelve a salir 0 y no se cancela nada.' + tail });
      if (correcta.k !== 'q:0/1') respaldo.push({ val: valNum(0), err: ERR_00.cero + tail });
      respaldo.push({ val: INDETERMINADO, err: ERR_00.indet + tail });
      claves = [claveLim(ak, arriba, abajo)];
      datos.s = sk; datos.c = ck; datos.a = ak; datos.forma = forma4;
    } else if (que === 'entre0') {
      // Un número entre 0: arriba no da 0 y abajo sí. El límite no existe.
      var aa, nC, dC, nV;
      for (var i5 = 0; i5 < 200; i5++) {
        aa = nz(-6, 6);
        nC = coin(nivel === 3 ? 0.6 : 0.3) ? [rint(-9, 9), rint(-5, 5), azar([1, 1, 2, -1])] : [rint(-9, 9), nz(-5, 5)];
        dC = coin(nivel === 3 ? 0.4 : 0.15) ? por(binom(aa), binom(nz(-6, 6))) : binom(aa);
        nV = valor(nC, aa);
        if (nV !== 0 && Math.abs(nV) <= 40 && Math.abs(nC[0]) <= 10 && valor(dC, aa) === 0 && Math.abs(dC[0]) <= 36) break;
      }
      // Si abajo hay un trinomio, ninguno de sus factores puede cancelarse con los de arriba.
      arriba = pol(nC); abajo = pol(dC);
      enun = lim(aa) + ' ' + fr(arriba, abajo);
      correcta = NO_EXISTE;
      pasos = ['Con x = ' + num(aa) + ', arriba sale ' + num(nV) + ' y abajo 0: un número entre 0, no 0/0.', 'No hay nada que cancelar: cerca de ' + num(aa) + ' la función crece sin fin. ' + negritas('No existe') + '.'];
      tail = cola(pasos);
      fijas.push({ val: valNum(0), err: 'Un número entre 0 no es 0: la función crece sin fin.' + tail });
      otras.push({ val: valNum(nV), err: 'Abajo sale 0, no 1: no se puede quedar el ' + num(nV) + ' de arriba.' + tail });
      otras.push({ val: INDETERMINADO, err: 'Indeterminado es 0/0. Aquí arriba sale ' + num(nV) + ', no 0.' + tail });
      respaldo.push({ val: valNum(-nV), err: 'Abajo sale 0: el límite no existe.' + tail });
      claves = [claveLim(aa, arriba, abajo)];
      datos.n = nC; datos.d = dC; datos.a = aa; r = aa;
    } else {
      // ¿Qué sale al sustituir? Un límite de cualquiera de los otros tipos.
      texto = true;
      ask = 'Qué sale al sustituir';
      var tipo = azar(['00', '00', 'k0', 'numero', 'cero']), a6, nC6, dC6;
      for (var i6 = 0; i6 < 300; i6++) {
        a6 = nz(-6, 6);
        if (tipo === '00') { var s6 = rint(-6, 6); if (s6 === a6) continue; nC6 = por(binom(a6), binom(s6)); dC6 = coin() ? binom(a6) : por(binom(a6), binom(nz(-6, 6))); }
        else if (tipo === 'k0') { nC6 = [rint(-9, 9), nz(-5, 5)]; dC6 = binom(a6); }
        else if (tipo === 'numero') { nC6 = [rint(-9, 9), nz(-5, 5)]; dC6 = [rint(-9, 9), azar([1, 2, -1])]; }
        else { nC6 = binom(a6); dC6 = [rint(-9, 9), azar([1, 2, -1])]; }
        var nv6 = valor(nC6, a6), dv6 = valor(dC6, a6);
        var ok6 = tipo === '00' ? nv6 === 0 && dv6 === 0 : tipo === 'k0' ? nv6 !== 0 && dv6 === 0 : tipo === 'numero' ? nv6 !== 0 && dv6 !== 0 : nv6 === 0 && dv6 !== 0;
        if (ok6 && Math.abs(nC6[0]) <= 36 && Math.abs(dC6[0]) <= 36 && Math.abs(nv6) <= 40 && Math.abs(dv6) <= 40) break;
      }
      r = a6;
      arriba = pol(nC6); abajo = pol(dC6);
      enun = lim(a6) + ' ' + fr(arriba, abajo);
      var nv7 = valor(nC6, a6), dv7 = valor(dC6, a6);
      var O = {
        '00': valTxt('0/0: falta factorizar'), k0: valTxt('Número entre 0: no existe'),
        numero: valTxt('Un número: el límite'), cero: valTxt('0 entre un número: es 0')
      };
      correcta = O[tipo];
      pasos = ['Con x = ' + num(a6) + ', arriba sale ' + num(nv7) + ' y abajo ' + num(dv7) + '.',
        negritas(tipo === '00' ? '0/0: falta trabajo, factoriza y cancela' : tipo === 'k0' ? 'Un número entre 0: el límite no existe' : tipo === 'numero' ? 'Un número, ' + frL(nv7, dv7) + ': ése es el límite' : '0 entre ' + num(dv7) + ' es 0: el límite es 0') + '.'];
      tail = cola(pasos);
      var errs = {
        '00': tipo === 'k0' ? 'Arriba no sale 0, sale ' + num(nv7) + ': no es 0/0.' : tipo === 'cero' ? 'Abajo no sale 0, sale ' + num(dv7) + ': 0 entre un número es 0.' : 'Arriba y abajo salen ' + num(nv7) + ' y ' + num(dv7) + ': no es 0/0.',
        k0: tipo === '00' ? 'Arriba también sale 0: es 0/0, y eso pide factorizar.' : 'Abajo sale ' + num(dv7) + ', no 0.',
        numero: tipo === '00' ? '0/0 no es un número: es indeterminado.' : tipo === 'k0' ? 'Abajo sale 0: entre 0 no se divide.' : 'Arriba sale 0: 0 entre ' + num(dv7) + ' es 0.',
        cero: tipo === '00' ? 'Abajo también sale 0: es 0/0, no 0 entre un número.' : 'Arriba sale ' + num(nv7) + ', no 0.'
      };
      Object.keys(O).forEach(function (kk) { if (kk !== tipo) fijas.push({ val: O[kk], err: errs[kk] + tail }); });
      claves = [claveLim(a6, arriba, abajo)];
      datos.n = nC6; datos.d = dC6; datos.a = a6; datos.tipo = tipo;
    }
    datos.claves = claves; datos.r = r;
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, { tema: 'Indeterminados', ask: ask, texto: texto, pasos: pasos, datos: datos });
  }

  /* ================= lim-infinito ================= */
  // Un polinomio de grado g con coeficiente principal p y los demás al azar (con algunos ceros).
  function polAzar(g, p, ceros) {
    var c = [];
    for (var i = 0; i < g; i++) c.push(coin(ceros) ? 0 : nz(-9, 9));
    c.push(p);
    return c;
  }
  function terminosDe(c) { return c.filter(function (k) { return k !== 0; }).length; }
  function armaInfinito(nivel) {
    var que = sorteo(nivel === 1 ? [['uno', 1], ['grados', 1.9]] : nivel === 2 ? [['grados', 3], ['costo', 1]] : [['grados', 4], ['costo', 1]]);
    var enun, correcta, pasos, tail, fijas = [], otras = [], respaldo = [], claves, datos = { subtipo: que }, ask = 'El límite', texto = false;
    if (que === 'uno') {
      // c + k/x, k/x o k/x², c − k/x.
      var c = rint(-10, 10), k = rint(1, 12), g = azar([1, 1, 2]), signo = coin() ? 1 : -1;
      var xg = 'x' + (g === 2 ? '<sup>2</sup>' : '');
      var ex = c === 0 ? (signo < 0 ? MIN : '') + fr(k, xg) : num(c) + (signo < 0 ? ' − ' : ' + ') + fr(k, xg);
      enun = lim('∞') + ' ' + (c === 0 ? ex : '(' + ex + ')');
      correcta = valNum(c);
      pasos = ['Mientras más crece x, ' + k + '/' + (g === 2 ? 'x<sup>2</sup>' : 'x') + ' se acerca más a 0: con x = 1,000 vale ' + (k / Math.pow(1000, g)).toString().replace(/e-(\d+)/, '×10<sup>−$1</sup>') + '.',
        c === 0 ? 'El límite es ' + negritas('0') + '.' : 'Queda ' + num(c) + (signo < 0 ? ' − ' : ' + ') + '0 = ' + negritas(num(c)) + '.'];
      tail = cola(pasos);
      fijas.push({ val: valNum(c + signo * k), err: 'Al infinito, ' + k + '/x no vale ' + k + ': se va a 0.' + tail });
      otras.push({ val: NO_EXISTE, err: 'Sí existe: la fracción se acerca a 0, sin llegar, y lo demás se queda.' + tail });
      if (c !== 0) otras.push({ val: valNum(0), err: 'La fracción se va a 0, pero el ' + num(c) + ' se queda.' + tail });
      otras.push({ val: valNum(signo * k), err: 'Al infinito, ' + k + '/x se va a 0, no a ' + k + '.' + tail });
      respaldo.push({ val: valNum(c + 1), err: 'La fracción se va a 0, no a 1.' + tail });
      respaldo.push({ val: valNum(-c), err: 'Cuida el signo.' + tail });
      claves = [claveLim('∞', c === 0 ? (signo < 0 ? MIN : '') + k : num(c) + (signo < 0 ? '−' : '+') + k, xg)];
      // La clave de c ± k/x: 'inf|c+k|x' (el número, el signo y lo de arriba; abajo, x o x^2).
      datos.c = c; datos.k = k; datos.g = g; datos.signo = signo;
    } else if (que === 'grados') {
      var n, m, rel = sorteo(nivel === 1 ? [['igual', 2.2], ['menor', 1], ['mayor', 1]] : [['igual', 2], ['menor', 1.2], ['mayor', 1.2]]);
      var maxG = nivel === 3 ? 3 : 2;
      if (rel === 'igual') { n = m = rint(1, maxG); }
      else if (rel === 'menor') { m = rint(2, maxG); n = rint(1, m - 1); }
      else { n = rint(2, maxG); m = rint(1, n - 1); }
      var p = nz(-9, 9), q = nz(-9, 9);
      if (nivel === 1) { p = nz(-6, 6); q = azar([1, 2, 3, 1, 4, 5]); }
      var ceros = nivel === 1 ? 0.55 : 0.35;
      var N = polAzar(n, p, ceros), D = polAzar(m, q, ceros);
      if (nivel === 1 && terminosDe(N) + terminosDe(D) > 4) { N = polAzar(n, p, 0.8); D = polAzar(m, q, 0.8); }
      var arriba = pol(N), abajo = pol(D);
      enun = lim('∞') + ' ' + fr(arriba, abajo);
      var xn = 'x' + (Math.max(n, m) > 1 ? '<sup>' + Math.max(n, m) + '</sup>' : '');
      if (rel === 'igual') {
        correcta = valFr(p, q);
        pasos = ['Los dos son de grado ' + n + '. Al dividir entre ' + xn + ', todo lo que lleva x abajo se va a 0.', 'Queda el cociente de los coeficientes principales: ' + cociente(p, q) + '.'];
      } else if (rel === 'menor') {
        correcta = valNum(0);
        pasos = ['Arriba es de grado ' + n + ' y abajo de grado ' + m + ': el de abajo es mayor.', 'Al dividir entre ' + xn + ', arriba todo se va a 0 y abajo queda ' + num(q) + ': el límite es ' + negritas('0') + '.'];
      } else {
        correcta = NO_EXISTE;
        pasos = ['Arriba es de grado ' + n + ' y abajo de grado ' + m + ': el de arriba es mayor.', 'El cociente crece sin fin: ' + negritas('No existe') + '.'];
      }
      tail = cola(pasos);
      if (rel === 'igual') {
        if (p !== q) fijas.push({ val: valNum(1), err: 'Con el mismo grado el límite no es 1: es el cociente de los coeficientes principales.' + tail });
        if (Math.abs(p) !== Math.abs(q)) otras.push({ val: valFr(q, p), err: 'Lo volteaste: arriba va el coeficiente principal de arriba, ' + num(p) + '.' + tail });
        otras.push({ val: valNum(0), err: 'Los grados son iguales: no se va a 0.' + tail });
        otras.push({ val: NO_EXISTE, err: 'Los grados son iguales: el cociente se acerca a ' + frL(p, q) + '.' + tail });
        if (N[0] && D[0]) otras.push({ val: valFr(N[0], D[0]), err: 'Al infinito no cuentan los números solos, sino los términos de mayor potencia.' + tail });
      } else if (rel === 'menor') {
        fijas.push({ val: valFr(p, q), err: 'Los coeficientes principales sólo cuentan si los grados son iguales. Aquí el de abajo es mayor: se va a 0.' + tail });
        otras.push({ val: NO_EXISTE, err: (terminosDe(N) > terminosDe(D) ? 'Lo que cuenta es el grado, no cuántos términos hay. ' : '') + 'El de abajo es de mayor grado: el cociente se va a 0.' + tail });
        if (N[0] && D[0]) otras.push({ val: valFr(N[0], D[0]), err: 'Al infinito no cuentan los números solos.' + tail });
        respaldo.push({ val: valNum(1), err: 'Los grados no son iguales: el de abajo es mayor y se va a 0.' + tail });
      } else {
        fijas.push({ val: valFr(p, q), err: 'Los coeficientes principales sólo cuentan si los grados son iguales. Aquí el de arriba es mayor: crece sin fin.' + tail });
        otras.push({ val: valNum(0), err: (terminosDe(D) > terminosDe(N) ? 'Lo que cuenta es el grado, no cuántos términos hay. ' : '') + 'El de arriba es de mayor grado: crece sin fin, no se va a 0.' + tail });
        if (N[0] && D[0]) otras.push({ val: valFr(N[0], D[0]), err: 'Al infinito no cuentan los números solos.' + tail });
        respaldo.push({ val: valNum(1), err: 'Los grados no son iguales: el de arriba es mayor y crece sin fin.' + tail });
      }
      if (rel === 'igual') respaldo.push({ val: valFr(-p, q), err: 'Cuida los signos: ' + num(p) + '/' + par(q) + '.' + tail });
      claves = [claveLim('∞', arriba, abajo)];
      datos.N = N; datos.D = D; datos.rel = rel;
    } else {
      // El costo promedio: (fijo + cada · x)/x → cada.
      texto = true;
      // [cosa, de qué es el costo fijo (con su artículo), o / a para «cada uno» o «cada una»].
      var cosas = [['playeras', 'del diseño', 'a'], ['tazas', 'del molde', 'a'], ['gorras', 'del bordado', 'a'], ['libretas', 'de la placa de impresión', 'a'],
        ['pulseras', 'de la máquina', 'a'], ['carteles', 'del diseño', 'o'], ['llaveros', 'del molde', 'o'], ['botellas', 'de la etiqueta', 'a'],
        ['mochilas', 'del diseño', 'a'], ['separadores', 'de la placa de impresión', 'o'], ['cuadernos', 'de la portada', 'o'], ['vasos', 'del molde', 'o']];
      var cosa = azar(cosas), fijo = azar([200, 300, 400, 500, 600, 800, 900, 1000, 1200, 1500, 1800, 2000, 2400, 2500, 3000, 3600, 4000, 4500, 5000, 6000]);
      var cada = rint(nivel === 2 ? 5 : 8, nivel === 2 ? 60 : 150), uno = 'cada un' + cosa[2];
      ask = 'A qué se acerca lo que sale ' + uno;
      var miles = function (v) { return v >= 1000 ? Math.floor(v / 1000) + ',' + String(v % 1000).padStart(3, '0') : String(v); };
      enun = 'Hacer x ' + cosa[0] + ' cuesta ' + miles(fijo) + ' + ' + cada + 'x pesos: ' + miles(fijo) + ' ' + cosa[1] + ' y ' + cada + ' por ' + uno + '. Se hacen muchísim' + cosa[2] + 's.';
      correcta = valTxt(cada + ' pesos');
      var con100 = fijo / 100 + cada;
      pasos = [(cosa[2] === 'a' ? 'Cada una' : 'Cada uno') + ' sale en (' + miles(fijo) + ' + ' + cada + 'x)/x = ' + miles(fijo) + '/x + ' + cada + '.', 'Al infinito, ' + miles(fijo) + '/x se va a 0: se acerca a ' + negritas(cada + ' pesos') + '.'];
      tail = cola(pasos);
      fijas.push({ val: valTxt(miles(fijo) + ' pesos'), err: 'Ése es el costo fijo, que se reparte entre tod' + cosa[2] + 's: cada vez pesa menos.' + tail });
      otras.push({ val: valTxt(miles(fijo + cada) + ' pesos'), err: 'El costo fijo se reparte entre ' + (cosa[2] === 'a' ? 'todas las ' : 'todos los ') + cosa[0] + ': no se suma entero a ' + uno + '.' + tail });
      otras.push({ val: valTxt('0 pesos'), err: 'Lo que se va a 0 es la parte del costo fijo; ' + uno + ' sigue costando ' + cada + '.' + tail });
      if (Number.isInteger(con100)) otras.push({ val: valTxt(con100 + ' pesos'), err: 'Eso sale ' + uno + ' si se hacen 100, no muchísim' + cosa[2] + 's.' + tail });
      respaldo.push({ val: valTxt(miles(fijo * cada) + ' pesos'), err: 'No se multiplican: el costo fijo se reparte.' + tail });
      claves = ['costo|' + fijo + '|' + cada];
      datos.fijo = fijo; datos.cada = cada; datos.cosa = cosa[0];
    }
    datos.claves = claves;
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, { tema: 'Al infinito', ask: ask, texto: texto, pasos: pasos, datos: datos }, que === 'costo' ? 10000000 : LIMITE);
  }

  /* ================= lim-formal ================= */
  function armaFormal(nivel) {
    var que = nivel === 1 ? 'laterales' : nivel === 2 ? (coin(0.6) ? 'laterales' : 'valor') : (coin(0.7) ? 'delta' : 'laterales');
    var a, enun, correcta, pasos, tail, fijas = [], otras = [], respaldo = [], claves, datos = { subtipo: que }, ask = 'El límite', texto = true;
    if (que === 'laterales') {
      // f(x) = I(x) si x < a; D(x) si x ≥ a. A veces coinciden.
      var I, D, L1, L2, iguales = coin(0.35);
      for (var it = 0; it < 300; it++) {
        a = nivel === 1 ? rint(-4, 4) : rint(-5, 5);
        I = nivel === 3 && coin(0.5) ? [rint(-9, 9), rint(-4, 4), azar([1, -1])] : [rint(-9, 9), nivel === 1 ? azar([1, -1, 2]) : nz(-4, 4)];
        D = nivel === 3 && coin(0.5) ? [rint(-9, 9), rint(-4, 4), azar([1, -1])] : [rint(-9, 9), nivel === 1 ? azar([1, -1, 2, -2]) : nz(-4, 4)];
        L1 = valor(I, a); L2 = valor(D, a);
        if (iguales) D[0] += L1 - L2, L2 = valor(D, a);
        if (Math.abs(D[0]) <= 12 && Math.abs(L1) <= 30 && Math.abs(L2) <= 30 && pol(I) !== pol(D) && (iguales || L1 !== L2)) break;
      }
      var lado = azar(nivel === 1 ? [-1, 1, 0] : [-1, 1, 0, 0]);
      enun = 'f(x) = ' + pol(I) + ' si x &lt; ' + num(a) + ', y f(x) = ' + pol(D) + ' si x ≥ ' + num(a) + '. <span class="lim-junto">' + (lado ? limLado(a, lado) : lim(a)) + ' f(x)</span>';
      ask = lado < 0 ? 'El límite por la izquierda' : lado > 0 ? 'El límite por la derecha' : 'El límite';
      var izq = 'Por la izquierda, x &lt; ' + num(a) + ': va ' + pol(I) + ', que en ' + num(a) + ' da ' + num(L1) + '.';
      var der = 'Por la derecha, x ≥ ' + num(a) + ': va ' + pol(D) + ', que en ' + num(a) + ' da ' + num(L2) + '.';
      if (lado < 0) { correcta = valNum(L1); pasos = [izq.replace(/da (\S+)\.$/, 'da ' + negritas(num(L1)) + '.')]; }
      else if (lado > 0) { correcta = valNum(L2); pasos = [der.replace(/da (\S+)\.$/, 'da ' + negritas(num(L2)) + '.')]; }
      else {
        correcta = L1 === L2 ? valNum(L1) : NO_EXISTE;
        pasos = [izq, der, L1 === L2 ? 'Coinciden: el límite es ' + negritas(num(L1)) + '.' : 'No coinciden: el límite ' + negritas('no existe') + '.'];
      }
      tail = cola(pasos);
      if (lado) {
        var otro = lado < 0 ? L2 : L1;
        if (otro !== (lado < 0 ? L1 : L2)) fijas.push({ val: valNum(otro), err: 'Ésa es la otra fórmula: ' + (lado < 0 ? 'por la izquierda, con x menor que ' + num(a) + ', va ' + pol(I) : 'por la derecha, con x mayor que ' + num(a) + ', va ' + pol(D)) + '.' + tail });
        otras.push({ val: NO_EXISTE, err: 'Un límite lateral sólo mira un lado: ése sí existe.' + tail });
        var F = lado < 0 ? I : D, mv = valor(F, -a);
        if (a !== 0) otras.push({ val: valNum(mv), err: 'Sustituiste ' + num(-a) + ' en lugar de ' + num(a) + '.' + tail });
        respaldo.push({ val: valNum((lado < 0 ? L1 : L2) + 1), err: 'Revisa la cuenta.' + tail });
        respaldo.push({ val: valNum(-(lado < 0 ? L1 : L2)), err: 'Cuida los signos.' + tail });
      } else if (L1 === L2) {
        fijas.push({ val: NO_EXISTE, err: 'Aunque cambie de fórmula, por los dos lados llega a ' + num(L1) + ': el límite existe.' + tail });
        if (a !== 0) otras.push({ val: valNum(valor(I, -a)), err: 'Sustituiste ' + num(-a) + ' en lugar de ' + num(a) + '.' + tail });
        if (a !== 0) otras.push({ val: valNum(valor(D, -a)), err: 'Sustituiste ' + num(-a) + ' en lugar de ' + num(a) + '.' + tail });
        respaldo.push({ val: valNum(2 * L1), err: 'Los laterales no se suman: si coinciden, ése es el límite.' + tail });
        respaldo.push({ val: valNum(-L1), err: 'Cuida los signos.' + tail });
      } else {
        fijas.push({ val: valNum(L1), err: 'Ése es sólo el de la izquierda. Por la derecha llega a ' + num(L2) + ': no coinciden.' + tail });
        fijas.push({ val: valNum(L2), err: 'Ése es sólo el de la derecha. Por la izquierda llega a ' + num(L1) + ': no coinciden.' + tail });
        if ((L1 + L2) % 2 === 0) otras.push({ val: valNum((L1 + L2) / 2), err: 'El límite no es el promedio de los laterales: si no coinciden, no existe.' + tail });
        otras.push({ val: valNum(L1 + L2), err: 'Los laterales no se suman: si no coinciden, el límite no existe.' + tail });
      }
      claves = [claveA(a) + '|' + plano(pol(I)) + ';' + plano(pol(D))];
      datos.I = I; datos.D = D; datos.a = a; datos.lado = lado;
    } else if (que === 'valor') {
      // f(x) = P(x) si x ≠ a, y f(a) = v, con v distinto de P(a).
      var P, Lp, v;
      for (var iv = 0; iv < 200; iv++) {
        a = nz(-5, 5);
        P = coin(0.5) ? [rint(-9, 9), rint(-4, 4), azar([1, -1, 2])] : [rint(-9, 9), nz(-4, 4)];
        Lp = valor(P, a); v = rint(-9, 9);
        if (v !== Lp && Math.abs(Lp) <= 30) break;
      }
      enun = 'f(x) = ' + pol(P) + ' si x ≠ ' + num(a) + ', y f(' + num(a) + ') = ' + num(v) + '. <span class="lim-junto">' + lim(a) + ' f(x)</span>';
      correcta = valNum(Lp);
      pasos = ['El límite mira a qué se acerca f(x) cuando x se acerca a ' + num(a) + ', sin llegar: ahí va ' + pol(P) + '.', 'Sustituye: ' + negritas(num(Lp)) + '. Lo que vale justo en ' + num(a) + ', ' + num(v) + ', no cuenta.'];
      tail = cola(pasos);
      fijas.push({ val: valNum(v), err: 'Ése es lo que vale f justo en ' + num(a) + '. El límite es a lo que se acerca, no lo que vale.' + tail });
      otras.push({ val: NO_EXISTE, err: 'Que en ' + num(a) + ' valga otra cosa no impide el límite: por los dos lados se acerca a ' + num(Lp) + '.' + tail });
      otras.push({ val: valNum(valor(P, -a)), err: 'Sustituiste ' + num(-a) + ' en lugar de ' + num(a) + '.' + tail });
      respaldo.push({ val: valNum(Lp + v), err: 'No se suma lo que vale en el punto.' + tail });
      respaldo.push({ val: valNum(-Lp), err: 'Cuida los signos.' + tail });
      claves = [claveA(a) + '|' + plano(pol(P)) + ';f(' + a + ')=' + v];
      datos.P = P; datos.a = a; datos.v = v;
    } else {
      // La δ de una recta: f(x) = mx + b, L = ma + b, δ = ε/|m|. ε y δ en diezmilésimas.
      var m, b, L, eps, del;
      var EPS = [1000, 2000, 3000, 5000, 6000, 1200, 1500, 100, 200, 500, 600, 300, 400, 800, 120, 150, 10000, 4000, 8000, 9000, 2400, 3600];
      for (var id = 0; id < 400; id++) {
        m = nz(-10, 10); if (Math.abs(m) === 1) continue;
        b = rint(-10, 10); a = rint(-5, 5); L = m * a + b;
        eps = azar(EPS); del = eps / Math.abs(m);
        if (Number.isInteger(del) && del % 10 === 0 && Math.abs(L) <= 40) break;
      }
      if (!Number.isInteger(del) || del % 10 !== 0) return null;
      var recta = pol([b, m]);
      enun = '<span class="lim-junto">' + lim(a) + ' (' + recta + ') = ' + num(L) + '</span>, con ' + gr('ε') + ' = ' + dec(eps);
      ask = 'La delta más grande que lo garantiza';
      correcta = valDec(del);
      pasos = ['|f(x) − ' + par(L) + '| = |' + recta + ' − ' + par(L) + '| = ' + Math.abs(m) + '|' + fac(a) + '|.',
        'Eso es menor que ' + gr('ε') + ' justo cuando |' + fac(a) + '| &lt; ' + gr('ε') + '/' + Math.abs(m) + ': la ' + gr('δ') + ' más grande es ' + dec(eps) + '/' + Math.abs(m) + ' = ' + negritas(dec(del)) + '.'];
      tail = cola(pasos);
      fijas.push({ val: valDec(eps * Math.abs(m)), err: 'La pendiente estira las distancias: se divide ' + gr('ε') + ' entre ' + Math.abs(m) + ', no se multiplica.' + tail });
      otras.push({ val: valDec(eps), err: 'Con pendiente ' + num(m) + ', f(x) se mueve ' + Math.abs(m) + ' veces lo que x: ' + gr('δ') + ' tiene que ser más chica que ' + gr('ε') + '.' + tail });
      if (m < 0) fijas.push({ val: valDec(-del), err: gr('δ') + ' es una distancia: siempre positiva. Se divide entre |' + num(m) + '| = ' + Math.abs(m) + '.' + tail });
      var vuelta = Math.abs(m) * 10000 * 10000 / eps;
      if (Number.isInteger(vuelta) && vuelta <= 400 * 10000) otras.push({ val: valDec(vuelta), err: 'La volteaste: ' + gr('δ') + ' = ' + gr('ε') + '/' + Math.abs(m) + '.' + tail });
      if (L !== 0 && Math.abs(L) !== Math.abs(m) && Number.isInteger(eps / Math.abs(L))) otras.push({ val: valDec(eps / Math.abs(L)), err: 'Se divide entre la pendiente, ' + Math.abs(m) + ', no entre el límite, ' + num(L) + '.' + tail });
      if (b !== 0 && Math.abs(b) !== Math.abs(m) && Math.abs(b) !== 1 && Number.isInteger(eps / Math.abs(b))) otras.push({ val: valDec(eps / Math.abs(b)), err: 'Se divide entre la pendiente, ' + Math.abs(m) + ', no entre la ordenada, ' + num(b) + '.' + tail });
      if (Number.isInteger(eps / (2 * Math.abs(m)))) respaldo.push({ val: valDec(eps / (2 * Math.abs(m))), err: 'Ésa también lo garantiza, pero no es la más grande: basta ' + gr('ε') + '/' + Math.abs(m) + ', sin partirla a la mitad.' + tail });
      respaldo.push({ val: valDec(eps + Math.abs(m) * 10000), err: 'Se divide ' + gr('ε') + ' entre la pendiente, no se suma.' + tail });
      claves = ['δ|' + plano(recta) + '|' + a];
      datos.m = m; datos.b = b; datos.a = a; datos.L = L; datos.eps = eps; datos.del = del;
      texto = false;
    }
    datos.claves = claves;
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, { tema: 'Laterales y definición', ask: ask, texto: texto, pasos: pasos, datos: datos });
  }

  M.GENERADORES['lim-sustituir'] = sinRepetir(armaSustituir);
  M.GENERADORES['lim-indeterminados'] = sinRepetir(armaIndeterminados);
  M.GENERADORES['lim-infinito'] = sinRepetir(armaInfinito);
  M.GENERADORES['lim-formal'] = sinRepetir(armaFormal);
})();
