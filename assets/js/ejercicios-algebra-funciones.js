/*
 * ejercicios-algebra-funciones.js — generadores de la semana 33 (Matemáticas): el álgebra de funciones.
 * La suma, la resta, el producto y el cociente de funciones, y su valor en un número; el dominio de una suma y el de
 * un cociente (en el nivel 3, también el de una composición); la composición, desarrollada o en un número, y cómo se
 * descompone una función, para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cinco
 * generadores, con tres niveles cada uno. Todo sale sin calculadora: polinomios de grado 2 a lo más (también los
 * resultados), raíces de expresiones de primer grado y coeficientes chicos; ningún número del enunciado ni de las
 * opciones pasa de 40, 60 u 80, según el nivel (los exponentes no cuentan). Cada polinomio va ordenado de la potencia
 * mayor a la menor, como en Productos notables. Cada dominio va como intervalo, como en Las desigualdades: corchete si
 * el extremo entra, paréntesis si no, el infinito siempre con paréntesis y ∪ para juntar dos pedazos.
 *
 *   alf-opera     la suma, la resta, el producto o el cociente de dos polinomios, o su valor en un número (nivel 1:
 *                 sumas y restas; nivel 2: también productos de dos binomios, cocientes que se simplifican y el valor
 *                 de los cuatro; nivel 3: con más negativos, y el cociente en un número donde g vale 0). Los errores:
 *                 restar sólo el primer término de g(x); restar al revés; perder el menos; juntar términos que no son
 *                 semejantes; sumar los exponentes; en el producto, olvidar los dos productos de en medio o uno, o
 *                 equivocar un signo; en el cociente, olvidar quitar el cero de g, quitar el de lo que queda o el de g
 *                 con el signo cambiado; en un número, operar al revés, multiplicar en lugar de sumar, componer en
 *                 lugar de operar, voltear el cociente, elevar un negativo sin paréntesis y, si g vale 0, dividir
 *                 entre 0 como si diera 0, como si 0/0 diera 1 o cancelando.
 *   alf-dominio   el dominio de una suma, una resta o un producto, y el de un cociente, con raíces y denominadores;
 *                 en el nivel 3, también el de una composición. Los errores: dar la unión de los dominios; quedarse
 *                 con el de una sola; olvidar quitar los ceros de g o quitar los de f; quitar sólo uno de dos; volver a
 *                 meter el cero de g porque el factor se canceló; el extremo de la raíz con paréntesis o con el signo
 *                 cambiado; meter con corchete el extremo donde g vale 0; en la composición, dar el dominio de g o el
 *                 de f.
 *   alf-compon    f(g(x)) o g(f(x)), desarrollada, o su valor en un número. Los errores: componer al revés;
 *                 multiplicar en lugar de componer; sustituir sin paréntesis (el cuadrado sólo le toca a la x:
 *                 x² − 3 en lugar de (x − 3)²); elevar término a término, (x + 4)² = x² + 16; el número de afuera
 *                 sólo a la x; sumar en lugar de componer; quedarse en g(a); el cuadrado de un negativo.
 *   alf-descompon la de adentro y la de afuera de una h dada. Los errores: al revés; dejar afuera un pedazo de la de
 *                 adentro; poner toda h afuera; olvidar la de afuera. Cada falsa se comprueba aquí mismo: compuesta,
 *                 no da h.
 *   alf-ideas     de concepto, con pocas versiones (no cuenta para el mínimo de variedad): qué se hace primero, si el
 *                 orden importa, por qué el cociente pierde puntos, cuál es la de adentro, el producto contra la
 *                 composición, cómo se lee, el dominio de una suma, hasta dónde llega el menos, qué pasa si se cancela
 *                 un factor y, en el nivel 3, la gráfica donde g vale 0 y el dominio de una composición.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una correcta,
 * y cada falsa es un error real con su explicación; ninguna falsa vale lo mismo que la correcta. Cada val trae { k, h }:
 * la clave para comparar y lo que se ve. meta.datos guarda las claves del ejercicio y lo que la prueba necesita para
 * rehacerlo. Ninguno repite un ejemplo de la lección (EN_LA_LECCION) ni un ejercicio de la tarea (EN_LA_TAREA); si la
 * lección y la tarea tapan todas las versiones, repite una antes que devolver null. En el nivel 2, el del reto, cada
 * pregunta cabe en él: la pregunta y el enunciado juntos, hasta 120 caracteres; cada opción, hasta 45; y los pasos, el
 * «porque», hasta 170 (contadas las fracciones en línea, con su raya y sus paréntesis). Las preguntas (meta.ask) no
 * llevan letras de fórmula: en el reto salen en mayúsculas.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NB = ' ';        // une lo que no se parte: el signo con su término, y el «=» con lo que va antes y después
  // La unión de palabras (U+2060), después del «=» y su espacio duro. Antes de una caja en línea (una fracción, el
  // signo de la raíz) el navegador parte el renglón aunque los una un espacio duro y esta unión: la raíz es una pieza
  // que no se parte y empieza con otra unión (algebra-funciones.css), y la fracción va con su signo en una pieza
  // (juntaFracciones). Así ningún «=» se queda solo en la orilla.
  var WJ = '\u2060';
  var IGUAL = NB + '=' + NB + WJ;
  // El aro de la composición, dibujado (ver algebra-funciones.css), con sus dos espacios duros adentro de una pieza que
  // no se parte: el aro es una caja en línea, y antes de una caja el renglón se podía partir («f» arriba, «∘ g» abajo).
  var ARO = '<span class="alf-op">' + NB + '<span class="alf-aro">∘</span>' + NB + '</span>';
  var NO = NB + '≠' + NB + WJ;
  // Entre las dos funciones del enunciado: ahí sí se puede partir el renglón. Un espacio con margen (ver
  // algebra-funciones.css): el espacio largo (U+2003) Safari lo dibuja tan angosto como uno común («x − 2 g(x)»
  // parecía «2g(x)»).
  var EM = '<span class="alf-em"> </span>';
  var TEMA = 'El álgebra de funciones';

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

  /* ---------- Polinomios ----------
     Un arreglo de enteros, del número solo al término de mayor grado: [−3, 0, 1] es x² − 3. */
  function recorta(p) {
    var q = p.slice();
    while (q.length > 1 && !q[q.length - 1]) q.pop();
    for (var i = 0; i < q.length; i++) q[i] = q[i] || 0;
    return q;
  }
  function esCero(p) { p = recorta(p); return p.length === 1 && p[0] === 0; }
  function grado(p) { return recorta(p).length - 1; }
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
  function terminos(p) { return recorta(p).filter(function (c) { return c; }).length; }
  function ev(p, x) { var r = 0; for (var i = p.length - 1; i >= 0; i--) r = r * x + p[i]; return r; }
  // Los coeficientes, de la potencia mayor a la menor, con el guion de teclado: x² − 3x → 1,-3,0.
  function desc(p) { return recorta(p).slice().reverse().join(','); }
  function iguales(a, b) { return desc(a) === desc(b); }
  // f(g(x)): cada potencia de x de f se vuelve la misma potencia de g(x).
  function compone(F, G) {
    var r = [0], pot = [1];
    for (var i = 0; i < F.length; i++) { r = mas(r, escala(pot, F[i])); pot = por(pot, G); }
    return recorta(r);
  }
  function maxAbs(p) { return recorta(p).reduce(function (m, c) { return Math.max(m, Math.abs(c)); }, 0); }

  /* ---------- Escritura ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  function sup(n) { return n > 1 ? '<sup>' + n + '</sup>' : ''; }
  function negritas(s) { return '<b>' + s + '</b>'; }
  function termino(c, i) { var a = Math.abs(c); return i === 0 ? String(a) : (a === 1 ? '' : a) + 'x' + sup(i); }
  // El término con su signo: «−3x», «2x²».
  function tsig(c, i) { return (c < 0 ? MIN : '') + termino(c, i); }
  // Un polinomio, de la potencia mayor a la menor: «x² − 3x + 2», «2x + 5», «−x² + 4».
  function pstr(p) {
    p = recorta(p);
    var h = '', primero = true;
    for (var i = p.length - 1; i >= 0; i--) {
      var c = p[i];
      if (!c) continue;
      h += primero ? (c < 0 ? MIN : '') + termino(c, i) : NB + (c < 0 ? MIN : '+') + NB + termino(c, i);
      primero = false;
    }
    return primero ? '0' : h;
  }
  // Entre paréntesis si tiene más de un término (para multiplicarlo o restarlo).
  function entre(p) { return terminos(p) > 1 ? '(' + pstr(p) + ')' : pstr(p); }
  // Una fracción apilada. alf-p marca lo que en línea va entre paréntesis (el «porque» del reto en la tele).
  function fr(n, d, pn, pd) {
    return '<span class="fr"><span class="fr__n' + (pn ? ' alf-p' : '') + '">' + n + '</span>' +
      '<span class="fr__d' + (pd ? ' alf-p' : '') + '">' + d + '</span></span>';
  }
  // La raíz con su techo, que abarca todo lo de adentro (alta: con un exponente adentro).
  function raiz(dentro, alta) {
    return '<span class="alf-raiz' + (alta ? ' alf-raiz--alta' : '') + '"><span class="alf-raiz__signo">√</span>' +
      '<span class="alf-raiz__dentro">' + dentro + '</span></span>';
  }
  // Los nombres: (f + g)(x), (f ∘ g)(2) y el cociente con su fracción entre paréntesis altos.
  function nom(op, arg, a, b) {
    a = a || 'f'; b = b || 'g';
    if (op === '/') return '<span class="alf-coc">' + fr(a, b) + '</span>(' + arg + ')';
    return '(' + a + (op === '∘' ? ARO : NB + op + NB) + b + ')(' + arg + ')';
  }
  function fx(n, h) { return n + '(x)' + IGUAL + h; }
  function pide(lineas) { return '<span class="alf-pide">' + lineas.join('<br>') + '</span>'; }
  function parFG(f, g) { return fx('f', f) + EM + fx('g', g); }
  // Un número racional, simplificado: { n, d } con d > 0.
  function q(n, d) {
    if (d < 0) { n = -n; d = -d; }
    var g = mcd(n, d) || 1;
    return { n: n / g, d: d / g };
  }
  function qh(v) { return v.d === 1 ? num(v.n) : (v.n < 0 ? MIN : '') + fr(String(Math.abs(v.n)), String(v.d)); }
  function vNum(v) { return { k: 'n:' + v.n + '/' + v.d, h: qh(v) }; }
  function vInt(n) { return vNum(q(n, 1)); }
  function vPol(p) { return { k: 'p:' + desc(p), h: pstr(p) }; }
  function vTxt(h, k) { return { k: 't:' + (k || h), h: h }; }
  // «x = 3», «f(2) = 5»: el «=» nunca empieza renglón.
  function pega(s) { return String(s).replace(/ = /g, IGUAL).replace(/ ≠ /g, NO); }

  /* ---------- Los dominios ----------
     Todos los de esta lección son un rayo [a, ∞) o (a, ∞), o todos los reales, menos unos puntos:
     { ini: a (−Infinity si son todos), cerrado: si a entra, quita: los puntos que no entran }. */
  function todos() { return { ini: -Infinity, cerrado: false, quita: [] }; }
  function normaliza(D) {
    var quita = [], cerrado = D.cerrado;
    D.quita.forEach(function (p) {
      if (p < D.ini) return;
      if (p === D.ini) { cerrado = false; return; }
      if (quita.indexOf(p) < 0) quita.push(p);
    });
    return { ini: D.ini, cerrado: D.ini === -Infinity ? false : cerrado, quita: quita.sort(function (a, b) { return a - b; }) };
  }
  function interseca(A, B) {
    var ini, cerrado;
    if (A.ini > B.ini) { ini = A.ini; cerrado = A.cerrado; }
    else if (B.ini > A.ini) { ini = B.ini; cerrado = B.cerrado; }
    else { ini = A.ini; cerrado = A.cerrado && B.cerrado; }
    return normaliza({ ini: ini, cerrado: cerrado, quita: A.quita.concat(B.quita) });
  }
  function adentro(D, x) {
    if (x < D.ini || (x === D.ini && !D.cerrado)) return false;
    return D.quita.indexOf(x) < 0;
  }
  // La unión de dos (también es un rayo menos unos puntos): un punto queda fuera si está fuera de los dos.
  function une(A, B) {
    var ini, cerrado;
    if (A.ini < B.ini) { ini = A.ini; cerrado = A.cerrado; }
    else if (B.ini < A.ini) { ini = B.ini; cerrado = B.cerrado; }
    else { ini = A.ini; cerrado = A.cerrado || B.cerrado; }
    var cand = A.quita.concat(B.quita, [A.ini, B.ini]).filter(function (p) { return isFinite(p); });
    var quita = cand.filter(function (p) { return !adentro(A, p) && !adentro(B, p) && !(p === ini && !cerrado); });
    return normaliza({ ini: ini, cerrado: cerrado, quita: quita });
  }
  function quitaPuntos(D, pts) { return normaliza({ ini: D.ini, cerrado: D.cerrado, quita: D.quita.concat(pts) }); }
  // Como intervalo: «[−3, 2) ∪ (2, ∞)». ∪ se pega a lo que va antes y deja partir el renglón después.
  function intervalo(D) {
    D = normaliza(D);
    var piezas = [], izq = D.ini === -Infinity ? '(' + MIN + '∞' : (D.cerrado ? '[' : '(') + num(D.ini);
    D.quita.forEach(function (p) { piezas.push(izq + ',' + NB + num(p) + ')'); izq = '(' + num(p); });
    piezas.push(izq + ',' + NB + '∞)');
    return piezas.join(NB + '∪ ');
  }
  function claveDom(D) {
    D = normaliza(D);
    return 'd:' + (D.ini === -Infinity ? 'R' : (D.cerrado ? '[' : '(') + D.ini) + '|' + D.quita.join(',');
  }
  function vDom(D) { return { k: claveDom(D), h: intervalo(D) }; }

  /* ---------- Las funciones del dominio ----------
     { t: 'p', p }          un polinomio: todos los reales;
     { t: 'r', a, b }       √(ax + b), con a > 0: desde −b/a, con él;
     { t: 'q', k, a, b }    k/(ax + b), con a > 0: todos menos −b/a. */
  function fnH(F) {
    if (F.t === 'p') return pstr(F.p);
    if (F.t === 'r') return F.a === 1 && F.b === 0 ? raiz('x') : raiz(pstr([F.b, F.a]));
    return fr(num(F.k), pstr([F.b, F.a]), false, terminos([F.b, F.a]) > 1);
  }
  function fnDom(F) {
    if (F.t === 'p') return todos();
    if (F.t === 'r') return { ini: -F.b / F.a, cerrado: true, quita: [] };
    return { ini: -Infinity, cerrado: false, quita: [-F.b / F.a] };
  }
  function fnClave(F) {
    if (F.t === 'p') return 'p:' + desc(F.p);
    if (F.t === 'r') return 'r:' + F.a + ',' + F.b;
    return 'q:' + F.k + '/' + F.a + ',' + F.b;
  }
  // Los ceros de una función (para el cociente): los de un polinomio con raíces enteras, el de una raíz y ninguno
  // en una fracción k/(ax + b).
  function ceros(F) {
    if (F.t === 'r') return [-F.b / F.a];
    if (F.t === 'q') return [];
    var p = recorta(F.p), r = [];
    if (grado(p) === 0) return [];
    for (var x = -12; x <= 12; x++) if (ev(p, x) === 0) r.push(x);
    return r;
  }
  // Si el polinomio tiene todas sus raíces enteras (o es constante): para quitar sus ceros sin calculadora.
  function cerosEnteros(p) {
    p = recorta(p);
    var g = grado(p);
    if (g === 0) return true;
    var r = ceros({ t: 'p', p: p });
    if (g === 1) return r.length === 1;
    if (r.length === 2) return true;
    if (r.length === 1) { var d = [-r[0], 1]; return iguales(por(d, d), escala(p, 1 / p[2])); }
    return false;
  }

  /* ---------- Las claves: lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve matematicas/algebra-funciones.html (la idea, las dos escenas, las reglas, el puente,
     Compara, las trampas y los dos ejemplos). Además, el cociente de Los límites, (x² − 9)/(x − 3), y el puente de La
     continuidad, x² + √(x − 1): los resuelven otras lecciones.
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-algebra-funciones.html). Nace vacía.
     Cómo se arma la clave (las dos listas usan la misma). Sale de las dos funciones en forma canónica, de la operación
     (con su orden en la resta, el cociente y la composición), del número donde se evalúa y de lo que se pide; no de los
     nombres f y g: (f ∘ g)(x) con f = A y g = B es la misma que (g ∘ f)(x) con g = A y f = B.
       Un polinomio se escribe con sus coeficientes, de la potencia mayor a la menor, separados por comas, con 0 en los
       que faltan, el guion de teclado como signo menos y sin espacios: x² − 3x → 1,-3,0; 2x + 5 → 2,5; 4 → 4.
       En el dominio, cada función lleva su tipo: un polinomio, 'p:' y sus coeficientes (x − 5 → p:1,-5); una raíz
       √(ax + b), 'r:a,b' (√(x + 3) → r:1,3; √x → r:1,0); una fracción k/(ax + b), 'q:k/a,b' (2/(x − 5) → q:2/1,-5).
       'op:OPERACION:A|B:PIDE'   alf-opera. OPERACION es suma, resta, producto o cociente; A y B, los dos polinomios
                                 (en la suma y el producto, ordenados como texto: A + B cuenta igual que B + A; en la
                                 resta y el cociente, en su orden, el de f primero). PIDE es x si se pide desarrollado
                                 (o simplificado, en el cociente) y el número si se pide su valor.
                                 (f − g)(x) con f(x) = 3x − 2 y g(x) = x + 4 → 'op:resta:3,-2|1,4:x';
                                 (f · g)(2) con las mismas → 'op:producto:1,4|3,-2:2'.
       'dom:s:F|G'               alf-dominio, el de una suma, una resta o un producto (los tres tienen el mismo):
                                 F y G ordenados como texto. √(x + 3) y 1/(x − 2) → 'dom:s:q:1/1,-2|r:1,3'.
       'dom:c:F|G'               el de un cociente F/G, en su orden. (x² − 4x)/(x − 4) → 'dom:c:p:1,-4,0|p:1,-4'.
       'dom:o:F|G'               el de una composición F(G(x)): F la de afuera. √(x + 5) con f(x) = √x y
                                 g(x) = x + 5 → 'dom:o:r:1,0|p:1,5'.
       'comp:A|B:PIDE'           alf-compon: A, la de afuera; B, la de adentro; PIDE, x o el número.
                                 (f ∘ g)(x) con f(x) = x² y g(x) = x − 3 → 'comp:1,0,0|1,-3:x'.
       'desc:FORMA|B'            alf-descompon: la forma de la de afuera (raiz, cuadrado, cubo, cuarta, inverso o
                                 inverso2, que es 1/x²) y B, la de adentro. √(x² + 1) → 'desc:raiz|1,0,1'.
       'texto:idea'              las de concepto de alf-ideas (primero, orden, cociente, adentro, producto, lee,
                                 union, menos, cancela, rompe y dominio-comp).
     Cada ejercicio trae su clave exacta y, en alf-opera y alf-compon, también la del par sin lo que se pide
     ('op:resta:3,-2|1,4', 'comp:1,0,0|1,-3'): basta que una de las dos esté en una lista para que no salga. La lección
     anota los pares completos, así que ningún ejercicio usa sus funciones con la misma operación. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la idea: f(x) = x² y g(x) = 3x, la suma y f(g(2))
    'op:suma:1,0,0|3,0', 'comp:1,0,0|3,0',
    // la escena de la suma: f(x) = x² − 6x + 10 y g(x) = x
    'op:suma:1,-6,10|1,0',
    // la de las máquinas, Compara y la trampa del producto: f(x) = 2x + 1 y g(x) = x², en los dos órdenes
    'comp:2,1|1,0,0', 'comp:1,0,0|2,1', 'op:producto:1,0,0|2,1',
    // las cuatro operaciones: f(x) = 3x − 2 y g(x) = x + 4
    'op:suma:1,4|3,-2', 'op:resta:3,-2|1,4', 'op:producto:1,4|3,-2', 'op:cociente:3,-2|1,4',
    // el dominio: √(x + 3) y 1/(x − 2); el cociente (x² − 4x)/(x − 4)
    'dom:s:q:1/1,-2|r:1,3', 'dom:c:p:1,-4,0|p:1,-4', 'op:cociente:1,-4,0|1,-4',
    // el puente: f(x) = x + 1 y g(x) = x − 3
    'dom:c:p:1,1|p:1,-3', 'op:cociente:1,1|1,-3',
    // la composición: f(x) = x² y g(x) = x − 3, en los dos órdenes; su dominio, con √x y x + 5; descomponer √(x² + 1)
    'comp:1,0,0|1,-3', 'comp:1,-3|1,0,0', 'dom:o:r:1,0|p:1,5', 'dom:o:p:1,5|r:1,0', 'desc:raiz|1,0,1',
    // las trampas: el cociente (x² + 2x)/(x + 2), el dominio de √x + √(x − 4) y la resta (x² + 1) − (x² − 3x + 2)
    'op:cociente:1,2,0|1,2', 'dom:c:p:1,2,0|p:1,2', 'dom:s:r:1,-4|r:1,0', 'op:resta:1,0,1|1,-3,2',
    // ejemplo 1: √(x + 4) y x − 5; ejemplo 2: f(x) = x² + 3x y g(x) = x − 2, en los dos órdenes
    'dom:s:p:1,-5|r:1,4', 'dom:c:r:1,4|p:1,-5', 'comp:1,3,0|1,-2', 'comp:1,-2|1,3,0',
    // de otras lecciones: el hoyo de Los límites y el puente de La continuidad
    'op:cociente:1,0,-9|1,-3', 'dom:c:p:1,0,-9|p:1,-3', 'dom:s:p:1,0,0|r:1,-1'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-algebra-funciones.html): sus claves
    'comp:-1,4|1,-5:2', 'comp:-1,4|1,0,-7:3', 'comp:-1,4|1,5,0:x', 'comp:-1,4|2,3:5', 'comp:1,-2|3,0:1',
    'comp:1,-3,0|1,5:x', 'comp:1,-45|18,0:50', 'comp:1,-45|18,0:x', 'comp:1,-5|-1,4:3', 'comp:1,-5|1,0,-7:x',
    'comp:1,-5|1,5,0:x', 'comp:1,-5|2,3:x', 'comp:1,-8|1,3:x', 'comp:1,0,-7|-1,4:x', 'comp:1,0,-7|1,-5:x',
    'comp:1,0,-7|1,5,0:1', 'comp:1,0,-7|2,3:x', 'comp:1,0,0|1,2:x', 'comp:1,0,5|1,-4:x', 'comp:1,2|1,0,0:x',
    'comp:1,3|1,-8:x', 'comp:1,5,0|-1,4:x', 'comp:1,5,0|1,-5:x', 'comp:1,5,0|1,0,-7:2', 'comp:1,5,0|2,3:-1',
    'comp:2,150|25,0:8', 'comp:2,150|25,0:x', 'comp:2,3|-1,4:x', 'comp:2,3|1,-5:x', 'comp:2,3|1,0,-7:x',
    'comp:2,3|1,5,0:-2', 'comp:5,0|1,4:x', 'desc:cuadrado|3,-8', 'desc:cuadrado|5,0,1', 'desc:cuarta|1,-11',
    'desc:cuarta|1,0,3', 'desc:cubo|1,0,7', 'desc:cubo|3,2', 'desc:inverso2|1,5', 'desc:inverso|1,0,-5',
    'desc:inverso|1,8', 'desc:raiz|1,-2,0', 'desc:raiz|1,-9', 'desc:raiz|3,0,1', 'dom:c:p:1,-2,-8|p:1,-4',
    'dom:c:p:1,-2|p:1,0,-1', 'dom:c:p:1,0,-49|p:1,7', 'dom:c:p:1,0,0|r:1,6', 'dom:c:p:1,0,3|p:2,8',
    'dom:c:p:1,1|r:1,-3', 'dom:c:p:1,2|p:1,0,-16', 'dom:c:p:1,3|p:1,3,0', 'dom:c:p:1,6|p:1,-5',
    'dom:c:p:1,6|p:1,0,-36', 'dom:c:p:2,0|p:1,0,4', 'dom:c:p:3,3|p:1,1', 'dom:c:p:5|p:1,-7,10', 'dom:c:r:1,-1|p:1,5',
    'dom:c:r:1,-4|p:1,0,-25', 'dom:c:r:1,0|p:1,0,-4', 'dom:c:r:1,2|p:1,-4', 'dom:c:r:1,3|r:1,8', 'dom:c:r:1,5|r:1,-2',
    'dom:c:r:1,7|p:1,-1,0', 'dom:o:r:1,0|p:1,-7', 'dom:s:p:1,0,0|q:4/1,-7', 'dom:s:p:1,2|r:1,7', 'dom:s:p:2,0|r:1,6',
    'dom:s:p:3,0|r:1,-4', 'dom:s:p:5,0|q:1/1,2', 'dom:s:q:1/1,-1|r:2,6', 'dom:s:q:1/1,0|r:1,8', 'dom:s:q:1/1,1|r:4,8',
    'dom:s:q:1/1,4|r:1,-3', 'dom:s:q:1/1,5|q:2/1,0', 'dom:s:q:2/1,-1|r:1,5', 'dom:s:q:3/1,-2|r:1,-6',
    'dom:s:q:3/1,-4|r:2,-5', 'dom:s:q:3/1,-6|r:1,0', 'dom:s:q:5/1,-8|r:1,1', 'dom:s:r:1,-10|r:1,1',
    'dom:s:r:1,-1|r:1,3', 'dom:s:r:1,-2|r:1,3', 'dom:s:r:1,0|r:1,9', 'dom:s:r:1,1|r:3,-12', 'op:cociente:1,-3|1,4:x',
    'op:cociente:1,-3|1,7,12:x', 'op:cociente:1,-5,0|1,0,5:-2', 'op:cociente:1,-5,0|2,-3:1',
    'op:cociente:1,-6,9|1,-3:x', 'op:cociente:1,-6,9|1,1,-12:x', 'op:cociente:1,-6,9|2,-6:x',
    'op:cociente:1,0,-49|1,7:x', 'op:cociente:1,0,5|-1,4:-1', 'op:cociente:1,0,5|1,6:4', 'op:cociente:1,1,-12|1,-3:x',
    'op:cociente:1,1,-12|1,4:x', 'op:cociente:1,1,-12|2,-6:x', 'op:cociente:1,4,0|1,1,-12:x',
    'op:cociente:1,4,0|1,7,12:x', 'op:cociente:1,4|1,-6,9:x', 'op:cociente:1,4|1,7,12:x', 'op:cociente:1,4|2,-1:2',
    'op:cociente:1,4|2,-6:x', 'op:cociente:1,7,12|1,1,-12:x', 'op:cociente:1,7,12|1,4:x', 'op:cociente:2,-3|-1,4:4',
    'op:cociente:2,-6|1,-3:x', 'op:cociente:2,300|1,0:150', 'op:cociente:3,0|1,-2:2', 'op:producto:-1,4|1,-5,0:-1',
    'op:producto:-1,4|1,6:1', 'op:producto:-1,6|1,-2:x', 'op:producto:-1,6|1,5:x', 'op:producto:-1,6|3,-4:x',
    'op:producto:-1,6|4,0:x', 'op:producto:-1,6|5,2:x', 'op:producto:1,-2|1,5:x', 'op:producto:1,-2|1,9:6',
    'op:producto:1,-2|1,9:x', 'op:producto:1,-2|2,7:x', 'op:producto:1,-2|3,-4:x', 'op:producto:1,-2|3,0:1',
    'op:producto:1,-2|4,0:x', 'op:producto:1,-2|5,2:x', 'op:producto:1,0,5|2,-3:-1', 'op:producto:1,5|2,7:x',
    'op:producto:1,5|3,-4:x', 'op:producto:1,5|5,2:x', 'op:producto:2,7|3,-4:x', 'op:producto:2,7|5,2:x',
    'op:producto:3,-4|4,0:x', 'op:resta:-1,4,1|2,-7,0:x', 'op:resta:-1,4|1,-5,0:5', 'op:resta:-1,8|1,3,-4:x',
    'op:resta:-1,8|2,-7,0:x', 'op:resta:-1,8|6,-5:x', 'op:resta:1,-5,0|1,6:-2', 'op:resta:1,0,-6|2,9:x',
    'op:resta:1,0,5|2,-3:3', 'op:resta:1,3,-4|1,0,-6:x', 'op:resta:1,3,-4|6,-5:x', 'op:resta:1,6,0|1,0,-10:x',
    'op:resta:180,0|70,1650:40', 'op:resta:180,0|70,1650:x', 'op:resta:2,-3|-1,4:-2', 'op:resta:2,-7,0|1,0,-6:x',
    'op:resta:2,-7,0|2,9:x', 'op:resta:2,9|-1,4,1:x', 'op:resta:6,-5|1,0,-6:x', 'op:resta:6,-5|2,9:x',
    'op:suma:-1,4,1|1,0,-6:x', 'op:suma:-1,4,1|6,-5:x', 'op:suma:-1,8|1,0,-6:x', 'op:suma:-1,8|2,9:x',
    'op:suma:1,0,5|1,6:-3', 'op:suma:1,3,-4|2,-7,0:x', 'op:suma:1,3,-4|2,9:x', 'op:suma:1,6|2,-3:2',
    'op:suma:15,0|40,0:20', 'op:suma:15,0|40,0:x', 'op:suma:2,-7,0|6,-5:x', 'op:suma:2,9|6,-5:x'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }

  var OPS = { '+': 'suma', '−': 'resta', '·': 'producto', '/': 'cociente' };
  function pideClave(a) { return a === 'x' ? 'x' : String(a); }
  function claveOp(op, F, G, a) {
    var A = desc(F), B = desc(G), nombre = OPS[op];
    if (op === '+' || op === '·') { var o = [A, B].sort(); A = o[0]; B = o[1]; }
    var par = 'op:' + nombre + ':' + A + '|' + B;
    return [par + ':' + pideClave(a), par];
  }
  function claveComp(fuera, dentro, a) {
    var par = 'comp:' + desc(fuera) + '|' + desc(dentro);
    return [par + ':' + pideClave(a), par];
  }
  function claveDomEj(tipo, F, G) {
    var A = fnClave(F), B = fnClave(G);
    if (tipo === 's') { var o = [A, B].sort(); A = o[0]; B = o[1]; }
    return ['dom:' + tipo + ':' + A + '|' + B];
  }
  // Para escribir claves desde fuera: los polinomios como arreglos de la potencia mayor a la menor ([1, -3, 0] es
  // x² − 3x); en el dominio, las funciones como { t: 'p', p: [...] }, { t: 'r', a, b } o { t: 'q', k, a, b }.
  function deArriba(p) { return p.slice().reverse(); }
  function deArribaFn(F) { return F.t === 'p' ? { t: 'p', p: deArriba(F.p) } : F; }
  var OP_DE = { suma: '+', resta: '−', producto: '·', cociente: '/' };
  M.algebraFunciones = {
    EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto,
    clave: {
      opera: function (operacion, f, g, a) { return claveOp(OP_DE[operacion], deArriba(f), deArriba(g), a === undefined ? 'x' : a)[0]; },
      operaPar: function (operacion, f, g) { return claveOp(OP_DE[operacion], deArriba(f), deArriba(g), 'x')[1]; },
      dominio: function (tipo, F, G) { return claveDomEj(tipo, deArribaFn(F), deArribaFn(G))[0]; },
      compon: function (fuera, dentro, a) { return claveComp(deArriba(fuera), deArriba(dentro), a === undefined ? 'x' : a)[0]; },
      componPar: function (fuera, dentro) { return claveComp(deArriba(fuera), deArriba(dentro), 'x')[1]; },
      descompon: function (forma, dentro) { return 'desc:' + forma + '|' + desc(deArriba(dentro)); }
    },
    intervalo: function (D) { return intervalo(D); }
  };

  /* ---------- Ensamble ---------- */
  // Una opción se lee de cabeza: ningún número pasa del límite de su nivel (los exponentes no cuentan).
  var LIMITE = { 1: 40, 2: 60, 3: 80 };
  function numeros(h) { return (String(h).replace(/<sup>[^<]*<\/sup>/g, ' ').replace(/<[^>]+>/g, ' ').match(/\d+/g) || []).map(Number); }
  function legible(h, nivel) { return numeros(h).every(function (n) { return n <= LIMITE[nivel]; }); }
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
    var opciones = [{ val: correcta, ok: true }].concat(elegidas.map(function (c) {
      return { val: c.val, ok: false, err: pega(c.err) };
    }));
    meta.tema = TEMA;
    meta.pasos = meta.pasos.filter(Boolean).map(pega);
    return { enunciado: enunciado, correcta: correcta, opciones: barajar(opciones), meta: meta };
  }
  // Lo que ocupa en el reto: el texto, con cada fracción en línea (su raya y los paréntesis que lleva).
  function largo(h) {
    var s = String(h);
    return s.replace(/<[^>]+>/g, '').replace(/\u2060/g, '').length + (s.match(/class="fr"/g) || []).length +
      2 * (s.match(/alf-p\b/g) || []).length + 2 * (s.match(/alf-coc/g) || []).length;
  }
  function cabe(e) {
    if (largo(e.meta.ask) + 1 + largo(e.enunciado) > 120) return false;
    for (var i = 0; i < e.opciones.length; i++) if (largo(e.opciones[i].val.h) > 45) return false;
    return largo(e.meta.pasos.join(' ')) <= 170;
  }
  // Reintenta hasta tener cuatro opciones, un ejercicio que no esté resuelto en la lección ni en la tarea y, en el
  // nivel 2, que quepa en el reto. Si la lección y la tarea los tapan todos, repite uno antes que devolver null.
  // Lo que se ve, con cada «=», «≠», «≥» y «≤» pegado a lo de antes y a lo de después: ninguno empieza ni termina un
  // renglón (en los pasos y en las explicaciones se escriben con espacios comunes).
  function pegaSignos(s) { return typeof s === 'string' ? s.replace(/ ([=≠≥≤]) /g, NB + '$1' + NB + WJ) : s; }
  // Una fracción (o el cociente f/g) después de un «=» o un «≠»: el navegador parte el renglón justo antes de ella (es
  // una caja en línea) aunque los una un espacio duro y la unión de palabras. El signo y la fracción van en una pieza
  // que no se parte.
  function cierra(s, j) {
    var nivel = 0, re = /<span\b|<\/span>/g, m;
    re.lastIndex = j;
    while ((m = re.exec(s))) {
      nivel += m[0] === '</span>' ? -1 : 1;
      if (nivel === 0) return m.index + 7;
    }
    return s.length;
  }
  function juntaFracciones(s) {
    if (typeof s !== 'string') return s;
    var out = '', i = 0;
    while (i < s.length) {
      var a = s.indexOf(IGUAL, i), b = s.indexOf(NO, i), k = a < 0 ? b : (b < 0 ? a : Math.min(a, b));
      if (k < 0) { out += s.slice(i); break; }
      var j = k + IGUAL.length;
      var yaJunta = s.slice(Math.max(0, k - 24), k) === '<span class="alf-junto">';
      if (!yaJunta && (s.indexOf('<span class="fr"', j) === j || s.indexOf('<span class="alf-coc"', j) === j)) {
        var fin = cierra(s, j);
        out += s.slice(i, k) + '<span class="alf-junto">' + s.slice(k, fin) + '</span>';
        i = fin;
      } else {
        out += s.slice(i, j);
        i = j;
      }
    }
    return out;
  }
  function pegaUno(s) { return juntaFracciones(pegaSignos(s)); }
  function pegaTodo(e) {
    e.enunciado = pegaUno(e.enunciado);
    e.opciones.forEach(function (o) { o.val.h = pegaUno(o.val.h); if (o.err) o.err = pegaUno(o.err); });
    if (e.correcta) e.correcta.h = pegaUno(e.correcta.h);
    e.meta.pasos = e.meta.pasos.map(pegaUno);
    return e;
  }
  function sinRepetir(arma) {
    return function (nivel) {
      nivel = nivel === 2 || nivel === 3 ? nivel : 1;
      var e = null, ultimo = null, cualquiera = null, algo = null;
      for (var i = 0; i < 600 || !algo; i++) {
        e = arma(nivel);
        if (!e) continue;
        pegaTodo(e);
        algo = algo || e;
        if (nivel !== 2 || cabe(e)) cualquiera = cualquiera || e;
        if (e.meta.datos.claves.some(yaResuelto)) continue;
        ultimo = e;
        if (nivel !== 2 || cabe(e)) return e;
      }
      return cualquiera || ultimo || algo;
    };
  }
  // Los pasos dentro de la explicación de un error, sin negritas.
  function cola(pasos) { return ' ' + pasos.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }
  // Una igualdad larga no cabe en un renglón del celular (360 px) y no se parte, porque el «=» va pegado a los dos
  // lados: entonces lleva palabras en medio (unir) y se parte ahí, sin dejar un «=» en la orilla.
  function igualdad(a, b, unir) { return largo(a) + largo(b) > 30 ? a + unir + b : a + ' = ' + b; }
  function falsa(lista, val, err) { if (val) lista.push({ val: val, err: err }); }

  /* ---------- Polinomios al azar ---------- */
  function lider(nivel) { return nivel === 1 ? azar([1, 1, 2, 3]) : nivel === 2 ? azar([1, 1, 2, 3, -1]) : azar([1, 2, 3, -1, -2]); }
  function lineal(nivel) { return [nz(-7, 7), lider(nivel)]; }
  function cuadratica(nivel) {
    var c = rint(-8, 8), b = rint(-6, 6);
    if (!b && !c) c = nz(-8, 8);
    return [c, b, nivel === 1 ? azar([1, 1, 2]) : lider(nivel)];
  }
  // Junta mal dos términos que no son semejantes: el de x con el de x² o el número con el de x.
  function noSemejantes(r) {
    r = recorta(r);
    var op = [];
    if (r.length === 3 && r[2] && r[1] && r[2] + r[1]) op.push({ p: [r[0], 0, r[2] + r[1]], que: 'x' + sup(2) + ' y x' });
    if (r.length >= 2 && r[1] && r[0] && r[1] + r[0]) op.push({ p: recorta([0, r[1] + r[0], r[2] || 0]), que: 'x y el número solo' });
    return op.length ? azar(op) : null;
  }

  /* ================= alf-opera: la suma, la resta, el producto y el cociente ================= */
  function armaSumaResta(nivel, resta) {
    var f = coin(nivel === 1 ? 0.75 : 0.65) ? cuadratica(nivel) : lineal(nivel);
    var g = grado(f) === 2 && coin(0.5) ? lineal(nivel) : cuadratica(nivel);
    if (coin(0.5)) { var t = f; f = g; g = t; }
    if (iguales(f, g) || (resta && terminos(g) < 2)) return null;
    var r = mas(f, g, resta ? -1 : 1);
    if (grado(r) < 1) return null;
    var op = resta ? '−' : '+', N = nom(op, 'x');
    var enun = pide([parFG(pstr(f), pstr(g)), N]);
    var junta = pstr(f) + NB + MIN + NB + '(' + pstr(g) + ')';
    var pasos = [];
    if (resta) {
      var sinPar = mas(f, g, -1);
      pasos.push('El menos va a cada término de g(x): ' + igualdad(junta, sueltos(f, escala(g, -1)), ' queda ') + '.');
      pasos.push('Junta los semejantes: ' + negritas(pstr(sinPar)) + '.');
    } else {
      pasos.push('Suma los semejantes: ' + igualdad(sueltos(f, g), negritas(pstr(r)), ' da ') + '.');
    }
    var grupos = { fijas: [], otras: [], respaldo: [] }, tail = cola(pasos);
    if (resta) {
      // el menos sólo al primer término de g
      var lid = grado(g);
      var mal1 = mas(f, recorta(g).map(function (c, i) { return i === lid ? -c : c; }));
      falsa(grupos.fijas, vPol(mal1), 'El menos sólo le cambió el signo al primer término de g(x); va a todos.' + tail);
      falsa(grupos.otras, vPol(mas(g, f, -1)), 'Ése es (g ' + MIN + ' f)(x): restaste al revés. Es f(x) menos g(x).' + tail);
      falsa(grupos.otras, vPol(mas(f, g)), 'Se perdió el menos: sumaste g(x) en lugar de restarla.' + tail);
    } else {
      falsa(grupos.otras, vPol(mas(f, g, -1)), 'Restaste g(x): en la suma, cada término de g(x) se suma con su signo.' + tail);
      var neg = [];
      recorta(g).forEach(function (c, i) { if (c < 0) neg.push(i); });
      if (neg.length) {
        var i0 = azar(neg), gm = recorta(g).slice();
        gm[i0] = -gm[i0];
        falsa(grupos.otras, vPol(mas(f, gm)), 'El ' + MIN + termino(g[i0], i0) + ' de g(x) se suma con su signo menos.' + tail);
      }
    }
    var ns = noSemejantes(r);
    if (ns) falsa(grupos.otras, vPol(ns.p), 'Juntaste ' + ns.que + ', que no son semejantes: no se suman.' + tail);
    // sumar los exponentes: x² + 2x² = 3x⁴
    var F = recorta(f), G = recorta(g), sg = resta ? -1 : 1;
    if (F.length === 3 && G.length === 3 && F[2] + sg * G[2]) {
      var exp = [r[0], r[1] || 0, 0, 0, F[2] + sg * G[2]];
      falsa(grupos.respaldo, vPol(exp), 'Al juntar x' + sup(2) + ' con x' + sup(2) + ', el exponente no cambia: se suman los números de adelante.' + tail);
    }
    if (resta) falsa(grupos.respaldo, vPol(escala(r, -1)), 'Ése es (g ' + MIN + ' f)(x), con todos los signos al revés.' + tail);
    return armar(enun, vPol(r), grupos, {
      ask: 'Desarrolla', texto: false, pasos: pasos,
      datos: { tipo: resta ? 'resta' : 'suma', f: f, g: g, op: op, pide: 'x', claves: claveOp(op, f, g, 'x') }
    }, nivel);
  }
  // Dos polinomios, término por término, sin juntar: «x² − 3x + 2x + 5».
  function sueltos(a, b) {
    var t = [];
    [a, b].forEach(function (p) {
      p = recorta(p);
      for (var i = p.length - 1; i >= 0; i--) if (p[i]) t.push([p[i], i]);
    });
    return t.map(function (x, j) {
      return j ? NB + (x[0] < 0 ? MIN : '+') + NB + termino(x[0], x[1]) : (x[0] < 0 ? MIN : '') + termino(x[0], x[1]);
    }).join('');
  }

  function armaProducto(nivel) {
    var f, g;
    if (nivel === 2) {
      if (coin(0.2)) { f = [0, azar([1, 2, 3])]; g = [nz(-7, 7), azar([1, 2])]; }
      else { f = [nz(-7, 7), azar([1, 1, 2, 3])]; g = [nz(-7, 7), 1]; }
    } else {
      f = [nz(-6, 6), azar([1, 2, 3, -1, -2])]; g = [nz(-6, 6), azar([1, 2, -1])];
    }
    if (coin(0.5)) { var t = f; f = g; g = t; }
    if (iguales(f, g)) return null;
    var a = f[1], b = f[0], c = g[1], d = g[0];
    var r = por(f, g), medio = a * d + b * c;
    var enun = pide([parFG(pstr(f), pstr(g)), nom('·', 'x')]);
    var cuatro = [[a * c, 2], [a * d, 1], [b * c, 1], [b * d, 0]].filter(function (x) { return x[0]; });
    var desarrollo = cuatro.map(function (x, j) {
      return j ? NB + (x[0] < 0 ? MIN : '+') + NB + termino(x[0], x[1]) : (x[0] < 0 ? MIN : '') + termino(x[0], x[1]);
    }).join('');
    var pasos = ['Cada término por cada término: ' + entre(f) + entre(g) + ' = ' + desarrollo + '.',
      'Junta los de x: ' + negritas(pstr(r)) + '.'];
    if (!medio || cuatro.length < 3) pasos = ['Cada término por cada término: ' + entre(f) + entre(g) + ' = ' + negritas(pstr(r)) + '.'];
    var tail = cola(pasos), grupos = { fijas: [], otras: [], respaldo: [] };
    if (medio && b && d) falsa(grupos.fijas, vPol([b * d, 0, a * c]), 'Faltan los dos productos de en medio: ' + entre(f) + entre(g) + ' da cuatro productos.' + tail);
    if (b && d && a * d && b * c && medio !== a * d) falsa(grupos.otras, vPol([b * d, a * d, a * c]), 'Faltó un producto de en medio: el ' + num(b) + ' también multiplica a ' + tsig(c, 1) + '.' + tail);
    if (b && d && a * d && b * c && medio !== b * c) falsa(grupos.otras, vPol([b * d, b * c, a * c]), 'Faltó un producto de en medio: ' + tsig(a, 1) + ' también multiplica al ' + num(d) + '.' + tail);
    // Si uno de los dos productos de en medio es 0 (f o g sin número solo), se nombra sólo el que hay: nada de «0x».
    if (medio) falsa(grupos.otras, vPol([b * d, -medio, a * c]), (a * d && b * c
      ? 'Revisa el signo de los productos de en medio: ' + num(a * d) + 'x y ' + num(b * c) + 'x suman ' + num(medio) + 'x.'
      : 'Revisa el signo del término en x: da ' + num(medio) + 'x.') + tail);
    if (b && d) falsa(grupos.otras, vPol([-b * d, medio, a * c]), '(' + num(b) + ')(' + num(d) + ')' + IGUAL + num(b * d) + ': ' + (b * d < 0 ? 'menos por más da menos.' : 'los signos iguales dan más.') + tail);
    falsa(grupos.respaldo, vPol(mas(f, g)), 'Sumaste f(x) y g(x): el producto multiplica cada término por cada término.' + tail);
    falsa(grupos.respaldo, vPol([b * d, medio, -a * c]), 'Cuida el signo: ' + tsig(a, 1) + ' por ' + tsig(c, 1) + ' da ' + tsig(a * c, 2) + '.' + tail);
    return armar(enun, vPol(r), grupos, {
      ask: 'Desarrolla', texto: false, pasos: pasos,
      datos: { tipo: 'producto', f: f, g: g, op: '·', pide: 'x', claves: claveOp('·', f, g, 'x') }
    }, nivel);
  }

  // El cociente de un polinomio entre uno de sus factores: (x² + 2x − 15)/(x − 3) = x + 5, con x ≠ 3.
  function armaCociente(nivel) {
    var r = nz(-6, 6), g = [-r, 1];
    var qq = nivel === 2 ? [nz(-7, 7), 1] : [nz(-6, 6), azar([1, 2, 3])];
    if (ev(qq, r) === 0) return null;                       // que el factor no salga dos veces
    var f = por(g, qq);
    var enun = pide([parFG(pstr(f), pstr(g)), nom('/', 'x')]);
    var cero = -qq[0] / qq[1];
    function conX(p, x) { return { k: 'c:' + desc(p) + '|' + x, h: pstr(p) + ',' + NB + 'con x' + NO + num(x) }; }
    var factor = '(' + pstr(g) + ')' + entre(qq);
    var pasos = ['Factoriza: ' + pstr(f) + ' = ' + factor + '.',
      'Cancela ' + pstr(g) + ', pero g(' + num(r) + ') = 0: ' + negritas(pstr(qq) + ', con x ≠ ' + num(r)) + '.'];
    var tail = cola(pasos), grupos = { fijas: [], otras: [], respaldo: [] };
    falsa(grupos.fijas, vTxt(pstr(qq), 'c:' + desc(qq) + '|'), 'Falta quitar x' + IGUAL + num(r) + ': ahí g vale 0, aunque el factor se cancele.' + tail);
    if (Number.isInteger(cero) && cero !== r) falsa(grupos.otras, conX(qq, cero), 'Se quita donde g vale 0, no donde vale 0 lo que queda.' + tail);
    falsa(grupos.otras, conX(qq, -r), 'g(x)' + IGUAL + pstr(g) + ' vale 0 en x' + IGUAL + num(r) + ', no en ' + num(-r) + '.' + tail);
    falsa(grupos.otras, conX(g, r), 'Se cancela ' + pstr(g) + ': lo que queda es ' + pstr(qq) + '.' + tail);
    falsa(grupos.respaldo, conX(escala(qq, -1), r), 'Cuida los signos al factorizar: ' + pstr(f) + ' = ' + factor + '.' + tail);
    return armar(enun, conX(qq, r), grupos, {
      ask: 'Simplifica', texto: false, pasos: pasos,
      datos: { tipo: 'cociente', f: f, g: g, op: '/', pide: 'x', resultado: qq, excluye: r, claves: claveOp('/', f, g, 'x') }
    }, nivel);
  }

  // El valor en un número: (f + g)(2) = f(2) + g(2).
  function armaValor(nivel) {
    var op = sorteo(nivel === 1 ? [['+', 1], ['−', 1.2]] : [['+', 0.6], ['−', 1], ['·', 1.2], ['/', 1]]);
    var f = coin(0.6) ? cuadratica(nivel) : lineal(nivel), g = grado(f) === 2 && coin(0.6) ? lineal(nivel) : cuadratica(nivel);
    if (coin(0.5)) { var t = f; f = g; g = t; }
    if (iguales(f, g)) return null;
    var a = nivel === 1 ? rint(-1, 4) : nivel === 2 ? rint(-3, 4) : rint(-4, 4);
    var fa = ev(f, a), ga = ev(g, a);
    var cuenta, val, noExiste = false;
    if (op === '+') val = q(fa + ga, 1);
    else if (op === '−') val = q(fa - ga, 1);
    else if (op === '·') val = q(fa * ga, 1);
    else {
      if (ga === 0) {
        if (nivel !== 3) return null;
        noExiste = true;
      } else val = q(fa, ga);
    }
    // los ceros de g se buscan a propósito en el nivel 3
    if (op === '/' && nivel === 3 && !noExiste && coin(0.5)) {
      var r = nz(-4, 4);
      g = [-r, 1];
      if (coin(0.5)) g = por(g, [nz(-5, 5), 1]);
      a = r; fa = ev(f, a); ga = ev(g, a);
      if (ga !== 0) return null;
      noExiste = true;
    }
    var N = nom(op, num(a)), sa = '(' + num(a) + ')';
    var enun = pide([parFG(pstr(f), pstr(g)), N]);
    var evF = 'f' + sa + IGUAL + num(fa), evG = 'g' + sa + IGUAL + num(ga);
    var pasos = ['Evalúa cada una: ' + evF + ' y ' + evG + '.'];
    var simb = op === '/' ? null : op;
    if (noExiste) pasos.push('Como g' + sa + IGUAL + '0, no se puede dividir: ' + negritas('no existe') + '.');
    else if (op === '/') pasos.push('Divide: ' + fr(num(fa), num(ga), false, false) + ' = ' + negritas(qh(val)) + '.');
    else pasos.push('Opera: ' + num(fa) + NB + simb + NB + (op === '+' || op === '−' || op === '·' ? (ga < 0 ? '(' + num(ga) + ')' : num(ga)) : '') + ' = ' + negritas(qh(val)) + '.');
    var tail = cola(pasos), grupos = { fijas: [], otras: [], respaldo: [] };
    var correcta = noExiste ? vTxt('No existe', 'noexiste') : vNum(val);
    var fga = ev(f, ga), gfa = ev(g, fa);
    // sustituir un negativo sin paréntesis: el cuadrado se queda con el menos afuera
    var malCuad = function (p) { p = recorta(p); return a < 0 && p.length === 3 ? ev(p, a) - 2 * p[2] * a * a : null; };
    var fa2 = malCuad(f), ga2 = malCuad(g);
    var sinPar = null;
    if (fa2 !== null || ga2 !== null) {
      var F2 = fa2 === null ? fa : fa2, G2 = ga2 === null ? ga : ga2;
      var v2 = op === '+' ? F2 + G2 : op === '−' ? F2 - G2 : op === '·' ? F2 * G2 : (G2 ? q(F2, G2) : null);
      if (v2 !== null) sinPar = typeof v2 === 'number' ? vInt(v2) : vNum(v2);
    }
    var errPar = '(' + num(a) + ')' + sup(2) + IGUAL + num(a * a) + ': el negativo va entre paréntesis, y el cuadrado le toca completo.' + tail;
    if (op === '+') {
      falsa(grupos.otras, vInt(fa - ga), 'Restaste: (f + g)' + sa + ' suma f' + sa + ' y g' + sa + '.' + tail);
      falsa(grupos.otras, vInt(fa * ga), 'Multiplicaste: (f + g)' + sa + ' suma f' + sa + ' y g' + sa + '.' + tail);
      falsa(grupos.otras, vInt(fga), 'Ése es f(g' + sa + '), la composición. La suma es f' + sa + ' + g' + sa + '.' + tail);
      if (sinPar) falsa(grupos.fijas, sinPar, errPar);
    } else if (op === '−') {
      falsa(grupos.fijas, vInt(ga - fa), 'Restaste al revés: es f' + sa + ' ' + MIN + ' g' + sa + '.' + tail);
      falsa(grupos.otras, vInt(fa + ga), 'Sumaste: (f ' + MIN + ' g)' + sa + ' resta g' + sa + '.' + tail);
      var gr = recorta(g), lid = grado(g);
      if (terminos(g) > 1) {
        var gm = gr.map(function (c, i) { return i === lid ? c : -c; });
        falsa(grupos.otras, vInt(fa - ev(gm, a)), 'El menos sólo le tocó al primer término de g(x); va a todos.' + tail);
      }
      if (sinPar) falsa(grupos.otras, sinPar, errPar);
    } else if (op === '·') {
      falsa(grupos.otras, vInt(fa + ga), 'Sumaste: (f · g)' + sa + ' multiplica f' + sa + ' por g' + sa + '.' + tail);
      falsa(grupos.fijas, vInt(fga), 'Ése es f(g' + sa + '): compusiste. El producto multiplica f' + sa + ' por g' + sa + '.' + tail);
      falsa(grupos.otras, vInt(gfa), 'Ése es g(f' + sa + '): compusiste. El producto multiplica f' + sa + ' por g' + sa + '.' + tail);
      if (fa * ga) falsa(grupos.otras, vInt(-fa * ga), '(' + num(fa) + ')(' + num(ga) + ')' + IGUAL + num(fa * ga) + ': cuida los signos.' + tail);
      if (sinPar) falsa(grupos.otras, sinPar, errPar);
    } else if (!noExiste) {
      if (fa) falsa(grupos.fijas, vNum(q(ga, fa)), 'Volteaste el cociente: f' + sa + ' va arriba y g' + sa + ', abajo.' + tail);
      falsa(grupos.otras, vInt(fa - ga), 'Restaste: el cociente divide f' + sa + ' entre g' + sa + '.' + tail);
      falsa(grupos.otras, vInt(fa * ga), 'Multiplicaste: el cociente divide f' + sa + ' entre g' + sa + '.' + tail);
      if (sinPar) falsa(grupos.otras, sinPar, errPar);
      falsa(grupos.respaldo, vInt(fga), 'Ése es f(g' + sa + '), la composición.' + tail);
    } else {
      falsa(grupos.fijas, vInt(0), 'Dividir entre 0 no da 0: no se puede dividir.' + tail);
      if (fa === 0) {
        falsa(grupos.fijas, vInt(1), '0 entre 0 no es 1: no se puede dividir entre 0.' + tail);
        // lo que daría si se cancela el factor
        var qc = divide(f, g);
        if (qc) falsa(grupos.fijas, vNum(qc.v(a)), 'Aunque se cancele un factor, g' + sa + IGUAL + '0: ahí no existe.' + tail);
      } else {
        falsa(grupos.otras, vInt(fa), 'Te quedaste con f' + sa + ', pero g' + sa + IGUAL + '0: no se puede dividir.' + tail);
      }
      falsa(grupos.otras, vInt(fa - ga), 'Restaste: el cociente divide, y g' + sa + IGUAL + '0.' + tail);
      falsa(grupos.respaldo, vInt(fa * ga), 'Multiplicaste: el cociente divide, y g' + sa + IGUAL + '0.' + tail);
      falsa(grupos.respaldo, vInt(fga), 'Ése es f(g' + sa + '): el cociente divide, y g' + sa + IGUAL + '0.' + tail);
    }
    falsa(grupos.respaldo, vInt(fa), 'Ése es sólo f' + sa + ': falta g' + sa + '.' + tail);
    falsa(grupos.respaldo, vInt(ga), 'Ése es sólo g' + sa + ': falta f' + sa + '.' + tail);
    return armar(enun, correcta, grupos, {
      ask: 'Calcula', texto: false, pasos: pasos,
      datos: { tipo: 'valor', f: f, g: g, op: op, pide: a, claves: claveOp(op, f, g, a) }
    }, nivel);
  }
  // f entre g si es exacto: { p, v(x) }.
  function divide(f, g) {
    f = recorta(f); g = recorta(g);
    if (grado(g) !== 1 || grado(f) < 1) return null;
    var r = -g[0] / g[1];
    if (!Number.isInteger(r) || ev(f, r) !== 0) return null;
    // división sintética entre x − r (g es mónico en los cocientes que se generan aquí)
    if (g[1] !== 1) return null;
    var n = f.length - 1, c = [], acc = 0;
    for (var i = n; i >= 1; i--) { acc = acc * r + f[i]; c.unshift(acc); }
    return { p: recorta(c), v: function (x) { return q(ev(c, x), 1); } };
  }

  function armaOpera(nivel) {
    var tipo = sorteo(nivel === 1 ? [['suma', 1], ['resta', 1.3], ['valor', 1]]
      : nivel === 2 ? [['suma', 0.5], ['resta', 1], ['producto', 1.2], ['cociente', 0.8], ['valor', 1.2]]
        : [['resta', 1], ['producto', 1.2], ['cociente', 1], ['valor', 1.3]]);
    if (tipo === 'suma') return armaSumaResta(nivel, false);
    if (tipo === 'resta') return armaSumaResta(nivel, true);
    if (tipo === 'producto') return armaProducto(nivel);
    if (tipo === 'cociente') return armaCociente(nivel);
    return armaValor(nivel);
  }

  /* ================= alf-dominio: el de una suma, un cociente o una composición ================= */
  function fnRaiz(nivel) {
    var a = nivel === 3 && coin(0.35) ? azar([2, 3]) : 1;
    var c = rint(-6, 6);                     // el extremo
    return { t: 'r', a: a, b: -a * c };
  }
  function fnFrac() { return { t: 'q', k: azar([1, 1, 2, 3, 5, -1, -2]), a: 1, b: -nz(-7, 7) }; }
  function fnPoli(nivel) { return { t: 'p', p: coin(0.6) ? lineal(nivel) : cuadratica(nivel) }; }
  // Lo que hace falta para nombrar una función en los pasos: «√(x + 3) pide x ≥ −3».
  function pideFn(F) {
    if (F.t === 'p') return pstr(F.p) + ' acepta todos los reales';
    if (F.t === 'r') {
      var d = pstr([F.b, F.a]);
      return raiz(F.a === 1 && F.b === 0 ? 'x' : d) + ' pide ' + d + ' ≥ 0: x ≥ ' + num(-F.b / F.a);
    }
    return fr(num(F.k), pstr([F.b, F.a]), false, true) + ' pide x ≠ ' + num(-F.b / F.a);
  }
  function armaDomSuma(nivel) {
    var F, G, combo = sorteo(nivel === 1 ? [['rp', 1], ['rq', 1]] : [['rq', 1.4], ['rr', 0.8], ['rp', 0.4], ['qq', 0.5]]);
    if (combo === 'rp') { F = fnRaiz(nivel); G = fnPoli(nivel); }
    else if (combo === 'rq') { F = fnRaiz(nivel); G = fnFrac(); }
    else if (combo === 'rr') { F = fnRaiz(nivel); G = fnRaiz(nivel); if (F.b * G.a === G.b * F.a) return null; }
    else { F = fnFrac(); G = fnFrac(); if (F.b === G.b) return null; }
    if (coin(0.5)) { var t = F; F = G; G = t; }
    var op = sorteo([['+', 1.4], ['−', 0.8], ['·', 0.8]]);
    var DF = fnDom(F), DG = fnDom(G), D = interseca(DF, DG);
    var enun = pide([parFG(fnH(F), fnH(G)), nom(op, 'x')]);
    var pasos = ['f(x) = ' + pideFn(F) + ', y g(x) = ' + pideFn(G) + '.',
      'Las x que sirven en las dos: ' + negritas(intervalo(D)) + '.'];
    var tail = cola(pasos), grupos = { fijas: [], otras: [], respaldo: [] };
    falsa(grupos.fijas, vDom(une(DF, DG)), 'Ésas son las x de cualquiera de las dos: tienen que servir en f y en g a la vez.' + tail);
    falsa(grupos.otras, vDom(DF), 'Ése es el dominio de f: también tiene que existir g(x).' + tail);
    falsa(grupos.otras, vDom(DG), 'Ése es el dominio de g: también tiene que existir f(x).' + tail);
    // el extremo de una raíz: con paréntesis, o con el signo cambiado
    [F, G].forEach(function (H, i) {
      if (H.t !== 'r') return;
      var otro = i ? DF : DG, ext = -H.b / H.a;
      var abierto = interseca({ ini: ext, cerrado: false, quita: [] }, otro);
      falsa(grupos.otras, vDom(abierto), 'En x' + IGUAL + num(ext) + ' la raíz vale ' + raiz('0') + IGUAL + '0: sí existe, va con corchete.' + tail);
      if (ext) {
        var cambiado = interseca({ ini: -ext, cerrado: true, quita: [] }, otro);
        falsa(grupos.otras, vDom(cambiado), 'Cuida el signo: ' + pstr([H.b, H.a]) + ' ≥ 0 da x ≥ ' + num(ext) + '.' + tail);
      }
    });
    falsa(grupos.respaldo, vDom(todos()), 'No todas las x sirven: ' + pideFn(F.t !== 'p' ? F : G) + '.' + tail);
    return armar(enun, vDom(D), grupos, {
      ask: 'Encuentra el dominio', texto: false, pasos: pasos,
      datos: { tipo: 'suma', op: op, F: F, G: G, claves: claveDomEj('s', F, G) }
    }, nivel);
  }
  function armaDomCociente(nivel) {
    var F, G, combo = sorteo(nivel === 1 ? [['pl', 1.2], ['rl', 1]]
      : nivel === 2 ? [['rl', 1.2], ['pc', 1], ['pr', 0.8], ['cancela', 1]]
        : [['rl', 1], ['pc', 1], ['pr', 0.8], ['cancela', 0.8], ['rc', 1]]);
    var r1 = nz(-6, 6), r2;
    if (combo === 'pl') { F = fnPoli(nivel); G = { t: 'p', p: [-r1, 1] }; }
    else if (combo === 'rl') { F = fnRaiz(nivel); G = { t: 'p', p: [-r1, 1] }; }
    else if (combo === 'pc' || combo === 'rc') {
      // abajo, dos ceros: x² − m² o (x − r1)(x − r2), desarrollado
      if (coin(0.5)) { r1 = rint(1, 7); r2 = -r1; } else { r2 = nz(-6, 6); if (r2 === r1) return null; }
      G = { t: 'p', p: por([-r1, 1], [-r2, 1]) };
      F = combo === 'pc' ? { t: 'p', p: lineal(nivel) } : fnRaiz(nivel);
    } else if (combo === 'pr') { F = fnPoli(nivel); G = fnRaiz(nivel); }
    else {
      // se cancela un factor: (x² + 2x)/(x + 2) = x, pero x ≠ −2
      var otro = rint(-6, 6);
      G = { t: 'p', p: [-r1, 1] };
      if (otro === r1) return null;
      F = { t: 'p', p: por([-r1, 1], [-otro, 1]) };
    }
    if (G.t === 'p' && !cerosEnteros(G.p)) return null;
    var DF = fnDom(F), DG = fnDom(G), z = ceros(G);
    if (F.t === 'p' && ceros(F).some(function (x) { return z.indexOf(x) >= 0; }) && combo !== 'cancela') return null;
    var D = quitaPuntos(interseca(DF, DG), z);
    var enun = pide([parFG(fnH(F), fnH(G)), nom('/', 'x')]);
    var zs = 'x' + IGUAL + z.map(num).join(' y x' + IGUAL), seQuita = z.length > 1 ? 'se quitan ' : 'se quita ';
    var pasos = ['f(x) = ' + pideFn(F) + (G.t === 'r' ? ', y g(x) = ' + pideFn(G) : '') + '.',
      'Además, g vale 0 en ' + zs + ': ahí no se divide. Queda ' + negritas(intervalo(D)) + '.'];
    if (F.t === 'p' && G.t === 'p') pasos = ['Los dos son polinomios: sólo ' + seQuita + 'donde g vale 0, ' + zs + '.', 'Queda ' + negritas(intervalo(D)) + '.'];
    var tail = cola(pasos), grupos = { fijas: [], otras: [], respaldo: [] };
    var sinCeros = interseca(DF, DG);
    falsa(grupos.fijas, vDom(sinCeros), (combo === 'cancela' ? 'Aunque el factor ' + pstr(G.p) + ' se cancele, ' : '') + 'donde g vale 0 no se puede dividir: ' + seQuita + zs + '.' + tail);
    if (F.t === 'p') {
      var zf = ceros(F);
      if (zf.length) falsa(grupos.otras, vDom(quitaPuntos(interseca(DF, DG), zf)), 'Ésos son los ceros de f: un 0 arriba sí se vale. Se quitan sólo los de g.' + tail);
    }
    if (z.length === 2) {
      falsa(grupos.otras, vDom(quitaPuntos(sinCeros, [z[0]])), 'g vale 0 en dos lugares: también en x' + IGUAL + num(z[1]) + '.' + tail);
      falsa(grupos.otras, vDom(quitaPuntos(sinCeros, [z[1]])), 'g vale 0 en dos lugares: también en x' + IGUAL + num(z[0]) + '.' + tail);
    }
    if (G.t === 'p' && z.length === 1 && z[0]) falsa(grupos.otras, vDom(quitaPuntos(sinCeros, [-z[0]])), pstr(G.p) + ' vale 0 en x' + IGUAL + num(z[0]) + ', no en ' + num(-z[0]) + '.' + tail);
    if (G.t === 'r') {
      // meter con corchete el extremo donde g vale 0
      falsa(grupos.fijas, vDom({ ini: z[0], cerrado: true, quita: [] }), 'En x' + IGUAL + num(z[0]) + ', g vale ' + raiz('0') + IGUAL + '0: no se divide, va con paréntesis.' + tail);
    }
    if (F.t === 'r') {
      var ext = -F.b / F.a;
      var abierto = quitaPuntos(interseca({ ini: ext, cerrado: false, quita: [] }, DG), z);
      if (z.indexOf(ext) < 0) falsa(grupos.otras, vDom(abierto), 'En x' + IGUAL + num(ext) + ' la raíz vale 0 y g no: sí existe, va con corchete.' + tail);
      if (ext) falsa(grupos.otras, vDom(quitaPuntos(interseca({ ini: -ext, cerrado: true, quita: [] }, DG), z)), 'Cuida el signo: ' + pstr([F.b, F.a]) + ' ≥ 0 da x ≥ ' + num(ext) + '.' + tail);
      falsa(grupos.respaldo, vDom(quitaPuntos(todos(), z)), 'Falta la raíz: ' + pideFn(F) + '.' + tail);
    }
    falsa(grupos.respaldo, vDom(todos()), 'No todas las x sirven: donde g vale 0 no se divide.' + tail);
    return armar(enun, vDom(D), grupos, {
      ask: 'Encuentra el dominio', texto: false, pasos: pasos,
      datos: { tipo: 'cociente', op: '/', F: F, G: G, claves: claveDomEj('c', F, G) }
    }, nivel);
  }
  // Nivel 3: el de una composición. f(g(x)) con f(x) = √x, √(x + c) o k/x, y g lineal.
  function armaDomComp() {
    var fuera = sorteo([['raiz', 1], ['raizc', 0.8], ['frac', 0.9]]);
    var p = azar([1, 1, 2, 3]), r = rint(-6, 6), G = { t: 'p', p: [-p * r, p] };
    var F, D;
    if (fuera === 'raiz') { F = { t: 'r', a: 1, b: 0 }; }
    else if (fuera === 'raizc') { F = { t: 'r', a: 1, b: nz(-5, 5) }; }
    else { F = { t: 'q', k: azar([1, 2, 3, -1]), a: 1, b: 0 }; }
    // f(g(x)): lo de adentro de f, con g(x) en lugar de x
    var dentro = mas(escala(G.p, F.a), [F.b]);
    var cero = -dentro[0] / dentro[1];
    if (!Number.isInteger(cero)) return null;
    D = F.t === 'r' ? { ini: cero, cerrado: true, quita: [] } : { ini: -Infinity, cerrado: false, quita: [cero] };
    var compH = F.t === 'r' ? raiz(pstr(dentro)) : fr(num(F.k), pstr(dentro), false, terminos(dentro) > 1);
    var enun = pide([parFG(fnH(F), fnH(G)), nom('∘', 'x')]);
    var pasos = ['f(g(x)) = ' + compH + ': g acepta todos los reales, pero a f le entra g(x).',
      (F.t === 'r' ? pstr(dentro) + ' ≥ 0 da x ≥ ' : pstr(dentro) + ' ≠ 0 da x ≠ ') + num(cero) + ': ' + negritas(intervalo(D)) + '.'];
    var tail = cola(pasos), grupos = { fijas: [], otras: [], respaldo: [] };
    falsa(grupos.fijas, vDom(todos()), 'Ése es el dominio de g. Además, g(x) tiene que poder entrar a f.' + tail);
    falsa(grupos.fijas, vDom(fnDom(F)), 'Ése es el dominio de f: a f no le entra x, le entra g(x).' + tail);
    if (cero) falsa(grupos.otras, vDom(F.t === 'r' ? { ini: -cero, cerrado: true, quita: [] } : { ini: -Infinity, cerrado: false, quita: [-cero] }), 'Cuida el signo al despejar: ' + pstr(dentro) + (F.t === 'r' ? ' ≥ 0 da x ≥ ' : ' ≠ 0 da x ≠ ') + num(cero) + '.' + tail);
    if (F.t === 'r') falsa(grupos.otras, vDom({ ini: cero, cerrado: false, quita: [] }), 'En x' + IGUAL + num(cero) + ' queda ' + raiz('0') + IGUAL + '0: sí existe, va con corchete.' + tail);
    else falsa(grupos.otras, vDom({ ini: cero, cerrado: false, quita: [] }), 'Un número negativo sí puede entrar a f: sólo se quita donde g(x) vale 0.' + tail);
    // con √(x + c) afuera: resolver g(x) ≥ 0 en lugar de g(x) + c ≥ 0
    if (F.t === 'r' && F.b && r !== cero) falsa(grupos.respaldo, vDom({ ini: r, cerrado: true, quita: [] }), 'A la raíz le entra ' + pstr(dentro) + ', no sólo g(x): ' + pstr(dentro) + ' ≥ 0 da x ≥ ' + num(cero) + '.' + tail);
    return armar(enun, vDom(D), grupos, {
      ask: 'Encuentra el dominio', texto: false, pasos: pasos,
      datos: { tipo: 'composicion', op: '∘', F: F, G: G, claves: claveDomEj('o', F, G) }
    }, 3);
  }
  function armaDominio(nivel) {
    var tipo = sorteo(nivel === 3 ? [['suma', 1], ['cociente', 1.2], ['comp', 0.8]] : [['suma', 1], ['cociente', 1.2]]);
    if (tipo === 'suma') return armaDomSuma(nivel);
    if (tipo === 'cociente') return armaDomCociente(nivel);
    return armaDomComp();
  }

  /* ================= alf-compon: f(g(x)) y g(f(x)) ================= */
  function parComp(nivel) {
    if (nivel === 1) {
      var f1 = [nz(-6, 6), azar([1, 2, 3])], g1 = [nz(-6, 6), azar([1, 2, 3])];
      return { f: f1, g: g1 };
    }
    var cuad, lin;
    if (nivel === 2) {
      var forma = sorteo([['x2c', 1], ['x2bx', 0.6], ['ax2', 0.5]]);
      cuad = forma === 'x2c' ? [nz(-6, 6), 0, 1] : forma === 'x2bx' ? [0, nz(-5, 5), 1] : [0, 0, azar([2, 3])];
      lin = coin(0.75) ? [nz(-5, 5), 1] : [nz(-4, 4), 2];
    } else {
      cuad = [rint(-5, 5), rint(-4, 4), azar([1, 2, -1])];
      if (!cuad[0] && !cuad[1]) cuad[0] = nz(-5, 5);
      lin = [nz(-4, 4), azar([1, 2, -1, 3])];
    }
    // la cuadrática puede ser f o g; cuál va afuera se decide después
    return coin(0.5) ? { f: cuad, g: lin } : { f: lin, g: cuad };
  }
  // La sustitución, con paréntesis: f(x) = 3x² − 2x + 1 y g(x) = x + 4 → «3(x + 4)² − 2(x + 4) + 1».
  function sustituye(F, G) {
    F = recorta(F);
    var s = '(' + pstr(G) + ')', partes = [];
    for (var i = F.length - 1; i >= 0; i--) {
      var c = F[i];
      if (!c) continue;
      var cuerpo = i === 0 ? String(Math.abs(c)) : (Math.abs(c) === 1 ? '' : Math.abs(c)) + s + sup(i);
      partes.push([c < 0, cuerpo]);
    }
    return partes.map(function (p, j) { return j ? NB + (p[0] ? MIN : '+') + NB + p[1] : (p[0] ? MIN : '') + p[1]; }).join('');
  }
  function armaCompon(nivel) {
    var par = parComp(nivel), f = par.f, g = par.g;
    var fuera = coin(0.6) ? 'f' : 'g';
    var A = fuera === 'f' ? f : g, B = fuera === 'f' ? g : f;   // A(B(x))
    var nA = fuera, nB = fuera === 'f' ? 'g' : 'f';
    var correcto = compone(A, B), reves = compone(B, A);
    if (grado(correcto) > 2 || iguales(correcto, reves)) return null;
    var valor = coin(nivel === 1 ? 0.45 : 0.4);
    var notacion = coin(0.65) ? 'circ' : 'anida';
    var a = nivel === 1 ? rint(-1, 4) : rint(-3, 4);
    var arg = valor ? num(a) : 'x';
    var N = notacion === 'circ' ? nom('∘', arg, nA, nB) : nA + '(' + nB + '(' + arg + '))';
    var enun = pide([parFG(pstr(f), pstr(g)), N]);
    var grupos = { fijas: [], otras: [], respaldo: [] }, pasos, tail;
    if (!valor) {
      var sust = sustituye(A, B);
      pasos = ['Primero ' + nB + ', y ' + nB + '(x) entra con paréntesis: ' + nA + '(' + nB + '(x)) = ' + sust + '.',
        'Desarrolla: ' + negritas(pstr(correcto)) + '.'];
      if (grado(A) === 1 && A[1] === 1) pasos = ['Primero ' + nB + ': ' + igualdad(nA + '(' + nB + '(x)) = ' + sust, negritas(pstr(correcto)), ', que da ') + '.'];
      tail = cola(pasos);
      var Ar = recorta(A), Br = recorta(B);
      // el cuadrado sólo le toca a la x (sin paréntesis): (x − 3)² → x² − 3
      if (Ar.length === 3 && !Ar[1] && Br.length === 2 && Br[1] === 1) {
        falsa(grupos.fijas, vPol([Ar[0] + Br[0], 0, Ar[2]]), nB + '(x) entra completa, con paréntesis: (' + pstr(Br) + ')' + sup(2) + ', no x' + sup(2) + NB + (Br[0] < 0 ? MIN : '+') + NB + Math.abs(Br[0]) + '.' + tail);
      }
      falsa(grupos.fijas, vPol(reves), 'Ése es ' + nB + '(' + nA + '(x)): compusiste al revés. Primero ' + nB + ', luego ' + nA + '.' + tail);
      if (grado(por(A, B)) <= 2) falsa(grupos.otras, vPol(por(A, B)), 'Multiplicaste ' + nA + '(x) por ' + nB + '(x): componer es meter ' + nB + '(x) en ' + nA + '.' + tail);
      // elevar término a término: (x + 4)² = x² + 16
      if (Ar.length === 3 && Br.length === 2 && Br[0]) {
        var bin = mas(mas(escala([Br[0] * Br[0], 0, Br[1] * Br[1]], Ar[2]), escala(Br, Ar[1])), [Ar[0]]);
        falsa(grupos.otras, vPol(bin), '(' + pstr(Br) + ')' + sup(2) + ' no es ' + pstr([Br[0] * Br[0], 0, Br[1] * Br[1]]) + ': falta el doble producto.' + tail);
      }
      // el número de afuera sólo multiplica al primer término de lo de adentro
      if (Ar[1] && Math.abs(Ar[1]) !== 1 && terminos(Br) > 1) {
        var lidB = grado(Br), Bsolo = Br.map(function (c, i) { return i === lidB ? c * Ar[1] : c; });
        var dist = mas(mas(escala(por(Br, Br), Ar[2] || 0), Bsolo), [Ar[0]]);
        if (Ar.length < 3) dist = mas(Bsolo, [Ar[0]]);
        falsa(grupos.otras, vPol(dist), 'El ' + num(Ar[1]) + ' multiplica a todo ' + pstr(Br) + ', no sólo al primer término.' + tail);
      }
      falsa(grupos.respaldo, vPol(mas(A, B)), 'Sumaste ' + nA + '(x) y ' + nB + '(x): componer es meter ' + nB + '(x) en ' + nA + '.' + tail);
      falsa(grupos.respaldo, vPol(B), 'Ése es ' + nB + '(x): falta meterlo a ' + nA + '.' + tail);
    } else {
      var Ba = ev(B, a), ABa = ev(A, Ba), Aa = ev(A, a), BAa = ev(B, Aa);
      pasos = ['Primero ' + nB + ': ' + nB + '(' + num(a) + ') = ' + num(Ba) + '.',
        'Luego ' + nA + ': ' + nA + '(' + num(Ba) + ') = ' + negritas(num(ABa)) + '.'];
      tail = cola(pasos);
      falsa(grupos.fijas, vInt(BAa), 'Ése es ' + nB + '(' + nA + '(' + num(a) + ')): compusiste al revés. Primero ' + nB + '.' + tail);
      falsa(grupos.otras, vInt(Aa * Ba), 'Multiplicaste ' + nA + '(' + num(a) + ') por ' + nB + '(' + num(a) + '): componer es meter ' + nB + '(' + num(a) + ') en ' + nA + '.' + tail);
      falsa(grupos.otras, vInt(Ba), 'Ése es ' + nB + '(' + num(a) + '): falta meterlo a ' + nA + '.' + tail);
      var Ar2 = recorta(A);
      if (Ar2.length === 3 && Ba < 0) falsa(grupos.otras, vInt(ABa - 2 * Ar2[2] * Ba * Ba), '(' + num(Ba) + ')' + sup(2) + IGUAL + num(Ba * Ba) + ': el negativo va entre paréntesis.' + tail);
      falsa(grupos.respaldo, vInt(Aa + Ba), 'Sumaste ' + nA + '(' + num(a) + ') y ' + nB + '(' + num(a) + '): componer es meter ' + nB + '(' + num(a) + ') en ' + nA + '.' + tail);
      falsa(grupos.respaldo, vInt(Aa), 'Ése es ' + nA + '(' + num(a) + '): a ' + nA + ' le entra ' + nB + '(' + num(a) + '), no ' + num(a) + '.' + tail);
    }
    var correcta = valor ? vInt(ev(A, ev(B, a))) : vPol(correcto);
    if (maxAbs(correcto) > LIMITE[nivel]) return null;
    return armar(enun, correcta, grupos, {
      ask: valor ? 'Calcula' : 'Desarrolla', texto: false, pasos: pasos,
      datos: { tipo: valor ? 'valor' : 'x', f: f, g: g, fuera: fuera, pide: valor ? a : 'x', claves: claveComp(A, B, valor ? a : 'x') }
    }, nivel);
  }

  /* ================= alf-descompon: la de adentro y la de afuera ================= */
  // Las de afuera: cómo se ve h con lo de adentro, cómo se ve f(x) y cuánto vale en u.
  var AFUERA = {
    raiz: { h: function (s, alta) { return raiz(s, alta); }, f: function () { return raiz('x'); }, v: function (u) { return u >= 0 ? Math.sqrt(u) : NaN; } },
    cuadrado: { h: function (s) { return '(' + s + ')' + sup(2); }, f: function () { return 'x' + sup(2); }, v: function (u) { return u * u; } },
    cubo: { h: function (s) { return '(' + s + ')' + sup(3); }, f: function () { return 'x' + sup(3); }, v: function (u) { return u * u * u; } },
    cuarta: { h: function (s) { return '(' + s + ')' + sup(4); }, f: function () { return 'x' + sup(4); }, v: function (u) { return u * u * u * u; } },
    inverso: { h: function (s) { return fr('1', s, false, true); }, f: function () { return fr('1', 'x'); }, v: function (u) { return u ? 1 / u : NaN; } },
    inverso2: { h: function (s) { return fr('1', '(' + s + ')' + sup(2)); }, f: function () { return fr('1', 'x' + sup(2)); }, v: function (u) { return u ? 1 / (u * u) : NaN; } }
  };
  // Una propuesta (g, f) se comprueba: f(g(x)) tiene que dar h en varios números.
  function componeBien(fv, gv, hv) {
    // de −11.5 a 13.5: cada raíz de esta lección empieza antes de 10, así que siempre hay puntos donde existe
    var pruebas = [-11.5, -9.25, -7.5, -5.75, -3.5, -2.25, -1.5, -0.75, 0.5, 1.25, 2.5, 3.75, 5.5, 7.25, 9.5, 11.75, 13.5], vistas = 0;
    for (var i = 0; i < pruebas.length; i++) {
      var x = pruebas[i], h = hv(x), c = fv(gv(x));
      if (!isFinite(h) && !isFinite(c)) continue;
      if (!isFinite(h) || !isFinite(c) || Math.abs(h - c) > 1e-9 * Math.max(1, Math.abs(h))) return false;
      vistas++;
    }
    return vistas >= 3;
  }
  function armaDescompon(nivel) {
    var forma = azar(nivel === 1 ? ['raiz', 'cuadrado', 'cubo'] : nivel === 2 ? ['raiz', 'cuadrado', 'cubo', 'inverso', 'raiz']
      : ['raiz', 'cubo', 'cuarta', 'inverso', 'inverso2', 'raiz']);
    var dentro, tipoDentro = nivel === 1 ? 'lin' : sorteo(nivel === 2 ? [['lin', 1.2], ['x2c', 1]] : [['lin', 0.8], ['x2c', 1], ['ax2c', 0.6], ['x2bx', 0.6]]);
    if (tipoDentro === 'lin') dentro = [nz(-9, 9), rint(1, nivel === 1 ? 5 : 6)];
    else if (tipoDentro === 'x2c') dentro = [nz(-9, 9), 0, 1];
    else if (tipoDentro === 'ax2c') dentro = [nz(-9, 9), 0, azar([2, 3, 4])];
    else dentro = [0, nz(-7, 7), 1];
    var Af = AFUERA[forma], s = pstr(dentro), alta = grado(dentro) === 2;
    var hH = Af.h(s, alta), hv = function (x) { return Af.v(ev(dentro, x)); };
    var enun = 'h(x)' + IGUAL + hH;
    var gH = function (p) { return 'g(x)' + IGUAL + p; }, fH = function (p) { return 'f(x)' + IGUAL + p; };
    var pareja = function (g, f) { return gH(g) + ' y ' + fH(f); };
    var correcta = { k: 'g:' + desc(dentro) + '|f:' + forma, h: pareja(s, Af.f()) };
    var pasos = ['Lo de adentro se evalúa primero: ' + negritas(gH(s)) + '.',
      'Lo que se le hace después es la de afuera: ' + negritas(fH(Af.f())) + '.'];
    var tail = cola(pasos), grupos = { fijas: [], otras: [], respaldo: [] };
    function propone(k, gTxt, fTxt, gv, fv, err, donde) {
      if (componeBien(fv, gv, hv)) return;            // también daría h: no sirve como falsa
      falsa(grupos[donde || 'otras'], { k: k, h: pareja(gTxt, fTxt) }, err + tail);
    }
    var pv = function (p) { return function (x) { return ev(p, x); }; };
    // al revés
    propone('g:' + forma + '|f:' + desc(dentro), Af.f(), s, Af.v, pv(dentro), 'Están al revés: ' + s + ' es la de adentro, la que se evalúa primero.', 'fijas');
    // un pedazo de la de adentro se queda afuera
    var Dr = recorta(dentro), lid = grado(Dr), resto = Dr[0];
    if (resto) {
      var cabeza = Dr.map(function (c, i) { return i === 0 ? 0 : c; });
      var fPed = Af.f() + NB + (resto < 0 ? MIN : '+') + NB + Math.abs(resto);
      var abarca = forma === 'raiz' ? 'la raíz abarca todo ' : forma === 'inverso' || forma === 'inverso2' ? 'el 1 se divide entre todo ' : 'el exponente le toca a todo ';
      propone('g:' + desc(cabeza) + '|f:' + forma + '+' + resto, pstr(cabeza), fPed, pv(cabeza), function (u) { return Af.v(u) + resto; },
        'El ' + num(resto) + ' también va adentro: ' + abarca + s + '.');
    }
    // toda h afuera
    propone('g:' + desc(dentro) + '|f:h', s, Af.h(s, alta), pv(dentro), function (u) { return Af.v(ev(dentro, u)); },
      'Con f(x) igual a toda h, f(g(x)) mete ' + s + ' dos veces. Afuera va sólo lo que se le hace a ' + s + '.');
    // sin la de afuera
    propone('g:' + desc(dentro) + '|f:x', s, 'x', pv(dentro), function (u) { return u; },
      'Falta la de afuera: con f(x)' + IGUAL + 'x, f(g(x)) es ' + s + ', no h(x).', 'respaldo');
    // el exponente o la raíz sólo a la x
    if (tipoDentro === 'lin' && dentro[1] !== 1) {
      var soloX = [0, dentro[1]];
      propone('g:' + desc(soloX) + '|f:' + forma + '+' + dentro[0], termino(dentro[1], 1), Af.f() + NB + (dentro[0] < 0 ? MIN : '+') + NB + Math.abs(dentro[0]),
        pv(soloX), function (u) { return Af.v(u) + dentro[0]; }, 'Adentro va todo ' + s + ', con el ' + num(dentro[0]) + '.', 'respaldo');
    }
    return armar(enun, correcta, grupos, {
      ask: 'Descompón', texto: false, pasos: pasos,
      datos: { tipo: 'descompon', forma: forma, dentro: dentro, claves: ['desc:' + forma + '|' + desc(dentro)] }
    }, nivel);
  }

  /* ================= alf-ideas: de concepto ================= */
  var IDEAS = [
    { id: 'primero', nivel: 1, ask: 'Qué se hace primero', enun: '(f' + ARO + 'g)(x)' + IGUAL + 'f(g(x))',
      bien: 'g: la de adentro',
      por: 'En f(g(x)), g está adentro: ' + negritas('primero g') + ', y lo que sale entra a f.',
      mal: [
        ['f: se escribe primero', 'f se escribe primero, pero está afuera: le entra lo que sale de g.'],
        ['Las dos a la vez', 'Van en fila: lo que sale de g entra a f.'],
        ['Se multiplican f(x) y g(x)', 'Eso es (f · g)(x), el producto. Componer es meter g(x) en f.']] },
    { id: 'orden', nivel: 1, ask: 'Son iguales', enun: 'f' + ARO + 'g y g' + ARO + 'f',
      bien: 'No siempre: el orden importa',
      por: 'Con f(x) = x' + sup(2) + ' y g(x) = x + 1: f(g(1)) = 4, pero g(f(1)) = 2. ' + negritas('El orden importa') + '.',
      mal: [
        ['Siempre, como en la suma', 'En la suma el orden no importa; en la composición, sí.'],
        ['Sólo si las dos son rectas', 'Con f(x) = 2x y g(x) = x + 1, f(g(x)) = 2x + 2 y g(f(x)) = 2x + 1.'],
        ['Nunca, con ninguna f y g', 'A veces sí: con f(x) = 2x y g(x) = 3x, las dos dan 6x.']] },
    { id: 'cociente', nivel: 1, ask: 'Por qué pierde puntos', enun: 'El dominio del cociente',
      bien: 'Donde g vale 0 no se divide',
      por: 'No se puede dividir entre 0: ' + negritas('se quitan las x donde g vale 0') + '.',
      mal: [
        ['Donde f vale 0 no se divide', 'Un 0 arriba sí se vale: 0 entre 5 es 0. El problema es abajo.'],
        ['Porque x no puede valer 0', 'No es la x: es lo que vale g. Se quitan las x donde g(x) = 0.'],
        ['No pierde: se cancela', 'Aunque se cancele un factor, donde g vale 0 no se puede dividir.']] },
    { id: 'adentro', nivel: 1, ask: 'Cuál es la de adentro', enun: 'h(x)' + IGUAL + 'f(g(x))',
      bien: 'g: se evalúa primero',
      por: 'En f(g(x)), x entra a g, y lo que sale entra a f: ' + negritas('g es la de adentro') + '.',
      mal: [
        ['f: se escribe primero', 'f se escribe primero, pero es la de afuera: le entra g(x).'],
        ['h: es la completa', 'h es la composición entera; adentro está g.'],
        ['x: es lo que entra', 'x es el número que entra; la función de adentro es g.']] },
    { id: 'producto', nivel: 1, ask: 'Son lo mismo', enun: '(f' + NB + '·' + NB + 'g)(x) y (f' + ARO + 'g)(x)',
      bien: 'No: una multiplica, otra compone',
      por: 'Con f(x) = x + 1 y g(x) = 2x, en 3: (f · g)(3) = 4 · 6 = 24, pero ' + negritas('(f' + ARO + 'g)(3) = f(6) = 7') + '.',
      mal: [
        ['Sí: son dos formas de escribirlo', 'El punto multiplica f(x) por g(x); el círculo mete g(x) en f.'],
        ['Sí, si las dos son polinomios', 'Con f(x) = x + 1 y g(x) = 2x: 2x' + sup(2) + ' + 2x no es 2x + 1.'],
        ['Sí, si se evalúan en un número', 'En 3, con f(x) = x + 1 y g(x) = 2x: 24 y 7.']] },
    { id: 'lee', nivel: 1, ask: 'Cómo se lee', enun: 'f' + ARO + 'g',
      bien: '«f compuesta con g»',
      por: 'Se lee en el orden en que se escribe: ' + negritas('«f compuesta con g»') + ', y es f(g(x)).',
      mal: [
        ['«f por g»', 'f por g es f · g, el producto.'],
        ['«g compuesta con f»', 'Se lee en el orden en que se escribe: f compuesta con g.'],
        ['«f más g»', 'f más g es f + g, la suma.']] },
    { id: 'union', nivel: 2, ask: 'El dominio de la suma', enun: '(f' + NB + '+' + NB + 'g)(x)',
      bien: 'Las x de los dos dominios a la vez',
      por: 'Para sumar f(x) + g(x), ' + negritas('tienen que existir las dos') + ': las x de los dos dominios a la vez.',
      mal: [
        ['Las x de cualquiera de los dos', 'Con una x que sólo sirve en f, g(x) no existe y no hay nada que sumar.'],
        ['El dominio de f', 'También tiene que existir g(x).'],
        ['Todos los reales, siempre', 'Sólo si los dos dominios son todos los reales.']] },
    { id: 'menos', nivel: 2, ask: 'A qué le toca el menos', enun: '(f' + NB + MIN + NB + 'g)(x)' + IGUAL + 'f(x)' + NB + MIN + NB + 'g(x)',
      bien: 'A cada término de g(x)',
      por: 'g(x) va entre paréntesis: ' + negritas('el menos le cambia el signo a cada término') + '.',
      mal: [
        ['Sólo al primer término de g(x)', 'El menos alcanza a todo g(x): a cada uno de sus términos.'],
        ['A cada término de f(x)', 'f(x) se queda como está; el menos va con g(x).'],
        ['A ninguno: g(x) se copia igual', 'Restar g(x) es cambiarle el signo a cada término.']] },
    { id: 'cancela', nivel: 2, ask: 'Si se cancela un factor', enun: 'En el cociente, donde g vale 0',
      bien: 'Esa x sigue fuera del dominio',
      por: 'La original divide entre g(x): donde vale 0, no existe. ' + negritas('Esa x se queda fuera') + ', aunque se cancele.',
      mal: [
        ['Esa x regresa al dominio', 'La original divide entre g(x): donde vale 0, no existe.'],
        ['Ya no hay que revisar g', 'g se revisa antes de cancelar: sus ceros se quedan fuera.'],
        ['Se quita donde f vale 0', 'Un 0 arriba sí se vale; se quita donde g vale 0.']] },
    { id: 'rompe', nivel: 3, ask: 'Qué pasa en su gráfica', enun: 'La del cociente, donde g vale 0',
      bien: 'Se rompe: un hoyo o una asíntota',
      por: 'Ahí el cociente no existe: ' + negritas('la gráfica se rompe') + ', con un hoyo o con una asíntota.',
      mal: [
        ['Cruza el eje x', 'Cruza el eje x donde f vale 0 y g no.'],
        ['Nada: sigue igual', 'Ahí la función no existe: la gráfica no pasa por esa x.'],
        ['Vale 0', 'No vale nada: no se puede dividir entre 0.']] },
    { id: 'dominio-comp', nivel: 3, ask: 'El dominio de la composición', enun: 'f' + ARO + 'g',
      bien: 'Las x de g cuyo g(x) entra en f',
      por: 'A f le entra g(x), no x: ' + negritas('las x de g cuyo g(x) está en el dominio de f') + '.',
      mal: [
        ['El dominio de g', 'Además, g(x) tiene que poder entrar a f.'],
        ['El dominio de f', 'A f le entra g(x), no x: se revisa g(x).'],
        ['Las x de los dos dominios', 'Eso es para la suma; en la composición, a f le entra g(x).']] }
  ];
  function armaIdeas(nivel) {
    var lista = IDEAS.filter(function (c) { return c.nivel <= nivel; });
    var c = azar(lista);
    var pasos = [c.por], tail = cola(pasos);
    var otras = c.mal.map(function (m) { return { val: vTxt(m[0]), err: m[1] + tail }; });
    return armar(c.enun, vTxt(c.bien), { otras: otras }, {
      ask: c.ask, texto: true, pasos: pasos,
      datos: { tipo: 'concepto', id: c.id, claves: ['texto:' + c.id] }
    }, nivel);
  }

  M.GENERADORES['alf-opera'] = sinRepetir(armaOpera);
  M.GENERADORES['alf-dominio'] = sinRepetir(armaDominio);
  M.GENERADORES['alf-compon'] = sinRepetir(armaCompon);
  M.GENERADORES['alf-descompon'] = sinRepetir(armaDescompon);
  M.GENERADORES['alf-ideas'] = sinRepetir(armaIdeas);
})();
