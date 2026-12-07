/*
 * ejercicios-recta.js — generadores de la semana 16 (Matemáticas): la distancia entre dos puntos y el punto
 * medio, la pendiente (con dos puntos, hacia dónde va la recta y el ángulo de inclinación), las ecuaciones de la
 * recta (punto y pendiente, dos puntos, y = mx + b y la forma general) y las rectas paralelas y perpendiculares,
 * para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después
 * de él. Cuatro generadores, con tres niveles cada uno. Las coordenadas son enteras, de −10 a 10.
 *
 *   rct-distancia    la distancia entre dos puntos, el punto medio y, con un extremo y el punto medio, el otro
 *                    extremo. Nivel 1: distancias con las ternas 3-4-5 y 6-8-10 o sobre una misma horizontal o
 *                    vertical, y puntos medios enteros; nivel 2: también 5-12-13, 8-15-17 y 9-12-15, raíces que
 *                    se simplifican (√50 = 5√2), puntos medios con un medio y el otro extremo; nivel 3: también
 *                    12-16-20 y cualquier raíz. Los errores: sacar la raíz de cada término (√(a² + b²) = a + b),
 *                    olvidar la raíz, sumar las coordenadas en lugar de restarlas, restar un negativo como si
 *                    fuera positivo, restar los cuadrados, sacar 25 en lugar de 5 de √25, olvidar los cuadrados;
 *                    en el punto medio, restar, no dividir entre 2, promediar las coordenadas de un mismo punto
 *                    y sumar sin los signos; en el otro extremo, dar el punto medio entre A y M, dar sólo lo que
 *                    cambia de A a M, duplicar M sin restar A y sumar A en lugar de restarlo.
 *   rct-pendiente    la pendiente con dos puntos, hacia dónde va la recta (sube, baja, horizontal o vertical) y
 *                    el ángulo de inclinación notable (45°, 135° y 60°). Nivel 1: pendientes enteras y hacia
 *                    dónde va; nivel 2: también fracciones, la pendiente 0 y el ángulo; nivel 3: fracciones más
 *                    grandes. Los errores: lo que avanza entre lo que sube, restar en distinto orden arriba y
 *                    abajo, restar un negativo como si fuera positivo, sumar las coordenadas, dividir las
 *                    coordenadas de un solo punto, creer que sube porque el segundo punto está más arriba,
 *                    confundir horizontal con vertical, y en el ángulo, el seno o el coseno en lugar de la
 *                    tangente, el signo de 135°, el ángulo como pendiente y −45° en lugar de 135°.
 *   rct-ecuaciones   la recta en la forma y = mx + b con un punto y la pendiente o con dos puntos, de la forma
 *                    general a y = mx + b (o sólo su pendiente) y de y = mx + b a la general. Nivel 1: pendientes
 *                    enteras y la pendiente de la general; nivel 2: también fracciones con b entera, la general a
 *                    y = mx + b y al revés; nivel 3: b también fraccionaria. Los errores: el signo de x₁ o de
 *                    y₁, no repartir la pendiente, tomar y₁ como la ordenada al origen, voltear la pendiente o
 *                    restar en distinto orden, olvidar el signo al pasar Ax o C, no dividir entre B, leer A como
 *                    la pendiente, y al pasar a la general, no multiplicar todos los términos o los signos.
 *   rct-paralelas    la pendiente de una perpendicular o de una paralela, si dos rectas son paralelas,
 *                    perpendiculares, ni una ni otra o la misma, y la paralela o la perpendicular que pasa por un
 *                    punto. Nivel 1: pendientes enteras; nivel 2: también fracciones y la recta por un punto, con
 *                    b entera; nivel 3: también la forma general y b fraccionaria. Los errores: sólo cambiar el
 *                    signo, sólo voltear, dar la de la paralela (o la de la perpendicular), leer A o b como la
 *                    pendiente, el −1 como pendiente, confundir la misma pendiente con distinto signo, conservar
 *                    la ordenada de la recta dada y el signo de x₁.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una
 * correcta, y cada falsa es un error real con su explicación. Cada val trae { k, h, v }: la clave para comparar,
 * lo que se ve y, si es un número, su valor (para que ninguna falsa valga lo mismo que la correcta). meta.datos
 * guarda los números del ejercicio para comprobarlo con un script aparte. Toda la aritmética es exacta: cada
 * valor es una fracción n/d simplificada o una raíz k√s simplificada, y cada recta se compara por su forma
 * general reducida. Ninguno repite un ejemplo resuelto de la lección (EN_LA_LECCION) ni un ejercicio de la tarea
 * (EN_LA_TAREA, con las claves de sus 165 ejercicios).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';

  /* ---------- Fracciones exactas: { n, d }, con d > 0 y simplificadas ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function Q(n, d) {
    if (d === undefined) d = 1;
    if (d < 0) { n = -n; d = -d; }
    if (n === 0) return { n: 0, d: 1 };
    var g = gcd(n, d) || 1;
    return { n: n / g, d: d / g };
  }
  function mul(a, b) { return Q(a.n * b.n, a.d * b.d); }
  function suma(a, b) { return Q(a.n * b.d + b.n * a.d, a.d * b.d); }
  function neg(a) { return Q(-a.n, a.d); }
  function resta(a, b) { return suma(a, neg(b)); }
  function inv(a) { return Q(a.d, a.n); }
  function abs(a) { return Q(Math.abs(a.n), a.d); }
  function igual(a, b) { return a.n === b.n && a.d === b.d; }
  function claveQ(a) { return a.d === 1 ? String(a.n) : a.n + '/' + a.d; }
  function real(a) { return a.n / a.d; }

  // √n = k√s, con s libre de cuadrados.
  function raiz(n) {
    var k = 1, s = n;
    for (var f = 2; f * f <= s; f++) while (s % (f * f) === 0) { s /= f * f; k *= f; }
    return { k: k, s: s };
  }

  /* ---------- Azar ---------- */
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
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
  // Una fracción p/q simplificada, con signo al azar, que no es entera (q de 2 a qMax).
  function fraccion(qMax) {
    var q = rint(2, qMax), p;
    do { p = rint(1, 5); } while (gcd(p, q) !== 1);
    return Q(p * signo(), q);
  }
  // Una pendiente que no es 0 ni ±1: entera en el nivel 1; entera o fracción después.
  function pendienteAzar(nivel) {
    if (nivel === 1 || coin(0.45)) return Q(rint(2, 6) * signo());
    return fraccion(nivel === 2 ? 4 : 5);
  }

  /* ---------- Escritura ---------- */
  function apilada(arriba, abajo) {
    return '<span class="fr"><span class="fr__n">' + arriba + '</span><span class="fr__d">' + abajo + '</span></span>';
  }
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  // Un número negativo, entre paréntesis: «(−3)».
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  // Un número como se escribe en el pizarrón: «−3», «⅔» apilada.
  function rac(x) { return (x.n < 0 ? MIN : '') + (x.d === 1 ? String(Math.abs(x.n)) : apilada(Math.abs(x.n), x.d)); }
  function parQ(x) { return x.n < 0 ? '(' + rac(x) + ')' : rac(x); }
  function cuad(n) { return par(n) + '<sup>2</sup>'; }
  // La raíz con su techo, que abarca todo lo de adentro.
  function techo(s) { return '<span class="rct-raiz">√<span class="rct-raiz__dentro">' + s + '</span></span>'; }
  function raizH(r) { return r.s === 1 ? num(r.k) : (r.k === 1 ? '' : num(r.k)) + techo(r.s); }
  function pto(x, y) { return '(' + num(x) + ', ' + num(y) + ')'; }
  function ptoQ(x, y) { return '(' + rac(x) + ', ' + rac(y) + ')'; }
  function sub(c, i) { return c + '<sub>' + i + '</sub>'; }
  var X1 = sub('x', 1), X2 = sub('x', 2), Y1 = sub('y', 1), Y2 = sub('y', 2);
  // «5 − (−3)»: la resta como se escribe al sustituir.
  function difH(a2, a1) { return num(a2) + ' ' + MIN + ' ' + par(a1); }
  function negritas(s) { return '<b>' + s + '</b>'; }
  // Un término con su signo, para seguir una suma: « + 3», « − ½».
  function sigue(q) { return q.n === 0 ? '' : (q.n < 0 ? ' ' + MIN + ' ' : ' + ') + rac(abs(q)); }
  // «+3», «−2»: cuánto cambia una coordenada.
  function cambio(v) { return (v < 0 ? MIN : '+') + Math.abs(v); }
  // «5 + 3», «1 − 2».
  function mas(a, v) { return num(a) + (v < 0 ? ' ' + MIN + ' ' + Math.abs(v) : ' + ' + v); }
  // mx con la pendiente al frente: «3x», «−x», «⅔x».
  function termX(m) {
    if (m.n === 0) return '';
    var a = Math.abs(m.n), s = m.n < 0 ? MIN : '';
    if (m.d === 1) return s + (a === 1 ? '' : a) + 'x';
    return s + apilada(a, m.d) + 'x';
  }
  function termY(B) { return B === 1 ? 'y' : B === -1 ? MIN + 'y' : num(B) + 'y'; }
  // y = mx + b: «y = 3x − 7», «y = −⅔x + 5», «y = 4».
  function recta(m, b) {
    var tx = termX(m);
    if (!tx) return 'y = ' + rac(b);
    return 'y = ' + tx + sigue(b);
  }
  // El coeficiente de un paréntesis: «3(…)», «−(…)», «⅔(…)».
  function coefPar(m) { return m.n === 1 && m.d === 1 ? '' : m.n === -1 && m.d === 1 ? MIN : rac(m); }
  // Punto y pendiente, ya sustituida: «y − (−1) = 3(x − 2)».
  function puntoPendiente(m, x1, y1) {
    return 'y ' + MIN + ' ' + par(y1) + ' = ' + coefPar(m) + '(x ' + MIN + ' ' + par(x1) + ')';
  }
  // «y = 3x − 6 − 1»: después de repartir, antes de juntar.
  function repartida(m, x1, y1) { return 'y = ' + termX(m) + sigue(neg(mul(m, Q(x1)))) + sigue(Q(y1)); }

  /* ---------- La forma general: Ax + By + C = 0, enteros sin factor común, con A > 0 (o A = 0 y B > 0) ---------- */
  function normal(A, B, C) {
    var g = gcd(gcd(A, B), C) || 1;
    A /= g; B /= g; C /= g;
    if (A < 0 || (A === 0 && B < 0)) { A = -A; B = -B; C = -C; }
    return [A + 0, B + 0, C + 0];
  }
  function general(m, b) { var L = lcm(m.d, b.d); return normal(m.n * (L / m.d), -L, b.n * (L / b.d)); }
  function generalH(g) {
    var A = g[0], B = g[1], C = g[2], s = '';
    if (A !== 0) s = (A === 1 ? '' : num(A)) + 'x';
    if (B !== 0) s += s ? (B > 0 ? ' + ' : ' ' + MIN + ' ') + (Math.abs(B) === 1 ? '' : Math.abs(B)) + 'y' : termY(B);
    if (C !== 0) s += (C > 0 ? ' + ' : ' ' + MIN + ' ') + Math.abs(C);
    return s + ' = 0';
  }
  function claveG(g) { return g.join(','); }

  /* ---------- Respuestas: { k: clave para comparar, h: lo que se ve, v: su valor si es un número } ---------- */
  function valor(x) { return { k: 'q:' + claveQ(x), h: rac(x), v: real(x) }; }
  function valorR(r) { return { k: 'r:' + r.k + ',' + r.s, h: raizH(r), v: r.k * Math.sqrt(r.s) }; }
  function valPunto(x, y) { return { k: 'p:' + claveQ(x) + ',' + claveQ(y), h: ptoQ(x, y) }; }
  function valRecta(m, b) { return { k: 'g:' + claveG(general(m, b)), h: recta(m, b) }; }
  function valGeneral(g) { return { k: 'g:' + claveG(g), h: generalH(g) }; }
  function txt(k, h) { return { k: 's:' + k, h: h }; }

  /* ---------- Lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: los ejemplos resueltos de matematicas/recta.html: la escena (A(2, 2) y B(10, 8): distancia
     10, punto medio (6, 5), pendiente ¾, su recta 3x − 4y + 2 = 0 y la perpendicular por M, 4x + 3y − 39 = 0);
     la distancia de (−2, 4) a (3, −8), 13, y de (−1, 3) a (4, −2), 5√2; el punto medio de (−4, 7) y (6, −1),
     (1, 3); el otro extremo de A(2, −3) con M(5, 1), (8, 5); la pendiente de (−1, 5) a (3, −3), −2, y su recta
     y = −2x + 3; la horizontal por (−2, 3) y (4, 3), y la vertical por (3, −2) y (3, 4); la recta por (2, −1)
     con m = 3, y = 3x − 7; y = ½x + 3 en la forma general, x − 2y + 6 = 0; 2x + 5y − 10 = 0 en la forma
     y = mx + b; la figura de paralelas y perpendiculares (y = 2x − 4, y = 2x + 3 y y = −½x + 6, por (4, 4));
     la paralela a y = 4x − 1 por (−1, 2), y = 4x + 6; la perpendicular a y = 3x + 2 por (6, −1), y = −⅓x + 1;
     las perpendiculares de m = 2 y de m = −¾; las trampas (la pendiente de (1, 2) a (4, 8) y 4x + 2y − 7 = 0), y
     los dos ejemplos (A(−2, −3) y B(4, 1), con su recta 2x − 3y − 5 = 0; las casas en (−4, −7) y (8, 9)). No
     entran los ángulos notables (45°, 135° y 60°): son la referencia que la práctica repasa.
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-recta.html), sacadas de sus datos: 268
     claves de sus 165 ejercicios.
     Cómo se arma cada clave (las dos listas usan las mismas; números enteros, una fracción como n/d y el signo
     menos como el guion de teclado; sin espacios):
       'pp:x1,y1;x2,y2'  un par de puntos, sea para su distancia, su punto medio, su pendiente, hacia dónde va su
                         recta, su ángulo o la recta que pasa por ellos. Los dos puntos van en orden: primero el
                         de menor x (y, si empatan, el de menor y). (5, 5) y (−3, −1) → 'pp:-3,-1;5,5'. En «el
                         otro extremo», la clave es la del segmento completo: A(2, −3) con M(5, 1) da B(8, 5) →
                         'pp:2,-3;8,5'. La usan rct-distancia, rct-pendiente y rct-ecuaciones.
       'pt:x,y;m'        la recta que pasa por el punto (x, y) con pendiente m, sea pedida con punto y pendiente
                         o como la paralela o la perpendicular a otra: por (2, −1) con m = 3 → 'pt:2,-1;3'; por
                         (6, −1) con m = −⅓ → 'pt:6,-1;-1/3'. La usan rct-ecuaciones y rct-paralelas.
       'rc:A,B,C'        una recta, por su forma general reducida: enteros sin factor común, con A positivo (o
                         A = 0 y B positivo). Cualquier pregunta sobre una recta dada por su ecuación (pasarla de
                         forma, su pendiente, una paralela o perpendicular a ella, o si dos rectas son paralelas)
                         lleva la clave de esa recta; y la recta que se pide, también. y = 3x − 7 → 3x − y − 7 = 0
                         → 'rc:3,-1,-7'; y = −½x + 3 → x + 2y − 6 = 0 → 'rc:1,2,-6'; 4x + 2y − 8 = 0 → 'rc:2,1,-4'.
                         La usan rct-ecuaciones y rct-paralelas.
       'pe:m'            la pendiente de la perpendicular a una recta de pendiente m: m = 2 → 'pe:2'; m = −¾ →
                         'pe:-3/4'. La usa rct-paralelas. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la escena: A(2, 2) y B(10, 8), su recta 3x − 4y + 2 = 0 y la perpendicular por M(6, 5)
    'pp:2,2;10,8', 'rc:3,-4,2', 'pt:6,5;-4/3', 'rc:4,3,-39',
    // la distancia y el punto medio: 13, 5√2, el punto medio (1, 3) y el otro extremo (8, 5)
    'pp:-2,4;3,-8', 'pp:-1,3;4,-2', 'pp:-4,7;6,-1', 'pp:2,-3;8,5',
    // la pendiente: −2 (y su recta y = −2x + 3), la horizontal y la vertical
    'pp:-1,5;3,-3', 'rc:2,1,-3', 'pp:-2,3;4,3', 'pp:3,-2;3,4',
    // las ecuaciones: por (2, −1) con m = 3; y = ½x + 3 a la general; 2x + 5y − 10 = 0 a y = mx + b
    'pt:2,-1;3', 'rc:3,-1,-7', 'rc:1,-2,6', 'rc:2,5,-10',
    // paralelas y perpendiculares: la figura, la paralela a y = 4x − 1 por (−1, 2), la perpendicular a
    // y = 3x + 2 por (6, −1), y las perpendiculares de 2 y de −¾
    'rc:2,-1,-4', 'rc:2,-1,3', 'rc:1,2,-12', 'pt:4,4;-1/2',
    'rc:4,-1,-1', 'pt:-1,2;4', 'rc:4,-1,6', 'rc:3,-1,2', 'pt:6,-1;-1/3', 'rc:1,3,-3', 'pe:2', 'pe:-3/4',
    // las trampas: la pendiente de (1, 2) a (4, 8) y la pendiente de 4x + 2y − 7 = 0
    'pp:1,2;4,8', 'rc:4,2,-7',
    // ejemplo 1: A(−2, −3) y B(4, 1), con su recta 2x − 3y − 5 = 0
    'pp:-2,-3;4,1', 'rc:2,-3,-5',
    // ejemplo 2: las casas en (−4, −7) y (8, 9)
    'pp:-4,-7;8,9'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno: 268 claves de sus 165 ejercicios
    // (scratch/tareas/cuaderno/recta/excluir-practica.json)
    'pp:-1,-1;9,5', 'pp:-1,-2;1,4', 'pp:-1,-2;5,0', 'pp:-1,-2;7,2', 'pp:-1,1;5,9', 'pp:-1,2;1,-1', 'pp:-1,2;7,-8',
    'pp:-1,4;5,-5', 'pp:-1,6;2,-3', 'pp:-10,-5;-2,9', 'pp:-10,3;4,-4', 'pp:-2,-1;5,-6', 'pp:-2,-2;2,-2',
    'pp:-2,-2;2,1', 'pp:-2,-3;1,3', 'pp:-2,-5;7,7', 'pp:-2,-6;10,3', 'pp:-2,0;1,1', 'pp:-2,1;1,5', 'pp:-2,1;2,3',
    'pp:-2,1;4,-1', 'pp:-2,1;4,9', 'pp:-2,1;5,2', 'pp:-2,3;6,-3', 'pp:-2,4;8,-6', 'pp:-2,5;3,-1', 'pp:-2,5;4,1',
    'pp:-2,6;10,-4', 'pp:-2,8;6,0', 'pp:-2,9;4,5', 'pp:-3,-1;3,5', 'pp:-3,-5;5,10', 'pp:-3,-6;5,2',
    'pp:-3,-7;3,-3', 'pp:-3,0;3,2', 'pp:-3,10;6,-2', 'pp:-3,1;3,4', 'pp:-3,3;3,-1', 'pp:-3,6;1,1', 'pp:-3,6;5,-3',
    'pp:-3,7;5,1', 'pp:-4,-1;0,2', 'pp:-4,-1;3,6', 'pp:-4,-1;4,-1', 'pp:-4,-1;6,-9', 'pp:-4,-3;2,3',
    'pp:-4,-5;-2,3', 'pp:-4,-5;0,-2', 'pp:-4,0;0,-3', 'pp:-4,0;2,2', 'pp:-4,1;2,-5', 'pp:-4,2;8,7', 'pp:-4,3;1,-5',
    'pp:-4,4;7,4', 'pp:-4,6;2,6', 'pp:-5,-2;5,2', 'pp:-5,-6;-5,3', 'pp:-5,-7;5,5', 'pp:-5,-8;-3,0', 'pp:-5,0;3,4',
    'pp:-5,6;-2,2', 'pp:-5,6;3,-2', 'pp:-5,8;1,6', 'pp:-6,-1;6,4', 'pp:-6,-2;-6,7', 'pp:-6,-2;3,4',
    'pp:-6,-3;2,-3', 'pp:-6,-3;2,3', 'pp:-6,-4;-1,-1', 'pp:-6,-8;4,8', 'pp:-6,1;2,7', 'pp:-6,4;1,-3',
    'pp:-6,5;9,-7', 'pp:-6,8;4,-7', 'pp:-6,9;10,-3', 'pp:-7,-4;-1,0', 'pp:-7,1;3,-5', 'pp:-7,3;5,-9',
    'pp:-7,5;7,0', 'pp:-8,-3;4,-9', 'pp:-8,-4;7,4', 'pp:-8,-9;-3,6', 'pp:-8,1;4,-5', 'pp:-8,8;4,-1', 'pp:-9,2;6,7',
    'pp:0,-2;8,4', 'pp:0,-3;2,2', 'pp:0,-4;6,-1', 'pp:0,-7;6,3', 'pp:0,2;1,-1', 'pp:0,2;4,-1', 'pp:1,-6;3,4',
    'pp:1,1;5,-3', 'pp:1,2;5,8', 'pp:1,3;5,6', 'pp:1,4;5,0', 'pp:1,5;5,2', 'pp:2,-1;6,7', 'pp:2,-2;2,1',
    'pp:2,-3;2,3', 'pp:2,-7;2,5', 'pp:2,1;6,4', 'pp:2,3;10,-1', 'pp:2,3;4,-1', 'pp:2,3;5,9', 'pp:2,4;8,1',
    'pp:2,6;8,4', 'pp:2,7;5,-2', 'pp:3,-1;5,3', 'pp:3,-2;5,-10', 'pp:3,-2;8,-2', 'pp:3,-5;9,7', 'pp:3,5;9,-7',
    'pp:8,4;9,6', 'pt:-1,-3;3/2', 'pt:-2,-3;-3/2', 'pt:-2,1;-4/3', 'pt:-4,2;-3', 'pt:-5,-1;4/5', 'pt:-5,-3;3',
    'pt:-5,1;2', 'pt:-6,2;1/2', 'pt:-8,2;3/4', 'pt:0,3;-1/5', 'pt:1,3;3/2', 'pt:2,-4;3', 'pt:2,3;-1/2',
    'pt:2,3;-4', 'pt:3,-4;-5', 'pt:3,-5;1', 'pt:3,2;4', 'pt:3,4;5/2', 'pt:4,-1;1/2', 'pt:4,-3;-1/2',
    'pt:5,-3;-2/5', 'pt:5,4;-2/5', 'pt:6,-1;-5/6', 'pt:6,-1;2', 'pt:6,1;-2/3', 'pt:6,1;1/3', 'pt:6,1;2',
    'pt:7,-2;-2', 'pt:7,-4;-2', 'pt:8,-7;0', 'pt:8,1;-1/4', 'pt:8,5;-1', 'pt:9,8;2', 'rc:0,1,-6', 'rc:0,1,2',
    'rc:0,1,4', 'rc:0,1,7', 'rc:0,1,9', 'rc:0,2,9', 'rc:1,-1,-5', 'rc:1,-1,-8', 'rc:1,-2,-6', 'rc:1,-2,-8',
    'rc:1,-2,10', 'rc:1,-2,5', 'rc:1,-3,-3', 'rc:1,-3,15', 'rc:1,-3,3', 'rc:1,-3,6', 'rc:1,-4,8', 'rc:1,-5,20',
    'rc:1,-6,-4', 'rc:1,0,-1', 'rc:1,0,-2', 'rc:1,0,-4', 'rc:1,0,-5', 'rc:1,0,3', 'rc:1,0,5', 'rc:1,0,6',
    'rc:1,1,-13', 'rc:1,1,-14', 'rc:1,2,-10', 'rc:1,2,-8', 'rc:1,2,2', 'rc:1,2,6', 'rc:1,4,-12', 'rc:1,4,-8',
    'rc:1,5,-10', 'rc:1,5,-15', 'rc:1,5,-4', 'rc:2,-1,-10', 'rc:2,-1,-11', 'rc:2,-1,-12', 'rc:2,-1,-13',
    'rc:2,-1,1', 'rc:2,-1,11', 'rc:2,-1,13', 'rc:2,-3,-15', 'rc:2,-3,-3', 'rc:2,-3,-9', 'rc:2,-3,12', 'rc:2,-3,2',
    'rc:2,-3,3', 'rc:2,-3,6', 'rc:2,-5,0', 'rc:2,1,-10', 'rc:2,1,-11', 'rc:2,1,-12', 'rc:2,1,-13', 'rc:2,1,10',
    'rc:2,1,12', 'rc:2,3,-15', 'rc:2,3,-3', 'rc:2,5,-1', 'rc:2,5,-30', 'rc:2,5,5', 'rc:3,-1,-10', 'rc:3,-1,-12',
    'rc:3,-1,10', 'rc:3,-1,11', 'rc:3,-1,12', 'rc:3,-2,-3', 'rc:3,-2,3', 'rc:3,-2,4', 'rc:3,-4,-2', 'rc:3,-4,-8',
    'rc:3,-4,0', 'rc:3,-4,32', 'rc:3,-4,9', 'rc:3,-5,-2', 'rc:3,1,-12', 'rc:3,1,-13', 'rc:3,1,-16', 'rc:3,1,-2',
    'rc:3,1,10', 'rc:3,2,-1', 'rc:3,2,-4', 'rc:3,2,-8', 'rc:3,2,12', 'rc:3,2,2', 'rc:3,4,-8', 'rc:3,4,2',
    'rc:3,4,8', 'rc:4,-1,-10', 'rc:4,-1,-13', 'rc:4,-1,10', 'rc:4,-1,12', 'rc:4,-1,15', 'rc:4,-3,3', 'rc:4,-5,15',
    'rc:4,-6,1', 'rc:4,1,-10', 'rc:4,1,-11', 'rc:4,1,10', 'rc:4,3,-9', 'rc:4,3,5', 'rc:4,5,-20', 'rc:4,5,21',
    'rc:5,-1,-11', 'rc:5,-1,-13', 'rc:5,-1,11', 'rc:5,-2,-4', 'rc:5,-2,-7', 'rc:5,1,-11', 'rc:5,1,-12',
    'rc:5,2,-7', 'rc:5,6,-24', 'rc:6,-3,2', 'rc:6,-4,-1', 'rc:6,1,-11', 'rc:6,5,-13', 'rc:7,-1,2', 'rc:7,-2,5',
    'rc:7,1,-2'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }

  function clavePar(x1, y1, x2, y2) {
    var a = [x1, y1], b = [x2, y2];
    if (x2 < x1 || (x2 === x1 && y2 < y1)) { var t = a; a = b; b = t; }
    return 'pp:' + a.join(',') + ';' + b.join(',');
  }
  function clavePt(x, y, m) { return 'pt:' + x + ',' + y + ';' + claveQ(m); }
  function claveRc(g) { return 'rc:' + claveG(g); }
  function clavePe(m) { return 'pe:' + claveQ(m); }
  M.recta = {
    EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto,
    clavePar: clavePar, clavePt: clavePt, claveRc: claveRc, clavePe: clavePe, general: general, normal: normal
  };

  /* ---------- Ensamble ---------- */
  // La correcta y tres falsas distintas (por clave, por lo que se ve y por su valor): las «fijas» entran siempre,
  // las «otras» se eligen al azar y las de «respaldo» sólo si todavía faltan. Devuelve null si no se juntan cuatro.
  // Una opción se lee de cabeza: ninguna fracción con denominador mayor que 12 ni numerador mayor que 99.
  function legible(h) {
    var re = /fr__n">(?:−)?(\d+)<\/span><span class="fr__d">(\d+)</g, x;
    while ((x = re.exec(h))) if (+x[2] > 12 || +x[1] > 99) return false;
    return !/\d{3}/.test(h.replace(/<[^>]+>/g, ''));
  }
  function armar(enunciado, correcta, grupos, meta) {
    var vistas = {}, vistasH = {}, elegidas = [];
    vistas[correcta.k] = true;
    vistasH[correcta.h] = true;
    function toma(c) {
      if (elegidas.length >= 3 || !c || !c.val || vistas[c.val.k] || vistasH[c.val.h] || !legible(c.val.h)) return;
      if (typeof c.val.v === 'number' && typeof correcta.v === 'number' && Math.abs(c.val.v - correcta.v) < 1e-9) return;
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
  function nombres(x1, y1, x2, y2) { return 'A' + pto(x1, y1) + ' y B' + pto(x2, y2); }
  function conNegativo(a) { for (var i = 0; i < a.length; i++) if (a[i] < 0) return true; return false; }

  /* ================= rct-distancia ================= */
  var TERNAS = [[3, 4], [6, 8], [5, 12], [8, 15], [9, 12], [12, 16]];
  // El primer valor de un segmento que avanza d, para que los dos extremos queden entre −lim y lim.
  function desde(d, lim) { return rint(Math.max(-lim, -lim - d), Math.min(lim, lim - d)); }

  function armaDistancia(nivel) {
    var tipo = sorteo(nivel === 1 ? [['distancia', 1.2], ['medio', 1]]
      : nivel === 2 ? [['distancia', 1.6], ['medio', 1], ['extremo', 0.9]]
      : [['distancia', 1.6], ['medio', 0.9], ['extremo', 1.1]]);
    if (tipo === 'medio') return armaMedio(nivel);
    if (tipo === 'extremo') return armaExtremo(nivel);
    var lim = nivel === 1 ? 8 : 10, dx, dy, r, intento;
    var forma = sorteo(nivel === 1 ? [['terna', 3], ['eje', 1]] : nivel === 2 ? [['terna', 1.2], ['raiz', 1], ['eje', 0.2]]
      : [['terna', 1], ['raiz', 1.2]]);
    for (intento = 0; intento < 100; intento++) {
      if (forma === 'terna') {
        var t = azar(nivel === 1 ? TERNAS.slice(0, 2) : nivel === 2 ? TERNAS.slice(0, 5) : TERNAS);
        if (coin()) t = [t[1], t[0]];
        dx = t[0] * signo(); dy = t[1] * signo();
      } else if (forma === 'eje') {
        var d = rint(2, 9) * signo();
        if (coin()) { dx = d; dy = 0; } else { dx = 0; dy = d; }
      } else {
        var tope = nivel === 2 ? 6 : 9;
        dx = rint(1, tope) * signo(); dy = rint(1, tope) * signo();
      }
      r = raiz(dx * dx + dy * dy);
      if (forma === 'raiz' && r.s === 1) continue;
      if (forma === 'raiz' && nivel === 2 && r.k === 1 && coin(0.6)) continue;
      break;
    }
    var x1 = desde(dx, lim), y1 = desde(dy, lim), x2 = x1 + dx, y2 = y1 + dy, n = dx * dx + dy * dy;
    var cuenta = 'd = ' + techo(cuad(dx) + ' + ' + cuad(dy)) + ' = ' + techo((dx * dx) + ' + ' + (dy * dy));
    var fin = r.s === 1 ? ' = ' + techo(n) + ' = ' + r.k
      : r.k === 1 ? ' = ' + techo(n) : ' = ' + techo(n) + ' = ' + techo((r.k * r.k) + ' · ' + r.s) + ' = ' + raizH(r);
    var finB = r.s === 1 ? ' = ' + techo(n) + ' = ' + negritas(r.k)
      : r.k === 1 ? ' = ' + negritas(techo(n)) : ' = ' + techo(n) + ' = ' + techo((r.k * r.k) + ' · ' + r.s) + ' = ' + negritas(raizH(r));
    var tail = ' ' + cuenta + fin + '.';
    var pasos = [X2 + ' ' + MIN + ' ' + X1 + ' = ' + difH(x2, x1) + ' = ' + num(dx) + ' y ' + Y2 + ' ' + MIN + ' ' + Y1 + ' = ' +
      difH(y2, y1) + ' = ' + num(dy) + '.', cuenta + finB + '.'];

    var fijas = [], otras = [], respaldo = [];
    if (dx !== 0 && dy !== 0) {
      fijas.push({ val: valorR({ k: Math.abs(dx) + Math.abs(dy), s: 1 }), err: 'Sacaste la raíz de cada término por separado: ' +
        techo('a<sup>2</sup> + b<sup>2</sup>') + ' no es a + b.' + tail });
    }
    otras.push({ val: valorR({ k: n, s: 1 }), err: 'Te faltó la raíz: ' + n + ' es d<sup>2</sup>, no d.' + tail });
    var sx = x1 + x2, sy = y1 + y2;
    if (sx * sx + sy * sy > 0) {
      otras.push({ val: valorR(raiz(sx * sx + sy * sy)), err: 'Sumaste las coordenadas; se restan: ' + X2 + ' ' + MIN + ' ' + X1 +
        ' y ' + Y2 + ' ' + MIN + ' ' + Y1 + '.' + tail });
    }
    if (x1 < 0 || y1 < 0) {
      var ex = x1 < 0 ? x2 + x1 : dx, ey = y1 < 0 ? y2 + y1 : dy;
      var cual = x1 < 0 ? difH(x2, x1) + ' = ' + num(dx) : difH(y2, y1) + ' = ' + num(dy);
      if (ex * ex + ey * ey > 0) otras.push({ val: valorR(raiz(ex * ex + ey * ey)), err: 'Restar un negativo es sumar: ' + cual + '.' + tail });
    }
    if (dx !== 0 && dy !== 0 && Math.abs(dx) !== Math.abs(dy)) {
      otras.push({ val: valorR(raiz(Math.abs(dx * dx - dy * dy))), err: 'Restaste los cuadrados; en Pitágoras se suman.' + tail });
    }
    if (r.k > 1 && r.s > 1) {
      fijas.push({ val: { k: 'r:' + (r.k * r.k) + ',' + r.s, h: num(r.k * r.k) + techo(r.s), v: r.k * r.k * Math.sqrt(r.s) },
        err: 'De ' + techo(r.k * r.k) + ' sale ' + r.k + ', no ' + (r.k * r.k) + '.' + tail });
    }
    respaldo.push({ val: valorR(raiz(Math.abs(dx) + Math.abs(dy))), err: 'Te faltó elevar al cuadrado lo que avanza y lo que sube.' + tail });
    var correcta = valorR(r);
    return armar(nombres(x1, y1, x2, y2), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Distancia y punto medio', ask: 'Su distancia', pasos: pasos,
      datos: { subtipo: 'distancia', forma: forma, x1: x1, y1: y1, x2: x2, y2: y2, claves: [clavePar(x1, y1, x2, y2)], correcta: correcta.k }
    });
  }

  function armaMedio(nivel) {
    var lim = nivel === 1 ? 8 : 10, x1, y1, x2, y2, intento;
    for (intento = 0; intento < 300; intento++) {
      x1 = rint(-lim, lim); y1 = rint(-lim, lim); x2 = rint(-lim, lim); y2 = rint(-lim, lim);
      if (x1 === x2 || y1 === y2) continue;
      var impares = ((x1 + x2) % 2 !== 0 ? 1 : 0) + ((y1 + y2) % 2 !== 0 ? 1 : 0);
      if (nivel === 1 && impares > 0) continue;
      if (nivel === 2 && impares > 1) continue;
      if (!conNegativo([x1, y1, x2, y2])) continue;
      break;
    }
    var mx = Q(x1 + x2, 2), my = Q(y1 + y2, 2);
    var cx = apilada(num(x1) + ' + ' + par(x2), '2'), cy = apilada(num(y1) + ' + ' + par(y2), '2');
    var tail = ' M = (' + cx + ', ' + cy + ') = ' + ptoQ(mx, my) + '.';
    var fijas = [], otras = [], respaldo = [];
    fijas.push({ val: valPunto(Q(x2 - x1, 2), Q(y2 - y1, 2)), err: 'Restaste. El punto medio es el promedio: se suman y se divide entre 2.' + tail });
    otras.push({ val: valPunto(Q(x1 + x2), Q(y1 + y2)), err: 'Te faltó dividir entre 2.' + tail });
    otras.push({ val: valPunto(Q(x1 + y1, 2), Q(x2 + y2, 2)), err: 'Promediaste las dos coordenadas de un mismo punto; se promedian las dos x y las dos y.' + tail });
    var cualX = x1 < 0 || x2 < 0;
    var a1 = cualX ? x1 : y1, a2 = cualX ? x2 : y2;
    otras.push({ val: valPunto(Q(Math.abs(x1) + Math.abs(x2), 2), Q(Math.abs(y1) + Math.abs(y2), 2)),
      err: 'Sumaste sin los signos: ' + num(a1) + ' + ' + par(a2) + ' = ' + num(a1 + a2) + '.' + tail });
    respaldo.push({ val: valPunto(Q(x1 - x2, 2), Q(y1 - y2, 2)), err: 'Restaste. El punto medio es el promedio: se suman y se divide entre 2.' + tail });
    var correcta = valPunto(mx, my);
    return armar(nombres(x1, y1, x2, y2), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Distancia y punto medio', ask: 'Su punto medio',
      pasos: ['Se promedia cada coordenada: ' + cx + ' = ' + rac(mx) + ' y ' + cy + ' = ' + rac(my) + '.', 'M = ' + negritas(ptoQ(mx, my)) + '.'],
      datos: { subtipo: 'medio', x1: x1, y1: y1, x2: x2, y2: y2, claves: [clavePar(x1, y1, x2, y2)], correcta: correcta.k }
    });
  }

  function armaExtremo(nivel) {
    var x1, y1, vx, vy, x2, y2, intento;
    for (intento = 0; intento < 300; intento++) {
      x1 = rint(-8, 8); y1 = rint(-8, 8); vx = rint(-5, 5); vy = rint(-5, 5);
      if (vx === 0 || vy === 0) continue;
      x2 = x1 + 2 * vx; y2 = y1 + 2 * vy;
      if (Math.abs(x2) > 10 || Math.abs(y2) > 10) continue;
      if (nivel === 3 && !conNegativo([x1, y1, x2, y2])) continue;
      break;
    }
    var mx = x1 + vx, my = y1 + vy;
    var paso = 'De M a B, lo mismo otra vez: B = (' + mas(mx, vx) + ', ' + mas(my, vy) + ') = ';
    var tail = ' De A a M, x cambia ' + cambio(vx) + ' y y, ' + cambio(vy) + '. ' + paso + pto(x2, y2) + '.';
    var fijas = [], otras = [], respaldo = [];
    fijas.push({ val: valPunto(Q(x1 + mx, 2), Q(y1 + my, 2)), err: 'Ése es el punto medio entre A y M. B queda del otro lado de M, igual de lejos que A.' + tail });
    otras.push({ val: valPunto(Q(vx), Q(vy)), err: 'Eso es lo que cambia de A a M; súmaselo a M.' + tail });
    otras.push({ val: valPunto(Q(2 * mx), Q(2 * my)), err: 'Duplicaste M, pero te faltó restar A: ' + X2 + ' = 2(' + num(mx) + ') ' + MIN + ' ' + par(x1) + '.' + tail });
    otras.push({ val: valPunto(Q(2 * mx + x1), Q(2 * my + y1)), err: 'Sumaste A en lugar de restarlo: ' + X2 + ' = 2(' + num(mx) + ') ' + MIN + ' ' + par(x1) + '.' + tail });
    respaldo.push({ val: valPunto(Q(mx - vx), Q(my - vy)), err: 'Ése es A. B queda del otro lado de M.' + tail });
    var correcta = valPunto(Q(x2), Q(y2));
    return armar('A' + pto(x1, y1) + ' y el punto medio M' + pto(mx, my), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Distancia y punto medio', ask: 'El otro extremo, B', texto: true,
      pasos: ['De A a M: x cambia ' + cambio(vx) + ' y y cambia ' + cambio(vy) + '.', paso + negritas(pto(x2, y2)) + '.'],
      datos: { subtipo: 'extremo', x1: x1, y1: y1, mx: mx, my: my, claves: [clavePar(x1, y1, x2, y2)], correcta: correcta.k }
    });
  }

  /* ================= rct-pendiente ================= */
  function cocienteH(x1, y1, x2, y2) { return apilada(difH(y2, y1), difH(x2, x1)); }

  function armaPendiente(nivel) {
    var tipo = sorteo(nivel === 1 ? [['dos', 3], ['como', 1]] : nivel === 2 ? [['dos', 2.6], ['como', 1], ['angulo', 1]]
      : [['dos', 2.6], ['como', 0.8], ['angulo', 1.1]]);
    if (tipo === 'como') return armaComo(nivel);
    if (tipo === 'angulo') return armaAngulo(nivel);
    var lim = nivel === 1 ? 8 : 10, x1, y1, x2, y2, dx, dy, m, intento, cero = nivel >= 2 && coin(0.08);
    for (intento = 0; intento < 400; intento++) {
      x1 = rint(-lim, lim); y1 = rint(-lim, lim); x2 = rint(-lim, lim); y2 = cero ? y1 : rint(-lim, lim);
      dx = x2 - x1; dy = y2 - y1;
      if (dx === 0 || (!cero && dy === 0)) continue;
      m = Q(dy, dx);
      if (nivel === 1 && (m.d !== 1 || Math.abs(m.n) > 6)) continue;
      if (nivel === 2 && (m.d > 6 || Math.abs(m.n) > 6 || (m.d === 1 && !cero && coin(0.5)))) continue;
      if (nivel === 3 && (m.d > 9 || Math.abs(m.n) > 9)) continue;
      if (nivel >= 2 && !conNegativo([x1, y1, x2, y2])) continue;
      break;
    }
    // «m = (y₂ − y₁)/(x₂ − x₁) = 6/8 = ¾»: el cociente intermedio sólo si se simplifica o cambia el signo de lugar.
    var cuenta = 'm = ' + cocienteH(x1, y1, x2, y2) + (dx === m.d && dy === m.n ? '' : ' = ' + apilada(num(dy), num(dx)));
    var tail = ' ' + cuenta + ' = ' + rac(m) + '.';
    var fijas = [], otras = [], respaldo = [];
    if (dy !== 0) fijas.push({ val: valor(Q(dx, dy)), err: 'Pusiste lo que avanza entre lo que sube; es al revés.' + tail });
    else fijas.push({ val: txt('nt', 'No tiene pendiente'), err: 'La que no tiene pendiente es la vertical. Ésta no sube nada: es horizontal, m = 0.' + tail });
    if (dy !== 0) otras.push({ val: valor(neg(m)), err: 'Restaste en distinto orden arriba y abajo: si arriba empiezas con ' + Y2 + ', abajo empieza con ' + X2 + '.' + tail });
    if (x1 < 0 || y1 < 0) {
      var ex = x1 < 0 ? x2 + x1 : dx, ey = y1 < 0 ? y2 + y1 : dy;
      var cual = y1 < 0 ? difH(y2, y1) + ' = ' + num(dy) : difH(x2, x1) + ' = ' + num(dx);
      if (ex !== 0) otras.push({ val: valor(Q(ey, ex)), err: 'Restar un negativo es sumar: ' + cual + '.' + tail });
    }
    if (x1 + x2 !== 0) otras.push({ val: valor(Q(y1 + y2, x1 + x2)), err: 'Sumaste las coordenadas; la pendiente usa lo que sube y lo que avanza: se restan.' + tail });
    if (x2 !== 0) respaldo.push({ val: valor(Q(y2, x2)), err: 'Dividiste las coordenadas de un solo punto; la pendiente compara los dos.' + tail });
    if (x1 !== 0) respaldo.push({ val: valor(Q(y1, x1)), err: 'Dividiste las coordenadas de un solo punto; la pendiente compara los dos.' + tail });
    var correcta = valor(m);
    return armar(nombres(x1, y1, x2, y2), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Pendiente', ask: 'Su pendiente',
      pasos: ['Lo que sube entre lo que avanza, restando en el mismo orden arriba y abajo.',
        cuenta + ' = ' + negritas(rac(m)) + '.'],
      datos: { subtipo: 'dos', x1: x1, y1: y1, x2: x2, y2: y2, claves: [clavePar(x1, y1, x2, y2)], correcta: correcta.k }
    });
  }

  function armaComo(nivel) {
    var cat = sorteo([['sube', 1], ['baja', 1], ['horizontal', 0.55], ['vertical', 0.55]]);
    var lim = nivel === 1 ? 8 : 10, x1, y1, x2, y2, dx, dy, intento;
    for (intento = 0; intento < 300; intento++) {
      x1 = rint(-lim, lim); y1 = rint(-lim, lim);
      x2 = cat === 'vertical' ? x1 : rint(-lim, lim);
      y2 = cat === 'horizontal' ? y1 : rint(-lim, lim);
      dx = x2 - x1; dy = y2 - y1;
      if (cat === 'vertical' ? dy === 0 : dx === 0) continue;
      if (cat === 'horizontal' ? dx === 0 : dy === 0) continue;
      if (cat === 'sube' && dy * dx < 0) continue;
      if (cat === 'baja' && dy * dx > 0) continue;
      if (Math.abs(dy) > 9 || Math.abs(dx) > 9) continue;
      break;
    }
    var porque, m = dx !== 0 ? Q(dy, dx) : null;
    if (cat === 'vertical') porque = 'x no cambia: avanza 0, y no se puede dividir entre 0. ' + negritas('Es vertical') + ': no tiene pendiente.';
    else if (cat === 'horizontal') porque = 'y no cambia: m = ' + apilada('0', num(dx)) + ' = 0. ' + negritas('Es horizontal') + '.';
    else porque = 'm = ' + cocienteH(x1, y1, x2, y2) + ' = ' + rac(m) + ', ' + (m.n > 0 ? 'positiva: ' + negritas('sube') : 'negativa: ' + negritas('baja')) + '.';
    var plano = porque.replace(/<\/?b>/g, '');
    var OPC = { sube: txt('sube', 'Sube'), baja: txt('baja', 'Baja'), horizontal: txt('horizontal', 'Es horizontal'), vertical: txt('vertical', 'Es vertical') };
    var errs = {
      sube: cat === 'baja' ? 'Se lee de izquierda a derecha: el punto de más a la derecha está más abajo. ' + plano : 'Sube si la pendiente es positiva. ' + plano,
      baja: cat === 'sube' ? 'Se lee de izquierda a derecha: el punto de más a la derecha está más arriba. ' + plano : 'Baja si la pendiente es negativa. ' + plano,
      horizontal: cat === 'vertical' ? 'Horizontal es cuando y no cambia; aquí la que no cambia es x. ' + plano : 'Sería horizontal si y no cambiara. ' + plano,
      vertical: cat === 'horizontal' ? 'Vertical es cuando x no cambia; aquí la que no cambia es y. ' + plano : 'Sería vertical si x no cambiara. ' + plano
    };
    var otras = Object.keys(OPC).filter(function (c) { return c !== cat; }).map(function (c) { return { val: OPC[c], err: errs[c] }; });
    var correcta = OPC[cat];
    return armar(nombres(x1, y1, x2, y2), correcta, { otras: otras }, {
      tema: 'Pendiente', ask: 'La recta que pasa por ellos', texto: true, pasos: [porque],
      datos: { subtipo: 'como', x1: x1, y1: y1, x2: x2, y2: y2, claves: [clavePar(x1, y1, x2, y2)], correcta: correcta.k }
    });
  }

  var R3 = { k: 'r:1,3', h: techo(3), v: Math.sqrt(3) };
  function sobre(arriba, v, k) { return { k: k, h: apilada(arriba, '2'), v: v }; }

  function armaAngulo(nivel) {
    var fijas = [], otras = [], respaldo = [], correcta, pasos, enun, ask, datos;
    if (coin(0.4)) {
      var th = azar([45, 135, 60]);
      var tan = th === 45 ? '1' : th === 135 ? MIN + '1' : techo(3);
      var tail = ' m = tan ' + th + '° = ' + tan + '.';
      ask = 'Su pendiente';
      enun = 'Una recta con ángulo de inclinación de ' + th + '°';
      correcta = th === 45 ? valor(Q(1)) : th === 135 ? valor(Q(-1)) : R3;
      otras.push({ val: valor(Q(th)), err: 'El ángulo no es la pendiente: la pendiente es su tangente.' + tail });
      if (th === 45) {
        fijas.push({ val: valor(Q(-1)), err: 'Ésa es la de 135°: a 45° la recta sube.' + tail });
        otras.push({ val: sobre(techo(2), Math.SQRT2 / 2, 'r:s2/2'), err: 'Ése es el seno de 45°; la pendiente es la tangente.' + tail });
        otras.push({ val: valor(Q(0)), err: 'Pendiente 0 es la de una horizontal, a 0°.' + tail });
      } else if (th === 135) {
        fijas.push({ val: valor(Q(1)), err: 'A 135° la recta baja: su pendiente es negativa.' + tail });
        otras.push({ val: sobre(techo(2), Math.SQRT2 / 2, 'r:s2/2'), err: 'Ése es el seno de 135°; la pendiente es la tangente.' + tail });
        otras.push({ val: valor(Q(0)), err: 'Pendiente 0 es la de una horizontal, a 0°.' + tail });
      } else {
        fijas.push({ val: sobre(techo(3), Math.sqrt(3) / 2, 'r:s3/2'), err: 'Ése es el seno de 60°; la pendiente es la tangente.' + tail });
        otras.push({ val: valor(Q(1, 2)), err: 'Ése es el coseno de 60°; la pendiente es la tangente.' + tail });
        otras.push({ val: { k: 'r:-1,3', h: MIN + techo(3), v: -Math.sqrt(3) }, err: 'A 60° la recta sube: su pendiente es positiva.' + tail });
      }
      pasos = ['La pendiente es la tangente del ángulo de inclinación.', 'm = tan ' + th + '° = ' + negritas(tan) + '.'];
      datos = { subtipo: 'angulo-m', th: th, claves: [] };
    } else {
      var x1, y1, x2, y2, dx, s, intento;
      for (intento = 0; intento < 200; intento++) {
        dx = rint(1, 7) * signo(); s = signo();
        x1 = rint(-9, 9); y1 = rint(-9, 9); x2 = x1 + dx; y2 = y1 + s * dx;
        if (Math.abs(x2) > 10 || Math.abs(y2) > 10) continue;
        break;
      }
      var t = s > 0 ? 45 : 135;
      var tailT = ' m = ' + cocienteH(x1, y1, x2, y2) + ' = ' + (s > 0 ? '1' : MIN + '1') + ', y tan ' + t + '° = ' + (s > 0 ? '1' : MIN + '1') + '.';
      ask = 'Su ángulo de inclinación';
      enun = 'La recta que pasa por ' + nombres(x1, y1, x2, y2);
      correcta = txt('t' + t, t + '°');
      if (s > 0) {
        fijas.push({ val: txt('t135', '135°'), err: 'A 135° la recta baja; ésta sube.' + tailT });
        otras.push({ val: txt('t60', '60°'), err: 'tan 60° = ' + techo(3) + ', no 1.' + tailT });
      } else {
        fijas.push({ val: txt('t45', '45°'), err: 'A 45° la recta sube; ésta baja.' + tailT });
        otras.push({ val: txt('t-45', MIN + '45°'), err: 'El ángulo se mide desde el eje x positivo, de 0° a 180°: 180° ' + MIN + ' 45° = 135°.' + tailT });
      }
      otras.push({ val: txt('t90', '90°'), err: 'A 90° la recta es vertical y no tiene pendiente.' + tailT });
      respaldo.push({ val: txt('t0', '0°'), err: 'A 0° la recta es horizontal: su pendiente es 0.' + tailT });
      pasos = ['m = ' + cocienteH(x1, y1, x2, y2) + ' = ' + (s > 0 ? '1' : MIN + '1') + '.', 'tan ' + t + '° = ' + (s > 0 ? '1' : MIN + '1') + ': el ángulo es ' + negritas(t + '°') + '.'];
      datos = { subtipo: 'angulo-t', x1: x1, y1: y1, x2: x2, y2: y2, claves: [clavePar(x1, y1, x2, y2)] };
    }
    datos.correcta = correcta.k;
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Pendiente', ask: ask, texto: true, pasos: pasos, datos: datos
    });
  }

  /* ================= rct-ecuaciones ================= */
  function armaEcuaciones(nivel) {
    var tipo = sorteo(nivel === 1 ? [['pp', 1.2], ['dp', 1.2], ['gm', 0.7]]
      : nivel === 2 ? [['pp', 1], ['dp', 1], ['ga', 0.9], ['ag', 0.6]]
      : [['pp', 0.9], ['dp', 0.9], ['ga', 1], ['ag', 1]]);
    if (tipo === 'pp') return armaPuntoPendiente(nivel);
    if (tipo === 'dp') return armaDosPuntos(nivel);
    if (tipo === 'gm') return armaGeneralM(nivel);
    if (tipo === 'ga') return armaGeneralA(nivel);
    return armaAGeneral(nivel);
  }

  // Las falsas de «la recta que pasa por (x₁, y₁) con pendiente m»: el signo de x₁ o de y₁, no repartir y b = y₁.
  function falsasPorPunto(m, x1, y1, tail) {
    var l = [];
    l.push({ val: valRecta(m, suma(Q(y1), mul(m, Q(x1)))), err: 'Es x ' + MIN + ' ' + X1 + ': con ' + X1 + ' = ' + num(x1) + ', queda (x ' + MIN + ' ' + par(x1) + ').' + tail });
    if (y1 !== 0) l.push({ val: valRecta(m, resta(neg(Q(y1)), mul(m, Q(x1)))), err: 'Es y ' + MIN + ' ' + Y1 + ': con ' + Y1 + ' = ' + num(y1) + ', queda y ' + MIN + ' ' + par(y1) + '.' + tail });
    if (!(m.n === 1 && m.d === 1)) l.push({ val: valRecta(m, Q(y1 - x1)), err: 'La pendiente multiplica a todo el paréntesis: ' + coefPar(m) + '(x ' + MIN + ' ' + par(x1) + ') = ' + termX(m) + sigue(neg(mul(m, Q(x1)))) + '.' + tail });
    l.push({ val: valRecta(m, Q(y1)), err: Y1 + ' no es la ordenada al origen: la recta cruza el eje y en x = 0, y el punto tiene x = ' + num(x1) + '.' + tail });
    return l;
  }

  function armaPuntoPendiente(nivel) {
    var m, x1, y1, b, intento;
    for (intento = 0; intento < 300; intento++) {
      m = nivel === 1 ? Q(rint(1, 5) * signo()) : coin(nivel === 2 ? 0.6 : 0.7) ? fraccion(nivel === 2 ? 4 : 5) : Q(rint(1, 6) * signo());
      x1 = rint(-6, 6); y1 = rint(-8, 8);
      if (x1 === 0 || y1 === 0) continue;
      b = resta(Q(y1), mul(m, Q(x1)));
      if (nivel <= 2 && b.d !== 1) continue;
      if (b.d > 12 || Math.abs(real(b)) > 20) continue;
      break;
    }
    var ec = puntoPendiente(m, x1, y1);
    var tail = ' ' + ec + ', o sea ' + recta(m, b) + '.';
    var l = falsasPorPunto(m, x1, y1, tail);
    var correcta = valRecta(m, b);
    return armar('Pasa por ' + pto(x1, y1) + ', con m = ' + rac(m), correcta, { fijas: [l[0]], otras: l.slice(1),
      respaldo: [{ val: valRecta(neg(m), suma(Q(y1), mul(m, Q(x1)))), err: 'La pendiente es ' + rac(m) + ', no ' + rac(neg(m)) + '.' + tail }] }, {
      tema: 'Ecuaciones', ask: 'Su ecuación', texto: true,
      pasos: ['Punto y pendiente: ' + ec + '.', 'Reparte y despeja y: ' + repartida(m, x1, y1) + ', o sea ' + negritas(recta(m, b)) + '.'],
      datos: { subtipo: 'pp', x1: x1, y1: y1, m: claveQ(m), claves: [clavePt(x1, y1, m), claveRc(general(m, b))], correcta: correcta.k }
    });
  }

  function armaDosPuntos(nivel) {
    var x1, y1, x2, y2, dx, dy, m, b, intento;
    for (intento = 0; intento < 400; intento++) {
      x1 = rint(-8, 8); y1 = rint(-8, 8); x2 = rint(-8, 8); y2 = rint(-8, 8);
      dx = x2 - x1; dy = y2 - y1;
      if (dx === 0 || dy === 0 || x1 === 0) continue;
      m = Q(dy, dx);
      b = resta(Q(y1), mul(m, Q(x1)));
      if (nivel === 1 && (m.d !== 1 || Math.abs(m.n) > 5)) continue;
      if (nivel === 2 && (m.d > 4 || Math.abs(m.n) > 6 || b.d !== 1)) continue;
      if (nivel === 3 && (m.d > 6 || Math.abs(m.n) > 6 || b.d > 12)) continue;
      if (Math.abs(real(b)) > 20) continue;
      break;
    }
    var ec = puntoPendiente(m, x1, y1);
    var tail = ' m = ' + rac(m) + ' y ' + ec + ', o sea ' + recta(m, b) + '.';
    var fijas = [], otras = [], respaldo = [];
    var mv = Q(dx, dy);
    fijas.push({ val: valRecta(mv, resta(Q(y1), mul(mv, Q(x1)))), err: 'Volteaste la pendiente: es lo que sube entre lo que avanza.' + tail });
    otras.push({ val: valRecta(neg(m), resta(Q(y1), mul(neg(m), Q(x1)))), err: 'Restaste en distinto orden arriba y abajo: m = ' + rac(m) + '.' + tail });
    var l = falsasPorPunto(m, x1, y1, tail);
    otras.push(l[0]);
    otras.push(l[l.length - 1]);
    respaldo = l.slice(1, l.length - 1);
    var correcta = valRecta(m, b);
    return armar(nombres(x1, y1, x2, y2), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Ecuaciones', ask: 'La recta que pasa por',
      pasos: ['m = ' + cocienteH(x1, y1, x2, y2) + ' = ' + rac(m) + '.', 'Con A: ' + ec + ', o sea ' + negritas(recta(m, b)) + '.'],
      datos: { subtipo: 'dp', x1: x1, y1: y1, x2: x2, y2: y2, claves: [clavePar(x1, y1, x2, y2), claveRc(general(m, b))], correcta: correcta.k }
    });
  }

  // Ax + By + C = 0 al azar, sin factor común y con A positivo.
  function generalAzar(nivel, bEntera) {
    var A, B, C, intento;
    for (intento = 0; intento < 300; intento++) {
      A = rint(1, 6); B = rint(1, 6) * signo(); C = rint(-12, 12);
      if (gcd(gcd(A, B), C) !== 1 || A === Math.abs(B)) continue;
      if (Math.abs(B) === 1 && coin(0.7)) continue;
      if (bEntera && C % B !== 0) continue;
      break;
    }
    return [A, B, C];
  }
  // Despejar y: «−3y = −2x + 6».
  function despejeY(g) { return termY(g[1]) + ' = ' + termX(Q(-g[0])) + sigue(Q(-g[2])); }

  function armaGeneralM(nivel) {
    var g = generalAzar(nivel, false), A = g[0], B = g[1], C = g[2], m = Q(-A, B);
    var tail = ' ' + despejeY(g) + ', así que m = ' + rac(m) + '.';
    var fijas = [], otras = [], respaldo = [];
    fijas.push({ val: valor(Q(A)), err: 'La pendiente no es A: hay que despejar y.' + tail });
    otras.push({ val: valor(Q(A, B)), err: 'Al pasar ' + termX(Q(A)) + ' al otro lado, cambia de signo.' + tail });
    otras.push({ val: valor(Q(-B, A)), err: 'Volteaste: la pendiente es ' + MIN + 'A entre B.' + tail });
    if (C !== 0) respaldo.push({ val: valor(Q(-C, B)), err: 'Ésa es la ordenada al origen, no la pendiente.' + tail });
    respaldo.push({ val: valor(Q(B)), err: 'La pendiente no es B: hay que despejar y.' + tail });
    var correcta = valor(m);
    return armar(generalH(g), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Ecuaciones', ask: 'Su pendiente',
      pasos: ['Deja sola la y: ' + despejeY(g) + '.', (B === 1 ? 'Así que' : B === -1 ? 'Cambia los signos:' : 'Divide entre ' + num(B) + ':') +
        ' m = ' + negritas(rac(m)) + '.'],
      datos: { subtipo: 'gm', A: A, B: B, C: C, claves: [claveRc(normal(A, B, C))], correcta: correcta.k }
    });
  }

  function armaGeneralA(nivel) {
    var g = generalAzar(nivel, nivel === 2), A = g[0], B = g[1], C = g[2], m = Q(-A, B), b = Q(-C, B);
    var tail = ' ' + despejeY(g) + ', así que ' + recta(m, b) + '.';
    var fijas = [], otras = [], respaldo = [];
    fijas.push({ val: valRecta(Q(A, B), b), err: 'Al pasar ' + termX(Q(A)) + ' al otro lado, cambia de signo.' + tail });
    if (C !== 0) otras.push({ val: valRecta(m, Q(C, B)), err: 'Al pasar el ' + num(C) + ' al otro lado, cambia de signo.' + tail });
    if (Math.abs(B) !== 1) otras.push({ val: valRecta(Q(-A), Q(-C)), err: 'Falta dividir todo entre ' + num(B) + '.' + tail });
    otras.push({ val: valRecta(Q(A), Q(C)), err: 'La pendiente no es A: hay que despejar y.' + tail });
    respaldo.push({ val: valRecta(Q(-B, A), b), err: 'Volteaste la pendiente: es ' + MIN + 'A entre B.' + tail });
    var correcta = valRecta(m, b);
    var ultimo = Math.abs(B) === 1 ? (B === -1 ? 'Cambia los signos: ' : '') : 'Divide todo entre ' + num(B) + ': ';
    return armar(generalH(g), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Ecuaciones', ask: 'En la forma de pendiente y ordenada',
      pasos: ['Deja sola la y: ' + despejeY(g) + '.', ultimo + negritas(recta(m, b)) + '.'],
      datos: { subtipo: 'ga', A: A, B: B, C: C, claves: [claveRc(normal(A, B, C))], correcta: correcta.k }
    });
  }

  function armaAGeneral(nivel) {
    var m, b, L, g, intento;
    for (intento = 0; intento < 300; intento++) {
      m = fraccion(5);
      b = nivel === 2 || coin(0.5) ? Q(rint(-9, 9)) : fraccion(4);
      if (b.n === 0) continue;
      L = lcm(m.d, b.d);
      g = general(m, b);
      if (Math.abs(g[2]) > 40) continue;
      break;
    }
    var mL = mul(m, Q(L)).n, bL = mul(b, Q(L)).n;
    var tail = ' Por ' + L + ': ' + termY(L) + ' = ' + termX(Q(mL)) + sigue(Q(bL)) + ', así que ' + generalH(g) + '.';
    var fijas = [], otras = [], respaldo = [];
    if (b.d === 1) fijas.push({ val: valGeneral(normal(mL, -L, b.n)), err: 'Multiplica todos los términos por ' + L + ', también el ' + rac(b) + '.' + tail });
    var regla = ': el término que cambia de lado cambia de signo, y el que se queda conserva el suyo.';
    otras.push({ val: valGeneral(normal(mL, L, bL)), err: 'Quedó al revés el signo de la y' + regla + tail });
    otras.push({ val: valGeneral(normal(mL, -L, -bL)), err: 'Quedó al revés el signo del ' + Math.abs(bL) + regla + tail });
    otras.push({ val: valGeneral(normal(-mL, -L, bL)), err: 'Quedó al revés el signo de la x' + regla + tail });
    respaldo.push({ val: valGeneral(normal(m.n, -m.d, b.n)), err: 'Multiplica todos los términos por ' + L + '.' + tail });
    var correcta = valGeneral(g);
    return armar(recta(m, b), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Ecuaciones', ask: 'En la forma general',
      pasos: ['Multiplica todo por ' + L + ': ' + termY(L) + ' = ' + termX(Q(mL)) + sigue(Q(bL)) + '.',
        'Pasa todo a un lado, con la x positiva: ' + negritas(generalH(g)) + '.'],
      datos: { subtipo: 'ag', m: claveQ(m), b: claveQ(b), claves: [claveRc(g)], correcta: correcta.k }
    });
  }

  /* ================= rct-paralelas ================= */
  function armaParalelas(nivel) {
    var tipo = sorteo(nivel === 1 ? [['perp', 1.3], ['par', 0.8], ['clasifica', 1.2]]
      : nivel === 2 ? [['perp', 1], ['par', 0.4], ['clasifica', 1.1], ['punto', 1.4]]
      : [['perp', 0.9], ['par', 0.4], ['clasifica', 1.1], ['punto', 1.6]]);
    if (tipo === 'clasifica') return armaClasifica(nivel);
    if (tipo === 'punto') return armaPorPunto(nivel);
    var m = pendienteAzar(nivel), b = Q(rint(-9, 9)), gen = nivel === 3 && coin(0.5), g = general(m, b);
    var dada = gen ? generalH(g) : recta(m, b), perp = neg(inv(m)), esPerp = tipo === 'perp';
    var lee = gen ? 'Despejada, ' + recta(m, b) + ': ' : '';
    var fijas = [], otras = [], respaldo = [], tail, correcta, pasos;
    if (esPerp) {
      tail = ' ' + lee + 'm = ' + rac(m) + '; su perpendicular, ' + rac(perp) + ', porque ' + rac(m) + ' · ' + parQ(perp) + ' = ' + MIN + '1.';
      correcta = valor(perp);
      fijas.push({ val: valor(neg(m)), err: 'Sólo le cambiaste el signo; también se voltea.' + tail });
      otras.push({ val: valor(inv(m)), err: 'Sólo la volteaste; también cambia de signo.' + tail });
      otras.push({ val: valor(m), err: 'Ésa es la de una paralela.' + tail });
      if (gen) otras.push({ val: valor(neg(inv(Q(g[0])))), err: 'La pendiente de la recta no es A: hay que despejar y.' + tail });
      respaldo.push({ val: valor(Q(-1)), err: MIN + '1 es lo que da el producto de las dos pendientes, no la pendiente.' + tail });
      pasos = [lee + 'm = ' + rac(m) + '.', 'La inversa, con el signo contrario: ' + negritas(rac(perp)) + '.'];
    } else {
      tail = ' ' + lee + 'm = ' + rac(m) + ', y una paralela tiene la misma.';
      correcta = valor(m);
      fijas.push({ val: valor(perp), err: 'Ésa es la de una perpendicular; las paralelas tienen la misma pendiente.' + tail });
      otras.push({ val: valor(neg(m)), err: 'Las paralelas tienen la misma pendiente, con su mismo signo.' + tail });
      if (!gen && b.n !== 0) otras.push({ val: valor(b), err: 'Ésa es la ordenada al origen; la pendiente es el número que acompaña a la x.' + tail });
      if (gen) otras.push({ val: valor(Q(g[0])), err: 'La pendiente no es A: hay que despejar y.' + tail });
      respaldo.push({ val: valor(inv(m)), err: 'Las paralelas tienen la misma pendiente; no se voltea.' + tail });
      pasos = [lee + 'm = ' + rac(m) + '.', 'Una paralela tiene la misma: ' + negritas(rac(m)) + '.'];
    }
    return armar(dada, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Paralelas y perpendiculares', ask: esPerp ? 'La pendiente de su perpendicular' : 'La pendiente de su paralela', pasos: pasos,
      datos: { subtipo: tipo, m: claveQ(m), b: claveQ(b), gen: gen, claves: [claveRc(g)].concat(esPerp ? [clavePe(m)] : []), correcta: correcta.k }
    });
  }

  function armaClasifica(nivel) {
    var caso = sorteo([['par', 1], ['perp', 1.2], ['ni', 1.1]].concat(nivel === 3 ? [['misma', 0.35]] : []));
    var m1 = pendienteAzar(nivel), b1 = Q(rint(-9, 9)), m2, b2, como = '';
    if (caso === 'par') { m2 = m1; do { b2 = Q(rint(-9, 9)); } while (igual(b1, b2)); }
    else if (caso === 'perp') { m2 = neg(inv(m1)); b2 = Q(rint(-9, 9)); }
    else if (caso === 'misma') { m2 = m1; b2 = b1; }
    else { como = coin() ? 'signo' : 'voltea'; m2 = como === 'signo' ? neg(m1) : inv(m1); b2 = Q(rint(-9, 9)); }
    var gen = nivel === 3 && (caso === 'misma' || coin(0.5));
    var e1 = recta(m1, b1), e2 = gen ? generalH(general(m2, b2)) : recta(m2, b2);
    if (coin()) { var t = m1; m1 = m2; m2 = t; t = b1; b1 = b2; b2 = t; t = e1; e1 = e2; e2 = t; }
    var pm = sub('m', 1) + ' = ' + rac(m1) + ' y ' + sub('m', 2) + ' = ' + rac(m2);
    var porque = {
      par: pm + ': la misma pendiente, y cruzan el eje y en distinto lugar. Son ' + negritas('paralelas') + '.',
      perp: pm + ', y ' + parQ(m1) + ' · ' + parQ(m2) + ' = ' + MIN + '1. Son ' + negritas('perpendiculares') + '.',
      ni: pm + ': no son iguales, y ' + parQ(m1) + ' · ' + parQ(m2) + ' = ' + rac(mul(m1, m2)) + ', no ' + MIN + '1. ' + negritas('Ni una ni otra') + '.',
      misma: pm + ', y las dos cruzan el eje y en ' + rac(b1) + ': es ' + negritas('la misma recta') + '.'
    }[caso];
    var plano = porque.replace(/<\/?b>/g, '');
    var errs = {
      par: caso === 'perp' ? 'Las paralelas tienen la misma pendiente. ' : caso === 'misma' ? 'Las paralelas no se tocan, y éstas cruzan el eje y en el mismo punto. '
        : como === 'signo' ? 'Tienen el mismo número con distinto signo: no es la misma pendiente. ' : 'Una pendiente es la otra volteada, no la misma. ',
      perp: caso === 'ni' ? (como === 'signo' ? 'Sólo cambia el signo; para ser perpendiculares, también se voltea. ' : 'Sólo se voltea; para ser perpendiculares, también cambia el signo. ')
        : 'Para ser perpendiculares, el producto de las pendientes debe dar ' + MIN + '1. ',
      ni: caso === 'perp' ? 'Multiplica las pendientes: dan ' + MIN + '1. ' : 'Tienen la misma pendiente. ',
      misma: caso === 'par' ? 'Tienen la misma pendiente, pero cruzan el eje y en distinto lugar. ' : 'Tienen distinta pendiente. '
    };
    var OPC = { par: txt('par', 'Paralelas'), perp: txt('perp', 'Perpendiculares'), ni: txt('ni', 'Ni paralelas ni perpendiculares'), misma: txt('misma', 'La misma recta') };
    var otras = Object.keys(OPC).filter(function (c) { return c !== caso; }).map(function (c) { return { val: OPC[c], err: errs[c] + plano }; });
    var correcta = OPC[caso];
    var pasos = [(gen ? 'Despeja y en la forma general para leer su pendiente. ' : '') + 'Compara las pendientes.', porque];
    return armar(e1 + '<br>' + e2, correcta, { otras: otras }, {
      tema: 'Paralelas y perpendiculares', ask: 'Las dos rectas son', texto: true, pasos: pasos,
      datos: { subtipo: 'clasifica', m1: claveQ(m1), b1: claveQ(b1), m2: claveQ(m2), b2: claveQ(b2), gen: gen,
        claves: [claveRc(general(m1, b1)), claveRc(general(m2, b2))], correcta: correcta.k }
    });
  }

  function armaPorPunto(nivel) {
    var esPerp = coin(0.55), m0, b0, m, x1, y1, b, intento;
    for (intento = 0; intento < 300; intento++) {
      m0 = pendienteAzar(nivel); b0 = Q(rint(-8, 8));
      m = esPerp ? neg(inv(m0)) : m0;
      x1 = rint(-6, 6); y1 = rint(-8, 8);
      if (x1 === 0) continue;
      b = resta(Q(y1), mul(m, Q(x1)));
      if (nivel <= 2 && b.d !== 1) continue;
      if (b.d > 6 || Math.abs(real(b)) > 15) continue;
      if (igual(b, b0)) continue;     // el punto está en la recta dada, o la nueva cruza el eje y donde ella
      break;
    }
    var gen = nivel === 3 && coin(0.4);
    var dada = gen ? generalH(general(m0, b0)) : recta(m0, b0);
    var nombre = esPerp ? 'perpendicular' : 'paralela';
    var ec = puntoPendiente(m, x1, y1);
    var tail = ' m = ' + rac(m) + ' y ' + ec + ', o sea ' + recta(m, b) + '.';
    var fijas = [], otras = [], respaldo = [];
    var mo = esPerp ? m0 : neg(inv(m0));
    fijas.push({ val: valRecta(mo, resta(Q(y1), mul(mo, Q(x1)))), err: 'Ésa es la ' + (esPerp ? 'paralela' : 'perpendicular') + '.' + tail });
    if (esPerp) {
      otras.push({ val: valRecta(neg(m0), resta(Q(y1), mul(neg(m0), Q(x1)))), err: 'Sólo cambiaste el signo de la pendiente; también se voltea.' + tail });
      otras.push({ val: valRecta(inv(m0), resta(Q(y1), mul(inv(m0), Q(x1)))), err: 'Sólo volteaste la pendiente; también cambia de signo.' + tail });
    }
    otras.push({ val: valRecta(m, b0), err: (esPerp ? 'Ésa cruza el eje y donde la recta dada, ' : 'Ésa es la misma recta dada, ') + 'pero no pasa por ' + pto(x1, y1) + '.' + tail });
    otras.push({ val: valRecta(m, suma(Q(y1), mul(m, Q(x1)))), err: 'Es x ' + MIN + ' ' + X1 + ': con ' + X1 + ' = ' + num(x1) + ', queda (x ' + MIN + ' ' + par(x1) + ').' + tail });
    respaldo.push({ val: valRecta(m, Q(y1)), err: Y1 + ' no es la ordenada al origen: la recta cruza el eje y en x = 0.' + tail });
    var correcta = valRecta(m, b);
    var lee = gen ? 'Despejada, ' + recta(m0, b0) + '. ' : '';
    return armar('La ' + nombre + ' a ' + dada + ' que pasa por ' + pto(x1, y1), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Paralelas y perpendiculares', ask: 'Su ecuación', texto: true,
      pasos: [lee + 'La ' + nombre + ': m = ' + rac(m) + (esPerp ? ', la inversa de ' + rac(m0) + ' con el signo contrario.' : ', la misma.'),
        ec + ', o sea ' + negritas(recta(m, b)) + '.'],
      datos: { subtipo: 'punto', rel: esPerp ? 'perp' : 'par', m0: claveQ(m0), b0: claveQ(b0), x1: x1, y1: y1, gen: gen,
        claves: [claveRc(general(m0, b0)), clavePt(x1, y1, m), claveRc(general(m, b))], correcta: correcta.k }
    });
  }

  M.GENERADORES['rct-distancia'] = sinRepetir(armaDistancia);
  M.GENERADORES['rct-pendiente'] = sinRepetir(armaPendiente);
  M.GENERADORES['rct-ecuaciones'] = sinRepetir(armaEcuaciones);
  M.GENERADORES['rct-paralelas'] = sinRepetir(armaParalelas);
})();
