/*
 * ejercicios-elipse.js — generadores de la semana 19 (Matemáticas): la elipse con el centro en el origen
 * (x²/a² + y²/b² = 1 y x²/b² + y²/a² = 1), con el centro en C(h, k) ((x − h)²/a² + (y − k)²/b² = 1 y la vertical) y
 * su forma general (Ax² + Cy² + Dx + Ey + F = 0), para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Tres
 * generadores, con tres niveles cada uno. Todo sale exacto y sin calculadora: a, b y c salen de ternas pitagóricas
 * (3-4-5, 6-8-10, 5-12-13, 9-12-15, 8-15-17, 12-16-20, 7-24-25 y 15-20-25), con a de hipotenusa, y los centros
 * tienen coordenadas enteras de −10 a 10. En la forma general sólo entra la terna 3-4-5 (a = 5 y b = 4 o 3), para
 * que los números se hagan de cabeza: lo de la derecha es 400 o 225 y ningún coeficiente pasa de 400.
 *
 *   eli-elementos  de la ordinaria: el centro, los vértices, los focos, el eje mayor (hacia dónde y cuánto mide), la
 *                  excentricidad y el lado recto. Los errores: el centro con el signo del paréntesis, una sola
 *                  coordenada cambiada o invertidas; leer el eje mayor por la letra que va primero en lugar del
 *                  denominador mayor; los vértices a b (los extremos del eje menor), en el otro eje, a a² o sin
 *                  moverlos con el centro; los focos en el eje menor, a b, a a (los vértices), con c = a − b o sin
 *                  moverlos con el centro; el eje mayor de a, de 2b, de 2c o de a²; la excentricidad al revés (a/c),
 *                  b/a, c/b, c²/a² o c/2a; el lado recto sin el 2, al revés (2a²/b), con b sin cuadrado, 2b o 2c²/a.
 *   eli-ecuacion   escribir la ordinaria con el centro, un vértice y un foco; con los dos vértices y los dos focos; con
 *                  el centro y lo que miden los ejes; y (nivel 3) con el centro, un vértice y la excentricidad. Los
 *                  errores: b² = a² + c², tomar c² como b², a² bajo la letra equivocada, el centro con el signo
 *                  cambiado, sin elevar al cuadrado, tomar el eje entero como a, el vértice como centro y, con la
 *                  excentricidad, tomar su numerador como c.
 *   eli-general    de la ordinaria a la general (todos los niveles), de la general a la ordinaria (todos), el centro
 *                  desde la general y lo que queda a la derecha al completar (2 y 3) y el eje mayor desde la general
 *                  (3). Los errores: no multiplicar el 1 por el común denominador, cambiar los factores de lugar, el
 *                  signo o la falta del doble producto, no multiplicar el doble producto por su factor, olvidar los
 *                  números de los binomios; al regresar, el centro con el signo de la mitad o sin la mitad, poner los
 *                  factores de denominadores, usar el atajo −D/2 de la circunferencia
 *                  sin sacar el factor y, al completar, sumar del otro lado sin el factor (con 4(x² − 4x + 4) se
 *                  sumaron 16, no 4), no sumar nada, restar o no cambiar el signo del número; y leer el eje mayor
 *                  por el coeficiente mayor de la general.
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

  /* ---------- Las ternas: [a, b, c], con a de hipotenusa (c² = a² − b²) ---------- */
  var T345 = [[5, 4, 3], [5, 3, 4]];
  var T_1 = T345.concat([[10, 8, 6], [10, 6, 8]]);
  var T_2 = T_1.concat([[13, 12, 5], [13, 5, 12], [15, 12, 9], [15, 9, 12]]);
  var T_3 = T_2.concat([[17, 15, 8], [17, 8, 15], [20, 16, 12], [20, 12, 16], [25, 24, 7], [25, 7, 24], [25, 20, 15], [25, 15, 20]]);
  var TERNAS = [null, T_1, T_2, T_3];

  /* ---------- Escritura ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function cuad(s) { return s + '<sup>2</sup>'; }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  // El punto no se parte al final del renglón: un espacio duro después de la coma.
  function pto(L, x, y) { return L + '(' + num(x) + ', ' + num(y) + ')'; }
  // Lo que se resta dentro de un paréntesis: «x − 3», «x + 3» o sólo «x».
  // Con espacios duros (U+00A0): un binomio nunca se parte en dos renglones, ni en la prosa ni en la tele.
  function menos(v, h) { return h === 0 ? v : v + '\u00A0' + (h > 0 ? MIN : '+') + '\u00A0' + Math.abs(h); }
  // (x − 3)², (x + 3)² o x².
  function binomio(v, h) { return h === 0 ? cuad(v) : cuad('(' + menos(v, h) + ')'); }
  // La ordinaria: (x − h)²/dx + (y − k)²/dy = r.
  // Entre la última fracción, el «=» y lo de la derecha van espacios que no se parten (U+00A0). Junto a una
  // fracción apilada (un inline-block) el navegador parte de todos modos, así que la última fracción y su «= 1» van
  // además en un eli-junto (white-space: nowrap, en elipse.css): en una pantalla angosta, la ecuación se corta en
  // el «+», nunca deja el «= 1» solo en otro renglón.
  var IGUAL = '\u00A0=\u00A0';
  function junto(s) { return '<span class="eli-junto">' + s + '</span>'; }
  function ordinaria(h, k, dx, dy, r) {
    return fr(binomio('x', h), dx) + ' + ' + junto(fr(binomio('y', k), dy) + IGUAL + num(r === undefined ? 1 : r));
  }
  // En la prosa (los pasos, los errores y un enunciado que es una frase), las fracciones van en línea, como en las
  // frases de la tele: «(x − 3)²/25 + (y + 1)²/16 = 1», «e = 3/5». Las apiladas quedan para las ecuaciones solas.
  function ordLinea(h, k, dx, dy) { return binomio('x', h) + '/' + dx + ' + ' + binomio('y', k) + '/' + dy + IGUAL + '1'; }
  function frLinea(n, d) { var g = mcd(n, d); n /= g; d /= g; return d === 1 ? num(n) : num(n) + '/' + d; }
  // Un término con su signo, para seguir una suma: « − 6x», « + 12y», « + 25».
  function sigue(c, v) {
    if (c === 0) return '';
    var a = Math.abs(c);
    return (c < 0 ? ' ' + MIN + ' ' : ' + ') + (v && a === 1 ? '' : a) + (v || '');
  }
  // El primer término de una suma: «16x²», «−6x», «25».
  function primero(c, v) { var a = Math.abs(c); return (c < 0 ? MIN : '') + (v && a === 1 ? '' : a) + (v || ''); }
  // La general: Ax² + Cy² + Dx + Ey + F = 0.
  function general(A, C, D, E, F) {
    return primero(A, cuad('x')) + sigue(C, cuad('y')) + sigue(D, 'x') + sigue(E, 'y') + sigue(F, '') + IGUAL + '0';
  }
  // Un cuadrado con su factor: «16(x − 2)²», «25y²».
  function conFactor(A, v, h) { return (A === 1 ? '' : A) + binomio(v, h); }
  // Antes de dividir: 16(x − 2)² + 25(y + 1)² = 400.
  function sinDividir(A, h, C, k, R) { return conFactor(A, 'x', h) + ' + ' + conFactor(C, 'y', k) + IGUAL + num(R); }
  function negritas(s) { return '<b>' + s + '</b>'; }

  /* ---------- Respuestas: { k: clave para comparar, h: lo que se ve } ---------- */
  // Una opción que es una ecuación lleva la clase eli-ecu, y la forma general, además, eli-ecu--general: en el reto
  // de la tele (elipse.css), las generales van en una sola columna, porque dos por renglón se parten; las ordinarias,
  // con sus fracciones apiladas, son angostas y caben dos por renglón.
  function ecu(s, clase) { return '<span class="eli-ecu' + (clase ? ' ' + clase : '') + '">' + s + '</span>'; }
  function valOrd(h, k, dx, dy, r) {
    r = r === undefined ? 1 : r;
    return { k: 'o:' + h + ',' + k + ',' + dx + ',' + dy + ',' + r, h: ecu(ordinaria(h, k, dx, dy, r)) };
  }
  function valGen(A, C, D, E, F) { return { k: 'g:' + [A, C, D, E, F].join(','), h: ecu(general(A, C, D, E, F), 'eli-ecu--general') }; }
  function valPto(L, x, y) { return { k: L + ':' + x + ',' + y, h: pto(L, x, y) }; }
  // Dos puntos, el de la izquierda (o el de abajo) primero: «V(−7, 3) y V(3, 3)».
  function valDos(L, p, q) {
    var a = p, b = q;
    if (q[0] < p[0] || (q[0] === p[0] && q[1] < p[1])) { a = q; b = p; }
    // La clase eli-dos: en el reto de la tele (elipse.css), dos puntos por opción van un poco más chicos.
    return { k: L + L + ':' + a.join(',') + ';' + b.join(','), h: '<span class="eli-dos">' + pto(L, a[0], a[1]) + ' y ' + pto(L, b[0], b[1]) + '</span>' };
  }
  // Una fracción, simplificada: «3/5» apilada, o un entero.
  function valFr(n, d) {
    var g = mcd(n, d);
    n /= g; d /= g;
    if (d < 0) { n = -n; d = -d; }
    return { k: 'q:' + n + '/' + d, h: d === 1 ? num(n) : (n < 0 ? MIN : '') + fr(Math.abs(n), d) };
  }
  function valNum(n) { return { k: 'n:' + n, h: num(n) }; }
  function valEje(o, L) { return { k: 'x:' + o + ',' + L, h: (o === 'h' ? 'Horizontal' : 'Vertical') + ', mide ' + L }; }

  /* ---------- La elipse ----------
     { o, h, k, a, b, c }: o = 'h' si el eje mayor es horizontal (a² bajo la x) y 'v' si es vertical (a² bajo la y);
     C(h, k) es el centro; a, b y c, de una terna. */
  function dxDe(e) { return e.o === 'h' ? e.a * e.a : e.b * e.b; }
  function dyDe(e) { return e.o === 'h' ? e.b * e.b : e.a * e.a; }
  // Dos puntos a la distancia d del centro: sobre el eje mayor (mayor = true) o sobre el menor.
  function sobreEje(e, d, mayor) {
    var horizontal = (e.o === 'h') === mayor;
    return horizontal ? [[e.h - d, e.k], [e.h + d, e.k]] : [[e.h, e.k - d], [e.h, e.k + d]];
  }
  function otro(o) { return o === 'h' ? 'v' : 'h'; }
  function nombreEje(o) { return o === 'h' ? 'horizontal' : 'vertical'; }
  function letraMayor(o) { return o === 'h' ? 'x' : 'y'; }
  function enOrigen(e) { return e.h === 0 && e.k === 0; }
  // La forma general: se multiplica por el común denominador L; A = L/dx, C = L/dy.
  function generalDe(e) {
    var dx = dxDe(e), dy = dyDe(e), L = dx * dy / mcd(dx, dy), A = L / dx, C = L / dy;
    return { L: L, A: A, C: C, D: -2 * A * e.h, E: -2 * C * e.k, F: A * e.h * e.h + C * e.k * e.k - L };
  }

  /* ---------- Lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: las elipses de matematicas/elipse.html: la escena (x²/25 + y²/16 = 1, con F(±3, 0) y los puntos
     (5, 0), (3, 3.2), (0, 4) y (−4, −2.4)); con el centro en el origen, x²/100 + y²/64 = 1 y x²/144 + y²/169 = 1; la
     figura de horizontal o vertical (x²/25 + y²/9 = 1 y x²/9 + y²/25 = 1); con el centro en C(h, k),
     (x − 1)²/16 + (y + 2)²/25 = 1, la del centro C(−4, 1), el vértice V(6, 1) y el foco F(4, 1), y la de los vértices
     V(−3, −3) y V(−3, 7) con los focos F(−3, −2) y F(−3, 6); la forma general: (x − 3)²/25 + (y + 2)²/16 = 1 a la
     general y 4x² + 9y² − 16x + 18y − 11 = 0 a la ordinaria; las trampas (x²/64 + y²/100 = 1, x²/169 + y²/25 = 1,
     x²/36 + y²/100 = 1 y (x − 4)²/25 + (y + 3)²/9 = 1); y los dos ejemplos (25x² + 16y² + 50x − 64y − 311 = 0 y el
     túnel de 20 m de ancho y 6 m de alto, x²/100 + y²/36 = 1).
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-elipse.html), sus 116 elipses.
     Cómo se arma la clave (las dos listas usan la misma; números enteros, con el signo menos como el guion de
     teclado y sin espacios):
       'e:o,h,k,a,b'   una elipse, por hacia dónde va su eje mayor (o = h si es horizontal, con a² bajo la x; o = v si
                       es vertical, con a² bajo la y), su centro (h, k) y sus semiejes a y b (a > b), en cualquiera de
                       sus formas y se pida lo que se pida: la ordinaria o la general, su centro, sus vértices, sus
                       focos, su eje mayor, su excentricidad, su lado recto, lo que queda a la derecha al completar o
                       su ecuación (con el centro, un vértice y un foco; con los vértices y los focos; con los ejes o
                       con la excentricidad).
                       x²/25 + y²/16 = 1 → 'e:h,0,0,5,4'; x²/144 + y²/169 = 1 → 'e:v,0,0,13,12';
                       (x − 1)²/16 + (y + 2)²/25 = 1 → 'e:v,1,-2,5,4'. Una general se completa primero:
                       25x² + 16y² + 50x − 64y − 311 = 0 es (x + 1)²/16 + (y − 2)²/25 = 1 → 'e:v,-1,2,5,4'. Con los
                       vértices y los focos, el centro es su punto medio: V(−3, −3), V(−3, 7), F(−3, −2) y F(−3, 6)
                       dan C(−3, 2), a = 5 y c = 4, así que b = 3 → 'e:v,-3,2,5,3'.
     Cada ejercicio lleva la clave de su elipse: basta que esté en la lista para que no salga. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la escena
    'e:h,0,0,5,4',
    // con el centro en el origen
    'e:h,0,0,10,8', 'e:v,0,0,13,12',
    // la figura de horizontal o vertical
    'e:h,0,0,5,3', 'e:v,0,0,5,3',
    // con el centro en C(h, k): leer, con el centro, un vértice y un foco, y con los vértices y los focos
    'e:v,1,-2,5,4', 'e:h,-4,1,10,6', 'e:v,-3,2,5,3',
    // la forma general: a la general y a la ordinaria
    'e:h,3,-2,5,4', 'e:h,2,-1,3,2',
    // las trampas
    'e:v,0,0,10,8', 'e:h,0,0,13,5', 'e:v,0,0,10,6', 'e:h,4,-3,5,3',
    // ejemplo 1 y ejemplo 2 (el túnel)
    'e:v,-1,2,5,4', 'e:h,0,0,10,6'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-elipse.html): sus 116 claves
    'e:h,-1,3,10,6', 'e:h,-2,4,5,3', 'e:h,-2,6,15,12', 'e:h,-2,7,10,8', 'e:h,-3,-5,10,8', 'e:h,-3,-8,15,12',
    'e:h,-3,-8,15,9', 'e:h,-3,4,15,12', 'e:h,-4,5,5,4', 'e:h,-5,-1,10,8', 'e:h,-5,-2,10,6', 'e:h,-5,-4,5,3',
    'e:h,-5,2,25,20', 'e:h,-6,-4,26,24', 'e:h,-6,2,5,3', 'e:h,-6,5,25,15', 'e:h,-7,-2,20,16', 'e:h,-7,-6,5,4',
    'e:h,-7,9,30,24', 'e:h,-8,1,25,24', 'e:h,-9,-3,20,12', 'e:h,-9,-5,5,4', 'e:h,-9,6,15,12', 'e:h,-9,8,20,16',
    'e:h,0,-3,25,15', 'e:h,0,-4,5,3', 'e:h,0,0,100,80', 'e:h,0,0,130,120', 'e:h,0,0,15,12', 'e:h,0,0,15,9',
    'e:h,0,0,150,144', 'e:h,0,0,17,8', 'e:h,0,0,20,12', 'e:h,0,0,25,15', 'e:h,0,0,25,20', 'e:h,0,0,25,7',
    'e:h,0,0,26,24', 'e:h,0,0,30,24', 'e:h,0,0,35,21', 'e:h,0,0,35,28', 'e:h,0,0,39,36', 'e:h,0,0,50,14',
    'e:h,0,0,50,40', 'e:h,0,0,65,25', 'e:h,0,0,68,60', 'e:h,0,0,75,45', 'e:h,0,4,13,5', 'e:h,1,7,17,8',
    'e:h,2,-2,5,4', 'e:h,2,-3,10,6', 'e:h,2,-3,17,15', 'e:h,2,-6,15,9', 'e:h,2,-7,13,5', 'e:h,3,-4,10,8',
    'e:h,3,-8,10,6', 'e:h,3,6,17,15', 'e:h,4,-1,5,4', 'e:h,4,-2,17,8', 'e:h,5,-2,15,9', 'e:h,5,1,5,4',
    'e:h,6,-1,25,7', 'e:h,6,2,5,4', 'e:h,7,2,20,12', 'e:h,8,-1,10,6', 'e:h,8,-3,20,16', 'e:h,9,-4,5,3',
    'e:v,-1,-6,17,15', 'e:v,-1,-6,20,16', 'e:v,-1,1,5,4', 'e:v,-1,8,15,12', 'e:v,-10,-7,13,12', 'e:v,-2,-3,15,12',
    'e:v,-2,3,20,12', 'e:v,-2,5,5,3', 'e:v,-3,1,25,7', 'e:v,-4,1,10,8', 'e:v,-4,7,25,15', 'e:v,-4,9,20,12',
    'e:v,-5,-8,20,16', 'e:v,-6,-7,10,8', 'e:v,-6,0,13,12', 'e:v,-6,3,5,4', 'e:v,-7,-3,5,4', 'e:v,-7,-5,10,6',
    'e:v,-8,5,10,8', 'e:v,-9,4,10,6', 'e:v,0,0,17,15', 'e:v,0,0,20,16', 'e:v,0,0,25,24', 'e:v,0,0,26,10',
    'e:v,0,0,30,18', 'e:v,0,0,34,16', 'e:v,0,0,34,30', 'e:v,0,0,40,24', 'e:v,1,-7,20,12', 'e:v,10,-2,30,18',
    'e:v,2,-5,10,8', 'e:v,2,-5,34,16', 'e:v,2,-9,25,20', 'e:v,3,-1,5,4', 'e:v,3,-2,25,7', 'e:v,3,-5,5,3',
    'e:v,3,-9,26,10', 'e:v,3,1,10,8', 'e:v,3,1,15,9', 'e:v,4,-1,20,12', 'e:v,4,1,5,3', 'e:v,4,2,10,6', 'e:v,4,2,5,4',
    'e:v,4,6,25,20', 'e:v,5,-1,13,12', 'e:v,5,-3,10,6', 'e:v,5,10,17,15', 'e:v,6,-1,5,3', 'e:v,6,0,10,8',
    'e:v,7,1,5,3'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }
  function clave(e) { return 'e:' + e.o + ',' + e.h + ',' + e.k + ',' + e.a + ',' + e.b; }
  M.elipse = { EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto, clave: clave };

  /* ---------- Ensamble ---------- */
  // Una opción se lee de cabeza: ningún número pasa de LIMITE (625 = 25², el cuadrado más grande de las ternas).
  var LIMITE = 625;
  function legible(h, limite) {
    var n = String(h).replace(/<sup>2<\/sup>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').match(/\d+/g) || [];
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
  function plano(lista) { return ' ' + lista.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }
  function datos(e, o) {
    o.o = e.o; o.h = e.h; o.k = e.k; o.a = e.a; o.b = e.b; o.c = e.c;
    o.claves = [clave(e)];
    return o;
  }

  /* ---------- Una elipse al azar ----------
     El centro: en el nivel 1, la mitad de las veces en el origen y si no, de −5 a 5; en el 2, de −8 a 8; en el 3, de
     −10 a 10 (a veces en el origen). */
  function elipseAzar(nivel, ternas, lim, pOrigen) {
    var t = azar(ternas || TERNAS[nivel]);
    lim = lim || [0, 5, 8, 10][nivel];
    pOrigen = pOrigen === undefined ? [0, 0.5, 0.25, 0.12][nivel] : pOrigen;
    var e = { o: coin() ? 'h' : 'v', h: 0, k: 0, a: t[0], b: t[1], c: t[2] };
    if (!coin(pOrigen)) {
      do { e.h = rint(-lim, lim); e.k = rint(-lim, lim); } while (e.h === 0 && e.k === 0);
    }
    return e;
  }

  // «En (x − 2)² y (y + 1)², el centro lleva el signo contrario: C(2, −1).»
  function pasoCentro(e) {
    if (enOrigen(e)) return 'Sin paréntesis: el centro es el origen, C(0, 0).';
    return 'En ' + binomio('x', e.h) + ' y ' + binomio('y', e.k) + ', el centro lleva el signo contrario: ' + pto('C', e.h, e.k) + '.';
  }
  // «El denominador mayor, a² = 25, está bajo la x: el eje mayor es horizontal. a = 5 y b = 4.»
  function pasoEje(e) {
    return 'El denominador mayor, a<sup>2</sup> = ' + e.a * e.a + ', está bajo la ' + letraMayor(e.o) + ': eje mayor ' +
      nombreEje(e.o) + ', a = ' + e.a + ' y b = ' + e.b + '.';
  }
  function pasoC(e) {
    return 'c<sup>2</sup> = ' + e.a * e.a + ' − ' + e.b * e.b + ' = ' + e.c * e.c + ', así que c = ' + e.c + '.';
  }
  // «V(−3, −1) y V(7, −1)» como texto.
  function dosTxt(L, ps) { return valDos(L, ps[0], ps[1]).h; }
  function mueve(ps, dh, dk) { return ps.map(function (p) { return [p[0] + dh, p[1] + dk]; }); }

  /* ================= eli-elementos ================= */
  function armaElementos(nivel) {
    var e = elipseAzar(nivel);
    var pesos = nivel === 1 ? [['vertices', 1.2], ['focos', 1.4], ['eje', 1], ['exc', 1], ['lado', 0.6], ['centro', 0.6]]
      : nivel === 2 ? [['vertices', 1], ['focos', 1.3], ['eje', 0.8], ['exc', 1], ['lado', 1], ['centro', 0.5]]
        : [['vertices', 1], ['focos', 1.4], ['eje', 0.6], ['exc', 1], ['lado', 1.2], ['centro', 0.3]];
    var que = sorteo(pesos);
    if (que === 'centro' && enOrigen(e)) que = 'focos';
    var enun = ordinaria(e.h, e.k, dxDe(e), dyDe(e));
    var fijas = [], otras = [], respaldo = [], correcta, pasos, ask, tail;
    var lee = [pasoEje(e)], delCentro = enOrigen(e) ? ' del centro' : ' del centro, ' + pto('C', e.h, e.k);
    if (que === 'centro') {
      ask = 'Su centro';
      correcta = valPto('C', e.h, e.k);
      pasos = [pasoCentro(e).replace(/C\(.*\)\.$/, negritas(pto('C', e.h, e.k)) + '.')];
      tail = plano(pasos);
      fijas.push({ val: valPto('C', -e.h, -e.k), err: 'El centro lleva el signo contrario al del paréntesis.' + tail });
      if (e.h !== 0 && e.k !== 0) otras.push({ val: coin() ? valPto('C', -e.h, e.k) : valPto('C', e.h, -e.k), err: 'El signo cambia en las dos coordenadas, no sólo en una.' + tail });
      if (e.h !== e.k) otras.push({ val: valPto('C', e.k, e.h), err: 'Invertiste las coordenadas: con x va h y con y va k.' + tail });
      otras.push({ val: valPto('C', 0, 0), err: 'Con paréntesis, el centro ya no es el origen.' + tail });
      respaldo.push({ val: valPto('C', -e.k, -e.h), err: 'El signo cambia, y con x va h y con y va k.' + tail });
    } else if (que === 'vertices') {
      ask = 'Sus vértices';
      var V = sobreEje(e, e.a, true);
      correcta = valDos('V', V[0], V[1]);
      pasos = lee.concat(['Los vértices, sobre el eje mayor a ' + e.a + delCentro + ': ' + negritas(dosTxt('V', V)) + '.']);
      tail = plano(pasos);
      var B = sobreEje(e, e.b, false), Vo = sobreEje(e, e.a, false);
      fijas.push({ val: valDos('V', B[0], B[1]), err: 'Ésos son los extremos del eje menor, a b del centro. Los vértices están a a, sobre el eje mayor.' + tail });
      fijas.push({ val: valDos('V', Vo[0], Vo[1]), err: 'El eje mayor es ' + nombreEje(e.o) + ': a<sup>2</sup> está bajo la ' + letraMayor(e.o) + '.' + tail });
      var V2 = sobreEje(e, e.a * e.a, true);
      if (e.a <= 5) otras.push({ val: valDos('V', V2[0], V2[1]), err: 'a<sup>2</sup> = ' + e.a * e.a + ' es el denominador; a es su raíz, ' + e.a + '.' + tail });
      var Fv = sobreEje(e, e.c, true);
      otras.push({ val: valDos('V', Fv[0], Fv[1]), err: 'Ésos son los focos, a c del centro. Los vértices están a a.' + tail });
      if (!enOrigen(e)) {
        otras.push({ val: valDos('V', V[0].map(function (v, i) { return i ? v - 2 * e.k : v - 2 * e.h; }), V[1].map(function (v, i) { return i ? v - 2 * e.k : v - 2 * e.h; })),
          err: 'El centro lleva el signo contrario al del paréntesis.' + tail });
        var V0 = mueve(V, -e.h, -e.k);
        otras.push({ val: valDos('V', V0[0], V0[1]), err: 'Los vértices se mueven con el centro.' + tail });
      }
      var Bo = sobreEje(e, e.b, true);
      respaldo.push({ val: valDos('V', Bo[0], Bo[1]), err: 'Los vértices están a a del centro, no a b.' + tail });
    } else if (que === 'focos') {
      ask = 'Sus focos';
      var F = sobreEje(e, e.c, true);
      correcta = valDos('F', F[0], F[1]);
      pasos = lee.concat([pasoC(e), 'Los focos, sobre el eje mayor a ' + e.c + delCentro + ': ' + negritas(dosTxt('F', F)) + '.']);
      tail = plano(pasos);
      var Fo = sobreEje(e, e.c, false);
      fijas.push({ val: valDos('F', Fo[0], Fo[1]), err: 'Los focos van en el eje mayor, que es ' + nombreEje(e.o) + ': a<sup>2</sup> está bajo la ' + letraMayor(e.o) + '.' + tail });
      if (e.a - e.b !== e.c) {
        var Fr = sobreEje(e, e.a - e.b, true);
        fijas.push({ val: valDos('F', Fr[0], Fr[1]), err: 'c sale de c<sup>2</sup> = a<sup>2</sup> − b<sup>2</sup>, no de restar a − b.' + tail });
      }
      var Fb = sobreEje(e, e.b, true);
      otras.push({ val: valDos('F', Fb[0], Fb[1]), err: 'Ése es b; c sale de c<sup>2</sup> = a<sup>2</sup> − b<sup>2</sup>.' + tail });
      var Fa = sobreEje(e, e.a, true);
      otras.push({ val: valDos('F', Fa[0], Fa[1]), err: 'Ésos son los vértices, a a del centro. Los focos están más adentro, a c.' + tail });
      if (!enOrigen(e)) {
        var Fs = sobreEje({ o: e.o, h: -e.h, k: -e.k }, e.c, true);
        otras.push({ val: valDos('F', Fs[0], Fs[1]), err: 'El centro lleva el signo contrario al del paréntesis.' + tail });
        var F0 = mueve(F, -e.h, -e.k);
        otras.push({ val: valDos('F', F0[0], F0[1]), err: 'Los focos se mueven con el centro.' + tail });
      }
      var Fc = sobreEje(e, e.c * e.c, true);
      if (e.c <= 5) respaldo.push({ val: valDos('F', Fc[0], Fc[1]), err: 'c<sup>2</sup> = ' + e.c * e.c + '; los focos están a c = ' + e.c + ' del centro.' + tail });
    } else if (que === 'eje') {
      ask = 'Su eje mayor';
      correcta = valEje(e.o, 2 * e.a);
      pasos = [pasoEje(e), 'Va de un vértice al otro: mide 2a = 2 · ' + e.a + ' = ' + negritas(String(2 * e.a)) + '.'];
      tail = plano(pasos);
      fijas.push({ val: valEje(e.o, e.a), err: 'Ése es a, del centro al vértice. El eje mayor mide 2a.' + tail });
      fijas.push({ val: valEje(otro(e.o), 2 * e.a), err: (e.o === 'v' ? 'No lo dice la letra que va primero: el denominador mayor está bajo la y, así que es vertical.'
        : 'El denominador mayor está bajo la x: es horizontal.') + tail });
      otras.push({ val: valEje(e.o, 2 * e.b), err: 'Lo que mide 2b es el eje menor.' + tail });
      otras.push({ val: valEje(otro(e.o), 2 * e.b), err: 'Ése es el eje menor: mide 2b y va del otro lado.' + tail });
      if (e.a <= 13) otras.push({ val: valEje(e.o, e.a * e.a), err: 'a<sup>2</sup> es el denominador; el eje mayor mide 2a.' + tail });
      respaldo.push({ val: valEje(e.o, 2 * e.c), err: 'Ésa es la distancia entre los focos, 2c.' + tail });
    } else if (que === 'exc') {
      ask = 'Su excentricidad';
      correcta = valFr(e.c, e.a);
      pasos = [pasoEje(e), pasoC(e), 'e = c/a = ' + (mcd(e.c, e.a) > 1 ? e.c + '/' + e.a + ' = ' : '') + negritas(frLinea(e.c, e.a)) + '.'];
      tail = plano(pasos);
      fijas.push({ val: valFr(e.a, e.c), err: 'Es c entre a, no al revés: la excentricidad de una elipse es menor que 1.' + tail });
      fijas.push({ val: valFr(e.b, e.a), err: 'Ése es b entre a; la excentricidad usa c, del centro al foco.' + tail });
      otras.push({ val: valFr(e.c, e.b), err: 'Se divide entre a, no entre b.' + tail });
      otras.push({ val: valFr(e.c * e.c, e.a * e.a), err: 'Son c y a, no sus cuadrados.' + tail });
      otras.push({ val: valFr(e.c, 2 * e.a), err: 'Se divide entre a, no entre el eje mayor, 2a.' + tail });
      respaldo.push({ val: valFr(e.b, e.c), err: 'La excentricidad es c entre a.' + tail });
    } else {
      ask = 'Su lado recto';
      correcta = valFr(2 * e.b * e.b, e.a);
      pasos = [pasoEje(e), 'El lado recto mide 2b<sup>2</sup>/a = (2 · ' + e.b * e.b + ')/' + e.a + ' = ' + negritas(frLinea(2 * e.b * e.b, e.a)) + '.'];
      tail = plano(pasos);
      fijas.push({ val: valFr(e.b * e.b, e.a), err: 'Te faltó el 2: el lado recto mide 2b<sup>2</sup> entre a.' + tail });
      fijas.push({ val: valFr(2 * e.a * e.a, e.b), err: 'Al revés: arriba va b<sup>2</sup> y abajo, a.' + tail });
      otras.push({ val: valFr(2 * e.b, e.a), err: 'La b va al cuadrado: 2b<sup>2</sup> entre a.' + tail });
      otras.push({ val: valNum(2 * e.b), err: 'Ése es el eje menor, 2b.' + tail });
      otras.push({ val: valFr(2 * e.c * e.c, e.a), err: 'Arriba va b<sup>2</sup>, no c<sup>2</sup>.' + tail });
      respaldo.push({ val: valFr(2 * e.b * e.b, e.c), err: 'Se divide entre a, no entre c.' + tail });
    }
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Sus elementos', ask: ask, pasos: pasos,
      datos: datos(e, { subtipo: que })
    });
  }

  /* ================= eli-ecuacion ================= */
  function armaEcuacion(nivel) {
    var que = sorteo(nivel === 1 ? [['cvf', 1.4], ['vvff', 0.8], ['ejes', 1]]
      : nivel === 2 ? [['cvf', 1.2], ['vvff', 1.2], ['ejes', 0.8]]
        : [['cvf', 1], ['vvff', 1.2], ['ejes', 0.6], ['exc', 1]]);
    var e = elipseAzar(nivel), h = e.h, k = e.k, a = e.a, b = e.b, c = e.c;
    var dx = dxDe(e), dy = dyDe(e), a2 = a * a, b2 = b * b, c2 = c * c;
    var correcta = valOrd(h, k, dx, dy);
    var lado = coin() ? 1 : -1;                                    // de qué lado del centro van el vértice y el foco
    var V = sobreEje(e, a, true)[lado > 0 ? 1 : 0], F = sobreEje(e, c, true)[lado > 0 ? 1 : 0];
    var bajo = 'a<sup>2</sup> = ' + a2 + ' va bajo la ' + letraMayor(e.o) + ': ' + negritas(ordLinea(h, k, dx, dy)) + '.';
    // Con a² y b² en su lugar según hacia dónde va el eje: (dx, dy).
    var conAB = function (A2, B2, o) { return (o || e.o) === 'h' ? [A2, B2] : [B2, A2]; };
    var fijas = [], otras = [], respaldo = [], pasos, enun, tail;
    var donde = e.o === 'h' ? (lado > 0 ? 'a la derecha del' : 'a la izquierda del') : (lado > 0 ? 'arriba del' : 'abajo del');
    var centroTxt = enOrigen(e) ? 'Centro en el origen' : 'Centro ' + pto('C', h, k);
    if (que === 'cvf') {
      enun = centroTxt + ', vértice ' + pto('V', V[0], V[1]) + ' y foco ' + pto('F', F[0], F[1]);
      pasos = ['El vértice y el foco están ' + donde + ' centro: eje mayor ' + nombreEje(e.o) + ', a = ' + a + ' y c = ' + c + '.',
        'b<sup>2</sup> = a<sup>2</sup> − c<sup>2</sup> = ' + a2 + ' − ' + c2 + ' = ' + b2 + '.', bajo];
    } else if (que === 'vvff') {
      var Vs = sobreEje(e, a, true), Fs = sobreEje(e, c, true), i = e.o === 'h' ? 0 : 1, letra = e.o === 'h' ? 'h' : 'k';
      enun = 'Vértices ' + dosTxt('V', Vs) + '; focos ' + dosTxt('F', Fs);
      pasos = ['El centro, a la mitad de los vértices: ' + letra + ' = (' + num(Vs[0][i]) + ' + ' + par(Vs[1][i]) + ') ÷ 2 = ' + num(e.o === 'h' ? h : k) + '; ' + pto('C', h, k) + '.',
        'a = ' + a + ' y c = ' + c + ', así que b<sup>2</sup> = ' + a2 + ' − ' + c2 + ' = ' + b2 + '.', bajo];
    } else if (que === 'ejes') {
      enun = centroTxt + ', eje mayor ' + nombreEje(e.o) + ' de ' + 2 * a + ' y eje menor de ' + 2 * b;
      pasos = ['a y b son la mitad de cada eje: a = ' + 2 * a + ' ÷ 2 = ' + a + ' y b = ' + 2 * b + ' ÷ 2 = ' + b + '.', bajo];
    } else {
      var g = mcd(c, a), en = c / g, ed = a / g;
      enun = centroTxt + ', vértice ' + pto('V', V[0], V[1]) + ' y excentricidad e = ' + en + '/' + ed;
      pasos = ['Del centro al vértice, a = ' + a + '; como e = c/a, c = ' + en + '/' + ed + ' · ' + a + ' = ' + c + '.',
        'b<sup>2</sup> = a<sup>2</sup> − c<sup>2</sup> = ' + a2 + ' − ' + c2 + ' = ' + b2 + '.', bajo];
      if (en !== c) {
        var mal = conAB(a2, a2 - en * en);
        fijas.push({ val: valOrd(h, k, mal[0], mal[1]), err: 'c no es el numerador de e: c = e · a = ' + en + '/' + ed + ' · ' + a + ' = ' + c + '.' + plano(pasos) });
      }
    }
    tail = plano(pasos);
    var sw = conAB(a2, b2, otro(e.o));
    if (que !== 'ejes') {
      var suma = conAB(a2, a2 + c2);
      fijas.push({ val: valOrd(h, k, suma[0], suma[1]), err: 'b<sup>2</sup> = a<sup>2</sup> − c<sup>2</sup>, no a<sup>2</sup> + c<sup>2</sup>: el foco está dentro de la elipse.' + tail });
      var cc = conAB(a2, c2);
      otras.push({ val: valOrd(h, k, cc[0], cc[1]), err: 'c<sup>2</sup> = ' + c2 + ' es del foco; abajo va b<sup>2</sup> = a<sup>2</sup> − c<sup>2</sup> = ' + b2 + '.' + tail });
      otras.push({ val: valOrd(h, k, sw[0], sw[1]), err: 'El eje mayor es ' + nombreEje(e.o) + ': a<sup>2</sup> va bajo la ' + letraMayor(e.o) + '.' + tail });
    } else {
      var doble = conAB(4 * a2, 4 * b2);
      fijas.push({ val: valOrd(h, k, doble[0], doble[1]), err: 'a y b son la mitad de los ejes: a = ' + a + ' y b = ' + b + '.' + tail });
      fijas.push({ val: valOrd(h, k, sw[0], sw[1]), err: 'El eje mayor es ' + nombreEje(e.o) + ': a<sup>2</sup> va bajo la ' + letraMayor(e.o) + '.' + tail });
      var sinCuad = conAB(a, b);
      otras.push({ val: valOrd(h, k, sinCuad[0], sinCuad[1]), err: 'Abajo van a<sup>2</sup> y b<sup>2</sup>, no a y b.' + tail });
    }
    if (!enOrigen(e)) otras.push({ val: valOrd(-h, -k, dx, dy), err: 'El paréntesis lleva el signo contrario al del centro.' + tail });
    if (que !== 'ejes') {
      var sc = conAB(a, b);
      otras.push({ val: valOrd(h, k, sc[0], sc[1]), err: 'Abajo van a<sup>2</sup> y b<sup>2</sup>, no a y b.' + tail });
    }
    if (que === 'cvf') respaldo.push({ val: valOrd(V[0], V[1], dx, dy), err: 'El centro es ' + (enOrigen(e) ? 'el origen' : pto('C', h, k)) + ', no el vértice.' + tail });
    if (que === 'ejes') {
      var medio = conAB(4 * a2, b2);
      respaldo.push({ val: valOrd(h, k, medio[0], medio[1]), err: 'a también es la mitad del eje mayor: a = ' + a + '.' + tail });
    }
    var sw2 = conAB(c2, b2);
    respaldo.push({ val: valOrd(h, k, sw2[0], sw2[1]), err: 'Bajo la ' + letraMayor(e.o) + ' va a<sup>2</sup> = ' + a2 + ', del eje mayor.' + tail });
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'La ecuación', ask: 'Su ecuación', texto: true, pasos: pasos,
      datos: datos(e, { subtipo: que })
    });
  }

  /* ================= eli-general ================= */
  // Con la terna 3-4-5 y el centro de −lim a lim, sin que ningún número de la general pase de 400.
  function elipseGeneral(nivel) {
    var lim = [0, 3, 5, 6][nivel], e, g;
    for (var i = 0; i < 300; i++) {
      e = elipseAzar(nivel, T345, lim, 0);
      g = generalDe(e);
      if (Math.abs(g.F) > 400 || Math.abs(g.D) > 400 || Math.abs(g.E) > 400 || g.F === 0) continue;
      break;
    }
    return { e: e, g: g };
  }
  // «16(x² − 4x)» o «16x²»: cada cuadrado con su factor afuera, antes de completar.
  function grupo(A, v, h) { return h === 0 ? A + cuad(v) : A + '(' + cuad(v) + sigue(-2 * h, v) + ')'; }
  function grupoLleno(A, v, h) { return h === 0 ? A + cuad(v) : A + '(' + cuad(v) + sigue(-2 * h, v) + sigue(h * h, '') + ')'; }
  // Los pasos de completar: agrupa, completa (con lo que de verdad se suma) y lo de la derecha.
  function completa(e, g) {
    var h = e.h, k = e.k, A = g.A, C = g.C, suma = [num(-g.F)];
    if (h) suma.push(A * h * h);
    if (k) suma.push(C * k * k);
    var cuanto = [];
    if (h) cuanto.push(A + ' · ' + h * h + ' = ' + A * h * h);
    if (k) cuanto.push(C + ' · ' + k * k + ' = ' + C * k * k);
    return [
      'Agrupa y saca el factor: ' + grupo(A, 'x', h) + ' + ' + grupo(C, 'y', k) + ' = ' + num(-g.F) + '.',
      'Completa; del otro lado se suma lo de adentro por su factor, ' + cuanto.join(' y ') + ': ' + sinDividir(A, h, C, k, g.L) + '.'
    ];
  }

  function armaGeneral(nivel) {
    var tipo = sorteo(nivel === 1 ? [['ag', 1.2], ['ga', 1]]
      : nivel === 2 ? [['ag', 0.9], ['ga', 1.1], ['centro', 0.8], ['derecha', 0.6]]
        : [['ag', 0.7], ['ga', 1.1], ['centro', 0.6], ['derecha', 0.6], ['eje', 0.8]]);
    var q = elipseGeneral(nivel), e = q.e, g = q.g, h = e.h, k = e.k, A = g.A, C = g.C, L = g.L;
    var dx = dxDe(e), dy = dyDe(e);
    var fijas = [], otras = [], respaldo = [], correcta, pasos, ask, enun, tail;
    if (tipo === 'ag') {
      ask = 'Su forma general';
      enun = ordinaria(h, k, dx, dy);
      correcta = valGen(A, C, g.D, g.E, g.F);
      var des = primero(A, cuad('x')) + sigue(g.D, 'x') + sigue(A * h * h, '') + sigue(C, cuad('y')) + sigue(g.E, 'y') + sigue(C * k * k, '');
      pasos = ['Multiplica por ' + L + ' (' + L + ' ÷ ' + dx + ' = ' + A + ' y ' + L + ' ÷ ' + dy + ' = ' + C + '): ' + sinDividir(A, h, C, k, L) + '.',
        'Desarrolla: ' + des + ' = ' + L + '.', 'Iguala a 0: ' + negritas(general(A, C, g.D, g.E, g.F)) + '.'];
      tail = plano(pasos);
      fijas.push({ val: valGen(A, C, g.D, g.E, A * h * h + C * k * k - 1), err: 'El 1 de la derecha también se multiplica por ' + L + '.' + tail });
      fijas.push({ val: valGen(C, A, -2 * C * h, -2 * A * k, C * h * h + A * k * k - L), err: 'Al multiplicar por ' + L + ', la x queda con ' + L + ' ÷ ' + dx + ' = ' + A + ', no con ' + dx + '.' + tail });
      if (h || k) {
        otras.push({ val: valGen(A, C, -g.D, -g.E, g.F), err: 'El doble producto lleva el signo del paréntesis.' + tail });
        otras.push({ val: valGen(A, C, -2 * h, -2 * k, g.F), err: 'El ' + A + ' multiplica a todo el binomio, también al doble producto.' + tail });
        otras.push({ val: valGen(A, C, 0, 0, g.F), err: 'Al binomio al cuadrado le falta el doble producto.' + tail });
      }
      respaldo.push({ val: valGen(A, C, g.D, g.E, -L), err: 'Te faltaron los números de los binomios: ' + (A * h * h + C * k * k) + '.' + tail });
      respaldo.push({ val: valGen(A, C, g.D, g.E, L - A * h * h - C * k * k), err: 'Al pasar todo a la izquierda, cada número cambia de signo.' + tail });
    } else if (tipo === 'ga' || tipo === 'centro' || tipo === 'eje') {
      enun = general(A, C, g.D, g.E, g.F);
      var ord = ordLinea(h, k, dx, dy);
      var pc = completa(e, g);
      if (tipo === 'ga') {
        ask = 'Su forma ordinaria';
        correcta = valOrd(h, k, dx, dy);
        pasos = pc.concat(['Divide entre ' + L + ', para que quede 1: ' + negritas(ord) + '.']);
        tail = plano(pasos);
        var v1 = h ? 'x' : 'y', n1 = h || k;
        fijas.push({ val: valOrd(-h, -k, dx, dy), err: 'El número del binomio es la mitad, con su signo: ' + cuad(v1) + sigue(-2 * n1, v1) + ' sale de ' + binomio(v1, n1) + '.' + tail });
        fijas.push({ val: valOrd(h, k, A, C), err: 'Al dividir entre ' + L + ', ' + conFactor(A, 'x', h) + ' queda sobre ' + L + ' ÷ ' + A + ' = ' + dx + ': el factor no se vuelve el denominador.' + tail });
        if (h || k) otras.push({ val: valOrd(2 * h, 2 * k, dx, dy), err: 'Te faltó la mitad: el número del binomio es la mitad del de adentro.' + tail });
        respaldo.push({ val: valOrd(-h, -k, A, C), err: 'El centro va con el signo contrario al de la mitad, y abajo va ' + L + ' entre el factor.' + tail });
      } else if (tipo === 'centro') {
        ask = 'Su centro';
        correcta = valPto('C', h, k);
        pasos = pc.concat(['El centro, con el signo contrario: ' + negritas(pto('C', h, k)) + '.']);
        tail = plano(pasos);
        if (h || k) fijas.push({ val: valPto('C', -g.D / 2, -g.E / 2), err: 'El atajo de la circunferencia, la mitad de D con el signo contrario, sirve cuando x<sup>2</sup> lleva 1. Aquí primero se saca el factor.' + tail });
        fijas.push({ val: valPto('C', -h, -k), err: 'El centro lleva el signo contrario al del paréntesis.' + tail });
        otras.push({ val: valPto('C', 2 * h, 2 * k), err: 'Te faltó la mitad: el número del binomio es la mitad del de adentro.' + tail });
        if (h !== k) otras.push({ val: valPto('C', k, h), err: 'Invertiste las coordenadas: con x va h y con y va k.' + tail });
        respaldo.push({ val: valPto('C', g.D / 2, g.E / 2), err: 'Primero saca el factor de cada cuadrado; el centro sale de la mitad del de adentro, con el signo contrario.' + tail });
        respaldo.push({ val: valPto('C', -2 * h, -2 * k), err: 'Toma la mitad del número de adentro.' + tail });
      } else {
        ask = 'Su eje mayor';
        correcta = valEje(e.o, 2 * e.a);
        pasos = pc.concat(['Divide entre ' + L + ': a<sup>2</sup> = ' + e.a * e.a + ' queda bajo la ' + letraMayor(e.o) + '. ' + negritas((e.o === 'h' ? 'Horizontal' : 'Vertical') + ', mide 2a = ' + 2 * e.a) + '.']);
        tail = plano(pasos);
        var mayor = Math.max(A, C);
        fijas.push({ val: valEje(otro(e.o), 2 * e.a), err: 'En la general, el coeficiente mayor va con la otra letra: al dividir entre ' + L + ', ' + mayor + cuad(A > C ? 'x' : 'y') +
          ' queda sobre ' + L / mayor + ', el denominador menor.' + tail });
        otras.push({ val: valEje(e.o, e.a), err: 'Ése es a; el eje mayor mide 2a.' + tail });
        otras.push({ val: valEje(e.o, 2 * e.b), err: 'Lo que mide 2b es el eje menor.' + tail });
        otras.push({ val: valEje(otro(e.o), 2 * e.b), err: 'Ése es el eje menor.' + tail });
        respaldo.push({ val: valEje(e.o, e.a * e.a), err: 'a<sup>2</sup> = ' + e.a * e.a + '; el eje mayor mide 2a.' + tail });
      }
    } else {
      ask = 'Lo que queda a la derecha';
      // Lo de después de la flecha (eli-lado): en la tele va entero en un renglón y, si no cabe todo, se parte en la
      // flecha (elipse.css); en el celular puede partirse en el «+».
      enun = general(A, C, g.D, g.E, g.F) + ' → <span class="eli-lado">' + conFactor(A, 'x', h) + ' + ' + conFactor(C, 'y', k) + IGUAL + '?</span>';
      correcta = valNum(L);
      var sumaH = A * h * h, sumaK = C * k * k;
      pasos = [completa(e, g)[0], 'Lo de adentro va por su factor: del otro lado se suma ' + [h ? A + ' · ' + h * h + ' = ' + sumaH : '', k ? C + ' · ' + k * k + ' = ' + sumaK : ''].filter(Boolean).join(' y ') + '.',
        num(-g.F) + [h ? ' + ' + sumaH : '', k ? ' + ' + sumaK : ''].join('') + ' = ' + negritas(String(L)) + '.'];
      tail = plano(pasos);
      fijas.push({ val: valNum(-g.F + h * h + k * k), err: 'Con el factor afuera, ' + (h ? A + '(' + cuad('x') + sigue(-2 * h, 'x') + sigue(h * h, '') + ') suma ' + A + ' · ' + h * h + ' = ' + sumaH + ', no ' + h * h : C + '(' + cuad('y') + sigue(-2 * k, 'y') + sigue(k * k, '') + ') suma ' + C + ' · ' + k * k + ' = ' + sumaK + ', no ' + k * k) + '.' + tail });
      fijas.push({ val: valNum(-g.F), err: 'Lo que sumas adentro para completar, súmalo también del otro lado.' + tail });
      otras.push({ val: valNum(g.F + sumaH + sumaK), err: 'Al pasar ' + num(g.F) + ' a la derecha, cambia de signo.' + tail });
      otras.push({ val: valNum(-g.F - sumaH - sumaK), err: 'Lo que sumas de un lado se suma del otro, no se resta.' + tail });
      if (h && k) otras.push({ val: valNum(-g.F + sumaH), err: 'Completaste los dos cuadrados: suma también lo de la y.' + tail });
      respaldo.push({ val: valNum(-g.F + A * Math.abs(h) + C * Math.abs(k)), err: 'Se suma el cuadrado de la mitad, por su factor.' + tail });
    }
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Forma general', ask: ask, pasos: pasos,
      datos: datos(e, { subtipo: tipo === 'ag' ? 'a-general' : tipo === 'ga' ? 'a-ordinaria' : tipo === 'centro' ? 'centro-general' : tipo === 'eje' ? 'eje-general' : 'derecha', A: A, C: C, D: g.D, E: g.E, F: g.F, L: L })
    }, 400);
  }

  M.GENERADORES['eli-elementos'] = sinRepetir(armaElementos);
  M.GENERADORES['eli-ecuacion'] = sinRepetir(armaEcuacion);
  M.GENERADORES['eli-general'] = sinRepetir(armaGeneral);
})();
