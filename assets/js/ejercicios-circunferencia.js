/*
 * ejercicios-circunferencia.js — generadores de la semana 17 (Matemáticas): la ecuación ordinaria de la
 * circunferencia, su centro y su radio, la forma general (de una a otra, completando el cuadrado) y si un punto
 * queda dentro, sobre o fuera, para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cuatro
 * generadores, con tres niveles cada uno. Los centros tienen coordenadas enteras de −9 a 9 y los puntos, de −10 a
 * 10. Los radios son enteros o una raíz simplificada (√13, 2√3). En la forma general, D y E son pares, así que el
 * centro sale entero, y todos los coeficientes son enteros. Todo se hace de cabeza: ningún número pasa de 400.
 *
 *   cir-centro     el centro y el radio, de la forma ordinaria (nivel 1, con radios enteros; nivel 2, también con
 *                  raíz) o de la general completando el cuadrado (niveles 2 y 3). Los errores: tomar el signo del
 *                  paréntesis como el del centro, olvidar la raíz (r = r²), cambiar el signo de una sola
 *                  coordenada, invertir h y k, dividir entre 2 en lugar de sacar la raíz, leer x² como centro en 1;
 *                  en la general, no tomar la mitad de D y E, no cambiarles el signo, no sumar del otro lado lo
 *                  que se sumó al completar (r² = −F) y pasar F sin cambiarle el signo.
 *   cir-ecuacion   la ecuación ordinaria con el centro y el radio, con el centro y un punto, o con los extremos de
 *                  un diámetro. Nivel 1: centro y radio enteros, y centro y un punto con las ternas 3-4-5 y 6-8-10;
 *                  nivel 2: también radios con raíz, cualquier punto y el diámetro; nivel 3: más centro y punto y
 *                  más diámetros. Los errores: el signo del centro, escribir r en lugar de r², 2r en lugar de r²,
 *                  elevar mal una raíz ((√7)² = 49, (2√3)² = 6), sumar las coordenadas en vez de restarlas, olvidar
 *                  los cuadrados, poner el centro en el punto; en el diámetro, usarlo como radio, restar en vez de
 *                  sacar el punto medio y partir d² a la mitad.
 *   cir-general    de la ordinaria a la general (todos los niveles), de la general a la ordinaria (2 y 3) y qué
 *                  representa una ecuación general: una circunferencia, un solo punto o ningún punto (2 y 3). Los
 *                  errores: desarrollar (x − 3)² sin el doble producto (x² + 9 o x² − 9), el signo o el 2 del doble
 *                  producto, pasar r² sumando u olvidarlo; al regresar, r² = −F, el signo del centro, pasar F sin
 *                  cambiarle el signo y no tomar la mitad; al decir qué es, ignorar el signo de r², creer que 0 no
 *                  da ningún punto o que un negativo da un punto.
 *   cir-posicion   si un punto queda dentro, sobre o fuera (todos los niveles), comparando (x − h)² + (y − k)² con
 *                  r², y cuál de cuatro puntos está sobre la circunferencia (2 y 3). Los errores: el signo del
 *                  centro, comparar con r en lugar de r², olvidar los cuadrados, sumar lo que avanza y lo que sube
 *                  como si fuera la distancia, cruzar las coordenadas; entre los puntos, uno sobre la de centro con
 *                  el signo cambiado, uno a r «en total», la esquina (r, r) y el centro.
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

  /* ---------- Números ---------- */
  // √n = k√s, con s libre de cuadrados.
  function raiz(n) {
    var k = 1, s = n;
    for (var f = 2; f * f <= s; f++) while (s % (f * f) === 0) { s /= f * f; k *= f; }
    return { k: k, s: s };
  }
  function esCuadrado(n) { var q = Math.round(Math.sqrt(n)); return n >= 0 && q * q === n; }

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
  function sorteo(pesos) {
    var total = 0, i;
    for (i = 0; i < pesos.length; i++) total += pesos[i][1];
    var x = Math.random() * total;
    for (i = 0; i < pesos.length; i++) { x -= pesos[i][1]; if (x < 0) return pesos[i][0]; }
    return pesos[pesos.length - 1][0];
  }

  /* ---------- Escritura ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  // Un número negativo, entre paréntesis: «(−3)».
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function cuad(s) { return s + '<sup>2</sup>'; }
  // La raíz con su techo, que abarca todo lo de adentro (circunferencia.css: .cir-raiz).
  function techo(s) { return '<span class="cir-raiz">√<span class="cir-raiz__dentro">' + s + '</span></span>'; }
  // El radio, si r² es r2: «5», «√13», «2√3».
  function radioH(r2) { var r = raiz(r2); return r.s === 1 ? String(r.k) : (r.k === 1 ? '' : r.k) + techo(r.s); }
  // r = √r²: «√25 = 5», «√13», «√12 = √4 · 3 = 2√3».
  function sacaRaiz(r2) {
    var r = raiz(r2);
    if (r.s === 1) return techo(r2) + ' = ' + r.k;
    if (r.k === 1) return techo(r2);
    return techo(r2) + ' = ' + techo((r.k * r.k) + ' · ' + r.s) + ' = ' + radioH(r2);
  }
  // r² con el radio: «6² = 36», «(√7)² = 7», «(2√3)² = 4 · 3 = 12».
  function alCuadrado(r2) {
    var r = raiz(r2);
    if (r.s === 1) return cuad(r.k) + ' = ' + r2;
    if (r.k === 1) return cuad('(' + techo(r.s) + ')') + ' = ' + r2;
    return cuad('(' + radioH(r2) + ')') + ' = ' + (r.k * r.k) + ' · ' + r.s + ' = ' + r2;
  }
  function pto(x, y) { return '(' + num(x) + ', ' + num(y) + ')'; }
  // (x − 3)², (x + 3)² o x², según h.
  function binomio(v, h) { return h === 0 ? cuad(v) : cuad('(' + v + ' ' + (h > 0 ? MIN : '+') + ' ' + Math.abs(h) + ')'); }
  function ordinaria(h, k, r2) { return binomio('x', h) + ' + ' + binomio('y', k) + ' = ' + num(r2); }
  // Un término con su signo, para seguir una suma: « − 6x», « + 10y», « + 18».
  function sigue(c, v) {
    if (c === 0) return '';
    var a = Math.abs(c);
    return (c < 0 ? ' ' + MIN + ' ' : ' + ') + (v && a === 1 ? '' : a) + (v || '');
  }
  // El primer término de una suma: «−6x», «x», «9».
  function primero(c, v) { var a = Math.abs(c); return (c < 0 ? MIN : '') + (v && a === 1 ? '' : a) + (v || ''); }
  function generalH(D, E, F) { return cuad('x') + ' + ' + cuad('y') + sigue(D, 'x') + sigue(E, 'y') + sigue(F, '') + ' = 0'; }
  // Un binomio al cuadrado, desarrollado: «x² − 6x + 9».
  function desarrollo(v, h) { return cuad(v) + sigue(-2 * h, v) + sigue(h * h, ''); }
  // Lo que da una coordenada del punto: «(6 − 3)²», «(−1 − (−2))²», «4²» si el centro está en 0.
  function resta(a, h) { return h === 0 ? cuad(par(a)) : cuad('(' + num(a) + ' ' + MIN + ' ' + par(h) + ')'); }
  // Una suma con sus signos, sin los ceros: «−9 + 9 + 16».
  function suma(lista) {
    var s = '';
    for (var i = 0; i < lista.length; i++) {
      if (lista[i] === 0) continue;
      s += s ? sigue(lista[i], '') : num(lista[i]);
    }
    return s || '0';
  }
  function negritas(s) { return '<b>' + s + '</b>'; }
  function compara(a, b) { return a < b ? ' &lt; ' : a === b ? ' = ' : ' &gt; '; }
  function veredicto(d2, c) { return d2 < c ? 'dentro' : d2 === c ? 'sobre' : 'fuera'; }

  /* ---------- Respuestas: { k: clave para comparar, h: lo que se ve } ---------- */
  // El centro y el radio; r2 es el cuadrado del radio que se ve («r = 25» lleva r2 = 625).
  function valCR(h, k, r2) { return { k: 'cr:' + h + ',' + k + ',' + r2, h: 'C' + pto(h, k) + ', r = ' + radioH(r2) }; }
  // Una opción que es una ecuación lleva la clase cir-ecu: en el reto de la tele (circunferencia.css), si las
  // opciones son ecuaciones van en una sola columna, porque dos por renglón se parten.
  function ecu(s) { return '<span class="cir-ecu">' + s + '</span>'; }
  function valOrd(h, k, r2) { return { k: 'o:' + h + ',' + k + ',' + r2, h: ecu(ordinaria(h, k, r2)) }; }
  // La ordinaria con algo que no es un entero del lado derecho (una raíz que no se elevó).
  function valOrdH(h, k, derecha, clave) { return { k: 'o:' + h + ',' + k + ',' + clave, h: ecu(binomio('x', h) + ' + ' + binomio('y', k) + ' = ' + derecha) }; }
  function valGen(D, E, F) { return { k: 'g:' + D + ',' + E + ',' + F, h: ecu(generalH(D, E, F)) }; }
  function valPt(x, y) { return { k: 'p:' + x + ',' + y, h: pto(x, y) }; }
  // Dentro, sobre o fuera, con la comparación que lleva a esa respuesta: «Dentro: 13 < 25».
  function valPos(d2, c) {
    var v = veredicto(d2, c);
    return { k: 'pos:' + d2 + ',' + c, h: (v === 'dentro' ? 'Dentro: ' : v === 'sobre' ? 'Sobre: ' : 'Fuera: ') + d2 + compara(d2, c) + c, v: v };
  }
  function txt(k, h) { return { k: 's:' + k, h: h }; }

  /* ---------- Lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: los ejemplos resueltos de matematicas/circunferencia.html: la escena ((x − 7)² + (y − 6)² = 25,
     con los puntos (10, 10), (3, 9), (4, 2) y (11, 3), y su forma general x² + y² − 14x − 12y + 60 = 0); x² + y² = 49;
     el centro y el radio de (x + 3)² + (y − 2)² = 25; la de centro (5, −2) y radio 4; la de centro (−1, 4) que pasa
     por (5, −4); la de centro (1, −3) que pasa por (3, 0), con r² = 13; la del diámetro de (−5, 8) a (7, −8); los
     puntos (−2, −3), (4, 2) y (6, −5) con (x − 1)² + (y + 2)² = 25; (x − 3)² + (y + 5)² = 16 a la general;
     x² + y² + 6x − 8y + 9 = 0 a la ordinaria; x² + y² + 6x + 2y + 14 = 0, que no es circunferencia, y
     x² + y² − 2x + 8y + 17 = 0, que es un solo punto; las trampas ((x + 2)² + (y − 5)² = 9, x² + y² = 16 y
     x² + y² + 4x − 5 = 0), y los dos ejemplos (x² + y² + 8x − 2y − 19 = 0 y el aspersor en (−2, 1) que moja hasta
     10 m, con la banca en (3, 8) y los juegos en (−7, 10)).
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-circunferencia.html), sacadas de sus
     datos: 221 claves de sus 158 ejercicios.
     Cómo se arma cada clave (las dos listas usan las mismas; números enteros, con el signo menos como el guion de
     teclado y sin espacios):
       'c:h,k,r2'        una circunferencia, por su centro (h, k) y r², en cualquiera de sus formas: la ordinaria o
                         la general, se pida su centro y su radio, pasarla de forma, qué representa o si un punto
                         queda dentro, sobre o fuera. (x + 3)² + (y − 2)² = 25 → 'c:-3,2,25'; x² + y² = 49 →
                         'c:0,0,49'. Una general se completa primero: x² + y² + 6x − 8y + 9 = 0 es
                         (x + 3)² + (y − 4)² = 16 → 'c:-3,4,16'; si r² sale 0 o negativo, va tal cual:
                         x² + y² + 6x + 2y + 14 = 0 → (x + 3)² + (y + 1)² = −4 → 'c:-3,-1,-4'. La usan los cuatro.
       'cp:h,k;x,y'      el centro (h, k) y un punto (x, y), sea para escribir la ecuación con el centro y un punto o
                         para ver si ese punto queda dentro, sobre o fuera: centro (−1, 4) por (5, −4) →
                         'cp:-1,4;5,-4'. La usan cir-ecuacion y cir-posicion.
       'dm:x1,y1;x2,y2'  los extremos de un diámetro, en orden: primero el de menor x (y, si empatan, el de menor
                         y). De (7, −8) a (−5, 8) → 'dm:-5,8;7,-8'. La usa cir-ecuacion.
     Un ejercicio lleva todas las claves que le tocan: con el centro y un punto, 'cp:…' y la 'c:…' de la
     circunferencia que sale; con un diámetro, 'dm:…' y su 'c:…'. Basta que una esté en la lista para que no salga. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la escena y su forma general
    'c:7,6,25',
    // la ecuación ordinaria: en el origen, leer el centro y el radio, y escribirla
    'c:0,0,49', 'c:-3,2,25', 'c:5,-2,16',
    // con un punto (r² = 100 y r² = 13) y con un diámetro
    'cp:-1,4;5,-4', 'c:-1,4,100', 'cp:1,-3;3,0', 'c:1,-3,13', 'dm:-5,8;7,-8', 'c:1,0,100',
    // dentro, sobre o fuera
    'c:1,-2,25', 'cp:1,-2;4,2', 'cp:1,-2;-2,-3', 'cp:1,-2;6,-5',
    // la forma general: a la general, a la ordinaria, la que no es circunferencia y la que es un punto
    'c:3,-5,16', 'c:-3,4,16', 'c:-3,-1,-4', 'c:1,-4,0',
    // las trampas
    'c:-2,5,9', 'c:0,0,16', 'c:-2,0,9',
    // ejemplo 1 y ejemplo 2 (el aspersor, con la banca y los juegos)
    'c:-4,1,36', 'c:-2,1,100', 'cp:-2,1;3,8', 'cp:-2,1;-7,10'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno: 221 claves de sus 158 ejercicios
    // (scratch/tareas/cuaderno/circunferencia/excluir-practica.json)
    'c:-1,-10,36', 'c:-1,-10,64', 'c:-1,-6,73', 'c:-1,10,27', 'c:-1,6,25', 'c:-1,9,34', 'c:-10,-4,90', 'c:-10,-5,16',
    'c:-10,-5,25', 'c:-10,-7,25', 'c:-10,0,18', 'c:-10,0,5', 'c:-10,0,81', 'c:-10,1,100', 'c:-10,2,32', 'c:-10,3,81',
    'c:-10,5,64', 'c:-10,7,50', 'c:-2,-10,25', 'c:-2,-2,9', 'c:-2,-6,109', 'c:-2,-6,144', 'c:-2,-8,-32', 'c:-2,0,49',
    'c:-2,10,16', 'c:-2,10,169', 'c:-2,4,1', 'c:-3,-10,16', 'c:-3,-10,2', 'c:-3,-10,50', 'c:-3,-8,36', 'c:-3,-9,121',
    'c:-3,1,16', 'c:-3,2,4', 'c:-4,-10,11', 'c:-4,-9,37', 'c:-4,10,20', 'c:-4,10,25', 'c:-4,3,36', 'c:-5,-1,4',
    'c:-5,-10,82', 'c:-5,-8,0', 'c:-5,10,13', 'c:-5,10,18', 'c:-5,4,5', 'c:-5,9,121', 'c:-6,-10,48', 'c:-6,10,49',
    'c:-6,9,17', 'c:-6,9,80', 'c:-7,-1,162', 'c:-7,-8,63', 'c:-7,0,196', 'c:-7,10,81', 'c:-7,2,-4', 'c:-7,4,144',
    'c:-7,9,200', 'c:-8,-2,50', 'c:-8,-3,1', 'c:-8,-6,28', 'c:-8,2,-1', 'c:-9,-2,19', 'c:-9,-6,29', 'c:-9,0,144',
    'c:-9,1,26', 'c:-9,2,169', 'c:-9,2,85', 'c:-9,6,0', 'c:-9,6,117', 'c:-9,7,40', 'c:0,-10,100', 'c:0,-10,8',
    'c:0,-7,1', 'c:0,-9,53', 'c:0,0,-9', 'c:0,0,121', 'c:0,0,25', 'c:0,0,27', 'c:0,0,45', 'c:0,0,81', 'c:0,0,85',
    'c:0,10,16', 'c:0,10,49', 'c:0,10,50', 'c:0,10,9', 'c:0,3,97', 'c:0,7,0', 'c:0,9,30', 'c:1,-1,16', 'c:1,-10,49',
    'c:1,-4,7', 'c:1,10,16', 'c:1,10,25', 'c:1,2,1', 'c:1,3,-24', 'c:1,5,20', 'c:1,7,4', 'c:10,-1,75', 'c:10,-2,45',
    'c:10,-2,64', 'c:10,-3,25', 'c:10,-3,74', 'c:10,-4,64', 'c:10,-5,4', 'c:10,-5,52', 'c:10,0,36', 'c:10,0,64',
    'c:10,3,9', 'c:10,4,100', 'c:2,-1,98', 'c:2,-3,121', 'c:2,-9,24', 'c:2,1,9', 'c:2,6,9', 'c:2,8,1', 'c:3,-10,1',
    'c:3,-10,64', 'c:3,-4,1', 'c:3,-4,121', 'c:3,-5,36', 'c:3,1,4', 'c:3,10,49', 'c:3,9,149', 'c:4,-10,16',
    'c:4,-10,36', 'c:4,-10,4', 'c:4,-5,36', 'c:4,-7,0', 'c:4,-8,121', 'c:4,7,26', 'c:4,9,28', 'c:4,9,29',
    'c:5,-10,81', 'c:5,-3,121', 'c:5,0,1', 'c:5,10,3', 'c:6,-10,25', 'c:6,-10,81', 'c:6,0,1', 'c:6,10,8', 'c:6,2,18',
    'c:7,-10,13', 'c:7,-3,121', 'c:7,-7,13', 'c:8,-1,1', 'c:8,-10,144', 'c:8,-3,196', 'c:8,-8,30', 'c:8,8,24',
    'c:9,-4,169', 'c:9,-6,14', 'c:9,0,41', 'c:9,2,14', 'c:9,3,85', 'c:9,3,90', 'c:9,4,65', 'c:9,4,98', 'c:9,6,121',
    'cp:-1,9;2,4', 'cp:-10,-5;-7,-1', 'cp:-10,0;-9,2', 'cp:-10,2;-6,6', 'cp:-10,5;-10,-3', 'cp:-2,-10;1,-6',
    'cp:-2,-2;-2,-5', 'cp:-2,-6;8,-3', 'cp:-2,10;0,9', 'cp:-3,-10;-3,-6', 'cp:-3,-10;4,-8', 'cp:-3,2;-1,2',
    'cp:-4,-9;1,-6', 'cp:-4,10;-1,6', 'cp:-4,3;-4,9', 'cp:-5,-10;-4,-1', 'cp:-5,10;-8,8', 'cp:-7,-1;2,-10',
    'cp:-9,-6;-4,-4', 'cp:-9,1;-4,2', 'cp:-9,7;-3,5', 'cp:0,-9;7,-7', 'cp:0,0;-6,7', 'cp:0,0;4,3', 'cp:0,9;5,7',
    'cp:1,-10;8,-10', 'cp:1,-1;-3,-1', 'cp:1,10;3,7', 'cp:1,10;4,6', 'cp:10,-2;2,-2', 'cp:10,-2;4,2', 'cp:10,-3;3,2',
    'cp:10,-5;9,-4', 'cp:10,3;6,3', 'cp:10,4;4,-4', 'cp:2,1;2,4', 'cp:2,8;3,9', 'cp:3,-10;9,-5', 'cp:3,-4;3,-3',
    'cp:3,10;-4,9', 'cp:3,9;-7,2', 'cp:4,-10;9,-6', 'cp:4,9;-1,7', 'cp:5,-10;-3,-6', 'cp:7,-10;5,-7', 'cp:9,-4;4,8',
    'cp:9,0;3,-2', 'cp:9,3;0,5', 'cp:9,4;1,0', 'dm:-1,8;9,6', 'dm:-10,10;-2,8', 'dm:-2,-7;-2,7', 'dm:-3,-5;9,-5',
    'dm:-3,3;5,7', 'dm:-5,-8;9,6', 'dm:-5,3;3,9', 'dm:-7,3;-3,5', 'dm:-9,-1;9,7', 'dm:-9,-9;7,-3', 'dm:-9,5;-7,-9',
    'dm:10,-8;10,2', 'dm:3,5;9,-1', 'dm:5,-4;9,-10'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }

  function claveC(h, k, r2) { return 'c:' + h + ',' + k + ',' + r2; }
  function claveCp(h, k, x, y) { return 'cp:' + h + ',' + k + ';' + x + ',' + y; }
  function claveDm(x1, y1, x2, y2) {
    var a = [x1, y1], b = [x2, y2];
    if (x2 < x1 || (x2 === x1 && y2 < y1)) { var t = a; a = b; b = t; }
    return 'dm:' + a.join(',') + ';' + b.join(',');
  }
  M.circunferencia = {
    EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto,
    claveC: claveC, claveCp: claveCp, claveDm: claveDm
  };

  /* ---------- Ensamble ---------- */
  // La correcta y tres falsas distintas (por clave y por lo que se ve): las «fijas» entran siempre, las «otras» se
  // eligen al azar y las de «respaldo» sólo si todavía faltan. Devuelve null si no se juntan cuatro.
  // Una opción se lee de cabeza: ningún número pasa de 400.
  function legible(h) {
    var n = h.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').match(/\d+/g) || [];
    for (var i = 0; i < n.length; i++) if (+n[i] > 400) return false;
    return true;
  }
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
        if (e && !e.meta.datos.claves.some(yaResuelto)) return e;
      }
      return e;
    };
  }
  // Sin las negritas: los pasos dentro de la explicación de un error.
  function plano(lista) { return ' ' + lista.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }

  /* ---------- Radios y desplazamientos ---------- */
  var CUADRADOS = [4, 9, 16, 25, 36, 49, 64, 81, 100];
  var RAICES = [2, 3, 5, 6, 7, 10, 11, 13, 15, 17];            // r = √s
  var SIMPLIFICABLES = [8, 12, 18, 20, 27, 32, 45, 50, 72];    // r = 2√2, 2√3, 3√2, 2√5, 3√3, 4√2, 3√5, 5√2, 6√2
  function r2Azar(nivel) {
    if (nivel === 1) return azar(CUADRADOS);
    var forma = sorteo(nivel === 2 ? [['cuadrado', 3], ['raiz', 1.2], ['simple', 0.8]] : [['cuadrado', 2], ['raiz', 1], ['simple', 1.6]]);
    return azar(forma === 'cuadrado' ? CUADRADOS : forma === 'raiz' ? RAICES : SIMPLIFICABLES);
  }
  var TERNAS = [[3, 4], [6, 8], [5, 12]];
  // Lo que avanza y lo que sube de un punto a otro: una terna (r entero), sobre un eje o cualquiera.
  function vectorAzar(formas, ternas, tope) {
    var forma = sorteo(formas), a, b;
    if (forma === 'terna') {
      var t = azar(ternas);
      if (coin()) t = [t[1], t[0]];
      a = t[0] * signo(); b = t[1] * signo();
    } else if (forma === 'eje') {
      var d = rint(2, 9) * signo();
      if (coin()) { a = d; b = 0; } else { a = 0; b = d; }
    } else {
      a = nz(-tope, tope); b = nz(-tope, tope);
    }
    return { a: a, b: b, forma: forma };
  }

  /* ================= cir-centro ================= */
  function leeCentro(h, k) {
    if (h === 0 && k === 0) return cuad('x') + ' + ' + cuad('y') + ' es ' + cuad('(x ' + MIN + ' 0)') + ' + ' + cuad('(y ' + MIN + ' 0)') +
      ': el centro es el origen.';
    return 'En ' + binomio('x', h) + ', h = ' + num(h) + ', y en ' + binomio('y', k) + ', k = ' + num(k) + ': el signo cambia.';
  }

  function armaCentro(nivel) {
    var tipo = nivel === 1 ? 'ord' : sorteo(nivel === 2 ? [['ord', 1], ['gen', 1]] : [['ord', 0.6], ['gen', 1.4]]);
    return tipo === 'gen' ? armaCentroGeneral(nivel) : armaCentroOrdinaria(nivel);
  }

  function armaCentroOrdinaria(nivel) {
    var h, k, r2;
    if (coin(0.1)) { h = 0; k = 0; r2 = azar([16, 36, 64, 100]); }
    else {
      h = nz(-9, 9); k = nz(-9, 9);
      if (nivel > 1 && coin(0.15)) { if (coin()) h = 0; else k = 0; }
      r2 = r2Azar(nivel);
    }
    var R = radioH(r2), correcta = valCR(h, k, r2);
    var pasos = [leeCentro(h, k), 'r = ' + sacaRaiz(r2) + '. ' + negritas('C' + pto(h, k) + ', r = ' + R) + '.'];
    var tail = plano(pasos);
    var fijas = [], otras = [], respaldo = [];
    var origen = h === 0 && k === 0;
    if (!origen) fijas.push({ val: valCR(-h, -k, r2), err: 'El centro lleva el signo contrario al del paréntesis.' + tail });
    fijas.push({ val: valCR(h, k, r2 * r2), err: 'Te faltó la raíz: ' + r2 + ' es r<sup>2</sup>, no r.' + tail });
    if (!origen) otras.push({ val: valCR(-h, -k, r2 * r2), err: 'El signo del centro cambia, y el radio es la raíz de ' + r2 + '.' + tail });
    if (h !== 0 && k !== 0) otras.push({ val: coin() ? valCR(-h, k, r2) : valCR(h, -k, r2), err: 'El signo cambia en las dos coordenadas, no sólo en una.' + tail });
    if (h !== k) otras.push({ val: valCR(k, h, r2), err: 'Invertiste las coordenadas: el paréntesis de x da h y el de y da k.' + tail });
    if (r2 % 2 === 0) otras.push({ val: valCR(h, k, r2 * r2 / 4), err: 'Dividiste entre 2. El radio es la raíz: el número que, por sí mismo, da ' + r2 + '.' + tail });
    if (origen) otras.push({ val: valCR(1, 1, r2), err: cuad('x') + ' no es centro en 1: es ' + cuad('(x ' + MIN + ' 0)') + '.' + tail });
    respaldo.push({ val: valCR(h, k, 4 * r2), err: 'Ése es el diámetro, 2r. El radio es la raíz de ' + r2 + '.' + tail });
    return armar(ordinaria(h, k, r2), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Centro y radio', ask: 'Su centro y su radio', pasos: pasos,
      datos: { subtipo: 'ordinaria', h: h, k: k, r2: r2, claves: [claveC(h, k, r2)], correcta: correcta.k }
    });
  }

  // Completar el cuadrado, ya con lo que se suma de los dos lados: «(x + 3)² + (y − 4)² = −9 + 9 + 16 = 16».
  function completa(h, k, F, r2) {
    return binomio('x', h) + ' + ' + binomio('y', k) + ' = ' + suma([-F, h * h, k * k]) + ' = ' + num(r2);
  }

  function armaCentroGeneral(nivel) {
    var h, k, r2, F, intento, lim = nivel === 2 ? 6 : 9;
    for (intento = 0; intento < 200; intento++) {
      h = rint(-lim, lim); k = rint(-lim, lim);
      if (h === 0 && k === 0) continue;
      if (nivel === 2 && (h === 0 || k === 0)) continue;
      r2 = nivel === 2 ? (coin(0.75) ? azar(CUADRADOS) : azar(RAICES)) : r2Azar(3);
      F = h * h + k * k - r2;
      if (Math.abs(F) > 120) continue;
      break;
    }
    var D = -2 * h, E = -2 * k, correcta = valCR(h, k, r2);
    var pasos = ['Completa el cuadrado: ' + completa(h, k, F, r2) + '.', negritas('C' + pto(h, k) + ', r = ' + radioH(r2)) + '.'];
    var tail = plano(pasos);
    var v = h !== 0 ? 'x' : 'y', c = h !== 0 ? h : k;
    var fijas = [], otras = [], respaldo = [];
    fijas.push({ val: valCR(-h, -k, r2), err: 'La mitad de ' + num(-2 * c) + ' es ' + num(-c) + ', y el centro lleva el signo contrario: ' +
      (v === 'x' ? 'h' : 'k') + ' = ' + num(c) + '.' + tail });
    if (-F > 0 && -F !== r2) fijas.push({ val: valCR(h, k, -F), err: 'Al completar el cuadrado sumaste ' + suma([h * h, k * k]) +
      ' de un lado; súmalo también del otro.' + tail });
    if (F !== 0 && h * h + k * k + F > 0) otras.push({ val: valCR(h, k, h * h + k * k + F), err: 'Al pasar ' + num(F) + ' al otro lado, cambia de signo.' + tail });
    otras.push({ val: valCR(-D, -E, r2), err: 'Te faltó la mitad: ' + cuad(v) + sigue(-2 * c, v) + ' sale de ' + binomio(v, c) + '.' + tail });
    otras.push({ val: valCR(h, k, r2 * r2), err: 'Te faltó la raíz: ' + r2 + ' es r<sup>2</sup>.' + tail });
    if (h !== k) respaldo.push({ val: valCR(k, h, r2), err: 'Invertiste las coordenadas: la x da h y la y da k.' + tail });
    respaldo.push({ val: valCR(-h, -k, r2 * r2), err: 'El centro lleva el signo contrario, y el radio es la raíz de ' + r2 + '.' + tail });
    return armar(generalH(D, E, F), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Centro y radio', ask: 'Su centro y su radio', pasos: pasos,
      datos: { subtipo: 'general', h: h, k: k, r2: r2, D: D, E: E, F: F, claves: [claveC(h, k, r2)], correcta: correcta.k }
    });
  }

  /* ================= cir-ecuacion ================= */
  function armaEcuacion(nivel) {
    var tipo = sorteo(nivel === 1 ? [['cr', 1.4], ['cp', 1]] : nivel === 2 ? [['cr', 1], ['cp', 1.2], ['dm', 1]]
      : [['cr', 0.6], ['cp', 1.2], ['dm', 1.2]]);
    if (tipo === 'cp') return armaConPunto(nivel);
    if (tipo === 'dm') return armaDiametro(nivel);
    return armaConRadio(nivel);
  }

  function armaConRadio(nivel) {
    var h = nz(-9, 9), k = nz(-9, 9);
    if (nivel > 1 && coin(0.15)) { if (coin()) h = 0; else k = 0; }
    var r2 = r2Azar(nivel), r = raiz(r2), R = radioH(r2);
    var correcta = valOrd(h, k, r2);
    var pasos = ['Con centro ' + pto(h, k) + ': ' + binomio('x', h) + ' + ' + binomio('y', k) + '. Del otro lado, r<sup>2</sup> = ' + alCuadrado(r2) + '.',
      negritas(ordinaria(h, k, r2)) + '.'];
    var tail = plano(pasos);
    var fijas = [], otras = [], respaldo = [];
    fijas.push({ val: valOrd(-h, -k, r2), err: 'El paréntesis lleva el signo contrario al del centro.' + tail });
    if (r.s === 1) {
      fijas.push({ val: valOrd(h, k, r.k), err: 'Del lado derecho va r<sup>2</sup>, no r.' + tail });
      if (r.k !== 2) otras.push({ val: valOrd(h, k, 2 * r.k), err: 'Multiplicaste por 2; r<sup>2</sup> es r por r.' + tail });
      otras.push({ val: valOrd(-h, -k, r.k), err: 'El signo del centro cambia, y del lado derecho va r<sup>2</sup>.' + tail });
    } else {
      fijas.push({ val: valOrdH(h, k, R, 'r' + r2), err: 'Del lado derecho va r<sup>2</sup>, sin raíz.' + tail });
      if (r.k === 1) otras.push({ val: valOrd(h, k, r2 * r2), err: 'Al elevar la raíz al cuadrado, se quita: ' + alCuadrado(r2) + '.' + tail });
      else otras.push({ val: valOrd(h, k, r.k * r.s), err: 'El ' + r.k + ' también se eleva: ' + alCuadrado(r2) + '.' + tail });
    }
    if (h !== 0 && k !== 0) otras.push({ val: coin() ? valOrd(-h, k, r2) : valOrd(h, -k, r2), err: 'El signo cambia en los dos paréntesis.' + tail });
    if (h !== k) respaldo.push({ val: valOrd(k, h, r2), err: 'Invertiste las coordenadas: con x va h y con y va k.' + tail });
    return armar('Centro ' + pto(h, k) + ' y radio ' + R, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'La ecuación', ask: 'Su ecuación', pasos: pasos,
      datos: { subtipo: 'radio', h: h, k: k, r2: r2, claves: [claveC(h, k, r2)], correcta: correcta.k }
    });
  }

  function armaConPunto(nivel) {
    var h, k, a, b, x, y, intento, v;
    var formas = nivel === 1 ? [['terna', 3], ['eje', 1]] : nivel === 2 ? [['terna', 1.4], ['libre', 1.2], ['eje', 0.3]] : [['terna', 1], ['libre', 1.6]];
    var ternas = nivel === 1 ? TERNAS.slice(0, 2) : TERNAS;
    for (intento = 0; intento < 300; intento++) {
      h = rint(-8, 8); k = rint(-8, 8);
      v = vectorAzar(formas, ternas, nivel === 2 ? 6 : 8); a = v.a; b = v.b;
      x = h + a; y = k + b;
      if (Math.abs(x) > 10 || Math.abs(y) > 10) continue;
      if (h === 0 && k === 0) continue;
      break;
    }
    var r2 = a * a + b * b, correcta = valOrd(h, k, r2);
    var cuenta = 'r<sup>2</sup> = ' + resta(x, h) + ' + ' + resta(y, k) + ' = ' + suma([a * a, b * b]) + (a && b ? ' = ' + r2 : '');
    var pasos = ['El radio es la distancia del centro al punto: ' + cuenta + '.', negritas(ordinaria(h, k, r2)) + '.'];
    var tail = plano(pasos);
    var fijas = [], otras = [], respaldo = [];
    fijas.push({ val: valOrd(-h, -k, r2), err: 'El paréntesis lleva el signo contrario al del centro.' + tail });
    var s2 = (x + h) * (x + h) + (y + k) * (y + k);
    if (s2 !== r2 && s2 > 0) otras.push({ val: valOrd(h, k, s2), err: 'Sumaste las coordenadas; para la distancia se restan.' + tail });
    var sin = Math.abs(a) + Math.abs(b);
    if (sin !== r2) otras.push({ val: valOrd(h, k, sin), err: 'Te faltó elevar al cuadrado lo que avanza y lo que sube.' + tail });
    if (esCuadrado(r2)) otras.push({ val: valOrd(h, k, Math.sqrt(r2)), err: 'Ése es el radio; del lado derecho va r<sup>2</sup>.' + tail });
    otras.push({ val: valOrd(x, y, r2), err: 'El centro es ' + pto(h, k) + '; el punto sólo da el radio.' + tail });
    if (s2 !== r2 && s2 > 0) respaldo.push({ val: valOrd(-h, -k, s2), err: 'Con el centro, el paréntesis lleva el signo contrario, y la distancia se saca restando.' + tail });
    return armar('Centro ' + pto(h, k) + ' y pasa por ' + pto(x, y), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'La ecuación', ask: 'Su ecuación', texto: true, pasos: pasos,
      datos: { subtipo: 'punto', forma: v.forma, h: h, k: k, x: x, y: y, r2: r2, claves: [claveCp(h, k, x, y), claveC(h, k, r2)], correcta: correcta.k }
    });
  }

  function armaDiametro(nivel) {
    var h, k, a, b, intento, v;
    var formas = nivel === 2 ? [['terna', 1.4], ['libre', 1]] : [['terna', 1], ['libre', 1.4]];
    var ternas = nivel === 2 ? TERNAS.slice(0, 1) : TERNAS.slice(0, 2);
    for (intento = 0; intento < 300; intento++) {
      h = rint(-6, 6); k = rint(-6, 6);
      v = vectorAzar(formas, ternas, nivel === 2 ? 4 : 5); a = v.a; b = v.b;
      if (Math.abs(h) + Math.abs(a) > 10 || Math.abs(k) + Math.abs(b) > 10) continue;
      if (h === 0 && k === 0) continue;
      if (Math.abs(a) === Math.abs(h) && Math.abs(b) === Math.abs(k)) continue;
      break;
    }
    var x1 = h - a, y1 = k - b, x2 = h + a, y2 = k + b, r2 = a * a + b * b;
    var correcta = valOrd(h, k, r2);
    var pasos = ['El centro es el punto medio: ' + pto(h, k) + '. El radio, la mitad del diámetro, va del centro a B: r<sup>2</sup> = ' +
      resta(x2, h) + ' + ' + resta(y2, k) + ' = ' + r2 + '.', negritas(ordinaria(h, k, r2)) + '.'];
    var tail = plano(pasos);
    var fijas = [], otras = [], respaldo = [];
    fijas.push({ val: valOrd(h, k, 4 * r2), err: 'Usaste el diámetro como radio; el radio es la mitad.' + tail });
    otras.push({ val: valOrd(a, b, r2), err: 'Restaste. El centro es el punto medio: se suman las coordenadas y se divide entre 2.' + tail });
    otras.push({ val: valOrd(-h, -k, r2), err: 'El paréntesis lleva el signo contrario al del centro.' + tail });
    otras.push({ val: valOrd(h, k, 2 * r2), err: 'Partiste d<sup>2</sup> a la mitad. Se parte el diámetro: r<sup>2</sup> es la cuarta parte de d<sup>2</sup>.' + tail });
    if (esCuadrado(r2)) respaldo.push({ val: valOrd(h, k, Math.sqrt(r2)), err: 'Ése es el radio; del lado derecho va r<sup>2</sup>.' + tail });
    respaldo.push({ val: valOrd(-h, -k, 4 * r2), err: 'El signo del centro cambia, y el radio es la mitad del diámetro.' + tail });
    return armar('Un diámetro va de A' + pto(x1, y1) + ' a B' + pto(x2, y2), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'La ecuación', ask: 'Su ecuación', texto: true, pasos: pasos,
      datos: { subtipo: 'diametro', forma: v.forma, x1: x1, y1: y1, x2: x2, y2: y2, h: h, k: k, r2: r2,
        claves: [claveDm(x1, y1, x2, y2), claveC(h, k, r2)], correcta: correcta.k }
    });
  }

  /* ================= cir-general ================= */
  function armaGeneral(nivel) {
    var tipo = nivel === 1 ? 'ag' : sorteo(nivel === 2 ? [['ag', 1], ['ga', 1], ['es', 0.4]] : [['ag', 0.7], ['ga', 1.2], ['es', 0.5]]);
    if (tipo === 'ga') return armaAOrdinaria(nivel);
    if (tipo === 'es') return armaQueEs(nivel);
    return armaAGeneral(nivel);
  }

  // Un centro y un r² para pasar de forma: con el 0 sólo en el nivel 3, y F de −120 a 120.
  function circuloAzar(nivel) {
    var h, k, r2, F;
    for (var intento = 0; intento < 200; intento++) {
      h = nz(-7, 7); k = nz(-7, 7);
      if (nivel === 3 && coin(0.25)) { if (coin()) h = 0; else k = 0; }
      r2 = nivel < 3 ? (coin(0.8) ? azar([4, 9, 16, 25, 36, 49, 64]) : azar(RAICES)) : rint(2, 80);
      F = h * h + k * k - r2;
      if (F === 0 && coin(0.7)) continue;
      if (Math.abs(F) > 120) continue;
      break;
    }
    return { h: h, k: k, r2: r2, D: -2 * h, E: -2 * k, F: F };
  }

  function armaAGeneral(nivel) {
    var c = circuloAzar(nivel), h = c.h, k = c.k, r2 = c.r2, D = c.D, E = c.E, F = c.F;
    var correcta = valGen(D, E, F);
    var pasos = ['Desarrolla los cuadrados: ' + desarrollo('x', h) + ' + ' + desarrollo('y', k) + ' = ' + r2 + '.',
      'Todo a la izquierda: ' + negritas(generalH(D, E, F)) + '.'];
    var tail = plano(pasos);
    var v = h !== 0 ? 'x' : 'y', q = h !== 0 ? h : k;
    var fijas = [], otras = [], respaldo = [];
    fijas.push({ val: valGen(0, 0, F), err: binomio(v, q) + ' no es ' + cuad(v) + ' + ' + q * q + ': le falta el doble producto, ' + primero(-2 * q, v) + '.' + tail });
    fijas.push({ val: valGen(-D, -E, F), err: 'El doble producto lleva el signo del paréntesis: ' + binomio(v, q) + ' = ' + desarrollo(v, q) + '.' + tail });
    otras.push({ val: valGen(D, E, h * h + k * k + r2), err: 'Al pasar ' + r2 + ' a la izquierda, se resta.' + tail });
    otras.push({ val: valGen(-h, -k, F), err: 'El doble producto lleva el 2: ' + binomio(v, q) + ' = ' + desarrollo(v, q) + '.' + tail });
    var Fs = -(h > 0 ? h * h : h < 0 ? -h * h : 0) - (k > 0 ? k * k : k < 0 ? -k * k : 0) - r2;
    var vp = h > 0 ? 'x' : 'y', qp = h > 0 ? h : k;
    if (qp > 0) otras.push({ val: valGen(0, 0, Fs), err: binomio(vp, qp) + ' no es ' + cuad(vp) + ' ' + MIN + ' ' + qp * qp + ': es ' + desarrollo(vp, qp) + '.' + tail });
    respaldo.push({ val: valGen(D, E, h * h + k * k), err: 'Te faltó pasar el ' + r2 + ' a la izquierda.' + tail });
    return armar(ordinaria(h, k, r2), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Forma general', ask: 'Su forma general', pasos: pasos,
      datos: { subtipo: 'a-general', h: h, k: k, r2: r2, D: D, E: E, F: F, claves: [claveC(h, k, r2)], correcta: correcta.k }
    });
  }

  function armaAOrdinaria(nivel) {
    var c = circuloAzar(nivel), h = c.h, k = c.k, r2 = c.r2, D = c.D, E = c.E, F = c.F;
    var correcta = valOrd(h, k, r2);
    var pasos = ['Completa el cuadrado: ' + desarrollo('x', h) + ' + ' + desarrollo('y', k) + ' = ' + suma([-F, h * h, k * k]) + '.',
      negritas(ordinaria(h, k, r2)) + '.'];
    var tail = plano(pasos);
    var v = h !== 0 ? 'x' : 'y', q = h !== 0 ? h : k;
    var fijas = [], otras = [], respaldo = [];
    if (-F !== r2) fijas.push({ val: valOrd(h, k, -F), err: 'Al completar sumaste ' + suma([h * h, k * k]) + ' de un lado; súmalo también del otro.' + tail });
    fijas.push({ val: valOrd(-h, -k, r2), err: 'La mitad de ' + num(-2 * q) + ' es ' + num(-q) + ': ' + cuad(v) + sigue(-2 * q, v) + ' sale de ' + binomio(v, q) + '.' + tail });
    if (F !== 0) otras.push({ val: valOrd(h, k, h * h + k * k + F), err: 'Al pasar ' + num(F) + ' al otro lado, cambia de signo.' + tail });
    otras.push({ val: valOrd(-D, -E, D * D + E * E - F), err: 'Te faltó la mitad: ' + cuad(v) + sigue(-2 * q, v) + ' sale de ' + binomio(v, q) + '.' + tail });
    respaldo.push({ val: valOrd(-h, -k, -F), err: 'El paréntesis lleva la mitad de ' + num(-2 * q) + ', ' + num(-q) + ', y lo que sumas de un lado lo sumas del otro.' + tail });
    return armar(generalH(D, E, F), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Forma general', ask: 'Su forma ordinaria', pasos: pasos,
      datos: { subtipo: 'a-ordinaria', h: h, k: k, r2: r2, D: D, E: E, F: F, claves: [claveC(h, k, r2)], correcta: correcta.k }
    });
  }

  function armaQueEs(nivel) {
    var h = nz(-6, 6), k = nz(-6, 6), caso = azar(['circ', 'punto', 'nada']);
    var r2 = caso === 'circ' ? azar(nivel === 2 ? [4, 9, 16, 25, 36] : [4, 9, 16, 25, 36, 2, 5, 8, 10, 13]) : caso === 'punto' ? 0 : -rint(1, 20);
    var D = -2 * h, E = -2 * k, F = h * h + k * k - r2;
    var circ = function (s) { return txt('c' + s, 'Una circunferencia de radio ' + radioH(s)); };
    var punto = function (x, y) { return txt('p' + x + ',' + y, 'Sólo el punto ' + pto(x, y)); };
    var nada = txt('n', 'Ningún punto: no es circunferencia');
    var fin = caso === 'circ' ? 'Es una circunferencia de radio ' + radioH(r2) + '.'
      : caso === 'punto' ? 'Dos cuadrados suman 0 sólo si los dos valen 0: sólo el punto ' + pto(h, k) + '.'
      : 'Dos cuadrados no pueden sumar un negativo: ningún punto la cumple.';
    var pasos = ['Completa el cuadrado: ' + completa(h, k, F, r2) + '.', negritas(fin)];
    var tail = plano(pasos);
    var correcta = caso === 'circ' ? circ(r2) : caso === 'punto' ? punto(h, k) : nada;
    var sF = h * h + k * k + F;
    var fijas = [], otras = [], respaldo = [];
    if (caso === 'circ') {
      if (-F < 0) fijas.push({ val: nada, err: 'Tomaste r<sup>2</sup> = ' + num(-F) + ': te faltó sumar del otro lado lo que sumaste al completar.' + tail });
      otras.push({ val: punto(h, k), err: 'Es un solo punto sólo cuando queda 0; aquí queda ' + r2 + '.' + tail });
      if (sF > 0 && sF !== r2) otras.push({ val: circ(sF), err: 'Al pasar ' + num(F) + ' al otro lado, cambia de signo.' + tail });
      if (r2 !== 1) otras.push({ val: circ(r2 * r2), err: 'Te faltó la raíz: ' + r2 + ' es r<sup>2</sup>.' + tail });
      respaldo.push({ val: punto(-h, -k), err: 'Queda ' + r2 + ', no 0: es una circunferencia, con centro ' + pto(h, k) + '.' + tail });
    } else if (caso === 'punto') {
      fijas.push({ val: nada, err: 'Con 0 sí hay un punto: el centro, ' + pto(h, k) + '.' + tail });
      fijas.push({ val: punto(-h, -k), err: 'El centro lleva el signo contrario: la mitad de ' + num(D) + ' es ' + num(D / 2) + ', y h = ' + num(h) + '.' + tail });
      otras.push({ val: circ(sF), err: 'Al pasar ' + num(F) + ' al otro lado, cambia de signo.' + tail });
      respaldo.push({ val: circ(h * h + k * k), err: 'Te faltó pasar el ' + num(F) + ' al otro lado.' + tail });
    } else {
      fijas.push({ val: circ(-r2), err: 'Del otro lado queda ' + num(r2) + ', negativo, y ningún cuadrado da negativo.' + tail });
      otras.push({ val: punto(h, k), err: 'Es un solo punto sólo cuando queda 0; aquí queda ' + num(r2) + '.' + tail });
      if (sF > 0) otras.push({ val: circ(sF), err: 'Al pasar ' + num(F) + ' al otro lado, cambia de signo.' + tail });
      respaldo.push({ val: punto(-h, -k), err: 'Queda ' + num(r2) + ': ningún punto la cumple.' + tail });
    }
    return armar(generalH(D, E, F), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Forma general', ask: 'Qué representa', texto: true, pasos: pasos,
      datos: { subtipo: 'que-es', caso: caso, h: h, k: k, r2: r2, D: D, E: E, F: F, claves: [claveC(h, k, r2)], correcta: correcta.k }
    });
  }

  /* ================= cir-posicion ================= */
  function armaPosicion(nivel) {
    var tipo = nivel === 1 ? 'pt' : sorteo(nivel === 2 ? [['pt', 1.4], ['cual', 1]] : [['pt', 1.2], ['cual', 1]]);
    return tipo === 'cual' ? armaCual(nivel) : armaDondeQueda(nivel);
  }

  function armaDondeQueda(nivel) {
    var cual = azar(['dentro', 'sobre', 'fuera']), h, k, a, b, r2, x, y, d2, intento;
    for (intento = 0; intento < 400; intento++) {
      h = rint(-6, 6); k = rint(-6, 6);
      if (h === 0 && k === 0) continue;
      if (nivel === 1 && (h === 0 || k === 0)) continue;
      if (cual === 'sobre') {
        var v = vectorAzar(nivel === 1 ? [['terna', 3], ['eje', 1]] : [['terna', 2], ['eje', 0.6], ['libre', nivel === 3 ? 1.5 : 0.6]],
          TERNAS.slice(0, 2), 5);
        a = v.a; b = v.b; r2 = a * a + b * b;
      } else {
        r2 = nivel === 3 && coin(0.4) ? azar([10, 13, 17, 20, 29, 34, 40, 41, 45, 50, 52, 58]) : azar([9, 16, 25, 36, 49, 64, 81, 100]);
        a = rint(-8, 8); b = rint(-8, 8);
        if (a === 0 && b === 0) continue;
        d2 = a * a + b * b;
        if (cual === 'dentro' ? d2 >= r2 : d2 <= r2) continue;
        if (Math.abs(d2 - r2) > 40) continue;
      }
      x = h + a; y = k + b;
      if (Math.abs(x) > 10 || Math.abs(y) > 10) continue;
      break;
    }
    d2 = a * a + b * b;
    var correcta = valPos(d2, r2);
    var cuenta = resta(x, h) + ' + ' + resta(y, k) + ' = ' + suma([a * a, b * b]) + (a && b ? ' = ' + d2 : '');
    var pasos = ['Sustituye el punto: ' + cuenta + '.', 'Con r<sup>2</sup> = ' + r2 + ': ' + d2 + compara(d2, r2) + r2 + ', ' + negritas(veredicto(d2, r2)) + '.'];
    var tail = plano(pasos);
    var fijas = [], otras = [], respaldo = [];
    var s2 = (x + h) * (x + h) + (y + k) * (y + k), sin = Math.abs(a) + Math.abs(b), sw = (x - k) * (x - k) + (y - h) * (y - h);
    fijas.push({ val: valPos(s2, r2), err: 'El centro es ' + pto(h, k) + ': se resta su coordenada, como en (x ' + MIN + ' h).' + tail });
    if (esCuadrado(r2)) fijas.push({ val: valPos(d2, Math.sqrt(r2)), err: 'Compara con r<sup>2</sup> = ' + r2 + ', no con r = ' + Math.sqrt(r2) + '.' + tail });
    otras.push({ val: valPos(sin, r2), err: 'Te faltó elevar al cuadrado lo que avanza y lo que sube.' + tail });
    if (esCuadrado(r2)) otras.push({ val: valPos(sin, Math.sqrt(r2)), err: 'Lo que avanza más lo que sube no es la distancia: se elevan al cuadrado y se compara con r<sup>2</sup>.' + tail });
    if (sw !== d2) respaldo.push({ val: valPos(sw, r2), err: 'Cruzaste las coordenadas: a la x del punto se le resta h, y a la y, k.' + tail });
    return armar('El punto ' + pto(x, y) + ' y ' + ordinaria(h, k, r2), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: '¿Dentro, sobre o fuera?', ask: 'Dónde queda', texto: true, pasos: pasos,
      datos: { subtipo: 'donde', h: h, k: k, r2: r2, x: x, y: y, d2: d2, claves: [claveC(h, k, r2), claveCp(h, k, x, y)], correcta: correcta.k }
    });
  }

  function armaCual(nivel) {
    var h, k, a, b, x, y, r2, r, intento, v;
    for (intento = 0; intento < 300; intento++) {
      h = nz(-5, 5); k = nz(-5, 5);
      v = vectorAzar(nivel === 2 ? [['terna', 2], ['eje', 1]] : [['terna', 2], ['eje', 0.6]], nivel === 2 ? TERNAS.slice(0, 1) : TERNAS.slice(0, 2), 5);
      a = v.a; b = v.b; r2 = a * a + b * b; r = Math.sqrt(r2);
      x = h + a; y = k + b;
      if (Math.abs(x) > 10 || Math.abs(y) > 10) continue;
      break;
    }
    var correcta = valPt(x, y);
    var sa = a > 0 ? 1 : a < 0 ? -1 : signo(), sb = b > 0 ? 1 : b < 0 ? -1 : signo();
    var lejos = function (px, py) { return (px - h) * (px - h) + (py - k) * (py - k); };
    var dentro = function (px, py) { return Math.abs(px) <= 10 && Math.abs(py) <= 10 && lejos(px, py) !== r2; };
    var pasos = ['Sustituye cada punto; sólo uno da r<sup>2</sup> = ' + r2 + '.', 'Con ' + pto(x, y) + ': ' + resta(x, h) + ' + ' + resta(y, k) + ' = ' +
      suma([a * a, b * b]) + (a && b ? ' = ' + r2 : '') + '. ' + negritas('Es ' + pto(x, y)) + '.'];
    var tail = plano(pasos);
    var fijas = [], otras = [], respaldo = [];
    var pc = function (px, py, err) { if (dentro(px, py)) return { val: valPt(px, py), err: err + ' Da ' + lejos(px, py) + ', no ' + r2 + '.' + tail }; return null; };
    fijas.push(pc(-h + a, -k + b, 'Ése está sobre la de centro ' + pto(-h, -k) + ': el centro lleva el signo contrario al del paréntesis.'));
    var t1 = rint(1, r - 1);
    otras.push(pc(h + sa * t1, k + sb * (r - t1), 'Avanzaste y subiste ' + r + ' en total; la distancia sale con los cuadrados.'));
    otras.push(pc(h + sa * r, k + sb * r, 'Avanzaste ' + r + ' y subiste ' + r + ': así quedas más lejos que ' + r + '.'));
    otras.push(pc(h + a, k, 'Sólo avanzaste; también hay que subir.'));
    respaldo.push(pc(h, k, 'Ése es el centro.'));
    respaldo.push(pc(h - sa * t1, k - sb * (r - t1), 'Avanzaste y subiste ' + r + ' en total; la distancia sale con los cuadrados.'));
    return armar(ordinaria(h, k, r2), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: '¿Dentro, sobre o fuera?', ask: 'El punto que está sobre ella', pasos: pasos,
      datos: { subtipo: 'cual', h: h, k: k, r2: r2, x: x, y: y, claves: [claveC(h, k, r2)], correcta: correcta.k }
    });
  }

  M.GENERADORES['cir-centro'] = sinRepetir(armaCentro);
  M.GENERADORES['cir-ecuacion'] = sinRepetir(armaEcuacion);
  M.GENERADORES['cir-general'] = sinRepetir(armaGeneral);
  M.GENERADORES['cir-posicion'] = sinRepetir(armaPosicion);
})();
