/*
 * ejercicios-hiperbola.js — generadores de la semana 20 (Matemáticas): la hipérbola con el centro en el origen
 * (x²/a² − y²/b² = 1 y y²/a² − x²/b² = 1), con el centro en C(h, k) ((x − h)²/a² − (y − k)²/b² = 1 y la vertical) y
 * su forma general (Ax² + Cy² + Dx + Ey + F = 0, con A y C de signos contrarios), para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Tres
 * generadores, con tres niveles cada uno. Todo sale exacto y sin calculadora: a, b y c salen de ternas pitagóricas
 * (3-4-5, 6-8-10, 5-12-13, 9-12-15, 8-15-17, 12-16-20, 7-24-25 y 15-20-25), ahora con c de hipotenusa y a y b en
 * cualquier orden, y los centros tienen coordenadas enteras de −10 a 10. En la forma general sólo entra la terna 3-4-5
 * (a = 3 y b = 4, o al revés), para que los números se hagan de cabeza: lo de la derecha es 144 o −144 y ningún
 * coeficiente pasa de 400. La forma general siempre se escribe con A positivo: en las verticales, al completar, a la
 * derecha queda −144 y al dividir los signos se voltean.
 *
 *   hip-elementos  de la ordinaria: el centro, los vértices, los focos, c, el eje transverso (hacia dónde y cuánto
 *                  mide), la excentricidad, el lado recto y las asíntotas. Los errores: el centro con el signo del
 *                  paréntesis, una sola coordenada cambiada o invertidas; leer el eje transverso por el denominador
 *                  mayor en lugar del término positivo; los vértices en el eje conjugado, a c (los focos), a a² o sin
 *                  moverlos con el centro; c² = a² − b² (como en la elipse), c = a + b, los focos a a (los vértices),
 *                  a b, en el otro eje o sin moverlos; el eje de a, de 2b, de 2c o de a²; la excentricidad al revés
 *                  (a/c, menor que 1), b/a, c/b, c²/a² o c/2a; el lado recto sin el 2, al revés (2a²/b), con b sin
 *                  cuadrado, 2b o 2c²/a; las asíntotas con la pendiente al revés (a/b en la horizontal), con los
 *                  cuadrados, con c/a, sin moverlas con el centro o con el signo del centro cambiado.
 *   hip-ecuacion   escribir la ordinaria con el centro, un vértice y un foco; con los dos vértices y los dos focos; con
 *                  el centro y lo que miden los ejes; (nivel 2 y 3) con el centro, el eje transverso y la distancia
 *                  entre los focos; y (nivel 3) con el centro, un vértice y la excentricidad, o con el centro, un vértice
 *                  y la pendiente de las asíntotas. Los errores: b² = c² + a², tomar c² como b², la positiva en la otra
 *                  letra, el + de la elipse, el centro con el signo cambiado, sin elevar al cuadrado, tomar el eje
 *                  entero como a, el vértice como centro y, con las asíntotas, la pendiente al revés.
 *   hip-general    de la ordinaria a la general (todos los niveles), de la general a la ordinaria (todos), qué cónica
 *                  es por los signos de A y C (todos), el centro desde la general y lo que queda a la derecha al
 *                  completar (2 y 3) y el eje transverso desde la general (3). Los errores: no multiplicar el 1,
 *                  cambiar los factores de lugar, el signo o la falta del doble producto, no multiplicar el doble
 *                  producto por su factor, que el factor negativo no le cambie el signo a todo su paréntesis, olvidar
 *                  los números de los binomios; al regresar, el centro con el signo de la mitad o sin la mitad, el signo
 *                  de la y al sacar el factor negativo, poner los factores de denominadores, no voltear los signos
 *                  cuando a la derecha queda un negativo, el + de la elipse, el atajo −D/2 de la circunferencia sin
 *                  sacar el factor y, al completar, sumar del otro lado sin el factor o sin su signo (con
 *                  −16(y² + 2y + 1) se sumó −16, no 16), no sumar nada, restar o no cambiar el signo del número; y
 *                  confundir la circunferencia, la elipse, la parábola y la hipérbola.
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

  /* ---------- Las ternas: [a, b, c], con c de hipotenusa (c² = a² + b²); a y b en cualquier orden ---------- */
  var T345 = [[3, 4, 5], [4, 3, 5]];
  var T_1 = T345.concat([[6, 8, 10], [8, 6, 10]]);
  var T_2 = T_1.concat([[5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15]]);
  var T_3 = T_2.concat([[8, 15, 17], [15, 8, 17], [12, 16, 20], [16, 12, 20], [7, 24, 25], [24, 7, 25], [15, 20, 25], [20, 15, 25]]);
  var TERNAS = [null, T_1, T_2, T_3];

  /* ---------- Escritura ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function cuad(s) { return s + '<sup>2</sup>'; }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function pto(L, x, y) { return L + '(' + num(x) + ', ' + num(y) + ')'; }
  // Lo que se resta dentro de un paréntesis: «x − 3», «x + 3» o sólo «x».
  // Con espacios duros (U+00A0): un binomio nunca se parte en dos renglones, ni en la prosa ni en la tele.
  function menos(v, h) { return h === 0 ? v : v + '\u00A0' + (h > 0 ? MIN : '+') + '\u00A0' + Math.abs(h); }
  // (x − 3)², (x + 3)² o x².
  function binomio(v, h) { return h === 0 ? cuad(v) : cuad('(' + menos(v, h) + ')'); }
  // Entre la última fracción, el «=» y lo de la derecha van espacios que no se parten (U+00A0). Junto a una
  // fracción apilada (un inline-block) el navegador parte de todos modos, así que la última fracción y su «= 1» van
  // además en un hip-junto (white-space: nowrap, en hiperbola.css): en una pantalla angosta, la ecuación se corta en
  // el «−», nunca deja el «= 1» solo en otro renglón.
  var IGUAL = '\u00A0=\u00A0';
  function junto(s) { return '<span class="hip-junto">' + s + '</span>'; }
  // Un término de la ordinaria: { v: 'x' o 'y', c: la coordenada del centro en esa letra, d: el denominador }.
  function termino(t) { return fr(binomio(t.v, t.c), t.d); }
  function signoOp(op) { return op === '+' ? ' + ' : ' ' + MIN + ' '; }
  function ordinaria(t1, t2, op) { return termino(t1) + signoOp(op) + junto(termino(t2) + IGUAL + '1'); }
  // En la prosa (los pasos, los errores y un enunciado que es una frase), las fracciones van en línea, como en las
  // frases de la tele: «(x − 3)²/9 − (y + 1)²/16 = 1», «e = 5/3». Las apiladas quedan para las ecuaciones solas.
  function ordLinea(t1, t2, op) { return binomio(t1.v, t1.c) + '/' + t1.d + signoOp(op) + binomio(t2.v, t2.c) + '/' + t2.d + IGUAL + '1'; }
  function frLinea(n, d) { var g = mcd(n, d); n /= g; d /= g; return d === 1 ? num(n) : num(n) + '/' + d; }
  // Un término con su signo, para seguir una suma: « − 6x», « + 12y», « + 25».
  function sigue(c, v) {
    if (c === 0) return '';
    var a = Math.abs(c);
    return (c < 0 ? ' ' + MIN + ' ' : ' + ') + (v && a === 1 ? '' : a) + (v || '');
  }
  // El primer término de una suma: «16x²», «−6x», «25».
  function primero(c, v) { var a = Math.abs(c); return (c < 0 ? MIN : '') + (v && a === 1 ? '' : a) + (v || ''); }
  // La general: Ax² + Cy² + Dx + Ey + F = 0, sin los términos que valen 0 (la parábola no lleva uno de los cuadrados).
  function general(A, C, D, E, F) {
    var t = [[A, cuad('x')], [C, cuad('y')], [D, 'x'], [E, 'y'], [F, '']].filter(function (p) { return p[0] !== 0; });
    return t.map(function (p, i) { return i ? sigue(p[0], p[1]) : primero(p[0], p[1]); }).join('') + IGUAL + '0';
  }
  // Un cuadrado con su factor: «16(x − 2)²», «9y²», «−9(x + 1)²».
  function conFactor(A, v, h) { return (A < 0 ? MIN : '') + (Math.abs(A) === 1 ? '' : Math.abs(A)) + binomio(v, h); }
  // Antes de dividir: 16(x − 2)² − 9(y + 1)² = 144 (el factor de la y, con su signo, va en el signo de en medio).
  function sinDividir(A, h, C, k, R) { return conFactor(A, 'x', h) + (C < 0 ? ' ' + MIN + ' ' : ' + ') + conFactor(Math.abs(C), 'y', k) + IGUAL + num(R); }
  function negritas(s) { return '<b>' + s + '</b>'; }

  /* ---------- Respuestas: { k: clave para comparar, h: lo que se ve } ---------- */
  // Una opción que es una ecuación lleva la clase hip-ecu, y la forma general, además, hip-ecu--general: en el reto
  // de la tele (hiperbola.css), las generales van en una sola columna, porque dos por renglón se parten; las
  // ordinarias y las asíntotas, con sus fracciones apiladas, son angostas y caben dos por renglón.
  function ecu(s, clase) { return '<span class="hip-ecu' + (clase ? ' ' + clase : '') + '">' + s + '</span>'; }
  // Una ordinaria: la clave dice la curva que dibuja (con −, cuál letra va positiva; con +, es una elipse).
  function valOrd(t1, t2, op) {
    var tx = t1.v === 'x' ? t1 : t2, ty = t1.v === 'x' ? t2 : t1;
    return { k: 'o:' + op + (op === '+' ? '' : t1.v) + ':' + tx.c + ',' + ty.c + ',' + tx.d + ',' + ty.d, h: ecu(ordinaria(t1, t2, op)) };
  }
  function valGen(A, C, D, E, F) { return { k: 'g:' + [A, C, D, E, F].join(','), h: ecu(general(A, C, D, E, F), 'hip-ecu--general') }; }
  function valPto(L, x, y) { return { k: L + ':' + x + ',' + y, h: pto(L, x, y) }; }
  // Dos puntos, el de la izquierda (o el de abajo) primero: «V(−7, 3) y V(3, 3)».
  function valDos(L, p, q) {
    var a = p, b = q;
    if (q[0] < p[0] || (q[0] === p[0] && q[1] < p[1])) { a = q; b = p; }
    // La clase hip-dos: en el reto de la tele (hiperbola.css), dos puntos por opción van un poco más chicos.
    return { k: L + L + ':' + a.join(',') + ';' + b.join(','), h: '<span class="hip-dos">' + pto(L, a[0], a[1]) + ' y ' + pto(L, b[0], b[1]) + '</span>' };
  }
  // Una fracción, simplificada: «5/3» apilada, o un entero.
  function valFr(n, d) {
    var g = mcd(n, d);
    n /= g; d /= g;
    if (d < 0) { n = -n; d = -d; }
    return { k: 'q:' + n + '/' + d, h: d === 1 ? num(n) : (n < 0 ? MIN : '') + fr(Math.abs(n), d) };
  }
  function valNum(n) { return { k: 'n:' + n, h: num(n) }; }
  // Una raíz que no es exacta, como la deja quien resta: «√28».
  function valRaiz(n) { return { k: 'r:' + n, h: '√' + n }; }
  function valEje(o, L) { return { k: 'x:' + o + ',' + L, h: (o === 'h' ? 'Horizontal' : 'Vertical') + ', mide ' + L }; }
  function valTxt(s) { return { k: 't:' + s, h: s }; }
  // Las asíntotas: «y − 3 = ± 3/4 (x + 1)», con la pendiente simplificada y apilada.
  function asinTxt(h, k, n, d, apilada) {
    var g = mcd(n, d); n /= g; d /= g;
    var m = d === 1 ? num(n) : apilada ? fr(n, d) : n + '/' + d;
    var s = menos('y', k) + IGUAL + '±\u00A0' + m + (h === 0 ? 'x' : (apilada ? '' : ' ') + '(' + menos('x', h) + ')');
    return apilada ? junto(s) : s;
  }
  function valAsin(h, k, n, d) {
    var g = mcd(n, d);
    return { k: 'a:' + h + ',' + k + ',' + n / g + '/' + d / g, h: ecu(asinTxt(h, k, n, d, true)) };
  }

  /* ---------- La hipérbola ----------
     { o, h, k, a, b, c }: o = 'h' si el eje transverso es horizontal (la x va positiva, con a² abajo) y 'v' si es
     vertical (la y va positiva); C(h, k) es el centro; a, b y c, de una terna, con c² = a² + b². */
  function otro(o) { return o === 'h' ? 'v' : 'h'; }
  function nombreEje(o) { return o === 'h' ? 'horizontal' : 'vertical'; }
  function letra(o) { return o === 'h' ? 'x' : 'y'; }
  function enOrigen(e) { return e.h === 0 && e.k === 0; }
  // La ordinaria de una hipérbola dada por hacia dónde va, su centro y sus dos denominadores (op '+': la elipse).
  function terminos(o, h, k, a2, b2) {
    return o === 'h' ? [{ v: 'x', c: h, d: a2 }, { v: 'y', c: k, d: b2 }] : [{ v: 'y', c: k, d: a2 }, { v: 'x', c: h, d: b2 }];
  }
  function vOrd(o, h, k, a2, b2, op) { var t = terminos(o, h, k, a2, b2); return valOrd(t[0], t[1], op || '-'); }
  function ordDe(e) { var t = terminos(e.o, e.h, e.k, e.a * e.a, e.b * e.b); return ordinaria(t[0], t[1], '-'); }
  function lineaDe(e) { var t = terminos(e.o, e.h, e.k, e.a * e.a, e.b * e.b); return ordLinea(t[0], t[1], '-'); }
  // Dos puntos a la distancia d del centro: sobre el eje transverso (transverso = true) o sobre el conjugado.
  function sobreEje(e, d, transverso) {
    var horizontal = (e.o === 'h') === transverso;
    return horizontal ? [[e.h - d, e.k], [e.h + d, e.k]] : [[e.h, e.k - d], [e.h, e.k + d]];
  }
  // La forma general, con A positivo. Se multiplica la ordinaria por el común denominador L: queda
  // px(x − h)² + py(y − k)² = L, con px y py de signos contrarios; si px es negativo (las verticales), se cambian todos
  // los signos: A(x − h)² + C(y − k)² = R, con R = −L.
  function natural(e) {
    var a2 = e.a * e.a, b2 = e.b * e.b, L = a2 * b2 / mcd(a2, b2);
    return { L: L, px: e.o === 'h' ? L / a2 : -L / b2, py: e.o === 'h' ? -L / b2 : L / a2 };
  }
  // De A(x − h)² + C(y − k)² = R a la general, con A positivo.
  function desarrolla(A, C, h, k, R) {
    var s = A < 0 ? -1 : 1;
    A *= s; C *= s; R *= s;
    return { A: A, C: C, D: -2 * A * h, E: -2 * C * k, F: A * h * h + C * k * k - R, R: R, s: s };
  }
  function generalDe(e) {
    var n = natural(e), g = desarrolla(n.px, n.py, e.h, e.k, n.L);
    g.L = n.L; g.px = n.px; g.py = n.py;
    return g;
  }
  // Una general con A positivo (si un error deja A negativo, se cambian todos los signos, como la correcta).
  function valGenN(A, C, D, E, F) { return A < 0 ? valGen(-A, -C, -D, -E, -F) : valGen(A, C, D, E, F); }

  /* ---------- Lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: las hipérbolas de matematicas/hiperbola.html: la escena (x²/9 − y²/16 = 1, con F(±5, 0) y los
     puntos (3.75, −3), (3, 0), (4.35, 4.2) y (−3.75, 3)); con el centro en el origen, x²/64 − y²/36 = 1 y
     y²/25 − x²/144 = 1; la figura de horizontal o vertical (x²/9 − y²/16 = 1 y y²/9 − x²/16 = 1); con el centro en
     C(h, k), (y + 1)²/16 − (x − 4)²/9 = 1, la del centro C(−2, 3), el vértice V(4, 3) y el foco F(8, 3), y la de los
     vértices V(2, −11) y V(2, 5) con los focos F(2, −13) y F(2, 7); la forma general: (x − 1)²/9 − (y + 3)²/16 = 1 a la
     general, 9x² − 16y² − 36x − 32y − 124 = 0 a la ordinaria y 9x² − 16y² + 36x + 32y + 164 = 0, la que da −144; las
     trampas (x²/36 − y²/64 = 1, y²/9 − x²/16 = 1 y (x + 5)²/9 − (y − 2)²/16 = 1); y los dos ejemplos
     (9x² − 16y² + 18x + 96y − 279 = 0 y las estaciones de radio a 30 km, con 18 km de diferencia: x²/81 − y²/144 = 1).
     La tabla de las cuatro cónicas no trae ecuaciones completas.
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-hiperbola.html), sus 131 hipérbolas y
     cónicas.
     Cómo se arma la clave (las dos listas usan la misma; números enteros, con el signo menos como el guion de teclado
     y sin espacios):
       'h:o,h,k,a,b'   una hipérbola, por hacia dónde va su eje transverso (o = h si la x va positiva, con a² abajo de
                       ella; o = v si va positiva la y), su centro (h, k) y sus semiejes a y b (a es el del término
                       positivo, y puede ser menor que b), en cualquiera de sus formas y se pida lo que se pida: la
                       ordinaria o la general, su centro, sus vértices, sus focos, c, su eje transverso, su
                       excentricidad, su lado recto, sus asíntotas, lo que queda a la derecha al completar, qué cónica es
                       o su ecuación (con el centro, un vértice y un foco; con los vértices y los focos; con los ejes; con
                       la distancia entre los focos; con la excentricidad o con las asíntotas).
                       x²/9 − y²/16 = 1 → 'h:h,0,0,3,4'; y²/25 − x²/144 = 1 → 'h:v,0,0,5,12';
                       (y + 1)²/16 − (x − 4)²/9 = 1 → 'h:v,4,-1,4,3'. Una general se completa primero:
                       9x² − 16y² − 36x − 32y − 124 = 0 es (x − 2)²/16 − (y + 1)²/9 = 1 → 'h:h,2,-1,4,3', y
                       9x² − 16y² + 36x + 32y + 164 = 0 es (y − 1)²/9 − (x + 2)²/16 = 1 → 'h:v,-2,1,3,4'. Con los
                       vértices y los focos, el centro es su punto medio: V(2, −11), V(2, 5), F(2, −13) y F(2, 7) dan
                       C(2, −3), a = 8 y c = 10, así que b = 6 → 'h:v,2,-3,8,6'.
       'g:A,C,D,E,F'   una forma general que no es hipérbola (circunferencia, elipse o parábola), en «¿Qué cónica es?»,
                       con sus coeficientes tal como se escriben: x² + y² − 4x + 6y − 12 = 0 → 'g:1,1,-4,6,-12'.
     Cada ejercicio lleva la clave de su curva: basta que esté en la lista para que no salga. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la escena y la figura de horizontal o vertical
    'h:h,0,0,3,4', 'h:v,0,0,3,4',
    // con el centro en el origen
    'h:h,0,0,8,6', 'h:v,0,0,5,12',
    // con el centro en C(h, k): leer, con el centro, un vértice y un foco, y con los vértices y los focos
    'h:v,4,-1,4,3', 'h:h,-2,3,6,8', 'h:v,2,-3,8,6',
    // la forma general: a la general, a la ordinaria y la que da −144
    'h:h,1,-3,3,4', 'h:h,2,-1,4,3', 'h:v,-2,1,3,4',
    // las trampas
    'h:h,0,0,6,8', 'h:h,-5,2,3,4',
    // ejemplo 1 y ejemplo 2 (las estaciones de radio)
    'h:h,-1,3,4,3', 'h:h,0,0,9,12'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-hiperbola.html): sus 131 claves
    'g:-4,-25,24,-50,39', 'g:0,1,-20,-2,-39', 'g:1,1,-18,4,60', 'g:16,1,64,-6,57', 'g:25,1,-100,4,79',
    'g:3,0,-12,2,18', 'g:4,4,8,-24,-60', 'h:h,-1,2,9,12', 'h:h,-1,9,24,32', 'h:h,-2,-2,3,4', 'h:h,-2,0,5,12',
    'h:h,-2,6,6,8', 'h:h,-2,9,12,5', 'h:h,-3,-6,12,9', 'h:h,-3,4,12,5', 'h:h,-3,5,32,24', 'h:h,-3,6,12,5',
    'h:h,-4,-9,16,12', 'h:h,-4,3,12,9', 'h:h,-4,3,4,3', 'h:h,-5,10,24,10', 'h:h,-5,3,8,6', 'h:h,-6,-3,6,8',
    'h:h,-6,7,12,5', 'h:h,-6,8,24,7', 'h:h,-8,3,8,6', 'h:h,-9,-7,24,7', 'h:h,0,-6,12,9', 'h:h,0,-7,6,8',
    'h:h,0,0,15,20', 'h:h,0,0,20,48', 'h:h,0,0,21,72', 'h:h,0,0,24,10', 'h:h,0,0,24,32', 'h:h,0,0,25,60',
    'h:h,0,0,28,21', 'h:h,0,0,30,40', 'h:h,0,0,32,60', 'h:h,0,0,36,15', 'h:h,0,0,40,75', 'h:h,0,0,45,60',
    'h:h,0,0,48,36', 'h:h,0,0,48,64', 'h:h,0,0,8,15', 'h:h,0,4,4,3', 'h:h,1,-2,6,8', 'h:h,1,-7,16,12',
    'h:h,1,5,9,12', 'h:h,10,-3,16,12', 'h:h,2,-3,5,12', 'h:h,2,-4,6,8', 'h:h,2,3,4,3', 'h:h,2,8,15,8',
    'h:h,3,-3,3,4', 'h:h,3,-8,5,12', 'h:h,3,0,12,5', 'h:h,3,10,7,24', 'h:h,3,4,8,6', 'h:h,3,8,10,24',
    'h:h,4,-1,12,16', 'h:h,4,0,20,15', 'h:h,4,9,5,12', 'h:h,5,-10,15,8', 'h:h,5,-6,12,16', 'h:h,5,0,20,15',
    'h:h,5,8,7,24', 'h:h,6,-2,12,5', 'h:h,6,-8,18,24', 'h:h,6,0,3,4', 'h:h,7,-2,3,4', 'h:h,7,6,15,8',
    'h:h,8,-5,16,12', 'h:h,8,1,15,20', 'h:h,9,-1,10,24', 'h:v,-1,5,12,16', 'h:v,-1,5,4,3', 'h:v,-1,6,4,3',
    'h:v,-10,-5,12,16', 'h:v,-10,1,24,7', 'h:v,-2,-10,24,18', 'h:v,-2,-4,12,9', 'h:v,-2,-6,15,20', 'h:v,-2,7,8,6',
    'h:v,-3,0,9,12', 'h:v,-3,1,24,18', 'h:v,-3,1,8,6', 'h:v,-4,-6,6,8', 'h:v,-4,1,15,8', 'h:v,-4,2,4,3',
    'h:v,-4,4,8,6', 'h:v,-5,-8,8,15', 'h:v,-5,3,24,10', 'h:v,-6,-9,8,15', 'h:v,-7,-4,12,5', 'h:v,-7,3,8,15',
    'h:v,-8,-4,20,15', 'h:v,-8,2,18,24', 'h:v,0,-1,12,16', 'h:v,0,0,14,48', 'h:v,0,0,16,12', 'h:v,0,0,16,30',
    'h:v,0,0,24,18', 'h:v,0,0,24,45', 'h:v,0,0,27,36', 'h:v,0,0,33,44', 'h:v,0,0,56,42', 'h:v,0,0,7,24',
    'h:v,1,-1,3,4', 'h:v,1,-7,8,6', 'h:v,1,4,6,8', 'h:v,10,2,8,15', 'h:v,2,-5,6,8', 'h:v,2,-6,3,4', 'h:v,2,4,5,12',
    'h:v,3,-2,16,12', 'h:v,3,-9,20,15', 'h:v,3,0,4,3', 'h:v,3,6,18,24', 'h:v,3,7,20,15', 'h:v,4,10,20,15',
    'h:v,4,5,9,12', 'h:v,5,-4,3,4', 'h:v,5,1,6,8', 'h:v,5,4,8,6', 'h:v,6,-1,9,12', 'h:v,6,-5,9,12', 'h:v,6,1,6,8',
    'h:v,7,-4,12,9', 'h:v,7,5,32,24', 'h:v,8,0,3,4', 'h:v,9,2,6,8'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }
  function clave(e) { return 'h:' + e.o + ',' + e.h + ',' + e.k + ',' + e.a + ',' + e.b; }
  M.hiperbola = { EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto, clave: clave };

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

  /* ---------- Una hipérbola al azar ----------
     El centro: en el nivel 1, la mitad de las veces en el origen y si no, de −5 a 5; en el 2, de −8 a 8; en el 3, de
     −10 a 10 (a veces en el origen). */
  function hipAzar(nivel, ternas, lim, pOrigen) {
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
    if (enOrigen(e)) return 'Sin paréntesis: el centro es el origen, C(0, 0).';
    return 'En ' + binomio('x', e.h) + ' y ' + binomio('y', e.k) + ', el centro lleva el signo contrario: ' + pto('C', e.h, e.k) + '.';
  }
  // «La positiva es la x: a² = 9, eje transverso horizontal, con a = 3 y b = 4.»
  function pasoEje(e) {
    return 'La positiva es la ' + letra(e.o) + ': a<sup>2</sup> = ' + e.a * e.a + ', eje transverso ' + nombreEje(e.o) +
      ', con a = ' + e.a + ' y b = ' + e.b + '.';
  }
  function pasoC(e, negrita) {
    return 'c<sup>2</sup> = a<sup>2</sup> + b<sup>2</sup> = ' + e.a * e.a + ' + ' + e.b * e.b + ' = ' + e.c * e.c +
      ', así que c = ' + (negrita ? negritas(String(e.c)) : e.c) + '.';
  }
  // «V(−3, −1) y V(7, −1)» como texto.
  function dosTxt(L, ps) { return valDos(L, ps[0], ps[1]).h; }
  function mueve(ps, dh, dk) { return ps.map(function (p) { return [p[0] + dh, p[1] + dk]; }); }
  // Cuando a es menor que b, el denominador mayor está en la otra letra: el error de leer como en la elipse.
  function porElMayor(e) { return e.b > e.a ? 'No lo dice el denominador mayor, como en la elipse: lo dice el término positivo. ' : ''; }

  /* ================= hip-elementos ================= */
  function armaElementos(nivel) {
    var e = hipAzar(nivel);
    var pesos = nivel === 1 ? [['vertices', 1.2], ['focos', 1.3], ['c', 0.8], ['eje', 0.9], ['exc', 1], ['asin', 1], ['lado', 0.4], ['centro', 0.4]]
      : nivel === 2 ? [['vertices', 1], ['focos', 1.2], ['c', 0.6], ['eje', 0.8], ['exc', 1], ['asin', 1.1], ['lado', 1], ['centro', 0.5]]
        : [['vertices', 1], ['focos', 1.3], ['c', 0.5], ['eje', 0.6], ['exc', 1], ['asin', 1.2], ['lado', 1.2], ['centro', 0.3]];
    var que = sorteo(pesos);
    if (que === 'centro' && enOrigen(e)) que = 'focos';
    var enun = ordDe(e);
    var a = e.a, b = e.b, c = e.c, a2 = a * a, b2 = b * b, c2 = c * c;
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
      var V = sobreEje(e, a, true);
      correcta = valDos('V', V[0], V[1]);
      pasos = lee.concat(['Los vértices, sobre el eje transverso a ' + a + delCentro + ': ' + negritas(dosTxt('V', V)) + '.']);
      tail = plano(pasos);
      var Vo = sobreEje(e, a, false);
      fijas.push({ val: valDos('V', Vo[0], Vo[1]), err: porElMayor(e) + 'El eje transverso es el de la letra positiva, la ' + letra(e.o) + ': es ' + nombreEje(e.o) + '.' + tail });
      var B = sobreEje(e, b, false);
      (e.b > e.a ? fijas : otras).push({ val: valDos('V', B[0], B[1]), err: (e.b > e.a ? 'a<sup>2</sup> no es el denominador mayor: es el del término positivo, ' + a2 + '. ' : '') +
        'Ésos son los extremos del eje conjugado, a b del centro. Los vértices están a a, sobre el eje transverso.' + tail });
      var Fv = sobreEje(e, c, true);
      otras.push({ val: valDos('V', Fv[0], Fv[1]), err: 'Ésos son los focos, a c del centro. Los vértices están a a, más cerca.' + tail });
      var V2 = sobreEje(e, a2, true);
      if (a <= 5) otras.push({ val: valDos('V', V2[0], V2[1]), err: 'a<sup>2</sup> = ' + a2 + ' es el denominador; a es su raíz, ' + a + '.' + tail });
      if (!enOrigen(e)) {
        var Vs = sobreEje({ o: e.o, h: -e.h, k: -e.k }, a, true);
        otras.push({ val: valDos('V', Vs[0], Vs[1]), err: 'El centro lleva el signo contrario al del paréntesis.' + tail });
        var V0 = mueve(V, -e.h, -e.k);
        otras.push({ val: valDos('V', V0[0], V0[1]), err: 'Los vértices se mueven con el centro.' + tail });
      }
      var Bt = sobreEje(e, b, true);
      respaldo.push({ val: valDos('V', Bt[0], Bt[1]), err: 'Los vértices están a a del centro, no a b.' + tail });
    } else if (que === 'focos') {
      ask = 'Sus focos';
      var F = sobreEje(e, c, true);
      correcta = valDos('F', F[0], F[1]);
      pasos = lee.concat([pasoC(e), 'Los focos, sobre el eje transverso a ' + c + delCentro + ': ' + negritas(dosTxt('F', F)) + '.']);
      tail = plano(pasos);
      var Fo = sobreEje(e, c, false);
      fijas.push({ val: valDos('F', Fo[0], Fo[1]), err: porElMayor(e) + 'Los focos van en el eje transverso, el de la letra positiva, la ' + letra(e.o) + ': es ' + nombreEje(e.o) + '.' + tail });
      var Fs = sobreEje(e, a + b, true);
      fijas.push({ val: valDos('F', Fs[0], Fs[1]), err: 'c sale de c<sup>2</sup> = a<sup>2</sup> + b<sup>2</sup>, no de sumar a + b.' + tail });
      var Fa = sobreEje(e, a, true);
      otras.push({ val: valDos('F', Fa[0], Fa[1]), err: 'Ésos son los vértices, a a del centro. Los focos están más lejos, a c.' + tail });
      var Fb = sobreEje(e, b, true);
      otras.push({ val: valDos('F', Fb[0], Fb[1]), err: 'Ése es b; c sale de c<sup>2</sup> = a<sup>2</sup> + b<sup>2</sup>.' + tail });
      if (!enOrigen(e)) {
        var Fn = sobreEje({ o: e.o, h: -e.h, k: -e.k }, c, true);
        otras.push({ val: valDos('F', Fn[0], Fn[1]), err: 'El centro lleva el signo contrario al del paréntesis.' + tail });
        var F0 = mueve(F, -e.h, -e.k);
        otras.push({ val: valDos('F', F0[0], F0[1]), err: 'Los focos se mueven con el centro.' + tail });
      }
      var Fc = sobreEje(e, c2, true);
      if (c <= 5) respaldo.push({ val: valDos('F', Fc[0], Fc[1]), err: 'c<sup>2</sup> = ' + c2 + '; los focos están a c = ' + c + ' del centro.' + tail });
    } else if (que === 'c') {
      ask = 'Del centro a cada foco';
      correcta = valNum(c);
      pasos = [pasoEje(e), pasoC(e, true)];
      tail = plano(pasos);
      fijas.push({ val: valRaiz(Math.abs(a2 - b2)), err: 'Restaste, como en la elipse. En la hipérbola, c es el mayor: c<sup>2</sup> = a<sup>2</sup> + b<sup>2</sup>.' + tail });
      fijas.push({ val: valNum(a + b), err: 'Sumaste a y b sin elevarlos: c<sup>2</sup> = a<sup>2</sup> + b<sup>2</sup>.' + tail });
      otras.push({ val: valNum(c2), err: 'Ése es c<sup>2</sup>; lo que hay del centro al foco es c, su raíz.' + tail });
      otras.push({ val: valNum(2 * c), err: 'Ésa es la distancia de un foco al otro, 2c.' + tail });
      otras.push({ val: valNum(a), err: 'Ése es a, del centro al vértice. El foco está más lejos, a c.' + tail });
      respaldo.push({ val: valNum(b), err: 'Ése es b; c sale de c<sup>2</sup> = a<sup>2</sup> + b<sup>2</sup>.' + tail });
    } else if (que === 'eje') {
      ask = 'Su eje transverso';
      correcta = valEje(e.o, 2 * a);
      pasos = [pasoEje(e), 'Va de un vértice al otro: mide 2a = 2 · ' + a + ' = ' + negritas(String(2 * a)) + '.'];
      tail = plano(pasos);
      fijas.push({ val: valEje(e.o, a), err: 'Ése es a, del centro al vértice. El eje transverso mide 2a.' + tail });
      fijas.push({ val: valEje(otro(e.o), 2 * a), err: porElMayor(e) + 'La positiva es la ' + letra(e.o) + ': es ' + nombreEje(e.o) + '.' + tail });
      otras.push({ val: valEje(e.o, 2 * b), err: 'Lo que mide 2b es el eje conjugado.' + tail });
      otras.push({ val: valEje(otro(e.o), 2 * b), err: 'Ése es el eje conjugado: mide 2b y va del otro lado.' + tail });
      if (a <= 13) otras.push({ val: valEje(e.o, a2), err: 'a<sup>2</sup> es el denominador; el eje transverso mide 2a.' + tail });
      respaldo.push({ val: valEje(e.o, 2 * c), err: 'Ésa es la distancia entre los focos, 2c.' + tail });
    } else if (que === 'exc') {
      ask = 'Su excentricidad';
      correcta = valFr(c, a);
      pasos = [pasoEje(e), pasoC(e), 'e = c/a = ' + (mcd(c, a) > 1 ? c + '/' + a + ' = ' : '') + negritas(frLinea(c, a)) + '.'];
      tail = plano(pasos);
      fijas.push({ val: valFr(a, c), err: 'Es c entre a, no al revés: la excentricidad de una hipérbola es mayor que 1.' + tail });
      fijas.push({ val: valFr(c, b), err: 'Se divide entre a, no entre b.' + tail });
      otras.push({ val: valFr(b, a), err: 'Ése es b entre a; la excentricidad usa c, del centro al foco.' + tail });
      otras.push({ val: valFr(c2, a2), err: 'Son c y a, no sus cuadrados.' + tail });
      otras.push({ val: valFr(c, 2 * a), err: 'Se divide entre a, no entre el eje transverso, 2a.' + tail });
      respaldo.push({ val: valFr(b, c), err: 'La excentricidad es c entre a.' + tail });
    } else if (que === 'lado') {
      ask = 'Su lado recto';
      correcta = valFr(2 * b2, a);
      pasos = [pasoEje(e), 'El lado recto mide 2b<sup>2</sup>/a = (2 · ' + b2 + ')/' + a + ' = ' + negritas(frLinea(2 * b2, a)) + '.'];
      tail = plano(pasos);
      fijas.push({ val: valFr(b2, a), err: 'Te faltó el 2: el lado recto mide 2b<sup>2</sup> entre a.' + tail });
      fijas.push({ val: valFr(2 * a2, b), err: 'Al revés: arriba va b<sup>2</sup> y abajo, a.' + tail });
      otras.push({ val: valFr(2 * b, a), err: 'La b va al cuadrado: 2b<sup>2</sup> entre a.' + tail });
      otras.push({ val: valNum(2 * b), err: 'Ése es el eje conjugado, 2b.' + tail });
      otras.push({ val: valFr(2 * c2, a), err: 'Arriba va b<sup>2</sup>, no c<sup>2</sup>.' + tail });
      respaldo.push({ val: valFr(2 * b2, c), err: 'Se divide entre a, no entre c.' + tail });
    } else {
      ask = 'Sus asíntotas';
      // La pendiente: b/a en la horizontal y a/b en la vertical (arriba, la raíz del denominador de la y).
      var n = e.o === 'h' ? b : a, d = e.o === 'h' ? a : b, g = mcd(n, d);
      correcta = valAsin(e.h, e.k, n, d);
      pasos = [pasoEje(e), 'Pasan por el centro' + (enOrigen(e) ? '' : ', ' + pto('C', e.h, e.k)) + ', con pendiente ± ' +
        (e.o === 'h' ? 'b/a' : 'a/b') + ' = ± ' + n + '/' + d + (g > 1 ? ' = ± ' + n / g + '/' + d / g : '') + ': ' + negritas(asinTxt(e.h, e.k, n, d, false)) + '.'];
      tail = plano(pasos);
      fijas.push({ val: valAsin(e.h, e.k, d, n), err: 'En la ' + nombreEje(e.o) + ', la pendiente es ' + (e.o === 'h' ? 'b/a' : 'a/b') +
        ', no al revés: arriba va la raíz del denominador de la y.' + tail });
      otras.push({ val: valAsin(e.h, e.k, n * n, d * d), err: 'Son las raíces, ' + n + ' y ' + d + ', no sus cuadrados.' + tail });
      otras.push({ val: valAsin(e.h, e.k, c, a), err: 'c/a es la excentricidad; la pendiente de las asíntotas usa a y b.' + tail });
      if (!enOrigen(e)) {
        otras.push({ val: valAsin(0, 0, n, d), err: 'Las asíntotas pasan por el centro: se recorren con él.' + tail });
        otras.push({ val: valAsin(-e.h, -e.k, n, d), err: 'El centro lleva el signo contrario al del paréntesis.' + tail });
        if (e.h !== 0 && e.k !== 0) respaldo.push({ val: valAsin(e.h, 0, n, d), err: 'Pasan por el centro: también se recorren en y, con y − k.' + tail });
      }
      respaldo.push({ val: valAsin(e.h, e.k, c, b), err: 'La pendiente usa a y b, no c.' + tail });
    }
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Sus elementos', ask: ask, pasos: pasos,
      datos: datos(e, { subtipo: que })
    });
  }

  /* ================= hip-ecuacion ================= */
  function armaEcuacion(nivel) {
    var que = sorteo(nivel === 1 ? [['cvf', 1.3], ['vvff', 0.8], ['ejes', 1]]
      : nivel === 2 ? [['cvf', 1.1], ['vvff', 1.1], ['ejes', 0.7], ['cfoc', 0.7]]
        : [['cvf', 1], ['vvff', 1.1], ['ejes', 0.5], ['cfoc', 0.5], ['exc', 0.9], ['asin', 0.8]]);
    var e = hipAzar(nivel), h = e.h, k = e.k, a = e.a, b = e.b, c = e.c, o = e.o;
    var a2 = a * a, b2 = b * b, c2 = c * c;
    var correcta = vOrd(o, h, k, a2, b2);
    var lado = coin() ? 1 : -1;                                    // de qué lado del centro van el vértice y el foco
    var V = sobreEje(e, a, true)[lado > 0 ? 1 : 0], F = sobreEje(e, c, true)[lado > 0 ? 1 : 0];
    var bajo = 'a<sup>2</sup> = ' + a2 + ' va con la ' + letra(o) + ', la positiva: ' + negritas(lineaDe(e)) + '.';
    var fijas = [], otras = [], respaldo = [], pasos, enun, tail;
    var donde = o === 'h' ? (lado > 0 ? 'a la derecha del' : 'a la izquierda del') : (lado > 0 ? 'arriba del' : 'abajo del');
    var centroTxt = enOrigen(e) ? 'Centro en el origen' : 'Centro ' + pto('C', h, k);
    var restaB = 'b<sup>2</sup> = c<sup>2</sup> − a<sup>2</sup> = ' + c2 + ' − ' + a2 + ' = ' + b2 + '.';
    if (que === 'cvf') {
      enun = centroTxt + ', vértice ' + pto('V', V[0], V[1]) + ' y foco ' + pto('F', F[0], F[1]);
      pasos = ['El vértice y el foco están ' + donde + ' centro: eje transverso ' + nombreEje(o) + ', a = ' + a + ' y c = ' + c + '.', restaB, bajo];
    } else if (que === 'vvff') {
      var Vs = sobreEje(e, a, true), Fs = sobreEje(e, c, true), i = o === 'h' ? 0 : 1, l = o === 'h' ? 'h' : 'k';
      enun = 'Vértices ' + dosTxt('V', Vs) + '; focos ' + dosTxt('F', Fs);
      pasos = ['El centro, a la mitad de los vértices: ' + l + ' = (' + num(Vs[0][i]) + ' + ' + par(Vs[1][i]) + ') ÷ 2 = ' + num(o === 'h' ? h : k) + '; ' + pto('C', h, k) + '.',
        'a = ' + a + ' y c = ' + c + ', así que ' + restaB, bajo];
    } else if (que === 'ejes') {
      enun = centroTxt + ', eje transverso ' + nombreEje(o) + ' de ' + 2 * a + ' y eje conjugado de ' + 2 * b;
      pasos = ['a y b son la mitad de cada eje: a = ' + 2 * a + ' ÷ 2 = ' + a + ' y b = ' + 2 * b + ' ÷ 2 = ' + b + '.', bajo];
    } else if (que === 'cfoc') {
      enun = centroTxt + ', eje transverso ' + nombreEje(o) + ' de ' + 2 * a + ' y focos a ' + 2 * c + ' uno del otro';
      pasos = ['a y c son la mitad: a = ' + 2 * a + ' ÷ 2 = ' + a + ' y c = ' + 2 * c + ' ÷ 2 = ' + c + '.', restaB, bajo];
    } else if (que === 'exc') {
      var g = mcd(c, a), en = c / g, ed = a / g;
      enun = centroTxt + ', vértice ' + pto('V', V[0], V[1]) + ' y excentricidad e = ' + en + '/' + ed;
      pasos = ['Del centro al vértice, a = ' + a + ', con el eje transverso ' + nombreEje(o) + '; como e = c/a, c = ' + en + '/' + ed + ' · ' + a + ' = ' + c + '.', restaB, bajo];
    } else {
      var n = o === 'h' ? b : a, d = o === 'h' ? a : b, gm = mcd(n, d), mn = n / gm, md = d / gm;
      enun = centroTxt + ', vértice ' + pto('V', V[0], V[1]) + ' y asíntotas de pendiente ± ' + mn + '/' + md;
      pasos = ['Del centro al vértice, a = ' + a + ', con el eje transverso ' + nombreEje(o) + '.',
        o === 'h' ? 'En la horizontal, la pendiente es b/a: b = ' + mn + '/' + md + ' · ' + a + ' = ' + b + '.'
          : 'En la vertical, la pendiente es a/b: b = a ÷ (' + mn + '/' + md + ') = ' + a + ' · ' + md + '/' + mn + ' = ' + b + '.', bajo];
      // La pendiente al revés: b sale entero sólo a veces.
      var bMal = o === 'h' ? a * md / mn : a * mn / md;
      if (bMal === Math.round(bMal) && bMal !== b) fijas.push({ val: vOrd(o, h, k, a2, bMal * bMal), err: 'En la ' + nombreEje(o) + ', la pendiente es ' + (o === 'h' ? 'b/a' : 'a/b') + ', no al revés: b = ' + b + '.' + plano(pasos) });
    }
    tail = plano(pasos);
    if (que === 'cvf' || que === 'vvff' || que === 'cfoc' || que === 'exc') {
      fijas.push({ val: vOrd(o, h, k, a2, c2 + a2), err: 'b<sup>2</sup> = c<sup>2</sup> − a<sup>2</sup>, no c<sup>2</sup> + a<sup>2</sup>: en la hipérbola, c es el mayor.' + tail });
      otras.push({ val: vOrd(o, h, k, a2, c2), err: 'c<sup>2</sup> = ' + c2 + ' es del foco; abajo va b<sup>2</sup> = c<sup>2</sup> − a<sup>2</sup> = ' + b2 + '.' + tail });
    }
    if (que === 'ejes' || que === 'cfoc') fijas.push({ val: vOrd(o, h, k, 4 * a2, 4 * b2), err: 'a, b y c son la mitad de lo que se da: a = ' + a + ' y b = ' + b + '.' + tail });
    (que === 'ejes' || que === 'asin' ? fijas : otras).push({ val: vOrd(o, h, k, a2, b2, '+'), err: 'Con +, es una elipse; la hipérbola lleva −.' + tail });
    otras.push({ val: vOrd(otro(o), h, k, a2, b2), err: 'El eje transverso es ' + nombreEje(o) + ': la positiva es la ' + letra(o) + ', con a<sup>2</sup> abajo.' + tail });
    if (!enOrigen(e)) otras.push({ val: vOrd(o, -h, -k, a2, b2), err: 'El paréntesis lleva el signo contrario al del centro.' + tail });
    otras.push({ val: vOrd(o, h, k, a, b), err: 'Abajo van a<sup>2</sup> y b<sup>2</sup>, no a y b.' + tail });
    if (que === 'cvf') respaldo.push({ val: vOrd(o, V[0], V[1], a2, b2), err: 'El centro es ' + (enOrigen(e) ? 'el origen' : pto('C', h, k)) + ', no el vértice.' + tail });
    respaldo.push({ val: vOrd(o, h, k, c2, b2), err: 'Con la ' + letra(o) + ' va a<sup>2</sup> = ' + a2 + ', la del vértice, no c<sup>2</sup>.' + tail });
    respaldo.push({ val: vOrd(o, h, k, b2, a2), err: 'a<sup>2</sup> = ' + a2 + ' va con la ' + letra(o) + ', la positiva, y b<sup>2</sup> = ' + b2 + ' con la otra.' + tail });
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'La ecuación', ask: 'Su ecuación', texto: true, pasos: pasos,
      datos: datos(e, { subtipo: que })
    });
  }

  /* ================= hip-general ================= */
  // Con la terna 3-4-5 y el centro de −lim a lim, sin que ningún número de la general pase de 400.
  function hipGeneral(nivel) {
    var lim = [0, 3, 5, 6][nivel], e, g;
    for (var i = 0; i < 300; i++) {
      e = hipAzar(nivel, T345, lim, 0);
      g = generalDe(e);
      if (Math.abs(g.F) > 400 || Math.abs(g.D) > 400 || Math.abs(g.E) > 400 || g.F === 0) continue;
      break;
    }
    return { e: e, g: g };
  }
  // «9(x² − 4x)» o «9x²»: cada cuadrado con su factor afuera, antes de completar.
  function grupo(A, v, h) { return h === 0 ? A + cuad(v) : A + '(' + cuad(v) + sigue(-2 * h, v) + ')'; }
  // Los pasos de completar: agrupa (con el signo del factor de la y en medio), completa con lo que de verdad se suma.
  function completa(e, g) {
    var h = e.h, k = e.k, A = g.A, C = g.C, cuanto = [];
    if (h) cuanto.push(A + ' · ' + h * h + ' = ' + A * h * h);
    if (k) cuanto.push(num(C) + ' · ' + k * k + ' = ' + num(C * k * k));
    return [
      'Agrupa y saca el factor de cada cuadrado, con su signo: ' + grupo(A, 'x', h) + (C < 0 ? ' ' + MIN + ' ' : ' + ') + grupo(Math.abs(C), 'y', k) + ' = ' + num(-g.F) + '.',
      'Completa; del otro lado se suma lo de adentro por su factor, con su signo, ' + cuanto.join(' y ') + ': ' + sinDividir(A, h, C, k, g.R) + '.'
    ];
  }
  // Las cuatro cónicas para «¿Qué cónica es?».
  var CONICAS = { circ: 'Circunferencia', elip: 'Elipse', para: 'Parábola', hip: 'Hipérbola' };
  var CONDICION = {
    circ: 'en la circunferencia, A y C son iguales',
    elip: 'en la elipse, A y C tienen el mismo signo y son distintos',
    para: 'en la parábola, sólo una de las dos letras va al cuadrado',
    hip: 'en la hipérbola, A y C tienen signos contrarios'
  };
  function conicaAzar(nivel) {
    var tipo = sorteo([['circ', 1], ['elip', 1], ['para', 1], ['hip', 1.4]]);
    var lim = [0, 4, 6, 7][nivel], h, k, q = { tipo: tipo, e: null };
    if (tipo === 'hip') {
      var r = hipGeneral(nivel);
      q.e = r.e; q.A = r.g.A; q.C = r.g.C; q.D = r.g.D; q.E = r.g.E; q.F = r.g.F;
      return q;
    }
    do { h = rint(-lim, lim); k = rint(-lim, lim); } while (h === 0 && k === 0);
    if (tipo === 'circ') {
      var rr = rint(2, 8), m = nivel > 1 && coin(0.3) ? azar([2, 3]) : 1;
      q.A = m; q.C = m; q.D = -2 * h * m; q.E = -2 * k * m; q.F = m * (h * h + k * k - rr * rr);
    } else if (tipo === 'elip') {
      // (x − h)²/p² + (y − k)²/s² = 1 → s²(x − h)² + p²(y − k)² = p²s².
      var ps = azar([[2, 3], [3, 2], [2, 5], [5, 2], [3, 5], [5, 3], [4, 5], [5, 4], [1, 2], [2, 1], [1, 3], [3, 1], [3, 4], [4, 3]]);
      var p2 = ps[0] * ps[0], s2 = ps[1] * ps[1];
      q.A = s2; q.C = p2; q.D = -2 * s2 * h; q.E = -2 * p2 * k; q.F = s2 * h * h + p2 * k * k - p2 * s2;
    } else {
      var p = azar([-3, -2, -1, 1, 2, 3]);
      if (coin()) { q.A = 0; q.C = 1; q.D = -4 * p; q.E = -2 * k; q.F = k * k + 4 * p * h; }    // (y − k)² = 4p(x − h)
      else { q.A = 1; q.C = 0; q.D = -2 * h; q.E = -4 * p; q.F = h * h + 4 * p * k; }         // (x − h)² = 4p(y − k)
    }
    return q;
  }
  // «A = 16 y C = −9: de signos contrarios».
  function comoSon(A, C) {
    var rel = A === C ? 'iguales' : A === 0 || C === 0 ? 'una de las dos letras no va al cuadrado'
      : A * C > 0 ? 'del mismo signo y distintos' : 'de signos contrarios';
    return 'A = ' + num(A) + ' y C = ' + num(C) + ': ' + rel;
  }

  function armaGeneral(nivel) {
    var tipo = sorteo(nivel === 1 ? [['ag', 1.1], ['ga', 1], ['conica', 0.8]]
      : nivel === 2 ? [['ag', 0.8], ['ga', 1], ['centro', 0.7], ['derecha', 0.6], ['conica', 0.6]]
        : [['ag', 0.6], ['ga', 1.1], ['centro', 0.5], ['derecha', 0.6], ['eje', 0.8], ['conica', 0.4]]);
    var fijas = [], otras = [], respaldo = [], correcta, pasos, ask, enun, tail, claves;
    if (tipo === 'conica') {
      var q = conicaAzar(nivel);
      ask = 'La cónica';
      enun = general(q.A, q.C, q.D, q.E, q.F);
      correcta = valTxt(CONICAS[q.tipo]);
      pasos = ['En la forma general, A y C son los números de x<sup>2</sup> y de y<sup>2</sup>.', comoSon(q.A, q.C) + ': ' + negritas(CONICAS[q.tipo].toLowerCase()) + '.'];
      tail = plano(pasos);
      ['circ', 'elip', 'para', 'hip'].forEach(function (t) {
        if (t !== q.tipo) otras.push({ val: valTxt(CONICAS[t]), err: 'No: ' + CONDICION[t] + '. Aquí, ' + comoSon(q.A, q.C) + '.' + tail });
      });
      claves = q.e ? [clave(q.e)] : ['g:' + [q.A, q.C, q.D, q.E, q.F].join(',')];
      var dq = q.e ? datos(q.e, {}) : { claves: [] };
      dq.subtipo = 'conica'; dq.conica = q.tipo; dq.A = q.A; dq.C = q.C; dq.D = q.D; dq.E = q.E; dq.F = q.F; dq.claves = claves;
      return armar(enun, correcta, { fijas: [], otras: otras, respaldo: [] }, { tema: 'Forma general', ask: ask, pasos: pasos, datos: dq }, 400);
    }
    var r = hipGeneral(nivel), e = r.e, g = r.g, h = e.h, k = e.k, A = g.A, C = g.C, L = g.L, R = g.R, o = e.o;
    var a2 = e.a * e.a, b2 = e.b * e.b;
    if (tipo === 'ag') {
      ask = 'Su forma general';
      enun = ordDe(e);
      correcta = valGen(A, C, g.D, g.E, g.F);
      var px = g.px, py = g.py, dx = o === 'h' ? a2 : b2, dy = o === 'h' ? b2 : a2;
      // Lo de la izquierda, desarrollado (sin igualar a 0), como queda al multiplicar por L.
      var des = primero(px, cuad('x')) + sigue(-2 * px * h, 'x') + sigue(px * h * h, '') + sigue(py, cuad('y')) + sigue(-2 * py * k, 'y') + sigue(py * k * k, '');
      // Cortos: en el reto de la tele, el porqué va debajo de cuatro formas generales.
      pasos = ['Por ' + L + ' (' + L + ' ÷ ' + dx + ' = ' + Math.abs(px) + ', ' + L + ' ÷ ' + dy + ' = ' + Math.abs(py) + '): ' + sinDividir(px, h, py, k, L) + '.',
        'Desarrolla, con el ' + num(px < 0 ? px : py) + ' en todo su paréntesis: ' + des + ' = ' + L + '.',
        'Iguala a 0' + (g.s < 0 ? ' y voltea los signos, para que x<sup>2</sup> quede positivo' : '') + ': ' + negritas(general(A, C, g.D, g.E, g.F)) + '.'];
      tail = plano(pasos);
      // Los errores, en la forma de multiplicar por L, y luego con A positivo como la correcta.
      var nat = function (pX, pY, D, E, F) { return valGenN(pX, pY, D, E, F); };
      var Fn = px * h * h + py * k * k;
      fijas.push({ val: nat(px, py, -2 * px * h, -2 * py * k, Fn - 1), err: 'El 1 de la derecha también se multiplica por ' + L + '.' + tail });
      var qx = (px < 0 ? -1 : 1) * Math.abs(py), qy = (py < 0 ? -1 : 1) * Math.abs(px);
      fijas.push({ val: nat(qx, qy, -2 * qx * h, -2 * qy * k, qx * h * h + qy * k * k - L), err: 'Al multiplicar por ' + L + ', la x queda con ' + L + ' ÷ ' + dx + ' = ' + Math.abs(px) + ', no con ' + dx + '.' + tail });
      if (h || k) {
        otras.push({ val: nat(px, py, 2 * px * h, 2 * py * k, Fn - L), err: 'El doble producto lleva el signo del paréntesis.' + tail });
        otras.push({ val: nat(px, py, 0, 0, Fn - L), err: 'Al binomio al cuadrado le falta el doble producto.' + tail });
      }
      if (h) otras.push({ val: nat(px, py, -2 * h * (px < 0 ? -1 : 1), -2 * py * k, Fn - L), err: 'El ' + Math.abs(px) + ' multiplica a todo el binomio, también al doble producto.' + tail });
      // El factor negativo: que sólo le cambie el signo al cuadrado.
      var neg = px < 0 ? { v: 'x', f: px, c: h } : { v: 'y', f: py, c: k };
      if (neg.c) {
        var Dm = neg.v === 'x' ? 2 * px * h : -2 * px * h, Em = neg.v === 'y' ? 2 * py * k : -2 * py * k;
        var Fm = (neg.v === 'x' ? -px * h * h : px * h * h) + (neg.v === 'y' ? -py * k * k : py * k * k) - L;
        otras.push({ val: nat(px, py, Dm, Em, Fm), err: 'El ' + num(neg.f) + ' multiplica a todo el binomio: le cambia el signo a los tres términos, no sólo al de ' + cuad(neg.v) + '.' + tail });
      }
      respaldo.push({ val: nat(px, py, -2 * px * h, -2 * py * k, -L), err: 'Te faltaron los números de los binomios: ' + num(Fn) + '.' + tail });
      respaldo.push({ val: nat(px, py, -2 * px * h, -2 * py * k, L - Fn), err: 'Al pasar todo a la izquierda, cada número cambia de signo.' + tail });
    } else if (tipo === 'ga' || tipo === 'centro' || tipo === 'eje') {
      enun = general(A, C, g.D, g.E, g.F);
      var ord = lineaDe(e);
      var pc = completa(e, g);
      // El error de no sacar la mitad sólo si el centro que deja sigue entre −10 y 10, como todos los centros.
      var dobleCabe = Math.abs(2 * h) <= 10 && Math.abs(2 * k) <= 10;
      var divide = 'Divide entre ' + num(R) + (R < 0 ? '; como es negativo, los signos se voltean y la positiva es la y' : '') + ': ' + negritas(ord) + '.';
      if (tipo === 'ga') {
        ask = 'Su forma ordinaria';
        correcta = vOrd(o, h, k, a2, b2);
        pasos = pc.concat([divide]);
        tail = plano(pasos);
        var v1 = h ? 'x' : 'y', n1 = h || k;
        fijas.push({ val: vOrd(o, -h, -k, a2, b2), err: 'El número del binomio es la mitad, con su signo: ' + cuad(v1) + sigue(-2 * n1, v1) + ' sale de ' + binomio(v1, n1) + '.' + tail });
        // El factor como denominador: abajo de cada letra, su propio factor (A abajo de la x y −C abajo de la y).
        var facDen = function (hh, kk) { return o === 'h' ? vOrd('h', hh, kk, A, -C) : vOrd('v', hh, kk, -C, A); };
        fijas.push({ val: facDen(h, k), err: 'Al dividir entre ' + num(R) + ', ' + conFactor(A, 'x', h) + ' queda sobre ' + num(R) + ' ÷ ' + A + ' = ' + num(R / A) + ': el factor no se vuelve el denominador.' + tail });
        if (R < 0) fijas.push({ val: vOrd('h', h, k, b2, a2), err: 'A la derecha quedó ' + num(R) + ': al dividir entre él, los signos se voltean y la positiva es la y.' + tail });
        if ((h || k) && dobleCabe) otras.push({ val: vOrd(o, 2 * h, 2 * k, a2, b2), err: 'Te faltó la mitad: el número del binomio es la mitad del de adentro.' + tail });
        if (k) otras.push({ val: vOrd(o, h, -k, a2, b2), err: 'Al sacar ' + num(C) + ', el término de y cambia de signo adentro: ' + num(g.E) + 'y = ' + num(C) + ' · ' + par(g.E / C) + 'y.' + tail });
        respaldo.push({ val: vOrd(o, h, k, a2, b2, '+'), err: 'Con +, es una elipse; A y C tienen signos contrarios, así que lleva −.' + tail });
        respaldo.push({ val: facDen(-h, -k), err: 'El centro va con el signo contrario al de la mitad, y abajo va ' + num(R) + ' entre el factor.' + tail });
      } else if (tipo === 'centro') {
        ask = 'Su centro';
        correcta = valPto('C', h, k);
        pasos = pc.concat(['El centro, con el signo contrario: ' + negritas(pto('C', h, k)) + '.']);
        tail = plano(pasos);
        if (h || k) fijas.push({ val: valPto('C', -g.D / 2, -g.E / 2), err: 'El atajo de la circunferencia, la mitad de D con el signo contrario, sirve cuando x<sup>2</sup> lleva 1. Aquí primero se saca el factor.' + tail });
        fijas.push({ val: valPto('C', -h, -k), err: 'El centro lleva el signo contrario al del paréntesis.' + tail });
        if (k) otras.push({ val: valPto('C', h, -k), err: 'Al sacar ' + num(C) + ', el término de y cambia de signo adentro: ' + num(g.E) + 'y = ' + num(C) + ' · ' + par(g.E / C) + 'y.' + tail });
        if (dobleCabe) otras.push({ val: valPto('C', 2 * h, 2 * k), err: 'Te faltó la mitad: el número del binomio es la mitad del de adentro.' + tail });
        if (h !== k) otras.push({ val: valPto('C', k, h), err: 'Invertiste las coordenadas: con x va h y con y va k.' + tail });
        respaldo.push({ val: valPto('C', g.D / 2, g.E / 2), err: 'Primero saca el factor de cada cuadrado; el centro sale de la mitad del de adentro, con el signo contrario.' + tail });
        if (dobleCabe) respaldo.push({ val: valPto('C', -2 * h, -2 * k), err: 'Toma la mitad del número de adentro.' + tail });
      } else {
        ask = 'Su eje transverso';
        correcta = valEje(o, 2 * e.a);
        pasos = pc.concat([divide, 'a<sup>2</sup> = ' + a2 + ' queda con la ' + letra(o) + ', la positiva: ' + negritas((o === 'h' ? 'Horizontal' : 'Vertical') + ', mide 2a = ' + 2 * e.a) + '.']);
        tail = plano(pasos);
        fijas.push({ val: valEje(otro(o), 2 * e.a), err: (R < 0 ? 'A la derecha quedó ' + num(R) + ': al dividir, los signos se voltean y la positiva es la y.'
          : 'A la derecha quedó ' + R + ', positivo: la x se queda positiva.') + tail });
        otras.push({ val: valEje(o, e.a), err: 'Ése es a; el eje transverso mide 2a.' + tail });
        otras.push({ val: valEje(o, 2 * e.b), err: 'Lo que mide 2b es el eje conjugado.' + tail });
        otras.push({ val: valEje(otro(o), 2 * e.b), err: 'Ése es el eje conjugado.' + tail });
        respaldo.push({ val: valEje(o, a2), err: 'a<sup>2</sup> = ' + a2 + '; el eje transverso mide 2a.' + tail });
        respaldo.push({ val: valEje(o, 2 * e.c), err: 'Ésa es la distancia entre los focos, 2c.' + tail });
      }
    } else {
      ask = 'Lo que queda a la derecha';
      // Lo de después de la flecha (hip-lado): en la tele va entero en un renglón y, si no cabe todo, se parte en la
      // flecha (hiperbola.css); en el celular puede partirse en el «−».
      enun = general(A, C, g.D, g.E, g.F) + ' → <span class="hip-lado">' + conFactor(A, 'x', h) + (C < 0 ? ' ' + MIN + ' ' : ' + ') + conFactor(Math.abs(C), 'y', k) + IGUAL + '?</span>';
      correcta = valNum(R);
      var sumaH = A * h * h, sumaK = C * k * k;
      pasos = [completa(e, g)[0], 'Lo de adentro va por su factor, con su signo: del otro lado se suma ' + [h ? A + ' · ' + h * h + ' = ' + sumaH : '', k ? num(C) + ' · ' + k * k + ' = ' + num(sumaK) : ''].filter(Boolean).join(' y ') + '.',
        num(-g.F) + (h ? sigue(sumaH, '') : '') + (k ? sigue(sumaK, '') : '') + ' = ' + negritas(num(R)) + '.'];
      tail = plano(pasos);
      if (k) fijas.push({ val: valNum(-g.F + sumaH - sumaK), err: 'Con ' + num(C) + ' afuera, ' + num(C) + '(' + cuad('y') + sigue(-2 * k, 'y') + sigue(k * k, '') + ') suma ' + num(C) + ' · ' + k * k + ' = ' + num(sumaK) + ', no ' + (-sumaK) + ': el factor va con su signo.' + tail });
      fijas.push({ val: valNum(-g.F + h * h + k * k), err: 'Con el factor afuera, lo de adentro va por su factor: ' + (h ? A + ' · ' + h * h + ' = ' + sumaH : num(C) + ' · ' + k * k + ' = ' + num(sumaK)) + ', no ' + (h ? h * h : k * k) + '.' + tail });
      otras.push({ val: valNum(-g.F), err: 'Lo que sumas adentro para completar, súmalo también del otro lado.' + tail });
      otras.push({ val: valNum(g.F + sumaH + sumaK), err: 'Al pasar ' + num(g.F) + ' a la derecha, cambia de signo.' + tail });
      otras.push({ val: valNum(-g.F - sumaH - sumaK), err: 'Lo que sumas de un lado se suma del otro, no se resta.' + tail });
      if (h && k) otras.push({ val: valNum(-g.F + sumaH), err: 'También completaste el cuadrado de la y: del otro lado se suma ' + num(C) + ' · ' + k * k + ' = ' + num(sumaK) + '.' + tail });
      respaldo.push({ val: valNum(-g.F + A * Math.abs(h) + C * Math.abs(k)), err: 'Se suma el cuadrado de la mitad, por su factor.' + tail });
    }
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Forma general', ask: ask, pasos: pasos,
      datos: datos(e, { subtipo: tipo === 'ag' ? 'a-general' : tipo === 'ga' ? 'a-ordinaria' : tipo === 'centro' ? 'centro-general' : tipo === 'eje' ? 'eje-general' : 'derecha', A: A, C: C, D: g.D, E: g.E, F: g.F, L: L, R: R })
    }, 400);
  }

  M.GENERADORES['hip-elementos'] = sinRepetir(armaElementos);
  M.GENERADORES['hip-ecuacion'] = sinRepetir(armaEcuacion);
  M.GENERADORES['hip-general'] = sinRepetir(armaGeneral);
})();
