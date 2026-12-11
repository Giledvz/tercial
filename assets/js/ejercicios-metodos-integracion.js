/*
 * ejercicios-metodos-integracion.js — generadores de la semana 29 (Matemáticas): los métodos de integración. La tabla
 * con el logaritmo, la exponencial, el seno y el coseno; el cambio de variable; la integración por partes; y, en el
 * nivel 3, la integral definida con su valor exacto. Para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Todo sale sin
 * calculadora: coeficientes enteros chicos y resultados exactos, con fracciones, ln, e y π; sin decimales. Cada
 * respuesta va simplificada y escrita como en la lección, con su + C. La fracción de un término que es sólo una
 * potencia va abajo de todo, como en La integral (x²/4, (x² + 1)⁴/8); la de un término con función va adelante
 * (⅓ sen(3x), ½ ln(x² + 4)); y la de un producto de una potencia de x por una función, abajo de la potencia
 * (x²/2 ln x). Los términos van de la potencia de x mayor a la menor y, con la misma potencia, sen, cos, la
 * exponencial y ln.
 *
 *   mi-tabla    la integral inmediata (nivel 1: c/x, c·eˣ, c sen x, c cos x o c sec² x, solos o con una potencia o un
 *               número; nivel 2: sumas de dos o tres, y fracciones que se reparten, como (3x² + 2)/x; nivel 3: aˣ,
 *               csc² x, sec x tan x y csc x cot x, y la definida con su valor exacto). Los errores: derivar en lugar
 *               de integrar; el signo del seno, del coseno o de la cotangente; tratar eˣ, sen x o sec² x como una
 *               potencia de x; meter el número al logaritmo; perder el número o dividir entre él; aˣ sin dividir
 *               entre ln a; repartir sólo el primer término; en la definida, restar al revés, olvidar F(a), sumar
 *               F(a), ln b − ln a como ln(b − a) y evaluar la función en lugar de su integral.
 *   mi-cambio   el cambio de variable (nivel 1: lo de adentro es ax + b, como e^(5x), cos(3x − 1), 2/(4x + 1) o
 *               (2x + 3)⁴; nivel 2: la derivada de adentro está afuera, salvo un número, como x(x² + 3)⁴,
 *               x²e^(x³), x sen(x²) o x/(x² + 4); nivel 3: con sen x, cos x, eˣ o ln x adentro, con un polinomio
 *               adentro, y la definida). Los errores: no ajustar el número; multiplicar por él en lugar de dividir;
 *               el signo del seno o del coseno; dividir entre todo el exponente; integrar factor por factor; no
 *               subir la potencia; no regresar a x; en la definida, además, dejar los límites de x con la u.
 *   mi-partes   por partes (nivel 1: x o mx + b por eˣ, sen x o cos x, y c ln x; nivel 2: e^(ax), sen(ax) y cos(ax),
 *               y xⁿ ln x; nivel 3: dos veces seguidas, como x²eˣ, x² sen x o (ln x)², y la definida). Los errores:
 *               el signo de uv − ∫v du; quedarse con uv; el producto de las integrales; el signo de v; v sin el
 *               1/a; derivar en lugar de integrar; en la segunda vuelta, su signo o no hacerla.
 *   mi-ideas    de concepto, con pocas versiones (no cuenta para el mínimo de variedad): con qué método sale, qué
 *               conviene derivar (la u), por qué 1/x va aparte, de qué regla de derivar sale cada método, cómo se
 *               comprueba, por qué ∫e^(x²) dx no sale con cambio de variable, qué pasa con el dx, regresar a x, el
 *               signo de uv − ∫v du, el área bajo 1/x de 1 a e y, en el nivel 3, el área bajo k/x (el puente a la
 *               física), elegir mal la u y por partes dos veces.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una correcta,
 * y cada falsa es un error real con su explicación. Cada val trae { k, h }: la clave para comparar y lo que se ve. Las
 * integrales indefinidas se comparan por su huella (la resta F(x) − F(0.35) en cinco puntos): dos respuestas que
 * difieren en una constante, como ln|3x| y ln|x|, valen lo mismo y nunca salen juntas. Las definidas, por su valor.
 * meta.datos guarda las claves del ejercicio. Ninguno repite un ejemplo de la lección (EN_LA_LECCION) ni un
 * ejercicio de la tarea (EN_LA_TAREA). En el nivel 2, el del reto, cada pregunta cabe en el reto: la pregunta y el
 * enunciado juntos, hasta 120 caracteres; cada opción, hasta 45; y los pasos, el «porque», hasta 170 (contadas las
 * fracciones en línea, con sus paréntesis).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NBSP = ' ';     // el signo no se separa de su término
  var IGUAL = NBSP + '=' + NBSP;
  var MAS_C = NBSP + '+' + NBSP + 'C';   // la C no se queda sola en otro renglón

  /* ---------- Azar ---------- */
  function rint(a, b) { if (a > b) { var t = a; a = b; b = t; } return a + Math.floor(Math.random() * (b - a + 1)); }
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
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  // Un coeficiente: ±1 de vez en cuando; si no, de 2 a m, con su signo al azar (o positivo).
  function coef(m, conSigno, pUno) {
    var v = coin(pUno === undefined ? 0.15 : pUno) ? 1 : rint(2, m);
    return conSigno && coin(0.35) ? -v : v;
  }

  /* ---------- Racionales ---------- */
  function Q(n, d) {
    d = d === undefined ? 1 : d;
    if (d < 0) { n = -n; d = -d; }
    var g = mcd(n, d);
    return { n: n / g, d: d / g };
  }
  var Q0 = Q(0), Q1 = Q(1);
  function qSuma(a, b) { return Q(a.n * b.d + b.n * a.d, a.d * b.d); }
  function qPor(a, b) { return Q(a.n * b.n, a.d * b.d); }
  function qNeg(a) { return Q(-a.n, a.d); }
  function qVal(a) { return a.n / a.d; }
  function aQ(c) { return typeof c === 'number' ? Q(c) : c; }

  /* ---------- Escritura ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  function nb(s) { return String(s).replace(/ /g, NBSP); }
  function sup(e) { return '<sup>' + nb(e) + '</sup>'; }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function sinEtiquetas(h) { return String(h).replace(/<[^>]+>/g, ''); }
  // ¿En un renglón, lo de arriba necesita paréntesis? Sí, si tiene varios términos o factores separados fuera de sus
  // paréntesis y sus barras: «3 ln|x|» → (3 ln|x|)/2; «(x² + 1)⁴» → (x² + 1)⁴/8.
  function arribaCompuesto(n) {
    var s = sinEtiquetas(n), antes;
    do { antes = s; s = s.replace(/\([^()]*\)|\|[^|]*\|/g, ''); } while (s !== antes);
    return /[\s +−·]/.test(s.trim());
  }
  function abajoSimple(d) { return /^(\d+|[a-zπ](<sup>[^<]*<\/sup>)?)$/.test(String(d)); }
  // En los pasos y en los errores, la fracción marca (mi-p) lo que en un renglón necesita paréntesis: en la tele, el
  // porqué del reto la pone en línea (metodos-integracion.css).
  function frP(n, d) {
    return '<span class="fr"><span class="fr__n' + (arribaCompuesto(n) ? ' mi-p' : '') + '">' + n + '</span>' +
      '<span class="fr__d' + (abajoSimple(d) ? '' : ' mi-p') + '">' + d + '</span></span>';
  }
  function negritas(s) { return '<b>' + s + '</b>'; }
  function junto(h) { return '<span class="expresion">' + h + '</span>'; }
  var INT = '<span class="int"><span class="int__signo">∫</span></span>';
  function signoDef(a, b) {
    return '<span class="int"><span class="int__signo">∫</span><span class="int__lim"><span class="int__b">' + b.h +
      '</span><span class="int__a">' + a.h + '</span></span></span>';
  }
  // La integral con lo de adentro y su dx, sin partirse en dos renglones.
  function integral(adentro, conParentesis, a, b) {
    var abre = (a ? signoDef(a, b) : INT) + (conParentesis ? '(' : ''), cierra = (conParentesis ? ')' : '') + NBSP + 'dx';
    var ps = pedazos(adentro);
    if (ps.length < 2) return junto(abre + adentro + cierra);
    return ps.map(function (p, i) { return junto((i ? '' : abre) + p + (i === ps.length - 1 ? cierra : '')); }).join(' ');
  }
  // En un celular, un ∫ largo no cabe en un renglón: se puede partir antes del + o el − de una suma, o entre los factores
  // de un producto, (x² − 3x + 5) | cos x, nunca a media expresión ni adentro de un paréntesis o una fracción. Cada
  // pedazo va en su span.expresion y entre ellos queda un espacio normal: el navegador sólo parte ahí si no cabe.
  function pedazos(h) {
    var out = [], ini = 0, tags = 0, par = 0;
    for (var i = 0; i < h.length; i++) {
      var c = h.charAt(i);
      if (c === '<') { tags += h.charAt(i + 1) === '/' ? -1 : 1; i = h.indexOf('>', i); continue; }
      if (tags) continue;
      if (c === '(') {
        if (!par && i > ini && h.charAt(i - 1) === ')') { out.push(h.slice(ini, i)); ini = i; }
        par++;
      } else if (c === ')') par--;
      else if (!par && i > ini && c === ' ' && (h.charAt(i + 1) === '+' || h.charAt(i + 1) === MIN) && h.charAt(i + 2) === ' ') {
        out.push(h.slice(ini, i)); ini = i + 1;
      } else if (!par && i > ini && c === NBSP && h.charAt(i - 1) === ')' && /[a-z]/.test(h.charAt(i + 1))) {
        out.push(h.slice(ini, i)); ini = i + 1;
      }
    }
    out.push(h.slice(ini));
    return out;
  }
  // «sen x», «cos(3x − 2)», «sec² x», «sen³ x».
  function ap(nombre, arg, pot) {
    var cab = nombre + (pot > 1 ? sup(pot) : '');
    return /^[a-z]$/.test(arg) ? cab + NBSP + arg : cab + '(' + nb(arg) + ')';
  }
  // Un polinomio en x, de mayor a menor potencia: c[g] es el coeficiente entero de xᵍ. «3x² − 5x + 1».
  function pol(c) {
    var out = '', primero = true;
    for (var g = c.length - 1; g >= 0; g--) {
      var k = c[g];
      if (!k) continue;
      var a = Math.abs(k);
      var t = g === 0 ? String(a) : (a === 1 ? '' : a) + 'x' + (g > 1 ? sup(g) : '');
      out += primero ? (k < 0 ? MIN : '') + t : (k < 0 ? ' ' + MIN + ' ' : ' + ') + t;
      primero = false;
    }
    return primero ? '0' : out;
  }
  // Cuánto mide en un renglón: las fracciones en línea, con sus paréntesis.
  function largo(h) {
    var s = String(h).replace(/<span class="fr"><span class="fr__n[^"]*">(.*?)<\/span><span class="fr__d[^"]*">(.*?)<\/span><\/span>/g, function (_, n, d) {
      return (arribaCompuesto(n) ? '(' + n + ')' : n) + '/' + (abajoSimple(d) ? d : '(' + d + ')');
    });
    return s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().length;
  }

  /* ---------- Claves ---------- */
  function grupo(s) {
    var p = plano(s), sin = p, antes;
    do { antes = sin; sin = sin.replace(/\([^()]*\)/g, ''); } while (sin !== antes);
    return /[+\-]/.test(sin.replace(/^-/, '')) ? '(' + p + ')' : p;
  }
  function plano(h) {
    var s = String(h), antes;
    do {
      antes = s;
      s = s.replace(/<sup>([^<>]*)<\/sup>/g, function (_, e) { var p = e.replace(/[\s ]+/g, ''); return '^' + (p.length > 1 ? '(' + p + ')' : p); });
    } while (s !== antes);
    s = s.replace(/<sub>([^<>]*)<\/sub>/g, '_$1')
      .replace(/<span class="fr"><span class="fr__n[^"]*">(.*?)<\/span><span class="fr__d[^"]*">(.*?)<\/span><\/span>/g, function (_, n, d) { return grupo(n) + '/' + grupo(d); });
    return s.replace(/<[^>]+>/g, '').replace(/[\s ]+/g, '').replace(/−/g, '-');
  }

  /* ---------- Lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve matematicas/metodos-integracion.html: la idea (∫cos x dx); las escenas (el área
     bajo 1/x de 1 a 2, a e y a 3; el arco de sen x de 0 a π, el de sen(2x) de 0 a π/2 y el de sen(3x) de 0 a π/3); la
     tabla (1/x, eˣ, sen x, cos x, sec² x, 2ˣ, csc² x, sec x tan x, csc x cot x y 4eˣ − 3/x), las definidas
     (∫ de 0 a π de sen x, ∫ de 1 a e de 1/x y el puente, ∫ de 2 a 6 de 3/x); el cambio de variable (2x(x² + 1)³,
     cos(3x), e^(5x), 2x/(x² + 1) y e^(x²), que no sale); por partes (xeˣ, x cos x, ln x y x²eˣ); la comparación
     (2x cos(x²)); y los dos ejemplos: x sen(x²) y x ln x.
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-metodos-integracion.html). Nace vacía.
     Cómo se arma la clave (las dos listas usan la misma). Se escribe lo de adentro de la integral (el integrando), sin
     el dx, tal como lo escribe la práctica, sin espacios, con el guion de teclado como signo menos y ^ para las
     potencias (entre paréntesis si el exponente tiene más de un carácter: «e^(5x)», «e^(x^2)», «sec^2x»):
       - una suma va con sus términos en este orden, se haya escrito como se haya escrito: las potencias de x de mayor a
         menor; luego c/x; luego sen, cos, sec², csc², sec·tan y csc·cot; luego eˣ, aˣ (de la base menor a la mayor) y
         al final el número solo: «-3/x+4e^x», «3x^2+2/x-5senx», «-2cosx+3·2^x+7»;
       - sin coeficientes 1 («senx», no «1senx»; pero «1/x»); un número por aˣ lleva su punto: «3·2^x»;
       - si la función no es x sola, va entre paréntesis: «cos(3x)», «sen(2x+1)», «sec^2(4x-1)», «ln(x^2+1)»;
       - un producto, factor por factor en este orden: el número, la potencia de x (o el polinomio entre paréntesis
         sin potencia, como «(2x+1)»), la exponencial, las funciones (sen, cos, sec, ln) y al final el paréntesis con
         potencia: «2x(x^2+1)^3», «6x^2(x^3-1)^2», «xe^(x^2)», «3x^2e^(x^3)», «xsen(x^2)», «(2x+1)e^x»,
         «e^(senx)cosx», «senxcos^3x», «e^x(e^x+2)^3», «(2x+3)(x^2+3x-1)^4», «x^2lnx», «(lnx)^2»;
       - un cociente, con su de arriba y su de abajo, cada uno entre paréntesis si tiene una suma o una resta afuera de
         sus paréntesis: «2x/(x^2+1)», «3/(2x+1)», «(lnx)^2/x», «e^x/(e^x+4)».
       'i|integrando'        la integral indefinida: 'i|2x(x^2+1)^3', 'i|-3/x+4e^x'.
       'd|integrando|a|b'    la definida de a a b, con a y b como los escribe la práctica: '0', '1', '-π/4', 'π/6',
                             'π/2', 'π', 'e', 'e^2', 'ln2': 'd|senx|0|π', 'd|3/x|2|6'.
     Una fracción que se reparte lleva también la clave ya repartida: «(3x^2+2)/x» lleva 'i|(3x^2+2)/x' y
     'i|3x+2/x'. La repartida conserva el orden de lo de arriba, no el de las sumas: «(5x+2)/x» lleva 'i|5+2/x'. Basta que una de las claves de un ejercicio esté en la lista para que no salga. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la idea
    'i|cosx',
    // las escenas
    'd|1/x|1|2', 'd|1/x|1|e', 'd|1/x|1|3', 'd|senx|0|π', 'd|sen(2x)|0|π/2', 'd|sen(3x)|0|π/3',
    // la tabla, sus definidas y el puente
    'i|1/x', 'i|e^x', 'i|senx', 'i|sec^2x', 'i|2^x', 'i|csc^2x', 'i|secxtanx', 'i|cscxcotx', 'i|-3/x+4e^x',
    'd|3/x|2|6',
    // el cambio de variable
    'i|2x(x^2+1)^3', 'i|cos(3x)', 'i|e^(5x)', 'i|2x/(x^2+1)', 'i|e^(x^2)',
    // por partes
    'i|xe^x', 'i|xcosx', 'i|lnx', 'i|x^2e^x',
    // la comparación
    'i|2xcos(x^2)',
    // ejemplo 1 y ejemplo 2
    'i|xsen(x^2)', 'i|xlnx'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-metodos-integracion.html): sus claves
    'i|6e^x', 'i|5cosx', 'i|4/x', 'i|3sec^2x', 'i|8senx', 'i|-7cosx', 'i|-5senx', 'i|-9/x', 'i|-2e^x', 'i|-4sec^2x',
    'i|cosx/2', 'i|1/3x', 'i|2e^x/5', 'i|5/2x', 'i|3senx/4', 'i|sec^2x/4', 'i|3x^2-4cosx', 'i|6/x+e^x', 'i|2x+senx',
    'i|cosx-4', 'i|3/x+2', 'i|senx+2cosx', 'i|3·5^x', 'i|x+2csc^2x', 'i|6x^2-secxtanx', 'i|4cscxcotx+3', 'i|2/x+10^x',
    'i|(5x+2)/x', 'i|5+2/x', 'i|(x^2-6)/x', 'i|x-6/x', 'i|(4x^3+5)/x', 'i|4x^2+5/x', 'i|(x+1)^2/x', 'i|(x^2+2x+1)/x',
    'i|x+2+1/x', 'i|e^(3x)', 'i|cos(8x)', 'i|sen(6x)', 'i|sec^2(5x)', 'i|e^(-5x)', 'i|1/(x+5)', 'i|(x+4)^6',
    'i|6e^(-2x)', 'i|10sen(5x)', 'i|1/(3x+2)', 'i|(2x-1)^3', 'i|4cos(2x+3)', 'i|4/(2x+7)', 'i|(5x+2)^4',
    'i|3sec^2(3x-1)', 'i|2sen(4x+1)', 'i|8(4x-3)^3', 'i|-6e^(3x-2)', 'i|3x^2(x^3+2)^4', 'i|2xe^(x^2+1)',
    'i|3x^2/(x^3-2)', 'i|4x^3e^(x^4)', 'i|5x^4cos(x^5)', 'i|x(x^2-3)^5', 'i|x^2cos(x^3)', 'i|x/(x^2+7)',
    'i|x^3(x^4+1)^2', 'i|xsen(3x^2)', 'i|x^3/(x^4+5)', 'i|(2x+1)(x^2+x)^3', 'i|(lnx)^3/x', 'i|3e^(cosx)senx',
    'i|e^x/(e^x+3)', 'i|cosx/(senx+2)', 'i|e^(2x)/(e^(2x)+1)', 'i|sec^2x(tanx+1)^3', 'i|xe^(4x)', 'i|xcos(5x)',
    'i|(6x+1)e^x', 'i|(x+8)cosx', 'i|xe^(-3x)', 'i|3xsen(6x)', 'i|x^4lnx', 'i|ln(2x)', 'i|(9x+2)cos(3x)',
    'i|(6x-1)sen(2x)', 'i|lnx/x^2', 'i|xe^(x/2)', 'i|(3x-2)e^(4x)', 'i|(x^2-2x)e^x', 'i|x^2e^(-2x)', 'i|x^2cos(2x)',
    'i|9x^2sen(3x)', 'i|x(lnx)^2', 'd|3cosx|π/6|π/2', 'd|2senx|0|π/3', 'd|3e^x|0|ln5', 'd|6sec^2x|0|π/4',
    'd|2x+e^x|0|1', 'd|cosx+3|0|π/2', 'd|senx+2|0|π', 'd|6x^2-2/x|1|e', 'd|sen(4x)|0|π/4', 'd|e^(-3x)|0|ln2',
    'd|1/(3x-2)|1|2', 'd|lnx/x|1|e', 'd|x^2/(x^3+1)|0|1', 'd|x(x^2+4)^2|0|1', 'd|xe^(-2x)|0|1', 'd|xsen(2x)|0|π/2',
    'd|(x+5)e^x|0|1', 'd|x^3lnx|1|e', 'i|x^3+e^x', 'i|x^4e^(x^5)', 'i|xe^(7x)', 'i|x^5lnx', 'i|(x^2+1)/x', 'i|x+1/x',
    'i|x^3/(x^4-2)', 'i|xcos(7x)', 'i|7^x', 'i|(x+2)^9', 'i|(2x-5)e^(-x)', 'i|(lnx)^5/x', 'i|5/x', 'i|4x^3cos(x^4)',
    'i|e^(4x)', 'i|3x^2/(x^3+27)', 'i|4x^3/(x^4+27)', 'i|x^7lnx', 'i|xe^(3x)', 'i|6senx', 'i|cos(5x)', 'i|8/x',
    'i|x^2(x^3+4)^5', 'i|2xsen(x^2+3)', 'i|xe^(5x)', 'i|xe^(6x)', 'i|6/x', 'd|6e^(2x)|0|ln3', 'd|2cosx|-π/2|π/2',
    'd|8cos(4x)|0|π/8', 'i|8cos(4x)', 'i|(2x+9)e^x', 'd|2xe^(-x^2)|0|1', 'd|xe^(-x)|0|1', 'd|2x/(x^2+3)|0|3'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }

  /* ---------- Números exactos ----------
     Una suma de átomos con coeficiente racional: '1', 'e1'…'e4' (las potencias de e), 'pi' y 'ln:m' (ln m, con m
     entero). Sirven para el valor de una integral definida. */
  function X0() { return {}; }
  // ln m, con m entero positivo, se guarda por sus primos: ln 12 = 2 ln 2 + ln 3. Así ln 10 − ln 2 da ln 5.
  function primos(m) { var r = {}, p = 2; while (m > 1) { while (m % p === 0) { r[p] = (r[p] || 0) + 1; m /= p; } p++; } return r; }
  function xLn(m, q) {
    var r = {}, f = primos(m);
    q = q ? aQ(q) : Q1;
    for (var p in f) { var v = qPor(q, Q(f[p])); if (v.n) r['ln:' + p] = v; }
    return r;
  }
  function xNum(q) { var r = {}; q = aQ(q); if (q.n) r['1'] = q; return r; }
  function xAtomo(a, q) { var r = {}; q = q ? aQ(q) : Q1; if (q.n) r[a] = q; return r; }
  function xSuma(a, b, s) {
    if (a === null || b === null) return null;
    var r = {}, k, f = Q(s === undefined ? 1 : s);
    for (k in a) r[k] = a[k];
    for (k in b) { var v = qSuma(r[k] || Q0, qPor(b[k], f)); if (v.n) r[k] = v; else delete r[k]; }
    return r;
  }
  function xEscala(a, q) {
    if (a === null) return null;
    var r = {};
    for (var k in a) { var v = qPor(a[k], aQ(q)); if (v.n) r[k] = v; }
    return r;
  }
  function atomoPor(p, q) {
    if (p === '1') return q;
    if (q === '1') return p;
    var ep = /^e(-?\d)$/.exec(p), eq = /^e(-?\d)$/.exec(q);
    if (ep && eq) { var s = +ep[1] + +eq[1]; return s === 0 ? '1' : Math.abs(s) <= 4 ? 'e' + s : null; }
    return null;
  }
  function xPor(a, b) {
    if (a === null || b === null) return null;
    var r = {};
    for (var i in a) for (var j in b) {
      var t = atomoPor(i, j);
      if (t === null) return null;
      var v = qSuma(r[t] || Q0, qPor(a[i], b[j]));
      if (v.n) r[t] = v; else delete r[t];
    }
    return r;
  }
  function xValor(a) {
    var s = 0;
    for (var k in a) {
      var q = qVal(a[k]);
      if (k === '1') s += q;
      else if (k === 'pi') s += q * Math.PI;
      else if (k.charAt(0) === 'e') s += q * Math.exp(+k.slice(1));
      else s += q * Math.log(+k.slice(3));
    }
    return s;
  }
  function xRacional(a) {
    if (a === null) return null;
    var ks = Object.keys(a);
    if (!ks.length) return Q0;
    return ks.length === 1 && ks[0] === '1' ? a['1'] : null;
  }
  function esCeroX(a) { return a !== null && !Object.keys(a).length; }
  function ordenAtomo(k) {
    if (/^e\d$/.test(k)) return 10 - (+k.slice(1));
    if (/^e-\d$/.test(k)) return 60 - (+k.slice(1));
    if (k === 'pi') return 20;
    if (k.slice(0, 3) === 'ln:') return 55;
    return 50;
  }
  function atomoH(k) {
    if (k === 'pi') return 'π';
    if (/^e-\d$/.test(k)) return 'e';
    if (k === 'e1') return 'e';
    if (/^e\d$/.test(k)) return 'e' + sup(k.slice(1));
    if (k.slice(0, 3) === 'ln:') return 'ln';
    return '';
  }
  // Cómo se ve: «e − 1», «2 ln 3», «π/2 − 1», «(e² + 1)/4» (todo sobre el mismo número), «−(e − 1)/2».
  // La parte de logaritmos, junta: k ln m, con m entero (o una fracción) que no es potencia de otro: «2 ln 2»,
  // «½ ln 10», «ln 6».
  function lnJunto(a) {
    var ks = Object.keys(a).filter(function (k) { return k.slice(0, 3) === 'ln:'; });
    if (!ks.length) return null;
    var D = 1;
    ks.forEach(function (k) { D = D * a[k].d / mcd(D, a[k].d); });
    var ns = ks.map(function (k) { return a[k].n * (D / a[k].d); }), g = 0;
    ns.forEach(function (n) { g = g ? mcd(g, n) : Math.abs(n); });
    var todosNeg = ns.every(function (n) { return n < 0; });
    var k = Q(todosNeg ? -g : g, D), arriba = 1, abajo = 1;
    ks.forEach(function (kk, i) { var e = ns[i] / (todosNeg ? -g : g), p = +kk.slice(3); if (e > 0) arriba *= Math.pow(p, e); else abajo *= Math.pow(p, -e); });
    return { k: k, arriba: arriba, abajo: abajo };
  }
  function xHtml(a, frf) {
    frf = frf || fr;
    var lnj = lnJunto(a), sinLn = {};
    for (var kk in a) if (kk.slice(0, 3) !== 'ln:') sinLn[kk] = a[kk];
    if (lnj) { sinLn['ln:*'] = lnj.k; a = sinLn; }
    var ks = Object.keys(a).sort(function (u, v) { return ordenAtomo(u) - ordenAtomo(v); });
    if (!ks.length) return '0';
    // Si el primero es negativo y hay uno positivo, el positivo va adelante: «13 − 8e», no «−8e + 13».
    var pos = ks.filter(function (k) { return a[k].n > 0; })[0];
    if (pos && a[ks[0]].n < 0) ks = [pos].concat(ks.filter(function (k) { return k !== pos; }));
    var conLn = ks.some(function (k) { return k.slice(0, 3) === 'ln:' || /^e-/.test(k); });
    var d0 = a[ks[0]].d;
    var comun = ks.length > 1 && d0 > 1 && !conLn && ks.every(function (k) { return a[k].d === d0; });
    if (comun) {
      var neg = a[ks[0]].n < 0;
      var arriba = ks.map(function (k, i) {
        var n = (neg ? -1 : 1) * a[k].n, m = Math.abs(n), at = atomoH(k);
        var t = at ? (m === 1 ? '' : m) + at : String(m);
        return i ? (n < 0 ? ' ' + MIN + ' ' : ' + ') + t : (n < 0 ? MIN : '') + t;
      }).join('');
      return (neg ? MIN : '') + frf(arriba, d0);
    }
    return ks.map(function (k, i) {
      var q = a[k], m = Math.abs(q.n), at = atomoH(k), t;
      if (!at) t = q.d === 1 ? String(m) : frf(m, q.d);
      else if (/^e-\d$/.test(k)) {
        var pe = -(+k.slice(1));
        t = frf(m, (q.d === 1 ? '' : q.d) + (pe === 1 ? 'e' : 'e' + sup(pe)));
      }
      else if (k === 'ln:*') {
        var mh = 'ln' + NBSP + (lnj.abajo === 1 ? lnj.arriba : frf(lnj.arriba, lnj.abajo));
        t = q.d === 1 ? (m === 1 ? '' : m + NBSP) + mh : frf(m, q.d) + NBSP + mh;
      }
      else t = q.d === 1 ? (m === 1 ? '' : m) + at : frf((m === 1 ? '' : m) + at, q.d);
      return i ? (q.n < 0 ? ' ' + MIN + ' ' : ' + ') + t : (q.n < 0 ? MIN : '') + t;
    }).join('');
  }
  // Entre paréntesis si es negativo o tiene varios términos: para restarlo en los pasos.
  function xParen(a, frf) {
    var h = xHtml(a, frf), llano = h.replace(/<span class="fr">.*?<\/span><\/span>/g, 'F');
    return /^−| [+−] /.test(llano) ? '(' + h + ')' : h;
  }

  /* ---------- Los límites de la definida ----------
     { h: cómo se ve, k: en la clave, v: su valor, t: 'int' (un entero n), 'e' (eᵖ), 'pi' (r·π) o 'ln' (ln m) }. */
  function LI(n) { return { h: num(n), k: String(n), v: n, t: 'int', n: n }; }
  function LE(p) { return { h: p === 1 ? 'e' : 'e' + sup(p), k: p === 1 ? 'e' : 'e^' + p, v: Math.exp(p), t: 'e', p: p }; }
  function LP(n, d) {
    var r = Q(n, d || 1), m = Math.abs(r.n);
    var h = !r.n ? '0' : (r.n < 0 ? MIN : '') + (m === 1 ? '' : m) + 'π' + (r.d === 1 ? '' : '/' + r.d);
    return { h: h, k: h.replace(MIN, '-'), v: Math.PI * r.n / r.d, t: 'pi', r: r };
  }
  function LL(m) { return { h: 'ln' + NBSP + m, k: 'ln' + m, v: Math.log(m), t: 'ln', m: m }; }
  // x en el límite, exacta.
  function xEn(L) {
    switch (L.t) {
      case 'int': return xNum(Q(L.n));
      case 'e': return xAtomo('e' + L.p);
      case 'pi': return xAtomo('pi', L.r);
      default: return xLn(L.m);
    }
  }
  // sen(qπ) y tan(qπ), si salen racionales (los múltiplos de π/6 sin raíz y los de π/4 de la tangente).
  function senPi(q) {
    var m = 2 * q.d, t = ((q.n % m) + m) % m, x = t / q.d;
    var tabla = [[0, Q0], [1 / 6, Q(1, 2)], [1 / 2, Q1], [5 / 6, Q(1, 2)], [1, Q0], [7 / 6, Q(-1, 2)], [3 / 2, Q(-1)], [11 / 6, Q(-1, 2)]];
    for (var i = 0; i < tabla.length; i++) if (Math.abs(x - tabla[i][0]) < 1e-9) return tabla[i][1];
    return null;
  }
  function tanPi(q) {
    var t = ((q.n % q.d) + q.d) % q.d, x = t / q.d;
    if (Math.abs(x) < 1e-9) return X0();
    if (Math.abs(x - 1 / 4) < 1e-9) return xNum(Q1);
    if (Math.abs(x - 3 / 4) < 1e-9) return xNum(Q(-1));
    return null;
  }
  function trigExacto(nombre, v) {
    if (v === null) return null;
    var ks = Object.keys(v), q;
    if (!ks.length) q = Q0;
    else if (ks.length === 1 && ks[0] === 'pi') q = v.pi;
    else return null;
    var s = senPi(q), c = senPi(qSuma(q, Q(1, 2)));
    if (nombre === 'sen') return s ? xNum(s) : null;
    if (nombre === 'cos') return c ? xNum(c) : null;
    if (nombre === 'tan') return tanPi(q);
    return null;
  }
  // ln de un número exacto: de un entero positivo, ln m; de eᵖ, p.
  function lnExacto(v) {
    if (v === null) return null;
    var q = xRacional(v);
    if (q) {
      var w = Math.abs(qVal(q));
      if (q.d !== 1 || w === 0) return null;
      return w === 1 ? X0() : xLn(w);
    }
    var ks = Object.keys(v);
    if (ks.length === 1 && /^e-?\d$/.test(ks[0]) && v[ks[0]].n === 1 && v[ks[0]].d === 1) return xNum(Q(+ks[0].slice(1)));
    return null;
  }
  // e elevado a un número exacto: a un entero de −4 a 4, o a k ln m (da mᵏ).
  function expExacto(v) {
    if (v === null) return null;
    var q = xRacional(v);
    if (q) {
      if (q.d !== 1 || Math.abs(q.n) > 4) return null;
      return q.n === 0 ? xNum(Q1) : xAtomo('e' + q.n);
    }
    var ks = Object.keys(v);
    if (ks.length && ks.every(function (k) { return k.slice(0, 3) === 'ln:' && v[k].d === 1; })) {
      var arriba = 1, abajo = 1;
      ks.forEach(function (k) { var e = v[k].n, p = +k.slice(3); if (e > 0) arriba *= Math.pow(p, e); else abajo *= Math.pow(p, -e); });
      return arriba <= 400 && abajo <= 400 ? xNum(Q(arriba, abajo)) : null;
    }
    return null;
  }

  /* ---------- Las funciones de adentro ----------
     { h: cómo se ve, f(x), ex(L): su valor exacto en un límite, x: si es x sola }. */
  var vX = { h: 'x', f: function (x) { return x; }, ex: xEn, x: true };
  function poli(c) {
    return {
      h: pol(c),
      f: function (x) { var s = 0; for (var g = c.length - 1; g >= 0; g--) s = s * x + (c[g] || 0); return s; },
      ex: function (L) {
        var v = xEn(L), r = X0(), p = xNum(Q1);
        for (var g = 0; g < c.length; g++) {
          if (g) p = xPor(p, v);
          if (!c[g]) continue;
          if (p === null) return null;
          r = xSuma(r, xEscala(p, Q(c[g])));
        }
        return r;
      },
      x: c.length === 2 && c[1] === 1 && !c[0]
    };
  }
  function lin(a, b) { return poli([b, a]); }
  function potX(m, b) { var c = []; for (var g = 0; g <= m; g++) c[g] = 0; c[m] = 1; c[0] = b || 0; return poli(c); }
  // sen x, cos x, eˣ, ln x como funciones de adentro.
  function fDe(nombre) {
    var f = { sen: Math.sin, cos: Math.cos, tan: Math.tan }[nombre];
    if (nombre === 'exp') return { h: 'e' + sup('x'), f: Math.exp, ex: function (L) { return expExacto(xEn(L)); } };
    if (nombre === 'ln') return { h: 'ln' + NBSP + 'x', f: Math.log, ex: function (L) { return lnExacto(xEn(L)); } };
    return { h: ap(nombre, 'x'), f: f, ex: function (L) { return trigExacto(nombre, xEn(L)); } };
  }
  // u + b, con u una de las de arriba: «eˣ + 4», «sen x + 3».
  function masB(u, b) {
    return {
      h: u.h + (b < 0 ? ' ' + MIN + ' ' + (-b) : ' + ' + b), f: function (x) { return u.f(x) + b; },
      ex: function (L) { return xSuma(u.ex(L), xNum(Q(b))); }
    };
  }

  /* ---------- Los cuerpos ----------
     Un término es su coeficiente racional por su cuerpo. El cuerpo: h (cómo se ve), f(x), ini (con qué empieza, para
     el espacio después del número: 'x', 'p' un paréntesis, 'e', 'f' una función con nombre, 'a' una potencia aˣ), pot
     (si es una potencia: su fracción va abajo de todo, x²/2) y ex(L), su valor exacto en un límite (o null). Un
     producto de una potencia de x por una función guarda aparte la potencia (xh) y lo demás (resto): su fracción va
     abajo de la potencia, x²/2 ln x. aˣ/ln a guarda arriba y abajo (fn, fd); c/x², lo de abajo (den). */
  function bX(n) {
    return {
      h: n === 1 ? 'x' : 'x' + sup(n), f: function (x) { return Math.pow(x, n); }, ini: 'x', pot: true,
      ex: function (L) { var v = xEn(L), r = v; for (var i = 1; i < n; i++) r = xPor(r, v); return r; }
    };
  }
  function bLn(u, abs) {
    return {
      h: abs ? 'ln|' + nb(u.h) + '|' : (u.x ? 'ln' + NBSP + 'x' : 'ln(' + nb(u.h) + ')'),
      f: function (x) { var v = u.f(x); return Math.log(abs ? Math.abs(v) : v); }, ini: 'f', pot: false,
      ex: function (L) { return lnExacto(u.ex(L)); }
    };
  }
  function bExp(u) {
    return { h: 'e' + sup(u.h), f: function (x) { return Math.exp(u.f(x)); }, ini: 'e', pot: false, ex: function (L) { return expExacto(u.ex(L)); } };
  }
  var TRIG = {
    sen: Math.sin, cos: Math.cos, tan: Math.tan,
    cot: function (t) { return 1 / Math.tan(t); }, sec: function (t) { return 1 / Math.cos(t); }, csc: function (t) { return 1 / Math.sin(t); }
  };
  function bTrig(nombre, u, p) {
    p = p || 1;
    return {
      h: ap(nombre, u.x ? 'x' : u.h, p), f: function (x) { return Math.pow(TRIG[nombre](u.f(x)), p); }, ini: 'f', pot: p > 1,
      ex: function (L) {
        var v = trigExacto(nombre, u.ex(L));
        if (v === null) return null;
        var r = v;
        for (var i = 1; i < p; i++) r = xPor(r, v);
        return r;
      }
    };
  }
  // La potencia de algo con varios términos o de una función con nombre: «(x² + 1)⁴», «(ln x)²».
  function bPot(u, n) {
    return {
      h: (/^[a-z]$/.test(u.h) ? u.h : '(' + nb(u.h) + ')') + sup(n), f: function (x) { return Math.pow(u.f(x), n); }, ini: /^[a-z]$/.test(u.h) ? 'x' : 'p', pot: true,
      ex: function (L) {
        var v = u.ex(L), r = xNum(Q1);
        for (var i = 0; i < n; i++) { r = xPor(r, v); if (r === null) return null; }
        return r;
      }
    };
  }
  // a·b: «xeˣ», «x sen x», «e^(sen x) cos x», «sen x cos³ x».
  function bPor(a, b) {
    var sep = (a.ini === 'f' || b.ini === 'f' || b.ini === 'a') ? NBSP : '';
    return { h: a.h + sep + b.h, f: function (x) { return a.f(x) * b.f(x); }, ini: a.ini, pot: false, ex: function (L) { return xPor(a.ex(L), b.ex(L)); } };
  }
  // xⁿ por una función.
  function bXPor(n, b) {
    if (!n) return b;
    var x = bX(n), sep = (b.ini === 'f' || b.ini === 'a') ? NBSP : '';
    return { h: x.h + sep + b.h, xh: x.h, resto: sep + b.h, f: function (t) { return x.f(t) * b.f(t); }, ini: 'x', pot: false, ex: function (L) { return xPor(x.ex(L), b.ex(L)); } };
  }
  // aˣ, y aˣ/ln a (la integral de aˣ).
  function bAx(a) {
    return {
      h: a + sup('x'), f: function (x) { return Math.pow(a, x); }, ini: 'a', pot: false,
      ex: function (L) { return L.t === 'int' && L.n >= 0 ? xNum(Q(Math.pow(a, L.n))) : null; }
    };
  }
  function bALn(a) {
    return { h: fr(a + sup('x'), 'ln' + NBSP + a), fn: a + sup('x'), fd: 'ln' + NBSP + a, f: function (x) { return Math.pow(a, x) / Math.log(a); }, ini: 'a', pot: true, ex: null };
  }
  // Una fracción con algo arriba que lleva x: «e^(x + 1)/(x + 1)».
  function bSobre(arriba, abajo, f, ini) { return { h: fr(arriba, abajo), fn: arriba, fd: abajo, f: f, ini: ini || 'e', pot: true, ex: null }; }
  // c/(algo): «1/x²», «1/(2x + 1)²».
  function bRecip(den, f, ex) { return { h: fr(1, den), den: den, f: f, ini: 'x', pot: true, ex: ex || null }; }
  // 1/x² en un límite: 1/n² o 1/e²ᵖ.
  function exRecip2(L) {
    if (L.t === 'e') return L.p <= 2 ? xAtomo('e' + (-2 * L.p)) : null;
    var v = xRacional(xEn(L));
    return v && v.n ? xNum(Q(v.d * v.d, v.n * v.n)) : null;
  }
  // Algo que se ve como potencia y no tiene valor exacto que haga falta: «x²(x² + 3)⁵».
  function bVer(h, f, ini) { return { h: h, f: f, ini: ini || 'x', pot: true, ex: null }; }

  /* ---------- Los términos y las sumas ---------- */
  function T(c, b) { return { c: aQ(c), b: b || null }; }
  function terminoH(t, frf) {
    var n = Math.abs(t.c.n), d = t.c.d, b = t.b;
    if (!b) return d === 1 ? String(n) : frf(n, d);
    var sep = b.ini === 'f' ? NBSP : b.ini === 'a' ? NBSP + '·' + NBSP : '';
    var lead = n === 1 ? '' : n + sep;
    if (b.den) return frf(n, (d === 1 ? '' : d) + b.den);
    if (b.fn) return frf(lead + b.fn, (d === 1 ? '' : d + (/^ln/.test(b.fd) ? NBSP : '')) + b.fd);
    if (d === 1) return lead + b.h;
    if (b.xh) return frf((n === 1 ? '' : n) + b.xh, d) + (b.resto.charAt(0) === NBSP ? '' : NBSP) + b.resto;
    if (b.pot) return frf(lead + b.h, d);
    return frf(n, d) + NBSP + b.h;
  }
  function vivos(ts) { return ts.filter(function (t) { return t && t.c.n; }); }
  function sumaH(ts, frf) {
    frf = frf || fr;
    ts = vivos(ts);
    if (!ts.length) return '0';
    return ts.map(function (t, i) {
      var h = terminoH(t, frf);
      return i ? (t.c.n < 0 ? ' ' + MIN + ' ' : ' + ') + h : (t.c.n < 0 ? MIN : '') + h;
    }).join('');
  }
  function sumaF(ts) {
    ts = vivos(ts);
    return function (x) { var s = 0; for (var i = 0; i < ts.length; i++) s += qVal(ts[i].c) * (ts[i].b ? ts[i].b.f(x) : 1); return s; };
  }
  function sumaX(ts, L) {
    ts = vivos(ts);
    var r = X0();
    for (var i = 0; i < ts.length; i++) {
      var v = ts[i].b ? (ts[i].b.ex ? ts[i].b.ex(L) : null) : xNum(Q1);
      if (v === null) return null;
      r = xSuma(r, xEscala(v, ts[i].c));
    }
    return r;
  }
  function escalaT(ts, q) { return vivos(ts).map(function (t) { return T(qPor(t.c, aQ(q)), t.b); }); }

  /* ---------- Respuestas: { k: clave para comparar, h: lo que se ve } ---------- */
  var MUESTRA = [0.35, 0.55, 0.8, 1.05, 1.3, 1.45];
  function huella(f) {
    var base = f(MUESTRA[0]);
    return MUESTRA.slice(1).map(function (p) { var v = f(p) - base; return isFinite(v) ? v.toFixed(6) : 'X'; }).join(',');
  }
  function valF(ts) { return { k: 'f:' + huella(sumaF(ts)), h: sumaH(ts) + MAS_C }; }
  function valSinC(ts) { return { k: 'sinC:' + huella(sumaF(ts)), h: sumaH(ts) }; }
  function valU(h) { return { k: 't:' + plano(h), h: h + MAS_C }; }
  function valX(x) { return { k: 'v:' + xValor(x).toFixed(9), h: xHtml(x) }; }
  function valTxt(s) { return { k: 'x:' + s, h: s }; }

  /* ---------- Ensamble ---------- */
  // Una opción se lee de cabeza: ningún número pasa de LIMITE (los exponentes no cuentan).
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
    var opciones = [{ val: correcta, ok: true }].concat(elegidas.map(function (c) { return { val: c.val, ok: false, err: c.err }; }));
    meta.pasos = meta.pasos.filter(Boolean);
    return { enunciado: enunciado, correcta: correcta, opciones: barajar(opciones), meta: meta };
  }
  // En el nivel 2, el del reto: la pregunta y el enunciado, hasta 120 caracteres; cada opción, hasta 45; los pasos,
  // hasta 170.
  function cabeEnElReto(e) {
    if (largo(e.meta.ask) + 1 + largo(e.enunciado) > 120) return false;
    for (var i = 0; i < e.opciones.length; i++) if (largo(e.opciones[i].val.h) > 45) return false;
    return largo(e.meta.pasos.join(' ')) <= 170;
  }
  // Reintenta hasta tener cuatro opciones y un ejercicio que no esté resuelto en la lección ni en la tarea.
  function sinRepetir(arma) {
    return function (nivel) {
      nivel = nivel || 1;
      var e = null, ultimo = null;
      for (var i = 0; i < 400; i++) {
        e = arma(nivel);
        if (!e) continue;
        ultimo = e;
        if (e.meta.datos.claves.some(yaResuelto)) continue;
        if (nivel === 2 && !cabeEnElReto(e)) continue;
        return e;
      }
      return ultimo;
    };
  }
  // Sin las negritas: los pasos dentro de la explicación de un error.
  function cola(pasos) { return ' ' + pasos.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }
  // El ejercicio, ya con sus opciones. Cada error: { val, err }.
  function ejercicio(o) {
    var tail = cola(o.pasos);
    var pon = function (c) { return c && c.val ? { val: c.val, err: c.err + tail } : null; };
    var datos = o.datos || {};
    datos.claves = o.claves;
    return armar(o.enunciado, o.correcta, {
      fijas: (o.fijas || []).map(pon), otras: (o.otras || []).map(pon), respaldo: (o.respaldo || []).map(pon)
    }, { tema: o.tema, ask: o.ask, texto: false, pasos: o.pasos, datos: datos });
  }
  // Los errores de una integral definida que valen para todas: restar al revés, olvidar F(a) y sumarla.
  function erroresDefinida(F, a, b, extra) {
    var Fa = sumaX(F, a), Fb = sumaX(F, b);
    var e = [];
    if (Fa === null || Fb === null) return e;
    var V = xSuma(Fb, Fa, -1);
    e.push({ val: valX(xEscala(V, -1)), err: 'Al revés: es F(b) ' + MIN + ' F(a), el límite de arriba menos el de abajo.' });
    if (!esCeroX(Fa)) {
      e.push({ val: valX(Fb), err: 'Falta restar F(' + a.h + '): en el límite de abajo, la antiderivada vale ' + xHtml(Fa, frP) + ', no 0.' });
      e.push({ val: valX(xSuma(Fb, Fa)), err: 'F(a) se resta, no se suma: la definida es F(b) ' + MIN + ' F(a).' });
    }
    return e.concat(extra || []);
  }
  // Los pasos de la definida: una antiderivada y F(b) − F(a).
  function pasosDefinida(F, a, b) {
    var Fa = sumaX(F, a), Fb = sumaX(F, b), V = xSuma(Fb, Fa, -1);
    var medio = xHtml(Fb, frP) + ' ' + MIN + ' ' + xParen(Fa, frP), fin = xHtml(V, frP);
    return [
      'Una antiderivada: ' + junto('F(x)' + IGUAL + sumaH(F, frP)) + '.',
      junto('F(' + b.h + ') ' + MIN + ' F(' + a.h + ')' + (medio === fin ? '' : IGUAL + medio) + IGUAL + negritas(fin)) + '.'
    ];
  }
  // El error de una definida que viene de una antiderivada equivocada.
  function errDef(Fmal, a, b, err) {
    var A = sumaX(Fmal, a), B = sumaX(Fmal, b);
    return A === null || B === null ? null : { val: valX(xSuma(B, A, -1)), err: err };
  }
  function errDefX(x, err) { return x === null ? null : { val: valX(x), err: err }; }

  /* ================= La tabla =================
     Un renglón: { id, c } con c entero (y n para una potencia, a para aˣ). Para cada uno, cómo se ve en el integrando,
     su clave, su valor, su integral y sus errores de verdad. */
  var ORDEN_FILA = { pot: 0, inv: 10, sen: 20, cos: 21, sec2: 22, csc2: 23, sectan: 24, csccot: 25, exp: 30, ax: 31, cte: 40 };
  function ordenFila(r) { return ORDEN_FILA[r.id] + (r.id === 'pot' ? -r.n / 10 : r.id === 'ax' ? r.a / 100 : 0); }
  var X1 = bX(1);
  var SEN = bTrig('sen', vX), COS = bTrig('cos', vX), TAN = bTrig('tan', vX), COT = bTrig('cot', vX),
    SECB = bTrig('sec', vX), CSCB = bTrig('csc', vX), EXP = bExp(vX), LNABS = bLn(vX, true), LNX = bLn(vX, false);
  var NOMBRE_CUERPO = {
    sen: 'sen' + NBSP + 'x', cos: 'cos' + NBSP + 'x', sec2: 'sec' + sup(2) + NBSP + 'x', csc2: 'csc' + sup(2) + NBSP + 'x',
    sectan: 'sec' + NBSP + 'x' + NBSP + 'tan' + NBSP + 'x', csccot: 'csc' + NBSP + 'x' + NBSP + 'cot' + NBSP + 'x',
    exp: 'e' + sup('x')
  };
  var CLAVE_CUERPO = { sen: 'senx', cos: 'cosx', sec2: 'sec^2x', csc2: 'csc^2x', sectan: 'secxtanx', csccot: 'cscxcotx', exp: 'e^x' };
  function filaVer(r) {
    var a = Math.abs(r.c), uno = a === 1;
    switch (r.id) {
      case 'inv': return fr(a, 'x');
      case 'exp': return (uno ? '' : a) + NOMBRE_CUERPO.exp;
      case 'ax': return (uno ? '' : a + NBSP + '·' + NBSP) + r.a + sup('x');
      case 'pot': return (uno ? '' : a) + (r.n === 1 ? 'x' : 'x' + sup(r.n));
      case 'cte': return String(a);
      default: return (uno ? '' : a + NBSP) + NOMBRE_CUERPO[r.id];
    }
  }
  function filaClave(r) {
    var a = Math.abs(r.c), uno = a === 1;
    switch (r.id) {
      case 'inv': return a + '/x';
      case 'ax': return (uno ? '' : a + '·') + r.a + '^x';
      case 'pot': return (uno ? '' : a) + (r.n === 1 ? 'x' : 'x^' + r.n);
      case 'cte': return String(a);
      default: return (uno ? '' : a) + CLAVE_CUERPO[r.id];
    }
  }
  function filaF(r) {
    switch (r.id) {
      case 'inv': return function (x) { return 1 / x; };
      case 'exp': return Math.exp;
      case 'sen': return Math.sin;
      case 'cos': return Math.cos;
      case 'sec2': return function (x) { return 1 / Math.pow(Math.cos(x), 2); };
      case 'csc2': return function (x) { return 1 / Math.pow(Math.sin(x), 2); };
      case 'sectan': return function (x) { return Math.tan(x) / Math.cos(x); };
      case 'csccot': return function (x) { return 1 / (Math.sin(x) * Math.tan(x)); };
      case 'ax': return function (x) { return Math.pow(r.a, x); };
      case 'pot': return function (x) { return Math.pow(x, r.n); };
      default: return function () { return 1; };
    }
  }
  // Su integral, como lista de términos.
  function filaInt(r) {
    var c = r.c;
    switch (r.id) {
      case 'inv': return [T(c, LNABS)];
      case 'exp': return [T(c, EXP)];
      case 'sen': return [T(-c, COS)];
      case 'cos': return [T(c, SEN)];
      case 'sec2': return [T(c, TAN)];
      case 'csc2': return [T(-c, COT)];
      case 'sectan': return [T(c, SECB)];
      case 'csccot': return [T(-c, CSCB)];
      case 'ax': return [T(c, bALn(r.a))];
      case 'pot': return [T(Q(c, r.n + 1), bX(r.n + 1))];
      default: return [T(c, X1)];
    }
  }
  // Los términos del integrando como cuerpos (para evaluar la función en los límites).
  function filaCuerpo(r) {
    switch (r.id) {
      case 'inv': return [T(r.c, bRecipX())];
      case 'exp': return [T(r.c, EXP)];
      case 'sen': return [T(r.c, SEN)];
      case 'cos': return [T(r.c, COS)];
      case 'sec2': return [T(r.c, bTrig('sec', vX, 2))];
      case 'pot': return [T(r.c, bX(r.n))];
      case 'cte': return [T(r.c)];
      default: return null;
    }
  }
  function bRecipX() {
    return { h: fr(1, 'x'), den: 'x', f: function (x) { return 1 / x; }, ini: 'x', pot: true, ex: function (L) {
      var v = xRacional(xEn(L));
      if (L.t === 'e') return xAtomo('e' + (-L.p));
      return v && v.n ? xNum(Q(v.d, v.n)) : null;
    } };
  }
  // La regla de la tabla que usa el renglón, para los pasos: «∫sen x dx = −cos x».
  function filaRegla(r) {
    var dx = NBSP + 'dx' + IGUAL;
    switch (r.id) {
      case 'inv': return junto(INT + frP(1, 'x') + dx + 'ln|x|');
      case 'exp': return junto(INT + 'e' + sup('x') + dx + 'e' + sup('x'));
      case 'sen': return junto(INT + NOMBRE_CUERPO.sen + dx + MIN + 'cos' + NBSP + 'x');
      case 'cos': return junto(INT + NOMBRE_CUERPO.cos + dx + 'sen' + NBSP + 'x');
      case 'sec2': return junto(INT + NOMBRE_CUERPO.sec2 + dx + 'tan' + NBSP + 'x');
      case 'csc2': return junto(INT + NOMBRE_CUERPO.csc2 + dx + MIN + 'cot' + NBSP + 'x');
      case 'sectan': return junto(INT + NOMBRE_CUERPO.sectan + dx + 'sec' + NBSP + 'x');
      case 'csccot': return junto(INT + NOMBRE_CUERPO.csccot + dx + MIN + 'csc' + NBSP + 'x');
      case 'ax': return junto(INT + r.a + sup('x') + dx + frP(r.a + sup('x'), 'ln' + NBSP + r.a));
      case 'pot': return junto(INT + (r.n === 1 ? 'x' : 'x' + sup(r.n)) + dx + frP('x' + sup(r.n + 1), r.n + 1));
      default: return junto(INT + Math.abs(r.c) + dx + Math.abs(r.c) + 'x');
    }
  }
  // Los errores de un renglón: cada uno, los términos que ocupan su lugar y la explicación.
  function filaErrores(r, nivel) {
    var c = r.c, a = Math.abs(c), s = c < 0 ? -1 : 1, e = [];
    function o(ts, err) { e.push({ ts: ts, err: err }); }
    var perdido = 'El número sale de la integral, pero se queda multiplicando: ' + junto(INT + filaVer(r) + NBSP + 'dx') + ' es ' + a + ' veces la de la tabla.';
    var divide = 'El número de afuera multiplica; no se divide entre él. Sólo se divide cuando va adentro, como en ' + junto('cos(' + a + 'x)') + '.';
    switch (r.id) {
      case 'inv':
        o([T(-c, bRecip('x' + sup(2), function (x) { return 1 / (x * x); }, exRecip2))], 'Eso es derivar: ' + junto('(' + frP(1, 'x') + ')\'' + IGUAL + MIN + frP(1, 'x' + sup(2))) + '. Para integrar va la fila nueva: ' + filaRegla(r) + '.');
        if (a > 1) o([T(s, bLn(lin(a, 0), true))], 'El número multiplica afuera del logaritmo: ' + a + ' ln|x|. La derivada de ln|' + a + 'x| es ' + junto(frP(1, 'x')) + ', no ' + junto(frP(a, 'x')) + '.');
        o([T(2 * c, bRecip('x' + sup(2), function (x) { return 1 / (x * x); }, exRecip2))], 'No se integra el de abajo: ' + junto(frP(1, 'x')) + ' es x' + sup(MIN + '1') + ', el caso n' + IGUAL + MIN + '1, y su integral es ln|x|.');
        break;
      case 'exp':
        o([T(c, bSobre('e' + sup('x + 1'), 'x + 1', function (x) { return Math.exp(x + 1) / (x + 1); }, 'e'))], 'e' + sup('x') + ' no es una potencia de x: la x está arriba. Como (e' + sup('x') + ')\'' + IGUAL + 'e' + sup('x') + ', su integral es e' + sup('x') + '.');
        o([T(c, bXPor(1, EXP))], 'e' + sup('x') + ' no es un número fijo: cambia con x, así que su integral no lleva otra x. Es e' + sup('x') + ', porque (e' + sup('x') + ')\'' + IGUAL + 'e' + sup('x') + '.');
        break;
      case 'sen':
        o([T(c, COS)], 'Falta el menos: (cos x)\'' + IGUAL + MIN + 'sen x, así que ' + filaRegla(r) + '.');
        o([T(Q(c, 2), bTrig('sen', vX, 2))], 'sen x no es una potencia de x: la regla de las potencias no sirve aquí. ' + filaRegla(r) + '.');
        break;
      case 'cos':
        o([T(-c, SEN)], 'Sobra el menos: (sen x)\'' + IGUAL + 'cos x. El menos es de la derivada del coseno.');
        o([T(Q(c, 2), bTrig('cos', vX, 2))], 'cos x no es una potencia de x: la regla de las potencias no sirve aquí. ' + filaRegla(r) + '.');
        break;
      case 'sec2':
        o([T(Q(c, 3), bTrig('sec', vX, 3))], 'sec' + sup(2) + ' x no es una potencia de x: el ' + sup(2) + ' es de la secante. Como (tan x)\'' + IGUAL + 'sec' + sup(2) + ' x, ' + filaRegla(r) + '.');
        o([T(2 * c, bPor(bTrig('sec', vX, 2), TAN))], 'Eso es derivar sec' + sup(2) + ' x. Para integrar, busca la función cuya derivada es sec' + sup(2) + ' x: tan x.');
        o([T(-c, TAN)], 'No lleva menos: (tan x)\'' + IGUAL + 'sec' + sup(2) + ' x.');
        break;
      case 'csc2':
        o([T(c, COT)], 'Falta el menos: (cot x)\'' + IGUAL + MIN + 'csc' + sup(2) + ' x, así que ' + filaRegla(r) + '.');
        o([T(Q(c, 3), bTrig('csc', vX, 3))], 'csc' + sup(2) + ' x no es una potencia de x: el ' + sup(2) + ' es de la cosecante. ' + filaRegla(r) + '.');
        o([T(c, TAN)], 'tan x es la integral de sec' + sup(2) + ' x. La de csc' + sup(2) + ' x es ' + MIN + 'cot x.');
        break;
      case 'sectan':
        o([T(-c, SECB)], 'No lleva menos: (sec x)\'' + IGUAL + 'sec x tan x.');
        o([T(c, TAN)], 'tan x es la integral de sec' + sup(2) + ' x. La de sec x tan x es sec x, porque (sec x)\'' + IGUAL + 'sec x tan x.');
        break;
      case 'csccot':
        o([T(c, CSCB)], 'Falta el menos: (csc x)\'' + IGUAL + MIN + 'csc x cot x, así que ' + filaRegla(r) + '.');
        o([T(-c, COT)], MIN + 'cot x es la integral de csc' + sup(2) + ' x. La de csc x cot x es ' + MIN + 'csc x.');
        break;
      case 'ax':
        o([T(c, bPor(bAx(r.a), { h: 'ln' + NBSP + r.a, f: function () { return Math.log(r.a); }, ini: 'f', ex: null }))], 'Eso es derivar: (' + r.a + sup('x') + ')\'' + IGUAL + r.a + sup('x') + ' ln ' + r.a + '. Al integrar se divide entre ln ' + r.a + '.');
        o([T(c, bAx(r.a))], 'Sólo e' + sup('x') + ' se queda igual. Con otra base se divide entre su logaritmo: ' + filaRegla(r) + '.');
        o([T(c, bSobre(r.a + sup('x + 1'), 'x + 1', function (x) { return Math.pow(r.a, x + 1) / (x + 1); }, 'a'))], r.a + sup('x') + ' no es una potencia de x: la x está arriba. ' + filaRegla(r) + '.');
        break;
      case 'pot':
        o([T(c, bX(r.n + 1))], 'Al subir el exponente a ' + (r.n + 1) + ' también se divide entre ' + (r.n + 1) + ': ' + filaRegla(r) + '.');
        if (r.n > 1) o([T(c * r.n, bX(r.n - 1))], 'Eso es derivar ' + filaVer(r) + ': el exponente baja. Para integrar, sube.');
        if (r.n > 1) o([T(Q(c, r.n), bX(r.n + 1))], 'Se divide entre el exponente nuevo, ' + (r.n + 1) + ', no entre ' + r.n + '.');
        break;
      default:
        o([T(c)], 'La integral de un número k es kx: (' + a + 'x)\'' + IGUAL + a + '. Sin la x, su derivada sería 0.');
        break;
    }
    if (a > 1 && r.id !== 'pot' && r.id !== 'cte') {
      var F = filaInt(r);
      o(F.map(function (t) { return T(Q(t.c.n < 0 ? -1 : 1, 1), t.b); }), perdido);
      if (nivel > 1 || r.id !== 'inv') o(F.map(function (t) { return T(Q(t.c.n < 0 ? -1 : 1, a), t.b); }), divide);
    }
    return e;
  }
  function filasVer(rs) {
    return rs.map(function (r, i) { var h = filaVer(r); return i ? (r.c < 0 ? ' ' + MIN + ' ' : ' + ') + h : (r.c < 0 ? MIN : '') + h; }).join('');
  }
  function filasClave(rs) { return rs.map(function (r, i) { var k = filaClave(r); return r.c < 0 ? '-' + k : (i ? '+' + k : k); }).join(''); }
  function filasF(rs) { var fs = rs.map(function (r) { return { f: filaF(r), c: r.c }; }); return function (x) { var s = 0; fs.forEach(function (p) { s += p.c * p.f(x); }); return s; }; }
  function filasInt(rs) { var ts = []; rs.forEach(function (r) { ts = ts.concat(filaInt(r)); }); return ts; }
  function ordenaFilas(rs) { return rs.slice().sort(function (a, b) { return ordenFila(a) - ordenFila(b); }); }

  // Un renglón nuevo al azar, que no esté ya en la lista.
  var BASICAS = ['inv', 'exp', 'sen', 'cos', 'sec2'], DE_NIVEL3 = ['csc2', 'sectan', 'csccot', 'ax'];
  function filaNueva(ids, usados, m, conSigno) {
    var libres = ids.filter(function (id) { return usados.indexOf(id) === -1; });
    if (!libres.length) return null;
    var r = { id: azar(libres), c: coef(m, conSigno) };
    if (r.id === 'ax') r.a = azar([2, 3, 5, 10]);
    return r;
  }
  function filaPot(conSigno) {
    var n = rint(1, 3), k = rint(1, 4), c = coin(0.6) ? k * (n + 1) : rint(1, 7);
    return { id: 'pot', n: n, c: conSigno && coin(0.3) ? -c : c };
  }
  function filaCte(conSigno) { var c = rint(1, 9); return { id: 'cte', c: conSigno && coin(0.35) ? -c : c }; }

  function armaTabla(nivel) {
    if (nivel === 3 && coin(0.4)) return tablaDefinida();
    var rs = [], usados = [], reparte = null;
    function pon(r) { if (r) { rs.push(r); usados.push(r.id); } }
    if (nivel === 1) {
      pon(filaNueva(BASICAS, usados, 9, true));
      if (coin(0.5)) pon(sorteo([[filaPot(true), 2], [filaCte(true), 2], [filaNueva(BASICAS, usados, 9, true), 3]]));
    } else if (nivel === 2) {
      if (coin(0.3)) {
        // Una fracción que se reparte: (p·xⁿ + q)/x = p·xⁿ⁻¹ + q/x.
        var n = rint(1, 3), p = coef(6, false, 0.2), q = coef(9, true, 0.1);
        reparte = { n: n, p: p, q: q };
        pon(n === 1 ? { id: 'cte', c: p } : { id: 'pot', n: n - 1, c: p });
        pon({ id: 'inv', c: q });
      } else {
        pon(filaNueva(BASICAS, usados, 9, true));
        pon(filaNueva(BASICAS, usados, 9, true));
        if (coin(0.45)) pon(sorteo([[filaPot(true), 2], [filaCte(true), 1], [filaNueva(BASICAS, usados, 9, true), 2]]));
      }
    } else {
      pon(filaNueva(DE_NIVEL3, usados, 7, true));
      if (coin(0.7)) pon(sorteo([[filaNueva(DE_NIVEL3, usados, 7, true), 2], [filaNueva(BASICAS, usados, 7, true), 3], [filaPot(true), 1], [filaCte(true), 1]]));
      if (coin(0.3)) pon(sorteo([[filaNueva(BASICAS, usados, 7, true), 2], [filaCte(true), 1]]));
    }
    // La fracción que se reparte conserva el orden de lo de arriba: (x + 3)/x = 1 + 3/x, y queda x + 3 ln|x| + C.
    if (!reparte) rs = ordenaFilas(rs);
    var F = filasInt(rs);
    var correcta = valF(F);
    var claves = ['i|' + filasClave(rs)], enun, pasos = [];
    if (reparte) {
      var arriba = pol(function () { var c = []; for (var g = 0; g <= reparte.n; g++) c[g] = 0; c[reparte.n] = reparte.p; c[0] = reparte.q; return c; }());
      enun = integral(fr(arriba, 'x'), false);
      claves.unshift('i|' + plano(fr(arriba, 'x')));
      pasos.push('Reparte: ' + junto(frP(arriba, 'x') + IGUAL + filasVer(rs).replace(/<span class="fr"><span class="fr__n">(.*?)<\/span><span class="fr__d">(.*?)<\/span><\/span>/g, function (_, n, d) { return frP(n, d); })) + '.');
    } else {
      enun = integral(filasVer(rs), rs.length > 1 || rs[0].c < 0);
    }
    pasos.push((rs.length > 1 && !reparte ? 'Término a término, con la tabla: ' : 'Con la tabla: ') + rs.map(filaRegla).join('; ') + '.');
    if (!reparte && rs.some(function (r) { return Math.abs(r.c) !== 1 && r.id !== 'cte'; })) pasos.push('Cada número sale de la integral y multiplica.');
    pasos.push('Queda ' + negritas(sumaH(F, frP) + MAS_C) + '.');
    // Los errores: uno a la vez, en un renglón; los demás, bien.
    var otras = [];
    rs.forEach(function (r, i) {
      filaErrores(r, nivel).forEach(function (er) {
        var ts = [];
        rs.forEach(function (r2, j) { ts = ts.concat(j === i ? er.ts : filaInt(r2)); });
        otras.push({ val: valF(ts), err: er.err });
      });
    });
    if (reparte) {
      var mal = reparte.n === 1 ? [T(reparte.p + reparte.q, X1)] : [T(Q(reparte.p, reparte.n), bX(reparte.n)), T(reparte.q, X1)];
      otras.push({ val: valF(mal), err: 'Se reparte todo lo de arriba entre x, término por término: el ' + num(reparte.q) + ' también queda entre x, ' + junto(frP(num(reparte.q), 'x')) + ', y su integral lleva logaritmo.' });
    }
    return ejercicio({
      tema: 'La tabla', ask: 'Integra', enunciado: enun, correcta: correcta, otras: otras,
      respaldo: [{ val: valSinC(F), err: 'Falta la constante de integración,\u00a0+\u00a0C.' }],
      pasos: pasos, claves: claves, datos: { subtipo: reparte ? 'reparte' : 'tabla-' + rs.length }
    });
  }

  // La definida con los renglones de la tabla.
  function tablaDefinida() {
    var tipo = sorteo([['inv', 3], ['exp', 3], ['trig', 4]]), rs = [], a, b, lim;
    if (tipo === 'inv') {
      lim = azar([[1, 2], [1, 3], [1, 5], [2, 4], [2, 6], [3, 6], [2, 10], [3, 9], [4, 8], [5, 10], [3, 15], [4, 12], [5, 15], [1, 'e'], [1, 'e2'], ['e', 'e2']]);
      a = lim[0] === 'e' ? LE(1) : LI(lim[0]);
      b = lim[1] === 'e' ? LE(1) : lim[1] === 'e2' ? LE(2) : LI(lim[1]);
      rs.push({ id: 'inv', c: coef(6, true, 0.3) });
      if (coin(0.35)) rs.push(filaCte(true));
    } else if (tipo === 'exp') {
      lim = azar([[0, 1], [0, 2], [1, 2], [0, 'l2'], [0, 'l3'], [0, 'l5'], [0, 'l6']]);
      a = LI(lim[0]);
      b = typeof lim[1] === 'number' ? LI(lim[1]) : LL(+lim[1].slice(1));
      rs.push({ id: 'exp', c: coef(6, true, 0.3) });
      if (coin(0.35)) rs.push(b.t === 'int' ? sorteo([[filaCte(true), 1], [{ id: 'pot', n: 1, c: 2 * rint(1, 3) }, 1]]) : filaCte(true));
    } else {
      var t = sorteo([['sen', 3], ['cos', 3], ['sencos', 2], ['sec2', 1]]);
      var puntos = { sen: [[0, 1], [1, 3], [1, 2], [2, 3], [1, 1]], cos: [[0, 1], [1, 6], [1, 2], [5, 6], [1, 1]], sencos: [[0, 1], [1, 2], [1, 1]], sec2: [[-1, 4], [0, 1], [1, 4]] }[t];
      var i = rint(0, puntos.length - 2), j = rint(i + 1, puntos.length - 1);
      a = LP(puntos[i][0], puntos[i][1]);
      b = LP(puntos[j][0], puntos[j][1]);
      if (t === 'sencos') { rs.push({ id: 'sen', c: coef(5, true, 0.3) }); rs.push({ id: 'cos', c: coef(5, true, 0.3) }); }
      else rs.push({ id: t, c: coef(6, true, 0.3) });
      if (coin(0.3) && t !== 'sec2') rs.push(filaCte(true));
    }
    rs = ordenaFilas(rs);
    var F = filasInt(rs), Fa = sumaX(F, a), Fb = sumaX(F, b);
    if (Fa === null || Fb === null) return null;
    var V = xSuma(Fb, Fa, -1);
    if (esCeroX(V)) return null;
    var pasos = pasosDefinida(F, a, b);
    var otras = erroresDefinida(F, a, b);
    // Una antiderivada equivocada en un renglón.
    rs.forEach(function (r, i) {
      filaErrores(r, 3).forEach(function (er) {
        var ts = [];
        rs.forEach(function (r2, j) { ts = ts.concat(j === i ? er.ts : filaInt(r2)); });
        otras.push(errDef(ts, a, b, er.err));
      });
    });
    // Evaluar la función en lugar de su integral.
    var f = [];
    rs.forEach(function (r) { var cu = filaCuerpo(r); f = cu ? f.concat(cu) : f; });
    otras.push(errDef(f, a, b, 'Ahí se evaluó la función de adentro. Primero se integra, y luego se resta F(b) ' + MIN + ' F(a) con la antiderivada.'));
    if (tipo === 'inv' && a.t === 'int' && a.n === 1) {
      var r1 = rs.filter(function (r) { return r.id === 'inv'; })[0];
      otras.push(errDefX(xSuma(V, xNum(Q(r1.c)), -1), 'ln 1 vale 0, no 1: como e' + sup('0') + IGUAL + '1, el logaritmo de 1 es 0.'));
    }
    if (tipo === 'inv' && a.t === 'int' && b.t === 'int' && b.n - a.n > 1) {
      var r0 = rs.filter(function (r) { return r.id === 'inv'; })[0];
      var mal = xLn(b.n - a.n, r0.c);
      var resto = rs.filter(function (r) { return r.id !== 'inv'; });
      if (resto.length) mal = xSuma(mal, xEscala(xNum(Q(b.n - a.n)), resto[0].c));
      otras.push(errDefX(mal, 'ln ' + b.n + ' ' + MIN + ' ln ' + a.n + ' no es ln(' + b.n + ' ' + MIN + ' ' + a.n + '): la resta de logaritmos es el logaritmo del cociente, ln(' + b.n + '/' + a.n + ').'));
    }
    return ejercicio({
      tema: 'La integral definida', ask: 'El valor exacto', enunciado: integral(filasVer(rs), rs.length > 1 || rs[0].c < 0, a, b),
      correcta: valX(V), otras: otras.filter(Boolean), pasos: pasos,
      claves: ['d|' + filasClave(rs) + '|' + a.k + '|' + b.k], datos: { subtipo: 'definida-' + tipo }
    });
  }

  /* ================= El cambio de variable ================= */
  // El número que va adelante de un integrando: «3», «», «−» (en la clave, «3», «», «-»).
  function adelante(c, sep) { var a = Math.abs(c); return (c < 0 ? MIN : '') + (a === 1 ? '' : a + (sep || '')); }
  function adelanteK(c) { var a = Math.abs(c); return (c < 0 ? '-' : '') + (a === 1 ? '' : a); }
  // «dx», «−dx», «3 dx», «−2 dx»: lo que acompaña a du cuando u = ax + b.
  function duDx(a) { return (a === 1 ? '' : a === -1 ? MIN : num(a) + NBSP) + 'dx'; }
  function pasoU(u, du, ajuste) {
    return junto('u' + IGUAL + u) + ', ' + junto('du' + IGUAL + du) + (ajuste ? ': ' + junto(ajuste) : '') + '.';
  }
  function sinRegreso(ts, u) {
    // La respuesta con u: la misma función de afuera, con u en lugar de lo de adentro.
    return valU(sumaH(ts.map(function (t) { return T(t.c, t.bu); })));
  }

  // Lo de adentro es ax + b: ∫c·f(ax + b) dx = (c/a)·F(ax + b).
  function cambioLineal(nivel) {
    var f = sorteo([['exp', 3], ['sen', 2], ['cos', 2], ['sec2', 1], ['inv', 2], ['pot', 2]]);
    var a = rint(2, 6), b = (f === 'inv' || f === 'pot' || coin(0.55)) ? (coin() ? 1 : -1) * rint(1, 5) : 0;
    if (nivel === 2 && f === 'exp' && coin(0.4)) a = -rint(1, 3);
    if (a < 0) b = 0;
    var n = f === 'pot' ? rint(2, nivel === 1 ? 4 : 5) : 0;
    var c = coin(0.45) ? a * (coin(0.7) ? 1 : rint(2, 3)) : coef(5, false, 0.4);
    if (a < 0) c = Math.abs(c);
    if (f === 'inv' && Math.abs(c) === 1 && coin()) c = rint(2, 6);
    if (nivel === 1 && coin(0.25)) c = -c;
    var u = lin(a, b), uh = u.h, ac = Math.abs(a);
    var paren = c < 0;
    var ver, clave, cuerpo, F, d = f === 'pot' ? a * (n + 1) : a;
    var uSola = U_SOLA;
    var cu = { exp: bExp(u), sen: bTrig('sen', u), cos: bTrig('cos', u), sec2: bTrig('sec', u, 2), inv: bLn(u, true), pot: bPot(u, n + 1) };
    var regla = { exp: 'e' + sup('u'), sen: MIN + 'cos' + NBSP + 'u', cos: 'sen' + NBSP + 'u', sec2: 'tan' + NBSP + 'u', inv: 'ln|u|', pot: frP('u' + sup(n + 1), n + 1) }[f];
    switch (f) {
      case 'exp': ver = adelante(c) + 'e' + sup(uh); clave = adelanteK(c) + 'e^(' + plano(uh) + ')'; F = [T(Q(c, a), cu.exp)]; break;
      case 'sen': ver = adelante(c, NBSP) + ap('sen', uh); clave = adelanteK(c) + 'sen(' + plano(uh) + ')'; F = [T(Q(-c, a), bTrig('cos', u))]; break;
      case 'cos': ver = adelante(c, NBSP) + ap('cos', uh); clave = adelanteK(c) + 'cos(' + plano(uh) + ')'; F = [T(Q(c, a), cu.sen)]; break;
      case 'sec2': ver = adelante(c, NBSP) + ap('sec', uh, 2); clave = adelanteK(c) + 'sec^2(' + plano(uh) + ')'; F = [T(Q(c, a), bTrig('tan', u))]; break;
      case 'inv': ver = (c < 0 ? MIN : '') + fr(Math.abs(c), uh); clave = (c < 0 ? '-' : '') + Math.abs(c) + '/(' + plano(uh) + ')'; F = [T(Q(c, a), cu.inv)]; break;
      default: ver = adelante(c) + '(' + nb(uh) + ')' + sup(n); clave = adelanteK(c) + '(' + plano(uh) + ')^' + n; F = [T(Q(c, d), cu.pot)];
    }
    var correcta = valF(F);
    var dxAjuste = ac === 1 ? (a < 0 ? 'dx' + IGUAL + MIN + 'du' : '') : 'dx' + IGUAL + (a < 0 ? MIN : '') + frP('du', ac);
    var pasos = [
      pasoU(uh, duDx(a), dxAjuste),
      'Con la tabla, ' + junto(INT + (f === 'pot' ? 'u' + sup(n) : f === 'inv' ? frP(1, 'u') : { exp: 'e' + sup('u'), sen: 'sen' + NBSP + 'u', cos: 'cos' + NBSP + 'u', sec2: 'sec' + sup(2) + NBSP + 'u' }[f]) + NBSP + 'du' + IGUAL + regla) + '. Regresa a x: ' + negritas(sumaH(F, frP) + MAS_C) + '.'
    ];
    var otras = [], ajuste = a === -1
      ? 'Falta el signo: ' + junto('du' + IGUAL + MIN + 'dx') + ', así que ' + junto('dx' + IGUAL + MIN + 'du') + ' y todo cambia de signo.'
      : 'Falta ajustar el número: ' + junto('du' + IGUAL + duDx(a)) + ', así que dx es du entre ' + num(a) + ', y todo se divide entre ' + num(a) + '.';
    var mult = 'Al revés: ' + junto('du' + IGUAL + duDx(a)) + ' da dx' + IGUAL + 'du entre ' + num(a) + '. Se divide entre ' + num(a) + ', no se multiplica.';
    function con(q, b2) { return [T(q, b2 || F[0].b)]; }
    var k0 = f === 'pot' ? Q(c, n + 1) : Q(c);
    otras.push({ val: valF(con(k0)), err: ajuste });
    otras.push({ val: valF(con(qPor(k0, Q(a)))), err: mult });
    if (f === 'sen') otras.push({ val: valF(con(Q(c, a), cu.cos)), err: 'Falta el menos: (cos u)\'' + IGUAL + MIN + 'sen u · u\', así que la integral del seno es ' + MIN + 'cos.' });
    if (f === 'cos') otras.push({ val: valF(con(Q(-c, a), cu.sen)), err: 'Sobra el menos: la integral del coseno es el seno, sin menos.' });
    if (f === 'sec2') otras.push({ val: valF(con(Q(c, 3 * a), bTrig('sec', u, 3))), err: 'sec' + sup(2) + ' no es una potencia de x: la integral de sec' + sup(2) + ' u es tan u.' });
    if (f === 'exp') {
      otras.push({ val: valF([T(c, bSobre('e' + sup(uh), uh, function (x) { return Math.exp(u.f(x)) / u.f(x); }, 'e'))]), err: 'Se divide entre ' + num(a) + ', el número que acompaña a la x, no entre todo el exponente: la derivada de ' + junto(uh) + ' es ' + num(a) + '.' });
    }
    if (f === 'pot') {
      otras.push({ val: valF(con(Q(c, a), cu.pot)), err: 'Al integrar u' + sup(n) + ', el exponente sube a ' + (n + 1) + ' y también se divide entre ' + (n + 1) + '.' });
      otras.push({ val: valF([T(c * n * a, bPot(u, n - 1))]), err: 'Eso es derivar: el exponente bajó. Para integrar, sube.' });
    }
    if (f === 'inv') {
      otras.push({ val: valF([T(-c * a, bRecip('(' + nb(uh) + ')' + sup(2), function (x) { return 1 / Math.pow(u.f(x), 2); }))]), err: 'Eso es derivar. La integral de ' + junto(frP(1, 'u')) + ' es ln|u|.' });
    }
    // Sin regresar a x.
    var Fu = F.map(function (t) {
      var bu = { exp: bExp(uSola), sen: bTrig('sen', uSola), cos: bTrig('cos', uSola), sec2: bTrig('tan', uSola), inv: bLn(uSola, true), pot: bPot(uSola, n + 1) }[f];
      if (f === 'sen') bu = bTrig('cos', uSola);
      return { c: t.c, bu: bu };
    });
    otras.push({ val: sinRegreso(Fu), err: 'Falta regresar a x: la respuesta va con x. Donde dice u, va ' + junto(uh) + '.' });
    return ejercicio({
      tema: 'El cambio de variable', ask: 'Integra con cambio de variable', enunciado: integral(ver, paren), correcta: correcta,
      otras: otras, respaldo: [{ val: valSinC(F), err: 'Falta la constante de integración,\u00a0+\u00a0C.' }],
      pasos: pasos, claves: ['i|' + clave], datos: { subtipo: 'lineal-' + f }
    });
  }

  // Cómo se ajusta el número: con du = m·(…) dx, lo de afuera, c·(…) dx, es (c/m) du. «6x dx = 3 du», «x dx = du/2».
  function qH(q) { var a = Math.abs(q.n); return (q.n < 0 ? MIN : '') + (q.d === 1 ? String(a) : frP(a, q.d)); }
  function ajusteH(afuera, c, m) {
    var q = Q(c, m), du;
    if (q.d === 1) du = (q.n === 1 ? '' : q.n + NBSP) + 'du';
    else du = frP(q.n === 1 ? 'du' : q.n + NBSP + 'du', q.d);
    return junto(afuera + NBSP + 'dx' + IGUAL + du);
  }
  // Los dos errores del número: con lo de afuera justo (c múltiplo de m), contar el m dos veces o dividir de más;
  // si no, no ajustar o multiplicar.
  function erroresNumero(k, afuera, c, m) {
    if (c % m === 0) {
      return [
        { q: qPor(k, Q(m)), err: 'El ' + m + ' de ' + junto(afuera) + ' ya está en du: ' + ajusteH(afuera, c, m) + '. No se cuenta otra vez.' },
        { q: qPor(k, Q(1, m)), err: 'Se dividió de más: ' + ajusteH(afuera, c, m) + ', sin nada que ajustar.' }
      ];
    }
    return [
      { q: qPor(k, Q(m)), err: 'Falta ajustar el número: ' + ajusteH(afuera, c, m) + '. Todo va por ' + qH(Q(c, m)) + '.' },
      { q: qPor(k, Q(m * m)), err: 'Al revés: ' + ajusteH(afuera, c, m) + '. Se divide entre ' + m + ', no se multiplica.' }
    ];
  }
  var U_SOLA = { h: 'u', f: function (x) { return x; }, ex: xEn };

  // La derivada de adentro está afuera, salvo un número: c·x^(m−1)·f(xᵐ + b).
  function cambioInterna(nivel) {
    var f = sorteo([['pot', 3], ['exp', 2], ['sen', 1], ['cos', 1], ['inv', 2]]);
    var m = coin(0.65) ? 2 : 3;
    var b = f === 'pot' || f === 'inv' ? (coin(0.75) ? 1 : -1) * rint(1, 9) : (coin(0.7) ? 0 : (coin() ? 1 : -1) * rint(1, 4));
    if (f === 'inv' && m === 2) b = rint(1, 9);
    var n = f === 'pot' ? rint(2, nivel === 3 ? 6 : 5) : 0;
    var c = coin(0.5) ? m * rint(1, 2) : rint(1, 5);
    var u = potX(m, b), uh = u.h, abs = !(f === 'inv' && m === 2);
    var xa = m === 2 ? 'x' : 'x' + sup(2), xaK = m === 2 ? 'x' : 'x^2';
    var afuera = (c === 1 ? '' : c) + xa, cK = (c === 1 ? '' : c) + xaK;
    var du = m + xa + NBSP + 'dx';
    var cuerpo = { pot: bPot(u, n + 1), exp: bExp(u), sen: bTrig('cos', u), cos: bTrig('sen', u), inv: bLn(u, abs) }[f];
    var cuerpoU = { pot: bPot(U_SOLA, n + 1), exp: bExp(U_SOLA), sen: bTrig('cos', U_SOLA), cos: bTrig('sen', U_SOLA), inv: bLn(U_SOLA, true) }[f];
    var ver, clave, k, enU;
    switch (f) {
      case 'pot':
        ver = afuera + '(' + nb(uh) + ')' + sup(n); clave = cK + '(' + plano(uh) + ')^' + n; k = Q(c, m * (n + 1));
        enU = INT + 'u' + sup(n) + NBSP + 'du' + IGUAL + frP('u' + sup(n + 1), n + 1);
        break;
      case 'exp':
        ver = afuera + 'e' + sup(uh); clave = cK + 'e^(' + plano(uh) + ')'; k = Q(c, m);
        enU = INT + 'e' + sup('u') + NBSP + 'du' + IGUAL + 'e' + sup('u');
        break;
      case 'sen':
        ver = afuera + NBSP + ap('sen', uh); clave = cK + 'sen(' + plano(uh) + ')'; k = Q(-c, m);
        enU = INT + 'sen' + NBSP + 'u' + NBSP + 'du' + IGUAL + MIN + 'cos' + NBSP + 'u';
        break;
      case 'cos':
        ver = afuera + NBSP + ap('cos', uh); clave = cK + 'cos(' + plano(uh) + ')'; k = Q(c, m);
        enU = INT + 'cos' + NBSP + 'u' + NBSP + 'du' + IGUAL + 'sen' + NBSP + 'u';
        break;
      default:
        ver = fr(afuera, uh); clave = plano(ver); k = Q(c, m);
        enU = INT + frP('du', 'u') + IGUAL + 'ln|u|';
    }
    var F = [T(k, cuerpo)];
    var pasos = [
      pasoU(uh, du, c === m ? '' : ajusteH(afuera, c, m).replace(/^<span class="expresion">|<\/span>$/g, '')),
      junto(enU) + '. Regresa a x: ' + negritas(sumaH(F, frP) + MAS_C) + '.'
    ];
    var otras = erroresNumero(k, afuera, c, m).map(function (e) { return { val: valF([T(e.q, cuerpo)]), err: e.err }; });
    var factores = 'No se integra factor por factor: la integral de un producto no es el producto de las integrales. Con ' +
      junto('u' + IGUAL + uh) + ', lo de afuera es parte de du.';
    var porX = function (b2, q) {
      return [T(q, b2.pot ? bVer('x' + sup(m) + b2.h, function (x) { return Math.pow(x, m) * b2.f(x); }, 'x') : bXPor(m, b2))];
    };
    if (f === 'pot') {
      otras.push({ val: valF(porX(cuerpo, k)), err: factores });
      otras.push({ val: valF([T(Q(c, m), cuerpo)]), err: 'Al integrar u' + sup(n) + ', el exponente sube a ' + (n + 1) + ' y también se divide entre ' + (n + 1) + '.' });
    }
    if (f === 'exp') otras.push({ val: valF(porX(cuerpo, k)), err: factores });
    if (f === 'sen') {
      otras.push({ val: valF([T(qNeg(k), cuerpo)]), err: 'Falta el menos: la integral de sen u es ' + MIN + 'cos u.' });
      otras.push({ val: valF(porX(cuerpo, k)), err: factores });
    }
    if (f === 'cos') {
      otras.push({ val: valF([T(qNeg(k), cuerpo)]), err: 'Sobra el menos: la integral de cos u es sen u.' });
      otras.push({ val: valF(porX(cuerpo, k)), err: factores });
    }
    if (f === 'inv') otras.push({ val: valF([T(k, bXPor(m - 1, cuerpo))]), err: 'La ' + xa + ' de arriba es parte de du: no se queda afuera del logaritmo.' });
    otras.push({ val: valU(sumaH([T(k, cuerpoU)])), err: 'Falta regresar a x: donde dice u, va ' + junto(uh) + '.' });
    return ejercicio({
      tema: 'El cambio de variable', ask: 'Integra con cambio de variable', enunciado: integral(ver, false), correcta: valF(F),
      otras: otras, respaldo: [{ val: valSinC(F), err: 'Falta la constante de integración,\u00a0+\u00a0C.' }],
      pasos: pasos, claves: ['i|' + clave], datos: { subtipo: 'interna-' + f + m }
    });
  }

  // Nivel 3: con sen x, cos x, tan x, eˣ o ln x adentro, o con un polinomio adentro.
  function cambioOtras() {
    var t = sorteo([['expsen', 2], ['expcos', 1], ['potsen', 2], ['potcos', 2], ['exptan', 1], ['potexp', 2], ['lnexp', 1], ['potln', 2], ['polpot', 2], ['polinv', 2]]);
    var c = coin(0.6) ? 1 : rint(2, 5), cA = c === 1 ? '' : String(c), n = rint(2, 4);
    var u, uh, ver, clave, F, Fu, du, enU, ajuste = '', otras = [];
    switch (t) {
      case 'expsen':
        u = fDe('sen'); uh = u.h; ver = cA + 'e' + sup(uh) + NBSP + 'cos' + NBSP + 'x'; clave = cA + 'e^(senx)cosx';
        du = 'cos' + NBSP + 'x' + NBSP + 'dx'; F = [T(c, bExp(u))]; Fu = [T(c, bExp(U_SOLA))];
        enU = INT + 'e' + sup('u') + NBSP + 'du' + IGUAL + 'e' + sup('u');
        otras.push({ val: valF([T(-c, bExp(u))]), err: 'Sin menos: (sen x)\'' + IGUAL + 'cos x, que es justo lo de afuera.' });
        otras.push({ val: valF([T(c, bPor(bExp(u), SEN))]), err: 'No se integra factor por factor: cos x dx es du, y queda ' + junto(INT + 'e' + sup('u') + NBSP + 'du') + '.' });
        otras.push({ val: valF([T(c, bExp(fDe('cos')))]), err: 'Lo de arriba no cambia: con u' + IGUAL + 'sen x, al regresar queda e' + sup('sen x') + '.' });
        break;
      case 'expcos':
        u = fDe('cos'); uh = u.h; ver = cA + 'e' + sup(uh) + NBSP + 'sen' + NBSP + 'x'; clave = cA + 'e^(cosx)senx';
        du = MIN + 'sen' + NBSP + 'x' + NBSP + 'dx'; F = [T(-c, bExp(u))]; Fu = [T(-c, bExp(U_SOLA))];
        ajuste = 'sen' + NBSP + 'x' + NBSP + 'dx' + IGUAL + MIN + 'du';
        enU = MIN + INT + 'e' + sup('u') + NBSP + 'du' + IGUAL + MIN + 'e' + sup('u');
        otras.push({ val: valF([T(c, bExp(u))]), err: 'Falta el menos: (cos x)\'' + IGUAL + MIN + 'sen x, así que sen x dx' + IGUAL + MIN + 'du.' });
        otras.push({ val: valF([T(-c, bPor(bExp(u), COS))]), err: 'No se integra factor por factor: sen x dx es ' + MIN + 'du, y queda ' + junto(MIN + INT + 'e' + sup('u') + NBSP + 'du') + '.' });
        otras.push({ val: valF([T(-c, bExp(fDe('sen')))]), err: 'Lo de arriba no cambia: con u' + IGUAL + 'cos x, al regresar queda e' + sup('cos x') + '.' });
        break;
      case 'potsen':
      case 'potcos': {
        var sen = t === 'potsen', s = sen ? 1 : -1, nombre = sen ? 'sen' : 'cos', otro = sen ? 'cos' : 'sen';
        u = fDe(nombre); uh = u.h;
        ver = cA + (cA ? NBSP : '') + (sen ? 'sen' + sup(n) + NBSP + 'x' + NBSP + 'cos' + NBSP + 'x' : 'sen' + NBSP + 'x' + NBSP + 'cos' + sup(n) + NBSP + 'x');
        clave = cA + (sen ? 'sen^' + n + 'xcosx' : 'senxcos^' + n + 'x');
        du = (sen ? '' : MIN) + otro + NBSP + 'x' + NBSP + 'dx';
        if (!sen) ajuste = 'sen' + NBSP + 'x' + NBSP + 'dx' + IGUAL + MIN + 'du';
        F = [T(Q(s * c, n + 1), bTrig(nombre, vX, n + 1))]; Fu = [T(Q(s * c, n + 1), bPot(U_SOLA, n + 1))];
        enU = (sen ? '' : MIN) + INT + 'u' + sup(n) + NBSP + 'du' + IGUAL + (sen ? '' : MIN) + frP('u' + sup(n + 1), n + 1);
        otras.push({ val: valF([T(Q(-s * c, n + 1), bTrig(nombre, vX, n + 1))]), err: sen ? 'Sin menos: (sen x)\'' + IGUAL + 'cos x.' : 'Falta el menos: (cos x)\'' + IGUAL + MIN + 'sen x.' });
        otras.push({ val: valF([T(s * c, bTrig(nombre, vX, n + 1))]), err: 'Al integrar u' + sup(n) + ', el exponente sube a ' + (n + 1) + ' y también se divide entre ' + (n + 1) + '.' });
        otras.push({ val: valF([T(Q(s * c, n + 1), bTrig(otro, vX, n + 1))]), err: 'u es la función que lleva la potencia, ' + junto(uh) + '; la otra es parte de du.' });
        break;
      }
      case 'exptan':
        u = fDe('tan'); uh = u.h; ver = cA + 'e' + sup(uh) + NBSP + 'sec' + sup(2) + NBSP + 'x'; clave = cA + 'e^(tanx)sec^2x';
        du = 'sec' + sup(2) + NBSP + 'x' + NBSP + 'dx'; F = [T(c, bExp(u))]; Fu = [T(c, bExp(U_SOLA))];
        enU = INT + 'e' + sup('u') + NBSP + 'du' + IGUAL + 'e' + sup('u');
        otras.push({ val: valF([T(c, bPor(bExp(u), TAN))]), err: 'No se integra factor por factor: sec' + sup(2) + ' x dx es du, y queda ' + junto(INT + 'e' + sup('u') + NBSP + 'du') + '.' });
        otras.push({ val: valF([T(-c, bExp(u))]), err: 'Sin menos: (tan x)\'' + IGUAL + 'sec' + sup(2) + ' x.' });
        break;
      case 'potexp': {
        var b = rint(1, 6);
        u = masB(fDe('exp'), b); uh = u.h; ver = cA + 'e' + sup('x') + '(' + nb(uh) + ')' + sup(n); clave = cA + 'e^x(e^x+' + b + ')^' + n;
        du = 'e' + sup('x') + NBSP + 'dx'; F = [T(Q(c, n + 1), bPot(u, n + 1))]; Fu = [T(Q(c, n + 1), bPot(U_SOLA, n + 1))];
        enU = INT + 'u' + sup(n) + NBSP + 'du' + IGUAL + frP('u' + sup(n + 1), n + 1);
        otras.push({ val: valF([T(c, bPot(u, n + 1))]), err: 'Al integrar u' + sup(n) + ', el exponente sube a ' + (n + 1) + ' y también se divide entre ' + (n + 1) + '.' });
        otras.push({ val: valF([T(Q(c, n + 1), bPor(EXP, bPot(u, n + 1)))]), err: 'No se integra factor por factor: e' + sup('x') + ' dx es du, y no se queda afuera.' });
        otras.push({ val: valF([T(Q(c, n), bPot(u, n))]), err: 'El exponente sube: ' + junto(INT + 'u' + sup(n) + NBSP + 'du' + IGUAL + frP('u' + sup(n + 1), n + 1)) + '.' });
        break;
      }
      case 'lnexp': {
        var b2 = rint(1, 9);
        u = masB(fDe('exp'), b2); uh = u.h; ver = fr(cA + 'e' + sup('x'), uh); clave = plano(ver);
        du = 'e' + sup('x') + NBSP + 'dx'; F = [T(c, bLn(u, false))]; Fu = [T(c, bLn(U_SOLA, true))];
        enU = INT + frP('du', 'u') + IGUAL + 'ln|u|';
        otras.push({ val: valF([T(c, bPor(EXP, bLn(u, false)))]), err: 'e' + sup('x') + ' dx es du: no se queda afuera del logaritmo.' });
        otras.push({ val: valF([T(c, X1), T(Q(c, b2), EXP)]), err: 'Lo de abajo no se reparte: ' + junto(frP('a', 'b + c')) + ' no es ' + junto(frP('a', 'b') + ' + ' + frP('a', 'c')) + '.' });
        otras.push({ val: valF([T(-c, bRecip('(' + nb(uh) + ')' + sup(2), function (x) { return 1 / Math.pow(u.f(x), 2); }))]), err: 'Eso es como derivar ' + junto(frP(1, 'u')) + '. La integral de ' + junto(frP('du', 'u')) + ' es ln|u|.' });
        break;
      }
      case 'potln': {
        var nn = rint(1, 3);
        u = fDe('ln'); uh = u.h;
        ver = fr(cA + (nn === 1 ? (cA ? NBSP : '') + 'ln' + NBSP + 'x' : '(ln' + NBSP + 'x)' + sup(nn)), 'x'); clave = plano(ver);
        du = frP('dx', 'x'); F = [T(Q(c, nn + 1), bPot(u, nn + 1))]; Fu = [T(Q(c, nn + 1), bPot(U_SOLA, nn + 1))];
        enU = INT + 'u' + (nn === 1 ? '' : sup(nn)) + NBSP + 'du' + IGUAL + frP('u' + sup(nn + 1), nn + 1);
        otras.push({ val: valF([T(Q(c, nn + 1), bSobre('(ln' + NBSP + 'x)' + sup(nn + 1), 'x', function (x) { return Math.pow(Math.log(x), nn + 1) / x; }, 'p'))]), err: 'La x de abajo es parte de du: ' + junto('du' + IGUAL + frP('dx', 'x')) + '. No se queda.' });
        otras.push({ val: valF([T(c, bPot(u, nn + 1))]), err: 'Al integrar u' + (nn === 1 ? '' : sup(nn)) + ', el exponente sube a ' + (nn + 1) + ' y también se divide entre ' + (nn + 1) + '.' });
        break;
      }
      default: {
        // Un polinomio adentro: u = x² + px + q, du = (2x + p) dx; afuera, ka(2x + p).
        var p = rint(1, 4) * (coin() ? 1 : -1), q = (coin() ? 1 : -1) * rint(1, 7), ka = coin(0.5) ? 1 : rint(2, 3);
        if (4 * q === p * p) q = -q;
        // En ln|u|, que u también tome valores negativos: si siempre es positivo (como x² + x + 5), la lección no
        // pone barras.
        if (t === 'polinv' && 4 * q > p * p) q = -q;
        c = ka;
        u = poli([q, p, 1]); uh = u.h;
        var gh = lin(2 * ka, p * ka).h;
        du = '(' + nb(lin(2, p).h) + ')' + NBSP + 'dx';
        if (ka > 1) ajuste = '(' + nb(gh) + ')' + NBSP + 'dx' + IGUAL + ka + NBSP + 'du';
        if (t === 'polpot') {
          ver = '(' + nb(gh) + ')(' + nb(uh) + ')' + sup(n); clave = '(' + plano(gh) + ')(' + plano(uh) + ')^' + n;
          F = [T(Q(ka, n + 1), bPot(u, n + 1))]; Fu = [T(Q(ka, n + 1), bPot(U_SOLA, n + 1))];
          enU = INT + 'u' + sup(n) + NBSP + 'du' + IGUAL + frP('u' + sup(n + 1), n + 1);
          otras.push({ val: valF([T(ka, bPot(u, n + 1))]), err: 'Al integrar u' + sup(n) + ', el exponente sube a ' + (n + 1) + ' y también se divide entre ' + (n + 1) + '.' });
          if (ka > 1) otras.push({ val: valF([T(Q(1, n + 1), bPot(u, n + 1))]), err: 'Falta el ' + ka + ': ' + junto(ajuste) + '.' });
          var dosX = '(x' + sup(2) + (p > 0 ? ' + ' : ' ' + MIN + ' ') + (Math.abs(p) === 1 ? '' : Math.abs(p)) + 'x)';
          otras.push({ val: valF([T(Q(ka, n + 1), bVer(dosX + '(' + nb(uh) + ')' + sup(n + 1), function (x) { return (x * x + p * x) * Math.pow(u.f(x), n + 1); }, 'p'))]), err: 'No se integra factor por factor: ' + junto('(' + nb(gh) + ')' + NBSP + 'dx') + ' es parte de du.' });
          otras.push({ val: valF([T(Q(ka, n), bPot(u, n))]), err: 'El exponente sube: ' + junto(INT + 'u' + sup(n) + NBSP + 'du' + IGUAL + frP('u' + sup(n + 1), n + 1)) + '.' });
        } else {
          ver = fr(gh, uh); clave = plano(ver);
          F = [T(ka, bLn(u, true))]; Fu = [T(ka, bLn(U_SOLA, true))];
          enU = INT + frP('du', 'u') + IGUAL + 'ln|u|';
          otras.push({ val: valF([T(1, bPor({ h: '(' + nb(gh) + ')', f: function (x) { return 2 * ka * x + p * ka; }, ini: 'p', ex: null }, bLn(u, true)))]), err: 'Lo de arriba es parte de du: no se queda afuera del logaritmo.' });
          otras.push({ val: valF([T(-ka, bRecip('(' + nb(uh) + ')' + sup(2), function (x) { return 1 / Math.pow(u.f(x), 2); }))]), err: 'Eso es como derivar ' + junto(frP(1, 'u')) + '. La integral de ' + junto(frP('du', 'u')) + ' es ln|u|.' });
          if (ka > 1) otras.push({ val: valF([T(Q(1, ka), bLn(u, true))]), err: 'Al revés: ' + junto(ajuste) + ', así que el ' + ka + ' multiplica.' });
          else otras.push({ val: valF([T(2, bLn(u, true))]), err: 'Lo de arriba es justo du: no hay número que ajustar.' });
        }
      }
    }
    var pasos = [pasoU(uh, du, ajuste), (c === 1 ? '' : 'El ' + c + ' sale de la integral. ') + junto(enU) + '. Regresa a x: ' + negritas(sumaH(F, frP) + MAS_C) + '.'];
    otras.push({ val: valU(sumaH(Fu)), err: 'Falta regresar a x: donde dice u, va ' + junto(uh) + '.' });
    return ejercicio({
      tema: 'El cambio de variable', ask: 'Integra con cambio de variable', enunciado: integral(ver, false), correcta: valF(F),
      otras: otras, respaldo: [{ val: valSinC(F), err: 'Falta la constante de integración,\u00a0+\u00a0C.' }],
      pasos: pasos, claves: ['i|' + clave], datos: { subtipo: 'otras-' + t }
    });
  }

  // La definida con cambio de variable. m: el número de du (du = m·(…) dx); cc: el número de afuera.
  function cambioDefinida() {
    var t = sorteo([['xexp', 2], ['xpot', 3], ['xinv', 2], ['trig', 3], ['exp2', 2], ['ln', 2], ['lineal', 2], ['expsen', 1]]);
    var c = coin(0.55) ? 1 : rint(2, 4), a, b, ver, clave, F, uh, du, viejos = null, m = 0, cc = 1, afuera = '', lineal = false, extra = [];
    switch (t) {
      case 'xexp': {
        m = coin(0.6) ? 2 : 3; cc = coin() ? m : 1;
        var u1 = potX(m, 0);
        a = LI(0); b = LI(1); uh = u1.h;
        afuera = (cc === 1 ? '' : cc) + (m === 2 ? 'x' : 'x' + sup(2));
        ver = afuera + 'e' + sup(uh); clave = (cc === 1 ? '' : cc) + (m === 2 ? 'x' : 'x^2') + 'e^(' + plano(uh) + ')';
        F = [T(Q(cc, m), bExp(u1))]; du = m + (m === 2 ? 'x' : 'x' + sup(2)) + NBSP + 'dx';
        break;
      }
      case 'xpot': {
        var n = rint(2, 3), u2 = potX(2, 1);
        m = 2; cc = coin() ? 2 : 1;
        a = LI(0); b = LI(1); uh = u2.h;
        afuera = (cc === 1 ? '' : cc) + 'x';
        ver = afuera + '(' + nb(uh) + ')' + sup(n); clave = (cc === 1 ? '' : cc) + 'x(' + plano(uh) + ')^' + n;
        F = [T(Q(cc, 2 * (n + 1)), bPot(u2, n + 1))]; du = '2x' + NBSP + 'dx';
        viejos = [T(Q(cc, 2 * (n + 1)), bX(n + 1))];
        break;
      }
      case 'xinv': {
        var bb = azar([[1, 1], [1, 2], [1, 3], [2, 2]]), u3 = potX(2, bb[0]);
        m = 2; cc = coin() ? 2 : 1;
        a = LI(0); b = LI(bb[1]); uh = u3.h;
        afuera = (cc === 1 ? '' : cc) + 'x';
        ver = fr(afuera, uh); clave = plano(ver);
        F = [T(Q(cc, 2), bLn(u3, false))]; du = '2x' + NBSP + 'dx';
        break;
      }
      case 'trig': {
        var nom = azar(['sen', 'cos']), k = rint(2, 4), u4 = lin(k, 0);
        var top = nom === 'sen' ? azar([[1, k], [1, 2 * k]]) : azar([[1, 2 * k], [1, 6 * k]]);
        m = k; lineal = true;
        a = LI(0); b = LP(top[0], top[1]); uh = u4.h;
        ver = (c === 1 ? '' : c + NBSP) + ap(nom, uh); clave = (c === 1 ? '' : c) + nom + '(' + plano(uh) + ')';
        F = [T(Q(nom === 'sen' ? -c : c, k), bTrig(nom === 'sen' ? 'cos' : 'sen', u4))]; du = k + NBSP + 'dx';
        extra.push(errDef([T(Q(nom === 'sen' ? c : -c, k), F[0].b)], a, b, nom === 'sen' ? 'Falta el menos: la integral del seno es ' + MIN + 'cos.' : 'Sobra el menos: la integral del coseno es el seno.'));
        break;
      }
      case 'exp2': {
        var top2 = azar(['1', 'l2', 'l3']), u5 = lin(2, 0);
        m = 2; lineal = true;
        a = LI(0); b = top2 === '1' ? LI(1) : LL(+top2.slice(1)); uh = u5.h;
        ver = (c === 1 ? '' : c) + 'e' + sup(uh); clave = (c === 1 ? '' : c) + 'e^(' + plano(uh) + ')';
        F = [T(Q(c, 2), bExp(u5))]; du = '2' + NBSP + 'dx';
        break;
      }
      case 'ln': {
        var n2 = rint(1, 3), u6 = fDe('ln');
        a = LI(1); b = LE(coin(0.7) ? 1 : 2); uh = u6.h;
        ver = fr((c === 1 ? '' : c + (n2 === 1 ? NBSP : '')) + (n2 === 1 ? 'ln' + NBSP + 'x' : '(ln' + NBSP + 'x)' + sup(n2)), 'x'); clave = plano(ver);
        F = [T(Q(c, n2 + 1), bPot(u6, n2 + 1))]; du = frP('dx', 'x');
        extra.push(errDef([T(c, bPot(u6, n2 + 1))], a, b, 'Al integrar u' + (n2 === 1 ? '' : sup(n2)) + ', el exponente sube a ' + (n2 + 1) + ' y también se divide entre ' + (n2 + 1) + '.'));
        break;
      }
      case 'lineal': {
        var pp = rint(1, 4), lo = rint(0, 3), r = azar([2, 3, 5]), hi = (lo + pp) * r - pp;
        if (hi > 20) return null;
        var u7 = lin(1, pp);
        a = LI(lo); b = LI(hi); uh = u7.h;
        ver = fr(c, uh); clave = plano(ver);
        F = [T(c, bLn(u7, true))]; du = 'dx';
        extra.push(errDefX(xLn(hi - lo, c), 'La resta de logaritmos es el logaritmo del cociente: ln ' + (hi + pp) + ' ' + MIN + ' ln ' + (lo + pp) + IGUAL + 'ln ' + r + ', no el de la resta.'));
        if (lo > 0) extra.push(errDefX(xSuma(xLn(hi, c), xLn(lo, c), -1), 'Con u' + IGUAL + uh + ' cambian los límites: u va de ' + (lo + pp) + ' a ' + (hi + pp) + '. O regresa a x antes de evaluar.'));
        break;
      }
      default: {
        var esSen = coin(), u8 = fDe(esSen ? 'sen' : 'cos');
        a = LI(0); b = LP(1, 2); uh = u8.h;
        ver = (c === 1 ? '' : c) + 'e' + sup(uh) + NBSP + (esSen ? 'cos' : 'sen') + NBSP + 'x';
        clave = (c === 1 ? '' : c) + 'e^(' + plano(uh) + ')' + (esSen ? 'cosx' : 'senx');
        F = [T(esSen ? c : -c, bExp(u8))]; du = (esSen ? '' : MIN) + (esSen ? 'cos' : 'sen') + NBSP + 'x' + NBSP + 'dx';
        extra.push(errDef([T(esSen ? -c : c, bExp(u8))], a, b, esSen ? 'Sin menos: (sen x)\'' + IGUAL + 'cos x, que es lo de afuera.' : 'Falta el menos: (cos x)\'' + IGUAL + MIN + 'sen x.'));
      }
    }
    var Fa = sumaX(F, a), Fb = sumaX(F, b);
    if (Fa === null || Fb === null) return null;
    var V = xSuma(Fb, Fa, -1);
    if (esCeroX(V)) return null;
    var pasos = [pasoU(uh, du, lineal ? 'dx' + IGUAL + frP('du', m) : '')].concat(pasosDefinida(F, a, b));
    var otras = erroresDefinida(F, a, b, extra);
    var k0 = F[0].c;
    if (lineal) {
      otras.push(errDef([T(qPor(k0, Q(m)), F[0].b)], a, b, 'Falta ajustar el número: ' + junto('du' + IGUAL + duDx(m)) + ', así que ' + junto('dx' + IGUAL + frP('du', m)) + ' y todo se divide entre ' + m + '.'));
      otras.push(errDef([T(qPor(k0, Q(m * m)), F[0].b)], a, b, 'Al revés: ' + junto('dx' + IGUAL + frP('du', m)) + '. Se divide entre ' + m + ', no se multiplica.'));
    } else if (m) {
      erroresNumero(k0, afuera, cc, m).forEach(function (e) { otras.push(errDef([T(e.q, F[0].b)], a, b, e.err)); });
    }
    if (viejos) otras.push(errDef(viejos, a, b, 'Con u cambian los límites: si x va de 0 a 1, u' + IGUAL + 'x' + sup(2) + ' + 1 va de 1 a 2. Con la u van 1 y 2, o regresa a x antes de evaluar.'));
    return ejercicio({
      tema: 'La integral definida', ask: 'El valor exacto', enunciado: integral(ver, false, a, b), correcta: valX(V),
      otras: otras.filter(Boolean), pasos: pasos, claves: ['d|' + clave + '|' + a.k + '|' + b.k], datos: { subtipo: 'definida-' + t }
    });
  }

  function armaCambio(nivel) {
    if (nivel === 1) return cambioLineal(1);
    if (nivel === 2) return coin(0.3) ? cambioLineal(2) : cambioInterna(2);
    var r = Math.random();
    if (r < 0.35) return cambioDefinida();
    if (r < 0.75) return cambioOtras();
    return cambioInterna(3);
  }

  /* ================= Por partes ================= */
  // Polinomios con coeficientes racionales: p[g] es el coeficiente de xᵍ.
  function pDeriva(p) { var r = []; for (var g = 1; g < p.length; g++) r[g - 1] = qPor(p[g], Q(g)); return r.length ? r : [Q0]; }
  function pEscala(p, q) { return p.map(function (c) { return qPor(c, q); }); }
  function pSuma(p, q, s) {
    var n = Math.max(p.length, q.length), r = [], f = Q(s === undefined ? 1 : s);
    for (var g = 0; g < n; g++) r[g] = qSuma(p[g] || Q0, qPor(q[g] || Q0, f));
    return r;
  }
  function pPor(p, q) {
    var r = [];
    for (var i = 0; i < p.length; i++) for (var j = 0; j < q.length; j++) r[i + j] = qSuma(r[i + j] || Q0, qPor(p[i], q[j]));
    for (var k = 0; k < r.length; k++) r[k] = r[k] || Q0;
    return r;
  }
  function pCero(p) { return p.every(function (c) { return !c.n; }); }
  function pIntegra(p) { var r = [Q0]; for (var g = 0; g < p.length; g++) r[g + 1] = qPor(p[g], Q(1, g + 1)); return r; }
  function pTerminos(p) { return p.filter(function (c) { return c.n; }).length; }
  // Un resultado: { e: P, s: P, c: P } es P_e(x)·e^(ax) + P_s(x)·sen(ax) + P_c(x)·cos(ax).
  function rSuma(A, B, s) {
    var r = {};
    ['e', 's', 'c'].forEach(function (k) { if (A[k] || B[k]) r[k] = pSuma(A[k] || [Q0], B[k] || [Q0], s); });
    return r;
  }
  function rEscala(A, q) { var r = {}; for (var k in A) r[k] = pEscala(A[k], q); return r; }
  function rPorP(P, R) { var r = {}; for (var k in R) r[k] = pPor(P, R[k]); return r; }
  // ∫P·e^(ax) dx: el polinomio que multiplica a e^(ax).
  function intExp(P, a) {
    var r = [Q0], d = P, s = Q(1, a), k = 0;
    while (!pCero(d)) { r = pSuma(r, pEscala(d, k % 2 ? qNeg(s) : s)); d = pDeriva(d); s = qPor(s, Q(1, a)); k++; }
    return r;
  }
  // ∫P·sen(ax) dx o ∫P·cos(ax) dx: { s, c }.
  function intTrig(P, a, esSeno) {
    if (pCero(P)) return { s: [Q0], c: [Q0] };
    var P1 = pDeriva(P), resto = intTrig(pDeriva(P1), a, esSeno), a2 = Q(1, a * a), s, c;
    if (esSeno) { c = pEscala(P, Q(-1, a)); s = pEscala(P1, a2); }
    else { s = pEscala(P, Q(1, a)); c = pEscala(P1, a2); }
    return { s: pSuma(s, pEscala(resto.s, a2), -1), c: pSuma(c, pEscala(resto.c, a2), -1) };
  }
  function intPor(P, g, a) {
    if (g === 'e') return { e: intExp(P, a) };
    var r = intTrig(P, a, g === 's');
    return { s: r.s, c: r.c };
  }
  // v = ∫g(ax) dx.
  function vDe(g, a) { return g === 'e' ? { e: [Q(1, a)] } : g === 's' ? { c: [Q(-1, a)] } : { s: [Q(1, a)] }; }
  // Los términos del resultado, ya en orden: de la potencia de x mayor a la menor y, con la misma, sen, cos y e.
  var ORDEN_R = { s: 1, c: 2, e: 3 };
  function rTerminos(R, a) {
    var u = lin(a, 0), cuerpos = { e: bExp(u), s: bTrig('sen', u), c: bTrig('cos', u) }, ts = [];
    for (var k in R) R[k].forEach(function (c, g) { if (c && c.n) ts.push({ g: g, k: k, c: c }); });
    ts.sort(function (p, q) { return q.g - p.g || ORDEN_R[p.k] - ORDEN_R[q.k]; });
    return ts.map(function (t) { return T(t.c, bXPor(t.g, cuerpos[t.k])); });
  }
  function polH(P) { return pol(P.map(function (c) { return c.n; })); }

  // ∫P(x)·g(ax) dx, con P de grado 1 (niveles 1 y 2) o 2 (nivel 3) y g = e, sen o cos.
  function partesPolinomio(nivel) {
    var g = azar(['e', 's', 'c']), a = 1, P, grado = nivel === 3 ? 2 : 1;
    if (nivel === 2) a = g === 'e' ? azar([2, 3, -1, -2]) : azar([2, 3, 4]);
    if (nivel === 3 && g === 'e' && coin(0.3)) a = azar([2, -1]);
    if (grado === 1) {
      if (coin(0.45)) P = [Q0, Q(rint(1, 9) * (coin(0.2) ? -1 : 1))];
      else P = [Q((coin() ? 1 : -1) * rint(1, 7)), Q(rint(1, 5))];
    } else {
      P = coin(0.45) ? [Q0, Q0, Q(rint(1, 3))] : [Q((coin() ? 1 : -1) * rint(1, 6)), Q(coin(0.6) ? 0 : (coin() ? 1 : -1) * rint(1, 3)), Q1];
    }
    var u = lin(a, 0), uh = u.h;
    var gh = g === 'e' ? 'e' + sup(uh) : ap(g === 's' ? 'sen' : 'cos', a === 1 ? 'x' : uh);
    var gk = g === 'e' ? (a === 1 ? 'e^x' : 'e^(' + plano(uh) + ')') : (g === 's' ? 'sen' : 'cos') + (a === 1 ? 'x' : '(' + plano(uh) + ')');
    var Ph = polH(P), varios = pTerminos(P) > 1;
    var ver = (varios ? '(' + nb(Ph) + ')' : Ph) + (g === 'e' ? '' : NBSP) + gh;
    var clave = (varios ? '(' + plano(Ph) + ')' : plano(Ph)) + gk;
    var R = intPor(P, g, a), F = rTerminos(R, a);
    var v = vDe(g, a), uv = rPorP(P, v), P1 = pDeriva(P);
    // ∫v du = ∫P'·v dx.
    var vdu = g === 'e' ? rEscala(intPor(P1, 'e', a), Q(1, a)) : g === 's' ? rEscala(intPor(P1, 'c', a), Q(-1, a)) : rEscala(intPor(P1, 's', a), Q(1, a));
    var vh = sumaH(rTerminos(v, a), frP);
    var duh = pTerminos(P1) > 1 ? '(' + nb(polH(P1)) + ')' + NBSP + 'dx' : polH(P1) === '1' ? 'dx' : polH(P1) + NBSP + 'dx';
    var pasos = [
      junto('u' + IGUAL + Ph) + ', ' + junto('dv' + IGUAL + gh + NBSP + 'dx') + ': ' + junto('du' + IGUAL + duh) + ', ' + junto('v' + IGUAL + vh) + '.',
      (grado === 2 ? 'La integral que queda, otra vez por partes. ' : '') + 'Con uv ' + MIN + ' ' + INT + 'v du: ' + negritas(sumaH(F, frP) + MAS_C) + '.'
    ];
    var otras = [];
    otras.push({ val: valF(rTerminos(rSuma(uv, vdu), a)), err: 'El signo: es uv ' + MIN + ' ' + INT + 'v du, con menos, porque sale de la regla del producto.' });
    otras.push({ val: valF(rTerminos(uv, a)), err: 'Falta la integral que queda: uv ' + MIN + ' ' + INT + 'v du lleva las dos partes.' });
    otras.push({ val: valF(rTerminos(rPorP(pIntegra(P), v), a)), err: 'La integral de un producto no es el producto de las integrales: para eso es el método por partes.' });
    if (g !== 'e') otras.push({ val: valF(rTerminos(rEscala(R, Q(-1)), a)), err: g === 's' ? 'v' + IGUAL + MIN + (a === 1 ? 'cos x' : frP(1, a) + NBSP + 'cos(' + uh + ')') + ': la integral del seno lleva menos.' : 'v' + IGUAL + (a === 1 ? 'sen x' : frP(1, a) + NBSP + 'sen(' + uh + ')') + ', sin menos: la integral del coseno es el seno.' });
    if (a !== 1) otras.push({ val: valF(rTerminos(intPor(P, g, 1), a)), err: 'v lleva el ' + junto(frP(1, Math.abs(a))) + ': con ' + junto(uh) + ' adentro, la integral se divide entre ' + num(a) + '.' });
    // Derivar en lugar de integrar: (P·g)' = P'·g + P·g'.
    var gPrima = g === 'e' ? { e: pEscala(P, Q(a)) } : g === 's' ? { c: pEscala(P, Q(a)) } : { s: pEscala(P, Q(-a)) };
    var dir = {}; dir[g] = P1;
    otras.push({ val: valF(rTerminos(rSuma(dir, gPrima), a)), err: 'Eso es derivar el producto. Para integrar va uv ' + MIN + ' ' + INT + 'v du.' });
    if (grado === 2) {
      otras.push({ val: valF(rTerminos(rSuma(uv, rPorP(P1, v), -1), a)), err: 'Falta la segunda vuelta: la integral que queda, ' + INT + 'v du, también va por partes.' });
      if (g === 'e') {
        var segunda = rEscala(rSuma(rPorP(P1, vDe('e', a)), rEscala(intPor(pDeriva(P1), 'e', a), Q(1, a))), Q(1, a));
        otras.push({ val: valF(rTerminos(rSuma(uv, segunda, -1), a)), err: 'El signo de la segunda vuelta: también es uv ' + MIN + ' ' + INT + 'v du.' });
      }
    }
    return ejercicio({
      tema: 'Por partes', ask: 'Integra por partes', enunciado: integral(ver, Ph.charAt(0) === MIN), correcta: valF(F), otras: otras,
      respaldo: [{ val: valSinC(F), err: 'Falta la constante de integración,\u00a0+\u00a0C.' }],
      pasos: pasos, claves: ['i|' + clave], datos: { subtipo: 'partes-' + g + grado }
    });
  }

  // Con logaritmo: ∫c·xⁿ ln x dx (n = 0 en el nivel 1; de 1 a 3 después) y, en el nivel 3, ∫c(ln x)² dx.
  function partesLog(nivel) {
    var n = nivel === 1 ? 0 : rint(1, 3), c = nivel === 1 ? coef(9, false, 0.2) : coin(0.6) ? 1 : rint(2, 4);
    var LN2 = bPot(fDe('ln'), 2);
    if (nivel === 3 && coin(0.4)) {
      var F2 = [T(c, bXPor(1, LN2)), T(-2 * c, bXPor(1, LNX)), T(2 * c, X1)];
      var ver2 = (c === 1 ? '' : c) + '(ln' + NBSP + 'x)' + sup(2), clave2 = (c === 1 ? '' : c) + '(lnx)^2';
      var pasos2 = [
        (c === 1 ? '' : 'El ' + c + ' sale de la integral. ') + junto('u' + IGUAL + '(ln' + NBSP + 'x)' + sup(2)) + ', ' + junto('dv' + IGUAL + 'dx') + ': ' + junto('du' + IGUAL + frP('2' + NBSP + 'ln' + NBSP + 'x', 'x') + NBSP + 'dx') + ', ' + junto('v' + IGUAL + 'x') + '.',
        'Queda ' + junto('x(ln' + NBSP + 'x)' + sup(2) + ' ' + MIN + ' ' + INT + '2' + NBSP + 'ln' + NBSP + 'x' + NBSP + 'dx') + ', otra vez por partes: ' + negritas(sumaH(F2, frP) + MAS_C) + '.'
      ];
      return ejercicio({
        tema: 'Por partes', ask: 'Integra por partes', enunciado: integral(ver2, false), correcta: valF(F2),
        otras: [
          { val: valF([T(c, bXPor(1, LN2)), T(-2 * c, bXPor(1, LNX))]), err: 'Falta la segunda vuelta: ' + INT + '2 ln x dx también va por partes, y da 2x ln x ' + MIN + ' 2x.' },
          { val: valF([T(c, bXPor(1, LN2)), T(-2 * c, bXPor(1, LNX)), T(-2 * c, X1)]), err: 'El signo de la segunda vuelta: ' + MIN + '(2x ln x ' + MIN + ' 2x) da +2x.' },
          { val: valF([T(c, bXPor(1, LN2)), T(2 * c, bXPor(1, LNX)), T(-2 * c, X1)]), err: 'El signo: es uv ' + MIN + ' ' + INT + 'v du.' },
          { val: valF([T(Q(c, 3), bPot(fDe('ln'), 3))]), err: '(ln x)' + sup(2) + ' no va por cambio de variable: para eso faltaría un ' + junto(frP(1, 'x')) + ' afuera.' }
        ],
        respaldo: [{ val: valSinC(F2), err: 'Falta la constante de integración,\u00a0+\u00a0C.' }],
        pasos: pasos2, claves: ['i|' + clave2], datos: { subtipo: 'partes-ln2' }
      });
    }
    var n1 = n + 1, xn1 = bX(n1);
    var F = [T(Q(c, n1), bXPor(n1, LNX)), T(Q(-c, n1 * n1), xn1)];
    var xn = n === 0 ? '' : n === 1 ? 'x' : 'x' + sup(n);
    var ver = n === 0 ? (c === 1 ? '' : c + NBSP) + 'ln' + NBSP + 'x' : (c === 1 ? '' : c) + xn + NBSP + 'ln' + NBSP + 'x';
    var clave = (c === 1 ? '' : c) + (n === 0 ? '' : n === 1 ? 'x' : 'x^' + n) + 'lnx';
    var vH = n === 0 ? 'x' : frP('x' + sup(n1), n1);
    var pasos = [
      (c === 1 ? '' : 'El ' + c + ' sale de la integral. ') + junto('u' + IGUAL + 'ln' + NBSP + 'x') + ', ' + junto('dv' + IGUAL + (xn ? xn + NBSP : '') + 'dx') + ': ' + junto('du' + IGUAL + frP('dx', 'x')) + ', ' + junto('v' + IGUAL + vH) + '.',
      'uv ' + MIN + ' ' + INT + 'v du: ' + negritas(sumaH(F, frP) + MAS_C) + '.'
    ];
    var otras = [
      { val: valF([F[0]]), err: 'Falta la integral que queda: ' + INT + 'v du' + IGUAL + junto(n === 0 ? INT + 'dx' + IGUAL + 'x' : INT + frP(xn, n1) + NBSP + 'dx') + ', y no vale 0.' },
      { val: valF([F[0], T(Q(c, n1 * n1), xn1)]), err: 'El signo: es uv ' + MIN + ' ' + INT + 'v du.' },
      { val: valF([T(Q(c, 2), bPot(fDe('ln'), 2))]), err: 'Eso sería con un ' + junto(frP(1, 'x')) + ' afuera, por cambio de variable. Aquí va por partes, con u' + IGUAL + 'ln x.' }
    ];
    if (n > 0) otras.push({ val: valF([F[0], T(Q(-c, n1), xn1)]), err: 'La integral que queda también divide: ' + junto(INT + frP(xn, n1) + NBSP + 'dx' + IGUAL + frP('x' + sup(n1), n1 * n1)) + '.' });
    if (n === 0) {
      otras.push({ val: valF([T(c, bXPor(1, LNX)), T(-c)]), err: 'La integral de 1 es x, no 1: ' + junto(INT + '1' + NBSP + 'dx' + IGUAL + 'x') + '.' });
      otras.push({ val: valF([T(c, bRecipX())]), err: 'Eso es derivar ln x. Para integrarlo va por partes, con u' + IGUAL + 'ln x y dv' + IGUAL + 'dx.' });
    }
    return ejercicio({
      tema: 'Por partes', ask: 'Integra por partes', enunciado: integral(ver, false), correcta: valF(F), otras: otras,
      respaldo: [{ val: valSinC(F), err: 'Falta la constante de integración,\u00a0+\u00a0C.' }],
      pasos: pasos, claves: ['i|' + clave], datos: { subtipo: 'partes-ln' + n }
    });
  }

  // La definida por partes.
  function partesDefinida() {
    var t = sorteo([['xe', 3], ['xsen', 2], ['xcos', 2], ['ln', 2], ['xln', 1], ['line', 2]]);
    var c = coin(0.6) ? 1 : rint(2, 3), a, b, ver, clave, F, uv, uyv;
    switch (t) {
      case 'xe': {
        var lim = azar([[0, 1], [0, 2], [1, 2], [0, 'l2'], [0, 'l3']]);
        a = LI(lim[0]); b = typeof lim[1] === 'number' ? LI(lim[1]) : LL(+lim[1].slice(1));
        ver = (c === 1 ? '' : c) + 'xe' + sup('x'); clave = (c === 1 ? '' : c) + 'xe^x';
        F = [T(c, bXPor(1, EXP)), T(-c, EXP)]; uv = [T(c, bXPor(1, EXP))];
        uyv = junto('u' + IGUAL + 'x') + ', ' + junto('dv' + IGUAL + 'e' + sup('x') + NBSP + 'dx') + ': ' + junto('v' + IGUAL + 'e' + sup('x')) + '.';
        break;
      }
      case 'xsen':
      case 'xcos': {
        var sen = t === 'xsen', lim2 = azar([[0, 1], [0, 2], [2, 1]]);
        a = lim2[0] === 0 ? LP(0) : LP(1, 2); b = lim2[1] === 1 ? LP(1) : LP(1, 2);
        ver = (c === 1 ? '' : c) + 'x' + NBSP + (sen ? 'sen' : 'cos') + NBSP + 'x'; clave = (c === 1 ? '' : c) + 'x' + (sen ? 'senx' : 'cosx');
        F = sen ? [T(-c, bXPor(1, COS)), T(c, SEN)] : [T(c, bXPor(1, SEN)), T(c, COS)];
        uv = sen ? [T(-c, bXPor(1, COS))] : [T(c, bXPor(1, SEN))];
        uyv = junto('u' + IGUAL + 'x') + ', ' + junto('dv' + IGUAL + (sen ? 'sen' : 'cos') + NBSP + 'x' + NBSP + 'dx') + ': ' + junto('v' + IGUAL + (sen ? MIN + 'cos' : 'sen') + NBSP + 'x') + '.';
        break;
      }
      case 'ln': {
        a = LI(1); b = LE(coin(0.6) ? 1 : 2);
        ver = (c === 1 ? '' : c + NBSP) + 'ln' + NBSP + 'x'; clave = (c === 1 ? '' : c) + 'lnx';
        F = [T(c, bXPor(1, LNX)), T(-c, X1)]; uv = [T(c, bXPor(1, LNX))];
        uyv = junto('u' + IGUAL + 'ln' + NBSP + 'x') + ', ' + junto('dv' + IGUAL + 'dx') + ': ' + junto('v' + IGUAL + 'x') + '.';
        break;
      }
      case 'xln': {
        a = LI(1); b = LE(1);
        ver = (c === 1 ? '' : c) + 'x' + NBSP + 'ln' + NBSP + 'x'; clave = (c === 1 ? '' : c) + 'xlnx';
        F = [T(Q(c, 2), bXPor(2, LNX)), T(Q(-c, 4), bX(2))]; uv = [T(Q(c, 2), bXPor(2, LNX))];
        uyv = junto('u' + IGUAL + 'ln' + NBSP + 'x') + ', ' + junto('dv' + IGUAL + 'x' + NBSP + 'dx') + ': ' + junto('v' + IGUAL + frP('x' + sup(2), 2)) + '.';
        break;
      }
      default: {
        var bb = rint(1, 4);
        a = LI(0); b = LI(1);
        ver = '(x + ' + bb + ')e' + sup('x'); clave = '(x+' + bb + ')e^x';
        F = [T(1, bXPor(1, EXP)), T(bb - 1, EXP)]; uv = [T(1, bXPor(1, EXP)), T(bb, EXP)];
        uyv = junto('u' + IGUAL + 'x + ' + bb) + ', ' + junto('dv' + IGUAL + 'e' + sup('x') + NBSP + 'dx') + ': ' + junto('v' + IGUAL + 'e' + sup('x')) + '.';
      }
    }
    var Fa = sumaX(F, a), Fb = sumaX(F, b);
    if (Fa === null || Fb === null) return null;
    var V = xSuma(Fb, Fa, -1);
    if (esCeroX(V)) return null;
    var pasos = [uyv].concat(pasosDefinida(F, a, b));
    var otras = erroresDefinida(F, a, b);
    // El signo de uv − ∫v du: uv + ∫v du = 2uv − F.
    var signo = vivos(uv).map(function (tt) { return T(qPor(tt.c, Q(2)), tt.b); }).concat(escalaT(F, -1));
    otras.push(errDef(signo, a, b, 'El signo: es uv ' + MIN + ' ' + INT + 'v du, con menos.'));
    otras.push(errDef(uv, a, b, 'Falta la integral que queda: uv ' + MIN + ' ' + INT + 'v du lleva las dos partes.'));
    return ejercicio({
      tema: 'La integral definida', ask: 'El valor exacto', enunciado: integral(ver, false, a, b), correcta: valX(V),
      otras: otras.filter(Boolean), pasos: pasos, claves: ['d|' + clave + '|' + a.k + '|' + b.k], datos: { subtipo: 'definida-' + t }
    });
  }

  function armaPartes(nivel) {
    if (nivel === 3) {
      var r = Math.random();
      if (r < 0.35) return partesDefinida();
      if (r < 0.75) return partesPolinomio(3);
      return partesLog(3);
    }
    return coin(nivel === 1 ? 0.8 : 0.7) ? partesPolinomio(nivel) : partesLog(nivel);
  }

  /* ================= De concepto =================
     Pocas versiones: no cuentan para el mínimo de variedad. */
  function I(h) { return junto(INT + h + NBSP + 'dx'); }
  var CONCEPTOS = [
    { id: 'con-tabla', nivel: 1, ask: 'Con qué método sale', enun: I('(3e' + sup('x') + ' ' + MIN + ' ' + fr(2, 'x') + ')'),
      bien: 'Con la tabla, término a término',
      mal: [['Con cambio de variable', 'No hace falta: e' + sup('x') + ' y 1/x ya están en la tabla, y cada número sale de la integral.'],
        ['Por partes', 'Por partes es para un producto de dos funciones; aquí hay una resta.'],
        ['No tiene fórmula', 'Sí la tiene: con la tabla da 3e' + sup('x') + ' ' + MIN + ' 2 ln|x|\u00a0+\u00a0C.']],
      por: 'e' + sup('x') + ' y 1/x están en la tabla: queda 3e' + sup('x') + ' ' + MIN + ' 2 ln|x|\u00a0+\u00a0C.' },
    { id: 'con-cambio', nivel: 1, ask: 'Con qué método sale', enun: I('xe' + sup('x' + sup(2))),
      bien: 'Con cambio de variable',
      mal: [['Con la tabla, directo', 'e' + sup('x' + sup(2)) + ' no está en la tabla: su exponente no es x.'],
        ['Por partes', 'Con dv' + IGUAL + 'e' + sup('x' + sup(2)) + ' dx no hay v: esa integral no sale. La x de afuera es la derivada de x' + sup(2) + ', salvo un 2.'],
        ['No tiene fórmula', 'Sí la tiene: con u' + IGUAL + 'x' + sup(2) + ' da ½ e' + sup('x' + sup(2)) + '\u00a0+\u00a0C.']],
      por: 'La x de afuera es casi la derivada de x' + sup(2) + ': u' + IGUAL + 'x' + sup(2) + ', du' + IGUAL + '2x dx.' },
    { id: 'con-partes', nivel: 1, ask: 'Con qué método sale', enun: I('x' + NBSP + 'sen' + NBSP + 'x'),
      bien: 'Por partes',
      mal: [['Con cambio de variable', 'Con u' + IGUAL + 'x, du' + IGUAL + 'dx y queda igual: x no es la derivada de lo de adentro del seno.'],
        ['Con la tabla, directo', 'x sen x no está en la tabla: es un producto.'],
        ['Con la regla de las potencias', 'Esa regla es para xⁿ sola; aquí x multiplica a sen x.']],
      por: 'Un producto de x por sen x: u' + IGUAL + 'x, dv' + IGUAL + 'sen x dx.' },
    { id: 'menos-uno', nivel: 1, ask: 'Por qué va aparte en la tabla', enun: I(fr(1, 'x')) + IGUAL + I('x' + sup(MIN + '1')),
      bien: 'La regla de las potencias dividiría entre 0',
      mal: [['Porque 1/x no tiene integral', 'Sí la tiene: ln|x|\u00a0+\u00a0C, porque (ln|x|)\'' + IGUAL + '1/x.'],
        ['Porque su exponente es negativo', 'El signo no importa: con x' + sup(MIN + '2') + ' la regla sí sirve, y da ' + MIN + '1/x.'],
        ['Porque da x' + sup('0') + ' y eso vale 1', 'Al subir el exponente queda x' + sup('0') + ' entre 0: dividir entre 0 no se puede.']],
      por: 'Con n' + IGUAL + MIN + '1, xⁿ⁺¹/(n + 1) dividiría entre 0. Su integral es ln|x|\u00a0+\u00a0C.' },
    { id: 'cadena', nivel: 1, ask: 'De qué regla de derivar sale', enun: 'El cambio de variable',
      bien: 'De la regla de la cadena',
      mal: [['De la regla del producto', 'Ésa da la integración por partes.'],
        ['De la regla del cociente', 'Ninguno de los dos métodos sale de ésa.'],
        ['De la regla de las potencias', 'Ésa da un renglón de la tabla, no un método.']],
      por: 'La cadena deriva f(g(x)) como f\'(g(x))·g\'(x); el cambio de variable lo hace al revés.' },
    { id: 'producto', nivel: 1, ask: 'De qué regla de derivar sale', enun: 'La integración por partes',
      bien: 'De la regla del producto',
      mal: [['De la regla de la cadena', 'Ésa da el cambio de variable.'],
        ['De la regla del cociente', 'Ninguno de los dos métodos sale de ésa.'],
        ['De la regla de las potencias', 'Ésa da un renglón de la tabla, no un método.']],
      por: '(uv)\'' + IGUAL + 'u\'v + uv\': al integrar y despejar sale ' + INT + 'u dv' + IGUAL + 'uv ' + MIN + ' ' + INT + 'v du.' },
    { id: 'comprobar', nivel: 1, ask: 'Cómo se comprueba', enun: 'Una integral indefinida ya resuelta',
      bien: 'Derivando: debe dar lo de adentro',
      mal: [['Integrando otra vez', 'Integrar otra vez da otra función: la comprobación es al revés, derivando.'],
        ['Sustituyendo x' + IGUAL + '0', 'Con un solo punto no se ve nada, y la C puede valer lo que sea.'],
        ['No se puede comprobar', 'Sí se puede: integrar es derivar al revés.']],
      por: 'Integrar es derivar al revés: la derivada del resultado tiene que ser lo de adentro.' },
    { id: 'signo-sen', nivel: 1, ask: 'De dónde sale el menos', enun: junto(INT + 'sen' + NBSP + 'x' + NBSP + 'dx' + IGUAL + MIN + 'cos' + NBSP + 'x\u00a0+\u00a0C'),
      bien: 'De que (cos x)\' es −sen x',
      mal: [['De que (sen x)\' es −cos x', '(sen x)\'' + IGUAL + 'cos x, sin menos.'],
        ['De la constante C', 'La C no cambia el signo: es un número cualquiera que se suma.'],
        ['De un error: va sin menos', 'Sí va: (' + MIN + 'cos x)\'' + IGUAL + 'sen x.']],
      por: '(cos x)\'' + IGUAL + MIN + 'sen x, así que (' + MIN + 'cos x)\'' + IGUAL + 'sen x.' },
    { id: 'u-x', nivel: 2, ask: 'Qué conviene derivar', enun: I('xe' + sup('2x')),
      bien: 'La x: al derivarla queda 1',
      mal: [['La exponencial', 'Si derivas e' + sup('2x') + ' e integras x, sale x' + sup(2) + '/2: la integral nueva es peor.'],
        ['Las dos a la vez', 'Por partes, una se deriva (u) y la otra se integra (dv).'],
        ['Ninguna: sale directo', 'xe' + sup('2x') + ' no está en la tabla: es un producto.']],
      por: 'u' + IGUAL + 'x baja a du' + IGUAL + 'dx; dv' + IGUAL + 'e' + sup('2x') + ' dx se integra fácil.' },
    { id: 'u-ln', nivel: 2, ask: 'Qué conviene derivar', enun: I('x' + sup(2) + NBSP + 'ln' + NBSP + 'x'),
      bien: 'ln x: el logaritmo va primero',
      mal: [['x' + sup(2) + ': la potencia va primero', 'El logaritmo va antes que la potencia: además, ln x no se integra directo.'],
        ['Las dos a la vez', 'Por partes, una se deriva (u) y la otra se integra (dv).'],
        ['Ninguna: sale directo', 'x' + sup(2) + ' ln x no está en la tabla: es un producto.']],
      por: 'Orden para elegir u: logaritmo, potencia, trigonométrica, exponencial.' },
    { id: 'falta-x', nivel: 2, ask: 'Sale con cambio de variable', enun: I('e' + sup('x' + sup(2))),
      bien: 'No: du es 2x dx y no hay x',
      mal: [['Sí: da e' + sup('x' + sup(2)) + '\u00a0+\u00a0C', 'Su derivada es 2xe' + sup('x' + sup(2)) + ', no e' + sup('x' + sup(2)) + '.'],
        ['Sí: da e' + sup('x' + sup(2)) + '/(2x)\u00a0+\u00a0C', 'Un número se ajusta; una x, no: dividir entre 2x no se puede.'],
        ['Sí: da ½ e' + sup('x' + sup(2)) + '\u00a0+\u00a0C', 'Su derivada es xe' + sup('x' + sup(2)) + ': falta la x.']],
      por: 'Con u' + IGUAL + 'x' + sup(2) + ', du' + IGUAL + '2x dx, y en la integral no hay x que lo complete.' },
    { id: 'dx', nivel: 2, ask: 'Qué pasa al cambiar de variable', enun: 'El dx de ' + I('cos(4x)') + ', con u' + IGUAL + '4x',
      bien: 'Cambia: dx = du/4',
      mal: [['Se queda igual', 'Con u adentro y dx afuera, la integral mezcla dos variables.'],
        ['Cambia: dx = 4 du', 'Al revés: du' + IGUAL + '4 dx, así que dx' + IGUAL + 'du/4.'],
        ['Desaparece', 'No desaparece: dx se vuelve du/4.']],
      por: 'du' + IGUAL + '4 dx, así que dx' + IGUAL + 'du/4.' },
    { id: 'regresar', nivel: 2, ask: 'Qué le falta', enun: '¼ sen u\u00a0+\u00a0C, con u' + IGUAL + '4x',
      bien: 'Regresar a x: ¼ sen(4x)\u00a0+\u00a0C',
      mal: [['Nada: ya está', 'La respuesta va con x: u era sólo un nombre para 4x.'],
        ['Quitar la C', 'La C se queda: es una integral indefinida.'],
        ['Multiplicar por 4', 'El ¼ ya está bien: viene de dx' + IGUAL + 'du/4.']],
      por: 'u era un nombre para 4x: al final se regresa a x.' },
    { id: 'signo-partes', nivel: 2, ask: 'Qué signo lleva la integral que queda', enun: junto(INT + 'u' + NBSP + 'dv' + IGUAL + 'uv … ' + INT + 'v' + NBSP + 'du'),
      bien: 'Menos: uv − ' + INT + 'v du',
      mal: [['Más: uv + ' + INT + 'v du', 'Del producto, (uv)\'' + IGUAL + 'u\'v + uv\': al despejar, ' + INT + 'v du pasa restando.'],
        ['Depende de u', 'Siempre es menos: sale de la regla del producto.'],
        ['No lleva otra integral', 'Sí la lleva: ' + INT + 'v du, la que queda por hacer.']],
      por: 'De (uv)\'' + IGUAL + 'u\'v + uv\': ' + INT + 'u dv' + IGUAL + 'uv ' + MIN + ' ' + INT + 'v du.' },
    { id: 'area-ln', nivel: 2, ask: 'Cuánto vale el área', enun: 'Bajo y' + IGUAL + '1/x, de x' + IGUAL + '1 a x' + IGUAL + 'e',
      bien: '1',
      mal: [['e', 'Es ln e ' + MIN + ' ln 1' + IGUAL + '1 ' + MIN + ' 0: el área es el logaritmo, no x.'],
        ['e ' + MIN + ' 1', 'Eso sería el área bajo y' + IGUAL + '1. Bajo 1/x, la integral es ln x.'],
        ['0', 'ln 1' + IGUAL + '0, pero ln e' + IGUAL + '1: queda 1 ' + MIN + ' 0' + IGUAL + '1.']],
      por: 'ln e ' + MIN + ' ln 1' + IGUAL + '1 ' + MIN + ' 0' + IGUAL + '1.' },
    { id: 'puente', nivel: 3, ask: 'Cuánto vale el área', enun: 'Bajo y' + IGUAL + 'k/x, con k positivo, de x' + IGUAL + 'a a x' + IGUAL + 'b',
      bien: 'k ln(b/a)',
      mal: [['k ln(b ' + MIN + ' a)', 'ln b ' + MIN + ' ln a no es ln(b ' + MIN + ' a): es ln(b/a).'],
        ['k(b ' + MIN + ' a)', 'Eso sería bajo y' + IGUAL + 'k, una recta. Bajo k/x, la integral es k ln x.'],
        ['k/b ' + MIN + ' k/a', 'Eso es evaluar k/x, no su integral, k ln x.']],
      por: 'k ln b ' + MIN + ' k ln a' + IGUAL + 'k ln(b/a). Es el trabajo de un gas a temperatura fija, en física.' },
    { id: 'mala-u', nivel: 3, ask: 'Qué pasa si eliges al revés', enun: 'En ' + I('xe' + sup('x')) + ', con u' + IGUAL + 'e' + sup('x') + ' y dv' + IGUAL + 'x dx',
      bien: 'La integral que queda es peor',
      mal: [['Sale lo mismo, más rápido', 'Queda ' + INT + '(x' + sup(2) + '/2)e' + sup('x') + ' dx: la potencia subió.'],
        ['Sale con el signo contrario', 'No es cosa de signo: la integral nueva tiene x' + sup(2) + ' en lugar de x.'],
        ['No se puede elegir así', 'Sí se puede, pero no conviene: la potencia sube en lugar de bajar.']],
      por: 'v' + IGUAL + 'x' + sup(2) + '/2 y queda ' + INT + '(x' + sup(2) + '/2)e' + sup('x') + ' dx: más difícil que la de antes.' },
    { id: 'dos-veces', nivel: 3, ask: 'Cuántas veces va por partes', enun: I('x' + sup(3) + 'e' + sup('x')),
      bien: 'Tres: cada vuelta baja la potencia',
      mal: [['Una: con u' + IGUAL + 'x' + sup(3), 'Después de una vuelta queda ' + INT + '3x' + sup(2) + 'e' + sup('x') + ' dx, que todavía es un producto.'],
        ['Dos, como x' + sup(2) + 'e' + sup('x'), 'Cada vuelta baja la potencia en 1: de x' + sup(3) + ' a x' + sup(2) + ', a x y a 1.'],
        ['Ninguna: es cambio de variable', 'No hay derivada de adentro afuera: es un producto de x' + sup(3) + ' por e' + sup('x') + '.']],
      por: 'x' + sup(3) + ' baja a x' + sup(2) + ', a x y a 1: tres vueltas.' }
  ];
  function armaIdeas(nivel) {
    var lista = CONCEPTOS.filter(function (c) { return c.nivel <= nivel; });
    var c = azar(lista);
    var otras = c.mal.map(function (m) { return { val: valTxt(m[0]), err: m[1] + ' ' + c.por }; });
    return armar(c.enun, valTxt(c.bien), { otras: otras }, {
      tema: 'Los métodos de integración', ask: c.ask, texto: true, pasos: [c.por],
      datos: { subtipo: 'concepto', id: c.id, claves: ['texto:' + c.id] }
    });
  }

  M.metodosIntegracion = {
    EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto, plano: plano, largo: largo,
    crudo: { 'mi-tabla': armaTabla, 'mi-cambio': armaCambio, 'mi-partes': armaPartes, 'mi-ideas': armaIdeas }
  };
  M.GENERADORES['mi-tabla'] = sinRepetir(armaTabla);
  M.GENERADORES['mi-cambio'] = sinRepetir(armaCambio);
  M.GENERADORES['mi-partes'] = sinRepetir(armaPartes);
  M.GENERADORES['mi-ideas'] = sinRepetir(armaIdeas);
})();
