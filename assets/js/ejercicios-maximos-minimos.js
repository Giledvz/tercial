/*
 * ejercicios-maximos-minimos.js — generadores de la semana 23 (Matemáticas): máximos y mínimos. Las derivadas
 * sucesivas, dónde crece y dónde decrece una función, sus puntos críticos, los máximos y mínimos relativos (con el
 * criterio de la primera y el de la segunda derivada) y absolutos en un intervalo cerrado, la concavidad y los puntos
 * de inflexión, la velocidad y la aceleración, y los problemas de optimización, para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cuatro
 * generadores, con tres niveles cada uno. Todo sale exacto y sin calculadora: coeficientes enteros de −10 a 10 (en
 * los problemas, los números de cada situación), puntos críticos e inflexiones enteros (en el nivel 3, también
 * mitades, como ½ o −3/2), resultados enteros o fracciones reducidas. Cada respuesta va en una sola forma, y sus
 * distractores en la misma: un punto, (1, 4); un intervalo abierto, con ∞ si no tiene fin, (−∞, 3) o (1, 3); los
 * puntos críticos, «x = 1 y x = 3»; una derivada, como polinomio de mayor a menor potencia; una conclusión con su
 * razón, «Un máximo: f''(1) = −6»; en los problemas, el número con su unidad.
 *
 *   mm-crece        dónde crece o decrece (una parábola en el nivel 1; una cúbica, con sus críticos enteros o con
 *                   una mitad, en el 2 y el 3); los puntos críticos; si crece o decrece en un punto; y las derivadas
 *                   sucesivas: la segunda de una cúbica o de una cuártica, la tercera, la segunda en un punto y la
 *                   segunda de c/xⁿ. Los errores: el otro lado del vértice o de los críticos (ahí hace lo contrario),
 *                   el signo al despejar, olvidar el 2 que baja de x², tomar la altura por la x, olvidar el término
 *                   de x al derivar, quedarse con un solo crítico, tomar la inflexión por un crítico, no dividir
 *                   entre 2 en 2x − 1 = 0; leer al revés el signo de f', equivocar su signo, decidir con f o con f'';
 *                   quedarse en la primera derivada o pasarse a la tercera, bajar un solo exponente, dejar la
 *                   constante, sustituir −a, y con c/xⁿ, el signo de (−n)(−n − 1) o restar hacia arriba.
 *   mm-extremos     el máximo o el mínimo relativo (el vértice de una parábola, los de una cúbica); qué hay en un
 *                   punto crítico, con el criterio de la primera derivada (nivel 1), con el de la segunda (2 y 3) y
 *                   cuando f'' = 0 no decide (3); y el máximo o el mínimo absoluto en [a, b] (una parábola en el 2,
 *                   una cúbica en el 3). Los errores: dar el otro extremo, el punto sin su altura, el signo al
 *                   despejar, x y y al revés, el punto de inflexión, el corte con el eje y; leer al revés el cambio
 *                   de signo o el signo de f'', equivocar la cuenta de f'', confundir f' = 0 con la inflexión, creer
 *                   que f'' = 0 quiere decir que no hay extremo o que hay inflexión; en el intervalo, quedarse con el
 *                   extremo relativo, no comparar los extremos del intervalo o contar un crítico que está fuera.
 *   mm-concavidad   dónde es cóncava hacia arriba o hacia abajo (una cúbica; en el nivel 3, una cuártica); el punto
 *                   de inflexión (en el 3, los dos de una cuártica, o ninguno si f'' no cambia de signo); y cómo es la
 *                   curva en un punto. Los errores: el otro lado, el signo al despejar, derivar 3x² como 3x, tomar la
 *                   altura por la x, dar un máximo o un mínimo por inflexión, quedarse con una sola inflexión, ver
 *                   una inflexión donde f'' = 0 sin cambiar de signo, leer al revés el signo de f'', decidir con f'.
 *   mm-problemas    una caja sin tapa (de una lámina cuadrada en el nivel 2, rectangular en el 3), un terreno junto a
 *                   una barda, el rectángulo de perímetro fijo (y en el 3, el de área fija), dos números de suma fija,
 *                   el precio que da más ingreso, la velocidad y la aceleración de un móvil, cuándo se detiene un auto
 *                   que frena y la altura máxima de una pelota. Los errores: la solución que no tiene sentido (un
 *                   cuadro que deja la caja sin base), el cubo, cortar una sola vez de cada lado, el área de la base,
 *                   cercar cuatro lados o tres iguales, P − x en lugar de P − 2x, el lado en lugar del área, cada
 *                   número en lugar del producto, sumar en vez de multiplicar, el precio que no vende nada, los
 *                   artículos en lugar del precio, la posición o la aceleración en lugar de la velocidad, olvidar el
 *                   2 o un término al derivar, y resolver s = 0 en lugar de v = 0.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una
 * correcta, y cada falsa es un error real con su explicación. Cada val trae { k, h }: la clave para comparar y lo
 * que se ve. meta.datos guarda los números del ejercicio para comprobarlo con un script aparte. Ninguno repite un
 * ejemplo resuelto de la lección (EN_LA_LECCION), un ejercicio de la tarea (EN_LA_TAREA) ni una pregunta de la guía
 * (DE_LA_GUIA). En el nivel 2, el del reto, cada pregunta cabe en el reto: la pregunta y el enunciado juntos, hasta
 * 120 caracteres; cada opción, hasta 45; y los pasos, el «porque», hasta 170.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NBSP = ' ';   // «f(x) = …», «en x = 3» y «18 cm» no se parten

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

  /* ---------- Racionales: { n, d }, con d > 0 y reducidos ---------- */
  function Q(n, d) {
    if (d === undefined) d = 1;
    if (d < 0) { n = -n; d = -d; }
    var g = mcd(n, d);
    return { n: (n / g) || 0, d: d / g };
  }
  function qMas(a, b) { return Q(a.n * b.d + b.n * a.d, a.d * b.d); }
  function qPor(a, b) { return Q(a.n * b.n, a.d * b.d); }
  function qNeg(a) { return Q(-a.n, a.d); }
  function qCmp(a, b) { return a.n * b.d - b.n * a.d; }
  function qIgual(a, b) { return qCmp(a, b) === 0; }
  function qMedio(a, b) { return qPor(qMas(a, b), Q(1, 2)); }
  // Un polinomio de coeficientes enteros (c[g] acompaña a x^g) en un racional, exacto.
  function qValor(c, x) {
    var r = Q(0);
    for (var g = c.length - 1; g >= 0; g--) r = qMas(qPor(r, x), Q(c[g] || 0));
    return r;
  }

  /* ---------- Escritura ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  // Con coma en los miles, como se escribe en México: 1,800.
  function miles(n) { return (n < 0 ? MIN : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function sup(e) { return '<sup>' + e + '</sup>'; }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function negritas(s) { return '<b>' + s + '</b>'; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  // Un racional, apilado (en los enunciados y las opciones) o en una línea (en la prosa de los pasos).
  function qS(q) { return q.d === 1 ? num(q.n) : (q.n < 0 ? MIN : '') + fr(Math.abs(q.n), q.d); }
  function qL(q) { return q.d === 1 ? num(q.n) : num(q.n) + '/' + q.d; }
  function qK(q) { return q.n + '/' + q.d; }
  function puntoL(x, y) { return '(' + qL(x) + ', ' + qL(y) + ')'; }
  function intervaloL(a, b) { return '(' + (a ? qL(a) : MIN + '∞') + ', ' + (b ? qL(b) : '∞') + ')'; }
  // Un polinomio en x (o en t), de mayor a menor potencia: c[g] es el coeficiente de x^g.
  function pol(c, v) {
    v = v || 'x';
    var out = '', primero = true;
    for (var g = c.length - 1; g >= 0; g--) {
      var k = c[g];
      if (!k) continue;
      var a = Math.abs(k);
      var t = g === 0 ? String(a) : (a === 1 ? '' : a) + v + (g > 1 ? sup(g) : '');
      out += primero ? (k < 0 ? MIN : '') + t : (k < 0 ? ' ' + MIN + ' ' : ' + ') + t;
      primero = false;
    }
    return primero ? '0' : out;
  }
  function valor(c, x) { var s = 0; for (var g = 0; g < c.length; g++) s += (c[g] || 0) * Math.pow(x, g); return s; }
  function deriva(c) { var d = []; for (var g = 1; g < c.length; g++) d[g - 1] = g * (c[g] || 0); return d.length ? d : [0]; }
  function limpia(c) { return c.map(function (v) { return v || 0; }); }
  function coef(K) { return K === 1 ? '' : K === -1 ? MIN : num(K); }
  function factorX(p) { return p === 0 ? 'x' : '(x ' + (p > 0 ? MIN + ' ' + p : '+ ' + (-p)) + ')'; }
  function factor2X(m) { return '(2x ' + (m > 0 ? MIN + ' ' + m : '+ ' + (-m)) + ')'; }
  // K(x − p)(x − q), con la x sola adelante: «3(x − 1)(x − 3)», «−6x(x + 2)».
  function factorizada(K, p, q) {
    var f = [factorX(p), factorX(q)];
    if (f[1] === 'x') f.reverse();
    return coef(K) + f.join('');
  }
  function enunF(co, extra) { return 'f(x)' + NBSP + '=' + NBSP + pol(co) + (extra || ''); }
  function enX(a) { return ', en x' + NBSP + '=' + NBSP + qS(a); }

  // El texto sin etiquetas, para las claves: «x^3-6x^2+9x», «3/x^2». Una fracción apilada se escribe arriba/abajo.
  function plano(h) {
    return String(h)
      .replace(/<span class="fr"><span class="fr__n">(.*?)<\/span><span class="fr__d">(.*?)<\/span><\/span>/g, '$1/$2')
      .replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/<[^>]+>/g, '').replace(/[\s ]+/g, '').replace(/−/g, '-');
  }

  /* ---------- Respuestas: { k: clave para comparar, h: lo que se ve } ---------- */
  function vQ(q) { return { k: 'q:' + qK(q), h: qS(q) }; }
  function vN(n) { return vQ(Q(n)); }
  function vNm(n) { return { k: 'q:' + n + '/1', h: miles(n) }; }   // en los problemas: 1,800
  function vPol(c) { return { k: 't:' + plano(pol(c)), h: pol(c) }; }
  function vPunto(x, y) { return { k: 'p:' + qK(x) + ',' + qK(y), h: '(' + qS(x) + ', ' + qS(y) + ')' }; }
  // Varios puntos, de izquierda a derecha: «(0, 3) y (2, −13)».
  function vPuntos(lista) {
    var l = lista.slice().sort(function (a, b) { return qCmp(a[0], b[0]); });
    return {
      k: 'p:' + l.map(function (p) { return qK(p[0]) + ',' + qK(p[1]); }).join(';'),
      h: l.map(function (p) { return '(' + qS(p[0]) + ', ' + qS(p[1]) + ')'; }).join(' y ')
    };
  }
  // Un intervalo abierto; a o b en null es −∞ o ∞.
  function vIntervalo(a, b) {
    return { k: 'i:' + (a ? qK(a) : '-inf') + ',' + (b ? qK(b) : 'inf'), h: '(' + (a ? qS(a) : MIN + '∞') + ', ' + (b ? qS(b) : '∞') + ')' };
  }
  // Los puntos críticos, de menor a mayor y sin repetir: «x = −1 y x = 3».
  function vCriticos(lista) {
    var l = lista.slice().sort(qCmp), u = [];
    l.forEach(function (q) { if (!u.length || !qIgual(u[u.length - 1], q)) u.push(q); });
    return { k: 'c:' + u.map(qK).join(','), h: u.map(function (q) { return 'x' + NBSP + '=' + NBSP + qS(q); }).join(' y ') };
  }
  function vTexto(h) { return { k: 't:' + plano(h), h: h }; }
  // Un número con su unidad: «432 cm³», «4.5 cm», «10/3 cm».
  function vU(n, unidad) { return { k: 'u:' + n + '|' + plano(unidad), h: (Math.round(n) === n ? miles(n) : String(n)) + NBSP + unidad }; }
  function vQU(q, unidad) { return { k: 'u:' + (q.n / q.d) + '|' + plano(unidad), h: qS(q) + NBSP + unidad }; }
  function vPesos(n) { return { k: 'u:' + n + '|$', h: '$' + miles(n) }; }
  var NO_TIENE = { k: 'ninguno', h: 'No tiene' };
  var CM2 = 'cm' + sup(2), CM3 = 'cm' + sup(3), M2 = 'm' + sup(2), MS2 = 'm/s' + sup(2);

  /* ---------- Lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve matematicas/maximos-minimos.html: las escenas (la tangente sobre
     f(x) = x³ − 6x² + 9x y la caja de una lámina cuadrada de 12 cm); en las reglas, f(x) = x² − 6x + 1 (dónde crece,
     su mínimo y, en [0, 4], sus extremos absolutos), x³ (f'(0) = 0 sin extremo), f(x) = 2x³ − 5x² + 4x − 7 (las
     derivadas sucesivas), x⁴ (f''(0) = 0 sin inflexión), s(t) = 5t² (la velocidad y la aceleración), los dos números
     que suman 20 y el rectángulo de 40 cm de perímetro; y los dos ejemplos: f(x) = x³ − 3x² − 9x + 5 y la caja de una
     lámina de 21 cm por 16 cm. La figura de «Crece y decrece», f(x) = x³/3 − x²/2 − 2x + 1, no tiene coeficientes
     enteros: la práctica nunca la da.
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-maximos-minimos.html).
     DE_LA_GUIA: las preguntas de la guía UNAM: y = x(x − 4)² en [0, 4], desarrollada (la de la gráfica no es un
     polinomio de coeficientes enteros: la práctica nunca la da).
     Cómo se arma la clave (las tres listas usan la misma). Una función se escribe tal como la escribe la práctica,
     sin espacios, con el guion de teclado como signo menos y ^ para las potencias; los polinomios van de mayor a menor
     potencia, sin coeficientes 1 («x^3», no «1x^3») y sin términos que valgan 0; c/xⁿ va como «3/x^2».
       'f|función'        cualquier ejercicio de esa función, se pida lo que se pida: 'f|x^3-6x^2+9x', 'f|3/x^2'.
       'f|función|a'      sólo lo que se pide en x = a (un entero o una fracción, «1/2»): 'f|x^3-6x^2+9x|2'.
       'f|función|[a,b]'  sólo el extremo absoluto en ese intervalo: 'f|x^2-6x+1|[0,4]'.
       's|posición'       la posición de un móvil, en t: 's|5t^2', 's|2t^3-9t^2+12t' (y 's|posición|t' en un
                          instante: 's|5t^2|3').
       'frena|posición'   el auto que frena: 'frena|20t-2t^2'.
       'tiro|posición'    la pelota que se lanza hacia arriba: 'tiro|-5t^2+30t'.
       'caja|L'           la caja de una lámina cuadrada de L cm: 'caja|12'; 'caja|axb' si es de a por b: 'caja|16x10'.
       'corral|P'         el terreno junto a la barda con P m de malla: 'corral|60'.
       'rect|P'           el rectángulo de P cm de perímetro: 'rect|36'; 'area|A', el de A cm² de área: 'area|36'.
       'suma|S'           dos números que suman S, su producto máximo: 'suma|20'; 'cuadrados|S', la suma mínima de sus
                          cuadrados; 'xy2|S', el primero por el cuadrado del segundo.
       'precio|A-Bx'      la tienda que vende A − Bx artículos a x pesos: 'precio|120-2x'.
     Cada ejercicio lleva su 'f|función' (o la de su situación) y, si es en un punto o en un intervalo, también la
     larga: basta que una de sus claves esté en una lista para que no salga. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {}, DE_LA_GUIA = {};
  [
    // las escenas
    'f|x^3-6x^2+9x', 'caja|12',
    // las reglas
    'f|x^2-6x+1', 'f|x^3', 'f|2x^3-5x^2+4x-7', 'f|x^4', 's|5t^2', 'suma|20', 'rect|40',
    // ejemplo 1 y ejemplo 2
    'f|x^3-3x^2-9x+5', 'caja|21x16'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-maximos-minimos.html): sus 110 claves
    'caja|16x10', 'caja|18', 'corral|40', 'frena|-t^2+16t', 'f|-2x^2-8x+1', 'f|-2x^3-3x^2+5', 'f|-2x^3-6x^2+3',
    'f|-2x^4+3x^3', 'f|-3x^3+9x^2-9x+2|[0,2]', 'f|-4x^2+4x+2', 'f|-4x^3+6x^2+1|[-1,2]', 'f|-x^2-10x|[-3,0]',
    'f|-x^3+3x+1|[-3,3]', 'f|-x^3-2x+5', 'f|-x^3-3x^2+2', 'f|-x^3-3x^2-3x+1', 'f|-x^4+2x^2+3', 'f|-x^4+4x^3',
    'f|-x^4+4x^3-6x^2', 'f|-x^4+7x^2', 'f|-x^4-4x^3+2', 'f|-x^5+5x^4', 'f|12/x', 'f|2x^2+10x-1|[-2,1]',
    'f|2x^3+5x^2-4', 'f|2x^3+9x^2+1', 'f|2x^3+x-4', 'f|2x^3-6x+1', 'f|2x^3-6x^2+3', 'f|2x^3-6x^2+6x',
    'f|2x^3-9x^2+5|[-1,4]', 'f|2x^3-9x^2+x', 'f|2x^4-3x^2+6', 'f|2x^4-4x^2+3', 'f|2x^4-4x^3-4x^2|[-1,3]',
    'f|2x^4-8x^3+8x^2', 'f|2x^4-8x^3|[-1,2]', 'f|2x^4-x', 'f|3x^2+10x-8', 'f|3x^2-6x+1|[-1,2]',
    'f|3x^3-3x^2-3x|[0,2]', 'f|3x^3-9x+2', 'f|3x^3-9x^2+4', 'f|3x^4+2x^3-x', 'f|3x^4-4x^3', 'f|3x^4-6x^2+1',
    'f|3x^4-8x^3+1', 'f|3x^4-8x^3+6x^2', 'f|3x^5-10x^3', 'f|3x^5-5x^3', 'f|3x^5-x^2', 'f|4x^2+8x+1', 'f|4x^3+6x^2-x',
    'f|4x^3-3x+1', 'f|4x^3-3x^2', 'f|4x^3-3x^2-6x', 'f|4x^3-6x^2-9x', 'f|4x^3-7x^2+2', 'f|4x^3-9x^2+1',
    'f|4x^4-2x^2+1', 'f|5x^2+10x-3', 'f|5x^2+2x-1', 'f|5x^3-x^2+8x', 'f|6x^2-6x+1', 'f|6x^3-2x|[-1,1]',
    'f|6x^3-9x^2+2', 'f|7/x^2', 'f|8x^3-6x+1', 'f|8x^3-6x^2+1', 'f|9x^3-3x+1', 'f|x^3+3x^2-9x', 'f|x^3+4x^2',
    'f|x^3+6x^2+2x', 'f|x^3+6x^2+9x', 'f|x^3+6x^2-2', 'f|x^3-3x', 'f|x^3-7x^2', 'f|x^3-8x^2|-2', 'f|x^3-9x^2+3x',
    'f|x^4+2x^3+1', 'f|x^4+2x^3-9x^2', 'f|x^4+4x^3+6x^2', 'f|x^4-10x^2|1', 'f|x^4-2x^3+x^2', 'f|x^4-4x+2',
    'f|x^4-4x^3+4x^2', 'f|x^4-4x^3+6x^2-4x+3', 'f|x^4-4x^3-8x^2', 'f|x^4-6x^2+2x', 'f|x^4-6x^2-8x', 'f|x^4-6x^3+9x',
    'f|x^4-8x^2+2', 'f|x^4-8x^3+10x^2', 'f|x^5+2x^4', 'f|x^5-10x^2', 'f|x^5-4x^3', 'f|x^5-5x', 'f|x^5-5x^4+5x^3',
    'precio|180-3x', 'rect|100', 'suma|70', 's|-t^3+6t^2', 's|2t^3-12t^2+24t', 's|5t^2+4t|3', 's|6t^2+5t|2',
    's|t^3+4t^2-2t|1', 's|t^3-6t^2-15t', 's|t^3-9t^2+15t', 's|t^3-9t^2+30t', 'tiro|-5t^2+20t+3'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  [
    // la guía: y = x(x − 4)², 0 ≤ x ≤ 4
    'f|x^3-8x^2+16x', 'f|x^3-8x^2+16x|[0,4]'
  ].forEach(function (k) { DE_LA_GUIA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k] || DE_LA_GUIA[k]); }
  M.maximosMinimos = { EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, DE_LA_GUIA: DE_LA_GUIA, yaResuelto: yaResuelto, plano: plano };

  /* ---------- Ensamble ---------- */
  // Una opción se lee de cabeza: ningún número pasa del límite (400 con funciones; en los problemas, 3,000).
  var LIMITE = 400;
  function legible(h, limite) {
    var n = String(h).replace(/<sup>[^<]*<\/sup>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ')
      .replace(/(\d),(\d{3})/g, '$1$2').match(/\d+/g) || [];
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
  // Reintenta hasta tener cuatro opciones y un ejercicio que no esté resuelto en la lección, la tarea o la guía.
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
  function claveF(co, extra) {
    var f = 'f|' + plano(pol(co));
    return extra === undefined ? [f] : [f, f + '|' + extra];
  }
  function fin(enunciado, correcta, grupos, meta, limite) {
    return armar(enunciado, correcta, grupos, meta, limite);
  }

  /* ================= Las funciones ================= */
  // Una parábola con vértice entero (h, k), h ≠ 0: f(x) = ax² + bx + c, con b = −2ah.
  function parabola(aes, hmax) {
    var a = azar(aes), h, m = hmax || 5;
    do { h = nz(-m, m); } while (Math.abs(2 * a * h) > 10);
    var co = limpia([rint(-9, 9), -2 * a * h, a]);
    return { co: co, a: a, h: h, k: valor(co, h) };
  }
  // Una cúbica con sus dos puntos críticos enteros p < q: f'(x) = K(x − p)(x − q), con K = 3s (coeficiente
  // principal s = ±1) o K = 6s (coeficiente principal 2s). Los pares dejan los coeficientes entre −10 y 10.
  var PARES_1 = [[-3, -1], [-3, 1], [-1, 1], [-1, 3], [1, 3], [0, 2], [-2, 0], [0, 4], [-4, 0], [0, 6], [-6, 0]];
  var PARES_2 = [[-1, 1], [0, 1], [-1, 0], [0, 2], [-2, 0], [0, 3], [-3, 0]];
  function cubica(tipos, signo) {
    var tipo = azar(tipos), s = signo || azar([1, -1]), k = rint(-9, 9), pq, p, q, co, K;
    if (tipo === 1) { pq = azar(PARES_1); p = pq[0]; q = pq[1]; K = 3 * s; co = [k, 3 * s * p * q, -3 * s * (p + q) / 2, s]; }
    else { pq = azar(PARES_2); p = pq[0]; q = pq[1]; K = 6 * s; co = [k, 6 * s * p * q, -3 * s * (p + q), 2 * s]; }
    return { co: limpia(co), s: s, K: K, p: Q(p), q: Q(q), fp: factorizada(K, p, q), tipo: tipo };
  }
  // Nivel 3: uno de los críticos es una mitad, m/2: f'(x) = 6s(2x − m)(x − q).
  var PARES_3 = [[1, -1], [1, 0], [1, 1], [-1, -1], [-1, 0], [-1, 1], [3, 0], [-3, 0]];
  function cubicaMitad(signo) {
    var mq = azar(PARES_3), m = mq[0], q = mq[1], s = signo || azar([1, -1]), k = rint(-9, 9);
    var co = limpia([k, 6 * s * m * q, -3 * s * (2 * q + m), 4 * s]);
    var a = Q(m, 2), b = Q(q), menor = qCmp(a, b) < 0;
    var fp = coef(6 * s) + (q === 0 ? 'x' + factor2X(m) : factor2X(m) + factorX(q));
    return { co: co, s: s, p: menor ? a : b, q: menor ? b : a, m: m, qq: q, fp: fp, tipo: 3 };
  }
  // Con coeficiente principal positivo, la cúbica sube, baja y sube: el máximo es el crítico de la izquierda.
  function extremosDe(F) { return F.s > 0 ? { max: F.p, min: F.q } : { max: F.q, min: F.p }; }
  // Un polinomio al azar de grado g, con su coeficiente principal entre los de «principal».
  function polAzar(g, principal, rango) {
    var c;
    do {
      c = [];
      for (var i = 0; i < g; i++) c[i] = coin(0.75) ? rint(-rango, rango) : 0;
      c[g] = azar(principal);
    } while (c.filter(Boolean).length < 3);
    return limpia(c);
  }

  /* ================= mm-crece ================= */
  function creceIntervalo(nivel) {
    var fijas = [], otras = [], respaldo = [], pasos, correcta, co, tail, pide;
    if (nivel === 1) {
      var P;
      do { P = parabola([1, -1, 2, -2]); } while ([P.h, -P.h, 2 * P.h].indexOf(P.k) !== -1);
      co = P.co; pide = coin() ? 'decrece' : 'crece';
      var izq = (P.a > 0) === (pide === 'decrece');   // la respuesta es (−∞, h)
      var lado = function (v) { return izq ? vIntervalo(null, Q(v)) : vIntervalo(Q(v), null); };
      var dp = pol(deriva(co));
      correcta = lado(P.h);
      pasos = ['f\'(x) = ' + dp + ' vale 0 en x = ' + num(P.h) + '.',
        (P.a > 0 ? 'Antes es negativa y después, positiva' : 'Antes es positiva y después, negativa') + ': ' + pide +
        ' en ' + negritas(izq ? intervaloL(null, Q(P.h)) : intervaloL(Q(P.h), null)) + '.'];
      tail = cola(pasos);
      fijas.push({ val: izq ? vIntervalo(Q(P.h), null) : vIntervalo(null, Q(P.h)), err: 'Ahí f\'(x) ' + (pide === 'decrece' ? '> 0: crece.' : '&lt; 0: decrece.') + tail });
      otras.push({ val: lado(-P.h), err: 'Cuida el signo al despejar: ' + dp + ' = 0 da x = ' + num(P.h) + '.' + tail });
      otras.push({ val: lado(2 * P.h), err: 'Al derivar x² baja el 2: f\'(x) = ' + dp + '.' + tail });
      otras.push({ val: lado(P.k), err: 'El intervalo va en x; ' + num(P.k) + ' es la altura del vértice.' + tail });
    } else {
      var F = nivel === 2 ? cubica([1, 2]) : cubicaMitad();
      co = F.co; pide = F.s > 0 ? 'decrece' : 'crece';
      var otro = F.s > 0 ? 'crece' : 'decrece', fuera = F.s > 0 ? '> 0' : '&lt; 0';
      correcta = vIntervalo(F.p, F.q);
      pasos = ['f\'(x) = ' + F.fp + ' vale 0 en x = ' + qL(F.p) + ' y en x = ' + qL(F.q) + '.',
        'Entre los dos, f\'(x) ' + (F.s > 0 ? '&lt; 0' : '> 0') + ': ' + pide + ' en ' + negritas(intervaloL(F.p, F.q)) + '.'];
      tail = cola(pasos);
      if (!qIgual(qMas(F.p, F.q), Q(0))) fijas.push({ val: vIntervalo(qNeg(F.q), qNeg(F.p)), err: 'Cuida los signos: ' + F.fp + ' = 0 da x = ' + qL(F.p) + ' y x = ' + qL(F.q) + '.' + tail });
      otras.push({ val: vIntervalo(null, F.p), err: 'Ahí f\'(x) ' + fuera + ': ' + otro + '.' + tail });
      otras.push({ val: vIntervalo(F.q, null), err: 'Ahí f\'(x) ' + fuera + ': también ' + otro + '.' + tail });
      var yp = qValor(co, F.p), yq = qValor(co, F.q);
      otras.push({ val: qCmp(yp, yq) < 0 ? vIntervalo(yp, yq) : vIntervalo(yq, yp), err: 'Ésas son las alturas de los puntos críticos; el intervalo va en x.' + tail });
      if (F.tipo === 3) {
        if (F.m !== F.qq) {
          var mm = Q(F.m), qq = Q(F.qq);
          fijas.push({ val: qCmp(mm, qq) < 0 ? vIntervalo(mm, qq) : vIntervalo(qq, mm), err: factor2X(F.m).replace(/[()]/g, '') + ' = 0 da x = ' + qL(Q(F.m, 2)) + ': falta dividir entre 2.' + tail });
        }
      } else if (co[1] !== 0 && !qIgual(qMas(F.p, F.q), Q(0))) {
        var s0 = qMas(F.p, F.q);
        respaldo.push({ val: qCmp(s0, Q(0)) < 0 ? vIntervalo(s0, Q(0)) : vIntervalo(Q(0), s0), err: 'La derivada de ' + pol([0, co[1]]) + ' es ' + num(co[1]) + ': no se va.' + tail });
      }
    }
    return fin(enunF(co), correcta, { fijas: fijas, otras: otras, respaldo: respaldo },
      { tema: 'Crece y decrece', ask: 'El intervalo donde ' + pide, texto: false, pasos: pasos, datos: { subtipo: 'intervalo', pide: pide, co: co, claves: claveF(co) } });
  }

  function creceCritico(nivel) {
    var fijas = [], otras = [], respaldo = [], pasos, correcta, co, tail;
    if (nivel === 1 && coin()) {
      var P;
      do { P = parabola([1, -1, 2, -2]); } while ([P.h, -P.h, 2 * P.h, 0].indexOf(P.k) !== -1);
      co = P.co;
      var dp = pol(deriva(co));
      correcta = vCriticos([Q(P.h)]);
      pasos = ['f\'(x) = ' + dp + '.', 'Vale 0 en ' + negritas('x = ' + num(P.h)) + ': el vértice.'];
      tail = cola(pasos);
      fijas.push({ val: vCriticos([Q(-P.h)]), err: 'Cuida el signo al despejar: ' + dp + ' = 0 da x = ' + num(P.h) + '.' + tail });
      otras.push({ val: vCriticos([Q(2 * P.h)]), err: 'Al derivar x² baja el 2: f\'(x) = ' + dp + '.' + tail });
      otras.push({ val: vCriticos([Q(P.k)]), err: num(P.k) + ' es f(' + num(P.h) + '), la altura; el punto crítico es el valor de x.' + tail });
      respaldo.push({ val: vCriticos([Q(0)]), err: 'En x = 0, f\'(0) = ' + num(co[1]) + ': no es 0.' + tail });
    } else {
      var F = nivel === 3 ? cubicaMitad() : cubica(nivel === 1 ? [1] : [1, 2]);
      co = F.co;
      var cr = 'x = ' + qL(F.p) + ' y x = ' + qL(F.q);
      correcta = vCriticos([F.p, F.q]);
      pasos = ['f\'(x) = ' + pol(deriva(co)) + ' = ' + F.fp + '.', 'Vale 0 en ' + negritas(cr) + '.'];
      tail = cola(pasos);
      if (!qIgual(qMas(F.p, F.q), Q(0))) fijas.push({ val: vCriticos([qNeg(F.p), qNeg(F.q)]), err: 'Cuida los signos: ' + F.fp + ' = 0 da ' + cr + '.' + tail });
      otras.push({ val: vCriticos([coin() ? F.p : F.q]), err: 'Son dos: f\'(x) = 0 tiene dos soluciones, ' + cr + '.' + tail });
      otras.push({ val: vCriticos([qMedio(F.p, F.q)]), err: 'Ahí f\'\'(x) = 0: es el punto de inflexión. Los críticos salen de f\'(x) = 0.' + tail });
      if (F.tipo === 3) {
        otras.push({ val: vCriticos([Q(F.m), Q(F.qq)]), err: factor2X(F.m).replace(/[()]/g, '') + ' = 0 da x = ' + qL(Q(F.m, 2)) + ': falta dividir entre 2.' + tail });
      } else if (co[1] !== 0 && !qIgual(qMas(F.p, F.q), Q(0))) {
        otras.push({ val: vCriticos([Q(0), qMas(F.p, F.q)]), err: 'La derivada de ' + pol([0, co[1]]) + ' es ' + num(co[1]) + ': no se va.' + tail });
      }
    }
    return fin(enunF(co), correcta, { fijas: fijas, otras: otras, respaldo: respaldo },
      { tema: 'Puntos críticos', ask: 'Los puntos críticos', texto: false, pasos: pasos, datos: { subtipo: 'critico', co: co, claves: claveF(co) } });
  }

  function creceSigno(nivel) {
    var co, a, d1, d2, fa, va, wa;
    do {
      if (nivel === 1) co = limpia([rint(-9, 9), nz(-9, 9), azar([1, -1, 2, -2])]);
      else if (nivel === 2) co = limpia([rint(-9, 9), rint(-9, 9), rint(-6, 6), azar([1, -1, 2, -2])]);
      else co = limpia([rint(-9, 9), rint(-9, 9), rint(-6, 6), rint(-4, 4), azar([1, -1])]);
      a = nz(-3, 3);
      d1 = deriva(co); d2 = deriva(d1);
      fa = valor(co, a); va = valor(d1, a); wa = valor(d2, a);
    } while (va === 0 || Math.abs(va) > 60 || Math.abs(fa) > 99);
    var crece = va > 0, fpa = 'f\'(' + num(a) + ') = ';
    var dice = function (sube) { return sube ? 'Crece' : 'Decrece'; };
    var correcta = vTexto(dice(crece) + ': ' + fpa + num(va));
    var pasos = ['f\'(x) = ' + pol(d1) + '.', fpa + num(va) + (crece ? ' > 0: ' : ' &lt; 0: ') + negritas(crece ? 'crece' : 'decrece') + '.'];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    fijas.push({ val: vTexto(dice(!crece) + ': ' + fpa + num(va)), err: (crece ? 'Con f\' > 0 la curva sube: crece.' : 'Con f\' &lt; 0 la curva baja: decrece.') + tail });
    otras.push({ val: vTexto(dice(!crece) + ': ' + fpa + num(-va)), err: 'Cuida los signos: ' + fpa + num(va) + '.' + tail });
    if (fa !== 0 && (fa > 0) !== crece) otras.push({ val: vTexto(dice(fa > 0) + ': f(' + num(a) + ') = ' + num(fa)), err: 'Lo dice el signo de f\', no el de f.' + tail });
    if (wa !== 0 && (wa > 0) !== crece) respaldo.push({ val: vTexto(dice(wa > 0) + ': f\'\'(' + num(a) + ') = ' + num(wa)), err: 'f\'\' dice hacia dónde se curva; si crece o decrece, lo dice f\'.' + tail });
    return fin(enunF(co, enX(Q(a))), correcta, { fijas: fijas, otras: otras, respaldo: respaldo },
      { tema: 'Crece y decrece', ask: 'Crece o decrece', texto: true, pasos: pasos, datos: { subtipo: 'signo', co: co, a: a, claves: claveF(co, num(a).replace(MIN, '-')) } });
  }

  // Las derivadas sucesivas: la segunda, la tercera, la segunda en un punto y la segunda de c/xⁿ.
  function sucesiva(nivel) {
    var que = nivel === 1 ? 'segunda' : nivel === 2 ? sorteo([['segunda', 1], ['punto', 1], ['tercera', 0.7]])
      : sorteo([['negativa', 1], ['tercera', 0.8], ['punto', 0.8]]);
    var fijas = [], otras = [], respaldo = [], pasos, correcta, co, tail, ask, enun, cl, d1, d2, d3, datos = { subtipo: 'sucesiva', que: que };
    if (que === 'negativa') {
      // f(x) = c/xⁿ = cx⁻ⁿ → f''(x) = c·n(n + 1)/xⁿ⁺²
      var c = azar([1, 2, 3, 4, 5, 6, -1, -2, -3, -4]), n = rint(1, 3), K = c * n * (n + 1);
      var xn = function (e) { return 'x' + (e > 1 ? sup(e) : ''); };
      var sobre = function (k, e) { return k === 0 ? '0' : (k < 0 ? MIN : '') + fr(Math.abs(k), xn(e)); };
      enun = 'f(x)' + NBSP + '=' + NBSP + sobre(c, n);
      ask = 'La segunda derivada';
      correcta = { k: 't:' + plano(sobre(K, n + 2)), h: sobre(K, n + 2) };
      pasos = ['Como potencia, f(x) = ' + (c === 1 ? '' : c === -1 ? MIN : num(c)) + 'x' + sup(MIN + n) + '; f\'(x) = ' + num(-c * n) + 'x' + sup(MIN + (n + 1)) + '.',
        'Otra vez: f\'\'(x) = ' + num(K) + 'x' + sup(MIN + (n + 2)) + ' = ' + negritas((K < 0 ? MIN : '') + Math.abs(K) + '/' + 'x' + sup(n + 2)) + '.'];
      tail = cola(pasos);
      var v1 = sobre(-c * n, n + 1), v2 = sobre(-K, n + 2), v3 = sobre(c * n * (n - 1), n), v4 = sobre(K, n + 1);
      fijas.push({ val: { k: 't:' + plano(v1), h: v1 }, err: 'Ésa es la primera derivada: falta derivar otra vez.' + tail });
      otras.push({ val: { k: 't:' + plano(v2), h: v2 }, err: 'Dos signos menos: (' + MIN + n + ')(' + MIN + (n + 1) + ') = ' + n * (n + 1) + ', positivo.' + tail });
      otras.push({ val: { k: 't:' + plano(v3), h: v3 }, err: 'Al exponente se le resta 1: de ' + MIN + n + ' pasa a ' + MIN + (n + 1) + ', no a ' + num(-n + 1) + '.' + tail });
      respaldo.push({ val: { k: 't:' + plano(v4), h: v4 }, err: 'En cada derivada el exponente baja 1: de ' + MIN + n + ' a ' + MIN + (n + 2) + '.' + tail });
      cl = ['f|' + plano(sobre(c, n))];
      datos.c = c; datos.n = n;
    } else if (que === 'segunda') {
      co = nivel === 1 ? polAzar(3, [1, -1, 2, -2, 3], 9) : polAzar(4, [1, -1, 2], 9);
      var g = co.length - 1;
      d1 = deriva(co); d2 = deriva(d1); d3 = deriva(d2);
      enun = enunF(co);
      ask = 'La segunda derivada';
      correcta = vPol(d2);
      pasos = ['f\'(x) = ' + pol(d1) + '.', 'Se deriva otra vez: f\'\'(x) = ' + negritas(pol(d2)) + '.'];
      tail = cola(pasos);
      var mal = [];
      for (var i = 2; i <= g; i++) mal[i - 2] = i * co[i];
      var mon = g === 3 ? '(x³)\'\' = 3 · 2x = 6x' : '(x⁴)\'\' = 4 · 3x² = 12x²';
      fijas.push({ val: vPol(d1), err: 'Ésa es la primera derivada: falta derivar otra vez.' + tail });
      otras.push({ val: vPol(d3), err: 'Derivaste tres veces; la segunda es una antes.' + tail });
      otras.push({ val: vPol(mal), err: 'En cada derivada baja un exponente: ' + mon + '.' + tail });
      if (co[1]) {
        var deja = d2.slice(); deja[0] = (deja[0] || 0) + co[1];
        otras.push({ val: vPol(deja), err: 'La derivada de ' + pol([0, co[1]]) + ' es ' + num(co[1]) + ', y la de ' + num(co[1]) + ' es 0: se va.' + tail });
      }
      cl = claveF(co);
      datos.co = co; datos.orden = 2;
    } else if (que === 'tercera') {
      co = polAzar(4, nivel === 2 ? [1, -1] : [1, -1, 2], 9);
      d1 = deriva(co); d2 = deriva(d1); d3 = deriva(d2);
      var d4 = deriva(d3);
      enun = enunF(co);
      ask = 'La tercera derivada';
      correcta = vPol(d3);
      pasos = ['f\'(x) = ' + pol(d1) + '; f\'\'(x) = ' + pol(d2) + '.', 'Una vez más: f\'\'\'(x) = ' + negritas(pol(d3)) + '.'];
      tail = cola(pasos);
      fijas.push({ val: vPol(d2), err: 'Ésa es la segunda derivada: falta derivar otra vez.' + tail });
      otras.push({ val: vPol(d4), err: 'Derivaste cuatro veces; la tercera es una antes.' + tail });
      otras.push({ val: vPol([3 * co[3], 4 * co[4]]), err: 'En cada derivada baja un exponente: (x⁴)\'\'\' = 4 · 3 · 2x = 24x.' + tail });
      respaldo.push({ val: vPol(d1), err: 'Ésa es la primera derivada.' + tail });
      cl = claveF(co);
      datos.co = co; datos.orden = 3;
    } else {
      // la segunda derivada en un punto
      var a, fa, va, wa, wm, ua;
      do {
        co = nivel === 2 ? polAzar(3, [1, -1, 2, -2], 9) : polAzar(4, [1, -1], 6);
        a = nz(-3, 3);
        d1 = deriva(co); d2 = deriva(d1); d3 = deriva(d2);
        fa = valor(co, a); va = valor(d1, a); wa = valor(d2, a); wm = valor(d2, -a); ua = valor(d3, a);
      } while (wa === 0 || Math.abs(wa) > 120 || Math.abs(fa) > 200 || Math.abs(va) > 200);
      enun = enunF(co, enX(Q(a)));
      ask = 'La segunda derivada en ese punto';
      correcta = vN(wa);
      pasos = ['f\'(x) = ' + pol(d1) + ' y f\'\'(x) = ' + pol(d2) + '.', 'En x = ' + num(a) + ': ' + negritas(num(wa)) + '.'];
      tail = cola(pasos);
      fijas.push({ val: vN(va), err: 'Ésa es f\'(' + num(a) + '), la primera derivada: falta derivar otra vez.' + tail });
      otras.push({ val: vN(fa), err: 'Ése es f(' + num(a) + '): falta derivar dos veces.' + tail });
      otras.push({ val: vN(wm), err: 'Sustituiste ' + num(-a) + ' en lugar de ' + num(a) + '.' + tail });
      respaldo.push({ val: vN(ua), err: 'Ésa es la tercera derivada en ' + num(a) + '.' + tail });
      cl = claveF(co, num(a).replace(MIN, '-'));
      datos.co = co; datos.a = a; datos.orden = 2;
    }
    datos.claves = cl;
    return fin(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo },
      { tema: 'Derivadas sucesivas', ask: ask, texto: false, pasos: pasos, datos: datos });
  }

  function armaCrece(nivel) {
    var que = sorteo(nivel === 1 ? [['intervalo', 1], ['critico', 1], ['signo', 0.8], ['sucesiva', 1]]
      : nivel === 2 ? [['intervalo', 1], ['critico', 0.8], ['signo', 0.8], ['sucesiva', 1]]
        : [['intervalo', 1], ['critico', 1], ['signo', 0.6], ['sucesiva', 1]]);
    if (que === 'intervalo') return creceIntervalo(nivel);
    if (que === 'critico') return creceCritico(nivel);
    if (que === 'signo') return creceSigno(nivel);
    return sucesiva(nivel);
  }

  /* ================= mm-extremos ================= */
  function extremoRelativo(nivel) {
    var fijas = [], otras = [], respaldo = [], pasos, correcta, co, tail, esMax;
    if (nivel === 1 && coin(0.55)) {
      var P;
      do { P = parabola([1, -1, 2, -2]); } while ([0, P.h].indexOf(P.k) !== -1 || P.co[0] === P.k);
      co = P.co; esMax = P.a < 0;
      var dp = pol(deriva(co));
      correcta = vPunto(Q(P.h), Q(P.k));
      pasos = ['f\'(x) = ' + dp + ' = 0 en x = ' + num(P.h) + ', y f(' + num(P.h) + ') = ' + num(P.k) + '.',
        'Abre hacia ' + (esMax ? 'abajo' : 'arriba') + ': el ' + (esMax ? 'máximo' : 'mínimo') + ' es ' + negritas(puntoL(Q(P.h), Q(P.k))) + '.'];
      tail = cola(pasos);
      fijas.push({ val: vPunto(Q(P.h), Q(0)), err: 'Falta la altura: el punto es (x, f(x)), con f(' + num(P.h) + ') = ' + num(P.k) + '.' + tail });
      otras.push({ val: vPunto(Q(-P.h), Q(valor(co, -P.h))), err: 'Cuida el signo al despejar: ' + dp + ' = 0 da x = ' + num(P.h) + '.' + tail });
      otras.push({ val: vPunto(Q(2 * P.h), Q(valor(co, 2 * P.h))), err: 'Al derivar x² baja el 2: f\'(x) = ' + dp + '.' + tail });
      otras.push({ val: vPunto(Q(P.k), Q(P.h)), err: 'Primero va x y luego y.' + tail });
      respaldo.push({ val: vPunto(Q(0), Q(co[0])), err: 'En x = 0 la curva corta el eje y; el ' + (esMax ? 'máximo' : 'mínimo') + ' está donde f\'(x) = 0.' + tail });
    } else {
      var F = nivel === 3 ? cubicaMitad() : cubica(nivel === 1 ? [1] : [1, 2]);
      co = F.co; esMax = coin();
      var E = extremosDe(F), x = esMax ? E.max : E.min, xo = esMax ? E.min : E.max;
      var y = qValor(co, x), yo = qValor(co, xo), w = qValor(deriva(deriva(co)), x);
      correcta = vPunto(x, y);
      pasos = ['f\'(x) = ' + F.fp + ' = 0 en x = ' + qL(F.p) + ' y x = ' + qL(F.q) + '.',
        'f\'\'(' + qL(x) + ') = ' + qL(w) + (esMax ? ' &lt; 0' : ' > 0') + ' y f(' + qL(x) + ') = ' + qL(y) + ': ' + negritas(puntoL(x, y)) + '.'];
      tail = cola(pasos);
      fijas.push({ val: vPunto(xo, yo), err: 'Ése es el ' + (esMax ? 'mínimo' : 'máximo') + ': ahí f\'\' ' + (esMax ? '> 0' : '&lt; 0') + '.' + tail });
      if (y.n !== 0) otras.push({ val: vPunto(x, Q(0)), err: 'Falta la altura: el punto es (x, f(x)), con f(' + qL(x) + ') = ' + qL(y) + '.' + tail });
      if (x.n !== 0 && !qIgual(qNeg(x), xo)) otras.push({ val: vPunto(qNeg(x), qValor(co, qNeg(x))), err: 'Cuida los signos: ' + F.fp + ' = 0 da x = ' + qL(F.p) + ' y x = ' + qL(F.q) + '.' + tail });
      if (!qIgual(x, y)) otras.push({ val: vPunto(y, x), err: 'Primero va x y luego y.' + tail });
      var mid = qMedio(F.p, F.q);
      respaldo.push({ val: vPunto(mid, qValor(co, mid)), err: 'Ése es el punto de inflexión: ahí f\'\' = 0.' + tail });
    }
    return fin(enunF(co), correcta, { fijas: fijas, otras: otras, respaldo: respaldo },
      { tema: 'Máximos y mínimos', ask: esMax ? 'El máximo relativo' : 'El mínimo relativo', texto: false, pasos: pasos, datos: { subtipo: 'relativo', esMax: esMax, co: co, claves: claveF(co) } });
  }

  // Qué hay en un punto crítico: el criterio de la primera derivada (nivel 1), el de la segunda (2 y 3), y cuando la
  // segunda vale 0 y hay que volver a la primera (3).
  function extremoCriterio(nivel) {
    var fijas = [], otras = [], respaldo = [], pasos, correcta, co, tail, a, extra, datos = { subtipo: 'criterio' };
    var PASA_MAX = 'f\' pasa de + a ' + MIN, PASA_MIN = 'f\' pasa de ' + MIN + ' a +', NO_CAMBIA = 'f\' no cambia de signo';
    if (nivel === 1) {
      var d1, izq, der;
      if (coin(0.7)) {
        var F = cubica([1]), E = extremosDe(F), esMax = coin();
        co = F.co; a = (esMax ? E.max : E.min).n;
        d1 = deriva(co); izq = valor(d1, a - 1); der = valor(d1, a + 1);
        var lados = 'f\'(' + num(a - 1) + ') = ' + num(izq) + ' y f\'(' + num(a + 1) + ') = ' + num(der);
        correcta = vTexto((esMax ? 'Un máximo: ' + PASA_MAX : 'Un mínimo: ' + PASA_MIN));
        pasos = ['f\'(x) = ' + F.fp + '; ' + lados + '.', 'Pasa de ' + (esMax ? '+ a ' + MIN : MIN + ' a +') + ': ' + negritas(esMax ? 'un máximo' : 'un mínimo') + '.'];
        tail = cola(pasos);
        fijas.push({ val: vTexto(esMax ? 'Un mínimo: ' + PASA_MAX : 'Un máximo: ' + PASA_MIN), err: (esMax ? 'Si f\' pasa de + a ' + MIN + ', la curva sube y luego baja: es un máximo.' : 'Si f\' pasa de ' + MIN + ' a +, la curva baja y luego sube: es un mínimo.') + tail });
        otras.push({ val: vTexto(esMax ? 'Un mínimo: ' + PASA_MIN : 'Un máximo: ' + PASA_MAX), err: 'Revisa los signos: ' + lados + '.' + tail });
        otras.push({ val: vTexto('Ninguno: ' + NO_CAMBIA), err: 'Sí cambia: ' + lados + '.' + tail });
        datos.hay = esMax ? 'max' : 'min';
      } else {
        // f(x) = s(x − r)³ + k: f'(x) = 3s(x − r)² no cambia de signo.
        var r = rint(-1, 1), s = azar([1, -1]), k = rint(-9, 9);
        co = limpia([-s * r * r * r + k, 3 * s * r * r, -3 * s * r, s]); a = r;
        d1 = deriva(co); izq = valor(d1, a - 1); der = valor(d1, a + 1);
        var lados2 = 'f\'(' + num(a - 1) + ') = ' + num(izq) + ' y f\'(' + num(a + 1) + ') = ' + num(der);
        correcta = vTexto('Ninguno: ' + NO_CAMBIA);
        pasos = ['f\'(x) = ' + pol(d1) + ' = ' + coef(3 * s) + (r === 0 ? 'x' + sup(2) : factorX(r) + sup(2)) + '; ' + lados2 + '.', 'No cambia de signo: ' + negritas('ni máximo ni mínimo') + '.'];
        tail = cola(pasos);
        fijas.push({ val: vTexto('Un máximo: ' + PASA_MAX), err: 'No pasa de + a ' + MIN + ': ' + lados2 + ', el mismo signo.' + tail });
        otras.push({ val: vTexto('Un mínimo: ' + PASA_MIN), err: 'No pasa de ' + MIN + ' a +: ' + lados2 + ', el mismo signo.' + tail });
        otras.push({ val: vTexto((s > 0 ? 'Un mínimo' : 'Un máximo') + ': f\'(' + num(a) + ') = 0'), err: 'f\'(' + num(a) + ') = 0 no basta: hay que ver si f\' cambia de signo.' + tail });
        datos.hay = 'ninguno';
      }
    } else {
      var usaCuartica = nivel === 3 && coin(0.4);
      if (!usaCuartica) {
        var G = nivel === 2 ? cubica([1, 2]) : cubicaMitad(), EE = extremosDe(G), esMax2 = coin();
        co = G.co;
        var xa = esMax2 ? EE.max : EE.min, w = qValor(deriva(deriva(co)), xa), fpp = 'f\'\'(' + qS(xa) + ') = ';
        correcta = vTexto((esMax2 ? 'Un máximo: ' : 'Un mínimo: ') + fpp + qS(w));
        pasos = ['f\'\'(x) = ' + pol(deriva(deriva(co))) + ', y f\'\'(' + qL(xa) + ') = ' + qL(w) + (esMax2 ? ' &lt; 0' : ' > 0') + '.',
          (esMax2 ? 'Montaña' : 'Taza') + ': ' + negritas(esMax2 ? 'un máximo' : 'un mínimo') + '.'];
        tail = cola(pasos);
        fijas.push({ val: vTexto((esMax2 ? 'Un mínimo: ' : 'Un máximo: ') + fpp + qS(w)), err: 'f\'\' &lt; 0 es montaña: máximo; f\'\' > 0 es taza: mínimo.' + tail });
        otras.push({ val: vTexto((esMax2 ? 'Un mínimo: ' : 'Un máximo: ') + fpp + qS(qNeg(w))), err: 'Cuida los signos: ' + 'f\'\'(' + qL(xa) + ') = ' + qL(w) + '.' + tail });
        otras.push({ val: vTexto('Un punto de inflexión: f\'(' + qS(xa) + ') = 0'), err: 'f\'(x) = 0 dice que la tangente es horizontal; en una inflexión cambia la concavidad.' + tail });
        a = xa;
        datos.hay = esMax2 ? 'max' : 'min';
      } else {
        // f(x) = s(x − r)⁴ + k: f''(r) = 0 no decide; f'(x) = 4s(x − r)³ sí cambia de signo.
        var r4 = rint(-1, 1), s4 = azar([1, -1]), k4 = rint(-9, 9);
        co = limpia([s4 * r4 * r4 * r4 * r4 + k4, -4 * s4 * r4 * r4 * r4, 6 * s4 * r4 * r4, -4 * s4 * r4, s4]);
        a = Q(r4);
        var d14 = deriva(co), iz4 = valor(d14, r4 - 1), de4 = valor(d14, r4 + 1);
        var lados4 = 'f\'(' + num(r4 - 1) + ') = ' + num(iz4) + ' y f\'(' + num(r4 + 1) + ') = ' + num(de4);
        var f2r = 'f\'\'(' + num(r4) + ') = 0';
        correcta = vTexto(s4 > 0 ? 'Un mínimo: ' + PASA_MIN : 'Un máximo: ' + PASA_MAX);
        pasos = ['Como ' + f2r + ', f\'\' no decide; con el primer criterio, ' + lados4 + '.', 'Pasa de ' + (s4 > 0 ? MIN + ' a +' : '+ a ' + MIN) + ': ' + negritas(s4 > 0 ? 'un mínimo' : 'un máximo') + '.'];
        tail = cola(pasos);
        fijas.push({ val: vTexto('Ninguno: ' + f2r), err: 'f\'\' = 0 no quiere decir que no haya extremo: no decide. Con el primer criterio, f\' cambia de signo.' + tail });
        otras.push({ val: vTexto('Un punto de inflexión: ' + f2r), err: 'f\'\'(x) = ' + coef(12 * s4) + (r4 === 0 ? 'x' + sup(2) : factorX(r4) + sup(2)) + ' no cambia de signo: no hay inflexión.' + tail });
        otras.push({ val: vTexto(s4 > 0 ? 'Un máximo: ' + PASA_MAX : 'Un mínimo: ' + PASA_MIN), err: 'Revisa los signos: ' + lados4 + '.' + tail });
        datos.hay = s4 > 0 ? 'min' : 'max';
      }
      a = a.n === undefined ? Q(a) : a;
    }
    if (a.n === undefined) a = Q(a);
    extra = plano(qS(a));
    datos.co = co; datos.a = qK(a); datos.claves = claveF(co, extra);
    return fin(enunF(co, enX(a)), correcta, { fijas: fijas, otras: otras, respaldo: respaldo },
      { tema: 'Máximos y mínimos', ask: 'Qué hay en ese punto crítico', texto: true, pasos: pasos, datos: datos });
  }

  // El máximo o el mínimo absoluto en [a, b]: se comparan los críticos de adentro y los dos extremos.
  function extremoAbsoluto(nivel) {
    var co, a, b, criticos, esMax = coin(), intento = 0, cands, mejor, fuera;
    for (;;) {
      intento++;
      if (nivel === 2) {
        var P = parabola([1, -1, 2, -2], 4);
        co = P.co; criticos = [P.h];
        if (coin(0.75)) { a = P.h - rint(1, 4); b = P.h + rint(1, 4); }
        else if (coin()) { a = P.h + rint(1, 2); b = a + rint(2, 4); }
        else { b = P.h - rint(1, 2); a = b - rint(2, 4); }
      } else {
        var F = cubica([1]);
        co = F.co; criticos = [F.p.n, F.q.n];
        a = rint(-6, 4); b = a + rint(2, 5);
        if (!criticos.some(function (c) { return c > a && c < b; })) continue;
      }
      if (Math.abs(a) > 6 || Math.abs(b) > 6) continue;
      var adentro = criticos.filter(function (c) { return c > a && c < b; });
      fuera = criticos.filter(function (c) { return c < a || c > b; });
      if (criticos.some(function (c) { return c === a || c === b; })) continue;
      cands = [a].concat(adentro, [b]).map(function (x) { return { x: x, y: valor(co, x), critico: adentro.indexOf(x) !== -1 }; });
      var ys = cands.map(function (c) { return c.y; });
      var top = esMax ? Math.max.apply(null, ys) : Math.min.apply(null, ys);
      if (ys.filter(function (y) { return y === top; }).length !== 1) continue;
      if (ys.some(function (y) { return Math.abs(y) > 150; })) continue;
      mejor = cands[ys.indexOf(top)];
      break;
    }
    var fijas = [], otras = [], respaldo = [], d1 = deriva(co);
    var correcta = vPunto(Q(mejor.x), Q(mejor.y));
    var tipo = esMax ? 'máximo' : 'mínimo', compara = esMax ? 'mayor' : 'menor';
    var lista = cands.map(function (c) { return 'f(' + num(c.x) + ') = ' + num(c.y); }).join(', ');
    var crTxt = criticos.map(function (c) { return 'x = ' + num(c); }).join(' y ');
    var pasos = ['f\'(x) = ' + pol(d1) + ' = 0 en ' + crTxt + (fuera.length ? ' (' + fuera.map(function (c) { return 'x = ' + num(c); }).join(' y ') + ' queda fuera)' : '') + '.',
      'Con los extremos: ' + lista + '. El ' + tipo + ': ' + negritas(puntoL(Q(mejor.x), Q(mejor.y))) + '.'];
    var tail = cola(pasos);
    cands.forEach(function (c) {
      if (c === mejor) return;
      var err = c.critico ? 'Ése es un extremo relativo; en el intervalo también cuentan los extremos: f(' + num(mejor.x) + ') = ' + num(mejor.y) + ' es ' + compara + '.'
        : 'f(' + num(c.x) + ') = ' + num(c.y) + ', pero f(' + num(mejor.x) + ') = ' + num(mejor.y) + ' es ' + compara + '.';
      (c.critico ? fijas : otras).push({ val: vPunto(Q(c.x), Q(c.y)), err: err + tail });
    });
    fuera.forEach(function (c) {
      fijas.push({ val: vPunto(Q(c), Q(valor(co, c))), err: 'x = ' + num(c) + ' no está en [' + num(a) + ', ' + num(b) + ']: no cuenta.' + tail });
    });
    if (mejor.y !== 0) respaldo.push({ val: vPunto(Q(mejor.x), Q(0)), err: 'Falta la altura: el punto es (x, f(x)), con f(' + num(mejor.x) + ') = ' + num(mejor.y) + '.' + tail });
    if (mejor.x !== mejor.y) respaldo.push({ val: vPunto(Q(mejor.y), Q(mejor.x)), err: 'Primero va x y luego y.' + tail });
    var extra = '[' + num(a).replace(MIN, '-') + ',' + num(b).replace(MIN, '-') + ']';
    return fin(enunF(co, ', en [' + num(a) + ', ' + num(b) + ']'), correcta, { fijas: fijas, otras: otras, respaldo: respaldo },
      { tema: 'Extremos absolutos', ask: 'El ' + tipo + ' absoluto', texto: false, pasos: pasos,
        datos: { subtipo: 'absoluto', esMax: esMax, co: co, a: a, b: b, claves: claveF(co, extra) } });
  }

  function armaExtremos(nivel) {
    var que = sorteo(nivel === 1 ? [['relativo', 1.4], ['criterio', 1]] : [['relativo', 1], ['criterio', 1], ['absoluto', 1]]);
    if (que === 'relativo') return extremoRelativo(nivel);
    if (que === 'criterio') return extremoCriterio(nivel);
    return extremoAbsoluto(nivel);
  }

  /* ================= mm-concavidad ================= */
  // Una cúbica con su inflexión en un entero c ≠ 0: f''(x) = 6L(x − c).
  function cubicaInflexion(nivel) {
    var L = nivel === 1 ? azar([1, -1]) : azar([1, -1, 1, -1, 2, -2]), c;
    do { c = nz(-3, 3); } while (Math.abs(3 * L * c) > 10);
    var co = limpia([rint(-9, 9), rint(-9, 9), -3 * L * c, L]);
    return { co: co, L: L, c: c };
  }
  function concavIntervalo(nivel) {
    var fijas = [], otras = [], respaldo = [], pasos, correcta, co, tail, pide;
    if (nivel < 3 || coin(0.3)) {
      var C;
      do { C = cubicaInflexion(nivel); } while ([C.c, -C.c, 2 * C.c].indexOf(valor(C.co, C.c)) !== -1);
      co = C.co; pide = coin() ? 'arriba' : 'abajo';
      var d2 = deriva(deriva(co)), dp = pol(d2);
      var derecha = (C.L > 0) === (pide === 'arriba');   // la respuesta es (c, ∞)
      var lado = function (v) { return derecha ? vIntervalo(Q(v), null) : vIntervalo(null, Q(v)); };
      correcta = lado(C.c);
      pasos = ['f\'\'(x) = ' + dp + ' vale 0 en x = ' + num(C.c) + '.',
        (derecha ? 'Después' : 'Antes') + ' es ' + (pide === 'arriba' ? 'positiva' : 'negativa') + ': cóncava hacia ' + pide + ' en ' + negritas(derecha ? intervaloL(Q(C.c), null) : intervaloL(null, Q(C.c))) + '.'];
      tail = cola(pasos);
      var otraC = pide === 'arriba' ? 'abajo' : 'arriba';
      fijas.push({ val: derecha ? vIntervalo(null, Q(C.c)) : vIntervalo(Q(C.c), null), err: 'Ahí f\'\'(x) ' + (pide === 'arriba' ? '&lt; 0' : '> 0') + ': es cóncava hacia ' + otraC + '.' + tail });
      otras.push({ val: lado(-C.c), err: 'Cuida el signo: ' + dp + ' = 0 da x = ' + num(C.c) + '.' + tail });
      otras.push({ val: lado(2 * C.c), err: 'Al derivar ' + pol([0, 0, 3 * C.L]) + ' sale ' + pol([0, 6 * C.L]) + ': f\'\'(x) = ' + dp + '.' + tail });
      otras.push({ val: lado(valor(co, C.c)), err: 'El intervalo va en x; ' + num(valor(co, C.c)) + ' es la altura.' + tail });
    } else {
      // una cuártica: f''(x) = 12s(x − r₁)(x − r₂); entre las dos raíces, lo contrario de afuera.
      var s = azar([1, -1]), k = rint(-9, 9), r1, r2, e;
      if (coin(0.7)) { var r = nz(-4, 4); r1 = Math.min(0, r); r2 = Math.max(0, r); e = coin() ? 0 : rint(-5, 5); co = limpia([k, e, 0, -2 * s * r, s]); }
      else { r1 = -1; r2 = 1; e = nz(-5, 5); co = limpia([k, e, -6 * s, 0, s]); }
      pide = s > 0 ? 'abajo' : 'arriba';
      var d2c = deriva(deriva(co)), fpp = factorizada(12 * s, r1, r2);
      correcta = vIntervalo(Q(r1), Q(r2));
      pasos = ['f\'\'(x) = ' + pol(d2c) + ' = ' + fpp + ': vale 0 en x = ' + num(r1) + ' y x = ' + num(r2) + '.',
        'Entre los dos es ' + (s > 0 ? 'negativa' : 'positiva') + ': cóncava hacia ' + pide + ' en ' + negritas(intervaloL(Q(r1), Q(r2))) + '.'];
      tail = cola(pasos);
      var afuera = 'Ahí f\'\'(x) ' + (s > 0 ? '> 0' : '&lt; 0') + ': es cóncava hacia ' + (s > 0 ? 'arriba' : 'abajo') + '.';
      if (r1 + r2 !== 0) fijas.push({ val: vIntervalo(Q(-r2), Q(-r1)), err: 'Cuida los signos: ' + fpp + ' = 0 da x = ' + num(r1) + ' y x = ' + num(r2) + '.' + tail });
      otras.push({ val: vIntervalo(null, Q(r1)), err: afuera + tail });
      otras.push({ val: vIntervalo(Q(r2), null), err: afuera + tail });
      var y1 = valor(co, r1), y2 = valor(co, r2);
      if (y1 !== y2) otras.push({ val: vIntervalo(Q(Math.min(y1, y2)), Q(Math.max(y1, y2))), err: 'Ésas son las alturas de las inflexiones; el intervalo va en x.' + tail });
      if (r1 + r2 !== 0) {
        // (x⁴)'' como 4·x² (bajar un solo exponente): f'' = 2s·x(2x − 3r), con raíces 0 y 3r/2.
        var tres = Q(3 * (r1 + r2), 2);
        respaldo.push({ val: qCmp(tres, Q(0)) < 0 ? vIntervalo(tres, Q(0)) : vIntervalo(Q(0), tres), err: 'En cada derivada baja un exponente: (x⁴)\'\' = 4 · 3x² = 12x².' + tail });
      }
    }
    return fin(enunF(co), correcta, { fijas: fijas, otras: otras, respaldo: respaldo },
      { tema: 'Concavidad', ask: 'El intervalo donde es cóncava hacia ' + pide, texto: false, pasos: pasos, datos: { subtipo: 'concavidad', pide: pide, co: co, claves: claveF(co) } });
  }

  function concavInflexion(nivel) {
    var fijas = [], otras = [], respaldo = [], pasos, correcta, co, tail, datos = { subtipo: 'inflexion' };
    if (nivel === 1) {
      var F = cubica([1]), E = extremosDe(F), c = qMedio(F.p, F.q);
      co = F.co;
      var yc = qValor(co, c), d2 = deriva(deriva(co));
      correcta = vPunto(c, yc);
      pasos = ['f\'\'(x) = ' + pol(d2) + ' vale 0 en x = ' + qL(c) + ' y ahí cambia de signo.', 'f(' + qL(c) + ') = ' + qL(yc) + ': ' + negritas(puntoL(c, yc)) + '.'];
      tail = cola(pasos);
      fijas.push({ val: vPunto(E.max, qValor(co, E.max)), err: 'Ahí f\'(x) = 0: es el máximo, no la inflexión.' + tail });
      otras.push({ val: vPunto(E.min, qValor(co, E.min)), err: 'Ahí f\'(x) = 0: es el mínimo, no la inflexión.' + tail });
      if (yc.n !== 0) otras.push({ val: vPunto(c, Q(0)), err: 'Falta la altura: f(' + qL(c) + ') = ' + qL(yc) + '.' + tail });
      if (c.n !== 0) otras.push({ val: vPunto(qNeg(c), qValor(co, qNeg(c))), err: 'Cuida el signo: ' + pol(d2) + ' = 0 da x = ' + qL(c) + '.' + tail });
      datos.puntos = [[qK(c), qK(yc)]];
    } else if (nivel === 2) {
      var C = cubicaInflexion(2);
      co = C.co;
      var d2b = deriva(deriva(co)), y = valor(co, C.c), v = valor(deriva(co), C.c);
      correcta = vPunto(Q(C.c), Q(y));
      pasos = ['f\'\'(x) = ' + pol(d2b) + ' vale 0 en x = ' + num(C.c) + ' y cambia de signo.', 'f(' + num(C.c) + ') = ' + num(y) + ': ' + negritas(puntoL(Q(C.c), Q(y))) + '.'];
      tail = cola(pasos);
      if (y !== 0) fijas.push({ val: vPunto(Q(C.c), Q(0)), err: 'Falta la altura: f(' + num(C.c) + ') = ' + num(y) + '.' + tail });
      otras.push({ val: vPunto(Q(-C.c), Q(valor(co, -C.c))), err: 'Cuida el signo: ' + pol(d2b) + ' = 0 da x = ' + num(C.c) + '.' + tail });
      otras.push({ val: vPunto(Q(2 * C.c), Q(valor(co, 2 * C.c))), err: 'Al derivar ' + pol([0, 0, 3 * C.L]) + ' sale ' + pol([0, 6 * C.L]) + ': f\'\'(x) = ' + pol(d2b) + '.' + tail });
      if (v !== y) otras.push({ val: vPunto(Q(C.c), Q(v)), err: 'Ése es f\'(' + num(C.c) + '); la altura es f(' + num(C.c) + ') = ' + num(y) + '.' + tail });
      if (y !== C.c) respaldo.push({ val: vPunto(Q(y), Q(C.c)), err: 'Primero va x y luego y.' + tail });
      datos.puntos = [[C.c + '/1', y + '/1']];
    } else {
      var s = azar([1, -1]), k = rint(-9, 9), cual = sorteo([['dos', 0.45], ['simetrica', 0.2], ['ninguna', 0.35]]);
      var e, r, d2c, puntos;
      if (cual === 'dos') {
        r = nz(-4, 4); e = coin() ? 0 : rint(-5, 5);
        co = limpia([k, e, 0, -2 * s * r, s]);
        d2c = deriva(deriva(co));
        puntos = [[Q(0), Q(k)], [Q(r), Q(valor(co, r))]];
        correcta = vPuntos(puntos);
        var fpp = factorizada(12 * s, 0, r);
        pasos = ['f\'\'(x) = ' + pol(d2c) + ' = ' + fpp + ': cambia de signo en x = 0 y en x = ' + num(r) + '.',
          'Son dos: ' + negritas(puntoL(Q(Math.min(0, r)), Q(valor(co, Math.min(0, r)))) + ' y ' + puntoL(Q(Math.max(0, r)), Q(valor(co, Math.max(0, r))))) + '.'];
        tail = cola(pasos);
        fijas.push({ val: vPuntos([[Q(0), Q(k)]]), err: 'Son dos: ' + fpp + ' también cambia de signo en x = ' + num(r) + '.' + tail });
        otras.push({ val: vPuntos([[Q(0), Q(k)], [Q(-r), Q(valor(co, -r))]]), err: 'Cuida el signo: ' + fpp + ' = 0 da x = 0 y x = ' + num(r) + '.' + tail });
        otras.push({ val: NO_TIENE, err: 'Sí tiene: f\'\'(x) = ' + fpp + ' cambia de signo en x = 0 y en x = ' + num(r) + '.' + tail });
        var tres = Q(3 * r, 2);
        otras.push({ val: vPuntos([[Q(0), Q(k)], [tres, qValor(co, tres)]]), err: 'En cada derivada baja un exponente: (x⁴)\'\' = 4 · 3x² = 12x².' + tail });
        datos.puntos = puntos.map(function (p) { return [qK(p[0]), qK(p[1])]; });
      } else if (cual === 'simetrica') {
        co = limpia([k, 0, -6 * s, 0, s]);
        d2c = deriva(deriva(co));
        var yy = valor(co, 1);
        puntos = [[Q(-1), Q(yy)], [Q(1), Q(yy)]];
        correcta = vPuntos(puntos);
        pasos = ['f\'\'(x) = ' + pol(d2c) + ' = ' + coef(12 * s) + '(x' + sup(2) + ' ' + MIN + ' 1): cambia de signo en x = ' + MIN + '1 y en x = 1.',
          'Son dos: ' + negritas('(' + MIN + '1, ' + num(yy) + ') y (1, ' + num(yy) + ')') + '.'];
        tail = cola(pasos);
        fijas.push({ val: vPuntos([[Q(1), Q(yy)]]), err: 'Son dos: x² = 1 da x = 1 y x = ' + MIN + '1.' + tail });
        otras.push({ val: NO_TIENE, err: 'Sí tiene: f\'\'(x) cambia de signo en x = ' + MIN + '1 y en x = 1.' + tail });
        otras.push({ val: vPuntos([[Q(0), Q(k)]]), err: 'Ahí f\'(0) = 0: es un ' + (s > 0 ? 'máximo' : 'mínimo') + ', no una inflexión.' + tail });
        respaldo.push({ val: vPuntos([[Q(-1), Q(0)], [Q(1), Q(0)]]), err: 'Falta la altura: f(1) = f(' + MIN + '1) = ' + num(yy) + '.' + tail });
        datos.puntos = puntos.map(function (p) { return [qK(p[0]), qK(p[1])]; });
      } else {
        // f''(x) = 12s(x − r)²: vale 0 en x = r, pero no cambia de signo.
        r = azar([1, -1]); e = rint(-5, 5);
        co = limpia([k, e, 6 * s, -4 * s * r, s]);
        d2c = deriva(deriva(co));
        correcta = NO_TIENE;
        pasos = ['f\'\'(x) = ' + pol(d2c) + ' = ' + coef(12 * s) + factorX(r) + sup(2) + '.', 'Vale 0 en x = ' + num(r) + ', pero no cambia de signo: ' + negritas('no tiene') + '.'];
        tail = cola(pasos);
        fijas.push({ val: vPuntos([[Q(r), Q(valor(co, r))]]), err: 'f\'\'(' + num(r) + ') = 0, pero no cambia de signo: no hay inflexión.' + tail });
        otras.push({ val: vPuntos([[Q(-r), Q(valor(co, -r))]]), err: 'En x = ' + num(-r) + ', f\'\' ni siquiera vale 0: f\'\'(' + num(-r) + ') = ' + num(valor(d2c, -r)) + '.' + tail });
        otras.push({ val: vPuntos([[Q(0), Q(k)]]), err: 'En x = 0, f\'\'(0) = ' + num(valor(d2c, 0)) + ': no vale 0.' + tail });
        respaldo.push({ val: vPuntos([[Q(-1), Q(valor(co, -1))], [Q(1), Q(valor(co, 1))]]), err: coef(12 * s) + factorX(r) + sup(2) + ' = 0 sólo da x = ' + num(r) + ', y ahí no cambia de signo.' + tail });
        datos.puntos = [];
      }
    }
    datos.co = co; datos.claves = claveF(co);
    return fin(enunF(co), correcta, { fijas: fijas, otras: otras, respaldo: respaldo },
      { tema: 'Puntos de inflexión', ask: nivel === 3 ? 'Los puntos de inflexión' : 'El punto de inflexión', texto: false, pasos: pasos, datos: datos });
  }

  function concavSigno(nivel) {
    var co, a, fa, va, wa;
    do {
      co = nivel === 3 ? polAzar(4, [1, -1], 6) : polAzar(3, nivel === 1 ? [1, -1] : [1, -1, 2, -2], 9);
      a = nz(-3, 3);
      fa = valor(co, a); va = valor(deriva(co), a); wa = valor(deriva(deriva(co)), a);
    } while (wa === 0 || Math.abs(wa) > 120 || Math.abs(va) > 150 || Math.abs(fa) > 200);
    var arriba = wa > 0, fpp = 'f\'\'(' + num(a) + ') = ';
    var dice = function (sube) { return sube ? 'Cóncava hacia arriba' : 'Cóncava hacia abajo'; };
    var correcta = vTexto(dice(arriba) + ': ' + fpp + num(wa));
    var pasos = ['f\'\'(x) = ' + pol(deriva(deriva(co))) + '.', fpp + num(wa) + (arriba ? ' > 0, taza: ' : ' &lt; 0, montaña: ') + negritas('cóncava hacia ' + (arriba ? 'arriba' : 'abajo')) + '.'];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    fijas.push({ val: vTexto(dice(!arriba) + ': ' + fpp + num(wa)), err: 'f\'\' > 0 es taza: cóncava hacia arriba; f\'\' &lt; 0 es montaña: hacia abajo.' + tail });
    otras.push({ val: vTexto(dice(!arriba) + ': ' + fpp + num(-wa)), err: 'Cuida los signos: ' + fpp + num(wa) + '.' + tail });
    if (va !== 0 && (va > 0) !== arriba) otras.push({ val: vTexto(dice(va > 0) + ': f\'(' + num(a) + ') = ' + num(va)), err: 'La concavidad la dice f\'\', no f\'.' + tail });
    if (fa !== 0 && (fa > 0) !== arriba) respaldo.push({ val: vTexto(dice(fa > 0) + ': f(' + num(a) + ') = ' + num(fa)), err: 'La concavidad la dice f\'\', no f.' + tail });
    return fin(enunF(co, enX(Q(a))), correcta, { fijas: fijas, otras: otras, respaldo: respaldo },
      { tema: 'Concavidad', ask: 'Cómo es la curva ahí', texto: true, pasos: pasos, datos: { subtipo: 'curva', co: co, a: a, claves: claveF(co, num(a).replace(MIN, '-')) } });
  }

  function armaConcavidad(nivel) {
    var que = sorteo([['intervalo', 1], ['inflexion', 1], ['signo', nivel === 1 ? 0.7 : 0.8]]);
    if (que === 'intervalo') return concavIntervalo(nivel);
    if (que === 'inflexion') return concavInflexion(nivel);
    return concavSigno(nivel);
  }

  /* ================= mm-problemas ================= */
  var MAX_PROBLEMA = 3000;
  function problema(enun, correcta, grupos, ask, pasos, datos) {
    return fin(enun, correcta, grupos, { tema: 'Problemas', ask: ask, texto: true, pasos: pasos, datos: datos }, MAX_PROBLEMA);
  }

  // La caja sin tapa: de una lámina cuadrada (nivel 2) o rectangular (nivel 3) se corta un cuadro de lado x en cada
  // esquina y se doblan los lados.
  var HOJAS = [[8, 5, 1], [24, 9, 2], [30, 14, 3], [24, 15, 3], [21, 16, 3], [48, 13, 3], [48, 18, 4], [32, 20, 4],
    [40, 25, 5], [45, 24, 5], [48, 30, 6], [42, 32, 6], [40, 33, 6]];   // [a, b, x]: V'(x) = 0 con b − 2x > 0
  function problemaCaja(nivel) {
    var fijas = [], otras = [], respaldo = [], pasos, correcta, enun, ask, tail, pideVol = coin(0.45), x, V;
    if (nivel === 2) {
      var L = pideVol ? azar([6, 18, 24, 30]) : azar([6, 18, 24, 30, 36, 42, 48, 54, 60]);
      x = L / 6; V = x * (L - 2 * x) * (L - 2 * x);
      var cubo = L / 3, base = L - 2 * x;
      enun = (pideVol ? 'Caja sin tapa' : 'Caja de volumen máximo') + ': de una lámina cuadrada de ' + L + NBSP + 'cm se corta un cuadro en cada esquina.';
      ask = pideVol ? 'El volumen máximo' : 'El lado del cuadro';
      pasos = ['V = x(' + L + ' ' + MIN + ' 2x)' + sup(2) + ' y V\' = (' + L + ' ' + MIN + ' 2x)(' + L + ' ' + MIN + ' 6x) = 0: x = ' + L / 2 + ' o x = ' + x + '.',
        pideVol ? 'Con ' + L / 2 + ' no queda base. Con ' + x + ': V = ' + x + ' · ' + base + sup(2) + ' = ' + negritas(miles(V) + NBSP + CM3) + '.'
          : 'Con ' + L / 2 + ' no queda base: ' + negritas(x + NBSP + 'cm') + '.'];
      tail = cola(pasos);
      if (pideVol) {
        correcta = vU(V, CM3);
        fijas.push({ val: vU(cubo * cubo * cubo, CM3), err: 'Con x = ' + cubo + ' sale un cubo, pero tiene la mitad del volumen máximo.' + tail });
        otras.push({ val: vU(base * base, CM2), err: 'Ésa es el área de la base: falta multiplicar por la altura, x.' + tail });
        otras.push({ val: vU(x * (L - x) * (L - x), CM3), err: 'En cada lado se cortan dos cuadros: la base mide ' + L + ' ' + MIN + ' 2x.' + tail });
        respaldo.push({ val: vU(L * L * x, CM3), err: 'La base ya no mide ' + L + ' por ' + L + ': se le quitan los cuadros.' + tail });
      } else {
        correcta = vU(x, 'cm');
        fijas.push({ val: vU(L / 2, 'cm'), err: 'Con x = ' + L / 2 + ' no queda base: V = 0. Ésa se descarta.' + tail });
        otras.push({ val: vU(cubo, 'cm'), err: 'Con ' + cubo + NBSP + 'cm sale un cubo, pero tiene la mitad del volumen máximo.' + tail });
        otras.push({ val: vU(L / 4, 'cm'), err: 'Ése es el máximo de x(' + L + ' ' + MIN + ' 2x), sin el cuadrado; la base es cuadrada: (' + L + ' ' + MIN + ' 2x)' + sup(2) + '.' + tail });
      }
      return problema(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, ask, pasos,
        { subtipo: 'caja', L: L, pideVol: pideVol, claves: ['caja|' + L] });
    }
    var H = azar(HOJAS), a = H[0], b = H[1];
    x = H[2]; V = x * (a - 2 * x) * (b - 2 * x);
    if (V > MAX_PROBLEMA) pideVol = false;
    var r2 = Q(a * b, 12 * x);
    enun = 'Caja sin tapa: de una lámina de ' + a + NBSP + 'cm por ' + b + NBSP + 'cm se corta un cuadro igual en cada esquina y se doblan los lados.';
    ask = pideVol ? 'El volumen máximo' : 'El lado del cuadro, para el volumen máximo';
    pasos = ['V = x(' + a + ' ' + MIN + ' 2x)(' + b + ' ' + MIN + ' 2x) = ' + pol([0, a * b, -2 * (a + b), 4]) + '.',
      'V\' = ' + pol([a * b, -4 * (a + b), 12]) + ' = 0 da x = ' + x + ' o x = ' + qL(r2) + '; con ' + qL(r2) + ' no queda base.',
      pideVol ? 'V = ' + x + ' · ' + (a - 2 * x) + ' · ' + (b - 2 * x) + ' = ' + negritas(miles(V) + NBSP + CM3) + '.' : 'El cuadro mide ' + negritas(x + NBSP + 'cm') + '.'];
    tail = cola(pasos);
    if (pideVol) {
      correcta = vU(V, CM3);
      fijas.push({ val: vU(x * (a - x) * (b - x), CM3), err: 'En cada lado se cortan dos cuadros: queda ' + a + ' ' + MIN + ' 2x por ' + b + ' ' + MIN + ' 2x.' + tail });
      otras.push({ val: vU((a - 2 * x) * (b - 2 * x), CM2), err: 'Ésa es el área de la base: falta multiplicar por la altura, x.' + tail });
      otras.push({ val: vU(x * a * b, CM3), err: 'La base ya no mide ' + a + ' por ' + b + ': se le quitan los cuadros.' + tail });
      [x - 1, x + 1].forEach(function (z) {
        if (z > 0 && b - 2 * z > 0) respaldo.push({ val: vU(z * (a - 2 * z) * (b - 2 * z), CM3), err: 'Con x = ' + z + ', V = ' + miles(z * (a - 2 * z) * (b - 2 * z)) + ': es menor que con x = ' + x + '.' + tail });
      });
    } else {
      correcta = vU(x, 'cm');
      fijas.push({ val: vQU(r2, 'cm'), err: 'Con x = ' + qL(r2) + ' no queda base: ' + b + ' ' + MIN + ' 2x sería negativo. Ésa se descarta.' + tail });
      otras.push({ val: vQU(Q(b, 6), 'cm'), err: 'Dividir entre 6 sólo vale con una lámina cuadrada; aquí se resuelve V\' = 0.' + tail });
      otras.push({ val: vQU(Q(b, 2), 'cm'), err: 'Con x = ' + qL(Q(b, 2)) + ' el lado corto se acaba: V = 0.' + tail });
      respaldo.push({ val: vQU(Q(a, 6), 'cm'), err: 'Dividir entre 6 sólo vale con una lámina cuadrada; aquí se resuelve V\' = 0.' + tail });
    }
    return problema(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, ask, pasos,
      { subtipo: 'cajaRect', a: a, b: b, pideVol: pideVol, claves: ['caja|' + a + 'x' + b] });
  }

  // El terreno junto a una barda: tres lados de malla, x, x y P − 2x.
  function problemaCorral(nivel) {
    var P = azar([8, 12, 16, 20, 24, 28, 32, 36, 44, 48, 52, 56, 60, 64, 72, 80, 100, 120]);
    var x = P / 4, largo = P / 2, A = x * largo, medidas = nivel === 2 && coin(0.5);
    var enun = 'Con ' + P + NBSP + 'm de malla se cerca un terreno rectangular junto a una barda, que hace de cuarto lado.';
    var pasos = ['A = x(' + P + ' ' + MIN + ' 2x) y A\' = ' + P + ' ' + MIN + ' 4x = 0: x = ' + x + '.',
      'El largo: ' + P + ' ' + MIN + ' ' + 2 * x + ' = ' + largo + '. ' + (medidas ? 'Mide ' + negritas(x + NBSP + 'm por ' + largo + NBSP + 'm') : 'A = ' + x + ' · ' + largo + ' = ' + negritas(miles(A) + NBSP + M2)) + '.'];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [], correcta;
    var porM = function (u, v) { return vTexto(miles(u) + NBSP + 'm por ' + miles(v) + NBSP + 'm'); };
    if (medidas) {
      correcta = porM(x, largo);
      fijas.push({ val: porM(x, x), err: 'Con barda sólo se cercan tres lados: el largo es ' + P + ' ' + MIN + ' 2x.' + tail });
      if (P % 3 === 0) otras.push({ val: porM(P / 3, P / 3), err: 'Tres lados iguales no dan el máximo: A = x(' + P + ' ' + MIN + ' 2x) lo da en x = ' + x + '.' + tail });
      otras.push({ val: porM(P / 2, P / 2), err: 'Son dos lados de x: el largo es ' + P + ' ' + MIN + ' 2x, no ' + P + ' ' + MIN + ' x.' + tail });
      respaldo.push({ val: porM(P / 4, 3 * P / 4), err: 'Son dos lados de x: el largo es ' + P + ' ' + MIN + ' 2x.' + tail });
    } else {
      correcta = vU(A, M2);
      fijas.push({ val: vU(P * P / 16, M2), err: 'Con barda sólo se cercan tres lados: el largo es ' + P + ' ' + MIN + ' 2x.' + tail });
      if (P % 3 === 0) otras.push({ val: vU(P * P / 9, M2), err: 'Tres lados iguales no dan el máximo: A = x(' + P + ' ' + MIN + ' 2x) lo da en x = ' + x + '.' + tail });
      otras.push({ val: vU(P * P / 4, M2), err: 'Son dos lados de x: el largo es ' + P + ' ' + MIN + ' 2x, no ' + P + ' ' + MIN + ' x.' + tail });
      respaldo.push({ val: vU(0, M2), err: 'La derivada de 2x² es 4x: A\' = ' + P + ' ' + MIN + ' 4x.' + tail });
    }
    return problema(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, medidas ? 'Las medidas de más área' : 'El área máxima', pasos,
      { subtipo: 'corral', P: P, medidas: medidas, claves: ['corral|' + P] });
  }

  // El rectángulo de perímetro fijo (su área máxima) y, en el nivel 3, el de área fija (su perímetro mínimo).
  function problemaRectangulo() {
    var P = azar([8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72, 80]), x = P / 4, A = x * x;
    var enun = 'Un rectángulo tiene ' + P + NBSP + 'cm de perímetro.';
    var pasos = ['Si un lado mide x, el otro mide ' + P / 2 + ' ' + MIN + ' x: A = x(' + P / 2 + ' ' + MIN + ' x).',
      'A\' = ' + P / 2 + ' ' + MIN + ' 2x = 0: x = ' + x + '. Es un cuadrado: ' + x + ' · ' + x + ' = ' + negritas(A + NBSP + CM2) + '.'];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    fijas.push({ val: vU(P * P / 4, CM2), err: 'Los dos lados suman la mitad del perímetro: el otro mide ' + P / 2 + ' ' + MIN + ' x, no ' + P + ' ' + MIN + ' x.' + tail });
    otras.push({ val: vU(x, 'cm'), err: 'Ése es el lado; el área es ' + x + ' · ' + x + '.' + tail });
    if (P % 6 === 0) otras.push({ val: vU(P * P / 18, CM2), err: 'Con lados de ' + P / 3 + ' y ' + P / 6 + ' el área es menor: el máximo es el cuadrado.' + tail });
    otras.push({ val: vU(0, CM2), err: 'La derivada de x² es 2x: A\' = ' + P / 2 + ' ' + MIN + ' 2x.' + tail });
    return problema(enun, vU(A, CM2), { fijas: fijas, otras: otras, respaldo: respaldo }, 'Su área máxima', pasos,
      { subtipo: 'rectangulo', P: P, claves: ['rect|' + P] });
  }
  function problemaPerimetro() {
    var r = azar([2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15]), A = r * r;
    var enun = 'Un rectángulo tiene ' + A + NBSP + CM2 + ' de área.';
    var pasos = ['Si un lado mide x, el otro mide ' + A + '/x: P = 2x + ' + 2 * A + '/x.',
      'P\' = 2 ' + MIN + ' ' + 2 * A + '/x' + sup(2) + ' = 0: x' + sup(2) + ' = ' + A + ', x = ' + r + '. Es un cuadrado: P = ' + negritas(4 * r + NBSP + 'cm') + '.'];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    fijas.push({ val: vU(2 * r, 'cm'), err: 'El perímetro es 4 · ' + r + ': los cuatro lados.' + tail });
    otras.push({ val: vU(r, 'cm'), err: 'Ése es el lado; el perímetro es 4 · ' + r + '.' + tail });
    otras.push({ val: vU(2 + 2 * A, 'cm'), err: 'Con x = 1 el perímetro es 2 + ' + 2 * A + ': no es el mínimo.' + tail });
    respaldo.push({ val: vU(A, 'cm'), err: 'El área no es el perímetro: P = 4 · ' + r + '.' + tail });
    return problema(enun, vU(4 * r, 'cm'), { fijas: fijas, otras: otras, respaldo: respaldo }, 'Su perímetro mínimo', pasos,
      { subtipo: 'perimetro', A: A, claves: ['area|' + A] });
  }

  // Dos números de suma fija: el producto máximo (1), la suma mínima de sus cuadrados (2), x·y² máximo (3).
  function problemaNumeros(nivel) {
    var S, enun, pasos, tail, fijas = [], otras = [], respaldo = [], correcta, ask, sub, clave;
    if (nivel === 1) {
      S = 2 * rint(5, 30); sub = 'producto'; clave = 'suma|' + S;
      enun = 'Dos números suman ' + S + '.'; ask = 'Su producto máximo';
      pasos = ['P = x(' + S + ' ' + MIN + ' x) y P\' = ' + S + ' ' + MIN + ' 2x = 0: x = ' + S / 2 + '.',
        'El otro también es ' + S / 2 + ': ' + S / 2 + ' · ' + S / 2 + ' = ' + negritas(miles(S * S / 4)) + '.'];
      tail = cola(pasos);
      correcta = vNm(S * S / 4);
      fijas.push({ val: vNm(S / 2), err: 'Ése es cada número; el producto es ' + S / 2 + ' · ' + S / 2 + '.' + tail });
      otras.push({ val: vNm(S), err: 'Sumaste: el producto es ' + S / 2 + ' · ' + S / 2 + '.' + tail });
      otras.push({ val: vNm(S * S / 2), err: 'Con x = ' + S / 2 + ' el otro número es ' + S / 2 + ', no ' + S + '.' + tail });
      respaldo.push({ val: vNm(0), err: 'La derivada de x² es 2x: P\' = ' + S + ' ' + MIN + ' 2x.' + tail });
    } else if (nivel === 2) {
      S = 2 * rint(5, 30); sub = 'cuadrados'; clave = 'cuadrados|' + S;
      enun = 'Dos números suman ' + S + '.'; ask = 'La suma mínima de sus cuadrados';
      pasos = ['C = x' + sup(2) + ' + (' + S + ' ' + MIN + ' x)' + sup(2) + ' y C\' = 2x ' + MIN + ' 2(' + S + ' ' + MIN + ' x) = 0: x = ' + S / 2 + '.',
        S / 2 + sup(2) + ' + ' + S / 2 + sup(2) + ' = ' + negritas(miles(S * S / 2)) + '.'];
      tail = cola(pasos);
      correcta = vNm(S * S / 2);
      fijas.push({ val: vNm(S * S / 4), err: 'Ése es el producto ' + S / 2 + ' · ' + S / 2 + '; aquí se suman los cuadrados.' + tail });
      otras.push({ val: vNm(S), err: 'Sumaste los números; se suman sus cuadrados.' + tail });
      otras.push({ val: vNm(S * S), err: 'Con 0 y ' + S + ' la suma es ' + miles(S * S) + ': ésa es la más grande, no la mínima.' + tail });
      respaldo.push({ val: vNm(S * S / 2 + 2), err: 'Con ' + (S / 2 - 1) + ' y ' + (S / 2 + 1) + ' la suma es ' + miles(S * S / 2 + 2) + ': no es la mínima.' + tail });
    } else {
      S = azar([6, 9, 12, 15, 18, 21, 24, 27, 30, 36, 45, 60]); sub = 'xy2'; clave = 'xy2|' + S;
      enun = 'Dos números positivos suman ' + S + ', y el primero por el cuadrado del segundo es lo más grande posible.';
      ask = 'Los dos números';
      var u = S / 3, v = 2 * S / 3;
      pasos = ['P = x(' + S + ' ' + MIN + ' x)' + sup(2) + ' y P\' = (' + S + ' ' + MIN + ' x)(' + S + ' ' + MIN + ' 3x) = 0: x = ' + S + ' o x = ' + u + '.',
        'Con x = ' + S + ' el producto es 0. Son ' + negritas(u + ' y ' + v) + '.'];
      tail = cola(pasos);
      var yy = function (p, q) { return vTexto(String(p) + ' y ' + String(q)); };
      correcta = yy(u, v);
      fijas.push({ val: yy(v, u), err: 'El que va al cuadrado es el segundo: el primero es ' + u + '.' + tail });
      otras.push({ val: yy(S / 2, S / 2), err: 'Así sale el producto x · y; aquí el segundo va al cuadrado.' + tail });
      otras.push({ val: yy(S, 0), err: 'Con x = ' + S + ' el producto es 0: es la otra solución de P\' = 0, y se descarta.' + tail });
    }
    return problema(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, ask, pasos,
      { subtipo: sub, S: S, claves: [clave] });
  }

  // El precio que da más ingreso: a x pesos, vende A − Bx.
  var COSAS = [['un pastel', 'pasteles'], ['un boleto', 'boletos'], ['un libro', 'libros'], ['una taza', 'tazas'], ['una gorra', 'gorras']];
  function problemaPrecio(nivel) {
    var B, x, A, I;
    do { B = azar([1, 2, 4, 5]); x = 5 * rint(2, 12); A = 2 * B * x; I = x * A / 2; } while (A > 300 || I > MAX_PROBLEMA);
    var cosa = azar(COSAS), pideI = nivel >= 2 && coin(0.5);
    var vende = A + ' ' + MIN + ' ' + (B === 1 ? '' : B) + 'x';
    var enun = 'Si una tienda cobra x pesos por ' + cosa[0] + ', vende ' + vende + ' ' + cosa[1] + ' a la semana.';
    var pasos = ['I = x(' + vende + ') = ' + pol([0, A, -B]) + '. I\' = ' + A + ' ' + MIN + ' ' + 2 * B + 'x = 0: x = ' + x + '.',
      pideI ? 'Vende ' + A / 2 + ': I = ' + x + ' · ' + A / 2 + ' = ' + negritas('$' + miles(I)) + '.' : 'Cobra ' + negritas('$' + x) + ' y vende ' + A / 2 + '.'];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [], correcta;
    if (pideI) {
      correcta = vPesos(I);
      fijas.push({ val: vPesos(x), err: 'Ése es el precio; el ingreso es precio por ' + cosa[1] + ': ' + x + ' · ' + A / 2 + '.' + tail });
      otras.push({ val: vTexto(A / 2 + ' ' + cosa[1]), err: 'Ésos son los ' + cosa[1] + ' que vende; el ingreso es ' + x + ' · ' + A / 2 + '.' + tail });
      otras.push({ val: vPesos(x * A), err: 'Vende ' + vende + ' = ' + A / 2 + ', no ' + A + '.' + tail });
      respaldo.push({ val: vPesos(0), err: 'Con $' + A / B + ' no vende nada: ése es el ingreso mínimo.' + tail });
    } else {
      correcta = vPesos(x);
      fijas.push({ val: vPesos(A / B), err: 'Con $' + A / B + ' no vende ninguno: ' + A + ' ' + MIN + ' ' + (B === 1 ? '' : B + ' · ') + A / B + ' = 0.' + tail });
      otras.push({ val: vPesos(A / 2), err: A / 2 + ' son los ' + cosa[1] + ' que vende; el precio es x.' + tail });
      respaldo.push({ val: vPesos(I), err: 'Ése es el ingreso; el precio es x.' + tail });
      respaldo.push({ val: vPesos(0), err: 'Con $0 vende más, pero no gana nada.' + tail });
    }
    return problema(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, pideI ? 'El ingreso máximo' : 'El precio de mayor ingreso', pasos,
      { subtipo: 'precio', A: A, B: B, pideI: pideI, claves: ['precio|' + A + '-' + (B === 1 ? '' : B) + 'x'] });
  }

  // La velocidad y la aceleración: v = s'(t), a = s''(t).
  function problemaMovil(nivel) {
    var fijas = [], otras = [], respaldo = [], pasos, correcta, enun, ask, tail, co, t0, datos = { subtipo: 'movil' };
    var sT = function (c) { return 's(t)' + NBSP + '=' + NBSP + pol(c, 't'); };
    if (nivel === 2 && coin(0.35)) {
      // un auto que frena: s(t) = bt − at², v = b − 2at = 0 en t = T
      var a = rint(2, 5), T = rint(1, 8), b = 2 * a * T;
      if (b > 40) { T = rint(1, 4); b = 2 * a * T; }
      co = [0, b, -a];
      var hasta = coin(0.5);
      enun = sT(co) + ' (en metros, con t en segundos)';
      if (hasta) {
        ask = 'Lo que avanza el auto hasta detenerse';
        pasos = ['v = s\'(t) = ' + b + ' ' + MIN + ' ' + 2 * a + 't = 0: t = ' + T + NBSP + 's.', 's(' + T + ') = ' + b * T + ' ' + MIN + ' ' + a * T * T + ' = ' + negritas(a * T * T + NBSP + 'm') + '.'];
        tail = cola(pasos);
        correcta = vU(a * T * T, 'm');
        fijas.push({ val: vU(b * T, 'm'), err: 'Falta restar ' + a + 't²: s(' + T + ') = ' + b * T + ' ' + MIN + ' ' + a * T * T + '.' + tail });
        otras.push({ val: vU(T, 'm'), err: 'Ése es el tiempo, ' + T + NBSP + 's; lo que avanza es s(' + T + ').' + tail });
        otras.push({ val: vU(0, 'm'), err: 'En t = ' + 2 * T + ', s = 0, pero ahí ya no va frenando: se detiene cuando v = 0.' + tail });
        datos.que = 'distancia';
      } else {
        ask = 'Cuándo se detiene el auto';
        pasos = ['v = s\'(t) = ' + b + ' ' + MIN + ' ' + 2 * a + 't.', 'Se detiene cuando v = 0: t = ' + negritas(T + NBSP + 's') + '.'];
        tail = cola(pasos);
        correcta = vU(T, 's');
        fijas.push({ val: vU(2 * T, 's'), err: 'En t = ' + 2 * T + ', s vuelve a 0; se detiene cuando v = s\'(t) = 0.' + tail });
        otras.push({ val: vU(b, 's'), err: 'El ' + b + ' es la velocidad al empezar a frenar, ' + b + NBSP + 'm/s, no el tiempo.' + tail });
        otras.push({ val: vU(0, 's'), err: 'En t = 0 apenas empieza a frenar: v(0) = ' + b + NBSP + 'm/s.' + tail });
        datos.que = 'detiene';
      }
      datos.co = co; datos.claves = ['frena|' + plano(pol(co, 't'))];
      return problema(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, ask, pasos, datos);
    }
    if (nivel === 3) {
      // la velocidad cuando la aceleración es cero: s = at³ + bt² + ct + d con b = −3aT, s''(T) = 0
      var a3 = coin(0.75) ? 1 : 2, T3 = a3 === 1 ? rint(1, 3) : 1, c = rint(1, 9);
      co = limpia([rint(0, 9), c, -3 * a3 * T3, a3]);
      var v3 = valor(deriva(co), T3), s3 = valor(co, T3), v2T = valor(deriva(co), 2 * T3);
      enun = sT(co) + ' (en metros, con t en segundos)';
      ask = 'Su velocidad cuando la aceleración es cero';
      pasos = ['v = ' + pol(deriva(co), 't') + ' y a = ' + pol(deriva(deriva(co)), 't') + ' = 0: t = ' + T3 + NBSP + 's.',
        'v(' + T3 + ') = ' + negritas(num(v3) + NBSP + 'm/s') + '.'];
      tail = cola(pasos);
      correcta = vU(v3, 'm/s');
      fijas.push({ val: vU(s3, 'm/s'), err: 'Ésa es la posición, s(' + T3 + ') = ' + num(s3) + NBSP + 'm; la velocidad es s\'(t).' + tail });
      otras.push({ val: vU(v2T, 'm/s'), err: 'Al derivar ' + pol([0, 0, 3 * a3], 't') + ' sale ' + pol([0, 6 * a3], 't') + ': a = 0 en t = ' + T3 + ', no en ' + 2 * T3 + '.' + tail });
      otras.push({ val: vU(c, 'm/s'), err: 'Ésa es la velocidad en t = 0; la aceleración es cero en t = ' + T3 + '.' + tail });
      respaldo.push({ val: vU(T3, 'm/s'), err: 'Ése es el instante, ' + T3 + NBSP + 's; falta la velocidad ahí.' + tail });
      datos.que = 'velocidadA0'; datos.co = co; datos.claves = ['s|' + plano(pol(co, 't'))];
      return problema(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, ask, pasos, datos);
    }
    // nivel 1: s(t) cuadrática; nivel 2: cúbica. La velocidad o la aceleración en t₀.
    var pideV = coin(0.6);
    if (nivel === 1) co = limpia([rint(0, 9), nz(-9, 9), rint(1, 5)]);
    else co = limpia([rint(0, 9), rint(-9, 9), rint(-6, 6), azar([1, 2])]);
    t0 = rint(1, nivel === 1 ? 5 : 4);
    var d1 = deriva(co), d2 = deriva(d1), s0 = valor(co, t0), v0 = valor(d1, t0), a0 = valor(d2, t0);
    enun = sT(co) + ' (en metros), en t' + NBSP + '=' + NBSP + t0 + NBSP + 's';
    if (pideV) {
      ask = 'La velocidad del móvil';
      pasos = ['v = s\'(t) = ' + pol(d1, 't') + '.', 'En t = ' + t0 + ': ' + negritas(num(v0) + NBSP + 'm/s') + '.'];
      tail = cola(pasos);
      correcta = vU(v0, 'm/s');
      fijas.push({ val: vU(s0, 'm/s'), err: 'Ésa es la posición, s(' + t0 + ') = ' + num(s0) + NBSP + 'm; la velocidad es s\'(t).' + tail });
      otras.push({ val: vU(a0, 'm/s'), err: 'Ésa es la aceleración, s\'\'(t); la velocidad es s\'(t).' + tail });
      if (co[1]) otras.push({ val: vU(v0 - co[1], 'm/s'), err: 'La derivada de ' + pol([0, co[1]], 't') + ' es ' + num(co[1]) + ': falta sumarla.' + tail });
      var sinBajar = 0;
      for (var g = 1; g < co.length; g++) sinBajar += co[g] * Math.pow(t0, g - 1);
      otras.push({ val: vU(sinBajar, 'm/s'), err: 'Al derivar baja el exponente: (t' + sup(2) + ')\' = 2t.' + tail });
      datos.que = 'velocidad';
    } else {
      ask = 'La aceleración del móvil';
      pasos = ['v = ' + pol(d1, 't') + ' y a = v\'(t) = ' + pol(d2, 't') + '.', (nivel === 1 ? 'No depende de t: ' : 'En t = ' + t0 + ': ') + negritas(num(a0) + NBSP + MS2) + '.'];
      tail = cola(pasos);
      correcta = vU(a0, MS2);
      fijas.push({ val: vU(v0, MS2), err: 'Ésa es la velocidad, s\'(' + t0 + '); la aceleración es s\'\'(t).' + tail });
      if (nivel === 1) otras.push({ val: vU(co[2], MS2), err: 'Al derivar ' + pol([0, 0, co[2]], 't') + ' baja el 2: a = ' + num(a0) + '.' + tail });
      else if (co[2]) otras.push({ val: vU(a0 - 2 * co[2], MS2), err: 'La derivada de ' + pol([0, 2 * co[2]], 't') + ' es ' + num(2 * co[2]) + ': falta sumarla.' + tail });
      otras.push({ val: vU(s0, MS2), err: 'Ésa es la posición en t = ' + t0 + '; la aceleración es s\'\'(t).' + tail });
      if (nivel === 2) otras.push({ val: vU(3 * co[3] * t0 + 2 * co[2], MS2), err: 'En cada derivada baja un exponente: (t' + sup(3) + ')\'\' = 3 · 2t = 6t.' + tail });
      respaldo.push({ val: vU(0, MS2), err: 'La aceleración es s\'\'(t), y aquí no es 0.' + tail });
      datos.que = 'aceleracion';
    }
    datos.co = co; datos.t0 = t0; datos.claves = ['s|' + plano(pol(co, 't')), 's|' + plano(pol(co, 't')) + '|' + t0];
    return problema(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, ask, pasos, datos);
  }

  // La pelota que se lanza hacia arriba: s(t) = h₀ + v₀t − 5t²; arriba, v = s'(t) = 0.
  function problemaTiro() {
    var v0 = azar([10, 20, 30, 40, 50, 60]), h0 = 5 * rint(0, 8), T = v0 / 10, H = h0 + v0 * v0 / 20;
    var co = [h0, v0, -5];
    var enun = 'Una pelota se lanza hacia arriba: s(t)' + NBSP + '=' + NBSP + pol(co, 't') + ' (en metros, con t en segundos).';
    var pasos = ['v = s\'(t) = ' + v0 + ' ' + MIN + ' 10t = 0: t = ' + T + NBSP + 's.',
      's(' + T + ') = ' + (h0 ? h0 + ' + ' : '') + v0 * T + ' ' + MIN + ' ' + 5 * T * T + ' = ' + negritas(H + NBSP + 'm') + '.'];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    fijas.push({ val: vU(h0 + v0 * T, 'm'), err: 'Falta restar 5t²: s(' + T + ') = ' + (h0 ? h0 + ' + ' : '') + v0 * T + ' ' + MIN + ' ' + 5 * T * T + '.' + tail });
    otras.push({ val: vU(T, 'm'), err: 'Ése es el tiempo, ' + T + NBSP + 's; la altura es s(' + T + ').' + tail });
    if (h0) otras.push({ val: vU(H - h0, 'm'), err: 'Falta la altura desde la que se lanza: ' + h0 + NBSP + 'm.' + tail });
    else otras.push({ val: vU(0, 'm'), err: 'En t = ' + 2 * T + ' vuelve al suelo: s = 0. La altura máxima es donde v = 0.' + tail });
    respaldo.push({ val: vU(h0 + v0 * T - 5 * T, 'm'), err: 'Falta elevar al cuadrado: 5 · ' + T + sup(2) + ' = ' + 5 * T * T + '.' + tail });
    return problema(enun, vU(H, 'm'), { fijas: fijas, otras: otras, respaldo: respaldo }, 'La altura máxima', pasos,
      { subtipo: 'tiro', co: co, claves: ['tiro|' + plano(pol(co, 't'))] });
  }

  function armaProblemas(nivel) {
    var que = sorteo(nivel === 1 ? [['rectangulo', 1], ['numeros', 1], ['corral', 1], ['precio', 1], ['movil', 1.4]]
      : nivel === 2 ? [['caja', 1.1], ['corral', 0.8], ['numeros', 0.8], ['precio', 0.9], ['movil', 1.4]]
        : [['caja', 1.2], ['perimetro', 0.6], ['numeros', 0.6], ['precio', 0.6], ['tiro', 0.8], ['movil', 1]]);
    if (que === 'rectangulo') return problemaRectangulo();
    if (que === 'perimetro') return problemaPerimetro();
    if (que === 'numeros') return problemaNumeros(nivel);
    if (que === 'corral') return problemaCorral(nivel);
    if (que === 'precio') return problemaPrecio(nivel);
    if (que === 'caja') return problemaCaja(nivel);
    if (que === 'tiro') return problemaTiro();
    return problemaMovil(nivel);
  }

  M.GENERADORES['mm-crece'] = sinRepetir(armaCrece);
  M.GENERADORES['mm-extremos'] = sinRepetir(armaExtremos);
  M.GENERADORES['mm-concavidad'] = sinRepetir(armaConcavidad);
  M.GENERADORES['mm-problemas'] = sinRepetir(armaProblemas);
})();
