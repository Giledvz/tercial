/*
 * ejercicios-teorema-residuo.js — generadores de la semana 32 (Matemáticas): el teorema del residuo.
 * La división sintética, el teorema del residuo, el del factor, factorizar un polinomio de grado 3 y encontrar un
 * coeficiente, para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Seis
 * generadores, con tres niveles cada uno. Todo sale sin calculadora: coeficientes enteros chicos, a de −3 a 3 y
 * polinomios de grado 2 a 4; ningún número del enunciado, de las opciones ni de las cuentas de en medio pasa de 40,
 * 60 u 80, según el nivel. La división sintética se escribe como en la lección: los coeficientes en orden, con un 0
 * en cada potencia que falta; se baja el primero, se multiplica por a y se suma al siguiente. El cociente va
 * ordenado, de la potencia mayor a la menor, y el residuo aparte: «Q(x) = x² − x − 3, R = −3».
 *
 *   tr-residuo     el residuo de dividir P(x) entre x − a, con P(a) o con la sintética. Los errores: a con el signo
 *                  cambiado (x + 3 con a = 3; con x − 3, a = −3 o restar en vez de sumar, que da lo mismo); olvidar
 *                  el 0 de la potencia que falta; (−2)³ = 8; −2² = −4 por sustituir sin paréntesis; elevar también
 *                  el coeficiente, (3 · 2)²; multiplicar por a el coeficiente de arriba y no el de abajo; olvidar el
 *                  término independiente; y, de respaldo, tomar P(0) por el residuo.
 *   tr-sintetica   el cociente y el residuo. Los errores: a con el signo cambiado (o restar en vez de sumar); el 0
 *                  que falta; el cociente del mismo grado que P(x); el residuo metido en el cociente; multiplicar el
 *                  coeficiente de arriba.
 *   tr-factor      ¿es x − a factor de P(x)? (Sí o no, con P(a)); y, desde el nivel 2, ¿cuál de cuatro binomios es
 *                  factor? Los errores: a con el signo cambiado; decir que sí con un residuo distinto de 0 (o que no
 *                  con residuo 0); las potencias de un negativo; elevar el coeficiente; olvidar el término
 *                  independiente; en «cuál es factor», x + r por x − r y los divisores que no dan 0.
 *   tr-factoriza   factorizar por completo un polinomio de grado 3 con raíces enteras chicas (nivel 1: casi siempre
 *                  con un factor dado; nivel 3: a veces con un número que sale primero de factor común). Los errores:
 *                  todos los signos al revés; el primer factor con el signo al revés; el cociente factorizado con
 *                  los signos al revés; dejar el cociente sin factorizar; perder el factor de la división; perder el
 *                  cuadrado de un factor repetido; perder el número de factor común.
 *   tr-k           el coeficiente k que hace que x − a sea factor, o que deja cierto residuo. Los errores: a con el
 *                  signo cambiado; despejar con el signo al revés; igualar a 0 cuando se pide otro residuo; pasar el
 *                  residuo con el signo cambiado; las potencias de un negativo; olvidar que k va por aʲ.
 *   tr-ideas       de concepto, con pocas versiones (no cuenta para el mínimo de variedad): qué dice el teorema del
 *                  residuo, cuándo x − a es factor, de qué grado es el cociente, por qué se pone un 0, qué número se
 *                  usa con x + 3, qué se hace después de multiplicar, qué quiere decir un residuo distinto de 0, el
 *                  residuo de una potencia de x − a (el puente con El binomio de Newton) y el residuo en la gráfica.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una correcta,
 * y cada falsa es un error real con su explicación; ninguna falsa vale lo mismo que la correcta. Cada val trae { k, h }:
 * la clave para comparar y lo que se ve. meta.datos guarda las claves del ejercicio. Ninguno repite un ejemplo de la
 * lección (EN_LA_LECCION) ni un ejercicio de la tarea (EN_LA_TAREA). En el nivel 2, el del reto, cada pregunta de los
 * generadores del reto cabe en él: la pregunta y el enunciado juntos, hasta 120 caracteres; cada opción, hasta 45; y
 * los pasos, el «porque», hasta 170. Las preguntas (meta.ask) no llevan letras de fórmula: en el reto salen en
 * mayúsculas.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NBSP = '\u00A0';     // une lo que no se parte: el signo con su término, y el «=» con lo que va antes y después
  var IGUAL = NBSP + '=' + NBSP;
  var POR = NBSP + '·' + NBSP;
  var TEMA = 'El teorema del residuo';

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

  /* ---------- Polinomios ----------
     Un arreglo de enteros, del mayor grado al número solo, con 0 en las potencias que faltan, como se escriben en la
     división sintética: [1, -3, -1, 3] es x³ − 3x² − x + 3; [2, 0, -5, 4] es 2x³ − 5x + 4. */
  function recorta(p) {
    var q = p.slice();
    while (q.length > 1 && !q[0]) q.shift();
    return q;
  }
  function por(p, q) {
    var r = [], i, j;
    for (i = 0; i < p.length + q.length - 1; i++) r.push(0);
    for (i = 0; i < p.length; i++) for (j = 0; j < q.length; j++) r[i + j] += p[i] * q[j];
    return r;
  }
  function mas(p, q) {
    var n = Math.max(p.length, q.length), r = [], i;
    for (i = 0; i < n; i++) r.push(0);
    for (i = 0; i < p.length; i++) r[n - p.length + i] += p[i];
    for (i = 0; i < q.length; i++) r[n - q.length + i] += q[i];
    return recorta(r);
  }
  function escala(p, k) { return p.map(function (c) { return c * k; }); }
  // P(a), término por término (Horner da lo mismo).
  function evalua(c, a) {
    var n = c.length - 1, s = 0;
    for (var i = 0; i <= n; i++) s += c[i] * Math.pow(a, n - i);
    return s;
  }
  // La división sintética: el renglón de los productos (el primero no tiene) y el de abajo.
  function sintetica(c, a) {
    var res = [c[0]], prod = [null];
    for (var i = 1; i < c.length; i++) { prod.push(a * res[i - 1]); res.push(c[i] + prod[i]); }
    return { prod: prod, res: res, Q: res.slice(0, -1), R: res[res.length - 1] };
  }
  // El polinomio de las raíces: (x − r₁)(x − r₂)…
  function deRaices(rs) {
    var p = [1];
    rs.forEach(function (r) { p = por(p, [1, -r]); });
    return p;
  }
  // Las raíces enteras de un polinomio mónico, con repetición (null si no se parte en factores x − r).
  function raicesEnteras(c) {
    var p = recorta(c), rs = [];
    while (p.length > 1) {
      var cte = p[p.length - 1], hallada = null;
      if (cte === 0) hallada = 0;
      else {
        for (var d = 1; d <= Math.abs(cte) && hallada === null; d++) {
          if (cte % d) continue;
          if (!evalua(p, d)) hallada = d; else if (!evalua(p, -d)) hallada = -d;
        }
      }
      if (hallada === null) return null;
      rs.push(hallada);
      p = sintetica(p, hallada).Q;
    }
    return p[0] === 1 ? rs.sort(function (a, b) { return a - b; }) : null;
  }
  function cl(c) { return c.join(','); }
  function faltaDeEnMedio(c) { for (var i = 1; i < c.length - 1; i++) if (!c[i]) return true; return false; }
  // Sin los 0 de en medio: el error de olvidarlos.
  function sinCeros(c) { return c.filter(function (k, i) { return k || i === 0 || i === c.length - 1; }); }
  function potenciaQueFalta(c) { for (var i = 1; i < c.length - 1; i++) if (!c[i]) return c.length - 1 - i; return -1; }

  /* ---------- Escritura ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  function paren(n) { return n < 0 ? '(' + num(n) + ')' : String(n); }
  function sup(n) { return n > 1 ? '<sup>' + n + '</sup>' : ''; }
  function negritas(s) { return '<b>' + s + '</b>'; }
  function termino(c, e) { var a = Math.abs(c); return e === 0 ? String(a) : (a === 1 ? '' : a) + 'x' + sup(e); }
  // Un polinomio, de la potencia mayor a la menor: «x³ − 3x² − x + 3». Sólo se parte antes de un «+» o un «−».
  function pstr(c) {
    var n = c.length - 1, out = '', primero = true;
    for (var i = 0; i <= n; i++) {
      var k = c[i];
      if (!k) continue;
      if (primero) { out += (k < 0 ? MIN : '') + termino(k, n - i); primero = false; }
      else out += ' ' + (k < 0 ? MIN : '+') + NBSP + termino(k, n - i);
    }
    return out || '0';
  }
  // El mismo polinomio con k en el lugar j: «x³ + kx² − 4x + 4».
  function pstrK(c, j) {
    var n = c.length - 1, out = '', primero = true;
    for (var i = 0; i <= n; i++) {
      var e = n - i, t;
      if (i === j) t = { s: 1, h: 'k' + (e ? 'x' + sup(e) : '') };
      else if (!c[i]) continue;
      else t = { s: c[i] < 0 ? -1 : 1, h: termino(c[i], e) };
      if (primero) { out += (t.s < 0 ? MIN : '') + t.h; primero = false; }
      else out += ' ' + (t.s < 0 ? MIN : '+') + NBSP + t.h;
    }
    return out;
  }
  // x − a, sin partirse: «x − 2», «x + 3».
  function binom(a) { return a === 0 ? 'x' : 'x' + NBSP + (a > 0 ? MIN : '+') + NBSP + Math.abs(a); }
  function pde(a) { return 'P(' + num(a) + ')'; }
  // Lo que se sustituye, con su paréntesis: «(−2)³ − 3(−2)² + 2».
  function sustituye(c, a) {
    var n = c.length - 1, out = '', primero = true;
    for (var i = 0; i <= n; i++) {
      var k = c[i], e = n - i;
      if (!k) continue;
      var t = e === 0 ? String(Math.abs(k)) : (Math.abs(k) === 1 ? '' : Math.abs(k)) + '(' + num(a) + ')' + sup(e);
      if (primero) { out += (k < 0 ? MIN : '') + t; primero = false; }
      else out += ' ' + (k < 0 ? MIN : '+') + NBSP + t;
    }
    return out;
  }
  // Lo que vale cada término: «−8 − 12 + 2».
  function valoresDe(vals) {
    return vals.map(function (v, i) { return i ? ' ' + (v < 0 ? MIN : '+') + NBSP + Math.abs(v) : num(v); }).join('');
  }
  function terminosEn(c, a) {
    var n = c.length - 1, v = [];
    for (var i = 0; i <= n; i++) if (c[i]) v.push(c[i] * Math.pow(a, n - i));
    return v;
  }
  // P(a) hasta su resultado: «P(−2) = (−2)³ − 3(−2)² + 2 = −8 − 12 + 2 = −18».
  function cuentaP(c, a) {
    var v = terminosEn(c, a), r = evalua(c, a);
    var s = pde(a) + IGUAL + sustituye(c, a);
    if (v.length > 1) s += IGUAL + valoresDe(v);
    return s + IGUAL + num(r);
  }
  // Cómo sale a: «x + 2 = x − (−2): a = −2.»
  function pasoA(a) {
    return a < 0 ? binom(a) + IGUAL + 'x' + NBSP + MIN + NBSP + '(' + num(a) + '): a' + IGUAL + num(a) + '.'
      : 'En ' + binom(a) + ', a' + IGUAL + a + '.';
  }
  // La sintética en una frase: «Baja el 1; 1 · 2 = 2 y −3 + 2 = −1; …».
  function pasoSintetica(c, a) {
    var s = sintetica(c, a), partes = ['Baja el ' + num(c[0])];
    for (var i = 1; i < c.length; i++) {
      partes.push(num(s.res[i - 1]) + POR + paren(a) + IGUAL + num(s.prod[i]) + ' y ' +
        num(c[i]) + ' +' + NBSP + paren(s.prod[i]) + IGUAL + num(s.res[i]));
    }
    return partes.join('; ') + '.';
  }
  function cociente(Q, R) { return 'Q(x)' + IGUAL + pstr(Q) + ', R' + IGUAL + num(R); }
  function vR(R) { return { k: 'R:' + R, h: 'R' + IGUAL + num(R) }; }
  function vQR(Q, R) { Q = recorta(Q); return { k: 'D:' + cl(Q) + '|' + R, h: cociente(Q, R) }; }
  function vTxt(h, k) { return { k: 't:' + (k || h), h: h }; }

  /* ---------- Factorizaciones ----------
     Como en Factorización: los binomios de + primero y luego los de −, del número chico al grande; uno repetido, con
     su exponente: (x + 2)(x − 1)². Un número de factor común, adelante; un −1, como un menos adelante. */
  function ordenRaices(rs) {
    return rs.slice().sort(function (p, q) {
      if ((p < 0) !== (q < 0)) return p < 0 ? -1 : 1;
      return Math.abs(p) - Math.abs(q);
    });
  }
  function factores(rs) {
    var o = ordenRaices(rs), out = '', i = 0;
    while (i < o.length) {
      var j = i;
      while (j < o.length && o[j] === o[i]) j++;
      out += '(' + binom(o[i]) + ')' + sup(j - i);
      i = j;
    }
    return out;
  }
  function conComun(k, h) { return k === 1 ? h : k === -1 ? MIN + h : num(k) + h; }
  function vFact(k, rs, resto) {
    var h = conComun(k, factores(rs) + (resto ? '(' + pstr(resto) + ')' : ''));
    return { k: 'Z:' + k + '|' + ordenRaices(rs).join(',') + (resto ? '|' + cl(resto) : ''), h: h };
  }
  // Cómo se factoriza el cociente de grado 2, con las palabras de Factorización.
  function factorizaCociente(Q) {
    var rs = raicesEnteras(Q);
    if (!rs) return null;
    var b = Q[1], c = Q[2], h = pstr(Q) + IGUAL + factores(rs);
    if (rs[0] === rs[1]) return h + ', un trinomio cuadrado perfecto.';
    if (b === 0) return h + ', una diferencia de cuadrados.';
    return h + ': ' + num(rs[0] * -1) + ' y ' + num(rs[1] * -1) + ' multiplicados dan ' + num(c) + ' y sumados, ' + num(b) + '.';
  }

  /* ---------- Las claves: lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve matematicas/teorema-residuo.html. La idea, x³ − 2x + 5 entre x − 2 (R = 9, con
     Q(x) = x² + 2x + 2); las escenas, x³ − 3x² − x + 3 entre x − 2 (Q(x) = x² − x − 3, R = −3) y sus raíces −1, 1 y 3;
     la regla de la sintética, 2x³ + x² − 5x + 6 entre x + 2 (Q(x) = 2x² − 3x + 1, R = 4) y el 0 de x³ − 5x + 2; el
     teorema del residuo, x³ + 4x² − 2 entre x + 3 (R = 7); el del factor, x³ − 2x² − 2x − 3 entre x − 3 (R = 0, con
     Q(x) = x² + x + 1); el coeficiente, x³ + kx − 6 con el factor x − 2 (k = −1); la regla de factorizar,
     x³ − x² − 4x + 4 = (x + 2)(x − 1)(x − 2); el puente, (x + 1)³ = x³ + 3x² + 3x + 1 entre x + 1 (R = 0);
     la comparación, x³ − 5x² + 2x + 7 entre x − 3 (Q(x) = x² − 2x − 4, R = −5); las trampas, x² + 2x − 1 entre x + 3
     (R = 2), el 0 de x³ − 4x + 3, x³ + 2x² − 1 entre x + 2 (R = −1) y x² + x − 5 entre x − 2 (R = 1, no es factor); y
     los dos ejemplos: x⁴ − 2x³ + 5x − 3 entre x + 1 (Q(x) = x³ − 3x² + 3x + 2, R = −5) y
     x³ + 2x² − 5x − 6 = (x + 1)(x + 3)(x − 2).
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-teorema-residuo.html). Nace vacía.
     Cómo se arma la clave (las dos listas usan la misma). Sale del polinomio tal como se pregunta, con sus coeficientes
     del mayor grado al número solo, separados por comas, con 0 en cada potencia que falta, el guion de teclado como
     signo menos y sin espacios (x³ − 5x + 2 → 1,0,-5,2; 2x² − 7 → 2,0,-7); de a, el número de x − a (x − 2 → 2,
     x + 3 → -3); y de lo que se pide:
       'R:P|a'        el residuo de dividir P(x) entre x − a: x³ − 3x² − x + 3 entre x − 2 → 'R:1,-3,-1,3|2'.
       'D:P|a'        el cociente y el residuo (la división sintética): 'D:1,-3,-1,3|2'.
       'F:P|a'        ¿es x − a factor de P(x)?: x + 1 de x³ − 3x² − x + 3 → 'F:1,-3,-1,3|-1'.
       'C:P'          ¿cuál de cuatro binomios es factor de P(x)?: 'C:1,-3,-1,3'.
       'Z:P'          factorizar P(x) por completo, con o sin un factor dado: x³ + 2x² − 5x − 6 → 'Z:1,2,-5,-6'.
       'K:P|a|R'      el coeficiente k: P con la letra k en su lugar, a y el residuo que se pide (0 si es factor):
                      x³ + kx − 6 con el factor x − 2 → 'K:1,0,k,-6|2|0'; x² + kx − 3 con residuo 2 entre x + 1 →
                      'K:1,k,-3|-1|2'.
       'P:P'          el polinomio solo, en cualquier pregunta: cada ejercicio lleva también ésta (en «Encuentra k»,
                      la del polinomio ya con su k). Basta con ella para quitar un polinomio de todas sus preguntas.
       'texto:idea'   las preguntas de concepto de tr-ideas: 'texto:teorema', 'texto:factor', 'texto:grado',
                      'texto:cero', 'texto:signo', 'texto:suma', 'texto:no-factor' y 'texto:altura'. La del puente
                      lleva la 'P:' de su potencia desarrollada: (x − 2)⁴ → 'P:1,-8,24,-32,16'.
     Cada ejercicio lleva sus claves: basta que una esté en una lista para que no salga. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la idea
    'R:1,0,-2,5|2', 'D:1,0,-2,5|2', 'P:1,0,-2,5',
    // las escenas: la división y la gráfica con sus raíces
    'D:1,-3,-1,3|2', 'R:1,-3,-1,3|2', 'F:1,-3,-1,3|3', 'F:1,-3,-1,3|1', 'F:1,-3,-1,3|-1', 'Z:1,-3,-1,3', 'P:1,-3,-1,3',
    // la regla de la sintética y el 0 de la potencia que falta
    'D:2,1,-5,6|-2', 'R:2,1,-5,6|-2', 'P:2,1,-5,6', 'P:1,0,-5,2',
    // el teorema del residuo y el del factor
    'R:1,4,0,-2|-3', 'D:1,4,0,-2|-3', 'P:1,4,0,-2', 'F:1,-2,-2,-3|3', 'D:1,-2,-2,-3|3', 'P:1,-2,-2,-3',
    // encontrar un coeficiente
    'K:1,0,k,-6|2|0', 'P:1,0,-1,-6',
    // la regla de factorizar
    'Z:1,-1,-4,4', 'F:1,-1,-4,4|1', 'P:1,-1,-4,4',
    // el puente
    'R:1,3,3,1|-1', 'F:1,3,3,1|-1', 'P:1,3,3,1',
    // la comparación
    'D:1,-5,2,7|3', 'R:1,-5,2,7|3', 'P:1,-5,2,7',
    // las trampas
    'R:1,2,-1|-3', 'P:1,2,-1', 'P:1,0,-4,3', 'R:1,2,0,-1|-2', 'P:1,2,0,-1', 'F:1,1,-5|2', 'R:1,1,-5|2', 'P:1,1,-5',
    // ejemplo 1 y ejemplo 2
    'D:1,-2,0,5,-3|-1', 'R:1,-2,0,5,-3|-1', 'P:1,-2,0,5,-3', 'Z:1,2,-5,-6', 'F:1,2,-5,-6|-1', 'F:1,2,-5,-6|1', 'P:1,2,-5,-6'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-teorema-residuo.html): sus claves
    'D:-1,3,2,-4|2', 'D:1,-1,-7,7|3', 'D:1,-3,2,-1,4|1', 'D:1,-3,2,5|2', 'D:1,-4,1,5|2', 'D:1,0,-5,2,3|-2',
    'D:1,0,-5,3|3', 'D:1,0,-6,4|2', 'D:1,1,0,-7|-2', 'D:1,2,-1,3|-1', 'D:1,3,-2,5|2', 'D:1,4,1,-6|-2',
    'D:1,4,1,-6|-3', 'D:1,5,-3|1', 'D:1,7,15|-3', 'D:1,9,26,24|-2', 'D:2,-1,0,3,-6|2', 'D:2,-3,4|-2',
    'D:2,3,-4,-1|-1', 'D:3,11,6|-3', 'F:-1,4,-1,-2|1', 'F:1,-1,0,-3,2|-2', 'F:1,-2,-4,3|3', 'F:1,-2,-5,6|1',
    'F:1,-3,2,0,-5|2', 'F:1,-3,2,5|2', 'F:1,-4,1,6|-1', 'F:1,0,-3,0,-4|2', 'F:1,0,-5,-2|-2', 'F:1,1,-5,4|2',
    'F:1,1,0,-2,-2|-1', 'F:1,1,1,6|2', 'F:1,2,-2,3|-3', 'F:1,2,-4,5|-3', 'F:1,3,-2|-2', 'F:1,4,0,-3|-1',
    'F:2,-5,1,3|1', 'F:2,1,-3|1', 'F:2,1,-7,6|-3', 'K:-1,k,2,-5|3|10', 'K:1,-1,0,k|3|6', 'K:1,-2,0,k,2|2|-6',
    'K:1,-2,3,k|1|0', 'K:1,-2,k,4|-2|-2', 'K:1,-3,k,-5,-3|-1|0', 'K:1,0,k,-4|-2|0', 'K:1,1,k,-12|3|0',
    'K:1,5,k,3|-3|0', 'K:1,k,-1,-6|-2|0', 'K:1,k,-2,1|2|17', 'K:1,k,-3,10|2|0', 'K:1,k,-5,2|1|0', 'K:1,k,0,-3,2|-1|0',
    'K:2,k,0,4|1|3', 'K:3,-2,k,7|-1|0', 'P:-1,2,3,5', 'P:-1,3,2,-4', 'P:-1,4,-1,-2', 'P:-1,4,2,-5', 'P:1,-1,-7,7',
    'P:1,-1,-8,12', 'P:1,-1,0,-12', 'P:1,-1,0,-3,2', 'P:1,-1,0,6', 'P:1,-2,-4,3', 'P:1,-2,-5,4', 'P:1,-2,-5,6',
    'P:1,-2,-7,-4', 'P:1,-2,-9,18', 'P:1,-2,0,-4,2', 'P:1,-2,0,1,-6', 'P:1,-2,0,4', 'P:1,-2,0,5', 'P:1,-2,3,-2',
    'P:1,-3,-10,24', 'P:1,-3,-3,10', 'P:1,-3,-4,12', 'P:1,-3,-6,-5,-3', 'P:1,-3,2,-1,4', 'P:1,-3,2,0,-5',
    'P:1,-3,2,5', 'P:1,-3,8', 'P:1,-4,-1,4', 'P:1,-4,1,5', 'P:1,-4,1,6', 'P:1,-5,3,9', 'P:1,-6,-1,30', 'P:1,-6,11,-6',
    'P:1,-7,0,36', 'P:1,-7,2,40', 'P:1,-8,11,20', 'P:1,-8,19,-12', 'P:1,0,-19,30', 'P:1,0,-21,20', 'P:1,0,-3,0,-4',
    'P:1,0,-3,1,-2', 'P:1,0,-5,-2', 'P:1,0,-5,2,3', 'P:1,0,-5,3', 'P:1,0,-6,-4', 'P:1,0,-6,2', 'P:1,0,-6,4',
    'P:1,0,-7,1', 'P:1,0,0,3,-2', 'P:1,0,3,-8', 'P:1,1,-10,8', 'P:1,1,-14,-24', 'P:1,1,-5,4', 'P:1,1,-8,-12',
    'P:1,1,0,-2,-2', 'P:1,1,0,-7', 'P:1,1,1,6', 'P:1,2,-1,3', 'P:1,2,-2,3', 'P:1,2,-4,5', 'P:1,2,-5,2',
    'P:1,2,0,0,-5', 'P:1,3,-1,-6', 'P:1,3,-2', 'P:1,3,-2,1', 'P:1,3,-2,5', 'P:1,3,-5', 'P:1,3,-6,-8', 'P:1,4,-15,-18',
    'P:1,4,0,-3', 'P:1,4,1,-6', 'P:1,5,-3', 'P:1,5,-4,-20', 'P:1,5,7,3', 'P:1,6,-1,-6', 'P:1,6,0,-3,2', 'P:1,6,11,6',
    'P:1,6,5,-12', 'P:1,7,15', 'P:1,9,26,24', 'P:2,-1,0,3,-6', 'P:2,-1,3', 'P:2,-3,0,4', 'P:2,-3,4', 'P:2,-5,0,6',
    'P:2,-5,1,3', 'P:2,1,-3', 'P:2,1,-7,6', 'P:2,3,-4,-1', 'P:3,-1,4,-1', 'P:3,-2,2,7', 'P:3,11,6', 'R:-1,2,3,5|2',
    'R:1,-1,0,6|-2', 'R:1,-2,0,1,-6|-2', 'R:1,-2,0,4|1', 'R:1,-2,0,5|-3', 'R:1,-3,8|-2', 'R:1,0,-3,1,-2|2',
    'R:1,0,-6,2|-3', 'R:1,0,-7,1|2', 'R:1,0,3,-8|2', 'R:1,2,0,0,-5|-1', 'R:1,3,-5|2', 'R:2,-1,3|3', 'R:2,-5,0,6|3',
    'R:3,-1,4,-1|-2', 'Z:1,-1,-8,12', 'Z:1,-2,-5,6', 'Z:1,-2,-7,-4', 'Z:1,-2,-9,18', 'Z:1,-3,-10,24', 'Z:1,-4,-1,4',
    'Z:1,-4,1,6', 'Z:1,-5,3,9', 'Z:1,-6,-1,30', 'Z:1,-6,11,-6', 'Z:1,-7,0,36', 'Z:1,-7,2,40', 'Z:1,-8,11,20',
    'Z:1,-8,19,-12', 'Z:1,0,-19,30', 'Z:1,0,-21,20', 'Z:1,1,-10,8', 'Z:1,1,-14,-24', 'Z:1,3,-6,-8', 'Z:1,4,-15,-18',
    'Z:1,4,1,-6', 'Z:1,5,-4,-20', 'Z:1,6,-1,-6', 'Z:1,6,11,6', 'Z:1,6,5,-12', 'Z:1,9,26,24'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }
  M.teoremaResiduo = {
    EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto,
    clave: {
      residuo: function (c, a) { return 'R:' + cl(c) + '|' + a; },
      division: function (c, a) { return 'D:' + cl(c) + '|' + a; },
      factor: function (c, a) { return 'F:' + cl(c) + '|' + a; },
      cual: function (c) { return 'C:' + cl(c); },
      factoriza: function (c) { return 'Z:' + cl(c); },
      k: function (cConK, a, R) { return 'K:' + cConK.join(',') + '|' + a + '|' + R; },
      polinomio: function (c) { return 'P:' + cl(c); }
    },
    evalua: evalua, sintetica: sintetica, deRaices: deRaices, raicesEnteras: raicesEnteras
  };

  /* ---------- Ensamble ---------- */
  // Una opción se lee de cabeza: ningún número pasa del límite de su nivel (los exponentes no cuentan).
  var LIMITE = { 1: 40, 2: 60, 3: 80 };
  function legible(h, nivel) {
    var n = String(h).replace(/<sup>[^<]*<\/sup>/g, ' ').replace(/<[^>]+>/g, ' ').match(/\d+/g) || [];
    for (var i = 0; i < n.length; i++) if (+n[i] > LIMITE[nivel]) return false;
    return true;
  }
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
      return { val: c.val, ok: false, err: c.err };
    }));
    meta.tema = TEMA;
    meta.pasos = meta.pasos.filter(Boolean);
    return { enunciado: enunciado, correcta: correcta, opciones: barajar(opciones), meta: meta };
  }
  function largo(h) { return String(h).replace(/<[^>]+>/g, '').length; }
  function cabe(e) {
    if (largo(e.meta.ask) + 1 + largo(e.enunciado) > 120) return false;
    for (var i = 0; i < e.opciones.length; i++) if (largo(e.opciones[i].val.h) > 45) return false;
    return largo(e.meta.pasos.join(' ')) <= 170;
  }
  // Reintenta hasta tener cuatro opciones y un ejercicio que no esté resuelto en la lección ni en la tarea; en el
  // nivel 2, si el generador sale en el reto, que quepa en él. Si la lección y la tarea llegaran a tapar todas las
  // versiones (sólo podría pasar con las de concepto), repite una antes que dejar la práctica sin ejercicio.
  function sinRepetir(arma, enReto) {
    return function (nivel) {
      nivel = nivel === 2 || nivel === 3 ? nivel : 1;
      var e = null, ultimo = null, cualquiera = null;
      for (var i = 0; i < 600; i++) {
        e = arma(nivel);
        if (!e) continue;
        cualquiera = e;
        if (e.meta.datos.claves.some(yaResuelto)) continue;
        ultimo = e;
        if (!enReto || nivel !== 2 || cabe(e)) return e;
      }
      return ultimo || cualquiera;
    };
  }
  // Los pasos dentro de la explicación de un error, sin negritas.
  function cola(pasos) { return ' ' + pasos.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }
  function falsa(lista, val, err) { if (val) lista.push({ val: val, err: err }); }

  /* ---------- Los números de cada nivel ---------- */
  var CONF = {
    1: { coef: 5, lider: [[1, 8], [2, 2]], grados: [[2, 4], [3, 6]] },
    2: { coef: 6, lider: [[1, 6], [2, 2], [-1, 1], [3, 1]], grados: [[2, 2], [3, 7], [4, 1]] },
    3: { coef: 7, lider: [[1, 4], [2, 2], [-1, 1], [3, 1], [-2, 1]], grados: [[3, 5], [4, 5]] }
  };
  // a, de −3 a 3 y sin 0; los negativos, tan seguido como los positivos (la trampa de x + 3).
  function valorA() { return nz(-3, 3); }
  function polinomio(nivel, grado) {
    var C = CONF[nivel], n = grado || sorteo(C.grados), c = [sorteo(C.lider)], i;
    for (i = 1; i <= n; i++) c.push(nz(-C.coef, C.coef));
    // casi la mitad de las veces falta una potencia de en medio (va su 0)
    if (n >= 2 && coin(0.45)) c[rint(1, n - 1)] = 0;
    return c;
  }
  // Todo lo que se cuenta de cabeza no pasa del límite: cada término de P(a), cada número de la sintética y P(a).
  function deCabeza(c, a, nivel) {
    var L = LIMITE[nivel], v = terminosEn(c, a), s = sintetica(c, a), i;
    for (i = 0; i < v.length; i++) if (Math.abs(v[i]) > L) return false;
    for (i = 0; i < s.res.length; i++) if (Math.abs(s.res[i]) > L || (s.prod[i] !== null && Math.abs(s.prod[i]) > L)) return false;
    return true;
  }

  /* ---------- Los errores de P(a) ---------- */
  function errorSigno(a) {
    return a < 0 ? binom(a) + ' es x' + NBSP + MIN + NBSP + '(' + num(a) + '): a' + IGUAL + num(a) + ', no ' + Math.abs(a) + '.'
      : binom(a) + ' es x − a con a' + IGUAL + a + ', no ' + num(-a) + '.';
  }
  // (−2)³ = 8: una potencia impar (de 3 o más) de un negativo, sin su signo. valor… da P(a) con ese error (si no hay
  // potencia que lo tenga, P(a) tal cual); con… da el valor y la explicación, o null si no aplica.
  function valorImpar(c, a) {
    var n = c.length - 1, s = 0;
    for (var i = 0; i <= n; i++) { var e = n - i; s += c[i] * (e % 2 && e >= 3 ? Math.pow(Math.abs(a), e) : Math.pow(a, e)); }
    return s;
  }
  function conImparPositiva(c, a) {
    if (a >= 0) return null;
    var n = c.length - 1, e3 = 0;
    for (var i = 0; i <= n && !e3; i++) if (c[i] && (n - i) % 2 && n - i >= 3) e3 = n - i;
    if (!e3) return null;
    return { v: valorImpar(c, a), err: '(' + num(a) + ')' + sup(e3) + IGUAL + num(Math.pow(a, e3)) + ', no ' + Math.pow(-a, e3) + ': una potencia impar de un negativo es negativa.' };
  }
  // −2² = −4: el negativo sustituido sin su paréntesis en una potencia par.
  function valorPar(c, a) {
    var n = c.length - 1, s = 0;
    for (var i = 0; i <= n; i++) { var e = n - i; s += c[i] * (e % 2 === 0 && e >= 2 ? -Math.pow(a, e) : Math.pow(a, e)); }
    return s;
  }
  function conParNegativa(c, a) {
    if (a >= 0) return null;
    var n = c.length - 1, e2 = 0;
    for (var i = 0; i <= n && !e2; i++) if (c[i] && (n - i) % 2 === 0 && n - i >= 2) e2 = n - i;
    if (!e2) return null;
    return { v: valorPar(c, a), err: '(' + num(a) + ')' + sup(e2) + IGUAL + Math.pow(a, e2) + ', no ' + num(-Math.pow(a, e2)) + ': el ' + num(a) + ' entra con su paréntesis.' };
  }
  // (3 · 2)²: el coeficiente también elevado.
  function conCoeficienteElevado(c, a) {
    var n = c.length - 1, s = 0, cual = -1;
    for (var i = 0; i <= n; i++) {
      var e = n - i;
      if (cual < 0 && e >= 2 && Math.abs(c[i]) >= 2) { cual = i; s += (c[i] < 0 ? -1 : 1) * Math.pow(Math.abs(c[i]) * a, e); }
      else s += c[i] * Math.pow(a, e);
    }
    if (cual < 0) return null;
    var k = Math.abs(c[cual]), e1 = n - cual;
    return { v: s, err: 'En ' + termino(c[cual], e1) + ', sólo la x va elevada: ' + k + '(' + num(a) + ')' + sup(e1) + ', no (' + k + POR + paren(a) + ')' + sup(e1) + '.' };
  }
  // Multiplicar por a el coeficiente de arriba, no el número de abajo.
  function conElDeArriba(c, a) {
    var res = [c[0]];
    for (var i = 1; i < c.length; i++) res.push(c[i] + a * c[i - 1]);
    return res;
  }
  var ERR_ARRIBA = 'Se multiplica por a el número de abajo, el que acabas de sumar, no el coeficiente de arriba.';
  function errorCero(c) {
    var e = potenciaQueFalta(c);
    return 'Faltó el 0 de ' + (e === 1 ? 'x' : 'x' + sup(e)) + ': sin él, los coeficientes se corren de lugar.';
  }

  /* ================= tr-residuo ================= */
  function armaResiduo(nivel) {
    var c = polinomio(nivel), a = valorA();
    if (!deCabeza(c, a, nivel)) return null;
    var R = evalua(c, a), n = c.length - 1;
    var pasos = [pasoA(a), cuentaP(c, a) + '.', 'El residuo es ' + negritas('R' + IGUAL + num(R)) + '.'];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [], g;
    falsa(fijas, vR(evalua(c, -a)), errorSigno(a) + tail);
    if (faltaDeEnMedio(c)) falsa(fijas, vR(sintetica(sinCeros(c), a).R), errorCero(c) + tail);
    if ((g = conImparPositiva(c, a))) falsa(otras, vR(g.v), g.err + tail);
    if ((g = conParNegativa(c, a))) falsa(otras, vR(g.v), g.err + tail);
    if ((g = conCoeficienteElevado(c, a))) falsa(otras, vR(g.v), g.err + tail);
    var arriba = conElDeArriba(c, a);
    falsa(otras, vR(arriba[n]), ERR_ARRIBA + tail);
    falsa(respaldo, vR(R - c[n]), 'Faltó sumar el término independiente, el ' + num(c[n]) + '.' + tail);
    falsa(respaldo, vR(c[n]), 'El término independiente es ' + pde(0) + ': el residuo de dividir entre x, no entre ' + binom(a) + '.' + tail);
    return armar(pstr(c) + ' entre ' + binom(a), vR(R), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: 'El residuo', texto: false, pasos: pasos,
      datos: { subtipo: 'residuo', P: c, a: a, claves: ['R:' + cl(c) + '|' + a, 'P:' + cl(c)] }
    }, nivel);
  }

  /* ================= tr-sintetica ================= */
  function armaSintetica(nivel) {
    var c = polinomio(nivel), a = valorA();
    if (!deCabeza(c, a, nivel)) return null;
    var s = sintetica(c, a), n = c.length - 1;
    var pasos = [
      'Los coeficientes: ' + c.map(num).join(', ') + '; a' + IGUAL + num(a) + '.',
      pasoSintetica(c, a),
      'Queda ' + negritas(cociente(s.Q, s.R)) + '.'
    ];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    var otra = sintetica(c, -a);
    falsa(fijas, vQR(otra.Q, otra.R), (a > 0 ? 'En la sintética se suma: restar es como usar a' + IGUAL + num(-a) + ', y aquí a' + IGUAL + a + '.' : errorSigno(a)) + tail);
    if (faltaDeEnMedio(c)) {
      var sc = sintetica(sinCeros(c), a);
      falsa(fijas, vQR(sc.Q, sc.R), errorCero(c) + tail);
    }
    var potencias = s.Q.map(function (k, i) { var e = n - 1 - i; return e === 0 ? 'el número' : e === 1 ? 'x' : 'x' + sup(e); });
    falsa(otras, vQR(s.Q.concat([0]), s.R), 'El cociente tiene un grado menos: ' + s.Q.map(num).join(', ') + ' van con ' + potencias.join(', ') + '.' + tail);
    falsa(otras, vQR(s.res, 0), 'El último número, ' + num(s.R) + ', es el residuo: no va en el cociente.' + tail);
    var arriba = conElDeArriba(c, a);
    falsa(otras, vQR(arriba.slice(0, -1), arriba[n]), ERR_ARRIBA + tail);
    return armar(pstr(c) + ' entre ' + binom(a), vQR(s.Q, s.R), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: 'El cociente y el residuo', texto: true, pasos: pasos,
      datos: { subtipo: 'sintetica', P: c, a: a, claves: ['D:' + cl(c) + '|' + a, 'P:' + cl(c)] }
    }, nivel);
  }

  /* ================= tr-factor ================= */
  function vSiNo(a, v) { return { k: 'S:' + (v === 0 ? 1 : 0) + '|' + a + '|' + v, h: (v === 0 ? 'Sí' : 'No') + ': ' + pde(a) + IGUAL + num(v) }; }
  // Un polinomio con x − a de factor (o con x + a, para la trampa del signo, o con ninguno).
  function polinomioFactor(nivel, a, cual) {
    var n = sorteo(nivel === 1 ? [[2, 3], [3, 7]] : nivel === 2 ? [[2, 1], [3, 8], [4, 1]] : [[3, 5], [4, 5]]);
    var C = CONF[nivel];
    if (cual === 'ninguno') return polinomio(nivel, n);
    var raiz = cual === 'si' ? a : -a, Q = [nivel === 1 ? 1 : sorteo([[1, 6], [2, 2], [-1, 1]])];
    for (var i = 1; i < n; i++) Q.push(rint(-C.coef + 2, C.coef - 2));
    if (!Q[n - 1]) Q[n - 1] = nz(-3, 3);
    return por([1, -raiz], Q);
  }
  function armaEsFactor(nivel) {
    var a = valorA(), cual = sorteo([['si', 5], ['contrario', 2], ['ninguno', 3]]);
    var c = polinomioFactor(nivel, a, cual);
    if (cual === 'contrario' && !evalua(c, a)) return null;
    if (!deCabeza(c, a, nivel) || !deCabeza(c, -a, nivel)) return null;
    if (c.some(function (k) { return Math.abs(k) > LIMITE[nivel]; })) return null;
    var v = evalua(c, a), n = c.length - 1;
    var pasos = [pasoA(a), cuentaP(c, a) + '.', v === 0 ? 'Da 0: ' + negritas('sí es factor') + '.' : 'No da 0: ' + negritas('no es factor') + '.'];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [], g;
    // a con el signo cambiado, sólo si cambia la respuesta: «No: P(−3) = −5» sería cierto y diría que no por otra razón
    var vOtra = evalua(c, -a);
    if ((vOtra === 0) !== (v === 0)) falsa(fijas, vSiNo(-a, vOtra), errorSigno(a) + tail);
    falsa(fijas, { k: 'S:' + (v === 0 ? 0 : 1) + '|' + a + '|' + v, h: (v === 0 ? 'No' : 'Sí') + ': ' + pde(a) + IGUAL + num(v) },
      (v === 0 ? 'Con residuo 0 la división es exacta: sí es factor.' : 'Con residuo ' + num(v) + ', distinto de 0, no es factor.') + tail);
    if ((g = conImparPositiva(c, a))) falsa(otras, vSiNo(a, g.v), g.err + tail);
    if ((g = conParNegativa(c, a))) falsa(otras, vSiNo(a, g.v), g.err + tail);
    if ((g = conCoeficienteElevado(c, a))) falsa(otras, vSiNo(a, g.v), g.err + tail);
    falsa(otras, vSiNo(a, conElDeArriba(c, a)[n]), ERR_ARRIBA + tail);
    falsa(respaldo, vSiNo(a, v - c[n]), 'Faltó sumar el término independiente, el ' + num(c[n]) + '.' + tail);
    return armar('¿Es ' + binom(a) + ' factor de P(x)' + IGUAL + pstr(c) + '?', vSiNo(a, v), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: 'Sí o no', texto: true, pasos: pasos,
      datos: { subtipo: 'es-factor', P: c, a: a, claves: ['F:' + cl(c) + '|' + a, 'P:' + cl(c)] }
    }, nivel);
  }
  // ¿Cuál es factor? Un polinomio con una sola raíz entera; las otras opciones, divisores que no dan 0.
  function armaCualFactor(nivel) {
    var L = LIMITE[nivel], r = valorA();
    // el otro factor, de grado 2, sin raíces enteras
    var b = rint(-4, 4), cc = nz(-6, 6), Q = [1, b, cc];
    if (raicesEnteras(Q)) return null;
    var c = por([1, -r], Q);
    if (c.some(function (k) { return Math.abs(k) > L; }) || !c[3]) return null;
    var cte = Math.abs(c[3]), divs = [];
    for (var d = 1; d <= Math.min(cte, 6); d++) if (cte % d === 0) { divs.push(d); divs.push(-d); }
    var candidatos = divs.filter(function (d) { return d !== r && Math.abs(d) <= 3 && deCabeza(c, d, nivel); });
    if (candidatos.length < 3 || !deCabeza(c, r, nivel)) return null;
    var pasos = ['Prueba los divisores de ' + num(c[3]) + ': sólo ' + cuentaP(c, r) + '.', negritas(binom(r)) + ' es factor.'];
    var tail = cola(pasos), fijas = [], otras = [];
    if (candidatos.indexOf(-r) >= 0) falsa(fijas, { k: 'B:' + (-r), h: binom(-r) }, pde(r) + IGUAL + '0 da el factor ' + binom(r) + ', no ' + binom(-r) + ': ' + pde(-r) + IGUAL + num(evalua(c, -r)) + '.' + tail);
    candidatos.forEach(function (d) {
      if (d !== -r) falsa(otras, { k: 'B:' + d, h: binom(d) }, pde(d) + IGUAL + num(evalua(c, d)) + ', no 0: ' + binom(d) + ' no es factor.' + tail);
    });
    return armar(pstr(c), { k: 'B:' + r, h: binom(r) }, { fijas: fijas, otras: otras }, {
      ask: 'Cuál es factor', texto: false, pasos: pasos,
      datos: { subtipo: 'cual-factor', P: c, claves: ['C:' + cl(c), 'P:' + cl(c)] }
    }, nivel);
  }
  function armaFactor(nivel) { return nivel > 1 && coin(0.3) ? armaCualFactor(nivel) : armaEsFactor(nivel); }

  /* ================= tr-factoriza ================= */
  var ORDEN_PRUEBA = [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6];
  function armaFactoriza(nivel) {
    var L = LIMITE[nivel], max = 6, rs = [];
    for (var i = 0; i < 3; i++) rs.push(nz(-max, max));
    var o = ordenRaices(rs);
    if (o[0] === o[1] && o[1] === o[2]) return null;
    var repetida = o[0] === o[1] || o[1] === o[2];
    if (nivel === 1 && rs.indexOf(1) < 0 && rs.indexOf(-1) < 0) return null;
    if (nivel === 2 && !rs.some(function (r) { return Math.abs(r) <= 2; })) return null;
    var k = nivel === 3 && coin(0.25) ? azar([2, 3, -1, -2]) : 1;
    var c = escala(deRaices(rs), k);
    if (c.some(function (x) { return Math.abs(x) > L; })) return null;
    var p = deRaices(rs);   // el mónico, el que se divide
    // el primer divisor que da 0, probando en orden (o el factor dado)
    var dado = nivel === 1 ? coin(0.7) : nivel === 2 ? coin(0.3) : false;
    // se divide entre x − a con a de −3 a 3: la raíz que se encuentra primero (o la del factor dado) es de ésas
    var chicas = rs.filter(function (r) { return Math.abs(r) <= 3; });
    if (!chicas.length) return null;
    var r1 = dado ? azar(chicas) : ORDEN_PRUEBA.filter(function (d) { return rs.indexOf(d) >= 0; })[0];
    // sólo se prueban los divisores del número solo, en orden: 1, −1, 2, −2…
    var probadas = dado ? [] : ORDEN_PRUEBA.slice(0, ORDEN_PRUEBA.indexOf(r1)).filter(function (d) { return p[3] % d === 0; });
    // los valores que se prueban son los de P(x), el del enunciado (con su número de factor común, si lo trae)
    for (i = 0; i < probadas.length; i++) if (!deCabeza(p, probadas[i], nivel) || !deCabeza(c, probadas[i], nivel)) return null;
    if (!deCabeza(p, r1, nivel)) return null;
    var s = sintetica(p, r1), Q = s.Q, otras2 = raicesEnteras(Q);
    if (!otras2) return null;
    var pasos = [];
    if (k !== 1) pasos.push('Saca el ' + num(k) + ' de factor común: ' + conComun(k, '(' + pstr(p) + ')') + '.');
    if (dado) pasos.push(binom(r1) + ' es factor: divide entre ' + binom(r1) + ' con la sintética.');
    else pasos.push('Prueba divisores de ' + num(p[3]) + ': ' + probadas.map(function (d) { return pde(d) + IGUAL + num(evalua(c, d)); }).concat([pde(r1) + IGUAL + '0']).join(', ') + '.');
    pasos.push('Sintética entre ' + binom(r1) + ': ' + s.res.map(num).join(', ') + '; Q(x)' + IGUAL + pstr(Q) + '.');
    pasos.push(factorizaCociente(Q));
    pasos.push('Queda ' + negritas(vFact(k, rs).h) + '.');
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    var al = rs.map(function (r) { return -r; });
    falsa(fijas, vFact(k, al), 'Si ' + pde(r1) + IGUAL + '0, el factor es ' + binom(r1) + ', no ' + binom(-r1) + ': los signos quedaron al revés.' + tail);
    falsa(fijas, vFact(k, [r1], Q), 'Falta factorizar el cociente: ' + pstr(Q) + IGUAL + factores(otras2) + '.' + tail);
    if (Q[1] !== 0) falsa(otras, vFact(k, [r1, -otras2[0], -otras2[1]]), pstr(Q) + ' es ' + factores(otras2) + ': sus signos quedaron al revés.' + tail);
    falsa(otras, vFact(k, [-r1].concat(otras2)), pde(r1) + IGUAL + '0 da el factor ' + binom(r1) + ', no ' + binom(-r1) + '.' + tail);
    falsa(otras, vFact(k, otras2), 'Faltó el factor ' + binom(r1) + ', el de la división.' + tail);
    if (repetida) {
      var unaVez = [];
      rs.forEach(function (r) { if (unaVez.indexOf(r) < 0) unaVez.push(r); });
      falsa(otras, vFact(k, unaVez), binom(o[1]) + ' es factor dos veces: va al cuadrado.' + tail);
    }
    if (k !== 1) falsa(otras, vFact(1, rs), 'Faltó el ' + num(k) + ' que sacaste de factor común.' + tail);
    // de respaldo: dos números que multiplicados dan el término independiente del cociente, pero no suman lo que va
    var bq = Q[1], cq = Q[2];
    for (var d = 1; d <= Math.abs(cq); d++) {
      if (cq % d) continue;
      [[d, cq / d], [-d, -cq / d]].forEach(function (pq) {
        var suma = pq[0] + pq[1];
        if (suma !== bq && suma !== -bq) falsa(respaldo, vFact(k, [r1, -pq[0], -pq[1]]), num(pq[0]) + ' y ' + num(pq[1]) + ' multiplicados dan ' + num(cq) + ', pero sumados dan ' + num(suma) + ', no ' + num(bq) + '.' + tail);
      });
    }
    var enun = pstr(c) + (dado ? '<span class="tr-dato">, si ' + binom(r1) + ' es factor</span>' : '');
    return armar(enun, vFact(k, rs), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: 'Factoriza por completo', texto: false, pasos: pasos,
      datos: { subtipo: dado ? 'factoriza-dado' : 'factoriza', P: c, raices: rs, k: k, claves: ['Z:' + cl(c), 'P:' + cl(c)] }
    }, nivel);
  }

  /* ================= tr-k ================= */
  function vK(k) { return { k: 'k:' + k, h: 'k' + IGUAL + num(k) }; }
  function armaK(nivel) {
    var a = valorA(), conResiduo = nivel > 1 && coin(0.45);
    var n = nivel === 1 ? sorteo([[2, 4], [3, 6]]) : nivel === 2 ? sorteo([[2, 3], [3, 7]]) : sorteo([[3, 6], [4, 4]]);
    var C = CONF[nivel], c = [nivel === 1 ? 1 : sorteo([[1, 6], [2, 2], [-1, 1]])], i;
    for (i = 1; i <= n; i++) c.push(rint(-C.coef, C.coef));
    var j = rint(1, n);                         // el lugar de k: nunca el del principio
    var e = n - j;                              // su potencia
    var kv = nz(-C.coef, C.coef);
    c[j] = kv;
    var R = conResiduo ? nz(-9, 9) : 0;
    // el término independiente se ajusta para que P(a) dé R (si k no es el término independiente)
    if (j === n) {
      // k es el número solo: los demás se quedan y k sale de la ecuación
      var resto0 = evalua(c, a) - kv;
      kv = R - resto0;
      if (!kv || Math.abs(kv) > LIMITE[nivel] / 2) return null;
      c[n] = kv;
    } else {
      c[n] = 0;
      c[n] = R - evalua(c, a);
      if (!c[n] || Math.abs(c[n]) > C.coef + 6) return null;
    }
    if (!deCabeza(c, a, nivel) || !deCabeza(c, -a, nivel)) return null;
    // k · aᵉ + resto = R
    var b = Math.pow(a, e), resto = evalua(c, a) - kv * b;
    var cK = c.map(function (x, i) { return i === j ? 'k' : x; });
    var verAe = e === 1 ? num(a) : (a < 0 ? '(' + num(a) + ')' : String(a)) + sup(e) + IGUAL + num(b);
    // la ecuación: «4k + 4 = 0»
    function lado(bb, rr) {
      var t = (bb === 1 ? '' : bb === -1 ? MIN : num(bb)) + 'k';
      return rr ? t + ' ' + (rr < 0 ? MIN : '+') + NBSP + Math.abs(rr) : t;
    }
    var ec = lado(b, resto) + IGUAL + num(R);
    var pasos = [
      (conResiduo ? 'El residuo es ' + pde(a) + ', así que ' : binom(a) + ' es factor si ') + pde(a) + IGUAL + num(R) + '.',
      pde(a) + IGUAL + valoresK(c, j, a) + IGUAL + lado(b, resto) + '.',
      ec + ', así que ' + negritas('k' + IGUAL + num(kv)) + '.'
    ];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    // a con el signo cambiado
    var b2 = Math.pow(-a, e), resto2 = evalua(c, -a) - kv * b2;
    if (b2 && (R - resto2) % b2 === 0) falsa(fijas, vK((R - resto2) / b2), errorSigno(a) + tail);
    // despejar con el signo al revés
    if ((R + resto) % b === 0) falsa(otras, vK((R + resto) / b), 'Al despejar, el ' + num(resto) + ' pasa al otro lado con el signo cambiado.' + tail);
    if (b !== 1 && b !== -1) falsa(otras, vK(R - resto), 'k va multiplicado por ' + verAe + ': hay que dividir entre ' + num(b) + '.' + tail);
    if (conResiduo) {
      if ((-resto) % b === 0) falsa(fijas, vK(-resto / b), 'Se pide residuo ' + num(R) + ', no 0: ' + pde(a) + IGUAL + num(R) + '.' + tail);
      if ((-R - resto) % b === 0) falsa(otras, vK((-R - resto) / b), 'El residuo, ' + num(R) + ', queda del otro lado del «=» con su signo.' + tail);
    }
    // las potencias de un negativo: la ecuación sale con otros números (también lo que multiplica a k)
    var c1 = c.slice(), c0 = c.slice();
    c1[j] = 1; c0[j] = 0;
    [[conImparPositiva(c1, a) || conImparPositiva(c0, a), valorImpar], [conParNegativa(c1, a) || conParNegativa(c0, a), valorPar]].forEach(function (x) {
      if (!x[0]) return;
      var r0 = x[1](c0, a), bb = x[1](c1, a) - r0;
      if (bb && (R - r0) % bb === 0) falsa(otras, vK((R - r0) / bb), x[0].err + tail);
    });
    if (Math.abs(-kv * b + resto) <= LIMITE[nivel]) falsa(respaldo, vK(-kv), 'El signo de k cuenta: con k' + IGUAL + num(-kv) + ', ' + pde(a) + IGUAL + num(-kv * b + resto) + ', no ' + num(R) + '.' + tail);
    var enun = conResiduo
      ? pstrK(c, j) + ' deja residuo ' + num(R) + ' entre ' + binom(a)
      : binom(a) + ' es factor de ' + pstrK(c, j);
    return armar(enun, vK(kv), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: 'Encuentra el coeficiente', texto: true, pasos: pasos,
      datos: { subtipo: conResiduo ? 'k-residuo' : 'k-factor', P: c, a: a, R: R, lugar: j, claves: ['K:' + cK.join(',') + '|' + a + '|' + R, 'P:' + cl(c)] }
    }, nivel);
  }
  // Lo que vale cada término de P(a), con la k en su lugar: «8 + 4k − 8 + 4».
  function valoresK(c, j, a) {
    var n = c.length - 1, out = '', primero = true;
    for (var i = 0; i <= n; i++) {
      var e = n - i, t, s;
      if (i === j) { var b = Math.pow(a, e); s = b < 0 ? -1 : 1; t = (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'k'; }
      else if (!c[i]) continue;
      else { var v = c[i] * Math.pow(a, e); s = v < 0 ? -1 : 1; t = String(Math.abs(v)); }
      if (primero) { out += (s < 0 ? MIN : '') + t; primero = false; }
      else out += ' ' + (s < 0 ? MIN : '+') + NBSP + t;
    }
    return out;
  }

  /* ================= tr-ideas: de concepto ================= */
  var IDEAS = [
    { id: 'teorema', nivel: 1, ask: 'Qué dice el teorema del residuo', enun: 'Al dividir P(x) entre x − a.',
      bien: 'El residuo es P(a)',
      por: 'Sin dividir: ' + negritas('el residuo es P(a)') + ', lo que vale P(x) en x' + IGUAL + 'a.',
      mal: [
        ['El residuo es P(−a)', 'x − a ya trae el menos: se sustituye x' + IGUAL + 'a, no −a.'],
        ['El residuo es P(0)', 'P(0) es el término independiente: el residuo de dividir entre x, no entre x − a.'],
        ['El residuo es a', 'El residuo es lo que vale P(x) en x' + IGUAL + 'a, no el número a.']] },
    { id: 'factor', nivel: 1, ask: 'Cuándo es factor', enun: 'x − a, de P(x).',
      bien: 'Cuando P(a)' + IGUAL + '0',
      por: 'Con residuo 0 la división es exacta: ' + negritas('x − a es factor si P(a)' + IGUAL + '0') + '.',
      mal: [
        ['Cuando P(−a)' + IGUAL + '0', 'Para x − a se sustituye a; P(−a)' + IGUAL + '0 da el factor x + a.'],
        ['Cuando P(a) no es 0', 'Si el residuo no es 0, la división no es exacta: no es factor.'],
        ['Cuando P(0)' + IGUAL + 'a', 'P(0) es el término independiente; lo que cuenta es P(a).']] },
    { id: 'grado', nivel: 1, arma: function () {
      var g = azar([3, 4]);
      return {
        ask: 'De qué grado es el cociente', enun: 'Al dividir uno de grado ' + g + ' entre x − a.', texto: true,
        bien: 'De grado ' + (g - 1),
        por: 'x por el cociente da la potencia mayor, x' + sup(g) + ': ' + negritas('el cociente es de grado ' + (g - 1)) + '.',
        mal: [
          ['De grado ' + g, 'El cociente tiene un grado menos: x por x' + sup(g - 1) + ' da x' + sup(g) + '.'],
          ['De grado ' + (g + 1), 'Al dividir, el grado baja; no sube.'],
          ['De grado ' + (g - 2), 'Se pierde un grado, no dos: x − a es de grado 1.']],
        claves: ['texto:grado']
      };
    } },
    { id: 'cero', nivel: 1, arma: function () {
      var v = azar([
        { p: [1, 0, 4, -1], falta: 'x' + sup(2) }, { p: [1, 0, -3, 5], falta: 'x' + sup(2) }, { p: [2, 0, 1, -4], falta: 'x' + sup(2) },
        { p: [1, -2, 0, 3], falta: 'x' }, { p: [1, 3, 0, -2], falta: 'x' }, { p: [1, 0, -2, 1, 3], falta: 'x' + sup(3) }]);
      return {
        ask: 'Por qué se pone el cero', enun: 'En la sintética de ' + pstr(v.p) + ': ' + v.p.map(num).join(', ') + '.', texto: true,
        bien: 'Falta ' + v.falta + ': cada número va en su lugar',
        por: 'Cada coeficiente va bajo su potencia: ' + negritas('el 0 ocupa el lugar de ' + v.falta) + ', y así no se corre nada.',
        mal: [
          ['Para que el cociente salga más grande', 'El 0 no cambia el grado: sólo guarda el lugar de ' + v.falta + '.'],
          ['No hace falta: se puede saltar', 'Sin el 0, los coeficientes se corren de lugar y el residuo sale mal.'],
          ['Porque el residuo va a ser 0', 'El 0 es el coeficiente de ' + v.falta + '; no dice nada del residuo.']],
        claves: ['texto:cero', 'P:' + cl(v.p)]
      };
    } },
    { id: 'signo', nivel: 1, arma: function () {
      var a = azar([-3, -2, -1, 2, 3]);
      return {
        ask: 'Qué número se usa', enun: 'En la sintética, al dividir entre ' + binom(a) + '.', texto: true,
        bien: num(a),
        por: a < 0 ? binom(a) + IGUAL + 'x' + NBSP + MIN + NBSP + '(' + num(a) + '): ' + negritas('a' + IGUAL + num(a)) + '.' : binom(a) + ' es x − a con ' + negritas('a' + IGUAL + a) + '.',
        mal: [
          [num(-a), errorSigno(a)],
          ['1', 'El 1 es el coeficiente de x; en la sintética va a, el número de x − a.'],
          ['0', 'El 0 sólo va en las potencias que faltan; aquí se usa a.']],
        claves: ['texto:signo']
      };
    } },
    { id: 'suma', nivel: 1, ask: 'Qué se hace después de multiplicar', enun: 'En la división sintética, con el siguiente coeficiente.',
      bien: 'Se suma',
      por: 'Baja, multiplica por a y ' + negritas('suma') + ': la sintética suma lo que la división larga resta.',
      mal: [
        ['Se resta', 'Se suma: restar es como usar a con el signo contrario.'],
        ['Se multiplica', 'Se multiplica por a el de abajo; con el siguiente coeficiente, se suma.'],
        ['Se divide entre a', 'En la sintética no se divide: se multiplica por a y se suma.']] },
    { id: 'no-factor', nivel: 2, arma: function () {
      var a = azar([-3, -2, -1, 2, 3]), r = azar([1, 2, 3, 5, -1, -2, -4]);
      if (Math.abs(r) === Math.abs(a)) r = 7;
      return {
        ask: 'Qué quiere decir', enun: 'Al dividir P(x) entre ' + binom(a) + ', el residuo es ' + num(r) + '.', texto: true,
        bien: binom(a) + ' no es factor',
        por: 'El residuo es ' + pde(a) + IGUAL + num(r) + ', no 0: ' + negritas(binom(a) + ' no es factor') + '.',
        mal: [
          [binom(a) + ' es factor', 'Es factor sólo con residuo 0; aquí es ' + num(r) + '.'],
          [binom(r) + ' es factor', 'El residuo es lo que vale P(x) en x' + IGUAL + num(a) + '; no da un factor.'],
          [pde(r) + IGUAL + num(a), 'Es al revés: ' + pde(a) + ' vale ' + num(r) + '.']],
        claves: ['texto:no-factor']
      };
    } },
    { id: 'puente', nivel: 2, arma: function () {
      var r = azar([-2, -1, 1, 2]), n = azar([2, 3, 4]);
      if (r === 2 && n === 3) n = 4;      // (x − 2)³ es el ejemplo de El binomio de Newton
      var p = [1];
      for (var i = 0; i < n; i++) p = por(p, [1, -r]);
      return {
        ask: 'Cuál es el residuo', enun: '(' + binom(r) + ')' + sup(n) + ' entre ' + binom(r) + '.', texto: false,
        bien: { k: 'R:0', h: 'R' + IGUAL + '0' },
        por: 'En x' + IGUAL + num(r) + ', ' + binom(r) + ' vale 0, y 0' + sup(n) + IGUAL + '0: ' + negritas('R' + IGUAL + '0') + '. Su desarrollo sale del binomio de Newton.',
        mal: [
          [{ k: 'R:' + Math.pow(-r, n), h: 'R' + IGUAL + num(Math.pow(-r, n)) }, 'Eso es lo que vale en x' + IGUAL + '0; el residuo es lo que vale en x' + IGUAL + num(r) + '.'],
          [{ k: 'R:' + Math.pow(-2 * r, n), h: 'R' + IGUAL + num(Math.pow(-2 * r, n)) }, 'Se sustituye x' + IGUAL + num(r) + ', no ' + num(-r) + ': ' + binom(r) + ' es x − a con a' + IGUAL + num(r) + '.'],
          [{ k: 'R:1', h: 'R' + IGUAL + '1' }, binom(r) + ' cabe ' + n + ' veces exactas: no sobra nada.'],
          [{ k: 'R:' + r, h: 'R' + IGUAL + num(r) }, 'El residuo no es a: es lo que vale la potencia en x' + IGUAL + num(r) + ', y ahí ' + binom(r) + ' vale 0.']],
        claves: ['P:' + cl(p)]
      };
    } },
    { id: 'altura', nivel: 2, ask: 'Qué es el residuo en la gráfica', enun: 'De P(x), al dividir entre x − a.',
      bien: 'La altura de la gráfica en x' + IGUAL + 'a',
      por: 'El residuo es P(a): ' + negritas('la altura de la gráfica en x' + IGUAL + 'a') + '. Si es 0, la gráfica toca el eje x ahí.',
      mal: [
        ['Donde la gráfica corta el eje y', 'Ahí x vale 0: ésa es P(0), no P(a).'],
        ['La pendiente en x' + IGUAL + 'a', 'El residuo es un valor de P(x), no una pendiente.'],
        ['La distancia de a al origen', 'El residuo es P(a), la altura, no a.']] }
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

  M.GENERADORES['tr-residuo'] = sinRepetir(armaResiduo, true);
  M.GENERADORES['tr-sintetica'] = sinRepetir(armaSintetica, true);
  M.GENERADORES['tr-factor'] = sinRepetir(armaFactor, true);
  M.GENERADORES['tr-factoriza'] = sinRepetir(armaFactoriza, false);
  M.GENERADORES['tr-k'] = sinRepetir(armaK, true);
  M.GENERADORES['tr-ideas'] = sinRepetir(armaIdeas, true);
})();
