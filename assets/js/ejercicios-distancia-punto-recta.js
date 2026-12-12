/*
 * ejercicios-distancia-punto-recta.js — generadores de la semana 34 (Matemáticas): la distancia de un punto a una
 * recta, para la práctica sin fin y el reto. La fórmula, d = |Ax₁ + By₁ + C| / √(A² + B²), con la recta en la forma
 * general; la distancia entre dos paralelas; la altura y el área de un triángulo, y el radio y la ecuación de la
 * circunferencia con centro dado y tangente a una recta.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Todo sale sin
 * calculadora: A y B salen de una terna pitagórica (3 y 4, 5 y 12, 6 y 8, 8 y 15), así que √(A² + B²) es exacta, o la
 * recta es horizontal o vertical; en el nivel 3, también A y B como 1 y 1, 1 y 2 o 1 y 3, con √2, √5 o √10 abajo, y el
 * resultado racionalizado (4/√2 = 4√2/2 = 2√2), como en Las razones trigonométricas. Cada recta se pregunta con A, B y
 * C enteros, sin factor común y A positiva (si A = 0, B positiva), como en La recta. Los puntos, P(x, y); los vértices
 * del triángulo, R, S y T (A, B y C ya son de la recta); el centro de la circunferencia va sin letra.
 *
 *   dpr-distancia  de un punto a una recta, dada en la forma general o como Ax + By = k (todos los niveles), como
 *                  y = mx + b (niveles 2 y 3) o By = … (nivel 3), y horizontal o vertical (niveles 1 y 2). Nivel 1:
 *                  resultados enteros; nivel 2: también fracciones; nivel 3: también con √2, √5 o √10.
 *   dpr-paralelas  la distancia entre dos paralelas: con la misma A y la misma B (nivel 1, también dos horizontales
 *                  o dos verticales); en los niveles 2 y 3, una de ellas multiplicada por 2 o por 3 (hay que igualar
 *                  A y B antes del atajo) o escrita de otra forma.
 *   dpr-altura     la altura de un triángulo desde T (la distancia de T a la recta del lado RS) y su área, base por
 *                  altura entre 2. Nivel 1: con la recta de RS (y su largo) ya dada; niveles 2 y 3: sólo los vértices.
 *   dpr-tangente   el radio de la circunferencia con centro dado y tangente a una recta, y su ecuación en la forma
 *                  ordinaria, como en La circunferencia (con r² entero).
 *   dpr-ideas      de concepto, con pocas versiones (no cuenta para el mínimo de variedad): por qué se mide en
 *                  perpendicular, qué quiere decir que la distancia sea 0, por qué el valor absoluto, el radio de la
 *                  tangente y la altura de un triángulo (nivel 1); y además por qué C no va abajo, qué va abajo, cuánto
 *                  vale C o B, cuándo sirve el atajo de las paralelas y cuál punto está sobre la recta (niveles 2 y 3).
 *
 * Los errores, todos reales: olvidar el valor absoluto (una distancia negativa); meter C abajo; no pasar la recta a la
 * forma general y dejar C con el signo cambiado; B sin su signo; al quitar la fracción, no multiplicar el número solo;
 * dividir entre A² + B² sin la raíz, o entre A + B; no dividir; olvidar C arriba; el punto al revés; en una recta
 * horizontal o vertical, restar la otra coordenada o sumar; en las paralelas, el atajo sin igualar A y B y sumar las
 * C; en el triángulo, no dividir el área entre 2, la altura sin la raíz, la base sin la raíz, un lado o la base en
 * lugar de la altura; en la circunferencia, no elevar el radio al cuadrado, los signos del centro, el centro al revés y
 * dar r² como radio.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una correcta,
 * y cada falsa es un error real con su explicación; ninguna falsa vale lo mismo que la correcta. Cada val trae { k, h }:
 * la clave para comparar y lo que se ve. meta.datos guarda las claves del ejercicio y sus números. Ninguno repite un
 * ejemplo de la lección (EN_LA_LECCION) ni un ejercicio de la tarea (EN_LA_TAREA). En el nivel 2, el del reto, cada
 * pregunta cabe en el reto: la pregunta y el enunciado juntos, hasta 120 caracteres; cada opción, hasta 45; y los
 * pasos, el «porque», hasta 170 (contadas las fracciones en línea, con sus paréntesis).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NBSP = ' ';     // una cuenta no se parte: ni en sus signos ni en su igual
  var MAS = NBSP + '+' + NBSP;
  var MENOS = NBSP + MIN + NBSP;
  var IGUAL = NBSP + '=' + NBSP;
  // La barra que abre un valor absoluto no se queda sola al final de un renglón: el navegador puede partir después de
  // una «|», y la une a lo que sigue un «word joiner», que no se ve.
  function abs(x) { return '|\u2060' + x + '|'; }
  var POR = NBSP + '·' + NBSP;
  var TEMA = 'La distancia de un punto a una recta';

  /* ---------- Azar ---------- */
  function rint(a, b) { if (a > b) { var t = a; a = b; b = t; } return a + Math.floor(Math.random() * (b - a + 1)); }
  function nz(a, b) { var x; do { x = rint(a, b); } while (x === 0); return x; }
  function azar(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  function coin(p) { return Math.random() < (p === undefined ? 0.5 : p); }
  function signo() { return coin() ? 1 : -1; }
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
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }

  /* ---------- Números exactos: (n/d)·√s ----------
     Una distancia es |N|/√S. Se guarda como { n, d, s }: (n/d)·√s, con s sin cuadrados adentro, la fracción reducida y
     el signo arriba. Así, 15/√25 = 3, 7/√25 = 7/5 y 4/√2 = 2√2 (racionalizada). */
  function raizDe(m) {
    var k = 1, s = m;
    for (var f = 2; f * f <= s; f++) while (s % (f * f) === 0) { s /= f * f; k *= f; }
    return { k: k, s: s };
  }
  function exacto(n, d, s) {
    var r = raizDe(s || 1), g;
    n *= r.k;
    if (d < 0) { n = -n; d = -d; }
    g = mcd(n, d) || 1;
    return { n: n / g || 0, d: d / g, s: r.s };
  }
  // n/√S, racionalizado: con √S = k√s, n/(k√s) = n√s/(ks).
  function entreRaiz(n, S) { var r = raizDe(S); return exacto(n, r.k * r.s, r.s); }
  function por(u, v) { return exacto(u.n * v.n, u.d * v.d, u.s * v.s); }
  function mismo(u, v) { return u.n === v.n && u.d === v.d && u.s === v.s; }
  function esEntero(v) { return v.s === 1 && v.d === 1; }
  // El cuadrado, como fracción: ((n/d)√s)² = n²s/d².
  function alCuadrado(v) { return fraccion(v.n * v.n * v.s, v.d * v.d); }

  /* ---------- Escritura ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : String(n); }
  function cuad(h) { return h + '<sup>2</sup>'; }
  function negritas(s) { return '<b>' + s + '</b>'; }
  function punto(p) { return '(' + num(p[0]) + ',' + NBSP + num(p[1]) + ')'; }
  // La raíz con su techo, que abarca todo lo de adentro; con un exponente adentro, el signo se estira.
  function raiz(h) {
    h = String(h);
    return '<span class="dpr-raiz' + (h.indexOf('<sup>') >= 0 ? ' dpr-raiz--alta' : '') + '"><span class="dpr-raiz__signo">√</span>' +
      '<span class="dpr-raiz__dentro">' + h + '</span></span>';
  }
  // Una fracción apilada. dpr-p marca lo que en línea va entre paréntesis (el porqué del reto en la tele).
  function fr(n, d, pn, pd) {
    return '<span class="fr"><span class="fr__n' + (pn ? ' dpr-p' : '') + '">' + n + '</span>' +
      '<span class="fr__d' + (pd ? ' dpr-p' : '') + '">' + d + '</span></span>';
  }
  function fraccion(n, d) {
    var g = mcd(n, d) || 1;
    n /= g; d /= g;
    if (d < 0) { n = -n; d = -d; }
    return { n: n || 0, d: d };
  }
  function verQ(q) { return q.d === 1 ? num(q.n) : (q.n < 0 ? MIN : '') + fr(String(Math.abs(q.n)), String(q.d)); }
  function verV(v) {
    var a = Math.abs(v.n), sg = v.n < 0 ? MIN : '';
    var arriba = v.s === 1 ? String(a) : (a === 1 ? '' : a) + raiz(v.s);
    return sg + (v.d === 1 ? arriba : fr(arriba, String(v.d)));
  }
  function valV(v) { return { k: 'v:' + v.n + '/' + v.d + 'r' + v.s, h: verV(v) }; }
  function valT(h) { return { k: 't:' + String(h).replace(/<[^>]+>/g, '').replace(/[\s ]+/g, ''), h: h }; }
  // Una suma de términos { c, v }: «3x − 4y + 4». Sin los ceros; sin términos, «0».
  function suma(lista) {
    var s = '';
    lista.forEach(function (t) {
      if (!t.c) return;
      var a = Math.abs(t.c), cuerpo = (t.v && a === 1 ? '' : String(a)) + (t.v || '');
      s += s ? (t.c < 0 ? MENOS : MAS) + cuerpo : (t.c < 0 ? MIN : '') + cuerpo;
    });
    return s || '0';
  }

  /* ---------- Rectas ----------
     Una recta es { A, B, C }: Ax + By + C = 0, con A, B y C enteros, sin factor común y A positiva (si A = 0, B
     positiva). Se pregunta en una de cinco formas: 'general' (3x − 4y + 4 = 0), 'igual' (3x − 4y = −4), 'pendiente'
     (y = ¾x + 1), 'despeje' (4y = 3x + 4), 'horizontal' (y = 3) o 'vertical' (x = −2). */
  function recta(A, B, C) {
    var g = mcd(mcd(A, B), C) || 1;
    A /= g; B /= g; C /= g;
    if (A < 0 || (A === 0 && B < 0)) { A = -A; B = -B; C = -C; }
    return { A: A || 0, B: B || 0, C: C || 0 };
  }
  function claveR(r) { return r.A + ',' + r.B + ',' + r.C; }
  function lado(A, B, C) { return suma([{ c: A, v: 'x' }, { c: B, v: 'y' }, { c: C }]); }
  function generalH(r) { return lado(r.A, r.B, r.C) + IGUAL + '0'; }
  // mx, con m entera o fracción: «x», «−2x», «¾x».
  function conX(m) {
    if (m.d === 1) return (m.n === 1 ? '' : m.n === -1 ? MIN : num(m.n)) + 'x';
    return (m.n < 0 ? MIN : '') + fr(String(Math.abs(m.n)), String(m.d)) + 'x';
  }
  function verRecta(r, forma) {
    var sg, m, b;
    switch (forma) {
      case 'igual': return suma([{ c: r.A, v: 'x' }, { c: r.B, v: 'y' }]) + IGUAL + num(-r.C);
      case 'despeje':
        sg = r.B < 0 ? -1 : 1;
        return suma([{ c: Math.abs(r.B), v: 'y' }]) + IGUAL + suma([{ c: -r.A * sg, v: 'x' }, { c: -r.C * sg }]);
      case 'pendiente':
        m = fraccion(-r.A, r.B); b = fraccion(-r.C, r.B);
        return 'y' + IGUAL + conX(m) + (b.n ? (b.n < 0 ? MENOS : MAS) + verQ({ n: Math.abs(b.n), d: b.d }) : '');
      case 'horizontal': return 'y' + IGUAL + verQ(fraccion(-r.C, r.B));
      case 'vertical': return 'x' + IGUAL + verQ(fraccion(-r.C, r.A));
      default: return generalH(r);
    }
  }

  /* ---------- La fórmula, paso por paso ---------- */
  // Sustituir el punto: «3(1) − 4(−2) + 4»; con coeficiente 1, sólo el número: «3 + 2 − 1».
  function sustituye(A, B, C, x, y) {
    var s = '';
    [[A, x], [B, y]].forEach(function (t) {
      var a = t[0], v = t[1];
      if (!a) return;
      var cuerpo = Math.abs(a) === 1 ? (s || a < 0 ? par(v) : num(v)) : Math.abs(a) + '(' + num(v) + ')';
      s += s ? (a < 0 ? MENOS : MAS) + cuerpo : (a < 0 ? MIN : '') + cuerpo;
    });
    if (C) s += (C < 0 ? MENOS : MAS) + Math.abs(C);
    return s;
  }
  // √S y lo que vale: «√25 = 5», «√20 = 2√5», «√5».
  function abajoDe(S) {
    var rs = raizDe(S);
    return raiz(S) + (rs.s === 1 ? IGUAL + rs.k : rs.k > 1 ? IGUAL + rs.k + raiz(rs.s) : '');
  }
  // √S, ya simplificada: «5», «2√5», «√5».
  function denDe(S) { var rs = raizDe(S); return rs.s === 1 ? String(rs.k) : (rs.k === 1 ? '' : rs.k) + raiz(rs.s); }
  // La división y su resultado: «15/5 = 3», «7/5», «4/√2 = 4√2/2 = 2√2», «23/(2√5) = 23√5/10». El resultado, en
  // negritas.
  function cadena(n, S) {
    var rs = raizDe(S), v = entreRaiz(n, S), res = negritas(verV(v));
    if (rs.s === 1) {
      var cuenta = fr(String(n), String(rs.k));
      return v.d === rs.k && v.n === n ? negritas(cuenta) : cuenta + IGUAL + res;
    }
    var h = fr(String(n), denDe(S), false, rs.k > 1), conR = fr((n === 1 ? '' : n) + raiz(rs.s), String(rs.k * rs.s));
    return h + IGUAL + (conR === verV(v) ? res : conR + IGUAL + res);
  }
  // La distancia del punto (x, y) a Ax + By + C = 0 (A y B, ninguna 0), con la fórmula: el valor y los pasos.
  function formula(A, B, C, x, y, letra) {
    var N = A * x + B * y + C, S = A * A + B * B, rs = raizDe(S);
    var sust = sustituye(A, B, C, x, y), prod = suma([{ c: A * x }, { c: B * y }, { c: C }]);
    var arriba = abs(sust);
    if (prod !== sust) arriba += IGUAL + abs(prod);
    if (N < 0 && prod !== num(N)) arriba += IGUAL + abs(num(N));
    arriba += IGUAL + Math.abs(N);
    var abajo = raiz(cuad(par(A)) + MAS + cuad(par(B))) + IGUAL + abajoDe(S);
    return {
      N: N, S: S, v: entreRaiz(Math.abs(N), S), sust: sust,
      den: denDe(S), denP: rs.k > 1 && rs.s > 1,
      pasos: ['Arriba, ' + arriba + '.', 'Abajo, ' + abajo + '.', 'Así, ' + letra + IGUAL + cadena(Math.abs(N), S) + '.']
    };
  }
  // Con una recta horizontal (y = k) o vertical (x = k): la distancia es lo que cambia la otra coordenada.
  function enEje(r, p, letra) {
    var hor = r.A === 0, k = hor ? -r.C / r.B : -r.C / r.A, c = hor ? p[1] : p[0], N = c - k;
    return {
      hor: hor, k: k, c: c, N: N, v: exacto(Math.abs(N), 1, 1),
      resta: abs(num(c) + MENOS + par(k)) + IGUAL + Math.abs(N),
      pasos: [
        'La recta ' + verRecta(r, hor ? 'horizontal' : 'vertical') + ' es ' +
          (hor ? 'horizontal: se mide en vertical.' : 'vertical: se mide en horizontal.'),
        'Así, ' + letra + IGUAL + abs(num(c) + MENOS + par(k)) + IGUAL + negritas(String(Math.abs(N))) + '.'
      ]
    };
  }

  /* ---------- Las claves: lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve matematicas/distancia-punto-recta.html. Las escenas: P(−2, −1) y
     3x + 4y − 15 = 0 (d = 5, el pie Q(1, 3)) y la circunferencia (x + 2)² + (y + 1)² = 25, tangente ahí; la fórmula,
     P(−2, 3) y 4x − 3y + 2 = 0 (d = 3), con el error del valor absoluto (−15/5 = −3) y el de abajo (√29, 25); la
     racionalización, (3, 2) y x + y − 1 = 0 (d = 4/√2 = 2√2); la forma general, 3x + 4y = 10 (C = −10) con P(2, −4)
     (d = 4), (2, 1) (d = 0) y (5, 5) (d = 5, y no 9); B con su signo, 2x − y + 5 = 0 con P(1, 2) (d = √5); las
     paralelas, 4x + 3y − 6 = 0 y 4x + 3y + 9 = 0 (d = 3, también con el punto (0, 2)) y el atajo, 3x − 4y + 2 = 0 y
     6x − 8y − 1 = 0 (d = 1/2, también con el punto (2, 2)); el puente, 5x + 12y − 26 = 0 y el origen (d = 2); la
     comparación, P(2, 3) y 4x − 3y + 11 = 0 (d = 2); el ejemplo 1, P(1, −2) y y = ¾x + 1 (3x − 4y + 4 = 0, d = 3); y el
     ejemplo 2, el triángulo R(−2, −3), S(4, 5) y T(−5, 3) (RS = 10, la recta 4x − 3y − 1 = 0, la altura 6, el área 30).
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-distancia-punto-recta.html). Nace vacía.
     Cómo se arma la clave (las dos listas usan la misma). Sale de los datos tal como se preguntan, no del resultado:
     la recta, en la forma general canónica (A, B y C enteros, sin factor común y A positiva; si A = 0, B positiva),
     escrita «A,B,C»; un punto, «x,y»; todo sin espacios y con el guion de teclado como signo menos. Así, la misma recta
     escrita de otra forma da la misma clave: y = ¾x + 1, 4y = 3x + 4 y 3x − 4y + 4 = 0 son las tres '3,-4,4'.
       'd|A,B,C|x,y'      la distancia del punto (x, y) a la recta: P(1, −2) y y = ¾x + 1 → 'd|3,-4,4|1,-2'. La llevan
                          también el radio y la ecuación de la tangente (el centro es el punto) y la altura (el vértice
                          y la recta del lado de enfrente): poner ésta quita todo lo que use esa cuenta.
       'r|A,B,C|h,k'      el radio de la circunferencia con centro (h, k) tangente a la recta.
       'c|A,B,C|h,k'      la ecuación de esa circunferencia.
       'p|A,B,C|A,B,C'    la distancia entre dos paralelas, cada una canónica y las dos en orden alfabético de su
                          texto: 6x − 8y − 1 = 0 y 3x − 4y + 2 = 0 → 'p|3,-4,2|6,-8,-1'.
       't|x,y;x,y;x,y'    cualquier pregunta sobre un triángulo: sus vértices, ordenados por x y luego por y.
                          R(−2, −3), S(4, 5) y T(−5, 3) → 't|-5,3;-2,-3;4,5'.
       'h|…|x,y'          la altura desde el vértice (x, y): 'h|-5,3;-2,-3;4,5|-5,3'.
       'a|…'              el área: 'a|-5,3;-2,-3;4,5'.
       'texto:…'          las preguntas de concepto de dpr-ideas: 'texto:perpendicular', 'texto:cero',
                          'texto:absoluto', 'texto:radio', 'texto:altura', 'texto:atajo' y 'texto:porque-c' (sin
                          números); y, con su recta, 'texto:abajo:A,B,C' (qué va abajo), 'texto:c:A,B,C' (cuánto vale
                          C), 'texto:b:A,B,C' (cuánto vale B) y 'texto:sobre:A,B,C' (cuál punto está sobre ella).
     Un ejercicio lleva todas sus claves: basta que una esté en la lista para que no salga. Para armarlas desde fuera:
     M.distanciaPuntoRecta.clave.distancia(3, -4, 4, 1, -2) da 'd|3,-4,4|1,-2' (A, B y C de cualquier forma general de
     la recta, aunque no sea la canónica: 6, −8 y 8 dan lo mismo), y hay clave.radio, clave.circunferencia,
     clave.paralelas(A1, B1, C1, A2, B2, C2), clave.triangulo([[x, y], [x, y], [x, y]]), clave.altura(vértices, [x, y])
     y clave.area(vértices). */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // las escenas: el camino más corto y la tangente
    'd|3,4,-15|-2,-1', 'r|3,4,-15|-2,-1', 'c|3,4,-15|-2,-1',
    // la fórmula, con sus cuidados del valor absoluto y de lo que va abajo
    'd|4,-3,2|-2,3', 'texto:abajo:4,-3,2',
    // la racionalización
    'd|1,1,-1|3,2',
    // la forma general, d = 0 y el cuidado de C
    'd|3,4,-10|2,-4', 'd|3,4,-10|2,1', 'd|3,4,-10|5,5', 'texto:c:3,4,-10', 'texto:sobre:3,4,-10',
    // B con su signo
    'd|2,-1,5|1,2', 'texto:b:2,-1,5',
    // las paralelas y el atajo
    'p|4,3,-6|4,3,9', 'd|4,3,9|0,2', 'p|3,-4,2|6,-8,-1', 'd|6,-8,-1|2,2',
    // el puente y la comparación
    'd|5,12,-26|0,0', 'd|4,-3,11|2,3',
    // ejemplo 1 y ejemplo 2
    'd|3,-4,4|1,-2',
    't|-5,3;-2,-3;4,5', 'h|-5,3;-2,-3;4,5|-5,3', 'a|-5,3;-2,-3;4,5', 'd|4,-3,-1|-5,3'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-distancia-punto-recta.html): sus claves
    'a|-1,3;3,9;8,-3', 'a|-1,5;5,-8;9,-5', 'a|-3,-4;7,-6;9,1', 'a|-4,-4;-1,-8;8,2', 'a|-5,2;3,8;4,6',
    'a|-5,4;0,-8;4,-2', 'a|-7,-8;0,-5;1,-8', 'a|-8,-1;-4,-9;-1,-5', 'a|-8,-5;-7,-1;1,-7', 'a|-8,7;-1,8;0,1',
    'a|-9,-7;-6,0;-2,-4', 'a|1,7;6,0;9,3', 'a|1,9;5,7;7,1', 'a|2,-6;2,-2;8,-5', 'a|3,-8;7,-6;9,0', 'c|0,1,-5|-1,-4',
    'c|1,0,4|3,9', 'c|1,1,-24|5,7', 'c|12,-5,-44|4,6', 'c|15,8,43|-2,-8', 'c|2,1,42|-9,-4', 'c|2,1,5|-1,7',
    'c|3,-4,-40|9,-2', 'c|3,1,5|4,3', 'c|3,4,-17|-3,9', 'c|3,4,15|-8,6', 'c|3,4,17|-7,-9', 'c|3,4,45|0,0',
    'c|4,-3,8|6,-6', 'c|4,3,-13|6,8', 'c|4,3,-7|5,-1', 'c|4,3,12|7,-5', 'c|5,12,-41|8,-1', 'c|5,12,39|-7,4',
    'c|8,15,30|-8,0', 'd|0,1,-2|6,0', 'd|0,1,-5|-1,-4', 'd|0,1,0|-7,-6', 'd|0,1,2|3,-6', 'd|0,1,7|7,3',
    'd|0,1,8|0,-5', 'd|1,-1,-23|9,0', 'd|1,-1,-6|1,7', 'd|1,-2,-11|8,3', 'd|1,0,-2|8,-5', 'd|1,0,-3|-1,-4',
    'd|1,0,-9|6,-4', 'd|1,0,4|3,9', 'd|1,0,5|-8,-5', 'd|1,1,-10|-4,9', 'd|1,1,-12|7,-7', 'd|1,1,-24|5,7',
    'd|1,1,6|-9,-7', 'd|1,2,40|-6,-7', 'd|12,-5,-32|3,-7', 'd|12,-5,-44|4,6', 'd|12,-5,50|-1,5', 'd|12,5,-7|2,-6',
    'd|12,5,-81|-1,3', 'd|12,5,40|4,-2', 'd|15,-8,27|-4,-2', 'd|15,8,-9|5,-8', 'd|15,8,43|-2,-8', 'd|2,-1,14|-3,-8',
    'd|2,1,-14|-5,2', 'd|2,1,42|-9,-4', 'd|2,1,5|-1,7', 'd|2,2,39|-8,-8', 'd|3,-4,-14|6,6', 'd|3,-4,-17|-3,-4',
    'd|3,-4,-39|8,0', 'd|3,-4,-40|9,-2', 'd|3,-4,-44|9,-3', 'd|3,-4,-47|-1,5', 'd|3,-4,44|0,1', 'd|3,-6,31|-8,0',
    'd|3,1,-15|2,8', 'd|3,1,17|1,0', 'd|3,1,5|4,3', 'd|3,3,-2|-9,8', 'd|3,4,-12|-3,4', 'd|3,4,-17|-3,9',
    'd|3,4,-4|-1,8', 'd|3,4,11|-9,-3', 'd|3,4,15|-8,6', 'd|3,4,17|-7,-9', 'd|3,4,23|-9,-4', 'd|3,4,25|-8,-5',
    'd|3,4,45|0,0', 'd|4,-3,-11|-8,-1', 'd|4,-3,-26|8,8', 'd|4,-3,-27|-1,3', 'd|4,-3,-31|4,0', 'd|4,-3,-36|7,-6',
    'd|4,-3,-8|-4,-8', 'd|4,-3,15|-3,-2', 'd|4,-3,18|-4,-6', 'd|4,-3,23|-1,8', 'd|4,-3,30|-8,6', 'd|4,-3,40|-4,8',
    'd|4,-3,8|6,-6', 'd|4,2,29|-5,-5', 'd|4,3,-13|6,8', 'd|4,3,-22|1,-1', 'd|4,3,-26|8,-1', 'd|4,3,-31|5,7',
    'd|4,3,-43|0,6', 'd|4,3,-7|5,-1', 'd|4,3,12|7,-5', 'd|4,3,28|8,2', 'd|4,3,5|-2,-4', 'd|5,-12,-15|-9,-3',
    'd|5,-12,-33|7,-6', 'd|5,-12,30|-3,-2', 'd|5,-12,40|1,-1', 'd|5,12,-13|-1,-5', 'd|5,12,-33|-8,5',
    'd|5,12,-41|8,-1', 'd|5,12,39|-7,4', 'd|5,12,5|9,-2', 'd|8,-15,15|4,2', 'd|8,15,30|-8,0', 'd|8,6,19|-1,-6',
    'h|-1,3;3,9;8,-3|-1,3', 'h|-1,5;5,-8;9,-5|-1,5', 'h|-3,-4;7,-6;9,1|7,-6', 'h|-4,-4;-1,-8;8,2|8,2',
    'h|-5,2;3,8;4,6|-5,2', 'h|-5,4;0,-8;4,-2|4,-2', 'h|-7,-8;0,-5;1,-8|0,-5', 'h|-8,-1;-4,-9;-1,-5|-8,-1',
    'h|-8,-5;-7,-1;1,-7|-8,-5', 'h|-8,7;-1,8;0,1|-1,8', 'h|-9,-7;-6,0;-2,-4|-9,-7', 'h|1,7;6,0;9,3|1,7',
    'h|1,9;5,7;7,1|5,7', 'h|2,-6;2,-2;8,-5|8,-5', 'h|3,-8;7,-6;9,0|7,-6', 'p|0,1,-1|0,1,3', 'p|1,0,-4|1,0,2',
    'p|1,1,-6|1,1,8', 'p|1,2,-14|2,4,-25', 'p|10,24,23|5,12,-8', 'p|12,5,-21|12,5,5', 'p|12,5,25|24,10,-1',
    'p|15,-8,19|15,-8,36', 'p|3,-4,-20|3,-4,10', 'p|3,-4,-22|3,-4,-32', 'p|3,-4,-2|9,-12,-19', 'p|3,4,-1|3,4,24',
    'p|3,4,-24|3,4,4', 'p|4,-3,-2|4,-3,-32', 'p|4,-3,-3|8,-6,15', 'p|4,-3,-4|8,-6,-23', 'p|8,6,-35|8,6,1',
    'r|0,1,-5|-1,-4', 'r|1,0,4|3,9', 'r|1,1,-24|5,7', 'r|12,-5,-44|4,6', 'r|15,8,43|-2,-8', 'r|2,1,42|-9,-4',
    'r|2,1,5|-1,7', 'r|3,-4,-40|9,-2', 'r|3,1,5|4,3', 'r|3,4,-17|-3,9', 'r|3,4,15|-8,6', 'r|3,4,17|-7,-9',
    'r|3,4,45|0,0', 'r|4,-3,8|6,-6', 'r|4,3,-13|6,8', 'r|4,3,-7|5,-1', 'r|4,3,12|7,-5', 'r|5,12,-41|8,-1',
    'r|5,12,39|-7,4', 'r|8,15,30|-8,0', 't|-1,3;3,9;8,-3', 't|-1,5;5,-8;9,-5', 't|-3,-4;7,-6;9,1',
    't|-4,-4;-1,-8;8,2', 't|-5,2;3,8;4,6', 't|-5,4;0,-8;4,-2', 't|-7,-8;0,-5;1,-8', 't|-8,-1;-4,-9;-1,-5',
    't|-8,-5;-7,-1;1,-7', 't|-8,7;-1,8;0,1', 't|-9,-7;-6,0;-2,-4', 't|1,7;6,0;9,3', 't|1,9;5,7;7,1',
    't|2,-6;2,-2;8,-5', 't|3,-8;7,-6;9,0'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }
  function claveP(p) { return p[0] + ',' + p[1]; }
  function claveD(r, p) { return 'd|' + claveR(r) + '|' + claveP(p); }
  function claveTri(ps) {
    return ps.slice().sort(function (u, v) { return u[0] - v[0] || u[1] - v[1]; }).map(claveP).join(';');
  }
  function claveParalelas(r1, r2) { return 'p|' + [claveR(r1), claveR(r2)].sort().join('|'); }

  /* ---------- Ensamble ---------- */
  // Una opción se lee de cabeza: ningún número pasa del límite de su nivel (los exponentes no cuentan).
  var LIMITE = { 1: 40, 2: 60, 3: 80 };
  function legible(h, nivel) {
    var n = String(h).replace(/<sup>[^<]*<\/sup>/g, ' ').replace(/<[^>]+>/g, ' ').match(/\d+/g) || [];
    for (var i = 0; i < n.length; i++) if (+n[i] > LIMITE[nivel]) return false;
    return true;
  }
  // Lo que ocupa en el reto: el texto, con cada fracción en línea (su raya y los paréntesis que lleva).
  function largo(h) {
    var s = String(h);
    return s.replace(/<[^>]+>/g, '').replace(/\u2060/g, '').length + (s.match(/class="fr"/g) || []).length + 2 * (s.match(/dpr-p/g) || []).length;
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
      return { val: c.val, ok: false, err: c.err };
    }));
    meta.tema = TEMA;
    meta.pasos = meta.pasos.filter(Boolean);
    return { enunciado: enunciado, correcta: correcta, opciones: barajar(opciones), meta: meta };
  }
  function cabe(e) {
    if (largo(e.meta.ask) + 1 + largo(e.enunciado) > 120) return false;
    for (var i = 0; i < e.opciones.length; i++) if (largo(e.opciones[i].val.h) > 45) return false;
    return largo(e.meta.pasos.join(' ')) <= 170;
  }
  // Reintenta hasta tener cuatro opciones y un ejercicio que no esté resuelto en la lección ni en la tarea; en el
  // nivel 2, el del reto, que quepa en él. Si la lección y la tarea llegaran a tapar todas las versiones (sólo podría
  // pasar con las de concepto), repite una antes que dejar la práctica sin ejercicio.
  function sinRepetir(arma) {
    return function (nivel) {
      nivel = nivel === 2 || nivel === 3 ? nivel : 1;
      var e = null, ultimo = null, cualquiera = null;
      for (var i = 0; i < 800; i++) {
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

  /* ---------- Los números de cada nivel ---------- */
  // A y B: de una terna (√(A² + B²) exacta), horizontal o vertical ('eje') o, en el nivel 3, con √2, √5 o √10.
  var FAMILIAS = {
    '5': [[3, 4], [4, 3]], '13': [[5, 12], [12, 5]], '10': [[6, 8], [8, 6]], '17': [[8, 15], [15, 8]],
    'irr': [[1, 1], [1, 2], [2, 1], [1, 3], [3, 1]]
  };
  var PESOS = {
    1: [['5', 4], ['eje', 1]],
    2: [['5', 5], ['13', 2], ['10', 2], ['eje', 1]],
    3: [['5', 3], ['13', 1], ['10', 1], ['17', 1], ['irr', 5]]
  };
  function parAB(nivel, sinEje) {
    var fam = sorteo(PESOS[nivel].filter(function (p) { return !sinEje || p[0] !== 'eje'; }));
    if (fam === 'eje') return coin() ? { A: 0, B: 1, fam: fam } : { A: 1, B: 0, fam: fam };
    var ab = azar(FAMILIAS[fam]);
    return { A: ab[0], B: signo() * ab[1], fam: fam };
  }
  var RANGO = { 1: 6, 2: 7, 3: 8 };       // las coordenadas del punto
  var CMAX = { 1: 30, 2: 40, 3: 60 };     // el número solo de la recta
  var NMAX = { 1: 30, 2: 60, 3: 85 };     // lo de arriba, Ax₁ + By₁ + C
  var PROD = { 1: 30, 2: 60, 3: 90 };     // cada producto, Ax₁ y By₁
  // Las C con las que √(A² + B² + C²) se simplifica de cabeza: para el error de meter C abajo.
  var AMIGAS = { 25: [5, 10, 12, 15], 169: [13], 100: [5], 2: [4], 5: [2] };
  function radicandoAmable(s) { return s === 1 || s === 2 || s === 5 || s === 10; }
  // La forma en que se pregunta la recta: se elige antes de los números (para que todas salgan seguido) y luego se
  // revisa que se pueda: «Ax + By = k» pide C ≠ 0; en el nivel 2, y = mx + b pide b entera.
  var FORMAS = {
    1: [['general', 5], ['igual', 4]],
    2: [['general', 4], ['igual', 3], ['pendiente', 3]],
    3: [['general', 3], ['igual', 2], ['pendiente', 3], ['despeje', 2]]
  };
  function formaValida(r, forma, nivel) {
    if (forma === 'igual') return !!r.C;
    if (forma === 'pendiente') return !!(r.A && r.B) && (nivel === 3 || r.C % r.B === 0);
    if (forma === 'despeje') return !!r.A && Math.abs(r.B) > 1;
    return true;
  }
  // C para el punto p y la recta Ax + By + C = 0, en la forma elegida. modo 'entero': la distancia sale entera
  // (arriba, un múltiplo de √(A² + B²)); 'multiplo': arriba, un múltiplo de A² + B² (con √2, √5 o √10, r² entero);
  // 'libre': cualquiera (a veces una de las AMIGAS). null si ninguna sirve.
  function elegirC(ab, p, nivel, forma, modo, tmax) {
    var A = ab.A, B = ab.B, S = A * A + B * B, lista = [], tope;
    if (modo === 'libre') {
      tope = Math.floor(CMAX[nivel] / Math.abs(B || 1));
      lista.push(forma === 'pendiente' && nivel === 2 ? B * nz(-tope, tope)
        : coin(0.3) && AMIGAS[S] ? signo() * azar(AMIGAS[S]) : nz(-CMAX[nivel], CMAX[nivel]));
    } else {
      var paso = modo === 'entero' ? raizDe(S).k : S;
      for (var t = 1; t <= tmax; t++) lista.push(paso * t - A * p[0] - B * p[1], -paso * t - A * p[0] - B * p[1]);
    }
    lista = lista.filter(function (C) {
      return C && Math.abs(C) <= CMAX[nivel] && (ab.fam !== '10' || C % 2) && formaValida({ A: A, B: B, C: C }, forma, nivel);
    });
    return lista.length ? azar(lista) : null;
  }
  // Una forma que se pueda, al azar (para la segunda de las paralelas).
  function formaDe(r, nivel) {
    var pesos = [['general', 5], ['igual', r.C ? (nivel === 1 ? 4 : 3) : 0]];
    if (nivel >= 2 && r.A && r.B && (nivel === 3 || r.C % r.B === 0)) pesos.push(['pendiente', nivel === 2 ? 2 : 3]);
    if (nivel === 3 && Math.abs(r.B) > 1 && r.A) pesos.push(['despeje', 2]);
    return sorteo(pesos.filter(function (p) { return p[1] > 0; }));
  }

  /* ---------- Los errores de la fórmula ----------
     c: { A, B, C, x, y, forma, letra, pasos }. Cada error es la cuenta que de verdad sale al cometerlo. */
  function errores(c) {
    var A = c.A, B = c.B, C = c.C, x = c.x, y = c.y, S = A * A + B * B, N = A * x + B * y + C, rs = raizDe(S);
    var t = cola(c.pasos), g = { fijas: [], otras: [], respaldo: [] }, abajo = abajoDe(S);
    var cosa = c.letra === 'r' ? 'un radio nunca es negativo' : c.letra === 'h' ? 'una altura nunca es negativa' : 'una distancia nunca es negativa';
    function dv(n) { return valV(entreRaiz(n, S)); }
    if (N < 0) g.otras.push({ val: dv(N), err: 'Falta el valor absoluto: ' + cosa + '.' + t });
    g.otras.push({ val: valV(exacto(Math.abs(N), S, 1)), err: 'Abajo va la raíz: ' + abajo + ', no ' + S + '.' + t });
    g.respaldo.push({ val: valV(exacto(Math.abs(N), Math.abs(A) + Math.abs(B), 1)), err: 'Abajo, A y B van al cuadrado y con raíz: ' + abajo + ', no ' + (Math.abs(A) + Math.abs(B)) + '.' + t });
    var T = S + C * C;
    if (C && radicandoAmable(raizDe(T).s)) g.otras.push({ val: valV(entreRaiz(Math.abs(N), T)), err: 'C no va abajo: abajo van sólo A y B.' + t });
    if (c.forma !== 'general' && C) {
      var N2 = A * x + B * y - C;
      if (N2) g.fijas.push({ val: dv(Math.abs(N2)), err: 'En la forma general, C es ' + num(C) + ', no ' + num(-C) + ': todo pasa a un lado.' + t });
    }
    if (c.forma === 'pendiente' && Math.abs(B) > 1 && C % B === 0) {
      var N4 = A * x + B * y + C / Math.abs(B), b = -C / B;
      if (N4) g.fijas.push({ val: dv(Math.abs(N4)), err: 'Al multiplicar por ' + Math.abs(B) + ' para quitar la fracción, el ' + num(b) + ' también se multiplica.' + t });
    }
    if (B < 0 && y) {
      var N3 = A * x - B * y + C;
      if (N3) g.otras.push({ val: dv(Math.abs(N3)), err: 'B va con su signo: es ' + num(B) + ', no ' + num(-B) + '.' + t });
    }
    if (x !== y) {
      var N5 = A * y + B * x + C;
      if (N5) g.otras.push({ val: dv(Math.abs(N5)), err: 'A va con la x del punto y B con la y, no al revés.' + t });
    }
    g.respaldo.push({ val: valV(exacto(Math.abs(N), 1, 1)), err: 'Falta dividir entre ' + abajo + '.' + t });
    var N6 = A * x + B * y;
    if (N6 && C) g.respaldo.push({ val: dv(Math.abs(N6)), err: 'Arriba va toda la ecuación, también C.' + t });
    return g;
  }
  // Los errores con una recta horizontal o vertical.
  function erroresEje(e, p, letra, pasos) {
    var t = cola(pasos), g = { fijas: [], otras: [], respaldo: [] }, otra = e.hor ? p[0] : p[1];
    var cosa = letra === 'r' ? 'un radio nunca es negativo' : letra === 'h' ? 'una altura nunca es negativa' : 'una distancia nunca es negativa';
    var v1 = e.hor ? 'y' : 'x', v2 = e.hor ? 'x' : 'y';
    if (otra !== e.c) g.otras.push({ val: valV(exacto(Math.abs(otra - e.k), 1, 1)), err: 'La recta es ' + (e.hor ? 'horizontal' : 'vertical') + ': se resta la ' + v1 + ', no la ' + v2 + '.' + t });
    if (e.k) g.otras.push({ val: valV(exacto(Math.abs(e.c + e.k), 1, 1)), err: 'De ' + v1 + IGUAL + num(e.k) + ' sale ' + v1 + MENOS + par(e.k) + IGUAL + '0: el ' + num(e.k) + ' se resta.' + t });
    if (e.N < 0) g.otras.push({ val: valV(exacto(e.N, 1, 1)), err: 'Falta el valor absoluto: ' + cosa + '.' + t });
    g.respaldo.push({ val: valV(exacto(Math.abs(e.c), 1, 1)), err: 'Ésa es la distancia al eje ' + v2 + ', no a la recta.' + t });
    g.respaldo.push({ val: valV(exacto(Math.abs(e.k), 1, 1)), err: 'Ésa es la distancia del origen a la recta.' + t });
    return g;
  }
  function junta(a, b) {
    return { fijas: a.fijas.concat(b.fijas || []), otras: a.otras.concat(b.otras || []), respaldo: a.respaldo.concat(b.respaldo || []) };
  }

  /* ================= dpr-distancia: de un punto a una recta ================= */
  function armaDistancia(nivel) {
    var ab = parAB(nivel), A = ab.A, B = ab.B, Rg = RANGO[nivel];
    var p = [rint(-Rg, Rg), rint(-Rg, Rg)], r, forma, pasos, grupos, v;
    if (ab.fam === 'eje') {
      if (nivel === 3) return null;
      var k = nz(-Rg, Rg);
      r = A === 0 ? recta(0, 1, -k) : recta(1, 0, -k);
      var e = enEje(r, p, 'd');
      if (!e.N) return null;
      forma = e.hor ? 'horizontal' : 'vertical';
      pasos = e.pasos;
      v = e.v;
      grupos = erroresEje(e, p, 'd', pasos);
    } else {
      var S = A * A + B * B, rs = raizDe(S), C, N;
      var entero = nivel === 1 || (ab.fam !== '10' && rs.s === 1 && coin(nivel === 2 ? 0.5 : 0.3));
      if (entero && (rs.s !== 1 || ab.fam === '10')) return null;
      forma = sorteo(FORMAS[nivel]);
      C = elegirC(ab, p, nivel, forma, entero ? 'entero' : 'libre', nivel === 1 ? 6 : 5);
      if (C === null) return null;
      N = A * p[0] + B * p[1] + C;
      if (!N || Math.abs(N) > NMAX[nivel] || Math.abs(A * p[0]) > PROD[nivel] || Math.abs(B * p[1]) > PROD[nivel]) return null;
      r = { A: A, B: B, C: C };
      var f = formula(A, B, C, p[0], p[1], 'd');
      pasos = (forma !== 'general' ? ['En la forma general, ' + generalH(r) + '.'] : []).concat(f.pasos);
      v = f.v;
      grupos = errores({ A: A, B: B, C: C, x: p[0], y: p[1], forma: forma, letra: 'd', pasos: pasos });
    }
    return armar('P' + punto(p) + ' y la recta ' + verRecta(r, forma), valV(v), grupos, {
      ask: 'La distancia del punto a la recta', texto: false, pasos: pasos,
      datos: { subtipo: 'distancia', forma: forma, P: p, recta: r, claves: [claveD(r, p)] }
    }, nivel);
  }

  /* ================= dpr-paralelas: la distancia entre dos paralelas ================= */
  function paralelasEje(nivel) {
    var hor = coin(), a = nz(-8, 8), b = nz(-8, 8);
    if (a === b || Math.abs(a - b) > 12) return null;
    var r1 = hor ? recta(0, 1, -a) : recta(1, 0, -a), r2 = hor ? recta(0, 1, -b) : recta(1, 0, -b);
    var forma = hor ? 'horizontal' : 'vertical', D = a - b;
    var pasos = [
      'Las dos son ' + (hor ? 'horizontales: se mide en vertical.' : 'verticales: se mide en horizontal.'),
      'Así, d' + IGUAL + abs(num(a) + MENOS + par(b)) + IGUAL + negritas(String(Math.abs(D))) + '.'
    ];
    var t = cola(pasos), g = { otras: [], respaldo: [] };
    if (a + b && Math.abs(a + b) !== Math.abs(D)) g.otras.push({ val: valV(exacto(Math.abs(a + b), 1, 1)), err: 'Los dos números se restan, no se suman.' + t });
    if (D < 0) g.otras.push({ val: valV(exacto(D, 1, 1)), err: 'Falta el valor absoluto: una distancia nunca es negativa.' + t });
    g.respaldo.push({ val: valV(exacto(Math.abs(a), 1, 1)), err: 'Ésa es la distancia del eje ' + (hor ? 'x' : 'y') + ' a la primera, no la de las dos rectas.' + t });
    g.respaldo.push({ val: valV(exacto(Math.abs(b), 1, 1)), err: 'Ésa es la distancia del eje ' + (hor ? 'x' : 'y') + ' a la segunda, no la de las dos rectas.' + t });
    return armar(verRecta(r1, forma) + ' y ' + verRecta(r2, forma), valV(exacto(Math.abs(D), 1, 1)), g, {
      ask: 'La distancia entre las paralelas', texto: false, pasos: pasos,
      datos: { subtipo: 'paralelas', rectas: [r1, r2], formas: [forma, forma], claves: [claveParalelas(r1, r2)] }
    }, nivel);
  }
  function armaParalelas(nivel) {
    if ((nivel === 1 && coin(0.2)) || (nivel === 2 && coin(0.08))) return paralelasEje(nivel);
    var ab = parAB(nivel, true), A = ab.A, B = ab.B, S = A * A + B * B, g = mcd(A, B), m = 1;
    if (nivel >= 2 && (ab.fam === '5' || ab.fam === 'irr')) {
      m = sorteo(nivel === 2 ? [[1, 3], [2, 2]] : [[1, 2], [2, 2], [3, 1]]);
    }
    var C1 = nz(-15, 15), C2, Sm = m * m * S, rs = raizDe(Sm);
    if (mcd(g, C1) !== 1) return null;
    var entero = nivel === 1 || (rs.s === 1 && coin(nivel === 2 ? 0.5 : 0.3));
    if (entero) {
      if (rs.s !== 1) return null;
      C2 = m * C1 - signo() * rs.k * rint(1, nivel === 1 ? 6 : 4);
    } else {
      C2 = nz(-CMAX[nivel], CMAX[nivel]);
    }
    if (!C2 || Math.abs(C2) > CMAX[nivel] || mcd(m * g, C2) !== 1 || m * C1 === C2) return null;
    if (Math.abs(m * C1 - C2) > NMAX[nivel]) return null;
    var base = { A: A, B: B, C: C1 }, otra = { A: m * A, B: m * B, C: C2 };
    var baseArriba = coin(), rectas = baseArriba ? [base, otra] : [otra, base];
    var formas = ['general', 'general'];
    if (nivel >= 2 && coin(nivel === 2 ? 0.35 : 0.45)) {
      var cual = coin() ? 0 : 1, fz = formaDe(rectas[cual], nivel);
      formas[cual] = fz;
    }
    // Con la misma A y la misma B: la base, por m. c1 y c2: las C de la primera y de la segunda, ya igualadas.
    var c1 = baseArriba ? m * C1 : C2, c2 = baseArriba ? C2 : m * C1, D = c1 - c2;
    var pasos = [];
    formas.forEach(function (fz, i) {
      if (fz !== 'general') pasos.push((i ? 'La segunda' : 'La primera') + ', en la forma general: ' + generalH(rectas[i]) + '.');
    });
    if (m > 1) pasos.push('Por ' + m + ', con la misma A y B: ' + lado(m * A, m * B, m * C1) + IGUAL + '0.');
    pasos.push('Arriba, ' + abs(num(c1) + MENOS + par(c2)) + IGUAL + Math.abs(D) + '.');
    pasos.push('Abajo, ' + raiz(cuad(par(m * A)) + MAS + cuad(par(m * B))) + IGUAL + abajoDe(Sm) + '.');
    pasos.push('Así, d' + IGUAL + cadena(Math.abs(D), Sm) + '.');
    var t = cola(pasos), gr = { fijas: [], otras: [], respaldo: [] };
    function dv(n, SS) { return valV(entreRaiz(n, SS)); }
    var abajo = abajoDe(Sm);
    if (m > 1) {
      var Dsin = baseArriba ? C1 - C2 : C2 - C1, porque = 'El atajo pide la misma A y la misma B: antes, la ' +
        (baseArriba ? 'primera' : 'segunda') + ' se multiplica por ' + m + '.';
      if (Dsin) {
        gr.fijas.push({ val: dv(Math.abs(Dsin), S), err: porque + t });
        gr.otras.push({ val: dv(Math.abs(Dsin), Sm), err: porque + t });
      }
    }
    if (c1 + c2 && Math.abs(c1 + c2) !== Math.abs(D)) gr.otras.push({ val: dv(Math.abs(c1 + c2), Sm), err: 'Las C se restan, no se suman.' + t });
    gr.otras.push({ val: valV(exacto(Math.abs(D), Sm, 1)), err: 'Abajo va la raíz: ' + abajo + ', no ' + Sm + '.' + t });
    if (D < 0) gr.otras.push({ val: dv(D, Sm), err: 'Falta el valor absoluto: una distancia nunca es negativa.' + t });
    formas.forEach(function (fz, i) {
      if (fz === 'general' || !rectas[i].C) return;
      var esBase = rectas[i] === base, w1 = c1, w2 = c2, malo = esBase ? -m * C1 : -C2;
      if (i === 0) w1 = malo; else w2 = malo;
      var Dw = w1 - w2;
      if (Dw && Math.abs(Dw) !== Math.abs(D)) gr.fijas.push({ val: dv(Math.abs(Dw), Sm), err: 'En la forma general, la C de la ' + (i ? 'segunda' : 'primera') + ' es ' + num(rectas[i].C) + ', no ' + num(-rectas[i].C) + '.' + t });
    });
    gr.respaldo.push({ val: valV(exacto(Math.abs(D), m * (Math.abs(A) + Math.abs(B)), 1)), err: 'Abajo, A y B van al cuadrado y con raíz: ' + abajo + '.' + t });
    gr.respaldo.push({ val: valV(exacto(Math.abs(D), 1, 1)), err: 'Falta dividir entre ' + abajo + '.' + t });
    var r1 = recta(rectas[0].A, rectas[0].B, rectas[0].C), r2 = recta(rectas[1].A, rectas[1].B, rectas[1].C);
    return armar(verRecta(rectas[0], formas[0]) + ' y ' + verRecta(rectas[1], formas[1]), valV(entreRaiz(Math.abs(D), Sm)), gr, {
      ask: 'La distancia entre las paralelas', texto: false, pasos: pasos,
      datos: { subtipo: 'paralelas', rectas: [r1, r2], formas: formas, m: m, claves: [claveParalelas(r1, r2)] }
    }, nivel);
  }

  /* ================= dpr-altura: la altura y el área de un triángulo ================= */
  var LADOS = { '5': [[3, 4], [4, 3]], '13': [[5, 12], [12, 5]], 'irr': [[1, 1], [1, 2], [2, 1], [1, 3], [3, 1]] };
  // R, S y T con coordenadas enteras; RS mide un entero (o, en el nivel 3, un entero por √2, √5 o √10) y el área es un
  // entero. El pie de la altura cae casi siempre dentro del lado RS.
  function triangulo(nivel) {
    var fam = sorteo(nivel === 1 ? [['5', 3], ['eje', 1]] : nivel === 2 ? [['5', 4], ['13', 1]] : [['5', 2], ['13', 1], ['irr', 3]]);
    var ux, uy, k;
    if (fam === 'eje') {
      k = rint(2, 10);
      if (coin()) { ux = signo() * k; uy = 0; } else { ux = 0; uy = signo() * k; }
    } else {
      var pq = azar(LADOS[fam]);
      k = fam === '13' ? 1 : rint(1, fam === 'irr' ? 3 : 2);
      ux = signo() * k * pq[0]; uy = signo() * k * pq[1];
    }
    var R = [rint(-6, 6), rint(-6, 6)], S = [R[0] + ux, R[1] + uy];
    if (Math.abs(S[0]) > 8 || Math.abs(S[1]) > 8) return null;
    // La recta RS: con la dirección (ux, uy), uy·x − ux·y + (ux·R₂ − uy·R₁) = 0.
    var r = recta(uy, -ux, ux * R[1] - uy * R[0]), Sr = r.A * r.A + r.B * r.B, uu = ux * ux + uy * uy;
    // T, entre todos los puntos que sirven: área entera, de 3 al límite del nivel; en los niveles 1 y 2 (y casi
    // siempre en el 3), el pie de la altura dentro de RS; en el nivel 1, la altura entera; sin lados horizontales ni
    // verticales, salvo la base del nivel 1.
    var dentro = nivel < 3 || coin(0.85), cand = [];
    for (var x = -7; x <= 7; x++) for (var y = -7; y <= 7; y++) {
      var cz = ux * (y - R[1]) - uy * (x - R[0]);
      if (!cz || cz % 2 || Math.abs(cz) / 2 > LIMITE[nivel] || Math.abs(cz) / 2 < 3) continue;
      var t = ((x - R[0]) * ux + (y - R[1]) * uy) / uu;
      if (dentro && (t <= 0 || t >= 1)) continue;
      if (nivel === 1 && !esEntero(entreRaiz(Math.abs(r.A * x + r.B * y + r.C), Sr))) continue;
      if (fam !== 'eje' && (x === R[0] || y === R[1] || x === S[0] || y === S[1])) continue;
      cand.push([x, y]);
    }
    if (!cand.length) return null;
    var T = azar(cand), cruz = ux * (T[1] - R[1]) - uy * (T[0] - R[0]);
    var N = r.A * T[0] + r.B * T[1] + r.C;
    var h = entreRaiz(Math.abs(N), Sr), b = exacto(1, 1, uu), area = Math.abs(cruz) / 2;
    return { R: R, S: S, T: T, r: r, N: N, Sr: Sr, h: h, b: b, area: area, cruz: cruz, u: [ux, uy], fam: fam };
  }
  // Un lado del triángulo, si su largo se lee de cabeza: entero o con √2, √5 o √10.
  function ladoLimpio(p, q) {
    var L2 = (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]), v = exacto(1, 1, L2);
    return radicandoAmable(v.s) ? v : null;
  }
  function armaAltura(nivel) {
    var tri = triangulo(nivel);
    if (!tri) return null;
    var pideArea = coin(), r = tri.r, T = tri.T, eje = tri.fam === 'eje';
    var vertices = 'R' + punto(tri.R) + ', S' + punto(tri.S) + ' y T' + punto(tri.T);
    var formaRS = eje ? (r.A === 0 ? 'horizontal' : 'vertical') : 'general';
    var ps = [tri.R, tri.S, tri.T], ct = claveTri(ps);
    var claves = [(pideArea ? 'a|' + ct : 'h|' + ct + '|' + claveP(T)), 't|' + ct, claveD(r, T)];
    var f = eje ? enEje(r, T, 'h') : formula(r.A, r.B, r.C, T[0], T[1], 'h');
    var pasos = [], enunciado, ask, grupos, correcta;
    // RS: la base, con la distancia entre dos puntos.
    var dx = tri.u[0], dy = tri.u[1], b = tri.b;
    var pasoBase = 'La base: RS' + IGUAL + raiz(cuad(par(dx)) + MAS + cuad(par(dy))) +
      (esEntero(b) ? IGUAL + verV(b) : IGUAL + raiz(dx * dx + dy * dy) + (verV(b) !== raiz(dx * dx + dy * dy) ? IGUAL + verV(b) : '')) + '.';
    var pasoRecta = 'La recta RS: ' + generalH(r) + '.';
    if (!pideArea) {
      ask = 'La altura desde T';
      enunciado = nivel === 1 ? 'T' + punto(T) + ' y el lado RS, en la recta ' + verRecta(r, formaRS) : vertices;
      if (nivel > 1) pasos.push(pasoRecta);
      pasos = pasos.concat(f.pasos);
      grupos = eje ? erroresEje(f, T, 'h', pasos) : errores({ A: r.A, B: r.B, C: r.C, x: T[0], y: T[1], forma: 'general', letra: 'h', pasos: pasos });
      var t = cola(pasos), extra = { fijas: [], otras: [], respaldo: [] };
      [['RT', tri.R], ['ST', tri.S]].forEach(function (l) {
        var v = ladoLimpio(T, l[1]);
        if (v && !mismo(v, tri.h) && (nivel > 1 || esEntero(v))) extra.otras.push({ val: valV(v), err: 'Ése es el lado ' + l[0] + '; la altura llega en perpendicular a RS.' + t });
      });
      if (nivel > 1 && !mismo(b, tri.h)) extra.respaldo.push({ val: valV(b), err: 'Ésa es la base RS, no la altura.' + t });
      grupos = junta(grupos, extra);
      correcta = valV(tri.h);
    } else {
      ask = 'El área del triángulo';
      enunciado = nivel === 1
        ? 'La base RS' + IGUAL + verV(b) + ', en la recta ' + verRecta(r, formaRS) + ', y T' + punto(T)
        : vertices;
      if (nivel > 1) pasos.push(pasoBase, pasoRecta);
      var alt = eje ? f.resta : fr(abs(f.sust), f.den, false, f.denP) + IGUAL + cadenaPlana(Math.abs(f.N), f.S);
      pasos.push('La altura: ' + alt + '.');
      pasos.push('Base por altura: ' + verV(b) + POR + verV(tri.h) + IGUAL + Math.abs(tri.cruz) + '; entre 2, ' + negritas(String(tri.area)) + '.');
      var t2 = cola(pasos), ga = { fijas: [], otras: [], respaldo: [] };
      ga.fijas.push({ val: valV(exacto(Math.abs(tri.cruz), 1, 1)), err: 'Falta dividir entre 2: el área es base por altura entre 2.' + t2 });
      if (tri.N < 0 && !eje) ga.otras.push({ val: valV(exacto(-tri.area, 1, 1)), err: 'La altura salió negativa: falta el valor absoluto. Un área nunca es negativa.' + t2 });
      if (!eje && raizDe(f.S).s === 1 && f.S > 1) {
        ga.otras.push({ val: valV(por(b, exacto(Math.abs(tri.N), 2 * f.S, 1))), err: 'En la altura, abajo va la raíz: ' + abajoDe(f.S) + ', no ' + f.S + '.' + t2 });
      }
      if (!eje) ga.otras.push({ val: valV(por(exacto(dx * dx + dy * dy, 2, 1), tri.h)), err: 'La base lleva raíz: RS' + IGUAL + verV(b) + ', no ' + (dx * dx + dy * dy) + '.' + t2 });
      [['RT', tri.R], ['ST', tri.S]].forEach(function (l) {
        var v = ladoLimpio(T, l[1]);
        if (v && !mismo(v, tri.h) && (nivel > 1 || esEntero(v))) ga.otras.push({ val: valV(por(b, exacto(v.n, 2 * v.d, v.s))), err: 'El lado ' + l[0] + ' no es la altura: la altura llega en perpendicular a RS.' + t2 });
      });
      // Una altura mal sacada (los errores de la fórmula, o de la recta horizontal o vertical) da un área mal sacada.
      var malas = eje ? erroresEje(f, T, 'h', pasos) : errores({ A: r.A, B: r.B, C: r.C, x: T[0], y: T[1], forma: 'general', letra: 'h', pasos: pasos });
      malas.fijas.concat(malas.otras).forEach(function (m) {
        var hv = deClave(m.val.k);
        if (!hv || hv.n <= 0 || mismo(hv, tri.h)) return;
        ga.otras.push({ val: valV(por(b, exacto(hv.n, 2 * hv.d, hv.s))), err: 'La altura salió mal. ' + m.err });
      });
      if (tri.area % 2 === 0) ga.respaldo.push({ val: valV(exacto(tri.area / 2, 1, 1)), err: 'Se divide entre 2 una sola vez: base por altura, entre 2.' + t2 });
      grupos = ga;
      correcta = valV(exacto(tri.area, 1, 1));
    }
    return armar(enunciado, correcta, grupos, {
      ask: ask, texto: false, pasos: pasos,
      datos: { subtipo: pideArea ? 'area' : 'altura', R: tri.R, S: tri.S, T: tri.T, rectaRS: r, claves: claves }
    }, nivel);
  }
  // Como cadena(), sin negritas: dentro de un paso que todavía sigue.
  function cadenaPlana(n, S) { return cadena(n, S).replace(/<\/?b>/g, ''); }

  /* ================= dpr-tangente: el radio y la ecuación de la circunferencia tangente ================= */
  function binomio(v, c) { return c === 0 ? cuad(v) : cuad('(' + v + (c > 0 ? MENOS : MAS) + Math.abs(c) + ')'); }
  // La ordinaria, (x − h)² + (y − k)² = lo de la derecha. dpr-ecu: en el reto de la tele, una opción por renglón.
  function ordinaria(h, k, derecha) { return '<span class="dpr-ecu">' + binomio('x', h) + MAS + binomio('y', k) + IGUAL + derecha + '</span>'; }
  function valOrd(h, k, q) { return { k: 'o:' + h + ',' + k + ',' + q.n + '/' + q.d, h: ordinaria(h, k, verQ(q)) }; }
  function armaTangente(nivel) {
    var pideEc = coin(), ab = parAB(nivel), A = ab.A, B = ab.B, Rg = RANGO[nivel] - 1;
    var c = [rint(-Rg, Rg), rint(-Rg, Rg)], r, forma, pasos, rad, grupos, N, S;
    if (ab.fam === 'eje') {
      if (nivel === 3) return null;
      var kk = nz(-Rg - 1, Rg + 1);
      r = A === 0 ? recta(0, 1, -kk) : recta(1, 0, -kk);
      var e = enEje(r, c, 'r');
      if (!e.N) return null;
      forma = e.hor ? 'horizontal' : 'vertical';
      pasos = e.pasos.slice();
      rad = e.v;
      grupos = erroresEje(e, c, 'r', pasos);
      N = e.N; S = 1;
    } else {
      S = A * A + B * B;
      var rs = raizDe(S), C;
      // Con la ecuación, r² entero: r entero (con una terna) o r = t√S (con √2, √5 o √10, arriba un múltiplo de S).
      if (pideEc && ab.fam === '10') return null;
      var entero = nivel === 1 || (pideEc && rs.s === 1) || (rs.s === 1 && ab.fam !== '10' && coin(nivel === 2 ? 0.5 : 0.35));
      if (entero && (rs.s !== 1 || ab.fam === '10')) return null;
      forma = sorteo(FORMAS[nivel]);
      C = elegirC(ab, c, nivel, forma, entero ? 'entero' : pideEc ? 'multiplo' : 'libre', entero ? (nivel === 1 ? 6 : 5) : 3);
      if (C === null) return null;
      N = A * c[0] + B * c[1] + C;
      if (!N || Math.abs(N) > NMAX[nivel] || Math.abs(A * c[0]) > PROD[nivel] || Math.abs(B * c[1]) > PROD[nivel]) return null;
      r = { A: A, B: B, C: C };
      var f = formula(A, B, C, c[0], c[1], 'r');
      pasos = (nivel !== 2 ? ['El radio es la distancia del centro a la recta.'] : [])
        .concat(forma !== 'general' ? ['En la forma general, ' + generalH(r) + '.'] : [])
        .concat(f.pasos);
      rad = f.v;
    }
    var r2 = alCuadrado(rad);
    if (pideEc && (r2.d !== 1 || r2.n > LIMITE[nivel])) return null;
    var enunciado = 'Centro en ' + punto(c) + ' y tangente a ' + verRecta(r, forma);
    var claves = [(pideEc ? 'c|' : 'r|') + claveR(r) + '|' + claveP(c), claveD(r, c)];
    if (!pideEc) {
      if (ab.fam !== 'eje') grupos = errores({ A: A, B: B, C: r.C, x: c[0], y: c[1], forma: forma, letra: 'r', pasos: pasos });
      var t = cola(pasos);
      if (!(r2.n === rad.n && r2.d === rad.d && rad.s === 1)) {
        grupos = junta(grupos, { otras: [{ val: valV(exacto(r2.n, r2.d, 1)), err: 'Ése es r²; el radio es la distancia misma, sin elevar.' + t }] });
      }
      return armar(enunciado, valV(rad), grupos, {
        ask: 'El radio de la circunferencia', texto: false, pasos: pasos,
        datos: { subtipo: 'radio', forma: forma, centro: c, recta: r, claves: claves }
      }, nivel);
    }
    var h = c[0], k = c[1], q2 = r2;
    var conR2 = esEntero(rad) ? cuad(String(rad.n)) + IGUAL + q2.n : cuad('(' + verV(rad) + ')') + IGUAL + q2.n;
    pasos.push('Con r' + '<sup>2</sup>' + IGUAL + conR2 + ': ' + negritas(ordinaria(h, k, num(q2.n))) + '.');
    var t2 = cola(pasos), g = { fijas: [], otras: [], respaldo: [] };
    if (!(rad.s === 1 && rad.d === 1 && rad.n === 1)) {
      g.fijas.push({ val: { k: 'o:' + h + ',' + k + ',r' + rad.n + '/' + rad.d + 'r' + rad.s, h: ordinaria(h, k, verV(rad)) }, err: 'Del lado derecho va r², no r: ' + conR2 + '.' + t2 });
    }
    if (h || k) g.otras.push({ val: valOrd(-h, -k, q2), err: 'Con el centro ' + punto(c) + ', los signos cambian dentro de los paréntesis.' + t2 });
    if (h !== k) g.otras.push({ val: valOrd(k, h, q2), err: 'La x va con la primera coordenada del centro y la y con la segunda.' + t2 });
    if (h && k && Math.abs(h) !== Math.abs(k)) g.respaldo.push({ val: valOrd(-h, k, q2), err: 'Con el centro ' + punto(c) + ', el signo cambia en los dos paréntesis.' + t2 });
    if (ab.fam !== 'eje') {
      var malas = errores({ A: A, B: B, C: r.C, x: c[0], y: c[1], forma: forma, letra: 'r', pasos: pasos });
      // Un radio mal sacado, al cuadrado: sólo los que dan un r² entero o una fracción chica.
      malas.fijas.concat(malas.otras).forEach(function (m) {
        var vv = deClave(m.val.k);
        if (!vv || vv.n < 0) return;
        var q = alCuadrado(vv);
        if (q.n === q2.n && q.d === q2.d) return;
        g.otras.push({ val: valOrd(h, k, q), err: m.err });
      });
    }
    return armar(enunciado, valOrd(h, k, q2), g, {
      ask: 'La ecuación de la circunferencia', texto: false, pasos: pasos,
      datos: { subtipo: 'ecuacion', forma: forma, centro: c, recta: r, claves: claves }
    }, nivel);
  }
  // De la clave de un valor, 'v:n/dRs', al valor.
  function deClave(k) {
    var m = /^v:(-?\d+)\/(\d+)r(\d+)$/.exec(k);
    return m ? { n: +m[1], d: +m[2], s: +m[3] } : null;
  }

  /* ================= dpr-ideas: de concepto ================= */
  function lineaChica() {
    var ab = azar([[3, 4], [4, 3], [1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [5, 12], [2, 3], [3, 2], [1, 4], [4, 1], [2, 5]]);
    var A = ab[0], B = signo() * ab[1], C = nz(-12, 12);
    var r = recta(A, B, C);
    return r.A === A && r.B === B ? r : null;
  }
  var IDEAS = [
    { id: 'perpendicular', nivel: 1, ask: 'Por qué se mide en perpendicular', enun: 'La distancia de un punto a una recta.',
      bien: 'Es el camino más corto',
      por: 'De todos los caminos del punto a la recta, ' + negritas('el más corto llega en perpendicular') + '.',
      mal: [['Cualquier camino mide lo mismo', 'No: el largo cambia; el más corto es el que llega en perpendicular.'],
        ['Para que la recta quede horizontal', 'La recta no se mueve: se mide en perpendicular porque es lo más corto.'],
        ['Para que la distancia salga entera', 'Puede salir con raíz o fracción; se mide así porque es lo más corto.']] },
    { id: 'cero', nivel: 1, ask: 'Qué quiere decir una distancia 0', enun: 'La distancia de P a la recta es 0.',
      bien: 'P está sobre la recta',
      por: 'Si no hay nada que recorrer, ' + negritas('P está sobre la recta') + ': cumple su ecuación.',
      mal: [['P está en el origen', 'El origen es el punto (0, 0); la distancia 0 dice que P está sobre la recta.'],
        ['La recta pasa por el origen', 'Eso depende de C; la distancia 0 dice que P está sobre la recta.'],
        ['P está en el eje x', 'Eso sería y = 0; la distancia 0 dice que P está sobre la recta.']] },
    { id: 'absoluto', nivel: 1, ask: 'Por qué va el valor absoluto', enun: 'Arriba, en la fórmula de la distancia.',
      bien: 'Una distancia nunca es negativa',
      por: 'Ax<sub>1</sub> + By<sub>1</sub> + C puede dar negativo, y ' + negritas('una distancia nunca es negativa') + ': el valor absoluto le quita el signo.',
      mal: [['Para quitar la raíz de abajo', 'La raíz no se quita: el valor absoluto sólo le quita el signo a lo de arriba.'],
        ['Para que salga un número entero', 'El valor absoluto no cambia el tamaño: sólo quita el signo.'],
        ['Porque A y B son positivos', 'B puede ser negativo; el valor absoluto va porque una distancia no es negativa.']] },
    { id: 'radio', nivel: 1, ask: 'El radio de la circunferencia tangente', enun: 'Su centro está dado y toca la recta en un solo punto.',
      bien: 'La distancia del centro a la recta',
      por: 'La circunferencia toca la recta en el pie de la perpendicular: ' + negritas('r es la distancia del centro a la recta') + '.',
      mal: [['La distancia del centro al origen', 'El origen no tiene que ver: r es la distancia del centro a la recta.'],
        ['El número C de la recta', 'C sólo sitúa la recta; r es la distancia del centro a ella.'],
        ['La mitad de la distancia a la recta', 'Ése sería un radio más chico: no llegaría a tocar la recta.']] },
    { id: 'altura', nivel: 1, ask: 'La altura de un triángulo', enun: 'Desde uno de sus vértices.',
      bien: 'La distancia del vértice al lado de enfrente',
      por: 'La altura baja en perpendicular: ' + negritas('es la distancia del vértice a la recta del lado de enfrente') + '.',
      mal: [['Un lado que sale de ese vértice', 'Un lado llega inclinado; la altura llega en perpendicular.'],
        ['La mitad de la base', 'La base es otra cosa: la altura es una distancia en perpendicular.'],
        ['La distancia entre los otros vértices', 'Ésa es la base; la altura va del vértice a la recta de la base.']] },
    { id: 'atajo', nivel: 2, ask: 'Cuándo sirve el atajo de las paralelas', enun: 'Restar las C y dividir entre ' + raiz(cuad('A') + MAS + cuad('B')) + '.',
      bien: 'Con la misma A y la misma B',
      por: 'Las C sólo se comparan con ' + negritas('la misma A y la misma B') + '; si no, primero se multiplica una de las dos.',
      mal: [['Con la misma C', 'Con la misma C serían la misma recta: lo que deben compartir es A y B.'],
        ['Con cualquier par de paralelas', 'Sí, pero primero se igualan A y B: con 3x + 4y y 6x + 8y, se multiplica por 2.'],
        ['Cuando las rectas se cortan', 'Si se cortan, su distancia es 0: el atajo es para paralelas.']] },
    { id: 'porque-c', nivel: 2, ask: 'Por qué C no va abajo', enun: 'En la fórmula de la distancia.',
      bien: 'C mueve la recta, pero no la inclina',
      por: 'Abajo va lo que depende de la inclinación, A y B. ' + negritas('C sólo mueve la recta') + ' y ya cuenta arriba.',
      mal: [['Porque C siempre es negativa', 'C puede ser positiva, negativa o 0.'],
        ['Porque C siempre vale 0', 'C vale 0 sólo si la recta pasa por el origen.'],
        ['Para que la distancia salga entera', 'Puede salir con raíz o fracción; C no va abajo porque no inclina la recta.']] },
    { id: 'abajo', nivel: 2, arma: function () {
      var r = lineaChica();
      if (!r || !r.C) return null;
      var dentro = cuad(par(r.A)) + MAS + cuad(par(r.B)), S = r.A * r.A + r.B * r.B, a = Math.abs(r.A), b = Math.abs(r.B);
      // Cada falsa, con lo que vale: ninguna puede valer lo mismo que √(A² + B²).
      var mal = [[raiz(dentro + MAS + cuad(par(r.C))), Math.sqrt(S + r.C * r.C), 'C no va abajo: abajo van sólo A y B.'],
        [dentro, S, 'Falta la raíz.'],
        [r.B < 0 ? raiz(cuad(a) + MENOS + cuad(b)) : raiz(a + MAS + b), r.B < 0 ? Math.sqrt(Math.abs(a * a - b * b)) * (a >= b ? 1 : NaN) : Math.sqrt(a + b),
          r.B < 0 ? 'B va al cuadrado con su signo: ' + cuad('(' + num(r.B) + ')') + IGUAL + (b * b) + ', que se suma.' : 'A y B van al cuadrado.'],
        [a + MAS + b, a + b, 'A y B van al cuadrado y con raíz, no sumados así nomás.']];
      return {
        ask: 'Lo que va abajo en la fórmula', enun: generalH(r), texto: false,
        bien: valT(raiz(dentro)),
        por: 'Abajo van sólo A y B, al cuadrado y con raíz: ' + negritas(raiz(dentro)) + '.',
        mal: mal.filter(function (m) { return !(Math.abs(m[1] - Math.sqrt(S)) < 1e-9); }).map(function (m) { return [valT(m[0]), m[2]]; }),
        claves: ['texto:abajo:' + claveR(r)]
      };
    } },
    { id: 'c', nivel: 2, arma: function () {
      var r = lineaChica();
      if (!r || !r.C) return null;
      var forma = azar(['igual', 'igual', 'despeje', 'pendiente']);
      if (forma === 'despeje' && Math.abs(r.B) === 1) forma = 'igual';
      if (forma === 'pendiente' && r.C % r.B !== 0) forma = 'igual';
      var g = generalH(r);
      return {
        ask: 'C en la forma general, con A positiva', enun: verRecta(r, forma), texto: false,
        bien: valV(exacto(r.C, 1, 1)),
        por: 'Todo de un lado: ' + g + '. Así, ' + negritas('C' + IGUAL + num(r.C)) + '.',
        mal: [[valV(exacto(-r.C, 1, 1)), 'Al pasar todo a un lado, ese número cambia de signo: ' + g + '.'],
          [valV(exacto(r.A, 1, 1)), 'Ése es A, el que acompaña a la x: ' + g + '.'],
          [valV(exacto(r.B, 1, 1)), 'Ése es B, el que acompaña a la y: ' + g + '.'],
          [valV(exacto(0, 1, 1)), 'El 0 es lo que queda del otro lado; C es el número solo: ' + g + '.']],
        claves: ['texto:c:' + claveR(r)]
      };
    } },
    { id: 'b', nivel: 2, arma: function () {
      var r = lineaChica();
      if (!r || !r.C) return null;
      var mal = [[valV(exacto(-r.B, 1, 1)), 'B lleva su signo: es ' + num(r.B) + '.'],
        [valV(exacto(r.C, 1, 1)), 'Ése es C, el número solo.'],
        [valV(exacto(r.A, 1, 1)), 'Ése es A, el que acompaña a la x.']];
      if (Math.abs(r.B) === 1) mal.push([valV(exacto(0, 1, 1)), 'Aunque no se escriba, la y lleva un 1: B' + IGUAL + num(r.B) + '.']);
      return {
        ask: 'Cuánto vale B', enun: generalH(r), texto: false,
        bien: valV(exacto(r.B, 1, 1)),
        por: 'B es el número que acompaña a la y, con su signo: ' + negritas('B' + IGUAL + num(r.B)) + '.',
        mal: mal,
        claves: ['texto:b:' + claveR(r)]
      };
    } },
    { id: 'sobre', nivel: 2, arma: function () {
      var r = lineaChica();
      if (!r) return null;
      var en = [], fuera = [];
      for (var x = -6; x <= 6; x++) {
        if ((-r.C - r.A * x) % r.B === 0) {
          var y = (-r.C - r.A * x) / r.B;
          if (Math.abs(y) <= 9) en.push([x, y]);
        }
      }
      if (!en.length) return null;
      var bien = azar(en);
      [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1], [2, 0], [0, 2]].forEach(function (d) {
        var q = [bien[0] + d[0], bien[1] + d[1]];
        if (r.A * q[0] + r.B * q[1] + r.C) fuera.push(q);
      });
      fuera.push([bien[1], bien[0]]);
      var vale = function (q) { return r.A * q[0] + r.B * q[1] + r.C; };
      return {
        ask: 'Cuál punto está sobre la recta', enun: generalH(r), texto: false,
        bien: valT(punto(bien)),
        por: 'En ' + punto(bien) + ': ' + sustituye(r.A, r.B, r.C, bien[0], bien[1]) + IGUAL + '0. ' + negritas('Está sobre la recta') + '.',
        mal: barajar(fuera).filter(function (q) { return vale(q) !== 0 && (q[0] !== bien[0] || q[1] !== bien[1]); }).map(function (q) {
          return [valT(punto(q)), 'En ' + punto(q) + ', ' + sustituye(r.A, r.B, r.C, q[0], q[1]) + IGUAL + num(vale(q)) + ', no 0: está a ' + verV(entreRaiz(Math.abs(vale(q)), r.A * r.A + r.B * r.B)) + ' de la recta.'];
        }),
        claves: ['texto:sobre:' + claveR(r)]
      };
    } }
  ];
  function armaIdeas(nivel) {
    var lista = IDEAS.filter(function (c) { return c.nivel <= nivel; });
    var c = azar(lista), q = c.arma ? c.arma() : c;
    if (!q) return null;
    var pasos = [q.por], tail = cola(pasos);
    var aVal = function (v) { return typeof v === 'string' ? valT(v) : v; };
    var otras = q.mal.map(function (m) { return { val: aVal(m[0]), err: m[1] + tail }; });
    return armar(q.enun, aVal(q.bien), { otras: otras }, {
      ask: q.ask, texto: q.texto !== false, pasos: pasos,
      datos: { subtipo: 'concepto', id: c.id, claves: q.claves || ['texto:' + c.id] }
    }, nivel);
  }

  M.distanciaPuntoRecta = {
    EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto,
    clave: {
      recta: function (A, B, C) { return claveR(recta(A, B, C)); },
      distancia: function (A, B, C, x, y) { return claveD(recta(A, B, C), [x, y]); },
      radio: function (A, B, C, h, k) { return 'r|' + claveR(recta(A, B, C)) + '|' + h + ',' + k; },
      circunferencia: function (A, B, C, h, k) { return 'c|' + claveR(recta(A, B, C)) + '|' + h + ',' + k; },
      paralelas: function (A1, B1, C1, A2, B2, C2) { return claveParalelas(recta(A1, B1, C1), recta(A2, B2, C2)); },
      triangulo: function (ps) { return 't|' + claveTri(ps); },
      altura: function (ps, v) { return 'h|' + claveTri(ps) + '|' + claveP(v); },
      area: function (ps) { return 'a|' + claveTri(ps); }
    }
  };
  M.GENERADORES['dpr-distancia'] = sinRepetir(armaDistancia);
  M.GENERADORES['dpr-paralelas'] = sinRepetir(armaParalelas);
  M.GENERADORES['dpr-altura'] = sinRepetir(armaAltura);
  M.GENERADORES['dpr-tangente'] = sinRepetir(armaTangente);
  M.GENERADORES['dpr-ideas'] = sinRepetir(armaIdeas);
})();
