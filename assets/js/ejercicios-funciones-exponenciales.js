/*
 * ejercicios-funciones-exponenciales.js — generadores de la semana 14 (Matemáticas): evaluar aˣ y C · aˣ con
 * las leyes de los exponentes, leer la gráfica de una exponencial, resolver ecuaciones exponenciales igualando
 * bases y los problemas de crecimiento y decaimiento con C · a^(t/k), para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después
 * de él. Cuatro generadores, con tres niveles cada uno:
 *
 *   fex-evalua       aⁿ con exponente entero, cero, negativo o mitad (½, −½, 3/2, −3/2), y C · aⁿ; como
 *                    potencia o como f(n) con f(x) = C · aˣ. Nivel 1: bases 2, 3, 4, 5 y 10, exponentes enteros
 *                    y −1 o −2, y C · aⁿ con n de 1 a 3; nivel 2: también 8, 9, ½, ⅓ y ¼, cualquier negativo,
 *                    las mitades ±½ (4, 9, 16, 25 y ¼) y C · aⁿ con base fraccionaria; nivel 3: también ±3/2 y
 *                    C · aⁿ con n negativa. Los errores: multiplicar la base por el exponente, voltear base y
 *                    exponente, un factor de más o de menos, creer que a⁰ = 0 o a, que el exponente negativo
 *                    hace negativo el resultado, olvidar voltear, tomar ½ como «la mitad», olvidar la raíz o
 *                    el cubo, y en C · aⁿ multiplicar antes de elevar, sumar C u olvidarla.
 *   fex-grafica      la gráfica de f(x) = C · aˣ (C > 0): dónde corta el eje y, si crece o decrece, su rango,
 *                    cuál es la función que pasa por dos puntos y su reflejo en el eje y. Nivel 1: el corte,
 *                    el sentido y el rango, con bases 2, 3, 4, 5, 10, ½, ⅓ y ¼; nivel 2: también cuál es (por
 *                    (0, C) y (1, C · a)) y el reflejo; nivel 3: también bases como 3/2 o 2/5 y cuál es por
 *                    (0, C) y (2, C · a²). Los errores: tomar la base o C · a como el corte, creer que pasa por
 *                    el origen, voltear las coordenadas, confundir crecer con decrecer, creer que llega a
 *                    volverse negativa o que se queda igual, el rango con 0 incluido, el dominio en lugar del
 *                    rango, la recta que suma en lugar de multiplicar, olvidar C, cambiar C y a, olvidar la
 *                    raíz, y el reflejo en el eje x o con base negativa.
 *   fex-ecuaciones   ecuaciones exponenciales con bases que se pueden igualar (familias de 2, 3, 5 y 10).
 *                    Nivel 1: a^(x + c) = a^m, con la misma base y x entera; nivel 2: bases distintas de la
 *                    misma familia (4ˣ = 8), lados con fracciones (2ˣ = ⅛, (½)ˣ = 16) y a^(kx) = b; nivel 3:
 *                    también a^(kx + c) = b, C · aˣ = N (primero se divide) y potencias en los dos lados
 *                    (2^(x + 1) = 4ˣ). Los errores: dividir en lugar de igualar bases, usar el exponente de
 *                    la otra base sin convertir, voltear la división, el signo de una fracción, pasar c con
 *                    el mismo signo, multiplicar por k, quedarse con N ÷ C y creer que a¹ = 1.
 *   fex-crecimiento  problemas de crecimiento (se duplica o se triplica) y decaimiento (se reduce a la mitad)
 *                    con f(t) = C · a^(t/k): bacterias, seguidores, una noticia, algas, un video, un
 *                    medicamento, un auto, una computadora y una pelota que rebota. Nivel 1: cuánto hay con un
 *                    paso por unidad de tiempo; nivel 2: también pasos de k unidades, cuándo llega a cierta
 *                    cantidad (ecuación de bases iguales) y la fórmula; nivel 3: también cuánto había al
 *                    principio. Los errores: multiplicar por el número de pasos, sumar lo mismo en cada paso,
 *                    olvidar dividir entre k, un paso de más o de menos, el factor al revés, quedarse con
 *                    t/k, con N ÷ C o multiplicar al ir hacia atrás.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una
 * correcta, y cada falsa es un error real con su explicación. meta.datos guarda los números del ejercicio para
 * comprobarlo con un script aparte. Toda la aritmética es exacta: cada valor es una fracción n/d simplificada.
 * Ninguno repite un ejemplo resuelto de la lección (EN_LA_LECCION) ni un ejercicio de la tarea (EN_LA_TAREA,
 * que se llena cuando la tarea exista).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';

  /* ---------- Fracciones exactas: { n, d }, con d > 0 y simplificadas ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function Q(n, d) {
    if (d === undefined) d = 1;
    if (d < 0) { n = -n; d = -d; }
    if (n === 0) return { n: 0, d: 1 };
    var g = gcd(n, d) || 1;
    return { n: n / g, d: d / g };
  }
  function mul(a, b) { return Q(a.n * b.n, a.d * b.d); }
  function div(a, b) { return Q(a.n * b.d, a.d * b.n); }
  function suma(a, b) { return Q(a.n * b.d + b.n * a.d, a.d * b.d); }
  function resta(a, b) { return suma(a, Q(-b.n, b.d)); }
  function neg(a) { return Q(-a.n, a.d); }
  function inv(a) { return Q(a.d, a.n); }
  function igual(a, b) { return a.n === b.n && a.d === b.d; }
  function uno(a) { return a.n === 1 && a.d === 1; }
  function claveQ(a) { return a.d === 1 ? String(a.n) : a.n + '/' + a.d; }
  function tamano(a) { return Math.max(Math.abs(a.n), a.d); }
  // La raíz q-ésima entera de n ≥ 0, o null si no es exacta.
  function raizEntera(n, q) {
    if (n < 0) return null;
    var r = Math.round(Math.pow(n, 1 / q));
    for (var c = Math.max(0, r - 1); c <= r + 1; c++) if (Math.pow(c, q) === n) return c;
    return null;
  }
  // a^e, con a > 0 y e = p/q: null si no es una fracción exacta.
  function potQ(a, e) {
    var rn = raizEntera(a.n, e.d), rd = raizEntera(a.d, e.d);
    if (rn === null || rd === null) return null;
    var p = Math.abs(e.n), n = Math.pow(rn, p), d = Math.pow(rd, p);
    return e.n < 0 ? Q(d, n) : Q(n, d);
  }
  function potN(a, n) { return potQ(a, Q(n)); }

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
  function sorteo(pesos) {
    var total = 0, i;
    for (i = 0; i < pesos.length; i++) total += pesos[i][1];
    var x = Math.random() * total;
    for (i = 0; i < pesos.length; i++) { x -= pesos[i][1]; if (x < 0) return pesos[i][0]; }
    return pesos[pesos.length - 1][0];
  }

  /* ---------- Escritura ---------- */
  // 4800 → «4,800»; los miles con coma, como en México.
  function miles(v) { return String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function apilada(arriba, abajo) {
    return '<span class="fr"><span class="fr__n">' + arriba + '</span><span class="fr__d">' + abajo + '</span></span>';
  }
  // Un número como se escribe en el pizarrón: «48», «−3», «⅛» apilada.
  function rac(x) { return (x.n < 0 ? MIN : '') + (x.d === 1 ? miles(x.n) : apilada(miles(x.n), miles(x.d))); }
  // La base con su paréntesis si es fracción o negativa: «2», «(½)», «(−3)».
  function base(a) { return a.d === 1 && a.n > 0 ? miles(a.n) : '(' + rac(a) + ')'; }
  // El exponente, en línea: «3», «−3», «1/2», «−3/2».
  function expo(e) { return (e.n < 0 ? MIN : '') + Math.abs(e.n) + (e.d === 1 ? '' : '/' + e.d); }
  function pot(a, eh) { return base(a) + '<sup>' + eh + '</sup>'; }
  function num(n) { return (n < 0 ? MIN : '') + miles(n); }
  // «C · », o nada si C = 1.
  function coefTxt(C) { return uno(C) ? '' : rac(C) + ' · '; }
  // kx + c, con el signo menos de verdad: «x», «2x − 1», «x + 3».
  function lineal(k, c) {
    var s = k === 0 ? '' : (k === 1 ? 'x' : k === -1 ? MIN + 'x' : num(k) + 'x');
    if (c === 0) return s || '0';
    if (!s) return num(c);
    return s + (c > 0 ? ' + ' : ' ' + MIN + ' ') + Math.abs(c);
  }
  function linealAscii(k, c) {
    var s = k === 1 ? 'x' : k + 'x';
    return c === 0 ? s : s + (c > 0 ? '+' : '') + c;
  }
  // El último resultado de una cuenta, en negritas: «… = <b>48</b>».
  function resalta(s) { var i = s.lastIndexOf(' = '); return i < 0 ? s : s.slice(0, i + 3) + '<b>' + s.slice(i + 3) + '</b>'; }

  /* ---------- Respuestas: { k: clave para comparar, h: lo que se ve } ---------- */
  function valor(x) { return { k: 'q:' + claveQ(x), h: rac(x) }; }

  /* ---------- Lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: los ejemplos resueltos de matematicas/funciones-exponenciales.html: las cuentas de la regla de
     la función (4⁰, 4⁻², 4^(1/2)), las de las trampas (2³, 2⁻³ y 3 · 2⁴), las gráficas de 2ˣ y (½)ˣ, las tres
     ecuaciones de las reglas, la tabla de 100 · 2^(t/3), la secuencia 100, 200, 400, 800 y los dos ejemplos (500
     bacterias que se triplican cada hora; 400 mg que se reducen a la mitad cada 6 horas). No entran la tabla de 2x
     contra 2ˣ de la idea, la de 4ˣ ni los puntos de la escena: son la referencia que la práctica repasa.
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-funciones-exponenciales.html), sacadas
     de sus datos: 132 claves de sus 123 ejercicios.
     Cómo se arma cada clave (las dos listas usan las mismas; una fracción va como n/d y el signo menos, como el
     guion de teclado; sin espacios):
       'ev:B,e'        evaluar una potencia Bᵉ, como potencia o como f(e) con f(x) = Bˣ: B es la base (entero o
       'ev:C*B,e'      fracción) y e el exponente (entero o fracción). Con un coeficiente, C*B. 2⁻³ → 'ev:2,-3';
                       16^(1/2) → 'ev:16,1/2'; (½)³ → 'ev:1/2,3'; 3 · 2⁴ o f(4) con f(x) = 3 · 2ˣ →
                       'ev:3*2,4'; 5 · 3⁰ → 'ev:5*3,0'. La usa fex-evalua.
       'gr:B'          cualquier pregunta de la gráfica de f(x) = Bˣ o de f(x) = C · Bˣ (el corte, si crece o
       'gr:C*B'        decrece, el rango, el reflejo, o cuál es la función que pasa por sus puntos):
                       f(x) = 3ˣ → 'gr:3'; f(x) = 5 · (½)ˣ → 'gr:5*1/2'. La usa fex-grafica.
       'ec:…'          la ecuación tal cual, con ^ y el exponente entre paréntesis si tiene más de un término:
                       9ˣ = 27 → 'ec:9^x=27'; (½)ˣ = 8 → 'ec:(1/2)^x=8'; 4ˣ = ⅛ → 'ec:4^x=1/8';
                       2^(x+1) = 16 → 'ec:2^(x+1)=16'; 3^(2x−1) = 27 → 'ec:3^(2x-1)=27'; 3 · 2ˣ = 48 →
                       'ec:3*2^x=48'; 2^(x+1) = 4ˣ → 'ec:2^(x+1)=4^x'. La usa fex-ecuaciones.
       'cr:C,a,k,t'    un problema de f(t) = C · a^(t/k): C el valor del principio, a el factor (2, 3 o 1/2),
                       k lo que dura cada paso (1 si es uno por unidad) y t el tiempo de la pregunta, sea el dato
                       («¿cuántas hay a las 12 horas?») o la respuesta («¿cuándo llega a…?»). Si se pide la
                       fórmula, t = f. 500 bacterias que se triplican cada hora, a las 3 horas → 'cr:500,3,1,3';
                       400 mg que se reducen a la mitad cada 6 horas, a las 18 → 'cr:400,1/2,6,18'. El contexto
                       (bacterias, seguidores, mg) no cuenta: los mismos números son la misma cuenta.
                       La usa fex-crecimiento. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la función: 4⁰ = 1, 4⁻² = 1/16 y 4^(1/2) = 2
    'ev:4,0', 'ev:4,-2', 'ev:4,1/2',
    // las trampas: 2³ = 8 (no 6), 2⁻³ = ⅛ (no −8) y 3 · 2⁴ = 48 (no 6⁴)
    'ev:2,3', 'ev:2,-3', 'ev:3*2,4',
    // la gráfica: y = 2ˣ y y = (½)ˣ
    'gr:2', 'gr:1/2',
    // las ecuaciones: 2ˣ = 32, 9ˣ = 27 y (½)ˣ = 8
    'ec:2^x=32', 'ec:9^x=27', 'ec:(1/2)^x=8',
    // crecimiento: 100 · 2^(t/3), su tabla de 0 a 12 horas, y la trampa de duplicar: 100, 200, 400, 800
    'cr:100,2,3,f', 'cr:100,2,3,3', 'cr:100,2,3,6', 'cr:100,2,3,9', 'cr:100,2,3,12',
    'cr:100,2,1,f', 'cr:100,2,1,1', 'cr:100,2,1,2', 'cr:100,2,1,3',
    // ejemplo 1: 500 bacterias que se triplican cada hora: a las 3 horas, 13,500; llega a 40,500 a las 4
    'cr:500,3,1,f', 'cr:500,3,1,3', 'cr:500,3,1,4',
    // ejemplo 2: 400 mg que se reducen a la mitad cada 6 horas: a las 18 horas quedan 50 mg
    'cr:400,1/2,6,f', 'cr:400,1/2,6,18'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno: 132 claves de sus 123 ejercicios
    // (scratch/tareas/cuaderno/funciones-exponenciales/excluir-practica.json)
    'cr:1,4,1,5', 'cr:1/4,2,1,6', 'cr:12,2,1,-2', 'cr:15,2,4,8', 'cr:150,2,1,6', 'cr:2,25,6,3', 'cr:200,3,2,8',
    'cr:24000,1/2,2,6', 'cr:300,2,1,3', 'cr:300,3,2,6', 'cr:3000,3,2,6', 'cr:4860,1/3,1,5', 'cr:50,2,4,12',
    'cr:640,1/2,4,16', 'cr:7,3,2,2', 'cr:7,3,2,4', 'cr:7,3,2,6', 'cr:7,3,2,8', 'cr:7,3,2,f', 'cr:8,1/2,3,6',
    'cr:960,1/2,5,10', 'cr:960,1/2,5,15', 'cr:960,1/2,5,20', 'cr:960,1/2,5,5', 'cr:960,1/2,5,f', 'ec:(1/2)^x=1/16',
    'ec:(1/3)^x=81', 'ec:(1/4)^x=32', 'ec:10^x=1/1000', 'ec:25^x=125', 'ec:27^x=9', 'ec:2^(x+1)=64', 'ec:2^x=1/32',
    'ec:3*2^x=192', 'ec:3^(x-2)=81', 'ec:3^x=1/9', 'ec:3^x=729', 'ec:5*(1/3)^x=5/9', 'ec:5^(2x)=625', 'ec:8^x=16',
    'ec:8^x=4^(x+2)', 'ec:9^(x+1)=27', 'ec:9^x=1', 'ec:9^x=1/3', 'ec:9^x=3^(x+4)', 'ev:1/2,-6', 'ev:1/3,-3',
    'ev:1/3,4', 'ev:1/4,-3/2', 'ev:1/4,3', 'ev:1/9,-2', 'ev:1/9,1/2', 'ev:10*1/2,-3', 'ev:10,-5', 'ev:10,6',
    'ev:16,-1/2', 'ev:16,-2', 'ev:16,2', 'ev:18*3,-2', 'ev:2*3,-1', 'ev:2*3,-2', 'ev:2*3,0', 'ev:2*3,1',
    'ev:2*3,2', 'ev:2*3,3', 'ev:2,-7', 'ev:25,3/2', 'ev:256,1/2', 'ev:27,-2', 'ev:27,0', 'ev:3*4,1/2', 'ev:3,5',
    'ev:4*5,3', 'ev:5*3,2', 'ev:5*4,2', 'ev:5*9,-1/2', 'ev:5,-2', 'ev:54*1/3,-1', 'ev:54*1/3,0', 'ev:54*1/3,1',
    'ev:54*1/3,2', 'ev:54*1/3,3', 'ev:6*2,0', 'ev:64*1/2,4', 'ev:8,3', 'ev:81,1/2', 'ev:9*5,0', 'ev:9,3',
    'gr:1/2*3', 'gr:1/27', 'gr:1/3', 'gr:1/8', 'gr:11*2', 'gr:11*5', 'gr:12*2/3', 'gr:128*1/4', 'gr:13*3',
    'gr:14*2', 'gr:14*3', 'gr:16', 'gr:16*3', 'gr:18*1/3', 'gr:18*2', 'gr:2*1/10', 'gr:2*1/2', 'gr:2*2', 'gr:2*4',
    'gr:2*5', 'gr:20*3/4', 'gr:24*4', 'gr:243*1/3', 'gr:25*5/2', 'gr:27*1/3', 'gr:28*4', 'gr:3', 'gr:3*2',
    'gr:3*5', 'gr:3/4*1/2', 'gr:30*3', 'gr:4*1/2', 'gr:4*2', 'gr:4*3/2', 'gr:40*1/2', 'gr:40*1/3', 'gr:5*1/2',
    'gr:6*1/2', 'gr:6*1/3', 'gr:8*3', 'gr:80*1/4', 'gr:9*3/2', 'gr:96*1/2', 'gr:96*1/4'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }
  M.funcionesExponenciales = { EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto };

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
        if (e && !e.meta.datos.claves.some(yaResuelto)) return e;
      }
      return e;
    };
  }
  // Una opción numérica falsa, si existe y no es demasiado grande para leerse.
  function falsa(x, err, tope) {
    if (!x || !isFinite(x.n) || tamano(x) > (tope || 1e7)) return null;
    return { val: valor(x), err: err };
  }

  /* ================= fex-evalua ================= */
  var EB1 = [2, 3, 4, 5, 10], EB2 = [2, 3, 4, 5, 8, 9, 10], EFR = [[1, 2], [1, 3], [1, 4]];
  var MITAD = [[4, 1], [9, 1], [16, 1], [25, 1], [1, 4]];
  // El exponente más grande con aⁿ ≤ tope (arriba y abajo).
  function maxExp(a, tope) { var m = Math.max(a.n, a.d), n = 0; while (Math.pow(m, n + 1) <= tope) n++; return n; }
  function baseEv(nivel) { if (nivel === 1 || coin(0.65)) return Q(azar(nivel === 1 ? EB1 : EB2)); var f = azar(EFR); return Q(f[0], f[1]); }

  // aⁿ desarrollada: «2⁵ = 2 · 2 · 2 · 2 · 2 = 32», «(½)³ = 1/2³ = ⅛», «10⁶ = 1,000,000».
  function cuentaPot(a, n) {
    var v = potN(a, n), p = pot(a, String(n));
    if (a.d === 1) return p + (n <= 5 && n >= 2 ? ' = ' + Array(n + 1).join(a.n + ' · ').slice(0, -3) : '') + ' = ' + rac(v);
    return p + ' = ' + apilada('1', a.d + '<sup>' + n + '</sup>') + ' = ' + rac(v);
  }

  function armaEvalua(nivel) {
    var tipo = sorteo(nivel === 1 ? [['entero', 3], ['cero', 1], ['negativo', 2], ['coef', 3]]
      : nivel === 2 ? [['entero', 2], ['cero', 1], ['negativo', 3], ['mitad', 2], ['coef', 3]]
      : [['entero', 1], ['cero', 1], ['negativo', 2], ['mitad', 3], ['coef', 3]]);
    var C = Q(1), a, e, n;
    if (tipo === 'entero') {
      a = baseEv(nivel);
      e = Q(rint(2, Math.max(2, maxExp(a, 1000))));
    } else if (tipo === 'cero') {
      a = baseEv(Math.max(nivel, 2));
      e = Q(0);
      if (nivel >= 2 && coin(nivel === 3 ? 0.6 : 0.4)) C = Q(rint(2, 12));
    } else if (tipo === 'negativo') {
      a = baseEv(nivel);
      e = Q(-rint(1, nivel === 1 ? Math.min(2, maxExp(a, 100)) : maxExp(a, 1000)));
    } else if (tipo === 'mitad') {
      var m = azar(MITAD);
      a = Q(m[0], m[1]);
      e = Q(azar(nivel === 2 ? [1, -1] : [1, -1, 3, -3]), 2);
    } else {
      // C · aⁿ: el resultado entero (o, en el nivel 3 con n negativa, una fracción sencilla).
      for (var intento = 0; intento < 200; intento++) {
        C = Q(rint(2, 9));
        if (nivel === 1) { a = Q(azar(EB1)); n = rint(1, 3); }
        else if (coin(0.65)) { a = Q(azar(EB1)); n = rint(1, 4); }
        else { var f = azar([[1, 2], [1, 3]]); a = Q(f[0], f[1]); n = rint(1, 3); C = Q(rint(1, 9) * Math.pow(a.d, n)); }
        if (nivel === 3 && a.d === 1 && coin(0.45)) {
          n = -rint(1, 3);
          if (coin(0.5)) C = Q(rint(1, 6) * Math.pow(a.n, -n));
        }
        e = Q(n);
        var v0 = mul(C, potN(a, n));
        if (uno(C) || tamano(v0) > 3000 || (v0.d !== 1 && v0.d > 64) || v0.n === 0) continue;
        break;
      }
    }
    var p = potQ(a, e), v = mul(C, p);
    if (!p) return null;
    var ePot = pot(a, expo(e));
    var fijas = [], otras = [], respaldo = [], cuenta, pasos = [];
    var nE = e.n;   // el exponente, si es entero (e.d === 1)

    if (tipo === 'entero') {
      cuenta = cuentaPot(a, nE);
      pasos.push(resalta(cuenta) + '.');
      if (a.d === 1) {
        fijas.push(falsa(Q(a.n * nE), 'Multiplicaste la base por el exponente. El exponente cuenta cuántas veces se multiplica la base: ' + cuenta + '.'));
        if (nE !== a.n && Math.pow(nE, a.n) <= 1e6) otras.push(falsa(Q(Math.pow(nE, a.n)), 'Volteaste la base y el exponente: ése es ' + nE + '<sup>' + a.n + '</sup>. ' + cuenta + '.'));
        respaldo.push(falsa(inv(p), 'Ése es ' + pot(a, MIN + nE) + ': el exponente es positivo. ' + cuenta + '.'));
      } else {
        fijas.push(falsa(Q(nE, a.d), 'Multiplicaste la base por el exponente. ' + cuenta + '.'));
        otras.push(falsa(Q(1, a.d * nE), 'Multiplicaste el ' + a.d + ' de abajo por ' + nE + '; abajo va ' + a.d + '<sup>' + nE + '</sup>. ' + cuenta + '.'));
        otras.push(falsa(inv(p), 'Volteaste la fracción: el 1 de arriba se queda en 1. ' + cuenta + '.'));
      }
      otras.push(falsa(potN(a, nE - 1), 'Te faltó un factor: el exponente cuenta cuántas veces se multiplica la base. ' + cuenta + '.'));
      otras.push(falsa(potN(a, nE + 1), 'Te sobró un factor: el exponente cuenta cuántas veces se multiplica la base. ' + cuenta + '.'));
    } else if (tipo === 'cero') {
      var c0 = coefTxt(C) + ePot + ' = ' + (uno(C) ? '' : coefTxt(C) + '1 = ') + rac(v);
      cuenta = c0;
      pasos.push('Todo número distinto de 0 elevado a la 0 vale 1.');
      pasos.push(resalta(cuenta) + '.');
      fijas.push(falsa(Q(0), 'El exponente cero no da 0: todo número distinto de 0 elevado a la 0 vale 1. ' + cuenta + '.'));
      otras.push(falsa(mul(C, a), uno(C) ? 'Ése es ' + pot(a, '1') + '. ' + cuenta + '.' : 'Evaluaste en x = 1. ' + cuenta + '.'));
      if (uno(C)) otras.push(falsa(inv(a), 'Ése es ' + pot(a, MIN + '1') + '. ' + cuenta + '.'));
      else {
        otras.push(falsa(Q(1), 'Falta multiplicar por ' + rac(C) + '. ' + cuenta + '.'));
        respaldo.push(falsa(suma(C, Q(1)), rac(C) + ' multiplica a la potencia, no se suma. ' + cuenta + '.'));
      }
      respaldo.push(falsa(neg(v), 'Una exponencial nunca es negativa. ' + cuenta + '.'));
    } else if (tipo === 'negativo') {
      var m2 = -nE, pPos = potN(a, m2);
      cuenta = a.d === 1
        ? ePot + ' = ' + apilada('1', pot(a, String(m2))) + ' = ' + rac(v)
        : ePot + ' = ' + pot(inv(a), String(m2)) + ' = ' + rac(v);
      pasos.push(a.d === 1 ? 'El exponente negativo manda la potencia abajo.' : 'El exponente negativo voltea la fracción.');
      pasos.push(resalta(cuenta) + '.');
      fijas.push(falsa(neg(v), 'El exponente negativo no hace negativo el resultado: ' + (a.d === 1 ? 'lo manda abajo' : 'voltea la fracción') + '. ' + cuenta + '.'));
      otras.push(falsa(pPos, 'Falta el signo del exponente: ' + (a.d === 1 ? 'el menos manda la potencia abajo' : 'el menos voltea la fracción') + '. ' + cuenta + '.'));
      otras.push(falsa(neg(pPos), 'Una exponencial nunca es negativa, y el menos del exponente ' + (a.d === 1 ? 'manda la potencia abajo' : 'voltea la fracción') + '. ' + cuenta + '.'));
      if (m2 >= 2) {
        if (a.d === 1) {
          otras.push(falsa(Q(-a.n * m2), 'Multiplicaste la base por el exponente. ' + cuenta + '.'));
          otras.push(falsa(Q(1, a.n * m2), 'Abajo va ' + pot(a, String(m2)) + ', no ' + a.n + ' · ' + m2 + '. ' + cuenta + '.'));
        } else {
          otras.push(falsa(Q(a.d * m2), 'Abajo, al voltear, va ' + a.d + '<sup>' + m2 + '</sup>, no ' + a.d + ' · ' + m2 + '. ' + cuenta + '.'));
        }
      }
      respaldo.push(falsa(potN(a, m2 + 1).n ? inv(potN(a, m2 + 1)) : null, 'Te sobró un factor. ' + cuenta + '.'));
    } else if (tipo === 'mitad') {
      var r = potQ(a, Q(1, 2)), sube = Math.abs(e.n) === 3;
      var raizTxt = a.d === 1 ? '√' + a.n : apilada('1', '√' + a.d);
      var arribaTxt = sube ? '(' + raizTxt + ')<sup>3</sup>' : raizTxt;
      cuenta = e.n > 0
        ? ePot + ' = ' + arribaTxt + (sube ? ' = ' + pot(r, '3') : '') + ' = ' + rac(v)
        : ePot + ' = ' + apilada('1', arribaTxt) + (sube ? ' = ' + apilada('1', pot(r, '3')) : '') + ' = ' + rac(v);
      if (a.d !== 1 && e.n < 0) cuenta = ePot + ' = ' + pot(inv(a), expo(neg(e))) + ' = ' + rac(v);
      pasos.push('El 2 de abajo del exponente es una raíz cuadrada' + (sube ? '; el 3 de arriba, un cubo' : '') + (e.n < 0 ? '; el menos voltea' : '') + '.');
      pasos.push(resalta(cuenta) + '.');
      fijas.push(falsa(mul(a, e).n > 0 ? mul(a, e) : neg(mul(a, e)), 'El exponente ' + expo(Q(Math.abs(e.n), 2)) + ' no es multiplicar por ' + expo(Q(Math.abs(e.n), 2)) + ': el 2 de abajo es una raíz. ' + cuenta + '.'));
      otras.push(falsa(potN(a, e.n), 'Falta la raíz: el 2 de abajo del exponente es una raíz cuadrada. ' + cuenta + '.'));
      if (sube) otras.push(falsa(e.n > 0 ? r : inv(r), 'Falta elevar al cubo: el 3 de arriba del exponente es un cubo. ' + cuenta + '.'));
      if (e.n < 0) {
        otras.push(falsa(neg(v), 'El exponente negativo no hace negativo el resultado: voltea. ' + cuenta + '.'));
        otras.push(falsa(inv(v), 'Falta voltear: el menos del exponente ' + (a.d === 1 ? 'manda la potencia abajo' : 'voltea la fracción') + '. ' + cuenta + '.'));
      } else {
        otras.push(falsa(inv(v), 'Volteaste: ése sería con exponente negativo. ' + cuenta + '.'));
        respaldo.push(falsa(neg(v), 'La raíz cuadrada de un número positivo es positiva: una exponencial nunca es negativa. ' + cuenta + '.'));
      }
      respaldo.push(falsa(Q(a.n * 2, a.d), 'El exponente ½ es la raíz, no multiplicar por 2. ' + cuenta + '.'));
    } else {
      // C · aⁿ
      var sign = nE < 0;
      cuenta = coefTxt(C) + ePot + ' = ' + coefTxt(C) + rac(p) + ' = ' + rac(v);
      pasos.push('Primero la potencia: ' + (sign ? ePot + ' = ' + apilada('1', pot(a, String(-nE))) + ' = ' + rac(p) : cuentaPot(a, nE)) + '.');
      pasos.push('Luego por ' + rac(C) + ': ' + resalta(cuenta) + '.');
      var Ca = mul(C, a);
      if (!sign) {
        fijas.push(falsa(potN(Ca, nE), 'Primero la potencia y luego por ' + rac(C) + ': no es ' + pot(Ca, String(nE)) + '. ' + cuenta + '.', 1e6));
        if (nE >= 2) otras.push(falsa(Q(Ca.n * nE, Ca.d), 'Multiplicaste la base por el exponente. ' + cuenta + '.'));
        if (p.d === 1) otras.push(falsa(suma(C, p), rac(C) + ' multiplica a la potencia, no se suma. ' + cuenta + '.'));
        otras.push(falsa(mul(C, potN(a, nE - 1)), 'Te faltó un factor de ' + rac(a) + '. ' + cuenta + '.'));
        respaldo.push(falsa(mul(C, potN(a, nE + 1)), 'Te sobró un factor de ' + rac(a) + '. ' + cuenta + '.'));
        respaldo.push(falsa(p, 'Falta multiplicar por ' + rac(C) + '. ' + cuenta + '.'));
      } else {
        fijas.push(falsa(neg(mul(C, potN(a, -nE))), 'El exponente negativo no hace negativo el resultado: manda la potencia abajo. ' + cuenta + '.'));
        otras.push(falsa(mul(C, potN(a, -nE)), 'Falta el signo del exponente: el menos manda la potencia abajo. ' + cuenta + '.'));
        otras.push(falsa(potN(Ca, nE), 'Primero la potencia y luego por ' + rac(C) + '. ' + cuenta + '.', 1e6));
        otras.push(falsa(p, 'Falta multiplicar por ' + rac(C) + '. ' + cuenta + '.'));
        respaldo.push(falsa(neg(v), 'Una exponencial con C positiva nunca es negativa. ' + cuenta + '.'));
      }
    }

    var enFuncion = coin(tipo === 'coef' ? 0.5 : 0.35);
    var enun = enFuncion ? 'f(' + rac(e) + '), con f(x) = ' + coefTxt(C) + pot(a, 'x') : coefTxt(C) + ePot;
    var clave = 'ev:' + (uno(C) ? '' : claveQ(C) + '*') + claveQ(a) + ',' + claveQ(e);
    return armar(enun, valor(v), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Evalúa', ask: enFuncion ? 'Evalúa' : 'Calcula',
      pasos: pasos,
      datos: { tipo: 'evalua', subtipo: tipo, C: claveQ(C), a: claveQ(a), e: claveQ(e), correcta: valor(v).k, claves: [clave] }
    });
  }

  /* ================= fex-grafica ================= */
  var GB12 = [[2, 1], [3, 1], [4, 1], [5, 1], [10, 1], [1, 2], [1, 3], [1, 4]];
  var GB3 = GB12.concat([[3, 2], [2, 3], [5, 2], [2, 5], [8, 1], [9, 1], [1, 5], [1, 10]]);
  function fTxt(C, a) { return coefTxt(C) + pot(a, 'x'); }
  function punto(x, y) { return { k: 'p:' + claveQ(x) + ',' + claveQ(y), h: '(' + rac(x) + ', ' + rac(y) + ')' }; }
  function funcion(C, a, pre) { return { k: 'f:' + claveQ(C) + '*' + claveQ(a), h: (pre || 'f(x) = ') + fTxt(C, a) }; }

  function armaGrafica(nivel) {
    var tipo = sorteo(nivel === 1 ? [['corte', 3], ['sentido', 3], ['rango', 2], ['cual', 2]]
      : nivel === 2 ? [['corte', 2], ['sentido', 2], ['rango', 2], ['cual', 3], ['reflejo', 2]]
      : [['corte', 1], ['sentido', 2], ['rango', 1], ['cual', 4], ['reflejo', 2]]);
    var b = azar(nivel === 3 && (tipo === 'sentido' || tipo === 'corte' || tipo === 'rango') ? GB3 : GB12);
    var a = Q(b[0], b[1]);
    var C = Q(coin(nivel === 1 ? 0.4 : 0.25) ? 1 : azar([2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 50, 100]));
    var crece = a.n > a.d;
    var fijas = [], otras = [], respaldo = [], correcta, ask, pasos, enun = 'f(x) = ' + fTxt(C, a), texto = false;
    var cero = Q(0), y0 = C;
    var cuentaCorte = 'f(0) = ' + coefTxt(C) + pot(a, '0') + ' = ' + (uno(C) ? '' : coefTxt(C) + '1 = ') + rac(C);

    if (tipo === 'corte') {
      ask = 'Su punto en el eje y';
      correcta = punto(cero, y0);
      pasos = ['En el eje y, x = 0.', resalta(cuentaCorte) + ': el punto es ' + punto(cero, y0).h + '.'];
      if (!igual(a, C)) fijas.push({ val: punto(cero, a), err: 'Ésa es la base. En el eje y, x = 0: ' + cuentaCorte + '.' });
      otras.push({ val: punto(cero, cero), err: 'Una exponencial nunca vale 0: no pasa por el origen. ' + cuentaCorte + '.' });
      otras.push({ val: punto(cero, mul(C, a)), err: 'Evaluaste en x = 1; en el eje y, x = 0. ' + cuentaCorte + '.' });
      otras.push({ val: punto(y0, cero), err: 'Volteaste las coordenadas: en el eje y, x = 0. ' + cuentaCorte + '.' });
      if (!uno(C)) otras.push({ val: punto(cero, Q(1)), err: pot(a, 'x') + ' sola pasa por (0, 1); por ' + rac(C) + ' pasa por (0, ' + rac(C) + '). ' + cuentaCorte + '.' });
      else respaldo.push({ val: punto(Q(1), a), err: 'Ése también es un punto de la gráfica, pero no está en el eje y. ' + cuentaCorte + '.' });
    } else if (tipo === 'sentido') {
      ask = 'Hacia la derecha, la función…';
      texto = true;
      var S = { crece: { k: 's:crece', h: 'Crece' }, baja: { k: 's:baja', h: 'Decrece y se acerca a 0' },
        negativa: { k: 's:negativa', h: 'Decrece hasta volverse negativa' }, igual: { k: 's:igual', h: 'Se queda igual' } };
      var porque = crece ? 'La base, ' + rac(a) + ', es mayor que 1: en cada paso se multiplica por ' + rac(a) + ' y crece.'
        : 'La base, ' + rac(a) + ', es menor que 1: en cada paso se multiplica por ' + rac(a) + ' y se hace más chica, sin llegar a 0.';
      pasos = [resalta(porque)];
      if (!uno(C)) pasos.push('El ' + rac(C) + ' no cambia el sentido: sólo dice dónde empieza, en (0, ' + rac(C) + ').');
      correcta = crece ? S.crece : S.baja;
      if (crece) {
        fijas.push({ val: S.baja, err: 'Decrece si la base es menor que 1. ' + porque });
        otras.push({ val: S.negativa, err: 'Una exponencial nunca es negativa, y con base mayor que 1 crece. ' + porque });
      } else {
        fijas.push({ val: S.crece, err: (a.n > 1 ? 'Arriba hay menos que abajo: ' + rac(a) + ' es menor que 1. ' : 'Crece si la base es mayor que 1. ') + porque });
        otras.push({ val: S.negativa, err: 'Se acerca al eje x sin tocarlo: una exponencial nunca es 0 ni negativa. ' + porque });
      }
      otras.push({ val: S.igual, err: 'Sólo 1ˣ se queda igual, y la base no puede ser 1. ' + porque });
    } else if (tipo === 'rango') {
      ask = 'Su rango';
      var R = { pos: { k: 'r:pos', h: 'y > 0' }, cero: { k: 'r:cero', h: 'y ≥ 0' }, todos: { k: 'r:todos', h: 'Todos los reales' } };
      var lado = crece ? 'con x negativa' : 'con x positiva';
      var cR = 'Toma cualquier valor positivo y nunca llega a 0: rango, y > 0';
      pasos = ['Una exponencial con C positiva siempre es positiva.', resalta(cR) + '.'];
      correcta = R.pos;
      fijas.push({ val: R.cero, err: 'Nunca vale 0: se acerca al eje x sin tocarlo. ' + cR + '.' });
      otras.push({ val: R.todos, err: 'Ése es el dominio: x puede ser cualquier número, pero f(x) nunca es 0 ni negativa. ' + cR + '.' });
      otras.push({ val: { k: 'r:C', h: 'y ≥ ' + rac(C) }, err: 'En (0, ' + rac(C) + ') no está el punto más bajo: ' + lado + ', baja de ' + rac(C) + ' hacia 0. ' + cR + '.' });
      respaldo.push({ val: { k: 'r:a', h: 'y > ' + rac(a) }, err: 'La base no marca el rango. ' + cR + '.' });
    } else if (tipo === 'reflejo') {
      ask = 'Su reflejo en el eje y';
      enun = 'y = ' + fTxt(C, a);
      var ref = inv(a);
      correcta = funcion(C, ref, 'y = ');
      var cRef = 'El reflejo en el eje y cambia x por ' + MIN + 'x: ' + pot(a, MIN + 'x') + ' = ' + pot(ref, 'x') + '; queda y = ' + fTxt(C, ref);
      pasos = [resalta(cRef) + '.', 'Las dos pasan por (0, ' + rac(C) + ').'];
      fijas.push({ val: { k: 'neg', h: 'y = ' + MIN + fTxt(C, a) }, err: 'Ése es el reflejo en el eje x: queda abajo, con valores negativos. ' + cRef + '.' });
      otras.push({ val: { k: 'bneg', h: 'y = ' + coefTxt(C) + pot(neg(a), 'x') }, err: 'La base no puede ser negativa. ' + cRef + '.' });
      otras.push({ val: { k: 'ambos', h: 'y = ' + MIN + fTxt(C, ref) }, err: 'Volteaste de más: ése es el reflejo en los dos ejes. ' + cRef + '.' });
      if (!uno(C)) respaldo.push({ val: funcion(inv(C), ref, 'y = '), err: 'Se voltea la base, no ' + rac(C) + '. ' + cRef + '.' });
    } else {
      // Cuál es: la exponencial que pasa por (0, C) y (1, C · a), o, en el nivel 3, por (0, C) y (2, C · a²).
      ask = 'Elige su función';
      texto = true;
      var dos = nivel === 3 && coin(0.5);
      if (b[1] !== 1) C = Q(rint(1, 6) * Math.pow(b[1], dos ? 2 : 1));
      if (dos && a.d === 1 && a.n > 5) { a = Q(azar([2, 3, 4, 5])); crece = true; }
      var x1 = Q(dos ? 2 : 1), y1 = mul(C, potN(a, dos ? 2 : 1));
      if (tamano(y1) >= 1000 || tamano(C) >= 1000) return null;
      enun = 'La exponencial C · a<sup>x</sup> que pasa por ' + punto(cero, C).h + ' y ' + punto(x1, y1).h;
      correcta = funcion(C, a);
      var razon = div(y1, C);
      var cC = 'En x = 0 vale ' + rac(C) + ', así que C = ' + rac(C) + '. ' + (dos
        ? 'De x = 0 a x = 2 se multiplicó por ' + rac(razon) + ' en dos pasos: a<sup>2</sup> = ' + rac(razon) + ' y a = ' + rac(a)
        : 'De x = 0 a x = 1 se multiplicó por ' + rac(y1) + ' ÷ ' + rac(C) + ' = ' + rac(a) + ', así que a = ' + rac(a));
      pasos = [resalta(cC + ': f(x) = ' + fTxt(C, a)) + '.'];
      var pend = div(resta(y1, C), x1);
      var recta = { k: 'recta', h: 'f(x) = ' + (pend.n === 0 ? '' : (igual(pend, Q(1)) ? '' : igual(pend, Q(-1)) ? MIN : rac(pend)) + 'x + ') + rac(C) };
      fijas.push({ val: recta, err: 'Ésa es la recta que pasa por los dos puntos: suma lo mismo en cada paso. Una exponencial multiplica. ' + cC + '.' });
      if (dos) {
        otras.push({ val: funcion(C, razon), err: 'Falta la raíz: de x = 0 a x = 2 hay dos pasos, a · a = ' + rac(razon) + '. ' + cC + '.' });
        if (razon.d === 1 && razon.n % 2 === 0 && !igual(Q(razon.n / 2), a)) otras.push({ val: funcion(C, Q(razon.n / 2)), err: 'Dividiste entre 2; son dos pasos que se multiplican: a · a = ' + rac(razon) + '. ' + cC + '.' });
      }
      if (!uno(C) && tamano(y1) <= 1000) otras.push({ val: funcion(Q(1), y1), err: 'Falta C: en x = 0, ' + pot(y1, '0') + ' = 1, no ' + rac(C) + '. ' + cC + '.' });
      if (!uno(C) && C.d === 1 && a.d === 1 && !igual(a, C)) otras.push({ val: funcion(a, C), err: 'Cambiaste C y a: C es el valor en x = 0. ' + cC + '.' });
      otras.push({ val: funcion(C, inv(a)), err: (crece ? 'Sube de ' + rac(C) + ' a ' + rac(y1) + ': la base es mayor que 1. ' : 'Baja de ' + rac(C) + ' a ' + rac(y1) + ': la base es menor que 1. ') + cC + '.' });
      respaldo.push({ val: funcion(C, Q(a.n + 1, a.d)), err: cC + '.' });
    }
    var clave = 'gr:' + (uno(C) ? '' : claveQ(C) + '*') + claveQ(a);
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'La gráfica', ask: ask, pasos: pasos, texto: texto,
      datos: { tipo: 'grafica', subtipo: tipo, C: claveQ(C), a: claveQ(a), correcta: correcta.k, claves: [clave] }
    });
  }

  /* ================= fex-ecuaciones ================= */
  // Cada familia: la base p y el exponente más grande con p^j ≤ 1000; las bases de la izquierda son p^i.
  var FAM = [
    { p: 2, j: 9, i1: [1, 2, 3, 4], ifr: [-1, -2] },
    { p: 3, j: 6, i1: [1, 2, 3], ifr: [-1] },
    { p: 5, j: 4, i1: [1, 2], ifr: [] },
    { p: 10, j: 3, i1: [1], ifr: [] }
  ];
  function pp(p, j) { return j >= 0 ? Q(Math.pow(p, j)) : Q(1, Math.pow(p, -j)); }
  function ascii(x) { return x.d === 1 ? String(x.n) : x.n + '/' + x.d; }
  function asciiBase(a) { return a.d === 1 ? String(a.n) : '(' + a.n + '/' + a.d + ')'; }
  function asciiExp(k, c) { var s = linealAscii(k, c); return s === 'x' ? 'x' : '(' + s + ')'; }
  function opX(x) { return { k: 'q:' + claveQ(x), h: 'x = ' + rac(x) }; }

  function armaEcuaciones(nivel) {
    var tipo = sorteo(nivel === 1 ? [['misma', 1]]
      : nivel === 2 ? [['misma', 1], ['distinta', 3], ['k', 1]]
      : [['distinta', 2], ['kc', 3], ['coef', 2], ['dos', 2]]);
    var F = azar(nivel === 1 ? FAM : FAM.concat([FAM[0], FAM[1]])), p = F.p;
    var i, j, k = 1, c = 0, C = null, N = null, i2 = null;
    if (tipo === 'misma') {
      i = azar(F.i1);
      var mMax = Math.floor(F.j / i);
      var m = rint(0, mMax);
      // Con la misma base no hace falta otra: la base es a misma.
      p = Math.pow(p, i); i = 1; j = m;
      if (coin(nivel === 1 ? 0.55 : 0.4)) c = azar([-3, -2, -1, 1, 2, 3]);
    } else if (tipo === 'distinta' || tipo === 'k') {
      i = azar(F.i1.concat(F.ifr));
      do { j = rint(-F.j, F.j); } while (j === 0 && coin(0.8));
      if (tipo === 'k') { k = rint(2, 3); }
    } else if (tipo === 'kc') {
      i = azar(F.i1.concat(F.ifr));
      j = rint(-F.j, F.j);
      k = rint(1, 3); c = azar([-2, -1, 1, 2]);
    } else if (tipo === 'coef') {
      i = azar(F.i1);
      var a0 = pp(p, i), mm = rint(Math.min(2, Math.floor(F.j / i)), Math.max(1, Math.floor(F.j / i)));
      C = Q(rint(2, 9));
      N = mul(C, potN(a0, mm));
      if (tamano(N) > 5000) return null;
      j = i * mm;
    } else {
      // dos lados: (p^i)^(x + c) = (p^i2)^x  →  i(x + c) = i2·x  →  x = i·c / (i2 − i).
      var par = azar([[1, 2], [1, 3], [2, 3], [1, 4], [2, 4], [3, 4], [2, 1], [3, 1]]);
      if (F.i1.indexOf(par[0]) < 0 || F.i1.indexOf(par[1]) < 0) { F = FAM[0]; p = 2; }
      i = par[0]; i2 = par[1]; c = azar([-3, -2, -1, 1, 2, 3]);
      j = null;
    }
    var a = pp(p, i);
    var x, enun, clave, pasos = [], fijas = [], otras = [], respaldo = [];
    var P = function (e) { return p + '<sup>' + e + '</sup>'; };
    var conv = function () {
      var l = [];
      if (i !== 1) l.push(rac(a) + ' = ' + P(num(i)));
      return l;
    };
    if (tipo === 'dos') {
      var a2 = pp(p, i2);
      x = Q(i * c, i2 - i);
      enun = pot(a, lineal(1, c)) + ' = ' + pot(a2, 'x');
      clave = 'ec:' + asciiBase(a) + '^' + asciiExp(1, c) + '=' + asciiBase(a2) + '^x';
      var izq = lineal(i, i * c), der = lineal(i2, 0);
      var l2 = conv(); if (i2 !== 1) l2.push(rac(a2) + ' = ' + P(num(i2)));
      pasos.push('Con base ' + p + ': ' + l2.join(' y ') + '.');
      pasos.push(P(izq) + ' = ' + P(der) + ', así que ' + izq + ' = ' + der + '.');
      pasos.push(resalta(lineal(i - i2, 0) + ' = ' + num(-i * c) + ', x = ' + rac(x)) + '.');
      var todoD = pasos.join(' ');
      // El exponente de la base no se reparte: i·x + c = i2·x.
      if (i !== 1) fijas.push({ val: opX(Q(c, i2 - i)), err: 'El ' + i + ' multiplica a todo el exponente: ' + i + '(' + lineal(1, c) + ') = ' + izq + '. ' + todoD });
      otras.push({ val: opX(neg(x)), err: 'Al pasar un término al otro lado, cambia de signo. ' + todoD });
      otras.push({ val: opX(Q(i2 * c, i - i2)), err: 'Cambiaste los exponentes de lado: ' + rac(a) + ' = ' + P(num(i)) + ' va con x ' + (c > 0 ? '+ ' : MIN + ' ') + Math.abs(c) + '. ' + todoD });
      if (x.n !== 0 && Math.abs(x.n) !== x.d) otras.push({ val: opX(inv(x)), err: 'Volteaste la división. ' + todoD });
      respaldo.push({ val: opX(Q(c)), err: 'Las bases no son iguales: primero escribe las dos con base ' + p + '. ' + todoD });
      var compruebaD = function (y) {
        var e1 = mul(Q(i), suma(y, Q(c))), e2 = mul(Q(i2), y);
        return 'Comprueba: con x = ' + rac(y) + ', a la izquierda queda ' + P(expo(e1)) + ' y a la derecha ' + P(expo(e2)) + '. ' + todoD;
      };
      respaldo.push({ val: opX(suma(x, Q(1))), err: compruebaD(suma(x, Q(1))) });
      respaldo.push({ val: opX(resta(x, Q(1))), err: compruebaD(resta(x, Q(1))) });
    } else if (tipo === 'coef') {
      x = Q(j / i);
      var mR = x.n, base1 = a;
      enun = rac(C) + ' · ' + pot(base1, 'x') + ' = ' + rac(N);
      clave = 'ec:' + ascii(C) + '*' + asciiBase(base1) + '^x=' + ascii(N);
      var cociente = div(N, C);
      pasos.push('Primero divide entre ' + rac(C) + ': ' + pot(base1, 'x') + ' = ' + rac(N) + ' ÷ ' + rac(C) + ' = ' + rac(cociente) + '.');
      pasos.push(resalta(rac(cociente) + ' = ' + pot(base1, String(mR)) + ', así que x = ' + mR) + '.');
      fijas.push({ val: opX(cociente), err: rac(cociente) + ' es lo que vale ' + pot(base1, 'x') + ', no x: falta escribirlo como potencia. ' + pasos.join(' ') });
      otras.push({ val: opX(Q(mR - 1)), err: 'Cuenta los factores: ' + rac(cociente) + ' = ' + pot(base1, String(mR)) + '. ' + pasos.join(' ') });
      otras.push({ val: opX(Q(mR + 1)), err: 'Cuenta los factores: ' + rac(cociente) + ' = ' + pot(base1, String(mR)) + '. ' + pasos.join(' ') });
      otras.push({ val: opX(div(cociente, base1)), err: 'Dividiste entre la base; hay que escribir ' + rac(cociente) + ' como potencia de ' + rac(base1) + '. ' + pasos.join(' ') });
      respaldo.push({ val: opX(Q(mR + 2)), err: 'Cuenta los factores: ' + rac(cociente) + ' = ' + pot(base1, String(mR)) + '. ' + pasos.join(' ') });
      respaldo.push({ val: opX(Q(2 * mR)), err: 'Cuenta los factores: ' + rac(cociente) + ' = ' + pot(base1, String(mR)) + '. ' + pasos.join(' ') });
    } else {
      var b = pp(p, j);
      // i(kx + c) = j  →  x = (j − i·c) / (i·k)
      x = Q(j - i * c, i * k);
      enun = pot(a, lineal(k, c)) + ' = ' + rac(b);
      clave = 'ec:' + asciiBase(a) + '^' + asciiExp(k, c) + '=' + ascii(b);
      var lista = conv();
      if (j !== i && j !== 0) lista.push(rac(b) + ' = ' + P(num(j)));
      if (j === 0) lista = conv().concat(['1 = ' + P('0')]);
      if (lista.length) pasos.push('Con base ' + p + ': ' + lista.join(' y ') + '.');
      var izq2 = lineal(i * k, i * c);
      pasos.push(P(izq2) + ' = ' + P(num(j)) + ', así que ' + izq2 + ' = ' + num(j) + '.');
      if (i * c !== 0) pasos.push(lineal(i * k, 0) + ' = ' + num(j) + (i * c > 0 ? ' ' + MIN + ' ' : ' + ') + Math.abs(i * c) + ' = ' + num(j - i * c) + '.');
      // El último renglón ya dice x = … si el coeficiente de x es 1; si no, se divide.
      if (i * k !== 1) pasos.push('x = ' + rac(x) + '.');
      pasos[pasos.length - 1] = resalta(pasos[pasos.length - 1].slice(0, -1)) + '.';
      var todo = pasos.join(' ');
      // Una falsa se explica sustituyéndola: con x = y, el lado izquierdo no da b.
      var comprueba = function (y) {
        var ee = suma(mul(Q(k), y), Q(c)), vv = potQ(a, ee);
        return 'Comprueba: con x = ' + rac(y) + ', ' + pot(a, expo(ee)) + (vv && tamano(vv) <= 1e6 ? ' = ' + rac(vv) : '') + ', no ' + rac(b) + '. ' + todo;
      };
      if (tipo === 'misma' && c === 0 && j >= 2) {
        var rb = raizEntera(b.n, 2);
        if (rb !== null && rb !== j) fijas.push({ val: opX(Q(rb)), err: 'Resolviste x² = ' + rac(b) + '; aquí x es el exponente: cuántas veces se multiplica ' + rac(a) + '. ' + todo });
      }
      if (tipo === 'misma' && c !== 0) otras.push({ val: opX(Q(j)), err: 'Falta pasar el ' + (c > 0 ? '+' : MIN) + Math.abs(c) + ': ' + lineal(1, c) + ' = ' + num(j) + '. ' + todo });
      if (j === 0 && c === 0 && k === 1) {
        fijas.push({ val: opX(Q(1)), err: pot(a, '1') + ' = ' + rac(a) + ', no 1: lo que vale 1 es ' + pot(a, '0') + '. ' + todo });
        otras.push({ val: { k: 'nada', h: 'No tiene solución' }, err: 'Sí la tiene: todo número elevado a la 0 vale 1. ' + todo });
        otras.push({ val: opX(a), err: 'x es el exponente, no la base. ' + todo });
      }
      // Dividir en lugar de igualar bases.
      var cociente2 = div(b, a);
      if (c === 0 && k === 1 && a.d === 1 && cociente2.d === 1 && cociente2.n <= 500 && j !== 0) otras.push({ val: opX(cociente2), err: 'Dividiste ' + rac(b) + ' entre ' + rac(a) + '; hay que escribir los dos lados como potencias de la misma base. ' + todo });
      // Sin convertir la base de la izquierda: usó el exponente de b en base p.
      if (i !== 1) fijas.push({ val: opX(Q(j - c, k)), err: 'Usaste el exponente de ' + rac(b) + ' en base ' + p + ', pero la base de la izquierda es ' + rac(a) + ' = ' + P(num(i)) + '. ' + todo });
      if (x.n !== 0) otras.push({ val: opX(neg(x)), err: j < 0 || i < 0 ? 'Una fracción es una potencia con exponente negativo: ' + (j < 0 ? rac(b) + ' = ' + P(num(j)) : rac(a) + ' = ' + P(num(i))) + '. ' + todo : comprueba(neg(x)) });
      if (x.n !== 0 && Math.abs(x.n) !== x.d) otras.push({ val: opX(inv(x)), err: 'Volteaste la división. ' + todo });
      if (c !== 0) otras.push({ val: opX(Q(j + i * c, i * k)), err: 'Al pasar ' + (c > 0 ? '+' : MIN) + Math.abs(i * c) + ' al otro lado, cambia de signo. ' + todo });
      if (k !== 1) otras.push({ val: opX(Q((j - i * c) * k, i)), err: 'Multiplicaste por ' + k + ' en lugar de dividir. ' + todo });
      respaldo.push({ val: opX(suma(x, Q(1))), err: comprueba(suma(x, Q(1))) });
      respaldo.push({ val: opX(resta(x, Q(1))), err: comprueba(resta(x, Q(1))) });
      respaldo.push({ val: opX(Q(2 * x.n, x.d)), err: comprueba(Q(2 * x.n, x.d)) });
    }
    return armar(enun, opX(x), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Ecuaciones', ask: 'Resuelve',
      pasos: pasos,
      datos: { tipo: 'ecuaciones', subtipo: tipo, p: p, i: i, i2: i2, j: j, k: k, c: c, C: C && claveQ(C), N: N && claveQ(N), correcta: opX(x).k, claves: [clave] }
    });
  }

  /* ================= fex-crecimiento ================= */
  // Los contextos: crecen (se duplica o se triplica) o decrecen (se reduce a la mitad). T: la unidad de tiempo
  // (singular, plural); ks: cuánto puede durar un paso; Cs: los valores del principio; u(N): una cantidad con su
  // unidad; las frases arman el enunciado.
  var CTX = [
    { id: 'bacterias', crece: true, T: ['hora', 'horas'], ks: [1, 2, 3, 4, 5, 6], Cs: [100, 200, 300, 400, 500, 600, 800, 1000, 1500, 2000, 2500, 3000, 5000],
      u: function (N) { return miles(N) + ' bacterias'; },
      ini: function (C, ritmo) { return 'Hay ' + miles(C) + ' bacterias en un cultivo y la cantidad ' + ritmo + '.'; },
      cuanto: function (t) { return '¿Cuántas habrá en ' + t + '?'; },
      cuando: function (N) { return '¿En cuántas horas habrá ' + miles(N) + '?'; },
      desde: function (N, t, ritmo) { return 'A las ' + t + ' hay ' + miles(N) + ' bacterias en un cultivo, y la cantidad ' + ritmo + '. ¿Con cuántas empezó?'; } },
    { id: 'seguidores', crece: true, T: ['mes', 'meses'], ks: [1, 2, 3], Cs: [200, 300, 400, 500, 600, 700, 800, 900, 1000, 1200, 1500, 2000],
      u: function (N) { return miles(N) + ' seguidores'; },
      ini: function (C, ritmo) { return 'Una cuenta tiene ' + miles(C) + ' seguidores y la cifra ' + ritmo + '.'; },
      cuanto: function (t) { return '¿Cuántos tendrá en ' + t + '?'; },
      cuando: function (N) { return '¿En cuántos meses tendrá ' + miles(N) + '?'; },
      desde: function (N, t, ritmo) { return 'Una cuenta llegó a ' + miles(N) + ' seguidores en ' + t + ', y la cantidad ' + ritmo + '. ¿Cuántos tenía al principio?'; } },
    { id: 'noticia', crece: true, T: ['hora', 'horas'], ks: [1, 2], Cs: [50, 100, 150, 200, 250, 300, 400, 500, 600, 750, 1000],
      u: function (N) { return miles(N) + ' personas'; },
      ini: function (C, ritmo) { return miles(C) + ' personas compartieron una noticia y la cifra ' + ritmo + '.'; },
      cuanto: function (t) { return '¿Cuántas serán en ' + t + '?'; },
      cuando: function (N) { return '¿En cuántas horas serán ' + miles(N) + '?'; },
      desde: function (N, t, ritmo) { return 'En ' + t + ', una noticia llegó a ' + miles(N) + ' personas, y el número ' + ritmo + '. ¿Cuántas la tenían al principio?'; } },
    { id: 'algas', crece: true, T: ['día', 'días'], ks: [1, 2, 3, 4, 5], Cs: [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50],
      u: function (N) { return miles(N) + ' m²'; },
      ini: function (C, ritmo) { return 'Unas algas cubren ' + miles(C) + ' m² de un lago y el área ' + ritmo + '.'; },
      cuanto: function (t) { return '¿Cuántos m² cubrirán en ' + t + '?'; },
      cuando: function (N) { return '¿En cuántos días cubrirán ' + miles(N) + ' m²?'; },
      desde: function (N, t, ritmo) { return 'En ' + t + ', unas algas llegaron a cubrir ' + miles(N) + ' m² de un lago, y el área ' + ritmo + '. ¿Cuánto cubrían al principio?'; } },
    { id: 'video', crece: true, T: ['día', 'días'], ks: [1, 2, 3], Cs: [100, 200, 300, 400, 500, 600, 800, 1000, 2000, 3000],
      u: function (N) { return miles(N) + ' vistas'; },
      ini: function (C, ritmo) { return 'Un video tiene ' + miles(C) + ' vistas y la cifra ' + ritmo + '.'; },
      cuanto: function (t) { return '¿Cuántas vistas tendrá en ' + t + '?'; },
      cuando: function (N) { return '¿En cuántos días tendrá ' + miles(N) + '?'; },
      desde: function (N, t, ritmo) { return 'Un video llegó a ' + miles(N) + ' vistas en ' + t + ', y la cantidad ' + ritmo + '. ¿Cuántas tenía al principio?'; } },
    { id: 'medicamento', crece: false, T: ['hora', 'horas'], ks: [2, 3, 4, 5, 6, 8], Cs: [80, 160, 200, 240, 320, 400, 480, 600, 640, 800, 960, 1000],
      u: function (N) { return miles(N) + ' mg'; },
      ini: function (C, ritmo) { return 'Una dosis de ' + miles(C) + ' mg de un medicamento ' + ritmo + '.'; },
      cuanto: function (t) { return '¿Cuántos mg quedan a las ' + t + '?'; },
      cuando: function (N) { return '¿A las cuántas horas quedan ' + miles(N) + ' mg?'; },
      desde: function (N, t, ritmo) { return 'A las ' + t + ' quedan ' + miles(N) + ' mg de un medicamento, que ' + ritmo + ' en la sangre. ¿De cuántos mg fue la dosis?'; } },
    { id: 'auto', crece: false, T: ['año', 'años'], ks: [2, 3, 4, 5, 6], Cs: [160000, 240000, 320000, 400000, 480000, 560000, 640000, 800000],
      u: function (N) { return '$' + miles(N); },
      ini: function (C, ritmo) { return 'Un auto nuevo vale $' + miles(C) + ' y su valor ' + ritmo + '.'; },
      cuanto: function (t) { return '¿Cuánto valdrá en ' + t + '?'; },
      cuando: function (N) { return '¿En cuántos años valdrá $' + miles(N) + '?'; },
      desde: function (N, t, ritmo) { return 'Un auto vale $' + miles(N) + ' a los ' + t + ', y su valor ' + ritmo + '. ¿Cuánto valía nuevo?'; } },
    { id: 'computadora', crece: false, T: ['año', 'años'], ks: [1, 2, 3], Cs: [16000, 24000, 32000, 40000, 48000, 64000, 80000],
      u: function (N) { return '$' + miles(N); },
      ini: function (C, ritmo) { return 'Una computadora vale $' + miles(C) + ' y su valor ' + ritmo + '.'; },
      cuanto: function (t) { return '¿Cuánto valdrá en ' + t + '?'; },
      cuando: function (N) { return '¿En cuántos años valdrá $' + miles(N) + '?'; },
      desde: function (N, t, ritmo) { return 'Una computadora vale $' + miles(N) + ' a los ' + t + ', y su valor ' + ritmo + '. ¿Cuánto valía nueva?'; } },
    { id: 'pelota', crece: false, T: ['rebote', 'rebotes'], ks: [1], Cs: [160, 192, 240, 256, 320, 384, 400, 480, 512, 640],
      u: function (N) { return miles(N) + ' cm'; },
      ini: function (C) { return 'Una pelota cae de ' + miles(C) + ' cm y cada rebote sube la mitad del anterior.'; },
      cuanto: function (t) { return '¿Cuánto sube después de ' + t + '?'; },
      cuando: function (N) { return '¿Tras cuántos rebotes sube ' + miles(N) + ' cm?'; },
      desde: function (N, t) { return 'Tras ' + t + ' una pelota sube ' + miles(N) + ' cm; cada rebote sube la mitad que el anterior. ¿De qué altura cayó?'; } }
  ];
  function tiempo(ctx, t) { return miles(t) + ' ' + (t === 1 ? ctx.T[0] : ctx.T[1]); }
  function ritmoDe(ctx, a, k) {
    var cada = k === 1 ? 'cada ' + ctx.T[0] : 'cada ' + tiempo(ctx, k);
    if (a === 2) return 'se duplica ' + cada;
    if (a === 3) return 'se triplica ' + cada;
    return 'se reduce a la mitad ' + cada;
  }

  function armaCrecimiento(nivel) {
    var tipo = sorteo(nivel === 1 ? [['cuanto', 1]]
      : nivel === 2 ? [['cuanto', 4], ['cuando', 3], ['formula', 2]]
      : [['cuanto', 3], ['cuando', 3], ['formula', 1], ['inicio', 3]]);
    var ctx = azar(nivel === 1 ? CTX.filter(function (q) { return q.id !== 'auto'; }) : CTX);
    var aNum = ctx.crece ? (coin(0.6) ? 2 : 3) : 1;
    var a = ctx.crece ? Q(aNum) : Q(1, 2);
    var k = nivel === 1 ? 1 : azar(ctx.ks);
    var nMax = ctx.crece ? (aNum === 2 ? 6 : 4) : 5;
    var n = rint(tipo === 'cuando' || tipo === 'inicio' ? 2 : 1, nMax);
    var C, posibles = ctx.Cs.filter(function (c) {
      var v = mul(Q(c), potN(a, n));
      return v.d === 1 && v.n <= 1000000 && (ctx.crece || v.n >= 1);
    });
    if (!posibles.length) return null;
    C = azar(posibles);
    var t = n * k, Nq = mul(Q(C), potN(a, n)), N = Nq.n;
    var ritmo = ritmoDe(ctx, aNum, k);
    var aBase = ctx.crece ? String(aNum) : '(' + apilada('1', '2') + ')';
    var eTxt = k === 1 ? 't' : 't/' + k;
    var formula = 'f(t) = ' + miles(C) + ' · ' + aBase + '<sup>' + eTxt + '</sup>';
    var pasoTxt = k === 1 ? (ctx.crece ? 'Por ' + aNum + ' en cada ' + ctx.T[0] : 'Entre 2 en cada ' + ctx.T[0]) + ': ' + formula + '.'
      : 'Un paso cada ' + tiempo(ctx, k) + ': ' + formula + '.';
    var U = function (v) { return ctx.u(v); };
    var qv = function (v) { return { k: 'n:' + v, h: U(v) }; };
    var qt = function (v) { return { k: 't:' + v, h: tiempo(ctx, v) }; };
    var fijas = [], otras = [], respaldo = [], correcta, enun, ask, pasos, aEn = ctx.crece ? aNum : 2;
    var entero = function (q) { return q && q.d === 1 && q.n > 0 && q.n <= 1e7 ? q.n : null; };
    var cuentaPaso = function (m) { return ctx.crece ? miles(C) + ' · ' + aNum + '<sup>' + m + '</sup>' : miles(C) + ' ÷ 2<sup>' + m + '</sup>'; };

    if (tipo === 'cuanto') {
      ask = 'Resuelve';
      enun = ctx.ini(C, ritmo) + ' ' + ctx.cuanto(tiempo(ctx, t));
      correcta = qv(N);
      var cN = 'f(' + miles(t) + ') = ' + miles(C) + ' · ' + aBase + '<sup>' + n + '</sup> = ' + miles(C) + ' · ' + rac(potN(a, n)) + ' = ' + U(N);
      pasos = [pasoTxt, k === 1 ? null : t + ' ÷ ' + k + ' = ' + n + ' pasos.', resalta(cN) + '.'];
      var todo = pasos.filter(Boolean).join(' ');
      if (ctx.crece) {
        if (n >= 2) fijas.push({ val: qv(C * aNum * n), err: 'Multiplicaste por ' + aNum + ' · ' + n + '; se multiplica por ' + aNum + ' en cada paso: ' + aNum + '<sup>' + n + '</sup>. ' + todo });
        otras.push({ val: qv(C + C * (aNum - 1) * n), err: 'Sumaste ' + miles(C * (aNum - 1)) + ' en cada paso: eso es una recta. ' + (aNum === 2 ? 'Duplicar' : 'Triplicar') + ' es multiplicar. ' + todo });
        if (k !== 1 && entero(mul(Q(C), potN(a, t)))) otras.push({ val: qv(entero(mul(Q(C), potN(a, t)))), err: 'Falta dividir entre ' + k + ': en ' + tiempo(ctx, t) + ' hay ' + n + ' pasos, no ' + t + '. ' + todo });
        otras.push({ val: qv(C * Math.pow(aNum, n - 1)), err: 'Te faltó un paso. ' + todo });
        otras.push({ val: qv(C + aNum * n), err: (aNum === 2 ? 'Duplicar' : 'Triplicar') + ' no es sumar ' + aNum + ': es multiplicar por ' + aNum + ' en cada paso. ' + todo });
        respaldo.push({ val: qv(C * Math.pow(aNum, n + 1)), err: 'Te sobró un paso. ' + todo });
      } else {
        if (n >= 2 && entero(Q(C, 2 * n))) fijas.push({ val: qv(entero(Q(C, 2 * n))), err: 'Dividiste entre 2 · ' + n + '; se divide entre 2 en cada paso: 2<sup>' + n + '</sup>. ' + todo });
        if (k !== 1 && entero(Q(C, Math.pow(2, t)))) otras.push({ val: qv(entero(Q(C, Math.pow(2, t)))), err: 'Falta dividir entre ' + k + ': en ' + tiempo(ctx, t) + ' hay ' + n + ' pasos, no ' + t + '. ' + todo });
        if (C * Math.pow(2, n) <= 1e7) otras.push({ val: qv(C * Math.pow(2, n)), err: 'Se reduce: el factor es ½, no 2. ' + todo });
        if (entero(Q(C, Math.pow(2, n - 1)))) otras.push({ val: qv(C / Math.pow(2, n - 1)), err: 'Te faltó un paso. ' + todo });
        if (entero(Q(C, Math.pow(2, n + 1)))) respaldo.push({ val: qv(C / Math.pow(2, n + 1)), err: 'Te sobró un paso. ' + todo });
        respaldo.push({ val: qv(C / 2), err: 'Ése es lo que queda después de un paso. ' + todo });
      }
    } else if (tipo === 'cuando') {
      ask = 'Resuelve';
      enun = ctx.ini(C, ritmo) + ' ' + ctx.cuando(N);
      correcta = qt(t);
      var razon = ctx.crece ? N / C : C / N;
      var cE = ctx.crece
        ? miles(C) + ' · ' + aNum + '<sup>' + eTxt + '</sup> = ' + miles(N) + ', así que ' + aNum + '<sup>' + eTxt + '</sup> = ' + miles(razon) + ' = ' + aNum + '<sup>' + n + '</sup>.'
        : miles(C) + ' · ' + aBase + '<sup>' + eTxt + '</sup> = ' + miles(N) + ', así que ' + aBase + '<sup>' + eTxt + '</sup> = ' + apilada('1', miles(razon)) + ' = ' + aBase + '<sup>' + n + '</sup>.';
      var cT = k === 1 ? 't = ' + n : 't/' + k + ' = ' + n + ' y t = ' + t;
      pasos = [cE, resalta(cT) + ': ' + tiempo(ctx, t) + '.'];
      var todo2 = pasos.join(' ');
      if (k !== 1) fijas.push({ val: qt(n), err: 'Ése es el número de pasos, t/' + k + '; cada paso dura ' + tiempo(ctx, k) + '. ' + todo2 });
      if (razon <= 500) otras.push({ val: qt(razon * k), err: miles(razon) + ' es lo que vale ' + aEn + '<sup>' + eTxt + '</sup>, no ' + eTxt + ': falta escribirlo como potencia de ' + aEn + '. ' + todo2 });
      otras.push({ val: qt((n + 1) * k), err: 'Te sobró un paso. ' + todo2 });
      otras.push({ val: qt((n - 1) * k), err: 'Te faltó un paso. ' + todo2 });
      if (n >= 2 && razon % aEn === 0 && razon / aEn !== n) otras.push({ val: qt(razon / aEn * k), err: 'Dividiste ' + miles(razon) + ' entre ' + aEn + '; hay que contar cuántas veces se multiplica: ' + miles(razon) + ' = ' + aEn + '<sup>' + n + '</sup>. ' + todo2 });
      respaldo.push({ val: qt((n + 2) * k), err: todo2 });
    } else if (tipo === 'inicio') {
      ask = 'Resuelve';
      enun = ctx.desde(N, tiempo(ctx, t), ritmo);
      correcta = qv(C);
      var cI = ctx.crece
        ? miles(N) + ' = C · ' + aNum + '<sup>' + n + '</sup> = C · ' + miles(Math.pow(aNum, n)) + ', así que C = ' + miles(N) + ' ÷ ' + miles(Math.pow(aNum, n)) + ' = ' + U(C)
        : miles(N) + ' = C · ' + aBase + '<sup>' + n + '</sup> = ' + apilada('C', miles(Math.pow(2, n))) + ', así que C = ' + miles(N) + ' · ' + miles(Math.pow(2, n)) + ' = ' + U(C);
      pasos = [k === 1 ? n + ' pasos.' : t + ' ÷ ' + k + ' = ' + n + ' pasos.', resalta(cI) + '.'];
      var todo3 = pasos.join(' ');
      if (ctx.crece) {
        if (N * Math.pow(aNum, n) <= 1e8) fijas.push({ val: qv(N * Math.pow(aNum, n)), err: 'Hacia atrás se divide: ' + (aNum === 2 ? 'se duplicaba' : 'se triplicaba') + ' hacia adelante. ' + todo3 });
        if (entero(Q(N, aNum * n)) && n >= 2) otras.push({ val: qv(entero(Q(N, aNum * n))), err: 'Dividiste entre ' + aNum + ' · ' + n + '; hay que dividir entre ' + aNum + '<sup>' + n + '</sup>. ' + todo3 });
        otras.push({ val: qv(N / aNum), err: 'Deshiciste un solo paso; son ' + n + '. ' + todo3 });
        if (entero(Q(N, Math.pow(aNum, n - 1)))) otras.push({ val: qv(N / Math.pow(aNum, n - 1)), err: 'Te faltó un paso. ' + todo3 });
        if (entero(Q(N, Math.pow(aNum, n + 1)))) respaldo.push({ val: qv(N / Math.pow(aNum, n + 1)), err: 'Te sobró un paso. ' + todo3 });
      } else {
        if (entero(Q(N, Math.pow(2, n)))) fijas.push({ val: qv(N / Math.pow(2, n)), err: 'Hacia atrás se multiplica: se reducía a la mitad hacia adelante. ' + todo3 });
        otras.push({ val: qv(N * 2 * n), err: 'Multiplicaste por 2 · ' + n + '; hay que multiplicar por 2<sup>' + n + '</sup>. ' + todo3 });
        otras.push({ val: qv(N * 2), err: 'Deshiciste un solo paso; son ' + n + '. ' + todo3 });
        otras.push({ val: qv(N * Math.pow(2, n - 1)), err: 'Te faltó un paso. ' + todo3 });
        respaldo.push({ val: qv(N * Math.pow(2, n + 1)), err: 'Te sobró un paso. ' + todo3 });
      }
    } else {
      ask = 'Fórmula, con el tiempo en ' + ctx.T[1];
      enun = ctx.ini(C, ritmo);
      t = 'f';
      var fo = function (cTxt, bTxt, e) { return { k: 'fo:' + cTxt + '|' + bTxt + '|' + e, h: 'f(t) = ' + cTxt + ' · ' + bTxt + '<sup>' + e + '</sup>' }; };
      correcta = fo(miles(C), aBase, eTxt);
      var cF = 'Empieza en ' + miles(C) + ' y ' + (ctx.crece ? 'se multiplica por ' + aNum : 'se divide entre 2') + ' cada ' + (k === 1 ? ctx.T[0] : tiempo(ctx, k)) + ': ' + formula;
      pasos = [resalta(cF) + '.', k === 1 ? null : 'El exponente t/' + k + ' cuenta cuántos pasos de ' + tiempo(ctx, k) + ' caben en t.'];
      var todo4 = pasos.filter(Boolean).join(' ');
      var otroBase = ctx.crece ? '(' + apilada('1', String(aNum)) + ')' : '2';
      fijas.push({ val: fo(miles(C), otroBase, eTxt), err: (ctx.crece ? 'Crece: el factor es ' + aNum + ', no ' + apilada('1', String(aNum)) + '. ' : 'Se reduce: el factor es ½, no 2. ') + todo4 });
      if (k !== 1) {
        otras.push({ val: fo(miles(C), aBase, k + 't'), err: 'Es t entre ' + k + ', no por ' + k + ': cada paso dura ' + tiempo(ctx, k) + '. ' + todo4 });
        otras.push({ val: fo(miles(C), aBase, 't'), err: 'Falta dividir entre ' + k + ': cada paso dura ' + tiempo(ctx, k) + '. ' + todo4 });
      }
      if (C <= 100000) otras.push({ val: fo(ctx.crece ? String(aNum) : apilada('1', '2'), miles(C), eTxt), err: 'Cambiaste C y a: C es el valor del principio y a, el factor de cada paso. ' + todo4 });
      respaldo.push({ val: fo(miles(C), String(ctx.crece ? aNum + 1 : 3), eTxt), err: todo4 });
      respaldo.push({ val: fo(miles(C), aBase, '2t'), err: todo4 });
    }
    var clave = 'cr:' + C + ',' + claveQ(a) + ',' + k + ',' + t;
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Crecimiento', ask: ask, pasos: pasos, texto: true,
      datos: { tipo: 'crecimiento', subtipo: tipo, ctx: ctx.id, C: C, a: claveQ(a), k: k, n: n, t: t, N: N, correcta: correcta.k, claves: [clave] }
    });
  }

  M.GENERADORES['fex-evalua'] = sinRepetir(armaEvalua);
  M.GENERADORES['fex-grafica'] = sinRepetir(armaGrafica);
  M.GENERADORES['fex-ecuaciones'] = sinRepetir(armaEcuaciones);
  M.GENERADORES['fex-crecimiento'] = sinRepetir(armaCrecimiento);
})();
