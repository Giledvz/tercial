/*
 * ejercicios-derivadas-trascendentes.js — generadores de la semana 26 (Matemáticas): las derivadas de las funciones
 * trascendentes. Las del seno, el coseno y la tangente (en el nivel 3, también la cotangente, la secante y la
 * cosecante), las de la exponencial y el logaritmo, y la regla de la cadena con ellas, para la práctica sin fin y el
 * reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Tres
 * generadores, con tres niveles cada uno. Todo sale exacto y sin calculadora: coeficientes enteros, x en radianes y,
 * para evaluar, sólo los ángulos notables (0, π/6, π/4, π/3, π/2 y π) y x = 0, 1 o e. Los valores van exactos (√3/2,
 * no 0.866; 3e; 2 ln 3) y cada derivada, simplificada como en La derivada: sin coeficientes 1, término por término en
 * el orden de la función, el producto como uv' + vu', el cociente sobre la de abajo al cuadrado ya simplificado y lo
 * que se repite como factor común («x²e³ˣ(3x + 2)», «x(2 ln x + 1)»).
 *
 *   dt-trig     la derivada de c·sen x, c·cos x y c·tan x, solas o sumadas con otras y con una potencia de x (en el
 *               nivel 3, también c·cot x, c·sec x y c·csc x); y la derivada en un ángulo notable (0, π/2 y π en el
 *               nivel 1; todos en el 2 y el 3). Los errores: el signo menos donde no va o sin él donde sí va (el del
 *               coseno, el de las que empiezan con «co»), cambiar el coseno por el seno sin cambiar de función,
 *               sec x o sec x tan x en lugar de sec² x, la secante en lugar de la cosecante y la tangente en lugar de
 *               la cotangente, perder el número que multiplica, el exponente que no baja, la constante que se queda;
 *               en el punto, dar f(a) en lugar de f'(a), sustituir antes de derivar (sale 0) y cambiar en la tabla
 *               el seno por el coseno.
 *   dt-explog   la derivada de c·eˣ, c·aˣ y c·ln x (nivel 1), de c·logₐ x y de sumas de ellas (2 y 3); los
 *               logaritmos que se simplifican antes con sus propiedades: ln(xⁿ), ln(kxⁿ), ln(xⁿ/k), ln(k/xⁿ),
 *               ln(√x), ln(eᵏˣ), logₐ(xⁿ) (nivel 2), ln(xᵐeᵏˣ), ln(xᵐ/eᵏˣ), ln(eᵏˣ/xᵐ) y logₐ(kxⁿ) (nivel 3); y la
 *               derivada en x = 0, 1 o e. Los errores: derivar eˣ como potencia (xeˣ⁻¹), copiar aˣ sin ln a,
 *               dividir entre ln a, el logaritmo de x en lugar del de la base, 1/(cx) en lugar de c/x, confundir ln x
 *               con log x o con 1/x, olvidar ln a abajo o ponerlo arriba; en las propiedades, derivar ln k como 1/k,
 *               1/u sin la derivada de adentro, derivar sólo lo de adentro, olvidar el exponente que sale a
 *               multiplicar, tomar ln(x³) por (ln x)³, el signo del cociente, quedarse con kx o con la exponencial;
 *               en el punto, dar f(a), tomar e⁰ por 0 o por e, ln 1 = 0 antes de derivar y a¹ por 1.
 *   dt-cadena   la regla de la cadena con lo de adentro lineal, ax + b (nivel 1); con x² + b, ax² o x² + bx, las
 *               potencias senⁿ x y cosⁿ x, ln(kx) y aᵏˣ (nivel 2); el producto (xⁿ sen(ax), xⁿ cos(ax), xⁿeᵃˣ,
 *               xⁿ ln x) y el cociente (eᵃˣ/xⁿ, sen(ax)/xⁿ, cos(ax)/xⁿ, ln x/xⁿ, ln(ax)/xⁿ) en el nivel 3; y la
 *               derivada en un punto. Lo de adentro siempre es un polinomio, salvo en senⁿ x y cosⁿ x, que la lección
 *               enseña en Cuidado. Los errores: olvidar la derivada de adentro, el signo, dejar x adentro,
 *               meter u' adentro, derivar eᵘ como potencia o cambiar el exponente por su derivada, separar el
 *               logaritmo de una suma, voltear u'/u, confundir sen² x con sen(x²), no simplificar ln(kx); en el
 *               producto, derivar factor por factor, un solo término, la resta del cociente; en el cociente, el
 *               orden de la resta, el cociente de las derivadas, no elevar al cuadrado y sumar en vez de restar.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una
 * correcta, y cada falsa es un error real con su explicación. Cada val trae { k, h }: la clave para comparar y lo
 * que se ve; en los valores, la clave es el número mismo, así que dos opciones que valen lo mismo no salen juntas.
 * meta.datos guarda las claves del ejercicio. Ninguno repite un ejemplo resuelto de la lección (EN_LA_LECCION) ni un
 * ejercicio de la tarea (EN_LA_TAREA). En el nivel 2, el del reto, cada pregunta cabe en el reto: la pregunta y el
 * enunciado juntos, hasta 120 caracteres; cada opción, hasta 45; y los pasos, el «porque», hasta 170.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NBSP = ' ';   // «f(x) = …», «en x = π/6» y «3 sen x» no se parten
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
  // Un entero de 2 a m, con su signo al azar.
  function conSigno(m) { return (coin() ? 1 : -1) * rint(2, m); }

  /* ---------- Escritura ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  function nb(s) { return String(s).replace(/ /g, NBSP); }
  function sup(e) { return '<sup>' + nb(e) + '</sup>'; }
  function sub(e) { return '<sub>' + e + '</sub>'; }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function negritas(s) { return '<b>' + s + '</b>'; }
  function sinEtiquetas(h) { return String(h).replace(/<[^>]+>/g, ''); }
  // Las fracciones apiladas, en un renglón (para los pasos y los errores): «3/x», «5/(x ln 2)», «(2x + 3)/(x² + 3x)».
  function enLinea(h) {
    return String(h).replace(/<span class="fr"><span class="fr__n">(.*?)<\/span><span class="fr__d">(.*?)<\/span><\/span>/g, function (_, n, d) {
      var arriba = /[\s +−·]/.test(sinEtiquetas(n).replace(/\([^()]*\)/g, '')) ? '(' + n + ')' : n;
      var abajo = /^(\d+|[a-zπ](<sup>[^<]*<\/sup>)?)$/.test(d) ? d : '(' + d + ')';
      return arriba + '/' + abajo;
    });
  }
  function lista(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1]; }
  // Un polinomio en x, de mayor a menor potencia: c[g] es el coeficiente de x^g. «3x² − 5x + 1», «x² + 3x».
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

  /* ---------- Las funciones ---------- */
  // «sen x», «cos(3x − 2)», «sen² x», «sec² x», «tan(x²)».
  function ap(nombre, arg, pot) {
    var cab = nombre + (pot > 1 ? sup(pot) : '');
    return arg === 'x' ? cab + NBSP + 'x' : cab + '(' + nb(arg) + ')';
  }
  function lnDe(arg) { return arg === 'x' || /^\d+$/.test(arg) ? 'ln' + NBSP + arg : 'ln(' + nb(arg) + ')'; }
  function logDe(a, arg) { return 'log' + sub(a) + (arg === 'x' ? NBSP + 'x' : '(' + nb(arg) + ')'); }
  function ex(u) { return 'e' + sup(u); }
  function pot(a, u) { return a + sup(u); }
  var SEN = ap('sen', 'x'), COS = ap('cos', 'x'), TAN = ap('tan', 'x'), COT = ap('cot', 'x'), SEC = ap('sec', 'x'),
    CSC = ap('csc', 'x'), SEC2 = ap('sec', 'x', 2), CSC2 = ap('csc', 'x', 2), LNX = lnDe('x'), EX = ex('x');
  var EU = ex('u');

  /* ---------- Los términos ---------- */
  // Un término: el coeficiente entero c y sus factores ya en orden, { t, h }, con t = 'x' (una potencia de x), 'e'
  // (e con su exponente o el número e), 'a' (aˣ), 'f' (una función con nombre: sen x, ln x…) o 'p' (un paréntesis).
  // Devuelve { s: el signo, h: lo que se ve sin el signo }, o null si c = 0. «3 sen x», «2x cos(x²)», «3 · 2ˣ ln 2».
  function T(c, fs) {
    if (!c) return null;
    fs = (fs || []).filter(Boolean);
    var a = Math.abs(c), h = '', prev = '';
    if (a !== 1 || !fs.length) { h = String(a); prev = 'n'; }
    for (var i = 0; i < fs.length; i++) {
      var f = fs[i];
      if (prev) h += f.t === 'a' && (prev === 'n' || prev === 'x') ? NBSP + '·' + NBSP : (f.t === 'f' || prev === 'f' || f.t === 'a' || prev === 'a') ? NBSP : '';
      h += f.h;
      prev = f.t;
    }
    return { s: c < 0 ? -1 : 1, h: h };
  }
  function X(n) { return n > 0 ? { t: 'x', h: 'x' + (n > 1 ? sup(n) : '') } : null; }
  function Fn(h) { return { t: 'f', h: h }; }
  function Ex(u) { return { t: 'e', h: ex(u) }; }
  var E1 = { t: 'e', h: 'e' };
  function Ba(a, u) { return { t: 'a', h: pot(a, u) }; }
  function Pa(h) { return { t: 'p', h: '(' + nb(h) + ')' }; }
  // Un término que es una fracción: el signo de s, y arriba y abajo.
  function Tf(s, arriba, abajo) { return s ? { s: s < 0 ? -1 : 1, h: fr(arriba, abajo) } : null; }
  // n/d reducida: un entero o una fracción.
  function Tq(n, d) {
    var g = mcd(n, d); n /= g; d /= g;
    if (d < 0) { n = -n; d = -d; }
    return d === 1 ? T(n, []) : Tf(n, Math.abs(n), d);
  }
  function neg(t) { return t && { s: -t.s, h: t.h }; }
  function suma(ts) {
    ts = ts.filter(Boolean);
    if (!ts.length) return '0';
    return ts.map(function (t, i) { return i ? (t.s < 0 ? ' ' + MIN + ' ' : ' + ') + t.h : (t.s < 0 ? MIN : '') + t.h; }).join('');
  }
  function uno(t) { return suma([t]); }

  /* ---------- Números exactos: (a + b√k)/d ---------- */
  function norma(x) {
    var a = x.a, b = x.b, k = x.k || 1, d = x.d || 1;
    if (k === 1) { a += b; b = 0; }
    if (!a && !b) return { a: 0, b: 0, k: 1, d: 1 };
    if (!b) k = 1;
    if (d < 0) { a = -a; b = -b; d = -d; }
    var g = mcd(mcd(a, b), d);
    return { a: a / g, b: b / g, k: k, d: d / g };
  }
  function q(n, d) { return norma({ a: n, b: 0, k: 1, d: d || 1 }); }
  function r(b, k, d) { return norma({ a: 0, b: b, k: k, d: d || 1 }); }
  function qSuma(x, y) {
    return norma({ a: x.a * y.d + y.a * x.d, b: x.b * y.d + y.b * x.d, k: x.b ? x.k : y.k, d: x.d * y.d });
  }
  function qPor(x, c) { return norma({ a: x.a * c, b: x.b * c, k: x.k, d: x.d }); }
  function qNum(x) { return (x.a + x.b * Math.sqrt(x.k)) / x.d; }
  // Cómo se ve: «2√3», «√3/2» (apilada), «(2√3 + 1)/2»; en un renglón, «(2√3 + 1)/2».
  function qHtml(x, enRenglon) {
    var rad = x.b ? (Math.abs(x.b) === 1 ? '' : Math.abs(x.b)) + '√' + x.k : '';
    var arriba, signo = '', compuesto = false;
    if (!x.b) { arriba = String(Math.abs(x.a)); if (x.a < 0) signo = MIN; }
    else if (!x.a) { arriba = rad; if (x.b < 0) signo = MIN; }
    else {
      compuesto = true;
      if (x.a > 0) arriba = x.a + (x.b > 0 ? ' + ' : ' ' + MIN + ' ') + rad;
      else if (x.b > 0) arriba = rad + ' ' + MIN + ' ' + Math.abs(x.a);
      else { arriba = Math.abs(x.a) + ' + ' + rad; signo = MIN; }
      arriba = nb(arriba);
    }
    if (x.d === 1) return signo + (signo && compuesto ? '(' + arriba + ')' : arriba);
    if (enRenglon) return signo + (compuesto ? '(' + arriba + ')' : arriba) + '/' + x.d;
    return signo + fr(arriba, x.d);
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
      s = s.replace(/<sup>([^<>]*)<\/sup>/g, function (_, e) { var p = e.replace(/[\s ]+/g, ''); return '^' + (p.length > 1 ? '(' + p + ')' : p); });
    } while (s !== antes);
    s = s.replace(/<sub>([^<>]*)<\/sub>/g, '_$1')
      .replace(/<span class="fr"><span class="fr__n">(.*?)<\/span><span class="fr__d">(.*?)<\/span><\/span>/g, function (_, n, d) { return grupo(n) + '/' + grupo(d); });
    return s.replace(/<[^>]+>/g, '').replace(/[\s ]+/g, '').replace(/−/g, '-');
  }

  /* ---------- Respuestas: { k: clave para comparar, h: lo que se ve } ---------- */
  function valH(h) { return { k: 't:' + plano(h), h: h }; }
  function valQ(x) { return { k: 'v:' + qNum(x).toFixed(9), h: qHtml(x) }; }
  function valV(h, v) { return { k: 'v:' + v.toFixed(9), h: h }; }

  /* ---------- Lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve matematicas/derivadas-trascendentes.html: las escenas (sen x, con sus pendientes
     en 0, π/2, π, 3π/2 y 2π, y eˣ en −1, 0.3 y 1.2); las reglas (cos x, tan x como sen x/cos x, cot x, sec x, csc x,
     4 sen x, 10ˣ, ln x, log₂ x, ln(x³) = 3 ln x); la cadena (cos(x² + 1), e^(x²), ln(x² + 4)), el producto x² sen x
     y el cociente eˣ/x; la comparación (x², 2ˣ, xᵉ y eˣ); las trampas (sen(3x), sen² x, sen(x²), e^(2x), ln 5 y
     ln(3x)); y los dos ejemplos: x³ sen(2x), también en π/4, y ln(x⁵/(x² + 1)) = 5 ln x − ln(x² + 1), en 1.
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-derivadas-trascendentes.html). Nace vacía.
     Cómo se arma la clave (las dos listas usan la misma). Se escribe la función tal como la escribe la práctica, sin
     espacios, con el guion de teclado como signo menos, ^ para las potencias (entre paréntesis si el exponente tiene
     más de un carácter: «e^(2x)», «e^(x^2)», «sen^2x») y _ para la base del logaritmo («log_2x»):
       - los términos van en este orden: las potencias de x de mayor a menor; luego sen, cos, tan, cot, sec y csc;
         luego eˣ, aˣ, ln y log; y al final el número solo: «3x^2+5senx-2cosx», «x+4e^x», «5e^x-3»;
       - sin coeficientes 1 («senx», no «1senx»); un número por aˣ lleva su punto: «3·2^x»;
       - si la función no es x sola, va entre paréntesis: «sen(3x)», «cos(x^2+1)», «ln(3x)», «log_2(x^5)»; la de x
         sola, no: «4senx», «lnx»; la potencia de una función va pegada a su nombre: «sen^2x»;
       - un producto, factor por factor en este orden: el número, la potencia de x, la exponencial y la función:
         «x^3sen(2x)», «x^2e^(3x)», «x^2lnx»; un cociente, con su de arriba y su de abajo, cada uno entre paréntesis
         si tiene una suma o una resta afuera de sus paréntesis: «e^(2x)/x^3», «lnx/x^2», «ln(x^5/(x^2+1))».
       'f|función'      cualquier ejercicio que derive esa función, se pida lo que se pida: 'f|4senx', 'f|ln(3x)'.
       'f|función|a'    sólo la derivada en x = a, con a como la escribe la práctica: '0', '1', 'e', 'π', 'π/6',
                        'π/4', 'π/3' o 'π/2': 'f|x^3sen(2x)|π/4'.
     Un logaritmo que se simplifica antes lleva también la clave de la función ya simplificada, si es un solo
     término: «ln(x^3)» lleva 'f|ln(x^3)' y 'f|3lnx'; «ln(e^(2x))», 'f|ln(e^(2x))' y 'f|2x'. Basta que una de las
     claves de un ejercicio esté en la lista para que no salga. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // las escenas
    'f|senx', 'f|e^x',
    // las reglas
    'f|cosx', 'f|tanx', 'f|senx/cosx', 'f|cotx', 'f|secx', 'f|cscx', 'f|4senx',
    'f|10^x', 'f|lnx', 'f|log_2x', 'f|ln(x^3)', 'f|3lnx',
    // la cadena, el producto y el cociente
    'f|cos(x^2+1)', 'f|e^(x^2)', 'f|ln(x^2+4)', 'f|x^2senx', 'f|e^x/x',
    // la comparación
    'f|x^2', 'f|2^x', 'f|x^e',
    // las trampas
    'f|sen(3x)', 'f|sen^2x', 'f|sen(x^2)', 'f|e^(2x)', 'f|ln5', 'f|ln(3x)',
    // ejemplo 1 y ejemplo 2
    'f|x^3sen(2x)', 'f|x^3sen(2x)|π/4', 'f|ln(x^5/(x^2+1))', 'f|ln(x^5/(x^2+1))|1', 'f|5lnx-ln(x^2+1)'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-derivadas-trascendentes.html): sus 160 claves, de excluir-practica.json
    'f|-senx', 'f|10cosx', 'f|-11cosx', 'f|-senx+cosx', 'f|cosx-12', 'f|x^4-12cosx', 'f|x^2-senx+6', 'f|3senx-10cosx',
    'f|4x^3-6x+5senx', 'f|-11senx-cosx', 'f|2x^5+7cosx-3', 'f|-x^3+8x+6senx', 'f|x^5+senx-cosx', 'f|x^5+x^4-10senx',
    'f|12x-5cosx', 'f|-tanx', 'f|10tanx', 'f|x^2+cotx', 'f|secx-6', 'f|12cscx', 'f|-10cotx', 'f|tanx+secx',
    'f|-cotx+cscx', 'f|-x^5+2tanx', 'f|-x^4+3secx', 'f|x^3+tanx-cotx', 'f|4x-3cscx', 'f|x^5+e^x', 'f|12e^x', 'f|6^x',
    'f|11·2^x', 'f|11lnx', 'f|x^2-7lnx+1', 'f|log_7x', 'f|9log_4x', 'f|e^x-8^x', 'f|e^x+e', 'f|4^x-2lnx',
    'f|-e^x+11lnx', 'f|-x^5+4e^x+3lnx', 'f|9^x+log_9x', 'f|-x^4+log_6x+9', 'f|-5lnx+12log_5x', 'f|x^3+x-6e^x',
    'f|7^x+7lnx-7', 'f|ln(10x)', 'f|ln(x^5)+ln(x^2)', 'f|7lnx', 'f|ln(1/x^2)', 'f|-2lnx', 'f|ln(e^(-x))', 'f|-x',
    'f|ln(e^(x^3))', 'f|x^3', 'f|log_4(x^3)', 'f|3log_4x', 'f|ln(√(x^3))', 'f|7ln(2x^3)', 'f|ln(x^2e^3)',
    'f|ln(6x)-ln(2x)', 'f|ln3', 'f|log_2(x^4/8)', 'f|ln(x^4e^x)', 'f|ln((3x+1)^4)', 'f|4ln(3x+1)', 'f|ln(x^2(x^2+1))',
    'f|ln((x^2+7)/x^3)', 'f|sen(x+3)', 'f|e^(-3x+1)', 'f|cos(10x)', 'f|e^(-x)', 'f|sen(-6x+1)', 'f|ln(x+7)',
    'f|3^(2x+1)', 'f|-e^(3x+2)', 'f|cos(x^3+5)', 'f|sen(x^2+2x)', 'f|e^(x^3)', 'f|ln(x^3+8)', 'f|7cos(x^2-2)',
    'f|tan(-x+1)', 'f|e^(3x^2-1)', 'f|5^(x^2)', 'f|ln(x^2+4x+1)', 'f|-sen(x^3-x)', 'f|-sen^3x', 'f|6cos^2x',
    'f|-cos^3x', 'f|cos(x^3)', 'f|sen(x^4)+e^(3x)', 'f|e^(2x)-e^(-2x)', 'f|x^4senx', 'f|xcos(5x)', 'f|6x^2cosx',
    'f|x^3cos(6x)', 'f|senxcosx', 'f|xsen(x^2)', 'f|x^4e^x', 'f|4xe^(2x)', 'f|x^5e^(2x)', 'f|x^2e^(-3x)', 'f|10xlnx',
    'f|6x^3lnx', 'f|e^xsenx', 'f|e^xcosx', 'f|e^(2x)sen(3x)', 'f|2e^x/x^4', 'f|e^(-x)/x', 'f|6e^(2x)/x^2',
    'f|e^(5x)/x^4', 'f|e^(x^2)/x', 'f|e^x/(e^x+1)', 'f|senx/x^3', 'f|cosx/x^4', 'f|sen(5x)/x', 'f|3cos(2x)/x',
    'f|4lnx/x^2', 'f|ln(6x)/x^2', 'f|7cosx|π/2', 'f|10x+4senx|π', 'f|12senx-2cosx|π/6', 'f|2secx|π/3',
    'f|-x^2+5e^x|0', 'f|x^3+3lnx|1', 'f|x^2+4lnx|e', 'f|4^x|1', 'f|3^(2x)|0', 'f|10cos(2x)|π/4', 'f|ln(x^2+2x)|1',
    'f|cos^3x|π/3', 'f|x^2cosx|π', 'f|x^3lnx|e', 'f|senx/x|π/2', 'f|e^(2x)senx|0', 'f|2x+e^(2x)|0', 'f|2tanx|π/4',
    'f|sen(3x)+cosx|0', 'f|2cosx|π/2', 'f|ln(2x-1)|1', 'f|2e^x|1', 'f|-x+2senx', 'f|xe^(-x)', 'f|e^x-xe',
    'f|senx+cosx', 'f|11cosx', 'f|cos(5x)', 'f|e^(4x)', 'f|8^x', 'f|ln(x^2+9)', 'f|8sen^2x', 'f|x^5e^x', 'f|e^(6x)/x',
    'f|10e^(2x)|0', 'f|-8cosx+9|π/6', 'f|4tanx|π/4', 'f|6cotx|π/6', 'f|6xe^(-x)|1', 'f|12·2^x|0', 'f|3ln(x+1)+4|0',
    'f|2sen(x/2)+5|π/3'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }
  M.derivadasTrascendentes = { EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto, plano: plano };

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
  function cola(pasos) { return ' ' + pasos.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }
  function claves(funcion, a) {
    var f = 'f|' + plano(funcion);
    return a === undefined ? [f] : [f, f + '|' + plano(a)];
  }
  function enunciado(funcion, a) { return 'f(x)' + IGUAL + funcion + (a === undefined ? '' : ', en x' + IGUAL + a); }
  // El ejercicio, ya con sus opciones.
  function ejercicio(o) {
    var tail = cola(o.pasos);
    var pon = function (c) { return c && c.val ? { val: c.val, err: c.err + tail } : null; };
    var datos = o.datos || {};
    datos.claves = o.claves;
    return armar(o.enunciado, o.correcta, {
      fijas: (o.fijas || []).map(pon), otras: (o.otras || []).map(pon), respaldo: (o.respaldo || []).map(pon)
    }, { tema: o.tema, ask: o.ask || 'La derivada', texto: false, pasos: o.pasos, datos: datos });
  }

  /* ================= Los términos de f(x) =================
     { tipo, c, … }: 'pot' c·xⁿ (n ≥ 1) · 'cte' c · 'trig' c·f(x), con f = sen, cos, tan, cot, sec o csc · 'exp' c·eˣ ·
     'base' c·aˣ · 'ln' c·ln x · 'log' c·logₐ x. */
  var TRIG3 = ['sen', 'cos', 'tan'], NUEVAS = ['cot', 'sec', 'csc'], TRIG6 = TRIG3.concat(NUEVAS);
  var ORDEN_TRIG = { sen: 0, cos: 1, tan: 2, cot: 3, sec: 4, csc: 5 };
  var BASES = [2, 3, 5, 7, 10], BASES_LOG = [2, 3, 5, 10];
  function con(p, c) { var o = {}; for (var k in p) o[k] = p[k]; o.c = c; return o; }
  function orden(p) {
    switch (p.tipo) {
      case 'pot': return -p.n;
      case 'trig': return 10 + ORDEN_TRIG[p.f];
      case 'exp': return 20;
      case 'base': return 21 + p.a / 100;
      case 'ln': return 22;
      case 'log': return 23 + p.a / 100;
      default: return 30;
    }
  }
  function ordena(ps) { return ps.slice().sort(function (a, b) { return orden(a) - orden(b); }); }
  function verT(p) {
    switch (p.tipo) {
      case 'pot': return T(p.c, [X(p.n)]);
      case 'cte': return T(p.c, []);
      case 'trig': return T(p.c, [Fn(ap(p.f, 'x'))]);
      case 'exp': return T(p.c, [Ex('x')]);
      case 'base': return T(p.c, [Ba(p.a, 'x')]);
      case 'ln': return T(p.c, [Fn(LNX)]);
      case 'log': return T(p.c, [Fn(logDe(p.a, 'x'))]);
    }
  }
  // La derivada de c·f(u), por los factores de u' (pre) y su número m (ya multiplicado por c).
  function dTrig(f, m, u, pre) {
    pre = pre || [];
    switch (f) {
      case 'sen': return T(m, pre.concat([Fn(ap('cos', u))]));
      case 'cos': return T(-m, pre.concat([Fn(ap('sen', u))]));
      case 'tan': return T(m, pre.concat([Fn(ap('sec', u, 2))]));
      case 'cot': return T(-m, pre.concat([Fn(ap('csc', u, 2))]));
      case 'sec': return T(m, pre.concat([Fn(ap('sec', u)), Fn(ap('tan', u))]));
      case 'csc': return T(-m, pre.concat([Fn(ap('csc', u)), Fn(ap('cot', u))]));
    }
  }
  function derT(p) {
    switch (p.tipo) {
      case 'pot': return T(p.c * p.n, [X(p.n - 1)]);
      case 'cte': return null;
      case 'trig': return dTrig(p.f, p.c, 'x', []);
      case 'exp': return T(p.c, [Ex('x')]);
      case 'base': return T(p.c, [Ba(p.a, 'x'), Fn(lnDe(String(p.a)))]);
      case 'ln': return Tf(p.c, Math.abs(p.c), 'x');
      case 'log': return Tf(p.c, Math.abs(p.c), 'x' + NBSP + lnDe(String(p.a)));
    }
  }
  // Las fórmulas, para los pasos y los errores: «(sen x)' = cos x».
  function formula(f) { return '(' + ap(f, 'x') + ')\'' + IGUAL + uno(dTrig(f, 1, 'x')); }

  // Los errores con una trigonométrica: c·f(u) con los factores de u' en pre. Cada uno, { t: el término, err }.
  function erroresTrig(f, m, u, pre) {
    var e = [];
    function o(c, fs, err) { e.push({ t: T(c, (pre || []).concat(fs)), err: err }); }
    function g(n, p) { return Fn(ap(n, u, p)); }
    switch (f) {
      case 'sen':
        o(-m, [g('cos')], 'La derivada del seno no lleva signo menos: ' + formula('sen') + '.');
        o(-m, [g('sen')], MIN + SEN + ' es la derivada del coseno; la del seno es ' + COS + '.');
        break;
      case 'cos':
        o(m, [g('sen')], 'La derivada del coseno lleva signo menos: ' + formula('cos') + '.');
        o(-m, [g('cos')], 'El coseno se cambia por el seno: ' + formula('cos') + '.');
        break;
      case 'tan':
        o(m, [g('sec'), g('tan')], SEC + NBSP + TAN + ' es la derivada de la secante; la de la tangente es ' + SEC2 + '.');
        o(m, [g('sec')], 'Falta el cuadrado: ' + formula('tan') + '.');
        o(-m, [g('sec', 2)], 'La derivada de la tangente no lleva signo menos: ' + formula('tan') + '.');
        break;
      case 'cot':
        o(m, [g('csc', 2)], 'Las que empiezan con «co» llevan signo menos: ' + formula('cot') + '.');
        o(-m, [g('sec', 2)], 'La cotangente da cosecante, no secante: ' + formula('cot') + '.');
        o(-m, [g('csc'), g('cot')], MIN + CSC + NBSP + COT + ' es la derivada de la cosecante; la de la cotangente es ' + MIN + CSC2 + '.');
        break;
      case 'sec':
        o(-m, [g('sec'), g('tan')], 'La secante no lleva signo menos: el menos es de las que empiezan con «co». ' + formula('sec') + '.');
        o(m, [g('sec', 2)], SEC2 + ' es la derivada de la tangente; la de la secante es ' + SEC + NBSP + TAN + '.');
        o(m, [g('sec'), g('cot')], 'La secante da tangente, no cotangente: ' + formula('sec') + '.');
        break;
      case 'csc':
        o(m, [g('csc'), g('cot')], 'Las que empiezan con «co» llevan signo menos: ' + formula('csc') + '.');
        o(-m, [g('csc', 2)], MIN + CSC2 + ' es la derivada de la cotangente; la de la cosecante es ' + MIN + CSC + NBSP + COT + '.');
        o(-m, [g('csc'), g('tan')], 'La cosecante da cotangente, no tangente: ' + formula('csc') + '.');
        break;
    }
    return e;
  }
  // Los errores con un término de f(x).
  function erroresDe(p) {
    var c = p.c, a = Math.abs(c), e = [];
    function o(t, err) { e.push({ t: t, err: err }); }
    switch (p.tipo) {
      case 'pot':
        if (p.n > 1) o(T(c, [X(p.n - 1)]), 'En ' + uno(verT(p)) + ', el exponente ' + p.n + ' baja a multiplicar.');
        else o(T(c, [X(1)]), 'La derivada de ' + uno(verT(p)) + ' es ' + num(c) + ': la x se va.');
        break;
      case 'cte':
        o(T(c, []), 'La derivada de una constante es 0: el ' + num(c) + ' se va.');
        break;
      case 'trig':
        return erroresTrig(p.f, c, 'x', []);
      case 'exp':
        o(T(c, [X(1), Ex('x − 1')]), EX + ' no es una potencia de x: la x está arriba. Su derivada es ella misma, ' + EX + '.');
        o(null, EX + ' no es una constante: su derivada es ' + EX + ', no 0.');
        break;
      case 'base':
        o(T(c, [Ba(p.a, 'x')]), 'Sólo ' + EX + ' se copia igual: con base ' + p.a + ', se multiplica por ln' + NBSP + p.a + '.');
        o(T(c, [X(1), Ba(p.a, 'x − 1')]), 'La x está en el exponente: ' + pot(p.a, 'x') + ' no es una potencia de x.');
        o(Tf(c, T(a, [Ba(p.a, 'x')]).h, lnDe(String(p.a))), 'ln' + NBSP + p.a + ' multiplica, no divide.');
        o(T(c, [Ba(p.a, 'x'), Fn(LNX)]), 'El logaritmo es de la base, ' + p.a + ', no de x.');
        break;
      case 'ln':
        if (a !== 1) o(Tf(c, '1', a + 'x'), 'El ' + num(c) + ' multiplica: (' + uno(verT(p)) + ')\'' + IGUAL + num(c) + ' · 1/x' + IGUAL + num(c) + '/x.');
        o(Tf(c, a, 'x' + NBSP + lnDe('10')), 'ln' + NBSP + 'x es el logaritmo de base e: su derivada es 1/x, sin ln' + NBSP + '10.');
        o(Tf(-c, a, 'x' + sup(2)), MIN + '1/x' + sup(2) + ' es la derivada de 1/x; la de ln' + NBSP + 'x es 1/x.');
        break;
      case 'log':
        o(Tf(c, a, 'x'), '1/x es la derivada de ln' + NBSP + 'x. Con base ' + p.a + ', abajo va también ln' + NBSP + p.a + '.');
        o(Tf(c, T(a, [Fn(lnDe(String(p.a)))]).h, 'x'), 'ln' + NBSP + p.a + ' va abajo, dividiendo: 1/(x ln' + NBSP + p.a + ').');
        o(Tq2(c, p.a, 'x'), 'Abajo va ln' + NBSP + p.a + ', no ' + p.a + ': 1/(x ln' + NBSP + p.a + ').');
        break;
    }
    return e;
  }
  function unPaso(p) {
    var regla = '(' + uno(verT(con(p, 1))) + ')\'' + IGUAL;
    if (p.c === 1) return regla + negritas(enLinea(uno(derT(p)))) + '.';
    return regla + enLinea(uno(derT(con(p, 1)))) + (p.c === -1 ? ', y el signo menos de enfrente se queda: ' : ', y el ' + num(p.c) + ' se queda multiplicando: ') + negritas(enLinea(uno(derT(p)))) + '.';
  }
  // ¿Dos términos con la misma función? «6 cos x + 7 cos x» no se deja así.
  function repite(ts) {
    var vistas = {};
    return ts.filter(Boolean).some(function (t) {
      var m = t.h.match(/^<span class="fr"><span class="fr__n">(.*?)<\/span><span class="fr__d">(.*?)<\/span><\/span>$/);
      var firma = m ? 'fr:' + m[1].replace(/^\d+/, '') + '/' + m[2] : t.h.replace(/^\d+/, '').replace(/^\u00A0·\u00A0/, '·').replace(/^\u00A0/, '');
      if (vistas[firma]) return true;
      vistas[firma] = true;
      return false;
    });
  }
  // f(x) es una suma de términos: se deriva término por término. Cada distractor es un error en un solo término.
  function porTerminos(ps, tema, extra) {
    var funcion = suma(ps.map(verT));
    var ders = ps.map(derT);
    var correcta = valH(suma(ders));
    var pasos = ps.length === 1 ? [unPaso(ps[0])] : [
      'Término por término: ' + lista(ps.map(function (p) { return '(' + uno(verT(p)) + ')\'' + IGUAL + enLinea(uno(derT(p))); })) + '.',
      'Queda ' + negritas(enLinea(correcta.h)) + '.'];
    var fijas = [], otras = [];
    ps.forEach(function (p, i) {
      erroresDe(p).forEach(function (e, j) {
        var ds = ders.slice(); ds[i] = e.t;
        if (repite(ds)) return;
        var c = { val: valH(suma(ds)), err: e.err };
        if (j === 0 && !fijas.length && p.tipo !== 'pot' && p.tipo !== 'cte') fijas.push(c); else otras.push(c);
      });
    });
    if (ps.length === 1 && Math.abs(ps[0].c) !== 1) {
      otras.push({ val: valH(uno(derT(con(ps[0], ps[0].c < 0 ? -1 : 1)))), err: 'El ' + num(ps[0].c) + ' que multiplica se queda en la derivada.' });
    }
    return ejercicio({
      enunciado: enunciado(funcion), correcta: correcta, fijas: fijas, otras: otras, pasos: pasos, tema: tema,
      claves: claves(funcion).concat(extra || []), datos: { subtipo: 'terminos' }
    });
  }

  /* ================= Los ángulos notables ================= */
  var ANGULOS = ['0', 'π/6', 'π/4', 'π/3', 'π/2', 'π'];
  function angH(a) { return a === '0' || a === 'π' ? a : fr('π', a.slice(2)); }
  // El valor exacto de cada función y de su derivada en cada ángulo (null: no está definida). −π/2 sólo sirve para el
  // error de cambiar el seno por el coseno en π.
  var VAL = {
    sen: { '0': q(0), 'π/6': q(1, 2), 'π/4': r(1, 2, 2), 'π/3': r(1, 3, 2), 'π/2': q(1), 'π': q(0), '−π/2': q(-1) },
    cos: { '0': q(1), 'π/6': r(1, 3, 2), 'π/4': r(1, 2, 2), 'π/3': q(1, 2), 'π/2': q(0), 'π': q(-1), '−π/2': q(0) },
    tan: { '0': q(0), 'π/6': r(1, 3, 3), 'π/4': q(1), 'π/3': r(1, 3), 'π/2': null, 'π': q(0), '−π/2': null },
    cot: { '0': null, 'π/6': r(1, 3), 'π/4': q(1), 'π/3': r(1, 3, 3), 'π/2': q(0), 'π': null, '−π/2': q(0) },
    sec: { '0': q(1), 'π/6': r(2, 3, 3), 'π/4': r(1, 2), 'π/3': q(2), 'π/2': null, 'π': q(-1), '−π/2': null },
    csc: { '0': null, 'π/6': q(2), 'π/4': r(1, 2), 'π/3': r(2, 3, 3), 'π/2': q(1), 'π': null, '−π/2': q(-1) }
  };
  // G: lo que queda de la derivada sin su signo (cos x, sen x, sec² x, csc² x, sec x tan x, csc x cot x); SIGNO, el suyo.
  var G = {
    sen: VAL.cos, cos: VAL.sen,
    tan: { '0': q(1), 'π/6': q(4, 3), 'π/4': q(2), 'π/3': q(4), 'π/2': null, 'π': q(1), '−π/2': null },
    cot: { '0': null, 'π/6': q(4), 'π/4': q(2), 'π/3': q(4, 3), 'π/2': q(1), 'π': null, '−π/2': q(1) },
    sec: { '0': q(0), 'π/6': q(2, 3), 'π/4': r(1, 2), 'π/3': r(2, 3), 'π/2': null, 'π': q(0), '−π/2': null },
    csc: { '0': null, 'π/6': r(2, 3), 'π/4': r(1, 2), 'π/3': q(2, 3), 'π/2': q(0), 'π': null, '−π/2': q(0) }
  };
  var SIGNO = { sen: 1, cos: -1, tan: 1, cot: -1, sec: 1, csc: -1 };
  var COMPLEMENTO = { '0': 'π/2', 'π/6': 'π/3', 'π/3': 'π/6', 'π/2': '0', 'π': '−π/2' };
  // La derivada de f en a: SIGNO · G.
  function derEn(f, a) { return G[f][a] ? qPor(G[f][a], SIGNO[f]) : null; }
  function enRenglon(x) { return qHtml(x, true); }
  function par(x) { return x.a < 0 || x.b < 0 ? '(' + enRenglon(x) + ')' : enRenglon(x); }
  // «4 · √3/2 − 2 · 1/2»: cada término de f'(x) con su valor.
  function sustituye(partes) {
    return partes.map(function (p, i) {
      var k = p.k, s = i ? (k < 0 ? ' ' + MIN + ' ' : ' + ') : (k < 0 ? MIN : '');
      if (!p.g) return s + Math.abs(k);
      return s + (Math.abs(k) === 1 ? par(p.g) : Math.abs(k) + ' · ' + par(p.g));
    }).join('');
  }

  /* ================= dt-trig ================= */
  var TEMA_TRIG = 'Seno, coseno y tangente';
  function trig(f, c) { return { tipo: 'trig', c: c === undefined ? nz(-9, 9) : c, f: f }; }
  function noTrig() { return coin(0.75) ? { tipo: 'pot', c: nz(-9, 9), n: rint(1, 4) } : { tipo: 'cte', c: nz(-9, 9) }; }
  function armaTrig(nivel) {
    var que = nivel === 1 ? sorteo([['una', 3], ['dos', 4], ['punto', 3]])
      : nivel === 2 ? sorteo([['dos', 2], ['tres', 4], ['punto', 4]])
        : sorteo([['una', 3], ['tres', 3], ['punto', 4]]);
    if (que === 'punto') return trigPunto(nivel);
    var fams = nivel === 3 ? TRIG6 : TRIG3, ps, fs;
    if (que === 'una') {
      ps = [trig(nivel === 3 && coin(0.8) ? azar(NUEVAS) : azar(TRIG3), conSigno(9))];
    } else if (que === 'dos') {
      fs = barajar(fams);
      ps = coin(0.5) ? [trig(fs[0]), trig(fs[1])] : [noTrig(), trig(fs[0])];
    } else {
      fs = barajar(fams).slice(0, 3);
      if (nivel === 3 && NUEVAS.indexOf(fs[0]) < 0 && NUEVAS.indexOf(fs[1]) < 0) fs[0] = azar(NUEVAS.filter(function (f) { return fs.indexOf(f) < 0; }));
      ps = coin(0.5) ? [noTrig(), trig(fs[0]), trig(fs[1])] : [trig(fs[0]), trig(fs[1]), trig(fs[2])];
    }
    return porTerminos(ordena(ps), TEMA_TRIG);
  }
  // La derivada en un ángulo notable: c₁f₁(x) + c₂f₂(x), o bx + c·f(x).
  function trigPunto(nivel) {
    var fams = nivel === 3 ? TRIG6 : TRIG3, angs = nivel === 1 ? ['0', 'π/2', 'π'] : ANGULOS, ps, a, fs, i;
    for (i = 0; i < 50; i++) {
      a = azar(angs);
      fs = barajar(fams);
      if (nivel === 3 && NUEVAS.indexOf(fs[0]) < 0 && NUEVAS.indexOf(fs[1]) < 0) fs[0] = azar(NUEVAS);
      ps = coin(0.3) ? [{ tipo: 'pot', c: nz(-9, 9), n: 1 }, trig(fs[0])] : [trig(fs[0]), trig(fs[1])];
      if (ps.every(function (p) { return p.tipo !== 'trig' || (G[p.f][a] && VAL[p.f][a]); })) break;
    }
    ps = ordena(ps);
    var funcion = suma(ps.map(verT)), aH = angH(a), aL = a;
    var partes = ps.map(function (p) { return p.tipo === 'pot' ? { k: p.c } : { k: p.c * SIGNO[p.f], g: G[p.f][a] }; });
    function total(fn) { return ps.reduce(function (s, p) { var v = fn(p); return v === undefined ? s : s && v ? qSuma(s, v) : null; }, q(0)); }
    var v = total(function (p) { return p.tipo === 'pot' ? q(p.c) : qPor(derEn(p.f, a), p.c); });
    var pasos = ['Primero se deriva: f\'(x)' + IGUAL + enLinea(suma(ps.map(derT))) + '.',
      'En x' + IGUAL + aL + ': ' + sustituye(partes) + IGUAL + negritas(enRenglon(v)) + '.'];
    var fijas = [], otras = [], respaldo = [];
    if (!ps.some(function (p) { return p.tipo === 'pot'; })) {
      var fa = total(function (p) { return qPor(VAL[p.f][a], p.c); });
      fijas.push({ val: valQ(fa), err: 'Ése es f(' + aL + '), lo que vale la función: falta derivar.' });
    }
    ps.forEach(function (p) {
      if (p.tipo !== 'trig') return;
      var mal, err;
      if (p.f === 'tan') { mal = VAL.sec[a]; err = 'Es ' + SEC2 + ', al cuadrado: ' + formula('tan') + '.'; }
      else { mal = qPor(derEn(p.f, a), -1); err = p.f === 'sen' || p.f === 'sec' ? 'La derivada ' + (p.f === 'sen' ? 'del seno' : 'de la secante') + ' no lleva signo menos: ' + formula(p.f) + '.' : 'La derivada ' + { cos: 'del coseno', cot: 'de la cotangente', csc: 'de la cosecante' }[p.f] + ' lleva signo menos: ' + formula(p.f) + '.'; }
      if (!mal) return;
      var w = total(function (o) { return o === p ? qPor(mal, p.c) : o.tipo === 'pot' ? q(o.c) : qPor(derEn(o.f, a), o.c); });
      if (w) otras.push({ val: valQ(w), err: err });
    });
    var b = COMPLEMENTO[a];
    if (b) {
      var w2 = total(function (p) { return p.tipo === 'pot' ? q(p.c) : derEn(p.f, b) ? qPor(derEn(p.f, b), p.c) : null; });
      if (w2) otras.push({ val: valQ(w2), err: 'Cambiaste el seno por el coseno: en x' + IGUAL + aL + ', sen' + NBSP + 'x' + IGUAL + enRenglon(VAL.sen[a]) + ' y cos' + NBSP + 'x' + IGUAL + enRenglon(VAL.cos[a]) + '.' });
    }
    if (qNum(v) !== 0) respaldo.push({ val: valQ(q(0)), err: 'Si sustituyes primero, te queda un número, y su derivada es 0: primero se deriva y luego se sustituye.' });
    return ejercicio({
      enunciado: enunciado(funcion, aH), correcta: valQ(v), fijas: fijas, otras: otras, respaldo: respaldo, pasos: pasos,
      tema: TEMA_TRIG, ask: 'La derivada en el punto', claves: claves(funcion, aH), datos: { subtipo: 'punto', a: a }
    });
  }

  /* ================= dt-explog ================= */
  var TEMA_EXP = 'Exponenciales y logaritmos';
  function lnA(a) { return lnDe(String(a)); }
  function armaExpLog(nivel) {
    var que = nivel === 1 ? sorteo([['exp', 3], ['base', 2], ['ln', 3], ['punto', 3]])
      : nivel === 2 ? sorteo([['log', 2], ['prop', 4], ['mezcla', 2], ['punto', 3]])
        : sorteo([['prop', 4], ['mezcla', 3], ['punto', 3]]);
    if (que === 'punto') return expPunto(nivel);
    if (que === 'prop') return expProp(nivel);
    var ps;
    if (que === 'exp') ps = coin(0.2) ? [{ tipo: 'exp', c: conSigno(9) }] : [{ tipo: 'exp', c: nz(-9, 9) }, noTrig()];
    else if (que === 'base') ps = [{ tipo: 'base', c: nz(-9, 9), a: azar(BASES) }].concat(coin(0.5) ? [{ tipo: 'pot', c: nz(-9, 9), n: rint(1, 4) }] : []);
    else if (que === 'ln') ps = coin(0.2) ? [{ tipo: 'ln', c: conSigno(9) }] : [{ tipo: 'ln', c: nz(-9, 9) }, noTrig()];
    else if (que === 'log') ps = [{ tipo: 'log', c: nz(-9, 9), a: azar(BASES_LOG) }].concat(coin(0.5) ? [{ tipo: 'pot', c: nz(-9, 9), n: rint(1, 4) }] : []);
    else {
      var tipos = barajar(['exp', 'base', 'ln', 'log']).slice(0, nivel === 2 ? 2 : 3);
      if (nivel === 3 && coin(0.5)) tipos[2] = 'pot';
      ps = tipos.map(function (t) {
        return t === 'pot' ? { tipo: 'pot', c: nz(-9, 9), n: rint(1, 4) } : t === 'base' ? { tipo: 'base', c: nz(-9, 9), a: azar(BASES) }
          : t === 'log' ? { tipo: 'log', c: nz(-9, 9), a: azar(BASES_LOG) } : { tipo: t, c: nz(-9, 9) };
      });
    }
    return porTerminos(ordena(ps), TEMA_EXP);
  }
  // Los logaritmos que se simplifican antes de derivar.
  function expProp(nivel) {
    var forma = nivel === 2 ? azar(['ln-pot', 'ln-k', 'ln-entre-k', 'ln-k-entre', 'ln-raiz', 'ln-e', 'log-pot'])
      : azar(['ln-k', 'ln-entre-k', 'ln-k-entre', 'log-pot', 'ln-x-e', 'ln-x-entre-e', 'ln-e-entre-x', 'log-k']);
    var c = coin(0.5) ? 1 : nz(-5, 5), n = rint(2, 9), k = rint(2, 9), a = azar(BASES_LOG), m = rint(1, 5), kk;
    var funcion, simple, extra = [], correcta, paso1, otras = [];
    var xn = 'x' + sup(n), cn = c * n, ac = Math.abs(c);
    function frx(s, t) { return Tf(s, Math.abs(s), t); }
    if (forma === 'ln-pot') {
      funcion = uno(T(c, [Fn(lnDe(xn))]));
      simple = uno(T(cn, [Fn(LNX)]));
      extra.push('f|' + plano(simple));
      paso1 = 'Simplifica antes: el exponente sale a multiplicar, ' + funcion + IGUAL + simple + '.';
      correcta = frx(cn, 'x');
      otras.push({ t: frx(c, 'x'), err: 'El exponente sale a multiplicar: ' + lnDe(xn) + IGUAL + n + NBSP + LNX + '.' });
      otras.push({ t: Tf(c, ac, xn), err: 'Con (ln' + NBSP + 'u)\'' + IGUAL + '1/u falta multiplicar por la derivada de adentro. Mejor, simplifica antes.' });
      otras.push({ t: T(cn, [X(n - 1)]), err: 'Derivaste lo de adentro, pero falta dividir entre él: (ln' + NBSP + 'u)\'' + IGUAL + 'u\'/u.' });
      if (n <= 3) otras.push({ t: Tf(cn, T(Math.abs(cn), [Fn(ap('ln', 'x', n - 1))]).h, 'x'), err: lnDe(xn) + ' no es (ln' + NBSP + 'x)' + sup(n) + ': el exponente es de la x.' });
    } else if (forma === 'ln-k') {
      n = rint(1, 9); xn = n > 1 ? 'x' + sup(n) : 'x'; cn = c * n;
      funcion = uno(T(c, [Fn(lnDe(k + xn))]));
      paso1 = 'Simplifica antes: ' + lnDe(k + xn) + IGUAL + 'ln' + NBSP + k + ' + ' + (n > 1 ? n + NBSP : '') + LNX + ', y ln' + NBSP + k + ' es constante: su derivada es 0.';
      correcta = frx(cn, 'x');
      otras.push({ t: [frx(cn, 'x'), Tq(c, k)], err: 'ln' + NBSP + k + ' es una constante: su derivada es 0, no 1/' + k + '.' });
      otras.push({ t: Tq2(c, k, xn), err: 'Con (ln' + NBSP + 'u)\'' + IGUAL + '1/u falta multiplicar por la derivada de adentro. Mejor, simplifica antes.' });
      if (n > 1) otras.push({ t: frx(c, 'x'), err: 'El exponente sale a multiplicar: ' + lnDe(xn) + IGUAL + n + NBSP + LNX + '.' });
      else otras.push({ t: frx(c * k, 'x'), err: lnDe(k + 'x') + IGUAL + 'ln' + NBSP + k + ' + ' + LNX + ': el ' + k + ' se va al derivar.' });
      otras.push({ t: T(c * k * n, [X(n - 1)]), err: 'Derivaste lo de adentro, pero falta dividir entre él: (ln' + NBSP + 'u)\'' + IGUAL + 'u\'/u.' });
    } else if (forma === 'ln-entre-k') {
      n = rint(1, 9); xn = n > 1 ? 'x' + sup(n) : 'x'; cn = c * n;
      funcion = uno(T(c, [Fn('ln(' + fr(xn, k) + ')')]));
      paso1 = 'Simplifica antes: ln(' + xn + '/' + k + ')' + IGUAL + (n > 1 ? n + NBSP : '') + LNX + ' ' + MIN + ' ln' + NBSP + k + ', y ln' + NBSP + k + ' es constante.';
      correcta = frx(cn, 'x');
      otras.push({ t: [frx(cn, 'x'), neg(Tq(c, k))], err: 'ln' + NBSP + k + ' es una constante: su derivada es 0, no 1/' + k + '.' });
      otras.push({ t: Tf(c, T(ac * k, []).h, xn), err: 'Con (ln' + NBSP + 'u)\'' + IGUAL + '1/u falta multiplicar por la derivada de adentro. Mejor, simplifica antes.' });
      if (n > 1) {
        otras.push({ t: frx(c, 'x'), err: 'El exponente sale a multiplicar: ' + lnDe(xn) + IGUAL + n + NBSP + LNX + '.' });
        otras.push({ t: TqX(cn, k, [X(n - 1)]), err: 'Derivaste lo de adentro, pero falta dividir entre él: (ln' + NBSP + 'u)\'' + IGUAL + 'u\'/u.' });
      } else otras.push({ t: Tq2(c, k, 'x'), err: 'El ' + k + ' no se queda: ln(x/' + k + ')' + IGUAL + LNX + ' ' + MIN + ' ln' + NBSP + k + ', y ln' + NBSP + k + ' se va.' });
    } else if (forma === 'ln-k-entre') {
      funcion = uno(T(c, [Fn('ln(' + fr(k, xn) + ')')]));
      paso1 = 'Simplifica antes: ln(' + k + '/' + xn + ')' + IGUAL + 'ln' + NBSP + k + ' ' + MIN + ' ' + n + NBSP + LNX + ', y ln' + NBSP + k + ' es constante.';
      correcta = frx(-cn, 'x');
      otras.push({ t: frx(cn, 'x'), err: 'El logaritmo de un cociente es una resta: ln' + NBSP + k + ' ' + MIN + ' ' + n + NBSP + LNX + '. El signo menos se queda.' });
      otras.push({ t: TqX(c, k, [X(n)]), err: 'Con (ln' + NBSP + 'u)\'' + IGUAL + '1/u falta multiplicar por la derivada de adentro. Mejor, simplifica antes.' });
      otras.push({ t: frx(-c, 'x'), err: 'El exponente sale a multiplicar: ' + n + NBSP + LNX + '.' });
      otras.push({ t: [Tq(c, k), frx(-cn, 'x')], err: 'ln' + NBSP + k + ' es una constante: su derivada es 0, no 1/' + k + '.' });
    } else if (forma === 'ln-raiz') {
      c = nz(-9, 9); ac = Math.abs(c);
      funcion = uno(T(c, [Fn('ln(√x)')]));
      paso1 = 'Simplifica antes: √x' + IGUAL + 'x' + sup('1/2') + ', así que ln(√x)' + IGUAL + '½' + NBSP + LNX + '.';
      correcta = Tq2(c, 2, 'x');
      otras.push({ t: Tq2(c, 2, '√x'), err: 'Ésa es la derivada de √x; falta el logaritmo: (ln' + NBSP + 'u)\'' + IGUAL + 'u\'/u.' });
      otras.push({ t: frx(2 * c, 'x'), err: '√x' + IGUAL + 'x' + sup('1/2') + ': sale ½ a multiplicar, no 2.' });
      otras.push({ t: frx(c, 'x'), err: 'Falta el ½: ln(√x)' + IGUAL + '½' + NBSP + LNX + '.' });
      otras.push({ t: Tf(c, ac, '√x'), err: 'Con (ln' + NBSP + 'u)\'' + IGUAL + '1/u falta multiplicar por la derivada de adentro. Mejor, simplifica antes.' });
    } else if (forma === 'ln-e') {
      kk = conSigno(9);
      var ekx = ex(num(kk) + 'x');
      funcion = uno(T(c, [Fn('ln(' + ekx + ')')]));
      simple = uno(T(c * kk, [X(1)]));
      extra.push('f|' + plano(simple));
      paso1 = 'Simplifica antes: ln y e se deshacen, ln(' + ekx + ')' + IGUAL + uno(T(kk, [X(1)])) + '.';
      correcta = T(c * kk, []);
      otras.push({ t: T(c * kk, [X(1)]), err: 'ln(' + ekx + ')' + IGUAL + uno(T(kk, [X(1)])) + ', pero falta derivar: (' + uno(T(kk, [X(1)])) + ')\'' + IGUAL + num(kk) + '.' });
      otras.push({ t: T(c * kk, [Ex(num(kk) + 'x')]), err: 'ln y e se deshacen: queda ' + uno(T(kk, [X(1)])) + ', sin la exponencial.' });
      otras.push({ t: Tf(c, ac, ekx), err: 'Con (ln' + NBSP + 'u)\'' + IGUAL + '1/u falta multiplicar por la derivada de adentro. Mejor, simplifica antes.' });
    } else if (forma === 'log-pot') {
      funcion = uno(T(c, [Fn(logDe(a, xn))]));
      simple = uno(T(cn, [Fn(logDe(a, 'x'))]));
      extra.push('f|' + plano(simple));
      paso1 = 'Simplifica antes: ' + funcion + IGUAL + simple + '.';
      correcta = frx(cn, 'x' + NBSP + lnA(a));
      otras.push({ t: frx(cn, 'x'), err: '1/x es la derivada de ln' + NBSP + 'x. Con base ' + a + ', abajo va también ln' + NBSP + a + '.' });
      otras.push({ t: frx(c, 'x' + NBSP + lnA(a)), err: 'El exponente sale a multiplicar: ' + logDe(a, xn) + IGUAL + n + NBSP + logDe(a, 'x') + '.' });
      otras.push({ t: Tf(cn, T(Math.abs(cn), [Fn(lnA(a))]).h, 'x'), err: 'ln' + NBSP + a + ' va abajo, dividiendo: 1/(x ln' + NBSP + a + ').' });
    } else if (forma === 'log-k') {
      n = rint(1, 9); xn = n > 1 ? 'x' + sup(n) : 'x'; cn = c * n;
      funcion = uno(T(c, [Fn(logDe(a, k + xn))]));
      paso1 = 'Simplifica antes: ' + logDe(a, k + xn) + IGUAL + logDe(a, String(k)).replace('(' + k + ')', NBSP + k) + ' + ' + (n > 1 ? n + NBSP : '') + logDe(a, 'x') + ', y el primero es constante.';
      correcta = frx(cn, 'x' + NBSP + lnA(a));
      otras.push({ t: frx(cn, 'x'), err: '1/x es la derivada de ln' + NBSP + 'x. Con base ' + a + ', abajo va también ln' + NBSP + a + '.' });
      otras.push({ t: [frx(cn, 'x' + NBSP + lnA(a)), Tq2(c, k, NBSP + lnA(a))], err: logDe(a, String(k)).replace('(' + k + ')', NBSP + k) + ' es una constante: su derivada es 0.' });
      otras.push({ t: Tq2(c, k, xn + NBSP + lnA(a)), err: 'Con 1/(u ln' + NBSP + a + ') falta multiplicar por la derivada de adentro. Mejor, simplifica antes.' });
      otras.push({ t: Tf(cn, T(Math.abs(cn), [Fn(lnA(a))]).h, 'x'), err: 'ln' + NBSP + a + ' va abajo, dividiendo: 1/(x ln' + NBSP + a + ').' });
    } else {
      // ln(xᵐeᵏˣ), ln(xᵐ/eᵏˣ) o ln(eᵏˣ/xᵐ)
      c = 1;
      kk = forma === 'ln-x-e' ? conSigno(9) : rint(1, 9);
      var xm = m > 1 ? 'x' + sup(m) : 'x', ek = ex((kk === 1 ? '' : kk === -1 ? MIN : num(kk)) + 'x'), kx = uno(T(kk, [X(1)]));
      if (forma === 'ln-x-e') {
        funcion = 'ln(' + xm + ek + ')';
        paso1 = 'Simplifica antes: ' + funcion + IGUAL + (m > 1 ? m + NBSP : '') + LNX + (kk < 0 ? ' ' + MIN + ' ' : ' + ') + uno(T(Math.abs(kk), [X(1)])) + '.';
        correcta = [frx(m, 'x'), T(kk, [])];
        otras.push({ t: frx(m, 'x'), err: 'ln(' + ek + ')' + IGUAL + kx + ', y su derivada es ' + num(kk) + ', no 0.' });
        otras.push({ t: [frx(m, 'x'), T(kk, [Ex(nb(sinEtiquetas(ek).slice(1)))])], err: 'ln y e se deshacen: ln(' + ek + ')' + IGUAL + kx + ', sin la exponencial.' });
        otras.push({ t: Tf(1, 1, xm + ek), err: 'Con (ln' + NBSP + 'u)\'' + IGUAL + '1/u falta multiplicar por la derivada de adentro. Mejor, simplifica antes.' });
      } else if (forma === 'ln-x-entre-e') {
        funcion = 'ln(' + fr(xm, ek) + ')';
        paso1 = 'Simplifica antes: ln(' + xm + '/' + ek + ')' + IGUAL + (m > 1 ? m + NBSP : '') + LNX + ' ' + MIN + ' ' + kx + '.';
        correcta = [frx(m, 'x'), T(-kk, [])];
        otras.push({ t: [frx(m, 'x'), T(kk, [])], err: 'El logaritmo de un cociente es una resta: ' + (m > 1 ? m + NBSP : '') + LNX + ' ' + MIN + ' ' + kx + '. El signo menos se queda.' });
        otras.push({ t: frx(m, 'x'), err: 'ln(' + ek + ')' + IGUAL + kx + ', y su derivada es ' + num(kk) + ', no 0.' });
        otras.push({ t: Tf(1, ek, xm), err: 'Con (ln' + NBSP + 'u)\'' + IGUAL + '1/u falta multiplicar por la derivada de adentro. Mejor, simplifica antes.' });
      } else {
        funcion = 'ln(' + fr(ek, xm) + ')';
        paso1 = 'Simplifica antes: ln(' + ek + '/' + xm + ')' + IGUAL + kx + ' ' + MIN + ' ' + (m > 1 ? m + NBSP : '') + LNX + '.';
        correcta = [T(kk, []), frx(-m, 'x')];
        otras.push({ t: [T(kk, []), frx(m, 'x')], err: 'El logaritmo de un cociente es una resta: ' + kx + ' ' + MIN + ' ' + (m > 1 ? m + NBSP : '') + LNX + '. El signo menos se queda.' });
        otras.push({ t: T(kk, []), err: 'Falta la derivada de ' + (m > 1 ? m + NBSP : '') + LNX + ', que es ' + m + '/x.' });
        otras.push({ t: Tf(1, xm, ek), err: 'Con (ln' + NBSP + 'u)\'' + IGUAL + '1/u falta multiplicar por la derivada de adentro. Mejor, simplifica antes.' });
      }
    }
    var corr = valH(suma([].concat(correcta)));
    var pasos = [paso1, 'Queda ' + negritas(enLinea(corr.h)) + '.'];
    return ejercicio({
      enunciado: enunciado(funcion), correcta: corr, pasos: pasos, tema: TEMA_EXP, claves: claves(funcion).concat(extra), datos: { subtipo: forma },
      otras: otras.map(function (o) { return { val: valH(suma([].concat(o.t))), err: o.err }; })
    });
  }
  // (n/d)·factores, reducida, con los factores arriba: «5x⁴/3», «2x⁴».
  function TqX(n, d, fs) {
    var g = mcd(n, d), a = n / g, b = d / g;
    if (b < 0) { a = -a; b = -b; }
    return b === 1 ? T(a, fs) : Tf(a, T(Math.abs(a), fs).h, b);
  }
  // c/(d·t) reducida, como término: «3/(2x)», «2/x».
  function Tq2(c, d, t) {
    var g = mcd(c, d), n = c / g, dd = d / g;
    return Tf(n, Math.abs(n), dd === 1 ? t.replace(/^\u00A0/, '') : dd + t);
  }
  // La derivada en x = 0, 1 o e.
  function expPunto(nivel) {
    var formas = nivel === 1 ? ['e-0', 'e-1', 'ln-1', 'a-0'] : nivel === 2 ? ['e-1', 'ln-1', 'a-0', 'a-1', 'ln-e', 'log-1'] : ['a-1', 'ln-e', 'log-1', 'lnpot-e', 'log-x2-1'];
    var forma = azar(formas), b = nz(-9, 9), c = nz(-9, 9), n = rint(2, 3), a = azar(forma.indexOf('log') === 0 ? BASES_LOG : BASES);
    var funcion, punto, dh, v, vh, paso2, otras = [], ps;
    var E = Math.E, L = Math.log(a);
    function opc(h, x, err) { otras.push({ val: valV(h, x), err: err }); }
    function sumaV(ts) { return suma(ts); }
    if (forma === 'e-0') {
      ps = [{ tipo: 'pot', c: b, n: 1 }, { tipo: 'exp', c: c }]; punto = '0';
      v = b + c; vh = num(v);
      paso2 = 'En x' + IGUAL + '0, e' + sup(0) + IGUAL + '1: ' + num(b) + (c < 0 ? ' ' + MIN + ' ' : ' + ') + Math.abs(c) + IGUAL + negritas(vh) + '.';
      opc(num(b), b, 'e' + sup(0) + IGUAL + '1, no 0: la derivada de ' + uno(T(c, [Ex('x')])) + ' en 0 vale ' + num(c) + '.');
      opc(num(c), c, 'Ése es f(0), lo que vale la función: falta derivar.');
      opc(sumaV([T(b, []), T(c, [E1])]), b + c * E, 'e' + sup(0) + IGUAL + '1, no e.');
      if (v !== 0) opc('0', 0, 'Si sustituyes primero, te queda un número, y su derivada es 0: primero se deriva y luego se sustituye.');
    } else if (forma === 'e-1') {
      ps = [{ tipo: 'pot', c: b, n: n }, { tipo: 'exp', c: c }]; punto = '1';
      v = n * b + c * E; vh = sumaV([T(n * b, []), T(c, [E1])]);
      paso2 = 'En x' + IGUAL + '1, e' + sup(1) + IGUAL + 'e: ' + negritas(vh) + '.';
      opc(sumaV([T(b, []), T(c, [E1])]), b + c * E, 'Ése es f(1), lo que vale la función: falta derivar.');
      opc(num(n * b + c), n * b + c, EX + ' no es una potencia de x: su derivada es ' + EX + ', que en 1 vale e.');
      opc(num(n * b), n * b, EX + ' no es una constante: su derivada es ' + EX + ', que en 1 vale e.');
    } else if (forma === 'ln-1') {
      ps = [{ tipo: 'pot', c: b, n: 2 }, { tipo: 'ln', c: c }]; punto = '1';
      v = 2 * b + c; vh = num(v);
      paso2 = 'En x' + IGUAL + '1: ' + num(2 * b) + (c < 0 ? ' ' + MIN + ' ' : ' + ') + Math.abs(c) + IGUAL + negritas(vh) + '.';
      opc(num(b), b, 'Ése es f(1), lo que vale la función: falta derivar.');
      opc(num(2 * b), 2 * b, 'ln' + NBSP + '1' + IGUAL + '0, pero primero se deriva: (ln' + NBSP + 'x)\'' + IGUAL + '1/x, que en 1 vale 1.');
      opc(num(b + c), b + c, 'El exponente baja a multiplicar: (' + uno(T(b, [X(2)])) + ')\'' + IGUAL + uno(T(2 * b, [X(1)])) + '.');
    } else if (forma === 'a-0' || forma === 'a-1') {
      c = nz(-9, 9); ps = [{ tipo: 'base', c: c, a: a }]; punto = forma === 'a-0' ? '0' : '1';
      var ca = forma === 'a-0' ? c : c * a;
      v = ca * L; vh = uno(T(ca, [Fn(lnA(a))]));
      paso2 = 'En x' + IGUAL + punto + ', ' + pot(a, punto) + IGUAL + (punto === '0' ? '1' : a) + ': ' + negritas(vh) + '.';
      opc(num(ca), ca, 'Sólo ' + EX + ' se copia igual: con base ' + a + ', se multiplica por ln' + NBSP + a + '.');
      if (punto === '0') opc('0', 0, 'La x está en el exponente: ' + pot(a, 'x') + ' no es una potencia de x.');
      else {
        opc(uno(T(c, [Fn(lnA(a))])), c * L, pot(a, 1) + IGUAL + a + ', no 1.');
        opc(num(c), c, 'La x está en el exponente: ' + pot(a, 'x') + ' no es una potencia de x.');
      }
      opc(uno(Tf(ca, Math.abs(ca), lnA(a))), ca / L, 'ln' + NBSP + a + ' multiplica, no divide.');
    } else if (forma === 'ln-e') {
      ps = [{ tipo: 'pot', c: b, n: 1 }, { tipo: 'ln', c: c }]; punto = 'e';
      v = b + c / E; vh = sumaV([T(b, []), Tf(c, Math.abs(c), 'e')]);
      paso2 = 'En x' + IGUAL + 'e: ' + negritas(enLinea(vh)) + '.';
      opc(sumaV([T(b, [E1]), T(c, [])]), b * E + c, 'Ése es f(e), lo que vale la función: falta derivar.');
      opc(num(b + c), b + c, 'ln' + NBSP + 'e' + IGUAL + '1, pero primero se deriva: (ln' + NBSP + 'x)\'' + IGUAL + '1/x, que en e vale 1/e.');
      opc(sumaV([T(b, []), T(c, [E1])]), b + c * E, '(ln' + NBSP + 'x)\'' + IGUAL + '1/x: en x' + IGUAL + 'e vale 1/e, no e.');
      opc(uno(Tf(c, Math.abs(c), 'e')), c / E, 'Falta la derivada de ' + uno(T(b, [X(1)])) + ', que es ' + num(b) + '.');
    } else if (forma === 'log-1') {
      ps = [{ tipo: 'log', c: c, a: a }]; punto = '1';
      v = c / L; vh = uno(Tf(c, Math.abs(c), lnA(a)));
      paso2 = 'En x' + IGUAL + '1: ' + negritas(enLinea(vh)) + '.';
      opc(num(c), c, '1/x es la derivada de ln' + NBSP + 'x. Con base ' + a + ', abajo va también ln' + NBSP + a + '.');
      opc('0', 0, logDe(a, '1').replace('(1)', NBSP + '1') + IGUAL + '0, pero primero se deriva.');
      opc(uno(T(c, [Fn(lnA(a))])), c * L, 'ln' + NBSP + a + ' va abajo, dividiendo: 1/(x ln' + NBSP + a + ').');
      opc(uno(Tq(c, a)), c / a, 'Abajo va ln' + NBSP + a + ', no ' + a + '.');
    } else if (forma === 'lnpot-e') {
      n = rint(2, 9); c = coin(0.5) ? 1 : nz(-5, 5);
      var xn = 'x' + sup(n);
      funcion = uno(T(c, [Fn(lnDe(xn))])); punto = 'e';
      dh = uno(Tf(c * n, Math.abs(c * n), 'x'));
      v = c * n / E; vh = uno(Tf(c * n, Math.abs(c * n), 'e'));
      paso2 = 'En x' + IGUAL + 'e: ' + negritas(enLinea(vh)) + '.';
      opc(uno(Tf(c, Math.abs(c), 'e')), c / E, 'El exponente sale a multiplicar: ' + lnDe(xn) + IGUAL + n + NBSP + LNX + '.');
      opc(num(c * n), c * n, 'Ése es f(e), lo que vale la función: falta derivar.');
      opc(uno(Tf(c, Math.abs(c), 'e' + sup(n))), c / Math.pow(E, n), 'Con (ln' + NBSP + 'u)\'' + IGUAL + '1/u falta multiplicar por la derivada de adentro. Mejor, simplifica antes.');
    } else {
      ps = [{ tipo: 'pot', c: b, n: 2 }, { tipo: 'log', c: c, a: a }]; punto = '1';
      v = 2 * b + c / L; vh = sumaV([T(2 * b, []), Tf(c, Math.abs(c), lnA(a))]);
      paso2 = 'En x' + IGUAL + '1: ' + negritas(enLinea(vh)) + '.';
      opc(num(2 * b + c), 2 * b + c, '1/x es la derivada de ln' + NBSP + 'x. Con base ' + a + ', abajo va también ln' + NBSP + a + '.');
      opc(num(2 * b), 2 * b, logDe(a, '1').replace('(1)', NBSP + '1') + IGUAL + '0, pero primero se deriva.');
      opc(sumaV([T(b, []), Tf(c, Math.abs(c), lnA(a))]), b + c / L, 'El exponente baja a multiplicar: (' + uno(T(b, [X(2)])) + ')\'' + IGUAL + uno(T(2 * b, [X(1)])) + '.');
      opc(sumaV([T(2 * b, []), T(c, [Fn(lnA(a))])]), 2 * b + c * L, 'ln' + NBSP + a + ' va abajo, dividiendo: 1/(x ln' + NBSP + a + ').');
    }
    if (ps) { ps = ordena(ps); funcion = suma(ps.map(verT)); dh = suma(ps.map(derT)); }
    var pasos = ['Primero se deriva: f\'(x)' + IGUAL + enLinea(dh) + '.', paso2];
    return ejercicio({
      enunciado: enunciado(funcion, punto), correcta: valV(vh, v), otras: otras, pasos: pasos, tema: TEMA_EXP,
      ask: 'La derivada en el punto', claves: claves(funcion, punto), datos: { subtipo: 'punto-' + forma }
    });
  }

  /* ================= dt-cadena ================= */
  var TEMA_CADENA = 'La regla de la cadena', TEMA_PROD = 'Producto y cociente';
  var REGLA = {
    sen: '(sen' + NBSP + 'u)\'' + IGUAL + 'cos' + NBSP + 'u · u\'',
    cos: '(cos' + NBSP + 'u)\'' + IGUAL + MIN + 'sen' + NBSP + 'u · u\'',
    tan: '(tan' + NBSP + 'u)\'' + IGUAL + 'sec' + sup(2) + NBSP + 'u · u\'',
    exp: '(' + EU + ')\'' + IGUAL + EU + ' · u\'',
    ln: '(ln' + NBSP + 'u)\'' + IGUAL + 'u\'/u'
  };
  var DERIVADA_DE = { sen: 'cos', cos: 'sen', tan: 'sec' };
  // Lo de adentro: { h: cómo se ve, co: sus coeficientes, dh: cómo se ve u', k: el número de u', pre: los factores de u' }.
  function interior(nivel, F) {
    var a, b;
    if (nivel === 1) {
      if (F === 'ln') { do { a = rint(2, 9); b = nz(-9, 9); } while (mcd(a, b) !== 1); }
      else if (F === 'exp' && coin(0.3)) { a = conSigno(9); b = 0; }
      else { a = rint(2, 9); b = coin(0.3) ? 0 : nz(-9, 9); }
      return { co: [b, a], h: pol([b, a]), dh: num(a), k: a, pre: [] };
    }
    var forma = azar(['x2b', 'ax2', 'x2bx']);
    if (F === 'ln' && forma === 'ax2') forma = 'x2b';
    if (forma === 'x2b') { b = F === 'ln' ? rint(1, 9) : nz(-9, 9); return { co: [b, 0, 1], h: pol([b, 0, 1]), dh: '2x', k: 2, pre: [X(1)] }; }
    if (forma === 'ax2') { a = DERIVADA_DE[F] ? rint(2, 9) : conSigno(9); return { co: [0, 0, a], h: pol([0, 0, a]), dh: pol([0, 2 * a]), k: 2 * a, pre: [X(1)] }; }
    b = azar([1, 3, 5, 7, 9]) * (F === 'ln' || coin() ? 1 : -1);
    return { co: [0, b, 1], h: pol([0, b, 1]), dh: pol([b, 2]), k: 1, pre: [Pa(pol([b, 2]))], binomio: true };
  }
  function verF(F, c, uh) {
    if (F === 'exp') return T(c, [Ex(uh)]);
    if (F === 'ln') return T(c, [Fn(lnDe(uh))]);
    return T(c, [Fn(ap(F, uh))]);
  }
  // u' arriba de u'/u: «3», «2x», «2x + 3» (sin paréntesis si va solo).
  function arriba(a, pre) { return pre.length === 1 && pre[0].t === 'p' && a === 1 ? pre[0].h.slice(1, -1) : T(a, pre).h; }
  function dCadena(F, c, u) {
    var m = c * u.k;
    if (F === 'exp') return T(m, u.pre.concat([Ex(u.h)]));
    if (F === 'ln') return Tf(m, arriba(Math.abs(m), u.pre), u.h);
    return dTrig(F, m, u.h, u.pre);
  }
  function erroresCadena(F, c, u, lineal) {
    var e = [], m = c * u.k;
    function o(t, err) { e.push({ t: t, err: err }); }
    o(dCadena(F, c, { h: u.h, k: 1, pre: [] }), 'Falta multiplicar por la derivada de adentro, u\'' + IGUAL + u.dh + '.');
    if (DERIVADA_DE[F]) {
      erroresTrig(F, m, u.h, u.pre).slice(0, 2).forEach(function (x) { e.push(x); });
      o(dTrig(F, m, 'x', u.pre), 'Lo de adentro no cambia: va ' + ap(DERIVADA_DE[F], u.h, F === 'tan' ? 2 : 0) + ', no ' + ap(DERIVADA_DE[F], 'x', F === 'tan' ? 2 : 0) + '.');
      if (!lineal) o(dTrig(F, c, u.dh, []), 'La derivada de adentro multiplica afuera; adentro se queda ' + u.h + '.');
    } else if (F === 'exp') {
      var menos = u.co.slice(); menos[0] -= 1;
      var mono = u.co.filter(Boolean).length === 1;
      o(T(mono ? c * u.co[u.co.length - 1] : c, (mono ? [X(u.co.length - 1)] : [Pa(u.h)]).concat([Ex(pol(menos))])), EU + ' no es una potencia: se copia igual y se multiplica por u\'.');
      o(T(c, [Ex(u.dh)]), 'El exponente no se cambia por su derivada: se copia igual, y su derivada multiplica afuera.');
      if (lineal) o(T(m, [Ex(pol(menos))]), 'El exponente se copia igual, sin restarle 1: eso es de las potencias.');
      else o(T(m, u.pre.concat([Ex(u.dh)])), 'El exponente se copia igual; su derivada sólo multiplica afuera.');
    } else {
      if (u.co[0]) o(lineal ? Tf(c, Math.abs(c), 'x') : Tf(c * 2, Math.abs(c * 2), 'x'), 'ln(' + u.h + ') no se separa: el logaritmo de una ' + (u.co[0] < 0 ? 'resta no es la resta' : 'suma no es la suma') + ' de los logaritmos.');
      o(Tf(m, Math.abs(c) === 1 ? u.h : T(Math.abs(c), [Pa(u.h)]).h, arriba(Math.abs(u.k), u.pre)), 'Es u\'/u: la derivada de adentro va arriba, no abajo.');
      o(T(m, u.pre.concat([Fn(lnDe(u.h))])), 'La derivada de ln' + NBSP + 'u no es ln' + NBSP + 'u: es 1/u, por u\'.');
    }
    return e;
  }
  function cadenaSimple(nivel) {
    var F = azar(['sen', 'cos', 'tan', 'exp', 'ln', nivel === 1 ? 'sen' : 'exp']);
    var u = interior(nivel, F), c = u.binomio ? (coin(0.8) ? 1 : -1) : (coin(0.5) ? 1 : conSigno(nivel === 1 ? 9 : 5));
    var funcion = uno(verF(F, c, u.h)), der = dCadena(F, c, u), corr = valH(uno(der));
    var pasos = ['Adentro, u' + IGUAL + u.h + ', y u\'' + IGUAL + u.dh + '.',
      REGLA[F] + (c === 1 ? '' : c === -1 ? ', y el signo menos se queda' : ', y el ' + num(c) + ' se queda') + ': ' + negritas(enLinea(corr.h)) + '.'];
    var errs = erroresCadena(F, c, u, nivel === 1);
    return ejercicio({
      enunciado: enunciado(funcion), correcta: corr, pasos: pasos, tema: TEMA_CADENA, claves: claves(funcion), datos: { subtipo: 'cadena-' + F },
      fijas: [{ val: valH(uno(errs[0].t)), err: errs[0].err }],
      otras: errs.slice(1).map(function (x) { return { val: valH(uno(x.t)), err: x.err }; })
    });
  }
  // senⁿ x y cosⁿ x: afuera, la potencia; adentro, la trigonométrica.
  function potenciaTrig() {
    var F = azar(['sen', 'cos']), n = rint(2, 5), c = coin(0.5) ? 1 : conSigno(5), cn = c * n, G2 = F === 'sen' ? 'cos' : 'sen';
    var s = F === 'sen' ? 1 : -1;
    var funcion = uno(T(c, [Fn(ap(F, 'x', n))]));
    var der = T(s * cn, [Fn(ap(F, 'x', n - 1)), Fn(ap(G2, 'x'))]);
    var corr = valH(uno(der));
    var pasos = [ap(F, 'x', n) + IGUAL + '(' + ap(F, 'x') + ')' + sup(n) + ': afuera, la potencia; adentro, u' + IGUAL + ap(F, 'x') + ', con u\'' + IGUAL + (s < 0 ? MIN : '') + ap(G2, 'x') + '.',
      'Queda ' + negritas(enLinea(corr.h)) + '.'];
    var otras = [
      { val: valH(uno(T(s * cn, [Fn(ap(F, 'x', n - 1))]))), err: 'Falta multiplicar por la derivada de adentro, (' + ap(F, 'x') + ')\'' + IGUAL + (s < 0 ? MIN : '') + ap(G2, 'x') + '.' },
      { val: valH(uno(T(s * cn, [Fn(ap(G2, 'x', n - 1))]))), err: 'La potencia se deriva con ' + ap(F, 'x') + ' adentro, sin tocarlo; su derivada multiplica afuera.' },
      { val: valH(uno(neg(der))), err: F === 'sen' ? 'La derivada del seno no lleva signo menos: ' + formula('sen') + '.' : 'La derivada del coseno lleva signo menos: ' + formula('cos') + '.' }
    ];
    if (n === 2) otras.push({ val: valH(uno(T(2 * c * s, [X(1), Fn(ap(G2, 'x' + sup(2)))]))), err: 'Ésa es la derivada de ' + ap(F, 'x' + sup(2)) + '. Aquí, ' + ap(F, 'x', 2) + ' es (' + ap(F, 'x') + ')' + sup(2) + '.' });
    return ejercicio({ enunciado: enunciado(funcion), correcta: corr, pasos: pasos, tema: TEMA_CADENA, claves: claves(funcion), datos: { subtipo: 'potencia-' + F }, otras: otras });
  }
  // ln(kx) = ln k + ln x: la trampa.
  function lnKx() {
    var k = rint(2, 9), c = coin(0.5) ? 1 : nz(-9, 9), ac = Math.abs(c);
    var funcion = uno(T(c, [Fn(lnDe(k + 'x'))]));
    var corr = valH(uno(Tf(c, ac, 'x')));
    var pasos = ['Simplifica antes: ' + lnDe(k + 'x') + IGUAL + 'ln' + NBSP + k + ' + ' + LNX + ', y ln' + NBSP + k + ' es constante.', 'Queda ' + negritas(enLinea(corr.h)) + '.'];
    return ejercicio({
      enunciado: enunciado(funcion), correcta: corr, pasos: pasos, tema: TEMA_CADENA, claves: claves(funcion), datos: { subtipo: 'ln-kx' },
      otras: [
        { val: valH(uno(Tf(c, ac * k, 'x'))), err: lnDe(k + 'x') + IGUAL + 'ln' + NBSP + k + ' + ' + LNX + ': el ' + k + ' se va al derivar.' },
        { val: valH(uno(Tq2(c, k, 'x'))), err: 'Falta la derivada de adentro, ' + k + ': ' + k + '/(' + k + 'x)' + IGUAL + '1/x.' },
        { val: valH(suma([Tf(c, ac, 'x'), Tq(c, k)])), err: 'ln' + NBSP + k + ' es una constante: su derivada es 0, no 1/' + k + '.' }
      ]
    });
  }
  // c·a^(kx).
  function baseKx() {
    var a = azar(BASES), k = rint(2, 5), c = coin(0.5) ? 1 : conSigno(5), ck = c * k, kx = k + 'x';
    var funcion = uno(T(c, [Ba(a, kx)]));
    var corr = valH(uno(T(ck, [Ba(a, kx), Fn(lnA(a))])));
    var pasos = ['Adentro, u' + IGUAL + kx + ', y u\'' + IGUAL + k + '.',
      '(' + pot(a, 'u') + ')\'' + IGUAL + pot(a, 'u') + NBSP + 'ln' + NBSP + a + ' · u\'' + (c === 1 ? '' : c === -1 ? ', y el signo menos se queda' : ', y el ' + num(c) + ' se queda') + ': ' + negritas(corr.h) + '.'];
    return ejercicio({
      enunciado: enunciado(funcion), correcta: corr, pasos: pasos, tema: TEMA_CADENA, claves: claves(funcion), datos: { subtipo: 'base-kx' },
      fijas: [{ val: valH(uno(T(c, [Ba(a, kx), Fn(lnA(a))]))), err: 'Falta multiplicar por la derivada de adentro, u\'' + IGUAL + k + '.' }],
      otras: [
        { val: valH(uno(T(ck, [Ba(a, kx)]))), err: 'Sólo ' + EX + ' se copia igual: con base ' + a + ', se multiplica por ln' + NBSP + a + '.' },
        { val: valH(uno(Tf(ck, T(Math.abs(ck), [Ba(a, kx)]).h, lnA(a)))), err: 'ln' + NBSP + a + ' multiplica, no divide.' },
        { val: valH(uno(T(ck, [X(1), Ba(a, pol([-1, k]))]))), err: 'La x está en el exponente: ' + pot(a, kx) + ' no es una potencia de x.' }
      ]
    });
  }
  // La derivada en un punto, con la cadena.
  var PARES = [[2, 'π/6', 'π/3'], [2, 'π/4', 'π/2'], [2, 'π/2', 'π'], [3, 'π/6', 'π/2'], [3, 'π/3', 'π'], [4, 'π/4', 'π'], [6, 'π/6', 'π']];
  function cadenaPunto(nivel) {
    var forma = nivel === 1 ? sorteo([['trig', 5], ['e-0', 2], ['ln-0', 2]]) : sorteo([['trig', 3], ['e-0', 1], ['ln-0', 1], ['ex2-1', 2], ['lnx2-1', 2], ['pot2', 2]]);
    var c = coin(0.4) ? 1 : nz(-9, 9), funcion, punto, dh, v, vh, paso2, otras = [], ac = Math.abs(c), a;
    function opcQ(x, err) { otras.push({ val: valQ(x), err: err }); }
    function opcV(h, x, err) { otras.push({ val: valV(h, x), err: err }); }
    if (forma === 'trig') {
      // Sin los casos en que la derivada vale 0: ahí casi todos los errores dan lo mismo.
      var F, G2, s, pr;
      do {
        pr = coin(0.2) ? [rint(2, 9), '0', '0'] : azar(PARES);
        F = azar(['sen', 'cos']);
        G2 = F === 'sen' ? 'cos' : 'sen';
        s = F === 'sen' ? 1 : -1;
      } while (qNum(VAL[G2][pr[2]]) === 0);
      a = pr[0];
      var x0 = pr[1], th = pr[2], ax = a + 'x';
      funcion = uno(T(c, [Fn(ap(F, ax))])); punto = angH(x0);
      dh = uno(T(s * c * a, [Fn(ap(G2, ax))]));
      var g = VAL[G2][th], vq = qPor(g, s * c * a);
      v = qNum(vq); vh = qHtml(vq);
      paso2 = 'En x' + IGUAL + x0 + ', ' + ax + IGUAL + th + ' y ' + ap(G2, th).replace(/\((\d)\)$/, NBSP + '$1') + IGUAL + enRenglon(g) + ': ' + num(s * c * a) + ' · ' + par(g) + IGUAL + negritas(enRenglon(vq)) + '.';
      opcQ(qPor(g, s * c), 'Falta multiplicar por la derivada de adentro, ' + a + '.');
      if (x0 !== th) opcQ(qPor(VAL[G2][x0], s * c * a), 'Adentro va ' + ax + ': en x' + IGUAL + x0 + ', ' + ap(G2, ax) + ' es ' + ap(G2, th) + ', no ' + ap(G2, x0) + '.');
      opcQ(qPor(g, -s * c * a), F === 'sen' ? 'La derivada del seno no lleva signo menos: ' + formula('sen') + '.' : 'La derivada del coseno lleva signo menos: ' + formula('cos') + '.');
      opcQ(qPor(VAL[F][th], c), 'Ése es f(' + x0 + '), lo que vale la función: falta derivar.');
      if (v !== 0) opcQ(q(0), 'Si sustituyes primero, te queda un número, y su derivada es 0: primero se deriva y luego se sustituye.');
    } else if (forma === 'e-0') {
      a = conSigno(9);
      funcion = uno(T(c, [Ex(num(a) + 'x')])); punto = '0';
      dh = uno(T(c * a, [Ex(num(a) + 'x')]));
      v = c * a; vh = num(v);
      paso2 = 'En x' + IGUAL + '0, e' + sup(0) + IGUAL + '1: ' + negritas(vh) + '.';
      opcV(num(c), c, 'Falta multiplicar por la derivada de adentro, ' + num(a) + '.');
      opcV(uno(T(c * a, [E1])), c * a * Math.E, 'e' + sup(0) + IGUAL + '1, no e.');
      opcV('0', 0, 'Si sustituyes primero, te queda un número, y su derivada es 0: primero se deriva y luego se sustituye.');
    } else if (forma === 'ln-0') {
      a = rint(2, 9);
      var u0 = pol([1, a]);
      funcion = uno(T(c, [Fn(lnDe(u0))])); punto = '0';
      dh = uno(Tf(c * a, Math.abs(c * a), u0));
      v = c * a; vh = num(v);
      paso2 = 'En x' + IGUAL + '0, ' + u0 + IGUAL + '1: ' + negritas(vh) + '.';
      opcV(num(c), c, 'Falta multiplicar por la derivada de adentro, ' + a + '.');
      opcV('0', 0, 'ln' + NBSP + '1' + IGUAL + '0, pero primero se deriva.');
      opcV(uno(Tq(c, a)), c / a, 'Es u\'/u: la derivada de adentro va arriba, no abajo.');
    } else if (forma === 'ex2-1') {
      a = rint(1, 3); c = coin(0.5) ? 1 : conSigno(5);
      var ax2 = pol([0, 0, a]);
      funcion = uno(T(c, [Ex(ax2)])); punto = '1';
      dh = uno(T(2 * a * c, [X(1), Ex(ax2)]));
      v = 2 * a * c * Math.pow(Math.E, a); vh = uno(T(2 * a * c, [a === 1 ? E1 : Ex(a)]));
      paso2 = 'En x' + IGUAL + '1: ' + negritas(vh) + '.';
      opcV(uno(T(c, [a === 1 ? E1 : Ex(a)])), c * Math.pow(Math.E, a), 'Falta multiplicar por la derivada de adentro, u\'' + IGUAL + pol([0, 2 * a]) + '.');
      opcV(uno(T(c * a, [a === 1 ? null : a === 2 ? E1 : Ex(a - 1)])), c * a * Math.pow(Math.E, a - 1), EU + ' no es una potencia: se copia igual y se multiplica por u\'.');
      opcV(uno(T(c, [Ex(2 * a)])), c * Math.pow(Math.E, 2 * a), 'El exponente se copia igual, ' + ax2 + '; su derivada multiplica afuera.');
    } else if (forma === 'lnx2-1') {
      var b = rint(1, 9), ux = pol([b, 0, 1]);
      funcion = uno(T(c, [Fn(lnDe(ux))])); punto = '1';
      dh = uno(Tf(c * 2, T(Math.abs(c * 2), [X(1)]).h, ux));
      var vq2 = q(2 * c, 1 + b);
      v = qNum(vq2); vh = qHtml(vq2);
      paso2 = 'En x' + IGUAL + '1: ' + (Math.abs(2 * c) === 1 ? '' : num(2 * c) + '/') + (1 + b) + IGUAL + negritas(enRenglon(vq2)) + '.';
      opcQ(q(c, 1 + b), 'Falta multiplicar por la derivada de adentro, u\'' + IGUAL + '2x.');
      opcQ(q(1 + b, 2 * c), 'Es u\'/u: la derivada de adentro va arriba, no abajo.');
      opcQ(q(2 * c), 'ln(' + ux + ') no se separa: el logaritmo de una suma no es la suma de los logaritmos.');
    } else {
      var F2 = azar(['sen', 'cos']), s2 = F2 === 'sen' ? 1 : -1, x1 = azar(['π/6', 'π/4', 'π/3']), G3 = F2 === 'sen' ? 'cos' : 'sen';
      c = coin(0.5) ? 1 : conSigno(5);
      funcion = uno(T(c, [Fn(ap(F2, 'x', 2))])); punto = angH(x1);
      dh = uno(T(2 * c * s2, [Fn(ap(F2, 'x')), Fn(ap(G3, 'x'))]));
      // 2·sen·cos en π/6 y π/3 es √3/2; en π/4, 1.
      var sc = x1 === 'π/4' ? q(1, 2) : r(1, 3, 4), vq3 = qPor(sc, 2 * c * s2);
      v = qNum(vq3); vh = qHtml(vq3);
      paso2 = 'En x' + IGUAL + x1 + ': ' + (Math.abs(2 * c) === 1 ? '' : num(2 * c * s2) + ' · ') + par(VAL[F2][x1]) + ' · ' + par(VAL[G3][x1]) + IGUAL + negritas(enRenglon(vq3)) + '.';
      opcQ(qPor(VAL[F2][x1], 2 * c * s2), 'Falta multiplicar por la derivada de adentro, (' + ap(F2, 'x') + ')\'.');
      opcQ(qPor(VAL[G3][x1], 2 * c * s2), 'La potencia se deriva con ' + ap(F2, 'x') + ' adentro, sin tocarlo; su derivada multiplica afuera.');
      var fq = x1 === 'π/4' ? q(1, 2) : (F2 === 'sen') === (x1 === 'π/6') ? q(1, 4) : q(3, 4);
      opcQ(qPor(fq, c), 'Ése es f(' + x1 + '), lo que vale la función: falta derivar.');
      if (v !== 0) opcQ(q(0), 'Si sustituyes primero, te queda un número, y su derivada es 0: primero se deriva y luego se sustituye.');
    }
    var pasos = ['Primero se deriva: f\'(x)' + IGUAL + enLinea(dh) + '.', paso2];
    return ejercicio({
      enunciado: enunciado(funcion, punto), correcta: valV(vh, v), otras: otras, pasos: pasos, tema: TEMA_CADENA,
      ask: 'La derivada en el punto', claves: claves(funcion, punto), datos: { subtipo: 'punto-' + forma }
    });
  }

  /* ---------- Nivel 3: producto y cociente ---------- */
  // xⁿ·T(ax), con T = sen o cos: uv' + vu'.
  function prodTrig() {
    var F = azar(['sen', 'cos']), G2 = F === 'sen' ? 'cos' : 'sen', s = F === 'sen' ? 1 : -1;
    var n = rint(1, 3), a = rint(1, 4), c = coin(0.4) ? 1 : conSigno(5), ax = a === 1 ? 'x' : a + 'x';
    var funcion = uno(T(c, [X(n), Fn(ap(F, ax))]));
    var uv = T(s * c * a, [X(n), Fn(ap(G2, ax))]), vu = T(c * n, [X(n - 1), Fn(ap(F, ax))]);
    var corr = valH(suma([uv, vu]));
    var u = uno(T(c, [X(n)])), du = uno(T(c * n, [X(n - 1)])), dv = uno(T(s * a, [Fn(ap(G2, ax))]));
    var pasos = ['u' + IGUAL + u + ' y v' + IGUAL + ap(F, ax) + '; u\'' + IGUAL + du + ' y v\'' + IGUAL + dv + '.', 'uv\' + vu\'' + IGUAL + negritas(corr.h) + '.'];
    var otras = [
      { val: valH(uno(T(s * c * a * n, [X(n - 1), Fn(ap(G2, ax))]))), err: 'Un producto no se deriva factor por factor: (uv)\'' + IGUAL + 'uv\' + vu\'.' },
      { val: valH(uno(uv)), err: 'Falta el otro término: (uv)\'' + IGUAL + 'uv\' + vu\', y aquí vu\'' + IGUAL + uno(vu) + '.' },
      { val: valH(suma([neg(uv), vu])), err: F === 'sen' ? 'La derivada del seno no lleva signo menos: ' + formula('sen') + '.' : 'La derivada del coseno lleva signo menos: ' + formula('cos') + '.' }
    ];
    if (a > 1) otras.push({ val: valH(suma([T(s * c, [X(n), Fn(ap(G2, ax))]), vu])), err: 'En v\' falta la derivada de adentro, ' + a + ': v\'' + IGUAL + dv + '.' });
    return ejercicio({ enunciado: enunciado(funcion), correcta: corr, pasos: pasos, tema: TEMA_PROD, claves: claves(funcion), datos: { subtipo: 'producto-' + F }, otras: otras });
  }
  // xⁿ·eᵃˣ = xⁿ⁻¹eᵃˣ(ax + n), con el factor común.
  function prodExp() {
    var n = rint(1, 3), a = rint(1, 5), c = coin(0.4) ? 1 : azar([2, 3, -1, -2, -3]), ax = a === 1 ? 'x' : a + 'x', g = mcd(a, n);
    var funcion = uno(T(c, [X(n), Ex(ax)]));
    function forma(k, p, q2) { return uno(T(k, [X(n - 1), Ex(ax), Pa(pol([q2, p]))])); }
    var corr = valH(forma(c * g, a / g, n / g));
    var uvT = T(c * a, [X(n), Ex(ax)]), vuT = T(c * n, [X(n - 1), Ex(ax)]), uv = uno(uvT), vu = uno(vuT);
    var pasos = ['u' + IGUAL + uno(T(c, [X(n)])) + ' y v' + IGUAL + ex(ax) + '; u\'' + IGUAL + uno(T(c * n, [X(n - 1)])) + ' y v\'' + IGUAL + uno(T(a, [Ex(ax)])) + '.',
      'uv\' + vu\'' + IGUAL + suma([uvT, vuT]) + IGUAL + negritas(corr.h) + '.'];
    var otras = [
      { val: valH(uno(T(c * a * n, [X(n - 1), Ex(ax)]))), err: 'Un producto no se deriva factor por factor: (uv)\'' + IGUAL + 'uv\' + vu\'.' },
      { val: valH(uv), err: 'Falta el otro término: (uv)\'' + IGUAL + 'uv\' + vu\', y aquí vu\'' + IGUAL + vu + '.' },
      { val: valH(forma(c * g, a / g, -n / g)), err: 'En el producto se suma: uv\' + vu\'. La resta es del cociente.' }
    ];
    if (a > 1) otras.push({ val: valH(forma(c, 1, n)), err: 'En v\' falta la derivada de adentro: (' + ex(ax) + ')\'' + IGUAL + uno(T(a, [Ex(ax)])) + '.' });
    return ejercicio({ enunciado: enunciado(funcion), correcta: corr, pasos: pasos, tema: TEMA_PROD, claves: claves(funcion), datos: { subtipo: 'producto-exp' }, otras: otras });
  }
  // xⁿ·ln x = xⁿ⁻¹(n ln x + 1).
  function prodLn() {
    var n = rint(1, 5), c = coin(0.4) ? 1 : nz(-5, 5);
    var funcion = uno(T(c, [X(n), Fn(LNX)]));
    function forma(k, mas) {
      var dentro = uno(T(n, [Fn(LNX)])) + (mas ? ' + 1' : ' ' + MIN + ' 1');
      if (n === 1 && k === 1) return dentro;
      return uno(T(k, [X(n - 1), Pa(dentro)]));
    }
    var corr = valH(forma(c, true));
    var pasos = ['u' + IGUAL + uno(T(c, [X(n)])) + ' y v' + IGUAL + LNX + '; u\'' + IGUAL + uno(T(c * n, [X(n - 1)])) + ' y v\'' + IGUAL + '1/x.',
      'uv\' + vu\'' + IGUAL + suma([T(c, [X(n - 1)]), T(c * n, [X(n - 1), Fn(LNX)])]) + IGUAL + negritas(corr.h) + '.'];
    var porFactor = n === 1 ? Tf(c, Math.abs(c), 'x') : T(c * n, [X(n - 2)]);
    var otras = [
      { val: valH(uno(porFactor)), err: 'Un producto no se deriva factor por factor: (uv)\'' + IGUAL + 'uv\' + vu\'.' },
      { val: valH(uno(T(c * n, [X(n - 1), Fn(LNX)]))), err: 'Falta el otro término: uv\'' + IGUAL + uno(T(c, [X(n)])) + ' · 1/x' + IGUAL + (n === 1 ? num(c) : uno(T(c, [X(n - 1)]))) + '.' },
      { val: valH(uno(T(c, [X(n - 1)]))), err: 'Falta el otro término: vu\'' + IGUAL + uno(T(c * n, [X(n - 1), Fn(LNX)])) + '.' },
      { val: valH(forma(c, false)), err: 'En el producto se suma: uv\' + vu\'. La resta es del cociente.' }
    ];
    return ejercicio({ enunciado: enunciado(funcion), correcta: corr, pasos: pasos, tema: TEMA_PROD, claves: claves(funcion), datos: { subtipo: 'producto-ln' }, otras: otras });
  }
  // Los cocientes: eᵃˣ/xⁿ, sen(ax)/xⁿ, cos(ax)/xⁿ y ln x/xⁿ.
  function cociente() {
    var forma = sorteo([['exp', 3], ['trig', 2], ['ln', 2]]);
    var n = rint(1, 3), a = rint(1, 4), ax = a === 1 ? 'x' : a + 'x', xn = 'x' + (n > 1 ? sup(n) : ''), xn1 = 'x' + sup(n + 1);
    var funcion, corr, pasos, otras = [], vRegla = '(vu\' ' + MIN + ' uv\')/v' + sup(2);
    if (forma === 'exp') {
      a = rint(1, 5); ax = a === 1 ? 'x' : a + 'x';
      var c = coin(0.5) ? 1 : azar([2, 3, -1, -2]), g = mcd(a, n), cg = c * g;
      funcion = uno(Tf(c, T(Math.abs(c), [Ex(ax)]).h, xn));
      var arr = function (k, p, q2) {
        var dentro = p < 0 && q2 > 0 ? q2 + ' ' + MIN + ' ' + (p === -1 ? '' : -p) + 'x' : pol([q2, p]);
        return T(Math.abs(k), [Ex(ax), Pa(dentro)]).h;
      };
      corr = valH(uno(Tf(cg, arr(cg, a / g, -n / g), xn1)));
      pasos = ['u' + IGUAL + uno(T(c, [Ex(ax)])) + ' y v' + IGUAL + xn + '; u\'' + IGUAL + uno(T(c * a, [Ex(ax)])) + ' y v\'' + IGUAL + uno(T(n, [X(n - 1)])) + '.',
        vRegla + ', con el factor común y simplificado: ' + negritas(enLinea(corr.h)) + '.'];
      otras.push({ val: valH(uno(Tf(cg, arr(cg, -a / g, n / g), xn1))), err: 'El orden importa: arriba va vu\' ' + MIN + ' uv\'.' });
      var gq = mcd(c * a, n);
      otras.push({ val: valH(n === 1 ? uno(T(c * a, [Ex(ax)])) : uno(Tf(c, T(Math.abs(c * a) / gq, [Ex(ax)]).h, T(n / gq, [X(n - 1)]).h))), err: 'La derivada de un cociente no es el cociente de las derivadas.' });
      otras.push({ val: valH(uno(Tf(cg, arr(cg, a / g, -n / g), 'x'))), err: 'Abajo va la de abajo al cuadrado: ' + (n > 1 ? '(' + xn + ')' : 'x') + sup(2) + '.' });
      otras.push({ val: valH(uno(Tf(cg, arr(cg, a / g, n / g), xn1))), err: 'En el cociente se resta: vu\' ' + MIN + ' uv\'. La suma es del producto.' });
    } else if (forma === 'trig') {
      var F = azar(['sen', 'cos']), G2 = F === 'sen' ? 'cos' : 'sen';
      n = rint(1, 2); xn = 'x' + (n > 1 ? sup(n) : ''); xn1 = 'x' + sup(n + 1);
      funcion = uno(Tf(1, ap(F, ax), xn));
      var t1 = T(a, [X(1), Fn(ap(G2, ax))]).h, t2 = T(n, [Fn(ap(F, ax))]).h;
      if (F === 'sen') {
        corr = valH(uno(Tf(1, t1 + ' ' + MIN + ' ' + t2, xn1)));
        otras.push({ val: valH(uno(Tf(1, t2 + ' ' + MIN + ' ' + t1, xn1))), err: 'El orden importa: arriba va vu\' ' + MIN + ' uv\'.' });
        otras.push({ val: valH(uno(Tf(1, t1 + ' + ' + t2, xn1))), err: 'En el cociente se resta: vu\' ' + MIN + ' uv\'. La suma es del producto.' });
        otras.push({ val: valH(uno(Tf(1, t1 + ' ' + MIN + ' ' + t2, 'x'))), err: 'Abajo va la de abajo al cuadrado: ' + (n > 1 ? '(' + xn + ')' : 'x') + sup(2) + '.' });
      } else {
        corr = valH(uno(Tf(-1, t1 + ' + ' + t2, xn1)));
        otras.push({ val: valH(uno(Tf(1, t1 + ' + ' + t2, xn1))), err: 'El orden importa: arriba va vu\' ' + MIN + ' uv\'.' });
        otras.push({ val: valH(uno(Tf(1, t1 + ' ' + MIN + ' ' + t2, xn1))), err: 'La derivada del coseno lleva signo menos: ' + formula('cos') + '.' });
        otras.push({ val: valH(uno(Tf(-1, t1 + ' + ' + t2, 'x'))), err: 'Abajo va la de abajo al cuadrado: ' + (n > 1 ? '(' + xn + ')' : 'x') + sup(2) + '.' });
      }
      var gd = mcd(a, n), sd = F === 'sen' ? 1 : -1;
      var dq = n === 1 ? uno(T(sd * a, [Fn(ap(G2, ax))])) : uno(Tf(sd, T(a / gd, [Fn(ap(G2, ax))]).h, T(n / gd, [X(n - 1)]).h));
      otras.push({ val: valH(dq), err: 'La derivada de un cociente no es el cociente de las derivadas.' });
      pasos = ['u' + IGUAL + ap(F, ax) + ' y v' + IGUAL + xn + '; u\'' + IGUAL + uno(T((F === 'sen' ? 1 : -1) * a, [Fn(ap(G2, ax))])) + ' y v\'' + IGUAL + uno(T(n, [X(n - 1)])) + '.',
        vRegla + ', simplificado: ' + negritas(enLinea(corr.h)) + '.'];
    } else {
      n = rint(1, 5); xn = 'x' + (n > 1 ? sup(n) : ''); xn1 = 'x' + sup(n + 1);
      var lnax = coin(0.5) ? LNX : lnDe(rint(2, 5) + 'x');
      funcion = uno(Tf(1, lnax, xn));
      var nl = uno(T(n, [Fn(lnax)]));
      corr = valH(uno(Tf(1, '1 ' + MIN + ' ' + nl, xn1)));
      pasos = ['u' + IGUAL + lnax + ' y v' + IGUAL + xn + '; u\'' + IGUAL + '1/x y v\'' + IGUAL + uno(T(n, [X(n - 1)])) + '.',
        vRegla + ', simplificado: ' + negritas(enLinea(corr.h)) + '.'];
      otras.push({ val: valH(uno(Tf(1, nl + ' ' + MIN + ' 1', xn1))), err: 'El orden importa: arriba va vu\' ' + MIN + ' uv\'.' });
      otras.push({ val: valH(uno(Tf(1, '1', T(n, [X(n)]).h))), err: 'La derivada de un cociente no es el cociente de las derivadas.' });
      otras.push({ val: valH(uno(Tf(1, '1 ' + MIN + ' ' + nl, 'x'))), err: 'Abajo va la de abajo al cuadrado: ' + (n > 1 ? '(' + xn + ')' : 'x') + sup(2) + '.' });
      otras.push({ val: valH(uno(Tf(1, '1 + ' + nl, xn1))), err: 'En el cociente se resta: vu\' ' + MIN + ' uv\'. La suma es del producto.' });
    }
    return ejercicio({ enunciado: enunciado(funcion), correcta: corr, pasos: pasos, tema: TEMA_PROD, claves: claves(funcion), datos: { subtipo: 'cociente-' + forma }, otras: otras });
  }
  // k·π/2, reducido: «−π/2», «3π/2», «π».
  var PI = { t: 'e', h: 'π' };
  function piMedios(k) { return k % 2 === 0 ? uno(T(k / 2, [PI])) : uno(Tf(k, T(Math.abs(k), [PI]).h, '2')); }
  // La derivada en un punto, con un producto o un cociente.
  function prodPunto() {
    var forma = azar(['x2ex-1', 'xln-e', 'x2ln-e', 'xsen-pi', 'xcos-pi2', 'eax-x-1']);
    var c = coin(0.5) ? 1 : conSigno(5), funcion, punto, dh, v, vh, otras = [], E = Math.E;
    function opc(h, x, err) { otras.push({ val: valV(h, x), err: err }); }
    function ce(k, f) { return uno(T(k, f ? [f] : [])); }
    if (forma === 'x2ex-1') {
      funcion = uno(T(c, [X(2), Ex('x')])); punto = '1';
      dh = uno(T(c, [X(1), Ex('x'), Pa('x + 2')]));
      v = 3 * c * E; vh = ce(3 * c, E1);
      opc(ce(2 * c, E1), 2 * c * E, 'Un producto no se deriva factor por factor: (uv)\'' + IGUAL + 'uv\' + vu\'.');
      opc(ce(c, E1), c * E, 'Ése es f(1), lo que vale la función: falta derivar.');
      opc(ce(-c, E1), -c * E, 'En el producto se suma: uv\' + vu\'. La resta es del cociente.');
    } else if (forma === 'xln-e') {
      funcion = uno(T(c, [X(1), Fn(LNX)])); punto = 'e';
      dh = c === 1 ? LNX + ' + 1' : uno(T(c, [Pa(LNX + ' + 1')]));
      v = 2 * c; vh = num(v);
      opc(uno(Tf(c, Math.abs(c), 'e')), c / E, 'Un producto no se deriva factor por factor: (uv)\'' + IGUAL + 'uv\' + vu\'.');
      opc(num(c), c, 'Falta el otro término: uv\'' + IGUAL + uno(T(c, [X(1)])) + ' · 1/x' + IGUAL + num(c) + '.');
      opc(ce(c, E1), c * E, 'Ése es f(e), lo que vale la función: falta derivar.');
    } else if (forma === 'x2ln-e') {
      funcion = uno(T(c, [X(2), Fn(LNX)])); punto = 'e';
      dh = uno(T(c, [X(1), Pa('2' + NBSP + LNX + ' + 1')]));
      v = 3 * c * E; vh = ce(3 * c, E1);
      opc(num(2 * c), 2 * c, 'Un producto no se deriva factor por factor: (uv)\'' + IGUAL + 'uv\' + vu\'.');
      opc(ce(2 * c, E1), 2 * c * E, 'Falta el otro término: uv\'' + IGUAL + uno(T(c, [X(2)])) + ' · 1/x' + IGUAL + uno(T(c, [X(1)])) + '.');
      opc(uno(T(c, [Ex(2)])), c * E * E, 'Ése es f(e), lo que vale la función: falta derivar.');
      opc(ce(c, E1), c * E, 'Falta el otro término: vu\'' + IGUAL + uno(T(2 * c, [X(1), Fn(LNX)])) + '.');
    } else if (forma === 'xsen-pi') {
      funcion = uno(T(c, [X(1), Fn(SEN)])); punto = 'π';
      dh = suma([T(c, [X(1), Fn(COS)]), T(c, [Fn(SEN)])]);
      v = -c * Math.PI; vh = uno(T(-c, [PI]));
      opc(num(-c), -c, 'Un producto no se deriva factor por factor: (uv)\'' + IGUAL + 'uv\' + vu\'.');
      opc('0', 0, 'Ése es f(π), lo que vale la función: falta derivar.');
      opc(uno(T(c, [PI])), c * Math.PI, 'La derivada del seno no lleva signo menos: ' + formula('sen') + '.');
    } else if (forma === 'xcos-pi2') {
      funcion = uno(T(c, [X(1), Fn(COS)])); punto = angH('π/2');
      dh = suma([T(-c, [X(1), Fn(SEN)]), T(c, [Fn(COS)])]);
      v = -c * Math.PI / 2; vh = piMedios(-c);
      opc(num(-c), -c, 'Un producto no se deriva factor por factor: (uv)\'' + IGUAL + 'uv\' + vu\'.');
      opc('0', 0, 'Ése es f(π/2), lo que vale la función: falta derivar.');
      opc(piMedios(c), c * Math.PI / 2, 'La derivada del coseno lleva signo menos: ' + formula('cos') + '.');
    } else {
      var a = rint(2, 4), ax = a + 'x';
      c = coin(0.6) ? 1 : azar([2, 3, -1]);
      funcion = uno(Tf(c, T(Math.abs(c), [Ex(ax)]).h, 'x')); punto = '1';
      dh = uno(Tf(c, T(Math.abs(c), [Ex(ax), Pa(pol([-1, a]))]).h, 'x' + sup(2)));
      v = c * (a - 1) * Math.pow(E, a); vh = ce(c * (a - 1), Ex(a));
      opc(ce(-c * (a - 1), Ex(a)), -c * (a - 1) * Math.pow(E, a), 'El orden importa: arriba va vu\' ' + MIN + ' uv\'.');
      opc(ce(c * a, Ex(a)), c * a * Math.pow(E, a), 'La derivada de un cociente no es el cociente de las derivadas.');
      opc(ce(c * (a + 1), Ex(a)), c * (a + 1) * Math.pow(E, a), 'En el cociente se resta: vu\' ' + MIN + ' uv\'. La suma es del producto.');
    }
    var pasos = ['Primero se deriva: f\'(x)' + IGUAL + enLinea(dh) + '.', 'En x' + IGUAL + enLinea(punto) + ': ' + negritas(enLinea(vh)) + '.'];
    return ejercicio({
      enunciado: enunciado(funcion, punto), correcta: valV(vh, v), otras: otras, pasos: pasos, tema: TEMA_PROD,
      ask: 'La derivada en el punto', claves: claves(funcion, punto), datos: { subtipo: 'punto-' + forma }
    });
  }
  function armaCadena(nivel) {
    if (nivel === 1) return sorteo([['simple', 7], ['punto', 3]]) === 'simple' ? cadenaSimple(1) : cadenaPunto(1);
    if (nivel === 2) {
      var que = sorteo([['simple', 4], ['potencia', 2], ['lnkx', 1], ['base', 1], ['punto', 3]]);
      return que === 'simple' ? cadenaSimple(2) : que === 'potencia' ? potenciaTrig() : que === 'lnkx' ? lnKx() : que === 'base' ? baseKx() : cadenaPunto(2);
    }
    var q3 = sorteo([['prodTrig', 3], ['prodExp', 2], ['prodLn', 2], ['cociente', 3], ['punto', 2]]);
    return q3 === 'prodTrig' ? prodTrig() : q3 === 'prodExp' ? prodExp() : q3 === 'prodLn' ? prodLn() : q3 === 'cociente' ? cociente() : prodPunto();
  }

  M.GENERADORES['dt-trig'] = sinRepetir(armaTrig);
  M.GENERADORES['dt-explog'] = sinRepetir(armaExpLog);
  M.GENERADORES['dt-cadena'] = sinRepetir(armaCadena);
})();
