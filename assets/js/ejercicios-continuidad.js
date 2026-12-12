/*
 * ejercicios-continuidad.js — generadores de la semana 33 (Matemáticas): la continuidad. Las tres condiciones en un
 * punto, el hoyo, el salto y la asíntota, dónde es continua una función (con fracciones, raíces o un logaritmo) y la k
 * que hace continua una función por partes, para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cinco
 * generadores, con tres niveles cada uno. Todo sale sin calculadora: enteros chicos, partes lineales o cuadráticas y
 * fracciones que se factorizan como en Factorización. Las funciones por partes van con su llave, como \begin{cases},
 * con «si» en cada renglón; los intervalos, como en Las desigualdades (corchete si el extremo entra, paréntesis si no,
 * y el ∞ siempre con paréntesis).
 *
 *   cnt-punto      «Revisa las tres condiciones» en x = a: «Sí, es continua» o «No: falla la condición 1, 2 o 3» (la
 *                  primera que falla, en orden). Funciones por partes que cambian de regla en a (continuas o con
 *                  salto), por partes sin el punto, con otro valor en a, fracciones con hoyo, con asíntota y en el cero
 *                  del numerador. Los errores: dar por continua una función porque f(a) existe; creer que no existe
 *                  f(a) cuando x = a entra en una parte; dar por rota una función porque cambia de fórmula; tomar el
 *                  cero del numerador como si rompiera la fracción; olvidar que al cancelar la original sigue sin
 *                  existir en a; y saltarse el orden (la 3 sin límite o sin f(a)).
 *   cnt-tipo       «Qué tiene su gráfica» en x = a: un hoyo, un salto, una asíntota o nada (ahí es continua), desde
 *                  la fórmula. Los errores: confundir el hoyo con la asíntota (el factor que se cancela y el que no;
 *                  en el nivel 3, el que se cancela una vez y queda abajo otra), tomar los ceros del numerador, ver un
 *                  salto donde sólo cambia la fórmula y no ver el valor movido de un hoyo.
 *   cnt-intervalo  «Dónde es continua» (el intervalo, con raíces, raíces abajo y logaritmos, como la pregunta 67 del
 *                  examen de 2022), «Revisa el intervalo» (si una fracción es continua en [p, q]) y «Dónde es
 *                  discontinua» (los ceros del denominador, antes de cancelar). Los errores: olvidar una de las dos
 *                  condiciones, meter con corchete un extremo donde el denominador vale 0 o donde el logaritmo vale
 *                  ln 0, dejar con paréntesis el extremo donde la raíz vale √0 = 0, el signo del extremo, la
 *                  desigualdad al revés, no dividir entre el número de la x, el ∞ con corchete, tomar los ceros del
 *                  numerador, perder el cero que se cancela y creer que x² + m² vale 0.
 *   cnt-k          «Qué valor la hace continua»: la k de una función por partes (sumada, multiplicando a la x, en las
 *                  dos partes o la que tapa un hoyo). Los errores: el signo de k al despejar, no restar (o no dividir
 *                  entre) lo que acompaña a k, igualar con la parte equivocada (el valor en otro punto), el cuadrado de
 *                  un negativo y, al tapar el hoyo, tomar 0/0 como 0 o como 1, o el punto como si fuera el límite.
 *   cnt-ideas      de concepto, con pocas versiones (no cuenta para el mínimo de variedad): qué pide la continuidad,
 *                  qué falla en un salto, si basta que exista f(a) o el límite, si un polinomio puede tener un hoyo,
 *                  qué pasa al cancelar un factor, cómo se tapa un hoyo, dónde son continuos ln x, eˣ y tan x, qué
 *                  lateral se revisa en un extremo, y el puente con El álgebra de funciones (la suma y el cociente de
 *                  continuas).
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una correcta,
 * y cada falsa es un error real con su explicación. Cada val trae { k, h }: la clave para comparar y lo que se ve.
 * meta.datos guarda las claves del ejercicio. Ninguno repite un ejemplo de la lección (EN_LA_LECCION) ni un ejercicio
 * de la tarea (EN_LA_TAREA). En el nivel 2, el del reto, cada pregunta cabe en el reto: la pregunta y el enunciado
 * juntos, hasta 120 caracteres; cada opción, hasta 45; y los pasos, el «porque», hasta 170 (contadas las fracciones en
 * línea, con sus paréntesis).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NBSP = '\u00a0';     // el signo no se separa de su término
  var IGUAL = NBSP + '=' + NBSP;
  var TEMA = 'La continuidad';

  /* ---------- Azar ---------- */
  // Un entero de a a b, con los dos. Si los límites llegan al revés, se voltean (nunca devuelve a sin más).
  function rint(a, b) { if (b < a) { var t = a; a = b; b = t; } return a + Math.floor(Math.random() * (b - a + 1)); }
  function nz(a, b) { var x, n = 0; do { x = rint(a, b); } while (x === 0 && ++n < 50); return x || 1; }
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

  /* ---------- Polinomios ----------
     Un arreglo de enteros, del número solo al término de mayor grado: [−4, 0, 1] es x² − 4. */
  function recorta(p) {
    var q = p.slice();
    while (q.length > 1 && !q[q.length - 1]) q.pop();
    for (var i = 0; i < q.length; i++) q[i] = q[i] || 0;
    return q;
  }
  function grado(p) { return recorta(p).length - 1; }
  function lider(p) { p = recorta(p); return p[p.length - 1]; }
  function terminos(p) { return recorta(p).filter(function (c) { return c; }).length; }
  function por(a, b) {
    var r = [], i, j;
    for (i = 0; i < a.length + b.length - 1; i++) r.push(0);
    for (i = 0; i < a.length; i++) for (j = 0; j < b.length; j++) r[i + j] += a[i] * b[j];
    return recorta(r);
  }
  function mas(a, b, s) {
    var r = [], n = Math.max(a.length, b.length);
    for (var i = 0; i < n; i++) r.push((a[i] || 0) + (s === undefined ? 1 : s) * (b[i] || 0));
    return recorta(r);
  }
  function escala(p, k) { return recorta(p.map(function (c) { return c * k; })); }
  function ev(p, x) { var s = 0; for (var i = p.length - 1; i >= 0; i--) s = s * x + p[i]; return s; }
  function desc(p) { return recorta(p).slice().reverse().join(','); }
  function iguales(a, b) { return desc(a) === desc(b); }
  function bin(c) { return [c, 1]; }          // x + c
  function linP(m, b) { return recorta([b, m]); }

  /* ---------- Escritura ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  function sup(n) { return n > 1 ? '<sup>' + n + '</sup>' : ''; }
  function negritas(s) { return '<b>' + s + '</b>'; }
  function termino(c, i) { var a = Math.abs(c); return i === 0 ? String(a) : (a === 1 ? '' : a) + 'x' + sup(i); }
  // Un polinomio desarrollado, del mayor grado al número solo: «x² − 4», «2x + 1». Uno de dos términos que empieza en
  // negativo y acaba en un número positivo va con el número adelante: «4 − x», «5 − x²».
  function pstr(p) {
    p = recorta(p);
    var orden = [], i;
    for (i = p.length - 1; i >= 0; i--) if (p[i]) orden.push(i);
    if (!orden.length) return '0';
    if (orden.length === 2 && p[orden[0]] < 0 && orden[1] === 0 && p[0] > 0) orden.reverse();
    return orden.map(function (e, j) {
      var c = p[e];
      return j ? NBSP + (c < 0 ? MIN : '+') + NBSP + termino(c, e) : (c < 0 ? MIN : '') + termino(c, e);
    }).join('');
  }
  function binStr(c) { return c ? 'x' + NBSP + (c < 0 ? MIN : '+') + NBSP + Math.abs(c) : 'x'; }   // x + c
  // La cuenta al sustituir x = a, término por término: «2 · 3 − 1», «(−2)² + 1».
  function base(a) { return a < 0 ? '(' + num(a) + ')' : String(a); }
  function sust(P, a) {
    P = recorta(P);
    var out = [], i;
    for (i = P.length - 1; i >= 0; i--) {
      var c = P[i];
      if (!c) continue;
      var ac = Math.abs(c), mag;
      if (i === 0) mag = String(ac);
      else {
        var v = (i === 1 && ac === 1 && !out.length && c > 0 ? num(a) : base(a)) + sup(i);
        mag = ac === 1 ? v : ac + NBSP + '·' + NBSP + v;
      }
      out.push(out.length ? NBSP + (c < 0 ? MIN : '+') + NBSP + mag : (c < 0 ? MIN : '') + mag);
    }
    return out.length ? out.join('') : '0';
  }
  // La cuenta y su resultado: «2 · 3 − 1 = 5»; si es un número solo, sólo el número.
  // En x = 0 sólo queda el número solo: se da el valor sin la cuenta.
  function cuenta(P, a) { var s = sust(P, a), v = num(ev(P, a)); return s === v || a === 0 ? v : s + IGUAL + v; }
  // Una fracción apilada. cnt-p marca lo que en línea va entre paréntesis (el «porque» del reto en la tele).
  function fr(n, d, np, dp) {
    return '<span class="fr"><span class="fr__n' + (np ? ' cnt-p' : '') + '">' + n + '</span>' +
      '<span class="fr__d' + (dp ? ' cnt-p' : '') + '">' + d + '</span></span>';
  }
  function frP(N, D) {
    var dt = terminos(D);
    return fr(pstr(N), pstr(D), terminos(N) > 1, dt > 1 || (dt === 1 && grado(D) > 0 && Math.abs(lider(D)) !== 1));
  }
  // Una fracción de números, simplificada: «3», «−5/2».
  function frNum(n, d) {
    if (d < 0) { n = -n; d = -d; }
    var g = mcd(n, d) || 1; n /= g; d /= g;
    return d === 1 ? num(n) : (n < 0 ? MIN : '') + fr(String(Math.abs(n)), String(d));
  }
  function raiz(dentro) { return '<span class="cnt-raiz">√<span class="cnt-raiz__dentro">' + dentro + '</span></span>'; }
  function lnDe(dentro) { return 'ln(' + dentro + ')'; }
  function fx(cuerpo) { return 'f(x)' + IGUAL + cuerpo; }
  var OP = { '<': '&lt;', '<=': '≤', '>': '&gt;', '>=': '≥', '!=': '≠', '=': '=' };
  function rel(op, a) { return 'x' + NBSP + OP[op] + NBSP + num(a); }
  function enX(a) { return '<span class="cnt-pide">en x' + IGUAL + num(a) + '</span>'; }
  // La llave, como \begin{cases}: dos puntas, el pico del centro y dos palos que crecen con los renglones.
  var LLAVE = '<span class="cnt-llave" aria-hidden="true">' +
    '<svg class="cnt-llave__punta" viewBox="0 0 10 8"><path d="M9.2 .8C6.4 .8 5 2.3 5 5.2V8"/></svg>' +
    '<span class="cnt-llave__palo"></span>' +
    '<svg class="cnt-llave__pico" viewBox="0 0 10 14"><path d="M5 0V2.4C5 5.4 3.5 7 .9 7C3.5 7 5 8.6 5 11.6V14"/></svg>' +
    '<span class="cnt-llave__palo"></span>' +
    '<svg class="cnt-llave__punta" viewBox="0 0 10 8"><path d="M5 0V2.8C5 5.7 6.4 7.2 9.2 7.2"/></svg>' +
    '</span>';
  // Una función por partes: cada renglón, su fórmula y «si» con su condición.
  function partes(filas) {
    return '<span class="cnt-partes">' + LLAVE + '<span class="cnt-partes__filas">' + filas.map(function (f) {
      return '<span class="cnt-partes__f">' + f[0] + '</span><span class="cnt-partes__si">si ' + f[1] + '</span>';
    }).join('') + '</span></span>';
  }
  // Un intervalo: corchete si el extremo entra; el infinito, siempre con paréntesis.
  function intervalo(lo, loC, hi, hiC) {
    return (lo === null ? '(' + MIN + '∞' : (loC ? '[' : '(') + num(lo)) + ',' + NBSP +
      (hi === null ? '∞)' : num(hi) + (hiC ? ']' : ')'));
  }
  function enLista(cosas) { return cosas.length < 2 ? cosas.join('') : cosas.slice(0, -1).join(', ') + ' y ' + cosas[cosas.length - 1]; }
  // El «=» nunca empieza renglón: se pega a lo que va antes (como pega() de Los fenómenos de las ondas).
  function pega(h) {
    return String(h).split(/(<[^>]+>)/).map(function (parte, i) {
      return i % 2 ? parte : parte.replace(/ ([=≠<>≤≥]) /g, NBSP + '$1' + NBSP).replace(/ (&lt;|&gt;) /g, NBSP + '$1' + NBSP);
    }).join('');
  }

  /* ---------- Las claves: lo que ya está resuelto no se repite ----------
     La clave sale de la función tal como se escribe (cada parte con su fórmula y su condición), del punto o del
     intervalo y de lo que se pide; no del resultado.
       Un polinomio: sus coeficientes desarrollados, del mayor grado al número solo, separados por comas, con 0 en los
       que faltan, el guion de teclado como signo menos y sin espacios: x² − 4x → 1,-4,0; 4 − x → -1,4; 5 → 5. Con una
       k, el coeficiente donde va: x² + k → 1,0,k; kx − 1 → k,-1; 2x + k → 2,k; kx² + 3 → k,0,3.
       Una fracción N/D: «N/D», los dos desarrollados; si el de abajo empieza en negativo, los dos con el signo
       cambiado: (x² − 2x)/(x − 2) → 1,-2,0/1,-2.
       Una raíz √(px + q) → r(p,q); un logaritmo ln(px + q) → l(p,q): √(5 − x) → r(-1,5); ln(x − 2) → l(1,-2).
       Una suma: sus términos ordenados como texto y unidos con «+»: x² + √(x − 1) → 1,0,0+r(1,-1). Un cociente que
       no es de polinomios: «arriba/abajo», en su orden: √(x + 1)/√(5 − x) → r(1,1)/r(-1,5); 1/√(x − 2) → 1/r(1,-2).
       La función: «f:» y su expresión, o «p:» y sus partes en el orden en que se escriben, separadas por «;», cada una
       con su condición pegada: <a, <=a, >a, >=a, !=a o =a. Así f(x) = x + 1 si x < 2, 2x si x ≥ 2 →
       p:1,1<2;2,0>=2; y f(x) = x² − 1 si x ≠ 3, 5 si x = 3 → p:1,0,-1!=3;5=3.
     La clave completa, según lo que se pide:
       'punto:F@a'       las tres condiciones en x = a (cnt-punto): punto:p:1,1<2;2,0>=2@2.
       'tipo:F@a'        qué tiene la gráfica en x = a (cnt-tipo): tipo:f:1,-2,0/1,-2@2.
       'intervalo:F'     en qué intervalo es continua (cnt-intervalo): intervalo:f:r(1,1)/r(-1,5).
       'en:F@[p,q]'      si es continua en un intervalo dado, con sus corchetes o paréntesis: en:f:1,1/1,-3@[0,4].
       'rompe:F'         dónde es discontinua: rompe:f:1,-4/1,-1,-6.
       'k:F'             la k que la hace continua (cnt-k): k:p:k,-1<2;1,0,1>=2.
       'texto:idea'      las preguntas de concepto de cnt-ideas ('texto:condiciones', 'texto:salto', 'texto:basta-valor',
                         'texto:basta-limite', 'texto:tapar', 'texto:logaritmo', 'texto:exponencial', 'texto:tangente',
                         'texto:extremo', 'texto:suma', 'texto:cociente'); las que llevan números, con ellos:
                         'texto:polinomio:p,q' (x² con raíces p y q) y 'texto:cancelar:a' ((x² − a²)/(x − a)).
     Cada ejercicio lleva su clave: basta que esté en una lista para que no salga.
     EN_LA_LECCION: lo que resuelve matematicas/continuidad.html, en todas las preguntas que podrían repetirlo.
       La idea: f(x) = x² + 1 en x = 2. La escena del lápiz: 4 − x, (x² − 2x)/(x − 2), x + 1 si x < 2 y x − 2 si
       x ≥ 2, y 1/(x − 2) + 2 = (2x − 3)/(x − 2), en x = 2. La escena de la k: x² + k si x < 1, 4 − x si x ≥ 1 (k = 2).
       Las reglas: 2x − 1 si x < 3 y x + 2 si x ≥ 3 (continua, en la tele); (x² − 4x)/(x − 4) en 4 (el hoyo, que se
       tapa con f(4) = 4); x − 1 si x < 3 y 4 si x ≥ 3 (el salto); 1/x en 0; (x + 3)/(x − 5); √(x − 3), 1/√(x − 3) y
       ln x; y el puente, x² + √(x − 1) en [1, ∞), con √(x − 1). Las trampas: x² si x ≠ 1 y 3 si x = 1;
       (x² − 6x)/(x − 6) en 6; (x² + 3x)/x en 0; (x − 2)/(x + 5) en 2 y en −5; x + 1 si x < 2 y 2x si x ≥ 2; y
       x/√(x + 2) y √(x + 2). Los ejemplos: kx − 1 si x < 2 y x² + 1 si x ≥ 2 (k = 3), y √(x + 1)/√(5 − x) en [−1, 5).
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-continuidad.html). Nace vacía. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la idea
    'punto:f:1,0,1@2', 'tipo:f:1,0,1@2',
    // la escena del lápiz
    'punto:f:-1,4@2', 'tipo:f:-1,4@2', 'intervalo:f:-1,4',
    'punto:f:1,-2,0/1,-2@2', 'tipo:f:1,-2,0/1,-2@2', 'rompe:f:1,-2,0/1,-2', 'k:p:1,-2,0/1,-2!=2;k=2',
    'punto:p:1,1<2;1,-2>=2@2', 'tipo:p:1,1<2;1,-2>=2@2',
    'punto:f:2,-3/1,-2@2', 'tipo:f:2,-3/1,-2@2', 'rompe:f:2,-3/1,-2',
    // la escena de la k
    'k:p:1,0,k<1;-1,4>=1', 'punto:p:1,0,2<1;-1,4>=1@1', 'tipo:p:1,0,2<1;-1,4>=1@1',
    // las tres condiciones: la función por partes de la tele
    'punto:p:2,-1<3;1,2>=3@3', 'tipo:p:2,-1<3;1,2>=3@3',
    // el hoyo, el salto y la asíntota
    'punto:f:1,-4,0/1,-4@4', 'tipo:f:1,-4,0/1,-4@4', 'rompe:f:1,-4,0/1,-4', 'k:p:1,-4,0/1,-4!=4;k=4',
    'punto:p:1,-1<3;4>=3@3', 'tipo:p:1,-1<3;4>=3@3',
    'punto:f:1/1,0@0', 'tipo:f:1/1,0@0', 'rompe:f:1/1,0',
    // dónde es continua
    'punto:f:1,3/1,-5@5', 'tipo:f:1,3/1,-5@5', 'rompe:f:1,3/1,-5',
    'intervalo:f:r(1,-3)', 'intervalo:f:1/r(1,-3)', 'intervalo:f:l(1,0)',
    // el puente
    'intervalo:f:1,0,0+r(1,-1)', 'intervalo:f:r(1,-1)',
    // las trampas
    'punto:p:1,0,0!=1;3=1@1', 'tipo:p:1,0,0!=1;3=1@1',
    'punto:f:1,-6,0/1,-6@6', 'tipo:f:1,-6,0/1,-6@6', 'rompe:f:1,-6,0/1,-6', 'k:p:1,-6,0/1,-6!=6;k=6',
    'punto:f:1,3,0/1,0@0', 'tipo:f:1,3,0/1,0@0', 'rompe:f:1,3,0/1,0', 'k:p:1,3,0/1,0!=0;k=0',
    'punto:f:1,-2/1,5@2', 'tipo:f:1,-2/1,5@2', 'punto:f:1,-2/1,5@-5', 'tipo:f:1,-2/1,5@-5', 'rompe:f:1,-2/1,5',
    'punto:p:1,1<2;2,0>=2@2', 'tipo:p:1,1<2;2,0>=2@2',
    'intervalo:f:1,0/r(1,2)', 'intervalo:f:r(1,2)',
    // ejemplo 1 y ejemplo 2
    'k:p:k,-1<2;1,0,1>=2', 'punto:p:3,-1<2;1,0,1>=2@2', 'tipo:p:3,-1<2;1,0,1>=2@2',
    'intervalo:f:r(1,1)/r(-1,5)'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-continuidad.html): sus claves
    'en:f:1,-1/1,2@(-2,3)', 'en:f:1,0,-1/1,-1@[0,2]', 'en:f:1,0/1,-1@(1,5)', 'en:f:1,0/1,-1@[1,5]',
    'en:f:1,2/1,-5@[0,4]', 'en:f:1,3/1,-6@[1,6]', 'en:f:2,1/1,0,-4@[-1,1]', 'en:f:5/1,-5,4@[2,5]',
    'en:f:r(1,-5)@[5,9]', 'intervalo:f:1,-4/r(-1,8)', 'intervalo:f:1,0,-7,6', 'intervalo:f:1/r(1,7)',
    'intervalo:f:2/r(1,4)', 'intervalo:f:4/r(1,3)', 'intervalo:f:6/r(2,-2)', 'intervalo:f:l(-1,7)',
    'intervalo:f:l(-2,10)', 'intervalo:f:l(1,-1)', 'intervalo:f:l(1,-2)/r(-1,6)', 'intervalo:f:l(1,2)',
    'intervalo:f:l(1,4)', 'intervalo:f:l(3,-6)', 'intervalo:f:r(-1,3)', 'intervalo:f:r(-1,4)/r(1,1)',
    'intervalo:f:r(-4,12)', 'intervalo:f:r(1,-1)/1,3', 'intervalo:f:r(1,-5)', 'intervalo:f:r(1,-6)',
    'intervalo:f:r(1,3)/r(-1,9)', 'intervalo:f:r(1,8)', 'intervalo:f:r(1,9)', 'intervalo:f:r(10,0)',
    'intervalo:f:r(2,10)', 'intervalo:f:r(2,4)/1,2', 'k:p:-1,0,1<3;1,k>=3', 'k:p:1,-2,-3/1,-3!=3;k=3',
    'k:p:1,-2/1,1,-6!=2;k=2', 'k:p:1,-4,4/1,-2!=2;k=2', 'k:p:1,-7,0/1,-7!=7;k=7', 'k:p:1,0,-16/1,4!=-4;k=-4',
    'k:p:1,0,-25/1,-5!=5;k=5', 'k:p:1,0,-4<-2;k,2>=-2', 'k:p:1,0,-9/1,-3,0!=3;k=3', 'k:p:1,0,-k<-2;2,1>=-2',
    'k:p:1,0,k<3;2,1>=3', 'k:p:1,0,k<=-1;-1,6>-1', 'k:p:1,1,-6/1,3!=-3;k=-3', 'k:p:1,2,-15/1,-3!=3;k=3',
    'k:p:1,2,-3/1,-1!=1;k=1', 'k:p:1,2k<1;k,7>=1', 'k:p:1,3,-10/1,-2!=2;k=2', 'k:p:1,4/1,4,0!=-4;k=-4',
    'k:p:1,k<2;3,0>=2', 'k:p:12,0<=5;8,k>5', 'k:p:2,-8/1,0,-16!=4;k=4', 'k:p:2,0,-8/1,-2!=2;k=2', 'k:p:2,k<1;-1,5>=1',
    'k:p:3,-1<=1;1,k>1', 'k:p:4,k<2;1,0,-1>=2', 'k:p:5,0,-20/1,-2!=2;k=2', 'k:p:k,-3<=-1;2,5>-1',
    'k:p:k,0,0<2;4,4>=2', 'k:p:k,0,1<=1;5,-k>1', 'k:p:k,0<2;1,8>=2', 'k:p:k,1<3;1,0,-2>=3', 'k:p:k,4<2;3,k>=2',
    'punto:f:1,-1,-2/1,0,-4@-2', 'punto:f:1,-1/1,-3,-10@-2', 'punto:f:1,-1/1,-3,-10@5', 'punto:f:1,-1/1,0,-1@-1',
    'punto:f:1,-2,-3/1,-3@3', 'punto:f:1,-2/1,1,-6@-3', 'punto:f:1,-2/1,1,-6@2', 'punto:f:1,-3/2,-10@5',
    'punto:f:1,-4,4/1,-2@2', 'punto:f:1,-4/1,2@-2', 'punto:f:1,-4/1,2@4', 'punto:f:1,-5/1,1@5',
    'punto:f:1,-6/1,-7,12@3', 'punto:f:1,-6/1,-7,12@4', 'punto:f:1,-7,0/1,-7@7', 'punto:f:1,0,-16/1,4@-4',
    'punto:f:1,0,-9/1,-3,0@0', 'punto:f:1,0,-9/1,-3,0@3', 'punto:f:1,0,1/1,2,-8@-4', 'punto:f:1,0,1/1,2,-8@2',
    'punto:f:1,0/1,-10,25@5', 'punto:f:1,0/1,0,4@0', 'punto:f:1,1/1,6@-6', 'punto:f:1,2,-15/1,-3@3',
    'punto:f:1,2,-3/1,-1@1', 'punto:f:1,3,-10/1,-2@2', 'punto:f:1,4/1,4,0@-4', 'punto:f:1,4/1,4,0@0',
    'punto:f:1,4/1,8,16@-4', 'punto:f:1,5/2,0,-8@-2', 'punto:f:1,5/2,0,-8@2', 'punto:f:1,6/1,-2@-6',
    'punto:f:1,8/1,0,-25@-5', 'punto:f:1,8/1,0,-25@5', 'punto:f:2,-8/1,0,-16@4', 'punto:f:2,0/1,2,-15@-5',
    'punto:f:2,0/1,2,-15@3', 'punto:f:2,1/1,-4@4', 'punto:f:2/1,-6,0@0', 'punto:f:2/1,-6,0@6', 'punto:f:3/1,4@-4',
    'punto:f:4/1,-9@9', 'punto:f:5,0,-20/1,-2@2', 'punto:f:5,0/3,12@-4', 'punto:f:7/1,0,-4,0@-2',
    'punto:f:7/1,0,-4,0@0', 'punto:f:7/1,0,-4,0@2', 'punto:f:900/1,0,0@0', 'punto:p:-1,0,1<3;1,-11>=3@3',
    'punto:p:-1,0,4<=-1;1,5>-1@-1', 'punto:p:-1,1<=0;1,0,-1>0@0', 'punto:p:-1,5,0!=2;4=2@2',
    'punto:p:-1,6<=3;2,-3>3@3', 'punto:p:-6,-3<=-1;2,5>-1@-1', 'punto:p:1,-2,0<3;2,-3>3@3',
    'punto:p:1,-2,0<=-1;1,5>-1@-1', 'punto:p:1,-2<2;1,0,0>=2@2', 'punto:p:1,-4,0!=2;0=2@2',
    'punto:p:1,0,-25/1,-5!=5;10=5@5', 'punto:p:1,0,-2<3;2,1>=3@3', 'punto:p:1,0,-3!=3;6=3@3',
    'punto:p:1,0,-4<-2;1,2>=-2@-2', 'punto:p:1,0,-5<-2;-1,2>=-2@-2', 'punto:p:1,0,-7<-2;2,1>=-2@-2',
    'punto:p:1,0,0<1;2,-1>=1@1', 'punto:p:1,0,0<2;1,3>=2@2', 'punto:p:1,0,1!=2;1=2@2', 'punto:p:1,0,1<2;3,-2>=2@2',
    'punto:p:1,0,2<=1;4,-1>1@1', 'punto:p:1,0,6<=-1;-1,6>-1@-1', 'punto:p:1,1,-6/1,3!=-3;-5=-3@-3',
    'punto:p:1,1,0<=-3;1,0,1>-3@-3', 'punto:p:1,12<1;6,7>=1@1', 'punto:p:1,1<2;3,0>=2@2', 'punto:p:1,2,0!=1;2=1@1',
    'punto:p:1,2<0;1,0,3>=0@0', 'punto:p:1,3<1;2,0>=1@1', 'punto:p:1,4<1;2,3>=1@1', 'punto:p:1,4<2;3,0>=2@2',
    'punto:p:1,7<0;-1,0,7>0@0', 'punto:p:12,0<=5;8,20>5@5', 'punto:p:15,20<=12;200>12@12', 'punto:p:2,-1<=4;1,3>4@4',
    'punto:p:2,-5<-1;1,0,-8>=-1@-1', 'punto:p:2,0,-8/1,-2!=2;8=2@2', 'punto:p:2,0,1<=1;5,-2>1@1',
    'punto:p:2,0<=3;1,3>3@3', 'punto:p:2,1<1;1,0,4>=1@1', 'punto:p:2,1<3;1,0,-2>=3@3', 'punto:p:2,2<1;-1,5>=1@1',
    'punto:p:2,3<-1;1,0,-2>=-1@-1', 'punto:p:2,4<2;3,2>=2@2', 'punto:p:25<=1;50>1@1', 'punto:p:3,-1<=1;1,1>1@1',
    'punto:p:3,-2<2;1,5>=2@2', 'punto:p:3,0,0<2;4,4>=2@2', 'punto:p:3,4!=-2;-2=-2@-2', 'punto:p:4,-5<2;1,0,-1>=2@2',
    'punto:p:5,0<2;1,8>=2@2', 'rompe:f:1,-1,-2/1,0,-4', 'rompe:f:1,-1/1,-3,-10', 'rompe:f:1,-1/1,0,-1',
    'rompe:f:1,-1/1,2', 'rompe:f:1,-2,-3/1,-3', 'rompe:f:1,-2/1,1,-6', 'rompe:f:1,-3/2,-10', 'rompe:f:1,-4,4/1,-2',
    'rompe:f:1,-4/1,2', 'rompe:f:1,-5/1,1', 'rompe:f:1,-6/1,-7,12', 'rompe:f:1,-7,0/1,-7', 'rompe:f:1,0,-1/1,-1',
    'rompe:f:1,0,-16/1,4', 'rompe:f:1,0,-7,6', 'rompe:f:1,0,-8,0', 'rompe:f:1,0,-9/1,-3,0', 'rompe:f:1,0,0,-3/1,0,2',
    'rompe:f:1,0,1/1,2,-8', 'rompe:f:1,0/1,-1', 'rompe:f:1,0/1,-10,25', 'rompe:f:1,0/1,0,4', 'rompe:f:1,1/1,6',
    'rompe:f:1,2,-15/1,-3', 'rompe:f:1,2,-3/1,-1', 'rompe:f:1,2/1,-5', 'rompe:f:1,3,-10/1,-2', 'rompe:f:1,3/1,-6',
    'rompe:f:1,4/1,4,0', 'rompe:f:1,4/1,8,16', 'rompe:f:1,5/2,0,-8', 'rompe:f:1,6/1,-2', 'rompe:f:1,8/1,0,-25',
    'rompe:f:1/4,0,-9', 'rompe:f:2,-8/1,0,-16', 'rompe:f:2,0/1,2,-15', 'rompe:f:2,1/1,-4', 'rompe:f:2,1/1,0,-4',
    'rompe:f:2/1,-6,0', 'rompe:f:3,0/1,0,16', 'rompe:f:3/1,4', 'rompe:f:4/1,-9', 'rompe:f:5,0,-20/1,-2',
    'rompe:f:5,0/3,12', 'rompe:f:5/1,-5,4', 'rompe:f:7/1,0,-4,0', 'rompe:f:900/1,0,0', 'tipo:f:1,-1,-2/1,0,-4@-2',
    'tipo:f:1,-1/1,-3,-10@-2', 'tipo:f:1,-1/1,-3,-10@5', 'tipo:f:1,-1/1,0,-1@-1', 'tipo:f:1,-2,-3/1,-3@3',
    'tipo:f:1,-2/1,1,-6@-3', 'tipo:f:1,-2/1,1,-6@2', 'tipo:f:1,-3/2,-10@5', 'tipo:f:1,-4,4/1,-2@2',
    'tipo:f:1,-4/1,2@-2', 'tipo:f:1,-4/1,2@4', 'tipo:f:1,-5/1,1@5', 'tipo:f:1,-6/1,-7,12@3', 'tipo:f:1,-6/1,-7,12@4',
    'tipo:f:1,-7,0/1,-7@7', 'tipo:f:1,0,-16/1,4@-4', 'tipo:f:1,0,-9/1,-3,0@0', 'tipo:f:1,0,-9/1,-3,0@3',
    'tipo:f:1,0,1/1,2,-8@-4', 'tipo:f:1,0,1/1,2,-8@2', 'tipo:f:1,0/1,-10,25@5', 'tipo:f:1,0/1,0,4@0',
    'tipo:f:1,1/1,6@-6', 'tipo:f:1,2,-15/1,-3@3', 'tipo:f:1,2,-3/1,-1@1', 'tipo:f:1,3,-10/1,-2@2',
    'tipo:f:1,4/1,4,0@-4', 'tipo:f:1,4/1,4,0@0', 'tipo:f:1,4/1,8,16@-4', 'tipo:f:1,5/2,0,-8@-2',
    'tipo:f:1,5/2,0,-8@2', 'tipo:f:1,6/1,-2@-6', 'tipo:f:1,8/1,0,-25@-5', 'tipo:f:1,8/1,0,-25@5',
    'tipo:f:2,-8/1,0,-16@4', 'tipo:f:2,0/1,2,-15@-5', 'tipo:f:2,0/1,2,-15@3', 'tipo:f:2,1/1,-4@4',
    'tipo:f:2/1,-6,0@0', 'tipo:f:2/1,-6,0@6', 'tipo:f:3/1,4@-4', 'tipo:f:4/1,-9@9', 'tipo:f:5,0,-20/1,-2@2',
    'tipo:f:5,0/3,12@-4', 'tipo:f:7/1,0,-4,0@-2', 'tipo:f:7/1,0,-4,0@0', 'tipo:f:7/1,0,-4,0@2', 'tipo:f:900/1,0,0@0',
    'tipo:p:-1,0,1<3;1,-11>=3@3', 'tipo:p:-1,0,4<=-1;1,5>-1@-1', 'tipo:p:-1,1<=0;1,0,-1>0@0',
    'tipo:p:-1,5,0!=2;4=2@2', 'tipo:p:-1,6<=3;2,-3>3@3', 'tipo:p:-6,-3<=-1;2,5>-1@-1', 'tipo:p:1,-2,0<3;2,-3>3@3',
    'tipo:p:1,-2,0<=-1;1,5>-1@-1', 'tipo:p:1,-2<2;1,0,0>=2@2', 'tipo:p:1,-4,0!=2;0=2@2',
    'tipo:p:1,0,-25/1,-5!=5;10=5@5', 'tipo:p:1,0,-2<3;2,1>=3@3', 'tipo:p:1,0,-3!=3;6=3@3',
    'tipo:p:1,0,-4<-2;1,2>=-2@-2', 'tipo:p:1,0,-5<-2;-1,2>=-2@-2', 'tipo:p:1,0,-7<-2;2,1>=-2@-2',
    'tipo:p:1,0,0<1;2,-1>=1@1', 'tipo:p:1,0,0<2;1,3>=2@2', 'tipo:p:1,0,1!=2;1=2@2', 'tipo:p:1,0,1<2;3,-2>=2@2',
    'tipo:p:1,0,2<=1;4,-1>1@1', 'tipo:p:1,0,6<=-1;-1,6>-1@-1', 'tipo:p:1,1,-6/1,3!=-3;-5=-3@-3',
    'tipo:p:1,1,0<=-3;1,0,1>-3@-3', 'tipo:p:1,12<1;6,7>=1@1', 'tipo:p:1,1<2;3,0>=2@2', 'tipo:p:1,2,0!=1;2=1@1',
    'tipo:p:1,2<0;1,0,3>=0@0', 'tipo:p:1,3<1;2,0>=1@1', 'tipo:p:1,4<1;2,3>=1@1', 'tipo:p:1,4<2;3,0>=2@2',
    'tipo:p:1,7<0;-1,0,7>0@0', 'tipo:p:12,0<=5;8,20>5@5', 'tipo:p:15,20<=12;200>12@12', 'tipo:p:2,-1<=4;1,3>4@4',
    'tipo:p:2,-5<-1;1,0,-8>=-1@-1', 'tipo:p:2,0,-8/1,-2!=2;8=2@2', 'tipo:p:2,0,1<=1;5,-2>1@1',
    'tipo:p:2,0<=3;1,3>3@3', 'tipo:p:2,1<1;1,0,4>=1@1', 'tipo:p:2,1<3;1,0,-2>=3@3', 'tipo:p:2,2<1;-1,5>=1@1',
    'tipo:p:2,3<-1;1,0,-2>=-1@-1', 'tipo:p:2,4<2;3,2>=2@2', 'tipo:p:25<=1;50>1@1', 'tipo:p:3,-1<=1;1,1>1@1',
    'tipo:p:3,-2<2;1,5>=2@2', 'tipo:p:3,0,0<2;4,4>=2@2', 'tipo:p:3,4!=-2;-2=-2@-2', 'tipo:p:4,-5<2;1,0,-1>=2@2',
    'tipo:p:5,0<2;1,8>=2@2'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }

  // Las piezas de las claves.
  function kPol(p) { return desc(p); }
  function kFrac(N, D) {
    if (lider(D) < 0) { N = escala(N, -1); D = escala(D, -1); }
    return desc(N) + '/' + desc(D);
  }
  // P(x) + k·Q(x), del mayor grado al número solo: «1,0,k», «k,-1».
  function kConK(P, Q) {
    var n = Math.max(P.length, Q.length), out = [];
    for (var i = n - 1; i >= 0; i--) {
      var p = P[i] || 0, q = Q[i] || 0, s = '';
      if (q) s = (q === 1 ? '' : q === -1 ? '-' : q) + 'k';
      if (p) s += (s && p > 0 ? '+' : '') + p;
      out.push(s || '0');
    }
    while (out.length > 1 && out[0] === '0') out.shift();
    return out.join(',');
  }
  function kRaiz(p, q) { return 'r(' + p + ',' + q + ')'; }
  function kLn(p, q) { return 'l(' + p + ',' + q + ')'; }
  function kSuma(lista) { return lista.slice().sort().join('+'); }
  function kPartes(lista) { return 'p:' + lista.map(function (x) { return x[0] + x[1]; }).join(';'); }
  function kInt(lo, loC, hi, hiC) {
    return (lo === null ? '(-inf' : (loC ? '[' : '(') + lo) + ',' + (hi === null ? 'inf)' : hi + (hiC ? ']' : ')'));
  }

  M.continuidad = {
    EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto,
    // Para escribir claves desde fuera: los polinomios como arreglos del mayor grado al número solo ([1, -4, 0] es
    // x² − 4x). Las partes, como [[clave de la fórmula, '<2'], …]; la clave de una fórmula sale de poli, fraccion,
    // conK, raiz, ln, suma o cociente.
    clave: {
      poli: function (P) { return kPol(P.slice().reverse()); },
      fraccion: function (N, D) { return kFrac(N.slice().reverse(), D.slice().reverse()); },
      conK: function (P, Q) { return kConK(P.slice().reverse(), Q.slice().reverse()); },
      raiz: kRaiz, ln: kLn,
      suma: function (lista) { return kSuma(lista); },
      cociente: function (a, b) { return a + '/' + b; },
      funcion: function (expr) { return 'f:' + expr; },
      partes: function (lista) { return kPartes(lista); },
      intervalo: kInt,
      punto: function (F, a) { return 'punto:' + F + '@' + a; },
      tipo: function (F, a) { return 'tipo:' + F + '@' + a; },
      dondeContinua: function (F) { return 'intervalo:' + F; },
      enIntervalo: function (F, I) { return 'en:' + F + '@' + I; },
      rompe: function (F) { return 'rompe:' + F; },
      k: function (F) { return 'k:' + F; }
    }
  };

  /* ---------- Ensamble ---------- */
  // Una opción se lee de cabeza: ningún número pasa del límite de su nivel (los exponentes no cuentan).
  var LIMITE = { 1: 40, 2: 60, 3: 80 };
  function legible(h, nivel) {
    var n = String(h).replace(/<sup>[^<]*<\/sup>/g, ' ').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').match(/\d+/g) || [];
    for (var i = 0; i < n.length; i++) if (+n[i] > LIMITE[nivel]) return false;
    return true;
  }
  function vTxt(h, k) { return { k: 't:' + (k || h), h: h }; }
  // La correcta y tres falsas distintas (por clave y por lo que se ve): las «fijas» entran siempre, las «otras» se
  // eligen al azar y las de «respaldo» sólo si todavía faltan. Devuelve null si no se juntan cuatro.
  function armar(enunciado, correcta, grupos, meta, nivel) {
    var vistas = {}, vistasH = {}, elegidas = [];
    if (!correcta) return null;
    vistas[correcta.k] = true;
    vistasH[correcta.h] = true;
    function toma(c) {
      if (elegidas.length >= 3 || !c || !c.val || vistas[c.val.k] || vistasH[c.val.h] || !legible(c.val.h, nivel)) return;
      vistas[c.val.k] = true;
      vistasH[c.val.h] = true;
      elegidas.push(c);
    }
    (grupos.fijas || []).forEach(toma);
    barajar(grupos.otras || []).forEach(toma);
    (grupos.respaldo || []).forEach(toma);
    if (elegidas.length < 3 || !legible(enunciado, nivel) || !legible(correcta.h, nivel)) return null;
    var opciones = [{ val: { k: correcta.k, h: pega(correcta.h) }, ok: true }].concat(elegidas.map(function (c) {
      return { val: { k: c.val.k, h: pega(c.val.h) }, ok: false, err: pega(c.err) };
    }));
    meta.tema = TEMA;
    meta.pasos = meta.pasos.filter(Boolean).map(pega);
    return { enunciado: pega(enunciado), correcta: opciones[0].val, opciones: barajar(opciones), meta: meta };
  }
  // Lo que ocupa en el reto: el texto, con cada fracción en línea (su raya y los paréntesis que lleva).
  function plano(h) {
    return String(h).replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '')
      .replace(/&lt;|&gt;|&amp;|&nbsp;/g, 'x');
  }
  function largo(h) {
    var s = String(h);
    return plano(s).length + (s.match(/class="fr"/g) || []).length + 2 * (s.match(/cnt-p\b/g) || []).length +
      (s.match(/cnt-pide/g) || []).length;
  }
  function cabeEnReto(e) {
    if (largo(e.meta.ask) + 1 + largo(e.enunciado) > 120) return false;
    for (var i = 0; i < e.opciones.length; i++) if (largo(e.opciones[i].val.h) > 45) return false;
    return largo(e.meta.pasos.join(' ')) <= 170;
  }
  // Reintenta hasta tener cuatro opciones, un ejercicio que no esté resuelto en la lección ni en la tarea y, en el
  // nivel 2, que quepa en el reto. Si la lección y la tarea tapan todo, repite uno antes que devolver nada.
  function sinRepetir(arma) {
    return function (nivel) {
      nivel = nivel === 2 || nivel === 3 ? nivel : 1;
      var e = null, ultimo = null, cualquiera = null, cabeAlguno = null;
      for (var i = 0; i < 600; i++) {
        e = arma(nivel);
        if (!e) continue;
        if (nivel !== 2 || cabeEnReto(e)) cabeAlguno = e;
        cualquiera = cualquiera || e;
        if (e.meta.datos.claves.some(yaResuelto)) continue;
        ultimo = e;
        if (nivel !== 2 || cabeEnReto(e)) return e;
      }
      return cabeAlguno || ultimo || cualquiera;
    };
  }
  // Los pasos dentro de la explicación de un error, sin negritas.
  function cola(pasos) { return ' ' + pasos.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }
  function falsa(lista, val, err) { if (val) lista.push({ val: val, err: err }); }

  /* ---------- Los números de cada nivel ---------- */
  function puntoAl(nivel) { return nivel === 1 ? rint(-2, 4) : nivel === 2 ? rint(-3, 4) : rint(-4, 5); }
  // Una parte de una función por partes: una recta o una parábola.
  function parteAl(nivel) {
    var t = sorteo(nivel === 1 ? [['lin', 1]] : nivel === 2 ? [['lin', 1], ['cuad', 1]] : [['lin', 0.6], ['cuad', 1], ['cuadb', 0.8]]);
    if (t === 'lin') return linP(azar(nivel === 1 ? [1, 2, 3, -1] : [1, 2, 3, -1, -2]), rint(-6, 6));
    if (t === 'cuad') return [rint(-6, 6), 0, azar(nivel === 2 ? [1, 1, -1] : [1, -1, 2])];
    return [rint(-6, 6), nz(-4, 4), 1];
  }
  // Dos partes distintas que en x = a valen u y u + d.
  function parPartes(nivel, a, d) {
    for (var n = 0; n < 40; n++) {
      var L = parteAl(nivel), R = parteAl(nivel);
      if (nivel === 2 && grado(L) < 2 && grado(R) < 2 && coin(0.6)) R = [rint(-6, 6), 0, azar([1, -1])];
      R = recorta(R);
      R[0] += ev(L, a) + d - ev(R, a);
      if (iguales(L, R) || Math.abs(R[0]) > 12 || Math.abs(L[0]) > 12) continue;
      var u = ev(L, a), v = ev(R, a);
      if (Math.abs(u) > 20 || Math.abs(v) > 20) continue;
      return { L: L, R: R, u: u, v: v };
    }
    return null;
  }

  /* ================= cnt-punto: las tres condiciones ================= */
  var RESP = {
    0: { k: 'c:0', h: 'Sí, es continua' },
    1: { k: 'c:1', h: 'No: falla la condición 1' },
    2: { k: 'c:2', h: 'No: falla la condición 2' },
    3: { k: 'c:3', h: 'No: falla la condición 3' }
  };
  function NO_HAY_FA(A) { return 'La 3 compara el límite con f(' + A + '), y f(' + A + ') no existe: falla antes la 1.'; }

  // Por partes que cambian de regla en a: continua (d = 0) o con salto.
  function casoPartes(nivel, salto) {
    var a = puntoAl(nivel), d = salto ? nz(-5, 5) : 0, pp = parPartes(nivel, a, d);
    if (!pp) return null;
    var izq = coin(0.5);   // a entra por la izquierda (x ≤ a) o por la derecha (x ≥ a)
    var cL = izq ? '<=' : '<', cR = izq ? '>' : '>=';
    var A = num(a), fa = izq ? pp.u : pp.v, quien = izq ? pp.L : pp.R;
    var enun = fx(partes([[pstr(pp.L), rel(cL, a)], [pstr(pp.R), rel(cR, a)]])) + enX(a);
    var F = kPartes([[kPol(pp.L), cL + a], [kPol(pp.R), cR + a]]);
    var otro = izq ? 'por la derecha, ' + cuenta(pp.R, a) : 'por la izquierda, ' + cuenta(pp.L, a);
    var pasos = ['f(' + A + ')' + IGUAL + cuenta(quien, a) + '.',
      (izq ? 'Por la izquierda, ' + num(pp.u) + '; ' + otro : otro.charAt(0).toUpperCase() + otro.slice(1) + '; por la derecha, ' + num(pp.v)) + '.',
      salto ? negritas('No coinciden: falla la condición 2.') : negritas('Las tres se cumplen: es continua.')];
    var entra = 'x' + IGUAL + A + ' entra en la parte de ' + rel(izq ? cL : cR, a) + ': f(' + A + ')' + IGUAL + num(fa) + '.';
    var err = salto ? {
      0: 'f(' + A + ') existe, pero no basta: por la izquierda da ' + num(pp.u) + ' y por la derecha ' + num(pp.v) + '.',
      1: 'f(' + A + ') sí existe: ' + entra,
      3: 'Sin límite, la 3 ni se revisa: antes falla la 2, porque los laterales no coinciden.'
    } : {
      1: 'f(' + A + ') sí existe: ' + entra,
      2: 'Que cambie la fórmula no la rompe: por los dos lados da ' + num(pp.u) + '.',
      3: 'El límite vale ' + num(pp.u) + ' y f(' + A + ') también: son iguales.'
    };
    return { enun: enun, F: F, a: a, caso: salto ? 2 : 0, pasos: pasos, err: err, subtipo: salto ? 'salto' : 'continua' };
  }
  // Por partes sin el punto: x < a y x > a, con los laterales iguales (un hoyo sin f(a)).
  function casoSinPunto(nivel) {
    var a = puntoAl(nivel), pp = parPartes(nivel, a, 0);
    if (!pp) return null;
    var A = num(a);
    var enun = fx(partes([[pstr(pp.L), rel('<', a)], [pstr(pp.R), rel('>', a)]])) + enX(a);
    var F = kPartes([[kPol(pp.L), '<' + a], [kPol(pp.R), '>' + a]]);
    var pasos = ['x' + IGUAL + A + ' no entra en ninguna parte: ' + negritas('f(' + A + ') no existe, falla la condición 1') + '.',
      'El límite sí: por los dos lados, ' + num(pp.u) + '.'];
    return {
      enun: enun, F: F, a: a, caso: 1, pasos: pasos, subtipo: 'sinPunto', err: {
        0: 'Por los dos lados da ' + num(pp.u) + ', pero x' + IGUAL + A + ' no entra en ninguna parte: f(' + A + ') no existe.',
        2: 'Los laterales coinciden: el límite existe y vale ' + num(pp.u) + '. Lo que falta es f(' + A + ').',
        3: NO_HAY_FA(A)
      }
    };
  }
  // Otro valor en a: P(x) si x ≠ a, c si x = a.
  function casoOtroValor(nivel) {
    var a = puntoAl(nivel), P = parteAl(nivel), v = ev(P, a);
    var igual = nivel === 3 && coin(0.15), c = igual ? v : v + nz(-6, 6);
    if (Math.abs(v) > 20 || Math.abs(c) > 20 || Math.abs(P[0]) > 12) return null;
    var A = num(a);
    var enun = fx(partes([[pstr(P), rel('!=', a)], [num(c), rel('=', a)]])) + enX(a);
    var F = kPartes([[kPol(P), '!=' + a], [String(c), '=' + a]]);
    var pasos = ['f(' + A + ')' + IGUAL + num(c) + '. Cerca de ' + A + ' va ' + pstr(P) + ': el límite es ' + cuenta(P, a) + '.',
      igual ? negritas('Son iguales: es continua.') : negritas(num(v) + ' no es ' + num(c) + ': falla la condición 3.')];
    var err = igual ? {
      1: 'f(' + A + ') sí existe: es ' + num(c) + ', la del renglón x' + IGUAL + A + '.',
      2: 'Por los dos lados va ' + pstr(P) + ': el límite existe y vale ' + num(v) + '.',
      3: 'El límite vale ' + num(v) + ' y f(' + A + ')' + IGUAL + num(c) + ': son iguales.'
    } : {
      0: 'f(' + A + ')' + IGUAL + num(c) + ' existe, pero el límite es ' + num(v) + ': no son iguales.',
      1: 'f(' + A + ') sí existe: es ' + num(c) + ', la del renglón x' + IGUAL + A + '.',
      2: 'Por los dos lados va ' + pstr(P) + ': el límite existe y vale ' + num(v) + '.'
    };
    return { enun: enun, F: F, a: a, caso: igual ? 0 : 3, pasos: pasos, err: err, subtipo: igual ? 'mismoValor' : 'otroValor' };
  }
  // Una fracción con un factor que se cancela: un hoyo, N/D con (x − a) arriba y abajo.
  function fraccionHoyo(nivel) {
    var a = nz(-5, 6), t = sorteo(nivel === 1 ? [['dif', 1], ['comun', 1], ['tri', 1]]
      : nivel === 2 ? [['dif', 0.6], ['comun', 0.5], ['tri', 1], ['tri2', 0.8]]
        : [['dif', 0.4], ['tri', 1], ['tri2', 1], ['veces', 0.8]]);
    var N, D, Nq, Dq;   // N y D, y lo que queda al cancelar x − a
    if (t === 'dif') { if (Math.abs(a) === 3 || Math.abs(a) > 6) return null; Nq = bin(a); Dq = [1]; }
    else if (t === 'comun') { Nq = [0, 1]; Dq = [1]; }
    else if (t === 'tri') { var p = nz(-6, 6); if (p === -a || p === a) return null; Nq = bin(p); Dq = [1]; }
    else if (t === 'tri2') {
      var p2 = nz(-6, 6), q2 = nz(-6, 6);
      if (p2 === q2 || p2 === -a || q2 === -a || p2 === a || q2 === a) return null;
      Nq = bin(p2); Dq = bin(q2);
    } else { var m = rint(2, 3); Nq = escala(bin(a), m); Dq = [1]; }
    N = por(bin(-a), Nq); D = por(bin(-a), Dq);
    if (N.some(function (c) { return Math.abs(c) > 40; }) || D.some(function (c) { return Math.abs(c) > 40; })) return null;
    var ln = ev(Nq, a), ld = ev(Dq, a);
    if (ld === 0) return null;
    return { a: a, N: N, D: D, Nq: Nq, Dq: Dq, lim: [ln, ld], t: t };
  }
  function verQueda(h) { return iguales(h.Dq, [1]) ? pstr(h.Nq) : frP(h.Nq, h.Dq); }
  function casoHoyo(nivel) {
    var h = fraccionHoyo(nivel);
    if (!h) return null;
    var A = num(h.a), L = frNum(h.lim[0], h.lim[1]);
    var enun = fx(frP(h.N, h.D)) + enX(h.a);
    var pasos = ['En x' + IGUAL + A + ' sale 0/0: ' + negritas('f(' + A + ') no existe, falla la condición 1') + '.',
      'Al cancelar ' + binStr(-h.a) + ' queda ' + verQueda(h) + ': el límite es ' + L + '; es un hoyo.'];
    return {
      enun: enun, F: 'f:' + kFrac(h.N, h.D), a: h.a, caso: 1, pasos: pasos, subtipo: 'hoyo', err: {
        0: 'Al cancelar queda ' + verQueda(h) + ', pero la original en x' + IGUAL + A + ' da 0/0: f(' + A + ') no existe.',
        2: 'El límite sí existe: al cancelar ' + binStr(-h.a) + ', vale ' + L + '. Lo que falta es f(' + A + ').',
        3: NO_HAY_FA(A)
      }
    };
  }
  // Una fracción con un cero abajo que no se cancela: una asíntota.
  function fraccionAsintota(nivel) {
    var a = nz(-5, 6), t = sorteo(nivel === 1 ? [['lin', 1], ['num', 0.6]] : nivel === 2 ? [['lin', 1], ['num', 0.5], ['dos', 0.8]]
      : [['lin', 0.7], ['dos', 1], ['doble', 0.8]]);
    var N, D;
    if (t === 'lin') { var p = nz(-6, 6); if (p === -a) return null; N = bin(p); D = bin(-a); }
    else if (t === 'num') { N = [nz(-9, 9)]; D = bin(-a); }
    else if (t === 'dos') { var q = nz(-6, 6), r = nz(-6, 6); if (q === -a || r === -a || r === q || r === 0) return null; N = bin(r); D = por(bin(-a), bin(q)); }
    else { N = bin(-a); D = por(bin(-a), bin(-a)); }   // (x − a)/(x − a)²: se cancela una vez y queda otra abajo
    if (D.some(function (c) { return Math.abs(c) > 40; })) return null;
    return { a: a, N: N, D: D, t: t };
  }
  function casoAsintota(nivel) {
    var s = fraccionAsintota(nivel);
    if (!s) return null;
    var A = num(s.a), arriba = ev(s.N, s.a);
    var enun = fx(frP(s.N, s.D)) + enX(s.a);
    var pasos = [s.t === 'doble'
      ? 'En x' + IGUAL + A + ' sale 0/0: ' + negritas('f(' + A + ') no existe, falla la condición 1') + '. Al cancelar, abajo queda ' + binStr(-s.a) + ': asíntota.'
      : 'En x' + IGUAL + A + ', abajo sale 0 y arriba ' + num(arriba) + ': ' + negritas('f(' + A + ') no existe, falla la condición 1') + '.',
    s.t === 'doble' ? '' : 'Cerca de ' + A + ' crece sin fin: una asíntota.'];
    return {
      enun: enun, F: 'f:' + kFrac(s.N, s.D), a: s.a, caso: 1, pasos: pasos, subtipo: 'asintota', err: {
        0: 'En x' + IGUAL + A + ' el denominador vale 0: f(' + A + ') no existe.',
        2: 'La 2 también falla, pero antes la 1: en x' + IGUAL + A + ' abajo sale 0 y f(' + A + ') no existe.',
        3: NO_HAY_FA(A)
      }
    };
  }
  // El cero del numerador: ahí la fracción vale 0 y es continua.
  function fraccionNumerador(nivel) {
    var a = nz(-5, 6), q = nz(-6, 6);
    if (q === -a) return null;
    var N = sorteo(nivel === 1 ? [['lin', 1]] : [['lin', 1], ['dif', 0.6], ['tri', 0.8]]);
    if (N === 'lin') N = bin(-a);
    else if (N === 'dif') { if (Math.abs(a) > 6) return null; N = por(bin(-a), bin(a)); if (q === a) return null; }
    else { var p = nz(-6, 6); if (p === q) return null; N = por(bin(-a), bin(p)); }
    var D = bin(q);
    if (N.some(function (c) { return Math.abs(c) > 40; })) return null;
    return { a: a, N: N, D: D, d: ev(D, a) };
  }
  function casoNumerador(nivel) {
    var s = fraccionNumerador(nivel);
    if (!s) return null;
    var A = num(s.a);
    var enun = fx(frP(s.N, s.D)) + enX(s.a);
    var pasos = ['En x' + IGUAL + A + ', arriba 0 y abajo ' + num(s.d) + ': f(' + A + ')' + IGUAL + '0.',
      'Abajo no vale 0, así que la fracción es continua ahí: ' + negritas('es continua') + '.'];
    return {
      enun: enun, F: 'f:' + kFrac(s.N, s.D), a: s.a, caso: 0, pasos: pasos, subtipo: 'numerador', err: {
        1: 'En x' + IGUAL + A + ' vale 0 arriba, no abajo: f(' + A + ')' + IGUAL + '0 existe.',
        2: 'Abajo vale ' + num(s.d) + ', no 0: por los dos lados se acerca a 0.',
        3: 'El límite vale 0 y f(' + A + ')' + IGUAL + '0: son iguales.'
      }
    };
  }
  function armaPunto(nivel) {
    var t = sorteo([['continua', 0.24], ['salto', 0.24], ['otroValor', 0.2], ['hoyo', 0.11], ['asintota', 0.1],
      ['numerador', 0.06], ['sinPunto', nivel === 1 ? 0.03 : 0.07]]);
    var c = t === 'continua' ? casoPartes(nivel, false) : t === 'salto' ? casoPartes(nivel, true)
      : t === 'otroValor' ? casoOtroValor(nivel) : t === 'hoyo' ? casoHoyo(nivel) : t === 'asintota' ? casoAsintota(nivel)
        : t === 'numerador' ? casoNumerador(nivel) : casoSinPunto(nivel);
    if (!c) return null;
    var tail = cola(c.pasos), otras = [];
    [0, 1, 2, 3].forEach(function (r) { if (r !== c.caso) falsa(otras, RESP[r], c.err[r] + tail); });
    return armar(c.enun, RESP[c.caso], { fijas: otras }, {
      ask: 'Revisa las tres condiciones', texto: true, pasos: c.pasos,
      datos: { subtipo: c.subtipo, caso: c.caso, a: c.a, claves: ['punto:' + c.F + '@' + c.a] }
    }, nivel);
  }

  /* ================= cnt-tipo: el hoyo, el salto o la asíntota ================= */
  var TIPO = {
    h: { k: 'g:hoyo', h: 'Un hoyo' },
    s: { k: 'g:salto', h: 'Un salto' },
    a: { k: 'g:asintota', h: 'Una asíntota' },
    c: { k: 'g:continua', h: 'Nada: ahí es continua' }
  };
  function armaTipo(nivel) {
    var t = sorteo([['hoyo', 0.2], ['hoyoValor', nivel === 1 ? 0.06 : 0.1], ['asintota', 0.24], ['salto', 0.22],
      ['contPartes', 0.12], ['contNum', 0.12]]);
    var r, enun, F, a, pasos, err, A;
    if (t === 'hoyo') {
      var h = fraccionHoyo(nivel);
      if (!h) return null;
      a = h.a; A = num(a); r = 'h'; enun = fx(frP(h.N, h.D)) + enX(a); F = 'f:' + kFrac(h.N, h.D);
      var L = frNum(h.lim[0], h.lim[1]);
      pasos = ['En x' + IGUAL + A + ' sale 0/0. ' + binStr(-h.a) + ' se cancela y queda ' + verQueda(h) + ', que ahí vale ' + L + '.',
        negritas('Hay límite, pero no f(' + A + '): un hoyo.')];
      err = {
        a: binStr(-a) + ' se cancela arriba y abajo: no queda abajo. Hay límite, ' + L + ': es un hoyo.',
        s: 'No hay partes: por los dos lados se acerca a ' + L + '.',
        c: 'En x' + IGUAL + A + ' sale 0/0: f(' + A + ') no existe.'
      };
    } else if (t === 'hoyoValor') {
      var c3 = casoOtroValor(nivel === 3 ? 2 : nivel);
      if (!c3 || c3.caso !== 3) return null;
      a = c3.a; A = num(a); r = 'h'; enun = c3.enun; F = c3.F;
      pasos = c3.pasos.slice(0, 1).concat(negritas('El límite existe y f(' + A + ') vale otra cosa: un hoyo.'));
      err = {
        a: 'Cerca de ' + A + ' va un polinomio: no crece sin fin.',
        s: 'Por los dos lados va la misma fórmula: los laterales son iguales.',
        c: 'f(' + A + ') existe, pero no vale lo que el límite.'
      };
    } else if (t === 'asintota') {
      var s = fraccionAsintota(nivel === 1 && coin(0.3) ? 2 : nivel);
      if (!s) return null;
      a = s.a; A = num(a); r = 'a'; enun = fx(frP(s.N, s.D)) + enX(a); F = 'f:' + kFrac(s.N, s.D);
      var arriba = ev(s.N, a);
      pasos = s.t === 'doble'
        ? ['Se cancela un ' + binStr(-a) + ', pero abajo queda otro: ' + fr('1', binStr(-a), false, true) + '.', negritas('Crece sin fin: una asíntota.')]
        : ['En x' + IGUAL + A + ', abajo sale 0 y arriba ' + num(arriba) + ': no hay nada que cancelar.', negritas('Cerca de ' + A + ' crece sin fin: una asíntota.')];
      err = {
        h: s.t === 'doble' ? 'Se cancela una vez, pero abajo queda otro ' + binStr(-a) + ': no es un hoyo.'
          : binStr(-a) + ' no se cancela: arriba vale ' + num(arriba) + ', no 0.',
        s: 'No es por partes: cerca de ' + A + ' la fracción se dispara.',
        c: 'En x' + IGUAL + A + ' el denominador vale 0: ahí no existe.'
      };
    } else if (t === 'salto' || t === 'contPartes') {
      var cp = casoPartes(nivel, t === 'salto');
      if (!cp) return null;
      a = cp.a; A = num(a); enun = cp.enun; F = cp.F;
      var u = cp.pasos[1];
      if (t === 'salto') {
        r = 's'; pasos = [u, negritas('Los laterales no coinciden: un salto.')];
        err = {
          h: 'En un hoyo los laterales coinciden; aquí no: es un salto.',
          a: 'Cada parte es un polinomio: no crece sin fin; brinca.',
          c: 'Los laterales no coinciden: no es continua.'
        };
      } else {
        r = 'c'; pasos = [cp.pasos[0], u, negritas('Cambia la fórmula, pero no se rompe.')];
        err = {
          h: 'f(' + A + ') existe y es el límite: no hay hoyo.',
          s: 'Cambia la fórmula, pero no brinca: los laterales coinciden.',
          a: 'Cada parte es un polinomio: no crece sin fin.'
        };
      }
    } else {
      var n = fraccionNumerador(nivel);
      if (!n) return null;
      a = n.a; A = num(a); r = 'c'; enun = fx(frP(n.N, n.D)) + enX(a); F = 'f:' + kFrac(n.N, n.D);
      pasos = ['En x' + IGUAL + A + ', arriba 0 y abajo ' + num(n.d) + ': f(' + A + ')' + IGUAL + '0.', negritas('Abajo no vale 0: ahí es continua.')];
      err = {
        h: 'Arriba vale 0, abajo no: f(' + A + ')' + IGUAL + '0 existe.',
        a: 'En x' + IGUAL + A + ' el denominador vale ' + num(n.d) + ', no 0.',
        s: 'No es por partes: no hay laterales distintos.'
      };
    }
    var tail = cola(pasos), otras = [];
    ['h', 's', 'a', 'c'].forEach(function (x) { if (x !== r) falsa(otras, TIPO[x], err[x] + tail); });
    return armar(enun, TIPO[r], { fijas: otras }, {
      ask: 'Qué tiene su gráfica', texto: true, pasos: pasos,
      datos: { subtipo: t, a: a, claves: ['tipo:' + F + '@' + a] }
    }, nivel);
  }

  /* ================= cnt-intervalo: dónde es continua ================= */
  // Un átomo: una raíz arriba (pide ≥ 0), una raíz abajo (> 0) o un logaritmo (> 0), de px + q. Su borde, x = −q/p.
  // Con p > 0 pide x mayor que el borde; con p < 0, menor.
  function atomo(tipo, p, borde) { return { tipo: tipo, p: p, q: -p * borde || 0, borde: borde }; }
  function dentro(at) { return pstr([at.q, at.p]); }
  function verAtomo(at) { return at.tipo === 'l' ? lnDe(dentro(at)) : raiz(dentro(at)); }
  function kAtomo(at) { return at.tipo === 'l' ? kLn(at.p, at.q) : kRaiz(at.p, at.q); }
  function cerrado(at) { return at.tipo === 'r'; }
  function pideStr(at) {   // lo que pide, sin despejar: «x + 1 ≥ 0»
    return dentro(at) + NBSP + (at.tipo === 'r' ? '≥' : '&gt;') + NBSP + '0';
  }
  function despejeCon(at, borde) {   // despejado: «x ≥ −1», «x < 5»
    return rel(at.p > 0 ? (cerrado(at) ? '>=' : '>') : (cerrado(at) ? '<=' : '<'), borde);
  }
  function despeje(at) { return despejeCon(at, at.borde); }
  function mayuscula(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function vInt(lo, loC, hi, hiC) { return { k: 'i:' + kInt(lo, loC, hi, hiC), h: intervalo(lo, loC, hi, hiC) }; }

  // Las formas: una pieza sola (con un polinomio sumado o arriba, a veces) o dos, una que pide x grande y otra x
  // chica, sumadas o una arriba y otra abajo; en el nivel 3, también √(x − a) entre x − c.
  function formaIntervalo(nivel) {
    var t = sorteo(nivel === 1 ? [['uno', 1]] : nivel === 2 ? [['uno', 0.35], ['dos', 1]] : [['uno', 0.45], ['dos', 1], ['trampa', 0.3]]);
    var pp = nivel === 3 ? [1, 1, 2, 3] : [1];
    if (t === 'uno') {
      var tipo = sorteo([['r', 1], ['rd', nivel === 1 ? 0.7 : 0.8], ['l', nivel === 1 ? 0.8 : 0.9]]);
      var at = atomo(tipo, azar(pp) * (coin(0.55) ? 1 : -1), rint(-6, 7));
      var forma = tipo === 'rd' ? sorteo([['uno', 1], ['lin', nivel === 1 ? 0 : 0.8]]) : sorteo([['sola', 1], ['poli', nivel === 1 ? 0.3 : 0.6]]);
      var P = null, html, F;
      if (tipo === 'rd') {
        if (forma === 'uno') { html = fr('1', raiz(dentro(at))); F = '1/' + kAtomo(at); }
        else { P = linP(1, nz(-6, 6)); html = fr(pstr(P), raiz(dentro(at)), true); F = kPol(P) + '/' + kAtomo(at); P = null; }
      } else if (forma === 'sola') { html = verAtomo(at); F = kAtomo(at); }
      else {
        P = coin(0.5) ? [0, 0, 1] : linP(nz(1, 4), nz(-6, 6));
        html = pstr(P) + NBSP + '+' + ' ' + verAtomo(at); F = kSuma([kPol(P), kAtomo(at)]);
      }
      return { atomos: [at], html: html, F: F, t: 'uno', poli: P };
    }
    if (t === 'trampa') {
      // √(x − a) o √(a − x) entre x − c: si c = a, el extremo no entra; si c queda del otro lado, ya quedó fuera.
      var sg = coin(0.5) ? 1 : -1, a0 = sg > 0 ? rint(-5, 5) : rint(1, 6), mismo = coin(0.5), c0 = mismo ? a0 : a0 - sg * rint(1, 5);
      var atr = atomo('r', sg, a0), D0 = bin(-c0);
      return { atomos: [atr], html: fr(raiz(dentro(atr)), pstr(D0), false, terminos(D0) > 1), F: kAtomo(atr) + '/' + kPol(D0), t: mismo ? 'mismo' : 'afuera', c: c0 };
    }
    var lo = rint(-6, 4), hi = lo + rint(2, 9);
    if (hi > 9) return null;
    var tipos = sorteo([['rr', 1], ['rl', 0.8], ['lr', 0.8], ['ll', nivel === 3 ? 0.3 : 0]]);
    var combo = sorteo([['div', 1], ['suma', 0.8], ['divInv', 0.6]]);
    var A1 = atomo(tipos[0] === 'r' ? 'r' : 'l', azar(pp), lo), B1 = atomo(tipos[1] === 'r' ? 'r' : 'l', -azar(pp), hi);
    if (combo === 'suma') {
      return { atomos: [A1, B1], html: verAtomo(A1) + NBSP + '+' + ' ' + verAtomo(B1), F: kSuma([kAtomo(A1), kAtomo(B1)]), t: 'suma' };
    }
    // Un cociente: lo de abajo es una raíz (un logaritmo abajo valdría 0 adentro de su dominio).
    var arriba = combo === 'div' ? A1 : B1, abajo = combo === 'div' ? B1 : A1;
    abajo = atomo('rd', abajo.p, abajo.borde);
    return { atomos: [arriba, abajo], html: fr(verAtomo(arriba), raiz(dentro(abajo))), F: kAtomo(arriba) + '/' + kRaiz(abajo.p, abajo.q), t: combo };
  }
  function intervaloDe(atomos) {
    var I = { lo: null, loC: false, hi: null, hiC: false };
    atomos.forEach(function (at) {
      if (at.p > 0) { I.lo = at.borde; I.loC = cerrado(at); } else { I.hi = at.borde; I.hiC = cerrado(at); }
    });
    return I;
  }
  function nombreAtomo(f, at) {
    if (at.tipo === 'l') return 'el logaritmo';
    if (at.tipo === 'rd') return 'la raíz de abajo';
    var raices = f.atomos.filter(function (b) { return b.tipo === 'r'; }).length;
    if (raices > 1) return at === f.atomos[0] ? 'la primera raíz' : 'la segunda raíz';
    return f.atomos.length > 1 && f.t !== 'suma' ? 'la raíz de arriba' : 'la raíz';
  }
  function armaDonde(nivel) {
    var f = formaIntervalo(nivel);
    if (!f) return null;
    var I = intervaloDe(f.atomos);
    if (f.t === 'mismo') { if (f.atomos[0].p > 0) I.loC = false; else I.hiC = false; }
    var bien = vInt(I.lo, I.loC, I.hi, I.hiC);
    var at0 = f.atomos[0], dos = f.atomos.length > 1;
    var pide = function (at) { return mayuscula(nombreAtomo(f, at)) + ' pide ' + pideStr(at) + ': ' + despeje(at) + '.'; };
    var pasos;
    if (f.t === 'mismo' || f.t === 'afuera') {
      pasos = ['La raíz pide ' + despeje(at0) + '; abajo, x' + NBSP + '≠' + NBSP + num(f.c) + '.',
        'El ' + num(f.c) + (f.t === 'mismo' ? ' se queda fuera: ' : ' ya quedó fuera: ') + negritas(bien.h) + '.'];
    } else {
      pasos = (f.poli ? [pstr(f.poli) + ' es continua en todos los reales.'] : []).concat(f.atomos.map(pide));
      pasos.push((dos ? 'Las dos a la vez: ' : 'Continua en ') + negritas(bien.h) + '.');
    }
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    var lado = function (at) { return at.p > 0 ? 'lo' : 'hi'; };
    var con = function (cambios) {
      var J = { lo: I.lo, loC: I.loC, hi: I.hi, hiC: I.hiC };
      for (var k in cambios) J[k] = cambios[k];
      if (J.lo !== null && J.hi !== null && J.lo >= J.hi) return null;
      if (J.lo === null) J.loC = false;
      if (J.hi === null) J.hiC = false;
      return vInt(J.lo, J.loC, J.hi, J.hiC);
    };
    var conInfCorchete = function () {   // el ∞ con corchete
      return I.lo === null ? { k: 'i:[-inf,' + I.hi + (I.hiC ? ']' : ')'), h: '[' + MIN + '∞,' + NBSP + num(I.hi) + (I.hiC ? ']' : ')') }
        : { k: 'i:' + (I.loC ? '[' : '(') + I.lo + ',inf]', h: (I.loC ? '[' : '(') + num(I.lo) + ',' + NBSP + '∞]' };
    };
    var INF = 'El ∞ no es un número: siempre va con paréntesis.';
    if (f.t === 'mismo' || f.t === 'afuera') {
      var c = f.c, C = num(c), A = num(at0.borde), sube = at0.p > 0;
      var alReves = sube ? vInt(null, false, at0.borde, f.t !== 'mismo') : vInt(at0.borde, f.t !== 'mismo', null, false);
      var REVES = 'La raíz pide x ' + (sube ? 'mayor' : 'menor') + ' que ' + A + ', no ' + (sube ? 'menor' : 'mayor') + '.';
      if (f.t === 'mismo') {
        falsa(fijas, sube ? vInt(c, true, null, false) : vInt(null, false, c, true), 'En x' + IGUAL + C + ' abajo vale 0: el ' + C + ' no entra, va con paréntesis.' + tail);
        if (c) falsa(otras, sube ? vInt(-c, false, null, false) : vInt(null, false, -c, false), pideStr(at0) + ' da ' + despeje(at0) + ', no ' + despejeCon(at0, -c) + '.' + tail);
        falsa(otras, alReves, REVES + tail);
        falsa(respaldo, sube ? { k: 'i:(' + c + ',inf]', h: '(' + C + ',' + NBSP + '∞]' } : { k: 'i:[-inf,' + c + ')', h: '[' + MIN + '∞,' + NBSP + C + ')' }, INF + tail);
      } else {
        falsa(fijas, sube ? vInt(c, false, null, false) : vInt(null, false, c, false), 'En x' + IGUAL + C + ' abajo vale 0, pero el ' + C + ' ya está fuera de lo que pide la raíz.' + tail);
        falsa(otras, sube ? vInt(at0.borde, false, null, false) : vInt(null, false, at0.borde, false), '√0' + IGUAL + '0 sí existe, y abajo no vale 0 ahí: el ' + A + ' entra.' + tail);
        falsa(otras, alReves, REVES + tail);
        if (at0.borde) falsa(otras, sube ? vInt(-at0.borde, true, null, false) : vInt(null, false, -at0.borde, true), pideStr(at0) + ' da ' + despeje(at0) + ', no ' + despejeCon(at0, -at0.borde) + '.' + tail);
        falsa(respaldo, conInfCorchete(), INF + tail);
      }
    } else {
      var toggle = function (at) {
        var cc = {}; cc[lado(at) + 'C'] = !cerrado(at);
        return { val: con(cc), err: (cerrado(at) ? '√0' + IGUAL + '0 sí existe: el ' + num(at.borde) + ' entra, con corchete.'
          : (at.tipo === 'l' ? 'ln 0 no existe' : 'Abajo no puede quedar √0' + IGUAL + '0') + ': el ' + num(at.borde) + ' no entra, va con paréntesis.') + tail };
      };
      var signo = function (at) {
        if (!at.borde) return null;
        var cc = {}; cc[lado(at)] = -at.borde;
        return { val: con(cc), err: pideStr(at) + ' da ' + despeje(at) + ', no ' + despejeCon(at, -at.borde) + '.' + tail };
      };
      var divide = function (at) {
        if (Math.abs(at.p) < 2) return null;
        var cc = {}; cc[lado(at)] = at.p > 0 ? -at.q : at.q;
        return { val: con(cc), err: pideStr(at) + ' da ' + despeje(at) + ': falta dividir entre ' + Math.abs(at.p) + '.' + tail };
      };
      var pon = function (lista, c) { if (c && c.val) lista.push(c); };
      if (!dos) {
        pon(fijas, toggle(at0));
        pon(fijas, divide(at0));
        pon(otras, signo(at0));
        var rv = lado(at0) === 'lo' ? { lo: null, hi: at0.borde, hiC: cerrado(at0) } : { hi: null, lo: at0.borde, loC: cerrado(at0) };
        pon(otras, { val: con(rv), err: pideStr(at0) + ' da ' + despeje(at0) + ': ' + (at0.p > 0 ? 'los de la derecha' : 'los de la izquierda') + ' del ' + num(at0.borde) + '.' + tail });
        pon(respaldo, { val: conInfCorchete(), err: INF + tail });
      } else {
        // Olvidar una de las dos condiciones (como en el examen) y el extremo que entra o no: uno de cada uno fijo.
        var porLado = function (l) { return f.atomos.filter(function (at) { return lado(at) === l; })[0]; };
        var olvida = barajar([
          { val: vInt(I.lo, I.loC, null, false), err: 'Falta ' + nombreAtomo(f, porLado('hi')) + ': pide ' + despeje(porLado('hi')) + '.' + tail },
          { val: vInt(null, false, I.hi, I.hiC), err: 'Falta ' + nombreAtomo(f, porLado('lo')) + ': pide ' + despeje(porLado('lo')) + '.' + tail }]);
        var extremos = barajar(f.atomos.map(toggle));
        var divisiones = barajar(f.atomos.map(divide).filter(Boolean));
        pon(fijas, olvida[0]);
        pon(fijas, extremos[0]);
        pon(fijas, divisiones[0]);
        pon(otras, olvida[1]);
        pon(otras, extremos[1]);
        pon(otras, divisiones[1]);
        f.atomos.forEach(function (at) { pon(otras, signo(at)); });
      }
    }
    return armar(fx(f.html), bien, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: 'Dónde es continua', texto: false, pasos: pasos,
      datos: { subtipo: 'donde-' + f.t, claves: ['intervalo:f:' + f.F] }
    }, nivel);
  }

  // Revisa el intervalo: una fracción en [p, q] (o en (p, q), en el nivel 3).
  function armaRevisa(nivel) {
    var c = nz(-6, 6), r = nz(-6, 6);
    if (r === c || r === -c) return null;
    var dos = nivel === 3 && coin(0.5), c2 = dos ? nz(-6, 6) : null;
    if (dos && (c2 === c || c2 === -c || c2 === r || c2 === -r)) return null;
    if (coin(nivel === 1 ? 0.3 : 0.2)) r = null;
    var N = r === null ? [nz(-9, 9)] : bin(-r);
    var D = dos ? por(bin(-c), bin(-c2)) : bin(-c);
    var rompe = coin(0.5), abierto = nivel === 3 && !dos && coin(0.4), orilla = false;
    var lo, hi;
    if (rompe) {
      // el cero de abajo adentro; desde el nivel 2, a veces en la orilla, con corchete
      orilla = nivel >= 2 && !abierto && coin(0.3);
      if (abierto) { lo = c - rint(1, 4); hi = c + rint(1, 4); }
      else if (orilla) { if (coin(0.5)) { lo = c; hi = c + rint(2, 6); } else { hi = c; lo = c - rint(2, 6); } }
      else { lo = c - rint(1, 4); hi = c + rint(1, 4); }
    } else if (abierto) {
      // en la orilla, pero con paréntesis: no entra
      if (coin(0.5)) { lo = c; hi = c + rint(2, 6); } else { hi = c; lo = c - rint(2, 6); }
    } else {
      // afuera, y adentro lo que confunde: −c (el signo) y el cero de arriba
      var adentro = [-c].concat(r !== null ? [r] : []);
      lo = Math.min.apply(null, adentro) - rint(0, 2); hi = Math.max.apply(null, adentro) + rint(0, 2);
    }
    if (hi - lo < 2 || Math.abs(lo) > 12 || Math.abs(hi) > 12) return null;
    var esta = function (x) { return abierto ? x > lo && x < hi : x >= lo && x <= hi; };
    if (rompe !== esta(c) || (dos && esta(c2))) return null;
    var I = abierto ? '(' + num(lo) + ',' + NBSP + num(hi) + ')' : '[' + num(lo) + ',' + NBSP + num(hi) + ']';
    var Ik = abierto ? '(' + lo + ',' + hi + ')' : '[' + lo + ',' + hi + ']';
    var enun = fx(frP(N, D)) + '<span class="cnt-pide">en ' + I + '</span>';
    var SI = { k: 'r:si', h: 'Sí, es continua en todo' };
    var no = function (x) { return { k: 'r:' + x, h: 'No: se rompe en x' + IGUAL + num(x) }; };
    var C = num(c), ceros = dos ? 'x' + IGUAL + num(Math.min(c, c2)) + ' y en x' + IGUAL + num(Math.max(c, c2)) : 'x' + IGUAL + C;
    var pasos = ['Abajo vale 0 en ' + ceros + '.',
      rompe ? (orilla ? 'El ' + C + ' está en la orilla, con corchete: ' : 'El ' + C + ' está en ' + I + ': ') + negritas('se rompe en x' + IGUAL + C) + '.'
        : (abierto ? 'El ' + C + ' es la orilla, pero con paréntesis no entra: ' : (dos ? 'Los dos quedan fuera: ' : 'El ' + C + ' queda fuera: ')) + negritas('es continua en todo') + '.'];
    var tail = cola(pasos), fijas = [], otras = [];
    if (rompe) {
      falsa(fijas, SI, (orilla ? 'El ' + C + ' entra en ' + I + ' con corchete, y ahí abajo vale 0.' : 'Abajo vale 0 en x' + IGUAL + C + ', y el ' + C + ' está adentro.') + tail);
      if (dos) falsa(fijas, no(c2), 'En x' + IGUAL + num(c2) + ' también vale 0 abajo, pero el ' + num(c2) + ' queda fuera de ' + I + '.' + tail);
    } else {
      falsa(fijas, no(c), (abierto ? 'Con paréntesis, el ' + C + ' no entra en ' + I + ': ahí no hace falta.' : 'Abajo vale 0 en x' + IGUAL + C + ', pero el ' + C + ' queda fuera de ' + I + '.') + tail);
      if (dos) falsa(fijas, no(c2), 'Abajo vale 0 en x' + IGUAL + num(c2) + ', pero el ' + num(c2) + ' queda fuera de ' + I + '.' + tail);
    }
    if (r !== null) falsa(otras, no(r), 'En x' + IGUAL + num(r) + ' vale 0 arriba, no abajo: f(' + num(r) + ')' + IGUAL + '0 existe.' + tail);
    falsa(otras, no(-c), pstr(bin(-c)) + IGUAL + '0 da x' + IGUAL + C + ', no ' + num(-c) + '.' + tail);
    if (dos) falsa(otras, no(-c2), pstr(bin(-c2)) + IGUAL + '0 da x' + IGUAL + num(c2) + ', no ' + num(-c2) + '.' + tail);
    if (c && (!dos || c2)) falsa(otras, no(0), 'En x' + IGUAL + '0 abajo vale ' + num(ev(D, 0)) + ', no 0: lo que no puede valer 0 es el denominador.' + tail);
    return armar(enun, rompe ? no(c) : SI, { fijas: fijas, otras: otras }, {
      ask: 'Revisa el intervalo', texto: true, pasos: pasos,
      datos: { subtipo: 'revisa' + (dos ? '-dos' : '') + (abierto ? '-abierto' : '') + (orilla ? '-orilla' : ''), claves: ['en:f:' + kFrac(N, D) + '@' + Ik] }
    }, nivel);
  }

  // Dónde es discontinua: los ceros del denominador, antes de cancelar.
  function lista(xs) {
    xs = xs.slice().sort(function (a, b) { return a - b; });
    return { k: 'x:' + xs.join(','), h: xs.length ? 'En x' + IGUAL + xs.map(num).join(' y en x' + IGUAL) : 'En ninguna x' };
  }
  function armaRompe(nivel) {
    var t = sorteo(nivel === 1 ? [['uno', 1], ['dos', 0.3]] : nivel === 2 ? [['uno', 0.3], ['dos', 1], ['cancela', 0.6]]
      : [['dos', 0.7], ['cancela', 1], ['nunca', 0.45]]);
    var N, D, ceros, numCeros, quedan = null, pasos, fijas = [], otras = [], tail;
    if (t === 'uno') {
      var c = nz(-7, 7), r = nz(-7, 7);
      if (r === c || r === -c) return null;
      N = coin(0.25) ? [nz(-9, 9)] : bin(-r); D = bin(-c); ceros = [c]; numCeros = N.length > 1 ? [r] : [];
      pasos = ['Abajo, ' + pstr(D) + IGUAL + '0 en x' + IGUAL + num(c) + ': ' + negritas('se rompe en x' + IGUAL + num(c)) + '.'];
    } else if (t === 'dos' || t === 'cancela') {
      var c1 = nz(-6, 6), c2 = nz(-6, 6);
      if (c1 === c2 || c1 === -c2) return null;
      D = por(bin(-c1), bin(-c2));
      if (t === 'dos') {
        var r1 = nz(-6, 6), m = coin(0.3) ? azar([2, 3]) : 1;
        if (r1 === c1 || r1 === c2 || r1 === -c1 || r1 === -c2) return null;
        N = escala(bin(-r1), m); numCeros = [r1];
      } else {
        var r2 = nz(-6, 6);
        if (r2 === c1 || r2 === c2 || r2 === -c2 || r2 === -c1) return null;
        N = por(bin(-c1), bin(-r2)); numCeros = [c1, r2]; quedan = [c2];
      }
      ceros = [c1, c2];
      if (D.some(function (x) { return Math.abs(x) > 40; }) || N.some(function (x) { return Math.abs(x) > 40; })) return null;
      var Dfact = '(' + binStr(-Math.min(c1, c2)) + ')(' + binStr(-Math.max(c1, c2)) + ')';
      pasos = ['Abajo, ' + pstr(D) + IGUAL + Dfact + ': vale 0 en x' + IGUAL + num(Math.min(c1, c2)) + ' y en x' + IGUAL + num(Math.max(c1, c2)) + '.',
        t === 'cancela' ? 'Aunque ' + binStr(-c1) + ' se cancele, ahí la original no existe: ' + negritas(lista(ceros).h.replace(/^En/, 'se rompe en')) + '.'
          : negritas(lista(ceros).h.replace(/^En/, 'Se rompe en')) + '.'];
    } else {
      var mm = rint(1, 6), r3 = nz(-6, 6);
      if (r3 === mm || r3 === -mm) return null;
      N = bin(-r3); D = [mm * mm, 0, 1]; ceros = []; numCeros = [r3];
      pasos = [pstr(D) + ' nunca vale 0: x' + sup(2) + ' no es negativo, así que ' + pstr(D) + ' vale ' + (mm * mm) + ' o más.', negritas('No se rompe en ninguna x') + '.'];
    }
    tail = cola(pasos);
    if (t === 'nunca') {
      var m2 = Math.sqrt(D[0]);
      falsa(fijas, lista([-m2, m2]), pstr(D) + ' no es ' + pstr([-D[0], 0, 1]) + ': nunca vale 0.' + tail);
      falsa(otras, lista(numCeros), 'En x' + IGUAL + num(numCeros[0]) + ' vale 0 arriba, no abajo.' + tail);
      falsa(otras, lista([0]), 'En x' + IGUAL + '0 abajo vale ' + D[0] + ', no 0.' + tail);
      falsa(otras, lista([m2]), pstr(D) + ' no vale 0 en x' + IGUAL + m2 + ': vale ' + (2 * D[0]) + '.' + tail);
    } else {
      if (numCeros.length) falsa(fijas, lista(numCeros), 'Donde vale 0 el numerador, la fracción vale 0 y existe: lo que la rompe es el denominador.' + tail);
      if (quedan) falsa(fijas, lista(quedan), 'Al cancelar ' + binStr(-ceros[0]) + ' la fracción cambia: la original sigue sin existir en x' + IGUAL + num(ceros[0]) + '.' + tail);
      falsa(otras, lista(ceros.map(function (x) { return -x; })), 'Cada factor se iguala a 0, con su signo: ' + (t === 'uno' ? pstr(D) + IGUAL + '0 da x' + IGUAL + num(ceros[0]) : 'en x' + IGUAL + num(ceros[0]) + ' y en x' + IGUAL + num(ceros[1])) + '.' + tail);
      if (t === 'uno') {
        falsa(otras, lista([]), 'En x' + IGUAL + num(ceros[0]) + ' abajo vale 0: ahí no existe.' + tail);
        falsa(otras, lista([0]), 'En x' + IGUAL + '0 abajo vale ' + num(ev(D, 0)) + ', no 0: lo que no puede valer 0 es el denominador.' + tail);
      } else {
        falsa(otras, lista([ceros[0]]), 'Falta x' + IGUAL + num(ceros[1]) + ': ahí abajo también vale 0.' + tail);
        falsa(otras, lista([ceros[1]]), 'Falta x' + IGUAL + num(ceros[0]) + ': ahí abajo también vale 0.' + tail);
      }
    }
    return armar(fx(frP(N, D)), lista(ceros), { fijas: fijas, otras: otras }, {
      ask: 'Dónde es discontinua', texto: true, pasos: pasos,
      datos: { subtipo: 'rompe-' + t, claves: ['rompe:f:' + kFrac(N, D)] }
    }, nivel);
  }
  function armaIntervalo(nivel) {
    var t = sorteo(nivel === 1 ? [['donde', 1], ['rompe', 0.7]] : [['donde', 1], ['revisa', 0.6], ['rompe', nivel === 2 ? 0.45 : 0.5]]);
    return t === 'donde' ? armaDonde(nivel) : t === 'revisa' ? armaRevisa(nivel) : armaRompe(nivel);
  }

  /* ================= cnt-k: la k que la hace continua ================= */
  function vK(k) { return { k: 'k:' + k, h: 'k' + IGUAL + num(k) }; }
  // P(x) + k·Q(x), escrito: «x² + k», «kx − 1», «2x + k», «kx² + 3».
  function conK(P, Q) {
    var n = Math.max(P.length, Q.length), out = [];
    for (var i = n - 1; i >= 0; i--) {
      var p = P[i] || 0, q = Q[i] || 0;
      if (q) {
        var tq = (q === 1 ? '' : q === -1 ? MIN : q) + 'k' + (i ? 'x' + sup(i) : '');
        out.push(out.length ? NBSP + '+' + NBSP + tq : tq);
      }
      if (p) {
        var tp = termino(p, i);
        out.push(out.length ? NBSP + (p < 0 ? MIN : '+') + NBSP + tp : (p < 0 ? MIN : '') + tp);
      }
    }
    return out.join('');
  }
  // La parte con k, evaluada en a, en el orden en que se escribe: «4 + k» (x² + k en 2), «2k − 1» (kx − 1 en 2).
  function conKen(P, Q, a) {
    var q = ev(Q, a), p = ev(P, a);
    if (grado(Q) === 0) return p ? num(p) + NBSP + '+' + NBSP + 'k' : 'k';
    var s = (q === 1 ? '' : q === -1 ? MIN : num(q)) + 'k';
    return p ? s + NBSP + (p < 0 ? MIN : '+') + NBSP + Math.abs(p) : s;
  }
  function entre(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function armaK(nivel) {
    var t = sorteo(nivel === 1 ? [['suma', 1], ['hoyo', 0.25]] : nivel === 2 ? [['suma', 0.8], ['por', 1], ['hoyo', 0.5]]
      : [['suma', 0.5], ['por', 1], ['hoyo', 0.6], ['dos', 0.5]]);
    var a = puntoAl(nivel), A = num(a), k, enun, F, pasos, fijas = [], otras = [], tail;
    if (t === 'hoyo') {
      var h = fraccionHoyo(nivel === 1 ? 1 : 2);
      if (!h || h.lim[0] % h.lim[1] !== 0) return null;
      k = h.lim[0] / h.lim[1]; a = h.a; A = num(a);
      if (k === 0 || k === 1 || k === a) return null;
      enun = fx(partes([[frP(h.N, h.D), rel('!=', a)], ['k', rel('=', a)]]));
      F = kPartes([[kFrac(h.N, h.D), '!=' + a], ['k', '=' + a]]);
      pasos = ['Cerca de ' + A + ' va la fracción: al cancelar ' + binStr(-a) + ' queda ' + verQueda(h) + ', que en ' + A + ' vale ' + num(k) + '.',
        'Para tapar el hoyo, f(' + A + ') vale el límite: ' + negritas('k' + IGUAL + num(k)) + '.'];
      tail = cola(pasos);
      falsa(fijas, vK(0), '0/0 no es 0: cancela ' + binStr(-a) + ' y sustituye.' + tail);
      falsa(otras, vK(1), '0/0 no es 1: cancela ' + binStr(-a) + ' y sustituye.' + tail);
      falsa(otras, vK(a), 'k no es el punto: es lo que vale el límite ahí.' + tail);
      falsa(otras, vK(-k), 'Al sustituir en ' + verQueda(h) + ' sale ' + num(k) + ', con su signo.' + tail);
      return armar(enun, vK(k), { fijas: fijas, otras: otras }, {
        ask: 'Qué valor la hace continua', texto: false, pasos: pasos,
        datos: { subtipo: 'k-hoyo', a: a, claves: ['k:' + F] }
      }, nivel);
    }
    // La parte que lleva k (P + kQ) y la otra (R). izqK: la k va en la parte de la izquierda; izq: x = a entra por la
    // izquierda (x ≤ a) o por la derecha (x ≥ a).
    var izqK = coin(0.7), izq = coin(0.5), cL = izq ? '<=' : '<', cR = izq ? '>' : '>=';
    var P, Q, R = parteAl(nivel), vR = ev(R, a);
    if (Math.abs(vR) > 20) return null;
    if (t === 'suma') {
      Q = [1];
      P = coin(nivel === 1 ? 1 : 0.5) ? linP(azar([1, 2, 3, -1]), 0) : [0, 0, azar([1, 1, -1])];
      k = vR - ev(P, a);
    } else if (t === 'por') {
      if (a === 0) return null;
      Q = nivel === 3 && coin(0.4) ? [0, 0, 1] : [0, 1];
      P = [nz(-6, 6)];
      if ((vR - P[0]) % ev(Q, a) !== 0) return null;
      k = (vR - P[0]) / ev(Q, a);
    } else {
      // k en las dos partes: kx + p de un lado y x + k del otro
      if (a === 1 || a === 0) return null;
      P = [nz(-6, 6)]; Q = [0, 1]; R = null; izqK = true;
      if ((a - P[0]) % (a - 1) !== 0) return null;
      k = (a - P[0]) / (a - 1);
    }
    if (Math.abs(k) > 12 || (k === 0 && t !== 'suma')) return null;
    var parteK = conK(P, Q), FK = kConK(P, Q);
    var otraH = t === 'dos' ? conK([0, 1], [1]) : pstr(R), otraK = t === 'dos' ? kConK([0, 1], [1]) : kPol(R);
    enun = fx(partes(izqK ? [[parteK, rel(cL, a)], [otraH, rel(cR, a)]] : [[otraH, rel(cL, a)], [parteK, rel(cR, a)]]));
    F = kPartes(izqK ? [[FK, cL + a], [otraK, cR + a]] : [[otraK, cL + a], [FK, cR + a]]);
    var ladoK = izqK ? 'la de la izquierda' : 'la de la derecha', ladoO = izqK ? 'la de la derecha' : 'la de la izquierda';
    var enA = conKen(P, Q, a), pa = ev(P, a), qa = ev(Q, a);
    if (t === 'dos') {
      var otraEnA = A + NBSP + '+' + NBSP + 'k';
      pasos = ['En x' + IGUAL + A + ', la de la izquierda da ' + enA + ' y la de la derecha, ' + otraEnA + '.',
        'Iguala: ' + enA + IGUAL + otraEnA + ', así que ' + negritas('k' + IGUAL + num(k)) + '.'];
    } else {
      pasos = ['En x' + IGUAL + A + ', ' + ladoK + ' da ' + enA + ' y ' + ladoO + ', ' + cuenta(R, a) + '.',
        'Iguala: ' + enA + IGUAL + num(vR) + ', así que ' + negritas('k' + IGUAL + num(k)) + '.'];
    }
    tail = cola(pasos);
    var cuadradoMal = a < 0 && R && grado(R) === 2 ? vR - 2 * R[2] * a * a : null;   // (−a)² como si fuera −a²
    var CUADRADO = '(' + A + ')' + sup(2) + ' es ' + (a * a) + ', no ' + num(-a * a) + ': el cuadrado de un negativo es positivo.';
    var CERO = 'No se iguala a 0: se iguala con lo que da la otra parte en x' + IGUAL + A + ', ' + num(vR) + '.';
    if (t === 'suma') {
      falsa(fijas, vK(-k), 'Al despejar, ' + num(pa) + ' pasa restando: k' + IGUAL + num(vR) + ' − ' + entre(pa) + IGUAL + num(k) + '.' + tail);
      if (cuadradoMal !== null) falsa(fijas, vK(cuadradoMal - pa), CUADRADO + tail);
      falsa(otras, vK(vR), 'Falta restar lo que vale ' + pstr(P) + ' en ' + A + ': ' + num(pa) + '.' + tail);
      falsa(otras, vK(vR + pa), 'El ' + num(pa) + ' pasa al otro lado restando, no sumando.' + tail);
      falsa(otras, vK(-pa), CERO + tail);
    } else if (t === 'por') {
      var cte = P[0];
      falsa(fijas, vK(vR - cte), 'Falta dividir entre ' + num(qa) + ': ' + conKen([0], Q, a) + IGUAL + num(vR - cte) + '.' + tail);
      if (cuadradoMal !== null && (cuadradoMal - cte) % qa === 0) falsa(fijas, vK((cuadradoMal - cte) / qa), CUADRADO + tail);
      if ((vR + cte) % qa === 0) falsa(otras, vK((vR + cte) / qa), 'El ' + num(cte) + ' pasa al otro lado con el signo cambiado: ' + conKen([0], Q, a) + IGUAL + num(vR - cte) + '.' + tail);
      falsa(otras, vK(-k), 'Revisa el signo: ' + num(qa) + ' · ' + entre(k) + (cte < 0 ? ' − ' : ' + ') + Math.abs(cte) + IGUAL + num(vR) + '.' + tail);
      if (cte % qa === 0) falsa(otras, vK(-cte / qa), CERO + tail);
    } else {
      var p0 = P[0];
      falsa(fijas, vK(a - p0), 'Falta dividir entre ' + num(a - 1) + ': ' + num(a - 1) + 'k' + IGUAL + num(a - p0) + '.' + tail);
      if ((a + p0) % (a - 1) === 0) falsa(otras, vK((a + p0) / (a - 1)), 'El ' + num(p0) + ' pasa al otro lado con el signo cambiado.' + tail);
      if ((a - p0) % (a + 1) === 0) falsa(otras, vK((a - p0) / (a + 1)), 'La k de la derecha pasa restando: ' + A + 'k − k' + IGUAL + num(a - 1) + 'k.' + tail);
      falsa(otras, vK(-k), 'Revisa el signo al despejar: ' + num(a - 1) + 'k' + IGUAL + num(a - p0) + '.' + tail);
    }
    return armar(enun, vK(k), { fijas: fijas, otras: otras }, {
      ask: 'Qué valor la hace continua', texto: false, pasos: pasos,
      datos: { subtipo: 'k-' + t, a: a, claves: ['k:' + F] }
    }, nivel);
  }

  /* ================= cnt-ideas: de concepto ================= */
  var IDEAS = [
    { id: 'condiciones', nivel: 1, ask: 'Qué pide la continuidad', enun: 'En x' + IGUAL + 'a.',
      bien: 'Que f(a) y el límite existan y sean iguales',
      por: 'Las tres condiciones: ' + negritas('f(a) existe, el límite existe y valen lo mismo') + '.',
      mal: [
        ['Que f(a) exista', 'No basta: el límite tiene que existir y valer f(a).'],
        ['Que el límite exista', 'No basta: f(a) tiene que existir y valer lo mismo.'],
        ['Que el numerador no valga 0', 'Lo que la rompe es el denominador en 0, no el numerador.']] },
    { id: 'salto', nivel: 1, ask: 'Qué condición falla', enun: 'En un salto.',
      bien: 'La 2: los laterales no coinciden',
      por: 'En un salto, por la izquierda y por la derecha se llega a números distintos: ' + negritas('no hay límite') + '.',
      mal: [
        ['La 1: f(a) no existe', 'En un salto, f(a) puede existir: lo que falta es el límite.'],
        ['La 3: f(a) es otro número', 'Sin límite, la 3 ni se revisa: falla antes la 2.'],
        ['Ninguna: sólo cambia la fórmula', 'Cambiar de fórmula no rompe; brincar sí: los laterales no coinciden.']] },
    { id: 'basta-valor', nivel: 1, ask: 'Basta con que exista', enun: 'f(a), para que sea continua en a.',
      bien: 'No: el límite tiene que valer f(a)',
      por: 'Que exista f(a) es sólo la 1: ' + negritas('el límite tiene que existir y valer f(a)') + '.',
      mal: [
        ['Sí: si f(a) existe, es continua', 'En un salto f(a) existe y no es continua: falta el límite.'],
        ['Sí, si f(a) no es 0', 'Que valga 0 o no, no importa: importa que el límite valga f(a).'],
        ['No: también tiene que valer 0', 'f(a) puede valer cualquier número: el límite tiene que valer eso.']] },
    { id: 'basta-limite', nivel: 2, ask: 'Basta con que exista', enun: 'El límite en x' + IGUAL + 'a, para que sea continua.',
      bien: 'No: f(a) tiene que existir y valer eso',
      por: 'En un hoyo hay límite, pero ' + negritas('f(a) no existe o vale otra cosa') + '.',
      mal: [
        ['Sí: con el límite basta', 'En un hoyo hay límite y no es continua: falta f(a), o vale otra cosa.'],
        ['Sí, si los laterales coinciden', 'Eso es que el límite exista: falta que f(a) exista y valga lo mismo.'],
        ['No: el límite tiene que ser 0', 'El límite puede valer cualquier número: f(a) tiene que valer eso.']] },
    { id: 'polinomio', nivel: 1, arma: function () {
      var p = nz(-6, 6), q = nz(-6, 6);
      if (p === q || p === -q) q = p + 1 || 2;
      var P = por(bin(-p), bin(-q)), xs = [Math.min(p, q), Math.max(p, q)];
      return {
        ask: 'Puede tener un hoyo', enun: 'Un polinomio, como ' + pstr(P) + '.',
        bien: 'No: es continuo en todos los reales',
        por: 'En un polinomio no hay divisiones ni raíces: ' + negritas('es continuo en todos los reales') + '.',
        mal: [
          ['Sí: en x' + IGUAL + num(xs[0]) + ' y en x' + IGUAL + num(xs[1]), 'Ahí vale 0, y 0 es un valor: f(' + num(xs[0]) + ')' + IGUAL + '0 existe.'],
          ['Sí: en x' + IGUAL + '0', 'En x' + IGUAL + '0 vale ' + num(P[0]) + ': no le pasa nada especial.'],
          ['Sólo si tiene x' + sup(2), 'Las potencias de x no rompen nada: sólo se multiplican.']],
        claves: ['texto:polinomio:' + xs.join(',')]
      };
    } },
    { id: 'cancelar', nivel: 2, arma: function () {
      var a = nz(-6, 6);
      if (a === 3 || a === -3) a = 4;
      var N = [-a * a, 0, 1], D = bin(-a), A = num(a);
      return {
        ask: 'Qué pasa al cancelar', enun: fx(frP(N, D)), texto: true,
        bien: 'Queda ' + binStr(a) + ', pero f(' + A + ') no existe',
        por: 'Al cancelar ' + binStr(-a) + ' la función cambia: ' + negritas('la original sigue sin existir en x' + IGUAL + A) + '.',
        mal: [
          ['Queda ' + binStr(a) + ', continua en todo', 'La original en x' + IGUAL + A + ' da 0/0: ahí no existe.'],
          ['Queda una asíntota en x' + IGUAL + A, binStr(-a) + ' se cancela: queda un hoyo, no una asíntota.'],
          ['No se puede cancelar nada', pstr(N) + IGUAL + '(' + binStr(a) + ')(' + binStr(-a) + '): se cancela ' + binStr(-a) + '.']],
        claves: ['texto:cancelar:' + a]
      };
    } },
    { id: 'tapar', nivel: 2, ask: 'Cómo se tapa un hoyo', enun: 'Si el límite en x' + IGUAL + 'a vale L.',
      bien: 'Con f(a)' + IGUAL + 'L',
      por: 'Se define f(a) como el límite: ' + negritas('f(a)' + IGUAL + 'L') + ', y las tres condiciones se cumplen.',
      mal: [
        ['Con f(a)' + IGUAL + '0', 'Con f(a)' + IGUAL + '0 sigue roto, salvo que el límite valga 0.'],
        ['Cancelando el factor', 'Cancelar cambia la función, pero no dice cuánto vale f(a).'],
        ['No se puede tapar', 'Un hoyo sí: basta darle a f(a) el valor del límite.']] },
    { id: 'logaritmo', nivel: 1, ask: 'Dónde es continuo', enun: 'ln x',
      bien: 'Para x' + NBSP + '&gt;' + NBSP + '0',
      por: 'No hay logaritmo de 0 ni de un negativo: ' + negritas('es continuo para x' + NBSP + '&gt;' + NBSP + '0') + ', su dominio.',
      mal: [
        ['Para x' + NBSP + '≥' + NBSP + '0', 'ln 0 no existe: el 0 no entra.'],
        ['En todos los reales', 'No hay logaritmo de un negativo.'],
        ['Para x' + NBSP + '≠' + NBSP + '0', 'Los negativos tampoco: no hay logaritmo de un negativo.']] },
    { id: 'exponencial', nivel: 1, ask: 'Dónde es continua', enun: 'e<sup>x</sup>',
      bien: 'En todos los reales',
      por: 'Cualquier x se puede usar de exponente: ' + negritas('es continua en todos los reales') + '.',
      mal: [
        ['Para x' + NBSP + '&gt;' + NBSP + '0', 'Ésa es la del logaritmo: e<sup>x</sup> acepta cualquier x.'],
        ['Para x' + NBSP + '≥' + NBSP + '0', 'e<sup>x</sup> también existe con x negativa: e<sup>−1</sup>' + IGUAL + '1/e.'],
        ['Salvo en x' + IGUAL + '0', 'e<sup>0</sup>' + IGUAL + '1: ahí existe.']] },
    { id: 'tangente', nivel: 2, ask: 'Dónde es continua', enun: 'tan x' + IGUAL + 'sen x/cos x',
      bien: 'Salvo donde cos x vale 0',
      por: 'Es una fracción: ' + negritas('se rompe donde el denominador, cos x, vale 0') + '.',
      mal: [
        ['En todos los reales', 'Seno y coseno sí; la tangente se rompe donde cos x' + IGUAL + '0.'],
        ['Salvo donde sen x vale 0', 'sen x va arriba: ahí tan x vale 0 y existe.'],
        ['Sólo para x' + NBSP + '&gt;' + NBSP + '0', 'Ésa es la del logaritmo.']] },
    { id: 'extremo', nivel: 2, ask: 'Qué lateral se revisa', enun: 'En el extremo a de [a, b].',
      bien: 'Sólo el de la derecha',
      por: 'En [a, b] sólo cuenta lo de adentro: ' + negritas('en a, por la derecha') + '; en b, por la izquierda.',
      mal: [
        ['Sólo el de la izquierda', 'A la izquierda de a ya no hay intervalo: se revisa por la derecha.'],
        ['Los dos', 'Lo de afuera no cuenta: basta el lateral de adentro.'],
        ['Ninguno', 'Sí se revisa: el de adentro, por la derecha.']] },
    { id: 'suma', nivel: 2, ask: 'Qué pasa con la suma', enun: 'De dos funciones continuas en x' + IGUAL + 'a.',
      bien: 'También es continua en a',
      por: 'Las operaciones heredan la continuidad: ' + negritas('la suma, la resta y el producto también son continuas') + '.',
      mal: [
        ['Puede romperse en a', 'Sumar no rompe: el límite de la suma es la suma de los límites.'],
        ['Sólo si las dos valen lo mismo', 'No hace falta: cada una llega a su valor, y la suma, a la suma.'],
        ['Sólo si son polinomios', 'Basta que las dos sean continuas en a.']] },
    { id: 'cociente', nivel: 2, ask: 'Dónde se rompe el cociente', enun: 'De dos funciones continuas, f/g.',
      bien: 'Donde g vale 0',
      por: 'Dividir hereda la continuidad, ' + negritas('salvo donde el de abajo, g, vale 0') + '.',
      mal: [
        ['Donde f vale 0', 'f va arriba: ahí el cociente vale 0.'],
        ['En ningún lado', 'Donde g vale 0 no se puede dividir.'],
        ['Donde f y g valen lo mismo', 'Ahí el cociente vale 1: no se rompe.']] }
  ];
  function armaIdeas(nivel) {
    var lista = IDEAS.filter(function (c) { return c.nivel <= nivel; });
    var c = azar(lista), q = c.arma ? c.arma() : c;
    var pasos = [q.por], tail = cola(pasos);
    var aVal = function (v) { return typeof v === 'string' ? vTxt(v) : v; };
    var otras = q.mal.map(function (m) { return { val: aVal(m[0]), err: m[1] + tail }; });
    return armar(q.enun, aVal(q.bien), { otras: otras }, {
      ask: q.ask, texto: q.texto !== false, pasos: pasos,
      datos: { subtipo: 'concepto', id: c.id, claves: q.claves || ['texto:' + c.id] }
    }, nivel);
  }

  M.GENERADORES['cnt-punto'] = sinRepetir(armaPunto);
  M.GENERADORES['cnt-tipo'] = sinRepetir(armaTipo);
  M.GENERADORES['cnt-intervalo'] = sinRepetir(armaIntervalo);
  M.GENERADORES['cnt-k'] = sinRepetir(armaK);
  M.GENERADORES['cnt-ideas'] = sinRepetir(armaIdeas);
})();
