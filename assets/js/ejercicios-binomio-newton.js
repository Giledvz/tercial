/*
 * ejercicios-binomio-newton.js — generadores de la semana 32 (Matemáticas): el binomio de Newton. El triángulo de
 * Pascal, el desarrollo de (a + b)ⁿ y un término solo con la fórmula, para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cuatro
 * generadores, con tres niveles cada uno. Todo sale sin calculadora: adentro van números chicos (1, 2, 3 y sus
 * negativos), cada coeficiente es un número de Pascal por potencias chicas y ningún número de ninguna opción pasa de
 * 100 en el nivel 1, de 250 en el 2 ni de 600 en el 3. Cada desarrollo va ordenado de la potencia mayor de la letra a
 * la menor, como en la lección, y cada término lleva su coeficiente adelante: «−84x⁵». El número combinatorio se
 * escribe apilado entre paréntesis (se lee «n en k»).
 *
 *   bn-pascal      el triángulo: los coeficientes de (a + b)ⁿ o de (a − b)ⁿ (un renglón), cuánto vale un número
 *                  combinatorio, completar un renglón y cuántos términos tiene un desarrollo (nivel 1: renglones 3 a 8;
 *                  nivel 2: 4 a 10; nivel 3: 5 a 12). Los errores: el renglón de arriba o el de abajo (contar los
 *                  renglones desde 1), los exponentes como coeficientes (1, 4, 3, 2, 1), un número de menos, los signos
 *                  sin alternar o todos menos; en el número combinatorio, contar desde 1, el del renglón de arriba,
 *                  n · k, n!/(n − k)! sin dividir entre k!; al completar, copiar uno solo de los de arriba, sumar los
 *                  que no están arriba del hueco o multiplicarlos; en los términos, n en lugar de n + 1, 2ⁿ (los
 *                  productos), 2 (los del binomio) y, con x² adentro, contar todas las potencias de x.
 *   bn-desarrolla  todo el desarrollo (nivel 1: (x ± c)ⁿ hasta n = 5 y (x ± cy)ⁿ; nivel 2: (2x ± c)ⁿ y (3x ± c)ⁿ hasta
 *                  n = 4, (x ± 3)⁴ y (x ± 2)⁵; nivel 3: x² adentro, como (x² − 2)⁵ o (2x² + 1)⁴, y (2x − 3)⁴ o
 *                  (3x + 2y)⁴). Los errores: no elevar el coeficiente de la letra ((2x)³ como 2x³), no elevar el
 *                  número, los signos sin alternar, un término de menos, el renglón de arriba, los exponentes como
 *                  coeficientes y sólo los extremos ((x + 2)⁴ = x⁴ + 16).
 *   bn-termino     un término solo con la fórmula: el término número k + 1, el coeficiente de xᵐ o el término
 *                  independiente, hasta n = 8 (nivel 1: (x ± c)ⁿ; nivel 2: hasta n = 8 y (2x ± c)ⁿ; nivel 3: (3x ± c)ⁿ
 *                  y x² adentro). Los errores: usar k + 1 en lugar de k, el término de al lado, olvidar el número de
 *                  Pascal, no elevar el número o el coeficiente de la letra, el signo de una potencia de un negativo,
 *                  los exponentes como coeficientes, los exponentes al revés y, en el independiente, n · c en lugar
 *                  de cⁿ.
 *   bn-ideas       de concepto, con pocas versiones (no cuenta para el mínimo de variedad): cuánto suman los
 *                  exponentes de cada término, cuánto suman los coeficientes de un renglón (2ⁿ), de dónde sale cada
 *                  número de Pascal, cuánto vale un número combinatorio con k = 0 o k = n (0! = 1), qué letras lleva el término
 *                  número k + 1, cuántos productos salen antes de juntar los iguales, qué renglón se usa y cuánto vale
 *                  n!.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una correcta,
 * y cada falsa es un error real con su explicación; ninguna falsa vale lo mismo que la correcta. Cada val trae { k, h }:
 * la clave para comparar y lo que se ve. meta.datos guarda las claves del ejercicio. Ninguno repite un ejemplo de la
 * lección (EN_LA_LECCION) ni un ejercicio de la tarea (EN_LA_TAREA). En el nivel 2, el del reto, cada pregunta de
 * bn-pascal, bn-termino y bn-ideas cabe en el reto: la pregunta y el enunciado juntos, hasta 120 caracteres; cada
 * opción, hasta 45; y los pasos, el «porque», hasta 170. bn-desarrolla no va en el reto: un desarrollo completo no
 * cabe en una opción.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NBSP = ' ';     // el signo no se separa de su término
  var IGUAL = NBSP + '=' + NBSP;
  var POR = NBSP + '·' + ' ';
  var TEMA = 'El binomio de Newton';
  var LIMITE = { 1: 100, 2: 250, 3: 600 };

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
  function conPeso(lista) {
    var total = 0, i;
    for (i = 0; i < lista.length; i++) total += lista[i].peso;
    var r = Math.random() * total;
    for (i = 0; i < lista.length; i++) { r -= lista[i].peso; if (r < 0) return lista[i]; }
    return lista[lista.length - 1];
  }
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }

  /* ---------- Cuentas ---------- */
  function comb(n, k) {
    if (k < 0 || k > n) return 0;
    var r = 1;
    for (var i = 1; i <= k; i++) r = r * (n - k + i) / i;
    return Math.round(r);
  }
  function pot(b, e) { var r = 1; for (var i = 0; i < e; i++) r *= b; return r; }
  function fact(n) { return n <= 1 ? 1 : n * fact(n - 1); }
  function fila(n) { var f = []; for (var k = 0; k <= n; k++) f.push(comb(n, k)); return f; }
  function conSignos(lista) { return lista.map(function (v, k) { return k % 2 ? -v : v; }); }

  /* ---------- Los binomios ----------
     Un binomio es (a·Lᵖ ± c·Y)ⁿ: a > 0 es el coeficiente de la letra L (con potencia p = 1 o 2); c, el número, con su
     signo, o, si Y no es '', el coeficiente de la segunda letra. primero: 'L' (la letra va primero) o 'c' (el número va
     primero; sólo con c > 0 y sin Y). El término k (k = 0, 1, …, n) es (n en k)·(aLᵖ)ⁿ⁻ᵏ·(cY)ᵏ: el k + 1 contando
     desde la izquierda. */
  function B(a, c, n, o) {
    o = o || {};
    return { a: a, c: c, n: n, p: o.p || 1, L: o.L || 'x', Y: o.Y || '', primero: o.primero || 'L' };
  }
  function coef(b, k) { return comb(b.n, k) * pot(b.a, b.n - k) * pot(b.c, k); }
  function coefs(b) { var r = []; for (var k = 0; k <= b.n; k++) r.push(coef(b, k)); return r; }
  function mayor(b) { return Math.max.apply(null, coefs(b).map(Math.abs)); }

  /* ---------- Escritura ---------- */
  function num(v) { return (v < 0 ? MIN : '') + Math.abs(v); }
  function enPar(v) { return v < 0 ? '(' + num(v) + ')' : String(v); }
  // Una potencia de un número: «2³», «(−2)³».
  function potN(v, e) { return enPar(v) + sup(e); }
  function sup(e) { return e > 1 ? '<sup>' + e + '</sup>' : ''; }
  function negritas(s) { return '<b>' + s + '</b>'; }
  // Una letra con su exponente: «x⁵», «x»; nada si el exponente es 0.
  function lp(L, e) { return e > 0 ? L + sup(e) : ''; }
  // Un término sin su signo: «84x⁵», «x⁷», «16», «6x²y²».
  function cuerpo(abs, l) { return l ? (abs === 1 ? '' : abs) + l : String(abs); }
  function termino(c, l) { return (c < 0 ? MIN : '') + cuerpo(Math.abs(c), l); }
  // Pedazos con su signo, { s, h }, en una suma que sólo se parte antes de un signo: «x⁴ − 8x³ + 24x²».
  function junto(lista) {
    if (!lista.length) return '0';
    return lista.map(function (u, i) {
      return i ? ' ' + (u.s < 0 ? MIN : '+') + NBSP + u.h : (u.s < 0 ? MIN : '') + u.h;
    }).join('');
  }
  // El número combinatorio apilado, que se lee «n en k».
  function verComb(n, k) {
    return '<span class="bn-comb"><span class="bn-comb__n">' + n + '</span><span class="visually-hidden"> en </span>' +
      '<span class="bn-comb__k">' + k + '</span></span>';
  }
  function terminoUno(b) { return (b.a === 1 ? '' : b.a) + b.L + sup(b.p); }
  function terminoDos(b) {
    var ac = Math.abs(b.c);
    return b.Y ? (ac === 1 ? '' : ac) + b.Y : String(ac);
  }
  // El binomio con su exponente: «(2x − 3)⁴», «(2 + x)⁷», «(x² − 2)⁵», «(a − 2b)³».
  function verBin(b) {
    var dentro = b.primero === 'c'
      ? terminoDos(b) + NBSP + '+' + NBSP + terminoUno(b)
      : terminoUno(b) + NBSP + (b.c < 0 ? MIN : '+') + NBSP + terminoDos(b);
    return '(' + dentro + ')' + sup(b.n);
  }
  function letrasDe(b, k) { return lp(b.L, b.p * (b.n - k)) + (b.Y ? lp(b.Y, k) : ''); }
  // Los factores de un término, como en la lección: «4(2x)³(3)», «21x⁵(2)²», «(−3)⁴», «6(x²)³(−2)²».
  function factores(b, k) {
    var C = comb(b.n, k), e = b.n - k, s = C === 1 ? '' : String(C);
    if (e > 0) s += b.a === 1 && b.p === 1 ? b.L + sup(e) : '(' + terminoUno(b) + ')' + sup(e);
    if (k > 0 && !(b.c === 1 && !b.Y)) {
      s += b.c === 1 ? b.Y + sup(k) : '(' + (b.c < 0 ? MIN : '') + terminoDos(b) + ')' + sup(k);
    }
    return s || '1';
  }
  // Los mismos factores ya elevados: «4 · 8x³ · 3».
  function elevados(b, k) {
    var C = comb(b.n, k), e = b.n - k, partes = [];
    if (C !== 1) partes.push(String(C));
    if (e > 0) partes.push(cuerpo(pot(b.a, e), lp(b.L, b.p * e)));
    if (k > 0 && !(b.c === 1 && !b.Y)) {
      var v = pot(b.c, k), h = b.Y ? termino(v, lp(b.Y, k)) : num(v);
      partes.push(v < 0 && partes.length ? '(' + h + ')' : h);
    }
    return partes.join(POR);
  }
  // La cuenta de un término hasta su resultado: «4(2x)³(3) = 4 · 8x³ · 3 = 96x³».
  function cuenta(b, k, resalta) {
    var f = factores(b, k), e = elevados(b, k), r = termino(coef(b, k), letrasDe(b, k));
    var lista = [f];
    if (e && e !== f && e !== r) lista.push(e);
    if (r !== f) lista.push(r);
    if (resalta) lista[lista.length - 1] = negritas(lista[lista.length - 1]);
    return lista.join(IGUAL);
  }
  // El «=» no empieza renglón: se pega a lo que va antes (como pega() en ejercicios-fenomenos-ondas.js).
  function pega(s) { return String(s).replace(/ = /g, IGUAL); }

  /* ---------- Las claves: lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve matematicas/binomio-newton.html. La idea, (a + b)⁴ (sus exponentes suman 4 y sus
     coeficientes, 16), con el repaso de Productos notables, (x + 2)³; la escena y la comparación, (a + b)³ con sus 8
     productos y el renglón 3; el triángulo, el 6 del renglón 4 que sale de 3 + 3; los signos, (x − 1)⁵; el número de
     adentro, (2x + 3)⁴ (su término 96x³); el puente, (x − 2)³ (y el de la lección del residuo, (x + 1)³, que tampoco
     sale); el término general, T₃ de (a + b)⁵ = 10a³b² con (5 en 2) = 10, y 4! = 24; las trampas: (x + 3)⁵ tiene 6
     términos y el último es 3⁵ = 243, los signos de (a − b)³, T₃ y T₄ de (a + b)⁶ con (6 en 2) = 15 y (6 en 3) = 20, y
     (5 en 0) = 1; y los dos ejemplos: (3x − 1)⁴, y el coeficiente de x⁵ en (x + 2)⁷ con (7 en 2) = 21 y el renglón 7.
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-binomio-newton.html). Nace vacía.
     Cómo se arma la clave (las dos listas usan la misma). Sale del binomio tal como se pregunta, ya escrito en una
     forma fija, y de lo que se pide; no de su resultado.
       El binomio en su forma fija: el término con la letra primero ((3 + 2m)⁴ → (2x + 3)⁴), la letra cambiada por x y
       la segunda letra por y ((a − 2b)³ → (x − 2y)³), sin espacios, con ^ para la potencia de adentro, el guion de
       teclado como signo menos y sin el 1 delante de una letra. Si el término de x trae menos, se les cambia el signo a
       los dos: (−2x + 3)³ → (2x − 3)³.
       'b|binomio|n'            cualquier pregunta de ese binomio con ese exponente: (2x − 3)⁴ → 'b|2x-3|4';
                                (x² − 2)⁵ → 'b|x^2-2|5'; (a + b)⁶ → 'b|x+y|6'; (3 + 2m)⁴ → 'b|2x+3|4'.
       'b|binomio|n|todo'       todo el desarrollo: 'b|2x-3|4|todo'.
       'b|binomio|n|k:K'        un término solo. K es la potencia del segundo término: el término número j → K = j − 1;
                                el coeficiente de xᵐ → K = n − m (con x² adentro, K = n − m/2); el término
                                independiente → K = n. El término número 3 de (x + 2)⁷ y el coeficiente de x⁵ en
                                (x + 2)⁷ son el mismo: 'b|x+2|7|k:2'.
       'b|binomio|n|terminos'   cuántos términos tiene: (x + 3)⁵ → 'b|x+3|5|terminos'.
       'p|fila|n'               los coeficientes de (a + b)ⁿ o el renglón n de Pascal: 'p|fila|6'. Con una resta,
                                los de (a − b)ⁿ: 'p|fila|6|-'.
       'p|num|n,k'              cuánto vale (n en k). Como (n en k) = (n en n − k), se escribe el menor de k y n − k:
                                (8 en 5) → 'p|num|8,3'; (5 en 0) → 'p|num|5,0'.
       'p|hueco|n,k'            completar el hueco del lugar k del renglón n con los dos de arriba: 'p|hueco|7,3'
                                (también con el menor de k y n − k).
       'texto:idea…'            las preguntas de concepto de bn-ideas: 'texto:exponentes:n' (cuánto suman los
                                exponentes en (a + b)ⁿ), 'texto:suma:n' (cuánto suman los coeficientes del renglón n),
                                'texto:origen' (de dónde sale cada número), 'texto:letras:n,j' (qué
                                letras lleva el término número j de (a + b)ⁿ), 'texto:productos:n' (cuántos productos
                                salen de (a + b)ⁿ antes de juntar), 'texto:renglon:n' (qué renglón se usa) y
                                'texto:factorial:n' (cuánto vale n!).
     Una pregunta sobre un binomio lleva las dos claves, la del binomio y la de lo que se pide: basta que una esté en la
     lista para que no salga. Así, poner el binomio solo quita todas sus preguntas, y poner la otra quita sólo ésa. Los
     coeficientes de (a + b)ⁿ llevan además la clave del binomio, 'b|x+y|n' (o 'b|x-y|n'). Para armarlas desde fuera:
     M.binomioNewton.clave.binomio(2, -3, 4) da 'b|2x-3|4'; con lo que se pide, binomio(1, 2, 7, 2) da 'b|x+2|7|k:2' y
     binomio(2, -3, 4, 'todo') da 'b|2x-3|4|todo'; con x² adentro, binomio(1, -2, 5, null, { p: 2 }) da 'b|x^2-2|5'; con
     segunda letra, binomio(1, -2, 3, null, { y: true }) da 'b|x-2y|3'. Y fila(6, true) da 'p|fila|6|-', numero(8, 5)
     da 'p|num|8,3' y hueco(7, 3) da 'p|hueco|7,3'. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    'b|x+y|3', 'b|x+y|4', 'b|x+y|5|k:2',      // la escena y la comparación, la idea y el término general (T₃)
    'b|x+2|3',                                 // el repaso de Productos notables, en la idea
    'b|x-1|5',                                 // con una resta
    'b|2x+3|4',                                // el número de adentro: 4(2x)³(3) = 96x³
    'b|x-2|3',                                 // el puente con el teorema del residuo
    'b|x+1|3',                                 // el ejemplo de la lección del residuo
    'b|x+3|5|terminos', 'b|x+3|5|k:5', 'b|x-y|3', 'b|x+y|6|k:2', 'b|x+y|6|k:3',   // las trampas
    'b|3x-1|4', 'b|x+2|7',                     // los dos ejemplos
    'b|x-2|7',                                 // (x − 2)⁷ da el mismo 84 que el ejemplo 2
    'p|fila|3', 'p|fila|4', 'p|fila|3|-', 'p|fila|5|-', 'p|fila|7',
    'p|num|5,2', 'p|num|6,2', 'p|num|6,3', 'p|num|5,0', 'p|num|7,2', 'p|hueco|4,2',
    'texto:productos:3', 'texto:factorial:4', 'texto:exponentes:4', 'texto:suma:4'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-binomio-newton.html): sus claves
    'p|fila|8', 'p|fila|9', 'p|fila|10', 'p|hueco|13,4', 'texto:suma:9', 'p|num|37,2', 'p|num|30,2', 'p|num|14,1',
    'b|2x-3|3|todo', 'b|x+2|4|todo', 'b|2x-1|4|todo', 'b|x+2y|5|todo', 'b|3x-2y|4|todo', 'b|x^2-2|5|todo',
    'b|x-3|5|todo', 'texto:factorial:3', 'texto:factorial:5', 'texto:factorial:6', 'texto:factorial:7', 'p|num|50,1',
    'p|num|25,0', 'p|num|12,2', 'p|num|19,2', 'p|num|40,2', 'p|num|100,2', 'p|num|17,3', 'p|num|20,3', 'p|num|22,3',
    'p|num|24,3', 'p|num|14,4', 'p|num|16,4', 'b|x+y|8|k:1', 'b|x+y|8|k:4', 'b|x-2|6|k:1', 'b|2x+1|8|k:7',
    'b|x-2|8|k:2', 'b|3x+1|8|k:6', 'b|x-2|8|k:3', 'b|2x-1|6|k:1', 'b|x^2-3|6|k:2', 'b|3x-2|5|k:3', 'b|x^2-2|6|k:6',
    'b|2x-3|7|k:1', 'b|x+1|8|k:3', 'b|3x-1|6|k:5', 'b|x-3|7|k:1', 'b|2x+1|6|k:2', 'b|3x+1|7|k:4', 'b|3x-1|7|k:5',
    'b|2x-1|8|k:1', 'b|x^2-2|8|k:4', 'b|2x-3|6|k:1', 'b|2x-3|5|k:3', 'b|x-3|6|k:5', 'b|x-3|8|k:3',
    'b|x+4|15|terminos', 'texto:exponentes:11', 'texto:suma:7', 'texto:letras:9,5', 'texto:letras:10,8',
    'b|x+3|6|k:3', 'b|x+3|6|k:4', 'b|3x+2|5|k:1', 'b|x-2|6|k:3', 'p|fila|11', 'p|num|14,0', 'b|x+y|8|k:2',
    'b|x-3|6|k:6', 'b|x^2+2|6|k:2', 'p|num|13,2', 'texto:suma:10', 'b|x+3|8|k:1', 'b|x+y|12|terminos',
    'texto:letras:12,7', 'b|x+2|8|k:8', 'b|x-2|8|k:8', 'p|num|15,3'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }

  function planoBin(a, c, p, conY) {
    if (a < 0) { a = -a; c = -c; }
    var ac = Math.abs(c);
    return (a === 1 ? '' : a) + 'x' + (p > 1 ? '^' + p : '') + (c < 0 ? '-' : '+') +
      (conY ? (ac === 1 ? '' : ac) + 'y' : ac);
  }
  function claveBin(b) { return 'b|' + planoBin(b.a, b.c, b.p, !!b.Y) + '|' + b.n; }
  function claveFila(n, resta) { return 'p|fila|' + n + (resta ? '|-' : ''); }
  function claveNum(n, k) { return 'p|num|' + n + ',' + Math.min(k, n - k); }
  function claveHueco(n, k) { return 'p|hueco|' + n + ',' + Math.min(k, n - k); }

  /* ---------- Opciones ---------- */
  function valNum(v) { return { k: 'n:' + v, h: num(v) }; }
  function valTexto(s) { return { k: 'x:' + s, h: s }; }
  function valFila(lista) { return { k: 'f:' + lista.join(','), h: lista.map(num).join(', ') }; }
  function valTerm(b, c, k) {
    return { k: 't:' + c + '@' + (b.p * (b.n - k)) + ',' + (b.Y ? k : 0), h: termino(c, letrasDe(b, k)) };
  }
  // Un polinomio con los coeficientes cs[k] en los lugares de los términos de b (los ceros no se escriben).
  function valPoli(b, cs) {
    var ts = [];
    cs.forEach(function (c, k) { if (c) ts.push({ c: c, k: k }); });
    return {
      k: 'p:' + ts.map(function (t) { return t.c + '@' + (b.p * (b.n - t.k)) + ',' + (b.Y ? t.k : 0); }).join(';'),
      h: junto(ts.map(function (t) { return { s: t.c, h: cuerpo(Math.abs(t.c), letrasDe(b, t.k)) }; }))
    };
  }
  // Ningún número de una opción ni del enunciado pasa del límite del nivel (los exponentes no cuentan).
  function legible(h, nivel) {
    var n = String(h).replace(/<sup>[^<]*<\/sup>/g, ' ').replace(/<[^>]+>/g, ' ').match(/\d+/g) || [];
    for (var i = 0; i < n.length; i++) if (+n[i] > LIMITE[nivel]) return false;
    return true;
  }
  // Lo que ocupa en el reto: el texto, con los paréntesis de cada número combinatorio.
  function largo(h) {
    var s = String(h).replace(/<span class="visually-hidden">[^<]*<\/span>/g, '');
    return s.replace(/<[^>]+>/g, '').length + 2 * (s.match(/class="bn-comb"/g) || []).length;
  }
  // La correcta y tres falsas distintas (por clave y por lo que se ve): las «fijas» entran siempre, las «otras» se
  // eligen al azar y las de «respaldo» sólo si todavía faltan. Devuelve null si no se juntan cuatro.
  function armar(enunciado, correcta, grupos, meta, nivel) {
    var vistas = {}, vistasH = {}, elegidas = [];
    if (!correcta || !legible(correcta.h, nivel) || largo(correcta.h) > 60) return null;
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
    if (elegidas.length < 3 || !legible(enunciado, nivel)) return null;
    var opciones = [{ val: correcta, ok: true }].concat(elegidas.map(function (c) {
      return { val: c.val, ok: false, err: pega(c.err) };
    }));
    meta.tema = TEMA;
    meta.pasos = meta.pasos.filter(Boolean).map(pega);
    return { enunciado: enunciado, correcta: correcta, opciones: barajar(opciones), meta: meta };
  }
  function cabe(e) {
    if (largo(e.meta.ask) + 1 + largo(e.enunciado) > 120) return false;
    for (var i = 0; i < e.opciones.length; i++) if (largo(e.opciones[i].val.h) > 45) return false;
    return largo(e.meta.pasos.join(' ')) <= 170;
  }
  // Reintenta hasta tener cuatro opciones, un ejercicio que no esté resuelto en la lección ni en la tarea y, en el
  // nivel 2 de los generadores del reto, que quepa en el reto.
  function sinRepetir(arma, enReto) {
    return function (nivel) {
      nivel = nivel || 1;
      var e = null, ultimo = null;
      for (var i = 0; i < 400; i++) {
        e = arma(nivel);
        if (!e || e.meta.datos.claves.some(yaResuelto)) continue;
        ultimo = e;
        if (!enReto || nivel !== 2 || cabe(e)) return e;
      }
      return ultimo;
    };
  }

  /* ---------- Las letras ---------- */
  var NUMEROS = [1, -1, 2, -2, 3, -3];
  var LETRAS = ['x', 'x', 'x', 'y', 'z', 'a', 'm', 'p', 't', 'w'];
  var PARES = [['x', 'y'], ['x', 'y'], ['a', 'b'], ['p', 'q'], ['u', 'v']];
  // El binomio de un candidato, con sus letras y, a veces, el número primero.
  function vestir(c, numeroPrimero) {
    var b = B(c.a, c.c, c.n, { p: c.p });
    if (c.dos) { var par = azar(PARES); b.L = par[0]; b.Y = par[1]; }
    else {
      b.L = azar(LETRAS);
      if (numeroPrimero && b.c > 0 && coin(0.25)) b.primero = 'c';
    }
    return b;
  }

  /* ================= bn-pascal ================= */
  function pareja() { return azar([['a', 'b'], ['a', 'b'], ['x', 'y'], ['p', 'q']]); }
  function verPareja(par, resta, n) { return '(' + par[0] + NBSP + (resta ? MIN : '+') + NBSP + par[1] + ')' + sup(n); }

  function armaFila(nivel) {
    var n = nivel === 1 ? rint(3, 8) : nivel === 2 ? rint(4, 9) : rint(5, 10);
    var resta = coin(nivel === 1 ? 0.3 : 0.5);
    var par = pareja(), sinLetras = !resta && coin(0.3);
    var f = fila(n), signo = resta ? conSignos : function (l) { return l; };
    var enun = sinLetras ? 'El renglón ' + n + '.' : 'De ' + verPareja(par, resta, n) + '.';
    var ask = sinLetras ? 'Un renglón del triángulo de Pascal' : 'Los coeficientes del desarrollo';
    var antes = fila(n - 1), sumas = [];
    for (var k = 1; k <= Math.floor(n / 2); k++) sumas.push(antes[k - 1] + ' + ' + antes[k] + ' = ' + f[k]);
    var pasos = [
      'Del renglón ' + (n - 1) + ' (' + antes.join(' ') + '), sumando los dos de arriba:',
      sumas.join(', ') + '; el resto, al revés' + (resta ? ', y los signos se alternan.' : '.')
    ];
    var otras = [
      { val: valFila(signo(fila(n - 1))), err: 'Ése es el renglón ' + (n - 1) + '. El de arriba, el 1 solo, es el renglón 0: ' + (sinLetras ? 'el renglón ' + n + ' es el que tiene ' + n + ' después del 1.' : 'el exponente ' + n + ' usa el renglón ' + n + '.') },
      { val: valFila(signo([1].concat(Array.apply(null, Array(n)).map(function (_, i) { return n - i; })))), err: 'Ésos son los exponentes, no los coeficientes: cada número de Pascal es la suma de los dos de arriba.' },
      { val: valFila(signo(f.slice(0, n))), err: 'Falta un número: el renglón ' + n + ' tiene ' + (n + 1) + ', uno por término.' }
    ];
    var respaldo = [
      { val: valFila(signo(fila(n + 1))), err: 'Ése es el renglón ' + (n + 1) + ': el exponente ' + n + ' usa el renglón ' + n + ', contando desde el 0.' }
    ];
    if (resta) {
      otras.push({ val: valFila(f), err: 'Con una resta, los signos se alternan: +, −, +, −…' });
      otras.push({ val: valFila(f.map(function (v, k) { return k ? -v : v; })), err: 'Los signos se alternan: una potencia par de un negativo es positiva. No van todos con menos.' });
    }
    return armar(enun, valFila(signo(f)), { otras: otras, respaldo: respaldo }, {
      ask: ask, texto: false, pasos: pasos,
      datos: { subtipo: 'fila', n: n, resta: resta, claves: [claveFila(n, resta), 'b|' + (resta ? 'x-y' : 'x+y') + '|' + n] }
    }, nivel);
  }

  function pasosComb(n, k) {
    var arriba = [], abajo = [];
    for (var i = 0; i < k; i++) { arriba.push(n - i); abajo.push(k - i); }
    var A = arriba.reduce(function (s, v) { return s * v; }, 1), D = fact(k);
    var medio = k === 1 ? '' : '(' + arriba.join(' · ') + ')/(' + abajo.join(' · ') + ') = ' + (A <= 1000 ? A + '/' + D + ' = ' : '');
    return [
      verComb(n, k) + ' = ' + n + '!/(' + k + '! · ' + (n - k) + '!) = ' + medio + negritas(comb(n, k)) + '.',
      'En Pascal: el número ' + k + ' del renglón ' + n + ', contando desde el 0.'
    ];
  }
  function armaNumero(nivel) {
    var n, k;
    if (nivel === 1) { n = rint(3, 7); k = rint(1, n - 1); }
    else if (nivel === 2) { n = rint(5, 10); k = rint(2, n - 2); }
    else { n = rint(8, 12); k = rint(2, n - 2); }
    var C = comb(n, k);
    var otras = [
      { val: valNum(comb(n, k - 1)), err: 'Ése es ' + verComb(n, k - 1) + ': los números del renglón se cuentan desde el 0.' },
      { val: valNum(comb(n - 1, k)), err: 'Ése es del renglón ' + (n - 1) + ': ' + verComb(n, k) + ' está en el renglón ' + n + '.' },
      { val: valNum(n * k), err: verComb(n, k) + ' no es ' + n + ' · ' + k + ': es ' + n + '!/(' + k + '! · ' + (n - k) + '!).' }
    ];
    if (k > 1) {
      var A = 1;
      for (var i = 0; i < k; i++) A *= n - i;
      otras.push({ val: valNum(A), err: 'Falta dividir entre ' + k + '! = ' + fact(k) + '.' });
    }
    var respaldo = [
      { val: valNum(n), err: n + ' es ' + verComb(n, 1) + ', el segundo número del renglón.' },
      { val: valNum(comb(n, k + 1)), err: 'Ése es ' + verComb(n, k + 1) + ': k es ' + k + '.' }
    ];
    return armar(verComb(n, k), valNum(C), { otras: otras, respaldo: respaldo }, {
      ask: 'Cuánto vale', texto: false, pasos: pasosComb(n, k),
      datos: { subtipo: 'numero', n: n, k: k, claves: [claveNum(n, k)] }
    }, nivel);
  }

  // Un pedazo del triángulo: el renglón n − 1 completo y el renglón n hasta el hueco, en el lugar k.
  function trozo(n, k) {
    function celdas(lista) { return lista.map(function (v) { return '<span>' + v + '</span>'; }).join(''); }
    var vacios = '';
    for (var i = k + 1; i <= n; i++) vacios += '<span class="bn-trozo__vacio"></span>';
    return '<span class="bn-trozo"><span class="bn-trozo__fila">' + celdas(fila(n - 1)) + '</span>' +
      '<span class="bn-trozo__fila">' + celdas(fila(n).slice(0, k)) + '<span class="bn-trozo__hueco">?</span>' + vacios + '</span></span>';
  }
  function armaCompleta(nivel) {
    var n = nivel === 1 ? rint(4, 7) : nivel === 2 ? rint(5, 9) : rint(7, 10);
    var k = rint(nivel === 1 ? 1 : 2, Math.floor(n / 2));
    var izq = comb(n - 1, k - 1), der = comb(n - 1, k), C = izq + der;
    var otras = [
      { val: valNum(der), err: 'Copiaste uno solo: se suman los dos de arriba, ' + izq + ' + ' + der + '.' },
      { val: valNum(izq), err: 'Copiaste uno solo: se suman los dos de arriba, ' + izq + ' + ' + der + '.' },
      { val: valNum(izq * der), err: 'Los dos de arriba se suman, no se multiplican: ' + izq + ' + ' + der + '.' }
    ];
    if (k + 1 <= n - 1) otras.push({ val: valNum(der + comb(n - 1, k + 1)), err: 'Ésos no son los de arriba del hueco: son ' + izq + ' y ' + der + '.' });
    var respaldo = [{ val: valNum(comb(n, k - 1)), err: 'Ése es el de al lado. El hueco es la suma de los dos de arriba: ' + izq + ' + ' + der + '.' }];
    return armar(trozo(n, k), valNum(C), { otras: otras, respaldo: respaldo }, {
      ask: 'Completa el renglón', texto: false,
      pasos: ['Los dos de arriba del hueco: ' + izq + ' y ' + der + '.', izq + ' + ' + der + ' = ' + negritas(C) + '.'],
      datos: { subtipo: 'completa', n: n, k: k, claves: [claveHueco(n, k)] }
    }, nivel);
  }

  function armaTerminos(nivel) {
    var n, b;
    var a = nivel === 1 ? 1 : azar([1, 1, 2, 3]);
    var c = azar([1, 2, 3, 4, 5, 6, 7, 8, 9]) * (coin() ? 1 : -1);
    var p = nivel === 3 && coin(0.6) ? 2 : 1;
    n = nivel === 1 ? rint(3, 9) : nivel === 2 ? rint(5, 12) : rint(6, 15);
    b = vestir({ a: a, c: c, n: n, p: p, dos: false }, true);
    var otras = [
      { val: valNum(n), err: 'Son n + 1: de ' + b.L + sup(p * n) + ' hasta el término sin ' + b.L + ' hay ' + (n + 1) + '.' },
      { val: valNum(2), err: 'Dos términos tiene el binomio; elevado a la ' + n + ' tiene ' + (n + 1) + '.' },
      { val: valNum(2 * n), err: 'No se duplica: son n + 1 = ' + (n + 1) + '.' }
    ];
    if (pot(2, n) <= LIMITE[nivel]) otras.push({ val: valNum(pot(2, n)), err: pot(2, n) + ' son los productos antes de juntar los iguales; juntos quedan n + 1 = ' + (n + 1) + ' términos.' });
    if (p === 2) otras.push({ val: valNum(2 * n + 1), err: 'Las potencias de ' + b.L + ' van de 2 en 2: ' + b.L + sup(2 * n) + ', ' + b.L + sup(2 * n - 2) + ', …, hasta el número solo. Son ' + (n + 1) + '.' });
    return armar('El desarrollo de ' + verBin(b) + '.', valNum(n + 1), { otras: otras, respaldo: [{ val: valNum(n - 1), err: 'Son n + 1 = ' + (n + 1) + ': uno más que el exponente.' }] }, {
      ask: 'Cuántos términos tiene', texto: false,
      pasos: ['El exponente es ' + n + ': son n + 1 = ' + negritas(n + 1) + ' términos.'],
      datos: { subtipo: 'terminos', bin: b, claves: [claveBin(b), claveBin(b) + '|terminos'] }
    }, nivel);
  }

  function armaPascal(nivel) {
    var que = sorteo(nivel === 1
      ? [['fila', 3], ['numero', 2], ['completa', 2], ['terminos', 2]]
      : [['fila', 3], ['numero', 3], ['completa', 2], ['terminos', 1]]);
    if (que === 'fila') return armaFila(nivel);
    if (que === 'numero') return armaNumero(nivel);
    if (que === 'completa') return armaCompleta(nivel);
    return armaTerminos(nivel);
  }

  /* ================= bn-desarrolla ================= */
  // Los binomios de cada nivel (sin factor común entre los números de adentro), con el coeficiente mayor del
  // desarrollo hasta 80 en el nivel 1, 150 en el 2 y 300 en el 3.
  var DESARROLLA = { 1: [], 2: [], 3: [] };
  NUMEROS.forEach(function (c) {
    [2, 3, 4, 5].forEach(function (n) {
      var peso = n === 2 ? 1 : 3, m1 = mayor(B(1, c, n));
      if (m1 <= 80) {
        DESARROLLA[1].push({ a: 1, c: c, n: n, p: 1, dos: false, peso: peso });
        DESARROLLA[1].push({ a: 1, c: c, n: n, p: 1, dos: true, peso: peso / 2 });
      }
      if (n >= 4 && Math.abs(c) >= 2 && m1 <= 150) DESARROLLA[2].push({ a: 1, c: c, n: n, p: 1, dos: false, peso: 2 });
      [2, 3].forEach(function (a) {
        if (mcd(a, c) !== 1 || n > 4) return;
        var m = mayor(B(a, c, n));
        var lista = m <= 150 ? DESARROLLA[2] : m <= 300 ? DESARROLLA[3] : null;
        if (!lista) return;
        lista.push({ a: a, c: c, n: n, p: 1, dos: false, peso: peso });
        lista.push({ a: a, c: c, n: n, p: 1, dos: true, peso: peso / 2 });
      });
      [1, 2].forEach(function (a) {
        if (mcd(a, c) !== 1 || (a === 2 && n > 4)) return;
        if (mayor(B(a, c, n)) <= 300) DESARROLLA[3].push({ a: a, c: c, n: n, p: 2, dos: false, peso: n === 2 ? 0.5 : 2 });
      });
    });
  });

  function armaDesarrolla(nivel) {
    var b = vestir(conPeso(DESARROLLA[nivel]), true), n = b.n;
    var cs = coefs(b), f = fila(n);
    var correcta = valPoli(b, cs);
    var otras = [], respaldo = [];
    var cabeza = '(' + terminoUno(b) + ')' + sup(n);
    if (b.a !== 1) {
      otras.push({
        val: valPoli(b, cs.map(function (_, k) { return comb(n, k) * (n - k > 0 ? b.a : 1) * pot(b.c, k); })),
        err: 'El ' + b.a + ' también se eleva: ' + cabeza + ' = ' + cuerpo(pot(b.a, n), lp(b.L, b.p * n)) + ', no ' + b.a + lp(b.L, b.p * n) + '.'
      });
    }
    if (Math.abs(b.c) !== 1) {
      otras.push({
        val: valPoli(b, cs.map(function (_, k) { return comb(n, k) * pot(b.a, n - k) * (k ? b.c : 1); })),
        err: 'El ' + num(b.c) + ' también se eleva: ' + potN(b.c, 2) + ' = ' + pot(b.c, 2) + ', ' + potN(b.c, 3) + ' = ' + num(pot(b.c, 3)) + '…'
      });
    }
    if (b.c < 0) {
      otras.push({ val: valPoli(b, cs.map(function (v, k) { return k ? -Math.abs(v) : v; })), err: 'Con una resta, los signos se alternan: +, −, +, −… Una potencia par de ' + num(b.c) + ' es positiva.' });
      respaldo.push({ val: valPoli(b, cs.map(Math.abs)), err: 'Faltan los menos: con una resta, los signos se alternan, +, −, +, −…' });
    }
    otras.push({ val: valPoli(b, cs.slice(0, n)), err: 'Falta el último término, ' + (b.Y ? termino(cs[n], lp(b.Y, n)) : num(cs[n])) + ': son n + 1 = ' + (n + 1) + ' términos.' });
    otras.push({ val: valPoli(b, cs.slice(0, n).map(function (_, k) { return comb(n - 1, k) * pot(b.a, n - k) * pot(b.c, k); })), err: 'Ése sale del renglón ' + (n - 1) + '. El exponente ' + n + ' usa el renglón ' + n + ': ' + f.join(', ') + '.' });
    otras.push({ val: valPoli(b, cs.map(function (_, k) { return (k ? n - k + 1 : 1) * pot(b.a, n - k) * pot(b.c, k); })), err: 'Los coeficientes salen de Pascal, ' + f.join(', ') + ', no de los exponentes.' });
    respaldo.push({ val: valPoli(b, cs.map(function (v, k) { return k === 0 || k === n ? v : 0; })), err: verBin(b) + ' no es sólo el primero y el último: faltan los ' + (n - 1) + ' términos de en medio.' });
    var pasos = [
      'Son ' + (n + 1) + ' términos, con el renglón ' + n + ' de Pascal: ' + f.join(', ') + '.',
      'El exponente de ' + terminoUno(b) + ' baja de ' + n + ' a 0, y el de ' + (b.c < 0 ? '(' + MIN + terminoDos(b) + ')' : terminoDos(b)) + ' sube de 0 a ' + n + '.',
      cs.map(function (_, k) { return cuenta(b, k); }).join('; ') + '.',
      'Junto: ' + negritas(correcta.h) + '.'
    ];
    if (b.primero === 'c') pasos.unshift('Empieza por el término de ' + b.L + ': así sale ordenado, de la potencia mayor a la menor.');
    return armar(verBin(b), correcta, { otras: otras, respaldo: respaldo }, {
      ask: 'Desarrolla', texto: false, pasos: pasos,
      datos: { subtipo: 'desarrolla', bin: b, claves: [claveBin(b), claveBin(b) + '|todo'] }
    }, nivel);
  }

  /* ================= bn-termino ================= */
  // Los candidatos de cada nivel: [a, c, n, p, K], con el coeficiente hasta el límite del nivel.
  var TERMINO = { 1: [], 2: [], 3: [] };
  [1, 2, 3].forEach(function (a) {
    NUMEROS.forEach(function (c) {
      if (mcd(a, c) !== 1) return;
      for (var n = 4; n <= 8; n++) {
        [1, 2].forEach(function (p) {
          for (var K = 1; K < n; K++) {
            var v = Math.abs(coef(B(a, c, n, { p: p }), K));
            var cand = { a: a, c: c, n: n, p: p, K: K, peso: 1 };
            if (a === 1 && p === 1 && n <= 7 && v <= 100) TERMINO[1].push(cand);
            if (p === 1 && n >= 5 && v <= 250 && (a === 1 || (a === 2 && n <= 6))) TERMINO[2].push(cand);
            if (n >= 5 && v <= 600 && (a === 3 || p === 2 || v > 100)) TERMINO[3].push(cand);
          }
        });
      }
    });
  });

  // El término número K + 1, el coeficiente de una potencia de la letra o el término independiente.
  function armaTermino(nivel) {
    var que = sorteo([['numero', 4], ['coef', 4], ['indep', 1]]);
    var cand = conPeso(TERMINO[nivel]);
    var b = vestir({ a: cand.a, c: cand.c, n: cand.n, p: cand.p, dos: false }, que !== 'numero');
    var n = b.n, K = que === 'indep' ? n : cand.K, j = K + 1, m = b.p * (n - K);
    var C = comb(n, K), v = coef(b, K);
    var val = que === 'numero' ? function (c, k) { return valTerm(b, c, k); } : function (c) { return valNum(c); };
    var correcta = val(v, K);
    var pasos = [], otras = [], respaldo = [];
    var L = b.L, ask, enun;
    if (que === 'numero') {
      ask = 'El término número ' + j;
      enun = 'De ' + verBin(b) + '.';
      pasos.push('El término número ' + j + ' usa k = ' + K + ', y ' + verComb(n, K) + ' = ' + C + '.');
    } else if (que === 'coef') {
      ask = 'El coeficiente';
      enun = 'De ' + lp(L, m) + ' en ' + verBin(b) + '.';
      pasos.push(b.p === 2
        ? L + sup(m) + ' = (' + L + sup(2) + ')' + sup(m / 2) + ', así que k = ' + n + ' − ' + (m / 2) + ' = ' + K + ', y ' + verComb(n, K) + ' = ' + C + '.'
        : L + sup(m) + ' lleva k = ' + n + ' − ' + m + ' = ' + K + ', y ' + verComb(n, K) + ' = ' + C + '.');
    } else {
      ask = 'El término independiente';
      enun = 'De ' + verBin(b) + '.';
      pasos.push('Es el último, el que no lleva ' + L + ': k = ' + n + '.');
    }
    if (b.primero === 'c') pasos.unshift('Con el término de ' + L + ' primero: ' + verBin(B(b.a, b.c, n, { p: b.p, L: L })) + '.');
    pasos.push(cuenta(b, K, que !== 'coef') + '.');
    if (que === 'coef') pasos.push('El coeficiente es ' + negritas(num(v)) + '.');

    var signo = b.c < 0 ? (K % 2 ? 'impar: (' + num(b.c) + ')' + sup(K) + ' es negativo.' : 'par: (' + num(b.c) + ')' + sup(K) + ' es positivo.') : '';
    if (que === 'indep') {
      otras.push({ val: valNum(n * b.c), err: '(' + num(b.c) + ')' + sup(n) + ' es ' + num(b.c) + ' multiplicado ' + n + ' veces por sí mismo, no ' + n + ' · ' + enPar(b.c) + '.' });
      if (b.c < 0) otras.push({ val: valNum(-v), err: 'El exponente ' + n + ' es ' + signo });
      otras.push({ val: valNum(coef(b, n - 1)), err: 'Ése es el coeficiente del término con ' + L + sup(b.p) + '. El independiente es el último: (' + num(b.c) + ')' + sup(n) + '.' });
      otras.push({ val: valNum(pot(b.c, n - 1)), err: 'El último término lleva k = ' + n + ': (' + num(b.c) + ')' + sup(n) + '.' });
      respaldo.push({ val: valNum(pot(b.a, n)), err: 'Ése es el coeficiente de ' + L + sup(b.p * n) + ', el primero. El independiente es el último.' });
      respaldo.push({ val: valNum(b.c), err: 'El ' + num(b.c) + ' va elevado a la ' + n + '.' });
    } else {
      if (que === 'numero' && K + 1 <= n) {
        otras.push({ val: val(coef(b, K + 1), K + 1), err: 'Ése es el término número ' + (j + 1) + ': el número ' + j + ' usa k = ' + K + ', no k = ' + j + '.' });
      }
      if (que === 'coef') {
        var alReves = comb(n, K) * pot(b.a, K) * pot(b.c, n - K);
        otras.push({ val: valNum(alReves), err: 'k es el exponente del número, no el de ' + L + ': ' + (b.p === 2 ? L + sup(m) + ' = (' + L + sup(2) + ')' + sup(m / 2) + ', así que k = ' + K : 'k = ' + n + ' − ' + m + ' = ' + K) + '.' });
        if (K + 1 <= n) respaldo.push({ val: valNum(coef(b, K + 1)), err: 'Ése es el coeficiente ' + (n - K - 1 ? 'de ' + lp(L, b.p * (n - K - 1)) : 'del término sin ' + L) + ', el de al lado.' });
        if (K - 1 >= 0) respaldo.push({ val: valNum(coef(b, K - 1)), err: 'Ése es el coeficiente de ' + lp(L, b.p * (n - K + 1)) + ', el de al lado.' });
      }
      if (C !== 1) otras.push({ val: val(v / C, K), err: 'Falta el número de Pascal, ' + verComb(n, K) + ' = ' + C + '.' });
      if (Math.abs(b.c) !== 1 && K >= 2) otras.push({ val: val(C * pot(b.a, n - K) * b.c, K), err: 'El ' + num(b.c) + ' también se eleva: ' + potN(b.c, K) + ' = ' + num(pot(b.c, K)) + '.' });
      if (b.a !== 1 && n - K >= 2) otras.push({ val: val(C * b.a * pot(b.c, K), K), err: 'El ' + b.a + ' también se eleva: (' + terminoUno(b) + ')' + sup(n - K) + ' = ' + cuerpo(pot(b.a, n - K), lp(L, m)) + '.' });
      if (b.c < 0) otras.push({ val: val(-v, K), err: 'El signo: k = ' + K + ' es ' + signo });
      if (K >= 1 && n - K + 1 !== C) respaldo.push({ val: val((n - K + 1) * pot(b.a, n - K) * pot(b.c, K), K), err: 'El coeficiente sale de Pascal, ' + verComb(n, K) + ' = ' + C + ', no de los exponentes.' });
      if (que === 'numero' && K !== n - K) {
        respaldo.push({ val: { k: 't:' + (C * pot(b.a, K) * pot(b.c, n - K)) + '@' + (b.p * K) + ',0', h: termino(C * pot(b.a, K) * pot(b.c, n - K), lp(L, b.p * K)) }, err: 'Al revés: ' + terminoUno(b) + ' lleva el exponente n − k = ' + (n - K) + ', y el número, k = ' + K + '.' });
      }
    }
    return armar(enun, correcta, { otras: otras, respaldo: respaldo }, {
      ask: ask, texto: false, pasos: pasos,
      datos: { subtipo: que, bin: b, k: K, m: m, claves: [claveBin(b), claveBin(b) + '|k:' + K] }
    }, nivel);
  }

  /* ================= bn-ideas ================= */
  var IDEAS = [
    { id: 'exponentes', niveles: [1, 2, 3], arma: function (nivel) {
      var n = rint(nivel === 1 ? 3 : 5, nivel === 1 ? 6 : 9);
      return {
        ask: 'Cuánto suman los exponentes', enun: 'En cada término de (a' + NBSP + '+' + NBSP + 'b)' + sup(n) + '.', texto: false,
        bien: valNum(n), claves: ['texto:exponentes:' + n], datos: { n: n },
        mal: [[valNum(n + 1), (n + 1) + ' es el número de términos.'], [valNum(2 * n), 'El de a baja y el de b sube: en cada término suman ' + n + '.'],
          [valNum(pot(2, n)), pot(2, n) + ' es lo que suman los coeficientes.'], [valNum(n * n), 'Los exponentes se suman: el de a más el de b da ' + n + '.']],
        pasos: ['El de a baja de ' + n + ' a 0 y el de b sube de 0 a ' + n + ': en cada término suman ' + negritas(n) + '.']
      };
    } },
    { id: 'suma', niveles: [1, 2, 3], arma: function (nivel) {
      var n = rint(nivel === 1 ? 3 : 5, nivel === 1 ? 6 : 8), f = fila(n);
      return {
        ask: 'Cuánto suman los coeficientes', enun: 'Del renglón ' + n + ' de Pascal.', texto: false,
        bien: valNum(pot(2, n)), claves: ['texto:suma:' + n], datos: { n: n },
        mal: [[valNum(n + 1), (n + 1) + ' es cuántos números tiene el renglón.'], [valNum(2 * n), 'No es 2 · ' + n + ': es 2 multiplicado ' + n + ' veces.'],
          [valNum(pot(2, n - 1)), pot(2, n - 1) + ' es la suma del renglón ' + (n - 1) + '.'], [valNum(pot(2, n + 1)), pot(2, n + 1) + ' es la suma del renglón ' + (n + 1) + '.'],
          [valNum(n * n), 'No es ' + n + sup(2) + ': es 2' + sup(n) + '.']],
        pasos: [f.join(' + ') + ' = ' + negritas(pot(2, n)) + ' = 2' + sup(n) + '.']
      };
    } },
    { id: 'origen', niveles: [1, 2], arma: function () {
      return {
        ask: 'De dónde sale', enun: 'Cada número de adentro del triángulo de Pascal.', texto: true,
        bien: valTexto('De sumar los dos de arriba'), claves: ['texto:origen'],
        mal: [[valTexto('De multiplicar los dos de arriba'), 'Se suman: en el renglón 3, 3 = 1 + 2.'],
          [valTexto('De sumar el renglón de arriba'), 'Sólo los dos de arriba: el renglón completo suma una potencia de 2.'],
          [valTexto('Del exponente del término'), 'Los exponentes no son los coeficientes: cada número es la suma de los dos de arriba.']],
        pasos: ['Cada número es la suma de los dos de arriba: en el renglón 4, 6 = 3 + 3.']
      };
    } },
    { id: 'cero', niveles: [1, 2, 3], arma: function () {
      var n = rint(4, 8), k = coin() ? 0 : n;
      return {
        ask: 'Cuánto vale', enun: verComb(n, k), texto: false,
        bien: valNum(1), claves: [claveNum(n, k)], datos: { n: n, k: k },
        mal: [[valNum(0), '0! vale 1, no 0: ' + verComb(n, k) + ' = ' + n + '!/(' + k + '! · ' + (n - k) + '!) = 1.'], [valNum(n), n + ' es ' + verComb(n, 1) + '.'],
          [valTexto('No existe'), 'Sí existe: 0! = 1, así que ' + verComb(n, k) + ' = 1.']],
        pasos: [verComb(n, k) + ' = ' + n + '!/(' + k + '! · ' + (n - k) + '!), y 0! = 1: vale ' + negritas(1) + ', el 1 de la orilla.']
      };
    } },
    { id: 'letras', niveles: [2, 3], arma: function (nivel) {
      var n = rint(5, nivel === 2 ? 7 : 9), j = rint(2, n - 1), k = j - 1;
      function letras(x, y) { return (x ? 'a' + sup(x) : '') + (y ? 'b' + sup(y) : ''); }
      return {
        ask: 'Qué letras lleva el término número ' + j, enun: 'De (a' + NBSP + '+' + NBSP + 'b)' + sup(n) + '.', texto: false,
        bien: valTexto(letras(n - k, k)), claves: ['texto:letras:' + n + ',' + j], datos: { n: n, j: j },
        mal: [[valTexto(letras(n - j, j)), 'El término número ' + j + ' usa k = ' + k + ', no ' + j + '.'],
          [valTexto(letras(k, n - k)), 'Al revés: a baja desde ' + n + ' y b sube desde 0.'],
          [valTexto(letras(n - k, j)), 'Los exponentes suman ' + n + ' en cada término.'],
          [valTexto(letras(n, k)), 'Si b sube a ' + k + ', a baja a ' + (n - k) + ': suman ' + n + '.']],
        pasos: ['El término número ' + j + ' usa k = ' + k + ': b lleva ' + k + ' y a, ' + n + ' − ' + k + ' = ' + (n - k) + '. Queda ' + negritas(letras(n - k, k)) + '.']
      };
    } },
    { id: 'productos', niveles: [2, 3], arma: function () {
      var n = rint(3, 6);
      return {
        ask: 'Cuántos productos salen', enun: 'De (a' + NBSP + '+' + NBSP + 'b)' + sup(n) + ', antes de juntar los iguales.', texto: false,
        bien: valNum(pot(2, n)), claves: ['texto:productos:' + n], datos: { n: n },
        mal: [[valNum(n + 1), (n + 1) + ' son los términos, ya juntos.'], [valNum(2 * n), 'Son 2 opciones en cada uno de los ' + n + ' paréntesis: 2' + sup(n) + ', no 2 · ' + n + '.'],
          [valNum(n * n), 'Son 2' + sup(n) + ', no ' + n + sup(2) + '.'],
          [valNum(comb(n, Math.floor(n / 2))), comb(n, Math.floor(n / 2)) + ' son sólo los que dan el término de en medio.']],
        pasos: ['De cada uno de los ' + n + ' paréntesis se escoge a o b: 2' + sup(n) + ' = ' + negritas(pot(2, n)) + ' productos.']
      };
    } },
    { id: 'renglon', niveles: [1, 2], arma: function () {
      var n = rint(4, 9), c = rint(2, 9), x = azar(['x', 'm', 'y']);
      if (c >= n - 1 && c <= n + 1) c = n + 3;
      return {
        ask: 'Qué renglón de Pascal usas', enun: 'Para (' + x + NBSP + '+' + NBSP + c + ')' + sup(n) + '.', texto: false,
        bien: valTexto('El ' + n), claves: ['texto:renglon:' + n], datos: { n: n },
        mal: [[valTexto('El ' + (n + 1)), 'El de arriba, el 1 solo, es el renglón 0: el exponente ' + n + ' usa el renglón ' + n + '.'],
          [valTexto('El ' + (n - 1)), 'El exponente ' + n + ' usa el renglón ' + n + ', el que empieza 1, ' + n + '.'],
          [valTexto('El ' + c), 'El renglón lo da el exponente, no el número de adentro.']],
        pasos: ['El exponente es ' + n + ': el ' + negritas('renglón ' + n) + ', que empieza 1, ' + n + '.']
      };
    } },
    { id: 'factorial', niveles: [1, 2, 3], arma: function () {
      var n = rint(4, 5), lista = [];
      for (var i = n; i >= 1; i--) lista.push(i);
      return {
        ask: 'Cuánto vale', enun: n + '!', texto: false,
        bien: valNum(fact(n)), claves: ['texto:factorial:' + n], datos: { n: n },
        mal: [[valNum(lista.reduce(function (s, v) { return s + v; }, 0)), 'Se multiplica, no se suma: ' + lista.join(' · ') + '.'],
          [valNum(n * n), 'No es ' + n + sup(2) + ': es ' + lista.join(' · ') + '.'], [valNum(n * (n - 1)), 'Faltan factores: ' + lista.join(' · ') + '.']],
        pasos: [n + '! = ' + lista.join(' · ') + ' = ' + negritas(fact(n)) + '.']
      };
    } }
  ];
  function armaIdeas(nivel) {
    var lista = IDEAS.filter(function (c) { return c.niveles.indexOf(nivel) !== -1; });
    var c = azar(lista), q = c.arma(nivel);
    var otras = q.mal.map(function (m) { return { val: m[0], err: m[1] }; });
    return armar(q.enun, q.bien, { otras: otras }, {
      ask: q.ask, texto: q.texto, pasos: q.pasos,
      datos: { subtipo: 'concepto', id: c.id, param: q.datos || {}, claves: q.claves }
    }, nivel);
  }

  M.binomioNewton = {
    EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto,
    clave: {
      // (a·xᵖ + c)ⁿ, o (a·xᵖ + c·y)ⁿ con { y: true }. que: 'todo', 'terminos' o el k del término (0 … n).
      binomio: function (a, c, n, que, o) {
        o = o || {};
        var base = 'b|' + planoBin(a, c, o.p || 1, !!o.y) + '|' + n;
        if (que === undefined || que === null) return base;
        return base + '|' + (que === 'todo' || que === 'terminos' ? que : 'k:' + que);
      },
      fila: claveFila,
      numero: claveNum,
      hueco: claveHueco
    }
  };
  M.GENERADORES['bn-pascal'] = sinRepetir(armaPascal, true);
  M.GENERADORES['bn-desarrolla'] = sinRepetir(armaDesarrolla, false);
  M.GENERADORES['bn-termino'] = sinRepetir(armaTermino, true);
  M.GENERADORES['bn-ideas'] = sinRepetir(armaIdeas, true);
})();
