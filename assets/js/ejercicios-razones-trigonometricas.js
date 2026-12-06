/*
 * ejercicios-razones-trigonometricas.js — generadores de la semana 11 (Matemáticas): las razones
 * trigonométricas del triángulo rectángulo, para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después
 * de él. Cuatro generadores, con tres niveles cada uno:
 *
 *   rt-razones   una de las seis razones de un triángulo con sus tres lados (las ternas 3-4-5, 5-12-13
 *                y 8-15-17, multiplicadas). Nivel 1: los lados ya vienen nombrados desde θ (CO, CA y H)
 *                y se pide sen, cos o tan; nivel 2: vienen como catetos e hipotenusa, el ángulo (θ, α o
 *                β) está enfrente o junto a uno de ellos y se pide cualquiera de las seis; nivel 3: falta
 *                un lado, que sale con Pitágoras, o es medio triángulo equilátero (con √3). Los errores:
 *                cambiar el opuesto por el adyacente, voltear la razón, tomar otra razón, sumar los
 *                catetos para la hipotenusa y restar los lados para un cateto.
 *   rt-notables  los valores exactos de 30°, 45° y 60°: el valor de una razón, un múltiplo (8 sen 60°) o
 *                una división (6 ÷ cos 30°), el ángulo agudo que tiene una razón (o ninguno, si el seno o
 *                el coseno pasarían de 1), racionalizar k/(m√r) y, en el nivel 3, cuadrados (4 sen²60°).
 *                Los errores: confundir 30° con 60°, voltear la razón, tomar otra razón, olvidar el 2 de
 *                abajo, creer que 2 sen 30° es sen 60°, dividir en vez de multiplicar (o al revés),
 *                multiplicar por √r sólo arriba, √r · √r = r², perder la raíz de arriba, elevar sólo
 *                arriba o sólo abajo, no elevar, y creer que la tangente no pasa de 1.
 *   rt-resolver  un lado a partir de un ángulo notable y otro lado; el tercer lado con Pitágoras; el
 *                ángulo a partir de dos lados (notable, o tan⁻¹ si no lo es). Los errores: la razón
 *                equivocada, despejar al revés, olvidar el 2 de abajo, sumar los catetos, restar los
 *                lados, olvidar la raíz, sumar los cuadrados para un cateto, el ángulo complementario y
 *                usar la tangente con la hipotenusa.
 *   rt-problemas elevación, depresión y sombras con 30°, 45° y 60°, rampas a 30° y escaleras recargadas a
 *                45° o 60° (alturas y largos creíbles para cada cosa); en el
 *                nivel 3, también la distancia de la mirada y el ángulo de una rampa o una escalera a
 *                partir de dos medidas. Los errores: la razón equivocada, despejar al revés, medir la
 *                depresión desde la vertical, dar el ángulo con la pared en vez del piso y usar la
 *                tangente con la hipotenusa.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro
 * opciones, una correcta, y cada falsa es un error real con su explicación. meta.datos guarda los
 * números del ejercicio para comprobarlo con un script aparte. Toda la aritmética es exacta: cada
 * número es (n/d)·√r, ya racionalizado, y los números se hacen de cabeza. Ninguno repite un ejemplo
 * resuelto de la lección (EN_LA_LECCION) ni un ejercicio de la tarea (EN_LA_TAREA, que se llena cuando
 * la tarea exista).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NB = ' ';
  var GRADO = Math.PI / 180;

  /* ---------- Aritmética exacta: (n/d)·√r, con r sin cuadrados y la fracción reducida ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function ex(n, d, r) {
    if (d === undefined) d = 1;
    if (r === undefined) r = 1;
    if (n === 0) return { n: 0, d: 1, r: 1 };
    for (var s = 2; s * s <= r; s++) while (r % (s * s) === 0) { r /= s * s; n *= s; }
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d) || 1;
    return { n: n / g, d: d / g, r: r };
  }
  var UNO = ex(1);
  function por(a, b) { return ex(a.n * b.n, a.d * b.d, a.r * b.r); }
  // a entre b, ya racionalizado: 1 ÷ ((n/d)√r) = d√r ÷ (n·r).
  function entre(a, b) { return por(a, { n: b.d, d: b.n * b.r, r: b.r }); }
  function cuad(a) { return por(a, a); }
  // Suma o resta: sólo si llevan la misma raíz (si no, no es un número de la forma (n/d)·√r).
  function suma(a, b) { return a.r === b.r ? ex(a.n * b.d + b.n * a.d, a.d * b.d, a.r) : null; }
  function resta(a, b) { return suma(a, { n: -b.n, d: b.d, r: b.r }); }
  // √q de un racional q ≥ 0.
  function raiz(q) { return q.n <= 0 ? null : ex(1, q.d, q.n * q.d); }
  function num(x) { return x.n / x.d * Math.sqrt(x.r); }
  function clave(x) { return x.n + '/' + x.d + 'r' + x.r; }
  // Un lado, para las claves: 5, 4r3 (4√3), r2 (√2).
  function lado(x) { return (x.r > 1 && x.n === 1 ? '' : String(x.n)) + (x.r > 1 ? 'r' + x.r : ''); }
  function claveTri(T) { return 'tri:' + lado(T.CO) + ',' + lado(T.CA) + ',' + lado(T.H); }
  // Un número que se puede escribir y creer como resultado: coeficientes chicos.
  function creible(x) { return !!x && x.n > 0 && x.d <= 12 && x.n <= 240 && x.r <= 400; }

  /* ---------- Azar ---------- */
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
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

  /* ---------- Escritura ---------- */
  function apilada(arriba, abajo) {
    return '<span class="fr"><span class="fr__n">' + arriba + '</span><span class="fr__d">' + abajo + '</span></span>';
  }
  // El número arriba, sin el denominador: «4√3», «√2», «5».
  function arriba(x) { var a = Math.abs(x.n); return x.r === 1 ? String(a) : (a === 1 ? '' : a) + '√' + x.r; }
  // (n/d)·√r como se escribe en el pizarrón: «4√3», «√3» sobre «2», «5» sobre «2».
  function exacto(x) { return (x.n < 0 ? MIN : '') + (x.d === 1 ? arriba(x) : apilada(arriba(x), x.d)); }
  function conUnidad(x, u) { return exacto(x) + NB + u; }
  function inv(fn) { return fn + '<sup>' + MIN + '1</sup>'; }

  /* ---------- Respuestas: { k: clave para comparar, h: lo que se ve } ---------- */
  function valor(x) { return { k: 'x:' + clave(x), h: exacto(x) }; }
  function medida(x, u) { return { k: 'x:' + clave(x), h: conUnidad(x, u) }; }
  // Los ángulos se comparan por lo que miden: tan⁻¹(1) y 45° son el mismo.
  function claveGrados(g) { return 'g:' + Math.round(g * 1e4) / 1e4; }
  function notable(g) { return { k: claveGrados(g), h: g + '°' }; }
  function arcoTan(x) { return { k: claveGrados(Math.atan(num(x)) / GRADO), h: inv('tan') + '(' + exacto(x) + ')' }; }
  function arcoSen(x) { return num(x) < 1 ? { k: claveGrados(Math.asin(num(x)) / GRADO), h: inv('sen') + '(' + exacto(x) + ')' } : null; }
  var NINGUNO = { k: 'ninguno', h: 'Ninguno' };

  /* ---------- Las razones y los ángulos notables ---------- */
  var RAZONES = ['sen', 'cos', 'tan', 'csc', 'sec', 'cot'];
  var DEF = { sen: ['CO', 'H'], cos: ['CA', 'H'], tan: ['CO', 'CA'], csc: ['H', 'CO'], sec: ['H', 'CA'], cot: ['CA', 'CO'] };
  var RECIPROCA = { sen: 'csc', cos: 'sec', tan: 'cot', csc: 'sen', sec: 'cos', cot: 'tan' };
  var CAMBIA = { sen: 'cos', cos: 'sen', tan: 'cot', cot: 'tan', csc: 'sec', sec: 'csc' };   // el opuesto por el adyacente
  var NOMBRE = { sen: 'el seno', cos: 'el coseno', tan: 'la tangente', csc: 'la cosecante', sec: 'la secante', cot: 'la cotangente' };
  var VAL = {
    sen: { 30: ex(1, 2), 45: ex(1, 2, 2), 60: ex(1, 2, 3) },
    cos: { 30: ex(1, 2, 3), 45: ex(1, 2, 2), 60: ex(1, 2) },
    tan: { 30: ex(1, 3, 3), 45: ex(1), 60: ex(1, 1, 3) },
    csc: {}, sec: {}, cot: {}
  };
  [30, 45, 60].forEach(function (g) {
    VAL.csc[g] = entre(UNO, VAL.sen[g]);
    VAL.sec[g] = entre(UNO, VAL.cos[g]);
    VAL.cot[g] = entre(UNO, VAL.tan[g]);
  });
  // Los lados, desde cada ángulo: medio triángulo equilátero de lado 2 y medio cuadrado de lado 1.
  var UNITARIO = {
    30: { CO: ex(1), CA: ex(1, 1, 3), H: ex(2) },
    45: { CO: ex(1), CA: ex(1), H: ex(1, 1, 2) },
    60: { CO: ex(1, 1, 3), CA: ex(1), H: ex(2) }
  };
  function cociente(T, f) { return entre(T[DEF[f][0]], T[DEF[f][1]]); }
  function esa(f) { return (NOMBRE[f].indexOf('el ') === 0 ? 'Ése es ' : 'Ésa es ') + NOMBRE[f]; }
  // x ÷ v, como en el pizarrón: «6 ÷ √3 = 6/√3 = 6√3/3 = 2√3»; «14 ÷ ½ = 14 · 2 = 28».
  function division(x, v) {
    var res = entre(x, v);
    if (v.r === 1) return exacto(x) + ' ÷ ' + exacto(v) + ' = ' + exacto(x) + ' · ' + exacto(ex(v.d, v.n)) + ' = ' + exacto(res);
    var arribaX = por(x, ex(v.d)), abajo = ex(v.n, 1, v.r);
    return exacto(x) + ' ÷ ' + exacto(v) + ' = ' + apilada(arriba(arribaX), arriba(abajo)) + ' = ' +
      apilada(arriba(por(arribaX, ex(1, 1, v.r))), v.n * v.r) + ' = ' + exacto(res);
  }
  // «tan θ = CO/CA = 6/8 = 3/4»: la razón, con los lados, hasta su valor.
  function cuenta(T, f, letra) {
    var p = T[DEF[f][0]], q = T[DEF[f][1]], medio = clave(q) === clave(UNO) ? exacto(p) : apilada(exacto(p), exacto(q)), fin = exacto(cociente(T, f));
    return f + ' ' + letra + ' = ' + apilada(DEF[f][0], DEF[f][1]) + ' = ' + medio + (fin === medio ? '' : ' = ' + fin);
  }
  // El último resultado de una cuenta, en negritas: «… = <b>3/4</b>».
  function resalta(s) { var i = s.lastIndexOf(' = '); return i < 0 ? s : s.slice(0, i + 3) + '<b>' + s.slice(i + 3) + '</b>'; }
  // «sen 60° = CO/H = √3/2», con los lados de su triángulo.
  function explicaCuenta(f, g) {
    return (g === 45 ? 'En medio cuadrado, desde 45°' : 'En medio triángulo equilátero, desde ' + g + '°') + ': ' + cuenta(UNITARIO[g], f, g + '°');
  }
  function explica(f, g) { return explicaCuenta(f, g) + '.'; }

  /* ---------- Lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: los ejemplos resueltos de matematicas/razones-trigonometricas.html: la escena, las
     reglas, la trampa y los dos ejemplos. No entra la tabla de los ángulos notables (sen 30° = ½, …):
     es la referencia que la práctica repasa, no un ejercicio resuelto. EN_LA_TAREA: las claves de la
     tarea del cuaderno (examenes-pdf/tarea-razones-trigonometricas.html), sacadas de sus datos; se
     llena cuando la tarea exista.
     Cómo se arma cada clave (las dos listas usan las mismas):
       'tri:CO,CA,H'   un triángulo rectángulo con sus lados medidos desde el ángulo de la pregunta
                       (θ, α o β; en un problema, el ángulo de elevación, de depresión, de la rampa o de
                       la escalera con el piso). Un lado con raíz se escribe 4r3 (4√3) o r2 (√2). La usan
                       rt-razones, rt-resolver y rt-problemas: se descarta cualquier pregunta sobre ese
                       triángulo. En la del tercer lado, sin ángulo, se prueban los dos órdenes de los
                       catetos: 'tri:5,12,13' también descarta catetos 12 y 5.
       'mul:a,f,g'     a · f(g°) en rt-notables, como «8 sen 60°» → 'mul:8,sen,60'.
       'div:a,f,g'     a ÷ f(g°), como «6 ÷ cos 30°» → 'div:6,cos,30'.
       'cuad:a,f,g'    a · f²(g°), como «4 sen²60°» → 'cuad:4,sen,60'.
       'rac:k,m,r'     racionalizar k/(m√r), como 6/(2√3) → 'rac:6,2,3'.
       'ang:f,v'       el ángulo agudo con f(θ) = v, con v como la clave de un número: n/d r r, como
                       sen θ = √3/2 → 'ang:sen,1/2r3'.
       'val:f,g'       el valor de f(g°), como «tan 30°» → 'val:tan,30'. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    'tri:3,4,5', 'tri:6,8,10', 'tri:9,12,15',       // la escena y las reglas: 3, 4 y 5 crece por 2 y por 3
    'tri:4,3,5',                                    // «desde el otro ángulo», α: sen α = 4/5 = cos θ
    'tri:5,5r3,10', 'tri:5r2,5r2,10', 'tri:5r3,5,10',   // la escena: H = 10 con 30°, 45° y 60°
    'tri:1,r3,2', 'tri:r3,1,2', 'tri:1,1,r2',       // los triángulos notables y la trampa del otro ángulo
    'tri:4r3,4,8', 'mul:8,cos,60', 'mul:8,sen,60',  // resolver: H = 8 y θ = 60°
    'tri:5,12,13',                                  // resolver: catetos 5 y 12, θ = tan⁻¹(5/12)
    'mul:2,sen,30',                                 // la trampa: 2 sen 30° no es sen 60°
    'rac:1,1,2', 'rac:1,1,3',                       // racionalizar 1/√2 y 1/√3
    'tri:8,15,17',                                  // ejemplo 1: sen θ = 8/17
    'tri:12r3,12,24', 'mul:12,tan,60'               // ejemplo 2: el edificio a 12 m con 60°
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-razones-trigonometricas.html), 91 claves
    'tri:33,44,55', 'tri:44,33,55', 'tri:36,77,85', 'tri:77,36,85', 'tri:55,48,73', 'tri:48,55,73',
    'tri:60,32,68', 'tri:32,60,68', 'tri:48,14,50', 'tri:42,40,58', 'tri:70,24,74', 'tri:63,16,65',
    'tri:39,80,89', 'tri:6r2,17,19', 'tri:23,10r2,27', 'tri:11,5r3,14', 'tri:8r3,13,19', 'tri:40,9,41',
    'tri:60,11,61', 'tri:45,28,53', 'tri:33,56,65', 'tri:84,13,85', 'tri:2r2,1,3', 'tri:4r3,1,7',
    'tri:7,4r2,9', 'tri:11,4r3,13', 'tri:3r3,13,14', 'tri:6r2,7,11', 'tri:1,12r2,17', 'tri:9,9r3,18',
    'tri:7r3,7,14', 'tri:3r2,3r2,6', 'tri:11,11,11r2', 'tri:13r3,13,26', 'tri:31,31r3,62', 'tri:9,9,9r2',
    'tri:35r3,35,70', 'tri:33,33r3,66', 'tri:r3,3,2r3', 'tri:32r2,32r2,64', 'tri:63,21r3,42r3',
    'tri:36r3,36,72', 'tri:20,21,29', 'tri:12,35,37', 'tri:8r2,31,33', 'tri:23,7r3,26', 'tri:5r3,37,38',
    'tri:72,21,75', 'tri:65,72,97', 'tri:18,80,82', 'tri:80,18,82', 'tri:32r3,32,64', 'tri:45,45r3,90',
    'tri:50r3,50,100', 'tri:80,80r3,160', 'tri:28,96,100', 'tri:4,4,4r2', 'mul:9,cos,60', 'mul:7,sen,45',
    'mul:20,tan,30', 'div:25,cos,60', 'div:5,sen,60', 'div:45,cos,45', 'div:5,tan,60', 'cuad:10,cos,45',
    'cuad:9,tan,60', 'rac:3,1,3', 'rac:2,1,2', 'rac:4,1,3', 'rac:25,1,2', 'rac:27,1,3', 'rac:26,1,2',
    'rac:30,1,3', 'rac:35,1,3', 'rac:28,1,2', 'rac:36,1,3', 'rac:45,1,3', 'rac:50,1,2', 'rac:1,4,2',
    'rac:3,5,3', 'rac:6,5,3', 'rac:9,4,3', 'rac:1,3,3', 'rac:5,6,2', 'rac:27,2,3', 'rac:10,7,2',
    'rac:33,1,3', 'ang:cos,1/2r3', 'ang:tan,1/1r3', 'ang:csc,1/1r2', 'ang:sen,3/2r1'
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

  // Reintenta hasta tener cuatro opciones y un ejercicio que no esté resuelto en la lección ni en la tarea.
  function sinRepetir(arma) {
    return function (nivel) {
      nivel = nivel || 1;
      var e = null;
      for (var i = 0; i < 400; i++) {
        e = arma(nivel);
        if (e && !e.meta.datos.claves.some(function (k) { return EN_LA_LECCION[k] || EN_LA_TAREA[k]; })) return e;
      }
      return e;
    };
  }

  /* ================= rt-razones ================= */
  // Catetos, hipotenusa, el factor más grande y el más grande cuando hay que usar Pitágoras: así la
  // hipotenusa no pasa de 30 y los cuadrados se hacen de cabeza. 7-24-25 sólo va con los tres lados dados.
  var TERNAS = [[3, 4, 5, 6, 6], [5, 12, 13, 4, 2], [8, 15, 17, 3, 1], [7, 24, 25, 2, 0]];
  function terna(pitagoras) {
    var t;
    do { t = azar(TERNAS); } while (pitagoras && !t[4]);
    var k = rint(1, pitagoras ? t[4] : t[3]), primero = coin();
    return { a: ex((primero ? t[0] : t[1]) * k), b: ex((primero ? t[1] : t[0]) * k), h: ex(t[2] * k) };
  }

  function armaRazones(nivel) {
    var tipo = nivel === 1 ? 'nombrados' : nivel === 2 ? 'lados' : azar(['falta', 'falta', 'equilatero']);
    var letra = nivel === 1 ? 'θ' : azar(['θ', 'θ', 'α', 'β']);
    var a, b, h;                                     // a: el cateto que se nombra; b: el otro
    if (tipo === 'equilatero') {
      var m = rint(1, 8), chico = coin();
      a = chico ? ex(m) : ex(m, 1, 3); b = chico ? ex(m, 1, 3) : ex(m); h = ex(2 * m);
    } else {
      var tr = terna(tipo === 'falta');
      a = tr.a; b = tr.b; h = tr.h;
    }
    var enfrente = coin(nivel === 1 ? 1 : 0.6);      // ¿el ángulo está enfrente del cateto a o junto a él?
    var T = enfrente ? { CO: a, CA: b, H: h } : { CO: b, CA: a, H: h };
    var falta = null, f;
    if (tipo === 'falta') {
      falta = azar(['H', 'cateto']);
      // Que la razón use el lado que falta: si no, Pitágoras no hace falta.
      f = azar(falta === 'H' ? ['sen', 'cos', 'csc', 'sec'] : enfrente ? ['cos', 'tan', 'sec', 'cot'] : ['sen', 'tan', 'csc', 'cot']);
    } else f = azar(nivel === 1 ? ['sen', 'cos', 'tan'] : RAZONES);

    var donde = (enfrente ? 'el ángulo opuesto al cateto de ' : 'el ángulo que está junto al cateto de ') + exacto(a);
    var pide = '¿cuánto vale ' + f + ' ' + letra + '?';
    var enunciado;
    if (tipo === 'nombrados') {
      // Los tres lados, en cualquier orden: se reconocen por su nombre, no por su lugar.
      var partes = barajar([['CO', T.CO], ['CA', T.CA], ['H', T.H]]).map(function (p) { return p[0] + ' = ' + exacto(p[1]); });
      enunciado = 'Desde θ: ' + partes[0] + ', ' + partes[1] + ' y ' + partes[2] + '. ¿Cuánto vale ' + f + ' θ?';
    } else if (falta === 'H') {
      enunciado = 'Los catetos de un triángulo rectángulo miden ' + exacto(a) + ' y ' + exacto(b) + '. Si ' + letra + ' es ' + donde + ', ' + pide;
    } else if (falta === 'cateto') {
      enunciado = 'La hipotenusa de un triángulo rectángulo mide ' + exacto(h) + ' y uno de sus catetos, ' + exacto(a) + '. Si ' +
        letra + ' es ' + (enfrente ? 'el ángulo opuesto a ese cateto' : 'el ángulo que está junto a ese cateto') + ', ' + pide;
    } else {
      enunciado = 'Un triángulo rectángulo tiene catetos de ' + exacto(a) + ' y ' + exacto(b) + ' y una hipotenusa de ' + exacto(h) +
        '. Si ' + letra + ' es ' + donde + ', ' + pide;
    }
    var correcta = valor(cociente(T, f));
    var lee = 'Desde ' + letra + ': CO = ' + exacto(T.CO) + ', CA = ' + exacto(T.CA) + ' y H = ' + exacto(T.H) + '.';
    var pasoPit = null;
    function errDe(g) {
      var motivo;
      if (g === RECIPROCA[f]) motivo = 'Está volteada: ' + esa(g).charAt(0).toLowerCase() + esa(g).slice(1) + ', ' + apilada(DEF[g][0], DEF[g][1]) + '.';
      else if (g === CAMBIA[f]) motivo = 'Cambiaste el opuesto por el adyacente: desde ' + letra + ', el opuesto es el cateto de enfrente (' +
        exacto(T.CO) + ') y el adyacente, el que lo toca (' + exacto(T.CA) + ').';
      else motivo = esa(g) + ', ' + apilada(DEF[g][0], DEF[g][1]) + '.';
      return motivo + ' ' + cuenta(T, f, letra) + '.';
    }
    var fijas = [], otras = [];
    if (falta === 'H') {
      var h2 = suma(cuad(a), cuad(b));
      pasoPit = 'Falta la hipotenusa: H = √(' + exacto(cuad(a)) + ' + ' + exacto(cuad(b)) + ') = √' + exacto(h2) + ' = ' + exacto(h) + '.';
      var Hmal = suma(a, b), Tm = { CO: T.CO, CA: T.CA, H: Hmal };
      fijas.push({ val: valor(cociente(Tm, f)), err: 'La hipotenusa no es la suma de los catetos. ' + pasoPit + ' ' + cuenta(T, f, letra) + '.' });
    } else if (falta === 'cateto') {
      var c2 = resta(cuad(h), cuad(a));
      pasoPit = 'Falta el otro cateto: √(' + exacto(cuad(h)) + ' − ' + exacto(cuad(a)) + ') = √' + exacto(c2) + ' = ' + exacto(b) + '.';
      var cmal = resta(h, a), Tc = enfrente ? { CO: a, CA: cmal, H: h } : { CO: cmal, CA: a, H: h };
      if (cmal && cmal.n > 0) fijas.push({ val: valor(cociente(Tc, f)), err: 'El otro cateto no es la resta de los lados. ' + pasoPit + ' ' + cuenta(T, f, letra) + '.' });
    }
    fijas.push({ val: valor(cociente(T, CAMBIA[f])), err: errDe(CAMBIA[f]) });
    if (RECIPROCA[f] !== CAMBIA[f]) fijas.push({ val: valor(cociente(T, RECIPROCA[f])), err: errDe(RECIPROCA[f]) });
    RAZONES.forEach(function (g) {
      if (g !== f && g !== CAMBIA[f] && g !== RECIPROCA[f]) otras.push({ val: valor(cociente(T, g)), err: errDe(g) });
    });
    if (falta === 'H' || falta === 'cateto') {           // con Pitágoras: la suma o la resta va primero
      var pit = fijas.shift();
      fijas = barajar(fijas).slice(0, 1);
      fijas.unshift(pit);
    }
    return armar(enunciado, correcta, { fijas: fijas, otras: otras }, {
      tema: 'Las seis razones', ask: 'Calcula', texto: true,
      pasos: [pasoPit, lee, resalta(cuenta(T, f, letra)) + '.'],
      datos: { tipo: 'razones', subtipo: falta ? 'falta-' + falta : tipo, f: f, letra: letra,
        CO: num(T.CO), CA: num(T.CA), H: num(T.H), dados: (falta === 'H' ? [a, b] : falta === 'cateto' ? [h, a] : [a, b, h]).map(exacto),
        correcta: correcta.k, claves: [claveTri(T)] }
    });
  }

  /* ================= rt-notables ================= */
  function armaNotables(nivel) {
    var tipo = azar(nivel === 1 ? ['valor', 'valor', 'multiplo', 'multiplo', 'angulo', 'racionaliza']
      : nivel === 2 ? ['valor', 'multiplo', 'multiplo', 'angulo', 'racionaliza']
      : ['multiplo', 'division', 'angulo', 'racionaliza', 'cuadrado']);
    if (tipo === 'angulo') return armaAnguloNotable(nivel);
    if (tipo === 'racionaliza') return armaRacionaliza(nivel);
    if (tipo === 'cuadrado') return armaCuadrado();
    if (tipo === 'multiplo' || tipo === 'division') return armaMultiplo(nivel, tipo === 'division');
    var f = azar(nivel === 1 ? ['sen', 'cos', 'tan'] : RAZONES), g = azar([30, 45, 60]), v = VAL[f][g];
    var fijas = [], otras = [], respaldo = [];
    if (g !== 45) fijas.push({ val: valor(VAL[f][90 - g]), err: 'Ése es ' + f + ' ' + (90 - g) + '°. ' + explica(f, g) });
    otras.push({ val: valor(VAL[RECIPROCA[f]][g]), err: 'Está volteado: ése es ' + RECIPROCA[f] + ' ' + g + '°. ' + explica(f, g) });
    if (v.d === 2 && v.r > 1) otras.push({ val: valor(ex(v.n, 1, v.r)), err: 'Falta el 2 de abajo. ' + explica(f, g) });
    RAZONES.forEach(function (f2) {
      [30, 45, 60].forEach(function (g2) {
        if (f2 === f && g2 === g) return;
        var c = { val: valor(VAL[f2][g2]), err: 'Ése es ' + f2 + ' ' + g2 + '°. ' + explica(f, g) };
        if (g2 === g && ['sen', 'cos', 'tan'].indexOf(f2) >= 0 && ['sen', 'cos', 'tan'].indexOf(f) >= 0) otras.push(c);
        else if (f2 === f) otras.push(c);
        else respaldo.push(c);
      });
    });
    return armar(f + ' ' + g + '°', valor(v), { fijas: fijas, otras: otras, respaldo: barajar(respaldo) }, {
      tema: 'Ángulos notables', ask: 'Calcula', pasos: [resalta(explicaCuenta(f, g)) + '.'],
      datos: { tipo: 'notables', subtipo: 'valor', f: f, g: g, correcta: valor(v).k, claves: ['val:' + f + ',' + g] }
    });
  }

  // a · f(g) o a ÷ f(g): el resultado, con coeficiente entero.
  function armaMultiplo(nivel, divide) {
    var f = azar(nivel === 1 ? ['sen', 'cos'] : ['sen', 'cos', 'tan']), g = azar([30, 45, 60]);
    if (f === 'tan' && g === 45) g = azar([30, 60]);
    var a = rint(2, 60), v = VAL[f][g], A = ex(a);
    var res = divide ? entre(A, v) : por(A, v);
    if (res.d !== 1 || res.n > 40) return null;
    var op = divide ? ' ÷ ' : ' ', enun = a + op + f + ' ' + g + '°';
    var fijas = [], otras = [];
    var cuentaV = f + ' ' + g + '° = ' + exacto(v);
    var cuentaR = resalta(divide ? division(A, v) : a + ' · ' + exacto(v) + ' = ' + exacto(res));
    function otra(x) { return divide ? entre(A, x) : por(A, x); }
    if (g !== 45) fijas.push({ x: otra(VAL[f][90 - g]), val: valor(otra(VAL[f][90 - g])), err: 'Usaste ' + f + ' ' + (90 - g) + '° = ' + exacto(VAL[f][90 - g]) + '. Aquí ' + cuentaV + ': ' + cuentaR.replace(/<\/?b>/g, '') + '.' });
    otras.push({ x: divide ? por(A, v) : entre(A, v), val: valor(divide ? por(A, v) : entre(A, v)), err: (divide ? 'Multiplicaste' : 'Dividiste') + ' en lugar de ' + (divide ? 'dividir' : 'multiplicar') + ': ' + cuentaR.replace(/<\/?b>/g, '') + '.' });
    if (v.d === 2 && v.r > 1) otras.push({ x: otra(ex(v.n, 1, v.r)), val: valor(otra(ex(v.n, 1, v.r))), err: 'Falta el 2 de abajo: ' + cuentaV + '. ' + cuentaR.replace(/<\/?b>/g, '') + '.' });
    if (v.d === 2 && v.r === 1) otras.push({ x: otra(UNO), val: valor(otra(UNO)), err: f + ' ' + g + '° vale ' + exacto(v) + ', no 1: ' + cuentaR.replace(/<\/?b>/g, '') + '.' });
    if (!divide && a === 2 && g === 30) fijas.unshift({ x: VAL[f][60], val: valor(VAL[f][60]), err: '2 ' + f + ' 30° no es ' + f + ' 60°: la razón no es proporcional al ángulo. 2 · ' + exacto(v) + ' = ' + exacto(res) + '.' });
    [30, 45, 60].forEach(function (g2) {           // otro renglón de la tabla
      if (g2 === g || g2 === 90 - g) return;
      otras.push({ x: otra(VAL[f][g2]), val: valor(otra(VAL[f][g2])), err: 'Usaste ' + f + ' ' + g2 + '° = ' + exacto(VAL[f][g2]) + '. Aquí ' + cuentaV + ': ' + cuentaR.replace(/<\/?b>/g, '') + '.' });
    });
    var otraF = { sen: 'cos', cos: 'sen', tan: 'sen' }[f];
    otras.push({ x: otra(VAL[otraF][g]), val: valor(otra(VAL[otraF][g])), err: 'Usaste ' + otraF + ' ' + g + '° = ' + exacto(VAL[otraF][g]) + '. Aquí ' + cuentaV + ': ' + cuentaR.replace(/<\/?b>/g, '') + '.' });
    var paso2 = divide ? 'Dividir entre una fracción es multiplicar por ella volteada; si abajo queda una raíz, se racionaliza: ' + cuentaR + '.' : cuentaR + '.';
    function sirve(c) { return creible(c.x); }
    fijas = fijas.filter(sirve); otras = otras.filter(sirve);
    return armar(enun, valor(res), { fijas: fijas, otras: otras }, {
      tema: 'Ángulos notables', ask: 'Calcula', pasos: [cuentaV + '.', paso2],
      datos: { tipo: 'notables', subtipo: divide ? 'division' : 'multiplo', f: f, g: g, a: a, correcta: valor(res).k,
        claves: [(divide ? 'div:' : 'mul:') + a + ',' + f + ',' + g] }
    });
  }

  // El ángulo agudo con una razón dada; si el seno o el coseno pasan de 1, ninguno.
  var MAYORES = [ex(2), ex(1, 1, 2), ex(1, 1, 3), ex(3, 2), ex(4, 3), ex(5, 4), ex(2, 3, 3), ex(5, 3)];
  function armaAnguloNotable(nivel) {
    var imposible = coin(0.2), f, v, g = null;
    if (imposible) { f = azar(['sen', 'cos']); v = azar(MAYORES); }
    else { f = azar(nivel < 3 ? ['sen', 'cos', 'tan'] : RAZONES); g = azar([30, 45, 60]); v = VAL[f][g]; }
    var enun = f + ' θ = ' + exacto(v);
    var pasos, correcta, otras = [];
    if (!imposible) {
      correcta = notable(g);
      [30, 45, 60].forEach(function (g2) {
        if (g2 === g) return;
        otras.push({ val: notable(g2), err: f + ' ' + g2 + '° = ' + exacto(VAL[f][g2]) + ', no ' + exacto(v) + '. ' + explica(f, g) });
      });
      var pasa = num(v) > 1;
      otras.push({ val: NINGUNO, err: pasa
        ? (f === 'tan' || f === 'cot' ? NOMBRE[f].replace(/^la /, 'La ') + ' sí puede pasar de 1: divide un cateto entre el otro. ' : 'Sí puede pasar de 1: ' + f + ' tiene la hipotenusa arriba. ') + explica(f, g)
        : 'Sí hay: ' + exacto(v) + ' está en la tabla. ' + explica(f, g) });
      pasos = ['Busca ' + exacto(v) + ' en la tabla de ' + f + '. ' + explica(f, g), 'θ = <b>' + g + '°</b>.'];
    } else {
      correcta = NINGUNO;
      [30, 45, 60].forEach(function (g2) {
        var igual = null;
        RAZONES.forEach(function (f2) { if (!igual && clave(VAL[f2][g2]) === clave(v)) igual = f2; });
        otras.push({ val: notable(g2), err: f + ' ' + g2 + '° = ' + exacto(VAL[f][g2]) + '.' + (igual ? ' ' + exacto(v) + ' es ' + igual + ' ' + g2 + '°, no ' + f + '.' : '') +
          ' ' + NOMBRE[f].replace(/^el /, 'El ') + ' nunca pasa de 1: divide un cateto entre la hipotenusa, el lado mayor.' });
      });
      pasos = [exacto(v) + ' es mayor que 1. ' + NOMBRE[f].replace(/^el /, 'El ') + ' divide un cateto entre la hipotenusa, el lado mayor: nunca pasa de 1.', '<b>Ningún ángulo</b> cumple ' + enun + '.'];
    }
    return armar(enun, correcta, { otras: otras }, {
      tema: 'Ángulos notables', ask: 'Ángulo agudo θ que cumple', pasos: pasos,
      datos: { tipo: 'notables', subtipo: 'angulo', f: f, v: num(v), g: g, correcta: correcta.k, claves: ['ang:' + f + ',' + clave(v)] }
    });
  }

  // Racionalizar k/(m√r): multiplicar arriba y abajo por √r.
  function armaRacionaliza(nivel) {
    var r = azar([2, 3]), m = nivel < 3 ? 1 : azar([1, 1, 2, 3]), k = rint(1, 24);
    var res = ex(k, m * r, r);
    if (res.d > 6 || res.n > 24) return null;
    var abajo = (m > 1 ? m : '') + '√' + r, enun = apilada(k, abajo);
    var por2 = apilada(k + '√' + r, (m > 1 ? m : '') + '√' + r + ' · √' + r);
    var paso = 'Multiplica arriba y abajo por √' + r + ': ' + por2 + ' = ' + apilada(k + '√' + r, m * r) + ' = <b>' + exacto(res) + '</b>.';
    var limpio = paso.replace(/<\/?b>/g, '');
    var otras = [
      { val: valor(ex(k, m, r)), err: 'La raíz no sube sola: también se multiplica abajo, y ' + abajo + ' · √' + r + ' = ' + (m * r) + '. ' + limpio },
      { val: valor(ex(k, m * r * r, r)), err: '√' + r + ' · √' + r + ' = ' + r + ', no ' + (r * r) + '. ' + limpio },
      { val: valor(ex(k, m * r)), err: 'Arriba también queda √' + r + '. ' + limpio }
    ];
    return armar(enun, valor(res), { otras: otras }, {
      tema: 'Ángulos notables', ask: 'Racionaliza', pasos: [paso, 'Es multiplicar por ' + apilada('√' + r, '√' + r) + ' = 1: el valor no cambia.'],
      datos: { tipo: 'notables', subtipo: 'racionaliza', k: k, m: m, r: r, correcta: valor(res).k, claves: ['rac:' + k + ',' + m + ',' + r] }
    });
  }

  // a · f²(g): el cuadrado de una razón notable.
  function armaCuadrado() {
    var f = azar(['sen', 'cos', 'tan']), g = azar([30, 45, 60]);
    if (f === 'tan' && g === 45) g = azar([30, 60]);
    var a = azar([1, 2, 3, 4, 6, 8, 12]), v = VAL[f][g], A = ex(a);
    var res = por(A, cuad(v));
    if (res.d > 4) return null;
    var enun = (a > 1 ? a + ' ' : '') + f + '<sup>2</sup> ' + g + '°';
    var cuenta2 = (a > 1 ? a + ' · ' : '') + '(' + exacto(v) + ')² = ' + (a > 1 ? a + ' · ' : '') + exacto(cuad(v)) + ' = ' + exacto(res);
    var otras = [
      { val: valor(por(A, v)), err: 'Falta elevar al cuadrado: ' + f + '<sup>2</sup> ' + g + '° es (' + f + ' ' + g + '°)². ' + cuenta2 + '.' },
      { val: valor(por(A, ex(v.n * v.n * v.r, v.d))), err: 'Se eleva arriba y abajo: ' + cuenta2 + '.' },
      { val: valor(por(A, ex(v.n, v.d * v.d, v.r))), err: 'Se eleva arriba y abajo: ' + cuenta2 + '.' }
    ];
    var respaldo = [{ val: valor(por(A, por(ex(2), v))), err: 'Elevar al cuadrado es multiplicar por sí mismo, no por 2: ' + cuenta2 + '.' }];
    if (g !== 45) respaldo.unshift({ val: valor(por(A, cuad(VAL[f][90 - g]))), err: 'Usaste ' + f + ' ' + (90 - g) + '°. Aquí ' + f + ' ' + g + '° = ' + exacto(v) + ': ' + cuenta2 + '.' });
    return armar(enun, valor(res), { otras: otras, respaldo: respaldo }, {
      tema: 'Ángulos notables', ask: 'Calcula',
      pasos: [f + '<sup>2</sup> ' + g + '° quiere decir (' + f + ' ' + g + '°)², y ' + f + ' ' + g + '° = ' + exacto(v) + '.', resalta(cuenta2) + '.'],
      datos: { tipo: 'notables', subtipo: 'cuadrado', f: f, g: g, a: a, correcta: valor(res).k, claves: ['cuad:' + a + ',' + f + ',' + g] }
    });
  }

  /* ================= rt-resolver ================= */
  var NOMBRE_LADO = { H: 'la hipotenusa', CO: 'el cateto opuesto a θ', CA: 'el cateto adyacente a θ' };
  // Un lado a partir de otro: con qué razón y si se multiplica o se divide.
  var REL = {
    'H>CO': { fn: 'sen', por: true }, 'H>CA': { fn: 'cos', por: true }, 'CA>CO': { fn: 'tan', por: true },
    'CO>CA': { fn: 'tan', por: false }, 'CA>H': { fn: 'cos', por: false }, 'CO>H': { fn: 'sen', por: false }
  };
  function reglaDe(dado, pide) {
    var r = REL[dado + '>' + pide], d = DEF[r.fn];
    return r.fn + ' θ = ' + apilada(d[0], d[1]) + ', así que ' + pide + ' = ' + dado + (r.por ? ' · ' : ' ÷ ') + r.fn + ' θ';
  }
  // Un triángulo con θ notable a partir de uno de sus lados.
  function trianguloDe(g, dado, x) {
    var s = VAL.sen[g], c = VAL.cos[g], t = VAL.tan[g];
    if (dado === 'H') return { H: x, CO: por(x, s), CA: por(x, c) };
    if (dado === 'CA') return { CA: x, CO: por(x, t), H: entre(x, c) };
    return { CO: x, CA: entre(x, t), H: entre(x, s) };
  }
  function lados3(T) { return [T.CO, T.CA, T.H].every(function (x) { return x.d === 1 && x.n > 0 && x.n <= 60; }); }

  function armaResolver(nivel) {
    var tipo = azar(nivel === 1 ? ['lado', 'lado', 'tercero'] : nivel === 2 ? ['lado', 'lado', 'tercero', 'angulo'] : ['lado', 'lado', 'tercero', 'angulo', 'angulo']);
    if (tipo === 'tercero') return armaTercero(nivel);
    if (tipo === 'angulo') return armaAnguloLados(nivel);
    var g = azar([30, 45, 60]);
    var par = azar(nivel === 1 ? [['H', 'CO'], ['H', 'CA']]
      : nivel === 2 ? [['H', 'CO'], ['H', 'CA'], ['CA', 'CO'], ['CO', 'CA']]
      : [['H', 'CO'], ['H', 'CA'], ['CA', 'CO'], ['CO', 'CA'], ['CA', 'H'], ['CO', 'H']]);
    var dado = par[0], pide = par[1], u = azar(['cm', 'm']);
    var x = null, T = null;
    for (var intento = 0; intento < 60 && !T; intento++) {     // otro dato hasta que los tres lados salgan limpios
      x = nivel === 3 && coin(0.35) ? ex(rint(1, 12), 1, azar([2, 3])) : ex(rint(2, 60));
      T = trianguloDe(g, dado, x);
      if (!lados3(T)) T = null;
    }
    if (!T) return null;
    var rel = REL[dado + '>' + pide], v = VAL[rel.fn][g], res = T[pide];
    var enun = 'En un triángulo rectángulo, θ = ' + g + '° y ' + NOMBRE_LADO[dado] + ' mide ' + conUnidad(x, u) + '. ¿Cuánto mide ' + NOMBRE_LADO[pide] + '?';
    var regla = reglaDe(dado, pide) + '.';
    var cuentaR = pide + ' = ' + (rel.por ? exacto(x) + ' · ' + exacto(v) + ' = ' + exacto(res) : division(x, v)) + NB + u;
    function con(fn, multiplica) { var w = VAL[fn][g]; return multiplica ? por(x, w) : entre(x, w); }
    var fijas = [], otras = [];
    fijas.push({ val: medida(con(rel.fn, !rel.por), u), err: 'Despejaste al revés: ' + regla + ' ' + cuentaR + '.' });
    ['sen', 'cos', 'tan'].forEach(function (fn) {
      if (fn === rel.fn) return;
      var w = con(fn, rel.por);
      if (creible(w)) otras.push({ val: medida(w, u), err: 'Usaste ' + NOMBRE[fn] + '. ' + regla + ' ' + cuentaR + '.' });
    });
    if (v.d === 2 && v.r > 1) otras.push({ val: medida(rel.por ? por(x, ex(v.n, 1, v.r)) : entre(x, ex(v.n, 1, v.r)), u), err: rel.fn + ' ' + g + '° es ' + exacto(v) + ': falta el 2 de abajo. ' + cuentaR + '.' });
    var respaldo = [];
    [30, 45, 60].forEach(function (g2) {           // otro renglón de la tabla
      if (g2 === g) return;
      var w = VAL[rel.fn][g2], y = rel.por ? por(x, w) : entre(x, w);
      if (creible(y)) respaldo.push({ val: medida(y, u), err: 'Usaste ' + rel.fn + ' ' + g2 + '° = ' + exacto(w) + '. Aquí ' + rel.fn + ' ' + g + '° = ' + exacto(v) + ': ' + cuentaR + '.' });
    });
    return armar(enun, medida(res, u), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Resolver el triángulo', ask: 'Calcula', texto: true,
      pasos: ['Tienes ' + NOMBRE_LADO[dado].replace(' a θ', '') + ' (' + dado + ') y buscas ' + NOMBRE_LADO[pide].replace(' a θ', '') + ' (' + pide + '). ' + regla,
        rel.fn + ' ' + g + '° = ' + exacto(v) + '.', resalta(cuentaR) + '.'],
      datos: { tipo: 'resolver', subtipo: 'lado', g: g, dado: dado, pide: pide, x: num(x), dadoTexto: exacto(x), u: u,
        correcta: medida(res, u).k, claves: [claveTri(T)] }
    });
  }

  // El tercer lado con Pitágoras.
  function armaTercero(nivel) {
    var a, b, h;
    if (nivel === 1 || coin(0.7)) {
      var tr = terna(true);
      a = tr.a; b = tr.b; h = tr.h;
    } else if (coin()) {
      var m = rint(1, 9), chico = coin();
      a = chico ? ex(m) : ex(m, 1, 3); b = chico ? ex(m, 1, 3) : ex(m); h = ex(2 * m);
    } else {
      var n = rint(1, 9);
      a = ex(n); b = ex(n); h = ex(n, 1, 2);
    }
    var pideH = nivel === 1 ? coin(0.6) : coin(), u = azar(['cm', 'm']);
    var a2 = cuad(a), b2 = cuad(b), h2 = cuad(h);
    var enun, correcta, otras = [], respaldo = [], pasos;
    if (pideH) {
      enun = 'Los catetos de un triángulo rectángulo miden ' + conUnidad(a, u) + ' y ' + conUnidad(b, u) + '. ¿Cuánto mide la hipotenusa?';
      correcta = medida(h, u);
      var cuentaH = 'H = √(' + exacto(a2) + ' + ' + exacto(b2) + ') = √' + exacto(h2) + ' = ' + conUnidad(h, u);
      pasos = ['Pitágoras: H² = ' + exacto(a) + '² + ' + exacto(b) + '² = ' + exacto(a2) + ' + ' + exacto(b2) + ' = ' + exacto(h2) + '.', resalta(cuentaH) + '.'];
      var s = suma(a, b);
      if (s) otras.push({ val: medida(s, u), err: 'La hipotenusa no es la suma de los catetos: van al cuadrado. ' + cuentaH + '.' });
      otras.push({ val: medida(h2, u), err: 'Falta sacar la raíz: ' + exacto(h2) + ' es H². ' + cuentaH + '.' });
      var dif = resta(a2.n >= b2.n ? a2 : b2, a2.n >= b2.n ? b2 : a2);
      if (dif && dif.n > 0) otras.push({ val: medida(raiz(dif), u), err: 'Para la hipotenusa, los cuadrados se suman. ' + cuentaH + '.' });
      var sab = suma(a, b);
      if (sab) respaldo.push({ val: medida(raiz(sab), u), err: 'Primero cada cateto al cuadrado, luego la suma. ' + cuentaH + '.' });
    } else {
      enun = 'La hipotenusa de un triángulo rectángulo mide ' + conUnidad(h, u) + ' y uno de sus catetos, ' + conUnidad(a, u) + '. ¿Cuánto mide el otro cateto?';
      correcta = medida(b, u);
      var cuentaC = '√(' + exacto(h2) + ' − ' + exacto(a2) + ') = √' + exacto(b2) + ' = ' + conUnidad(b, u);
      pasos = ['Pitágoras, despejado: cateto² = H² − cateto² = ' + exacto(h2) + ' − ' + exacto(a2) + ' = ' + exacto(b2) + '.', 'El otro cateto: ' + resalta(cuentaC) + '.'];
      var r1 = resta(h, a);
      if (r1 && r1.n > 0) otras.push({ val: medida(r1, u), err: 'No se restan los lados: se restan sus cuadrados. ' + cuentaC + '.' });
      otras.push({ val: medida(b2, u), err: 'Falta sacar la raíz: ' + exacto(b2) + ' es el cateto al cuadrado. ' + cuentaC + '.' });
      otras.push({ val: medida(raiz(suma(h2, a2)), u), err: 'Para un cateto, los cuadrados se restan: la hipotenusa es la mayor. ' + cuentaC + '.' });
      var s2 = suma(h, a);
      if (s2) respaldo.push({ val: medida(s2, u), err: 'No se suman los lados: se restan sus cuadrados. ' + cuentaC + '.' });
    }
    var T1 = { CO: a, CA: b, H: h }, T2 = { CO: b, CA: a, H: h };
    return armar(enun, correcta, { otras: otras, respaldo: respaldo }, {
      tema: 'Resolver el triángulo', ask: 'Calcula', texto: true, pasos: pasos,
      datos: { tipo: 'resolver', subtipo: 'tercero', pideH: pideH, a: num(a), b: num(b), h: num(h), u: u,
        dados: (pideH ? [a, b] : [h, a]).map(exacto), correcta: correcta.k, claves: [claveTri(T1), claveTri(T2)] }
    });
  }

  // El ángulo a partir de dos lados: notable, o tan⁻¹ con los dos catetos.
  function armaAnguloLados(nivel) {
    var T, enun, correcta, otras = [], respaldo = [], pasos, datos;
    if (nivel === 3 && coin(0.45)) {
      var tr = terna(false);
      T = { CO: tr.a, CA: tr.b, H: tr.h };
      var q = entre(T.CO, T.CA), u = azar(['cm', 'm']);
      enun = 'Los catetos de un triángulo rectángulo miden ' + conUnidad(T.CO, u) + ' y ' + conUnidad(T.CA, u) + '. Si θ es el ángulo opuesto al de ' +
        conUnidad(T.CO, u) + ', ¿cuánto mide θ?';
      correcta = arcoTan(q);
      var base = 'tan θ = ' + apilada('CO', 'CA') + ' = ' + apilada(exacto(T.CO), exacto(T.CA)) + ' = ' + exacto(q) + ', que no está en la tabla: θ = ' + inv('tan') + '(' + exacto(q) + ').';
      otras.push({ val: arcoTan(entre(T.CA, T.CO)), err: 'Está volteada: la tangente es el opuesto entre el adyacente. ' + base });
      otras.push({ val: arcoTan(entre(T.CO, T.H)), err: 'La tangente divide los dos catetos; no lleva la hipotenusa (' + exacto(T.H) + '). ' + base });
      otras.push({ val: arcoTan(entre(T.CA, T.H)), err: 'Ésa usa el adyacente y la hipotenusa. ' + base });
      pasos = ['Con los dos catetos, la razón es la tangente: ' + base.replace(/θ = ([^=]*)\.$/, 'θ = <b>$1</b>.')];
      datos = { tipo: 'resolver', subtipo: 'angulo-tan', CO: num(T.CO), CA: num(T.CA), dados: [exacto(T.CO), exacto(T.CA)] };
    } else {
      var g = azar([30, 45, 60]), m = rint(1, 12), un = UNITARIO[g];
      T = { CO: por(ex(m), un.CO), CA: por(ex(m), un.CA), H: por(ex(m), un.H) };
      var par = azar([['CO', 'H'], ['CA', 'H'], ['CO', 'CA']]);
      var fn = par[1] === 'H' ? (par[0] === 'CO' ? 'sen' : 'cos') : 'tan';
      var v = VAL[fn][g];
      enun = 'En un triángulo rectángulo, ' + NOMBRE_LADO[par[0]] + ' mide ' + exacto(T[par[0]]) + ' y ' + NOMBRE_LADO[par[1]] + ', ' + exacto(T[par[1]]) + '. ¿Cuánto mide θ?';
      correcta = notable(g);
      var cuentaA = fn + ' θ = ' + apilada(par[0], par[1]) + ' = ' + apilada(exacto(T[par[0]]), exacto(T[par[1]])) +
        (exacto(v) === apilada(exacto(T[par[0]]), exacto(T[par[1]])) ? '' : ' = ' + exacto(v)) + ', así que θ = ' + g + '°.';
      if (g !== 45) otras.push({ val: notable(90 - g), err: (fn === 'tan' ? 'Volteaste la tangente: es el opuesto entre el adyacente. ' : 'Con ' + (par[0] === 'CO' ? 'el opuesto' : 'el adyacente') + ' y la hipotenusa va ' + NOMBRE[fn] + '. ') + cuentaA });
      [30, 45, 60].forEach(function (g2) { if (g2 !== g && g2 !== 90 - g) otras.push({ val: notable(g2), err: fn + ' ' + g2 + '° = ' + exacto(VAL[fn][g2]) + '. ' + cuentaA }); });
      if (fn !== 'tan') respaldo.push({ val: arcoTan(entre(T[par[0]], T[par[1]])), err: 'La tangente divide los dos catetos; con la hipotenusa va ' + NOMBRE[fn] + '. ' + cuentaA });
      else if (num(v) > 1) respaldo.push({ val: NINGUNO, err: 'La tangente sí puede pasar de 1. ' + cuentaA });
      else respaldo.push({ val: arcoSen(entre(T.CO, T.CA)), err: 'Con los dos catetos va la tangente, no el seno. ' + cuentaA });
      if (g === 45) respaldo.push({ val: NINGUNO, err: '1 está en la tabla. ' + cuentaA });
      respaldo = respaldo.filter(function (c) { return c.val; });
      pasos = ['Tienes ' + (par[0] === 'CO' ? 'el opuesto' : 'el adyacente') + ' y ' + (par[1] === 'H' ? 'la hipotenusa' : 'el adyacente') + ': la razón es ' + NOMBRE[fn] + '.',
        cuentaA.replace(/θ = (\d+)°\.$/, 'θ = <b>$1°</b>.')];
      datos = { tipo: 'resolver', subtipo: 'angulo', g: g, par: par, CO: num(T.CO), CA: num(T.CA), H: num(T.H), dados: [exacto(T[par[0]]), exacto(T[par[1]])] };
    }
    datos.correcta = correcta.k;
    datos.claves = [claveTri(T)];
    return armar(enun, correcta, { otras: otras, respaldo: respaldo }, {
      tema: 'Resolver el triángulo', ask: 'Calcula', texto: true, pasos: pasos, datos: datos
    });
  }

  /* ================= rt-problemas ================= */
  var ALTOS = [
    { que: 'un edificio', el: 'el edificio', punta: 'la orilla de su azotea', min: 3, max: 100 },
    { que: 'una torre', el: 'la torre', punta: 'su punta', min: 10, max: 120 },
    { que: 'un árbol', el: 'el árbol', punta: 'su copa', min: 2, max: 30 },
    { que: 'un poste', el: 'el poste', punta: 'su punta', min: 4, max: 12 }
  ];
  var MIRADORES = [
    { de: 'un faro', pie: 'del pie del faro', ve: 'un barco', abajo: 'en el barco', min: 10, max: 60 },
    { de: 'un acantilado', pie: 'del pie del acantilado', ve: 'una lancha', abajo: 'en la lancha', min: 10, max: 100 },
    { de: 'un edificio', pie: 'del pie del edificio', ve: 'un auto estacionado', abajo: 'en el auto', min: 6, max: 100 }
  ];
  function mayuscula(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function armaProblemas(nivel) {
    var tipo = azar(nivel === 1 ? ['altura', 'sombra', 'rampa', 'escalera']
      : nivel === 2 ? ['altura', 'distancia', 'depresion', 'sombra', 'rampa', 'escalera']
      : ['altura', 'distancia', 'depresion', 'rampa', 'escalera', 'mirada', 'escalera-angulo', 'rampa-angulo']);
    if (tipo === 'escalera-angulo' || tipo === 'rampa-angulo') return armaAnguloProblema(tipo);
    // Situaciones creíbles: una rampa sube a 30°; una escalera recargada, a 45° o 60° con el piso.
    var g = azar(tipo === 'rampa' ? [30] : tipo === 'escalera' ? [45, 60]
      : nivel === 1 && (tipo === 'altura' || tipo === 'sombra') ? [45, 60] : [30, 45, 60]);
    var dado = { altura: 'CA', mirada: 'CA', distancia: 'CO', depresion: 'CO', sombra: 'CA', rampa: 'H', escalera: 'H' }[tipo];
    var pide = { altura: 'CO', mirada: 'H', distancia: 'CA', depresion: 'CA', sombra: 'CO' }[tipo] || azar(['CO', 'CA']);
    // Cada cosa con una altura que se pueda creer: un poste no mide 40 m ni un faro 2 m.
    var c = tipo === 'sombra' ? azar(ALTOS.slice(1)) : (tipo === 'altura' || tipo === 'mirada' || tipo === 'distancia') ? azar(ALTOS) : null;
    var mir = tipo === 'depresion' ? azar(MIRADORES) : null, tope = c || mir;
    var x = null, T = null;
    for (var intento = 0; intento < 60 && !T; intento++) {     // otro dato hasta que los tres lados salgan limpios
      x = ex(rint(2, tipo === 'rampa' ? 20 : tipo === 'escalera' ? 12 : 40));
      T = trianguloDe(g, dado, x);
      if (!lados3(T)) T = null;
      else if (tope && (num(T.CO) < tope.min || num(T.CO) > tope.max)) T = null;
    }
    if (!T) return null;
    var enun;
    if (tipo === 'altura' || tipo === 'mirada') {
      enun = 'Desde un punto del suelo, a ' + conUnidad(x, 'm') + ' del pie de ' + c.que + ', ves ' + c.punta + ' con un ángulo de elevación de ' + g + '°. ' +
        (tipo === 'altura' ? '¿Cuánto mide ' + c.el + '?' : '¿Qué distancia hay de ti a ' + c.punta + '?');
    } else if (tipo === 'distancia') {
      enun = mayuscula(c.que) + ' mide ' + conUnidad(x, 'm') + '. ¿A qué distancia de su pie, sobre el suelo, ves ' + c.punta + ' con un ángulo de elevación de ' + g + '°?';
    } else if (tipo === 'depresion') {
      enun = 'Desde lo alto de ' + mir.de + ' de ' + conUnidad(x, 'm') + ' ves ' + mir.ve + ' con un ángulo de depresión de ' + g + '°. ¿A qué distancia ' + mir.pie + ' está?';
    } else if (tipo === 'sombra') {
      enun = 'Cuando los rayos del sol forman ' + g + '° con el suelo, ' + c.que + ' proyecta una sombra de ' + conUnidad(x, 'm') + '. ¿Cuánto mide ' + c.el + '?';
    } else if (tipo === 'rampa') {
      enun = 'Una rampa de ' + conUnidad(x, 'm') + ' de largo sube con una inclinación de ' + g + '°. ' + (pide === 'CO' ? '¿Qué altura alcanza?' : '¿Cuánto avanza en horizontal?');
    } else {
      enun = 'Una escalera de ' + conUnidad(x, 'm') + ' se recarga en una pared y forma ' + g + '° con el piso. ' + (pide === 'CO' ? '¿A qué altura de la pared llega?' : '¿A qué distancia de la pared queda su pie?');
    }
    var rel = REL[dado + '>' + pide], v = VAL[rel.fn][g], res = T[pide];
    var nombres = {
      altura: { CO: 'la altura', CA: 'la distancia en el suelo', H: 'tu mirada' },
      mirada: { CO: 'la altura', CA: 'la distancia en el suelo', H: 'tu mirada' },
      distancia: { CO: 'la altura', CA: 'la distancia en el suelo', H: 'la mirada' },
      depresion: { CO: 'la altura', CA: 'la distancia en el agua o el suelo', H: 'la mirada' },
      sombra: { CO: 'la altura', CA: 'la sombra', H: 'el rayo de sol' },
      rampa: { CO: 'la altura', CA: 'lo horizontal', H: 'la rampa' },
      escalera: { CO: 'la altura en la pared', CA: 'la distancia del pie a la pared', H: 'la escalera' }
    }[tipo];
    var dibuja = 'Desde el ángulo de ' + g + '°: ' + nombres.CO + ' es el cateto opuesto, ' + nombres.CA + ' el adyacente y ' + nombres.H + ' la hipotenusa.';
    if (tipo === 'depresion') dibuja = 'Abajo, ' + mir.abajo + ', el ángulo de elevación también mide ' + g + '°: las dos horizontales son paralelas. ' +
      'Desde ahí, la altura es el cateto opuesto y la distancia, el adyacente.';
    var regla = reglaDe(dado, pide).replace(/θ/g, g + '°') + '.';
    var cuentaR = (rel.por ? exacto(x) + ' · ' + exacto(v) + ' = ' + exacto(res) : division(x, v)) + NB + 'm';
    function con(fn, multiplica) { var w = VAL[fn][g]; return multiplica ? por(x, w) : entre(x, w); }
    var fijas = [], otras = [];
    var alReves = con(rel.fn, !rel.por);
    fijas.push({ val: medida(alReves, 'm'), err: tipo === 'depresion'
      ? 'Así mediste el ángulo desde la vertical. La depresión se mide desde la horizontal. ' + regla + ' ' + cuentaR + '.'
      : 'Despejaste al revés. ' + regla + ' ' + cuentaR + '.' });
    ['sen', 'cos', 'tan'].forEach(function (fn) {
      if (fn === rel.fn) return;
      var w = con(fn, rel.por);
      if (creible(w)) otras.push({ val: medida(w, 'm'), err: 'Usaste ' + NOMBRE[fn] + '. ' + regla + ' ' + cuentaR + '.' });
    });
    if (v.d === 2 && v.r > 1) otras.push({ val: medida(rel.por ? por(x, ex(v.n, 1, v.r)) : entre(x, ex(v.n, 1, v.r)), 'm'), err: rel.fn + ' ' + g + '° es ' + exacto(v) + ': falta el 2 de abajo. ' + cuentaR + '.' });
    var respaldo = [];
    [30, 45, 60].forEach(function (g2) {           // otro renglón de la tabla
      if (g2 === g) return;
      var w = VAL[rel.fn][g2], y = rel.por ? por(x, w) : entre(x, w);
      if (creible(y)) respaldo.push({ val: medida(y, 'm'), err: 'Usaste ' + rel.fn + ' ' + g2 + '° = ' + exacto(w) + '. Aquí ' + rel.fn + ' ' + g + '° = ' + exacto(v) + ': ' + cuentaR + '.' });
    });
    return armar(enun, medida(res, 'm'), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Problemas', ask: 'Resuelve', texto: true,
      pasos: [dibuja, regla, resalta(cuentaR) + '.'],
      datos: { tipo: 'problemas', subtipo: tipo, g: g, dado: dado, pide: pide, x: num(x), dadoTexto: exacto(x),
        correcta: medida(res, 'm').k, claves: [claveTri(T)] }
    });
  }

  // El ángulo de una escalera con el piso (cos θ = pie ÷ largo) o de una rampa (sen θ = altura ÷ largo).
  function armaAnguloProblema(tipo) {
    var esc = tipo === 'escalera-angulo';
    var g = esc ? azar([45, 60]) : 30, L = ex(2 * rint(1, esc ? 6 : 10));   // escaleras de hasta 12 m; rampas a 30°
    var T = trianguloDe(g, 'H', L);
    if (!lados3(T)) return null;
    var fn = esc ? 'cos' : 'sen', dato = esc ? T.CA : T.CO;
    var enun = esc
      ? 'Una escalera de ' + conUnidad(L, 'm') + ' se recarga en una pared con su pie a ' + conUnidad(dato, 'm') + ' de ella. ¿Qué ángulo forma con el piso?'
      : 'Una rampa de ' + conUnidad(L, 'm') + ' de largo sube ' + conUnidad(dato, 'm') + '. ¿Qué ángulo forma con el piso?';
    var cuentaA = fn + ' θ = ' + apilada(esc ? 'CA' : 'CO', 'H') + ' = ' + apilada(exacto(dato), exacto(L)) +
      (exacto(VAL[fn][g]) === apilada(exacto(dato), exacto(L)) ? '' : ' = ' + exacto(VAL[fn][g])) + ', así que θ = ' + g + '°.';
    var otras = [], respaldo = [];
    if (g !== 45) otras.push({ val: notable(90 - g), err: (esc ? 'Ése es el ángulo con la pared. ' : 'Con la altura y el largo va el seno, no el coseno. ') + cuentaA });
    [30, 45, 60].forEach(function (g2) { if (g2 !== g && g2 !== 90 - g) otras.push({ val: notable(g2), err: fn + ' ' + g2 + '° = ' + exacto(VAL[fn][g2]) + '. ' + cuentaA }); });
    otras.push({ val: arcoTan(entre(dato, L)), err: 'La tangente divide los dos catetos; ' + (esc ? 'la escalera' : 'la rampa') + ' es la hipotenusa. ' + cuentaA });
    return armar(enun, notable(g), { otras: otras, respaldo: respaldo }, {
      tema: 'Problemas', ask: 'Resuelve', texto: true,
      pasos: [(esc ? 'La escalera es la hipotenusa y el pie queda junto al ángulo con el piso: es el adyacente.' : 'La rampa es la hipotenusa y la altura queda enfrente del ángulo con el piso: es el opuesto.'),
        cuentaA.replace(/θ = (\d+)°\.$/, 'θ = <b>$1°</b>.')],
      datos: { tipo: 'problemas', subtipo: tipo, g: g, L: num(L), dato: num(dato), dados: [exacto(L), exacto(dato)],
        correcta: notable(g).k, claves: [claveTri(T)] }
    });
  }

  M.GENERADORES['rt-razones'] = sinRepetir(armaRazones);
  M.GENERADORES['rt-notables'] = sinRepetir(armaNotables);
  M.GENERADORES['rt-resolver'] = sinRepetir(armaResolver);
  M.GENERADORES['rt-problemas'] = sinRepetir(armaProblemas);
})();
