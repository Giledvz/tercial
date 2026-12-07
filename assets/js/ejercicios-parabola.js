/*
 * ejercicios-parabola.js — generadores de la semana 18 (Matemáticas): la parábola con el vértice en el origen
 * (x² = 4py y y² = 4px), con el vértice en V(h, k) ((x − h)² = 4p(y − k) y (y − k)² = 4p(x − h)) y su forma
 * general (x² + Dx + Ey + F = 0 y y² + Dx + Ey + F = 0), para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Tres
 * generadores, con tres niveles cada uno. Todo es entero: p es entero, los vértices tienen coordenadas de −10 a 10
 * y, fuera del origen, los focos y las directrices van de −12 a 12 (con el vértice en el origen, p llega a ±12, ±14
 * o ±16 según el nivel). En la forma general, el término de la letra que va al cuadrado es par
 * y el de la otra es múltiplo de 4 (con x², D par y E múltiplo de 4; con y², E par y D múltiplo de 4), así que el
 * vértice y el foco salen enteros. Todo se hace de cabeza: ningún número pasa de 400.
 *
 *   par-origen    con el vértice en el origen: leer el foco y la directriz, el lado recto o hacia dónde abre
 *                 (x² = 4py o y² = 4px, con p de ±1 a ±12, ±14 o ±16 según el nivel), y escribir la ecuación con
 *                 el foco, con la directriz o con un punto y hacia dónde abre. Los errores: poner el foco a 4p (o a
 *                 2p), la directriz del mismo lado que el foco, cambiar de eje (leer x² como si abriera a un lado),
 *                 olvidar el signo de p; en el lado recto, dar p, 2p (del foco a la directriz), 8p o un negativo; al
 *                 escribir, poner p en lugar de 4p, la otra letra al cuadrado, el signo contrario, 2p, y con un
 *                 punto, no elevar al cuadrado, multiplicar en vez de dividir o sustituir las coordenadas al revés.
 *   par-vertice   con el vértice fuera del origen: leer el vértice, el foco o la directriz de la ordinaria, y
 *                 escribirla con el vértice y el foco o con el foco y la directriz. Los errores: el vértice con el
 *                 signo del paréntesis, cambiar una sola coordenada, invertirlas, confundir el vértice con el foco;
 *                 el foco a 4p, hacia el lado contrario, en el otro eje, sin moverlo con el vértice; la directriz del
 *                 lado del foco, sin moverla con el vértice, a 4p o en el otro eje; al escribir, p en lugar de 4p, el
 *                 signo del vértice, la otra forma, el signo de p, sumar en lugar de restar para p, tomar toda la
 *                 distancia del foco a la directriz como p, poner el vértice en el foco o en la directriz.
 *   par-general   de la ordinaria a la general (todos los niveles), de la general a la ordinaria (todos) y el
 *                 vértice o el foco desde la general (2 y 3). Los errores: desarrollar el binomio sin el doble
 *                 producto o con su signo cambiado, olvidar el número del binomio, multiplicar 4p sólo por la letra,
 *                 pasar el lado derecho sin cambiarle los signos; al regresar, el vértice con el signo de la mitad,
 *                 no tomar la mitad, no sumar del otro lado lo que se sumó al completar, no dividir el número al
 *                 sacar el factor común (8y − 16 = 8(y − 16)) y pasar el término de la otra letra sin cambiarle el
 *                 signo.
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

  /* ---------- Escritura ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  // Un número negativo, entre paréntesis: «(−3)».
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function cuad(s) { return s + '<sup>2</sup>'; }
  // El punto no se parte al final del renglón: un espacio duro después de la coma.
  function pto(x, y) { return '(' + num(x) + ',\u00A0' + num(y) + ')'; }
  // La recta del enunciado («directriz y = −2»), tampoco.
  function rectaTxt(v, c) { return v + '\u00A0=\u00A0' + num(c); }
  // Lo que se resta dentro de un paréntesis: «x − 3», «x + 3» o sólo «x».
  function menos(v, h) { return h === 0 ? v : v + ' ' + (h > 0 ? MIN : '+') + ' ' + Math.abs(h); }
  // (x − 3)², (x + 3)² o x².
  function binomio(v, h) { return h === 0 ? cuad(v) : cuad('(' + menos(v, h) + ')'); }
  // c(y − k): «12(y − 2)», «−8(x + 1)», «12y», «−8x»; con c = ±1, sin el 1.
  function lado(c, v, h) {
    var pre = c === 1 ? '' : c === -1 ? MIN : num(c);
    return h === 0 ? pre + v : pre + '(' + menos(v, h) + ')';
  }
  // La otra letra: con x² la parábola abre arriba o abajo y la otra es y; con y², abre a un lado y la otra es x.
  function otra(eje) { return eje === 'x' ? 'y' : 'x'; }
  // La ordinaria: eje 'x' → (x − h)² = c(y − k); eje 'y' → (y − k)² = c(x − h).
  function ordinaria(eje, h, k, c) {
    return eje === 'x' ? binomio('x', h) + ' = ' + lado(c, 'y', k) : binomio('y', k) + ' = ' + lado(c, 'x', h);
  }
  // Un término con su signo, para seguir una suma: « − 6x», « + 12y», « + 25».
  function sigue(c, v) {
    if (c === 0) return '';
    var a = Math.abs(c);
    return (c < 0 ? ' ' + MIN + ' ' : ' + ') + (v && a === 1 ? '' : a) + (v || '');
  }
  // El primer término de una suma: «−6x», «8y», «x», «25».
  function primero(c, v) { var a = Math.abs(c); return (c < 0 ? MIN : '') + (v && a === 1 ? '' : a) + (v || ''); }
  // La general: x² + Dx + Ey + F = 0 o y² + Dx + Ey + F = 0.
  function generalH(eje, D, E, F) { return cuad(eje) + sigue(D, 'x') + sigue(E, 'y') + sigue(F, '') + ' = 0'; }
  // Una expresión lineal: «8y − 16», «−12x + 24», «8y».
  function lineal(c, v, n) { return c === 0 ? num(n) : primero(c, v) + sigue(n, ''); }
  function negritas(s) { return '<b>' + s + '</b>'; }
  // 4 por p, para los pasos: «4 · 3 = 12», «4(−3) = −12».
  function cuatroP(p) { return (p < 0 ? '4(' + num(p) + ')' : '4 · ' + p) + ' = ' + num(4 * p); }
  // a + b con el segundo entre paréntesis si es negativo: «−1 + 2», «3 + (−2)».
  function sumaTxt(a, b) { return num(a) + ' + ' + par(b); }
  function restaTxt(a, b) { return num(a) + ' ' + MIN + ' ' + par(b); }

  var ABRE = { arriba: 'Hacia arriba', abajo: 'Hacia abajo', derecha: 'A la derecha', izquierda: 'A la izquierda' };
  var ABRE_MIN = { arriba: 'hacia arriba', abajo: 'hacia abajo', derecha: 'a la derecha', izquierda: 'a la izquierda' };
  function abreA(eje, p) { return eje === 'x' ? (p > 0 ? 'arriba' : 'abajo') : (p > 0 ? 'derecha' : 'izquierda'); }
  // El foco y la directriz de la parábola de vértice (h, k) y p: con x², F(h, k + p) y y = k − p; con y²,
  // F(h + p, k) y x = h − p.
  function focoDe(eje, h, k, p) { return eje === 'x' ? [h, k + p] : [h + p, k]; }
  function dirDe(eje, h, k, p) { return eje === 'x' ? ['y', k - p] : ['x', h - p]; }

  /* ---------- Respuestas: { k: clave para comparar, h: lo que se ve } ---------- */
  // Una opción que es una ecuación lleva la clase par-ecu: en el reto de la tele (parabola.css), si las opciones
  // son ecuaciones van en una sola columna, porque dos por renglón se parten.
  function ecu(s) { return '<span class="par-ecu">' + s + '</span>'; }
  function valOrd(eje, h, k, c) { return { k: 'o:' + eje + ',' + h + ',' + k + ',' + c, h: ecu(ordinaria(eje, h, k, c)) }; }
  function valGen(eje, D, E, F) { return { k: 'g:' + eje + ',' + D + ',' + E + ',' + F, h: ecu(generalH(eje, D, E, F)) }; }
  function valFoco(a, b) { return { k: 'f:' + a + ',' + b, h: 'F' + pto(a, b) }; }
  function valVert(a, b) { return { k: 'v:' + a + ',' + b, h: 'V' + pto(a, b) }; }
  function valDir(v, c) { return { k: 'd:' + v + ',' + c, h: v + ' = ' + num(c) }; }
  function valFD(f, d) { return { k: 'fd:' + f[0] + ',' + f[1] + ';' + d[0] + ',' + d[1], h: 'F' + pto(f[0], f[1]) + ' · ' + d[0] + ' = ' + num(d[1]) }; }
  function valNum(n) { return { k: 'n:' + n, h: num(n) }; }
  function valAbre(a) { return { k: 'a:' + a, h: ABRE[a] }; }

  /* ---------- Lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: los ejemplos resueltos de matematicas/parabola.html: la escena (x² = 8y, con F(0, 2), la directriz
     y = −2 y los puntos (0, 0), (4, 2), (8, 8) y (−8, 8)), que es también la de y = x²/8; la figura de hacia dónde
     abre (x² = 8y, x² = −8y, y² = 8x y y² = −8x); x² = 12y, x² = −20y y y² = −8x; (x + 3)² = 8(y − 1),
     (y − 2)² = −12(x − 5), la de vértice V(−1, 3) y foco F(−1, −1) y la de foco F(4, −2) y directriz x = −2;
     (x − 4)² = −8(y − 3) a la general, x² + 6x − 12y + 33 = 0 y y² − 8x − 4y + 28 = 0 a la ordinaria; las trampas
     (y² = 8x, x² = 12y, x² = −20y, (x − 5)² = 8(y + 1) y x² − 6x − 8y + 25 = 0), y los dos ejemplos
     (x² − 4x − 12y − 8 = 0 y la antena de 80 cm de ancho y 10 cm de hondo, x² = 160y).
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-parabola.html), sacadas de sus datos:
     148 claves de sus 148 ejercicios.
     Cómo se arma la clave (las dos listas usan la misma; números enteros, con el signo menos como el guion de
     teclado y sin espacios):
       'p:e,h,k,p'   una parábola, por la letra que va al cuadrado (e = x o y), su vértice (h, k) y su p, en
                     cualquiera de sus formas y se pida lo que se pida: la ordinaria o la general, su vértice, su foco,
                     su directriz, su lado recto, hacia dónde abre o su ecuación (con el foco, con la directriz, con
                     el vértice y el foco, con el foco y la directriz o con un punto).
                     x² = 12y → 'p:x,0,0,3'; y² = −8x → 'p:y,0,0,-2'; (x + 3)² = 8(y − 1) → 'p:x,-3,1,2';
                     (y − 2)² = −12(x − 5) → 'p:y,5,2,-3'. Una general se completa primero:
                     x² + 6x − 12y + 33 = 0 es (x + 3)² = 12(y − 2) → 'p:x,-3,2,3'. Con el foco y la directriz, el
                     vértice queda a la mitad: F(4, −2) y x = −2 dan V(1, −2) y p = 3 → 'p:y,1,-2,3'.
     Cada ejercicio lleva la clave de su parábola: basta que esté en la lista para que no salga. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la escena (x² = 8y, que es y = x²/8) y la figura de hacia dónde abre
    'p:x,0,0,2', 'p:x,0,0,-2', 'p:y,0,0,2', 'p:y,0,0,-2',
    // con el vértice en el origen
    'p:x,0,0,3', 'p:x,0,0,-5',
    // con el vértice en V(h, k): leer, con el vértice y el foco, y con el foco y la directriz
    'p:x,-3,1,2', 'p:y,5,2,-3', 'p:x,-1,3,-4', 'p:y,1,-2,3',
    // la forma general: a la general y a la ordinaria (con x² y con y²)
    'p:x,4,3,-2', 'p:x,-3,2,3', 'p:y,3,2,2',
    // las trampas
    'p:x,5,-1,2', 'p:x,3,2,2',
    // ejemplo 1 y ejemplo 2 (la antena)
    'p:x,2,-1,3', 'p:x,0,0,40'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno: 148 claves de sus 148 ejercicios
    // (scratch/tareas/cuaderno/parabola/excluir-practica.json)
    'p:x,-1,8,3', 'p:x,-10,-3,-6', 'p:x,-10,7,-7', 'p:x,-10,7,5', 'p:x,-2,-3,1', 'p:x,-2,-9,-8', 'p:x,-2,4,-1',
    'p:x,-3,7,-2', 'p:x,-4,-5,2', 'p:x,-4,-5,3', 'p:x,-4,1,-1', 'p:x,-4,2,3', 'p:x,-5,-7,3', 'p:x,-6,-2,-3',
    'p:x,-6,-2,2', 'p:x,-6,-4,6', 'p:x,-7,-1,3', 'p:x,-7,3,6', 'p:x,-8,5,2', 'p:x,-9,6,8', 'p:x,0,-1,2',
    'p:x,0,-5,4', 'p:x,0,-6,5', 'p:x,0,-7,-1', 'p:x,0,-7,4', 'p:x,0,0,-10', 'p:x,0,0,-18', 'p:x,0,0,-20',
    'p:x,0,0,-21', 'p:x,0,0,-22', 'p:x,0,0,-25', 'p:x,0,0,-26', 'p:x,0,0,-27', 'p:x,0,0,-29', 'p:x,0,0,17',
    'p:x,0,0,19', 'p:x,0,0,23', 'p:x,0,0,24', 'p:x,0,0,28', 'p:x,0,0,30', 'p:x,0,0,35', 'p:x,0,0,45', 'p:x,0,0,50',
    'p:x,0,0,60', 'p:x,0,0,7', 'p:x,0,2,1', 'p:x,0,3,6', 'p:x,0,4,-1', 'p:x,0,4,5', 'p:x,0,6,-3', 'p:x,0,7,-6',
    'p:x,0,8,-18', 'p:x,0,8,-3', 'p:x,1,-1,-2', 'p:x,1,2,2', 'p:x,1,5,1', 'p:x,1,7,1', 'p:x,10,-3,7', 'p:x,2,-5,2',
    'p:x,2,5,1', 'p:x,2,7,-6', 'p:x,2,7,1', 'p:x,2,8,-1', 'p:x,3,-6,2', 'p:x,3,0,8', 'p:x,3,7,1', 'p:x,4,-1,-8',
    'p:x,4,-10,9', 'p:x,4,-4,1', 'p:x,4,-5,1', 'p:x,5,-10,11', 'p:x,5,-2,-4', 'p:x,5,-3,3', 'p:x,5,5,2',
    'p:x,6,-2,-5', 'p:x,6,-5,2', 'p:x,6,0,-2', 'p:x,6,1,-4', 'p:x,7,-3,-4', 'p:x,7,2,-4', 'p:x,8,-2,-5',
    'p:x,9,-7,-2', 'p:x,9,1,-7', 'p:y,-1,-4,3', 'p:y,-1,-6,-3', 'p:y,-2,-8,-7', 'p:y,-2,3,4', 'p:y,-2,5,5',
    'p:y,-2,6,-1', 'p:y,-2,8,2', 'p:y,-3,-3,1', 'p:y,-3,1,-6', 'p:y,-3,5,2', 'p:y,-3,7,-5', 'p:y,-4,2,-2',
    'p:y,-5,-8,-3', 'p:y,-6,-1,-5', 'p:y,-6,-2,4', 'p:y,-7,6,-2', 'p:y,-7,9,4', 'p:y,-8,10,-2', 'p:y,-8,4,-3',
    'p:y,-9,0,4', 'p:y,-9,5,2', 'p:y,0,0,-10', 'p:y,0,0,-11', 'p:y,0,0,-19', 'p:y,0,0,-20', 'p:y,0,0,-24',
    'p:y,0,0,-26', 'p:y,0,0,-27', 'p:y,0,0,-29', 'p:y,0,0,17', 'p:y,0,0,18', 'p:y,0,0,21', 'p:y,0,0,22',
    'p:y,0,0,23', 'p:y,0,0,25', 'p:y,0,0,28', 'p:y,0,0,30', 'p:y,0,0,32', 'p:y,0,0,36', 'p:y,0,5,5', 'p:y,1,-5,-3',
    'p:y,1,-7,2', 'p:y,1,-9,6', 'p:y,1,2,-1', 'p:y,1,4,2', 'p:y,10,-5,-10', 'p:y,10,6,-6', 'p:y,2,-2,-1',
    'p:y,3,-4,-12', 'p:y,3,-4,6', 'p:y,3,-5,1', 'p:y,3,-8,2', 'p:y,3,1,3', 'p:y,4,-3,1', 'p:y,4,-7,10', 'p:y,4,2,5',
    'p:y,4,9,-1', 'p:y,5,6,-3', 'p:y,6,-1,-1', 'p:y,6,1,2', 'p:y,7,-6,-4', 'p:y,8,0,-5', 'p:y,8,2,-4', 'p:y,8,3,7',
    'p:y,9,-10,-8'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }
  function clave(eje, h, k, p) { return 'p:' + eje + ',' + h + ',' + k + ',' + p; }
  M.parabola = { EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto, clave: clave };

  /* ---------- Ensamble ---------- */
  // Una opción se lee de cabeza: ningún número pasa de 400.
  function legible(h) {
    var n = h.replace(/<sup>2<\/sup>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').match(/\d+/g) || [];
    for (var i = 0; i < n.length; i++) if (+n[i] > 400) return false;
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
  function plano(lista) { return ' ' + lista.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }
  function datos(o) { o.claves = [clave(o.eje, o.h, o.k, o.p)]; return o; }

  // Dónde queda un punto respecto de otro, en palabras: «arriba», «abajo», «a la derecha», «a la izquierda».
  function rumbo(eje, p) { return ABRE_MIN[abreA(eje, p)].replace('hacia ', ''); }
  // «La x va al cuadrado: abre hacia arriba o hacia abajo.»
  function queEje(eje) {
    return eje === 'x' ? 'La x va al cuadrado: abre hacia arriba o hacia abajo' : 'La y va al cuadrado: abre a la derecha o a la izquierda';
  }

  /* ================= par-origen ================= */
  var PMAX_ORIGEN = [0, 12, 14, 16];

  function armaOrigen(nivel) {
    var tipo = sorteo(nivel === 1 ? [['lee', 1.6], ['foco', 1], ['dir', 0.7], ['punto', 0.7]]
      : nivel === 2 ? [['lee', 1.3], ['foco', 0.9], ['dir', 1], ['punto', 1.2]]
        : [['lee', 1], ['foco', 0.7], ['dir', 1], ['punto', 1.6]]);
    if (tipo === 'foco') return armaOrigenFoco(nivel);
    if (tipo === 'dir') return armaOrigenDirectriz(nivel);
    if (tipo === 'punto') return armaOrigenPunto(nivel);
    return armaOrigenLee(nivel);
  }

  function armaOrigenLee(nivel) {
    var eje = coin() ? 'x' : 'y', p = nz(-PMAX_ORIGEN[nivel], PMAX_ORIGEN[nivel]), c = 4 * p;
    var que = sorteo(nivel === 1 ? [['fd', 1.4], ['abre', 1], ['lado', 0.6]] : [['fd', 1.2], ['abre', 0.7], ['lado', 1]]);
    var enun = ordinaria(eje, 0, 0, c), f = focoDe(eje, 0, 0, p), d = dirDe(eje, 0, 0, p);
    var pasoP = 'En ' + enun + ', 4p = ' + num(c) + ', así que p = ' + num(p) + '.';
    var fijas = [], otras = [], respaldo = [], correcta, pasos, ask;
    var meta = { tema: 'Vértice en el origen' };
    if (que === 'fd') {
      ask = 'Su foco y su directriz';
      correcta = valFD(f, d);
      pasos = [pasoP, 'El foco, a p del vértice: ' + negritas('F' + pto(f[0], f[1])) + '. La directriz, del otro lado: ' + negritas(d[0] + ' = ' + num(d[1])) + '.'];
      var tail = plano(pasos);
      fijas.push({ val: valFD(focoDe(eje, 0, 0, c), dirDe(eje, 0, 0, c)), err: 'El foco está a p del vértice, no a 4p.' + tail });
      fijas.push({ val: valFD(f, [d[0], p]), err: 'La directriz va del lado contrario al foco.' + tail });
      otras.push({ val: valFD(focoDe(otra(eje), 0, 0, p), dirDe(otra(eje), 0, 0, p)), err: queEje(eje) + ', y el foco está sobre el eje ' + otra(eje) + '.' + tail });
      otras.push({ val: valFD(focoDe(eje, 0, 0, -p), dirDe(eje, 0, 0, -p)), err: 'El signo de p dice hacia dónde abre: p = ' + num(p) + ' es ' + (p > 0 ? 'positivo' : 'negativo') + '.' + tail });
      if (Math.abs(p) > 1) otras.push({ val: valFD(focoDe(eje, 0, 0, 2 * p), dirDe(eje, 0, 0, 2 * p)), err: 'Dividiste entre 2; 4p se divide entre 4.' + tail });
      respaldo.push({ val: valFD(focoDe(eje, 0, 0, c), [d[0], c]), err: 'El foco está a p del vértice, no a 4p, y la directriz va del otro lado.' + tail });
    } else if (que === 'abre') {
      ask = 'Hacia dónde abre';
      var a = abreA(eje, p);
      correcta = valAbre(a);
      pasos = [queEje(eje) + '.', 'Con 4p = ' + num(c) + ', p es ' + (p > 0 ? 'positivo' : 'negativo') + ': ' + negritas(ABRE_MIN[a]) + '.'];
      var tailA = plano(pasos);
      fijas.push({ val: valAbre(abreA(eje, -p)), err: 'El signo de p dice el lado: con 4p = ' + num(c) + ', p es ' + (p > 0 ? 'positivo' : 'negativo') + '.' + tailA });
      fijas.push({ val: valAbre(abreA(otra(eje), p)), err: queEje(eje) + (eje === 'x' ? ', no a un lado.' : ', no hacia arriba ni hacia abajo.') + tailA });
      fijas.push({ val: valAbre(abreA(otra(eje), -p)), err: queEje(eje) + ', y con p ' + (p > 0 ? 'positivo' : 'negativo') + ', ' + ABRE_MIN[a] + '.' + tailA });
    } else {
      ask = 'Su lado recto';
      var lr = Math.abs(c), q = Math.abs(p);
      correcta = valNum(lr);
      var ext = eje === 'x' ? pto(-2 * q, p) + ' a ' + pto(2 * q, p) : pto(p, -2 * q) + ' a ' + pto(p, 2 * q);
      pasos = [pasoP, 'El lado recto mide |4p| = ' + negritas(String(lr)) + ': de ' + ext + ', a la altura del foco.'];
      var tailL = plano(pasos);
      fijas.push({ val: valNum(q), err: 'Ése es p, del vértice al foco; el lado recto mide |4p|.' + tailL });
      fijas.push({ val: valNum(2 * q), err: 'Ésa es la distancia del foco a la directriz, 2p; el lado recto mide 4p.' + tailL });
      otras.push({ val: valNum(8 * q), err: '4p ya es todo el ancho, de un extremo al otro: no se duplica.' + tailL });
      if (c < 0) otras.push({ val: valNum(c), err: 'Es un largo: no lleva signo. |' + num(c) + '| = ' + lr + '.' + tailL });
      respaldo.push({ val: valNum(q * q), err: 'El lado recto no lleva cuadrados: es |4p|.' + tailL });
    }
    meta.ask = ask; meta.pasos = pasos;
    meta.datos = datos({ subtipo: 'lee-' + que, eje: eje, h: 0, k: 0, p: p, correcta: correcta.k });
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, meta);
  }

  function armaOrigenFoco(nivel) {
    var eje = coin() ? 'x' : 'y', p = nz(-PMAX_ORIGEN[nivel], PMAX_ORIGEN[nivel]), c = 4 * p;
    var f = focoDe(eje, 0, 0, p), correcta = valOrd(eje, 0, 0, c), r = rumbo(eje, p);
    var pasos = ['El foco F' + pto(f[0], f[1]) + ' está ' + ponerDel(r) + ' vértice, a ' + Math.abs(p) +
      ': p = ' + num(p) + ' y abre ' + ABRE_MIN[abreA(eje, p)] + '.', 'Va ' + cuad(eje) + ' y 4p = ' + cuatroP(p) + ': ' + negritas(ordinaria(eje, 0, 0, c)) + '.'];
    var tail = plano(pasos), fijas = [], otras = [], respaldo = [];
    fijas.push({ val: valOrd(eje, 0, 0, p), err: 'Del otro lado va 4p, no p.' + tail });
    fijas.push({ val: valOrd(otra(eje), 0, 0, c), err: 'El foco está sobre el eje ' + otra(eje) + ': abre ' + (eje === 'x' ? 'hacia arriba o hacia abajo' : 'a un lado') + ', y va ' + cuad(eje) + '.' + tail });
    otras.push({ val: valOrd(eje, 0, 0, -c), err: 'El foco está ' + ponerDel(r) + ' vértice: p = ' + num(p) + '.' + tail });
    if (Math.abs(p) > 1) otras.push({ val: valOrd(eje, 0, 0, 2 * p), err: 'Va 4p, no 2p.' + tail });
    respaldo.push({ val: valOrd(otra(eje), 0, 0, -c), err: 'El foco está sobre el eje ' + otra(eje) + ' y ' + ponerDel(r) + ' vértice.' + tail });
    respaldo.push({ val: valOrd(eje, 0, 0, -p), err: 'Del otro lado va 4p, con el signo de p.' + tail });
    return armar('Vértice en el origen y foco F' + pto(f[0], f[1]), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Vértice en el origen', ask: 'Su ecuación', texto: true, pasos: pasos,
      datos: datos({ subtipo: 'foco', eje: eje, h: 0, k: 0, p: p, correcta: correcta.k })
    });
  }
  // «arriba del», «abajo del», «a la derecha del», «a la izquierda del».
  function ponerDel(r) { return r + ' del'; }

  function armaOrigenDirectriz(nivel) {
    var eje = coin() ? 'x' : 'y', p = nz(-PMAX_ORIGEN[nivel], PMAX_ORIGEN[nivel]), c = 4 * p;
    var d = dirDe(eje, 0, 0, p), f = focoDe(eje, 0, 0, p), correcta = valOrd(eje, 0, 0, c);
    var pasos = ['El foco va del otro lado de la directriz: F' + pto(f[0], f[1]) + ', así que p = ' + num(p) + '.',
      'Va ' + cuad(eje) + ' y 4p = ' + cuatroP(p) + ': ' + negritas(ordinaria(eje, 0, 0, c)) + '.'];
    var tail = plano(pasos), fijas = [], otras = [], respaldo = [];
    var tipoDir = d[0] === 'y' ? 'horizontal' : 'vertical';
    fijas.push({ val: valOrd(eje, 0, 0, -c), err: 'La directriz va del lado contrario al foco: con ' + d[0] + ' = ' + num(d[1]) + ', p = ' + num(p) + '.' + tail });
    fijas.push({ val: valOrd(otra(eje), 0, 0, c), err: 'Una directriz ' + tipoDir + ', ' + d[0] + ' = ' + num(d[1]) + ', da una parábola que abre ' +
      (eje === 'x' ? 'hacia arriba o hacia abajo' : 'a un lado') + ': va ' + cuad(eje) + '.' + tail });
    otras.push({ val: valOrd(eje, 0, 0, p), err: 'Del otro lado va 4p, no p.' + tail });
    otras.push({ val: valOrd(eje, 0, 0, -p), err: 'Del otro lado va 4p, y el foco está del lado contrario a la directriz.' + tail });
    respaldo.push({ val: valOrd(otra(eje), 0, 0, -c), err: 'Con una directriz ' + tipoDir + ' va ' + cuad(eje) + ', y el foco del otro lado.' + tail });
    return armar('Vértice en el origen y directriz ' + rectaTxt(d[0], d[1]), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Vértice en el origen', ask: 'Su ecuación', texto: true, pasos: pasos,
      datos: datos({ subtipo: 'directriz', eje: eje, h: 0, k: 0, p: p, correcta: correcta.k })
    });
  }

  function armaOrigenPunto(nivel) {
    var eje, p, u, w, intento, P = PMAX_ORIGEN[nivel];
    // Con x² = 4py el punto es (u, w): u² = 4p · w. Con y² = 4px es (w, u): u² = 4p · w.
    for (intento = 0; intento < 400; intento++) {
      eje = coin() ? 'x' : 'y'; p = nz(-P, P); u = nz(-12, 12);
      if ((u * u) % (4 * p) !== 0) continue;
      w = u * u / (4 * p);
      if (Math.abs(w) > 12 || w === 0) continue;
      break;
    }
    var c = 4 * p, x0 = eje === 'x' ? u : w, y0 = eje === 'x' ? w : u, correcta = valOrd(eje, 0, 0, c);
    var cu = (u < 0 ? '(' + num(u) + ')' : u) + '<sup>2</sup>', porW = w < 0 ? '4p(' + num(w) + ')' : '4p · ' + w;
    var pasos = ['Abre ' + ABRE_MIN[abreA(eje, p)] + ': ' + cuad(eje) + ' = 4p' + otra(eje) + '. Con ' + pto(x0, y0) + ': ' + cu + ' = ' + porW + '.',
      u * u + ' = ' + porW + ', así que 4p = ' + u * u + ' ÷ ' + par(w) + ' = ' + num(c) + ': ' + negritas(ordinaria(eje, 0, 0, c)) + '.'];
    var tail = plano(pasos), fijas = [], otras = [], respaldo = [];
    fijas.push({ val: valOrd(eje, 0, 0, p), err: 'Ése es p; en la ecuación va 4p.' + tail });
    if (u % w === 0 && u / w !== c && u / w !== p) otras.push({ val: valOrd(eje, 0, 0, u / w), err: 'La ' + eje + ' va al cuadrado: ' + cu + ' = ' + u * u + '.' + tail });
    if (Math.abs(u * u * w) <= 400) otras.push({ val: valOrd(eje, 0, 0, u * u * w), err: 'Para despejar 4p, se divide: ' + u * u + ' ÷ ' + par(w) + ' = ' + num(c) + '.' + tail });
    if ((w * w) % u === 0) {
      otras.push({ val: valOrd(otra(eje), 0, 0, w * w / u), err: 'Abre ' + ABRE_MIN[abreA(eje, p)] + ': va ' + cuad(eje) + ', no ' + cuad(otra(eje)) + '.' + tail });
      if (w * w / u !== c && w * w / u !== p) otras.push({ val: valOrd(eje, 0, 0, w * w / u), err: 'Sustituiste las coordenadas al revés: la x del punto es ' + num(x0) + ' y la y, ' + num(y0) + '.' + tail });
    }
    otras.push({ val: valOrd(eje, 0, 0, -c), err: 'Abre ' + ABRE_MIN[abreA(eje, p)] + ': p es ' + (p > 0 ? 'positivo' : 'negativo') + '.' + tail });
    respaldo.push({ val: valOrd(otra(eje), 0, 0, c), err: 'Abre ' + ABRE_MIN[abreA(eje, p)] + ': va ' + cuad(eje) + ', no ' + cuad(otra(eje)) + '.' + tail });
    respaldo.push({ val: valOrd(eje, 0, 0, -p), err: 'Ése es p con el signo cambiado; va 4p = ' + num(c) + '.' + tail });
    return armar('Vértice en el origen, abre ' + ABRE_MIN[abreA(eje, p)] + ' y pasa por ' + pto(x0, y0), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Vértice en el origen', ask: 'Su ecuación', texto: true, pasos: pasos,
      datos: datos({ subtipo: 'punto', eje: eje, h: 0, k: 0, p: p, x: x0, y: y0, correcta: correcta.k })
    });
  }

  /* ================= par-vertice ================= */
  // Un vértice y un p: con el foco y la directriz de −12 a 12.
  function parabolaAzar(nivel) {
    var eje, h, k, p, f, d, lim = nivel === 1 ? 6 : nivel === 2 ? 9 : 10, P = nivel === 1 ? 4 : nivel === 2 ? 5 : 6;
    for (var intento = 0; intento < 300; intento++) {
      eje = coin() ? 'x' : 'y';
      h = nz(-lim, lim); k = nz(-lim, lim);
      if (nivel > 1 && coin(0.12)) { if (coin()) h = 0; else k = 0; }
      p = nz(-P, P);
      f = focoDe(eje, h, k, p); d = dirDe(eje, h, k, p);
      if (Math.abs(f[0]) > 12 || Math.abs(f[1]) > 12 || Math.abs(d[1]) > 12) continue;
      break;
    }
    return { eje: eje, h: h, k: k, p: p, c: 4 * p, f: f, d: d };
  }
  // «En (x − 3)², h = 3; en (y + 1), k = −1: el signo cambia.»
  function leeVertice(eje, h, k) {
    var bx = eje === 'x' ? binomio('x', h) : (h === 0 ? 'x' : '(' + menos('x', h) + ')');
    var by = eje === 'y' ? binomio('y', k) : (k === 0 ? 'y' : '(' + menos('y', k) + ')');
    return 'En ' + bx + ', h = ' + num(h) + '; en ' + by + ', k = ' + num(k) + (h || k ? ': el signo cambia.' : '.');
  }

  function armaVertice(nivel) {
    var tipo = sorteo(nivel === 1 ? [['vertice', 1], ['foco', 1.2], ['vf', 1]]
      : nivel === 2 ? [['vertice', 0.6], ['foco', 1], ['dir', 1], ['vf', 1], ['fd', 0.9]]
        : [['vertice', 0.3], ['foco', 1], ['dir', 1], ['vf', 0.9], ['fd', 1.3]]);
    if (tipo === 'vf') return armaVF(nivel);
    if (tipo === 'fd') return armaFD(nivel);
    return armaVerticeLee(nivel, tipo);
  }

  function armaVerticeLee(nivel, que) {
    var q = parabolaAzar(nivel), eje = q.eje, h = q.h, k = q.k, p = q.p, c = q.c, f = q.f, d = q.d;
    var enun = ordinaria(eje, h, k, c), correcta, pasos, ask, fijas = [], otras = [], respaldo = [];
    if (que === 'vertice') {
      ask = 'Su vértice';
      correcta = valVert(h, k);
      pasos = [leeVertice(eje, h, k), negritas('V' + pto(h, k)) + '.'];
      var tail = plano(pasos);
      fijas.push({ val: valVert(-h, -k), err: 'El vértice lleva el signo contrario al del paréntesis.' + tail });
      if (h !== 0 && k !== 0) otras.push({ val: coin() ? valVert(-h, k) : valVert(h, -k), err: 'El signo cambia en las dos coordenadas, no sólo en una.' + tail });
      if (h !== k) otras.push({ val: valVert(k, h), err: (eje === 'y' ? 'En ' + binomio('y', k) + ' está la k, aunque vaya primero: el vértice es (h, k).' : 'Invertiste las coordenadas: con x va h y con y va k.') + tail });
      otras.push({ val: valVert(f[0], f[1]), err: 'Ése es el foco, a p del vértice. El vértice sale de los paréntesis.' + tail });
      respaldo.push({ val: valVert(-k, -h), err: 'El signo cambia, y con x va h y con y va k.' + tail });
    } else if (que === 'foco') {
      ask = 'Su foco';
      correcta = valFoco(f[0], f[1]);
      var suma = eje === 'x' ? 'F(h, k + p) = F(' + num(h) + ', ' + sumaTxt(k, p) + ')' : 'F(h + p, k) = F(' + sumaTxt(h, p) + ', ' + num(k) + ')';
      pasos = [leeVertice(eje, h, k) + ' Y 4p = ' + num(c) + ', así que p = ' + num(p) + '.', 'El foco, a p del vértice: ' + suma + ' = ' + negritas('F' + pto(f[0], f[1])) + '.'];
      var tailF = plano(pasos);
      var f4 = focoDe(eje, h, k, c), fm = focoDe(eje, h, k, -p), fo = focoDe(otra(eje), h, k, p), fs = focoDe(eje, -h, -k, p);
      fijas.push({ val: valFoco(f4[0], f4[1]), err: 'El foco está a p del vértice, no a 4p.' + tailF });
      fijas.push({ val: valFoco(fm[0], fm[1]), err: 'El foco va hacia donde abre: ' + (eje === 'x' ? 'k + p' : 'h + p') + ', no ' + (eje === 'x' ? 'k − p' : 'h − p') + '.' + tailF });
      otras.push({ val: valFoco(fo[0], fo[1]), err: queEje(eje) + ': p se le suma a la ' + otra(eje) + ' del vértice.' + tailF });
      if ((eje === 'x' ? k : h) !== 0) otras.push({ val: valFoco(eje === 'x' ? h : p, eje === 'x' ? p : k), err: 'El foco se mueve con el vértice: a la ' + otra(eje) + ' del vértice se le suma p.' + tailF });
      if (h !== 0 || k !== 0) otras.push({ val: valFoco(fs[0], fs[1]), err: 'El vértice lleva el signo contrario al del paréntesis.' + tailF });
    } else {
      ask = 'Su directriz';
      correcta = valDir(d[0], d[1]);
      var base = eje === 'x' ? k : h, otraBase = eje === 'x' ? h : k;
      pasos = [leeVertice(eje, h, k) + ' Y 4p = ' + num(c) + ', así que p = ' + num(p) + '.', 'La directriz, a p del vértice, del otro lado: ' +
        negritas(d[0] + ' = ' + restaTxt(base, p) + ' = ' + num(d[1])) + '.'];
      var tailD = plano(pasos);
      fijas.push({ val: valDir(d[0], base + p), err: 'La directriz va del lado contrario al foco: ' + (eje === 'x' ? 'k − p' : 'h − p') + '.' + tailD });
      if (base !== 0) fijas.push({ val: valDir(d[0], -p), err: 'La directriz se mueve con el vértice: ' + (eje === 'x' ? 'k − p' : 'h − p') + '.' + tailD });
      otras.push({ val: valDir(d[0], base - c), err: 'La directriz está a p del vértice, no a 4p.' + tailD });
      otras.push({ val: valDir(otra(d[0]), otraBase - p), err: queEje(eje) + ', y la directriz es ' + (eje === 'x' ? 'horizontal: y = k − p' : 'vertical: x = h − p') + '.' + tailD });
      if (base !== 0) otras.push({ val: valDir(d[0], -base - p), err: 'El vértice lleva el signo contrario al del paréntesis.' + tailD });
      respaldo.push({ val: valDir(d[0], base + c), err: 'La directriz está a p del vértice y del lado contrario al foco.' + tailD });
    }
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Vértice fuera del origen', ask: ask, pasos: pasos,
      datos: datos({ subtipo: 'lee-' + que, eje: eje, h: h, k: k, p: p, correcta: correcta.k })
    });
  }

  function armaVF(nivel) {
    var q = parabolaAzar(nivel), eje = q.eje, h = q.h, k = q.k, p = q.p, c = q.c, f = q.f;
    var correcta = valOrd(eje, h, k, c), r = rumbo(eje, p);
    var dV = eje === 'x' ? k : h, dF = eje === 'x' ? f[1] : f[0];
    var pasos = ['El foco está ' + ponerDel(r) + ' vértice: p = ' + restaTxt(dF, dV) + ' = ' + num(p) + ' y 4p = ' + num(c) + '.',
      'Con V' + pto(h, k) + ': ' + negritas(ordinaria(eje, h, k, c)) + '.'];
    var tail = plano(pasos), fijas = [], otras = [], respaldo = [];
    fijas.push({ val: valOrd(eje, h, k, p), err: 'Del otro lado va 4p, no p.' + tail });
    fijas.push({ val: valOrd(eje, -h, -k, c), err: 'El paréntesis lleva el signo contrario al del vértice.' + tail });
    otras.push({ val: valOrd(otra(eje), h, k, c), err: 'El foco está ' + ponerDel(r) + ' vértice: ' + (eje === 'x' ? 'abre hacia arriba o hacia abajo, y va (x − h)<sup>2</sup>' : 'abre a un lado, y va (y − k)<sup>2</sup>') + '.' + tail });
    otras.push({ val: valOrd(eje, h, k, -c), err: 'El foco está ' + ponerDel(r) + ' vértice: p = ' + num(p) + '.' + tail });
    var mal = dF + dV;
    if (mal !== p && mal !== 0 && mal !== -p) otras.push({ val: valOrd(eje, h, k, 4 * mal), err: 'p es la distancia del vértice al foco: se resta, ' + restaTxt(dF, dV) + ' = ' + num(p) + '.' + tail });
    respaldo.push({ val: valOrd(eje, -h, -k, p), err: 'El paréntesis lleva el signo contrario al del vértice, y del otro lado va 4p.' + tail });
    return armar('Vértice V' + pto(h, k) + ' y foco F' + pto(f[0], f[1]), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Vértice fuera del origen', ask: 'Su ecuación', texto: true, pasos: pasos,
      datos: datos({ subtipo: 'vertice-foco', eje: eje, h: h, k: k, p: p, f: f, correcta: correcta.k })
    });
  }

  function armaFD(nivel) {
    var q = parabolaAzar(nivel), eje = q.eje, h = q.h, k = q.k, p = q.p, c = q.c, f = q.f, d = q.d;
    var correcta = valOrd(eje, h, k, c), r = rumbo(eje, p);
    var dF = eje === 'x' ? f[1] : f[0], dV = eje === 'x' ? k : h, letra = eje === 'x' ? 'k' : 'h';
    var pasos = ['El vértice queda a la mitad: ' + letra + ' = (' + sumaTxt(dF, d[1]) + ') ÷ 2 = ' + num(dV) + '; V' + pto(h, k) + '.',
      'p = ' + restaTxt(dF, dV) + ' = ' + num(p) + ' y 4p = ' + num(c) + ': ' + negritas(ordinaria(eje, h, k, c)) + '.'];
    var tail = plano(pasos), fijas = [], otras = [], respaldo = [];
    var tipoDir = d[0] === 'y' ? 'horizontal' : 'vertical';
    fijas.push({ val: valOrd(eje, h, k, 8 * p), err: 'p va del vértice al foco: es la mitad de la distancia entre el foco y la directriz.' + tail });
    fijas.push({ val: valOrd(eje, f[0], f[1], c), err: 'El vértice no es el foco: queda a la mitad, entre el foco y la directriz.' + tail });
    otras.push({ val: valOrd(eje, h, k, -c), err: 'El foco está ' + r + ' de la directriz: abre hacia allá y p = ' + num(p) + '.' + tail });
    otras.push({ val: valOrd(otra(eje), h, k, c), err: 'Una directriz ' + tipoDir + ' da una parábola que abre ' + (eje === 'x' ? 'hacia arriba o hacia abajo' : 'a un lado') + ': va ' +
      (eje === 'x' ? '(x − h)<sup>2</sup>' : '(y − k)<sup>2</sup>') + '.' + tail });
    otras.push({ val: eje === 'x' ? valOrd(eje, h, d[1], c) : valOrd(eje, d[1], k, c), err: 'El vértice queda a la mitad, no sobre la directriz.' + tail });
    respaldo.push({ val: valOrd(eje, h, k, 2 * p), err: 'Del otro lado va 4p, y p es la mitad de la distancia del foco a la directriz.' + tail });
    return armar('Foco F' + pto(f[0], f[1]) + ' y directriz ' + rectaTxt(d[0], d[1]), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Vértice fuera del origen', ask: 'Su ecuación', texto: true, pasos: pasos,
      datos: datos({ subtipo: 'foco-directriz', eje: eje, h: h, k: k, p: p, f: f, d: d, correcta: correcta.k })
    });
  }

  /* ================= par-general ================= */
  // La general de la parábola: con x², D = −2h, E = −4p y F = h² + 4pk; con y², D = −4p, E = −2k y F = k² + 4ph.
  // a es la coordenada del vértice de la letra que va al cuadrado y b, la de la otra.
  function generalDe(eje, h, k, p) {
    var a = eje === 'x' ? h : k, b = eje === 'x' ? k : h, sq = -2 * a, lin = -4 * p, F = a * a + 4 * p * b;
    return { a: a, b: b, sq: sq, lin: lin, F: F, D: eje === 'x' ? sq : lin, E: eje === 'x' ? lin : sq };
  }
  // Con los números de la letra al cuadrado (sq) y de la otra (lin): D y E en su lugar.
  function valGenSL(eje, sq, lin, F) { return eje === 'x' ? valGen(eje, sq, lin, F) : valGen(eje, lin, sq, F); }
  // La ordinaria con la coordenada a (de la letra al cuadrado) y b (de la otra).
  function valOrdAB(eje, a, b, c) { return eje === 'x' ? valOrd(eje, a, b, c) : valOrd(eje, b, a, c); }

  function parabolaGeneral(nivel) {
    var eje, h, k, p, g, lim = nivel === 1 ? 6 : nivel === 2 ? 8 : 10, P = nivel === 1 ? 3 : nivel === 2 ? 4 : 5;
    for (var intento = 0; intento < 300; intento++) {
      eje = coin() ? 'x' : 'y';
      h = nz(-lim, lim); k = nz(-lim, lim); p = nz(-P, P);
      if (nivel === 3 && coin(0.15)) { if (coin()) h = 0; else k = 0; }
      g = generalDe(eje, h, k, p);
      var f = focoDe(eje, h, k, p), d = dirDe(eje, h, k, p);
      if (Math.abs(f[0]) > 12 || Math.abs(f[1]) > 12 || Math.abs(d[1]) > 12) continue;
      if (g.a === 0 && nivel < 3) continue;
      if (Math.abs(g.F) > (nivel === 1 ? 80 : 150) || g.F === 0) continue;
      break;
    }
    return { eje: eje, h: h, k: k, p: p, c: 4 * p, g: g };
  }

  function armaGeneral(nivel) {
    var tipo = sorteo(nivel === 1 ? [['ag', 1.3], ['ga', 0.8]] : nivel === 2 ? [['ag', 1], ['ga', 1.2], ['gv', 0.6]]
      : [['ag', 0.6], ['ga', 1.2], ['gv', 0.6], ['gf', 0.6]]);
    if (tipo === 'ga') return armaAOrdinaria(nivel);
    if (tipo === 'gv' || tipo === 'gf') return armaDesdeGeneral(nivel, tipo);
    return armaAGeneral(nivel);
  }

  function armaAGeneral(nivel) {
    var q = parabolaGeneral(nivel), eje = q.eje, h = q.h, k = q.k, p = q.p, c = q.c, g = q.g, a = g.a, b = g.b, ot = otra(eje);
    var correcta = valGenSL(eje, g.sq, g.lin, g.F);
    var des = cuad(eje) + sigue(g.sq, eje) + sigue(a * a, '');
    var pasos = ['Desarrolla: ' + des + ' = ' + lineal(c, ot, -c * b) + '.', 'Todo a la izquierda: ' + negritas(generalH(eje, g.D, g.E, g.F)) + '.'];
    var tail = plano(pasos), fijas = [], otras = [], respaldo = [];
    if (a !== 0) fijas.push({ val: valGenSL(eje, 0, g.lin, g.F), err: binomio(eje, a) + ' no es ' + cuad(eje) + ' + ' + a * a + ': le falta el doble producto, ' + primero(g.sq, eje) + '.' + tail });
    fijas.push({ val: valGenSL(eje, g.sq, -g.lin, a * a - 4 * p * b), err: 'Al pasar ' + lado(c, ot, b) + ' a la izquierda, sus dos términos cambian de signo.' + tail });
    if (a !== 0) otras.push({ val: valGenSL(eje, -g.sq, g.lin, g.F), err: 'El doble producto lleva el signo del paréntesis: ' + binomio(eje, a) + ' = ' + des + '.' + tail });
    if (b !== 0) otras.push({ val: valGenSL(eje, g.sq, g.lin, a * a + b), err: 'El ' + num(c) + ' multiplica a los dos términos: ' + lado(c, ot, b) + ' = ' + lineal(c, ot, -c * b) + '.' + tail });
    otras.push({ val: valGenSL(eje, g.sq, -g.lin, g.F), err: 'Al pasar ' + primero(c, ot) + ' a la izquierda, cambia de signo.' + tail });
    if (a !== 0) otras.push({ val: valGenSL(eje, g.sq, g.lin, 4 * p * b), err: 'Te faltó el ' + a * a + ' del binomio: ' + binomio(eje, a) + ' = ' + des + '.' + tail });
    respaldo.push({ val: valGenSL(eje, -g.sq, -g.lin, g.F), err: 'El doble producto lleva el signo del paréntesis, y ' + primero(c, ot) + ' cambia de signo al pasar.' + tail });
    return armar(ordinaria(eje, h, k, c), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Forma general', ask: 'Su forma general', pasos: pasos,
      datos: datos({ subtipo: 'a-general', eje: eje, h: h, k: k, p: p, D: g.D, E: g.E, F: g.F, correcta: correcta.k })
    });
  }

  // Los pasos de completar el cuadrado: «Deja sola la x: x² − 6x = 8y − 25.» y «Suma 9 de los dos lados:
  // (x − 3)² = 8y − 16 = 8(y − 2).» Sin la x sola (a = 0) no hay que completar: sólo se saca el factor común.
  function completa(eje, g, c) {
    var ot = otra(eje), derecha = lineal(-g.lin, ot, -g.F), b = g.b;
    var cadena = binomio(eje, g.a) + ' = ' + lineal(c, ot, g.a * g.a - g.F) + (b !== 0 ? ' = ' + lado(c, ot, b) : '') + '.';
    if (g.a === 0) return ['Deja sola la ' + eje + '<sup>2</sup>: ' + cadena];
    return ['Deja sola la ' + eje + ': ' + cuad(eje) + sigue(g.sq, eje) + ' = ' + derecha + '.',
      'Suma ' + g.a * g.a + ' de los dos lados: ' + cadena];
  }

  function armaAOrdinaria(nivel) {
    var q = parabolaGeneral(nivel), eje = q.eje, h = q.h, k = q.k, p = q.p, c = q.c, g = q.g, a = g.a, b = g.b, ot = otra(eje);
    var correcta = valOrd(eje, h, k, c);
    var pasos = completa(eje, g, c).concat(['Es ' + negritas(ordinaria(eje, h, k, c)) + '.']);
    var tail = plano(pasos), fijas = [], otras = [], respaldo = [];
    if (a !== 0) fijas.push({ val: valOrdAB(eje, -a, b, c), err: 'La mitad de ' + num(g.sq) + ' es ' + num(-a) + ': ' + cuad(eje) + sigue(g.sq, eje) + ' sale de ' + binomio(eje, a) + '.' + tail });
    if (b !== 0) fijas.push({ val: valOrdAB(eje, a, c * b, c), err: 'Al sacar el factor común, el número también se divide: ' + lineal(c, ot, -c * b) + ' = ' + lado(c, ot, b) + '.' + tail });
    if (a !== 0) otras.push({ val: valOrdAB(eje, 2 * a, b, c), err: 'Te faltó la mitad: ' + cuad(eje) + sigue(g.sq, eje) + ' sale de ' + binomio(eje, a) + '.' + tail });
    if (a !== 0 && g.F % c === 0 && g.F / c !== b) otras.push({ val: valOrdAB(eje, a, g.F / c, c), err: 'Lo que sumas de un lado lo sumas del otro: suma ' + a * a + ' también a la derecha.' + tail });
    otras.push({ val: valOrdAB(eje, a, -b, -c), err: 'Al pasar ' + primero(g.lin, ot) + ' al otro lado, cambia de signo.' + tail });
    respaldo.push({ val: valOrdAB(eje, -a, -b, -c), err: 'El paréntesis lleva la mitad de ' + num(g.sq) + ', y ' + primero(g.lin, ot) + ' cambia de signo al pasar.' + tail });
    respaldo.push({ val: valOrdAB(eje, a, b, -c), err: 'Al pasar ' + primero(g.lin, ot) + ' al otro lado, cambia de signo.' + tail });
    return armar(generalH(eje, g.D, g.E, g.F), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Forma general', ask: 'Su forma ordinaria', pasos: pasos,
      datos: datos({ subtipo: 'a-ordinaria', eje: eje, h: h, k: k, p: p, D: g.D, E: g.E, F: g.F, correcta: correcta.k })
    });
  }

  function armaDesdeGeneral(nivel, que) {
    var q = parabolaGeneral(nivel), eje = q.eje, h = q.h, k = q.k, p = q.p, c = q.c, g = q.g, a = g.a, b = g.b, ot = otra(eje);
    var pc = completa(eje, g, c), fijas = [], otras = [], respaldo = [];
    // Un vértice (con a de la letra al cuadrado y b de la otra) como punto (h, k).
    var V = function (A, B) { return eje === 'x' ? [A, B] : [B, A]; };
    var conP = function (A, B, pp) { var v = V(A, B); return focoDe(eje, v[0], v[1], pp); };
    var correcta, pasos, ask;
    if (que === 'gv') {
      ask = 'Su vértice';
      correcta = valVert(h, k);
      pasos = pc.concat(['El vértice: ' + negritas('V' + pto(h, k)) + '.']);
    } else {
      ask = 'Su foco';
      var f = focoDe(eje, h, k, p);
      correcta = valFoco(f[0], f[1]);
      pasos = [pc.join(' '), 'V' + pto(h, k) + ' y p = ' + num(p) + ': ' + negritas('F' + pto(f[0], f[1])) + '.'];
    }
    var tail = plano(pasos);
    var opcion = function (A, B, pp, err) {
      var pt = que === 'gv' ? V(A, B) : conP(A, B, pp);
      return { val: que === 'gv' ? valVert(pt[0], pt[1]) : valFoco(pt[0], pt[1]), err: err + tail };
    };
    if (a !== 0) fijas.push(opcion(-a, b, p, 'La mitad de ' + num(g.sq) + ' es ' + num(-a) + ': ' + cuad(eje) + sigue(g.sq, eje) + ' sale de ' + binomio(eje, a) + '.'));
    if (b !== 0) fijas.push(opcion(a, c * b, p, 'Al sacar el factor común, el número también se divide: ' + lineal(c, ot, -c * b) + ' = ' + lado(c, ot, b) + '.'));
    if (a !== 0 && g.F % c === 0 && g.F / c !== b) otras.push(opcion(a, g.F / c, p, 'Lo que sumas de un lado lo sumas del otro: suma ' + a * a + ' también a la derecha.'));
    if (b !== 0) otras.push(opcion(a, -b, -p, 'Al pasar ' + primero(g.lin, ot) + ' al otro lado, cambia de signo.'));
    if (a !== 0) otras.push(opcion(2 * a, b, p, 'Te faltó la mitad: ' + cuad(eje) + sigue(g.sq, eje) + ' sale de ' + binomio(eje, a) + '.'));
    if (que === 'gf') {
      otras.push(opcion(a, b, c, 'El foco está a p del vértice, no a 4p.'));
      otras.push({ val: valFoco(h, k), err: 'Ése es el vértice; el foco está a p de él.' + tail });
    } else {
      var ff = focoDe(eje, h, k, p);
      otras.push({ val: valVert(ff[0], ff[1]), err: 'Ése es el foco, a p del vértice.' + tail });
    }
    respaldo.push(opcion(-a, -b, p, 'El vértice sale de la ordinaria, con el signo contrario al de cada paréntesis.'));
    return armar(generalH(eje, g.D, g.E, g.F), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Forma general', ask: ask, pasos: pasos,
      datos: datos({ subtipo: que === 'gv' ? 'vertice-general' : 'foco-general', eje: eje, h: h, k: k, p: p, D: g.D, E: g.E, F: g.F, correcta: correcta.k })
    });
  }

  M.GENERADORES['par-origen'] = sinRepetir(armaOrigen);
  M.GENERADORES['par-vertice'] = sinRepetir(armaVertice);
  M.GENERADORES['par-general'] = sinRepetir(armaGeneral);
})();
