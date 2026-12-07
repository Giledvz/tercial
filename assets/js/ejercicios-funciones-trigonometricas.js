/*
 * ejercicios-funciones-trigonometricas.js — generadores de la semana 13 (Matemáticas): los radianes, el seno y
 * el coseno en el círculo completo, y la amplitud y el periodo de y = A sen(Bx) y y = A cos(Bx), para la
 * práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después
 * de él. Tres generadores, con tres niveles cada uno:
 *
 *   ftr-radianes  grados ↔ radianes con un paréntesis, en los dos sentidos, con múltiplos de 5° hasta 720°.
 *                 Nivel 1: la mitad de las veces un notable hasta 360°; nivel 2: cualquier múltiplo de 5°;
 *                 nivel 3: también ángulos negativos. Los errores: usar 90° o 360° en lugar de 180°, voltear
 *                 el paréntesis, olvidar la π, no dividir entre 180°, olvidar el número de arriba o el de
 *                 abajo de la fracción.
 *   ftr-circulo   el círculo completo. El seno o el coseno de un notable (múltiplos de 30° y de 45°), en grados
 *                 o en radianes; el cuadrante de un ángulo y sus signos; y con sen² θ + cos² θ = 1, la otra
 *                 razón a partir de una (ternas como 3-4-5 o valores como ⅓, con su raíz). Nivel 1: notables
 *                 de 0° a 360° y cuadrantes hasta 720°; nivel 2: también más de una vuelta, radianes y
 *                 Pitágoras; nivel 3: también ángulos negativos y la terna 8-15-17. Los errores: el signo del
 *                 cuadrante, tomar la otra razón, medir el ángulo de referencia hasta el eje vertical, girar
 *                 en el sentido de las manecillas, contar mal los cuadrantes, olvidar la raíz, restar sin
 *                 los cuadrados y quedarse con el signo equivocado.
 *   ftr-amplitud  y = A sen(Bx) y y = A cos(Bx), con B > 0. Nivel 1: la amplitud y el periodo, con A positiva y
 *                 B entero o ½; nivel 2: también el rango, A negativa, B = ⅓ o ¼, y al revés: la función con
 *                 su amplitud y su periodo; nivel 3: también B = ⅔, 3/2, ¾ o 4/3, el periodo en grados y dónde
 *                 está el primer máximo. Los errores: la amplitud negativa, confundir A con B, la altura de
 *                 pico a pico, multiplicar 2π por B, usar π en lugar de 2π, creer que A cambia el periodo o
 *                 que B cambia el rango, y voltear o intercambiar A y B.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una
 * correcta, y cada falsa es un error real con su explicación. meta.datos guarda los números del ejercicio para
 * comprobarlo con un script aparte. Toda la aritmética es exacta: cada valor es (n/d)·√r, ya simplificado, y
 * cada ángulo en radianes es una fracción simplificada de π. Ninguno repite un ejemplo resuelto de la lección
 * (EN_LA_LECCION) ni un ejercicio de la tarea (EN_LA_TAREA, que se llena cuando la tarea exista).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';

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
  function neg(a) { return ex(-a.n, a.d, a.r); }
  function conSigno(a, s) { return ex(s * Math.abs(a.n), a.d, a.r); }
  function clave(x) { return x.n + '/' + x.d + 'r' + x.r; }
  function mod360(g) { return ((g % 360) + 360) % 360; }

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
  function apilada(arriba, abajo) {
    return '<span class="fr"><span class="fr__n">' + arriba + '</span><span class="fr__d">' + abajo + '</span></span>';
  }
  // El paréntesis de una conversión, con su fracción adentro.
  function parentesis(arriba, abajo) {
    return '<span class="conv-pot"><span class="conv-par">(</span>' + apilada(arriba, abajo) + '<span class="conv-par">)</span></span>';
  }
  function arriba(x) { var a = Math.abs(x.n); return x.r === 1 ? String(a) : (a === 1 ? '' : a) + '√' + x.r; }
  // (n/d)·√r como se escribe en el pizarrón: «√3» sobre «2», «−½», «1».
  function exacto(x) { return (x.n < 0 ? MIN : '') + (x.d === 1 ? arriba(x) : apilada(arriba(x), x.d)); }
  function par(x) { return x.n < 0 ? '(' + exacto(x) + ')' : exacto(x); }
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  function grados(g) { return num(g) + '°'; }
  // n/d de π, simplificada: «2π» sobre «3», «π», «−π» sobre «6», «4π».
  function piFrac(n, d) {
    var g = gcd(n, d) || 1; n /= g; d /= g;
    if (n === 0) return '0';
    var a = Math.abs(n), arribaPi = (a === 1 ? '' : a) + 'π';
    return (n < 0 ? MIN : '') + (d === 1 ? arribaPi : apilada(arribaPi, d));
  }
  function claveP(n, d) { var g = gcd(n, d) || 1; return 'p:' + n / g + '/' + d / g; }
  function radDe(g) { return piFrac(g, 180); }
  // El último resultado de una cuenta, en negritas: «… = <b>−½</b>».
  function resalta(s) { var i = s.lastIndexOf(' = '); return i < 0 ? s : s.slice(0, i + 3) + '<b>' + s.slice(i + 3) + '</b>'; }

  /* ---------- Respuestas: { k: clave para comparar, h: lo que se ve } ---------- */
  function valor(x) { return { k: 'x:' + clave(x), h: exacto(x) }; }

  /* ---------- El círculo: valores exactos, cuadrantes y ángulo de referencia ---------- */
  var SEN_REF = { 0: ex(0), 30: ex(1, 2), 45: ex(1, 2, 2), 60: ex(1, 2, 3), 90: ex(1) };
  var EJES = { 0: { sen: 0, cos: 1, p: '(1, 0)' }, 90: { sen: 1, cos: 0, p: '(0, 1)' }, 180: { sen: 0, cos: -1, p: '(' + MIN + '1, 0)' }, 270: { sen: -1, cos: 0, p: '(0, ' + MIN + '1)' } };
  var ROMANO = ['', 'I', 'II', 'III', 'IV'];
  var SIGNOS = ['', '(+, +)', '(' + MIN + ', +)', '(' + MIN + ', ' + MIN + ')', '(+, ' + MIN + ')'];   // (cos, sen)
  function cuadrante(n) { return n < 90 ? 1 : n < 180 ? 2 : n < 270 ? 3 : 4; }
  function referencia(n) { var q = cuadrante(n); return q === 1 ? n : q === 2 ? 180 - n : q === 3 ? n - 180 : 360 - n; }
  function signo(f, q) { return f === 'sen' ? (q <= 2 ? 1 : -1) : (q === 1 || q === 4 ? 1 : -1); }
  function trig(f, g) {
    var n = mod360(g);
    if (n % 90 === 0) return ex(EJES[n][f]);
    var r = referencia(n), V = f === 'sen' ? SEN_REF[r] : SEN_REF[90 - r];
    return conSigno(V, signo(f, cuadrante(n)));
  }
  // «En el III: 210° − 180° = 30°.»
  function cuentaReferencia(n) {
    var q = cuadrante(n), r = referencia(n);
    if (q === 1) return n + '° está en el I: es su propio ángulo de referencia.';
    var c = q === 2 ? '180° ' + MIN + ' ' + n + '°' : q === 3 ? n + '° ' + MIN + ' 180°' : '360° ' + MIN + ' ' + n + '°';
    return n + '° está en el ' + ROMANO[q] + '; su referencia es ' + c + ' = ' + r + '°.';
  }
  // De un ángulo cualquiera a uno de 0° a 360°: «570° − 360° = 210°», «−30° + 360° = 330°».
  function cuentaVuelta(g) {
    var n = mod360(g);
    if (g >= 0 && g < 360) return null;
    if (g === 360) return '360° es una vuelta completa: cae donde 0°.';
    var k = (g - n) / 360;
    return g > 0 ? grados(g) + ' ' + MIN + ' ' + (k === 1 ? '' : k + ' · ') + '360° = ' + n + '°: es el mismo punto.'
      : grados(g) + ' + ' + (k === -1 ? '' : -k + ' · ') + '360° = ' + n + '°: es el mismo punto.';
  }

  /* ---------- Lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: los ejemplos resueltos de matematicas/funciones-trigonometricas.html: las conversiones de las
     reglas y del ejemplo 1, sen 210°, sen 390° y sen 330°, los cuadrantes que la lección ubica, el valor con
     Pitágoras y las funciones de las reglas, de las trampas y del ejemplo 2. No entran las tablas de los notables
     (30° = π/6, …) ni la de los ejes (sen 270° = −1, …): son la referencia que la práctica repasa.
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-funciones-trigonometricas.html),
     sacadas de sus datos; se llena cuando la tarea exista.
     Cómo se arma cada clave (las dos listas usan las mismas; un ángulo va siempre en grados, como entero, con
     el guion de teclado si es negativo):
       'conv:g'      una conversión entre grados y radianes, en cualquiera de los dos sentidos, con g el ángulo en
                     grados: 120° → 2π/3 rad o 2π/3 rad → 120° dan 'conv:120'; −150° ↔ −5π/6 da 'conv:-150'.
                     La usa ftr-radianes.
       'val:f,g'     el seno o el coseno de un ángulo, con f = sen o cos y g en grados tal como lo da el
                     ejercicio (sin quitarle vueltas): sen 210° → 'val:sen,210'; cos 11π/6 → 'val:cos,330';
                     sen 570° → 'val:sen,570'; cos(−π/4) → 'val:cos,-45'. La usa ftr-circulo.
       'cuad:g'      el cuadrante (y sus signos) de un ángulo g en grados, tal como lo da el ejercicio:
                     250° → 'cuad:250'; 7π/4 → 'cuad:315'. La usa ftr-circulo.
       'pit:f,v,Q'   con sen² θ + cos² θ = 1: la razón f que te dan (sen o cos), su valor sin signo v como
                     fracción n/d (los valores que se dan no llevan raíz) y el cuadrante Q (1 a 4):
                     sen θ = 3/5 en el II → 'pit:sen,3/5,2'; cos θ = −1/3 en el III → 'pit:cos,1/3,3'.
                     La usa ftr-circulo.
       'amp:f,A,B'   la función y = A f(Bx), con A entero con su signo y B como entero o fracción n/d:
                     y = 3 sen 2x → 'amp:sen,3,2'; y = −5 cos x → 'amp:cos,-5,1'; y = 2 cos(x/3) →
                     'amp:cos,2,1/3'. Vale para todo lo que se pregunte de esa función (amplitud, periodo,
                     rango, máximo) y para el ejercicio al revés (dar la función con su amplitud y su periodo).
                     La usa ftr-amplitud. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // los radianes: 120° → 2π/3 rad y 3π/4 rad → 135°
    'conv:120', 'conv:135',
    // el círculo: sen 210° = −sen 30° = −½ (en el III), sen 390° = sen 30° y −30° cae donde 330°
    'val:sen,210', 'cuad:210', 'val:sen,390', 'cuad:390', 'cuad:-30',
    // Pitágoras: sen θ = 3/5 en el II → cos θ = −4/5
    'pit:sen,3/5,2',
    // amplitud y periodo: y = 3 sen 2x; las trampas: y = sen 4x, y = 5 sen x, y = −5 cos x
    'amp:sen,3,2', 'amp:sen,1,4', 'amp:sen,5,1', 'amp:cos,-5,1',
    // ejemplo 1: la rueda, 11π/6 rad = 330°, en el IV: h = 20 sen 330° = −10
    'conv:330', 'val:sen,330', 'cuad:330',
    // ejemplo 2: la onda y = 4 cos 3x
    'amp:cos,4,3'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-funciones-trigonometricas.html): 143 claves, de sus 145 ejercicios
    // (scratch/tareas/cuaderno/funciones-trigonometricas/excluir-practica.json)
    'amp:cos,-1,6', 'amp:cos,-2,2', 'amp:cos,-2,3/2', 'amp:cos,-3,2', 'amp:cos,-4,1/3', 'amp:cos,-6,1/4',
    'amp:cos,-7,4', 'amp:cos,-8,3', 'amp:cos,10,3/2', 'amp:cos,12,10', 'amp:cos,2,5', 'amp:cos,20,2/5',
    'amp:cos,3,1/2', 'amp:cos,3,4', 'amp:cos,3,5', 'amp:cos,4,5', 'amp:cos,5,1/2', 'amp:cos,5,2', 'amp:cos,6,1/2',
    'amp:cos,6,3', 'amp:cos,6,7', 'amp:cos,7,2', 'amp:cos,7,6', 'amp:cos,9,2/3', 'amp:cos,9,5', 'amp:sen,-1,1/3',
    'amp:sen,-2,3/4', 'amp:sen,-3,4', 'amp:sen,-4,2', 'amp:sen,-5,2', 'amp:sen,-6,1/2', 'amp:sen,-9,4/3',
    'amp:sen,1,2', 'amp:sen,1,8', 'amp:sen,2,2/3', 'amp:sen,2,3', 'amp:sen,2,4', 'amp:sen,2,6', 'amp:sen,3,1/2',
    'amp:sen,3,10', 'amp:sen,3,2/3', 'amp:sen,4,3', 'amp:sen,4,6', 'amp:sen,4,8', 'amp:sen,5,1/2', 'amp:sen,5,1/4',
    'amp:sen,6,1/3', 'amp:sen,6,4', 'amp:sen,7,2', 'amp:sen,8,2/3', 'amp:sen,8,5', 'conv:-225', 'conv:-240',
    'conv:-40', 'conv:-50', 'conv:100', 'conv:130', 'conv:150', 'conv:165', 'conv:20', 'conv:210', 'conv:225',
    'conv:240', 'conv:250', 'conv:300', 'conv:315', 'conv:35', 'conv:400', 'conv:450', 'conv:480', 'conv:540',
    'conv:630', 'conv:70', 'conv:75', 'cuad:-100', 'cuad:-20', 'cuad:-200', 'cuad:-290', 'cuad:110', 'cuad:140',
    'cuad:175', 'cuad:200', 'cuad:220', 'cuad:265', 'cuad:290', 'cuad:355', 'cuad:400', 'cuad:510', 'cuad:530',
    'cuad:610', 'cuad:700', 'cuad:72', 'cuad:80', 'cuad:85', 'pit:cos,1/4,4', 'pit:cos,1/5,2', 'pit:cos,12/13,4',
    'pit:cos,15/17,3', 'pit:cos,2/3,2', 'pit:cos,2/7,4', 'pit:cos,24/25,2', 'pit:cos,3/4,3', 'pit:cos,5/13,3',
    'pit:sen,1/3,3', 'pit:sen,1/7,1', 'pit:sen,2/3,2', 'pit:sen,2/5,4', 'pit:sen,3/7,3', 'pit:sen,4/5,2',
    'pit:sen,5/6,2', 'pit:sen,7/25,3', 'pit:sen,8/17,4', 'val:cos,-150', 'val:cos,-210', 'val:cos,-480',
    'val:cos,-90', 'val:cos,210', 'val:cos,225', 'val:cos,240', 'val:cos,300', 'val:cos,315', 'val:cos,330',
    'val:cos,405', 'val:cos,420', 'val:cos,480', 'val:cos,495', 'val:cos,510', 'val:cos,540', 'val:cos,60',
    'val:cos,660', 'val:sen,-135', 'val:sen,-150', 'val:sen,-60', 'val:sen,135', 'val:sen,225', 'val:sen,240',
    'val:sen,300', 'val:sen,315', 'val:sen,450', 'val:sen,480', 'val:sen,510', 'val:sen,690', 'val:sen,750'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }
  M.funcionesTrigonometricas = { EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto };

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

  /* ================= ftr-radianes ================= */
  var NOTABLES = [30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360];
  function anguloConvertir(nivel) {
    if (nivel === 1 && coin()) return azar(NOTABLES);
    var g = 5 * rint(1, 144);
    return nivel === 3 && coin(0.35) ? -g : g;
  }

  function armaRadianes(nivel) {
    var g = anguloConvertir(nivel);
    return coin() ? armaARadianes(g) : armaAGrados(g);
  }

  // De grados a radianes: g° (π rad / 180°) = (g/180)π rad.
  function armaARadianes(g) {
    var q = gcd(g, 180), n = g / q, d = 180 / q;
    var rad = function (h) { return h + ' rad'; };
    var correcta = { k: claveP(g, 180), h: rad(piFrac(g, 180)) };
    var cuenta = grados(g) + ' ' + parentesis('π rad', '180°') + ' = ' + (g < 0 ? MIN : '') + apilada(Math.abs(g) + 'π', '180') + ' rad';
    var fijas = [], otras = [], respaldo = [];
    fijas.push({ val: { k: claveP(g, 90), h: rad(piFrac(g, 90)) }, err: 'Usaste 90°, pero π rad son 180°. ' + cuenta + '.' });
    otras.push({ val: { k: claveP(g, 360), h: rad(piFrac(g, 360)) }, err: 'Usaste 360°, pero π rad son 180°: 360° son 2π rad. ' + cuenta + '.' });
    // Volteaste el paréntesis: queda 180/g de π (sólo si se puede escribir).
    if (Math.abs(n) <= 72) otras.push({ val: { k: claveP(d * Math.sign(g), Math.abs(n)), h: rad(piFrac(d * Math.sign(g), Math.abs(n))) }, err: 'Volteaste la fracción: los grados van abajo para que se vayan. ' + cuenta + '.' });
    otras.push({ val: { k: 'x:' + n + '/' + d, h: rad((n < 0 ? MIN : '') + (d === 1 ? Math.abs(n) : apilada(Math.abs(n), d))) }, err: 'Falta la π: 180° son π rad, no 1 rad. ' + cuenta + '.' });
    respaldo.push({ val: { k: claveP(g, 1), h: rad(piFrac(g, 1)) }, err: 'Falta dividir entre 180°: ' + cuenta + '.' });
    return armar(grados(g), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Grados y radianes', ask: 'Pásalo a radianes',
      pasos: [resalta(cuenta + ' = ' + rad(piFrac(g, 180))) + '.', q > 1 ? 'Se simplifica: ' + Math.abs(g) + ' y 180 entre ' + q + '.' : null],
      datos: { tipo: 'radianes', subtipo: 'a-radianes', g: g, correcta: correcta.k, claves: ['conv:' + g] }
    });
  }

  // De radianes a grados: (n/d)π rad (180° / π rad) = 180n/d °.
  function armaAGrados(g) {
    var q = gcd(g, 180), n = g / q, d = 180 / q;
    var enun = piFrac(g, 180) + ' rad';
    var correcta = { k: 'g:' + g, h: grados(g) };
    // De cabeza: primero 180° entre el número de abajo y luego por el de arriba: (11π/6)(180°/π) = 11 · 30° = 330°.
    var a = Math.abs(n), sg = n < 0 ? MIN : '';
    var paso1 = d === 1 ? (a === 1 ? sg + '180°' : num(n) + ' · 180°') : (a === 1 ? sg + apilada('180°', d) : num(n) + ' · ' + apilada('180°', d));
    var paso2 = d > 1 && a > 1 ? num(n) + ' · ' + (180 / d) + '°' : null;
    var cuenta = enun + ' ' + parentesis('180°', 'π rad') + ' = ' + paso1 + (paso2 ? ' = ' + paso2 : '') + ' = ' + grados(g);
    var fijas = [], otras = [], respaldo = [];
    var gr = function (v, err) { return { val: { k: 'g:' + v, h: grados(v) }, err: err }; };
    if (g % 2 === 0) fijas.push(gr(g / 2, 'Usaste 90°, pero π rad son 180°: ' + cuenta + '.'));
    otras.push(gr(2 * g, 'Usaste 360°, pero π rad son 180°: una vuelta son 2π rad. ' + cuenta + '.'));
    if (Math.abs(n) !== 1) otras.push(gr(180 / d * Math.sign(n), 'Falta multiplicar por ' + Math.abs(n) + ', el número de arriba: ' + cuenta + '.'));
    if (d !== 1 && 180 * Math.abs(n) <= 2000) otras.push(gr(180 * n, 'Falta dividir entre ' + d + ', el número de abajo: ' + cuenta + '.'));
    if (d !== 1 && d <= 11 && Math.abs(n) === 1) respaldo.push(gr(180 * d * Math.sign(n), 'Multiplicaste por ' + d + ' en lugar de dividir: ' + cuenta + '.'));
    if (g % 2 !== 0) respaldo.push(gr(3 * g, 'Usaste 540°: π rad son 180°. ' + cuenta + '.'));
    respaldo.push(gr(g + 180 * Math.sign(g), 'Sumaste 180° en lugar de multiplicar: ' + cuenta + '.'));
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Grados y radianes', ask: 'Pásalo a grados',
      pasos: ['La π de arriba se va con la de abajo.', resalta(cuenta) + '.'],
      datos: { tipo: 'radianes', subtipo: 'a-grados', g: g, correcta: correcta.k, claves: ['conv:' + g] }
    });
  }

  /* ================= ftr-circulo ================= */
  var NOT360 = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360];
  function notables(desde, hasta) {
    var l = [];
    for (var g = desde; g <= hasta; g += 15) if (g % 30 === 0 || g % 45 === 0) l.push(g);
    return l;
  }
  var NOT720 = notables(0, 720), NOT_NEG = notables(-360, 720);

  function armaCirculo(nivel) {
    var tipo = sorteo(nivel === 1 ? [['valor', 6], ['cuadrante', 4]]
      : nivel === 2 ? [['valor', 5], ['cuadrante', 3], ['pitagoras', 2]]
      : [['valor', 5], ['cuadrante', 2], ['pitagoras', 3]]);
    if (tipo === 'valor') return armaValor(nivel);
    if (tipo === 'cuadrante') return armaCuadrante(nivel);
    return armaPitagoras(nivel);
  }

  // Cómo se escribe el ángulo: en grados o en radianes (sin «rad»: sin el símbolo °, va en radianes).
  function escribeAngulo(g, enRad) { return enRad ? piFrac(g, 180) : grados(g); }

  // sen o cos de un notable.
  function armaValor(nivel) {
    var g = azar(nivel === 1 ? NOT360 : nivel === 2 ? NOT720 : NOT_NEG);
    var enRad = coin(nivel === 1 ? 0.3 : 0.5);
    var f = azar(['sen', 'cos']), otraF = f === 'sen' ? 'cos' : 'sen';
    var n = mod360(g), v = trig(f, g);
    var ang = escribeAngulo(g, enRad);
    var enun = g < 0 ? f + '(' + ang + ')' : f + ' ' + ang;
    var pasos = [];
    if (enRad) pasos.push(ang + ' ' + parentesis('180°', 'π') + ' = ' + grados(g) + '.');
    pasos.push(cuentaVuelta(g));
    var fijas = [], otras = [], respaldo = [], cuenta;
    if (n % 90 === 0) {
      cuenta = 'En ' + n + '°, el punto está en ' + EJES[n].p + ': ' + f + ' ' + n + '° = ' + num(EJES[n][f]);
      pasos.push(resalta(cuenta) + '.');
      var otro = EJES[n][otraF];
      if (otro !== EJES[n][f]) fijas.push({ val: valor(ex(otro)), err: 'Ése es ' + otraF + ' ' + n + '°. ' + cuenta + '.' });
      [1, -1, 0].forEach(function (w) {
        if (w !== EJES[n][f] && w !== otro) otras.push({ val: valor(ex(w)), err: (f === 'sen' ? 'El seno es la altura del punto. ' : 'El coseno es la x del punto. ') + cuenta + '.' });
      });
      respaldo.push({ val: valor(ex(1, 2)), err: '½ es de 30° o de 60°; en ' + n + '° el punto está sobre un eje. ' + cuenta + '.' });
      respaldo.push({ val: valor(ex(-1, 2)), err: 'En ' + n + '° el punto está sobre un eje: ' + cuenta + '.' });
    } else {
      var q = cuadrante(n), r = referencia(n), s = signo(f, q);
      cuenta = f + ' ' + n + '° = ' + (s < 0 ? MIN : '') + f + ' ' + r + '° = ' + exacto(v);
      pasos.push(cuentaReferencia(n));
      pasos.push(resalta(cuenta) + '.');
      var signoTxt = 'En el ' + ROMANO[q] + ', ' + (f === 'sen' ? 'el seno' : 'el coseno') + ' es ' + (s < 0 ? 'negativo' : 'positivo') + '. ';
      fijas.push({ val: valor(neg(v)), err: 'El signo lo pone el cuadrante. ' + signoTxt + cuenta + '.' });
      otras.push({ val: valor(trig(otraF, g)), err: 'Ése es ' + otraF + ' ' + n + '°. ' + cuenta + '.' });
      // El ángulo de referencia medido hasta el eje vertical: 90° − r.
      otras.push({ val: valor(conSigno(trig(f, 90 - r), s)), err: 'El ángulo de referencia se mide hasta el eje horizontal: ' + cuentaReferencia(n) + ' ' + cuenta + '.' });
      respaldo.push({ val: valor(neg(trig(otraF, g))), err: 'Ése es ' + otraF + ' ' + n + '° con el signo cambiado. ' + cuenta + '.' });
      [30, 60].forEach(function (w) { if (w !== r) respaldo.push({ val: valor(conSigno(SEN_REF[w], s)), err: 'Ése es el valor de ' + w + '°; la referencia es ' + r + '°. ' + cuenta + '.' }); });
      respaldo.push({ val: valor(ex(s)), err: 'El ' + (f === 'sen' ? 'seno' : 'coseno') + ' vale ' + num(s) + ' sólo sobre un eje. ' + cuenta + '.' });
    }
    var claveV = 'val:' + f + ',' + g;
    return armar(enun, valor(v), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'El círculo', ask: 'Calcula',
      pasos: pasos,
      datos: { tipo: 'circulo', subtipo: 'valor', f: f, g: g, enRad: enRad, correcta: valor(v).k, claves: [claveV] }
    });
  }

  // El cuadrante y sus signos (cos, sen).
  function armaCuadrante(nivel) {
    var g;
    do {
      g = 5 * rint(1, 143);
      if (nivel === 3 && coin(0.4)) g = -g;
    } while (g % 90 === 0);
    var enRad = nivel === 1 ? (g % 30 === 0 || g % 45 === 0) && coin(0.5) : coin(0.5);
    var n = mod360(g), q = cuadrante(n);
    var opcion = function (c) { return { k: 'q:' + c, h: ROMANO[c] + ' ' + SIGNOS[c] }; };
    var pasos = [];
    if (enRad) pasos.push(piFrac(g, 180) + ' ' + parentesis('180°', 'π') + ' = ' + grados(g) + '.');
    pasos.push(cuentaVuelta(g));
    var rango = ['', 'de 0° a 90°', 'de 90° a 180°', 'de 180° a 270°', 'de 270° a 360°'];
    var cuenta = n + '° está ' + rango[q] + ': es el ' + ROMANO[q] + ', con (cos, sen) = ' + SIGNOS[q];
    pasos.push(resalta(cuenta) + '.');
    var espejo = cuadrante(mod360(-n));   // girar en el sentido de las manecillas
    var otras = [];
    for (var c = 1; c <= 4; c++) {
      if (c === q) continue;
      var err = c === espejo ? 'Giraste en el sentido de las manecillas; los ángulos positivos giran en contra. ' + cuenta + '.'
        : 'Cada cuadrante mide 90°, en contra de las manecillas. ' + cuenta + '.';
      if (g < 0 && c === espejo) err = 'Un ángulo negativo gira con las manecillas: ' + cuentaVuelta(g) + ' ' + cuenta + '.';
      otras.push({ val: opcion(c), err: err });
    }
    return armar('θ = ' + escribeAngulo(g, enRad), opcion(q), { otras: otras }, {
      tema: 'El círculo', ask: 'Su cuadrante y los signos de (cos θ, sen θ)',
      pasos: pasos,
      datos: { tipo: 'circulo', subtipo: 'cuadrante', g: g, enRad: enRad, correcta: opcion(q).k, claves: ['cuad:' + g] }
    });
  }

  // Con sen² θ + cos² θ = 1: la otra razón, con el signo del cuadrante.
  var DADOS = [ex(3, 5), ex(4, 5), ex(5, 13), ex(12, 13), ex(1, 3), ex(2, 3), ex(1, 4), ex(3, 4), ex(1, 5), ex(2, 5)];
  var DADOS3 = DADOS.concat([ex(8, 17), ex(15, 17)]);
  function armaPitagoras(nivel) {
    var a = azar(nivel === 3 ? DADOS3 : DADOS);
    var f = azar(['sen', 'cos']), otraF = f === 'sen' ? 'cos' : 'sen';
    var q = rint(1, 4), sDado = signo(f, q), sOtro = signo(otraF, q);
    var dado = conSigno(a, sDado);
    // 1 − a² = p/q², y la raíz: √p/d.
    var cuad = ex(a.d * a.d - a.n * a.n, a.d * a.d);
    var mag = ex(1, cuad.d, cuad.n * cuad.d);   // √(p/q) ya simplificada
    var res = conSigno(mag, sOtro);
    var enun = f + ' θ = ' + exacto(dado) + ' y θ está en el ' + ROMANO[q];
    var c1 = otraF + '² θ = 1 ' + MIN + ' ' + exacto(ex(a.n * a.n, a.d * a.d)) + ' = ' + exacto(cuad);
    var c2 = 'En el ' + ROMANO[q] + ', el ' + (otraF === 'sen' ? 'seno' : 'coseno') + ' es ' + (sOtro < 0 ? 'negativo' : 'positivo') + ': ' + otraF + ' θ = ' + exacto(res);
    var fijas = [], otras = [], respaldo = [];
    fijas.push({ val: valor(neg(res)), err: 'Falta el signo del cuadrante. ' + c1 + '. ' + c2 + '.' });
    otras.push({ val: valor(conSigno(cuad, sOtro)), err: 'Falta la raíz: ése es ' + otraF + '² θ. ' + c1 + '. ' + c2 + '.' });
    var sinCuad = ex(a.d - a.n, a.d);
    otras.push({ val: valor(conSigno(sinCuad, sOtro)), err: 'La identidad lleva cuadrados: 1 ' + MIN + ' ' + exacto(a) + ' no es ' + otraF + ' θ. ' + c1 + '. ' + c2 + '.' });
    otras.push({ val: valor(conSigno(a, sOtro)), err: 'Ése es el valor de ' + f + ' θ. ' + c1 + '. ' + c2 + '.' });
    respaldo.push({ val: valor(conSigno(sinCuad, -sOtro)), err: 'La identidad lleva cuadrados. ' + c1 + '. ' + c2 + '.' });
    return armar(enun, valor(res), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'El círculo', ask: 'Calcula ' + otraF + ' θ',
      pasos: ['sen² θ + cos² θ = 1.', c1 + '.', resalta(c2) + '.'],
      datos: { tipo: 'circulo', subtipo: 'pitagoras', f: f, dado: clave(dado), q: q, correcta: valor(res).k, claves: ['pit:' + f + ',' + a.n + '/' + a.d + ',' + q] }
    });
  }

  /* ================= ftr-amplitud ================= */
  // B como fracción {n, d}; el periodo 2π/B = (2d/n)π.
  var B1 = [[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [8, 1], [1, 2]];
  var B2 = B1.concat([[1, 3], [1, 4]]);
  var B3 = B2.concat([[2, 3], [3, 2], [3, 4], [4, 3]]);
  function bTxt(b) { return b[1] === 1 ? String(b[0]) : b[0] + '/' + b[1]; }
  // «y = 3 sen 2x», «y = −cos x», «y = 2 sen(x/3)» (con la fracción apilada).
  function funcion(f, A, b) {
    var coef = A === 1 ? '' : A === -1 ? MIN : num(A) + ' ';
    var arg = b[1] === 1 ? (b[0] === 1 ? 'x' : b[0] + 'x') : '(' + apilada(b[0] === 1 ? 'x' : b[0] + 'x', b[1]) + ')';
    return 'y = ' + coef + f + (b[1] === 1 ? ' ' : '') + arg;
  }
  function periodo(b) { return { k: claveP(2 * b[1], b[0]), h: piFrac(2 * b[1], b[0]) }; }
  function rangoDe(a) { return { k: 'rg:' + a, h: '[' + MIN + a + ', ' + a + ']' }; }
  function entero(v) { return { k: 'n:' + v, h: num(v) }; }

  function armaAmplitud(nivel) {
    var tipo = sorteo(nivel === 1 ? [['amplitud', 1], ['periodo', 1]]
      : nivel === 2 ? [['amplitud', 2], ['periodo', 3], ['rango', 2], ['inverso', 2]]
      : [['amplitud', 1], ['periodo', 2], ['grados', 2], ['rango', 1], ['maximo', 3], ['inverso', 2]]);
    var f = azar(['sen', 'cos']);
    var b = azar(nivel === 1 ? B1 : nivel === 2 ? B2 : B3);
    var A = rint(1, nivel === 1 ? 15 : 9);
    if (nivel > 1 && coin(0.4)) A = -A;
    if ((tipo === 'amplitud' || tipo === 'rango') && Math.abs(A) === 1) A = A * rint(2, 9);
    if (tipo === 'inverso') A = rint(2, 9);
    var fn = funcion(f, A, b), a = Math.abs(A);
    var claves = ['amp:' + f + ',' + A + ',' + bTxt(b)];
    var datos = { tipo: 'amplitud', subtipo: tipo, f: f, A: A, B: b, claves: claves };
    var ident = 'En ' + fn + ', A = ' + num(A) + ' y B = ' + (b[1] === 1 ? b[0] : apilada(b[0], b[1])) + '.';
    // Con B fraccionaria, dividir entre B es multiplicar por su recíproco: 2π ÷ ¾ = 2π · 4/3.
    var reciproco = b[0] === 1 ? String(b[1]) : apilada(b[1], b[0]);
    var entreB = function (c) { return b[1] === 1 ? apilada(c, b[0]) : c + ' ÷ ' + apilada(b[0], b[1]) + ' = ' + c + ' · ' + reciproco; };
    var per = periodo(b), dosPiB = entreB('2π');
    var cuentaPer = 'Periodo = ' + dosPiB + (dosPiB === per.h ? '' : ' = ' + per.h);   // 2π/3 ya no se simplifica
    var fijas = [], otras = [], respaldo = [], correcta, ask, pasos;

    if (tipo === 'amplitud') {
      correcta = entero(a); ask = 'Calcula su amplitud';
      var cA = 'Amplitud = |' + num(A) + '| = ' + a;
      pasos = [ident, resalta(cA) + '.'];
      if (A < 0) fijas.push({ val: entero(A), err: 'La amplitud es una altura y nunca es negativa: el signo sólo voltea la gráfica. ' + cA + '.' });
      if (b[1] === 1) otras.push({ val: entero(b[0]), err: 'B cambia el periodo, no la altura. ' + cA + '.' });
      otras.push({ val: entero(2 * a), err: 'Ésa es la altura de pico a pico; la amplitud va del eje al pico. ' + cA + '.' });
      otras.push({ val: entero(1), err: 'A sí cambia la altura: la onda sube hasta |A|. ' + cA + '.' });
      respaldo.push({ val: entero(a + 1), err: cA + '.' });
      respaldo.push({ val: { k: per.k, h: per.h }, err: 'Ése es el periodo. ' + cA + '.' });
    } else if (tipo === 'periodo' || tipo === 'grados') {
      if (tipo === 'periodo') {
        correcta = per; ask = 'Calcula su periodo';
        pasos = [ident, resalta(cuentaPer) + '.'];
        var pFals = function (n2, d2, err) { return { val: { k: claveP(n2, d2), h: piFrac(n2, d2) }, err: err + ' ' + cuentaPer + '.' }; };
        fijas.push(pFals(2 * b[0], b[1], 'Multiplicaste: el periodo es 2π entre B, no por B.'));
        otras.push(pFals(b[1], b[0], 'Es 2π entre B, no π entre B: una vuelta mide 2π.'));
        otras.push(pFals(2, 1, 'B sí cambia el periodo: 2π es el de y = sen x.'));
        if (a !== 1) otras.push(pFals(2, a, 'El periodo no depende de A: sale de B.'));
        respaldo.push(pFals(2 * a * b[1], b[0], 'A no cambia el periodo.'));
        respaldo.push(pFals(4 * b[1], b[0], 'Es 2π entre B.'));
      } else {
        var dG = 360 * b[1] / b[0];
        correcta = { k: 'g:' + dG, h: dG + '°' }; ask = 'Calcula su periodo, en grados';
        var cG = 'Periodo = ' + entreB('360°') + ' = ' + dG + '°';
        pasos = [ident, resalta(cG) + '.'];
        var gFals = function (v, err) { return v % 1 ? null : { val: { k: 'g:' + v, h: v + '°' }, err: err + ' ' + cG + '.' }; };
        fijas.push(gFals(360 * b[0] / b[1], 'Multiplicaste: el periodo es 360° entre B, no por B.'));
        otras.push(gFals(180 * b[1] / b[0], 'Es 360° entre B: una vuelta mide 360°, no 180°.'));
        otras.push(gFals(360, 'B sí cambia el periodo: 360° es el de y = sen x.'));
        if (a !== 1 && 360 % a === 0) otras.push(gFals(360 / a, 'El periodo no depende de A: sale de B.'));
        respaldo.push(gFals(720 * b[1] / b[0], 'Es 360° entre B.'));
      }
    } else if (tipo === 'rango') {
      correcta = rangoDe(a); ask = 'Calcula su rango';
      var cR = 'Sube hasta |A| = ' + a + ' y baja hasta ' + MIN + a + ': rango = [' + MIN + a + ', ' + a + ']';
      pasos = [ident, resalta(cR) + '.'];
      fijas.push({ val: rangoDe(1), err: 'A cambia la altura: [' + MIN + '1, 1] es el rango de y = ' + f + ' x. ' + cR + '.' });
      otras.push({ val: { k: 'rg0:' + a, h: '[0, ' + a + ']' }, err: 'También baja de 0: el seno y el coseno toman valores negativos. ' + cR + '.' });
      if (b[1] === 1 && b[0] !== a) otras.push({ val: rangoDe(b[0]), err: 'B cambia el periodo, no la altura. ' + cR + '.' });
      otras.push({ val: rangoDe(2 * a), err: 'La amplitud ya mide del eje al pico. ' + cR + '.' });
      respaldo.push({ val: { k: 'rg0:' + 2 * a, h: '[0, ' + 2 * a + ']' }, err: cR + '.' });
    } else if (tipo === 'maximo') {
      // Los cuartos del primer periodo: 0, P/4, P/2, 3P/4, con P = 2π/B. El máximo: cos con A > 0 en 0;
      // cos con A < 0 en P/2; sen con A > 0 en P/4; sen con A < 0 en 3P/4.
      var cuarto = function (j) { return { k: claveP(j * b[1], 2 * b[0]), h: 'x = ' + piFrac(j * b[1], 2 * b[0]) }; };   // j·(P/4) = j·π/(2B)
      var jMax = f === 'cos' ? (A > 0 ? 0 : 2) : (A > 0 ? 1 : 3);
      var jMin = (jMax + 2) % 4;
      correcta = cuarto(jMax); ask = 'Su primer máximo, con x ≥ 0, está en';
      var forma = f === 'cos' ? (A > 0 ? 'El coseno empieza en su máximo: x = 0' : 'Con A negativa, el coseno se voltea: empieza en su mínimo y llega al máximo a medio periodo')
        : (A > 0 ? 'El seno llega a su máximo a un cuarto del periodo' : 'Con A negativa, el seno se voltea: llega a su máximo a tres cuartos del periodo');
      pasos = [ident, cuentaPer + '.', resalta(forma + (jMax ? ': x = ' + piFrac(jMax * b[1], 2 * b[0]) : '')) + '.'];
      for (var j = 0; j < 4; j++) {
        if (j === jMax) continue;
        otras.push({ val: cuarto(j), err: (j === jMin ? 'Ahí está el mínimo, ' + MIN + a + '. ' : 'Ahí la gráfica cruza el eje. ') + forma + '.' });
      }
    } else {
      // Al revés: con la amplitud y el periodo, la función.
      correcta = { k: 'f:' + f + ',' + A + ',' + bTxt(b), h: fn };
      ask = 'Elige la función';
      var forma2 = 'y = A ' + f + '(Bx) con A > 0';
      var enunI = 'Amplitud ' + a + ' y periodo ' + per.h + ', de la forma ' + forma2;
      var cB = 'A = ' + a + ', y de ' + apilada('2π', 'B') + ' = ' + per.h + ', B = ' + (b[1] === 1 ? b[0] : apilada(b[0], b[1]));
      pasos = [resalta(cB + ': ' + fn) + '.'];
      var fFals = function (A2, b2, err) { return { val: { k: 'f:' + f + ',' + A2 + ',' + bTxt(b2), h: funcion(f, A2, b2) }, err: err + ' ' + cB + '.' }; };
      if (b[1] === 1 && b[0] !== a) fijas.push(fFals(b[0], [a, 1], 'Cambiaste A y B: la amplitud es A y el periodo sale de B.'));
      if (!(b[0] === 1 && b[1] === 1)) otras.push(fFals(a, [b[1], b[0]], 'Volteaste B: el periodo es 2π entre B.'));
      otras.push(fFals(a, red(b[0], 2 * b[1]), 'Usaste π en lugar de 2π: el periodo es 2π entre B.'));
      otras.push(fFals(2 * a, b, 'La amplitud es A, del eje al pico.'));
      respaldo.push(fFals(a, red(2 * b[0], b[1]), 'El periodo es 2π entre B.'));
      datos.correcta = correcta.k;
      return armar(enunI, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
        tema: 'Amplitud y periodo', ask: ask, pasos: pasos, datos: datos
      });
    }
    datos.correcta = correcta.k;
    return armar(fn, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Amplitud y periodo', ask: ask, pasos: pasos, datos: datos
    });
  }
  function red(n, d) { var g = gcd(n, d); return [n / g, d / g]; }

  M.GENERADORES['ftr-radianes'] = sinRepetir(armaRadianes);
  M.GENERADORES['ftr-circulo'] = sinRepetir(armaCirculo);
  M.GENERADORES['ftr-amplitud'] = sinRepetir(armaAmplitud);
})();
