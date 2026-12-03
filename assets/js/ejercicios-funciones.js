/*
 * ejercicios-funciones.js — generadores de la semana 9 (Matemáticas): funciones, para la
 * práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después
 * de él. Cinco generadores, con tres niveles cada uno:
 *
 *   fn-evalua      evaluar f en un número. Nivel 1: f(x) = ax + b; nivel 2: x² + bx + c en
 *                  negativos; nivel 3: ax² + bx + c y −x² + bx + c. Los errores: el signo del
 *                  producto, −2² en vez de (−2)², x² como 2x, (ax)² en vez de a·x², «3x» como
 *                  «3 + x», perder el signo de x y cambiar el signo del número solo.
 *   fn-es-funcion  ¿cuál es (o no es) función? Nivel 1: parejas; nivel 2: reglas y ecuaciones
 *                  (rectas, parábolas, la horizontal, la circunferencia, la parábola acostada,
 *                  la vertical); nivel 3: también parejas con negativos y relaciones de la vida
 *                  diaria. El error de siempre: creer que repetir una salida no se vale.
 *   fn-dominio     nivel 1: k/(x − a), √(x − a) y polinomios; nivel 2: k/(px − q), √(px + q) y
 *                  el rango de x² + c y de √(x − a); nivel 3: k/(x² − m²), k/(x² + m²),
 *                  √(a − x), y el rango de √(x − a) + c y de −x² + c. Los errores: el signo,
 *                  > en vez de ≥ (√0 sí existe), la desigualdad al revés, olvidar dividir,
 *                  olvidar la raíz negativa y confundir el dominio con el rango.
 *   fn-pendiente   la pendiente con dos puntos (enteros, con negativos, fraccionaria), leer m y b
 *                  de y = mx + b (también escrita b − kx), despejar y primero y tres puntos de una
 *                  recta. Los errores: voltear Δy/Δx, restar en distinto orden, olvidar dividir
 *                  entre Δx, tomar y/x de un punto, cambiar m por b y perder un signo.
 *   fn-recta       la ecuación de la recta con dos puntos y problemas de la vida diaria (un cobro
 *                  fijo más un precio por unidad): sin el cobro fijo, regla de tres, el cobro fijo
 *                  confundido con el primer costo, b despejado con el signo al revés.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro
 * opciones, una correcta, y cada falsa es un error real con su explicación. meta.datos guarda los
 * números del ejercicio para comprobarlo con un script aparte. Toda la aritmética es exacta
 * (enteros y fracciones) y los números se hacen de cabeza. Ninguno repite un ejercicio de la
 * tarea (examenes-pdf/tarea-funciones.html): EN_LA_TAREA los evita.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';

  /* ---------- Aritmética exacta ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function fr(n, d) {
    if (d === undefined) d = 1;
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d) || 1;
    return { n: n / g, d: d / g };
  }

  /* ---------- Azar ---------- */
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function nz(a, b) { var x; do { x = rint(a, b); } while (x === 0); return x; }
  function azar(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  function coin(p) { return Math.random() < (p === undefined ? 0.5 : p); }
  function signo() { return coin() ? 1 : -1; }
  function barajar(lista) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ---------- Escritura ---------- */
  function num(n) { return n < 0 ? MIN + (-n) : String(n); }
  function par(n) { return n < 0 ? '(' + MIN + (-n) + ')' : String(n); }
  // «+ 3» o «− 3», para escribir después de otro término.
  function mas(n) { return n < 0 ? MIN + ' ' + (-n) : '+ ' + n; }
  function apilada(arriba, abajo) {
    return '<span class="fr"><span class="fr__n">' + arriba + '</span><span class="fr__d">' + abajo + '</span></span>';
  }
  // Un entero o una fracción apilada, con el signo afuera.
  function fraccion(f) {
    if (f.d === 1) return num(f.n);
    return (f.n < 0 ? MIN : '') + apilada(Math.abs(f.n), f.d);
  }
  function miles(n) { return (n < 0 ? MIN : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function dinero(n) { return '$' + miles(n); }
  function raiz(dentro) { return '<span class="fn-raiz">√<span class="fn-raiz__dentro">' + dentro + '</span></span>'; }
  function pareja(x, y) { return '(' + num(x) + ', ' + num(y) + ')'; }
  // Un coeficiente delante de una letra: 1 no se escribe y −1 es sólo el signo.
  function coef(n) { return n === 1 ? '' : n === -1 ? MIN : num(n); }
  // Un coeficiente que multiplica un paréntesis: «3(−2)», «+(−2)», «−(−2)».
  function porPar(n, x) { return (n === 1 ? '+' : n === -1 ? MIN : num(n)) + '(' + num(x) + ')'; }
  // Términos [coeficiente, grado] en el orden en que se escriben; los ceros no se escriben.
  function poli(terminos, letra) {
    letra = letra || 'x';
    var s = '';
    terminos.forEach(function (t) {
      var c = t[0], g = t[1];
      if (c === 0) return;
      var abs = Math.abs(c);
      var cuerpo = g === 0 ? String(abs) : (abs === 1 ? '' : abs) + letra + (g === 2 ? '²' : '');
      if (s === '') s = (c < 0 ? MIN : '') + cuerpo;
      else s += (c < 0 ? ' ' + MIN + ' ' : ' + ') + cuerpo;
    });
    return s || '0';
  }
  // x − a: «x − 3», «x + 4», «x».
  function binomio(a) { return a === 0 ? 'x' : 'x ' + mas(-a); }
  // El término en x de una recta: «3x», «−x», «½x» (apilada).
  function terminoX(m) {
    var f = typeof m === 'number' ? fr(m, 1) : m;
    if (f.n === 0) return '';
    var abs = Math.abs(f.n);
    return (f.n < 0 ? MIN : '') + (f.d === 1 ? (abs === 1 ? '' : String(abs)) : apilada(abs, f.d)) + 'x';
  }
  function recta(m, b) {
    var t = terminoX(m);
    if (!t) return 'y = ' + num(b);
    return 'y = ' + t + (b === 0 ? '' : ' ' + mas(b));
  }
  function mayuscula(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  /* ---------- Respuestas: { k: clave para comparar, h: lo que se ve } ---------- */
  function valor(n) { return { k: 'n:' + n, h: num(n) }; }
  // Un entero escrito como fracción tiene la misma clave que el entero: no salen dos opciones «1».
  function valorFr(f) { f = fr(f.n, f.d); return f.d === 1 ? valor(f.n) : { k: 'q:' + f.n + '/' + f.d, h: fraccion(f) }; }
  function precio(n) { return { k: 'n:' + n, h: dinero(n) }; }

  /* ---------- Lo que ya está en la tarea no se repite ----------
     Las claves de la tarea del cuaderno (examenes-pdf/tarea-funciones.html), sacadas de sus datos. */
  var EN_LA_TAREA = {};
  [
    // las reglas de «Evaluar» y las del error (13)
    'ev:0,4,-7', 'ev:1,-5,2', 'ev:-1,0,8', 'ev:3,2,-1', 'ev:0,3,-2', 'ev:0,-4,1', 'ev:1,0,3', 'ev:-1,0,1',
    'ev:2,0,-5', 'ev:1,-2,0', 'ev:-1,3,0', 'ev:1,-6,0', 'ev:2,0,7',
    // las parejas y tablas de «¿Es función?» (19)
    'pr:2,6;4,7;5,9', 'pr:1,3;1,8;2,5', 'pr:3,2;6,2;9,2', 'pr:5,1;5,4;7,0', 'pr:0,4;1,4;2,9', 'pr:6,3;8,1;8,7',
    'pr:-1,2;-2,5;1,2', 'pr:-2,4;2,-4;2,4', 'pr:4,-2;4,2;9,3', 'pr:-3,1;1,3;3,-1', 'pr:-5,0;0,-5;0,5',
    'pr:-6,-2;0,4;6,-2', 'pr:0,5;1,-6;1,6;2,7', 'pr:-1,5;-2,7;0,3;1,1', 'pr:2,9;3,4;3,4;4,1',
    'pr:6,1;6,2;6,3;6,4', 'pr:-3,4;0,-1;3,4;6,9', 'pr:1,0;2,-5;2,5;3,8', 'pr:-1,5;0,2;1,5',
    // las funciones de «Dominio y rango» (23)
    'dom:frac:6:1', 'dom:frac:5:4', 'dom:frac:3:-6', 'dom:frac:9:0', 'dom:raiz:8', 'dom:rraiz:8',
    'dom:raiz:-5', 'dom:rraiz:-5', 'dom:raiz:0', 'dom:rraiz:0', 'dom:cuad:6', 'dom:cuad:-4', 'dom:poli:x² − 4',
    'dom:raiz:2', 'dom:rraizc:2:4', 'dom:raiz:-1', 'dom:rraizc:-1:-3', 'dom:frac2:4:2:6', 'dom:frac2:1:3:-2',
    'dom:raiz2:2:5', 'dom:raiz2:4:-12', 'dom:rinv:8', 'dom:raiz:7',
    // los pares de puntos de las pendientes y las rectas (32)
    'pt:1,4;3,10', 'pt:0,2;4,10', 'pt:2,9;5,3', 'pt:1,7;6,7', 'pt:3,2;5,12', 'pt:0,8;2,0', 'pt:-2,1;1,7',
    'pt:-3,5;1,-3', 'pt:-1,3;-4,-6', 'pt:-2,7;2,-5', 'pt:-1,-2;5,-2', 'pt:-3,3;5,-1', 'pt:0,1;3,3',
    'pt:-2,-3;2,0', 'pt:1,6;3,1', 'pt:-6,2;3,-4', 'pt:-5,4;5,8', 'pt:20,150;60,50', 'pt:0,-2;3,10',
    'pt:0,6;2,-4', 'pt:1,5;3,11', 'pt:2,3;5,-6', 'pt:-1,-9;2,3', 'pt:-3,8;1,0', 'pt:-4,-1;2,2', 'pt:-3,5;3,1',
    'pt:-1,2;3,-6', 'pt:1,6;4,15', 'pt:-2,9;3,-1', 'pt:0,-4;6,0', 'pt:2,1;5,13', 'pt:1,7;4,-2',
    // las rectas para leer m y b (15)
    'mb:3,-8', 'mb:-5,2', 'mb:1,7', 'mb:-1,-4', 'mb:-2,6', 'mb:4,-3', 'mb:7,1', 'mb:5,0', 'mb:-1,5',
    'mb:-3,-7', 'mb:-1,9', 'mb:-4,-1', 'mb:3,-4', 'mb:5,-4', 'mb:-7,4',
    // las reglas de las rectas y de los problemas (26)
    'ln:2,-5', 'ln:-3,7', 'ln:5,7', 'ln:-1,3', 'ln:0,-5', 'ln:4,-2', 'ln:-5,6', 'ln:3,2', 'ln:-3,9', 'ln:4,-5',
    'ln:-2,2', 'ln:-2,0', 'ln:3,3', 'ln:-2,5', 'ln:2,-3', 'ln:-1,2', 'ln:3,-5', 'ln:12,15', 'ln:15,90',
    'ln:4,50', 'ln:-7,200', 'ln:150,450', 'ln:25,40', 'ln:-2,24', 'ln:22,0', 'ln:120,350'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });

  /* ---------- Ensamble ---------- */
  // La correcta y tres falsas distintas: las «fijas» entran siempre, las «otras» se eligen al azar
  // y las de «respaldo» sólo si todavía faltan. Devuelve null si no se juntan cuatro opciones.
  function armar(enunciado, correcta, grupos, meta) {
    var vistas = {}, elegidas = [];
    vistas[correcta.k] = true;
    function toma(c) {
      if (elegidas.length < 3 && c && c.val && !vistas[c.val.k]) { vistas[c.val.k] = true; elegidas.push(c); }
    }
    (grupos.fijas || []).forEach(toma);
    barajar(grupos.otras || []).forEach(toma);
    (grupos.respaldo || []).forEach(toma);
    if (elegidas.length < 3) return null;
    var opciones = [{ val: correcta, ok: true }].concat(elegidas.map(function (c) {
      return { val: c.val, ok: false, err: c.err };
    }));
    meta.pasos = meta.pasos.filter(Boolean);
    return { enunciado: enunciado, correcta: correcta, opciones: barajar(opciones), meta: meta };
  }

  // Reintenta hasta tener cuatro opciones y un ejercicio que no esté en la tarea.
  function sinRepetirTarea(arma) {
    return function (nivel) {
      nivel = nivel || 1;
      var e = null;
      for (var i = 0; i < 300; i++) {
        e = arma(nivel);
        if (e && !(e.meta.datos.claves || [e.meta.datos.clave]).some(function (k) { return EN_LA_TAREA[k]; })) return e;
      }
      return e;
    };
  }

  /* ================= fn-evalua ================= */
  // El signo de un producto, dicho como en Signos.
  function reglaSignos(a, b) {
    if (a > 0 && b < 0) return 'más por menos da menos';
    if (a < 0 && b > 0) return 'menos por más da menos';
    if (a < 0 && b < 0) return 'menos por menos da más';
    return 'más por más da más';
  }

  function armaEvalua(nivel) {
    var a2 = 0, a1, a0, x, orden = 'normal';
    if (nivel === 1) {
      a1 = signo() * rint(2, 6);
      a0 = signo() * rint(1, 9);
      x = coin(0.75) ? -rint(1, 5) : rint(2, 5);
      if (coin(0.3)) orden = 'numero';                // f(x) = 5 − 2x
    } else if (nivel === 2) {
      a2 = 1;
      a1 = coin(0.2) ? 0 : signo() * rint(1, 6);
      a0 = rint(-9, 9);
      x = coin(0.85) ? -rint(1, 5) : rint(2, 4);
    } else {
      a2 = coin(0.6) ? azar([2, 3, -2]) : -1;
      a1 = a2 === -1 ? signo() * rint(1, 6) : rint(-5, 5);
      a0 = a2 === -1 ? rint(-6, 9) : rint(-6, 6);
      x = coin(0.7) ? -rint(1, a2 === -1 ? 5 : 4) : rint(1, a2 === -1 ? 5 : 4);
    }
    var x2 = x * x;
    var t2 = a2 * x2, t1 = a1 * x, v = t2 + t1 + a0;
    if (Math.abs(v) > (nivel === 1 ? 40 : nivel === 2 ? 60 : 80)) return null;

    var terminos = orden === 'numero' ? [[a0, 0], [a1, 1]] : [[a2, 2], [a1, 1], [a0, 0]];
    var regla = poli(terminos);
    var enunciado = '<span class="fn-pide">f(x) = ' + regla + '<br>f(' + num(x) + ')</span>';

    // La sustitución, cada x por (x) con su paréntesis: «2(−3)² − 4(−3) + 1».
    var sust = '';
    terminos.forEach(function (t) {
      var c = t[0], g = t[1];
      if (c === 0) return;
      var abs = Math.abs(c);
      var cuerpo = g === 0 ? String(abs) : (abs === 1 ? '' : abs) + '(' + num(x) + ')' + (g === 2 ? '²' : '');
      if (sust === '') sust = (c < 0 ? MIN : '') + cuerpo;
      else sust += (c < 0 ? ' ' + MIN + ' ' : ' + ') + cuerpo;
    });
    // Los valores de cada término, en el mismo orden, y la suma escrita: «4 + 6 − 2».
    var valores = terminos.filter(function (t) { return t[0] !== 0; }).map(function (t) {
      return t[1] === 2 ? t2 : t[1] === 1 ? t1 : a0;
    });
    var suma = valores.map(function (w, i) { return i === 0 ? num(w) : mas(w); }).join(' ');
    var partes = [];
    if (a2 !== 0) {
      partes.push(a2 === 1 ? '(' + num(x) + ')² = ' + x2
        : a2 === -1 ? MIN + '(' + num(x) + ')² = ' + MIN + '(' + x2 + ') = ' + num(t2)
        : num(a2) + '(' + num(x) + ')² = ' + num(a2) + '(' + x2 + ') = ' + num(t2));
    }
    if (a1 !== 0) partes.push(porPar(a1, x) + ' = ' + num(t1));
    var pasos = [
      'Cambia cada x por (' + num(x) + '): f(' + num(x) + ') = ' + sust + '.',
      (a2 !== 0 ? 'Primero la potencia' + (a1 !== 0 ? ' y el producto: ' : ': ') : 'Primero el producto: ') + partes.join(' y ') + '.',
      valores.length > 1 ? 'Al final, la suma: ' + suma + ' = <b>' + num(v) + '</b>.' : 'Así que <b>f(' + num(x) + ') = ' + num(v) + '</b>.'
    ];

    // Cada error: el valor que da y por qué. Uno que se aleja demasiado no es creíble.
    function falsa(w, err) { return Math.abs(w) <= 150 && w !== v ? { val: valor(w), err: err } : null; }
    var fijas = [], otras = [], respaldo = [];
    if (a2 !== 0 && x < 0 && a2 !== -1) {             // −2² en vez de (−2)²
      fijas.push(falsa(-t2 + t1 + a0, '(' + num(x) + ')² = ' + x2 + ', positivo: un negativo al cuadrado da positivo.' +
        (a2 === 1 ? ' Sin el paréntesis, ' + MIN + Math.abs(x) + '² sería ' + MIN + x2 + '.' : '')));
    }
    if (a2 === -1 && x < 0) {                         // el menos de afuera también se eleva
      fijas.push(falsa(x2 + t1 + a0, 'El menos de afuera no se eleva: ' + MIN + '(' + num(x) + ')² = ' + MIN + '(' + x2 + ') = ' + MIN + x2 + '.'));
    }
    if (a2 === -1 && x > 0) {
      fijas.push(falsa(x2 + t1 + a0, MIN + 'x² es ' + MIN + '(x²): primero el cuadrado y luego el signo, ' + MIN + '(' + x + ')² = ' + MIN + x2 + '.'));
    }
    if (Math.abs(a2) >= 2) {                          // (a·x)² en vez de a·x²
      fijas.push(falsa((a2 * x) * (a2 * x) + t1 + a0, 'Primero la potencia y luego el producto: ' + num(a2) + '(' + num(x) + ')² = ' + num(a2) + '(' + x2 + ') = ' + num(t2) + ', no (' + num(a2) + ' · ' + par(x) + ')².'));
    }
    if (a1 !== 0 && (a1 < 0 || x < 0)) {              // el signo del producto
      (nivel === 1 ? fijas : otras).push(falsa(t2 - t1 + a0, 'Cuida el signo del producto, ' + reglaSignos(a1, x) + ': ' + porPar(a1, x) + ' = ' + num(t1) + '.'));
    }
    if (a2 !== 0) otras.push(falsa(a2 * 2 * x + t1 + a0, 'x² es x por x, no x por 2: (' + num(x) + ')² = ' + x2 + '.'));
    if (a2 === 0) otras.push(falsa(a1 + x + a0, coef(a1) + 'x es ' + num(a1) + ' por x, no ' + num(a1) + ' más x: ' + porPar(a1, x) + ' = ' + num(t1) + '.'));
    if (a0 !== 0) {                                   // el número solo con el signo cambiado
      respaldo.push(falsa(t2 + t1 - a0, 'El ' + num(a0) + ' se queda con su signo: ' + (valores.length > 1 ? suma : num(v)) + ' = ' + num(v) + '.'));
    }
    var grupos = { fijas: fijas.filter(Boolean), otras: otras.filter(Boolean), respaldo: respaldo.filter(Boolean) };
    return armar(enunciado, valor(v), grupos, {
      tema: 'Evaluar', ask: 'Calcula', pasos: pasos,
      datos: { tipo: 'evalua', coef: [a2, a1, a0], x: x, valor: v, clave: 'ev:' + [a2, a1, a0].join(',') }
    });
  }

  /* ================= fn-es-funcion ================= */
  function opcionRel(h, esFuncion, por, k) { return { val: { k: 'rel:' + (k || h), h: h }, esFuncion: esFuncion, por: por }; }
  function clavePares(lista) { return 'pr:' + lista.map(function (p) { return p[0] + ',' + p[1]; }).sort().join(';'); }

  // Parejas: x distintas o con una repetida. «tipo»: 'no' (una x con dos salidas), 'distintas',
  // 'repite' (una salida repetida en x distintas, la trampa) o 'constante'.
  function conjunto(tipo, rango, cuantas) {
    var xs = [], ys = [], i;
    function nueva(lista, a, b) { var v; do { v = rint(a, b); } while (lista.indexOf(v) !== -1); lista.push(v); return v; }
    var lo = rango[0], hi = rango[1];
    var n = cuantas || 3;
    var pares = [];
    if (tipo === 'no') {
      for (i = 0; i < n - 1; i++) nueva(xs, lo, hi);
      for (i = 0; i < n; i++) nueva(ys, lo, hi);
      for (i = 0; i < n - 1; i++) pares.push([xs[i], ys[i]]);
      pares.push([xs[0], ys[n - 1]]);                  // la x repetida, con otra salida
      var mezcla = barajar(pares);
      var suyas = mezcla.filter(function (p) { return p[0] === xs[0]; });
      return { pares: mezcla, x: xs[0], y1: suyas[0][1], y2: suyas[1][1] };
    }
    for (i = 0; i < n; i++) nueva(xs, lo, hi);
    if (tipo === 'constante') { var c = rint(lo, hi); for (i = 0; i < n; i++) pares.push([xs[i], c]); return { pares: barajar(pares), y: c }; }
    for (i = 0; i < n; i++) nueva(ys, lo, hi);
    if (tipo === 'repite') ys[1] = ys[0];
    for (i = 0; i < n; i++) pares.push([xs[i], ys[i]]);
    return { pares: barajar(pares), y: ys[0] };
  }
  function relPares(tipo, rango, cuantas) {
    var c = conjunto(tipo, rango, cuantas);
    var h = c.pares.map(function (p) { return pareja(p[0], p[1]); }).join(', ');
    var k = clavePares(c.pares);
    if (tipo === 'no') return { o: opcionRel(h, false, 'Al ' + num(c.x) + ' le tocan ' + num(c.y1) + ' y ' + num(c.y2) + ': una x con dos salidas.', k), c: c };
    if (tipo === 'constante') return { o: opcionRel(h, true, 'Todas dan ' + num(c.y) + ', pero cada x tiene una sola salida.', k), c: c };
    if (tipo === 'repite') return { o: opcionRel(h, true, 'El ' + num(c.y) + ' sale dos veces, pero de x distintas: eso sí se vale.', k), c: c };
    return { o: opcionRel(h, true, 'Sus x son distintas: cada una tiene una sola salida.', k), c: c };
  }

  // Reglas y ecuaciones: las que son función y las que no.
  function relFuncion(tipo) {
    var m, b, c, k;
    if (tipo === 'recta') {
      m = signo() * rint(1, 4); b = rint(-6, 6);
      return opcionRel(recta(m, b), true, 'Es una recta inclinada: cada vertical la toca una vez.');
    }
    if (tipo === 'parabola') {
      c = rint(-4, 4);
      return opcionRel('y = x²' + (c ? ' ' + mas(c) : ''), true, 'Es una parábola: cada vertical la toca una vez.');
    }
    if (tipo === 'abajo') {
      c = rint(-4, 4);
      return opcionRel('y = ' + MIN + 'x²' + (c ? ' ' + mas(c) : ''), true, 'Es una parábola que abre hacia abajo: cada vertical la toca una vez.');
    }
    k = signo() * rint(1, 6);
    return opcionRel('y = ' + num(k), true, 'Es una recta horizontal: a toda x le toca el ' + num(k) + '.');
  }
  function relNoFuncion(tipo) {
    var r, c, k;
    if (tipo === 'circ') {
      r = rint(2, 5);
      return opcionRel('x² + y² = ' + r * r, false, 'Es una circunferencia: con x = 0, y = ' + r + ' o y = ' + MIN + r + '.');
    }
    if (tipo === 'acostada') {
      c = rint(-3, 3); k = rint(1, 2);
      return opcionRel('x = y²' + (c ? ' ' + mas(c) : ''), false, 'Con x = ' + num(k * k + c) + ', y = ' + k + ' o y = ' + MIN + k + ': dos salidas.');
    }
    k = signo() * rint(1, 5);
    return opcionRel('x = ' + num(k), false, 'Es una recta vertical: a x = ' + num(k) + ' le tocan todas las y.');
  }

  // Relaciones de la vida diaria.
  var DIARIAS_SI = [
    ['A cada alumno, su fecha de nacimiento', 'Cada alumno nació un solo día.'],
    ['A cada número, su doble', 'Cada número tiene un solo doble.'],
    ['A cada número, su cuadrado', 'El 3 y el ' + MIN + '3 dan 9, pero cada número tiene un solo cuadrado.'],
    ['A cada persona, su CURP', 'Cada persona tiene una sola CURP.']
  ];
  var DIARIAS_NO = [
    ['A cada número positivo, sus raíces cuadradas', 'El 9 tiene dos: 3 y ' + MIN + '3.'],
    ['A cada edad, los alumnos que la tienen', 'Dos alumnos pueden tener la misma edad: dos salidas.'],
    ['A cada mamá, sus hijos', 'Una mamá puede tener dos hijos: dos salidas.']
  ];

  function armaEsFuncion(nivel) {
    var pideNo = coin(0.6);
    var clase = nivel === 1 ? 'pares' : nivel === 2 ? 'reglas' : azar(['pares', 'reglas', 'diarias']);
    var correcta, falsas = [], claves = [];
    if (clase === 'pares') {
      var rango = nivel === 1 ? [1, 9] : [-6, 6];
      var n = nivel === 1 ? 3 : 4;
      if (pideNo) {
        var no = relPares('no', rango, n);
        correcta = no.o;
        falsas = [relPares('distintas', rango, n).o, relPares('repite', rango, n).o, relPares('constante', rango, n).o];
      } else {
        correcta = relPares(coin() ? 'repite' : azar(['constante', 'distintas']), rango, n).o;
        falsas = [relPares('no', rango, n).o, relPares('no', rango, n).o, relPares('no', rango, n).o];
      }
    } else if (clase === 'reglas') {
      var siT = barajar(['recta', 'parabola', 'horizontal', 'abajo']), noT = barajar(['circ', 'acostada', 'vertical']);
      if (pideNo) {
        correcta = relNoFuncion(noT[0]);
        falsas = siT.slice(0, 3).map(relFuncion);
      } else {
        correcta = relFuncion(siT[0]);
        falsas = noT.map(relNoFuncion);
      }
    } else {
      var si = barajar(DIARIAS_SI), nn = barajar(DIARIAS_NO);
      if (pideNo) {
        correcta = opcionRel(nn[0][0], false, nn[0][1]);
        falsas = si.slice(0, 3).map(function (d) { return opcionRel(d[0], true, d[1]); });
      } else {
        correcta = opcionRel(si[0][0], true, si[0][1]);
        falsas = nn.slice(0, 3).map(function (d) { return opcionRel(d[0], false, d[1]); });
      }
    }
    [correcta].concat(falsas).forEach(function (o) { if (o.val.k.indexOf('rel:pr:') === 0) claves.push(o.val.k.slice(4)); });
    var enunciado = pideNo ? '¿Cuál <strong>no</strong> es función?' : '¿Cuál <strong>sí</strong> es función?';
    var grupos = {
      otras: falsas.map(function (o) {
        return { val: o.val, err: (o.esFuncion ? 'Ésta sí es función. ' : 'Ésta no es función. ') + o.por };
      })
    };
    var pasos = pideNo
      ? [clase === 'pares' ? 'Busca una x que se repita con dos salidas distintas.' : clase === 'diarias' ? 'Pregúntate si a alguna entrada le tocan dos salidas.' : 'Pregúntate si alguna x da dos salidas.',
         correcta.por + ' <b>No es función.</b>']
      : ['Las otras dan dos salidas para alguna x.', correcta.por + ' <b>Sí es función.</b>'];
    return armar(enunciado, correcta.val, grupos, {
      tema: '¿Es función?', ask: 'Elige', texto: true, pasos: pasos,
      datos: { tipo: 'es-funcion', clase: clase, pideNo: pideNo, correcta: correcta.val.k, esFuncion: correcta.esFuncion,
        falsas: falsas.map(function (o) { return { k: o.val.k, esFuncion: o.esFuncion }; }),
        clave: 'es:' + correcta.val.k, claves: claves.length ? claves : ['es:' + correcta.val.k] }
    });
  }

  /* ================= fn-dominio ================= */
  var TODOS = { k: 'd:all', h: 'Todos los reales' };
  var RTODOS = { k: 'r:all', h: 'Todos los reales' };
  function dNe(a) { return { k: 'd:ne:' + a, h: 'x ≠ ' + num(a) }; }
  function dNe2(a) { a = Math.abs(a); return { k: 'd:ne2:' + a, h: 'x ≠ ' + MIN + a + ' y x ≠ ' + a }; }
  function dGe(a) { return { k: 'd:ge:' + a, h: 'x ≥ ' + num(a) }; }
  function dGt(a) { return { k: 'd:gt:' + a, h: 'x > ' + num(a) }; }
  function dLe(a) { return { k: 'd:le:' + a, h: 'x ≤ ' + num(a) }; }
  function dLt(a) { return { k: 'd:lt:' + a, h: 'x < ' + num(a) }; }
  function rGe(c) { return { k: 'r:ge:' + c, h: 'y ≥ ' + num(c) }; }
  function rGt(c) { return { k: 'r:gt:' + c, h: 'y > ' + num(c) }; }
  function rLe(c) { return { k: 'r:le:' + c, h: 'y ≤ ' + num(c) }; }

  function armaDominio(nivel) {
    var tipo = azar(nivel === 1 ? ['frac', 'frac', 'raiz', 'raiz', 'poli']
      : nivel === 2 ? ['frac2', 'raiz2', 'rango-cuad', 'rango-raiz', 'frac', 'raiz']
      : ['frac-cuad', 'frac-suma', 'raiz-inv', 'rango-raiz-c', 'rango-menos', 'raiz2']);
    var k = rint(1, 9), a, c, m, p, r, q, expr, correcta, otras = [], pasos, ask = 'Encuentra el dominio', clave, datos;
    function o(val, err) { otras.push({ val: val, err: err }); }

    if (tipo === 'frac') {
      a = signo() * rint(1, 9);
      expr = apilada(k, binomio(a));
      correcta = dNe(a);
      o(dNe(-a), 'Con x = ' + num(-a) + ' el denominador vale ' + num(-2 * a) + ', no 0. ' + binomio(a) + ' = 0 da x = ' + num(a) + '.');
      o(dNe(0), 'Con x = 0 el denominador vale ' + num(-a) + ': sí se puede. El que no se vale es x = ' + num(a) + '.');
      o(TODOS, 'Con x = ' + num(a) + ' el denominador vale 0, y entre 0 no se divide.');
      if (k !== Math.abs(a)) o(dNe(k), 'El ' + k + ' de arriba puede quedar como sea: lo que no puede valer 0 es el denominador.');
      pasos = ['Lo que no se vale: dividir entre 0.', 'El denominador, ' + binomio(a) + ', vale 0 en x = ' + num(a) + '.',
        'Dominio: <b>x ≠ ' + num(a) + '</b>.'];
      clave = 'dom:frac:' + k + ':' + a; datos = { k: k, a: a };
    } else if (tipo === 'raiz') {
      a = signo() * rint(1, 9);
      expr = raiz(binomio(a));
      correcta = dGe(a);
      o(dGe(-a), binomio(a) + ' ≥ 0 da x ≥ ' + num(a) + ': el ' + Math.abs(a) + ' cambia de signo al pasar al otro lado.');
      o(dGt(a), 'x = ' + num(a) + ' sí se vale: √0 = 0. Por eso es ≥ y no >.');
      o(dLe(a), 'Con x menor que ' + num(a) + ' queda un negativo adentro. El dominio va de ' + num(a) + ' para arriba.');
      o(TODOS, 'Con x = ' + num(a - 1) + ' queda √(' + MIN + '1), y no hay raíz cuadrada de un negativo.');
      pasos = ['Lo que no se vale: un negativo dentro de la raíz.', binomio(a) + ' ≥ 0 da x ≥ ' + num(a) + '.', 'Dominio: <b>x ≥ ' + num(a) + '</b>.'];
      clave = 'dom:raiz:' + a; datos = { a: a };
    } else if (tipo === 'poli') {
      correcta = TODOS;
      if (coin()) {                                   // x² − m²
        m = rint(2, 7);
        expr = 'x² ' + MIN + ' ' + m * m;
        o(dNe2(m), 'Eso sería si ' + expr + ' estuviera abajo, dividiendo. Aquí no divide a nada: entra cualquier x.');
        o(dNe(0), 'Con x = 0 sale ' + num(-m * m) + ', y se vale: sin división ni raíz, entra cualquier x.');
        o(dGe(0), 'Los negativos también entran: (' + MIN + '1)² ' + MIN + ' ' + m * m + ' = ' + num(1 - m * m) + '.');
        datos = { forma: 'dif', m: m };
      } else {                                        // px − q, con raíz entera
        p = rint(2, 5); r = signo() * rint(1, 6); q = p * r;
        expr = poli([[p, 1], [-q, 0]]);
        o(dNe(r), 'Eso sería si ' + expr + ' estuviera abajo, dividiendo. Aquí no hay división ni raíz: entra cualquier x.');
        o(dGe(r), 'Eso sería si ' + expr + ' estuviera dentro de una raíz. Aquí no la hay.');
        o(dGe(0), 'Los negativos también entran: con x = ' + MIN + '1 sale ' + num(-p - q) + '.');
        datos = { forma: 'lin', p: p, q: q, r: r };
      }
      pasos = ['Busca lo que no se vale: aquí no hay división ni raíz.', 'Cualquier x se puede elevar, multiplicar y sumar.', 'Dominio: <b>todos los reales</b>.'];
      clave = 'dom:poli:' + expr;
    } else if (tipo === 'frac2') {
      p = rint(2, 5); r = signo() * rint(1, 6); q = p * r;
      var den = poli([[p, 1], [-q, 0]]);
      expr = apilada(k, den);
      correcta = dNe(r);
      o(dNe(q), 'Falta dividir entre ' + p + ': ' + p + 'x = ' + num(q) + ' da x = ' + num(r) + '.');
      o(dNe(-r), 'Cuida el signo: ' + den + ' = 0 da ' + p + 'x = ' + num(q) + ', así que x = ' + num(r) + '.');
      o(TODOS, 'Con x = ' + num(r) + ' el denominador vale 0, y entre 0 no se divide.');
      pasos = ['El denominador no puede valer 0.', den + ' = 0 da ' + p + 'x = ' + num(q) + ', así que x = ' + num(r) + '.', 'Dominio: <b>x ≠ ' + num(r) + '</b>.'];
      clave = 'dom:frac2:' + k + ':' + p + ':' + q; datos = { k: k, p: p, q: q, r: r };
    } else if (tipo === 'raiz2') {
      p = rint(2, 5); r = signo() * rint(1, 6); q = p * r;
      var rad = poli([[p, 1], [-q, 0]]);
      expr = raiz(rad);
      correcta = dGe(r);
      o(dGe(-r), 'Cuida el signo: ' + rad + ' ≥ 0 da ' + p + 'x ≥ ' + num(q) + ', así que x ≥ ' + num(r) + '.');
      o(dGe(q), 'Falta dividir entre ' + p + ': ' + p + 'x ≥ ' + num(q) + ' da x ≥ ' + num(r) + '.');
      o(dGt(r), '√0 = 0: x = ' + num(r) + ' sí se vale. Por eso es ≥ y no >.');
      pasos = ['Adentro no puede quedar negativo: ' + rad + ' ≥ 0.', p + 'x ≥ ' + num(q) + ', así que x ≥ ' + num(r) + '.', 'Dominio: <b>x ≥ ' + num(r) + '</b>.'];
      clave = 'dom:raiz2:' + p + ':' + q; datos = { p: p, q: q, r: r };
    } else if (tipo === 'rango-cuad') {
      ask = 'Encuentra el rango';
      c = signo() * rint(1, 9);
      expr = 'x² ' + mas(c);
      correcta = rGe(c);
      o(rGe(0), 'x² vale 0 o más, y luego se le ' + (c > 0 ? 'suma ' + c : 'resta ' + (-c)) + ': lo más chico que sale es ' + num(c) + '.');
      o(RTODOS, 'x² nunca es negativo: f(x) no baja de ' + num(c) + '.');
      o(rGe(-c), 'Cuida el signo: con x = 0 sale ' + num(c) + ', lo más chico.');
      o(rLe(c), 'La parábola abre hacia arriba: los valores van de ' + num(c) + ' para arriba.');
      pasos = ['x² vale 0 o más: lo más chico es 0, con x = 0.', 'Entonces f(x) vale ' + num(c) + ' o más.', 'Rango: <b>y ≥ ' + num(c) + '</b>.'];
      clave = 'dom:cuad:' + c; datos = { c: c };
    } else if (tipo === 'rango-raiz') {
      ask = 'Encuentra el rango';
      a = signo() * rint(1, 9);
      expr = raiz(binomio(a));
      correcta = rGe(0);
      o(rGe(a), 'x ≥ ' + num(a) + ' es el dominio: lo que entra. Lo que sale de una raíz es 0 o más.');
      o(RTODOS, 'Una raíz cuadrada nunca da negativo.');
      o(rGt(0), 'El 0 sí sale: con x = ' + num(a) + ', √0 = 0.');
      o(rLe(0), 'Una raíz cuadrada da 0 o más, no 0 o menos.');
      pasos = ['Una raíz cuadrada da 0 o más.', 'El 0 sale con x = ' + num(a) + ', y de ahí cualquier número mayor.', 'Rango: <b>y ≥ 0</b>.'];
      clave = 'dom:rraiz:' + a; datos = { a: a };
    } else if (tipo === 'frac-cuad') {
      m = rint(2, 7);
      expr = apilada(k, 'x² ' + MIN + ' ' + m * m);
      correcta = dNe2(m);
      o(dNe(m), '(' + MIN + m + ')² = ' + m * m + ' también: falta x ≠ ' + MIN + m + '.');
      o(dNe(m * m), 'x² ' + MIN + ' ' + m * m + ' vale 0 cuando x² = ' + m * m + ', o sea x = ' + m + ' o x = ' + MIN + m + '.');
      o(TODOS, 'Con x = ' + m + ' el denominador vale 0, y entre 0 no se divide.');
      pasos = ['El denominador no puede valer 0: x² = ' + m * m + '.', 'Dos números al cuadrado dan ' + m * m + ': ' + m + ' y ' + MIN + m + '.',
        'Dominio: <b>x ≠ ' + MIN + m + ' y x ≠ ' + m + '</b>.'];
      clave = 'dom:fcuad:' + k + ':' + m; datos = { k: k, m: m };
    } else if (tipo === 'frac-suma') {
      m = rint(1, 6);
      expr = apilada(k, 'x² + ' + m * m);
      correcta = TODOS;
      o(dNe2(m), 'x² + ' + m * m + ' nunca vale 0: x² es 0 o más, y le sumas ' + m * m + '.');
      o(dNe(0), 'Con x = 0 el denominador vale ' + m * m + ', no 0.');
      o(dNe(-m * m), 'x² = ' + MIN + m * m + ' no tiene solución: ningún número al cuadrado da negativo.');
      pasos = ['El denominador, x² + ' + m * m + ', nunca vale 0: x² es 0 o más.', 'Entonces ninguna x está prohibida.', 'Dominio: <b>todos los reales</b>.'];
      clave = 'dom:fsuma:' + k + ':' + m; datos = { k: k, m: m };
    } else if (tipo === 'raiz-inv') {
      a = signo() * rint(1, 9);
      var dentro = num(a) + ' ' + MIN + ' x';
      expr = raiz(dentro);
      correcta = dLe(a);
      o(dGe(a), 'Con x mayor que ' + num(a) + ' queda un negativo adentro: ' + dentro + ' ≥ 0 da x ≤ ' + num(a) + '.');
      o(dLe(-a), 'Cuida el signo: ' + dentro + ' ≥ 0 da ' + num(a) + ' ≥ x.');
      o(dLt(a), '√0 = 0: x = ' + num(a) + ' sí se vale. Por eso es ≤ y no <.');
      pasos = ['Adentro no puede quedar negativo: ' + dentro + ' ≥ 0.', 'Pasa la x al otro lado: ' + num(a) + ' ≥ x, o sea x ≤ ' + num(a) + '.', 'Dominio: <b>x ≤ ' + num(a) + '</b>.'];
      clave = 'dom:rinv:' + a; datos = { a: a };
    } else if (tipo === 'rango-raiz-c') {
      ask = 'Encuentra el rango';
      a = signo() * rint(1, 6);
      do { c = signo() * rint(1, 9); } while (c === a || c === -a);
      expr = raiz(binomio(a)) + ' ' + mas(c);
      correcta = rGe(c);
      o(rGe(0), 'La raíz da 0 o más, y luego se le ' + (c > 0 ? 'suma ' + c : 'resta ' + (-c)) + ': lo más chico es ' + num(c) + '.');
      o(rGe(a), 'x ≥ ' + num(a) + ' es el dominio: lo que entra. Lo que sale empieza en ' + num(c) + '.');
      o(rGe(-c), 'Cuida el signo: con x = ' + num(a) + ' sale √0 ' + mas(c) + ' = ' + num(c) + '.');
      pasos = ['La raíz vale 0 o más; vale 0 con x = ' + num(a) + '.', 'Al ' + (c > 0 ? 'sumarle ' + c : 'restarle ' + (-c)) + ', f(x) vale ' + num(c) + ' o más.', 'Rango: <b>y ≥ ' + num(c) + '</b>.'];
      clave = 'dom:rraizc:' + a + ':' + c; datos = { a: a, c: c };
    } else {                                          // rango-menos: −x² + c
      ask = 'Encuentra el rango';
      c = signo() * rint(1, 9);
      expr = MIN + 'x² ' + mas(c);
      correcta = rLe(c);
      o(rGe(c), MIN + 'x² vale 0 o menos: lo más alto que sale es ' + num(c) + ', con x = 0, y de ahí baja.');
      o(RTODOS, 'Ningún valor pasa de ' + num(c) + ': ' + MIN + 'x² nunca es positivo.');
      o(rLe(0), 'Falta el ' + num(c) + ': con x = 0 sale ' + num(c) + '.');
      o(rLe(-c), 'Cuida el signo: con x = 0 sale ' + num(c) + ', lo más alto.');
      pasos = [MIN + 'x² vale 0 o menos: lo más grande es 0, con x = 0.', 'Entonces f(x) vale ' + num(c) + ' o menos.', 'Rango: <b>y ≤ ' + num(c) + '</b>.'];
      clave = 'dom:menos:' + c; datos = { c: c };
    }
    datos.tipo = 'dominio'; datos.subtipo = tipo; datos.correcta = correcta.k; datos.clave = clave;
    return armar('f(x) = ' + expr, correcta, { otras: otras }, {
      tema: ask === 'Encuentra el rango' ? 'Rango' : 'Dominio', ask: ask, pasos: pasos, datos: datos
    });
  }

  /* ================= fn-pendiente ================= */
  function clavePuntos(p, q) { return 'pt:' + [p[0] + ',' + p[1], q[0] + ',' + q[1]].sort().join(';'); }
  function mb(m, b) { return { k: 'mb:' + m + ',' + b, h: 'm = ' + num(m) + ', b = ' + num(b) }; }
  // «Δy entre Δx» apilado y, si se simplifica o el signo sale, su valor: 8/2 = 4, (−5)/4 = −5/4.
  function cociente(dy, dx, negrita) {
    var f = fr(dy, dx), ya = dx > 0 && f.n === dy && f.d === dx && f.d !== 1;
    var res = negrita ? '<b>' + fraccion(f) + '</b>' : fraccion(f);
    if (ya && dy > 0) return negrita ? '<b>' + apilada(num(dy), num(dx)) + '</b>' : apilada(num(dy), num(dx));
    return apilada(num(dy), num(dx)) + ' = ' + res;
  }
  function rumbo(m) { var v = m.n !== undefined ? m.n : m; return v > 0 ? ': la recta sube.' : v < 0 ? ': la recta baja.' : ': es horizontal.'; }

  // Δy entre Δx con dos puntos, en el orden en que se dan.
  function conDosPuntos(P, Q, nivel) {
    var dy = Q[1] - P[1], dx = Q[0] - P[0], m = fr(dy, dx);
    var arriba = num(Q[1]) + ' ' + MIN + ' ' + par(P[1]), abajo = num(Q[0]) + ' ' + MIN + ' ' + par(P[0]);
    var otras = [
      { val: valorFr(fr(dx, dy)), err: 'Volteaste la fracción: la pendiente es Δy entre Δx, lo que sube entre lo que avanza: ' + apilada(num(dy), num(dx)) + '.' },
      { val: valorFr(fr(-dy, dx)), err: 'Resta en el mismo orden arriba y abajo: ' + apilada(arriba, abajo) + ' = ' + fraccion(m) + '.' }
    ];
    if (Math.abs(dx) !== 1) otras.push({ val: valor(dy), err: 'Falta dividir entre Δx = ' + num(dx) + ': m = ' + cociente(dy, dx) + '.' });
    if (Q[0] !== 0) {
      var ratio = fr(Q[1], Q[0]);
      if (ratio.d <= 9 && Math.abs(ratio.n) <= 20) otras.push({ val: valorFr(ratio), err: 'La pendiente no es y entre x de un punto: es el cambio de y entre el cambio de x.' });
    }
    if (P[0] + Q[0] !== 0) {
      var suma = fr(Q[1] + P[1], Q[0] + P[0]);
      if (suma.d <= 9 && Math.abs(suma.n) <= 20) otras.push({ val: valorFr(suma), err: 'Son restas, no sumas: Δ quiere decir «cambio», ' + apilada(arriba, abajo) + '.' });
    }
    var pasos = [
      'Δy = ' + arriba + ' = ' + num(dy) + ' y Δx = ' + abajo + ' = ' + num(dx) + '.',
      'm = ' + cociente(dy, dx, true) + rumbo(m)
    ];
    return { m: m, otras: otras, pasos: pasos };
  }

  function armaPendiente(nivel) {
    var tipo = azar(nivel === 1 ? ['dos', 'dos', 'lee'] : nivel === 2 ? ['dos-neg', 'dos-neg', 'fraccion', 'lee'] : ['despeja', 'tabla', 'fraccion', 'dos-neg']);
    var P, Q, m, b, dx, dy, enun, ask, correcta, grupos, pasos, clave, datos, r;
    if (tipo === 'dos' || tipo === 'dos-neg' || tipo === 'fraccion') {
      if (tipo === 'fraccion') {
        var qd = azar([2, 3, 4]), pn;
        do { pn = rint(1, 5); } while (gcd(pn, qd) !== 1);
        m = fr(signo() * pn, qd);
        dx = qd * (coin(0.7) ? 1 : 2) * (nivel === 3 && coin() ? -1 : 1);
        dy = m.n * dx / m.d;
        P = [rint(-5, 5), rint(-6, 6)];
      } else {
        var mi = signo() * rint(1, tipo === 'dos' ? 5 : 4);
        dx = rint(1, 4) * (tipo === 'dos-neg' && coin(0.4) ? -1 : 1);
        dy = mi * dx;
        P = tipo === 'dos' ? [rint(0, 5), rint(0, 10)] : [rint(-5, 5), rint(-6, 6)];
        if (tipo === 'dos-neg' && P[0] >= 0 && P[1] >= 0) P = [-P[0] - 1, P[1]];
      }
      Q = [P[0] + dx, P[1] + dy];
      if (tipo === 'dos' && (Q[1] < 0 || Q[1] > 20)) return null;
      if (tipo !== 'dos' && (Math.abs(Q[0]) > 9 || Math.abs(Q[1]) > 12)) return null;
      r = conDosPuntos(P, Q, nivel);
      enun = pareja(P[0], P[1]) + ' y ' + pareja(Q[0], Q[1]);
      ask = 'Pendiente de la recta que pasa por';
      correcta = valorFr(r.m);
      grupos = { otras: r.otras };
      pasos = r.pasos;
      clave = clavePuntos(P, Q);
      datos = { P: P, Q: Q, m: [r.m.n, r.m.d] };
    } else if (tipo === 'tabla') {
      var mt = signo() * rint(1, 4), paso = azar([1, 2, 3]);
      var x0 = rint(-4, 2), y0 = rint(-6, 8);
      var pts = [0, 1, 2].map(function (i) { return [x0 + i * paso, y0 + i * mt * paso]; });
      if (pts.some(function (p) { return Math.abs(p[1]) > 15 || Math.abs(p[0]) > 9; })) return null;
      enun = pts.map(function (p) { return pareja(p[0], p[1]); }).join(', ');
      ask = 'Los tres puntos están en una recta. Su pendiente es';
      correcta = valor(mt);
      var dyt = mt * paso;
      grupos = {
        otras: [
          { val: valorFr(fr(paso, dyt)), err: 'Volteaste la fracción: la pendiente es Δy entre Δx, ' + apilada(num(dyt), num(paso)) + '.' },
          { val: valor(-mt), err: 'Cuida el signo: de un punto al siguiente, y ' + (mt > 0 ? 'sube ' : 'baja ') + Math.abs(dyt) + ' mientras x avanza ' + paso + '.' }
        ].concat(paso !== 1 ? [{ val: valor(dyt), err: 'Falta dividir entre Δx = ' + paso + ': m = ' + apilada(num(dyt), num(paso)) + ' = ' + num(mt) + '.' }] : [])
          .concat([{ val: valor(2 * dyt), err: 'Del primero al último, y cambia ' + num(2 * dyt) + ', pero x también avanza ' + 2 * paso + ': m = ' + apilada(num(2 * dyt), 2 * paso) + ' = ' + num(mt) + '.' }])
      };
      pasos = ['Toma dos puntos seguidos: Δy = ' + num(pts[1][1]) + ' ' + MIN + ' ' + par(pts[0][1]) + ' = ' + num(dyt) + ' y Δx = ' + num(pts[1][0]) + ' ' + MIN + ' ' + par(pts[0][0]) + ' = ' + paso + '.',
        'm = ' + apilada(num(dyt), num(paso)) + ' = <b>' + num(mt) + '</b>' + rumbo(mt)];
      clave = 'tb:' + enun; datos = { puntos: pts, m: [mt, 1] };
    } else if (tipo === 'lee') {
      m = signo() * rint(1, 6);
      do { b = signo() * rint(1, 9); } while (Math.abs(b) === Math.abs(m));
      var alReves = coin();
      enun = alReves ? 'y = ' + num(b) + ' ' + (m < 0 ? MIN : '+') + ' ' + (Math.abs(m) === 1 ? '' : Math.abs(m)) + 'x' : recta(m, b);
      ask = 'Lee la pendiente y la ordenada al origen';
      correcta = mb(m, b);
      grupos = {
        otras: [
          { val: mb(b, m), err: 'm es el número que multiplica a x; b, el número solo' + (alReves ? ', aunque vaya primero.' : '.') },
          { val: mb(-m, b), err: 'El signo es parte de la pendiente: ' + terminoX(m) + ' da m = ' + num(m) + '.' },
          { val: mb(m, -b), err: 'b va con su signo: es la y cuando x = 0, y = ' + num(b) + '.' }
        ]
      };
      pasos = ['La pendiente es el número que multiplica a x: m = ' + num(m) + '.', 'La ordenada al origen es el número solo: b = ' + num(b) + '.',
        'Así que <b>m = ' + num(m) + ', b = ' + num(b) + '</b>' + rumbo(m)];
      clave = 'mb:' + m + ',' + b; datos = { m: [m, 1], b: b, alReves: alReves };
    } else {                                          // despeja: ky = px + q, o ax + y = c
      if (coin()) {
        var kk = azar([2, 3]); m = signo() * rint(1, 4); b = signo() * rint(1, 5);
        var pp = kk * m, qq = kk * b;
        enun = kk + 'y = ' + poli([[pp, 1], [qq, 0]]);
        ask = 'Pendiente de la recta';
        correcta = valor(m);
        grupos = {
          otras: [
            { val: valor(pp), err: 'Primero despeja y: divide todo entre ' + kk + '. Queda ' + recta(m, b) + '.' },
            { val: valor(b), err: 'Ése es b, el número solo. La pendiente multiplica a x: y = ' + terminoX(m) + ' ' + mas(b) + '.' },
            { val: valorFr(fr(kk, pp)), err: 'Se divide entre ' + kk + ', no se voltea: ' + apilada(num(pp), kk) + ' = ' + num(m) + '.' },
            { val: valor(qq), err: 'Ése es el número solo, y además falta dividir entre ' + kk + '.' }
          ]
        };
        pasos = ['Despeja y: divide los dos lados entre ' + kk + '.', 'y = ' + terminoX(m) + ' ' + mas(b) + ', así que <b>m = ' + num(m) + '</b>' + rumbo(m)];
        clave = 'mb:' + m + ',' + b; datos = { forma: 'ky', k: kk, p: pp, q: qq, m: [m, 1], b: b };
      } else {
        var aa = signo() * rint(2, 5), cc = signo() * rint(1, 9);
        while (Math.abs(cc) === Math.abs(aa)) cc = signo() * rint(1, 9);
        m = -aa; b = cc;
        enun = poli([[aa, 1]]) + ' + y = ' + num(cc);
        ask = 'Lee la pendiente y la ordenada al origen';
        correcta = mb(m, b);
        grupos = {
          otras: [
            { val: mb(aa, b), err: 'Al pasar ' + poli([[aa, 1]]) + ' al otro lado cambia de signo: y = ' + recta(m, b).slice(4) + '.' },
            { val: mb(b, m), err: 'm multiplica a x y b es el número solo: y = ' + recta(m, b).slice(4) + '.' },
            { val: mb(m, -b), err: 'El ' + num(cc) + ' no cambia de lado, así que no cambia de signo: b = ' + num(b) + '.' }
          ]
        };
        pasos = ['Despeja y: pasa ' + poli([[aa, 1]]) + ' al otro lado, con el signo cambiado.', recta(m, b) + ', así que <b>m = ' + num(m) + ', b = ' + num(b) + '</b>' + rumbo(m)];
        clave = 'mb:' + m + ',' + b; datos = { forma: 'ax', a: aa, c: cc, m: [m, 1], b: b };
      }
    }
    datos.tipo = 'pendiente'; datos.subtipo = tipo; datos.correcta = correcta.k; datos.clave = clave;
    return armar(enun, correcta, grupos, { tema: 'Pendiente', ask: ask, pasos: pasos, datos: datos });
  }

  /* ================= fn-recta ================= */
  function lin(m, b) { var f = typeof m === 'number' ? fr(m, 1) : m; return { k: 'ln:' + f.n + '/' + f.d + ',' + b, h: recta(f, b) }; }

  // Problemas de todos los días: un cobro fijo más un precio por unidad.
  var CONTEXTOS = [
    { id: 'taxi', m: [6, 7, 8, 9, 10, 12], b: [10, 12, 15, 18, 20, 25], n: [2, 3, 4, 5, 6, 8, 10, 12, 15, 20],
      unidad: function (n) { return n + ' km'; }, por: 'por kilómetro', fijo: 'el banderazo',
      enun: function (n1, c1, n2, c2, n3) { return 'Un viaje en taxi de ' + n1 + ' km cuesta ' + dinero(c1) + ' y uno de ' + n2 + ' km, ' + dinero(c2) + '. Cobra un banderazo más una tarifa por kilómetro. ¿Cuánto cuesta uno de ' + n3 + ' km?'; } },
    { id: 'salon', m: [50, 60, 75, 80, 100, 120], b: [500, 800, 1000, 1200, 1500], n: [20, 30, 40, 50, 60, 80, 100],
      unidad: function (n) { return n + ' invitados'; }, por: 'por invitado', fijo: 'la renta fija',
      enun: function (n1, c1, n2, c2, n3) { return 'Rentar un salón para ' + n1 + ' invitados cuesta ' + dinero(c1) + ' y para ' + n2 + ', ' + dinero(c2) + '. Cobran una renta fija más un tanto por invitado. ¿Cuánto cuesta para ' + n3 + '?'; } },
    { id: 'agua', m: [8, 10, 12, 15], b: [40, 50, 60, 80, 90], n: [5, 10, 15, 20, 25, 30],
      unidad: function (n) { return n + ' m³'; }, por: 'por metro cúbico', fijo: 'la cuota fija',
      enun: function (n1, c1, n2, c2, n3) { return 'Con ' + n1 + ' m³ de agua, el recibo fue de ' + dinero(c1) + ', y con ' + n2 + ' m³, de ' + dinero(c2) + '. Es una cuota fija más un precio por metro cúbico. ¿De cuánto será con ' + n3 + ' m³?'; } },
    { id: 'plomero', m: [100, 120, 150, 200], b: [150, 200, 250, 300], n: [1, 2, 3, 4, 5, 6, 8],
      unidad: function (n) { return n + (n === 1 ? ' hora' : ' horas'); }, por: 'por hora', fijo: 'la visita',
      enun: function (n1, c1, n2, c2, n3) { return 'Un plomero cobró ' + dinero(c1) + ' por ' + n1 + (n1 === 1 ? ' hora' : ' horas') + ' de trabajo y ' + dinero(c2) + ' por ' + n2 + '. Cobra la visita más un tanto por hora. ¿Cuánto cobra por ' + n3 + ' horas?'; } }
  ];

  function armaRecta(nivel) {
    var tipo = azar(nivel === 1 ? ['con-b'] : nivel === 2 ? ['dos', 'problema', 'con-b'] : ['problema', 'problema', 'dos']);
    var m, b, P, Q, enun, correcta, grupos, pasos, clave, datos, ask, texto = false;
    if (tipo === 'con-b' || tipo === 'dos') {
      m = signo() * rint(1, tipo === 'con-b' ? 5 : 4);
      b = signo() * rint(1, 8);
      var dx = rint(1, 4);
      if (tipo === 'con-b') {
        P = [0, b]; Q = [dx, b + m * dx];
      } else {
        var x1 = nz(-4, 4);
        if (nivel === 2 && x1 < 0) x1 = -x1;
        P = [x1, m * x1 + b]; Q = [x1 + dx, m * (x1 + dx) + b];
      }
      if (Math.abs(P[1]) > 15 || Math.abs(Q[1]) > 15) return null;
      if (coin(0.3) && tipo === 'dos') { var t = P; P = Q; Q = t; }
      enun = pareja(P[0], P[1]) + ' y ' + pareja(Q[0], Q[1]);
      ask = 'Ecuación de la recta que pasa por';
      correcta = lin(m, b);
      var dy = Q[1] - P[1], dxx = Q[0] - P[0];
      var arriba = num(Q[1]) + ' ' + MIN + ' ' + par(P[1]), abajo = num(Q[0]) + ' ' + MIN + ' ' + par(P[0]);
      var otras = [
        { val: lin(b, m), err: 'm es la pendiente y b, la ordenada al origen: la recta cruza el eje y en (0, ' + num(b) + ').' },
        { val: lin(fr(dxx, dy), b), err: 'La pendiente es Δy entre Δx: ' + apilada(arriba, abajo) + ' = ' + num(m) + '.' },
        { val: lin(-m, b), err: 'Cuida el signo de la pendiente: ' + apilada(arriba, abajo) + ' = ' + apilada(num(dy), num(dxx)) + ' = ' + num(m) + '.' }
      ];
      var conocido = P[0] === 0 ? P : Q[0] === 0 ? Q : P;
      if (tipo === 'con-b') {
        var otro = conocido === P ? Q : P;
        otras.push({ val: lin(m, otro[1]), err: 'b es la y cuando x = 0: el punto (0, ' + num(b) + ') da b = ' + num(b) + '.' });
        pasos = ['La recta cruza el eje y en (0, ' + num(b) + '): b = ' + num(b) + '.', 'm = ' + apilada(arriba, abajo) + ' = ' + num(m) + '.', 'Ecuación: <b>' + recta(m, b) + '</b>.'];
      } else {
        otras.push({ val: lin(m, P[1]), err: 'b no es la y de cualquier punto: es la y cuando x = 0. b = ' + num(P[1]) + ' ' + MIN + ' ' + par(m * P[0]) + ' = ' + num(b) + '.' });
        otras.push({ val: lin(m, P[1] + m * P[0]), err: 'Al despejar b, el ' + num(m * P[0]) + ' pasa restando: b = ' + num(P[1]) + ' ' + MIN + ' ' + par(m * P[0]) + ' = ' + num(b) + '.' });
        pasos = ['m = ' + apilada(arriba, abajo) + ' = ' + num(m) + '.',
          'Con ' + pareja(P[0], P[1]) + ': ' + num(P[1]) + ' = ' + num(m) + '(' + num(P[0]) + ') + b, así que b = ' + num(b) + '.',
          'Ecuación: <b>' + recta(m, b) + '</b>.'];
      }
      grupos = { otras: otras };
      clave = 'ln:' + m + ',' + b;
      datos = { P: P, Q: Q, m: m, b: b };
    } else {
      var ctx = azar(CONTEXTOS);
      m = azar(ctx.m); b = azar(ctx.b);
      var ns = barajar(ctx.n).slice(0, 3).sort(function (p, q) { return p - q; });
      var n1 = ns[0], n2 = ns[1], n3 = ns[2];
      if (coin(0.3)) { n3 = ns[1]; n2 = ns[2]; }      // a veces se predice entre los dos datos
      var c1 = m * n1 + b, c2 = m * n2 + b, v = m * n3 + b;
      enun = ctx.enun(n1, c1, n2, c2, n3);
      ask = 'Plantea y resuelve';
      texto = true;
      correcta = precio(v);
      var cand = [{ val: precio(m * n3), err: 'Falta ' + ctx.fijo + ': ' + dinero(b) + '. Lo que cuesta es ' + m + '(' + n3 + ') + ' + miles(b) + '.' }];
      if ((c1 * n3) % n1 === 0) cand.push({ val: precio(c1 * n3 / n1), err: 'No es una regla de tres con ' + ctx.unidad(n1) + ': hay un cobro fijo de ' + dinero(b) + ' que no crece.' });
      if ((c2 * n3) % n2 === 0) cand.push({ val: precio(c2 * n3 / n2), err: 'No es una regla de tres con ' + ctx.unidad(n2) + ': hay un cobro fijo de ' + dinero(b) + ' que no crece.' });
      cand.push({ val: precio(c1 + m * n3), err: 'Lo fijo no es ' + dinero(c1) + ': eso cuesta con ' + ctx.unidad(n1) + '. Lo fijo es ' + dinero(c1) + ' ' + MIN + ' ' + m + '(' + n1 + ') = ' + dinero(b) + '.' });
      var dc = c2 - c1, dn = n2 - n1;
      grupos = { otras: cand };
      pasos = [
        'm = ' + apilada(miles(c2) + ' ' + MIN + ' ' + miles(c1), n2 + ' ' + MIN + ' ' + n1) + ' = ' + apilada(miles(dc), num(dn)) + ' = ' + dinero(m) + ' ' + ctx.por + '.',
        'Lo fijo: ' + dinero(c1) + ' ' + MIN + ' ' + m + '(' + n1 + ') = ' + dinero(b) + '.',
        'Con ' + ctx.unidad(n3) + ': ' + m + '(' + n3 + ') + ' + miles(b) + ' = <b>' + dinero(v) + '</b>.'
      ];
      clave = 'ln:' + m + ',' + b;
      datos = { contexto: ctx.id, m: m, b: b, n1: n1, c1: c1, n2: n2, c2: c2, n3: n3, valor: v };
    }
    datos.tipo = 'recta'; datos.subtipo = tipo; datos.correcta = correcta.k; datos.clave = clave;
    return armar(enun, correcta, grupos, { tema: 'La recta', ask: ask, texto: texto, pasos: pasos, datos: datos });
  }

  M.GENERADORES['fn-evalua'] = sinRepetirTarea(armaEvalua);
  M.GENERADORES['fn-es-funcion'] = sinRepetirTarea(armaEsFuncion);
  M.GENERADORES['fn-dominio'] = sinRepetirTarea(armaDominio);
  M.GENERADORES['fn-pendiente'] = sinRepetirTarea(armaPendiente);
  M.GENERADORES['fn-recta'] = sinRepetirTarea(armaRecta);
})();
