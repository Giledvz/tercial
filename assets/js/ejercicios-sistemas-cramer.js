/*
 * ejercicios-sistemas-cramer.js — generadores de la semana 31 (Matemáticas): los sistemas 3 × 3 y la regla de Cramer,
 * para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cinco
 * generadores, con tres niveles cada uno. Todo sale sin calculadora: coeficientes enteros chicos (de −6 a 6),
 * soluciones enteras chicas y determinantes con productos que se hacen de cabeza. Los sistemas se escriben como en las
 * hojas de Gil (\begin{cases}): una llave y una ecuación por renglón, con las letras en orden x, y, z. Los
 * determinantes, entre dos rayas (vmatrix). Toda la aritmética es exacta (enteros y fracciones).
 *
 *   sc-det       el determinante: 2 × 2 en el nivel 1 (ad − bc); 3 × 3 por Sarrus desde el nivel 2 (números de −3 a 3,
 *                con algún 0, en el 2; de −5 a 5 en el 3). Los errores: sumar los productos (ad + bc, o sumar las
 *                diagonales que suben), restar al revés, multiplicar renglones o columnas, el signo de un producto con
 *                negativos, restar sólo la primera de las que suben y olvidar las que suben.
 *   sc-cramer2   un sistema 2 × 2 por Cramer: x o y (niveles 1 y 2) o los dos (nivel 3). Los errores: Δ/Δx (al
 *                revés), cambiar la columna equivocada, el signo de un número de la derecha, ad + bc en Δ y sumarle a
 *                la columna los números de la derecha en lugar de cambiarla.
 *   sc-sistema   la solución completa de un sistema 3 × 3 (nivel 1: coeficientes de −2 a 2, ecuaciones que se
 *                multiplican a lo más por 2 y solución positiva; nivel 2: coeficientes de −3 a 3; nivel 3: de −6 a 6,
 *                con letras que faltan, como el de la guía). Los pasos van por eliminación, con las palabras de Cuadráticas y
 *                sistemas («Elimina», «Multiplica», «Sustituye», «Comprueba»), y al final los cuatro determinantes de
 *                Cramer. Los errores: una terna que cumple dos ecuaciones y no la tercera, la columna equivocada (x y y
 *                al revés), Δ/Δx, el signo de un número de la derecha, recorrer las letras cuando falta una y el signo
 *                al despejar la última letra.
 *   sc-palabras  tres cantidades desconocidas con tres condiciones: boletos de tres precios, monedas, canastas de 1, 2
 *                y 3 puntos, tres números y, en el nivel 3, compras de tres artículos. Los errores: dar otra de las
 *                tres cantidades, una terna que cumple dos condiciones y no la tercera, la relación al revés y los
 *                precios cambiados de lugar.
 *   sc-ideas     de concepto, con pocas versiones (no cuenta para el mínimo de variedad): cuántas ecuaciones hacen
 *                falta, qué columna se cambia, x = Δx/Δ, ad − bc, qué pasa si Δ = 0, por qué se comprueba en las
 *                tres, la letra que falta, qué se hace con las diagonales que suben y el puente a la física.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una correcta,
 * y cada falsa es un error real con su explicación; ninguna falsa vale lo mismo que la correcta. Cada val trae { k, h }:
 * la clave para comparar y lo que se ve. meta.datos guarda los números del ejercicio y sus claves. Ninguno repite un
 * ejemplo de la lección (EN_LA_LECCION) ni un ejercicio de la tarea (EN_LA_TAREA). En el nivel 2, el del reto, cada
 * pregunta de sc-ideas, sc-det y sc-cramer2 cabe en el reto: la pregunta y el enunciado juntos, hasta 120 caracteres;
 * cada opción, hasta 45; y los pasos, el «porque», hasta 170 (contadas las fracciones en línea).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NBSP = ' ';
  var IGUAL = NBSP + '=' + NBSP;     // el «=» no empieza renglón
  var TEMA = 'Los sistemas 3 × 3 y la regla de Cramer';
  var L3 = ['x', 'y', 'z'];
  var L2 = ['x', 'y'];
  var ORD = ['primera', 'segunda', 'tercera'];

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
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function mcdLista(l) { var g = 0; for (var i = 0; i < l.length; i++) g = mcd(g, l[i]); return g; }

  /* ---------- Fracciones exactas: { n, d } con d > 0 ---------- */
  function fr(n, d) {
    if (d < 0) { n = -n; d = -d; }
    var g = mcd(n, d) || 1;
    return { n: n / g, d: d / g };
  }
  function fkey(f) { return f.n + '/' + f.d; }
  function entero(f) { return f.d === 1; }

  /* ---------- Escritura ---------- */
  function num(n) { return n < 0 ? MIN + (-n) : String(n); }
  function par(n) { return n < 0 ? '(' + MIN + (-n) + ')' : String(n); }
  function apilada(a, b) {
    return '<span class="fr"><span class="fr__n">' + a + '</span><span class="fr__d">' + b + '</span></span>';
  }
  // Una fracción ya simplificada: entera si se puede; si no, apilada, con el signo adelante.
  function fracH(f) {
    if (f.d === 1) return num(f.n);
    return (f.n < 0 ? MIN : '') + apilada(Math.abs(f.n), f.d);
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  // Δ con la letra del texto (Fraunces no la trae) y, si va, su subíndice: Δ, Δx, Δy, Δz.
  function D(sub) { return '<span class="sc-g">Δ</span>' + (sub ? '<sub>' + sub + '</sub>' : ''); }
  // Un lado de una ecuación: «2x − y + z»; los ceros no se escriben.
  function lado(c, letras) {
    var s = '';
    for (var i = 0; i < c.length; i++) {
      var a = c[i];
      if (!a) continue;
      var abs = Math.abs(a), t = (abs === 1 ? '' : abs) + letras[i];
      if (!s) s = (a < 0 ? MIN : '') + t;
      else s += (a < 0 ? ' ' + MIN + ' ' : ' + ') + t;
    }
    return s || '0';
  }
  // Una ecuación: la fila [a, b, (c,) d] es ax + by (+ cz) = d.
  function ecuacion(fila, letras) {
    var n = fila.length - 1;
    return lado(fila.slice(0, n), letras || (n === 3 ? L3 : L2)) + IGUAL + num(fila[n]);
  }
  function ecE(fila, letras) { return '<span class="expresion">' + ecuacion(fila, letras) + '</span>'; }
  // La llave del sistema, como \begin{cases}: dos puntas, el pico del centro y dos palos que crecen con los renglones.
  var LLAVE = '<span class="sc-llave" aria-hidden="true">' +
    '<svg class="sc-llave__punta" viewBox="0 0 10 8"><path d="M9.2 .8C6.4 .8 5 2.3 5 5.2V8"/></svg>' +
    '<span class="sc-llave__palo"></span>' +
    '<svg class="sc-llave__pico" viewBox="0 0 10 14"><path d="M5 0V2.4C5 5.4 3.5 7 .9 7C3.5 7 5 8.6 5 11.6V14"/></svg>' +
    '<span class="sc-llave__palo"></span>' +
    '<svg class="sc-llave__punta" viewBox="0 0 10 8"><path d="M5 0V2.8C5 5.7 6.4 7.2 9.2 7.2"/></svg>' +
    '</span>';
  function sistemaHTML(filas, letras) {
    return '<span class="sc-sistema">' + LLAVE + '<span class="sc-sistema__ecs">' +
      filas.map(function (f) { return '<span class="sc-ec">' + ecuacion(f, letras) + '</span>'; }).join('') +
      '</span></span>';
  }
  // Un determinante entre dos rayas, renglón por renglón; «marca» pinta una columna (la que se cambió).
  function detHTML(m, marca) {
    var celdas = [];
    m.forEach(function (r) {
      r.forEach(function (v, j) { celdas.push('<span' + (marca === j ? ' class="sc-det__marca"' : '') + '>' + num(v) + '</span>'); });
    });
    return '<span class="sc-det sc-det--' + m.length + '">' + celdas.join('') + '</span>';
  }
  // Productos: «2·(−1)», «(−1)·2·(−1)».
  function prod(lista) { return lista.map(par).join('·'); }
  // Una terna o un par: «x = 3, y = −1, z = 2».
  function solH(vals, letras) {
    return vals.map(function (v, i) { return letras[i] + IGUAL + fracH(v); }).join(', ');
  }
  function solK(vals) { return 's:' + vals.map(fkey).join(','); }
  function valSol(vals, letras) { return { k: solK(vals), h: solH(vals, letras), nums: numsDe(vals) }; }
  function numsDe(vals) { var l = []; vals.forEach(function (f) { l.push(Math.abs(f.n), f.d); }); return l; }
  function valNum(n) { return { k: 'n:' + n, h: num(n), nums: [Math.abs(n)] }; }
  function valFrac(f, letra) { return { k: 'v:' + fkey(f), h: (letra ? letra + IGUAL : '') + fracH(f), nums: [Math.abs(f.n), f.d] }; }
  // Un término sustituido: «2(3)», «(−1)», «− 2(−1)»; el primero sin signo de suma.
  function sustTermino(a, v, primero) {
    var abs = Math.abs(a), cuerpo = abs === 1 ? par(v) : abs + '(' + num(v) + ')';
    if (primero) return (a < 0 ? MIN : '') + (abs === 1 && v < 0 && a < 0 ? par(v) : cuerpo);
    return (a < 0 ? ' ' + MIN + ' ' : ' + ') + cuerpo;
  }
  // La fila con valores en unas letras y la letra t sin sustituir: «1 + 2 + z».
  function sustituida(fila, vals, t, letras) {
    var s = '', primero = true;
    for (var i = 0; i < fila.length - 1; i++) {
      var a = fila[i];
      if (!a) continue;
      if (i === t) {
        var abs = Math.abs(a), cu = (abs === 1 ? '' : abs) + letras[i];
        s += primero ? (a < 0 ? MIN : '') + cu : (a < 0 ? ' ' + MIN + ' ' : ' + ') + cu;
      } else {
        s += sustTermino(a, vals[i], primero);
      }
      primero = false;
    }
    return s;
  }
  function valor(fila, vals) { var s = 0; for (var i = 0; i < fila.length - 1; i++) s += fila[i] * vals[i]; return s; }

  /* ---------- Determinantes ---------- */
  function det2(m) { return m[0][0] * m[1][1] - m[0][1] * m[1][0]; }
  // Sarrus: las tres diagonales que bajan (de arriba a la izquierda) y las tres que suben (de abajo a la izquierda),
  // con las dos primeras columnas copiadas a la derecha. Cada una, con sus tres números en el orden en que se recorre.
  function sarrus(m) {
    var fb = [[m[0][0], m[1][1], m[2][2]], [m[0][1], m[1][2], m[2][0]], [m[0][2], m[1][0], m[2][1]]];
    var fs = [[m[2][0], m[1][1], m[0][2]], [m[2][1], m[1][2], m[0][0]], [m[2][2], m[1][0], m[0][1]]];
    var p = function (f) { return f[0] * f[1] * f[2]; };
    var b = fb.map(p), s = fs.map(p);
    var Db = b[0] + b[1] + b[2], Ds = s[0] + s[1] + s[2];
    return { fb: fb, fs: fs, bajan: b, suben: s, D: Db, U: Ds, det: Db - Ds };
  }
  function det3(m) { return sarrus(m).det; }
  function conColumna(A, b, k) { return A.map(function (r, i) { return r.map(function (v, j) { return j === k ? b[i] : v; }); }); }
  function coefs(E) { return E.map(function (f) { return f.slice(0, f.length - 1); }); }
  function derecha(E) { return E.map(function (f) { return f[f.length - 1]; }); }
  // Cramer exacto: Δ, cada Δk y la solución (fracciones), con n = 2 o 3.
  function cramer(E) {
    var A = coefs(E), b = derecha(E), n = A.length, det = n === 2 ? det2 : det3;
    var Dl = det(A), Dk = [];
    for (var k = 0; k < n; k++) Dk.push(det(conColumna(A, b, k)));
    return { D: Dl, Dk: Dk, sol: Dl ? Dk.map(function (v) { return fr(v, Dl); }) : null };
  }
  // El texto de Sarrus: «Bajan: 2·1·1 = 2, … ; suman 8.»
  function textoSarrus(sa) {
    var lista = function (fs, ps) { return fs.map(function (f, i) { return prod(f) + IGUAL + num(ps[i]); }).join(', '); };
    return {
      bajan: 'Bajan: ' + lista(sa.fb, sa.bajan) + '; suman ' + num(sa.D) + '.',
      suben: 'Suben: ' + lista(sa.fs, sa.suben) + '; suman ' + num(sa.U) + '.',
      resta: num(sa.D) + ' ' + MIN + ' ' + par(sa.U) + IGUAL + num(sa.det)
    };
  }

  /* ---------- Las claves: lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve o escribe matematicas/sistemas-cramer.html, más los sistemas de las hojas de Gil y
     de la guía. EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-sistemas-cramer.html). Nace vacía.
     Cómo se arma cada clave (las dos listas usan las mismas). Sale del ejercicio tal como se pregunta, ya ordenado, no
     de su resultado: así, el mismo ejercicio escrito de otro modo cuenta igual.
       's|…'   un sistema (sc-cramer2 y sc-sistema). Cada ecuación, con las letras en orden x, y (, z) y el número de la
               derecha al final, como una fila de números: 2x − 3y = −4 es 2,-3,-4 y 3y + z = 17 es 0,3,1,17 (la letra
               que falta, con 0). Cada fila se divide entre el máximo común divisor de sus números y se le pone el signo
               que deja positivo su primer coeficiente que no es 0; las filas se ordenan (como texto) y se juntan con
               «|». Así, −3x + 4y = 5 cuenta igual que 3x − 4y = −5 y que 6x − 8y = −10, y el orden de las ecuaciones
               no importa. El signo menos es el guion de teclado. 2 × 2 y 3 × 3 se distinguen por cuántos números
               lleva cada fila (3 o 4).
       'd|…'   un determinante (sc-det): sus números, renglón por renglón, con «,» entre números y «|» entre renglones,
               tal como se escribe: |2 −3; 4 1| es 'd|2,-3|4,1'.
       'p|…'   un problema con palabras (sc-palabras): la clave del sistema que plantea, la menor (como texto) de las
               seis que salen al acomodar sus tres incógnitas en cualquier orden. Así, no importa a qué cantidad le
               toque la x. Los números de las ecuaciones, tal como salen del enunciado: «50 x + 80 y + 40 z = 1550»
               (que se divide entre 10 sola) y una relación como «x = y + z» pasada a la izquierda, x − y − z = 0.
       'texto:…'  las preguntas de concepto de sc-ideas: 'texto:cuantas:n', 'texto:columna:x', 'texto:cociente:x',
               'texto:det2', 'texto:cero', 'texto:comprueba', 'texto:sarrus', 'texto:puente', 'texto:signo' y
               'texto:falta:a,b,c,d' (la ecuación ax + by + cz = d con su letra que falta).
     Para armarlas desde fuera: M.sistemasCramer.clave.sistema([[2, -3, -4], [-3, 4, 5]]) da 's|2,-3,-4|3,-4,-5';
     M.sistemasCramer.clave.det([[2, -3], [4, 1]]) da 'd|2,-3|4,1'; y
     M.sistemasCramer.clave.problema([[1, 1, 1, 30], [50, 80, 40, 1550], [1, -1, -1, 0]]) da la del problema. */
  function filaClave(f) {
    var n = f.length - 1, g = mcdLista(f) || 1, primero = 0;
    for (var i = 0; i < n; i++) if (f[i]) { primero = f[i]; break; }
    if (primero < 0) g = -g;
    return f.map(function (v) { return (v / g) || 0; }).join(',');
  }
  function claveSistema(filas) { return 's|' + filas.map(filaClave).sort().join('|'); }
  function claveDet(m) { return 'd|' + m.map(function (r) { return r.join(','); }).join('|'); }
  var PERM = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  function claveProblema(filas) {
    var ks = PERM.map(function (p) {
      return claveSistema(filas.map(function (f) { return [f[p[0]], f[p[1]], f[p[2]], f[3]]; })).slice(2);
    }).sort();
    return 'p|' + ks[0];
  }
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  // Los sistemas que la lección resuelve o escribe, con sus determinantes.
  [
    // la idea, las reglas de eliminación y de Sarrus, Compara y las trampas: x + y + z = 6, 2x − y + z = 3,
    // x + 2y − z = 2 (x = 1, y = 2, z = 3), y su 2 × 2, 2x + 3y = 8 con 3x + y = 5
    [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]], [[2, 3, 8], [3, 1, 5]],
    // las escenas: 2x + 2y − z = −6, 2x + y + 2z = −1, x − y + z = −2 (x = −3, y = 1, z = 2)
    [[2, 2, -1, -6], [2, 1, 2, -1], [1, -1, 1, -2]],
    // la regla de Cramer 2 × 2: el de Cuadráticas y sistemas, 2x + 3y = 13 con x + y = 5 (x = 2, y = 3)
    [[2, 3, 13], [1, 1, 5]],
    // Δ = 0: las rectas paralelas y la misma recta de Cuadráticas y sistemas
    [[1, 1, 5], [1, 1, 2]], [[1, 1, 5], [2, 2, 10]],
    // la trampa del signo de la derecha: x + 2y = −1 con 3x − y = 4 (x = 1, y = −1)
    [[1, 2, -1], [3, -1, 4]],
    // ejemplo 1: 2x + y − 2z = 1, 3x + 2y − 2z = 3, x − 2y = 5 (x = 3, y = −1, z = 2)
    [[2, 1, -2, 1], [3, 2, -2, 3], [1, -2, 0, 5]],
    // ejemplo 2, el de los boletos: su planteo y su 2 × 2 en y y z, y + z = 15 con 2y + z = 20
    [[1, 1, 1, 30], [50, 80, 40, 1550], [1, -1, -1, 0]], [[1, 1, 15], [2, 1, 20]],
    // de la guía: el 3 × 3 de muestra y sus dos 2 × 2
    [[5, 2, -1, -7], [1, -2, 2, 0], [0, 3, 1, 17]], [[3, 5, 7], [2, -1, -4]], [[5, -4, 19], [7, 3, 18]],
    // de las hojas de Gil: Matemáticas 5 (sus 24 sistemas)
    [[2, -3, -4], [-3, 4, 5]], [[3, -3, 6], [-2, 5, -4]], [[3, -2, 1], [-1, 4, -7]], [[-4, 1, 5], [2, -3, -1]],
    [[4, -2, 10], [-2, 3, 1]], [[7, -2, 6], [5, -3, 9]], [[-1, 2, 1], [1, -1, 2]], [[2, 3, -5], [3, 5, 7]],
    [[9, 7, 5], [-3, 2, 7]], [[10, 5, 0], [2, 3, 8]], [[2, -3, -8], [-4, 2, -8]], [[-5, 7, 10], [4, 2, -8]],
    [[5, 7, -1], [-3, 4, -24]], [[15, 11, 32], [-9, 7, 8]], [[10, -18, -11], [16, -9, -5]], [[6, -18, -85], [24, -5, -5]],
    [[1, 6, 27], [7, -3, 9]], [[3, -2, -2], [5, 8, -60]], [[1, -5, 8], [-7, 8, 25]], [[1, 3, 6], [5, -2, 13]],
    [[11, -9, 2], [13, -15, -2]], [[18, 5, -11], [12, 11, 31]], [[9, 7, -4], [11, -13, -48]], [[15, -1, 40], [19, 8, 236]],
    // de las hojas de Gil: Matemáticas 8 (sus 6 sistemas; 2x + 3y = −5 con 3x + 5y = 7 ya está en la 5)
    [[6, -5, -9], [4, 3, 13]], [[7, -15, 1], [-1, -6, 8]], [[3, -4, 41], [11, 6, 47]], [[2, 3, -5], [3, 5, 7]],
    [[9, 11, -14], [6, -5, -34]], [[12, -14, 20], [-14, 12, -19]]
  ].forEach(function (s) { EN_LA_LECCION[claveSistema(s)] = true; });
  [
    // los determinantes que la lección calcula o escribe: Δ, Δx, Δy y Δz de x + y + z = 6… (y el Δx mal hecho de la
    // trampa de la columna, que suma en lugar de cambiar)
    [[1, 1, 1], [2, -1, 1], [1, 2, -1]], [[6, 1, 1], [3, -1, 1], [2, 2, -1]], [[1, 6, 1], [2, 3, 1], [1, 2, -1]],
    [[1, 1, 6], [2, -1, 3], [1, 2, 2]],
    // los de las escenas
    [[2, 2, -1], [2, 1, 2], [1, -1, 1]], [[-6, 2, -1], [-1, 1, 2], [-2, -1, 1]], [[2, -6, -1], [2, -1, 2], [1, -2, 1]],
    [[2, 2, -6], [2, 1, -1], [1, -1, -2]],
    // los de la regla de Cramer 2 × 2 y su trampa de la columna (13 + 2 y 5 + 1)
    [[2, 3], [1, 1]], [[13, 3], [5, 1]], [[2, 13], [1, 5]], [[15, 3], [6, 1]],
    // la regla del 2 × 2: |2 −3; 4 1| = 14
    [[2, -3], [4, 1]],
    // Δ = 0
    [[1, 1], [1, 1]],
    // la trampa del signo: Δ, Δx bien y mal, Δy
    [[1, 2], [3, -1]], [[-1, 2], [4, -1]], [[1, 2], [4, -1]], [[1, -1], [3, 4]],
    // ejemplo 1
    [[2, 1, -2], [3, 2, -2], [1, -2, 0]], [[1, 1, -2], [3, 2, -2], [5, -2, 0]], [[2, 1, -2], [3, 3, -2], [1, 5, 0]],
    [[2, 1, 1], [3, 2, 3], [1, -2, 5]],
    // los de la guía, por si acaso
    [[5, 2, -1], [1, -2, 2], [0, 3, 1]], [[-7, 2, -1], [0, -2, 2], [17, 3, 1]], [[5, -7, -1], [1, 0, 2], [0, 17, 1]],
    [[5, 2, -7], [1, -2, 0], [0, 3, 17]], [[3, 5], [2, -1]], [[5, -4], [7, 3]]
  ].forEach(function (m) { EN_LA_LECCION[claveDet(m)] = true; });
  [
    // ejemplo 2: 30 boletos de $50, $80 y $40, $1,550, tantos de niño como de adulto y de adulto mayor juntos
    claveProblema([[1, 1, 1, 30], [50, 80, 40, 1550], [1, -1, -1, 0]]),
    // las preguntas de concepto que la lección contesta con estos mismos números: la letra que falta en 2y − z = 4
    'texto:falta:0,2,-1,4'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-sistemas-cramer.html): sus claves
    's|1,-1,1,7|1,1,1,5|2,1,-1,-1', 's|1,1,-2,-5|1,2,1,3|2,-1,1,8', 's|1,-1,2,2|2,1,-1,3|3,2,1,11',
    's|1,2,1,0|2,-1,3,13|3,1,-1,-2', 's|1,-1,2,0|2,1,1,3|3,-2,1,-7', 's|0,3,2,-7|1,1,-1,4|2,0,1,4',
    's|1,1,1,2|1,3,-1,6|2,-1,2,1', 's|1,1,2,3|2,-3,1,2|3,-1,-1,-8', 's|0,1,-2,-5|1,2,0,2|2,0,1,10',
    's|1,-1,1,0|1,2,1,3|2,1,-1,9', 's|1,-2,2,-7|1,1,-3,0|2,-1,1,-5', 's|1,-3,1,2|1,1,-1,0|2,1,1,8',
    's|1,-1,1,3|1,1,-1,1|1,1,1,9', 's|1,-1,2,7|1,1,1,7|2,1,-1,0', 's|1,-1,1,2|1,2,-1,6|2,1,1,9',
    's|1,-2,3,7|2,1,-1,2|3,1,-2,3', 's|1,1,-1,-2|2,-3,2,-2|3,2,1,4', 's|1,-2,2,3|2,1,-1,1|3,-1,2,3',
    's|1,2,-1,3|2,-1,3,11|3,0,1,11', 's|0,3,2,12|1,1,-2,-5|2,-1,1,-1', 's|0,1,-3,7|1,2,0,5|2,1,1,5',
    's|1,-1,-2,-3|2,-1,-1,2|3,2,0,4', 's|1,-2,3,5|2,-1,1,-4|4,1,2,-2', 's|1,-2,1,-2|3,-2,1,0|4,1,0,8', 'd|4,3|2,4',
    'd|5,3|2,3', 'd|4,1|6,3', 'd|2,5|3,4', 'd|6,4|5,2', 'd|3,-2|5,1', 'd|-4,1|3,2', 'd|2,-5|-1,4', 'd|5,-3|4,-2',
    'd|-3,-2|4,1', 'd|-2,6|-3,5', 'd|-5,-4|-3,-2', 'd|0,4|3,5', 'd|6,0|-2,3', 'd|-4,3|0,-5', 'd|0,-6|5,2',
    'd|6,-5|5,-4', 'd|-6,5|4,-4', 'd|4,-6|-5,3', 'd|-5,6|-6,5', 's|1,3,11|2,1,7', 'd|2,1|1,3', 'd|7,1|11,3',
    'd|2,7|1,11', 's|1,2,10|1,5,16', 'd|1,2|1,5', 'd|10,2|16,5', 'd|1,10|1,16', 's|2,3,12|4,1,14', 'd|4,1|2,3',
    'd|14,1|12,3', 'd|4,14|2,12', 's|3,4,11|5,2,9', 'd|5,2|3,4', 'd|9,2|11,4', 'd|5,9|3,11', 's|1,1,-2|5,-2,11',
    'd|5,-2|1,1', 'd|11,-2|-2,1', 'd|5,11|1,-2', 's|3,2,-1|4,-1,6', 'd|3,2|4,-1', 'd|-1,2|6,-1', 'd|3,-1|4,6',
    's|1,-4,10|3,2,-12', 'd|1,-4|3,2', 'd|10,-4|-12,2', 'd|1,10|3,-12', 's|2,-3,-13|5,-2,-16', 'd|-2,3|5,-2',
    'd|13,3|-16,-2', 'd|-2,13|5,-16', 's|1,-2,-5|4,-3,-5', 'd|4,-3|-1,2', 'd|-5,-3|5,2', 'd|4,-5|-1,5',
    's|4,3,-2|6,5,-4', 'd|6,5|4,3', 'd|-4,5|-2,3', 'd|6,-4|4,-2', 's|2,-1,7|3,2,7', 'd|-2,1|3,2', 'd|-7,1|7,2',
    'd|-2,-7|3,7', 's|1,5,-3|3,-2,8', 'd|3,-2|1,5', 'd|8,-2|-3,5', 'd|3,8|1,-3', 's|1,-1,-4|5,6,13', 'd|-1,1|5,6',
    'd|4,1|13,6', 'd|-1,4|5,13', 's|2,-3,6|4,-1,-8', 'd|2,-3|4,-1', 'd|6,-3|-8,-1', 'd|2,6|4,-8', 's|3,-5,1|4,-5,-2',
    'd|-3,5|4,-5', 'd|-1,5|-2,-5', 'd|-3,-1|4,-2', 'd|1,2,0|0,1,3|2,0,1', 'd|2,1,1|1,3,0|0,2,1',
    'd|1,2,3|0,1,2|2,1,1', 'd|2,-1,0|1,3,2|-1,0,1', 'd|-1,2,1|0,3,-2|1,1,2', 'd|2,3,-1|-2,0,1|1,-1,2',
    'd|3,-2,1|1,0,-1|2,1,-3', 'd|4,-1,0|-2,1,3|1,2,-1', 'd|1,-3,2|2,1,-1|-1,2,3', 'd|-3,2,-1|2,-4,1|1,3,2',
    'd|-1,3,2|2,4,-3|3,-2,-1', 'd|-4,1,2|3,-2,1|2,3,1', 's|0,1,2,5|1,1,1,7|1,2,0,6', 'd|1,1,1|1,2,0|0,1,2',
    'd|7,1,1|6,2,0|5,1,2', 'd|1,7,1|1,6,0|0,5,2', 'd|1,1,7|1,2,6|0,1,5', 's|1,1,-1,0|2,-1,3,-4|3,2,-2,-2',
    'd|1,1,-1|2,-1,3|3,2,-2', 'd|0,1,-1|-4,-1,3|-2,2,-2', 'd|1,0,-1|2,-4,3|3,-2,-2', 'd|1,1,0|2,-1,-4|3,2,-2',
    's|1,-1,1,4|1,2,1,1|2,1,-1,-1', 'd|2,1,-1|1,-1,1|1,2,1', 'd|-1,1,-1|4,-1,1|1,2,1', 'd|2,-1,-1|1,4,1|1,1,1',
    'd|2,1,-1|1,-1,4|1,2,1', 's|1,-2,1,-1|1,1,2,1|2,1,-1,6', 'd|1,-2,1|2,1,-1|1,1,2', 'd|-1,-2,1|6,1,-1|1,1,2',
    'd|1,-1,1|2,6,-1|1,1,2', 'd|1,-2,-1|2,1,6|1,1,1', 's|0,1,2,-1|1,-2,0,1|2,0,3,3', 'd|2,0,3|1,-2,0|0,1,2',
    'd|3,0,3|1,-2,0|-1,1,2', 'd|2,3,3|1,1,0|0,-1,2', 'd|2,0,3|1,-2,1|0,1,-1', 's|0,3,-1,9|1,0,1,2|3,1,0,1',
    'd|3,1,0|0,3,-1|1,0,1', 'd|1,1,0|9,3,-1|2,0,1', 'd|3,1,0|0,9,-1|1,2,1', 'd|3,1,1|0,3,9|1,0,2',
    's|1,-1,2,-3|2,1,0,1|3,0,1,2', 'd|2,1,0|3,0,1|1,-1,2', 'd|1,1,0|2,0,1|-3,-1,2', 'd|2,1,0|3,2,1|1,-3,2',
    'd|2,1,1|3,0,2|1,-1,-3', 's|1,3,-1,-4|2,1,1,-1|4,-1,2,4', 'd|4,-1,2|1,3,-1|2,1,1', 'd|4,-1,2|-4,3,-1|-1,1,1',
    'd|4,4,2|1,-4,-1|2,-1,1', 'd|4,-1,4|1,3,-4|2,1,-1', 's|1,1,1,2|2,0,-3,11|3,-2,1,-8', 'd|1,1,1|2,0,-3|3,-2,1',
    'd|2,1,1|11,0,-3|-8,-2,1', 'd|1,2,1|2,11,-3|3,-8,1', 'd|1,1,2|2,0,11|3,-2,-8', 's|1,-1,-1,-3|1,1,-1,1|2,-3,1,4',
    'd|-1,-1,1|2,-3,1|1,-1,-1', 'd|-1,-1,1|4,-3,1|-3,-1,-1', 'd|-1,-1,1|2,4,1|1,-3,-1', 'd|-1,-1,-1|2,-3,4|1,-1,-3',
    's|1,-1,-1,0|1,2,1,0|3,-1,-1,-2', 'd|3,-1,-1|1,2,1|1,-1,-1', 'd|-2,-1,-1|0,2,1|0,-1,-1', 'd|3,-2,-1|1,0,1|1,0,-1',
    'd|3,-1,-2|1,2,0|1,-1,0', 's|1,2,-1,6|2,-3,1,-5|3,-1,2,-1', 'd|3,-1,2|1,2,-1|2,-3,1', 'd|-1,-1,2|6,2,-1|-5,-3,1',
    'd|3,-1,2|1,6,-1|2,-5,1', 'd|3,-1,-1|1,2,6|2,-3,-5', 'd|5,3|-2,4', 'd|2,1,3|0,-1,2|1,4,-2', 's|1,-4,7|3,2,7',
    'd|3,2|1,-4', 'd|7,2|7,-4', 'd|3,7|1,7', 's|1,2,7|4,-1,10', 'd|4,-1|1,2', 'd|10,-1|7,2', 'd|4,10|1,7',
    's|1,1,1,4|2,-1,1,4|3,0,-1,5', 'd|1,1,1|2,-1,1|3,0,-1', 'd|4,1,1|4,-1,1|5,0,-1', 'd|1,4,1|2,4,1|3,5,-1',
    'd|1,1,4|2,-1,4|3,0,5', 's|1,1,2,9|1,2,-1,1|3,-1,1,8', 'd|1,2,-1|3,-1,1|1,1,2', 'd|1,2,-1|8,-1,1|9,1,2',
    'd|1,1,-1|3,8,1|1,9,2', 'd|1,2,1|3,-1,8|1,1,9', 'p|0,1,-1,-20|1,-1,0,40|1,1,1,180',
    'p|0,1,-1,-4|1,-2,0,0|1,1,1,36', 'p|0,1,1,26|1,0,1,28|1,1,0,30', 'p|0,1,-1,-1|1,1,1,16|2,-1,0,0',
    'p|0,1,-2,0|1,1,1,17|3,1,0,30', 'p|0,1,2,150|1,2,1,160|3,0,1,130'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }

  /* ---------- Ensamble ---------- */
  // De cabeza: ningún número de una opción pasa del límite de su nivel, y ningún denominador de 12.
  var LIMITE = { 1: 80, 2: 100, 3: 150 };
  function legible(v, nivel) {
    if (!v || !v.nums) return true;
    for (var i = 0; i < v.nums.length; i++) if (v.nums[i] > LIMITE[nivel]) return false;
    for (var j = 1; j < v.nums.length; j += 2) if (v.k.indexOf('s:') === 0 && v.nums[j] > 12) return false;
    return true;
  }
  // Lo que ocupa en el reto: el texto, con cada fracción en línea (su raya).
  function largo(h) {
    var s = String(h);
    return s.replace(/<[^>]+>/g, '').length + (s.match(/class="fr"/g) || []).length;
  }
  function armar(enunciado, correcta, grupos, meta, nivel) {
    var vistas = {}, vistasH = {}, elegidas = [];
    if (!correcta) return null;
    vistas[correcta.k] = true;
    vistasH[correcta.h] = true;
    function toma(c) {
      if (elegidas.length >= 3 || !c || !c.val || vistas[c.val.k] || vistasH[c.val.h] || !legible(c.val, nivel)) return;
      vistas[c.val.k] = true;
      vistasH[c.val.h] = true;
      elegidas.push(c);
    }
    (grupos.fijas || []).forEach(toma);
    barajar(grupos.otras || []).forEach(toma);
    (grupos.respaldo || []).forEach(toma);
    if (elegidas.length < 3) return null;
    var opciones = [{ val: { k: correcta.k, h: correcta.h }, ok: true }].concat(elegidas.map(function (c) {
      return { val: { k: c.val.k, h: c.val.h }, ok: false, err: c.err };
    }));
    meta.tema = TEMA;
    meta.pasos = meta.pasos.filter(Boolean);
    return { enunciado: enunciado, correcta: { k: correcta.k, h: correcta.h }, opciones: barajar(opciones), meta: meta };
  }
  function cabe(e) {
    if (largo(e.meta.ask) + 1 + largo(e.enunciado) > 120) return false;
    for (var i = 0; i < e.opciones.length; i++) if (largo(e.opciones[i].val.h) > 45) return false;
    return largo(e.meta.pasos.join(' ')) <= 170;
  }
  // Reintenta hasta tener cuatro opciones y un ejercicio que no esté resuelto en la lección ni en la tarea; los que van
  // al reto, en el nivel 2, además tienen que caber.
  function sinRepetir(arma, alReto) {
    return function (nivel) {
      nivel = nivel || 1;
      var e = null, ultimo = null;
      for (var i = 0; i < 400; i++) {
        e = arma(nivel);
        if (!e || e.meta.datos.claves.some(yaResuelto)) continue;
        ultimo = e;
        if (!alReto || nivel !== 2 || cabe(e)) return e;
      }
      return ultimo;
    };
  }
  // Los pasos dentro de la explicación de un error, sin negritas.
  function cola(pasos) { return ' ' + pasos.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }

  /* ================= sc-det ================= */
  function armaDet2(nivel) {
    var a, b, c, d, g = 0;
    do {
      g++;
      a = nz(-6, 6); d = nz(-6, 6);
      b = coin(0.12) ? 0 : nz(-6, 6); c = coin(0.12) ? 0 : nz(-6, 6);
    } while (g < 200 && (a * d - b * c === 0 || (b === 0 && c === 0) || (a > 0 && b > 0 && c > 0 && d > 0 && coin(0.7))));
    var m = [[a, b], [c, d]], ad = a * d, bc = b * c, v = ad - bc;
    var pasos = ['Baja: ' + prod([a, d]) + IGUAL + num(ad) + '. Sube: ' + prod([b, c]) + IGUAL + num(bc) + '.',
      'La que baja menos la que sube: ' + num(ad) + ' ' + MIN + ' ' + par(bc) + IGUAL + '<b>' + num(v) + '</b>.'];
    var tail = cola(pasos), otras = [];
    if (bc > 0) otras.push({ val: valNum(ad + bc), err: 'Sumaste los productos: el de la diagonal que sube se resta.' + tail });
    else if (bc < 0) otras.push({ val: valNum(ad + bc), err: 'La que sube da ' + num(bc) + ', y se resta con su signo: ' + MIN + ' ' + par(bc) + ' es +' + (-bc) + '.' + tail });
    otras.push({ val: valNum(-v), err: 'Va al revés: es la diagonal que baja menos la que sube.' + tail });
    otras.push({ val: valNum(a * b - c * d), err: 'Multiplicaste los renglones; se multiplican las diagonales.' + tail });
    otras.push({ val: valNum(a * c - b * d), err: 'Multiplicaste las columnas; se multiplican las diagonales.' + tail });
    if (ad < 0) otras.push({ val: valNum(-ad - bc), err: prod([a, d]) + ' es ' + num(ad) + ': un negativo por un positivo da negativo.' + tail });
    if (ad > 0 && a < 0) otras.push({ val: valNum(-ad - bc), err: prod([a, d]) + ' es ' + num(ad) + ': dos negativos dan positivo.' + tail });
    return armar(detHTML(m), valNum(v), { otras: otras, respaldo: [{ val: valNum(ad), err: 'Faltó restar la diagonal que sube.' + tail }] }, {
      ask: 'Calcula el determinante', pasos: pasos,
      datos: { tipo: 'det', m: m, claves: [claveDet(m)] }
    }, nivel);
  }
  function armaDet3(nivel) {
    var m, sa, g = 0, lim = nivel === 2 ? { r: 3, p: 12, s: 24, d: 30 } : { r: 5, p: 40, s: 60, d: 90 };
    do {
      g++;
      m = [[0, 0, 0], [0, 0, 0], [0, 0, 0]].map(function () {
        return [0, 1, 2].map(function () { return coin(nivel === 2 ? 0.2 : 0.08) ? 0 : nz(-lim.r, lim.r); });
      });
      sa = sarrus(m);
      var ceros = m.reduce(function (t, r) { return t + r.filter(function (v) { return !v; }).length; }, 0);
      var malo = !sa.det || Math.abs(sa.det) > lim.d || Math.abs(sa.D) > lim.s || Math.abs(sa.U) > lim.s ||
        sa.bajan.concat(sa.suben).some(function (p) { return Math.abs(p) > lim.p; }) ||
        (nivel === 2 && (ceros < 1 || ceros > 3)) || (nivel === 3 && ceros > 1) ||
        m.some(function (r) { return r.every(function (v) { return !v; }); }) ||
        !m.some(function (r) { return r.some(function (v) { return v < 0; }); });
    } while (g < 400 && malo);
    var t = textoSarrus(sa), v = sa.det;
    var pasos = [t.bajan, t.suben, 'Las que bajan menos las que suben: ' + D() + IGUAL + num(sa.D) + ' ' + MIN + ' ' + par(sa.U) + IGUAL + '<b>' + num(v) + '</b>.'];
    var tail = cola(pasos), otras = [];
    otras.push({ val: valNum(sa.D + sa.U), err: 'Sumaste las que suben; se restan: ' + num(sa.D) + ' ' + MIN + ' ' + par(sa.U) + '.' + tail });
    otras.push({ val: valNum(sa.U - sa.D), err: 'Va al revés: las que bajan menos las que suben.' + tail });
    if (sa.U) otras.push({ val: valNum(sa.D), err: 'Faltó restar las que suben: suman ' + num(sa.U) + '.' + tail });
    var s = sa.suben;
    otras.push({ val: valNum(sa.D - s[0] + s[1] + s[2]), err: 'Las que suben se restan completas, las tres: ' + MIN + '(' + num(s[0]) + (s[1] < 0 ? ' ' + MIN + ' ' + (-s[1]) : ' + ' + s[1]) + (s[2] < 0 ? ' ' + MIN + ' ' + (-s[2]) : ' + ' + s[2]) + '), no sólo la primera.' + tail });
    // El signo de un producto con negativos.
    var conNeg = [];
    sa.fb.forEach(function (f, i) { if (sa.bajan[i] && f.some(function (x) { return x < 0; })) conNeg.push({ f: f, p: sa.bajan[i], baja: true }); });
    sa.fs.forEach(function (f, i) { if (sa.suben[i] && f.some(function (x) { return x < 0; })) conNeg.push({ f: f, p: sa.suben[i], baja: false }); });
    barajar(conNeg).slice(0, 2).forEach(function (c) {
      var negs = c.f.filter(function (x) { return x < 0; }).length;
      var regla = negs === 2 ? 'dos negativos dan positivo' : negs === 1 ? 'con un solo negativo, sale negativo' : 'con tres negativos, sale negativo';
      otras.push({ val: valNum(c.baja ? v - 2 * c.p : v + 2 * c.p), err: prod(c.f) + ' es ' + num(c.p) + ': ' + regla + '.' + tail });
    });
    return armar(detHTML(m), valNum(v), { otras: otras }, {
      ask: 'Calcula el determinante', pasos: pasos,
      datos: { tipo: 'det', m: m, claves: [claveDet(m)] }
    }, nivel);
  }
  function armaDet(nivel) { return nivel === 1 ? armaDet2(nivel) : armaDet3(nivel); }

  /* ================= sc-cramer2 ================= */
  function armaCramer2(nivel) {
    var x0, y0, a1, b1, a2, b2, c1, c2, Dl, Dx, Dy, g = 0, malo;
    do {
      g++;
      if (nivel === 1) {
        x0 = rint(1, 6); y0 = rint(1, 6);
        a1 = rint(1, 5); a2 = rint(1, 5); b1 = nz(-5, 5); b2 = nz(-5, 5);
      } else {
        x0 = nz(-6, 6); y0 = nz(-6, 6);
        a1 = rint(1, 6); a2 = nz(-6, 6); b1 = nz(-6, 6); b2 = nz(-6, 6);
        if (nivel === 3 && coin(0.15)) { if (coin()) b1 = 0; else a2 = 0; }
      }
      c1 = a1 * x0 + b1 * y0; c2 = a2 * x0 + b2 * y0;
      Dl = a1 * b2 - b1 * a2; Dx = c1 * b2 - b1 * c2; Dy = a1 * c2 - c1 * a2;
      var lim = nivel === 1 ? { c: 30, d: 15, k: 60 } : nivel === 2 ? { c: 40, d: 30, k: 120 } : { c: 45, d: 40, k: 150 };
      malo = x0 === y0 || !Dl || Math.abs(Dl) > lim.d || Math.abs(c1) > lim.c || Math.abs(c2) > lim.c ||
        Math.abs(Dx) > lim.k || Math.abs(Dy) > lim.k || mcdLista([a1, b1, c1]) > 1 || mcdLista([a2, b2, c2]) > 1 ||
        (a1 === a2 && b1 === b2) || (nivel === 1 && (c1 <= 0 || c2 <= 0));
    } while (g < 400 && malo);
    var E = [[a1, b1, c1], [a2, b2, c2]];
    var los2 = nivel === 3, pide = coin() ? 0 : 1, L = L2;
    var Dk = [Dx, Dy], sol = [x0, y0];
    var lineaD = D() + IGUAL + prod([a1, b2]) + ' ' + MIN + ' ' + prod([b1, a2]) + IGUAL + num(Dl) + '.';
    var lineaK = function (k) {
      var m = conColumna(coefs(E), derecha(E), k);
      return D(L[k]) + IGUAL + prod([m[0][0], m[1][1]]) + ' ' + MIN + ' ' + prod([m[0][1], m[1][0]]) + IGUAL + num(Dk[k]) + '.';
    };
    var cociente = function (k) { return L[k] + IGUAL + apilada(num(Dk[k]), num(Dl)) + IGUAL + '<b>' + num(sol[k]) + '</b>.'; };
    var pasos, correcta, otras = [], enun;
    var signoDe = function (i) {   // con el número de la derecha de la ecuación i al revés
      var Ec = E.map(function (f, j) { return j === i ? [f[0], f[1], -f[2]] : f.slice(); });
      return cramer(Ec).sol;
    };
    var Dmas = a1 * b2 + b1 * a2;
    var iSigno = E[0][2] < 0 ? 0 : E[1][2] < 0 ? 1 : rint(0, 1);
    var cSigno = E[iSigno][2];
    var errSigno = cSigno < 0 ? 'El ' + num(cSigno) + ' de la derecha va con su signo: no es ' + (-cSigno) + '.'
      : 'El ' + cSigno + ' de la derecha es positivo: no es ' + MIN + cSigno + '.';
    if (!los2) {
      var q = 1 - pide;
      pasos = [lineaD, lineaK(pide), cociente(pide)];
      var tail = cola(pasos);
      enun = sistemaHTML(E, L) + ' <span class="sc-pide">' + L[pide] + IGUAL + '?</span>';
      correcta = valFrac(fr(sol[pide], 1), L[pide]);
      if (Dk[pide]) otras.push({ val: valFrac(fr(Dl, Dk[pide]), L[pide]), err: 'Va al revés: ' + L[pide] + IGUAL + D(L[pide]) + ' entre ' + D() + ', con ' + D() + ' abajo.' + tail });
      otras.push({ val: valFrac(fr(sol[q], 1), L[pide]), err: 'Cambiaste la columna de ' + L[q] + ': así sale ' + L[q] + '. Para ' + D(L[pide]) + ' se cambia la de ' + L[pide] + '.' + tail });
      var sg = signoDe(iSigno);
      if (sg && cSigno) otras.push({ val: valFrac(sg[pide], L[pide]), err: errSigno + tail });
      if (Dmas) otras.push({ val: valFrac(fr(Dk[pide], Dmas), L[pide]), err: 'En ' + D() + ', la diagonal que sube se resta: ' + D() + IGUAL + num(Dl) + ', no ' + num(Dmas) + '.' + tail });
      otras.push({ val: valFrac(fr(sol[pide] + 1, 1), L[pide]), err: 'En ' + D(L[pide]) + ', los números de la derecha toman el lugar de la columna de ' + L[pide] + '; no se le suman.' + tail });
      return armar(enun, correcta, { otras: otras, respaldo: [{ val: valFrac(fr(-sol[pide], 1), L[pide]), err: 'Revisa el signo: ' + D(L[pide]) + IGUAL + num(Dk[pide]) + ' y ' + D() + IGUAL + num(Dl) + '.' + tail }] }, {
        ask: 'Con la regla de Cramer', pasos: pasos,
        datos: { tipo: 'cramer2', filas: E, pide: pide, claves: [claveSistema(E)] }
      }, nivel);
    }
    pasos = [lineaD, lineaK(0) + ' ' + lineaK(1), cociente(0) + ' ' + cociente(1)];
    var tail2 = cola(pasos);
    enun = sistemaHTML(E, L);
    correcta = valSol([fr(x0, 1), fr(y0, 1)], L);
    otras.push({ val: valSol([fr(y0, 1), fr(x0, 1)], L), err: 'Cambiaste las columnas: para ' + D('x') + ' va la de x, y para ' + D('y') + ', la de y.' + tail2 });
    if (Dx && Dy) otras.push({ val: valSol([fr(Dl, Dx), fr(Dl, Dy)], L), err: 'Va al revés: cada incógnita es su determinante entre ' + D() + ', con ' + D() + ' abajo.' + tail2 });
    var sg2 = signoDe(iSigno);
    if (sg2 && cSigno) otras.push({ val: valSol(sg2, L), err: errSigno + tail2 });
    if (Dmas) otras.push({ val: valSol([fr(Dx, Dmas), fr(Dy, Dmas)], L), err: 'En ' + D() + ', la diagonal que sube se resta: ' + D() + IGUAL + num(Dl) + ', no ' + num(Dmas) + '.' + tail2 });
    otras.push({ val: valSol([fr(x0 + 1, 1), fr(y0 + 1, 1)], L), err: 'Los números de la derecha toman el lugar de una columna; no se le suman.' + tail2 });
    return armar(enun, correcta, { otras: otras }, {
      ask: 'Resuelve con la regla de Cramer', pasos: pasos,
      datos: { tipo: 'cramer2', filas: E, pide: -1, claves: [claveSistema(E)] }
    }, nivel);
  }

  /* ================= Eliminación, con los pasos de Cuadráticas y sistemas ================= */
  function lider(f) { for (var i = 0; i < f.length - 1; i++) if (f[i]) return f[i]; return 0; }
  function nombre(n, m) { return n + (m === 1 ? '' : ' por ' + m); }
  // Combina F y G para que se vaya la letra k: cada una se multiplica por lo que hace falta para que k quede con el
  // mismo número, y se suman (signos contrarios) o se restan (signos iguales). Devuelve la fila, sin factor común, y el
  // texto del paso.
  function combina(F, G, k, nF, nG, letras) {
    var a = F[k], b = G[k];
    var L = Math.abs(a * b) / mcd(a, b), mF = L / Math.abs(a), mG = L / Math.abs(b);
    var suma = (a > 0) !== (b > 0), bruta, texto;
    if (suma) {
      bruta = F.map(function (v, i) { return mF * v + mG * G[i]; });
      texto = nombre(nF, mF) + ' más ' + nombre(nG, mG);
    } else {
      bruta = F.map(function (v, i) { return mF * v - mG * G[i]; });
      texto = nombre(nF, mF) + ' menos ' + nombre(nG, mG);
      if (lider(bruta) < 0) { bruta = bruta.map(function (v) { return -v || 0; }); texto = nombre(nG, mG) + ' menos ' + nombre(nF, mF); }
    }
    var g = mcdLista(bruta) || 1, fila = bruta.map(function (v) { return v / g; });
    var desc = cap(texto) + ': ' + ecE(bruta, letras) + (g > 1 ? '; entre ' + g + ', ' + ecE(fila, letras) : '');
    return { fila: fila, bruta: bruta, texto: desc, mult: Math.max(mF, mG) };
  }
  function letrasDe(f) { var l = []; for (var i = 0; i < f.length - 1; i++) if (f[i]) l.push(i); return l; }
  // Despeja la letra t de la fila con los demás valores: el texto «1 + 2 + z = 6, así que z = 3».
  function despeja(fila, vals, t, letras) {
    var resto = fila[fila.length - 1];
    for (var i = 0; i < fila.length - 1; i++) if (i !== t) resto -= fila[i] * vals[i];
    var a = fila[t], v = resto / a;
    var s = '<span class="expresion">' + sustituida(fila, vals, t, letras) + IGUAL + num(fila[fila.length - 1]) + '</span>';
    var abs = Math.abs(a);
    if (a === 1) s += ', así que <span class="expresion">' + letras[t] + IGUAL + num(v) + '</span>';
    else s += ', así que <span class="expresion">' + (a === -1 ? MIN : num(a)) + letras[t] + IGUAL + num(resto) + '</span>; entonces, <span class="expresion">' + letras[t] + IGUAL + num(v) + '</span>';
    return { texto: s, a: a, resto: resto, v: v, abs: abs };
  }
  // Los pasos de la eliminación de un 3 × 3 con solución entera sol. lim: el número más grande que puede salir en las
  // ecuaciones de en medio (coeficientes y números de la derecha) y el multiplicador más grande. Devuelve null si algo
  // pasa del límite.
  function eliminacion(E, sol, lim, letras) {
    letras = letras || L3;
    var pasos = [], max = { c: 0, d: 0, m: 1 };
    var mide = function (r) {
      for (var i = 0; i < r.bruta.length - 1; i++) max.c = Math.max(max.c, Math.abs(r.bruta[i]));
      max.d = Math.max(max.d, Math.abs(r.bruta[r.bruta.length - 1]));
      max.m = Math.max(max.m, r.mult);
    };
    // La letra que se va primero: la que ya falta en una ecuación o, si no, la de coeficientes más chicos.
    var costo = function (k) {
      var con = E.filter(function (f) { return f[k]; });
      if (con.length < 3) return -10 + con.length;
      return con.reduce(function (t, f) { return t + Math.abs(f[k]); }, 0) * 10 + k;
    };
    var k = [0, 1, 2].sort(function (p, q) { return costo(p) - costo(q); })[0];
    var sinK = [0, 1, 2].filter(function (i) { return !E[i][k]; });
    var conK = [0, 1, 2].filter(function (i) { return E[i][k]; });
    var dos, txt;
    if (sinK.length >= 2) {
      dos = [E[sinK[0]], E[sinK[1]]];
      txt = 'La ' + ORD[sinK[0]] + ' y la ' + ORD[sinK[1]] + ' no tienen ' + letras[k] + ': ya son un sistema 2 × 2.';
    } else if (sinK.length === 1) {
      var c0 = combina(E[conK[0]], E[conK[1]], k, 'la ' + ORD[conK[0]], 'la ' + ORD[conK[1]], letras);
      mide(c0);
      dos = [E[sinK[0]], c0.fila];
      txt = 'Elimina ' + letras[k] + '. La ' + ORD[sinK[0]] + ' ya no la tiene. ' + c0.texto + '.';
    } else {
      var p = conK.slice().sort(function (i, j) { return Math.abs(E[i][k]) - Math.abs(E[j][k]) || i - j; })[0];
      var otros = conK.filter(function (i) { return i !== p; });
      var hechas = otros.map(function (o) {
        var i1 = Math.min(p, o), i2 = Math.max(p, o);
        var c = combina(E[i1], E[i2], k, 'la ' + ORD[i1], 'la ' + ORD[i2], letras);
        mide(c);
        return c;
      });
      dos = [hechas[0].fila, hechas[1].fila];
      txt = 'Elimina ' + letras[k] + ' dos veces. ' + hechas[0].texto + '. ' + hechas[1].texto + '.';
    }
    pasos.push(txt);
    // El 2 × 2 en las otras dos letras.
    var uv = [0, 1, 2].filter(function (i) { return i !== k; });
    var unaSola = dos.findIndex(function (f) { return letrasDe(f).length === 1; });
    var r, w, valR, filaW;
    if (unaSola >= 0) {
      var fs = dos[unaSola];
      r = letrasDe(fs)[0];
      w = uv[0] === r ? uv[1] : uv[0];
      valR = fs[3] / fs[r];
      pasos.push('Queda el 2 × 2: ' + ecE(dos[0], letras) + ' con ' + ecE(dos[1], letras) + '. ' +
        (fs[r] === 1 ? 'Una ya da ' + '<span class="expresion">' + letras[r] + IGUAL + num(valR) + '</span>.'
          : 'De ' + ecE(fs, letras) + ', <span class="expresion">' + letras[r] + IGUAL + num(valR) + '</span>.'));
      filaW = dos[1 - unaSola];
    } else {
      // Se va la letra que pide multiplicar menos.
      var cA = combina(dos[0], dos[1], uv[0], 'la primera', 'la segunda', letras);
      var cB = combina(dos[0], dos[1], uv[1], 'la primera', 'la segunda', letras);
      var c2 = cA.mult <= cB.mult ? cA : cB;
      w = c2 === cA ? uv[0] : uv[1];
      r = w === uv[0] ? uv[1] : uv[0];
      mide(c2);
      valR = c2.bruta[3] / c2.bruta[r];
      var multiplica = c2.mult > 1 ? ' Multiplica para que la ' + letras[w] + ' quede con el mismo número.' : '';
      pasos.push('Queda el 2 × 2: ' + ecE(dos[0], letras) + ' con ' + ecE(dos[1], letras) + '.' + multiplica + ' ' + c2.texto +
        (c2.fila[r] === 1 ? '.' : ', así que <span class="expresion">' + letras[r] + IGUAL + num(valR) + '</span>.'));
      // Se sustituye en la del 2 × 2 con la w más sencilla.
      filaW = Math.abs(dos[0][w]) <= Math.abs(dos[1][w]) ? dos[0] : dos[1];
    }
    if (valR !== sol[r]) return null;
    var vals = sol.slice();
    var dw = despeja(filaW, vals, w, letras);
    if (dw.v !== sol[w]) return null;
    pasos.push('Sustituye <span class="expresion">' + letras[r] + IGUAL + num(sol[r]) + '</span> en ' + ecE(filaW, letras) + ': ' + dw.texto + '.');
    // Hacia atrás: la letra que se fue, en la ecuación original más sencilla que la tiene.
    var conLaK = [0, 1, 2].filter(function (i) { return E[i][k]; }).sort(function (i, j) {
      return Math.abs(E[i][k]) - Math.abs(E[j][k]) || (E[j][k] > 0) - (E[i][k] > 0) || letrasDe(E[i]).length - letrasDe(E[j]).length || i - j;
    });
    var iB = conLaK[0], dk = despeja(E[iB], vals, k, letras);
    if (dk.v !== sol[k]) return null;
    var pares = [letras[r] + IGUAL + num(sol[r]), letras[w] + IGUAL + num(sol[w])];
    if (r > w) pares.reverse();
    pasos.push('Sustituye <span class="expresion">' + pares[0] + ', ' + pares[1] + '</span> en la ' + ORD[iB] + ': ' + dk.texto + '.');
    if (max.c > lim.c || max.d > lim.d || max.m > lim.m) return null;
    return { pasos: pasos, k: k, ultima: { fila: iB, a: dk.a, resto: dk.resto, letra: k }, max: max };
  }
  function comprueba(E, sol, letras) {
    return 'Comprueba en las tres: ' + E.map(function (f) {
      return '<span class="expresion">' + sustituida(f, sol, -1, letras) + IGUAL + num(f[f.length - 1]) + ' ✓</span>';
    }).join(', ') + '.';
  }
  function lineaCramer(cr) {
    return 'Con Cramer da lo mismo: ' + D() + IGUAL + num(cr.D) + ', ' + D('x') + IGUAL + num(cr.Dk[0]) + ', ' + D('y') + IGUAL +
      num(cr.Dk[1]) + ' y ' + D('z') + IGUAL + num(cr.Dk[2]) + '.';
  }
  // La terna que cumple las ecuaciones i y j, pero no la tercera: la solución más un paso sobre la recta donde se cruzan
  // los dos planos (el producto cruz de sus coeficientes, sin factor común).
  function cumpleDos(E, sol, i, j, t) {
    var a = E[i], b = E[j];
    var d = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    var g = mcdLista(d) || 1;
    d = d.map(function (v) { return v / g; });
    return sol.map(function (v, n) { return v + t * d[n]; });
  }

  /* ================= sc-sistema ================= */
  var LIM_SIS = {
    1: { r: 2, s: [1, 6], b: 15, c: 12, d: 40, m: 2, det: 20 },
    2: { r: 3, s: [-5, 5], b: 20, c: 24, d: 80, m: 3, det: 40 },
    3: { r: 6, s: [-6, 6], b: 30, c: 40, d: 120, m: 6, det: 60 }
  };
  function filaAzar(nivel, lim, cerosPermitidos) {
    var f;
    do {
      f = [0, 1, 2].map(function () { return nz(-lim.r, lim.r); });
      if (nivel === 1) f = f.map(function (v) { return Math.abs(v) > 2 ? Math.sign(v) : v; });
    } while (f[0] < 0 && coin(0.75));
    if (cerosPermitidos) f[rint(0, 2)] = 0;
    return f;
  }
  function armaSistema(nivel) {
    var lim = LIM_SIS[nivel];
    for (var intento = 0; intento < 80; intento++) {
      var ceros = nivel === 3 ? (coin(0.6) ? 1 : 2) : nivel === 2 && coin(0.12) ? 1 : 0;
      var conCero = barajar([0, 1, 2]).slice(0, ceros);
      var A = [0, 1, 2].map(function (i) { return filaAzar(nivel, lim, conCero.indexOf(i) >= 0); });
      if (ceros === 2 && A[conCero[0]].indexOf(0) === A[conCero[1]].indexOf(0) && coin(0.7)) continue;
      var sol = [0, 1, 2].map(function () { return nivel === 1 ? rint(lim.s[0], lim.s[1]) : nz(lim.s[0], lim.s[1]); });
      if (new Set(sol).size < 3) continue;
      var E = A.map(function (r) { return r.concat([r[0] * sol[0] + r[1] * sol[1] + r[2] * sol[2]]); });
      if (E.some(function (f) { return Math.abs(f[3]) > lim.b || mcdLista(f) > 1; })) continue;
      if (nivel === 1 && E.some(function (f) { return f[3] <= 0; })) continue;
      var cr = cramer(E);
      if (!cr.D || Math.abs(cr.D) > lim.det) continue;
      // Que los determinantes de Cramer también salgan de cabeza.
      var todos = [A].concat([0, 1, 2].map(function (k) { return conColumna(A, derecha(E), k); }));
      if (todos.some(function (m) { var sa = sarrus(m); return sa.bajan.concat(sa.suben).some(function (p) { return Math.abs(p) > (nivel === 3 ? 90 : 60); }); })) continue;
      if (cr.Dk.some(function (v) { return Math.abs(v) > (nivel === 3 ? 240 : 150); })) continue;
      var el = eliminacion(E, sol, lim);
      if (!el) continue;
      if (nivel === 1 && el.max.m > 2) continue;
      return armaSistemaCon(E, sol, cr, el, nivel);
    }
    return null;
  }
  function armaSistemaCon(E, sol, cr, el, nivel) {
    var F = sol.map(function (v) { return fr(v, 1); });
    var pasos = el.pasos.concat([comprueba(E, sol, L3) + ' Solución: <b>' + solH(F, L3) + '</b>.', lineaCramer(cr)]);
    var tail = cola(pasos), otras = [];
    // Cumple dos y no la tercera.
    var pares = barajar([[0, 1, 2], [0, 2, 1], [1, 2, 0]]);
    for (var n = 0; n < pares.length && otras.length < 2; n++) {
      var pr = pares[n], t = coin() ? 1 : -1, cand = cumpleDos(E, sol, pr[0], pr[1], t);
      if (cand.some(function (v) { return Math.abs(v) > 15; })) cand = cumpleDos(E, sol, pr[0], pr[1], -t);
      if (cand.some(function (v) { return Math.abs(v) > 15; })) continue;
      var f3 = E[pr[2]];
      otras.push({ val: valSol(cand.map(function (v) { return fr(v, 1); }), L3),
        err: 'Cumple la ' + ORD[Math.min(pr[0], pr[1])] + ' y la ' + ORD[Math.max(pr[0], pr[1])] + ', pero en la ' + ORD[pr[2]] + ' da ' +
          num(valor(f3, cand)) + ', no ' + num(f3[3]) + ': se comprueba en las tres.' + tail });
      break;
    }
    // La columna equivocada.
    if (sol[0] !== sol[1]) otras.push({ val: valSol([F[1], F[0], F[2]], L3), err: 'Cambiaste la columna equivocada: para ' + D('x') + ' va la de x, y para ' + D('y') + ', la de y. Así se intercambian los valores de x y de y.' + tail });
    else if (sol[1] !== sol[2]) otras.push({ val: valSol([F[0], F[2], F[1]], L3), err: 'Cambiaste la columna equivocada: para ' + D('y') + ' va la de y, y para ' + D('z') + ', la de z.' + tail });
    // Al revés.
    if (cr.Dk.every(function (v) { return v; })) otras.push({ val: valSol(cr.Dk.map(function (v) { return fr(cr.D, v); }), L3), err: 'Va al revés: cada incógnita es su determinante entre ' + D() + ', con ' + D() + ' abajo.' + tail });
    // El signo de un número de la derecha.
    var negs = [0, 1, 2].filter(function (i) { return E[i][3] < 0; }), cand2 = negs.length ? negs : [0, 1, 2].filter(function (i) { return E[i][3]; });
    if (cand2.length) {
      var iS = azar(cand2), Es = E.map(function (f, j) { return j === iS ? f.slice(0, 3).concat([-f[3]]) : f; });
      var ss = cramer(Es).sol, c = E[iS][3];
      if (ss) otras.push({ val: valSol(ss, L3), err: (c < 0 ? 'El ' + num(c) + ' de la ' + ORD[iS] + ' va con su signo: no es ' + (-c) + '.' : 'El ' + c + ' de la ' + ORD[iS] + ' es positivo: no es ' + MIN + c + '.') + tail });
    }
    // Recorrer las letras cuando falta una.
    E.forEach(function (f, i) {
      var z = f.slice(0, 3).indexOf(0);
      if (z < 0) return;
      var quedan = f.slice(0, 3).filter(function (v) { return v; }), rec = quedan.concat([0]);
      if (rec.join() === f.slice(0, 3).join()) return;
      var Er = E.map(function (g, j) { return j === i ? rec.concat([f[3]]) : g; });
      var sr = cramer(Er).sol;
      if (sr) otras.push({ val: valSol(sr, L3), err: 'En la ' + ORD[i] + ' falta la ' + L3[z] + ': en su lugar va un 0; las demás no se recorren.' + tail });
    });
    // El signo al despejar la última letra.
    if (el.ultima.a < 0 && sol[el.k]) {
      var u = F.slice(); u[el.k] = fr(-sol[el.k], 1);
      otras.push({ val: valSol(u, L3), err: 'Al despejar ' + L3[el.k] + ', ' + (el.ultima.a === -1 ? MIN : num(el.ultima.a)) + L3[el.k] + IGUAL + num(el.ultima.resto) + ' da ' + L3[el.k] + IGUAL + num(sol[el.k]) + ': dividir entre un negativo cambia el signo.' + tail });
    }
    var iX = E[0][0] ? 0 : E[1][0] ? 1 : 2, malX = [-sol[0], sol[1], sol[2]];
    var respaldo = [{ val: valSol([fr(-sol[0], 1), F[1], F[2]], L3), err: 'Revisa el signo de x: con x' + IGUAL + num(-sol[0]) + ', la ' + ORD[iX] + ' da ' + num(valor(E[iX], malX)) + ', no ' + num(E[iX][3]) + '.' + tail }];
    return armar(sistemaHTML(E, L3), valSol(F, L3), { otras: otras, respaldo: respaldo }, {
      ask: 'Resuelve el sistema', pasos: pasos,
      datos: { tipo: 'sistema', filas: E, claves: [claveSistema(E)] }
    }, nivel);
  }

  /* ================= sc-palabras ================= */
  function pesos(n) { return '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  // Cada plantilla devuelve el enunciado, las filas del sistema (incógnitas en el orden en que se nombran), la solución,
  // cuál se pregunta, cómo se escribe una respuesta y sus planteos mal hechos (otras filas que dan otra solución).
  var PLANTILLAS = {
    boletos: function (nivel) {
      var pn = azar([40, 45, 50, 55, 60]), pa = azar([70, 75, 80, 90, 100]), pm = azar([30, 35]);
      var n = rint(2, nivel === 1 ? 12 : 20), a = rint(2, nivel === 1 ? 12 : 20), m = rint(2, nivel === 1 ? 12 : 20);
      var tipo = azar(nivel === 1 ? ['suma', 'doble'] : ['suma', 'doble', 'mas']);
      var rel, fila, reves;
      if (tipo === 'suma') { n = a + m; rel = 'hubo tantos boletos de niño como de adulto y de adulto mayor juntos'; fila = [1, -1, -1, 0]; reves = null; }
      else if (tipo === 'doble') { n = 2 * m; rel = 'de niño se vendieron el doble que de adulto mayor'; fila = [1, 0, -2, 0]; reves = { fila: [2, 0, -1, 0], err: '«De niño, el doble que de adulto mayor» es x = 2z, no 2x = z.' }; }
      else { if (a < n + 2) a = n + rint(2, 6); rel = 'de adulto se vendieron ' + (a - n) + ' más que de niño'; fila = [-1, 1, 0, a - n]; reves = { fila: [1, -1, 0, a - n], err: '«De adulto, ' + (a - n) + ' más que de niño» es y = x + ' + (a - n) + ', no x = y + ' + (a - n) + '.' }; }
      var N = n + a + m, T = pn * n + pa * a + pm * m;
      var pide = rint(0, 2), nombres = ['de niño', 'de adulto', 'de adulto mayor'];
      return {
        texto: 'En una función de cine se vendieron ' + N + ' boletos: de niño, a ' + pesos(pn) + '; de adulto, a ' + pesos(pa) +
          ', y de adulto mayor, a ' + pesos(pm) + '. Se juntaron ' + pesos(T) + ', y ' + rel + '. ¿Cuántos boletos ' + nombres[pide] + ' se vendieron?',
        filas: [[1, 1, 1, N], [pn, pa, pm, T], fila], sol: [n, a, m], pide: pide,
        letras: 'x, los boletos de niño; y, los de adulto, y z, los de adulto mayor',
        cosa: function (v) { return v + (v === 1 ? ' boleto' : ' boletos'); },
        otra: function (j, k) { return 'Ésos son los boletos ' + nombres[j] + '; se pregunta por los ' + nombres[k] + '.'; },
        condiciones: ['el total de boletos', 'el dinero', 'la relación'],
        malos: [reves, { fila: null, precios: [pa, pn, pm], err: 'Cada precio va con su boleto: ' + pesos(pn) + ' es el de niño y ' + pesos(pa) + ', el de adulto.' }],
        dinero: 1
      };
    },
    monedas: function (nivel) {
      var v = nivel === 1 ? [1, 2, 5] : azar([[1, 2, 5], [2, 5, 10], [1, 5, 10]]);
      var p = rint(2, nivel === 1 ? 12 : 18), q = rint(2, nivel === 1 ? 12 : 18), r = rint(2, nivel === 1 ? 10 : 15);
      var tipo = azar(nivel === 1 ? ['suma', 'mas'] : ['suma', 'mas', 'doble']);
      var rel, fila, reves;
      if (tipo === 'suma') { p = q + r; rel = 'hay tantas de ' + pesos(v[0]) + ' como de ' + pesos(v[1]) + ' y de ' + pesos(v[2]) + ' juntas'; fila = [1, -1, -1, 0]; reves = null; }
      else if (tipo === 'mas') { if (q < r + 2) q = r + rint(2, 5); rel = 'hay ' + (q - r) + ' monedas de ' + pesos(v[1]) + ' más que de ' + pesos(v[2]); fila = [0, 1, -1, q - r]; reves = { fila: [0, -1, 1, q - r], err: '«' + (q - r) + ' de ' + pesos(v[1]) + ' más que de ' + pesos(v[2]) + '» es y = z + ' + (q - r) + ', no z = y + ' + (q - r) + '.' }; }
      else { p = 2 * r; rel = 'las de ' + pesos(v[0]) + ' son el doble que las de ' + pesos(v[2]); fila = [1, 0, -2, 0]; reves = { fila: [2, 0, -1, 0], err: '«Las de ' + pesos(v[0]) + ', el doble que las de ' + pesos(v[2]) + '» es x = 2z, no 2x = z.' }; }
      var N = p + q + r, T = v[0] * p + v[1] * q + v[2] * r, pide = rint(0, 2);
      return {
        texto: 'En una alcancía hay ' + N + ' monedas de ' + pesos(v[0]) + ', de ' + pesos(v[1]) + ' y de ' + pesos(v[2]) + ', que suman ' + pesos(T) +
          ', y ' + rel + '. ¿Cuántas monedas de ' + pesos(v[pide]) + ' hay?',
        filas: [[1, 1, 1, N], [v[0], v[1], v[2], T], fila], sol: [p, q, r], pide: pide,
        letras: 'x, las monedas de ' + pesos(v[0]) + '; y, las de ' + pesos(v[1]) + ', y z, las de ' + pesos(v[2]),
        cosa: function (n) { return n + (n === 1 ? ' moneda' : ' monedas'); },
        otra: function (j, k) { return 'Ésas son las monedas de ' + pesos(v[j]) + '; se pregunta por las de ' + pesos(v[k]) + '.'; },
        condiciones: ['el total de monedas', 'el dinero', 'la relación'],
        malos: [reves, { fila: null, precios: [v[1], v[0], v[2]], err: 'Cada moneda vale lo suyo: las de ' + pesos(v[0]) + ' valen ' + v[0] + ' y las de ' + pesos(v[1]) + ', ' + v[1] + '.' }],
        dinero: 1
      };
    },
    canastas: function (nivel) {
      var l = rint(2, 12), d = rint(4, 20), t = rint(2, 10);
      var tipo = azar(['mas', 'doble', 'suma']);
      var rel, fila, reves;
      if (tipo === 'mas') { if (d < t + 2) d = t + rint(2, 8); rel = 'encestó ' + (d - t) + ' dobles más que triples'; fila = [0, 1, -1, d - t]; reves = { fila: [0, -1, 1, d - t], err: '«' + (d - t) + ' dobles más que triples» es y = z + ' + (d - t) + ', no z = y + ' + (d - t) + '.' }; }
      else if (tipo === 'doble') { l = 2 * t; rel = 'los tiros libres fueron el doble que los triples'; fila = [1, 0, -2, 0]; reves = { fila: [2, 0, -1, 0], err: '«Los tiros libres, el doble que los triples» es x = 2z, no 2x = z.' }; }
      else { d = l + t; rel = 'encestó tantos dobles como tiros libres y triples juntos'; fila = [-1, 1, -1, 0]; reves = null; }
      var N = l + d + t, P = l + 2 * d + 3 * t, pide = rint(0, 2), nombres = ['tiros libres', 'dobles', 'triples'];
      return {
        texto: 'En un partido de básquetbol, un equipo encestó ' + N + ' canastas: tiros libres, de 1 punto; dobles, de 2, y triples, de 3. Hizo ' + P +
          ' puntos, y ' + rel + '. ¿Cuántos ' + nombres[pide] + ' encestó?',
        filas: [[1, 1, 1, N], [1, 2, 3, P], fila], sol: [l, d, t], pide: pide,
        letras: 'x, los tiros libres; y, los dobles, y z, los triples',
        cosa: function (n) { return n + ' ' + (n === 1 ? ['tiro libre', 'doble', 'triple'][pide] : nombres[pide]); },
        otra: function (j, k) { return 'Ésos son los ' + nombres[j] + '; se pregunta por los ' + nombres[k] + '.'; },
        condiciones: ['el total de canastas', 'los puntos', 'la relación'],
        malos: [reves, { fila: null, precios: [2, 1, 3], err: 'Un tiro libre vale 1 punto y un doble, 2.' }],
        dinero: 0
      };
    },
    numeros: function (nivel) {
      var x = nivel === 1 ? rint(2, 20) : nz(-12, 20), y = nivel === 1 ? rint(2, 20) : nz(-12, 20), z = nivel === 1 ? rint(2, 20) : nz(-12, 20);
      var S = x + y + z, tipo = azar(['pares', 'resta', 'doble']);
      var f2, f3, t2, t3, malos = [];
      var cuenta = function (n) { return n < 0 ? MIN + (-n) : String(n); };
      if (tipo === 'pares') { f2 = [1, 1, 0, x + y]; f3 = [0, 1, 1, y + z]; t2 = 'el primero más el segundo da ' + cuenta(x + y); t3 = 'el segundo más el tercero da ' + cuenta(y + z); }
      else if (tipo === 'resta') { f2 = [1, -1, 0, x - y]; f3 = [0, 1, 1, y + z]; t2 = 'el primero menos el segundo da ' + cuenta(x - y); t3 = 'el segundo más el tercero da ' + cuenta(y + z); malos.push({ fila2: [-1, 1, 0, x - y], err: '«El primero menos el segundo» es x − y, no y − x.' }); }
      else { f2 = [2, 1, 0, 2 * x + y]; f3 = [1, 0, -1, x - z]; t2 = 'el doble del primero más el segundo da ' + cuenta(2 * x + y); t3 = 'el primero menos el tercero da ' + cuenta(x - z); malos.push({ fila3: [-1, 0, 1, x - z], err: '«El primero menos el tercero» es x − z, no z − x.' }); }
      var pide = rint(0, 2), cual = ['el primero', 'el segundo', 'el tercero'];
      return {
        texto: 'La suma de tres números es ' + cuenta(S) + '; ' + t2 + ', y ' + t3 + '. ¿Cuál es ' + cual[pide] + '?',
        filas: [[1, 1, 1, S], f2, f3], sol: [x, y, z], pide: pide,
        letras: 'x, el primero; y, el segundo, y z, el tercero',
        cosa: function (n) { return num(n); },
        otra: function (j, k) { return 'Ése es ' + cual[j] + '; se pregunta por ' + cual[k] + '.'; },
        condiciones: ['la suma', 'la segunda condición', 'la tercera'],
        malos: malos.map(function (mm) { return mm.fila2 ? { filas: [[1, 1, 1, S], mm.fila2, f3], err: mm.err } : { filas: [[1, 1, 1, S], f2, mm.fila3], err: mm.err }; }),
        dinero: 0, enteros: true
      };
    },
    compras: function (nivel) {
      var pc = azar([20, 25, 30, 35, 40, 45]), pp = rint(8, 15), pl = rint(4, 9);
      var filas, g = 0;
      do {
        g++;
        filas = [0, 1, 2].map(function () { return [rint(1, 3), rint(0, 3), rint(1, 4)]; });
        filas[rint(0, 2)][rint(0, 2)] = 0;
      } while (g < 50 && (!det3(filas) || filas.some(function (f) { return f.filter(function (v) { return v; }).length < 2; })));
      var E = filas.map(function (f) { return f.concat([f[0] * pc + f[1] * pp + f[2] * pl]); });
      var lista = function (f) {
        var partes = [], nom = [['cuaderno', 'cuadernos'], ['pluma', 'plumas'], ['lápiz', 'lápices']];
        f.slice(0, 3).forEach(function (c, i) { if (c) partes.push(c + ' ' + nom[i][c === 1 ? 0 : 1]); });
        return partes.length === 3 ? partes[0] + ', ' + partes[1] + ' y ' + partes[2] : partes.join(' y ');
      };
      var pide = rint(0, 2), cual = ['un cuaderno', 'una pluma', 'un lápiz'];
      return {
        texto: 'En una papelería, ' + lista(E[0]) + ' cuestan ' + pesos(E[0][3]) + '; ' + lista(E[1]) + ', ' + pesos(E[1][3]) + ', y ' +
          lista(E[2]) + ', ' + pesos(E[2][3]) + '. ¿Cuánto cuesta ' + cual[pide] + '?',
        filas: E, sol: [pc, pp, pl], pide: pide,
        letras: 'x, el precio de un cuaderno; y, el de una pluma, y z, el de un lápiz',
        cosa: function (n) { return pesos(n); },
        otra: function (j, k) { return 'Ése es el precio de ' + cual[j] + '; se pregunta por el de ' + cual[k] + '.'; },
        condiciones: ['la primera compra', 'la segunda', 'la tercera'],
        malos: [], dinero: 0
      };
    }
  };
  var PLANT_NIVEL = { 1: ['boletos', 'monedas', 'numeros'], 2: ['boletos', 'monedas', 'canastas', 'numeros'], 3: ['canastas', 'compras', 'compras', 'boletos', 'monedas'] };
  function armaPalabras(nivel) {
    for (var intento = 0; intento < 40; intento++) {
      var id = azar(PLANT_NIVEL[nivel]), P = PLANTILLAS[id](nivel);
      var E = P.filas, sol = P.sol;
      if (!P.enteros && sol.some(function (v) { return v < 1; })) continue;
      var cr = cramer(E);
      if (!cr.D || cr.sol.some(function (f, i) { return !entero(f) || f.n !== sol[i]; })) continue;
      // La del dinero (o los puntos) se divide antes entre su factor común.
      var g = mcdLista(E[1]), Ed = E.slice();
      if (g > 1) Ed[1] = E[1].map(function (v) { return v / g; });
      var el = eliminacion(Ed, sol, { c: 400, d: 4000, m: 120 });
      if (!el) continue;
      var plan = 'Plantea, con ' + P.letras + ': ' + E.map(function (f) { return ecE(f); }).join(', ') + '.' +
        (g > 1 ? ' La segunda, entre ' + g + ': ' + ecE(Ed[1]) + '.' : '');
      var pasos = [plan].concat(el.pasos, [comprueba(E, sol, L3) + ' Son <b>' + P.cosa(sol[P.pide]) + '</b>.']);
      var tail = cola(pasos), otras = [], pide = P.pide;
      var val = function (n) { return { k: 'n:' + n, h: P.cosa(n), nums: [Math.abs(n)] }; };
      var bueno = function (v) { return v !== sol[pide] && (P.enteros ? Math.abs(v) <= 60 : v >= 1 && v <= 500); };
      // Otra de las tres cantidades.
      [0, 1, 2].forEach(function (j) {
        if (j !== pide && bueno(sol[j])) otras.push({ val: val(sol[j]), err: P.otra(j, pide) + tail });
      });
      // Cumple dos condiciones y no la tercera.
      [[0, 1, 2], [0, 2, 1], [1, 2, 0]].forEach(function (pr) {
        [1, -1].forEach(function (t) {
          var c = cumpleDos(E, sol, pr[0], pr[1], t);
          if (!P.enteros && c.some(function (v) { return v < 0; })) return;
          if (bueno(c[pide])) otras.push({ val: val(c[pide]), err: 'Así se cumplen ' + P.condiciones[pr[0]] + ' y ' + P.condiciones[pr[1]] + ', pero no ' + P.condiciones[pr[2]] + ': se comprueba en las tres.' + tail });
        });
      });
      // Los planteos mal hechos.
      P.malos.forEach(function (mm) {
        if (!mm) return;
        var Em = mm.filas || (mm.fila ? [E[0], E[1], mm.fila] : [E[0], mm.precios.concat([E[1][3]]), E[2]]);
        var sm = cramer(Em).sol;
        if (!sm || !entero(sm[pide])) return;
        if (!P.enteros && sm.some(function (f) { return f.n < 0; })) return;
        if (bueno(sm[pide].n)) otras.push({ val: val(sm[pide].n), err: mm.err + tail });
      });
      var e = armar(P.texto, val(sol[pide]), { otras: otras }, {
        ask: 'Plantea y resuelve', texto: true, pasos: pasos,
        datos: { tipo: 'palabras', plantilla: id, filas: E, sol: sol, pide: pide, claves: [claveProblema(E)] }
      }, nivel);
      if (e) return e;
    }
    return null;
  }

  /* ================= sc-ideas ================= */
  // Ecuaciones a las que les falta la x o la y: al recorrer las letras, la que sigue toma su lugar. (La primera es la de
  // la lección.)
  var FALTAS = [[0, 2, -1, 4], [0, 3, 2, 7], [0, -2, 5, 8], [0, 4, 3, -2], [0, 5, -2, 9], [0, -3, 4, 6], [2, 0, -3, 1],
    [4, 0, 3, 9], [3, 0, -2, 5], [5, 0, 2, -4], [2, 0, 5, -3]];
  function txt(h) { return { k: 't:' + h.replace(/<[^>]+>/g, ''), h: h }; }
  var IDEAS = [
    { id: 'cuantas', nivel: 1, arma: function () {
      var n = azar([2, 3]), pal = ['', '', 'dos', 'tres'];
      return { ask: 'Cuántas ecuaciones', enun: 'Un sistema tiene ' + pal[n] + ' incógnitas. ¿Cuántas ecuaciones hacen falta para que tenga una sola solución?',
        bien: cap(pal[n]), por: 'Con ' + pal[n] + ' incógnitas hacen falta ' + pal[n] + ' ecuaciones: cada ecuación es una condición.',
        mal: [[cap(pal[n === 3 ? 2 : 3]), n === 3 ? 'Con dos ecuaciones queda una letra suelta: hay una infinidad de soluciones o ninguna.' : 'Con dos incógnitas bastan dos ecuaciones; una tercera sobra.'],
          ['Una', 'Con una sola ecuación, las demás letras quedan sueltas.'], [n === 3 ? 'Nueve, una por coeficiente' : 'Cuatro, una por coeficiente', 'Hace falta una ecuación por incógnita, no por coeficiente.']],
        claves: ['texto:cuantas:' + n] };
    } },
    { id: 'columna', nivel: 1, arma: function () {
      var l = azar(['x', 'y', 'z']), otra = l === 'x' ? 'y' : 'x';
      return { ask: 'La regla de Cramer', enun: '¿Cómo se arma ' + D(l) + '?',
        bien: 'Cambia la columna de ' + l + ' por los de la derecha', por: D(l) + ' es ' + D() + ' con la columna de ' + l + ' cambiada por los números de la derecha.',
        mal: [['Cambia la columna de ' + otra + ' por los de la derecha', 'Ése es ' + D(otra) + ': para ' + D(l) + ' se cambia la de ' + l + '.'],
          ['Suma los de la derecha a la columna de ' + l, 'Los números de la derecha toman el lugar de la columna; no se le suman.'],
          ['Pone los de la derecha como otra columna', 'El determinante no crece: la columna de ' + l + ' sale y en su lugar entran los de la derecha.']],
        claves: ['texto:columna:' + l] };
    } },
    { id: 'cociente', nivel: 1, arma: function () {
      var l = azar(['x', 'y', 'z']);
      var c = function (a, b) { return apilada(a, b); };
      return { ask: 'La regla de Cramer', enun: 'Con la regla de Cramer, ' + l + ' es igual a…',
        bien: c(D(l), D()), por: l + IGUAL + D(l) + ' entre ' + D() + ': ' + D() + ' va abajo en las tres incógnitas.',
        mal: [[c(D(), D(l)), 'Va al revés: ' + D() + ' va abajo.'], [D(l) + NBSP + '·' + NBSP + D(), 'Es un cociente, no un producto.'],
          [D(l) + ' ' + MIN + ' ' + D(), 'Es un cociente, no una resta.']],
        claves: ['texto:cociente:' + l], texto: false };
    } },
    { id: 'det2', nivel: 1, arma: function () {
      return { ask: 'El determinante 2 × 2', enun: 'El determinante con a y b arriba, y c y d abajo, vale…',
        bien: 'ad ' + MIN + ' bc', por: 'La diagonal que baja, ad, menos la que sube, bc.',
        mal: [['ad + bc', 'La diagonal que sube se resta, no se suma.'], ['bc ' + MIN + ' ad', 'Va al revés: la que baja menos la que sube.'],
          ['ab ' + MIN + ' cd', 'Se multiplican las diagonales, no los renglones.']],
        claves: ['texto:det2'], texto: false };
    } },
    { id: 'cero', nivel: 2, arma: function () {
      return { ask: 'Si el determinante es cero', enun: 'En un sistema, ' + D() + IGUAL + '0. ¿Qué pasa con la regla de Cramer?',
        bien: 'No sirve: no hay una sola solución', por: 'No se puede dividir entre 0: el sistema no tiene solución o tiene una infinidad.',
        mal: [['La solución es x = 0, y = 0, z = 0', 'Con ' + D() + IGUAL + '0 no se puede dividir: no sale ninguna solución así.'],
          ['Cada incógnita vale su ' + D() + ', sin dividir', 'Cramer siempre divide entre ' + D() + '; con 0 no se puede.'],
          ['Se divide entre 1 en lugar de 0', 'Entre 0 no se divide, y cambiarlo por 1 no da la solución.']],
        claves: ['texto:cero'] };
    } },
    { id: 'comprueba', nivel: 2, arma: function () {
      return { ask: 'Por qué se comprueba', enun: '¿Por qué una solución se comprueba en las tres ecuaciones y no sólo en una?',
        bien: 'Porque tiene que cumplir las tres a la vez', por: 'Una terna puede cumplir una ecuación, o dos, y no la tercera: la solución cumple las tres a la vez.',
        mal: [['Porque si cumple una, cumple todas', 'Una terna puede cumplir una o dos y fallar en la otra.'],
          ['Para sacar el promedio de las tres', 'No se promedia nada: se revisa que cada una se cumpla.'],
          ['Basta con la última que se usó', 'La que se usó al final se cumple por fuerza; las otras pueden fallar.']],
        claves: ['texto:comprueba'] };
    } },
    { id: 'falta', nivel: 2, arma: function () {
      var f = azar(FALTAS), z = f.slice(0, 3).indexOf(0), sigue = f[z + 1];
      var malos = [[num(sigue), 'Las letras no se recorren: el ' + num(sigue) + ' es de la ' + L3[z + 1] + '.'],
        ['1', 'Una letra que no aparece no vale 1: su coeficiente es 0.'], [num(f[3]), 'El ' + num(f[3]) + ' es el número de la derecha.']];
      return { ask: 'La letra que falta', enun: 'En ' + ecE(f) + ', ¿cuál es el coeficiente de ' + L3[z] + '?',
        bien: '0', por: 'Falta la ' + L3[z] + ': en su lugar va un 0, y las demás no se recorren.',
        mal: malos, claves: ['texto:falta:' + f.join(',')], texto: false };
    } },
    { id: 'sarrus', nivel: 2, arma: function () {
      return { ask: 'La regla de Sarrus', enun: 'En la regla de Sarrus, ¿qué se hace con los productos de las diagonales que suben?',
        bien: 'Se restan, cada uno con su signo', por: 'Se suman los productos de las que bajan y se restan los de las que suben, completos.',
        mal: [['Se suman a los de las que bajan', 'Las que suben se restan.'], ['Se restan sin su signo', 'Cada producto lleva su signo: −(−4) es +4.'],
          ['Se multiplican por los de las que bajan', 'Se restan; no se multiplican.']],
        claves: ['texto:sarrus'] };
    } },
    { id: 'signo', nivel: 3, arma: function () {
      return { ask: 'Los números de la derecha', enun: 'Al armar ' + D('x') + ', ¿cómo entran los números de la derecha?',
        bien: 'Con su signo, en la columna de x', por: 'Entran tal como están en el sistema, con su signo, en el lugar de la columna de x.',
        mal: [['Siempre positivos', 'Un número de la derecha negativo entra negativo.'], ['Con el signo cambiado', 'No se pasan de lado: entran como están.'],
          ['Al final, como cuarta columna', 'El determinante no crece: entran en el lugar de la columna de x.']],
        claves: ['texto:signo'] };
    } },
    { id: 'puente', nivel: 3, arma: function () {
      return { ask: 'Tres condiciones', enun: 'Tres cantidades desconocidas cumplen tres condiciones a la vez. ¿Qué se plantea?',
        bien: 'Un sistema de tres ecuaciones', por: 'Cada condición es una ecuación: tres incógnitas con tres condiciones son un sistema 3 × 3.',
        mal: [['Una sola ecuación con tres letras', 'Con una ecuación sobran dos letras: hacen falta las tres condiciones.'],
          ['Un sistema de dos ecuaciones', 'Con tres incógnitas hacen falta tres ecuaciones.'], ['Una ecuación de tercer grado', 'Tres incógnitas no hacen una ecuación de tercer grado: son tres ecuaciones.']],
        claves: ['texto:puente'] };
    } }
  ];
  function armaIdeas(nivel) {
    var lista = IDEAS.filter(function (c) { return c.nivel <= nivel; });
    var c = azar(lista), q = c.arma();
    var pasos = [q.por], tail = cola(pasos);
    var aVal = function (v) { return typeof v === 'string' ? txt(v) : v; };
    var otras = q.mal.map(function (m) { return { val: aVal(m[0]), err: m[1] + tail }; });
    return armar(q.enun, aVal(q.bien), { otras: otras }, {
      ask: q.ask, texto: q.texto !== false, pasos: pasos,
      datos: { tipo: 'concepto', id: c.id, claves: q.claves }
    }, nivel);
  }

  M.sistemasCramer = {
    EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto,
    clave: { sistema: claveSistema, det: claveDet, problema: claveProblema },
    sistemaHTML: sistemaHTML, detHTML: detHTML, ecuacion: ecuacion, D: D, sarrus: sarrus, cramer: cramer
  };
  M.GENERADORES['sc-det'] = sinRepetir(armaDet, true);
  M.GENERADORES['sc-cramer2'] = sinRepetir(armaCramer2, true);
  M.GENERADORES['sc-sistema'] = sinRepetir(armaSistema, false);
  M.GENERADORES['sc-palabras'] = sinRepetir(armaPalabras, false);
  M.GENERADORES['sc-ideas'] = sinRepetir(armaIdeas, true);
})();
