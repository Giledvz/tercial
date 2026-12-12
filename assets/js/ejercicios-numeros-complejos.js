/*
 * ejercicios-numeros-complejos.js — generadores de la semana 34 (Matemáticas): los números complejos. La suma y la
 * resta, la multiplicación (dos complejos, un complejo por su conjugado y un cuadrado), las potencias de i, las raíces
 * de los negativos y las ecuaciones de segundo grado con discriminante negativo, para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cinco
 * generadores, con tres niveles cada uno. Todo sale sin calculadora: partes enteras chicas, potencias de i con el
 * exponente hasta 100 y raíces que se simplifican de cabeza. Cada complejo se escribe como en la lección: a + bi, con
 * a − bi si b es negativo; sólo bi si a = 0; sólo a si b = 0; i y −i, sin el 1; con una raíz, la i va antes: 2i√3.
 * Un complejo nunca se parte de renglón; una cuenta larga sólo se parte antes de un «+» o un «−», y el «=» va pegado a
 * lo que tiene a los lados.
 *
 *   cx-suma        suma y resta (nivel 1: dos complejos; nivel 2: con más negativos y, a veces, un real o un
 *                  imaginario puro enfrente; nivel 3: tres complejos, o un número enfrente de los paréntesis). Los
 *                  errores: juntar la parte real con la imaginaria; al restar, cambiar sólo el signo de la parte real
 *                  (o sólo el de la imaginaria), sumar en lugar de restar o restar al revés; al sumar, cambiarle los
 *                  signos al segundo; el signo de una parte con signos distintos; las partes al revés; en el nivel 3,
 *                  el número de enfrente sólo en la parte real, olvidarlo, y el menos también al tercero.
 *   cx-multiplica  dos complejos, un complejo por su conjugado y un cuadrado (nivel 1: un imaginario por un complejo,
 *                  dos complejos con partes chicas y los conjugados; nivel 2: con negativos, «por su conjugado» y los
 *                  cuadrados; nivel 3: partes hasta 7). Los errores: i² = 1; multiplicar real por real e imaginaria por
 *                  imaginaria, como si fuera una suma (con la i o sin los productos cruzados); el signo de un producto
 *                  cruzado; las partes al revés; i · i = i; en los conjugados, a² − b², dejar la i en −b²i y que los
 *                  de en medio no se cancelen; en «por su conjugado», cambiarle el signo a la parte real (o a las dos);
 *                  en el cuadrado, (a + bi)² = a² + b², olvidar el doble producto o su 2.
 *   cx-potencias   las potencias de i (nivel 1: iⁿ y k·iⁿ; nivel 2: iⁿ, iⁿ ± iᵐ e iⁿ · iᵐ; nivel 3: iⁿ por un
 *                  complejo y a·iⁿ ± b·iᵐ), con n hasta 100. Los errores: usar el cociente en lugar del residuo;
 *                  i² = 1; con residuo 0, i⁰ = 0; correr el ciclo un lugar o dos; sumar los exponentes al sumar
 *                  potencias; multiplicarlos al multiplicar; girar al revés (con las manecillas).
 *   cx-raices      la raíz de un negativo, simplificada (también sumas de raíces y a + √−n); un producto de raíces de
 *                  negativos (y el cuadrado de una), y las soluciones de una cuadrática con discriminante negativo
 *                  (nivel 1: x² + c = 0 y x² + bx + c = 0 chicas; nivel 2: más grandes y, a veces, con los términos
 *                  de los dos lados; nivel 3: con un número enfrente de x², que primero divide todo, o con una raíz
 *                  que se queda, p ± i√m). Los errores: √−n = −√n; olvidar la i; sacar el factor sin su raíz; juntar
 *                  las raíces de una suma; √−4 · √−9 = √36 = 6; i · i = i; en la cuadrática, «no tiene solución»,
 *                  −b con el signo de b, dividir sólo el −b entre 2, no dividir entre 2, olvidar la i, una sola
 *                  solución (sin el ±) y, con un número enfrente, no dividir entre él.
 *   cx-ideas       de concepto, con pocas versiones (no cuenta para el mínimo de variedad): cuánto vale i², por qué
 *                  x² + q² = 0 no tiene solución real, la parte real y la imaginaria, el conjugado, si es real o
 *                  imaginario puro, el punto del plano, dos complejos iguales, qué manda en iⁿ, cuántas soluciones tiene
 *                  x² + q² = 0, qué le pasa a un punto al multiplicarlo por i y qué tiene de especial el producto de
 *                  dos conjugados.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una correcta,
 * y cada falsa es un error real con su explicación; ninguna falsa vale lo mismo que la correcta. Cada val trae { k, h }:
 * la clave para comparar y lo que se ve. meta.datos guarda las claves del ejercicio. Ninguno repite un ejemplo de la
 * lección (EN_LA_LECCION) ni un ejercicio de la tarea (EN_LA_TAREA). En el nivel 2, el del reto, cada pregunta cabe en
 * el reto: la pregunta y el enunciado juntos, hasta 120 caracteres; cada opción, hasta 45; y los pasos, el «porque»,
 * hasta 170 (contadas las fracciones en línea, con sus paréntesis).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NBSP = ' ';      // lo que no se separa: el signo de un complejo, el «=», un número y su i
  var IGUAL = NBSP + '=' + NBSP;
  var TEMA = 'Los números complejos';
  // Lo que se escribe a mano también se pega: el «=» y el «·» a lo que tienen a los lados, y cada «+», «−» o «±» a lo
  // que le sigue (la línea sólo se parte antes del signo).
  function pega(s) {
    return String(s).replace(/ = /g, IGUAL).replace(/ · /g, NBSP + '·' + NBSP).replace(/ ([+−±]) /g, ' $1' + NBSP);
  }

  /* ---------- Azar ---------- */
  function rint(a, b) { if (a > b) { var t = a; a = b; b = t; } return a + Math.floor(Math.random() * (b - a + 1)); }
  function nz(a, b) { var x; do { x = rint(a, b); } while (x === 0); return x; }
  function azar(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  function coin(p) { return Math.random() < (p === undefined ? 0.5 : p); }
  function barajar(lista) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function sorteo(pesos) {
    var total = 0, i;
    for (i = 0; i < pesos.length; i++) total += pesos[i][1];
    var r = Math.random() * total;
    for (i = 0; i < pesos.length; i++) { r -= pesos[i][1]; if (r < 0) return pesos[i][0]; }
    return pesos[pesos.length - 1][0];
  }

  /* ---------- Los complejos, como parejas (a, b) = a + bi ---------- */
  function C(a, b) { return { a: a, b: b }; }
  function mas(z, w) { return C(z.a + w.a, z.b + w.b); }
  function por(z, w) { return C(z.a * w.a - z.b * w.b, z.a * w.b + z.b * w.a); }
  function veces(k, z) { return C(k * z.a, k * z.b); }
  function conj(z) { return C(z.a, -z.b); }
  var CICLO = [C(1, 0), C(0, 1), C(-1, 0), C(0, -1)];          // i⁰, i¹, i², i³
  function potI(n) { return CICLO[((n % 4) + 4) % 4]; }

  /* ---------- Escritura ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : String(n); }
  function sup(s) { return '<sup>' + s + '</sup>'; }
  function negritas(s) { return '<b>' + s + '</b>'; }
  function potH(n) { return 'i' + sup(n); }
  function cuerpoI(b) { var a = Math.abs(b); return (a === 1 ? '' : a) + 'i'; }
  // a + bi, como en la lección: «4 − 3i», «2 + i», «−5i», «7», «i», «−i». No se parte.
  function ver(z) {
    if (!z.b) return num(z.a);
    if (!z.a) return (z.b < 0 ? MIN : '') + cuerpoI(z.b);
    return num(z.a) + NBSP + (z.b < 0 ? MIN : '+') + NBSP + cuerpoI(z.b);
  }
  function verP(z) { return '(' + ver(z) + ')'; }
  // Entre «)(» el navegador sí podría partir la línea: un producto de paréntesis va junto (cx-junto, en el CSS).
  function junto(s) { return '<span class="cx-junto">' + s + '</span>'; }
  // Una suma de términos { c, p } (c·iᵖ, con p = 0, 1 o 2): «6 + 4i − 15i − 10i²». Sólo se parte antes de un signo.
  function cuerpoT(t) {
    var a = Math.abs(t.c);
    if (!t.p) return String(a);
    return (a === 1 ? '' : a) + 'i' + (t.p === 2 ? sup(2) : '');
  }
  function terminos(lista) {
    var l = lista.filter(function (t) { return t.c !== 0; });
    if (!l.length) return '0';
    return l.map(function (t, i) {
      return i ? ' ' + (t.c < 0 ? MIN : '+') + NBSP + cuerpoT(t) : (t.c < 0 ? MIN : '') + cuerpoT(t);
    }).join('');
  }
  // Una suma de números: «5 − 1 + 4 = 8».
  function cuenta(nums) {
    var s = nums.reduce(function (x, y) { return x + y; }, 0);
    return terminos(nums.map(function (c) { return { c: c, p: 0 }; })) + IGUAL + num(s);
  }
  // Las raíces: r·√m (real) y r·i·√m (imaginaria), con m sin cuadrados; m = 1, sin raíz.
  function radReal(r, m) {
    if (m === 1 || !r) return num(r);
    return (r < 0 ? MIN : '') + (Math.abs(r) === 1 ? '' : Math.abs(r)) + '√' + m;
  }
  function cuerpoRadI(r, m) { var a = Math.abs(r); return (a === 1 ? '' : a) + 'i' + (m === 1 ? '' : '√' + m); }
  function radI(r, m) { return (r < 0 ? MIN : '') + cuerpoRadI(r, m); }
  // Una fracción apilada; cx-p marca lo que en línea (el «porque» del reto) lleva paréntesis.
  function fr(n, d, pn, pd) {
    return '<span class="fr"><span class="fr__n' + (pn ? ' cx-p' : '') + '">' + n + '</span><span class="fr__d' +
      (pd ? ' cx-p' : '') + '">' + d + '</span></span>';
  }

  /* ---------- Las claves: lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve matematicas/numeros-complejos.html. La idea, x² + 1 = 0 (x = i o x = −i, e i² = −1);
     la escena de la vuelta (i¹ a i⁸) y la de la suma, (4 + i) + (−2 + 3i) = 2 + 4i; las reglas: √−25 = 5i, √−7 = i√7,
     √−12 = 2i√3 (y (5i)² = −25), las partes de 6 − 2i, 7 = 7 + 0i y 4i = 0 + 4i, x + yi = 5 − 3i, el punto (−2, 3),
     (5 + 2i) + (1 − 6i) = 6 − 4i, (5 + 2i) − (1 − 6i) = 4 + 8i, (1 + 2i)(3 − i) = 5 + 5i, (1 + 2i)(1 − 2i) = 5, el
     puente, 3 + 4i ((3 + 4i)(3 − 4i) = 25), i²⁷ = −i, i⁵⁰ = −1, i⁸⁰ = 1 y x² − 2x + 3 = 0 (x = 1 ± i√2); la comparación,
     (2 + 3i)(1 − 2i) = 8 − i; las trampas: −3i² = 3, √−4 · √−9 = −6, las partes de 3 − 5i, (6 + i) − (2 − 3i) = 4 + 4i,
     el conjugado de −2 + 7i, (3 + 2i)² = 5 + 12i (y (3 + 2i)(3 − 2i) = 13) e i³⁴ = −1; y los dos ejemplos:
     (2 − 5i)(3 + 2i) = 16 − 11i, (2 − 5i)(2 + 5i) = 29 y x² + 6x + 13 = 0 (x = −3 ± 2i). Van también sus espejos (el
     mismo ejercicio con los signos de las partes imaginarias cambiados), que darían la misma cuenta con otro signo.
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-numeros-complejos.html). Nace vacía.
     Cómo se arma la clave (las dos listas usan la misma). Cada complejo se escribe sin espacios, con el guion de teclado
     como signo menos y en la forma de la lección: 5+2i, 1-6i, -2+3i, 7, -4, 6i, -i, 2+i.
       'sr|…'       una suma o resta: cada complejo entre paréntesis, con su signo adelante (+ o -) y, si lo lleva, el
                    número de enfrente entre el signo y el paréntesis; esas piezas se ordenan (como texto, por código de
                    carácter) y se pegan. (5 + 2i) + (1 − 6i) → 'sr|+(1-6i)+(5+2i)'; (5 + 2i) − (1 − 6i) →
                    'sr|+(5+2i)-(1-6i)'; 7 − (2 + 5i) → 'sr|+(7)-(2+5i)'; 2(3 − i) − 3(1 + 2i) → 'sr|+2(3-i)-3(1+2i)'.
       'mul|…'      un producto de dos: cada factor entre paréntesis, ordenados como texto y pegados. (2 − 5i)(3 + 2i)
                    → 'mul|(2-5i)(3+2i)'; 3i(2 − 5i) → 'mul|(2-5i)(3i)'; un cuadrado es el producto por sí mismo,
                    (3 + 2i)² → 'mul|(3+2i)(3+2i)'; «2 − 5i por su conjugado» es (2 − 5i)(2 + 5i) → 'mul|(2+5i)(2-5i)'.
       'pot|n'      la potencia iⁿ: i²⁷ → 'pot|27'. Un ejercicio con varias potencias lleva la clave de cada una y la
                    suya: 'pot|3i^27-2i^50' (los términos en el orden en que se escriben), 'pot|i^27·i^50' o
                    'pot|i^41(2-3i)'.
       'raiz|-n'    la raíz de un negativo: √−18 → 'raiz|-18'; una suma de raíces, 'raiz|√-9+√-16'; a ± √−n,
                    'raiz|5+√-36' o 'raiz|5-√-36'. Cada una lleva sólo su clave: con tan pocos radicandos que se sacan
                    de cabeza, si una raíz de la tarea tapara todo lo que la usa, la práctica se quedaría sin raíces.
       'rr|-a|-b'   un producto de dos raíces de negativos, de la de menor valor absoluto a la de mayor:
                    √−9 · √−4 → 'rr|-4|-9'; el cuadrado de una, (√−7)² → 'rr|-7|-7'.
       'ec|…'       una ecuación de segundo grado, pasada a la forma x² + bx + c = 0 (todo de un lado, dividida entre lo
                    que acompaña a x²) y escrita sin espacios ni «= 0»: x² + 6x + 13 = 0 → 'ec|x^2+6x+13';
                    2x² − 4x + 10 = 0 → 'ec|x^2-2x+5'; x² + 9 = 0 → 'ec|x^2+9'; x² + 13 = −6x → 'ec|x^2+6x+13'.
       'texto:…'    las de concepto de cx-ideas: 'texto:i2', 'texto:sin-real|9', 'texto:im|3-5i' y 'texto:re|3-5i' (la
                    parte imaginaria o la real de ese complejo), 'texto:conj|-2+7i', 'texto:tipo|4i', 'texto:punto|-2+3i',
                    'texto:iguales|5-3i', 'texto:residuo|58', 'texto:gira' y 'texto:conjugados'. La de cuántas
                    soluciones tiene x² + 9 = 0 lleva la clave de su ecuación, 'ec|x^2+9'.
     Basta que una de las claves de un ejercicio esté en una lista para que no salga. Para armarlas desde fuera, en
     M.numerosComplejos.clave: z([5, 2]) da '5+2i'; sr([[1, 1, [5, 2]], [-1, 1, [1, -6]]]) da 'sr|+(5+2i)-(1-6i)'
     (cada pieza es [signo, número de enfrente, [a, b]]); mul([2, -5], [3, 2]) da 'mul|(2-5i)(3+2i)'; pot(27) da
     'pot|27'; raiz(-18) da 'raiz|-18'; rr(-4, -9) da 'rr|-4|-9'; ec(1, 6, 13) da 'ec|x^2+6x+13' (de ax² + bx + c). */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la idea, la escena de la vuelta y la de la suma (con su espejo)
    'ec|x^2+1', 'pot|1', 'pot|2', 'pot|3', 'pot|4', 'pot|5', 'pot|6', 'pot|7', 'pot|8',
    'sr|+(-2+3i)+(4+i)', 'sr|+(-2-3i)+(4-i)',
    // las reglas: la unidad imaginaria, las raíces, la forma a + bi, el plano
    'raiz|-25', 'raiz|-7', 'raiz|-12', 'mul|(5i)(5i)', 'texto:im|6-2i', 'texto:re|6-2i', 'texto:im|6+2i',
    'texto:re|6+2i', 'texto:tipo|7', 'texto:tipo|4i', 'texto:iguales|5-3i', 'texto:iguales|5+3i', 'texto:punto|-2+3i',
    // sumar, restar, multiplicar, el conjugado y el puente
    'sr|+(1-6i)+(5+2i)', 'sr|+(1+6i)+(5-2i)', 'sr|+(5+2i)-(1-6i)', 'sr|+(5-2i)-(1+6i)', 'mul|(1+2i)(3-i)',
    'mul|(1-2i)(3+i)', 'mul|(1+2i)(1-2i)', 'texto:conj|1+2i', 'mul|(3+4i)(3-4i)',
    'texto:punto|3+4i',
    // las potencias y las ecuaciones
    'pot|27', 'pot|50', 'pot|80', 'texto:residuo|27', 'ec|x^2-2x+3', 'ec|x^2+2x+3', 'raiz|-8',
    // la comparación (y su espejo)
    'mul|(1-2i)(2+3i)', 'mul|(1+2i)(2-3i)',
    // las trampas
    'rr|-4|-9', 'texto:im|3-5i', 'texto:re|3-5i', 'texto:im|3+5i', 'texto:re|3+5i', 'sr|+(6+i)-(2-3i)',
    'sr|+(6-i)-(2+3i)', 'texto:conj|-2+7i', 'texto:conj|-2-7i', 'mul|(3+2i)(3+2i)', 'mul|(3-2i)(3-2i)',
    'mul|(3+2i)(3-2i)', 'pot|34', 'texto:residuo|34',
    // ejemplo 1 y ejemplo 2 (con sus espejos)
    'mul|(2-5i)(3+2i)', 'mul|(2+5i)(3-2i)', 'mul|(2+5i)(2-5i)', 'ec|x^2+6x+13', 'ec|x^2-6x+13'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-numeros-complejos.html): sus claves
    'ec|x^2+10x+74', 'ec|x^2+12x+85', 'ec|x^2+14x+50', 'ec|x^2+16x+73', 'ec|x^2+2x+65', 'ec|x^2+324', 'ec|x^2+45',
    'ec|x^2+4x+22', 'ec|x^2+6x+57', 'ec|x^2+72', 'ec|x^2+8x+25', 'ec|x^2-10x+40', 'ec|x^2-10x+89', 'ec|x^2-14x+53',
    'ec|x^2-16x+65', 'ec|x^2-18x+85', 'ec|x^2-2x+19', 'ec|x^2-2x+20', 'ec|x^2-4x+13', 'ec|x^2-4x+53', 'ec|x^2-6x+58',
    'ec|x^2-8x+26', 'mul|(-1-2i)(3-5i)', 'mul|(-2+4i)(7-i)', 'mul|(-2+5i)(3+i)', 'mul|(-2+9i)(-2-9i)',
    'mul|(-2-5i)(-4+3i)', 'mul|(-2i)(-6+7i)', 'mul|(-3+2i)(5-4i)', 'mul|(-3-i)(-7+4i)', 'mul|(-4-i)(-4-i)',
    'mul|(-4i)(3-i)', 'mul|(-5+i)(-5-i)', 'mul|(-6+4i)(-6-4i)', 'mul|(-7+2i)(-7-2i)', 'mul|(-7i)(7i)',
    'mul|(1+3i)(2+i)', 'mul|(1+7i)(1-7i)', 'mul|(1+9i)(1-9i)', 'mul|(1+i)(1+i)', 'mul|(1+i)(3-3i)',
    'mul|(1-3i)(1-3i)', 'mul|(1-4i)(3-2i)', 'mul|(1-i)(8+5i)', 'mul|(2+3i)(2-3i)', 'mul|(2+3i)(4-i)',
    'mul|(2+5i)(3i)', 'mul|(2+i)(2+i)', 'mul|(2+i)(3+4i)', 'mul|(2-3i)(6+i)', 'mul|(2-6i)(3+i)', 'mul|(2-9i)(9+2i)',
    'mul|(2-i)(4+3i)', 'mul|(3+4i)(4+3i)', 'mul|(3+5i)(3-5i)', 'mul|(3-3i)(3-3i)', 'mul|(3-5i)(3-5i)',
    'mul|(4+5i)(4-5i)', 'mul|(4+i)(4-i)', 'mul|(4-2i)(5+3i)', 'mul|(4-3i)(4-3i)', 'mul|(5+2i)(i)', 'mul|(5+6i)(5-6i)',
    'mul|(5+i)(5+i)', 'mul|(6+2i)(6-5i)', 'mul|(6+5i)(6+5i)', 'mul|(6+7i)(6-7i)', 'mul|(6+i)(6-i)',
    'mul|(7-3i)(7-3i)', 'mul|(8+3i)(8-3i)', 'mul|(8-3i)(i)', 'pot|-3i^207', 'pot|101', 'pot|102', 'pot|103',
    'pot|104', 'pot|109', 'pot|110', 'pot|113', 'pot|115', 'pot|118', 'pot|121', 'pot|122', 'pot|125', 'pot|126',
    'pot|131', 'pot|135', 'pot|136', 'pot|139', 'pot|143', 'pot|150', 'pot|160', 'pot|207', 'pot|230', 'pot|247',
    'pot|2i^115+5i^150', 'pot|314', 'pot|405', 'pot|6i^122', 'pot|999', 'pot|i^109(4-3i)', 'pot|i^110+i^113',
    'pot|i^121·i^131', 'pot|i^136-i^143', 'pot|i^230(2+7i)', 'raiz|-10+√-196', 'raiz|-144', 'raiz|-150', 'raiz|-17',
    'raiz|-18', 'raiz|-20', 'raiz|-200', 'raiz|-243', 'raiz|-256', 'raiz|-30', 'raiz|-36', 'raiz|-400', 'raiz|-48',
    'raiz|-5-√-225', 'raiz|-63', 'raiz|-75', 'raiz|-81', 'raiz|-98', 'raiz|4+√-50', 'raiz|7+√-169',
    'raiz|√-128+√-162', 'raiz|√-162+√-128', 'raiz|√-175-√-252', 'raiz|√-245+√-80', 'raiz|√-289-√-64',
    'raiz|√-300-√-108', 'raiz|√-54+√-96', 'raiz|√-80+√-245', 'raiz|√-96+√-54', 'rr|-10|-90', 'rr|-11|-22',
    'rr|-14|-21', 'rr|-16|-25', 'rr|-28|-112', 'rr|-49|-121', 'rr|-6|-24', 'sr|+(-2+7i)+(-3-7i)', 'sr|+(-2+8i)-(6-i)',
    'sr|+(-5)-(-8+2i)', 'sr|+(-6+2i)+(1-7i)+(4+3i)', 'sr|+(-6+i)+(4-3i)', 'sr|+(-7-3i)-(-9+5i)', 'sr|+(-8+2i)+(8-5i)',
    'sr|+(1+4i)+2(3-i)', 'sr|+(1+6i)+(7-2i)', 'sr|+(1-2i)-(-5-2i)', 'sr|+(2+3i)+(4i)-(5-i)', 'sr|+(2+4i)+(6+i)',
    'sr|+(2+4i)+(6-i)-(3)', 'sr|+(2+5i)+(3+4i)', 'sr|+(4+3i)-(9)', 'sr|+(4-i)-(4-7i)', 'sr|+(5-3i)-(2+4i)',
    'sr|+(7i)-(3-2i)', 'sr|+(8)-(1-7i)-(2+3i)', 'sr|+(9+4i)-(3+7i)', 'sr|+(9+6i)-(4+2i)', 'sr|+2(4+i)-(5-6i)',
    'sr|+3(2+i)-2(1-4i)', 'sr|+4(1-2i)-3(2-3i)', 'texto:conjugados', 'texto:conj|5+6i', 'texto:conj|6-7i',
    'texto:conj|7+5i', 'texto:iguales|8-3i', 'texto:im|2-9i', 'texto:re|2-9i'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }

  function plano(z) {
    if (!z.b) return String(z.a);
    var bi = (Math.abs(z.b) === 1 ? '' : Math.abs(z.b)) + 'i';
    if (!z.a) return (z.b < 0 ? '-' : '') + bi;
    return z.a + (z.b < 0 ? '-' : '+') + bi;
  }
  function claveSR(ops) {
    return 'sr|' + ops.map(function (o) { return (o.s < 0 ? '-' : '+') + (o.k !== 1 ? o.k : '') + '(' + plano(o.z) + ')'; })
      .sort().join('');
  }
  function claveMul(z, w) { return 'mul|' + ['(' + plano(z) + ')', '(' + plano(w) + ')'].sort().join(''); }
  function claveRR(a, b) { return Math.abs(a) <= Math.abs(b) ? 'rr|' + a + '|' + b : 'rr|' + b + '|' + a; }
  // ax² + bx + c = 0, dividida entre a (que la divide exacta): 'ec|x^2+6x+13'.
  function claveEc(a, b, c) {
    b /= a; c /= a;
    var s = 'ec|x^2';
    if (b) s += (b < 0 ? '-' : '+') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x';
    if (c) s += (c < 0 ? '-' : '+') + Math.abs(c);
    return s;
  }

  /* ---------- Los valores de las opciones ---------- */
  function valZ(z) { return { k: 'z:' + plano(z), h: ver(z) }; }
  function valT(h) { return { k: 't:' + String(h).replace(/<[^>]+>/g, '').replace(/[\s ]+/g, ''), h: h }; }
  // re·√reM + im·√imM·i, con las raíces ya simplificadas.
  function valR(re, reM, im, imM) {
    if (!re) reM = 1;
    if (!im) imM = 1;
    var h;
    if (!im) h = radReal(re, reM);
    else if (!re) h = radI(im, imM);
    else h = radReal(re, reM) + NBSP + (im < 0 ? MIN : '+') + NBSP + cuerpoRadI(im, imM);
    return { k: 'r:' + re + '*' + reM + ',' + im + '*' + imM, h: h };
  }
  // Las soluciones de una cuadrática: «x = −3 ± 2i», «x = ±5i», «x = 1 ± i√2»; sin i, «x = −3 ± 2»; una sola,
  // «x = 3i».
  function valSol(p, q, m, conI, una) {
    var parte = conI ? cuerpoRadI(q, m) : (m === 1 ? String(q) : (q === 1 ? '' : q) + '√' + m);
    var h;
    if (una) h = 'x' + IGUAL + (p ? num(p) + NBSP + '+' + NBSP + parte : parte);
    else h = 'x' + IGUAL + (p ? num(p) + NBSP + '±' + NBSP + parte : '±' + parte);
    return { k: 's:' + p + ',' + q + '*' + m + (conI ? 'i' : 'r') + (una ? '1' : '2'), h: h };
  }

  /* ---------- Ensamble ---------- */
  // Una opción se lee de cabeza: ningún número pasa del límite de su nivel (los exponentes no cuentan).
  var LIMITE = { 1: 50, 2: 80, 3: 120 };
  function legible(h, nivel) {
    var n = String(h).replace(/<sup>[^<]*<\/sup>/g, ' ').replace(/<[^>]+>/g, ' ').match(/\d+/g) || [];
    for (var i = 0; i < n.length; i++) if (+n[i] > LIMITE[nivel]) return false;
    return true;
  }
  // Lo que ocupa en el reto: el texto, con cada fracción en línea (su raya y los paréntesis que lleva).
  function largo(h) {
    var s = String(h);
    return s.replace(/<[^>]+>/g, '').length + (s.match(/class="fr"/g) || []).length + 2 * (s.match(/cx-p/g) || []).length;
  }
  // La correcta y tres falsas distintas (por clave y por lo que se ve): las «fijas» entran siempre, las «otras» se
  // eligen al azar y las de «respaldo» sólo si todavía faltan. Ninguna opción pasa de 60 caracteres. Devuelve null si
  // no se juntan cuatro.
  function armar(enunciado, correcta, grupos, meta, nivel) {
    var vistas = {}, vistasH = {}, elegidas = [];
    if (!correcta || largo(correcta.h) > 60) return null;
    vistas[correcta.k] = true;
    vistasH[correcta.h] = true;
    function toma(c) {
      if (elegidas.length >= 3 || !c || !c.val || vistas[c.val.k] || vistasH[c.val.h] || !legible(c.val.h, nivel) || largo(c.val.h) > 60) return;
      vistas[c.val.k] = true;
      vistasH[c.val.h] = true;
      elegidas.push(c);
    }
    (grupos.fijas || []).forEach(toma);
    barajar(grupos.otras || []).forEach(toma);
    (grupos.respaldo || []).forEach(toma);
    if (elegidas.length < 3 || !legible(enunciado, nivel) || !legible(correcta.h, nivel)) return null;
    var opciones = [{ val: correcta, ok: true }].concat(elegidas.map(function (c) {
      return { val: { k: c.val.k, h: pega(c.val.h) }, ok: false, err: pega(c.err) };
    }));
    correcta = { k: correcta.k, h: pega(correcta.h) };
    opciones[0].val = correcta;
    meta.tema = TEMA;
    meta.pasos = meta.pasos.filter(Boolean).map(pega);
    return { enunciado: pega(enunciado), correcta: correcta, opciones: barajar(opciones), meta: meta };
  }
  function cabe(e) {
    if (largo(e.meta.ask) + 1 + largo(e.enunciado) > 120) return false;
    for (var i = 0; i < e.opciones.length; i++) if (largo(e.opciones[i].val.h) > 45) return false;
    return largo(e.meta.pasos.join(' ')) <= 170;
  }
  // Reintenta hasta tener cuatro opciones y un ejercicio que no esté resuelto en la lección ni en la tarea y, en el
  // nivel 2 (todos salen en el reto), que quepa en el reto. Si la lección y la tarea llegaran a tapar todas las
  // versiones, repite una antes que dejar la práctica sin ejercicio.
  function sinRepetir(arma) {
    return function (nivel) {
      nivel = nivel === 2 || nivel === 3 ? nivel : 1;
      var e = null, ultimo = null, cualquiera = null;
      for (var i = 0; i < 600; i++) {
        e = arma(nivel);
        if (!e) continue;
        cualquiera = e;
        if (e.meta.datos.claves.some(yaResuelto)) continue;
        ultimo = e;
        if (nivel !== 2 || cabe(e)) return e;
      }
      return ultimo || cualquiera;
    };
  }
  // Los pasos dentro de la explicación de un error, sin negritas.
  function cola(pasos) { return ' ' + pasos.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }
  function falsas(lista, pasos) {
    var tail = cola(pasos);
    return lista.filter(Boolean).map(function (c) { return { val: c.val, err: c.err + tail }; });
  }

  /* ================= cx-suma: suma y resta ================= */
  // Una pieza: { s: signo, k: número de enfrente, z, suelto: un real o un imaginario puro adelante, sin paréntesis }.
  function pieza(s, k, z, suelto) { return { s: s, k: k || 1, z: z, suelto: !!suelto }; }
  function verPiezas(ops) {
    return ops.map(function (o, i) {
      var cuerpo = (o.k !== 1 ? String(o.k) : '') + (o.suelto ? ver(o.z) : verP(o.z));
      if (!i) return (o.s < 0 ? MIN : '') + cuerpo;
      return ' ' + (o.s < 0 ? MIN : '+') + NBSP + cuerpo;
    }).join('');
  }
  function total(ops) { return ops.reduce(function (r, o) { return mas(r, veces(o.s * o.k, o.z)); }, C(0, 0)); }
  // Sin paréntesis: cada parte con el signo que le toca.
  function sinParentesis(ops) {
    var l = [];
    ops.forEach(function (o) { l.push({ c: o.s * o.k * o.z.a, p: 0 }); l.push({ c: o.s * o.k * o.z.b, p: 1 }); });
    return terminos(l);
  }
  function partes(ops) {
    return {
      re: ops.map(function (o) { return o.s * o.k * o.z.a; }).filter(function (v) { return v !== 0; }),
      im: ops.map(function (o) { return o.s * o.k * o.z.b; }).filter(function (v) { return v !== 0; })
    };
  }
  function cuentaO0(l) { return l.length > 1 ? cuenta(l) : l.length ? 'sólo ' + num(l[0]) : '0'; }
  function armaSuma(nivel) {
    var tipo = nivel === 3 ? sorteo([['tres', 1], ['coef', 1]]) : sorteo([['suma', 1], ['resta', 1]]);
    var L = nivel === 1 ? 9 : 12, ops, z, w;
    if (tipo === 'suma' || tipo === 'resta') {
      z = nivel === 1 ? C(coin(0.75) ? rint(1, L) : -rint(1, L), nz(-L, L)) : C(nz(-L, L), nz(-L, L));
      w = C(nz(-L, L), nz(-L, L));
      var suelto = nivel === 2 && coin(0.2);
      if (suelto) z = coin() ? C(z.a, 0) : C(0, z.b);
      if (nivel === 2 && !suelto && z.a > 0 && z.b > 0 && w.a > 0 && w.b > 0) return null;   // con negativos
      ops = [pieza(1, 1, z, suelto), pieza(tipo === 'suma' ? 1 : -1, 1, w)];
    } else if (tipo === 'tres') {
      ops = [pieza(1, 1, C(nz(-9, 9), nz(-9, 9))), pieza(coin() ? 1 : -1, 1, C(nz(-9, 9), nz(-9, 9))),
        pieza(coin() ? 1 : -1, 1, C(nz(-9, 9), nz(-9, 9)))];
      if (ops[1].s > 0 && ops[2].s > 0) return null;
    } else {
      ops = [pieza(1, azar([1, 2, 3, 4]), C(nz(-8, 8), nz(-8, 8))), pieza(coin() ? 1 : -1, azar([2, 3, 4]), C(nz(-8, 8), nz(-8, 8)))];
      if (ops[0].k === 1 && coin()) { var t = ops[0].k; ops[0].k = ops[1].k; ops[1].k = t; }
    }
    var r = total(ops), P = partes(ops), enun = verPiezas(ops);
    var dos = ops.length === 2 && ops[0].k === 1 && ops[1].k === 1;
    var pasos = [];
    if (dos && ops[1].s > 0) {
      pasos.push(ops[0].suelto ? 'Real: ' + cuentaO0(P.re) + '; imaginaria: ' + cuentaO0(P.im) + '.'
        : 'Real con real: ' + cuentaO0(P.re) + '; imaginaria con imaginaria: ' + cuentaO0(P.im) + '.');
    } else {
      pasos.push((dos ? 'El menos cambia los dos signos del segundo: ' : (ops.some(function (o) { return o.k !== 1; }) ? 'Reparte: ' : 'Quita los paréntesis: ')) + sinParentesis(ops) + '.');
      pasos.push('Real: ' + cuentaO0(P.re) + '; imaginaria: ' + cuentaO0(P.im) + '.');
    }
    pasos.push('Queda ' + negritas(ver(r)) + '.');
    var c = [], resp = [];
    var todo = ops.reduce(function (s, o) { return s + o.s * o.k * (o.z.a + o.z.b); }, 0);
    c.push({ val: valZ(C(0, todo)), err: 'Juntaste la parte real con la imaginaria. No son semejantes, como 3 y 2x: real con real, e imaginaria con imaginaria.' });
    resp.push({ val: valZ(C(todo, 0)), err: 'Juntaste la parte real con la imaginaria, y se perdió la i. No son semejantes: real con real, e imaginaria con imaginaria.' });
    resp.push({ val: valZ(C(r.b, r.a)), err: 'Pusiste las partes al revés: primero va la parte real, ' + num(r.a) + ', sin i; luego la imaginaria, ' + num(r.b) + ', con su i.' });
    if (dos && ops[1].s > 0) {
      c.push({ val: valZ(C(z.a - w.a, z.b - w.b)), err: 'Le cambiaste los signos al segundo: eso se hace al restar. Al sumar, el paréntesis se quita sin cambiar nada.' });
      if (z.a * w.a < 0 && r.a) c.push({ val: valZ(C(-r.a, r.b)), err: 'El signo de la parte real: ' + cuenta(P.re) + '. Con signos distintos se restan, y queda el signo del de mayor valor absoluto, como en Los signos.' });
      if (z.b * w.b < 0 && r.b) c.push({ val: valZ(C(r.a, -r.b)), err: 'El signo de la parte imaginaria: ' + cuenta(P.im) + '. Con signos distintos se restan, y queda el signo del de mayor valor absoluto, como en Los signos.' });
      if (z.a * w.a > 0 && z.b * w.b > 0) resp.push({ val: valZ(C(z.a + w.a, z.b - w.b)), err: 'Restaste las partes imaginarias: es una suma, así que también se suman.' });
    } else if (dos) {
      c.push({ val: valZ(C(z.a - w.a, z.b + w.b)), err: 'El menos sólo le cambió el signo a la parte real. Va a las dos partes del segundo: −(' + ver(w) + ')' + IGUAL + ver(veces(-1, w)) + '.' });
      c.push({ val: valZ(C(z.a + w.a, z.b + w.b)), err: 'Sumaste. Es una resta: el menos cambia los signos de las dos partes del segundo.' });
      c.push({ val: valZ(C(w.a - z.a, w.b - z.b)), err: 'Restaste al revés: es el primero menos el segundo, no el segundo menos el primero.' });
      c.push({ val: valZ(C(z.a + w.a, z.b - w.b)), err: 'El menos sólo le cambió el signo a la parte imaginaria. Va a las dos partes del segundo.' });
    } else if (tipo === 'tres') {
      // el menos también al tercero, el menos sólo a la parte real, y todo sumado
      var mal1 = ops.map(function (o, i) { return i === 2 && ops[1].s < 0 ? pieza(-1, 1, o.z) : o; });
      if (ops[1].s < 0 && ops[2].s > 0) c.push({ val: valZ(total(mal1)), err: 'El menos de en medio sólo es del segundo paréntesis: al tercero le toca su propio signo, +.' });
      var soloReal = ops.reduce(function (s, o) { return mas(s, C(o.s * o.z.a, o.z.b)); }, C(0, 0));
      c.push({ val: valZ(soloReal), err: 'El menos sólo le cambió el signo a la parte real. Cambia los signos de las dos partes de su paréntesis.' });
      c.push({ val: valZ(ops.reduce(function (s, o) { return mas(s, o.z); }, C(0, 0))), err: 'Sumaste todo. Un menos enfrente de un paréntesis cambia los signos de sus dos partes.' });
    } else {
      // coef: el número sólo en la parte real; sin el número; el menos sólo a la parte real
      c.push({ val: valZ(ops.reduce(function (s, o) { return mas(s, C(o.s * o.k * o.z.a, o.s * o.z.b)); }, C(0, 0))), err: 'El número de enfrente sólo multiplicó la parte real. Multiplica a las dos: ' + ops.filter(function (o) { return o.k !== 1; }).map(function (o) { return o.k + verP(o.z) + IGUAL + ver(veces(o.k, o.z)); }).join(' y ') + '.' });
      c.push({ val: valZ(ops.reduce(function (s, o) { return mas(s, veces(o.s, o.z)); }, C(0, 0))), err: 'Olvidaste el número de enfrente: multiplica a las dos partes de su paréntesis.' });
      if (ops[1].s < 0) c.push({ val: valZ(mas(veces(ops[0].k, ops[0].z), C(-ops[1].k * ops[1].z.a, ops[1].k * ops[1].z.b))), err: 'El menos sólo le cambió el signo a la parte real. Va a las dos partes: −' + ops[1].k + verP(ops[1].z) + IGUAL + ver(veces(-ops[1].k, ops[1].z)) + '.' });
    }
    var ask = ops.length === 2 && ops[0].k === 1 && ops[1].k === 1 ? (ops[1].s > 0 ? 'Suma' : 'Resta') : 'Calcula';
    return armar(enun, valZ(r), { otras: falsas(c, pasos), respaldo: falsas(resp, pasos) }, {
      ask: ask, texto: false, pasos: pasos,
      datos: { subtipo: tipo, piezas: ops.map(function (o) { return [o.s, o.k, [o.z.a, o.z.b]]; }), resultado: [r.a, r.b], claves: [claveSR(ops)] }
    }, nivel);
  }

  /* ================= cx-multiplica: dos complejos, por su conjugado, un cuadrado ================= */
  function cuatro(z, w) {   // cada término por cada término: ac + adi + bci + bdi²
    return [{ c: z.a * w.a, p: 0 }, { c: z.a * w.b, p: 1 }, { c: z.b * w.a, p: 1 }, { c: z.b * w.b, p: 2 }];
  }
  function armaMultiplica(nivel) {
    var tipo = nivel === 1 ? sorteo([['mono', 3], ['dos', 4], ['conj', 3]])
      : nivel === 2 ? sorteo([['dos', 5], ['conj', 2], ['conjz', 2], ['cuad', 3]])
      : sorteo([['dos', 5], ['conjz', 2], ['cuad', 3]]);
    var L = nivel === 1 ? 5 : nivel === 2 ? 6 : 7;
    var z, w, r, enun, pasos = [], c = [], resp = [], ask = 'Multiplica', clave;
    if (tipo === 'mono') {
      // un imaginario puro por un complejo: ki(c + di) = −kd + kci
      z = C(0, nz(-5, 5)); w = C(rint(1, 6) * (coin(0.8) ? 1 : -1), nz(-6, 6));
      if (Math.abs(z.b) === 1 && coin(0.5)) z = C(0, nz(-5, 5));
      r = por(z, w);
      enun = ver(z) + verP(w);
      pasos.push('Reparte: ' + terminos([{ c: z.b * w.a, p: 1 }, { c: z.b * w.b, p: 2 }]) + '.');
      pasos.push('Con i' + sup(2) + IGUAL + MIN + '1: ' + terminos([{ c: z.b * w.b, p: 2 }]) + IGUAL + num(-z.b * w.b) + '. Queda ' + negritas(ver(r)) + '.');
      c.push({ val: valZ(C(z.b * w.b, z.b * w.a)), err: 'Usaste i' + sup(2) + ' = 1. Es i' + sup(2) + ' = −1: ' + terminos([{ c: z.b * w.b, p: 2 }]) + IGUAL + num(-z.b * w.b) + '.' });
      c.push({ val: valZ(C(0, z.b * w.a + z.b * w.b)), err: 'Tomaste i · i como i. Es i' + sup(2) + ', y vale −1: ese término es un número real.' });
      c.push({ val: valZ(C(z.b * w.a, -z.b * w.b)), err: 'Pusiste las partes al revés: lo que lleva i' + sup(2) + ' se vuelve real, y lo que lleva i es la parte imaginaria.' });
      resp.push({ val: valZ(C(w.a, z.b * w.b)), err: 'Sólo multiplicaste una parte: ' + ver(z) + ' multiplica a las dos partes del paréntesis.' });
      clave = claveMul(z, w);
    } else if (tipo === 'dos') {
      if (nivel === 1) { z = C(rint(1, 5), nz(-4, 4)); w = C(rint(1, 5), nz(-4, 4)); }
      else { z = C(nz(-L, L), nz(-L, L)); w = C(nz(-L, L), nz(-L, L)); }
      if (z.a === w.a && z.b === -w.b) return null;          // ésos son conjugados
      if (z.a === w.a && z.b === w.b) return null;           // ése es un cuadrado
      r = por(z, w);
      enun = junto(verP(z) + verP(w));
      var t = cuatro(z, w);
      pasos.push('Cada término por cada término: ' + terminos(t) + '.');
      pasos.push('Con i' + sup(2) + IGUAL + MIN + '1: ' + terminos([t[3]]) + IGUAL + num(-t[3].c) + '. Junta los semejantes: ' + negritas(ver(r)) + '.');
      c.push({ val: valZ(C(z.a * w.a + z.b * w.b, r.b)), err: 'Usaste i' + sup(2) + ' = 1. Es i' + sup(2) + ' = −1: ' + terminos([t[3]]) + IGUAL + num(-t[3].c) + '.' });
      c.push({ val: valZ(C(z.a * w.a, z.b * w.b)), err: 'Multiplicaste real por real e imaginaria por imaginaria, como si fuera una suma. Es cada término por cada término: faltan los productos cruzados.' });
      c.push({ val: valZ(C(r.a, 0)), err: 'Faltan los productos cruzados: cada término por cada término, como en los binomios.' });
      c.push({ val: valZ(C(r.a, z.a * w.b - z.b * w.a)), err: 'El signo de un producto cruzado: ' + terminos([t[1]]) + ' y ' + terminos([t[2]]) + ' se suman con su signo.' });
      resp.push({ val: valZ(C(r.b, r.a)), err: 'Pusiste las partes al revés: lo que lleva i' + sup(2) + ' se vuelve real, y lo que lleva i es la parte imaginaria.' });
      clave = claveMul(z, w);
    } else if (tipo === 'conj' || tipo === 'conjz') {
      var la = nivel === 1 ? 6 : nivel === 2 ? 9 : 10;
      z = C(nz(-la, la), nz(-la, la));
      if (nivel === 1 && z.a < 0 && coin(0.6)) z = C(-z.a, z.b);
      w = conj(z);
      r = por(z, w);
      if (tipo === 'conj') enun = junto(coin() ? verP(z) + verP(w) : verP(w) + verP(z));
      else { enun = ver(z); ask = 'Multiplica por su conjugado'; }
      var tc = cuatro(z, w);
      if (tipo === 'conjz') pasos.push('Su conjugado es ' + ver(w) + ': sólo cambia el signo de la parte imaginaria.');
      pasos.push('Cada término por cada término: ' + terminos(tc) + '.');
      pasos.push('Los de en medio se cancelan y ' + terminos([tc[3]]) + IGUAL + num(-tc[3].c) + ': ' + negritas(ver(r)) + '.');
      c.push({ val: valZ(C(z.a * z.a - z.b * z.b, 0)), err: 'Ése es a' + sup(2) + ' − b' + sup(2) + ', como con los conjugados de los reales. Aquí −b' + sup(2) + 'i' + sup(2) + ' = +b' + sup(2) + ', porque i' + sup(2) + ' = −1.' });
      c.push({ val: valZ(C(z.a * z.a + z.b * z.b, 2 * z.a * Math.abs(z.b))), err: 'Los de en medio no se suman: son ' + terminos([tc[1]]) + ' y ' + terminos([tc[2]]) + ', y se cancelan.' });
      c.push({ val: valZ(C(z.a * z.a, -z.b * z.b)), err: 'Dejaste la i: ' + terminos([tc[3]]) + ' lleva i' + sup(2) + ', que vale −1, así que es el número ' + num(-tc[3].c) + '.' });
      if (tipo === 'conjz') {
        c.push({ val: valZ(C(-(z.a * z.a + z.b * z.b), 0)), err: 'El conjugado de ' + ver(z) + ' es ' + ver(w) + ': cambia sólo el signo de la parte imaginaria, no el de la real.' });
        resp.push({ val: valZ(veces(-1, por(z, z))), err: 'El conjugado no cambia los dos signos: el de ' + ver(z) + ' es ' + ver(w) + '.' });
      }
      clave = claveMul(z, w);
    } else {
      // cuad: (a + bi)² = a² − b² + 2abi
      var lc = nivel === 2 ? 5 : 7;
      z = C(nz(-lc, lc), nz(-lc, lc));
      if (Math.abs(z.a) === Math.abs(z.b)) return null;     // (a ± ai)² es imaginario puro: va aparte
      r = por(z, z);
      enun = verP(z) + sup(2);
      ask = 'Desarrolla';
      var tq = [{ c: z.a * z.a, p: 0 }, { c: 2 * z.a * z.b, p: 1 }, { c: z.b * z.b, p: 2 }];
      pasos.push('Binomio al cuadrado: ' + terminos(tq) + '.');
      pasos.push('Con i' + sup(2) + IGUAL + MIN + '1: ' + terminos([tq[0], tq[1], { c: -z.b * z.b, p: 0 }]) + IGUAL + negritas(ver(r)) + '.');
      c.push({ val: valZ(C(z.a * z.a + z.b * z.b, 0)), err: '(a + bi)' + sup(2) + ' no es a' + sup(2) + ' + b' + sup(2) + ': eso da ' + junto(verP(z) + verP(conj(z))) + ', por el conjugado. Es el binomio al cuadrado.' });
      c.push({ val: valZ(C(r.a, 0)), err: 'Falta el doble producto: el cuadrado no se reparte en una suma, como en Productos notables. Falta ' + terminos([tq[1]]) + '.' });
      c.push({ val: valZ(C(z.a * z.a + z.b * z.b, r.b)), err: 'Usaste i' + sup(2) + ' = 1. Es i' + sup(2) + ' = −1: ' + terminos([tq[2]]) + IGUAL + num(-z.b * z.b) + '.' });
      c.push({ val: valZ(C(r.a, z.a * z.b)), err: 'Al doble producto le faltó el 2: es 2 · ' + par(z.a) + ' · ' + (z.b < 0 ? verP(C(0, z.b)) : ver(C(0, z.b))) + IGUAL + terminos([tq[1]]) + '.' });
      clave = claveMul(z, z);
    }
    return armar(enun, valZ(r), { otras: falsas(c, pasos), respaldo: falsas(resp, pasos) }, {
      ask: ask, texto: false, pasos: pasos,
      datos: { subtipo: tipo, z: [z.a, z.b], w: [w ? w.a : z.a, w ? w.b : z.b], resultado: [r.a, r.b], claves: [clave] }
    }, nivel);
  }

  /* ================= cx-potencias ================= */
  function division(n) { var q = Math.floor(n / 4), r = n % 4; return { q: q, r: r }; }
  function residuoTexto(n) {
    var d = division(n);
    return n + IGUAL + '4 · ' + d.q + (d.r ? ' + ' + d.r : '');
  }
  // iⁿ con la cuenta del residuo: «27 = 4 · 6 + 3, así que i²⁷ = i³ = −i».
  function porResiduo(n, final) {
    var d = division(n), v = ver(potI(n));
    if (!d.r) return residuoTexto(n) + ': el residuo es 0, así que ' + potH(n) + IGUAL + (final ? negritas(v) : v);
    return residuoTexto(n) + ', así que ' + potH(n) + IGUAL + potH(d.r) + IGUAL + (final ? negritas(v) : v);
  }
  // Los errores de una sola potencia, con su valor (sin el número de enfrente).
  function erroresPot(n) {
    var d = division(n), bien = potI(n), l = [];
    l.push({ z: potI(d.q), err: 'Usaste el cociente: ' + residuoTexto(n) + ', y manda el residuo, ' + d.r + ', no el ' + d.q + '.' });
    l.push({ z: n % 2 ? C(0, 1) : C(1, 0), err: 'Usaste i' + sup(2) + ' = 1: así todas las pares darían 1 y las nones, i. Con i' + sup(2) + ' = −1, el ciclo es i, −1, −i, 1.' });
    if (!d.r) l.push({ z: C(0, 0), err: 'Con residuo 0, ' + potH(n) + ' es (i' + sup(4) + ')' + sup(d.q) + ', y i' + sup(4) + ' = 1: da 1, no 0.' });
    l.push({ z: veces(-1, bien), err: 'El signo: con residuo ' + d.r + ', ' + potH(n) + IGUAL + (d.r ? potH(d.r) + IGUAL : '') + ver(bien) + '. El ciclo es i, −1, −i, 1.' });
    l.push({ z: potI(n + 1), err: 'Corriste el ciclo un lugar. Con residuo ' + d.r + ', toca ' + ver(bien) + ': i' + sup(1) + ' = i, i' + sup(2) + ' = −1, i' + sup(3) + ' = −i, i' + sup(4) + ' = 1.' });
    l.push({ z: potI(n - 1), err: 'Corriste el ciclo un lugar. Con residuo ' + d.r + ', toca ' + ver(bien) + ': i' + sup(1) + ' = i, i' + sup(2) + ' = −1, i' + sup(3) + ' = −i, i' + sup(4) + ' = 1.' });
    return l;
  }
  function expo(nivel) { return nivel === 1 ? rint(9, 100) : rint(13, 100); }
  function armaPotencias(nivel) {
    var tipo = nivel === 1 ? sorteo([['una', 1], ['coef', 1]])
      : nivel === 2 ? sorteo([['una', 1], ['suma', 2], ['prod', 1]])
      : sorteo([['giro', 1], ['combo', 1]]);
    var n = expo(nivel), m, k, z, r, enun, pasos = [], c = [], resp = [], claves, ask = 'Calcula';
    if (tipo === 'una' || tipo === 'coef') {
      k = tipo === 'una' ? 1 : nz(-9, 9);
      if (tipo === 'coef' && Math.abs(k) === 1) return null;
      r = veces(k, potI(n));
      enun = (k === 1 ? '' : k === -1 ? MIN : num(k)) + potH(n);
      pasos.push(porResiduo(n, k === 1) + '.');
      if (k !== 1) pasos.push(enun + IGUAL + num(k) + verP(potI(n)) + IGUAL + negritas(ver(r)) + '.');
      erroresPot(n).forEach(function (e) { c.push({ val: valZ(veces(k, e.z)), err: e.err }); });
      claves = ['pot|' + n];
      if (k !== 1) claves.push('pot|' + k + 'i^' + n);
    } else if (tipo === 'suma' || tipo === 'combo') {
      m = expo(nivel);
      if (m === n) return null;
      var s = coin() ? 1 : -1, ka = 1, kb = 1;
      if (tipo === 'combo') { ka = nz(-5, 5); kb = rint(1, 5); }
      var pn = potI(n), pm = potI(m);
      r = mas(veces(ka, pn), veces(s * kb, pm));
      var tA = (ka === 1 ? '' : ka === -1 ? MIN : num(ka)) + potH(n), tB = (kb === 1 ? '' : kb) + potH(m);
      enun = tA + ' ' + (s < 0 ? MIN : '+') + NBSP + tB;
      pasos.push(tipo === 'suma' ? porResiduo(n) + '; ' + porResiduo(m) + '.' : potH(n) + IGUAL + ver(pn) + ' y ' + potH(m) + IGUAL + ver(pm) + ': ' + residuoTexto(n) + ' y ' + residuoTexto(m) + '.');
      var sustituye = (ka === 1 ? '' : ka === -1 ? MIN : num(ka)) + (ka === 1 ? ver(pn) : verP(pn)) + ' ' + (s < 0 ? MIN : '+') + NBSP + (kb === 1 ? '' : kb) + (kb === 1 && !(pm.a < 0 || pm.b < 0) ? ver(pm) : verP(pm));
      // (si lo sustituido ya es el resultado, «i²² + i¹³ = −1 + i», no se repite)
      pasos.push(enun + IGUAL + (sustituye.replace(/\s/g, '') === ver(r).replace(/\s/g, '') ? '' : sustituye + IGUAL) + negritas(ver(r)) + '.');
      var dn = division(n), dm = division(m);
      c.push({ val: valZ(mas(veces(ka, potI(dn.q)), veces(s * kb, potI(dm.q)))), err: 'Usaste los cocientes: manda el residuo de cada exponente entre 4, ' + dn.r + ' y ' + dm.r + '.' });
      c.push({ val: valZ(mas(veces(ka, n % 2 ? C(0, 1) : C(1, 0)), veces(s * kb, m % 2 ? C(0, 1) : C(1, 0)))), err: 'Usaste i' + sup(2) + ' = 1. Con i' + sup(2) + ' = −1, el ciclo es i, −1, −i, 1.' });
      if (tipo === 'suma') {
        c.push({ val: valZ(potI(s > 0 ? n + m : n - m)), err: (s > 0 ? 'Sumaste los exponentes: eso se hace al multiplicar potencias, no al sumarlas.' : 'Restaste los exponentes: eso se hace al dividir potencias, no al restarlas.') + ' Calcula cada potencia y luego suma.' });
      }
      c.push({ val: valZ(mas(veces(ka, pn), veces(-s * kb, pm))), err: 'El signo de en medio: ' + (s < 0 ? 'es una resta, ' : 'es una suma, ') + 'y ' + tB + IGUAL + ver(veces(kb, pm)) + '.' });
      resp.push({ val: valZ(mas(veces(ka, potI(n + 1)), veces(s * kb, pm))), err: 'Corriste un lugar el ciclo en ' + potH(n) + ': con residuo ' + dn.r + ', vale ' + ver(pn) + '.' });
      resp.push({ val: valZ(mas(veces(ka, pn), veces(s * kb, potI(m + 1)))), err: 'Corriste un lugar el ciclo en ' + potH(m) + ': con residuo ' + dm.r + ', vale ' + ver(pm) + '.' });
      claves = ['pot|' + n, 'pot|' + m, 'pot|' + (ka === 1 ? '' : ka) + 'i^' + n + (s < 0 ? '-' : '+') + (kb === 1 ? '' : kb) + 'i^' + m];
    } else if (tipo === 'prod') {
      m = expo(nivel);
      if (m === n) return null;
      r = potI(n + m);
      enun = potH(n) + ' · ' + potH(m);
      pasos.push('Al multiplicar, los exponentes se suman: ' + enun + IGUAL + potH(n + m) + '.');
      pasos.push(porResiduo(n + m, true) + '.');
      c.push({ val: valZ(potI(n * m)), err: 'Multiplicaste los exponentes, ' + n + ' · ' + m + ': al multiplicar potencias de la misma base, van sumados.' });
      c.push({ val: valZ(mas(potI(n), potI(m))), err: 'Sumaste las potencias. Es un producto: los exponentes se suman, ' + potH(n + m) + '.' });
      c.push({ val: valZ(potI(division(n + m).q)), err: 'Usaste el cociente: ' + residuoTexto(n + m) + ', y manda el residuo.' });
      erroresPot(n + m).forEach(function (e) { resp.push({ val: valZ(e.z), err: e.err }); });
      claves = ['pot|' + n, 'pot|' + m, 'pot|i^' + n + '·i^' + m];
    } else {
      // giro: iⁿ(a + bi)
      z = C(nz(-6, 6), nz(-6, 6));
      var pr = potI(n), d = division(n);
      if (!d.r) return null;
      r = por(pr, z);
      enun = potH(n) + verP(z);
      pasos.push(porResiduo(n) + '.');
      pasos.push(potH(n) + verP(z) + IGUAL + ver(pr) + verP(z) + IGUAL + negritas(ver(r)) + '.');
      c.push({ val: valZ(por(potI(d.q), z)), err: 'Usaste el cociente: ' + residuoTexto(n) + ', y manda el residuo, ' + d.r + '.' });
      c.push({ val: valZ(por(potI(-n), z)), err: 'Giraste al revés: ' + potH(n) + IGUAL + ver(pr) + ', y multiplicar por i gira un cuarto de vuelta contra las manecillas.' });
      c.push({ val: valZ(por(n % 2 ? C(0, 1) : C(1, 0), z)), err: 'Usaste i' + sup(2) + ' = 1. Con i' + sup(2) + ' = −1, ' + potH(n) + IGUAL + ver(pr) + '.' });
      if (pr.b) c.push({ val: valZ(veces(pr.b, z)), err: 'Multiplicaste por ' + num(pr.b) + ' y olvidaste la i: ' + ver(pr) + verP(z) + ' lleva i' + sup(2) + ' en un término.' });
      claves = ['pot|' + n, 'pot|i^' + n + '(' + plano(z) + ')'];
    }
    return armar(enun, valZ(r), { otras: falsas(c, pasos), respaldo: falsas(resp, pasos) }, {
      ask: ask, texto: false, pasos: pasos,
      datos: { subtipo: tipo, n: n, m: m, resultado: [r.a, r.b], claves: claves }
    }, nivel);
  }

  /* ================= cx-raices: raíces de negativos, sus productos y las cuadráticas ================= */
  // n = k²·m, con m sin cuadrados.
  function separa(n) {
    var k = 1;
    for (var d = 2; d * d <= n; d++) while (n % (d * d) === 0) { n /= d * d; k *= d; }
    return { k: k, m: n };
  }
  // La raíz de un negativo, simplificada: «√−18 = i√18 = i√(9 · 2) = 3i√2».
  function pasoRaiz(n) {
    var s = separa(n);
    if (s.m === 1) return '√' + MIN + n + IGUAL + 'i√' + n + IGUAL + radI(s.k, 1);
    if (s.k === 1) return '√' + MIN + n + IGUAL + radI(1, n);
    return '√' + MIN + n + IGUAL + 'i√' + n + IGUAL + 'i√(' + (s.k * s.k) + ' · ' + s.m + ')' + IGUAL + radI(s.k, s.m);
  }
  // El radicando, hasta el límite del nivel (50, 80 o 120): un cuadrado (√−36 = 6i), uno con un cuadrado adentro
  // (√−18 = 3i√2) o uno sin cuadrados (√−15 = i√15). Todos se sacan de cabeza, y hay muchos de cada uno.
  function radicando(nivel) {
    var t = sorteo([['cuadrado', 35], ['factor', 40], ['libre', 25]]), n, s;
    for (;;) {
      n = rint(2, LIMITE[nivel]);
      s = separa(n);
      if (t === 'cuadrado' ? s.m === 1 : t === 'factor' ? s.k > 1 && s.m > 1 : s.k === 1) return n;
    }
  }
  function armaRaiz(nivel) {
    var forma = nivel === 1 ? sorteo([['sola', 2], ['mas', 3]]) : sorteo([['sola', 1], ['suma', 2], ['mas', 1]]);
    var n, s, r, enun, pasos = [], c = [], resp = [], claves, ask = 'Simplifica';
    if (forma === 'sola') {
      n = radicando(nivel);
      s = separa(n);
      enun = '√' + MIN + n;
      r = valR(0, 1, s.k, s.m);
      pasos.push(pasoRaiz(n) + '.');
      pasos.push('Comprueba: (' + radI(s.k, s.m) + ')' + sup(2) + IGUAL + (s.k * s.k * s.m) + 'i' + sup(2) + IGUAL + MIN + n + '. Queda ' + negritas(radI(s.k, s.m)) + '.');
      c.push({ val: valR(-s.k, s.m, 0, 1), err: '√' + MIN + n + ' no es ' + MIN + '√' + n + ': ningún real al cuadrado da negativo. Se saca la i: √' + MIN + n + IGUAL + 'i√' + n + '.' });
      c.push({ val: valR(s.k, s.m, 0, 1), err: 'Falta la i: √' + MIN + n + IGUAL + 'i√' + n + '. Sin ella, al cuadrado da ' + n + ', no ' + MIN + n + '.' });
      if (s.k > 1 && s.m > 1) c.push({ val: valR(0, 1, s.k * s.k, s.m), err: 'Sacaste el ' + (s.k * s.k) + ' sin su raíz: √' + (s.k * s.k) + IGUAL + s.k + ', así que √' + n + IGUAL + radReal(s.k, s.m) + '.' });
      c.push({ val: valR(0, 1, -s.k, s.m), err: 'El signo: √' + MIN + n + IGUAL + 'i√' + n + ', con +. El menos de adentro se vuelve la i, no un signo afuera.' });
      if (n % 2 === 0 && s.m === 1 && n / 2 !== s.k) resp.push({ val: valR(0, 1, n / 2, 1), err: 'La raíz no es la mitad: √' + n + IGUAL + s.k + ', porque ' + s.k + ' · ' + s.k + IGUAL + n + '.' });
      claves = ['raiz|-' + n];
    } else if (forma === 'mas') {
      // a ± √−n, en la forma a + bi
      n = Math.pow(rint(2, 10), 2);
      var a = nz(-9, 9), sm = coin(0.6) ? 1 : -1;
      s = separa(n);
      var bk = sm * s.k;                                   // la parte imaginaria, con su signo
      enun = num(a) + NBSP + (sm < 0 ? MIN : '+') + NBSP + '√' + MIN + n;
      ask = 'Escríbelo como complejo';
      r = valR(a, 1, bk, 1);
      pasos.push('√' + MIN + n + IGUAL + 'i√' + n + IGUAL + radI(s.k, 1) + '.');
      pasos.push('Queda ' + negritas(ver(C(a, bk))) + ': la parte real es ' + num(a) + ' y la imaginaria, ' + num(bk) + '.');
      c.push({ val: valR(a - bk, 1, 0, 1), err: '√' + MIN + n + ' no es ' + MIN + s.k + ': la raíz de un negativo es imaginaria, √' + MIN + n + IGUAL + radI(s.k, 1) + '.' });
      c.push({ val: valR(a + bk, 1, 0, 1), err: 'Falta la i: √' + MIN + n + IGUAL + radI(s.k, 1) + '. Sin ella, al cuadrado daría ' + n + ', no ' + MIN + n + '.' });
      if (a + bk) c.push({ val: valR(0, 1, a + bk, 1), err: 'Juntaste la parte real con la imaginaria: ' + num(a) + ' y ' + radI(s.k, 1) + ' no son semejantes.' });
      c.push({ val: valR(a, 1, -bk, 1), err: 'El signo: √' + MIN + n + IGUAL + 'i√' + n + ', y ' + (sm < 0 ? 'el menos de enfrente se queda: ' : 'el más de enfrente se queda: ') + ver(C(a, bk)) + '.' });
      claves = ['raiz|' + a + (sm < 0 ? '-' : '+') + '√-' + n];
    } else {
      // suma o resta de raíces semejantes: √−p ± √−q = (k₁ ± k₂)i√m
      var m = coin(0.4) ? 1 : azar([2, 3, 5]), k1 = rint(1, m === 1 ? 10 : 6), k2 = rint(1, m === 1 ? 10 : 6), sg = coin() ? 1 : -1;
      if (k1 === k2) return null;
      var p = k1 * k1 * m, q = k2 * k2 * m;
      if (p === 1 || q === 1) return null;
      var kk = k1 + sg * k2;
      enun = '√' + MIN + p + ' ' + (sg < 0 ? MIN : '+') + NBSP + '√' + MIN + q;
      r = valR(0, 1, kk, m);
      pasos.push('Primero la i: √' + MIN + p + IGUAL + radI(k1, m) + ' y √' + MIN + q + IGUAL + radI(k2, m) + '.');
      pasos.push(radI(k1, m) + ' ' + (sg < 0 ? MIN : '+') + NBSP + cuerpoRadI(k2, m) + IGUAL + negritas(radI(kk, m)) + '.');
      var junta = p + sg * q;
      if (junta > 0) {
        var sj = separa(junta);
        c.push({ val: valR(0, 1, sj.k, sj.m), err: 'Juntaste los de adentro: la raíz no se reparte en una suma, como en Potencias y radicales. Saca primero cada raíz.' });
      } else if (junta < 0) {
        var sj2 = separa(-junta);
        c.push({ val: valR(sj2.k, sj2.m, 0, 1), err: 'Juntaste los de adentro: la raíz no se reparte en una suma ni en una resta. Saca primero cada raíz.' });
      }
      c.push({ val: valR(kk, m, 0, 1), err: 'Falta la i: √' + MIN + p + IGUAL + radI(k1, m) + ', no ' + radReal(k1, m) + '.' });
      c.push({ val: valR(0, 1, k1 - sg * k2, m), err: (sg < 0 ? 'Sumaste: es una resta.' : 'Restaste: es una suma.') + ' Son semejantes: se ' + (sg < 0 ? 'restan' : 'suman') + ' los números de enfrente.' });
      c.push({ val: valR(-kk, m, 0, 1), err: 'La raíz de un negativo no es el negativo de la raíz: √' + MIN + p + IGUAL + radI(k1, m) + '.' });
      claves = ['raiz|√-' + p + (sg < 0 ? '-' : '+') + '√-' + q];
    }
    return armar(enun, r, { otras: falsas(c, pasos), respaldo: falsas(resp, pasos) }, {
      ask: ask, texto: false, pasos: pasos,
      datos: { subtipo: 'raiz-' + forma, claves: claves }
    }, nivel);
  }
  function armaProducto(nivel) {
    var forma = nivel === 3 ? sorteo([['par', 2], ['cuadrado', 1], ['raro', 2]]) : sorteo([['par', 4], ['cuadrado', 1]]);
    var a, b, k1, k2, m, r, enun, pasos = [], c = [], resp = [], claves;
    if (forma === 'cuadrado') {
      a = rint(2, LIMITE[nivel]);
      var sa = separa(a);
      enun = '(√' + MIN + a + ')' + sup(2);
      r = valR(-a, 1, 0, 1);
      pasos.push('√' + MIN + a + IGUAL + radI(sa.k, sa.m) + '.');
      pasos.push('(' + radI(sa.k, sa.m) + ')' + sup(2) + IGUAL + a + 'i' + sup(2) + IGUAL + negritas(MIN + a) + '.');
      c.push({ val: valR(a, 1, 0, 1), err: 'La raíz y el cuadrado se cancelan, pero queda lo de adentro, ' + MIN + a + ': (' + radI(sa.k, sa.m) + ')' + sup(2) + IGUAL + a + 'i' + sup(2) + IGUAL + MIN + a + '.' });
      c.push({ val: valR(0, 1, a, 1), err: 'i' + sup(2) + ' no es i: vale −1. (' + radI(sa.k, sa.m) + ')' + sup(2) + IGUAL + a + 'i' + sup(2) + IGUAL + MIN + a + '.' });
      c.push({ val: valR(0, 1, -a, 1), err: 'i' + sup(2) + ' no es −i: vale −1, un número real. Queda ' + MIN + a + '.' });
      claves = [claveRR(-a, -a)];
    } else if (forma === 'par') {
      // √−a · √−b con a·b cuadrado: a = k₁²m, b = k₂²m
      m = azar([1, 1, 2, 3, 5]);
      k1 = rint(1, m === 1 ? 10 : 5); k2 = rint(1, m === 1 ? 10 : 5);
      a = k1 * k1 * m; b = k2 * k2 * m;
      if (a === b || a === 1 || b === 1) return null;
      if (nivel === 1 && (a > 50 || b > 50)) return null;
      var prod = k1 * k2 * m;
      enun = '√' + MIN + a + ' · √' + MIN + b;
      r = valR(-prod, 1, 0, 1);
      pasos.push('Primero la i: √' + MIN + a + IGUAL + radI(k1, m) + ' y √' + MIN + b + IGUAL + radI(k2, m) + '.');
      // √m · √m = m: 2i√3 · 5i√3 = 10i² · 3 = −30
      pasos.push(radI(k1, m) + ' · ' + radI(k2, m) + IGUAL + (m === 1 ? prod + 'i' + sup(2) : (k1 * k2) + 'i' + sup(2) + ' · ' + m) + IGUAL + negritas(MIN + prod) + '.');
      c.push({ val: valR(prod, 1, 0, 1), err: 'Juntaste las raíces: √' + MIN + a + ' · √' + MIN + b + ' no es √' + (a * b) + '. Juntar raíces en una vale con positivos; con dos negativos, primero se saca la i de cada una.' });
      c.push({ val: valR(0, 1, prod, 1), err: 'i · i no es i: es i' + sup(2) + ', que vale −1. El resultado es un número real.' });
      c.push({ val: valR(0, 1, -prod, 1), err: 'i · i es i' + sup(2) + IGUAL + MIN + '1, un número real: no queda i.' });
      if (a * b <= 300) resp.push({ val: valR(-a * b, 1, 0, 1), err: 'Multiplicaste lo de adentro y olvidaste sacar la raíz: √' + (a * b) + IGUAL + prod + '.' });
      claves = [claveRR(-a, -b)];
    } else {
      // raro (nivel 3): √−a · √−b con a·b que no es cuadrado: −√(ab), simplificada
      a = azar([2, 3, 5, 6, 7, 8, 10, 12]); b = azar([2, 3, 5, 6, 7, 8, 10, 12, 15, 18, 20]);
      if (a === b) return null;
      var sp = separa(a * b);
      if (sp.m === 1) return null;
      var ra = separa(a), rb = separa(b);
      enun = '√' + MIN + a + ' · √' + MIN + b;
      r = valR(-sp.k, sp.m, 0, 1);
      pasos.push('Primero la i: i√' + a + ' · i√' + b + IGUAL + 'i' + sup(2) + '√' + (a * b) + '.');
      pasos.push('Con i' + sup(2) + IGUAL + MIN + '1' + (sp.k > 1 ? ' y √' + (a * b) + IGUAL + radReal(sp.k, sp.m) : '') + ': ' + negritas(radReal(-sp.k, sp.m)) + '.');
      c.push({ val: valR(sp.k, sp.m, 0, 1), err: 'Juntaste las raíces: con dos negativos no vale. Primero se saca la i de cada una, y i · i' + IGUAL + MIN + '1.' });
      c.push({ val: valR(0, 1, sp.k, sp.m), err: 'i · i no es i: es i' + sup(2) + ', que vale −1. El resultado es un número real.' });
      c.push({ val: valR(0, 1, -sp.k, sp.m), err: 'i · i es i' + sup(2) + IGUAL + MIN + '1: no queda i.' });
      if (sp.k > 1) resp.push({ val: valR(-1, a * b, 0, 1), err: 'Falta simplificar: √' + (a * b) + IGUAL + radReal(sp.k, sp.m) + '.' });
      claves = [claveRR(-a, -b)];
    }
    return armar(enun, r, { otras: falsas(c, pasos), respaldo: falsas(resp, pasos) }, {
      ask: 'Multiplica', texto: false, pasos: pasos,
      datos: { subtipo: 'producto-' + forma, claves: claves }
    }, nivel);
  }
  // ax² + bx + c = 0 con soluciones p ± qi√m: b = −2ap, c = a(p² + q²m).
  function verEc(a, b, c, forma) {
    function t(coef, p, primero) {
      if (!coef) return '';
      var abs = Math.abs(coef), cuerpo = p === 2 ? (abs === 1 ? '' : abs) + 'x' + sup(2) : p === 1 ? (abs === 1 ? '' : abs) + 'x' : String(abs);
      return primero ? (coef < 0 ? MIN : '') + cuerpo : ' ' + (coef < 0 ? MIN : '+') + NBSP + cuerpo;
    }
    function lado(l) { var s = ''; l.forEach(function (u) { var x = t(u[0], u[1], !s); s += x; }); return s || '0'; }
    if (forma === 'general') return lado([[a, 2], [b, 1], [c, 0]]) + IGUAL + '0';
    if (forma === 'bx') return lado([[a, 2], [c, 0]]) + IGUAL + lado([[-b, 1]]);              // x² + 13 = −6x
    return lado([[a, 2], [b, 1]]) + IGUAL + lado([[-c, 0]]);                                     // x² + 6x = −13
  }
  function armaEcuacion(nivel) {
    var p, q, m = 1, a = 1, forma = 'general';
    if (nivel === 1) { p = coin(0.25) ? 0 : nz(-5, 5); q = rint(1, p ? 5 : 7); }
    else if (nivel === 2) { p = coin(0.15) ? 0 : nz(-6, 6); q = rint(1, p ? 6 : 10); if (p && coin(0.35)) forma = coin() ? 'bx' : 'c'; }
    else {
      p = nz(-5, 5);
      if (coin(0.5)) { q = coin(0.7) ? 1 : 2; m = azar([2, 3, 5, 6, 7]); }
      else { q = rint(1, 5); a = azar([2, 3]); }
      if (a === 1 && coin(0.3)) forma = coin() ? 'bx' : 'c';
    }
    var b = -2 * a * p, c = a * (p * p + q * q * m);
    if (nivel === 1 && c > 50) return null;
    // Con un número enfrente de x², primero se divide todo entre él: queda x² + Bx + K = 0, con B = −2p y K = p² + q²m.
    var B = b / a, K = c / a;
    var D = B * B - 4 * K;                           // = −4q²m
    var raizD = 2 * q;                               // √D = 2q·i√m
    var enun = verEc(a, b, c, forma), pasos = [], cs = [], resp = [];
    var r = valSol(p, q, m, true, false), derecha = r.h.replace(/^x = /, '');
    if (forma !== 'general') pasos.push('En la forma general: ' + verEc(a, b, c, 'general') + '.');
    if (a !== 1) pasos.push('Divide todo entre ' + a + ': ' + verEc(1, B, K, 'general') + '.');
    if (!B) {
      pasos.push('Despeja: x' + sup(2) + IGUAL + MIN + K + ', así que x' + IGUAL + '±√' + MIN + K + '.');
      pasos.push('√' + MIN + K + IGUAL + radI(q, m) + ': ' + negritas(r.h) + '.');
    } else {
      pasos.push('b' + sup(2) + ' − 4ac' + IGUAL + (B * B) + ' − ' + (4 * K) + IGUAL + num(D) + ', y √' + MIN + (-D) + IGUAL + radI(raizD, m) + '.');
      // (junto: después de la fracción apilada, el navegador podría bajar «= …» al renglón siguiente)
      pasos.push(junto('x' + IGUAL + fr(num(-B) + NBSP + '±' + NBSP + cuerpoRadI(raizD, m), '2', true, false) + IGUAL + negritas(derecha) + '.'));
    }
    if (B) {
      cs.push({ val: valSol(-p, q, m, true, false), err: 'El signo de −b: con b' + IGUAL + num(B) + ', −b' + IGUAL + num(-B) + '.' });
      cs.push({ val: valSol(p, raizD, m, true, false), err: 'Dividiste sólo el −b entre 2: la raya de la fracción abarca todo, también la raíz.' });
      cs.push({ val: valSol(-B, raizD, m, true, false), err: 'Faltó dividir entre 2a' + IGUAL + '2: la raya de la fracción abarca todo.' });
    } else {
      cs.push({ val: valSol(0, q, m, true, true), err: 'Faltó la otra solución: ' + MIN + radI(q, m) + ' al cuadrado también da ' + MIN + K + '.' });
      cs.push({ val: valSol(0, K, 1, true, false), err: 'Faltó sacar la raíz: x' + sup(2) + IGUAL + MIN + K + ' pide x' + IGUAL + '±√' + MIN + K + IGUAL + '±' + cuerpoRadI(q, m) + '.' });
    }
    cs.push({ val: valSol(p, q, m, false, false), err: 'Falta la i: la raíz de ' + num(D) + ' es ' + radI(raizD, m) + ', no ' + radReal(raizD, m) + '. Sin la i, no da negativo al cuadrado.' });
    cs.push({ val: valT('No tiene solución.'), err: 'Con los reales no la tiene; con la i, sí: √' + MIN + (-D) + IGUAL + radI(raizD, m) + '.' });
    if (a !== 1) resp.push({ val: valSol(a * p, a * q, m, true, false), err: 'Faltó dividir entre ' + a + ': con la fórmula tal cual, la raya de la fracción va entre 2a' + IGUAL + (2 * a) + ', no entre 2.' });
    var claves = [claveEc(a, b, c)];
    return armar(enun, r, { otras: falsas(cs, pasos), respaldo: falsas(resp, pasos) }, {
      ask: 'Resuelve', texto: false, pasos: pasos,
      datos: { subtipo: 'ecuacion-' + forma, a: a, b: b, c: c, p: p, q: q, m: m, claves: claves }
    }, nivel);
  }
  function armaRaices(nivel) {
    var tipo = nivel === 1 ? sorteo([['raiz', 4], ['producto', 3], ['ecuacion', 3]])
      : sorteo([['raiz', 3], ['producto', 3], ['ecuacion', 4]]);
    return tipo === 'raiz' ? armaRaiz(nivel) : tipo === 'producto' ? armaProducto(nivel) : armaEcuacion(nivel);
  }

  /* ================= cx-ideas: de concepto ================= */
  function complejoIdea() { var z; do { z = C(nz(-9, 9), nz(-9, 9)); } while (Math.abs(z.a) === Math.abs(z.b)); return z; }
  function punto(z) { return '(' + num(z.a) + ',' + NBSP + num(z.b) + ')'; }
  var IDEAS = [
    { id: 'i2', nivel: 1, arma: function () {
      return {
        ask: 'Cuánto vale', enun: 'i' + sup(2), texto: false, bien: valZ(C(-1, 0)),
        por: 'Por definición, i' + sup(2) + IGUAL + negritas('−1') + ': es el número que ningún real alcanza.',
        mal: [[valZ(C(1, 0)), 'Ése es el error más común: i' + sup(2) + ' = −1, por definición de i.'],
          [valZ(C(0, 1)), 'i' + sup(2) + ' es i · i, y vale −1, no i.'],
          [valZ(C(0, -1)), '−i es i' + sup(3) + '. i' + sup(2) + ' = i · i = −1.']],
        claves: ['texto:i2']
      };
    } },
    { id: 'sin-real', nivel: 1, arma: function () {
      var q = rint(2, 9), c = q * q;     // x² + 1 = 0 es la de la lección
      return {
        ask: 'Por qué no tiene solución real', enun: 'x' + sup(2) + ' + ' + c + IGUAL + '0', texto: true,
        bien: valT('Ningún real al cuadrado da −' + c + '.'),
        por: 'La ecuación pide x' + sup(2) + IGUAL + MIN + c + ', y ningún número real al cuadrado da negativo. Con la i, x' + IGUAL + q + 'i o x' + IGUAL + MIN + q + 'i.',
        mal: [[valT('Sí tiene: x' + IGUAL + MIN + q + '.'), '(' + MIN + q + ')' + sup(2) + IGUAL + c + ', no ' + MIN + c + ': menos por menos da más.'],
          [valT('Sí tiene: x' + IGUAL + q + '.'), q + sup(2) + ' + ' + c + IGUAL + (2 * c) + ', no 0.'],
          [valT('Porque x' + sup(2) + ' nunca vale 0.'), 'x' + sup(2) + ' sí vale 0, con x = 0. Lo que pide la ecuación es x' + sup(2) + IGUAL + MIN + c + '.']],
        claves: ['texto:sin-real|' + c, 'ec|x^2+' + c]
      };
    } },
    { id: 'im', nivel: 1, arma: function () {
      var z = complejoIdea();
      return {
        ask: 'Cuál es la parte imaginaria', enun: ver(z), texto: false, bien: valZ(C(z.b, 0)),
        por: 'En a + bi, la parte imaginaria es b, un número real: aquí, ' + negritas(num(z.b)) + ', sin la i.',
        mal: [[valZ(C(0, z.b)), 'La parte imaginaria es un número real, sin la i: ' + num(z.b) + '.'],
          [valZ(C(-z.b, 0)), 'El signo va con ella: es ' + num(z.b) + '.'],
          [valZ(C(z.a, 0)), num(z.a) + ' es la parte real.']],
        claves: ['texto:im|' + plano(z)]
      };
    } },
    { id: 're', nivel: 1, arma: function () {
      var z = complejoIdea();
      return {
        ask: 'Cuál es la parte real', enun: ver(z), texto: false, bien: valZ(C(z.a, 0)),
        por: 'En a + bi, la parte real es a: aquí, ' + negritas(num(z.a)) + '.',
        mal: [[valZ(C(z.b, 0)), num(z.b) + ' es la parte imaginaria: la que acompaña a la i.'],
          [valZ(C(-z.a, 0)), 'El signo va con ella: es ' + num(z.a) + '.'],
          [valZ(C(0, z.b)), 'Ésa es la i con su número: la parte real es la que va sin i.']],
        claves: ['texto:re|' + plano(z)]
      };
    } },
    { id: 'conj', nivel: 1, arma: function () {
      var z = complejoIdea();
      return {
        ask: 'Cuál es el conjugado', enun: ver(z), texto: false, bien: valZ(conj(z)),
        por: 'El conjugado cambia sólo el signo de la parte imaginaria: ' + negritas(ver(conj(z))) + '.',
        mal: [[valZ(veces(-1, z)), 'Cambiaste los dos signos: el conjugado cambia sólo el de la parte imaginaria.'],
          [valZ(C(-z.a, z.b)), 'Cambiaste el de la parte real: el conjugado deja la real igual y cambia la imaginaria.'],
          [valZ(C(z.b, z.a)), 'Pusiste las partes al revés: la parte real se queda en su lugar.']],
        claves: ['texto:conj|' + plano(z)]
      };
    } },
    { id: 'tipo', nivel: 1, arma: function () {
      var real = coin(), v = nz(-9, 9), z = real ? C(v, 0) : C(0, v);
      return {
        ask: 'Qué número es', enun: real ? num(v) + IGUAL + num(v) + NBSP + '+' + NBSP + '0i' : ver(z) + IGUAL + '0' + NBSP + (v < 0 ? MIN : '+') + NBSP + cuerpoI(v),
        texto: true, bien: valT(real ? 'Un real.' : 'Un imaginario puro.'),
        por: real ? 'Su parte imaginaria es 0: ' + negritas('es un real') + ', que también es un complejo.' : 'Su parte real es 0: ' + negritas('es un imaginario puro') + '.',
        mal: real ? [[valT('Un imaginario puro.'), 'En un imaginario puro, lo que vale 0 es la parte real. Aquí la imaginaria es 0.'],
          [valT('No es un complejo.'), 'Todo a + bi es complejo; con b' + IGUAL + '0, es un real.'],
          [valT('Un complejo que no es real.'), 'Con la parte imaginaria 0, es un real.']]
          : [[valT('Un real.'), 'Su parte real es 0, no la imaginaria.'],
          [valT('No es un complejo.'), 'Todo a + bi es complejo; con a' + IGUAL + '0, es un imaginario puro.'],
          [valT('Un real negativo.'), 'Lleva i, y su parte real es 0: es un imaginario puro.']],
        claves: ['texto:tipo|' + plano(z)]
      };
    } },
    { id: 'punto', nivel: 2, arma: function () {
      var z = complejoIdea();
      return {
        ask: 'Qué punto del plano es', enun: ver(z), texto: false, bien: valT(punto(z)),
        por: 'a + bi es el punto (a, b): la parte real en el eje horizontal y la imaginaria en el vertical: ' + negritas(punto(z)) + '.',
        mal: [[valT(punto(C(z.b, z.a))), 'Al revés: la parte real va primero, en el eje horizontal.'],
          [valT('(' + num(z.a) + ',' + NBSP + ver(C(0, z.b)) + ')'), 'La coordenada es la parte imaginaria, sin la i.'],
          [valT(punto(conj(z))), 'El signo de la parte imaginaria: en ' + ver(z) + ' es ' + num(z.b) + '.']],
        claves: ['texto:punto|' + plano(z)]
      };
    } },
    { id: 'iguales', nivel: 2, arma: function () {
      var z = complejoIdea(), pideY = coin();
      return {
        ask: 'Dos complejos iguales',
        enun: 'Si x + yi' + IGUAL + ver(z) + ', ¿cuánto vale ' + (pideY ? 'y' : 'x') + '?', texto: true, bien: valZ(C(pideY ? z.b : z.a, 0)),
        por: 'Son iguales si tienen la misma parte real y la misma imaginaria: x' + IGUAL + num(z.a) + ' y y' + IGUAL + num(z.b) + '.',
        mal: pideY ? [[valZ(C(0, z.b)), 'y es un número real: es la parte imaginaria, sin la i.'],
          [valZ(C(-z.b, 0)), 'El signo va con ella: y' + IGUAL + num(z.b) + '.'],
          [valZ(C(z.a, 0)), num(z.a) + ' es la parte real: ése es el valor de x.']]
          : [[valZ(C(z.b, 0)), num(z.b) + ' es la parte imaginaria: ése es el valor de y.'],
          [valZ(C(-z.a, 0)), 'El signo va con ella: x' + IGUAL + num(z.a) + '.'],
          [valZ(C(0, z.b)), 'Ésa es la parte imaginaria con su i: x es la parte real.']],
        claves: ['texto:iguales|' + plano(z)]
      };
    } },
    { id: 'residuo', nivel: 2, arma: function () {
      var n = rint(21, 99), d = division(n);
      if (!d.r || d.r === d.q || d.q === 4) return null;
      return {
        ask: 'Qué número manda', enun: 'En ' + potH(n) + ', ' + residuoTexto(n) + '.', texto: true,
        bien: valT('El ' + d.r + ', el residuo.'),
        por: 'Manda el residuo: ' + potH(n) + IGUAL + potH(d.r) + IGUAL + negritas(ver(potI(n))) + '.',
        mal: [[valT('El ' + d.q + ', el cociente.'), 'El cociente cuenta las vueltas completas, que dan 1: manda lo que sobra, el residuo.'],
          [valT('El 4, el divisor.'), 'El 4 es el tamaño del ciclo: manda el residuo.'],
          [valT('El ' + n + ', el exponente.'), 'Con el residuo se ve en qué lugar del ciclo cae: manda el ' + d.r + '.']],
        claves: ['texto:residuo|' + n, 'pot|' + n]
      };
    } },
    { id: 'dos', nivel: 2, arma: function () {
      var q = rint(2, 12), c = q * q;
      return {
        ask: 'Cuántas soluciones tiene', enun: 'x' + sup(2) + ' + ' + c + IGUAL + '0', texto: true,
        bien: valT('Dos: x' + IGUAL + q + 'i y x' + IGUAL + MIN + q + 'i.'),
        por: 'x' + sup(2) + IGUAL + MIN + c + ', y (' + q + 'i)' + sup(2) + ' y (' + MIN + q + 'i)' + sup(2) + ' dan ' + MIN + c + ': ' + negritas('dos soluciones') + '.',
        mal: [[valT('Ninguna.'), 'Con los reales no hay; con la i sí: (' + q + 'i)' + sup(2) + IGUAL + MIN + c + '.'],
          [valT('Una: x' + IGUAL + q + 'i.'), '(' + MIN + q + 'i)' + sup(2) + ' también da ' + MIN + c + ': son dos.'],
          [valT('Dos: x' + IGUAL + q + ' y x' + IGUAL + MIN + q + '.'), q + sup(2) + IGUAL + c + ', no ' + MIN + c + ': falta la i.']],
        claves: ['ec|x^2+' + c]
      };
    } },
    { id: 'gira', nivel: 3, arma: function () {
      return {
        ask: 'Qué le pasa al multiplicarlo por la unidad imaginaria', enun: 'Un complejo, en el plano.', texto: true,
        bien: valT('Gira 90° contra las manecillas.'),
        por: 'Multiplicar por i gira un cuarto de vuelta, contra las manecillas: 1, i, −1, −i y otra vez 1.',
        mal: [[valT('Gira 90° con las manecillas.'), 'Eso es multiplicar por −i.'],
          [valT('Gira media vuelta.'), 'Media vuelta es multiplicar por i' + sup(2) + IGUAL + MIN + '1.'],
          [valT('Sube una unidad.'), 'Eso es sumar i, no multiplicar por i.']],
        claves: ['texto:gira']
      };
    } },
    { id: 'conjugados', nivel: 3, arma: function () {
      return {
        ask: 'Qué tiene de especial', enun: junto('(a + bi)(a − bi)'), texto: true,
        bien: valT('Da un real: a' + sup(2) + ' + b' + sup(2) + '.'),
        por: 'Los de en medio se cancelan y −b' + sup(2) + 'i' + sup(2) + IGUAL + '+b' + sup(2) + ': ' + negritas('a' + sup(2) + ' + b' + sup(2)) + ', sin i.',
        mal: [[valT('Da a' + sup(2) + ' − b' + sup(2) + '.'), 'i' + sup(2) + ' = −1: −b' + sup(2) + 'i' + sup(2) + ' = +b' + sup(2) + '.'],
          [valT('Da un imaginario puro.'), 'Los términos con i se cancelan: queda un real.'],
          [valT('Da 0.'), 'Sólo se cancelan los de en medio: quedan a' + sup(2) + ' y b' + sup(2) + '.']],
        claves: ['texto:conjugados']
      };
    } }
  ];
  function armaIdeas(nivel) {
    var lista = IDEAS.filter(function (c) { return c.nivel <= nivel; });
    var c = azar(lista), q = c.arma();
    if (!q) return null;
    var pasos = [q.por], tail = cola(pasos);
    var otras = q.mal.map(function (m) { return { val: m[0], err: m[1] + tail }; });
    return armar(q.enun, q.bien, { otras: otras }, {
      ask: q.ask, texto: q.texto, pasos: pasos,
      datos: { subtipo: 'concepto', id: c.id, claves: q.claves }
    }, nivel);
  }

  M.numerosComplejos = {
    EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto,
    clave: {
      z: function (p) { return plano(C(p[0], p[1])); },
      sr: function (lista) { return claveSR(lista.map(function (t) { return pieza(t[0], t[1], C(t[2][0], t[2][1])); })); },
      mul: function (z, w) { return claveMul(C(z[0], z[1]), C(w[0], w[1])); },
      pot: function (n) { return 'pot|' + n; },
      raiz: function (n) { return 'raiz|' + n; },
      rr: function (a, b) { return claveRR(a, b); },
      ec: function (a, b, c) { return claveEc(a, b, c); }
    }
  };
  M.GENERADORES['cx-suma'] = sinRepetir(armaSuma);
  M.GENERADORES['cx-multiplica'] = sinRepetir(armaMultiplica);
  M.GENERADORES['cx-potencias'] = sinRepetir(armaPotencias);
  M.GENERADORES['cx-raices'] = sinRepetir(armaRaices);
  M.GENERADORES['cx-ideas'] = sinRepetir(armaIdeas);
})();
