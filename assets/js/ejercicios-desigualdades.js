/*
 * ejercicios-desigualdades.js — generadores de la semana 30 (Matemáticas): las desigualdades de primer grado en una
 * variable. Resolver, la recta numérica y los intervalos, las desigualdades dobles y los problemas con palabras, para
 * la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cinco
 * generadores, con tres niveles cada uno. Todo sale sin calculadora: coeficientes enteros chicos, y cada extremo es un
 * entero o, en el nivel 3, una fracción simplificada. Cada respuesta se escribe como en la lección: la desigualdad con
 * la x a la izquierda (x ≥ 2), la doble de menor a mayor (−1 < x ≤ 4) o el intervalo ([2, ∞): corchete si el número
 * entra, paréntesis si no; el infinito, siempre con paréntesis). Los pasos dicen qué propiedad se usa en cada uno y
 * terminan, si caben, con la comprobación: un número de adentro que la cumple y uno de afuera que no.
 *
 *   des-resuelve   resolver. Nivel 1: ax + b op c (a positivo o negativo, también con el número primero, 5 − 3x ≥ 11),
 *                  ax op c y x + b op c. Nivel 2: x de los dos lados, la x a la derecha y paréntesis (k(x + m), con x
 *                  del otro lado y con un menos adelante). Nivel 3: con fracciones (x/k, (x + m)/k, x/p ± x/q, de los dos
 *                  lados y 2x/3) y extremos que son fracciones. Los errores: no voltear al dividir entre un negativo;
 *                  voltear al dividir entre un positivo o al sumar un negativo; pasar un número o un término con x sin
 *                  cambiarle el signo; restar el coeficiente en lugar de dividir; dividir al revés; dividir sin el
 *                  signo del coeficiente; cambiar el igual al voltear; leer al revés la que tiene la x a la derecha;
 *                  multiplicar sólo el primer término del paréntesis o no cambiarle el signo al segundo; multiplicar
 *                  por el denominador sólo un término.
 *   des-intervalo  la recta y los intervalos. Nivel 1: de x op c al intervalo o a la recta, y de la recta o el intervalo
 *                  a la desigualdad. Nivel 2: también c op x, las dobles a op x op b, los segmentos en la recta y qué
 *                  número está en un intervalo. Nivel 3: con extremos que son fracciones. Los errores: corchete por
 *                  paréntesis y al revés, el otro lado, el infinito con corchete, punto relleno por hueco, leer c op x
 *                  como x op c, el extremo que no entra y un número de afuera.
 *   des-dobles     resolver una doble y dar el intervalo. Nivel 1: a op x + b op c, a op kx op c y a op kx + b op c,
 *                  con k positivo. Nivel 2: también con k negativo, que voltea las dos. Nivel 3: con fracciones y con
 *                  extremos que son fracciones. Los errores: no voltear (queda del mayor al menor), cambiar corchetes
 *                  por paréntesis, operar sólo en medio, no dividir los extremos, el signo del número que se pasa,
 *                  dividir sin el signo y, con fracciones, multiplicar sólo la de en medio.
 *   des-palabras   con palabras: «al menos» (≥), «a lo más» y «no más de» (≤), «más de» (>) y «menos de» (<). Nivel 1:
 *                  escribir la frase con símbolos y resolverla. Nivel 2: también con paréntesis («el doble de la suma
 *                  de un número y 3») y una edad. Nivel 3: también con fracciones y problemas de promedios, compras,
 *                  ahorros, planes de celular y perímetros. Los errores: el símbolo con o sin igual de más, el símbolo
 *                  al revés, el paréntesis donde no va (y donde sí), el signo, y las cuentas de cada problema.
 *   des-ideas      de concepto, con pocas versiones (no cuenta para el mínimo de variedad): cuándo se voltea, qué
 *                  símbolo es cada frase, qué dice el corchete, cómo va el punto en la recta, si se puede dividir
 *                  entre x, por qué el infinito va con paréntesis, qué pasa al multiplicar por −1, qué es una doble (el
 *                  puente a la física), si sumar un negativo la voltea y qué se hace en las tres partes.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una correcta,
 * y cada falsa es un error real con su explicación; ninguna falsa vale lo mismo que la correcta. Cada val trae { k, h }:
 * la clave para comparar y lo que se ve. meta.datos guarda las claves del ejercicio. Ninguno repite un ejemplo de la
 * lección (EN_LA_LECCION) ni un ejercicio de la tarea (EN_LA_TAREA). En el nivel 2, el del reto, cada pregunta cabe en
 * el reto: la pregunta y el enunciado juntos, hasta 120 caracteres; cada opción, hasta 45; y los pasos, el «porque»,
 * hasta 170 (contadas las fracciones en línea y cada recta como 12).
 *
 * Los símbolos se escriben &lt; y &gt; (≤ y ≥ tal cual), con un espacio duro antes: la desigualdad sólo se puede partir
 * después de su símbolo, nunca antes. La recta numérica es un <svg class="des-recta"> (M.desigualdades.recta), el mismo
 * en la lección, la práctica y el reto: punto relleno si el número entra, hueco si no, y la parte pintada con su
 * flecha hacia donde sigue.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NBSP = '\u00A0';
  var INF = '∞';
  var TEMA = 'Las desigualdades';
  var LIM = { 1: 40, 2: 60, 3: 80 };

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
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function mcm(a, b) { return a / mcd(a, b) * b; }

  /* ---------- Fracciones exactas ---------- */
  function Q(n, d) {
    if (d === undefined) d = 1;
    if (d === 0) return null;
    if (d < 0) { n = -n; d = -d; }
    var g = mcd(n, d) || 1;
    return { n: n / g + 0, d: d / g };
  }
  function q(v) { return typeof v === 'number' ? Q(v, 1) : v; }
  function qs(a, b) { a = q(a); b = q(b); return Q(a.n * b.d + b.n * a.d, a.d * b.d); }
  function qr(a, b) { a = q(a); b = q(b); return Q(a.n * b.d - b.n * a.d, a.d * b.d); }
  function qm(a, b) { a = q(a); b = q(b); return Q(a.n * b.n, a.d * b.d); }
  function qd(a, b) { a = q(a); b = q(b); return b.n === 0 ? null : Q(a.n * b.d, a.d * b.n); }
  function qcmp(a, b) { a = q(a); b = q(b); var x = a.n * b.d - b.n * a.d; return x < 0 ? -1 : x > 0 ? 1 : 0; }
  function qeq(a, b) { return !!a && !!b && a.n === b.n && a.d === b.d; }
  function qv(a) { return a.n / a.d; }
  function qk(a) { return a.d === 1 ? String(a.n) : a.n + '/' + a.d; }
  function qabs(a) { return Q(Math.abs(a.n), a.d); }
  function qneg(a) { return Q(-a.n, a.d); }

  /* ---------- Lo que se ve ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  // Una fracción. Si el numerador o el denominador tiene más de un término, lleva des-p: en el «porque» del reto, que
  // escribe las fracciones en línea, se ve entre paréntesis ((x + 2)/5).
  function fr(a, b) {
    return '<span class="fr"><span class="fr__n' + (/\s/.test(a) ? ' des-p' : '') + '">' + a + '</span><span class="fr__d' + (/\s/.test(b) ? ' des-p' : '') + '">' +
      b + '</span></span>';
  }
  function qh(a) { a = q(a); return a.d === 1 ? num(a.n) : (a.n < 0 ? MIN : '') + fr(Math.abs(a.n), a.d); }
  function qt(a) { a = q(a); return (a.n < 0 ? MIN : '') + Math.abs(a.n) + (a.d === 1 ? '' : '/' + a.d); }
  function qpar(a) { a = q(a); return a.n < 0 ? '(' + qh(a) + ')' : qh(a); }
  // Un término que sigue a otro: « + 3», « − 3x». El signo no se separa de su término ni del anterior.
  function mas(n) { n = q(n); return NBSP + (n.n < 0 ? MIN : '+') + NBSP + qh(qabs(n)); }
  function cx(c) { return (c < 0 ? MIN : '') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x'; }
  function masX(c) { return NBSP + (c < 0 ? MIN : '+') + NBSP + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x'; }
  // a + b, con a = 0 se queda b.
  function suma(a, b) { return a === 0 ? num(b) : num(a) + (b === 0 ? '' : mas(b)); }
  function kPar(k, m) { return (k === 1 ? '' : k === -1 ? MIN : num(k)) + '(x' + mas(m) + ')'; }

  /* ---------- Los símbolos ---------- */
  var OPS = ['<', '>', '<=', '>='];
  var SIM = { '<': '&lt;', '>': '&gt;', '<=': '≤', '>=': '≥' };
  function voltea(op) { return { '<': '>', '>': '<', '<=': '>=', '>=': '<=' }[op]; }
  function otroIgual(op) { return { '<': '<=', '<=': '<', '>': '>=', '>=': '>' }[op]; }
  function incluye(op) { return op === '<=' || op === '>='; }
  function aLaDerecha(op) { return op === '>' || op === '>='; }
  // En una respuesta corta no se parte; en un enunciado o en los pasos, sólo después del símbolo.
  function rel(op) { return NBSP + SIM[op] + NBSP; }
  function relE(op) { return NBSP + SIM[op] + ' '; }
  function cumple(a, op, b) { var c = qcmp(a, b); return op === '<' ? c < 0 : op === '>' ? c > 0 : op === '<=' ? c <= 0 : c >= 0; }

  /* ---------- Expresiones a·x + b ---------- */
  function lin(a, b) { return { a: q(a), b: q(b) }; }
  function linRes(P, R) { return { a: qr(P.a, R.a), b: qr(P.b, R.b) }; }
  function linEval(P, x) { return qs(qm(P.a, x), P.b); }

  /* ---------- Los conjuntos: un rayo o un segmento ---------- */
  function conj(lo, loIn, hi, hiIn) {
    return { lo: lo === null ? null : q(lo), loIn: lo !== null && !!loIn, hi: hi === null ? null : q(hi), hiIn: hi !== null && !!hiIn };
  }
  function deX(op, s) { return aLaDerecha(op) ? conj(s, incluye(op), null, false) : conj(null, false, s, incluye(op)); }
  function enConj(c, v) {
    v = q(v);
    if (c.lo && (c.loIn ? qcmp(v, c.lo) < 0 : qcmp(v, c.lo) <= 0)) return false;
    if (c.hi && (c.hiIn ? qcmp(v, c.hi) > 0 : qcmp(v, c.hi) >= 0)) return false;
    return true;
  }
  // El intervalo como se escribe, con sus corchetes (b1, b2) tal cual: así también sale el que lleva un error.
  function itv(b1, lo, hi, b2) {
    return {
      k: 'i|' + b1 + (lo ? qk(lo) : '-inf') + ',' + (hi ? qk(hi) : 'inf') + b2,
      h: b1 + (lo ? qh(lo) : MIN + INF) + ',' + NBSP + (hi ? qh(hi) : INF) + b2
    };
  }
  function itvDe(c) { return itv(c.lo && c.loIn ? '[' : '(', c.lo, c.hi, c.hi && c.hiIn ? ']' : ')'); }

  /* ---------- La recta numérica ----------
     Un <svg> de 200 × 44: la recta, una marca en cada entero de la ventana, los números abajo, la parte pintada (con su
     flecha si sigue sin fin) y el punto de cada extremo, relleno si entra y hueco si no. La ventana se acomoda a los
     extremos: tres enteros de cada lado de un rayo y uno de cada lado de un segmento, con al menos 6 de ancho. Los
     extremos llevan su número siempre; los demás enteros, si caben sin encimarse (de uno en uno o de dos en dos), y
     con una ventana de más de 8, sólo el 0. Los números miden FS (el CSS les da 10px: unidades del viewBox). */
  var RX0 = 16, RX1 = 184, RY = 15, FS = 10;
  function r1(v) { return Math.round(v * 10) / 10; }
  function mitadAncho(t) { return t.length * FS * 0.3 + 2; }
  function ariaRecta(c) {
    if (c.lo && c.hi) {
      return 'Recta numérica: punto ' + (c.loIn ? 'relleno' : 'hueco') + ' en ' + qt(c.lo) + ' y punto ' + (c.hiIn ? 'relleno' : 'hueco') +
        ' en ' + qt(c.hi) + ', pintada entre los dos';
    }
    var e = c.lo || c.hi, dentro = c.lo ? c.loIn : c.hiIn;
    return 'Recta numérica: punto ' + (dentro ? 'relleno' : 'hueco') + ' en ' + qt(e) + ', pintada hacia la ' + (c.lo ? 'derecha' : 'izquierda');
  }
  function recta(c) {
    var vs = [];
    if (c.lo) vs.push(qv(c.lo));
    if (c.hi) vs.push(qv(c.hi));
    var mn = Math.min.apply(null, vs), mx = Math.max.apply(null, vs), w0, w1;
    if (vs.length === 1) { w0 = Math.floor(mn) - 3; w1 = Math.ceil(mx) + 3; }
    else {
      w0 = Math.floor(mn) - 1; w1 = Math.ceil(mx) + 1;
      while (w1 - w0 < 6) { w0--; if (w1 - w0 < 6) w1++; }
    }
    var K = (RX1 - RX0) / (w1 - w0);
    var X = function (v) { return r1(RX0 + (v - w0) * K); };
    var s = '<svg class="des-recta" viewBox="0 0 200 44" role="img" aria-label="' + ariaRecta(c) + '">';
    s += '<path class="des-recta__eje" d="M4 ' + RY + 'H196"/>';
    var marcas = '';
    for (var i = w0; i <= w1; i++) marcas += 'M' + X(i) + ' ' + (RY - 4) + 'V' + (RY + 4);
    s += '<path class="des-recta__marca" d="' + marcas + '"/>';
    // Los números: primero los extremos, luego el 0 y luego los demás enteros; ninguno se encima con otro.
    var nums = [];
    function cabeNum(v, t) {
      var x = X(v), w = mitadAncho(t);
      if (x - w < 0 || x + w > 200) return false;
      return nums.every(function (n) { return Math.abs(X(n.v) - x) >= mitadAncho(n.t) + w; });
    }
    [c.lo, c.hi].forEach(function (e) { if (e) nums.push({ v: qv(e), t: qt(e), extremo: true }); });
    var ancho = 0;
    for (i = w0; i <= w1; i++) ancho = Math.max(ancho, 2 * mitadAncho(num(i)));
    var cada = w1 - w0 > 8 ? 0 : K >= ancho ? 1 : 2;
    var enteros = [];
    for (i = w0; i <= w1; i++) if (i === 0 || (cada && i % cada === 0)) enteros.push(i);
    enteros.sort(function (a, b) { return (a === 0 ? -1 : 0) - (b === 0 ? -1 : 0); }).forEach(function (v) {
      var ya = nums.some(function (n) { return n.v === v; });
      if (!ya && cabeNum(v, num(v))) nums.push({ v: v, t: num(v), extremo: false });
    });
    nums.sort(function (a, b) { return a.v - b.v; }).forEach(function (n) {
      s += '<text class="des-recta__num' + (n.extremo ? ' des-recta__num--extremo' : '') + '" x="' + X(n.v) + '" y="38" text-anchor="middle">' + n.t + '</text>';
    });
    var xa = c.lo ? X(qv(c.lo)) : 13, xb = c.hi ? X(qv(c.hi)) : 187;
    s += '<path class="des-recta__pinta" d="M' + xa + ' ' + RY + 'H' + xb + '"/>';
    if (!c.lo) s += '<path class="des-recta__punta" d="M14 ' + (RY - 5.5) + 'L3 ' + RY + 'L14 ' + (RY + 5.5) + 'Z"/>';
    if (!c.hi) s += '<path class="des-recta__punta" d="M186 ' + (RY - 5.5) + 'L197 ' + RY + 'L186 ' + (RY + 5.5) + 'Z"/>';
    [[c.lo, c.loIn], [c.hi, c.hiIn]].forEach(function (p) {
      if (p[0]) s += '<circle class="des-recta__punto' + (p[1] ? '' : ' des-recta__punto--hueco') + '" cx="' + X(qv(p[0])) + '" cy="' + RY + '" r="4.6"/>';
    });
    return s + '</svg>';
  }
  function valRecta(c) { return { k: 'g|' + itvDe(c).k.slice(2), h: recta(c) }; }

  // Las soluciones de L op R (con la x de un solo lado o de los dos), como conjunto.
  function solucion(L, op, R) {
    var D = linRes(L, R);
    return D.a.n === 0 ? null : deX(D.a.n < 0 ? voltea(op) : op, qd(qneg(D.b), D.a));
  }

  /* ---------- Las respuestas ---------- */
  function valX(op, s) { s = q(s); return { k: 'x' + op + qk(s), h: 'x' + rel(op) + qh(s) }; }
  function valDoble(lo, op1, hi, op2) { return { k: 'dx|' + qk(lo) + op1 + 'x' + op2 + qk(hi), h: qh(lo) + rel(op1) + 'x' + rel(op2) + qh(hi) }; }
  function valN(v) { v = q(v); return { k: 'n|' + qk(v), h: qh(v) }; }
  function valT(h) { return { k: 't|' + plano(h), h: h }; }
  function valE(h) { return { k: 'e|' + plano(h).replace(/\s+/g, ''), h: h }; }

  // Lo que se lee: sin etiquetas, con las entidades, las fracciones en línea (con sus paréntesis) y cada recta como 12
  // caracteres.
  function plano(h) {
    return String(h)
      .replace(/<svg[\s\S]*?<\/svg>/g, '············')
      .replace(/<span class="fr"><span class="fr__n( des-p)?">([^<]*)<\/span><span class="fr__d( des-p)?">([^<]*)<\/span><\/span>/g, function (m, pn, n, pd, d) {
        return (pn ? '(' + n + ')' : n) + '/' + (pd ? '(' + d + ')' : d);
      })
      .replace(/<[^>]+>/g, '')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\u00A0/g, ' ');
  }
  function largo(h) { return plano(h).length; }
  // Cuentas de cabeza: ningún número pasa del límite del nivel, y ningún denominador de 12.
  function legible(h, nivel, lim) {
    var s = plano(h), n = s.match(/\d+/g) || [], d = s.match(/\/\d+/g) || [];
    for (var i = 0; i < n.length; i++) if (+n[i] > (lim || LIM[nivel])) return false;
    for (i = 0; i < d.length; i++) if (+d[i].slice(1) > 12) return false;
    return true;
  }

  /* ---------- Las claves: lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve matematicas/desigualdades.html. La idea, 2x + 1 < 7 (x < 3, (−∞, 3)); la escena de
     los pasos, −1 < 2 por −1; la escena que pinta, 7 − 3x ≤ 1 (x ≥ 2, [2, ∞)), y la tabla de las tres maneras, con
     x ≥ 2, x > 2, x ≤ 2 y x < 2; las propiedades, x − 3 < 5, 2x < 6 y
     −2x < 6 (x > −3), con −2 < 3 por −1; el paso a paso, 4x + 3 < 6x − 7 (x > 5) y x/2 + 1 ≥ x/3 (x ≥ −6); los símbolos, 5 > x es x < 5; las
     dobles, −3 < 2x − 1 ≤ 7 ((−1, 4]) y 3 ≤ 1 − 2x < 9 ((−4, −1]); la comparación, 1 − 4x ≥ 9 (x ≤ −2); las trampas,
     −3x < 12, x − 4 > −1, x ≤ 4, x < 4, x ≥ 1, −2 < x + 3 < 7, «al menos 18» y 2x > x; y los dos ejemplos,
     2(x − 3) > 5x + 9 (x < −5, (−∞, −5)) y el promedio de 7, 9 y x de al menos 8 ([8, 10]).
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-desigualdades.html). Nace vacía.
     Cómo se arma la clave (las dos listas usan la misma). Sale de lo que se pregunta, ya ordenado, no de su resultado:
     así, lo mismo escrito de otro modo cuenta igual.
       'r|ax+b<0'      una desigualdad: todo pasado al lado izquierdo (lo de la derecha, con el signo cambiado) y
                       desarrollado (sin paréntesis), sin fracciones (multiplicada por el mínimo común múltiplo de los
                       denominadores, que es positivo) y con la x positiva (si queda negativa, se multiplica por −1 y el
                       símbolo se voltea); sin dividir entre nada más. Sin espacios, el guion de teclado como signo menos y
                       los símbolos <, >, <= y >=. 2x + 1 < 7 → 'r|2x-6<0'; 7 > 2x + 1 → 'r|2x-6<0';
                       7 − 3x ≤ 1 → 'r|3x-6>=0'; 2(x − 3) > 5x + 9 → 'r|3x+15<0'; x/2 + 1 ≥ x/3 → 'r|x+6>=0'.
                       Vale para «Resuelve» y para «Con palabras» (la desigualdad que se plantea): «el triple de un
                       número, menos 4, es al menos 11» → 3x − 4 ≥ 11 → 'r|3x-15>=0'.
       'd|lo<ax<=hi'   una doble: a la parte de en medio se le quita su número (se resta en las tres partes), se
                       multiplica todo por el mínimo común múltiplo de los denominadores y, si la x queda negativa, por −1
                       (se voltean los dos símbolos y se escribe de menor a mayor). Se escribe con < y <=.
                       −3 < 2x − 1 ≤ 7 → 'd|-2<2x<=8'; 3 ≤ 1 − 2x < 9 → 'd|-8<2x<=-2'; −2 < x + 3 < 7 → 'd|-5<x<4'.
       'i|[a,b)'       en «La recta y los intervalos», el intervalo de lo que se pregunta (de una desigualdad, de una
                       recta o de una doble ya resuelta, como −1 < x ≤ 4): corchete o paréntesis, los extremos como
                       enteros o fracciones a/b y -inf o inf. x ≥ 2 → 'i|[2,inf)'; 5 > x → 'i|(-inf,5)';
                       −1 < x ≤ 4 → 'i|(-1,4]'; x < −5/2 → 'i|(-inf,-5/2)'.
       'texto:idea…'   las preguntas de concepto de des-ideas: 'texto:voltea', 'texto:infinito',
                       'texto:simbolo:<frase>:<n>' (frase: al-menos, a-lo-mas, mas-de, menos-de, no-mas-de),
                       'texto:corchete:[a,b)', 'texto:punto:<op>,<c>', 'texto:dividex:<k>,<op>', 'texto:refleja:a,b'
                       (a < b por −1), 'texto:puente:a,b', 'texto:suma:<m>,<op>,<c>' y 'texto:tres-partes:a,m,b'.
     Para armarlas desde fuera: M.desigualdades.clave.desigualdad([a, b], '<', [c, d]) para ax + b < cx + d (cada número
     puede ser una fracción '3/2'); M.desigualdades.clave.doble(lo, '<', [a, b], '<=', hi) para lo < ax + b ≤ hi; y
     M.desigualdades.clave.intervalo(lo, entraLo, hi, entraHi), con null para el infinito. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la idea y la forma de escribir la solución
    'r|2x-6<0', 'i|(-inf,3)',
    // la escena que pinta y la regla de las tres maneras, con su tabla: x ≥ 2, x > 2, x ≤ 2 y x < 2
    'r|3x-6>=0', 'i|[2,inf)', 'i|(2,inf)', 'i|(-inf,2]', 'i|(-inf,2)',
    // las propiedades y el paso a paso, con el de fracciones: x/2 + 1 ≥ x/3
    'r|x-8<0', 'r|2x+6>0', 'i|(-3,inf)', 'r|2x-10>0', 'r|x+6>=0',
    // los símbolos: 5 > x es x < 5
    'r|x-5<0', 'i|(-inf,5)',
    // las dobles
    'd|-2<2x<=8', 'i|(-1,4]', 'd|-8<2x<=-2', 'i|(-4,-1]',
    // la comparación
    'r|4x+8<=0', 'i|(-inf,-2]',
    // las trampas
    'r|3x+12>0', 'i|(-4,inf)', 'r|x-3>0', 'i|(-inf,4]', 'i|(-inf,4)', 'i|[1,inf)', 'd|-5<x<4', 'i|(-5,4)', 'r|x>0', 'texto:dividex:2,>',
    // ejemplo 1 y ejemplo 2
    'r|3x+15<0', 'i|(-inf,-5)', 'r|x-8>=0', 'd|8<=x<=10', 'i|[8,10]',
    // de concepto: −1 < 2 y −2 < 3 por −1, «al menos 18»
    'texto:refleja:-1,2', 'texto:refleja:-2,3', 'texto:simbolo:al-menos:18'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-desigualdades.html): sus claves
    'r|x+4>0', 'r|x-2<=0', 'r|x+3<0', 'r|x+11>=0', 'r|5x-45>0', 'r|6x+30<=0', 'r|4x+28>0', 'r|9x-45<=0', 'r|x+2<=0',
    'r|8x-12<0', 'r|3x-21>0', 'r|2x-20<=0', 'r|5x+30>=0', 'r|4x+32<0', 'r|2x+22<0', 'r|5x+40>=0', 'r|3x+27>0',
    'r|4x-24<=0', 'r|6x+24<0', 'r|4x+2<=0', 'r|3x-33>0', 'r|4x+16<=0', 'r|4x-40<=0', 'r|3x+24>0', 'r|2x-30>0',
    'r|7x+14>=0', 'r|5x+45>0', 'r|3x-39<=0', 'r|2x+18<0', 'r|4x-44>=0', 'r|3x-2>=0', 'r|10x+6>0', 'r|5x-25<=0',
    'r|3x-36>0', 'r|4x-4<=0', 'r|5x-30<=0', 'r|5x+10>0', 'r|x-16<0', 'r|3x-42>0', 'r|5x-5<=0', 'r|2x+1<0',
    'r|2x+16>0', 'r|5x+5<=0', 'r|6x-24<0', 'r|x+7<=0', 'r|2x-3>0', 'r|2x-28<=0', 'r|2x+24<=0', 'r|7x-35<0',
    'r|3x+9<0', 'r|5x-40<=0', 'r|5x<=0', 'r|5x-6<0', 'r|x-15<0', 'r|x-21<=0', 'r|2x+3<0', 'r|x+12>0', 'r|x-25<=0',
    'r|x+18>0', 'r|x+1>=0', 'r|x-1<0', 'r|x+19>=0', 'r|2x+30>0', 'r|3x-48>=0', 'r|3x+10<0', 'r|x-24>0', 'r|5x-60<=0',
    'r|x+17>0', 'r|2x-60<=0', 'r|x-22>0', 'r|x+22>=0', 'i|(25,inf)', 'i|(-inf,-30]', 'i|(-inf,21]', 'i|[45,inf)',
    'i|[48,inf)', 'i|(-inf,-22)', 'i|(-24,inf)', 'i|(-inf,-33)', 'i|(-inf,36)', 'i|[-27,inf)', 'i|(-12,-2]',
    'i|[0,18)', 'i|[-16,-10)', 'i|(19,30]', 'i|(-35,-20)', 'i|[-50,-25]', 'i|(-5/6,inf)', 'i|(-inf,21/2]',
    'i|(2/7,inf)', 'i|[-9/8,3)', 'i|(23,inf)', 'i|(-inf,-26]', 'i|[-15,-5)', 'i|(10,40]', 'i|[-40,inf)',
    'i|(-inf,35)', 'i|[-3,12]', 'i|(-21,-13)', 'd|-2<x<4', 'd|-5<=x<=3', 'd|8<4x<=20', 'd|-15<=3x<6', 'd|-6<2x<=8',
    'd|-5<=5x<25', 'd|-6<3x<9', 'd|8<=4x<=28', 'd|-6<2x<=3', 'd|-2<=x<6', 'd|-15<3x<=12', 'd|-6<=2x<6', 'd|-6<3x<=6',
    'd|-5<=5x<10', 'd|-20<4x<=-8', 'd|-5<x<=5', 'd|-7<x<=-1', 'd|-4<x<8', 'r|x-500<0', 'r|4x-360<=0', 'r|x-65<0',
    'r|4x-60>=0', 'r|60x-300<=0', 'r|x-23>=0', 'r|6x-90<0', 'r|x-840<0', 'r|x-27<=0', 'r|45x-360>0', 'r|x-35>=0',
    'r|x-19>0', 'r|3x-8>0', 'r|4x+4>=0', 'i|(-inf,26)', 'r|2x+26<0', 'r|x+7>=0', 'i|(-inf,28]', 'i|(-4,2]',
    'r|x-350>=0', 'd|-8<2x<=6', 'r|4x>=0', 'd|-4<2x<6', 'r|5x-250>0', 'r|80x-3600<=0', 'r|30x-600>0',
    'd|150<=15x<=195', 'r|2x-32<0', 'r|4x-120>=0', 'r|3x-18000>=0', 'r|8x-64<=0'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }

  function claveR(Li, op, Ri) {
    var D = linRes(Li, Ri), m = mcm(D.a.d, D.b.d);
    var A = D.a.n * (m / D.a.d), B = D.b.n * (m / D.b.d);
    if (A < 0) { A = -A; B = -B; op = voltea(op); }
    return 'r|' + (A === 1 ? '' : A) + 'x' + (B > 0 ? '+' + B : B < 0 ? '-' + (-B) : '') + op + '0';
  }
  // lo op1 mid op2 hi, de menor a mayor (op1 y op2 son < o <=).
  function claveD(lo, op1, mid, op2, hi) {
    var l = qr(lo, mid.b), h = qr(hi, mid.b), a = mid.a, m = mcm(mcm(l.d, h.d), a.d);
    var L = l.n * (m / l.d), H = h.n * (m / h.d), A = a.n * (m / a.d), t;
    if (A < 0) { t = L; L = -H; H = -t; A = -A; t = op1; op1 = op2; op2 = t; }
    return 'd|' + L + op1 + (A === 1 ? '' : A) + 'x' + op2 + H;
  }
  function claveI(c) { return itvDe(c).k; }

  /* ---------- Armar el ejercicio ---------- */
  // La correcta y tres falsas distintas (por clave y por lo que se ve): las «fijas» entran siempre, las «otras» se
  // eligen al azar y las de «respaldo» sólo si todavía faltan. Devuelve null si no se juntan cuatro.
  function armar(enunciado, correcta, grupos, meta, nivel, lim) {
    var vistas = {}, vistasH = {}, elegidas = [];
    if (!correcta) return null;
    vistas[correcta.k] = true;
    vistasH[correcta.h] = true;
    function toma(c) {
      if (elegidas.length >= 3 || !c || !c.val || vistas[c.val.k] || vistasH[c.val.h] || !legible(c.val.h, nivel, lim) || largo(c.val.h) > 60) return;
      vistas[c.val.k] = true;
      vistasH[c.val.h] = true;
      elegidas.push(c);
    }
    (grupos.fijas || []).forEach(toma);
    barajar(grupos.otras || []).forEach(toma);
    barajar(grupos.respaldo || []).forEach(toma);
    if (elegidas.length < 3 || !legible(enunciado, nivel, lim) || !legible(correcta.h, nivel, lim)) return null;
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
  // Reintenta hasta tener cuatro opciones, un ejercicio que no esté resuelto en la lección ni en la tarea y, en el
  // nivel 2, que quepa en el reto.
  function sinRepetir(arma) {
    return function (nivel) {
      nivel = nivel || 1;
      var e = null, ultimo = null;
      for (var i = 0; i < 400; i++) {
        e = arma(nivel);
        if (!e || e.meta.datos.claves.some(yaResuelto)) continue;
        ultimo = e;
        if (nivel !== 2 || cabe(e)) return e;
      }
      return ultimo;
    };
  }
  // Agrega una falsa a su grupo, si existe.
  function falsa(grupos, grupo, val, err) { if (val) grupos[grupo].push({ val: val, err: err }); }
  // Una fracción de un nivel bajo va al respaldo: es un error real, pero salta a la vista junto a enteros.
  function grupoDe(s, nivel, grupo) { return nivel < 3 && s.d !== 1 ? 'respaldo' : grupo; }

  /* ================= des-resuelve =================
     Cada plan da lo que se ve (h), los dos lados exactos (Li, Ri) y su símbolo (op), y la desigualdad ya sin paréntesis
     ni fracciones, en enteros: P·x + Bi op Qx·x + Bd (opG, si al quitar algo cambió cómo se lee). prev: los pasos para
     llegar ahí; errPrev: los errores de esos pasos, cada uno con su P, Bi, Qx, Bd (y opG) equivocados. */
  function plan(o) {
    o.prev = o.prev || [];
    o.errPrev = o.errPrev || [];
    o.opG = o.opG || o.op;
    return o;
  }
  // Un número de adentro y uno de afuera para comprobar: el 0 si está del lado que toca y el extremo está cerca; si no,
  // el entero más cercano al extremo (sin ser el extremo) con el que las cuentas de los dos lados dan enteros.
  // En un problema, el número tiene que tener sentido: dom es [mínimo, máximo] (una calificación, de 0 a 10).
  function cercano(c, adentro, entero, dom) {
    var e = qv(c.lo || c.hi), mn = dom ? dom[0] : -Infinity, mx = dom ? dom[1] : Infinity;
    var vale = function (t) { return t >= mn && t <= mx && enConj(c, Q(t)) === adentro && entero(t); };
    if (e !== 0 && Math.abs(e) <= 8 && vale(0)) return 0;
    var hacia = (c.lo ? 1 : -1) * (adentro ? 1 : -1);
    var t = hacia > 0 ? Math.floor(e) + 1 : Math.ceil(e) - 1;
    for (var i = 0; i < 60; i++, t += hacia) if (vale(t)) return t;
    return null;
  }
  function comprueba(Li, op, Ri, c, dom) {
    var entero = function (v) { return linEval(Li, Q(v)).d === 1 && linEval(Ri, Q(v)).d === 1; };
    var t = cercano(c, true, entero, dom), u = cercano(c, false, entero, dom);
    if (t === null || u === null) return null;
    var Lt = linEval(Li, Q(t)), Rt = linEval(Ri, Q(t)), Lu = linEval(Li, Q(u)), Ru = linEval(Ri, Q(u));
    if (!cumple(Lt, op, Rt) || cumple(Lu, op, Ru)) return null;   // no debe pasar: la comprobación tiene que salir
    return {
      dentro: 'Comprueba con ' + num(t) + ': ' + qh(Lt) + rel(op) + qh(Rt) + ', sí',
      fuera: 'con ' + num(u) + ': ' + qh(Lu) + rel(op) + qh(Ru) + ', no'
    };
  }
  // Lo que se resuelve a partir de P·x + Bi op Qx·x + Bd: los pasos de agrupar y despejar, la respuesta y las falsas.
  function piezasResuelve(p, nivel) {
    var A = p.P - p.Qx, C = p.Bd - p.Bi, op = p.opG;
    if (A === 0) return null;
    var s = Q(C, A), opF = A < 0 ? voltea(op) : op;
    if ((!p.frac && s.d !== 1) || s.d > 12 || Math.abs(s.n) > (s.d === 1 ? LIM[nivel] : 40)) return null;
    var pasos = p.prev.slice(), fin = '<b>x' + rel(opF) + qh(s) + '</b>';
    var ax = A === 1 ? 'x' : cx(A);
    if (p.Qx !== 0) {
      pasos.push('Agrupa: ' + cx(p.P) + masX(-p.Qx) + relE(op) + suma(p.Bd, -p.Bi) + ', o sea ' + (A === 1 ? fin : ax + relE(op) + num(C)) + '.');
    } else if (p.Bi !== 0) {
      pasos.push((p.Bi > 0 ? 'Resta ' + p.Bi + ' de' : 'Suma ' + (-p.Bi) + ' a') + ' los dos lados: ' + ax + relE(op) + suma(p.Bd, -p.Bi) +
        ', o sea ' + (A === 1 ? fin : ax + relE(op) + num(C)) + '.');
    }
    if (A === -1) pasos.push('Multiplica por −1; es negativo, se voltea: ' + fin + '.');
    else if (A !== 1) pasos.push('Divide entre ' + num(A) + '; ' + (A > 0 ? 'es positivo, no se voltea: ' : 'es negativo, se voltea: ') + fin + '.');
    var g = { fijas: [], otras: [], respaldo: [] }, sTxt = qh(s);
    // voltear o no
    if (A < 0) {
      falsa(g, 'fijas', valX(op, s), (A === -1 ? 'Multiplicaste por −1' : 'Dividiste entre ' + num(A)) +
        ', que es negativo: la desigualdad se voltea. Queda <strong>x' + rel(opF) + sTxt + '</strong>.');
    } else {
      falsa(g, 'fijas', valX(voltea(op), s), A === 1
        ? 'Aquí nada la voltea: sumar o restar, aunque sea un negativo, no la voltea.'
        : 'Dividiste entre ' + A + ', que es positivo: no se voltea. Sólo se voltea entre un negativo.');
    }
    // el signo del número que pasa
    if (p.Bi !== 0) {
      var s1 = Q(p.Bd + p.Bi, A);
      falsa(g, grupoDe(s1, nivel, 'otras'), valX(opF, s1), 'El ' + num(p.Bi) + ' pasa al otro lado ' + (p.Bi > 0 ? 'restando' : 'sumando') +
        ': ' + ax + rel(op) + num(C) + ', no ' + num(p.Bd + p.Bi) + '.');
    }
    // el signo del término con x que pasa
    if (p.Qx !== 0 && p.P + p.Qx !== 0) {
      var A1 = p.P + p.Qx, s2 = Q(C, A1);
      falsa(g, grupoDe(s2, nivel, 'otras'), valX(A1 < 0 ? voltea(op) : op, s2), 'El ' + cx(p.Qx) + ' pasa a la izquierda ' + (p.Qx > 0 ? 'restando' : 'sumando') +
        ': ' + cx(p.P) + masX(-p.Qx) + ' = ' + cx(A) + ', no ' + cx(A1) + '.');
    }
    // restar en lugar de dividir; dividir al revés; dividir sin el signo
    if (A >= 2) falsa(g, 'otras', valX(opF, Q(C - A)), 'El ' + A + ' multiplica a la x: pasa dividiendo, no restando.');
    if (C !== 0 && Math.abs(A) >= 2) {
      var sR = Q(A, C);
      falsa(g, grupoDe(sR, nivel, 'otras'), valX(opF, sR), 'Dividiste al revés: es ' + num(C) + ' entre ' + num(A) + ', no ' + num(A) + ' entre ' + num(C) + '.');
    }
    if (A <= -2) {
      falsa(g, grupoDe(Q(C, -A), nivel, 'otras'), valX(op, Q(C, -A)), 'El ' + num(A) + ' pasa dividiendo con todo y su signo; como es negativo, se voltea: <strong>x' +
        rel(opF) + sTxt + '</strong>.');
    }
    // el igual
    falsa(g, A < 0 ? 'otras' : 'respaldo', valX(otroIgual(opF), s), A < 0
      ? 'Al voltear, el igual se queda: ' + SIM[op] + ' se vuelve ' + SIM[opF] + '.'
      : (incluye(opF) ? 'El símbolo lleva igual: el ' + sTxt + ' también la cumple.' : 'Con ' + SIM[opF] + ', el ' + sTxt + ' no la cumple: no lleva igual.'));
    // los errores de quitar paréntesis o fracciones
    p.errPrev.forEach(function (e) {
      var Ae = e.P - e.Qx, Ce = e.Bd - e.Bi, ope = e.opG || op;
      if (Ae === 0) return;
      var se = Q(Ce, Ae);
      falsa(g, grupoDe(se, nivel, e.grupo || 'otras'), valX(Ae < 0 ? voltea(ope) : ope, se), e.err);
    });
    return { correcta: valX(opF, s), opF: opF, s: s, pasos: pasos, grupos: g };
  }
  // Agrega la comprobación a los pasos, si cabe: en el nivel 2, el «porque» del reto llega hasta 170. Se comprueba en
  // la desigualdad del enunciado o, en un problema, en la que se plantea (p.chk), con números que tengan sentido
  // (p.dominio); si en un problema no hay uno, va sin comprobación.
  function conComprobacion(pasos, p, opF, s, nivel) {
    var k = p.chk || p, ch = comprueba(k.Li, k.op, k.Ri, deX(opF, s), p.dominio);
    if (!ch) return p.dominio ? pasos : null;
    var dos = ch.dentro + '; ' + ch.fuera + '.', uno = ch.dentro + '.';
    var base = largo(pasos.join(' '));
    if (nivel !== 2 || base + 1 + largo(dos) <= 170) return pasos.concat([dos]);
    if (base + 1 + largo(uno) <= 170) return pasos.concat([uno]);
    return pasos;
  }
  function cierraResuelve(p, nivel) {
    if (!p) return null;
    var r = piezasResuelve(p, nivel);
    if (!r) return null;
    var pasos = conComprobacion(r.pasos, p, r.opF, r.s, nivel);
    if (!pasos) return null;
    return armar(p.h, r.correcta, r.grupos, {
      ask: 'Resuelve', pasos: pasos,
      datos: { subtipo: p.tipo, claves: [claveR(p.Li, p.op, p.Ri)] }
    }, nivel);
  }

  // ax + b op c (o b + ax op c); con frac, el extremo es una fracción.
  function planLineal(nivel, frac) {
    var a = (coin() ? 1 : -1) * rint(2, frac ? 8 : 6), b = nz(-12, 12), C;
    if (frac) { do { C = nz(-30, 30); } while (C % a === 0); } else C = a * rint(-9, 9);
    var c = C + b, op = azar(OPS);
    if (Math.abs(c) > LIM[nivel]) return null;
    var izq = coin(0.35) ? num(b) + masX(a) : cx(a) + mas(b);
    return plan({
      tipo: frac ? 'extremo-fraccion' : (a < 0 ? 'negativo' : 'positivo'), h: izq + relE(op) + num(c),
      Li: lin(a, b), op: op, Ri: lin(0, c), P: a, Bi: b, Qx: 0, Bd: c, frac: frac
    });
  }
  // ax op c
  function planSolo(nivel) {
    var a = (coin() ? 1 : -1) * rint(2, 9), c = a * nz(-9, 9), op = azar(OPS);
    if (Math.abs(c) > LIM[nivel]) return null;
    return plan({ tipo: 'solo', h: cx(a) + relE(op) + num(c), Li: lin(a, 0), op: op, Ri: lin(0, c), P: a, Bi: 0, Qx: 0, Bd: c });
  }
  // x + b op c y −x + b op c
  function planUno() {
    var a = coin(0.65) ? 1 : -1, b = nz(-12, 12), c = rint(-15, 15), op = azar(OPS);
    var izq = coin(0.3) ? num(b) + masX(a) : cx(a) + mas(b);
    return plan({ tipo: a > 0 ? 'x-mas-b' : 'menos-x', h: izq + relE(op) + num(c), Li: lin(a, b), op: op, Ri: lin(0, c), P: a, Bi: b, Qx: 0, Bd: c });
  }
  // ax + b op cx + d
  function planLados(nivel) {
    var A = (coin(0.55) ? 1 : -1) * rint(1, 6), c2 = nz(-6, 6), a = A + c2;
    if (a === 0 || Math.abs(a) > 8) return null;
    var s = rint(-8, 8), b = rint(-10, 10), d = A * s + b, op = azar(OPS);
    if (Math.abs(d) > LIM[nivel] || (b === 0 && d === 0)) return null;
    var izq = b === 0 ? cx(a) : (coin(0.25) ? num(b) + masX(a) : cx(a) + mas(b));
    var der = d === 0 ? cx(c2) : (coin(0.25) ? num(d) + masX(c2) : cx(c2) + mas(d));
    return plan({ tipo: 'dos-lados', h: izq + relE(op) + der, Li: lin(a, b), op: op, Ri: lin(c2, d), P: a, Bi: b, Qx: c2, Bd: d });
  }
  // c op ax + b: la x a la derecha. Se lee desde la x: ax + b op' c.
  function planDerecha(nivel) {
    var a = (coin() ? 1 : -1) * rint(2, 6), b = nz(-12, 12), c = a * rint(-9, 9) + b, op = azar(OPS), opL = voltea(op);
    if (Math.abs(c) > LIM[nivel]) return null;
    var der = coin(0.35) ? num(b) + masX(a) : cx(a) + mas(b);
    return plan({
      tipo: 'x-a-la-derecha', h: num(c) + relE(op) + der, Li: lin(0, c), op: op, Ri: lin(a, b), P: a, Bi: b, Qx: 0, Bd: c, opG: opL,
      prev: ['Léela desde la x: ' + der + relE(opL) + num(c) + '.'],
      errPrev: [{ P: a, Bi: b, Qx: 0, Bd: c, opG: op, err: 'Al leerla desde la x, el símbolo se lee al revés: ' + num(c) + rel(op) + der + ' es ' + der + rel(opL) + num(c) + '.' }]
    });
  }
  // Con paréntesis: k(x + m) op c, k(x + m) op c₂x + d y n − k(x + m) op c.
  function planParentesis(nivel) {
    var v = azar(['k', 'k-lados', 'menos']), op = azar(OPS), m = nz(-6, 6), s = rint(-8, 8), k, c, h, o;
    if (v === 'k') {
      k = (coin(0.7) ? 1 : -1) * rint(2, 5);
      c = k * (s + m);
      if (Math.abs(c) > LIM[nivel] || c === 0) return null;
      h = kPar(k, m) + relE(op) + num(c);
      return plan({
        tipo: 'parentesis', h: h, Li: lin(k, k * m), op: op, Ri: lin(0, c), P: k, Bi: k * m, Qx: 0, Bd: c,
        prev: ['Quita el paréntesis; el ' + num(k) + ' multiplica a los dos: ' + cx(k) + mas(k * m) + relE(op) + num(c) + '.'],
        errPrev: [{ P: k, Bi: m, Qx: 0, Bd: c, err: 'El ' + num(k) + ' multiplica a la x y también al ' + num(m) + ': ' + kPar(k, m) + ' = ' + cx(k) + mas(k * m) + '.' }]
      });
    }
    if (v === 'k-lados') {
      k = (coin(0.7) ? 1 : -1) * rint(2, 5);
      var c2 = nz(-5, 5), A = k - c2;
      if (A === 0) return null;
      var d = A * s + k * m;
      if (Math.abs(d) > LIM[nivel]) return null;
      h = kPar(k, m) + relE(op) + (d === 0 ? cx(c2) : cx(c2) + mas(d));
      return plan({
        tipo: 'parentesis-lados', h: h, Li: lin(k, k * m), op: op, Ri: lin(c2, d), P: k, Bi: k * m, Qx: c2, Bd: d,
        prev: ['Quita el paréntesis; el ' + num(k) + ' multiplica a los dos: ' + cx(k) + mas(k * m) + relE(op) + (d === 0 ? cx(c2) : cx(c2) + mas(d)) + '.'],
        errPrev: [{ P: k, Bi: m, Qx: c2, Bd: d, err: 'El ' + num(k) + ' multiplica a la x y también al ' + num(m) + ': ' + kPar(k, m) + ' = ' + cx(k) + mas(k * m) + '.' }]
      });
    }
    // n − k(x + m) op c: el menos de adelante le cambia el signo a los dos de adentro.
    k = rint(1, 5);
    var n = nz(-9, 12), B = n - k * m;
    c = -k * s + B;
    if (Math.abs(c) > LIM[nivel] || B === 0) return null;
    h = num(n) + NBSP + MIN + NBSP + kPar(k, m) + relE(op) + num(c);
    o = plan({
      tipo: 'menos-parentesis', h: h, Li: lin(-k, B), op: op, Ri: lin(0, c), P: -k, Bi: B, Qx: 0, Bd: c,
      prev: ['Quita el paréntesis; ' + (k === 1 ? 'el menos le cambia el signo a los dos: ' : 'el ' + num(-k) + ' multiplica a los dos: ') + num(n) + masX(-k) + mas(-k * m) + relE(op) + num(c) +
        ', o sea ' + num(B) + masX(-k) + relE(op) + num(c) + '.'],
      errPrev: [{ P: -k, Bi: n + k * m, Qx: 0, Bd: c, err: 'El menos de adelante le cambia el signo a todo lo de adentro: ' + MIN + kPar(k, m) + ' = ' +
        cx(-k) + mas(-k * m) + '.' }]
    });
    return o;
  }
  // x/k + b op c (o −x/k + b op c)
  function planFracX(nivel) {
    var k = rint(2, 6), sg = coin(0.7) ? 1 : -1, b = nz(-9, 9), c = rint(-9, 9), op = azar(OPS);
    var s = sg * k * (c - b);
    if (s === 0 || Math.abs(s) > LIM[nivel] || Math.abs(k * c) > LIM[nivel]) return null;
    return plan({
      tipo: 'fraccion-x', h: (sg < 0 ? MIN : '') + fr('x', k) + mas(b) + relE(op) + num(c), Li: lin(Q(sg, k), b), op: op, Ri: lin(0, c),
      P: sg, Bi: k * b, Qx: 0, Bd: k * c, frac: true,
      prev: ['Multiplica los dos lados por ' + k + '; es positivo, no se voltea: ' + cx(sg) + mas(k * b) + relE(op) + num(k * c) + '.'],
      errPrev: [{ P: sg, Bi: b, Qx: 0, Bd: k * c, err: 'Al multiplicar por ' + k + ', cada término se multiplica: el ' + num(b) + ' también, y da ' + num(k * b) + '.' }]
    });
  }
  // (x + m)/k op c y (m − x)/k op c
  function planFracPar(nivel) {
    var k = rint(2, 6), sg = coin(0.7) ? 1 : -1, m = nz(-9, 9), c = nz(-6, 6), op = azar(OPS);
    var s = sg * (k * c - m);
    if (Math.abs(s) > LIM[nivel] || s === 0) return null;
    var arriba = sg > 0 ? 'x' + mas(m) : num(m) + masX(-1);
    return plan({
      tipo: 'fraccion-parentesis', h: fr(arriba, k) + relE(op) + num(c), Li: lin(Q(sg, k), Q(m, k)), op: op, Ri: lin(0, c),
      P: sg, Bi: m, Qx: 0, Bd: k * c, frac: true,
      prev: ['Multiplica los dos lados por ' + k + '; es positivo, no se voltea: ' + arriba + relE(op) + num(k * c) + '.'],
      errPrev: [{ P: sg, Bi: m, Qx: 0, Bd: c, err: 'Al multiplicar por ' + k + ', el ' + num(c) + ' del otro lado también se multiplica: da ' + num(k * c) + '.' }]
    });
  }
  // x/p ± x/q op c
  var PARES = [[2, 3], [2, 4], [2, 6], [3, 6], [3, 4], [4, 6], [2, 5]];
  function planFracDos(nivel) {
    var pq = barajar(azar(PARES)), p1 = pq[0], p2 = pq[1], L = mcm(p1, p2), sg = coin() ? 1 : -1;
    var A = L / p1 + sg * L / p2, c = nz(-6, 6), op = azar(OPS);
    if (A === 0 || Math.abs(L * c) > LIM[nivel]) return null;
    var s = Q(L * c, A);
    if (s.d > 6) return null;
    var izqH = fr('x', p1) + NBSP + (sg > 0 ? '+' : MIN) + NBSP + fr('x', p2);
    return plan({
      tipo: 'fraccion-dos', h: izqH + relE(op) + num(c), Li: lin(qs(Q(1, p1), Q(sg, p2)), 0), op: op, Ri: lin(0, c),
      P: A, Bi: 0, Qx: 0, Bd: L * c, frac: true,
      prev: ['Multiplica por ' + L + ', el mínimo común múltiplo de ' + p1 + ' y ' + p2 + ': ' + cx(L / p1) + masX(sg * L / p2) + relE(op) + num(L * c) +
        ', o sea ' + (A === 1 ? '<b>x' + rel(op) + num(L * c) + '</b>' : cx(A) + relE(op) + num(L * c)) + '.'],
      errPrev: [{ P: A, Bi: 0, Qx: 0, Bd: c, err: 'El ' + num(c) + ' también se multiplica por ' + L + ': da ' + num(L * c) + '.' }]
    });
  }
  // x/p + b op x/q + d
  function planFracLados(nivel) {
    var pq = barajar(azar(PARES)), p1 = pq[0], p2 = pq[1], L = mcm(p1, p2), A = L / p1 - L / p2;
    var b = rint(-6, 6), d = nz(-6, 6), op = azar(OPS);
    if (A === 0 || b === d) return null;
    var s = Q(L * (d - b), A);
    if (s.d > 6 || Math.abs(s.n) > LIM[nivel] || Math.abs(L * d) > LIM[nivel] || Math.abs(L * b) > LIM[nivel]) return null;
    var izq = b === 0 ? fr('x', p1) : fr('x', p1) + mas(b), der = fr('x', p2) + mas(d);
    return plan({
      tipo: 'fraccion-lados', h: izq + relE(op) + der, Li: lin(Q(1, p1), b), op: op, Ri: lin(Q(1, p2), d),
      P: L / p1, Bi: L * b, Qx: L / p2, Bd: L * d, frac: true,
      prev: ['Multiplica los dos lados por ' + L + ', el mínimo común múltiplo de ' + p1 + ' y ' + p2 + ': ' + cx(L / p1) + (b === 0 ? '' : mas(L * b)) + relE(op) +
        cx(L / p2) + mas(L * d) + '.'],
      errPrev: b === 0 ? [] : [{ P: L / p1, Bi: b, Qx: L / p2, Bd: d, err: 'Al multiplicar por ' + L + ', se multiplica cada término: el ' + num(b) + ' y el ' + num(d) +
        ' también.' }]
    });
  }
  // (a/k)x + b op c, escrita ax/k + b
  function planCoefFrac(nivel) {
    var k = rint(2, 7), a = rint(2, 5) * (coin(0.7) ? 1 : -1), b = nz(-9, 9), c = rint(-9, 9), op = azar(OPS);
    if (mcd(a, k) !== 1 || c === b) return null;
    var s = Q(k * (c - b), a);
    if (s.d > 6 || Math.abs(s.n) > LIM[nivel] || Math.abs(k * c) > LIM[nivel] || Math.abs(k * b) > LIM[nivel]) return null;
    return plan({
      tipo: 'coeficiente-fraccion', h: (a < 0 ? MIN : '') + fr(Math.abs(a) + 'x', k) + mas(b) + relE(op) + num(c), Li: lin(Q(a, k), b), op: op, Ri: lin(0, c),
      P: a, Bi: k * b, Qx: 0, Bd: k * c, frac: true,
      prev: ['Multiplica los dos lados por ' + k + '; es positivo, no se voltea: ' + cx(a) + mas(k * b) + relE(op) + num(k * c) + '.'],
      errPrev: [{ P: a, Bi: b, Qx: 0, Bd: k * c, err: 'Al multiplicar por ' + k + ', cada término se multiplica: el ' + num(b) + ' también, y da ' + num(k * b) + '.' }]
    });
  }
  function armaResuelve(nivel) {
    var f = sorteo(nivel === 1 ? [[planLineal, 4], [planSolo, 2], [planUno, 1.5]]
      : nivel === 2 ? [[planLados, 3], [planParentesis, 3], [planDerecha, 1.5], [planLineal, 1]]
        : [[planFracX, 2], [planFracPar, 2], [planFracDos, 1.5], [planFracLados, 1.5], [planCoefFrac, 1.5], [planLineal, 1.5]]);
    return cierraResuelve(f(nivel, nivel === 3 && f === planLineal), nivel);
  }

  /* ================= des-intervalo ================= */
  var TIPOS_I = {
    1: [['a-intervalo', 3], ['a-desigualdad', 3], ['a-recta', 2], ['de-recta', 2]],
    2: [['a-intervalo', 1.5], ['a-desigualdad', 1], ['a-recta', 1], ['de-recta', 1], ['al-reves', 2], ['doble-a-intervalo', 2],
      ['intervalo-a-doble', 1.5], ['recta-segmento', 1.5], ['pertenece', 2]],
    3: [['a-intervalo', 2], ['a-desigualdad', 1.5], ['a-recta', 1.5], ['de-recta', 1.5], ['al-reves', 1.5], ['doble-a-intervalo', 1.5],
      ['recta-segmento', 1.5], ['pertenece', 1.5]]
  };
  // Un extremo: un entero o, en el nivel 3, una fracción con denominador de 2 a 5.
  // Entre desde y hasta; las fracciones, además, entre −8 y 8.
  function extremo(nivel, desde, hasta) {
    var lo = Math.max(desde, -8), hi = Math.min(hasta, 8);
    if (nivel === 3 && lo < hi && coin(0.75)) {
      var d = rint(2, 5), n;
      do { n = rint(lo * d, hi * d); } while (n % d === 0);
      return Q(n, d);
    }
    return Q(rint(desde, hasta));
  }
  // El texto de un error de corchete o de lado para el conjunto c.
  function errCorchete(c) {
    var e = c.lo || c.hi, dentro = c.lo ? c.loIn : c.hiIn;
    return dentro ? 'El ' + qh(e) + ' entra: va con corchete.' : 'El ' + qh(e) + ' no entra: va con paréntesis.';
  }
  function errLado(c) {
    return c.lo ? 'Son los mayores que ' + qh(c.lo) + ': de ' + qh(c.lo) + ' hacia la derecha, hasta ∞.'
      : 'Son los menores que ' + qh(c.hi) + ': de −∞ hasta ' + qh(c.hi) + ', hacia la izquierda.';
  }
  function otroLado(c) { return c.lo ? conj(null, false, c.lo, c.loIn) : conj(c.hi, c.hiIn, null, false); }
  function otroPunto(c) { return c.lo ? conj(c.lo, !c.loIn, null, false) : conj(null, false, c.hi, !c.hiIn); }
  function opDe(c) { return c.lo ? (c.loIn ? '>=' : '>') : (c.hiIn ? '<=' : '<'); }
  // Los pasos de leer un rayo: el punto y hacia dónde.
  function leeRayo(c) {
    var e = qh(c.lo || c.hi), dentro = c.lo ? c.loIn : c.hiIn;
    return 'El ' + e + (dentro ? ' entra: punto relleno y corchete' : ' no entra: punto hueco y paréntesis') + '; ' +
      (c.lo ? 'son los mayores, a la derecha, hasta ∞' : 'son los menores, a la izquierda, desde −∞');
  }
  function armaIntervalo(nivel) {
    var tipo = sorteo(TIPOS_I[nivel]), op, e, c, g = { fijas: [], otras: [], respaldo: [] }, enun, ask, correcta, pasos, a, b, op1, op2;
    if (tipo === 'a-intervalo' || tipo === 'a-desigualdad' || tipo === 'a-recta' || tipo === 'de-recta' || tipo === 'al-reves') {
      // En el nivel 1 sólo hay estos cuatro tipos, y comparten la clave (el intervalo): de −20 a 20, para que sobren
      // aunque la lección y la tarea quiten los suyos.
      op = azar(OPS); e = nivel === 1 ? extremo(1, -20, 20) : extremo(nivel, -15, 15); c = deX(op, e);
      var conCorchete = c.lo ? itv(c.loIn ? '[' : '(', c.lo, null, ']') : itv('[', null, c.hi, c.hiIn ? ']' : ')');
      if (tipo === 'a-intervalo') {
        enun = valX(op, e).h; ask = 'Escríbela como intervalo'; correcta = itvDe(c);
        falsa(g, 'otras', itvDe(otroPunto(c)), errCorchete(c));
        falsa(g, 'otras', itvDe(otroLado(c)), errLado(c));
        falsa(g, 'otras', conCorchete, 'El infinito nunca lleva corchete: no es un número que se alcance.');
        falsa(g, 'respaldo', itvDe(otroPunto(otroLado(c))), errLado(c) + ' ' + errCorchete(c));
        pasos = [leeRayo(c) + '. Queda <b>' + correcta.h + '</b>.'];
      } else if (tipo === 'a-desigualdad') {
        enun = itvDe(c).h; ask = 'Escríbela como desigualdad'; correcta = valX(op, e);
        falsa(g, 'otras', valX(otroIgual(op), e), (incluye(op) ? 'El corchete dice que el ' + qh(e) + ' entra: lleva igual.' : 'El paréntesis dice que el ' + qh(e) +
          ' no entra: sin igual.'));
        falsa(g, 'otras', valX(voltea(op), e), errLado(c));
        falsa(g, 'otras', valX(voltea(otroIgual(op)), e), errLado(c) + ' ' + (incluye(op) ? 'Y el corchete dice que el ' + qh(e) + ' entra.' : 'Y el paréntesis dice que no entra.'));
        pasos = [leeRayo(c) + '. Queda <b>' + correcta.h + '</b>.'];
      } else if (tipo === 'a-recta') {
        enun = valX(op, e).h; ask = 'Su recta numérica'; correcta = valRecta(c);
        falsa(g, 'otras', valRecta(otroPunto(c)), (incluye(op) ? 'Con ' + SIM[op] + ' el ' + qh(e) + ' entra: punto relleno.' : 'Con ' + SIM[op] + ' el ' + qh(e) +
          ' no entra: punto hueco.'));
        falsa(g, 'otras', valRecta(otroLado(c)), errLado(c));
        falsa(g, 'otras', valRecta(otroPunto(otroLado(c))), errLado(c) + ' ' + (incluye(op) ? 'Y el punto va relleno.' : 'Y el punto va hueco.'));
        pasos = [leeRayo(c) + '.'];
      } else if (tipo === 'de-recta') {
        enun = recta(c); ask = 'Qué desigualdad muestra la recta'; correcta = valX(op, e);
        falsa(g, 'otras', valX(otroIgual(op), e), incluye(op) ? 'El punto es relleno: el ' + qh(e) + ' entra, lleva igual.' : 'El punto es hueco: el ' + qh(e) +
          ' no entra, sin igual.');
        falsa(g, 'otras', valX(voltea(op), e), 'Está pintada hacia la ' + (c.lo ? 'derecha: son los mayores.' : 'izquierda: son los menores.'));
        falsa(g, 'otras', valX(voltea(otroIgual(op)), e), 'Está pintada hacia la ' + (c.lo ? 'derecha' : 'izquierda') + ', y el punto es ' + (incluye(op) ? 'relleno.' : 'hueco.'));
        pasos = [leeRayo(c) + '. Queda <b>' + correcta.h + '</b>.'];
      } else {
        // c op x: se lee desde la x.
        var opL = voltea(op);
        c = deX(opL, e);
        enun = qh(e) + rel(op) + 'x';
        if (coin()) {
          ask = 'Escríbela con la incógnita a la izquierda'; correcta = valX(opL, e);
          falsa(g, 'fijas', valX(op, e), 'Al leerla desde la x, el símbolo se lee al revés: ' + qh(e) + rel(op) + 'x es x' + rel(opL) + qh(e) + '.');
          falsa(g, 'otras', valX(otroIgual(opL), e), incluye(op) ? 'El símbolo lleva igual: el ' + qh(e) + ' entra.' : 'El símbolo no lleva igual: el ' + qh(e) + ' no entra.');
          falsa(g, 'otras', valX(otroIgual(op), e), 'Al leerla desde la x, el símbolo se lee al revés, y el igual se queda como está.');
          pasos = [qh(e) + rel(op) + 'x se lee desde la x, con el símbolo al revés: <b>' + correcta.h + '</b>.'];
        } else {
          ask = 'Escríbela como intervalo'; correcta = itvDe(c);
          falsa(g, 'fijas', itvDe(otroLado(c)), 'Se lee desde la x: ' + qh(e) + rel(op) + 'x es x' + rel(opL) + qh(e) + '. ' + errLado(c));
          falsa(g, 'otras', itvDe(otroPunto(c)), errCorchete(c));
          falsa(g, 'otras', itvDe(otroPunto(otroLado(c))), 'Se lee desde la x: x' + rel(opL) + qh(e) + '. ' + errCorchete(c));
          pasos = ['Desde la x: x' + rel(opL) + qh(e) + '. ' + leeRayo(c) + '. Queda <b>' + correcta.h + '</b>.'];
        }
      }
      return armar(enun, correcta, g, { ask: ask, pasos: pasos, texto: false, datos: { subtipo: tipo, claves: [claveI(c)] } }, nivel);
    }
    // Un segmento: de a a b, con 1 a 9 de largo.
    a = extremo(nivel, -9, 7);
    b = qs(a, Q(rint(nivel === 3 ? 2 : 1, 9)));
    if (nivel === 3 && coin()) b = extremo(nivel, Math.ceil(qv(a)) + 1, Math.ceil(qv(a)) + 8);
    if (qcmp(b, a) <= 0 || qv(b) - qv(a) < (a.d !== 1 || b.d !== 1 ? 1.5 : 1)) return null;
    op1 = azar(['<', '<=']); op2 = azar(['<', '<=']);
    c = conj(a, op1 === '<=', b, op2 === '<=');
    var otras = [[!c.loIn, c.hiIn], [c.loIn, !c.hiIn], [!c.loIn, !c.hiIn]];
    var porque = function (cc) {
      return (cc.loIn !== c.loIn ? 'El ' + qh(a) + (c.loIn ? ' entra: corchete.' : ' no entra: paréntesis.') : '') +
        (cc.hiIn !== c.hiIn ? (cc.loIn !== c.loIn ? ' ' : '') + 'El ' + qh(b) + (c.hiIn ? ' entra: corchete.' : ' no entra: paréntesis.') : '');
    };
    var leeSeg = 'El ' + qh(a) + (c.loIn ? ' entra' : ' no entra') + ' y el ' + qh(b) + (c.hiIn ? ' entra' : ' no entra') + ': ';
    if (tipo === 'doble-a-intervalo') {
      enun = qh(a) + relE(op1) + 'x' + relE(op2) + qh(b); ask = 'Escríbela como intervalo'; correcta = itvDe(c);
      otras.forEach(function (o) { var cc = conj(a, o[0], b, o[1]); falsa(g, 'otras', itvDe(cc), porque(cc)); });
      pasos = [leeSeg + '<b>' + correcta.h + '</b>.'];
    } else if (tipo === 'intervalo-a-doble') {
      enun = itvDe(c).h; ask = 'Escríbela como desigualdad'; correcta = valDoble(a, op1, b, op2);
      otras.forEach(function (o) {
        var cc = conj(a, o[0], b, o[1]);
        falsa(g, 'otras', valDoble(a, o[0] ? '<=' : '<', b, o[1] ? '<=' : '<'), porque(cc).replace(/corchete/g, 'lleva igual').replace(/paréntesis/g, 'sin igual'));
      });
      pasos = [leeSeg + '<b>' + correcta.h + '</b>.'];
    } else if (tipo === 'recta-segmento') {
      enun = recta(c); ask = 'Escríbela como intervalo'; correcta = itvDe(c);
      otras.forEach(function (o) {
        var cc = conj(a, o[0], b, o[1]);
        falsa(g, 'otras', itvDe(cc), porque(cc).replace(/ entra: corchete/g, ' entra: punto relleno, corchete').replace(/ no entra: paréntesis/g, ' no entra: punto hueco, paréntesis'));
      });
      pasos = ['Punto relleno, el número entra; hueco, no. ' + leeSeg + '<b>' + correcta.h + '</b>.'];
    } else {
      // pertenece: qué número está en el intervalo. La correcta, un entero de adentro (a veces, el extremo que entra);
      // las falsas, enteros de afuera: el extremo que no entra, sus vecinos y uno lejos, del otro lado.
      if (coin(0.35)) { op = azar(OPS); e = extremo(nivel, -12, 12); c = deX(op, e); }
      enun = itvDe(c).h;
      var vLo = c.lo ? qv(c.lo) : null, vHi = c.hi ? qv(c.hi) : null, adentro = [], queEntran = [], t;
      for (t = Math.floor(vLo !== null ? vLo : vHi - 9) - 1; t <= Math.ceil(vHi !== null ? vHi : vLo + 9) + 1; t++) if (enConj(c, Q(t))) adentro.push(t);
      [[c.lo, c.loIn], [c.hi, c.hiIn]].forEach(function (p) { if (p[0] && p[1] && p[0].d === 1) queEntran.push(p[0].n); });
      if (!adentro.length) return null;
      var bien = queEntran.length && coin(0.45) ? azar(queEntran) : azar(adentro.slice(0, 4).concat(adentro.slice(-4)));
      correcta = valN(Q(bien));
      [[c.lo, c.loIn], [c.hi, c.hiIn]].forEach(function (p) {
        if (p[0] && !p[1] && p[0].d === 1) falsa(g, 'fijas', valN(p[0]), 'El ' + qh(p[0]) + ' lleva paréntesis: no entra.');
      });
      [1, 2, 3].forEach(function (d) {
        var u;
        if (c.lo) { u = Math.ceil(vLo) - d; if (u < vLo) falsa(g, d === 1 ? 'otras' : 'respaldo', valN(Q(u)), 'El ' + num(u) + ' es menor que ' + qh(c.lo) + ': queda afuera.'); }
        if (c.hi) { u = Math.floor(vHi) + d; if (u > vHi) falsa(g, d === 1 ? 'otras' : 'respaldo', valN(Q(u)), 'El ' + num(u) + ' es mayor que ' + qh(c.hi) + ': queda afuera.'); }
      });
      if (!c.hi) { t = Math.ceil(vLo) - rint(4, 9); falsa(g, 'otras', valN(Q(t)), errLado(c)); }
      if (!c.lo) { t = Math.floor(vHi) + rint(4, 9); falsa(g, 'otras', valN(Q(t)), errLado(c)); }
      pasos = [(c.lo && c.hi ? leeSeg.replace(/: $/, '') : leeRayo(c)) + '. Sólo el <b>' + correcta.h + '</b> está adentro.'];
      ask = 'Qué número está en el intervalo';
    }
    return armar(enun, correcta, g, { ask: ask, pasos: pasos, texto: false, datos: { subtipo: tipo, claves: [claveI(c)] } }, nivel);
  }

  /* ================= des-dobles =================
     Cada plan da lo que se ve y la doble ya sin fracciones, en enteros: LO op1 a·x + b op2 HI, de menor a mayor
     (op1 y op2 son < o <=). */
  function planDoble(nivel) {
    var f = sorteo(nivel === 1 ? [['mas', 1.5], ['por', 1.5], ['por-mas', 3]]
      : nivel === 2 ? [['por-mas', 2], ['negativo', 4], ['mas', 0.7], ['por', 0.7]]
        : [['fraccion', 2], ['extremo-fraccion', 2], ['fraccion-negativa', 1.5], ['negativo', 1]]);
    var op1 = azar(['<', '<=']), op2 = azar(['<', '<=']), s1 = rint(-9, 5), s2 = s1 + rint(1, 7), a, b, LO, HI, mid, h, prev = [], errPrev = [], k;
    if (f === 'mas' || f === 'por' || f === 'por-mas') {
      a = f === 'mas' ? 1 : rint(2, 5); b = f === 'por' ? 0 : nz(-9, 9);
      LO = a * s1 + b; HI = a * s2 + b;
      mid = a === 1 ? 'x' + mas(b) : (b === 0 ? cx(a) : (coin(0.25) ? num(b) + masX(a) : cx(a) + mas(b)));
      h = num(LO) + relE(op1) + mid + relE(op2) + num(HI);
      return { tipo: f, h: h, lo: Q(LO), op1: op1, mid: lin(a, b), op2: op2, hi: Q(HI), LO: LO, a: a, b: b, HI: HI, prev: prev, errPrev: errPrev };
    }
    if (f === 'negativo') {
      // LO op1 b − a·x op2 HI: con x entre s1 y s2, b − a·x va de b − a·s2 a b − a·s1.
      a = -rint(1, 5); b = rint(-6, 9);
      var in1 = coin(), in2 = coin();
      LO = a * s2 + b; HI = a * s1 + b; op1 = in2 ? '<=' : '<'; op2 = in1 ? '<=' : '<';
      mid = b === 0 ? cx(a) : (coin(0.6) ? num(b) + masX(a) : cx(a) + mas(b));
      h = num(LO) + relE(op1) + mid + relE(op2) + num(HI);
      return { tipo: f, h: h, lo: Q(LO), op1: op1, mid: lin(a, b), op2: op2, hi: Q(HI), LO: LO, a: a, b: b, HI: HI, prev: prev, errPrev: errPrev };
    }
    if (f === 'fraccion' || f === 'fraccion-negativa') {
      // lo op1 (x + m)/k op2 hi, o (m − x)/k: por k, LO = k·lo y HI = k·hi.
      k = rint(2, 5); var m = nz(-9, 9), lo = rint(-6, 3), hi = lo + rint(1, 4);
      a = f === 'fraccion' ? 1 : -1; b = m; LO = k * lo; HI = k * hi;
      var arriba = a > 0 ? 'x' + mas(m) : num(m) + masX(-1);
      h = num(lo) + relE(op1) + fr(arriba, k) + relE(op2) + num(hi);
      prev = ['Multiplica las tres partes por ' + k + '; es positivo, no se voltea: ' + num(LO) + relE(op1) + arriba + relE(op2) + num(HI) + '.'];
      errPrev = [{ LO: lo, HI: hi, err: 'Al multiplicar por ' + k + ', se multiplican las tres partes: también el ' + num(lo) + ' y el ' + num(hi) + '.' }];
      return { tipo: f, h: h, lo: Q(lo), op1: op1, mid: lin(Q(a, k), Q(m, k)), op2: op2, hi: Q(hi), LO: LO, a: a, b: b, HI: HI, prev: prev, errPrev: errPrev, frac: true };
    }
    // extremo-fraccion: LO op1 a·x + b op2 HI con extremos que son fracciones.
    a = rint(2, 6) * (coin(0.75) ? 1 : -1); b = nz(-9, 9);
    LO = rint(-20, 10); HI = LO + rint(Math.abs(a) + 1, 3 * Math.abs(a));
    if ((LO - b) % a === 0 && (HI - b) % a === 0) return null;
    mid = coin(0.25) ? num(b) + masX(a) : cx(a) + mas(b);
    h = num(LO) + relE(op1) + mid + relE(op2) + num(HI);
    return { tipo: f, h: h, lo: Q(LO), op1: op1, mid: lin(a, b), op2: op2, hi: Q(HI), LO: LO, a: a, b: b, HI: HI, prev: prev, errPrev: errPrev, frac: true };
  }
  // La solución de LO op1 a·x + b op2 HI.
  function solDoble(LO, op1, a, b, op2, HI) {
    var l = Q(LO - b, a), h = Q(HI - b, a);
    return a > 0 ? conj(l, op1 === '<=', h, op2 === '<=') : conj(h, op2 === '<=', l, op1 === '<=');
  }
  function armaDobles(nivel) {
    var d = planDoble(nivel);
    if (!d) return null;
    var a = d.a, b = d.b, LO = d.LO, HI = d.HI, op1 = d.op1, op2 = d.op2;
    var sol = solDoble(LO, op1, a, b, op2, HI), correcta = itvDe(sol);
    var lim = LIM[nivel];
    if ([sol.lo, sol.hi].some(function (e) { return e.d > 6 || Math.abs(e.n) > lim; })) return null;
    if (!d.frac && (sol.lo.d !== 1 || sol.hi.d !== 1)) return null;
    var l2 = LO - b, h2 = HI - b, pasos = d.prev.slice(), ax = a === 1 ? 'x' : cx(a);
    if (b !== 0) pasos.push((b > 0 ? 'Resta ' + b + ' en' : 'Suma ' + (-b) + ' en') + ' las tres partes: ' + num(l2) + relE(op1) + ax + relE(op2) + num(h2) + '.');
    var lQ = Q(l2, a), hQ = Q(h2, a);
    if (a >= 2) pasos.push('Divide entre ' + a + ': ' + qh(lQ) + relE(op1) + 'x' + relE(op2) + qh(hQ) + ', o sea <b>' + correcta.h + '</b>.');
    else if (a === 1) pasos[pasos.length - 1] = pasos[pasos.length - 1].replace(/\.$/, ', o sea <b>' + correcta.h + '</b>.');
    else {
      pasos.push((a === -1 ? 'Por −1' : 'Divide entre ' + num(a)) + '; es negativo, se voltean las dos: ' + qh(lQ) + relE(voltea(op1)) + 'x' + relE(voltea(op2)) + qh(hQ) + '.');
      pasos.push('De menor a mayor: ' + qh(hQ) + relE(op2) + 'x' + relE(op1) + qh(lQ) + ', o sea <b>' + correcta.h + '</b>.');
    }
    var g = { fijas: [], otras: [], respaldo: [] };
    function conjDe(L2, H2, aa) { var lq = Q(L2, aa), hq = Q(H2, aa); return aa > 0 ? conj(lq, op1 === '<=', hq, op2 === '<=') : conj(hq, op2 === '<=', lq, op1 === '<='); }
    function bueno(c) { return !!c && !!c.lo && !!c.hi && qcmp(c.lo, c.hi) < 0 && c.lo.d <= 6 && c.hi.d <= 6 && (d.frac || (c.lo.d === 1 && c.hi.d === 1)); }
    function falsaC(grupo, c, err) { if (bueno(c)) falsa(g, grupo, itvDe(c), err); }
    // no voltear: queda del mayor al menor, con cada símbolo en su lugar
    if (a < 0) {
      falsa(g, 'fijas', itv(op1 === '<=' ? '[' : '(', lQ, hQ, op2 === '<=' ? ']' : ')'), 'Al dividir entre ' + num(a) + ' no volteaste: quedó ' + qh(lQ) + rel(op1) + 'x' +
        rel(op2) + qh(hQ) + ', del mayor al menor. Se voltean las dos: ' + qh(hQ) + rel(op2) + 'x' + rel(op1) + qh(lQ) + '.');
    }
    // los corchetes
    [[!sol.loIn, sol.hiIn], [sol.loIn, !sol.hiIn], [!sol.loIn, !sol.hiIn]].forEach(function (o, i) {
      var cc = conj(sol.lo, o[0], sol.hi, o[1]);
      var t = (cc.loIn !== sol.loIn ? 'El ' + qh(sol.lo) + (sol.loIn ? ' entra: corchete.' : ' no entra: paréntesis.') : '') +
        (cc.hiIn !== sol.hiIn ? (cc.loIn !== sol.loIn ? ' ' : '') + 'El ' + qh(sol.hi) + (sol.hiIn ? ' entra: corchete.' : ' no entra: paréntesis.') : '');
      if (a < 0) t += ' Al voltear, cada símbolo se queda con su número.';
      falsa(g, i === 2 ? 'respaldo' : 'otras', itvDe(cc), t);
    });
    if (b !== 0) {
      falsaC('otras', conjDe(LO + b, HI + b, a), 'El ' + num(b) + ' pasa ' + (b > 0 ? 'restando' : 'sumando') + ' en las tres partes: ' + num(l2) + ' y ' + num(h2) + '.');
      if (a !== 1) falsaC('otras', conjDe(LO, HI, a), 'Lo que haces en medio, hazlo en las tres partes: el ' + num(b) + ' se ' + (b > 0 ? 'resta' : 'suma') + ' también en los extremos.');
    }
    if (Math.abs(a) >= 2 && a > 0) falsaC('otras', conj(Q(l2), op1 === '<=', Q(h2), op2 === '<='), 'Se divide entre ' + a + ' en las tres partes, no sólo en medio.');
    if (a <= -2) falsaC('otras', conj(Q(l2, -a), op1 === '<=', Q(h2, -a), op2 === '<='), 'El ' + num(a) + ' divide con todo y su signo, y como es negativo, se voltean las dos.');
    d.errPrev.forEach(function (e) { falsaC('otras', conjDe(e.LO - b, e.HI - b, a), e.err); });
    return armar(d.h, correcta, g, {
      ask: 'Resuelve y escribe el intervalo', pasos: pasos,
      datos: { subtipo: d.tipo, claves: [claveD(d.lo, op1, d.mid, op2, d.hi)] }
    }, nivel);
  }

  /* ================= des-palabras ================= */
  var VECES = { 2: 'doble', 3: 'triple', 4: 'cuádruple', 5: 'quíntuple' };
  var PARTE = { 2: 'mitad', 3: 'tercera parte', 4: 'cuarta parte', 5: 'quinta parte' };
  // Las frases: lo que dice, la expresión (h y lin) y su error de estructura (lo que se escribe si se lee mal).
  // P·x + Bi es la expresión ya sin paréntesis ni fracciones, por mult (el denominador).
  function sujeto(nivel) {
    var t = azar(nivel === 1 ? ['suma', 'resta', 'por', 'por-mas', 'por-menos'] : nivel === 2
      ? ['suma', 'resta', 'por-mas', 'por-menos', 'suma-por', 'resta-por', 'menos-por']
      : ['por-mas', 'por-menos', 'suma-por', 'resta-por', 'menos-por', 'mitad', 'mitad-mas']);
    var m = rint(1, 12), k = rint(2, nivel === 1 ? 4 : 5), S = {};
    if (t === 'suma') S = { txt: 'Un número aumentado en ' + m, h: 'x' + mas(m), lin: lin(1, m), mal: { h: 'x' + mas(-m), lin: lin(1, -m), err: '«Aumentado en ' + m + '» suma: x' + mas(m) + '.' } };
    else if (t === 'resta') S = { txt: 'Un número disminuido en ' + m, h: 'x' + mas(-m), lin: lin(1, -m), mal: { h: 'x' + mas(m), lin: lin(1, m), err: '«Disminuido en ' + m + '» resta: x' + mas(-m) + '.' } };
    else if (t === 'por') S = { txt: 'El ' + VECES[k] + ' de un número', h: cx(k), lin: lin(k, 0), mal: { h: 'x' + mas(k), lin: lin(1, k), err: '«El ' + VECES[k] + '» multiplica por ' + k + ': ' + cx(k) + '.' } };
    else if (t === 'por-mas') S = { txt: 'El ' + VECES[k] + ' de un número, aumentado en ' + m + ',', h: cx(k) + mas(m), lin: lin(k, m), mal: { h: kPar(k, m), lin: lin(k, k * m), err: 'Primero el ' + VECES[k] + ' del número y luego se le suma ' + m + ': ' + cx(k) + mas(m) + ', sin paréntesis.' } };
    else if (t === 'por-menos') S = { txt: 'El ' + VECES[k] + ' de un número, menos ' + m + ',', h: cx(k) + mas(-m), lin: lin(k, -m), mal: { h: kPar(k, -m), lin: lin(k, -k * m), err: 'Primero el ' + VECES[k] + ' del número y luego se le resta ' + m + ': ' + cx(k) + mas(-m) + ', sin paréntesis.' } };
    else if (t === 'suma-por') S = { txt: 'El ' + VECES[k] + ' de la suma de un número y ' + m, h: kPar(k, m), lin: lin(k, k * m), mal: { h: cx(k) + mas(m), lin: lin(k, m), err: 'Es el ' + VECES[k] + ' de toda la suma: ' + kPar(k, m) + '.' } };
    else if (t === 'resta-por') S = { txt: 'El ' + VECES[k] + ' de la diferencia de un número y ' + m, h: kPar(k, -m), lin: lin(k, -k * m), mal: { h: cx(k) + mas(-m), lin: lin(k, -m), err: 'Es el ' + VECES[k] + ' de toda la diferencia: ' + kPar(k, -m) + '.' } };
    else if (t === 'menos-por') S = { txt: m + ' menos el ' + VECES[k] + ' de un número', h: num(m) + masX(-k), lin: lin(-k, m), mal: { h: cx(k) + mas(-m), lin: lin(k, -m), err: 'Primero va el ' + m + ', y a él se le resta el ' + VECES[k] + ': ' + num(m) + masX(-k) + '.' } };
    else if (t === 'mitad') S = { txt: 'La ' + PARTE[k] + ' de un número', h: fr('x', k), lin: lin(Q(1, k), 0), mult: k, mal: { h: cx(k), lin: lin(k, 0), err: 'La ' + PARTE[k] + ' divide entre ' + k + ': ' + fr('x', k) + '.' } };
    else S = { txt: 'La ' + PARTE[k] + ' de un número, más ' + m + ',', h: fr('x', k) + mas(m), lin: lin(Q(1, k), m), mult: k, mal: { h: fr('x' + mas(m), k), lin: lin(Q(1, k), Q(m, k)), err: 'Sólo el número se divide entre ' + k + '; el ' + m + ' se suma después: ' + fr('x', k) + mas(m) + '.' } };
    S.tipo = t; S.k = k; S.m = m; S.mult = S.mult || 1;
    return S;
  }
  var RELS = [
    { id: 'al-menos', txt: 'es al menos', op: '>=', dice: '«Al menos»', mal: [['>', 'incluye al número: es ≥, no &gt;.'], ['<=', 'es ese número o más: ≥.']] },
    { id: 'a-lo-mas', txt: 'es a lo más', op: '<=', dice: '«A lo más»', mal: [['<', 'incluye al número: es ≤, no &lt;.'], ['>=', 'es ese número o menos: ≤.']] },
    { id: 'mas-de', txt: 'es más de', op: '>', dice: '«Más de»', mal: [['>=', 'no incluye al número: es &gt;, sin igual.'], ['<', 'es &gt;: los que pasan del número.']] },
    { id: 'menos-de', txt: 'es menos de', op: '<', dice: '«Menos de»', mal: [['<=', 'no incluye al número: es &lt;, sin igual.'], ['>', 'es &lt;: los que no llegan al número.']] },
    { id: 'no-mas-de', txt: 'no es más de', op: '<=', dice: '«No más de»', mal: [['<', 'incluye al número: es ≤, no &lt;.'], ['>', 'lleva un «no»: no pasa del número, es ≤.']] }
  ];
  // La expresión de un sujeto como plan de des-resuelve: sin paréntesis ni fracciones, por su denominador.
  function planDeSujeto(S, op, c, h) {
    var L = S.lin, mult = S.mult, P = L.a.n * mult / L.a.d, Bi = L.b.n * mult / L.b.d, prev = [];
    if (S.tipo === 'suma-por' || S.tipo === 'resta-por') prev.push('Quita el paréntesis: ' + cx(P) + mas(Bi) + relE(op) + num(c) + '.');
    if (mult > 1) {
      prev.push('Multiplica los dos lados por ' + mult + '; es positivo, no se voltea: ' + (P === 1 && Bi === 0 ? '<b>x' + rel(op) + num(mult * c) + '</b>'
        : (P === 1 ? 'x' : cx(P)) + (Bi === 0 ? '' : mas(Bi)) + relE(op) + num(mult * c)) + '.');
    }
    return plan({ tipo: S.tipo, h: h, Li: L, op: op, Ri: lin(0, c), P: P, Bi: Bi, Qx: 0, Bd: mult * c, frac: false, prev: prev });
  }
  // Los problemas. Cada uno se vuelve una desigualdad de primer grado con solución entera: una edad (x + m op c), un
  // promedio ((suma + x)/n op p), un perímetro (2x + 2L op T) y compras, ahorros, un plan de celular y los puntos de
  // un juego (fijo + pp·x op T). dominio: los números que tienen sentido para comprobar (una calificación, de 0 a 10).
  var NOMBRES = ['Luis', 'Ana', 'Sofía', 'Diego', 'Mariana', 'Pablo', 'Valeria', 'Iván'];
  var FRASE = { 'al-menos': 'al menos', 'a-lo-mas': 'a lo más', 'mas-de': 'más de', 'menos-de': 'menos de', 'no-mas-de': 'no más de' };
  function historia(nivel) {
    var id = nivel === 2 ? 'edad' : azar(['edad', 'promedio', 'promedio4', 'plumas', 'ahorro', 'celular', 'rectangulo', 'puntos']);
    var R, op, txt, s, p, a, c2, T, n, pp, L, m, P;
    if (id === 'edad') {
      R = azar(RELS.slice(0, 4)); m = rint(2, 15); c2 = rint(12, 40); n = azar(NOMBRES); op = R.op;
      if (c2 - m < 3) return null;
      txt = 'Dentro de ' + m + ' años, ' + n + ' tendrá ' + FRASE[R.id] + ' ' + c2 + ' años. Si hoy tiene x años, ¿qué cumple x?';
      P = plan({ tipo: 'edad', h: txt, Li: lin(1, m), op: op, Ri: lin(0, c2), P: 1, Bi: m, Qx: 0, Bd: c2, dominio: [0, 99],
        prev: ['Plantea: x' + mas(m) + relE(op) + c2 + '.'] });
      return { P: P, R: R, lim: 60 };
    }
    if (id === 'promedio' || id === 'promedio4') {
      var cuantos = id === 'promedio' ? 3 : 4, notas = [];
      p = rint(6, 9);
      for (var i = 0; i < cuantos - 1; i++) notas.push(rint(5, 10));
      var sumaN = notas.reduce(function (x, y) { return x + y; }, 0);
      s = cuantos * p - sumaN;
      R = coin(0.8) ? RELS[0] : RELS[2]; op = R.op;
      if (s < 1 || s > (R.id === 'al-menos' ? 10 : 9)) return null;
      txt = 'Para exentar, tu promedio en ' + (cuantos === 3 ? 'tres' : 'cuatro') + ' exámenes debe ser ' + FRASE[R.id] + ' ' + p + '. Llevas ' +
        notas.slice(0, -1).join(', ') + ' y ' + notas[notas.length - 1] + '. Si x es tu calificación en el último, ¿qué cumple x?';
      P = plan({
        tipo: id, h: txt, Li: lin(Q(1, cuantos), Q(sumaN, cuantos)), op: op, Ri: lin(0, p), P: 1, Bi: sumaN, Qx: 0, Bd: cuantos * p,
        chk: { Li: lin(1, sumaN), op: op, Ri: lin(0, cuantos * p) }, dominio: [0, 10],
        prev: ['Plantea: ' + fr(notas.join(' + ') + ' + x', cuantos) + relE(op) + p + '.',
          'Multiplica por ' + cuantos + '; es positivo, no se voltea: ' + sumaN + ' + x' + relE(op) + (cuantos * p) + '.'],
        errPrev: [{ P: 1, Bi: sumaN, Qx: 0, Bd: p, err: 'El promedio es la suma entre ' + cuantos + ': al quitar el ' + cuantos + ', el ' + p +
          ' también se multiplica, y da ' + (cuantos * p) + '.' }]
      });
      return { P: P, R: R, lim: 60 };
    }
    if (id === 'rectangulo') {
      L = rint(4, 20); s = rint(2, 15); R = azar([RELS[1], RELS[4], RELS[3]]); op = R.op; T = 2 * L + 2 * s;
      txt = 'Un rectángulo mide ' + L + ' cm de largo y x cm de ancho. Si su perímetro ' + R.txt + ' ' + T + ' cm, ¿qué cumple x?';
      P = plan({
        tipo: id, h: txt, Li: lin(2, 2 * L), op: op, Ri: lin(0, T), P: 2, Bi: 2 * L, Qx: 0, Bd: T, dominio: [1, 999],
        prev: ['Plantea: 2x' + mas(2 * L) + relE(op) + T + '.'],
        errPrev: [{ P: 2, Bi: L, Qx: 0, Bd: T, err: 'El perímetro lleva dos largos: 2 · ' + L + ' = ' + (2 * L) + '.' }]
      });
      return { P: P, R: R, lim: 120 };
    }
    s = rint(2, 10);
    if (id === 'plumas') {
      a = 5 * rint(4, 12); pp = rint(5, 15); s = rint(2, 12); R = azar([RELS[1], RELS[4], RELS[3]]); T = a + pp * s;
      txt = 'Un cuaderno cuesta $' + a + ' y cada pluma, $' + pp + '. Compras el cuaderno y x plumas. Si ' +
        (R.id === 'no-mas-de' ? 'no pagas más de' : 'pagas ' + FRASE[R.id]) + ' $' + T + ', ¿qué cumple x?';
    } else if (id === 'ahorro') {
      a = 10 * rint(1, 10); pp = 5 * rint(2, 8); R = azar([RELS[0], RELS[2]]); T = a + pp * s;
      txt = 'Tienes $' + a + ' ahorrados y cada semana guardas $' + pp + '. Si en x semanas más juntas ' + FRASE[R.id] + ' $' + T + ', ¿qué cumple x?';
    } else if (id === 'celular') {
      a = 10 * rint(15, 25); pp = 10 * rint(2, 5); s = rint(2, 6); R = azar([RELS[3], RELS[1]]); T = a + pp * s;
      txt = 'Un plan de celular cobra $' + a + ' al mes, más $' + pp + ' por cada GB extra. Si usas x GB extra y pagas ' + FRASE[R.id] + ' $' + T +
        ', ¿qué cumple x?';
    } else {
      a = 10 * rint(1, 20); pp = 5 * rint(2, 6); R = azar([RELS[0], RELS[2]]); T = a + pp * s;
      txt = 'En un juego llevas ' + a + ' puntos y cada nivel da ' + pp + ' más. Si pasas x niveles más y juntas ' + FRASE[R.id] + ' ' + T +
        ' puntos, ¿qué cumple x?';
    }
    op = R.op;
    var unidad = id === 'puntos' ? '' : '$';
    P = plan({
      tipo: id, h: txt, Li: lin(pp, a), op: op, Ri: lin(0, T), P: pp, Bi: a, Qx: 0, Bd: T, dominio: [0, 999],
      prev: ['Plantea: ' + a + ' + ' + pp + 'x' + relE(op) + T + '.'],
      errPrev: [{ P: pp, Bi: 0, Qx: 0, Bd: T, err: 'Primero quita lo fijo: ' + (unidad ? 'los $' + a + ' se restan de los $' + T : 'los ' + a + ' puntos se restan de los ' + T) + '.' }]
    });
    return { P: P, R: R, lim: 600 };
  }
  function armaPalabras(nivel) {
    var tipo = sorteo(nivel === 1 ? [['traduce', 1], ['resuelve', 1.4]] : nivel === 2 ? [['traduce', 1], ['resuelve', 1.4], ['historia', 0.6]]
      : [['traduce', 0.6], ['resuelve', 1.2], ['historia', 2]]);
    var R, S, c, h, enun, p, r, g, pasos, lim;
    if (tipo === 'historia') {
      var H = historia(nivel);
      if (!H) return null;
      p = H.P; R = H.R; lim = H.lim;
      r = piezasResuelve(p, 3);
      if (!r || r.s.d !== 1) return null;
      g = r.grupos;
      // el símbolo de la frase
      R.mal.forEach(function (mm) {
        var opM = p.P < 0 ? voltea(mm[0]) : mm[0];
        falsa(g, 'otras', valX(opM, r.s), R.dice + ' ' + mm[1]);
      });
      pasos = conComprobacion(r.pasos, p, r.opF, r.s, 3);
      if (!pasos) return null;
      return armar(p.h, r.correcta, g, { ask: 'Plantea y resuelve', texto: true, pasos: pasos, datos: { subtipo: p.tipo, claves: [claveR(p.Li, p.op, p.Ri)] } }, nivel, lim);
    }
    S = sujeto(nivel); R = azar(RELS);
    // c: lo que vale la expresión en una solución entera s (con la mitad, s múltiplo del denominador)
    var s0 = rint(-9, 12) * S.mult;
    c = qv(linEval(S.lin, Q(s0)));
    if (!Number.isInteger(c) || Math.abs(c) > LIM[nivel]) return null;
    if (S.tipo === 'menos-por' && c === S.m) return null;
    enun = S.txt + ' ' + R.txt + ' ' + num(c) + '.';
    h = S.h + relE(R.op) + num(c);
    var plantea = R.dice + ' es' + NBSP + SIM[R.op] + ': ' + h + '.';
    if (tipo === 'traduce') {
      // Ninguna falsa tiene las mismas soluciones que la correcta (2x ≥ 4 y x + 2 ≥ 4 dicen lo mismo: no va).
      g = { fijas: [], otras: [], respaldo: [] };
      var bien = solucion(S.lin, R.op, lin(0, c));
      var falsaT = function (grupo, Lf, opf, err) {
        if (itvDe(solucion(Lf.lin, opf, lin(0, c))).k !== itvDe(bien).k) falsa(g, grupo, valE(Lf.h + rel(opf) + num(c)), err);
      };
      R.mal.forEach(function (mm) { falsaT('otras', S, mm[0], R.dice + ' ' + mm[1]); });
      falsaT('otras', S.mal, R.op, S.mal.err);
      falsaT('respaldo', S.mal, R.mal[0][0], S.mal.err + ' Y ' + R.dice.toLowerCase() + ' ' + R.mal[0][1]);
      var escrita = valE(S.h + rel(R.op) + num(c));
      return armar(enun, escrita, g, {
        ask: 'Escríbela con símbolos', texto: true, pasos: [R.dice + ' es' + NBSP + SIM[R.op] + ': <b>' + escrita.h + '</b>.'],
        datos: { subtipo: 'traduce-' + S.tipo, claves: [claveR(S.lin, R.op, lin(0, c))] }
      }, nivel);
    }
    p = planDeSujeto(S, R.op, c, enun);
    r = piezasResuelve(p, nivel);
    if (!r) return null;
    g = r.grupos;
    barajar(R.mal).forEach(function (mm, i) {
      var opM = p.P < 0 ? voltea(mm[0]) : mm[0];
      falsa(g, i === 0 ? 'fijas' : 'otras', valX(opM, r.s), R.dice + ' ' + mm[1]);
    });
    // el error de estructura, resuelto
    var Pm = S.mal.lin.a.n * S.mult / S.mal.lin.a.d, Bm = S.mal.lin.b.n * S.mult / S.mal.lin.b.d;
    if (Pm !== 0) {
      var sm = Q(S.mult * c - Bm, Pm);
      falsa(g, grupoDe(sm, nivel, 'otras'), valX(Pm < 0 ? voltea(R.op) : R.op, sm), S.mal.err);
    }
    pasos = conComprobacion([plantea].concat(r.pasos), p, r.opF, r.s, nivel);
    if (!pasos) return null;
    return armar(enun, r.correcta, g, {
      ask: 'Plantea y resuelve', texto: true, pasos: pasos,
      datos: { subtipo: 'resuelve-' + S.tipo, claves: [claveR(S.lin, R.op, lin(0, c))] }
    }, nivel);
  }

  /* ================= des-ideas ================= */
  var FRASES = [
    { id: 'al-menos', txt: 'al menos', op: '>=' }, { id: 'a-lo-mas', txt: 'a lo más', op: '<=' }, { id: 'mas-de', txt: 'más de', op: '>' },
    { id: 'menos-de', txt: 'menos de', op: '<' }, { id: 'no-mas-de', txt: 'no más de', op: '<=' }
  ];
  var IDEAS = [
    { id: 'voltea', nivel: 1, arma: function () {
      return {
        ask: 'Completa', enun: 'Al resolver una desigualdad, el símbolo se voltea…',
        bien: 'al multiplicar o dividir entre un negativo',
        mal: [['al sumar o restar un negativo', 'Sumar o restar no la voltea, aunque sea un negativo: x − 4 &gt; −1 da x &gt; 3.'],
          ['siempre que un número pasa al otro lado', 'Un número que pasa sumando o restando no la voltea.'],
          ['al dividir entre cualquier número', 'Entre un positivo no se voltea: de 2x &lt; 6 sale x &lt; 3.']],
        por: 'Sólo al multiplicar o dividir los dos lados entre un negativo: por −1, la recta se refleja y el orden queda al revés.',
        claves: ['texto:voltea']
      };
    } },
    { id: 'simbolo', nivel: 1, arma: function () {
      var F = azar(FRASES), n = rint(3, 25);
      var otros = OPS.filter(function (o) { return o !== F.op; });
      var quees = function (o) {
        return { '>=': 'el ' + n + ' o más', '<=': 'el ' + n + ' o menos', '>': 'los que pasan del ' + n + ', sin el ' + n, '<': 'los que no llegan al ' + n + ', sin el ' + n }[o];
      };
      var frase = '«' + F.txt.charAt(0).toUpperCase() + F.txt.slice(1) + ' ' + n + '»';
      return {
        ask: 'Escríbela con símbolos', enun: 'Un número x es ' + F.txt + ' ' + n + '.', bien: 'x' + rel(F.op) + n, texto: false,
        mal: otros.map(function (o) { return ['x' + rel(o) + n, SIM[o] + ' es ' + quees(o) + '; ' + frase + ' es ' + SIM[F.op] + ': ' + quees(F.op) + '.']; }),
        por: frase + ' es' + NBSP + SIM[F.op] + ': ' + quees(F.op) + '.',
        claves: ['texto:simbolo:' + F.id + ':' + n]
      };
    } },
    { id: 'corchete', nivel: 1, arma: function () {
      var a = rint(-9, 4), b = a + rint(2, 8), izq = coin(), t = izq ? '[' + num(a) + ',' + NBSP + num(b) + ')' : '(' + num(a) + ',' + NBSP + num(b) + ']';
      var e = izq ? a : b, o = izq ? b : a;
      return {
        ask: 'Completa', enun: 'En ' + t + ', el corchete del ' + num(e) + ' dice…',
        bien: 'que el ' + num(e) + ' entra',
        mal: [['que el ' + num(e) + ' no entra', 'El corchete dice que entra; el paréntesis, que no.'],
          ['que el ' + num(o) + ' entra', 'El ' + num(o) + ' lleva paréntesis: no entra.'],
          ['que sigue sin fin', 'Eso lo dice el ∞, y el ∞ va con paréntesis.']],
        por: 'Corchete: el número entra. Paréntesis: no entra. En ' + t + ' entra el ' + num(e) + ' y no el ' + num(o) + '.',
        claves: ['texto:corchete:' + (izq ? '[' + a + ',' + b + ')' : '(' + a + ',' + b + ']')]
      };
    } },
    { id: 'punto', nivel: 1, arma: function () {
      var op = azar(OPS), c = rint(-9, 9), entra = incluye(op);
      return {
        ask: 'Completa', enun: 'En la recta de x' + rel(op) + num(c) + ', el punto en el ' + num(c) + ' va…',
        bien: entra ? 'relleno, porque el ' + num(c) + ' entra' : 'hueco, porque el ' + num(c) + ' no entra',
        mal: [[entra ? 'hueco, porque el ' + num(c) + ' no entra' : 'relleno, porque el ' + num(c) + ' entra', entra ? 'Con ' + SIM[op] + ' el ' + num(c) + ' sí entra.' : 'Con ' + SIM[op] + ' el ' + num(c) + ' no entra.'],
          [entra ? 'relleno, porque el ' + num(c) + ' no entra' : 'hueco, porque el ' + num(c) + ' entra', 'Relleno es que entra; hueco, que no.'],
          ['sin punto: sólo la flecha', 'El extremo siempre se marca: relleno si entra, hueco si no.']],
        por: 'Con ≤ o ≥ el número entra: punto relleno. Con &lt; o &gt; no entra: punto hueco.',
        claves: ['texto:punto:' + op + ',' + c]
      };
    } },
    { id: 'dividex', nivel: 2, arma: function () {
      // kx > x (o ≥): al dividir entre x quedaría k > 1, que es cierto siempre; pero con x = −1 no se cumple.
      var k = rint(2, 5), op = azar(['>', '>=']), resto = (k - 1 === 1 ? 'x' : (k - 1) + 'x') + rel(op) + '0';
      return {
        ask: 'Razona', enun: 'En ' + k + 'x' + rel(op) + 'x, ¿se pueden dividir los dos lados entre x?',
        bien: 'No: no se sabe si x es negativa',
        mal: [['Sí, como en una ecuación', 'En una ecuación sí; aquí el signo de x decide si se voltea, y no lo sabes.'],
          ['Sí, y queda ' + k + rel(op) + '1', 'Con x = −1 no se cumple: ' + num(-k) + rel(op) + num(-1) + ' es falso. Se resta x: ' + resto + '.'],
          ['Sí, si después se voltea', 'No sabes si x es negativa: no sabes si voltear.']],
        por: 'No se multiplica ni se divide entre algo con x: no se sabe su signo. Se pasa restando: ' + resto + '.',
        claves: ['texto:dividex:' + k + ',' + op]
      };
    } },
    { id: 'infinito', nivel: 2, arma: function () {
      return {
        ask: 'Razona', enun: '¿Por qué el ∞ siempre va con paréntesis?',
        bien: 'Porque no es un número: nunca se alcanza',
        mal: [['Porque es el número más grande', 'No hay un número más grande: el ∞ dice que sigue sin fin.'],
          ['Porque el extremo de la derecha no entra', 'En (−∞, 4] el 4 sí entra, con corchete.'],
          ['Para no confundirlo con el −∞', 'El −∞ también va con paréntesis.']],
        por: 'El ∞ dice que sigue sin fin: no es un número que entre. Por eso, siempre paréntesis.',
        claves: ['texto:infinito']
      };
    } },
    { id: 'refleja', nivel: 2, arma: function () {
      var a = rint(-6, 3), b = a + rint(1, 6);
      if (a === -b) return null;
      return {
        ask: 'Completa', enun: 'Al multiplicar por −1 los dos lados de ' + num(a) + rel('<') + num(b) + ', queda…', texto: false,
        bien: num(-a) + rel('>') + num(-b),
        mal: [[num(-a) + rel('<') + num(-b), 'Por −1 se refleja la recta: el que estaba a la izquierda queda a la derecha. Se voltea.'],
          [num(a) + rel('>') + num(b), 'Faltó multiplicar: los dos cambian de signo.'],
          [num(-a) + rel('<') + num(b), 'Los dos lados se multiplican por −1: el ' + num(b) + ' también cambia de signo, y el símbolo se voltea.']],
        por: 'Por −1, cada número da media vuelta al otro lado del 0 y el orden queda al revés: ' + num(-a) + rel('>') + num(-b) + '.',
        claves: ['texto:refleja:' + a + ',' + b]
      };
    } },
    { id: 'puente', nivel: 2, arma: function () {
      var a = rint(-9, 4), b = a + rint(2, 9);
      return {
        ask: 'Completa', enun: 'Una desigualdad doble como ' + num(a) + rel('<=') + 'x' + rel('<=') + num(b) + ' es…',
        bien: 'un intervalo: un pedazo de la recta',
        mal: [['un solo número, como en una ecuación', 'La cumplen todos los números entre ' + num(a) + ' y ' + num(b) + '.'],
          ['dos números: el ' + num(a) + ' y el ' + num(b), 'Ésos son los extremos; también entran todos los de en medio.'],
          ['toda la recta', 'Sólo de ' + num(a) + ' a ' + num(b) + ': los demás no la cumplen.']],
        por: 'Es el intervalo [' + num(a) + ',' + NBSP + num(b) + ']: un segmento de la recta. En física, las frecuencias que oye una persona forman uno.',
        claves: ['texto:puente:' + a + ',' + b]
      };
    } },
    { id: 'suma', nivel: 3, arma: function () {
      var m = rint(2, 9), c = rint(-9, -1), op = azar(OPS);
      return {
        ask: 'Completa', enun: 'En x' + mas(-m) + relE(op) + num(c) + ', al sumar ' + m + ' a los dos lados…',
        bien: 'no se voltea: x' + rel(op) + num(c + m),
        mal: [['se voltea, porque hay negativos: x' + rel(voltea(op)) + num(c + m), 'Sumar o restar no la voltea, aunque haya negativos.'],
          ['no se voltea: x' + rel(op) + num(c - m), 'El ' + m + ' se suma de los dos lados: ' + num(c) + ' + ' + m + ' = ' + num(c + m) + '.'],
          ['se voltea: x' + rel(voltea(op)) + num(c - m), 'Ni se voltea ni se resta: se suma ' + m + ' y queda x' + rel(op) + num(c + m) + '.']],
        por: 'Sumar el mismo número de los dos lados no la cambia, aunque haya negativos: x' + rel(op) + num(c + m) + '.',
        claves: ['texto:suma:' + m + ',' + op + ',' + c]
      };
    } },
    { id: 'tres-partes', nivel: 3, arma: function () {
      var a = rint(-9, 2), m = rint(2, 9), b = a + rint(3, 12);
      return {
        ask: 'Completa', enun: 'En ' + num(a) + relE('<') + 'x' + mas(m) + relE('<') + num(b) + ', con el ' + m + '…',
        bien: 'se resta en las tres partes',
        mal: [['se resta sólo en medio', 'Lo que haces en medio, hazlo también en los extremos.'],
          ['se resta en medio y a la derecha', 'También a la izquierda: son tres partes.'],
          ['se suma en las tres partes', 'El ' + m + ' suma: se quita restándolo.']],
        por: 'Se resta ' + m + ' en las tres partes: ' + num(a - m) + rel('<') + 'x' + rel('<') + num(b - m) + '.',
        claves: ['texto:tres-partes:' + a + ',' + m + ',' + b]
      };
    } }
  ];
  function armaIdeas(nivel) {
    var lista = IDEAS.filter(function (c) { return c.nivel <= nivel; });
    var c = azar(lista), x = c.arma();
    if (!x) return null;
    var g = { fijas: [], otras: x.mal.map(function (m) { return { val: valT(m[0]), err: m[1] }; }), respaldo: [] };
    return armar(x.enun, valT(x.bien), g, {
      ask: x.ask, texto: x.texto !== false, pasos: [x.por],
      datos: { subtipo: 'concepto', id: c.id, claves: x.claves }
    }, nivel);
  }

  /* ---------- Para armar claves desde fuera ---------- */
  function qDe(v) {
    if (typeof v === 'number') return Q(v);
    var p = String(v).replace(/−/g, '-').split('/');
    return Q(+p[0], p[1] ? +p[1] : 1);
  }
  M.desigualdades = {
    EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto,
    clave: {
      desigualdad: function (izq, op, der) { return claveR(lin(qDe(izq[0]), qDe(izq[1])), op, lin(qDe(der[0]), qDe(der[1]))); },
      doble: function (lo, op1, mid, op2, hi) { return claveD(qDe(lo), op1, lin(qDe(mid[0]), qDe(mid[1])), op2, qDe(hi)); },
      intervalo: function (lo, loIn, hi, hiIn) { return claveI(conj(lo === null ? null : qDe(lo), loIn, hi === null ? null : qDe(hi), hiIn)); }
    },
    // La recta de la lección: M.desigualdades.recta(null, false, 3, false) es la de x < 3.
    recta: function (lo, loIn, hi, hiIn) { return recta(conj(lo === null ? null : qDe(lo), loIn, hi === null ? null : qDe(hi), hiIn)); }
  };
  M.GENERADORES['des-resuelve'] = sinRepetir(armaResuelve);
  M.GENERADORES['des-intervalo'] = sinRepetir(armaIntervalo);
  M.GENERADORES['des-dobles'] = sinRepetir(armaDobles);
  M.GENERADORES['des-palabras'] = sinRepetir(armaPalabras);
  M.GENERADORES['des-ideas'] = sinRepetir(armaIdeas);
})();
