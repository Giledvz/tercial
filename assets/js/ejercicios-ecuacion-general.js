/*
 * ejercicios-ecuacion-general.js — generadores de la semana 24 (Matemáticas): la ecuación general de segundo grado,
 * Ax² + Bxy + Cy² + Dx + Ey + F = 0, para la práctica sin fin y el reto. Las cónicas como cortes de un cono, qué cónica
 * es con el criterio B² − 4AC (con y sin término xy), la traslación de ejes (el centro o el vértice al completar el
 * cuadrado, la ecuación en los ejes nuevos y el regreso a la forma general) y la forma general desde los datos de una
 * cónica (con B = 0).
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cuatro
 * generadores, con tres niveles cada uno. Todo sale exacto y sin calculadora: en la forma general, coeficientes enteros
 * de −20 a 20, sin factor común y con el primer término positivo (A positivo cuando hay x²); centros y vértices enteros;
 * en el criterio, A y C de −9 a 9 y B de −12 a 12. Las formas generales se escriben como en La circunferencia, La
 * parábola, La elipse y La hipérbola: x², xy, y², x, y y el número solo, sin los términos que valen 0. Las ecuaciones con
 * término xy sólo se clasifican: girar los ejes para quitarlo no es de este temario. Cada ecuación que se clasifica es
 * una cónica de verdad: no se parte en rectas ni se queda sin puntos.
 *
 *   eg-cortes      (de concepto: pocas versiones, no cuenta para el mínimo de enunciados distintos) qué curva sale al
 *                  cortar el cono con un plano horizontal, menos inclinado que el lado, paralelo al lado, más inclinado que el lado o por
 *                  el vértice; qué dice el signo de B² − 4AC; A = C sin término xy; xy = k; qué le hace el término xy;
 *                  los ejes de la traslación; y qué queda si al completar el cuadrado a la derecha sale 0 o un negativo.
 *                  Los errores: confundir los cortes, ver dos parábolas en las dos ramas de una hipérbola, leer al revés
 *                  el signo del criterio, tomar una elipse girada por circunferencia, ver una recta en xy = k, creer que
 *                  el término xy mueve la cónica o que los ejes nuevos giran, el origen en (−h, −k), y ver una elipse
 *                  donde sólo queda un punto o ningún punto.
 *   eg-cual        qué cónica es: sin término xy en el nivel 1 (circunferencia, elipse, parábola o hipérbola), con xy
 *                  en el 2 y el 3 (A y C hasta 5 y B hasta 6 en el 2; hasta 9 y 12 en el 3). Cada opción dice la cónica
 *                  y lo que vale B² − 4AC. Los errores: leer al revés el signo, el signo de −4AC con un negativo,
 *                  olvidar el término xy, no elevar B al cuadrado, tomar por circunferencia una elipse con xy y A = C,
 *                  tomar por elipse una circunferencia, tomar el número de y (o de x) como C (o A) cuando falta el
 *                  cuadrado, usar F en lugar de C (B² − 4AF), el discriminante de Ax² + Dx + F, y ver elipse o
 *                  hipérbola con 0.
 *   eg-traslacion  la traslación de ejes con B = 0: el centro (circunferencia, elipse, hipérbola) o el vértice
 *                  (parábola) al completar el cuadrado; la ecuación en los ejes nuevos (4x'² + 9y'² = 36, x'² = 8y');
 *                  de los ejes nuevos y el nuevo origen a la forma general; y (niveles 2 y 3) lo que queda a la derecha
 *                  al completar y qué es: una elipse o una circunferencia, sólo un punto o ningún punto. Nivel 1: factor
 *                  1; nivel 2: elipses e hipérbolas con factor; nivel 3: también hipérbolas verticales (a la derecha
 *                  queda un negativo) y parábolas con factor. Los errores: el centro con el signo del paréntesis, sin
 *                  sacar el factor o sin la mitad, las coordenadas al revés; el vértice sin sacar el factor; del otro
 *                  lado sumar sin el factor, olvidar un cuadrado, no cambiar el signo del número solo, sumar el factor
 *                  negativo con su signo cambiado, sumar la mitad sin elevarla; en la parábola, el signo al pasar el
 *                  término de primer grado, trasladar sólo una letra o cambiar la letra que va al cuadrado; de regreso,
 *                  x' = x + h, olvidar el doble producto, no multiplicar por el factor, no cambiar el signo de lo de la
 *                  derecha, que el factor negativo sólo le cambie el signo al cuadrado y no repartir el número de afuera.
 *   eg-general     la forma general desde los datos: la circunferencia con su centro y su radio (o, en el nivel 3, con
 *                  un diámetro); la parábola con su vértice y su foco (o su directriz, en el 3); la elipse con su
 *                  centro y sus ejes, y la hipérbola con su centro y sus ejes transverso y conjugado (niveles 2 y 3;
 *                  verticales en el 3). Los errores: el centro con el signo cambiado, olvidar el doble producto o su
 *                  2, el radio sin elevar o el diámetro como radio, el centro en un extremo del diámetro, p en lugar
 *                  de 4p, el foco del otro lado, el foco como vértice, los ejes enteros como semiejes, a y b al revés,
 *                  no multiplicar el 1 o los números de los binomios por su factor, no cambiar el signo al pasar, el
 *                  factor negativo que no cambia todo su paréntesis y el + de la elipse en la hipérbola.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una correcta,
 * y cada falsa es un error real con su explicación. Cada val trae { k, h }: la clave para comparar y lo que se ve.
 * meta.datos guarda los números del ejercicio y sus claves. Ninguno repite un ejemplo de la lección (EN_LA_LECCION) ni
 * un ejercicio de la tarea (EN_LA_TAREA). En el nivel 2, el del reto, cada pregunta cabe en el reto: la pregunta y el
 * enunciado juntos, hasta 120 caracteres; cada opción, hasta 45; y los pasos, el «porque», hasta 170.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NBSP = ' ';           // el signo y su término, «= 0» y «B² − 4AC» no se parten
  var IGUAL = NBSP + '=' + NBSP;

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
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }

  /* ---------- Escritura ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function cuad(s) { return s + '<sup>2</sup>'; }
  function fr(n, d) { return d === 1 ? n : '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function negritas(s) { return '<b>' + s + '</b>'; }
  var XP = 'x\'', YP = 'y\'';
  var LETRAS = [cuad('x'), 'xy', cuad('y'), 'x', 'y', ''];
  var CRITERIO = 'B<sup>2</sup>' + NBSP + MIN + NBSP + '4AC';
  // El primer término de una suma («4x²», «−6x», «25») y los que la siguen, con su signo pegado («+ 16x», «− 11»).
  function primero(c, v) { var a = Math.abs(c); return (c < 0 ? MIN : '') + (v && a === 1 ? '' : a) + (v || ''); }
  function sigue(c, v) {
    if (!c) return '';
    var a = Math.abs(c);
    return ' ' + (c < 0 ? MIN : '+') + NBSP + (v && a === 1 ? '' : a) + (v || '');
  }
  function suma(co, letras) {
    var out = '';
    for (var i = 0; i < co.length; i++) if (co[i]) out += out ? sigue(co[i], letras[i]) : primero(co[i], letras[i]);
    return out || '0';
  }
  // La forma general: Ax² + Bxy + Cy² + Dx + Ey + F = 0, sin los términos que valen 0.
  function general(g) { return suma(g, LETRAS) + IGUAL + '0'; }
  // «x − 2», «y + 1» o sólo «x»; entre paréntesis, «(x − 2)».
  function resta(v, h) { return h === 0 ? v : v + NBSP + (h > 0 ? MIN : '+') + NBSP + Math.abs(h); }
  function binomio(v, h) { return h === 0 ? v : '(' + resta(v, h) + ')'; }
  // Un binomio con su factor: «−5(x − 2)»; con 1, sin el 1: «x − 2» y «−(x − 2)».
  function conFactor(n, b) { return n === 1 ? b.replace(/^\((.*)\)$/, '$1') : n === -1 ? MIN + b : num(n) + b; }
  // Un cuadrado con su factor: «4(x + 2)²», «(y − 1)²», «9y²».
  function cuadrado(A, v, h) { var a = Math.abs(A); return (A < 0 ? MIN : '') + (a === 1 ? '' : a) + cuad(binomio(v, h)); }
  // Como queda al completar: «4(x + 2)² + 9(y − 1)² = 36», «9(x − 1)² − 4(y + 2)² = 36».
  function completada(A, C, h, k, R) {
    return cuadrado(A, 'x', h) + ' ' + (C < 0 ? MIN : '+') + NBSP + cuadrado(Math.abs(C), 'y', k) + IGUAL + num(R);
  }
  // Un grupo con su factor afuera: «4(x² + 4x)», «x² − 6x», «9y²» si no tiene término de primer grado.
  function grupo(A, v, b) {
    if (!b) return cuadrado(A, v, 0);
    var adentro = cuad(v) + sigue(b, v), a = Math.abs(A);
    return (A < 0 ? MIN : '') + (a === 1 ? adentro : a + '(' + adentro + ')');
  }
  // Agrupada, con el número solo del otro lado: «4(x² + 4x) + 9(y² − 2y) = 11».
  function agrupada(c) {
    var gx = grupo(c.A, 'x', -2 * c.h), gy = grupo(Math.abs(c.C), 'y', -2 * c.k);
    return gx + ' ' + (c.C < 0 ? MIN : '+') + NBSP + gy + IGUAL + num(-c.F);
  }
  // El factor afuera: «4x² + 16x = 4(x² + 4x)», «−4y² + 16y = −4(y² − 4y)».
  function factorizado(A, v, b) { return primero(A, cuad(v)) + sigue(A * b, v) + IGUAL + grupo(A, v, b); }
  // En los ejes nuevos: «4x'² + 9y'² = 36».
  function enNuevos(A, C, R) { return primero(A, cuad(XP)) + sigue(C, cuad(YP)) + IGUAL + num(R); }
  function pto(L, x, y) { return L + '(' + num(x) + ', ' + num(y) + ')'; }
  // La parábola { eje: 'v' (abre arriba o abajo) o 'h', m, n, h, k }: m(x − h)² = n(y − k) o m(y − k)² = n(x − h).
  function parCompletada(p) {
    var izq = p.eje === 'v' ? cuadrado(p.m, 'x', p.h) : cuadrado(p.m, 'y', p.k);
    var lin = p.eje === 'v' ? binomio('y', p.k) : binomio('x', p.h), a = Math.abs(p.n);
    var der = a === 1 ? (p.n < 0 ? MIN + lin : lin.replace(/^\((.*)\)$/, '$1')) : num(p.n) + lin;
    return izq + IGUAL + der;
  }
  function parNuevos(p) {
    return p.eje === 'v' ? primero(p.m, cuad(XP)) + IGUAL + primero(p.n, YP) : primero(p.m, cuad(YP)) + IGUAL + primero(p.n, XP);
  }
  function parGeneral(p) {
    return p.eje === 'v' ? [p.m, 0, 0, -2 * p.m * p.h, -p.n, p.m * p.h * p.h + p.n * p.k]
      : [0, 0, p.m, -p.n, -2 * p.m * p.k, p.m * p.k * p.k + p.n * p.h];
  }

  /* ---------- Las cónicas ---------- */
  // Sin factor común y con el primer término positivo: así se escribe la forma general (null si todo es 0).
  function normaliza(g) {
    var d = 0, s = 0, i;
    for (i = 0; i < 6; i++) { d = mcd(d, g[i]); if (!s && g[i]) s = g[i] < 0 ? -1 : 1; }
    if (!d) return null;
    return g.map(function (v) { return (s * v / d) || 0; });
  }
  function enRango(g, lim) { for (var i = 0; i < 6; i++) if (Math.abs(g[i]) > (lim || 20)) return false; return true; }
  // A(x − h)² + C(y − k)² = R, desarrollada e igualada a 0.
  function centrada(A, C, h, k, R) { return [A, 0, C, -2 * A * h, -2 * C * k, A * h * h + C * k * k - R]; }
  // El determinante de la matriz de la cónica, por 8: si vale 0, la ecuación se parte en rectas (o en un punto).
  function det3(g) {
    var A = g[0], B = g[1], C = g[2], D = g[3], E = g[4], F = g[5];
    return 2 * A * (4 * C * F - E * E) - B * (2 * B * F - E * D) + D * (B * E - 2 * C * D);
  }
  // Qué cónica es de verdad: 'circ', 'elip', 'para' o 'hip'; null si se parte en rectas, es un punto o no tiene puntos.
  function tipoDe(g) {
    var A = g[0], B = g[1], C = g[2], dl = B * B - 4 * A * C, dt = det3(g);
    if (dt === 0) return null;
    if (dl < 0) return (A + C) * dt < 0 ? (B === 0 && A === C ? 'circ' : 'elip') : null;
    return dl === 0 ? 'para' : 'hip';
  }

  /* ---------- Respuestas: { k: clave para comparar, h: lo que se ve } ---------- */
  // Una ecuación lleva la clase eg-ecu, y la forma general, además, eg-ecu--general: en el reto de la tele
  // (ecuacion-general.css) las generales van en una sola columna, porque dos por renglón se parten.
  function vGen(g) {
    var n = normaliza(g);
    return n ? { k: 'g:' + n.join(','), h: '<span class="eg-ecu eg-ecu--general">' + general(n) + '</span>' } : null;
  }
  function vEcu(h, k) { return { k: k, h: '<span class="eg-ecu">' + h + '</span>' }; }
  // La forma general en el enunciado, con la misma clase.
  function ecuGen(g) { return '<span class="eg-ecu eg-ecu--general">' + general(g) + '</span>'; }
  function vPto(L, x, y) { return { k: 'p:' + x + ',' + y, h: pto(L, x, y) }; }
  function vTxt(h, k) { return { k: 't:' + (k || h), h: h }; }
  var NOMBRE = { circ: 'Circunferencia', elip: 'Elipse', para: 'Parábola', hip: 'Hipérbola' };
  // La cónica y lo que vale el criterio: «Hipérbola: B² − 4AC = 16».
  function vCual(tipo, v) { return { k: 'c:' + tipo + ':' + v, h: NOMBRE[tipo] + ': ' + CRITERIO + IGUAL + num(v) }; }

  /* ---------- Lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve matematicas/ecuacion-general.html: la escena de los ejes que se mueven
     (4x² + 9y² + 16x − 18y − 11 = 0, con centro (−2, 1): 4x'² + 9y'² = 36); en las reglas, xy = 4, la parábola
     x² − 4x + 2y + 10 = 0 (vértice (2, −3): x'² = −2y'), el regreso de x'² − 4y'² = 4 con O'(1, −2)
     (x² − 4y² − 2x − 16y − 19 = 0) y la que sólo tiene un punto, x² + 4y² + 2x − 8y + 5 = 0 (la de + 6 no tiene
     ninguno); en las trampas, x² + xy + y² − 3 = 0; y los dos ejemplos: x² + y² + 4x − 10y + 13 = 0,
     3x² + 2xy + 3y² − 8 = 0, x² + 6xy + 9y² − 2x + 5y = 0 y 4x² − y² + 8x + 2y − 1 = 0 (qué cónica es cada una) y
     9x² − 4y² + 18x + 16y − 43 = 0 (la traslación, con centro (−1, 2): 9x'² − 4y'² = 36). La escena del cono no trae
     ecuaciones. Las reglas también escriben 2x² + 2y² − 4x − 6 = 0 (como x² + y² − 2x − 3 = 0) y clasifican
     x² − 9y² + 4x − 5 = 0; las trampas, x² + 4y² = −4.
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-ecuacion-general.html): sus 108.
     Cómo se arma la clave (las dos listas usan la misma):
       'g:A,B,C,D,E,F'  una cónica, por los seis números de su forma general tal como se escribe: sin factor común, con
                        el primer término positivo y con 0 en los que no están; números enteros, con el guion de
                        teclado como signo menos y sin espacios. Cuenta, se pida lo que se pida y venga como venga:
                        qué cónica es, su centro o su vértice, su ecuación en los ejes nuevos, lo que queda a la derecha,
                        su forma general desde los ejes nuevos o desde sus datos (su centro y su radio, su vértice y su
                        foco o su directriz, sus ejes). Para sacarla, pásala primero a la forma general.
                        4x² + 9y² + 16x − 18y − 11 = 0 → 'g:4,0,9,16,-18,-11'; xy = 4 → 'g:0,1,0,0,0,-4';
                        x'² = −2y' con el vértice en (2, −3) → (x − 2)² = −2(y + 3) → 'g:1,0,0,-4,2,10'; la
                        circunferencia de centro (3, −1) y radio 2 → x² + y² − 6x + 2y + 6 = 0 → 'g:1,0,1,-6,2,6'.
       'texto:corte'    las preguntas de concepto de eg-cortes, una por idea: 'texto:horizontal', 'texto:inclinado'
                        (menos que el lado), 'texto:paralelo', 'texto:empinado' (más inclinado que el lado),
                        'texto:vertice' (los cortes del cono); 'texto:negativo',
                        'texto:cero', 'texto:positivo' (el signo de B² − 4AC); 'texto:ac' (A = C sin xy);
                        'texto:giro' (el término xy); 'texto:traslacion' (los ejes nuevos); 'texto:derecha-cero' y
                        'texto:derecha-negativo' (lo que queda a la derecha). xy = k va con su forma general.
     Cada ejercicio lleva su clave: basta que esté en una lista para que no salga. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la escena de los ejes
    'g:4,0,9,16,-18,-11',
    // las reglas: el orden (2x² + 2y² − 4x − 6 = 0), la hipérbola sin xy, xy = 4, la parábola con su vértice, el
    // regreso, la de un punto y la de ninguno
    'g:1,0,1,-2,0,-3', 'g:1,0,-9,4,0,-5', 'g:0,1,0,0,0,-4', 'g:1,0,0,-4,2,10', 'g:1,0,-4,-2,-16,-19', 'g:1,0,4,2,-8,5',
    'g:1,0,4,2,-8,6',
    // las trampas: la elipse girada con A = C y la que no tiene puntos (x² + 4y² = −4)
    'g:1,1,1,0,0,-3', 'g:1,0,4,0,0,4',
    // ejemplo 1 (las cuatro) y ejemplo 2
    'g:1,0,1,4,-10,13', 'g:3,2,3,0,0,-8', 'g:1,6,9,-2,5,0', 'g:4,0,-1,8,2,-1', 'g:9,0,-4,18,16,-43'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-ecuacion-general.html): sus 108 claves
    'g:0,0,1,-12,2,13', 'g:0,0,1,-14,6,9', 'g:0,0,1,-8,4,12', 'g:0,0,1,12,6,-15', 'g:0,0,1,6,-8,4',
    'g:0,0,1,8,-6,-15', 'g:0,0,2,19,8,-11', 'g:0,0,3,-4,6,-1', 'g:0,0,3,1,12,18', 'g:0,1,0,-1,2,-5',
    'g:0,1,0,0,0,-15', 'g:0,1,0,0,0,-16', 'g:0,1,0,3,-2,0', 'g:0,2,-1,-3,0,5', 'g:0,3,1,-4,0,1', 'g:1,-1,1,0,0,-7',
    'g:1,-2,1,-4,0,-8', 'g:1,-2,1,-8,-8,0', 'g:1,-6,3,0,0,-4', 'g:1,0,-1,-10,6,12', 'g:1,0,-1,-14,-10,10',
    'g:1,0,-1,-6,2,-8', 'g:1,0,-1,-8,4,3', 'g:1,0,-1,8,2,6', 'g:1,0,-4,-4,8,16', 'g:1,0,-4,-6,16,-16',
    'g:1,0,-4,0,16,0', 'g:1,0,-4,6,8,-11', 'g:1,0,-4,8,16,16', 'g:1,0,0,-20,20,0', 'g:1,0,0,-4,-12,-8',
    'g:1,0,0,-6,18,-9', 'g:1,0,0,10,13,-1', 'g:1,0,0,6,-4,17', 'g:1,0,0,6,-8,17', 'g:1,0,0,8,8,-16',
    'g:1,0,1,-12,-14,4', 'g:1,0,1,-14,2,14', 'g:1,0,1,-2,6,0', 'g:1,0,1,-4,10,20', 'g:1,0,1,10,-8,-8',
    'g:1,0,1,12,-12,-9', 'g:1,0,1,12,4,4', 'g:1,0,1,14,-12,-15', 'g:1,0,1,4,-6,4', 'g:1,0,1,6,-8,0',
    'g:1,0,1,8,-4,4', 'g:1,0,1,8,-6,16', 'g:1,0,2,-6,8,17', 'g:1,0,4,-12,-16,-12', 'g:1,0,4,-4,-8,12',
    'g:1,0,4,-4,8,-8', 'g:1,0,4,-6,16,9', 'g:1,0,4,-8,-8,16', 'g:1,0,4,-8,8,4', 'g:1,0,4,4,16,20',
    'g:1,0,9,-4,-18,4', 'g:1,0,9,10,0,-11', 'g:1,2,0,0,-1,-3', 'g:1,2,1,-8,0,0', 'g:1,2,3,-4,0,-5',
    'g:1,2,3,0,0,-6', 'g:1,3,-2,0,0,-6', 'g:1,4,4,-6,2,0', 'g:1,6,2,4,0,-5', 'g:1,6,5,0,0,-4', 'g:16,0,1,0,6,-7',
    'g:2,-3,1,1,0,-5', 'g:2,0,-3,20,6,-19', 'g:2,0,0,-8,5,8', 'g:2,0,0,16,-13,19', 'g:2,0,1,-6,-4,0',
    'g:2,0,1,0,8,17', 'g:2,0,2,-4,8,-3', 'g:2,0,3,-20,18,-1', 'g:2,0,3,-4,8,-4', 'g:2,0,5,8,-10,-7',
    'g:2,0,9,-4,0,-16', 'g:2,3,2,0,0,-14', 'g:2,5,2,0,0,-9', 'g:3,-1,2,0,0,-10', 'g:3,-4,3,0,0,-10',
    'g:3,0,0,6,2,15', 'g:3,0,3,-6,12,-1', 'g:4,-3,1,-2,1,-5', 'g:4,-4,1,-6,0,-3', 'g:4,-4,1,2,0,-6',
    'g:4,0,-1,-16,14,15', 'g:4,0,-1,-8,10,-5', 'g:4,0,-1,16,-4,8', 'g:4,0,-1,16,8,-4', 'g:4,0,-9,-16,-18,-20',
    'g:4,0,1,-16,-12,16', 'g:4,0,1,-8,-14,13', 'g:4,0,1,-8,10,-7', 'g:4,0,1,-8,2,-11', 'g:4,0,1,0,-8,-20',
    'g:4,0,1,16,-4,4', 'g:4,0,1,8,0,4', 'g:4,3,4,0,0,-10', 'g:4,4,1,0,8,-4', 'g:5,0,-2,0,20,20', 'g:5,4,1,-2,0,-9',
    'g:9,-6,1,4,0,-2', 'g:9,0,-1,-18,-2,17', 'g:9,0,1,-18,-10,-2', 'g:9,0,1,-18,8,16', 'g:9,0,1,18,6,2'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }
  function clave(g) { var n = normaliza(g); return 'g:' + n.join(','); }
  M.ecuacionGeneral = {
    EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto, clave: clave,
    normaliza: normaliza, tipoDe: tipoDe
  };

  /* ---------- Ensamble ---------- */
  // Una opción se lee de cabeza: ningún número pasa del límite (los exponentes no cuentan).
  var LIMITE = 400;
  function legible(h, limite) {
    var n = String(h).replace(/<sup>[^<]*<\/sup>/g, ' ').replace(/<[^>]+>/g, ' ').match(/\d+/g) || [];
    for (var i = 0; i < n.length; i++) if (+n[i] > (limite || LIMITE)) return false;
    return true;
  }
  // La correcta y tres falsas distintas (por clave y por lo que se ve): las «fijas» entran siempre, las «otras» se
  // eligen al azar y las de «respaldo» sólo si todavía faltan. Devuelve null si no se juntan cuatro.
  function armar(enunciado, correcta, grupos, meta) {
    var vistas = {}, vistasH = {}, elegidas = [];
    if (!correcta) return null;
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
  // Los pasos dentro de la explicación de un error, sin negritas.
  function cola(pasos) { return ' ' + pasos.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }

  /* ================= eg-cortes: de concepto ================= */
  var UNA = { circ: 'Una circunferencia', elip: 'Una elipse', para: 'Una parábola', hip: 'Una hipérbola' };
  var CONCEPTOS = [
    { id: 'horizontal', nivel: 1, ask: 'Qué curva sale', enun: 'Un plano horizontal corta un cono, sin pasar por su vértice.',
      por: 'Horizontal, el plano corta el cono a la misma distancia del eje por todos lados: ' + negritas('una circunferencia') + '.',
      bien: UNA.circ, mal: [
        [UNA.elip, 'La elipse sale con el plano inclinado. Horizontal, todo el corte queda a la misma distancia del eje.'],
        [UNA.para, 'La parábola sale con el plano paralelo al lado del cono.'],
        [UNA.hip, 'La hipérbola sale con el plano más inclinado que el lado, que corta las dos mitades.'],
        ['Un punto', 'Un punto sale si el plano pasa por el vértice, y éste no pasa.']] },
    { id: 'inclinado', nivel: 1, ask: 'Qué curva sale', enun: 'Un plano menos inclinado que el lado del cono lo corta sin pasar por su vértice.',
      por: 'Menos inclinado que el lado, corta una sola mitad del cono y el corte se cierra: ' + negritas('una elipse') + '.',
      bien: UNA.elip, mal: [
        [UNA.circ, 'Sólo el plano horizontal da una circunferencia; inclinado, el corte se alarga.'],
        [UNA.para, 'La parábola pide el plano paralelo al lado; éste es menos inclinado, y el corte se cierra.'],
        [UNA.hip, 'La hipérbola pide el plano más inclinado que el lado, que corta las dos mitades.']] },
    { id: 'paralelo', nivel: 1, ask: 'Qué curva sale', enun: 'Un plano paralelo al lado del cono lo corta sin pasar por su vértice.',
      por: 'Paralelo al lado, corta una sola mitad y el corte no se cierra: ' + negritas('una parábola') + '.',
      bien: UNA.para, mal: [
        [UNA.elip, 'La elipse sale con el plano menos inclinado que el lado.'],
        [UNA.hip, 'Paralelo al lado, el plano corta una sola mitad del cono; la hipérbola corta las dos.'],
        ['Dos rectas', 'Dos rectas salen si el plano pasa por el vértice, y éste no pasa.']] },
    { id: 'empinado', nivel: 1, ask: 'Qué curva sale', enun: 'Un plano más inclinado que el lado del cono corta sus dos mitades.',
      por: 'Más inclinado que el lado, corta las dos mitades: son las dos ramas de ' + negritas('una hipérbola') + '.',
      bien: UNA.hip, mal: [
        ['Dos parábolas', 'Las dos curvas son las dos ramas de una sola hipérbola.'],
        [UNA.para, 'La parábola corta una sola mitad: sale con el plano paralelo al lado.'],
        [UNA.elip, 'La elipse corta una sola mitad del cono y se cierra.']] },
    { id: 'vertice', nivel: 1, ask: 'Qué sale', enun: 'Un plano corta el cono justo por su vértice.',
      por: 'Por el vértice, el corte se encoge a ' + negritas('un punto, una recta o dos rectas') + '.',
      bien: 'Un punto, una recta o dos rectas', mal: [
        ['Una circunferencia chica', 'Horizontal y por el vértice, el plano sólo toca un punto: el vértice.'],
        [UNA.para, 'Paralelo al lado y por el vértice, el plano toca el cono en una sola recta.'],
        [UNA.hip, 'Más inclinado que el lado y por el vértice, las dos ramas se vuelven dos rectas que se cruzan.']] },
    { id: 'negativo', nivel: 2, ask: 'Qué cónica es', enun: 'Su ecuación tiene término xy y B² − 4AC negativo.',
      por: 'Negativo es ' + negritas('elipse') + '; con término xy no es circunferencia, aunque A = C.',
      bien: UNA.elip, mal: [
        [UNA.hip, 'Al revés: negativo es elipse; positivo, hipérbola.'],
        [UNA.circ, 'Con término xy no es circunferencia: es una elipse girada.'],
        [UNA.para, 'La parábola es con B² − 4AC = 0.']] },
    { id: 'cero', nivel: 2, ask: 'Qué cónica es', enun: 'Su ecuación tiene B² − 4AC = 0.',
      por: 'Con B<sup>2</sup> ' + MIN + ' 4AC = 0 es ' + negritas('parábola') + '.',
      bien: UNA.para, mal: [
        [UNA.circ, 'La circunferencia da negativo: −4AC, con A = C.'],
        [UNA.elip, 'La elipse es con negativo.'],
        [UNA.hip, 'La hipérbola es con positivo.']] },
    { id: 'positivo', nivel: 2, ask: 'Qué cónica es', enun: 'Su ecuación tiene B² − 4AC positivo.',
      por: 'Positivo es ' + negritas('hipérbola') + '; negativo, elipse.',
      bien: UNA.hip, mal: [
        [UNA.elip, 'La elipse es con negativo.'],
        [UNA.para, 'La parábola es con B² − 4AC = 0.'],
        [UNA.circ, 'La circunferencia da negativo: −4AC, con A = C.']] },
    { id: 'ac', nivel: 2, ask: 'Qué cónica es', enun: 'Su ecuación no tiene término xy, A = C y el radio sale positivo.',
      por: 'Sin término xy y con A = C, es ' + negritas('una circunferencia') + ': a la derecha queda el radio al cuadrado.',
      bien: UNA.circ, mal: [
        [UNA.hip, 'Con A = C, A y C tienen el mismo signo: no es hipérbola.'],
        [UNA.para, 'La parábola tiene A o C en 0.'],
        ['Dos rectas', 'Con el radio positivo, la ecuación no se parte en rectas.']] },
    { id: 'giro', nivel: 2, ask: 'Qué le hace a la cónica', enun: 'El término Bxy de la ecuación general.',
      por: 'El término xy ' + negritas('gira') + ' la cónica; los de primer grado, Dx y Ey, la mueven.',
      bien: 'La gira', mal: [
        ['La mueve de lugar', 'Lo que la mueve son los términos de primer grado, Dx y Ey.'],
        ['La vuelve una recta', 'Con xy, la ecuación sigue siendo de segundo grado: sigue siendo una cónica.'],
        ['La parte en dos ramas', 'No siempre: x² + xy + y² = 3 es una elipse.']] },
    { id: 'traslacion', nivel: 3, ask: 'Cómo quedan los ejes nuevos', enun: 'Se trasladan los ejes con x = x\' + h y y = y\' + k.',
      por: 'Con x\' = 0 y y\' = 0 queda x = h y y = k: el origen nuevo es (h, k), y los ejes sólo se mueven: ' + negritas('paralelos') + '.',
      bien: 'Paralelos, con el origen en (h, k)', mal: [
        ['Paralelos, con el origen en (−h, −k)', 'Al revés: (−h, −k) sería con x = x\' − h y y = y\' − k.'],
        ['Girados, con el origen en (h, k)', 'Trasladar no gira: los ejes nuevos son paralelos a los de antes.'],
        ['Con otra escala', 'La unidad no cambia: sólo se mueve el origen.']] },
    { id: 'derecha-cero', nivel: 3, ask: 'Qué es', enun: 'Al completar el cuadrado, con A y C positivos, a la derecha queda 0.',
      por: 'Dos cuadrados con A y C positivos suman 0 sólo si los dos son 0: ' + negritas('sólo un punto') + ', el centro.',
      bien: 'Sólo un punto', mal: [
        ['Una elipse muy chica', 'Por chica que sea, una elipse tiene muchos puntos; ésta tiene uno solo.'],
        ['Ningún punto', 'Ningún punto es cuando queda un negativo; con 0, el centro sí la cumple.'],
        [UNA.circ, 'En una circunferencia, a la derecha queda el radio al cuadrado, que es positivo.']] },
    { id: 'derecha-negativo', nivel: 3, ask: 'Qué es', enun: 'Al completar el cuadrado, con A y C positivos, a la derecha queda un negativo.',
      por: 'Con A y C positivos, lo de la izquierda nunca es negativo: ' + negritas('ningún punto') + ' la cumple.',
      bien: 'Ningún punto', mal: [
        [UNA.elip, 'Para que sea elipse, a la derecha debe quedar un positivo.'],
        ['Sólo un punto', 'Un punto es cuando queda 0.'],
        [UNA.hip, 'Con A y C del mismo signo no es hipérbola.']] }
  ];
  // xy = k, con k distinto del 4 de la lección.
  var KS = [1, 2, 3, 5, 6, 8, 9, 10, 12, -1, -2, -3, -4, -6, -8];
  function armaCortes(nivel) {
    var lista = CONCEPTOS.filter(function (c) { return c.nivel <= nivel; });
    var xy = nivel >= 2 && coin(0.18), enun, ask, bien, mal, claves, pasos;
    if (xy) {
      var k = azar(KS);
      ask = 'Qué curva es';
      enun = 'La ecuación xy' + IGUAL + num(k) + '.';
      bien = 'Una hipérbola, con los ejes de asíntotas';
      pasos = ['Es de segundo grado: A = 0, B = 1 y C = 0, y B<sup>2</sup> ' + MIN + ' 4AC = 1, positivo: ' + negritas('hipérbola') + '.',
        'Ni x ni y pueden ser 0, así que no toca los ejes: son sus asíntotas.'];
      mal = [['Una recta', 'x por y es de segundo grado, no de primero: no es una recta.'],
        [UNA.para, 'B<sup>2</sup> ' + MIN + ' 4AC = 1, positivo: no es parábola.'],
        [UNA.circ, 'No tiene x<sup>2</sup> ni y<sup>2</sup>: A = C = 0, y B<sup>2</sup> ' + MIN + ' 4AC = 1.']];
      claves = [clave([0, 1, 0, 0, 0, -k])];
    } else {
      var c = azar(lista);
      ask = c.ask; enun = c.enun.replace(/B² − 4AC/g, CRITERIO); bien = c.bien;
      pasos = [c.por];
      mal = c.mal;
      claves = ['texto:' + c.id];
    }
    var tail = cola(pasos), otras = mal.map(function (m) { return { val: vTxt(m[0]), err: m[1].replace(/B² − 4AC/g, CRITERIO) + tail }; });
    return armar(enun, vTxt(bien), { otras: otras }, { tema: 'Las cónicas', ask: ask, texto: true, pasos: pasos, datos: { subtipo: 'concepto', claves: claves } });
  }

  /* ================= eg-cual: qué cónica es ================= */
  // Sin término xy: una cónica de verdad, con centro o vértice entero.
  function sinXY(nivel) {
    var tipo = sorteo([['circ', 1], ['elip', 1.1], ['para', 1], ['hip', 1.2]]);
    for (var i = 0; i < 300; i++) {
      var g, h = rint(-6, 6), k = rint(-6, 6), A, C, R;
      if (tipo === 'circ') { R = rint(1, 7); g = centrada(1, 1, h, k, R * R); }
      else if (tipo === 'elip') { A = rint(1, 9); do { C = rint(1, 9); } while (C === A); g = centrada(A, C, h, k, rint(1, 60)); }
      else if (tipo === 'hip') { A = rint(1, 9); C = -rint(1, 9); g = centrada(A, C, h, k, nz(-60, 60)); }
      else {
        var p = { eje: coin() ? 'v' : 'h', m: nivel === 1 ? 1 : azar([1, 1, 2, 3]), n: nz(-12, 12), h: h, k: k };
        g = parGeneral(p);
      }
      g = normaliza(g);
      if (g && enRango(g) && tipoDe(g) === tipo && (nivel > 1 || Math.abs(g[0]) <= 9)) return g;
    }
    return null;
  }
  // Con término xy: A, B y C al azar con el signo de B² − 4AC que toca; D, E y F al azar. Se queda sólo si es una
  // cónica de verdad (ni rectas, ni un punto, ni vacía).
  var CUADRADOS = [[1, 1], [1, -1], [1, 2], [1, -2], [1, 3], [1, -3], [2, 3], [2, -3], [3, 2], [3, -2]];
  function conXY(nivel) {
    var tipo = sorteo([['elip', 1], ['elipAC', 0.6], ['para', 1], ['hip', 1.3]]);
    var lAC = nivel === 2 ? 5 : 9, lB = nivel === 2 ? 6 : 12, lD = nivel === 2 ? 9 : 15, lF = nivel === 2 ? 12 : 20;
    for (var i = 0; i < 400; i++) {
      var A, B, C;
      if (tipo === 'elip') { A = rint(1, lAC); C = rint(1, lAC); B = nz(-lB, lB); if (A === C || B * B >= 4 * A * C) continue; }
      else if (tipo === 'elipAC') { A = rint(1, 5); C = A; B = nz(1 - 2 * A, 2 * A - 1); }
      else if (tipo === 'para') {
        var pq = azar(nivel === 2 ? CUADRADOS.slice(0, 6) : CUADRADOS);
        A = pq[0] * pq[0]; B = 2 * pq[0] * pq[1]; C = pq[1] * pq[1];
        if (coin()) { var t = A; A = C; C = t; }
      } else { A = rint(-lAC, lAC); C = rint(-lAC, lAC); B = nz(-lB, lB); if (B * B <= 4 * A * C) continue; }
      var g = normaliza([A, B, C, rint(-lD, lD), rint(-lD, lD), rint(-lF, lF)]);
      if (!g || !enRango(g) || !g[1] || Math.abs(g[1]) > lB || Math.abs(g[0]) > lAC || Math.abs(g[2]) > lAC) continue;
      if (tipoDe(g) === (tipo === 'elipAC' ? 'elip' : tipo)) return g;
    }
    return null;
  }
  // Lo que concluye quien obtiene v: negativo, elipse (o circunferencia si B = 0 y A = C); 0, parábola; positivo, hipérbola.
  function concluye(v, A, B, C) { return v < 0 ? (B === 0 && A === C ? 'circ' : 'elip') : v === 0 ? 'para' : 'hip'; }
  // «B² − 4AC = (−3)² − 4(2)(−5) = 9 + 40 = 49».
  function cuenta(A, B, C) {
    var b2 = B * B, ac = 4 * A * C;
    var s = CRITERIO + IGUAL + (B ? par(B) + '<sup>2</sup>' : '0') + ' ' + MIN + ' 4(' + num(A) + ')(' + num(C) + ')';
    if (B && ac) s += IGUAL + b2 + ' ' + (ac > 0 ? MIN + ' ' + ac : '+ ' + (-ac));
    return s + IGUAL + num(b2 - ac);
  }
  function armaCual(nivel) {
    var g = nivel === 1 ? sinXY(1) : coin(nivel === 2 ? 0.7 : 0.85) ? conXY(nivel) : sinXY(nivel);
    if (!g) return null;
    var A = g[0], B = g[1], C = g[2], D = g[3], E = g[4], F = g[5], v = B * B - 4 * A * C, tipo = tipoDe(g);
    var signo = v < 0 ? 'negativo' : v === 0 ? 'cero' : 'positivo';
    var nombre = NOMBRE[tipo].toLowerCase();
    var cierre = tipo === 'circ' ? ', y con B = 0 y A = C: ' + negritas(nombre) + '.'
      : tipo === 'elip' && B && A === C ? ': ' + negritas(nombre) + '. Con xy no es circunferencia.'
        : ': ' + negritas(nombre) + '.';
    var pasos = ['A = ' + num(A) + ', B = ' + num(B) + ' y C = ' + num(C) + (B ? '.' : ': no hay término xy.'),
      cuenta(A, B, C) + (v === 0 ? '' : ', ' + signo) + cierre];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    function err(grupo, val, texto) { grupo.push({ val: val, err: texto + tail }); }
    if (v !== 0) err(fijas, vCual(v < 0 ? 'hip' : 'elip', v), v < 0 ? 'Negativo es elipse; la hipérbola es con positivo.' : 'Positivo es hipérbola; la elipse es con negativo.');
    if (A * C !== 0) { var v1 = B * B + 4 * A * C; err(otras, vCual(concluye(v1, A, B, C), v1), 'Cuida el signo: ' + MIN + '4(' + num(A) + ')(' + num(C) + ')' + IGUAL + num(-4 * A * C) + '.'); }
    if (B) {
      var v2 = -4 * A * C, t2 = concluye(v2, A, 0, C);
      err(t2 !== tipo ? fijas : otras, vCual(t2, v2), 'Falta el término xy: B = ' + num(B) + ', y B<sup>2</sup> = ' + B * B + '.');
      if (B !== 1) { var v3 = B - 4 * A * C; err(otras, vCual(concluye(v3, A, B, C), v3), 'B va al cuadrado: ' + par(B) + '<sup>2</sup> = ' + B * B + '.'); }
      if (A === C && v < 0) err(fijas, vCual('circ', v), 'Con término xy no es circunferencia, aunque A = C: es una elipse girada.');
    }
    if (tipo === 'circ') err(fijas, vCual('elip', v), 'Con A = C y sin término xy, es una circunferencia.');
    if (tipo === 'elip' && !B) err(otras, vCual('circ', v), 'Para circunferencia, A y C tienen que ser iguales; aquí son ' + num(A) + ' y ' + num(C) + '.');
    if (C === 0 && E) { var v4 = B * B - 4 * A * E; err(fijas, vCual(concluye(v4, A, B, E), v4), 'C es el número de y<sup>2</sup>, y aquí no hay y<sup>2</sup>: C = 0. El ' + num(E) + ' es el de y.'); }
    if (A === 0 && D) { var v5 = B * B - 4 * D * C; err(fijas, vCual(concluye(v5, D, B, C), v5), 'A es el número de x<sup>2</sup>, y aquí no hay x<sup>2</sup>: A = 0. El ' + num(D) + ' es el de x.'); }
    if (F && F !== C) { var v6 = B * B - 4 * A * F; err(otras, vCual(concluye(v6, A, B, C), v6), 'El criterio usa C, el número de y<sup>2</sup>, no F, el número solo.'); }
    if (A && (D || F)) { var v7 = D * D - 4 * A * F; err(respaldo, vCual(concluye(v7, A, B, C), v7), 'Ése es el discriminante de Ax<sup>2</sup> + Dx + F; el criterio es ' + CRITERIO + '.'); }
    if (v === 0) {
      err(respaldo, vCual('elip', 0), 'Con 0 es parábola; la elipse es con negativo.');
      err(respaldo, vCual('hip', 0), 'Con 0 es parábola; la hipérbola es con positivo.');
    }
    return armar(ecuGen(g), vCual(tipo, v), { fijas: fijas, otras: otras, respaldo: respaldo },
      { tema: 'Qué cónica es', ask: 'Qué cónica es', texto: true, pasos: pasos, datos: { subtipo: 'cual', g: g, tipo: tipo, claves: [clave(g)] } });
  }

  /* ================= eg-traslacion ================= */
  // Una cónica con centro entero, A(x − h)² + C(y − k)² = R, con su forma general ya escrita (sin factor común).
  // tipo: 'circ', 'elip', 'hip' (en el nivel 3, también vertical: R < 0) o 'punto' (A y C positivos con R ≤ 0, para
  // «lo que queda a la derecha»).
  function conCentro(tipo, nivel, R0) {
    for (var i = 0; i < 400; i++) {
      var A, C, R, h = rint(-6, 6), k = rint(-6, 6);
      if (!h && !k) continue;
      if (tipo === 'circ') { A = 1; C = 1; R = rint(1, 7); R = R0 === undefined ? R * R : R0; }
      else if (tipo === 'elip' || tipo === 'punto') {
        A = rint(1, nivel === 1 ? 4 : 9); do { C = rint(1, 9); } while (C === A);
        R = R0 === undefined ? rint(1, 40) : R0;
        if (tipo === 'punto' && coin(0.3)) { C = A = 1; }
      } else { A = rint(1, 9); C = -rint(1, 9); R = nivel === 3 && coin(0.4) ? -rint(1, 40) : rint(1, 40); }
      if (R0 !== undefined && R0 < 0) R = -rint(1, 12);
      var g = normaliza(centrada(A, C, h, k, R));
      if (!g || !enRango(g) || !g[0]) continue;
      var d = A / g[0];
      var c = { tipo: tipo, A: g[0], C: g[2], h: h, k: k, R: R / d, F: g[5], g: g };
      if (tipo !== 'punto' && tipoDe(g) !== tipo) continue;
      return c;
    }
    return null;
  }
  // Una parábola con vértice entero: m(x − h)² = n(y − k) (eje 'v') o m(y − k)² = n(x − h) (eje 'h').
  function conVertice(nivel) {
    for (var i = 0; i < 400; i++) {
      var p = { eje: coin() ? 'v' : 'h', m: nivel === 3 ? azar([1, 1, 2, 3]) : 1, n: nz(-12, 12), h: rint(-8, 8), k: rint(-8, 8) };
      if (!p.h && !p.k) continue;
      var g = normaliza(parGeneral(p));
      if (!g || !enRango(g)) continue;
      var d = p.m / (p.eje === 'v' ? g[0] : g[2]);
      p.m = p.m / d; p.n = p.n / d; p.g = g; p.tipo = 'para';
      if (tipoDe(g) === 'para') return p;
    }
    return null;
  }
  // «Completa; del otro lado suma 16 y 9: 4(x + 2)² + 9(y − 1)² = 36».
  function pasoCompleta(c) {
    var sx = c.A * c.h * c.h, sy = c.C * c.k * c.k, que = [];
    if (sx) que.push(num(sx));
    if (sy) que.push(num(sy));
    return 'Completa; del otro lado suma ' + que.join(' y ') + ': ' + completada(c.A, c.C, c.h, c.k, c.R) + '.';
  }
  // «x' = x + 2 y y' = y − 1».
  function cambio(h, k) { return XP + IGUAL + resta('x', h) + ' y ' + YP + IGUAL + resta('y', k); }
  // El paso de la parábola: «x² − 4x = −2y − 10; completa y saca el factor: (x − 2)² = −2(y + 3)».
  function pasoParabola(p) {
    var g = p.g, v = p.eje === 'v';
    var izq = v ? grupo(g[0], 'x', g[3] / g[0]) : grupo(g[2], 'y', g[4] / g[2]);
    var der = v ? suma([-g[4], -g[5]], ['y', '']) : suma([-g[3], -g[5]], ['x', '']);
    return [izq + IGUAL + der + '.', 'Completa y saca el factor: ' + parCompletada(p) + '.'];
  }

  function centroDe(c) {
    var pasos = [agrupada(c) + '.', pasoCompleta(c), 'El centro es ' + negritas(pto('C', c.h, c.k)) + '.'];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    var vh = c.h ? 'x' : 'y', vc = c.h ? c.h : c.k;
    if (c.h || c.k) fijas.push({ val: vPto('C', -c.h, -c.k), err: 'Cuida el signo: ' + cuad(binomio(vh, vc)) + ' vale 0 en ' + vh + IGUAL + num(vc) + '.' + tail });
    if ((c.A !== 1 && c.h) || (c.C !== 1 && c.k)) {
      var fx = c.A !== 1 && c.h;
      otras.push({ val: vPto('C', c.A * c.h, c.C * c.k), err: 'Saca primero el factor: ' +
        (fx ? factorizado(c.A, 'x', -2 * c.h) : factorizado(c.C, 'y', -2 * c.k)) + '.' + tail });
    }
    otras.push({ val: vPto('C', 2 * c.h, 2 * c.k), err: 'Falta la mitad: en ' + cuad(vh) + sigue(-2 * vc, vh) + ', la mitad de ' + num(-2 * vc) + ' es ' + num(-vc) + '.' + tail });
    if (c.h !== c.k) otras.push({ val: vPto('C', c.k, c.h), err: 'La primera coordenada es la de x: ' + cuad(binomio('x', c.h)) + ' da x = ' + num(c.h) + '.' + tail });
    if (c.h && c.k) respaldo.push({ val: vPto('C', -c.h, c.k), err: 'Cuida el signo: ' + cuad(binomio('x', c.h)) + ' vale 0 en x = ' + num(c.h) + '.' + tail });
    if (c.h && c.k) respaldo.push({ val: vPto('C', c.h, -c.k), err: 'Cuida el signo: ' + cuad(binomio('y', c.k)) + ' vale 0 en y = ' + num(c.k) + '.' + tail });
    return { ask: 'El centro', correcta: vPto('C', c.h, c.k), grupos: { fijas: fijas, otras: otras, respaldo: respaldo }, pasos: pasos, texto: false };
  }
  function verticeDe(p) {
    var pasos = pasoParabola(p).concat(['El vértice es ' + negritas(pto('V', p.h, p.k)) + '.']);
    var tail = cola(pasos), otras = [], respaldo = [];
    var v = p.eje === 'v', cu = v ? 'x' : 'y', li = v ? 'y' : 'x', cc = v ? p.h : p.k, cl = v ? p.k : p.h;
    var pt = function (a, b) { return v ? vPto('V', a, b) : vPto('V', b, a); };   // (la del cuadrado, la otra)
    if (cc) otras.push({ val: pt(-cc, cl), err: 'Cuida el signo: ' + cuad(binomio(cu, cc)) + ' vale 0 en ' + cu + IGUAL + num(cc) + '.' + tail });
    if (cl) otras.push({ val: pt(cc, -cl), err: 'Cuida el signo' + (Math.abs(p.n) === 1 ? ': ' : ' al sacar el factor: ') + conFactor(p.n, binomio(li, cl)) + ' vale 0 en ' + li + IGUAL + num(cl) + '.' + tail });
    if (cl && Math.abs(p.n) !== 1) otras.push({ val: pt(cc, p.n * cl), err: 'Saca el factor: ' + suma([p.n, -p.n * cl], [li, '']) + IGUAL + num(p.n) + binomio(li, cl) + '.' + tail });
    if (p.h !== p.k) respaldo.push({ val: vPto('V', p.k, p.h), err: 'La primera coordenada es la de x.' + tail });
    return { ask: 'El vértice', correcta: vPto('V', p.h, p.k), grupos: { otras: otras, respaldo: respaldo }, pasos: pasos, texto: false };
  }
  function nuevosDe(c) {
    var pasos = [agrupada(c) + '.', pasoCompleta(c), 'Con ' + cambio(c.h, c.k) + ': ' + negritas(enNuevos(c.A, c.C, c.R)) + '.'];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    var ecu = function (R) { return vEcu(enNuevos(c.A, c.C, R), 'n:' + c.A + ',' + c.C + ',' + R); };
    var sx = c.A * c.h * c.h, sy = c.C * c.k * c.k;
    if ((c.A !== 1 && c.h) || (Math.abs(c.C) !== 1 && c.k)) {
      var fx = c.A !== 1 && c.h, f = fx ? c.A : c.C, q = fx ? c.h * c.h : c.k * c.k;
      fijas.push({ val: ecu(-c.F + c.h * c.h + c.k * c.k), err: 'Lo que completas adentro va por su factor: del otro lado se suma ' + num(f) + ' · ' + q + IGUAL + num(f * q) + ', no ' + q + '.' + tail });
    }
    if (c.F) otras.push({ val: ecu(c.F + sx + sy), err: 'El ' + num(c.F) + ' pasa al otro lado como ' + num(-c.F) + '.' + tail });
    if (c.h && c.k) {
      otras.push({ val: ecu(-c.F + sx), err: 'Son dos cuadrados: del otro lado se suman los dos, ' + num(sx) + ' y ' + num(sy) + '.' + tail });
      otras.push({ val: ecu(-c.F + sy), err: 'Son dos cuadrados: del otro lado se suman los dos, ' + num(sx) + ' y ' + num(sy) + '.' + tail });
    }
    if (c.C < 0 && c.k) fijas.push({ val: ecu(-c.F + sx - sy), err: 'Con el factor ' + num(c.C) + ', del otro lado se suma ' + num(c.C) + ' · ' + c.k * c.k + IGUAL + num(sy) + '.' + tail });
    // Completar con la mitad sin elevarla: sólo cambia algo si alguna coordenada del centro pasa de 1; el ejemplo va
    // con la letra en la que cambia.
    if (Math.abs(c.h) > 1 || Math.abs(c.k) > 1) {
      var vm = Math.abs(c.h) > 1 ? 'x' : 'y', cm = vm === 'x' ? c.h : c.k;
      respaldo.push({ val: ecu(-c.F + c.A * Math.abs(c.h) + c.C * Math.abs(c.k)), err: 'La mitad va al cuadrado: en ' + cuad(vm) + sigue(-2 * cm, vm) + ', se completa con ' + cm * cm + ', no con ' + Math.abs(cm) + '.' + tail });
    }
    if (c.F) respaldo.push({ val: ecu(sx + sy), err: 'El número solo, ' + num(c.F) + ', también pasa al otro lado, como ' + num(-c.F) + '.' + tail });
    return { ask: 'La ecuación en los ejes nuevos', correcta: ecu(c.R), grupos: { fijas: fijas, otras: otras, respaldo: respaldo }, pasos: pasos, texto: false };
  }
  function nuevosPar(p) {
    var v = p.eje === 'v', cu = v ? 'x' : 'y';
    var pasos = pasoParabola(p).concat(['Con ' + cambio(p.h, p.k) + ': ' + negritas(parNuevos(p)) + '.']);
    var tail = cola(pasos), otras = [], respaldo = [];
    var ecu = function (q) { return vEcu(parNuevos(q), 'np:' + q.eje + ',' + q.m + ',' + q.n); };
    var copia = function (cambios) { var q = { eje: p.eje, m: p.m, n: p.n, h: p.h, k: p.k }; for (var c in cambios) q[c] = cambios[c]; return q; };
    otras.push({ val: ecu(copia({ n: -p.n })), err: 'Cuida el signo al pasar el término de ' + (v ? 'y' : 'x') + ' al otro lado.' + tail });
    otras.push({ val: ecu(copia({ eje: v ? 'h' : 'v' })), err: 'La que va al cuadrado es la ' + cu + ': ' + parNuevos(p) + '.' + tail });
    var cl = v ? p.k : p.h;
    if (cl) {
      var sin = (v ? primero(p.m, cuad(XP)) + IGUAL + suma([p.n, -p.n * cl], [YP, '']) : primero(p.m, cuad(YP)) + IGUAL + suma([p.n, -p.n * cl], [XP, '']));
      otras.push({ val: vEcu(sin, 'npc:' + p.eje + ',' + p.m + ',' + p.n + ',' + cl), err: 'También se traslada la ' + (v ? 'y' : 'x') + ': ' + conFactor(p.n, binomio(v ? 'y' : 'x', cl)) + IGUAL + primero(p.n, v ? YP : XP) + '.' + tail });
    }
    if (Math.abs(p.n) !== 1) respaldo.push({ val: ecu(copia({ n: p.n > 0 ? 1 : -1 })), err: 'El ' + num(p.n) + ' se queda: ' + parNuevos(p) + '.' + tail });
    return { ask: 'La ecuación en los ejes nuevos', correcta: ecu(p), grupos: { otras: otras, respaldo: respaldo }, pasos: pasos, texto: false };
  }
  function regresoDe(c) {
    var g = c.g, sx = c.A * c.h * c.h, sy = c.C * c.k * c.k;
    var des = suma([c.A, -2 * c.A * c.h, sx, c.C, -2 * c.C * c.k, sy], [cuad('x'), 'x', '', cuad('y'), 'y', '']);
    var pasos = ['Con ' + cambio(c.h, c.k) + ': ' + completada(c.A, c.C, c.h, c.k, c.R) + '.',
      'Desarrolla: ' + des + IGUAL + num(c.R) + '.', 'Iguala a 0: ' + negritas(general(g)) + '.'];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    if (c.h || c.k) fijas.push({ val: vGen(centrada(c.A, c.C, -c.h, -c.k, c.R)), err: XP + ' = x ' + MIN + ' h: con ' + pto('O\'', c.h, c.k) + ', ' + cambio(c.h, c.k) + '.' + tail });
    if (c.h || c.k) otras.push({ val: vGen([c.A, 0, c.C, 0, 0, sx + sy - c.R]), err: 'Al desarrollar el binomio falta el doble producto: ' + cuad(binomio(c.h ? 'x' : 'y', c.h || c.k)) + IGUAL + suma([1, -2 * (c.h || c.k), (c.h || c.k) * (c.h || c.k)], [cuad(c.h ? 'x' : 'y'), c.h ? 'x' : 'y', '']) + '.' + tail });
    if ((c.A !== 1 && c.h) || (Math.abs(c.C) !== 1 && c.k)) {
      var fx = c.A !== 1 && c.h, f = fx ? c.A : c.C, q = fx ? c.h * c.h : c.k * c.k;
      otras.push({ val: vGen([c.A, 0, c.C, -2 * c.A * c.h, -2 * c.C * c.k, c.h * c.h + c.k * c.k - c.R]), err: 'El ' + num(f) + ' multiplica a todo el binomio, también a su número: ' + num(f) + ' · ' + q + IGUAL + num(f * q) + '.' + tail });
    }
    otras.push({ val: vGen([c.A, 0, c.C, -2 * c.A * c.h, -2 * c.C * c.k, sx + sy + c.R]), err: 'Al pasarlo a la izquierda, el ' + num(c.R) + ' cambia de signo.' + tail });
    if (c.C < 0 && c.k) fijas.push({ val: vGen([c.A, 0, c.C, -2 * c.A * c.h, 2 * c.C * c.k, sx - sy - c.R]), err: 'El ' + num(c.C) + ' le cambia el signo a todo su paréntesis, no sólo a ' + cuad('y') + '.' + tail });
    respaldo.push({ val: vGen([c.A, 0, c.C, -c.A * c.h, -c.C * c.k, sx + sy - c.R]), err: 'El doble producto lleva el 2: ' + cuad(binomio(c.h ? 'x' : 'y', c.h || c.k)) + ' tiene ' + num(-2 * (c.h || c.k)) + (c.h ? 'x' : 'y') + '.' + tail });
    var enun = enNuevos(c.A, c.C, c.R) + ', con el origen en ' + pto('O\'', c.h, c.k);
    return { ask: 'Su forma general', correcta: vGen(g), grupos: { fijas: fijas, otras: otras, respaldo: respaldo }, pasos: pasos, texto: true, enun: enun };
  }
  function regresoPar(p) {
    var v = p.eje === 'v', cu = v ? 'x' : 'y', cc = v ? p.h : p.k, cl = v ? p.k : p.h, li = v ? 'y' : 'x';
    var g = p.g, sq = p.m * cc * cc;
    var des = v ? suma([p.m, -2 * p.m * cc, sq], [cuad('x'), 'x', '']) + IGUAL + suma([p.n, -p.n * cl], ['y', ''])
      : suma([p.m, -2 * p.m * cc, sq], [cuad('y'), 'y', '']) + IGUAL + suma([p.n, -p.n * cl], ['x', '']);
    var pasos = ['Con ' + cambio(p.h, p.k) + ': ' + parCompletada(p) + '.', 'Desarrolla: ' + des + '.', 'Iguala a 0: ' + negritas(general(g)) + '.'];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    var gen = function (m, d1, n, c0) {   // m·u² + d1·u − n·w + c0 = 0, con u la del cuadrado y w la otra
      return v ? [m, 0, 0, d1, -n, c0] : [0, 0, m, -n, d1, c0];
    };
    if (cc || cl) fijas.push({ val: vGen(gen(p.m, 2 * p.m * cc, p.n, sq - p.n * cl)), err: XP + ' = x ' + MIN + ' h: con ' + pto('O\'', p.h, p.k) + ', ' + cambio(p.h, p.k) + '.' + tail });
    if (cc) otras.push({ val: vGen(gen(p.m, 0, p.n, sq + p.n * cl)), err: 'Al desarrollar el binomio falta el doble producto: ' + cuad(binomio(cu, cc)) + IGUAL + suma([1, -2 * cc, cc * cc], [cuad(cu), cu, '']) + '.' + tail });
    if (cl && Math.abs(p.n) !== 1) otras.push({ val: vGen(gen(p.m, -2 * p.m * cc, p.n, sq + cl)), err: 'El ' + num(p.n) + ' multiplica a los dos términos: ' + num(p.n) + binomio(li, cl) + IGUAL + suma([p.n, -p.n * cl], [li, '']) + '.' + tail });
    otras.push({ val: vGen(gen(p.m, -2 * p.m * cc, -p.n, sq - p.n * cl)), err: 'Al pasar ' + suma([p.n, -p.n * cl], [li, '']) + ' a la izquierda, cada término cambia de signo.' + tail });
    if (p.m !== 1 && cc) respaldo.push({ val: vGen(gen(p.m, -2 * p.m * cc, p.n, cc * cc + p.n * cl)), err: 'El ' + p.m + ' multiplica a todo el binomio, también a su número.' + tail });
    var enun = parNuevos(p) + ', con el origen en ' + pto('O\'', p.h, p.k);
    return { ask: 'Su forma general', correcta: vGen(g), grupos: { fijas: fijas, otras: otras, respaldo: respaldo }, pasos: pasos, texto: true, enun: enun };
  }
  // Lo que queda a la derecha y qué es: una elipse o una circunferencia, sólo un punto o ningún punto.
  function queEs(R, c) { return R > 0 ? (c.A === c.C ? 'una circunferencia' : 'una elipse') : R === 0 ? 'sólo el punto ' + pto('', c.h, c.k) : 'ningún punto'; }
  function derechaDe(c) {
    var vD = function (R) { return vTxt(num(R) + ': ' + queEs(R, c), 'd:' + R + ':' + (R > 0 ? 1 : R === 0 ? 0 : -1)); };
    var razon = c.R > 0 ? 'Positivo: ' + negritas(queEs(c.R, c)) + '.'
      : c.R === 0 ? 'Con 0, sólo el centro la cumple: ' + negritas(queEs(0, c)) + '.'
        : 'Negativo: ' + negritas('ningún punto') + '; dos cuadrados no suman un negativo.';
    var pasos = [agrupada(c) + '.', pasoCompleta(c), razon];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    var sx = c.A * c.h * c.h, sy = c.C * c.k * c.k;
    if ((c.A !== 1 && c.h) || (c.C !== 1 && c.k)) {
      var fx = c.A !== 1 && c.h, f = fx ? c.A : c.C, q = fx ? c.h * c.h : c.k * c.k;
      fijas.push({ val: vD(-c.F + c.h * c.h + c.k * c.k), err: 'Lo que completas adentro va por su factor: del otro lado se suma ' + num(f) + ' · ' + q + IGUAL + num(f * q) + '.' + tail });
    }
    if (c.F) otras.push({ val: vD(c.F + sx + sy), err: 'El ' + num(c.F) + ' pasa al otro lado como ' + num(-c.F) + '.' + tail });
    if (c.h && c.k) otras.push({ val: vD(-c.F + (coin() ? sx : sy)), err: 'Son dos cuadrados: del otro lado se suman los dos, ' + num(sx) + ' y ' + num(sy) + '.' + tail });
    if (c.R === 0) fijas.push({ val: vTxt('0: ningún punto', 'd:0:-1'), err: 'Con 0 sí hay un punto: el centro, ' + pto('', c.h, c.k) + ', donde los dos cuadrados valen 0.' + tail });
    if (c.R < 0) fijas.push({ val: vTxt(num(c.R) + ': ' + (c.A === c.C ? 'una circunferencia' : 'una elipse'), 'd:' + c.R + ':1'), err: 'Con A y C positivos, lo de la izquierda nunca es negativo: ningún punto la cumple.' + tail });
    respaldo.push({ val: vD(-c.F + c.A * Math.abs(c.h) + c.C * Math.abs(c.k)), err: 'La mitad va al cuadrado al completar.' + tail });
    return { ask: 'Lo que queda a la derecha y qué es', correcta: vD(c.R), grupos: { fijas: fijas, otras: otras, respaldo: respaldo }, pasos: pasos, texto: true };
  }

  function armaTraslacion(nivel) {
    var que = sorteo(nivel === 1 ? [['centro', 1], ['nuevos', 0.8], ['regreso', 0.8]]
      : nivel === 2 ? [['centro', 1], ['nuevos', 1], ['regreso', 1], ['derecha', 0.35]]
        : [['centro', 0.8], ['nuevos', 1], ['regreso', 1], ['derecha', 0.6]]);
    var r, cosa;
    if (que === 'derecha') {
      var cual = sorteo([['pos', 1], ['cero', 1], ['neg', 1]]);
      cosa = conCentro('punto', nivel, cual === 'pos' ? undefined : cual === 'cero' ? 0 : -1);
      if (!cosa) return null;
      r = derechaDe(cosa);
    } else {
      var fam = sorteo(nivel === 1 ? [['circ', 1], ['para', 1]] : [['circ', 0.3], ['elip', 1], ['hip', 0.9], ['para', 0.6]]);
      cosa = fam === 'para' ? conVertice(nivel) : conCentro(fam, nivel);
      if (!cosa) return null;
      if (fam === 'para') r = que === 'centro' ? verticeDe(cosa) : que === 'nuevos' ? nuevosPar(cosa) : regresoPar(cosa);
      else r = que === 'centro' ? centroDe(cosa) : que === 'nuevos' ? nuevosDe(cosa) : regresoDe(cosa);
    }
    var enun = r.enun || ecuGen(cosa.g);
    return armar(enun, r.correcta, r.grupos, { tema: 'La traslación de ejes', ask: r.ask, texto: r.texto, pasos: r.pasos,
      datos: { subtipo: que, tipo: cosa.tipo, g: cosa.g, claves: [clave(cosa.g)] } });
  }

  /* ================= eg-general: de los datos a la forma general ================= */
  // Una cónica con sus datos y sus errores. Cada una arma su forma general y la revisa (rango y tipo).
  function datoCirculo(nivel, porDiametro) {
    for (var i = 0; i < 400; i++) {
      var h = rint(-9, 9), k = rint(-9, 9), r, enun, u, w;
      if (porDiametro) {
        var dd = azar([[3, 4], [4, 3], [3, -4], [4, -3], [0, 2], [2, 0], [0, 3], [3, 0], [0, 4], [4, 0], [0, 5], [5, 0]]);
        u = dd[0]; w = dd[1]; r = Math.sqrt(u * u + w * w);
        enun = 'Circunferencia con un diámetro de ' + pto('', h - u, k - w) + ' a ' + pto('', h + u, k + w);
      } else {
        r = rint(1, 8);
        enun = 'Circunferencia de centro ' + pto('C', h, k) + ' y radio ' + r;
      }
      var g = centrada(1, 1, h, k, r * r);
      if (!enRango(g) || (!h && !k)) continue;
      var pasos = [porDiametro ? 'El centro es el punto medio, ' + pto('C', h, k) + ', y el radio, la mitad del diámetro: ' + r + '.' : '',
        'Su ecuación: ' + completada(1, 1, h, k, r * r) + '.',
        'Desarrolla e iguala a 0: ' + negritas(general(g)) + '.'];
      var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
      fijas.push({ val: vGen(centrada(1, 1, -h, -k, r * r)), err: 'El centro va con el signo contrario adentro del paréntesis: ' + pto('C', h, k) + ' da ' + cuad(binomio('x', h)) + '.' + tail });
      if (r > 1) otras.push({ val: vGen([1, 0, 1, -2 * h, -2 * k, h * h + k * k - r]), err: 'El radio va al cuadrado: ' + r + '<sup>2</sup>' + IGUAL + r * r + '.' + tail });
      otras.push({ val: vGen([1, 0, 1, -2 * h, -2 * k, h * h + k * k + r * r]), err: 'Al pasarlo a la izquierda, el ' + r * r + ' cambia de signo.' + tail });
      otras.push({ val: vGen([1, 0, 1, 0, 0, h * h + k * k - r * r]), err: 'Al desarrollar el binomio falta el doble producto: ' + cuad(binomio(h ? 'x' : 'y', h || k)) + IGUAL + suma([1, -2 * (h || k), (h || k) * (h || k)], [cuad(h ? 'x' : 'y'), h ? 'x' : 'y', '']) + '.' + tail });
      respaldo.push({ val: vGen([1, 0, 1, -h, -k, h * h + k * k - r * r]), err: 'El doble producto lleva el 2.' + tail });
      if (porDiametro) {
        fijas.push({ val: vGen(centrada(1, 1, h, k, 4 * r * r)), err: 'El radio es la mitad del diámetro: ' + r + ', no ' + 2 * r + '.' + tail });
        otras.push({ val: vGen(centrada(1, 1, h - u, k - w, r * r)), err: 'El centro es el punto medio del diámetro, ' + pto('C', h, k) + ', no uno de sus extremos.' + tail });
      }
      return { enun: enun, g: g, tipo: 'circ', pasos: pasos.filter(Boolean), grupos: { fijas: fijas, otras: otras, respaldo: respaldo } };
    }
    return null;
  }
  var DONDE = { v: ['arriba', 'abajo'], h: ['a la derecha', 'a la izquierda'] };
  function datoParabola(nivel, porDirectriz) {
    for (var i = 0; i < 400; i++) {
      var eje = coin() ? 'v' : 'h', pp = nz(-5, 5), h = rint(-9, 9), k = rint(-9, 9);
      var p = { eje: eje, m: 1, n: 4 * pp, h: h, k: k };
      var g = parGeneral(p);
      if (!enRango(g) || (!h && !k)) continue;
      var lado = DONDE[eje][pp > 0 ? 0 : 1], enun, foco;
      if (porDirectriz) enun = 'Parábola de vértice ' + pto('V', h, k) + ' y directriz ' + (eje === 'v' ? 'y' : 'x') + IGUAL + num(eje === 'v' ? k - pp : h - pp);
      else { foco = eje === 'v' ? pto('F', h, k + pp) : pto('F', h + pp, k); enun = 'Parábola de vértice ' + pto('V', h, k) + ' y foco ' + foco; }
      var pasos = [(porDirectriz ? 'La directriz está ' + Math.abs(pp) + ' ' + DONDE[eje][pp > 0 ? 1 : 0] + ' del vértice; el foco, del otro lado'
        : 'El foco está ' + Math.abs(pp) + ' ' + lado + ' del vértice') + ': p = ' + num(pp) + ' y 4p = ' + num(4 * pp) + '.',
        'Su ecuación: ' + parCompletada(p) + '.', 'Desarrolla e iguala a 0: ' + negritas(general(g)) + '.'];
      var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
      var otra = function (cambios) { var q = { eje: eje, m: 1, n: p.n, h: h, k: k }; for (var c in cambios) q[c] = cambios[c]; return parGeneral(q); };
      fijas.push({ val: vGen(otra({ n: pp })), err: 'Lo que multiplica es 4p = ' + num(4 * pp) + ', no p.' + tail });
      otras.push({ val: vGen(otra({ n: -4 * pp })), err: (porDirectriz ? 'El foco está del lado contrario a la directriz: abre ' : 'Abre hacia el foco: ') + lado + ', así que 4p = ' + num(4 * pp) + '.' + tail });
      otras.push({ val: vGen(otra({ h: -h, k: -k })), err: 'El vértice va con el signo contrario adentro del paréntesis: ' + pto('V', h, k) + ' da ' + binomio(eje === 'v' ? 'x' : 'y', eje === 'v' ? h : k) + '.' + tail });
      var cc = eje === 'v' ? h : k;
      if (cc) otras.push({ val: vGen(eje === 'v' ? [1, 0, 0, 0, -p.n, h * h + p.n * k] : [0, 0, 1, -p.n, 0, k * k + p.n * h]), err: 'Al desarrollar el binomio falta el doble producto.' + tail });
      if (!porDirectriz) respaldo.push({ val: vGen(eje === 'v' ? otra({ k: k + pp }) : otra({ h: h + pp })), err: 'El vértice es ' + pto('V', h, k) + '; el foco no va en el paréntesis.' + tail });
      else respaldo.push({ val: vGen(eje === 'v' ? otra({ k: k - pp }) : otra({ h: h - pp })), err: 'El vértice es ' + pto('V', h, k) + '; la directriz no va en el paréntesis.' + tail });
      return { enun: enun, g: g, tipo: 'para', pasos: pasos, grupos: { fijas: fijas, otras: otras, respaldo: respaldo } };
    }
    return null;
  }
  // La elipse y la hipérbola con su centro y sus ejes enteros: semiejes a (el mayor o el transverso) y b.
  var EJES_ELIPSE = [[2, 1], [3, 1], [3, 2]];
  var EJES_HIPERBOLA = [[1, 1], [2, 1], [1, 2], [3, 1], [1, 3], [2, 3], [3, 2]];
  function datoEjes(tipo, nivel) {
    for (var i = 0; i < 400; i++) {
      var ab = azar(tipo === 'elip' ? EJES_ELIPSE : EJES_HIPERBOLA), a = ab[0], b = ab[1], h = rint(-6, 6), k = rint(-6, 6);
      var vert = nivel === 3 && coin(0.45), a2 = a * a, b2 = b * b, L = a2 * b2;
      if (!h && !k) continue;
      // Bajo la x va a² si el eje mayor (o el transverso) es horizontal; por L = a²b², la x queda con L ÷ (lo de abajo).
      var dx = vert ? b2 : a2, dy = vert ? a2 : b2;
      var A = L / dx, C = tipo === 'elip' ? L / dy : -L / dy, R = L;
      if (tipo === 'hip' && vert) { A = -A; C = -C; }     // (y − k)²/a² − (x − h)²/b² = 1
      var g = normaliza(centrada(A, C, h, k, R));
      if (!g || !enRango(g) || tipoDe(g) !== tipo) continue;
      var pal = tipo === 'elip' ? ['eje mayor', 'eje menor'] : ['eje transverso', 'eje conjugado'];
      var enun = (tipo === 'elip' ? 'Elipse' : 'Hipérbola') + ' de centro ' + pto('C', h, k) + ', ' + pal[0] + ' ' + (vert ? 'vertical' : 'horizontal') + ' de ' + 2 * a + ' y ' + pal[1] + ' de ' + 2 * b;
      // La ordinaria: «(x − 1)²/9 + (y + 2)²/4 = 1»; en la hipérbola, primero la positiva.
      var tx = fr(cuad(binomio('x', h)), dx), ty = fr(cuad(binomio('y', k)), dy);
      var ordinaria = (tipo === 'hip' && vert ? ty + ' ' + MIN + NBSP + tx : tx + ' ' + (tipo === 'elip' ? '+' : MIN) + NBSP + ty) + IGUAL + '1';
      // Con a = b = 1 no hay nada que multiplicar: la ordinaria ya va sin fracciones.
      var pasos = ['a = ' + a + ' y b = ' + b + ': ' + ordinaria + '.'];
      if (L !== 1) pasos.push('Por ' + L + ': ' + completada(A, C, h, k, R) + '.');
      pasos.push('Iguala a 0: ' + negritas(general(g)) + '.');
      var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
      fijas.push({ val: vGen(centrada(A, C, h, k, 4 * L)), err: 'a y b son los semiejes, la mitad de cada eje: a = ' + a + ', no ' + 2 * a + '.' + tail });
      if (a !== b) otras.push({ val: vGen(tipo === 'elip' ? centrada(C, A, h, k, R) : centrada(-C, -A, h, k, R)), err: 'a<sup>2</sup>' + IGUAL + a2 + ' va bajo la ' + (vert ? 'y' : 'x') + ', la del eje ' + (tipo === 'elip' ? 'mayor' : 'transverso') + '.' + tail });
      otras.push({ val: vGen(centrada(A, C, -h, -k, R)), err: 'El centro va con el signo contrario adentro del paréntesis: ' + pto('C', h, k) + ' da ' + binomio(h ? 'x' : 'y', h || k) + '.' + tail });
      if (L !== 1) otras.push({ val: vGen(centrada(A, C, h, k, 1)), err: 'El 1 de la derecha también se multiplica por ' + L + '.' + tail });
      if ((Math.abs(A) !== 1 && h) || (Math.abs(C) !== 1 && k)) otras.push({ val: vGen([A, 0, C, -2 * A * h, -2 * C * k, h * h + k * k - R]), err: 'El ' + (Math.abs(A) !== 1 && h ? num(A) : num(C)) + ' multiplica a todo el binomio, también a su número.' + tail });
      if (tipo === 'hip') {
        var neg = A < 0 ? { f: A, c: h, x: true } : { f: C, c: k, x: false };
        if (neg.c) {
          var gm = neg.x ? [A, 0, C, 2 * A * h, -2 * C * k, -A * h * h + C * k * k - R] : [A, 0, C, -2 * A * h, 2 * C * k, A * h * h - C * k * k - R];
          fijas.push({ val: vGen(gm), err: 'El ' + num(neg.f) + ' le cambia el signo a todo su paréntesis, no sólo al cuadrado.' + tail });
        }
        respaldo.push({ val: vGen(centrada(Math.abs(A), Math.abs(C), h, k, R)), err: 'En la hipérbola los dos términos van restando; con + es una elipse.' + tail });
      }
      return { enun: enun, g: g, tipo: tipo, pasos: pasos, grupos: { fijas: fijas, otras: otras, respaldo: respaldo } };
    }
    return null;
  }
  function armaGeneral(nivel) {
    var que = sorteo(nivel === 1 ? [['circ', 1], ['para', 1]]
      : nivel === 2 ? [['circ', 0.5], ['para', 0.6], ['elip', 1], ['hip', 1]]
        : [['circ', 0.25], ['diam', 0.4], ['para', 0.3], ['dir', 0.45], ['elip', 1], ['hip', 1.1]]);
    var d = que === 'circ' ? datoCirculo(nivel, false) : que === 'diam' ? datoCirculo(nivel, true)
      : que === 'para' ? datoParabola(nivel, false) : que === 'dir' ? datoParabola(nivel, true) : datoEjes(que, nivel);
    if (!d) return null;
    return armar(d.enun, vGen(d.g), d.grupos, { tema: 'La ecuación general', ask: 'Su forma general', texto: true, pasos: d.pasos,
      datos: { subtipo: que, tipo: d.tipo, g: normaliza(d.g), claves: [clave(d.g)] } });
  }

  M.GENERADORES['eg-cortes'] = sinRepetir(armaCortes);
  M.GENERADORES['eg-cual'] = sinRepetir(armaCual);
  M.GENERADORES['eg-traslacion'] = sinRepetir(armaTraslacion);
  M.GENERADORES['eg-general'] = sinRepetir(armaGeneral);
})();
