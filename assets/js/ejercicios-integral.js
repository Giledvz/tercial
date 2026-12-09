/*
 * ejercicios-integral.js — generadores de la semana 25 (Matemáticas): la integral. La antiderivada y la integral
 * inmediata de las potencias (con exponente entero, negativo o con raíz), los productos y los cocientes que se
 * desarrollan antes, la integral definida con F(b) − F(a) y sus propiedades, y el área bajo una curva: la exacta, la
 * suma de unos cuantos rectángulos y, en el nivel 3, la de una curva que pasa abajo del eje. Para la práctica sin fin
 * y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cuatro
 * generadores, con tres niveles cada uno. Todo sale exacto y sin calculadora: coeficientes enteros, límites enteros
 * chicos, resultados enteros o fracciones reducidas. Cada respuesta va en una sola forma, como en La derivada: los
 * polinomios de mayor a menor potencia; un coeficiente con fracción, apilado con su x arriba (x⁴ sobre 4); un
 * exponente negativo, como fracción (−2/x³); uno con raíz, con √ (2x√x sobre 3, 2√x). La indefinida termina en + C;
 * la definida es un número, sin C.
 *
 *   int-antiderivada  ∫c·xⁿ dx, ∫k dx, polinomios, negativos (c/xⁿ), raíces (c√x, c/√x, x√x, 1/(x√x)), productos que
 *                     se desarrollan antes ((x + a)(x + b), x(x + a), (x + a)², (mx + a)², x²(x + a), (x + a)(x − a)),
 *                     cocientes que se reparten ((x² + a)/x², (x + a)/√x…), una mezcla de los tres como el ejemplo, cuál
 *                     es una antiderivada (se comprueba derivando) y de qué función es antiderivada una F dada. Los
 *                     errores: derivar en lugar de integrar; subir el exponente sin dividir; dividir entre el exponente
 *                     de antes; multiplicar por el nuevo; con exponente negativo, restar 1 (−4 → −5), perder el signo
 *                     del exponente nuevo o integrar lo de abajo; con raíz, multiplicar por 3/2; la constante que se
 *                     queda sin x, que da 0 o que da kx²/2; el producto como producto de las integrales, sin el doble
 *                     producto o sin el término de en medio; (mx)² = mx²; el cociente repartido sólo al primer
 *                     término; y, de respaldo, olvidar la + C. Al revés (de F a f): no bajar el exponente, no
 *                     multiplicar, dejar la constante o integrar en vez de derivar.
 *   int-definida      F(b) − F(a) con polinomios (límites de 0 a 3 en el nivel 1; de −3 a 3, a veces volteados, en el
 *                     2), con productos, con 1/x² y 1/x³ (límites positivos) y con raíces (límites 0, 1, 4 y 9); y las
 *                     propiedades: límites iguales, volteados, partidos, el número que sale y la suma que se reparte.
 *                     Los errores: F(a) − F(b); sólo F(b); F(b) + F(a); sustituir en f en lugar de en F; la
 *                     antiderivada sin dividir; el número solo sin su x; el límite negativo sin paréntesis
 *                     ((−2)² = −4); con 1/xⁿ, el signo o el exponente; en las propiedades, no cambiar el signo, dar 0,
 *                     agregar + C, restar las partes en lugar de sumarlas, sumar el número en lugar de multiplicar.
 *   int-area          el área bajo una curva positiva (rectas, que se comprueban con el trapecio; parábolas; 1/x² y
 *                     √x); la suma de 2, 3 o 4 rectángulos con la altura a la izquierda, a la derecha o en medio,
 *                     contra el área exacta; y en el nivel 3, cuánto se pasa la suma y el área de una curva que cruza
 *                     el eje. Los errores: el rectángulo o el triángulo en lugar del trapecio; f(b) − f(a); el otro
 *                     lado; sin multiplicar por la base; n + 1 alturas; una altura de menos; el área exacta en lugar
 *                     de la suma; la integral (que resta lo de abajo) en lugar del área, o sólo una parte.
 *   int-conceptos     preguntas de concepto (pocas versiones; no cuentan para el mínimo de enunciados distintos): qué
 *                     es una antiderivada, por qué hay muchas, cómo se comprueba, por qué n = −1 no cabe, la S de
 *                     «suma», el dx, la definida da un número sin C, el teorema fundamental, la función integrable, lo
 *                     de abajo del eje, los límites iguales y volteados, los rectángulos delgados, el producto, la
 *                     función positiva y la que se rompe.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una
 * correcta, y cada falsa es un error real con su explicación. Cada val trae { k, h }: la clave para comparar y lo
 * que se ve. meta.datos guarda los números del ejercicio. Ninguno repite un ejemplo resuelto de la lección
 * (EN_LA_LECCION) ni un ejercicio de la tarea (EN_LA_TAREA).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NBSP = ' ';   // «f(x) = …», «x = 3» y «… dx» no se parten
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
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }

  /* ---------- Fracciones exactas: { n, d }, reducidas y con d > 0 ---------- */
  function Q(n, d) {
    if (d === undefined) d = 1;
    if (d < 0) { n = -n; d = -d; }
    var g = mcd(n, d);
    return { n: n / g, d: d / g };
  }
  function qSuma(a, b) { return Q(a.n * b.d + b.n * a.d, a.d * b.d); }
  function qResta(a, b) { return Q(a.n * b.d - b.n * a.d, a.d * b.d); }
  function qPor(a, b) { return Q(a.n * b.n, a.d * b.d); }
  function qNeg(a) { return Q(-a.n, a.d); }
  function qAbs(a) { return Q(Math.abs(a.n), a.d); }
  function qIgual(a, b) { return a.n === b.n && a.d === b.d; }
  // Se hace de cabeza: ni el de arriba ni el de abajo pasan de lo razonable.
  function qBien(q, tope) { return Math.abs(q.n) <= (tope || 400) && q.d <= 36; }

  /* ---------- Escritura ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  function sup(e) { return '<sup>' + e + '</sup>'; }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function negritas(s) { return '<b>' + s + '</b>'; }
  // Una fracción en la prosa (los pasos y los errores): «7/10», «−3/4» o un entero; entre paréntesis si es negativa.
  function qL(q) { return q.d === 1 ? num(q.n) : num(q.n) + '/' + q.d; }
  function qP(q) { return q.n < 0 ? '(' + qL(q) + ')' : qL(q); }
  // Un número como respuesta: entero o fracción apilada.
  function qH(q) { return q.d === 1 ? num(q.n) : (q.n < 0 ? MIN : '') + fr(Math.abs(q.n), q.d); }
  function valQ(q) { return { k: 'q:' + q.n + '/' + q.d, h: qH(q) }; }
  function lista(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1]; }

  /* ---------- Términos: { c: fracción, e2 } es c·x^(e2/2); e2 impar lleva raíz ---------- */
  function T(n, d, e2) { return { c: Q(n, d), e2: e2 }; }
  // Junta los términos del mismo exponente, quita los que valen 0 y los ordena de mayor a menor potencia.
  function ordena(ts) {
    var junta = {}, orden = [];
    ts.forEach(function (t) {
      var k = String(t.e2);
      if (!junta[k]) { junta[k] = t.c; orden.push(t.e2); } else junta[k] = qSuma(junta[k], t.c);
    });
    return orden.map(function (e2) { return { c: junta[String(e2)], e2: e2 }; })
      .filter(function (t) { return t.c.n !== 0; })
      .sort(function (a, b) { return b.e2 - a.e2; });
  }
  // Un polinomio con coeficientes enteros: c[g] es el coeficiente de x^g.
  function polT(c) { var r = []; for (var g = 0; g < c.length; g++) if (c[g]) r.push(T(c[g], 1, 2 * g)); return ordena(r); }
  function integraT(t) { return { c: Q(2 * t.c.n, t.c.d * (t.e2 + 2)), e2: t.e2 + 2 }; }
  function derivaT(t) { return t.e2 === 0 ? null : { c: Q(t.c.n * t.e2, 2 * t.c.d), e2: t.e2 - 2 }; }
  function integra(ts) { return ordena(ts.map(integraT)); }
  function deriva(ts) { return ordena(ts.map(derivaT).filter(Boolean)); }
  function porT(p, q) {
    var r = [];
    p.forEach(function (a) { q.forEach(function (b) { r.push({ c: qPor(a.c, b.c), e2: a.e2 + b.e2 }); }); });
    return ordena(r);
  }
  function mas(ts, k) { return ordena(ts.concat(k ? [T(k, 1, 0)] : [])); }
  function igualT(p, q) {
    if (p.length !== q.length) return false;
    for (var i = 0; i < p.length; i++) if (p[i].e2 !== q[i].e2 || !qIgual(p[i].c, q[i].c)) return false;
    return true;
  }
  // x^(e2/2) en un x exacto: con raíz, x es un cuadrado perfecto.
  function pot(x, e2) {
    var base = x, e = e2 / 2;
    if (e2 % 2 !== 0) { base = Q(Math.round(Math.sqrt(x.n)), Math.round(Math.sqrt(x.d))); e = e2; }
    var r = Q(1);
    for (var i = 0; i < Math.abs(e); i++) r = qPor(r, base);
    return e < 0 ? Q(r.d, r.n) : r;
  }
  function valor(ts, x) {
    var s = Q(0);
    ts.forEach(function (t) { s = qSuma(s, qPor(t.c, pot(x, t.e2))); });
    return s;
  }
  // La parte con x de un término: «x³», «√x», «x√x», «x²√x».
  function partX(e2) {
    var e = Math.abs(e2), entero = Math.floor(e / 2), medio = e % 2;
    return (entero ? 'x' + (entero > 1 ? sup(entero) : '') : '') + (medio ? '√x' : '');
  }
  // Un término sin su signo, como en La derivada: «15x²», «x⁴» sobre 4, 2 sobre «x³», «2x√x» sobre 3.
  function cuerpo(t) {
    var p = Math.abs(t.c.n), q = t.c.d, e2 = t.e2;
    if (e2 === 0) return q === 1 ? String(p) : fr(p, q);
    var xs = partX(e2);
    if (e2 > 0) { var arriba = (p === 1 ? '' : p) + xs; return q === 1 ? arriba : fr(arriba, q); }
    return fr(p, (q === 1 ? '' : q) + xs);
  }
  // Lo mismo en la prosa, con la fracción en línea: «x⁴/4», «2/x³», «1/(2x²)», «2x√x/3», «1/(x√x)».
  function cuerpoL(t) {
    var p = Math.abs(t.c.n), q = t.c.d, e2 = t.e2;
    if (e2 === 0) return q === 1 ? String(p) : p + '/' + q;
    var xs = partX(e2);
    if (e2 > 0) { var arriba = (p === 1 ? '' : p) + xs; return q === 1 ? arriba : arriba + '/' + q; }
    var abajo = (q === 1 ? '' : q) + xs;
    return p + '/' + (q === 1 && (e2 % 2 === 0 || e2 === -1) ? abajo : '(' + abajo + ')');
  }
  function junta(ts, enLinea) {
    if (!ts.length) return '0';
    return ts.map(function (t, i) {
      var s = enLinea ? cuerpoL(t) : cuerpo(t), neg = t.c.n < 0;
      return i ? (neg ? ' ' + MIN + ' ' : ' + ') + s : (neg ? MIN : '') + s;
    }).join('');
  }
  function expr(ts) { return junta(ts, false); }
  function exprL(ts) { return junta(ts, true); }
  // Como potencia, en la prosa: «6x<sup>−4</sup>», «5x<sup>1/2</sup>».
  function expoL(e2) { return e2 % 2 === 0 ? num(e2 / 2) : num(e2) + '/2'; }
  function potL(t, i) {
    var neg = t.c.n < 0, a = Math.abs(t.c.n), q = t.c.d, e2 = t.e2;
    var coef = q === 1 ? (a === 1 && e2 ? '' : String(a)) : a + '/' + q + ' · ';
    var s = e2 === 0 ? coef : e2 > 0 && e2 % 2 === 0 ? cuerpoL(t) : coef + 'x' + sup(expoL(e2));
    return i ? (neg ? ' ' + MIN + ' ' : ' + ') + s : (neg ? MIN : '') + s;
  }
  function comoPotencias(ts) { return ts.map(potL).join(''); }
  // El binomio «x + 3», «2x − 5».
  function bin(m, a) { return (m === 1 ? '' : m) + 'x' + (a ? (a < 0 ? ' ' + MIN + ' ' + (-a) : ' + ' + a) : ''); }

  /* ---------- La integral: ∫ con sus límites (integral.css) ---------- */
  function signo(a, b) {
    var lim = a === undefined ? '' :
      '<span class="int__lim"><span class="int__b">' + num(b) + '</span><span class="int__a">' + num(a) + '</span></span>';
    return '<span class="int"><span class="int__signo">∫</span>' + lim + '</span>';
  }
  // La integral con lo de adentro y su dx, sin partirse en dos renglones (la caja del ∫ deja partir junto a ella).
  function junto(h) { return '<span class="expresion">' + h + '</span>'; }
  function integral(adentro, a, b, conParentesis) {
    return junto(signo(a, b) + (conParentesis ? '(' + adentro + ')' : adentro) + NBSP + 'dx');
  }
  function integralDe(ts, a, b) { return integral(expr(ts), a, b, ts.length > 1 || ts[0].c.n < 0); }
  function fx(a, b, k) { return junto(signo(a, b) + (k === undefined ? '' : num(k)) + 'f(x)' + NBSP + 'dx'); }

  /* ---------- Claves y textos llanos ---------- */
  // Un término en la clave: «5x^4», «-6x^(1/2)», «+4x^(-2)», «x», «-x^3», «(1/2)x^2».
  function claveT(t, i) {
    var a = Math.abs(t.c.n), q = t.c.d, e2 = t.e2;
    var coef = q === 1 ? (a === 1 && e2 ? '' : String(a)) : '(' + a + '/' + q + ')';
    var x = !e2 ? '' : e2 === 2 ? 'x' : e2 > 0 && e2 % 2 === 0 ? 'x^' + e2 / 2 : 'x^(' + (e2 % 2 === 0 ? e2 / 2 : e2 + '/2') + ')';
    return (t.c.n < 0 ? '-' : i ? '+' : '') + coef + x;
  }
  function claveDe(ts) { return ts.map(claveT).join('') || '0'; }
  function claveI(ts) { return 'i|' + claveDe(ts); }
  function claveD(ts, a, b) { return 'd|' + claveDe(ts) + '|' + a + '|' + b; }
  // El texto sin etiquetas, para comparar opciones: «x^3/3+x^2/2-6x+C».
  function plano(h) {
    return String(h)
      .replace(/<span class="fr"><span class="fr__n">(.*?)<\/span><span class="fr__d">(.*?)<\/span><\/span>/g, '($1)/($2)')
      .replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/<[^>]+>/g, '').replace(/[\s ]+/g, '').replace(/−/g, '-');
  }
  function valH(h) { return { k: 't:' + plano(h), h: h }; }
  function valA(ts) { return valH(expr(ts) + ' + C'); }
  function valTxt(s) { return { k: 'x:' + s, h: s }; }

  /* ---------- Lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve matematicas/integral.html: la idea (∫2x dx = x² + C, y la familia x² − 1, x² y
     x² + 2 de la figura); la tabla (∫7 dx, ∫x⁴ dx, ∫(6x² − 4x + 5) dx, ∫6/x⁴ dx, ∫√x dx, ∫(x + 1)² dx y el 1/x que
     no cabe); la definida (∫ de 1 a 3 de 2x, sus propiedades con 2x partida en 2 y volteada, y la de límites iguales,
     ∫ de 2 a 2 de x³ + 1); el área (el trapecio de 2x entre 1 y 3, y x − 1 de 0 a 3, que pasa abajo del eje); el
     compara (∫x³ dx); las trampas (∫x² dx, ∫5 dx, ∫x · x dx, ∫1/x² dx, 3x² de −2 a 1 y 1/x² de −1 a 1); los dos
     ejemplos (∫(5x⁴ − 6√x + 4/x²) dx y el área bajo −x² + 4x entre 1 y 3); y las escenas (x² de 0 a 1 con 2, 4, 8, 16
     y 32 rectángulos a la derecha, y el área bajo x de 0 a 1 y de 0 a 2).
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-integral.html).
     Cómo se arma la clave (las dos listas usan la misma). La clave sale del integrando ya desarrollado y ordenado, no
     de como se escribió: así, ∫(x + 1)² dx, ∫(x² + 2x + 1) dx y ∫(x + 1)(x + 1) dx tienen la misma. Los términos van
     de mayor a menor potencia, sin espacios, con el guion de teclado como signo menos; sin coeficientes 1 («x^2», no
     «1x^2»; «-x», no «-1x») y sin términos que valgan 0; un coeficiente con fracción, entre paréntesis («(1/2)x^2»).
     Las potencias: x^n si n es entero de 2 para arriba; «x» si es 1; nada si es 0; y entre paréntesis si es negativo
     o fraccionario: 1/x³ es «x^(-3)», √x es «x^(1/2)», 1/√x es «x^(-1/2)», x√x es «x^(3/2)». Un cociente se reparte
     antes: (x² + 3)/x² es «1+3x^(-2)».
       'i|integrando'        la integral indefinida de ese integrando, se pregunte como se pregunte (integrar, cuál es
                             una antiderivada o de qué función es antiderivada una F: ahí, la clave es la de F'):
                             'i|2x', 'i|6x^2-4x+5', 'i|6x^(-4)', 'i|x^(1/2)', 'i|x^2+2x+1', 'i|5x^4-6x^(1/2)+4x^(-2)'.
       'd|integrando|a|b'    todo lo que se pida con ese integrando de a a b (con a y b como se escriben, en ese
                             orden): la integral definida, el área, la suma de rectángulos o la diferencia entre los
                             dos: 'd|2x|1|3', 'd|-x^2+4x|1|3', 'd|3x^2|-2|1', 'd|x^2|0|1'. Volteados, son otra:
                             'd|2x|3|1'.
       'r|integrando|a|b|n|lado'   además, la suma de n rectángulos, con lado 'izq', 'der' o 'medio':
                             'r|x^2|0|1|2|der'.
       'p|propiedad|números'  las preguntas de las propiedades con una f cualquiera: 'p|parte|0|3|5|10|4' es
                             ∫ de 0 a 5, si ∫ de 0 a 3 = 10 y ∫ de 3 a 5 = 4. Los números van en el orden del
                             enunciado: los límites y luego los valores.
       'texto:id'            una pregunta de concepto: 'texto:menos-uno'.
     Cada ejercicio lleva todas sus claves (la definida y, si es de rectángulos, también la 'r|'): basta que una esté en
     la lista para que no salga. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la idea y la familia de la figura
    'i|2x',
    // la tabla
    'i|7', 'i|x^4', 'i|6x^2-4x+5', 'i|6x^(-4)', 'i|x^(1/2)', 'i|x^2+2x+1', 'i|x^(-1)',
    // la definida y sus propiedades
    'd|2x|1|3', 'd|2x|3|1', 'd|2x|1|2', 'd|2x|2|3', 'd|x^3+1|2|2',
    // el área
    'd|x-1|0|3',
    // compara y las trampas
    'i|x^3', 'i|x^2', 'i|5', 'i|x^(-2)', 'd|3x^2|-2|1', 'd|x^(-2)|-1|1',
    // los dos ejemplos
    'i|5x^4-6x^(1/2)+4x^(-2)', 'd|-x^2+4x|1|3',
    // las escenas
    'd|x^2|0|1', 'r|x^2|0|1|2|der', 'r|x^2|0|1|4|der', 'r|x^2|0|1|8|der', 'r|x^2|0|1|16|der', 'r|x^2|0|1|32|der',
    'd|x|0|1', 'd|x|0|2', 'i|x'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-integral.html): sus 175 claves, de excluir-practica.json
    'i|8x^3-1', 'i|10x^4', 'i|5x^4-14x', 'i|x^4+3', 'i|6x^2+3x', 'i|2x^3+6', 'i|5x^4-2x', 'i|12x^(-4)', 'i|2x^(1/2)',
    'i|3x^(1/2)', 'i|x^3+x^2', 'i|x^5-x', 'i|x^5', 'i|6x^5', 'i|8x^3', 'i|6x', 'i|4x^2', 'i|-x^3', 'i|5x^4', 'i|-7x',
    'i|12x^5', 'i|9x^2', 'i|(3/4)', 'i|-6x^2', 'i|2x^5', 'i|7x^4', 'i|-11x^2', 'i|0', 'i|-4x^3', 'i|10x', 'i|-9x^5',
    'i|-8x^4', 'i|x^4+2x', 'i|3x^2-8', 'i|2x+9', 'i|5x^4-6x^2', 'i|10x^4+3', 'i|4x^3-6x+11', 'i|x^5-x^3', 'i|x^2+x+1',
    'i|12x^3-9x^2+4x', 'i|-3x^2+5x-1', 'i|7x^4-2x^3', 'i|6x^5+8x^3-2x', 'i|2x^2+3x+4', 'i|-5x^4+9x^2-12',
    'i|8x^3+x-10', 'i|3x^5-4x^4+2x', 'i|x^4-4x^3+6x', 'i|-x^5+12x^2+9', 'i|8x^(-3)', 'i|x^(-5)', 'i|9x^(-4)',
    'i|4x^(1/2)', 'i|9x^(1/2)', 'i|x^(3/2)', 'i|-10x^(-2)', 'i|3x^(-1/2)', 'i|12x^(-5)', 'i|x^(5/2)',
    'i|-2x+6x^(1/2)', 'i|x^3-5x^(1/2)', 'i|x^2+2x^(-2)', 'i|-4x^(-2)+6x^(-3)', 'i|5x^(-3/2)', 'i|2x^(3/2)+3',
    'i|8x^3+3x^(1/2)-1', 'i|5x^4-6x^(3/2)', 'i|x^2+6x', 'i|x^2+7x+10', 'i|x^2-8x+16', 'i|2x^2+x-3', 'i|3x^3-2x^2',
    'i|x^2-49', 'i|x^2+5', 'i|6x^2-2', 'i|1-4x^(-2)', 'i|9x^2+6x+1', 'i|x^5-4x^3', 'i|4x^2-25', 'i|x^2+3x^(-2)',
    'i|2x^(1/2)+8x^(-1/2)', 'i|x^(-2)+x^(-4)', 'i|x^4-2x^2-3', 'i|x^3-6x^2+9x', 'i|x^4-6x^2+9', 'd|3x^2+1|0|2',
    'd|2x+5|1|3', 'd|6x^2-2x|1|2', 'd|x^4+x|0|1', 'd|x^2-2x|2|4', 'd|x^3-3x|1|3', 'd|5x^(1/2)|1|4', 'd|6x^(-3)|1|2',
    'd|5x^4-8x^3+3|0|2', 'd|x^2+1|-1|2', 'd|3x^2+2x|-2|0', 'd|5x^4-3x^2|-1|1', 'd|x^2-1|-3|-1', 'd|x^3+2|-2|1',
    'd|2x^(-2)|-2|-1', 'd|x^2+4x|3|1', 'd|x^3-2x^2+1|-1|3', 'd|x^4-4x^2+2|-2|2', 'p|voltea|5|0|0|5|8',
    'p|sale|0|5|3|0|5|8', 'p|parte|0|9|0|5|8|5|9|-3', 'p|iguales|5|5', 'p|voltea|9|5|5|9|-3', 'p|sale|5|9|2|5|9|-3',
    'p|suma|0|5|1|1|0|5|8|0|5|4', 'p|sale|0|5|-4|0|5|4', 'd|x^4-7x|3|3', 'p|voltea|5|0|2|0|5|4',
    'p|suma|0|5|3|-2|0|5|8|0|5|4', 'p|suma|0|5|-1|1|0|5|8|0|5|4', 'p|parte|9|0|0|5|8|5|9|-3',
    'p|constante|5|9|1|5|5|9|-3', 'p|constante|0|5|2|-1|0|5|8', 'd|6x+1|1|4', 'd|4x^2+1|0|2', 'd|2x^3+1|0|2',
    'd|-x^2+2x+8|0|4', 'd|x+4x^(-2)|1|4', 'd|4x^(1/2)+1|0|4', 'd|x^4+1|-1|1', 'd|-x^2+6x-5|1|5', 'd|x^3-1|0|2',
    'd|4x-8|0|3', 'd|2x^2-4x|1|3', 'd|x^3-4x|0|3', 'd|-x^2+5|0|2', 'r|-x^2+5|0|2|4|izq', 'd|x^2-2x+2|0|2',
    'r|x^2-2x+2|0|2|2|medio', 'd|x^3+1|-1|1', 'r|x^3+1|-1|1|4|der', 'd|-2x+5|0|2', 'r|-2x+5|0|2|2|medio',
    'd|2x-1|1|3', 'r|2x-1|1|3|2|izq', 'd|x^2-4x+5|0|4', 'r|x^2-4x+5|0|4|4|der', 'd|2x^2+1|-1|1',
    'r|2x^2+1|-1|1|4|izq', 'd|-x^2+3|-1|1', 'r|-x^2+3|-1|1|2|der', 'i|5x^4+2', 'd|3x^2+2|2|5', 'd|x^4+6|1|3',
    'd|x^4|1|3', 'd|5x-3|1|3', 'r|5x-3|1|3|2|medio', 'd|3x^(-2)|-2|1', 'd|x^2-9|-3|3', 'd|x^3|2|4', 'd|x^2|2|4',
    'i|x^4-6x', 'i|3x^5', 'i|3x^2+7', 'i|x^3+3x^2', 'i|8x^(-5)', 'd|x^2+3|1|3', 'd|4x^3|-3|1', 'd|3x^2-3|0|2',
    'i|4x^3+6x', 'd|-3x^2+12|-2|2', 'd|2x^3|0|2', 'd|2x^2+7|0|3', 'd|x^3-x|-1|1', 'd|x^2+4|0|3', 'r|x^2+4|0|3|3|izq',
    'r|x^2+4|0|3|3|der', 'd|2x^(-1/2)|1|4', 'd|3x-2|1|4'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }
  M.integral = {
    EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto, plano: plano,
    claveI: claveI, claveD: claveD
  };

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
  // Los pasos dentro de la explicación de un error, sin negritas.
  function cola(pasos) { return ' ' + pasos.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }

  /* ---------- Los errores de integrar, término a término ---------- */
  var ERR = {
    deriva: derivaT,
    sinDividir: function (t) { return { c: t.c, e2: t.e2 + 2 }; },
    viejo: function (t) { return t.e2 === 0 ? integraT(t) : { c: Q(2 * t.c.n, t.c.d * t.e2), e2: t.e2 + 2 }; },
    multiplica: function (t) { return { c: Q(t.c.n * (t.e2 + 2), 2 * t.c.d), e2: t.e2 + 2 }; },
    bajaUno: function (t) { return t.e2 < 0 ? { c: Q(2 * t.c.n, t.c.d * (t.e2 - 2)), e2: t.e2 - 2 } : integraT(t); },
    signo: function (t) { var r = integraT(t); return t.e2 < 0 ? { c: qNeg(r.c), e2: r.e2 } : r; },
    abajo: function (t) { return t.e2 < 0 ? { c: Q(t.c.n * (2 - t.e2), 2 * t.c.d), e2: t.e2 - 2 } : integraT(t); },
    sinX: function (t) { return t.e2 === 0 ? { c: t.c, e2: 0 } : integraT(t); },
    cuadrado: function (t) { return t.e2 === 0 ? { c: Q(t.c.n, 2 * t.c.d), e2: 4 } : integraT(t); }
  };
  function conError(ts, nombre) { return ordena(ts.map(ERR[nombre]).filter(Boolean)); }
  var EXPLICA = {
    deriva: 'Ésa es la derivada. Integrar es al revés: el exponente sube.',
    sinDividir: 'Subiste el exponente, pero falta dividir entre el exponente nuevo.',
    viejo: 'Se divide entre el exponente nuevo, no entre el de antes.',
    multiplica: 'El exponente nuevo divide, no multiplica.',
    bajaUno: 'Se suma 1 al exponente: con negativos, se acerca a 0 (−4 + 1 = −3).',
    signo: 'El exponente nuevo es negativo, y al dividir entre él cambia el signo.',
    abajo: 'Lo de abajo no se integra aparte: primero se escribe como potencia negativa.',
    sinX: 'El número solo también se integra: k da kx.',
    cuadrado: 'Un número solo da kx: su x tiene exponente 0, y sube a 1.'
  };

  /* ================= int-antiderivada ================= */
  // Un polinomio al azar de grado g (2 o más términos), con coeficientes de −r a r.
  function polAzar(g, r, minTerminos) {
    var c;
    do {
      c = [];
      for (var i = 0; i < g; i++) c[i] = coin(0.7) ? rint(-r, r) : 0;
      c[g] = nz(-r, r);
    } while (c.filter(Boolean).length < (minTerminos || 2));
    return c;
  }
  function armaAntiderivada(nivel) {
    var que = nivel === 1 ? sorteo([['potencia', 3], ['constante', 1], ['polinomio', 4], ['cual', 2]])
      : nivel === 2 ? sorteo([['polinomio', 3], ['negativo', 3], ['raiz', 2], ['producto', 3], ['cual', 1]])
      : sorteo([['mixto', 3], ['raiz', 2], ['producto', 2], ['cociente', 2], ['comprueba', 2]]);
    var f, adentro = null, pasos = [], datos = { subtipo: que }, ask = 'La integral', enun;
    var fijas = [], otras = [], respaldo = [], errores = ['deriva', 'sinDividir', 'viejo', 'multiplica'], tail, F, correcta;

    if (que === 'constante') {
      var k = nz(-25, 25);
      f = [T(k, 1, 0)];
      F = integra(f);
      enun = integral(num(k), undefined, undefined, k < 0);
      pasos = ['Un número solo es k · x<sup>0</sup>: el exponente sube a 1. ' + negritas(expr(F) + ' + C') + '.'];
      tail = cola(pasos);
      otras.push({ val: valTxt('C'), err: 'Eso sería derivar: la derivada de ' + num(k) + ' es 0. Integrar es al revés.' + tail });
      otras.push({ val: valA([T(k, 1, 0)]), err: EXPLICA.sinX + tail });
      otras.push({ val: valA([T(k, 2, 4)]), err: EXPLICA.cuadrado + tail });
      respaldo.push({ val: valH(expr(F)), err: 'Falta la constante de integración, + C.' + tail });
      datos.claves = [claveI(f)];
      return armar(enun, valA(F), { otras: otras, respaldo: respaldo }, { tema: 'La antiderivada', ask: ask, texto: false, pasos: pasos, datos: datos });
    }

    if (que === 'potencia') {
      var c = coin(0.2) ? azar([1, -1]) : azar([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 18, 20, -2, -3, -4, -5, -6, -7, -8, -9, -10, -12]), n = rint(1, 7);
      f = [T(c, 1, 2 * n)];
      pasos = ['Se suma 1 al exponente, ' + n + ' + 1 = ' + (n + 1) + ', y se divide entre ' + (n + 1) + '.'];
    } else if (que === 'polinomio') {
      if (nivel === 1) {
        // F con coeficientes enteros: f = F' sale entero y la respuesta, sin fracciones.
        var Fc;
        do { Fc = polAzar(rint(2, 3), 5, 2); Fc[0] = 0; } while (Fc.filter(Boolean).length < 2);
        f = deriva(polT(Fc));
      } else {
        f = polT(polAzar(rint(1, 3), 9, 2));
      }
      if (f.length < 2) return null;
      pasos = ['Término a término: ' + lista(f.map(function (t) { return exprL([t]) + ' da ' + exprL([integraT(t)]); })) + '.'];
      if (f.some(function (t) { return t.e2 === 0; })) errores.push('sinX', 'cuadrado');
    } else if (que === 'negativo') {
      var nn = rint(2, 5), cn = nz(-12, 12);
      f = [T(cn, 1, -2 * nn)];
      if (coin(0.45)) f = ordena(f.concat([T(nz(-9, 9), 1, 2 * rint(0, 2))]));
      var tn = f.filter(function (t) { return t.e2 < 0; })[0];
      pasos = ['Como potencia: ' + cuerpoL({ c: qAbs(tn.c), e2: tn.e2 }) + ' = ' + potL({ c: qAbs(tn.c), e2: tn.e2 }, 0) +
        '. El exponente sube a ' + num(1 - nn) + ' y se divide entre ' + num(1 - nn) + '.'];
      errores = ['bajaUno', 'signo', 'abajo', 'deriva', 'sinDividir'];
    } else if (que === 'raiz') {
      var e2r = nivel === 2 ? azar([1, -1]) : azar([3, -3, 1, -1]);
      var cr = e2r === 1 && coin(0.6) ? 3 * nz(-4, 4) : nz(-10, 10);
      f = [T(cr, 1, e2r)];
      if (nivel === 3 || coin(0.35)) {
        var otro = nivel === 3 && coin(0.5) ? azar([1, -1, 3, -3].filter(function (e) { return e !== e2r; })) : 2 * rint(0, 2);
        f = ordena(f.concat([T(otro % 2 && Math.abs(otro) === 1 && coin(0.5) ? 3 * nz(-3, 3) : nz(-9, 9), 1, otro)]));
      }
      var tr = f.filter(function (t) { return t.e2 % 2 !== 0; })[0];
      pasos = ['Como potencia: ' + cuerpoL({ c: qAbs(tr.c), e2: tr.e2 }) + ' = ' + potL({ c: qAbs(tr.c), e2: tr.e2 }, 0) +
        '. Sube a ' + expoL(tr.e2 + 2) + ' y se divide entre ' + expoL(tr.e2 + 2) + '.'];
      errores = ['multiplica', 'sinDividir', 'deriva', 'bajaUno', 'signo'];
    } else if (que === 'producto') {
      var forma = nivel === 2 ? azar(['ab', 'ab', 'xa', 'cuadrado']) : azar(['ab', 'cuadrado2', 'x2', 'conjugado', 'xa']);
      var pa = forma === 'cuadrado2' ? nz(-6, 6) : nz(-9, 9), pb, f1, f2, txt;
      if (forma === 'ab') {
        do { pb = nz(-9, 9); } while (pb === pa);
        f1 = polT([pa, 1]); f2 = polT([pb, 1]); txt = '(' + bin(1, pa) + ')(' + bin(1, pb) + ')';
      } else if (forma === 'xa') {
        f1 = polT([0, 1]); f2 = polT([pa, 1]); txt = 'x(' + bin(1, pa) + ')';
      } else if (forma === 'x2') {
        f1 = polT([0, 0, 1]); f2 = polT([pa, 1]); txt = 'x' + sup(2) + '(' + bin(1, pa) + ')';
      } else if (forma === 'cuadrado') {
        f1 = f2 = polT([pa, 1]); txt = '(' + bin(1, pa) + ')' + sup(2);
      } else if (forma === 'cuadrado2') {
        var m = azar([2, 3]);
        f1 = f2 = polT([pa, m]); txt = '(' + bin(m, pa) + ')' + sup(2); datos.m = m;
      } else {
        pa = rint(1, 12);
        f1 = polT([pa, 1]); f2 = polT([-pa, 1]); txt = '(' + bin(1, pa) + ')(' + bin(1, -pa) + ')';
      }
      f = porT(f1, f2);
      adentro = txt;
      datos.forma = forma; datos.a = pa; datos.b = pb;
      pasos = ['Desarrolla primero: ' + txt + ' = ' + exprL(f) + '.'];
      F = integra(f);
      var I1 = integra(f1), I2 = integra(f2);
      var prodInt = (f1 === f2 ? '(' + expr(I1) + ')' + sup(2) : '(' + expr(I1) + ')(' + expr(I2) + ')') + ' + C';
      datos.productoDeIntegrales = true;
      otras.push({ val: valH(prodInt), err: 'La integral de un producto no es el producto de las integrales: desarrolla primero.' });
      if (forma === 'cuadrado' || forma === 'cuadrado2') {
        var mm = forma === 'cuadrado2' ? datos.m : 1;
        otras.push({ val: valA(integra(polT([pa * pa, 0, mm * mm]))), err: 'Al desarrollar el binomio al cuadrado falta el doble producto, ' + (2 * mm * pa < 0 ? MIN : '') + Math.abs(2 * mm * pa) + 'x.' });
        if (forma === 'cuadrado2') otras.push({ val: valA(integra(polT([pa * pa, 2 * mm * pa, mm]))), err: '(' + mm + 'x)' + sup(2) + ' = ' + (mm * mm) + 'x' + sup(2) + ', no ' + mm + 'x' + sup(2) + ': el número también va al cuadrado.' });
      } else if (forma === 'ab') {
        otras.push({ val: valA(integra(polT([pa * pb, 0, 1]))), err: 'Al desarrollar falta el término de en medio, ' + exprL(polT([0, pa + pb])) + '.' });
      } else if (forma === 'conjugado') {
        otras.push({ val: valA(integra(polT([pa * pa, 0, 1]))), err: '(x + a)(x − a) = x' + sup(2) + ' − a' + sup(2) + ': el número queda restando.' });
      }
      errores = ['sinDividir', 'deriva', 'viejo'];
    } else if (que === 'cociente') {
      var fc = azar(['x2', 'x3', 'raiz', 'x3b']), ac = nz(-12, 12), den, numr;
      if (fc === 'x2') { f = ordena([T(1, 1, 0), T(ac, 1, -4)]); numr = bin(1, 0) + sup(2) + (ac < 0 ? ' ' + MIN + ' ' + (-ac) : ' + ' + ac); den = 'x' + sup(2); }
      else if (fc === 'x3') { f = ordena([T(1, 1, 2), T(ac, 1, -4)]); numr = 'x' + sup(3) + (ac < 0 ? ' ' + MIN + ' ' + (-ac) : ' + ' + ac); den = 'x' + sup(2); }
      else if (fc === 'raiz') { f = ordena([T(1, 1, 1), T(ac, 1, -1)]); numr = bin(1, ac); den = '√x'; }
      else { var cc = nz(-6, 6); f = ordena([T(cc, 1, 0), T(ac, 1, -6)]); numr = (cc === 1 ? '' : cc === -1 ? MIN : num(cc)) + 'x' + sup(3) + (ac < 0 ? ' ' + MIN + ' ' + (-ac) : ' + ' + ac); den = 'x' + sup(3); datos.cc = cc; }
      adentro = fr(numr, den);
      datos.forma = fc; datos.a = ac;
      pasos = ['Cada término de arriba se divide entre ' + den + ': ' + exprL(f) + '.'];
      // Sólo el primero dividido: (x² + a)/x² = 1 + a.
      var primero = f[0], soloPrimero = ordena([{ c: primero.c, e2: primero.e2 }, T(ac, 1, primero.e2)]);
      if (soloPrimero.length) otras.push({ val: valA(integra(soloPrimero)), err: 'El ' + num(ac) + ' también se divide entre ' + den + '.' });
      errores = ['signo', 'bajaUno', 'deriva', 'sinDividir'];
    } else if (que === 'mixto') {
      var mp = rint(1, 4), np = rint(2, 4), raizE = azar([1, -1]);
      var cp = coin(0.7) ? (mp + 1) * nz(-3, 3) : nz(-9, 9), cneg = coin(0.7) ? (np - 1) * nz(-4, 4) : nz(-9, 9);
      var craiz = raizE === 1 ? (coin(0.7) ? 3 * nz(-3, 3) : nz(-9, 9)) : nz(-6, 6);
      f = ordena([T(cp, 1, 2 * mp), T(cneg, 1, -2 * np), T(craiz, 1, raizE)]);
      pasos = ['Como potencias: ' + comoPotencias(f) + '.'];
      errores = ['signo', 'bajaUno', 'multiplica', 'deriva', 'sinDividir'];
    } else if (que === 'cual' || que === 'comprueba') {
      if (que === 'cual') {
        if (nivel === 1) f = coin(0.6) ? [T(azar([2, 3, 4, 5, 6, 8, 9, 10, 12, -2, -3, -4, -6]), 1, 2 * rint(1, 4))] : deriva(polT([0, nz(-5, 5), nz(-4, 4)]));
        else f = polT(polAzar(rint(1, 3), 9, 2));
        var kk = nz(-9, 9);
        F = integra(f);
        var Fk = mas(F, kk);
        ask = 'Cuál es una antiderivada';
        enun = 'f(x)' + IGUAL + expr(f);
        pasos = ['Deriva cada opción: (' + exprL(Fk) + ')\' = ' + exprL(f) + ', y el ' + num(kk) + ' da 0.'];
        tail = cola(pasos);
        var deCual = ['deriva', 'sinDividir', 'viejo', 'multiplica'];
        if (f.some(function (t) { return t.e2 === 0; })) deCual.push('sinX', 'cuadrado');
        deCual.forEach(function (nombre) {
          var w = conError(f, nombre);
          if (!w.length || igualT(w, F)) return;
          var wk = mas(w, kk);
          if (!wk.some(function (t) { return t.e2; })) return;
          otras.push({ val: valH(expr(wk)), err: 'Derívala: (' + exprL(wk) + ')\' = ' + exprL(deriva(wk)) + ', no ' + exprL(f) + '.' + tail });
        });
        datos.claves = [claveI(f)];
        datos.k = kk;
        return armar(enun, valH(expr(Fk)), { otras: otras }, { tema: 'La antiderivada', ask: ask, texto: false, pasos: pasos, datos: datos });
      }
      // De F a f: se comprueba derivando.
      f = polT(polAzar(rint(2, 3), 9, 2));
      var kc = coin(0.5) ? nz(-9, 9) : 0;
      var Fd = mas(integra(f), kc);
      if (!Fd.every(function (t) { return qBien(t.c, 99); })) return null;
      ask = 'De qué función es antiderivada';
      enun = 'F(x)' + IGUAL + expr(Fd);
      pasos = ['Se comprueba derivando: F\'(x) = ' + negritas(expr(f)) + '.' + (kc ? ' El ' + num(kc) + ' da 0.' : '')];
      tail = cola(pasos);
      var sinBajar = ordena(Fd.filter(function (t) { return t.e2; }).map(function (t) { return { c: qPor(t.c, Q(t.e2, 2)), e2: t.e2 }; }));
      var sinMult = ordena(Fd.filter(function (t) { return t.e2; }).map(function (t) { return { c: t.c, e2: t.e2 - 2 }; }));
      otras.push({ val: valH(expr(sinBajar)), err: 'El exponente baja a multiplicar y además se le resta 1.' + tail });
      otras.push({ val: valH(expr(sinMult)), err: 'Al restarle 1 al exponente, el exponente de antes multiplica.' + tail });
      if (kc) otras.push({ val: valH(expr(mas(f, kc))), err: 'La derivada de una constante es 0: el ' + num(kc) + ' no se queda.' + tail });
      otras.push({ val: valH(expr(integra(Fd))), err: 'Ésa es una integral de F. Para comprobar se deriva: F\' debe dar f.' + tail });
      datos.claves = [claveI(f)];
      datos.k = kc;
      return armar(enun, valH(expr(f)), { otras: otras }, { tema: 'La antiderivada', ask: ask, texto: false, pasos: pasos, datos: datos });
    }

    F = integra(f);
    if (!F.every(function (t) { return qBien(t.c, 99); })) return null;
    if (adentro === null) enun = integralDe(f);
    else enun = integral(adentro, undefined, undefined, false);
    pasos.push((que === 'producto' || que === 'cociente' || que === 'mixto' ? 'Término a término: ' : 'Queda ') + negritas(expr(F) + ' + C') + '.');
    tail = cola(pasos);
    otras.forEach(function (o) { o.err += tail; });
    errores.forEach(function (nombre) {
      var w = conError(f, nombre);
      if (!w.length || igualT(w, F)) return;
      otras.push({ val: valA(w), err: EXPLICA[nombre] + tail });
    });
    respaldo.push({ val: valH(expr(F)), err: 'Falta la constante de integración, + C.' + tail });
    datos.claves = [claveI(f)];
    return armar(enun, valA(F), { fijas: fijas, otras: otras, respaldo: respaldo }, { tema: 'La antiderivada', ask: ask, texto: false, pasos: pasos, datos: datos });
  }

  /* ================= int-definida ================= */
  function evalua(f, a, b) {
    var F = integra(f), Fa = valor(F, Q(a)), Fb = valor(F, Q(b));
    return { F: F, Fa: Fa, Fb: Fb, R: qResta(Fb, Fa) };
  }
  // F(a) con el límite negativo sin paréntesis: (−2)² se vuelve −4.
  function sinParentesis(F, a) {
    var s = Q(0);
    F.forEach(function (t) { s = qSuma(s, qPor(t.c, Q(-Math.pow(Math.abs(a), t.e2 / 2)))); });
    return s;
  }
  function cuentaFbFa(E, a, b) {
    return 'F(' + num(b) + ') ' + MIN + ' F(' + num(a) + ') = ' + qL(E.Fb) + ' ' + MIN + ' ' + qP(E.Fa) + ' = ' + negritas(qL(E.R)) + '.';
  }
  // Los distractores de F(b) − F(a).
  function erroresDefinida(f, a, b, E, tail, otras) {
    otras.push({ val: valQ(qNeg(E.R)), err: 'Es F(b) ' + MIN + ' F(a): la de arriba menos la de abajo.' + tail });
    if (E.Fa.n) {
      otras.push({ val: valQ(E.Fb), err: 'Falta restar F(' + num(a) + ') = ' + qL(E.Fa) + '.' + tail });
      otras.push({ val: valQ(qSuma(E.Fb, E.Fa)), err: 'Es una resta, F(b) ' + MIN + ' F(a), no una suma.' + tail });
    }
    if (f.every(function (t) { return t.e2 >= 0 || a > 0; })) {
      otras.push({ val: valQ(qResta(valor(f, Q(b)), valor(f, Q(a)))), err: 'Sustituiste en lo de adentro; se sustituye en la antiderivada F.' + tail });
    }
    var w = conError(f, 'sinDividir');
    otras.push({ val: valQ(qResta(valor(w, Q(b)), valor(w, Q(a)))), err: 'La antiderivada se divide entre el exponente nuevo: F(x) = ' + exprL(E.F) + '.' + tail });
    if (f.some(function (t) { return t.e2 === 0; })) {
      var k = f.filter(function (t) { return t.e2 === 0; })[0].c;
      otras.push({ val: valQ(qResta(E.R, qPor(k, Q(b - a)))), err: 'El número solo también se integra: ' + qL(k) + ' da ' + exprL([integraT({ c: k, e2: 0 })]) + '.' + tail });
    }
    if (a < 0 && E.F.some(function (t) { return t.e2 > 0 && (t.e2 / 2) % 2 === 0; })) {
      otras.push({ val: valQ(qResta(E.Fb, sinParentesis(E.F, a))), err: 'Con el límite negativo van paréntesis: (' + num(a) + ')' + sup(2) + ' = ' + (a * a) + '.' + tail });
    }
    if (f.some(function (t) { return t.e2 < 0; })) {
      var s = conError(f, 'signo');
      otras.push({ val: valQ(qResta(valor(s, Q(b)), valor(s, Q(a)))), err: EXPLICA.signo + tail });
    }
  }
  function armaDefinida(nivel) {
    var que = nivel === 1 ? sorteo([['evalua', 6], ['iguales', 1], ['voltea', 1], ['sale', 1], ['parte', 1]])
      : nivel === 2 ? sorteo([['evalua', 7], ['parte', 1], ['resta', 1], ['suma', 1], ['volteaK', 1]])
      : sorteo([['producto', 2], ['negativo', 2], ['raiz', 2], ['evalua', 2], ['combinada', 1], ['suma', 1], ['volteaK', 1]]);
    var f, a, b, E, pasos, tail, otras = [], respaldo = [], datos = { subtipo: que }, ask = 'La integral definida', enun, correcta;

    if (que === 'evalua' || que === 'producto' || que === 'negativo' || que === 'raiz') {
      for (var i = 0; i < 60; i++) {
        if (que === 'evalua' && nivel === 1) {
          var Fc = polAzar(rint(1, 3), 4, 1); Fc[0] = 0;
          if (!Fc.some(Boolean)) continue;
          f = deriva(polT(Fc)); a = rint(0, 2); b = rint(a + 1, 3);
        } else if (que === 'evalua') {
          f = polT(polAzar(rint(1, 3), nivel === 2 ? 6 : 9, 1));
          a = rint(-3, 2); b = rint(a + 1, 3);
          if (coin(nivel === 2 ? 0.2 : 0.3)) { var t0 = a; a = b; b = t0; }
        } else if (que === 'producto') {
          var p1 = nz(-5, 5), p2 = nz(-5, 5), m2 = coin(0.3) ? 2 : 1;
          f = porT(polT([p1, 1]), polT([p2, m2]));
          datos.texto = '(' + bin(1, p1) + ')(' + bin(m2, p2) + ')';
          a = rint(-2, 2); b = rint(a + 1, 3);
        } else if (que === 'negativo') {
          var e2n = azar([-4, -4, -6]);
          f = [T(nz(-12, 12), 1, e2n)];
          if (coin(0.3)) f = ordena(f.concat([T(nz(-6, 6), 1, 0)]));
          a = rint(1, 3); b = rint(a + 1, 4);
          if (coin(0.25)) { var t1 = a; a = -b; b = -t1; }
        } else {
          var e2r = azar([1, -1, 3]), cand = [0, 1, 4, 9];
          f = [T(e2r === 1 ? azar([3, 6, 9, -3, 1, 2, -1]) : nz(-6, 6), 1, e2r)];
          if (coin(0.3)) f = ordena(f.concat([T(nz(-6, 6), 1, 0)]));
          a = azar(cand.slice(0, 3)); b = azar(cand.filter(function (v) { return v > a; }));
          if (e2r < 0 && a === 0) a = 1;
          if (b <= a) continue;
        }
        E = evalua(f, a, b);
        if (E.R.n === 0 || !qBien(E.R) || !qBien(E.Fa) || !qBien(E.Fb)) continue;
        if (nivel === 1 && E.R.d !== 1) continue;
        break;
      }
      if (!E || E.R.n === 0) return null;
      enun = integralDe(f, a, b);
      if (que === 'producto') { enun = integral(datos.texto, a, b, false); }
      pasos = [(que === 'producto' ? 'Desarrolla: ' + exprL(f) + '. ' : que === 'negativo' || que === 'raiz' ? 'Como potencia: ' + comoPotencias(f) + '. ' : '') +
        'Una antiderivada: F(x) = ' + exprL(E.F) + '.', cuentaFbFa(E, a, b)];
      tail = cola(pasos);
      erroresDefinida(f, a, b, E, tail, otras);
      if (que === 'negativo') {
        var bu = conError(f, 'bajaUno');
        otras.push({ val: valQ(qResta(valor(bu, Q(b)), valor(bu, Q(a)))), err: EXPLICA.bajaUno + tail });
      }
      if (que === 'raiz') {
        var mu = conError(f, 'multiplica');
        otras.push({ val: valQ(qResta(valor(mu, Q(b)), valor(mu, Q(a)))), err: 'Se divide entre el exponente nuevo; con raíz, entre ' + expoL(f.filter(function (t) { return t.e2 % 2; })[0].e2 + 2) + '.' + tail });
      }
      datos.a = a; datos.b = b;
      datos.claves = [claveD(f, a, b)];
      return armar(enun, valQ(E.R), { otras: otras, respaldo: respaldo }, { tema: 'La integral definida', ask: ask, texto: false, pasos: pasos, datos: datos });
    }

    if (que === 'iguales') {
      f = polT(polAzar(rint(1, 3), 6, 2)); a = nz(-3, 3);
      E = evalua(f, a, a);
      var fa = valor(f, Q(a));
      enun = integralDe(f, a, a);
      ask = 'Cuánto vale';
      pasos = ['De ' + num(a) + ' a ' + num(a) + ' no hay nada: F(' + num(a) + ') ' + MIN + ' F(' + num(a) + ') = ' + negritas('0') + '.'];
      tail = cola(pasos);
      otras.push({ val: valQ(E.Fa), err: 'Ése es F(' + num(a) + ') una sola vez; hay que restarle F(' + num(a) + ').' + tail });
      otras.push({ val: valQ(qSuma(E.Fa, E.Fa)), err: 'Es una resta: F(' + num(a) + ') ' + MIN + ' F(' + num(a) + ').' + tail });
      otras.push({ val: valQ(fa), err: 'Ése es lo de adentro en ' + num(a) + '. Con los dos límites iguales, da 0.' + tail });
      respaldo.push({ val: valH('0 + C'), err: 'En la definida no va C: da un número.' + tail });
      datos.claves = [claveD(f, a, a)];
      if (!qBien(E.Fa) || !qBien(fa)) return null;
      return armar(enun, valQ(Q(0)), { otras: otras, respaldo: respaldo }, { tema: 'Las propiedades', ask: ask, texto: false, pasos: pasos, datos: datos });
    }

    // Las propiedades con una f cualquiera.
    ask = 'Cuánto vale';
    var P = nz(-12, 12), S, R, k, x0, x1, x2;
    x0 = rint(-2, 3); x1 = x0 + rint(1, 3); x2 = x1 + rint(1, 3);
    var dice = function (lo, hi, v, kk) { return fx(lo, hi, kk) + IGUAL + num(v); };
    if (que === 'voltea') {
      enun = fx(x1, x0) + ', si ' + dice(x0, x1, P);
      R = -P;
      pasos = ['Al voltear los límites cambia el signo: ' + negritas(num(R)) + '.'];
      tail = cola(pasos);
      otras.push({ val: valQ(Q(P)), err: 'Al voltear los límites cambia el signo.' + tail });
      otras.push({ val: valQ(Q(0)), err: 'Da 0 sólo con los dos límites iguales.' + tail });
      otras.push({ val: valH(num(R) + ' + C'), err: 'En la definida no va C: da un número.' + tail });
      datos.claves = ['p|voltea|' + [x1, x0, x0, x1, P].join('|')];
    } else if (que === 'sale') {
      k = azar([2, 3, 4, 5, -2, -3]);
      enun = fx(x0, x1, k) + ', si ' + dice(x0, x1, P);
      R = k * P;
      pasos = ['El número sale y multiplica: ' + num(k) + ' · ' + (P < 0 ? '(' + num(P) + ')' : num(P)) + ' = ' + negritas(num(R)) + '.'];
      tail = cola(pasos);
      otras.push({ val: valQ(Q(P)), err: 'El ' + num(k) + ' sale, pero sigue multiplicando.' + tail });
      otras.push({ val: valQ(Q(P + k)), err: 'El número multiplica, no se suma.' + tail });
      otras.push({ val: valH(num(R) + ' + C'), err: 'En la definida no va C: da un número.' + tail });
      datos.claves = ['p|sale|' + [x0, x1, k, x0, x1, P].join('|')];
    } else if (que === 'parte') {
      var Pq = nz(-9, 9);
      enun = fx(x0, x2) + ', si ' + dice(x0, x1, P) + ' y ' + dice(x1, x2, Pq);
      R = P + Pq;
      pasos = ['De ' + num(x0) + ' a ' + num(x1) + ' y de ' + num(x1) + ' a ' + num(x2) + ' juntan de ' + num(x0) + ' a ' + num(x2) + ': ' +
        num(P) + ' + ' + (Pq < 0 ? '(' + num(Pq) + ')' : num(Pq)) + ' = ' + negritas(num(R)) + '.'];
      tail = cola(pasos);
      otras.push({ val: valQ(Q(P - Pq)), err: 'Las dos partes se suman: juntas cubren de ' + num(x0) + ' a ' + num(x2) + '.' + tail });
      otras.push({ val: valQ(Q(P)), err: 'Falta la parte de ' + num(x1) + ' a ' + num(x2) + '.' + tail });
      otras.push({ val: valQ(Q(-R)), err: 'Ése sería de ' + num(x2) + ' a ' + num(x0) + ', con los límites volteados.' + tail });
      datos.claves = ['p|parte|' + [x0, x2, x0, x1, P, x1, x2, Pq].join('|')];
    } else if (que === 'resta') {
      S = nz(-15, 15);
      enun = fx(x1, x2) + ', si ' + dice(x0, x2, S) + ' y ' + dice(x0, x1, P);
      R = S - P;
      pasos = ['De ' + num(x0) + ' a ' + num(x2) + ' es la suma de las dos partes: ' + num(S) + ' ' + MIN + ' ' + (P < 0 ? '(' + num(P) + ')' : num(P)) + ' = ' + negritas(num(R)) + '.'];
      tail = cola(pasos);
      otras.push({ val: valQ(Q(S + P)), err: 'La parte que falta es la diferencia: el total menos la otra parte.' + tail });
      otras.push({ val: valQ(Q(P - S)), err: 'Es el total menos la parte que conoces, no al revés.' + tail });
      otras.push({ val: valQ(Q(S)), err: 'Ése es todo el tramo, de ' + num(x0) + ' a ' + num(x2) + '.' + tail });
      datos.claves = ['p|resta|' + [x1, x2, x0, x2, S, x0, x1, P].join('|')];
    } else if (que === 'suma') {
      var Pg = nz(-9, 9), m = azar([2, 3, 4, 5]), n = azar([1, 2, 3, -1, -2, -3]);
      var mf = num(m) + 'f(x)', ng = (n < 0 ? ' ' + MIN + ' ' : ' + ') + (Math.abs(n) === 1 ? '' : Math.abs(n)) + 'g(x)';
      enun = junto(signo(x0, x1) + '[' + mf + ng + ']' + NBSP + 'dx') + ', si ' + dice(x0, x1, P) + ' y ' + junto(signo(x0, x1) + 'g(x)' + NBSP + 'dx') + IGUAL + num(Pg);
      R = m * P + n * Pg;
      pasos = ['El número sale y la suma se reparte: ' + num(m) + ' · ' + (P < 0 ? '(' + num(P) + ')' : num(P)) + (n < 0 ? ' ' + MIN + ' ' : ' + ') + Math.abs(n) + ' · ' +
        (Pg < 0 ? '(' + num(Pg) + ')' : num(Pg)) + ' = ' + negritas(num(R)) + '.'];
      tail = cola(pasos);
      otras.push({ val: valQ(Q(P + Pg)), err: 'Los números ' + num(m) + ' y ' + num(n) + ' salen, pero siguen multiplicando.' + tail });
      otras.push({ val: valQ(Q(m * P - n * Pg)), err: 'Cuida los signos: es ' + num(m) + ' · ' + num(P) + (n < 0 ? ' ' + MIN + ' ' : ' + ') + Math.abs(n) + ' · ' + (Pg < 0 ? '(' + num(Pg) + ')' : num(Pg)) + '.' + tail });
      otras.push({ val: valQ(Q(m * P + Pg)), err: 'El ' + num(n) + ' también multiplica a la de g.' + tail });
      if (Math.abs(R) > 99) return null;
      datos.claves = ['p|suma|' + [x0, x1, m, n, x0, x1, P, x0, x1, Pg].join('|')];
    } else if (que === 'volteaK') {
      k = azar([2, 3, 4, 5, -2, -3]);
      enun = fx(x1, x0, k) + ', si ' + dice(x0, x1, P);
      R = -k * P;
      pasos = ['Al voltear cambia el signo y el ' + num(k) + ' sale: ' + num(k) + ' · ' + (P > 0 ? '(' + num(-P) + ')' : num(-P)) + ' = ' + negritas(num(R)) + '.'];
      tail = cola(pasos);
      otras.push({ val: valQ(Q(k * P)), err: 'Al voltear los límites cambia el signo.' + tail });
      otras.push({ val: valQ(Q(-P)), err: 'El ' + num(k) + ' sale, pero sigue multiplicando.' + tail });
      otras.push({ val: valQ(Q(P)), err: 'Faltan las dos cosas: el signo, al voltear, y multiplicar por ' + num(k) + '.' + tail });
      datos.claves = ['p|voltea|' + [x1, x0, k, x0, x1, P].join('|')];
    } else {
      // combinada: ∫ de x2 a x1, si ∫ de x0 a x2 = S y ∫ de x0 a x1 = P.
      S = nz(-15, 15);
      enun = fx(x2, x1) + ', si ' + dice(x0, x2, S) + ' y ' + dice(x0, x1, P);
      R = P - S;
      pasos = ['De ' + num(x1) + ' a ' + num(x2) + ': ' + num(S) + ' ' + MIN + ' ' + (P < 0 ? '(' + num(P) + ')' : num(P)) + ' = ' + num(S - P) + '. Volteada, cambia el signo: ' + negritas(num(R)) + '.'];
      tail = cola(pasos);
      otras.push({ val: valQ(Q(S - P)), err: 'Ése es de ' + num(x1) + ' a ' + num(x2) + '; volteada, cambia el signo.' + tail });
      otras.push({ val: valQ(Q(S + P)), err: 'La parte que falta es el total menos la otra parte, no la suma.' + tail });
      otras.push({ val: valQ(Q(-(S + P))), err: 'Primero resta las partes: ' + num(S) + ' ' + MIN + ' ' + (P < 0 ? '(' + num(P) + ')' : num(P)) + '; luego voltea.' + tail });
      datos.claves = ['p|combinada|' + [x2, x1, x0, x2, S, x0, x1, P].join('|')];
    }
    if (R === undefined || Math.abs(R) > 99) return null;
    return armar(enun, valQ(Q(R)), { otras: otras, respaldo: respaldo }, { tema: 'Las propiedades', ask: ask, texto: false, pasos: pasos, datos: datos });
  }

  /* ================= int-area ================= */
  var LADOS = { izq: 'a la izquierda', der: 'a la derecha', medio: 'en medio' };
  function curvaY(f) { return 'y' + IGUAL + expr(f); }
  function tramo(a, b) { return 'x' + IGUAL + num(a) + ' y x' + IGUAL + num(b); }
  // La suma de n rectángulos de a a b: base w y la altura en su lado.
  function rectangulos(f, a, b, n, lado) {
    var w = Q(b - a, n), xs = [], hs = [], s = Q(0);
    for (var i = 0; i < n; i++) {
      var x = qSuma(Q(a), qPor(w, lado === 'izq' ? Q(i) : lado === 'der' ? Q(i + 1) : Q(2 * i + 1, 2)));
      var h = valor(f, x);
      xs.push(x); hs.push(h); s = qSuma(s, h);
    }
    return { w: w, xs: xs, hs: hs, sumaH: s, S: qPor(w, s) };
  }
  function pasosRect(f, r, lado) {
    var alturas = r.hs.map(qL), w1 = r.w.n === 1 && r.w.d === 1;
    return ['Base ' + qL(r.w) + '; con la altura ' + LADOS[lado] + ', en x' + IGUAL + lista(r.xs.map(qL)) + ': ' + lista(alturas) + '.',
      'Suma: ' + (w1 ? '' : qL(r.w) + ' · (') + alturas.join(' + ') + (w1 ? '' : ')') + ' = ' + negritas(qL(r.S)) + '.'];
  }
  function positiva(f, a, b) {
    for (var i = 0; i <= 400; i++) { var x = a + (b - a) * i / 400, y = valor(f, Q(Math.round(x * 400), 400)); if (y.n < 0 || (y.n === 0 && i > 0 && i < 400)) return false; }
    return true;
  }
  function armaArea(nivel) {
    var que = nivel === 1 ? sorteo([['recta', 3], ['parabola', 2], ['rect', 3]])
      : nivel === 2 ? sorteo([['recta', 1], ['parabola', 3], ['rect', 4]])
      : sorteo([['abajo', 4], ['contra', 2], ['rect', 2], ['potencias', 2]]);
    var f, a, b, E, pasos, tail, otras = [], respaldo = [], datos = { subtipo: que }, ask = 'El área bajo la curva', enun, correcta, i;

    if (que === 'recta' || que === 'parabola' || que === 'potencias') {
      for (i = 0; i < 80; i++) {
        if (que === 'recta') {
          var m = azar([1, 2, 3, 4, -1, -2, -3]), c = rint(0, 10);
          a = rint(0, 4); b = rint(a + 1, 5);
          f = polT([c, m]);
          var fa0 = m * a + c, fb0 = m * b + c;
          if (fa0 < 0 || fb0 < 0 || (nivel === 1 && ((fa0 + fb0) * (b - a)) % 2)) continue;
        } else if (que === 'parabola') {
          var forma = nivel === 1 ? 'kx2c' : azar(['kx2c', 'campana', 'arco', 'arco']);
          if (forma === 'kx2c') { f = polT([rint(0, 6), coin(0.5) ? rint(1, 4) : 0, azar([1, 2, 3, 6])]); a = rint(0, 3); b = rint(a + 1, nivel === 1 ? 4 : 3); }
          else if (forma === 'campana') { var cc = azar([1, 2, 3]); f = polT([cc * cc, 0, -1]); a = rint(-cc, cc - 1); b = rint(a + 1, cc); }
          else { var p = rint(2, 6); f = polT([0, p, -1]); a = rint(0, p - 1); b = rint(a + 1, p); }
          datos.forma = forma;
        } else {
          var tipo = azar(['inv', 'raiz', 'invRaiz']);
          if (tipo === 'inv') { f = [T(rint(1, 12), 1, -4)]; a = rint(1, 4); b = rint(a + 1, 6); }
          else if (tipo === 'raiz') { f = [T(rint(1, 9), 1, 1)]; a = azar([0, 1, 4, 9]); b = azar([1, 4, 9, 16].filter(function (v) { return v > a; })); }
          else { f = [T(rint(1, 9), 1, -1)]; a = azar([1, 4, 9]); b = azar([4, 9, 16, 25].filter(function (v) { return v > a; })); }
          datos.forma = tipo;
        }
        if (!positiva(f, a, b)) continue;
        E = evalua(f, a, b);
        if (E.R.n <= 0 || !qBien(E.R) || !qBien(E.Fa) || !qBien(E.Fb)) continue;
        if (nivel === 1 && E.R.d !== 1) continue;
        break;
      }
      if (!E || E.R.n <= 0 || !positiva(f, a, b)) return null;
      enun = curvaY(f) + ', entre ' + tramo(a, b);
      var fa = valor(f, Q(a)), fb = valor(f, Q(b));
      pasos = ['No baja del eje: el área es la integral. F(x) = ' + exprL(E.F) + '.', cuentaFbFa(E, a, b)];
      var triangulo = !fa.n || !fb.n, figura = triangulo ? 'un triángulo' : 'un trapecio';
      if (que === 'recta' && nivel === 1) {
        pasos.push(triangulo ? 'Es un triángulo: ' + (b - a) + ' · ' + qL(fa.n ? fa : fb) + '/2 = ' + qL(E.R) + '.'
          : 'Es un trapecio: (' + qL(fa) + ' + ' + qL(fb) + ')/2 · ' + (b - a) + ' = ' + qL(E.R) + '.');
      }
      tail = cola(pasos);
      if (que === 'recta') {
        var alto = qResta(fb, fa).n >= 0 ? fb : fa, bajo = alto === fb ? fa : fb;
        otras.push({ val: valQ(qPor(alto, Q(b - a))), err: 'Ése es un rectángulo con la altura más alta, ' + qL(alto) + '; bajo la recta hay ' + figura + '.' + tail });
        if (bajo.n) otras.push({ val: valQ(qPor(bajo, Q(b - a))), err: 'Ése es un rectángulo con la altura más baja, ' + qL(bajo) + '; bajo la recta hay un trapecio.' + tail });
        if (bajo.n) otras.push({ val: valQ(qPor(alto, Q(b - a, 2))), err: 'Base por altura entre 2 es un triángulo, y aquí la figura empieza en ' + qL(bajo) + ': es un trapecio.' + tail });
      }
      erroresDefinida(f, a, b, E, tail, otras);
      datos.a = a; datos.b = b;
      datos.claves = [claveD(f, a, b)];
      return armar(enun, valQ(E.R), { otras: otras, respaldo: respaldo }, { tema: 'El área', ask: ask, texto: false, pasos: pasos, datos: datos });
    }

    if (que === 'rect' || que === 'contra') {
      var lado, n, r, A, otro;
      for (i = 0; i < 80; i++) {
        var fm = azar(['recta', 'x2c', 'kx2']);
        if (fm === 'recta') f = polT([rint(0, 5), azar([1, 2, 3, -1])]);
        else if (fm === 'x2c') f = polT([rint(0, 3), 0, 1]);
        else f = polT([0, 0, azar([1, 2, 3])]);
        var ancho = nivel === 1 ? 1 : nivel === 2 ? azar([1, 1, 1, 2]) : azar([1, 2]);
        n = nivel === 1 ? azar([2, 3]) : ancho === 2 ? (nivel === 2 ? 2 : azar([2, 4])) : azar([2, 3, 4]);
        a = rint(0, nivel === 1 ? 2 : 1);
        b = a + n / ancho;
        if (b !== Math.round(b)) continue;
        lado = que === 'contra' ? azar(['izq', 'der']) : nivel === 1 ? azar(['izq', 'der']) : azar(['izq', 'der', 'der', 'medio']);
        r = rectangulos(f, a, b, n, lado);
        if (r.hs.some(function (h) { return h.n <= 0; }) || !positiva(f, a, b)) continue;
        E = evalua(f, a, b); A = E.R;
        if (!qBien(r.S) || !qBien(A) || qIgual(r.S, A) && que === 'contra') continue;
        if (nivel === 1 && r.S.d !== 1) continue;
        break;
      }
      if (!r || r.hs.some(function (h) { return h.n <= 0; })) return null;
      enun = curvaY(f) + ', de x' + IGUAL + num(a) + ' a x' + IGUAL + num(b) + ', con ' + n + ' rectángulos y la altura ' + LADOS[lado];
      otro = lado === 'izq' ? 'der' : 'izq';
      var r2 = rectangulos(f, a, b, n, otro);
      // n + 1 alturas: todos los puntos, de a hasta b, cada una por la base.
      var mas1 = Q(0);
      for (i = 0; i <= n; i++) mas1 = qSuma(mas1, valor(f, qSuma(Q(a), qPor(r.w, Q(i)))));
      mas1 = qPor(r.w, mas1);
      var menos1 = qResta(r.S, qPor(r.w, r.hs[r.hs.length - 1]));
      if (que === 'rect') {
        ask = 'La suma de los rectángulos';
        pasos = pasosRect(f, r, lado);
        tail = cola(pasos);
        otras.push({ val: valQ(r2.S), err: 'Ésa es con la altura ' + LADOS[otro] + '; aquí es ' + LADOS[lado] + '.' + tail });
        if (!(r.w.n === 1 && r.w.d === 1)) otras.push({ val: valQ(r.sumaH), err: 'Falta multiplicar por la base, ' + qL(r.w) + '.' + tail });
        otras.push({ val: valQ(mas1), err: 'Son ' + n + ' rectángulos: ' + n + ' alturas, no ' + (n + 1) + '.' + tail });
        otras.push({ val: valQ(A), err: 'Ésa es el área exacta, la integral. La suma de ' + n + ' rectángulos es una aproximación.' + tail });
        respaldo.push({ val: valQ(menos1), err: 'Falta un rectángulo: son ' + n + '.' + tail });
        correcta = valQ(r.S);
        datos.claves = [claveD(f, a, b), 'r|' + claveDe(f) + '|' + a + '|' + b + '|' + n + '|' + lado];
      } else {
        ask = 'La suma menos el área exacta';
        var dif = qResta(r.S, A);
        pasos = ['Suma: ' + qL(r.S) + '. Área: F(' + num(b) + ') ' + MIN + ' F(' + num(a) + ') = ' + qL(A) + '.',
          qL(r.S) + ' ' + MIN + ' ' + qP(A) + ' = ' + negritas(qL(dif)) + (dif.n > 0 ? ': se pasa.' : ': se queda corta.')];
        tail = cola(pasos);
        otras.push({ val: valQ(qNeg(dif)), err: 'Al revés: la suma menos el área.' + tail });
        otras.push({ val: valQ(r.S), err: 'Ésa es la suma; falta restarle el área.' + tail });
        otras.push({ val: valQ(A), err: 'Ésa es el área; falta la suma, y restar.' + tail });
        otras.push({ val: valQ(qResta(r2.S, A)), err: 'Ésa es con la altura ' + LADOS[otro] + '.' + tail });
        correcta = valQ(dif);
        datos.claves = [claveD(f, a, b), 'r|' + claveDe(f) + '|' + a + '|' + b + '|' + n + '|' + lado];
      }
      datos.a = a; datos.b = b; datos.n = n; datos.lado = lado;
      return armar(enun, correcta, { otras: otras, respaldo: respaldo }, { tema: 'El área', ask: ask, texto: false, pasos: pasos, datos: datos });
    }

    // abajo: la curva cruza el eje una vez en [a, b]; el área suma las dos partes en positivo.
    var raiz, I1, I2;
    for (i = 0; i < 80; i++) {
      if (coin(0.5)) {
        var mm = azar([1, 2, 3, -1, -2]); raiz = rint(-1, 3);
        f = polT([-mm * raiz, mm]);
        a = rint(raiz - 3, raiz - 1); b = rint(raiz + 1, raiz + 3);
      } else {
        var r1 = rint(-3, 2), r2b = r1 + rint(1, 4), sg = azar([1, -1]);
        f = polT([sg * r1 * r2b, -sg * (r1 + r2b), sg]);
        if (coin(0.5)) { raiz = r2b; a = rint(Math.max(r1, raiz - 3), raiz - 1); b = rint(raiz + 1, raiz + 2); }
        else { raiz = r1; a = rint(raiz - 2, raiz - 1); b = rint(raiz + 1, Math.min(r2b, raiz + 3)); }
      }
      if (Math.abs(a) > 4 || Math.abs(b) > 5) continue;
      I1 = evalua(f, a, raiz).R; I2 = evalua(f, raiz, b).R;
      if (!I1.n || !I2.n || (I1.n > 0) === (I2.n > 0)) continue;
      E = evalua(f, a, b);
      if (!qBien(I1) || !qBien(I2) || !qBien(E.Fa) || !qBien(E.Fb) || !E.R.n) continue;
      break;
    }
    if (!I1 || !I2 || !I1.n || !I2.n || (I1.n > 0) === (I2.n > 0) || !E.R.n) return null;
    ask = 'El área entre la curva y el eje';
    enun = curvaY(f) + ', de x' + IGUAL + num(a) + ' a x' + IGUAL + num(b);
    var area = qSuma(qAbs(I1), qAbs(I2)), pos = I1.n > 0 ? I1 : I2, neg = I1.n > 0 ? I2 : I1;
    pasos = ['Cruza el eje en x' + IGUAL + num(raiz) + ': se parte ahí. De ' + num(a) + ' a ' + num(raiz) + ' da ' + qL(I1) + '; de ' + num(raiz) + ' a ' + num(b) + ', ' + qL(I2) + '.',
      'El área: ' + qL(qAbs(I1)) + ' + ' + qL(qAbs(I2)) + ' = ' + negritas(qL(area)) + '.'];
    tail = cola(pasos);
    otras.push({ val: valQ(E.R), err: 'Ésa es la integral: la parte de abajo del eje resta. Para el área, se parte en el cruce.' + tail });
    otras.push({ val: valQ(qAbs(E.R)), err: 'Quitarle el signo al final no basta: la parte de abajo ya restó. Se parte en el cruce.' + tail });
    otras.push({ val: valQ(pos), err: 'Falta la parte de abajo del eje, que también es área.' + tail });
    otras.push({ val: valQ(qAbs(neg)), err: 'Falta la parte de arriba del eje.' + tail });
    datos.a = a; datos.b = b; datos.raiz = raiz;
    datos.claves = [claveD(f, a, b)];
    return armar(enun, valQ(area), { otras: otras, respaldo: respaldo }, { tema: 'El área', ask: ask, texto: false, pasos: pasos, datos: datos });
  }

  /* ================= int-conceptos: de concepto ================= */
  var INT = signo();
  var CONCEPTOS = [
    { id: 'antiderivada', nivel: 1, ask: 'Cómo se llama', enun: 'Una función F cuya derivada es f.',
      por: 'Si F\'(x) = f(x), F es ' + negritas('una antiderivada de f') + '.',
      bien: 'Una antiderivada de f', mal: [
        ['La derivada de f', 'Al revés: la derivada de F es f, así que F es una antiderivada de f.'],
        ['La constante de integración', 'La constante es la C que se suma; F es toda una función.'],
        ['La integral definida de f', 'La definida, con límites, da un número; F es una función.']] },
    { id: 'muchas', nivel: 1, ask: 'Por qué hay muchas antiderivadas', enun: 'x' + sup(2) + ' y x' + sup(2) + ' + 7 tienen la misma derivada, 2x.',
      por: negritas('La derivada de una constante es 0') + ': sumarle un número no cambia la derivada.',
      bien: 'La derivada de una constante es 0', mal: [
        ['El 7 se suma a la derivada', 'Si se sumara, la derivada sería 2x + 7; la de 7 es 0.'],
        ['Sólo x² es antiderivada de 2x', '(x² + 7)\' = 2x también: las dos lo son.'],
        ['Porque 2x tiene dos términos', '2x es un solo término. Lo que importa es que la derivada de 7 es 0.']] },
    { id: 'comprobar', nivel: 1, ask: 'Cómo se comprueba', enun: 'Ya integraste y tienes un resultado.',
      por: negritas('Derivando el resultado') + ': si no da lo de adentro, está mal.',
      bien: 'Derivando el resultado', mal: [
        ['Integrando otra vez', 'Integrar otra vez da otra función. Derivar debe regresarte lo de adentro.'],
        ['Sustituyendo x = 0', 'Con x = 0 sólo ves un valor. La comprobación es derivar.'],
        ['Quitándole la C', 'La C no comprueba nada: al derivar, la C da 0.']] },
    { id: 'ese', nivel: 1, ask: 'De dónde viene el signo de la integral', enun: 'El signo ' + INT + ' de la integral.',
      por: 'Es ' + negritas('una S alargada, de «suma»') + ': la de los rectángulos que se suman.',
      bien: 'Es una S alargada, de «suma»', mal: [
        ['Es una f de «función»', 'No: es una S, de «suma», la de los rectángulos.'],
        ['Es una d de «derivada»', 'No: la d va en el dx, al final. La ∫ es una S, de «suma».'],
        ['Es una flecha de regreso', 'Integrar sí es derivar al revés, pero la ∫ es una S, de «suma».']] },
    { id: 'dx', nivel: 1, ask: 'Qué dice el final de la integral', enun: 'El dx del final, en ' + junto(INT + '(t' + sup(2) + 'x + 3)' + NBSP + 'dx') + '.',
      por: 'Dice ' + negritas('que la variable es x') + ': con ella se integra, y t es un número fijo.',
      bien: 'Que la variable es x', mal: [
        ['Que se multiplica por d', 'dx no es d por x: dice con qué letra se integra.'],
        ['Que la variable es t', 'La variable es la del dx, x; t se queda como un número.'],
        ['Que hay que derivar', 'No se deriva: dx sólo dice con qué letra se integra.']] },
    { id: 'iguales', nivel: 1, ask: 'Cuánto vale', enun: 'Una integral definida con los dos límites iguales, de a hasta a.',
      por: 'F(a) ' + MIN + ' F(a) = ' + negritas('0') + ': de a hasta a no hay área.',
      bien: '0', mal: [
        ['F(a)', 'Es F(a) menos F(a): da 0.'],
        ['f(a)', 'Eso es lo de adentro en a. De a hasta a no hay área: 0.'],
        ['2F(a)', 'Es una resta, F(a) − F(a), no una suma.']] },
    { id: 'delgados', nivel: 1, ask: 'Qué pasa con la suma', enun: 'Bajo una curva positiva, los rectángulos se hacen cada vez más delgados.',
      por: 'Son más, pero más delgados: la suma ' + negritas('se acerca al área') + ', la integral definida.',
      bien: 'Se acerca al área bajo la curva', mal: [
        ['Crece sin parar', 'Hay más rectángulos, pero más delgados: la suma se acerca a un número.'],
        ['Se vuelve 0', 'Cada uno se adelgaza, pero son más: la suma no se va a 0.'],
        ['No cambia', 'Cambia: cada vez sobra o falta menos que antes.']] },
    { id: 'menos-uno', nivel: 2, ask: 'Por qué no sirve la fórmula de las potencias', enun: junto(INT + fr(1, 'x') + NBSP + 'dx') + IGUAL + junto(INT + 'x' + sup(MIN + '1') + NBSP + 'dx'),
      por: 'Con n = −1, el exponente nuevo es 0: ' + negritas('dividiría entre 0') + '. Da un logaritmo, que llega después.',
      bien: 'Dividiría entre 0', mal: [
        ['Porque x⁻¹ no es una potencia', 'Sí es potencia: 1/x = x⁻¹. El problema es que n + 1 = 0.'],
        ['Porque 1/x no tiene antiderivada', 'Sí tiene: es un logaritmo, que llega después.'],
        ['Porque el exponente nuevo es −2', 'Se suma 1: −1 + 1 = 0, no −2. Y entre 0 no se divide.']] },
    { id: 'numero', nivel: 2, ask: 'Qué da una integral con límites', enun: 'Una integral definida, de a hasta b, con a y b números.',
      por: 'F(b) ' + MIN + ' F(a) es ' + negritas('un número') + ': la C se cancela y la x ya se sustituyó.',
      bien: 'Un número', mal: [
        ['Una función más C', 'Ésa es la indefinida. Con límites, la C se cancela y queda un número.'],
        ['Una función sin C', 'Con límites se sustituye x: ya no queda función, queda un número.'],
        ['Una recta', 'No: F(b) − F(a) es un número.']] },
    { id: 'sin-c', nivel: 2, ask: 'Por qué la definida no lleva constante', enun: 'La integral definida, F(b) ' + MIN + ' F(a).',
      por: 'Al restar, (F(b) + C) ' + MIN + ' (F(a) + C), ' + negritas('la C se cancela') + '.',
      bien: 'La C se cancela al restar', mal: [
        ['Porque C siempre vale 0', 'C puede valer cualquier número; al restar, se cancela.'],
        ['Porque los límites son enteros', 'Con cualquier límite, la C se cancela al restar.'],
        ['Sí la lleva: F(b) − F(a) + C', 'En la definida no va C: se cancela, y el resultado es un número.']] },
    { id: 'teorema', nivel: 2, ask: 'Cómo se llama', enun: 'Calcular la integral de a hasta b como F(b) ' + MIN + ' F(a), con F una antiderivada.',
      por: 'Es ' + negritas('el teorema fundamental del cálculo') + ': junta la antiderivada con el área.',
      bien: 'El teorema fundamental del cálculo', mal: [
        ['La regla de la cadena', 'Ésa es para derivar una función de otra función, en La derivada.'],
        ['La constante de integración', 'Ésa es la C de la indefinida.'],
        ['El teorema de Pitágoras', 'Ése es de los lados de un triángulo rectángulo.']] },
    { id: 'continua', nivel: 2, ask: 'Es integrable', enun: 'Una función continua en [a, b], sin saltos ni huecos.',
      por: negritas('Sí, siempre') + ': toda función continua en [a, b] es integrable ahí.',
      bien: 'Sí, siempre', mal: [
        ['Sólo si es positiva', 'Puede ir abajo del eje y ser integrable: esa parte cuenta negativa.'],
        ['Sólo si es una recta', 'Toda continua lo es: parábolas, raíces y más.'],
        ['Sólo si es un polinomio', 'Toda continua lo es, no sólo los polinomios.']] },
    { id: 'abajo', nivel: 2, ask: 'Cómo cuenta en la integral', enun: 'La parte de la curva que va abajo del eje x.',
      por: 'Abajo del eje, la altura es negativa: esa parte ' + negritas('cuenta negativa') + ' y resta.',
      bien: 'Negativa: resta', mal: [
        ['Positiva, como el área', 'Para el área se toma positiva; en la integral, resta.'],
        ['No cuenta', 'Sí cuenta: resta. Por eso la integral puede salir menor que el área.'],
        ['Cuenta el doble', 'Cuenta negativa, una vez.']] },
    { id: 'voltea', nivel: 2, ask: 'Qué pasa al voltear los límites', enun: 'De la integral de a hasta b, a la de b hasta a.',
      por: 'F(a) ' + MIN + ' F(b) = ' + MIN + '(F(b) ' + MIN + ' F(a)): ' + negritas('cambia el signo') + '.',
      bien: 'Cambia el signo', mal: [
        ['No cambia', 'F(a) − F(b) es lo contrario de F(b) − F(a): cambia el signo.'],
        ['Da 0', 'Da 0 sólo con los dos límites iguales.'],
        ['Se vuelve el área', 'Voltear sólo cambia el signo.']] },
    { id: 'producto', nivel: 2, ask: 'Cómo se integra un producto', enun: junto(INT + '(x + 2)(x ' + MIN + ' 3)' + NBSP + 'dx'),
      por: negritas('Se desarrolla primero') + ': (x + 2)(x − 3) = x' + sup(2) + ' − x − 6, y luego término a término.',
      bien: 'Se desarrolla primero', mal: [
        ['Se integra cada factor y se multiplican', 'La integral de un producto no es el producto de las integrales: derívalo y no regresa.'],
        ['Se integra sólo el primer factor', 'Los dos factores cuentan: desarrolla y luego integra.'],
        ['No se puede integrar', 'Sí se puede: desarrollado, es un polinomio.']] },
    { id: 'positiva', nivel: 3, ask: 'Qué signo tiene la integral', enun: 'De a hasta b, con a menor que b, de una función que nunca es negativa en [a, b].',
      por: 'Si nunca va abajo del eje, no hay parte que reste: ' + negritas('no es negativa') + '.',
      bien: 'No es negativa', mal: [
        ['Siempre es negativa', 'Sin partes abajo del eje, nada resta.'],
        ['Puede salir negativa', 'Sólo restan las partes de abajo del eje, y aquí no hay.'],
        ['Siempre es 0', 'Es 0 si los límites son iguales o si la función es 0.']] },
    { id: 'rompe', nivel: 3, ask: 'Por qué la cuenta falla', enun: 'De ' + MIN + '1 a 1, F(b) ' + MIN + ' F(a) con 1/x' + sup(2) + ' da ' + MIN + '2, y 1/x' + sup(2) + ' es positiva.',
      por: negritas('1/x² se rompe en x = 0') + ', y 0 está entre ' + MIN + '1 y 1: ahí no se puede usar F(b) ' + MIN + ' F(a).',
      bien: '1/x² se rompe en x = 0', mal: [
        ['Hay que voltear los límites', 'Volteados, da 2, pero tampoco vale: la función se rompe en 0.'],
        ['Falta la C', 'En la definida la C se cancela. El problema es que 1/x² se rompe en 0.'],
        ['La integral de 1/x² es un logaritmo', 'El logaritmo es el de 1/x. La de 1/x² sí cabe en la fórmula: −1/x.']] },
    { id: 'area-integral', nivel: 3, ask: 'Son iguales el área y la integral', enun: 'Una curva que pasa abajo del eje entre a y b.',
      por: negritas('No') + ': en la integral, la parte de abajo resta; en el área, suma. Para el área se parte en el cruce.',
      bien: 'No: la parte de abajo resta en la integral', mal: [
        ['Sí, siempre', 'Sólo si la curva no baja del eje.'],
        ['No: la integral siempre es mayor', 'Al revés: la parte de abajo resta, y la integral queda menor.'],
        ['Sí, si se le quita el signo al final', 'Quitarle el signo al final no basta: la parte de abajo ya restó.']] }
  ];
  function armaConceptos(nivel) {
    var c = azar(CONCEPTOS.filter(function (x) { return x.nivel <= nivel; }));
    var pasos = [c.por], tail = cola(pasos);
    var otras = c.mal.map(function (m) { return { val: valTxt(m[0]), err: m[1] + tail }; });
    return armar(c.enun, valTxt(c.bien), { otras: otras }, { tema: 'La integral', ask: c.ask, texto: true, pasos: pasos, datos: { subtipo: 'concepto', id: c.id, claves: ['texto:' + c.id] } });
  }

  M.GENERADORES['int-antiderivada'] = sinRepetir(armaAntiderivada);
  M.GENERADORES['int-definida'] = sinRepetir(armaDefinida);
  M.GENERADORES['int-area'] = sinRepetir(armaArea);
  M.GENERADORES['int-conceptos'] = sinRepetir(armaConceptos);
})();
