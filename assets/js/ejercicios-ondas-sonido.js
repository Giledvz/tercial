/*
 * ejercicios-ondas-sonido.js — Física, semana 15: «Ondas y sonido». Generadores para la práctica sin fin
 * y el reto relámpago.
 *
 * Se carga después de ejercicios-motor.js y ejercicios-fisica.js: usa los ayudantes de M.fisica
 * (armar, azar…). Tres generadores, con tres niveles cada uno. Todo sale de la hoja de Gil «Física 9 —
 * Ondas»: T = 1/f, v = λ/T = λ f, el espectro audible (de 15 a 20,000 Hz), su tabla de rapideces del
 * sonido (MEDIOS, tal cual) y las cualidades del sonido. Aquí T es el periodo.
 *
 *   ondas-periodo   T = 1/f y f = 1/T.
 *                   1 · de f a T y de T a f, en Hz y en s
 *                   2 · con ms y kHz, que se pasan con un paréntesis
 *                   3 · contar vibraciones: f = n/t, T = t/n y n = f · t
 *   ondas-rapidez   v = λ f, λ = v/f, f = v/λ y v = λ/T.
 *                   1 · v = λ f en una cuerda, una soga o el agua; λ = v/f en el aire
 *                   2 · λ y f con la tabla de Gil; v = λ/T y λ = v · T
 *                   3 · cm, kHz y ms; el mismo sonido en dos medios; ¿por qué medio va?
 *   ondas-sonido    el sonido.
 *                   1 · ¿audible, infrasonido o ultrasonido?; ¿qué cualidad cambia?; ¿en qué medio va
 *                       más rápido o más lento?; el vacío
 *                   2 · el eco (2d = v t), el trueno (d = 340 t) y los decibeles: «cuántas veces»
 *                   3 · el tiempo del eco; el sonar; el trueno en km; de «veces» a dB
 *
 * Números para hacer de cabeza: en el aire, 340 m/s con frecuencias que dan λ exactas (170 Hz → 2 m);
 * con los otros medios, λ o f exactas (en el hierro, 5,130 m/s y λ = 5 m dan 1,026 Hz). Las ondas en
 * el agua de un estanque o una tina cumplen la rapidez de las olas de verdad (v ≈ 1.25 √λ, con 25 %
 * de holgura); los sonidos van de 15 a 20,000 Hz, salvo en «¿lo oímos?»; los ecos, de 50 a 700 m; las
 * tormentas, de 1 a 5 km. Cada opción falsa es un error real, con su explicación: T = f, voltear la
 * fracción, no pasar los ms o los kHz, multiplicar en lugar de dividir, olvidar que el eco va y vuelve,
 * creer que 20 dB más es el doble… Si un error no da un número limpio, no se ofrece.
 * Lo que la lección ya resuelve no sale aquí, ni los problemas de la hoja: ver YA_RESUELTOS.
 * M.ondas queda expuesto para las pruebas.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var azar = F.azar;
  var NB = ' ';

  /* ---------- Números y textos ---------- */
  function r9(x) { return Math.round(x * 1e9) / 1e9; }
  // Punto decimal, coma de miles, signo menos tipográfico y a lo más seis decimales.
  function fmt(x) {
    var r = r9(x);
    if (r === 0) r = 0;
    var s = Math.abs(r).toFixed(6).replace(/\.?0+$/, '');
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (r < 0 ? F.MENOS : '') + p.join('.');
  }
  // Se escribe exacto con «dec» decimales o menos (4 si no se dice).
  function exacto(x, dec) {
    var k = Math.pow(10, dec === undefined ? 4 : dec);
    return isFinite(x) && Math.abs(x * k - Math.round(x * k)) < 1e-6 * Math.max(1, Math.abs(x * k));
  }
  // Cifras significativas de un número ya exacto: 1,493 → 4; 0.0005 → 1; 5,100 → 2.
  function cifras(x) {
    return Math.abs(r9(x)).toFixed(6).replace('.', '').replace(/^0+/, '').replace(/0+$/, '').length;
  }
  // Una falsa sólo si su número es limpio: positivo, exacto, de a lo más cuatro cifras y creíble.
  function limpio(x) { return x > 0 && exacto(x, 4) && cifras(x) <= 4 && x < 1e7; }
  function si(x, falsa) { return limpio(x) ? falsa : null; }
  function con(x, u) { return fmt(x) + NB + u; }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function cap(q) { return q.charAt(0).toUpperCase() + q.slice(1); }
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var r = a % b; a = b; b = r; } return a || 1; }
  function entero(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  var L = 'λ';

  // ms → s, kHz → Hz, cm → m, km → m… con un paréntesis, como en Conversiones. La unidad que se
  // cancela va tachada.
  function tacha(u) { return '<span class="conv-u conv-u--tachada">' + u + '</span>'; }
  function par(n, d) { return '<span class="conv-pot"><span class="conv-par">(</span>' + fr(n, d) + '<span class="conv-par">)</span></span>'; }
  var CONV = {
    'ms>s': ['1' + NB + 's', '1,000' + NB + tacha('ms'), 0.001],
    's>ms': ['1,000' + NB + 'ms', '1' + NB + tacha('s'), 1000],
    'kHz>Hz': ['1,000' + NB + 'Hz', '1' + NB + tacha('kHz'), 1000],
    'cm>m': ['1' + NB + 'm', '100' + NB + tacha('cm'), 0.01],
    'm>cm': ['100' + NB + 'cm', '1' + NB + tacha('m'), 100],
    'km>m': ['1,000' + NB + 'm', '1' + NB + tacha('km'), 1000],
    'm>km': ['1' + NB + 'km', '1,000' + NB + tacha('m'), 0.001]
  };
  function pasa(x, de, a) {
    var c = CONV[de + '>' + a];
    return fmt(x) + NB + tacha(de) + NB + par(c[0], c[1]) + ' = ' + con(r9(x * c[2]), a);
  }

  /* ---------- La tabla de Gil: la rapidez del sonido, en m/s ---------- */
  var MEDIOS = {
    aire: { v: 340, el: 'el aire', nombre: 'Aire', tipo: 'gas', t: ' (a 20 °C)' },
    hidrogeno: { v: 1286, el: 'el hidrógeno', nombre: 'Hidrógeno', tipo: 'gas', t: ' (a 0 °C)' },
    oxigeno: { v: 317, el: 'el oxígeno', nombre: 'Oxígeno', tipo: 'gas', t: ' (a 0 °C)' },
    helio: { v: 972, el: 'el helio', nombre: 'Helio', tipo: 'gas', t: ' (a 0 °C)' },
    agua: { v: 1493, el: 'el agua', nombre: 'Agua', tipo: 'liquido', t: ' (a 25 °C)' },
    mar: { v: 1533, el: 'el agua de mar', nombre: 'Agua de mar', tipo: 'liquido', t: ' (a 25 °C)' },
    aluminio: { v: 5100, el: 'el aluminio', nombre: 'Aluminio', tipo: 'metal', t: '' },
    cobre: { v: 3560, el: 'el cobre', nombre: 'Cobre', tipo: 'metal', t: '' },
    hierro: { v: 5130, el: 'el hierro', nombre: 'Hierro', tipo: 'metal', t: '' },
    plomo: { v: 1322, el: 'el plomo', nombre: 'Plomo', tipo: 'metal', t: '' },
    caucho: { v: 54, el: 'el caucho', nombre: 'Caucho', tipo: 'solido', t: '' }
  };
  var CLAVES_MEDIOS = Object.keys(MEDIOS);
  var V_AIRE = 340;
  // «En el hierro, el sonido va a 5,130 m/s.»
  // «a» + «el aire» → «al aire».
  function aEl(dicho) { return dicho.indexOf('el ') === 0 ? 'al ' + dicho.slice(3) : 'a ' + dicho; }
  function vaA(m) { var x = MEDIOS[m]; return 'En ' + x.el + x.t + ', el sonido va a ' + con(x.v, 'm/s') + '.'; }

  /* ---------- Lo que ya está resuelto en la lección (y en la tarea) no sale aquí ----------
     Huella de un ejercicio: las cantidades con unidad de su enunciado y de su respuesta, ordenadas y
     unidas con «|»: «f:1000|L:17/50|L:1493/1000». Las clases son f frecuencia en Hz (los kHz pasan a
     Hz), t tiempo o periodo en s (los ms pasan a s), L longitud de onda o distancia en m (los cm y
     los km pasan a m), v rapidez en m/s, B nivel en dB y X un número de veces (veces, vibraciones,
     olas o vueltas). Los números van como fracción exacta y simplificada: 0.34 m → «L:17/50»; 8 ms →
     «t:1/125». Las rapideces de la tabla de Gil (340, 1,493, 5,130 m/s…) son datos fijos, como los
     calores específicos en Calor y temperatura: no cuentan. Tampoco los números sin unidad. Una entrada
     junta todo lo que se dice de un mismo problema, con sus respuestas. Un ejercicio de aquí la repite
     si todas sus cantidades (datos y respuesta) están en ella, o si sus datos (dos o más, de dos clases
     distintas) están en ella aunque pregunte otra cosa. Una pregunta sin cantidades se compara por su
     texto: «texto:<enunciado en minúsculas, sin etiquetas>». M.ondas.huella('<enunciado>',
     '<respuesta>') la arma; scratch/semana-15/os-huellas.mjs arma las de la lección. */
  var YA_RESUELTOS = [
    // Periodo y frecuencia: 50 Hz, T = 1/50 = 0.02 s; 8 ms = 0.008 s y f = 125 Hz; 2 kHz = 2,000 Hz y
    // T = 0.0005 s.
    'f:50|t:1/50', 'f:125|t:1/125', 'f:2000|t:1/2000',
    // Rapidez: olas de un estanque con λ = 0.4 m y T = 0.5 s: v = 0.8 m/s y f = 2 Hz; en el aire, 85 Hz
    // dan λ = 4 m y 850 Hz, λ = 0.4 m.
    'L:2/5|f:2|t:1/2|v:4/5', 'L:4|f:85', 'L:2/5|f:850',
    // Sonido: un eco a los 0.4 s: 2d = 136 m y d = 68 m; un trueno a los 4 s: d = 1,360 m; de 40 dB a
    // 70 dB, 1,000 veces; de 0 dB a 60 dB, 1,000,000 de veces.
    'L:136|L:68|t:2/5', 'L:1360|t:4', 'B:40|B:70|X:1000', 'B:0|B:60|X:1000000',
    // Cuidado: 20 Hz da T = 0.05 s, no 20 s; de cresta a valle 40 cm: A = 20 cm; 4 ms dan f = 250 Hz,
    // no 0.25 Hz; un eco a 1 s: d = 170 m, no 340 m; 20 dB más: 100 veces, no 2.
    'f:20|t:1/20|t:20', 'L:1/5|L:2/5', 'f:1/4|f:250|t:1/250', 'L:170|L:340|t:1', 'B:20|X:100|X:2',
    // Ejemplo 1: un pitido de 1,000 Hz: λ = 0.34 m en el aire y 1.493 m en el agua.
    'L:1493/1000|L:17/50|f:1000',
    // Ejemplo 2: el eco en una barranca a los 3 s: 2d = 1,020 m y d = 510 m.
    'L:1020|L:510|t:3'
  ];
  // La hoja de Gil «Física 9 — Ondas» (examenes-pdf/fisica-9.html): sus tres problemas, con sus
  // respuestas exactas. Tampoco salen aquí: es la hoja que el grupo resuelve a mano.
  var DE_LA_HOJA = [
    // La nota la, 440 Hz, en el aire (340 m/s) y en el agua (la hoja dice 1,400 m/s): λ ≈ 0.77 m y ≈ 3.18 m.
    'L:17/22|L:35/11|f:440|v:1400',
    // Cuerda de guitarra: v = 140 m/s y λ = 0.3 m: f ≈ 466.7 Hz y T ≈ 0.0021 s.
    'L:3/10|f:1400/3|t:3/1400|v:140',
    // Cuerda tensa: 200 Hz y 130 m/s: λ = 0.65 m.
    'L:13/20|f:200|v:130'
  ];
  // La tarea del cuaderno (examenes-pdf/tarea-ondas-sonido.html): 158 huellas, de sus 158 ejercicios
  // (scratch/tareas/cuaderno/ondas-sonido/excluir-practica.json), armadas igual que las de arriba.
  var EN_LA_TAREA = [
    'B:0|B:10|X:10', 'B:100|B:80|X:100', 'B:105|B:75|X:1000', 'B:105|B:85|X:100', 'B:10|B:55|B:75|X:100',
    'B:10|B:55|B:95|X:10000', 'B:115|B:95|X:100', 'B:120|B:70|X:100000', 'B:120|B:90|X:1000', 'B:15|B:45|X:1000',
    'B:15|B:65|X:100000', 'B:25|B:5|X:100', 'B:25|B:65|X:10000', 'B:35|B:55|X:100', 'B:35|B:5|X:1000',
    'B:45|B:85|X:10000', 'B:65|B:95|X:1000', 'B:85|B:95', 'L:1/10|L:3/10|L:4/5', 'L:1/125|L:1/125|f:42500|f:42500',
    'L:1/20|L:3/20|L:3/5', 'L:1/25|L:1/50|L:4/25', 'L:1/2|L:1/4|L:2', 'L:1/2|L:17/40|f:800|v:400',
    'L:1/5|L:12/5|L:3/5', 'L:1/8|f:4|v:1/2', 'L:1026|t:1/5', 'L:1054|L:527|t:31/10', 'L:1156|L:578|t:17/5',
    'L:1190|t:7/2', 'L:119|L:119/2|t:7/20', 'L:1258|L:629|t:37/10', 'L:1326|L:663|t:39/10',
    'L:136|L:17/125|f:2500', 'L:14/5|f:3/2|v:21/5', 'L:1493/2500|f:2500', 'L:1530|t:9/2', 'L:153|L:153/2|t:9/20',
    'L:16/25|f:3/2|v:24/25', 'L:17/20|f:400', 'L:17/2|f:600', 'L:17/400|L:17/400|f:8000', 'L:17|f:300',
    'L:1870|L:1870|t:11/2', 'L:19/10|f:2700', 'L:1|L:1/2|L:5', 'L:1|X:10|f:5/4|t:8|v:5/4', 'L:2/5|f:330|v:132',
    'L:21/100|f:7300|f:7300', 'L:2210|t:13/2', 'L:24/5|f:5/4|v:6', 'L:2890|t:17/2', 'L:2|L:2|L:32',
    'L:3/100|L:3/50|L:9/50', 'L:3/25|f:7/2|v:21/50|v:42', 'L:3/4|f:240|v:180', 'L:3/5|f:90',
    'L:3230|L:3230|t:19/2', 'L:34/25|f:250', 'L:357|L:714|t:21/10', 'L:391|L:782|t:23/10', 'L:4/5|f:5/4|v:1',
    'L:4/5|f:90|v:72', 'L:4250|t:25/2', 'L:425|L:425/2|t:5/4', 'L:459|L:918|t:27/10', 'L:49/50|t:1/100|v:98',
    'L:493|L:986|t:29/10', 'L:4|t:4/5|v:5', 'L:511/1000|f:3000', 'L:6/25|t:2/5|v:3/5', 'L:6/5|t:4/5|v:3/2',
    'L:661/200|f:400', 'L:7/2|t:1/2|v:7', 'L:73/100|f:2100', 'L:7665|L:7665/2|t:5', 'L:8/5|f:110|v:176',
    'L:81/100|f:1200', 'L:89/100|f:4000', 'L:9/100|f:4|v:9/25', 'L:9/10|L:9/10|L:9/20', 'L:9/10|t:1/250|v:225',
    'L:9/25|f:2|v:18/25', 'L:9/50|L:9/50|f:3|v:27/50', 'L:9/5|f:5/2|v:9/2', 'L:9/5|f:540', 'L:9|f:570',
    'f:1/100|t:100', 'f:1/20|t:20', 'f:1/40|t:40', 'f:1/50|t:50', 'f:100000|t:1/100000', 'f:10000|t:1/10000',
    'f:10|t:1/10', 'f:11', 'f:12000|f:12000', 'f:125/2|t:2/125', 'f:125/4|t:4/125', 'f:12500|t:1/12500|t:1/12500',
    'f:1250|f:1250|t:1/1250', 'f:15625|t:1/15625', 'f:16/5|t:5/16', 'f:16000|t:1/16000|t:1/16000',
    'f:1600|f:1600|t:1/1600', 'f:16|t:1/16', 'f:18500|f:18500', 'f:2/5|t:5/2', 'f:20000|t:1/20000',
    'f:24000|f:24000', 'f:25/2|t:2/25', 'f:25/4|t:4/25', 'f:25/8|f:8/25|t:8/25', 'f:25000|t:1/25000|t:1/25000',
    'f:25|t:1/25', 'f:30000', 'f:3000|f:60', 'f:31250|t:1/31250', 'f:3125|t:1/3125|t:1/3125',
    'f:3200|t:1/3200|t:1/3200', 'f:320|t:1/320|t:1/320', 'f:32|t:1/32|t:1/32', 'f:4', 'f:4/5|t:5/4',
    'f:40000|f:40000|t:1/40000', 'f:45000|f:45000', 'f:50000|f:50000|t:1/50000', 'f:6', 'f:625/2|t:2/625',
    'f:62500|t:1/62500|t:1/62500', 'f:6250|f:6250|t:1/6250', 'f:625|t:1/625|t:1/625', 'f:650', 'f:750|f:750',
    'f:8/5|t:5/8', 'f:80000|t:1/80000', 'f:8000|t:1/8000|t:1/8000', 'f:8|t:1/8', 'f:9',
    'texto:aprietas una cuerda de la guitarra en un traste más cerca de la caja: la cuerda vibra más veces por segundo.',
    'texto:con los ojos cerrados, sabes si una nota la tocó una trompeta o un violín.',
    'texto:das un tirón hacia abajo al cable de un tendedero y una joroba corre hasta el poste.',
    'texto:el viento se lleva el humo de una chimenea hasta la otra calle.',
    'texto:empujas el último vagón de un tren de juguete con resortes, y el empujón llega al primero.',
    'texto:en un estadio, la afición hace «la ola»: cada quien se para y se sienta en su lugar.',
    'texto:golpeas un tambor y su parche empuja el aire; el golpe se oye hasta la calle.',
    'texto:le subes el volumen a la radio sin cambiar de canción.',
    'texto:pulsas una cuerda de un arpa y la ves vibrar.',
    'texto:reconoces la voz de tu mamá por teléfono antes de que diga quién es.',
    'texto:sacudes de lado a lado la punta de un resorte largo que está sobre el piso.',
    'texto:soplas sobre la boca de una botella; le echas más agua y el silbido cambia.',
    'texto:te acercas a la bocina de una fiesta, que sigue con la misma canción.',
    'texto:tu perro distingue el motor del coche de tu familia entre los de la calle.',
    'texto:un delfín manda chasquidos que viajan por el agua del mar.',
    'texto:un niño y su papá cantan juntos, pero la voz del niño vibra con más frecuencia.',
    'texto:un pianista toca la misma tecla, primero suave y luego con fuerza.',
    'texto:un río arrastra una hoja seca hasta el puente.',
    'texto:una bocina empuja y jala el aire de enfrente, y la música llega al fondo del salón.',
    'texto:«en el espacio, el estruendo de una explosión viaja a 340 m/s, igual que en el aire.»'
  ];

  var UNIDAD = {
    Hz: ['f', 1, 1], kHz: ['f', 1000, 1], s: ['t', 1, 1], ms: ['t', 1, 1000], m: ['L', 1, 1], cm: ['L', 1, 100],
    km: ['L', 1000, 1], 'm/s': ['v', 1, 1], dB: ['B', 1, 1], veces: ['X', 1, 1], vibraciones: ['X', 1, 1],
    olas: ['X', 1, 1], vueltas: ['X', 1, 1]
  };
  var DE_LA_TABLA = {};
  CLAVES_MEDIOS.forEach(function (m) { DE_LA_TABLA[MEDIOS[m].v] = true; });
  DE_LA_TABLA[0] = true;
  function razon(n, d) { var k = mcd(n, d); return [n / k, d / k]; }
  // «1.493» → [1493, 1000]; «20,000» → [20000, 1].
  function decimal(s) {
    var p = s.replace(/,/g, '').split('.');
    return razon(Number(p[0] + (p[1] || '')), p[1] ? Math.pow(10, p[1].length) : 1);
  }
  function plano(html) {
    return String(html || '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/[  ]/g, ' ');
  }
  // Las cantidades con unidad de un texto: ['f:1000', 'L:17/50', …]. En «8 ms (1 s / 1,000 ms)» la
  // fracción se lee como texto: por eso los pasos nunca entran aquí, sólo el enunciado y la respuesta.
  function cantidades(html) {
    var t = plano(html).replace(/\s+/g, ' ');
    var re = /(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)\s?(kHz|Hz|m\/s|ms|cm|km|dB|veces|vibraciones|olas|vueltas|m|s)(?![A-Za-zÀ-ɏ\/·²³])/g;
    var out = [], m;
    while ((m = re.exec(t))) {
      var u = UNIDAD[m[2]], n = decimal(m[1]);
      if (u[0] === 'v' && n[1] === 1 && DE_LA_TABLA[n[0]]) continue;
      var v = razon(n[0] * u[1], n[1] * u[2]);
      out.push(u[0] + ':' + v[0] + (v[1] !== 1 ? '/' + v[1] : ''));
    }
    return out;
  }
  function claveTexto(html) { return 'texto:' + plano(html).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function huella(enunciado, respuesta) {
    var c = cantidades(enunciado).concat(cantidades(respuesta || ''));
    return c.length ? c.sort().join('|') : claveTexto(enunciado);
  }
  var LISTAS = YA_RESUELTOS.concat(DE_LA_HOJA, EN_LA_TAREA);
  var RESUELTOS = LISTAS.filter(function (k) { return k.indexOf('texto:') !== 0; }).map(function (k) { return k.split('|'); });
  var TEXTOS = {};
  LISTAS.forEach(function (k) { if (k.indexOf('texto:') === 0) TEXTOS[k] = true; });
  // ¿Están todas las cantidades de «lista» en la entrada (contando las repetidas)?
  function dentro(lista, entrada) {
    var resto = entrada.slice();
    return lista.every(function (c) { var i = resto.indexOf(c); if (i < 0) return false; resto.splice(i, 1); return true; });
  }
  function repite(p) {
    if (TEXTOS[claveTexto(p.en)]) return true;
    var datos = cantidades(p.en), todas = datos.concat(cantidades(p.ok));
    if (todas.length < 2) return false;
    var clases = {};
    datos.forEach(function (c) { clases[c.charAt(0)] = true; });
    var bastan = datos.length >= 2 && Object.keys(clases).length >= 2;
    return RESUELTOS.some(function (e) { return dentro(todas, e) || (bastan && dentro(datos, e)); });
  }

  /* ---------- Armado ----------
     p = { en, ok, falsas: [{ h, err }] (las que no salen limpias van como null), pasos, datos }.
     Hacen falta tres falsas distintas entre sí y de la correcta: si no, se buscan otros datos. */
  function limpia(lista) { return lista.filter(function (f) { return f && f.h !== undefined; }); }
  function suficientes(p) {
    var vistas = {}, n = 0;
    vistas[F.juntar(p.ok)] = true;
    limpia(p.falsas).forEach(function (f) {
      var h = F.juntar(f.h);
      if (!vistas[h]) { vistas[h] = true; n++; }
    });
    return n >= 3;
  }
  function arma(p, tema) {
    return F.armar(p.en, p.ok, limpia(p.falsas), {
      ask: 'Resuelve', tema: tema, pasos: p.pasos, texto: true, datos: p.datos
    });
  }
  // De cabeza: cada número del enunciado y de la respuesta, con a lo más cuatro cifras significativas y
  // cuatro decimales. Las rapideces de la tabla se valen tal cual.
  function deCabeza(q) {
    var nums = plano(q.en + ' ' + q.ok).match(/\d[\d,]*(?:\.\d+)?/g) || [];
    return nums.every(function (n) {
      var p = n.replace(/,/g, '').split('.');
      if (!p[1] && DE_LA_TABLA[Number(p[0])]) return true;
      var c = (p[0] + (p[1] || '')).replace(/^0+/, '').replace(/0+$/, '').length;
      return c <= 4 && (!p[1] || p[1].length <= 4);
    });
  }
  function intenta(fn, tema) {
    var p = null, respaldo = null;
    for (var i = 0; i < 400; i++) {
      var q = fn();
      if (!q || !deCabeza(q) || !suficientes(q)) continue;
      if (!repite(q)) { p = q; break; }
      respaldo = respaldo || q;
    }
    return arma(p || respaldo, tema);
  }
  function nivelValido(n) { return n === 2 || n === 3 ? n : 1; }
  function elige(lista) { return azar(lista); }
  // Los errores de punto decimal: diez veces más o diez veces menos.
  function deslices(x, u, bien) {
    return [
      si(r9(x * 10), { h: con(r9(x * 10), u), err: 'Revisa el punto decimal: ' + bien + '.' }),
      si(r9(x / 10), { h: con(r9(x / 10), u), err: 'Revisa el punto decimal: ' + bien + '.' })
    ];
  }

  /* ==================================================================
     ondas-periodo · T = 1/f · f = 1/T
     ================================================================== */
  // Lo que vibra, con sus frecuencias creíbles (Hz) y cómo se dice con f o con T.
  var FUENTES = [
    { f: [0.1, 0.125, 0.2, 0.25], conF: ['Las olas del mar mueven una boya con una frecuencia de {F}.'],
      conT: ['Una boya sube y baja con las olas del mar: cada vuelta completa tarda {T}.', 'Las olas del mar llegan a la playa cada {T}.'] },
    { f: [0.5, 1, 2, 2.5, 4], conF: ['Las olas de un estanque tienen una frecuencia de {F}.', 'Una hoja flota en un estanque y sube y baja con las olas a {F}.'],
      conT: ['En un estanque, una hoja sube y baja con las olas: cada vuelta tarda {T}.', 'Las olas de un estanque pasan junto a una piedra cada {T}.'] },
    { f: [1, 2, 4, 5], conF: ['Agitas una soga con la mano a {F}.', 'Con la mano, haces subir y bajar la punta de una soga a {F}.'],
      conT: ['Agitas una soga con la mano: subirla y bajarla te toma {T}.', 'La punta de una soga que agitas tarda {T} en subir y bajar.'] },
    { f: [40, 50, 80, 100, 125], vibra: true, conF: ['El cono de una bocina de graves vibra a {F}.', 'Una bocina de graves da una nota de {F}.'],
      conT: ['El cono de una bocina de graves tarda {T} en ir y volver.', 'El cono de una bocina de graves vibra con un periodo de {T}.'] },
    { f: [80, 100, 125, 160, 200, 250, 400], vibra: true, conF: ['La cuerda de una guitarra vibra a {F}.', 'Al pulsarla, una cuerda de guitarra suena a {F}.'],
      conT: ['La cuerda de una guitarra tarda {T} en dar una vibración completa.', 'Una cuerda de guitarra vibra con un periodo de {T}.'] },
    { f: [100, 125, 200, 250, 400, 500, 800, 1000], vibra: true, conF: ['Una nota de un piano tiene una frecuencia de {F}.', 'Un diapasón vibra a {F}.'],
      conT: ['Un diapasón tarda {T} en dar una vibración completa.', 'Una nota de un piano tiene un periodo de {T}.'] },
    { f: [200, 250, 400, 500, 800, 1000], vibra: true, conF: ['Una cantante sostiene una nota de {F}.', 'Un violín toca una nota de {F}.'],
      conT: ['La nota que canta una cantante tiene un periodo de {T}.', 'La cuerda de un violín tarda {T} en dar una vibración completa.'] },
    { f: [400, 500], conF: ['El zumbido de un mosquito tiene una frecuencia de {F}.'], conT: ['Las alas de un mosquito tardan {T} en subir y bajar.'] },
    { f: [125, 200, 250], conF: ['El zumbido de un abejorro tiene una frecuencia de {F}.'], conT: ['Las alas de un abejorro tardan {T} en subir y bajar.'] },
    { f: [2000, 2500, 4000, 5000], conF: ['Un silbato da un sonido de {F}.', 'Un árbitro sopla un silbato de {F}.', 'Una alarma pita a {F}.'],
      conT: ['El sonido de un silbato tiene un periodo de {T}.', 'El pitido de una alarma tiene un periodo de {T}.'] }
  ];
  var PIDE_T = ['¿Cuál es el periodo?', '¿Cuánto vale T?', '¿Cuánto dura cada vibración?'];
  var PIDE_F = ['¿Cuál es la frecuencia?', '¿Cuánto vale f?'];
  // Lo que vibra (una cuerda, una bocina, un diapasón) también se pregunta así.
  function pideF(s) { return azar(s.vibra ? PIDE_F.concat(['¿Cuántas vibraciones da por segundo?']) : PIDE_F); }
  function fuente(minF, maxF) {
    var lista = FUENTES.filter(function (s) { return s.f.some(function (f) { return f >= minF && f <= maxF; }); });
    var s = azar(lista);
    return { s: s, f: azar(s.f.filter(function (f) { return f >= minF && f <= maxF; })) };
  }
  function cuentaT(f) { return 'T = ' + fr('1', 'f') + ' = ' + fr('1', fmt(f)) + ' = <b>' + con(r9(1 / f), 's') + '</b>'; }
  function cuentaF(t) { return 'f = ' + fr('1', 'T') + ' = ' + fr('1', fmt(t)) + ' = <b>' + con(r9(1 / t), 'Hz') + '</b>'; }

  // Nivel 1: de f a T, en Hz y s.
  function peFaT() {
    var x = fuente(0.1, 1000), f = x.f, T = r9(1 / f);
    if (!exacto(T, 3) || cifras(T) > 3) return null;
    return {
      en: azar(x.s.conF).replace('{F}', con(f, 'Hz')) + ' ' + azar(PIDE_T),
      ok: con(T, 's'),
      falsas: [
        { h: con(f, 's'), err: 'Ésa es la frecuencia. El periodo es al revés: T = ' + fr('1', 'f') + '.' }
      ].concat(deslices(T, 's', fr('1', fmt(f)) + ' = ' + con(T, 's')), [
        f >= 10 ? si(r9(T * 1000), { h: con(r9(T * 1000), 's'), err: 'Ésos son milisegundos: ' + con(T, 's') + ' = ' + con(r9(T * 1000), 'ms') + '.' }) : null
      ]),
      pasos: [cuentaT(f) + '.'],
      datos: { tipo: 'T', f: f, u: 's' }
    };
  }
  // Nivel 1: de T a f.
  function peTaF() {
    var x = fuente(0.1, 1000), f = x.f, T = r9(1 / f);
    if (!exacto(T, 3) || cifras(T) > 3) return null;
    return {
      en: azar(x.s.conT).replace('{T}', con(T, 's')) + ' ' + pideF(x.s),
      ok: con(f, 'Hz'),
      falsas: [
        { h: con(T, 'Hz'), err: 'Ése es el periodo. La frecuencia es al revés: f = ' + fr('1', 'T') + '.' }
      ].concat(deslices(f, 'Hz', fr('1', fmt(T)) + ' = ' + con(f, 'Hz')), [
        T < 1 ? si(r9(f * 60), { h: con(r9(f * 60), 'Hz'), err: 'Los hertz cuentan vueltas por segundo, no por minuto: f = ' + fr('1', fmt(T)) + '.' }) : null
      ]),
      pasos: [cuentaF(T) + '. Un hertz es una vuelta por segundo.'],
      datos: { tipo: 'f', T: T }
    };
  }
  // Nivel 2: T en ms → f.
  function peMsaF() {
    var x = fuente(40, 5000), f = x.f, tms = r9(1000 / f), ts = r9(1 / f);
    if (!exacto(tms, 2)) return null;
    return {
      en: azar(x.s.conT).replace('{T}', con(tms, 'ms')) + ' ' + pideF(x.s),
      ok: con(f, 'Hz'),
      falsas: [
        si(r9(1 / tms), { h: con(r9(1 / tms), 'Hz'), err: 'Primero pasa los ms a s: ' + pasa(tms, 'ms', 's') + '.' }),
        { h: con(tms, 'Hz'), err: 'Ése es el periodo. f = ' + fr('1', 'T') + '.' },
        si(r9(1 / (tms * 1000)), { h: con(r9(1 / (tms * 1000)), 'Hz'), err: 'De ms a s se divide entre 1,000, no se multiplica: ' + con(tms, 'ms') + ' = ' + con(ts, 's') + '.' })
      ].concat(deslices(f, 'Hz', fr('1', fmt(ts)) + ' = ' + con(f, 'Hz'))),
      pasos: [pasa(tms, 'ms', 's') + '.', cuentaF(ts) + '.'],
      datos: { tipo: 'f', T: ts }
    };
  }
  // Nivel 2: f en kHz → T en ms o en s.
  function peKHzaT() {
    var x = fuente(1000, 5000), f = x.f, fk = r9(f / 1000), ts = r9(1 / f), tms = r9(1000 / f);
    var enMs = Math.random() < 0.6;
    var en = azar(x.s.conF).replace('{F}', con(fk, 'kHz')) + ' ' + (enMs ? '¿Cuál es su periodo, en ms?' : '¿Cuál es su periodo, en segundos?');
    if (enMs) {
      return {
        en: en,
        ok: con(tms, 'ms'),
        falsas: [
          si(ts, { h: con(ts, 'ms'), err: 'Ése es el periodo en segundos. En ms: ' + pasa(ts, 's', 'ms') + '.' }),
          si(r9(1000 / fk), { h: con(r9(1000 / fk), 'ms'), err: 'Primero pasa los kHz a Hz: ' + pasa(fk, 'kHz', 'Hz') + '.' }),
          { h: con(fk, 'ms'), err: 'Ésa es la frecuencia. T = ' + fr('1', 'f') + '.' }
        ].concat(deslices(tms, 'ms', fr('1', fmt(f)) + ' = ' + con(ts, 's') + ' = ' + con(tms, 'ms'))),
        pasos: [pasa(fk, 'kHz', 'Hz') + '.', cuentaT(f).replace(/<\/?b>/g, '') + '.', pasa(ts, 's', 'ms').replace(/= ([^=]*)$/, '= <b>$1</b>') + '.'],
        datos: { tipo: 'T', f: f, u: 'ms' }
      };
    }
    return {
      en: en,
      ok: con(ts, 's'),
      falsas: [
        si(r9(1 / fk), { h: con(r9(1 / fk), 's'), err: 'Primero pasa los kHz a Hz: ' + pasa(fk, 'kHz', 'Hz') + '.' }),
        { h: con(fk, 's'), err: 'Ésa es la frecuencia. T = ' + fr('1', 'f') + '.' },
        { h: con(tms, 's'), err: 'Ésos son milisegundos: ' + con(ts, 's') + ' = ' + con(tms, 'ms') + '.' }
      ].concat(deslices(ts, 's', fr('1', fmt(f)) + ' = ' + con(ts, 's'))),
      pasos: [pasa(fk, 'kHz', 'Hz') + '.', cuentaT(f) + '.'],
      datos: { tipo: 'T', f: f, u: 's' }
    };
  }
  // Nivel 2: f en Hz → T en ms.
  function peFaMs() {
    var x = fuente(100, 5000), f = x.f, ts = r9(1 / f), tms = r9(1000 / f);
    if (!exacto(tms, 2)) return null;
    return {
      en: azar(x.s.conF).replace('{F}', con(f, 'Hz')) + ' ' + azar(['¿Cuál es su periodo, en ms?', '¿Cuántos ms dura cada vibración?']),
      ok: con(tms, 'ms'),
      falsas: [
        si(ts, { h: con(ts, 'ms'), err: 'Ése es el periodo en segundos. En ms: ' + pasa(ts, 's', 'ms') + '.' }),
        si(r9(f / 1000), { h: con(r9(f / 1000), 'ms'), err: 'Al revés: T = ' + fr('1', 'f') + ' = ' + con(ts, 's') + ', que son ' + con(tms, 'ms') + '.' }),
        { h: con(f, 'ms'), err: 'Ésa es la frecuencia. T = ' + fr('1', 'f') + '.' }
      ].concat(deslices(tms, 'ms', fr('1', fmt(f)) + ' = ' + con(ts, 's') + ' = ' + con(tms, 'ms'))),
      pasos: [cuentaT(f).replace(/<\/?b>/g, '') + '.', pasa(ts, 's', 'ms').replace(/= ([^=]*)$/, '= <b>$1</b>') + '.'],
      datos: { tipo: 'T', f: f, u: 'ms' }
    };
  }
  // Nivel 3: contar vibraciones. Lo que se cuenta, sus frecuencias y sus tiempos (s).
  var CUENTAS = [
    { f: [0.1, 0.125, 0.2, 0.25], t: [40, 60, 80, 100, 120], que: ['Una boya sube y baja {N} veces en {t}.', 'En la playa, cuentas {N} olas en {t}.'], hace: 'Una boya sube y baja con las olas del mar a {F}.', cuantas: '¿Cuántas veces sube y baja en {t}?', u: 'veces' },
    { f: [0.5, 1, 2, 2.5], t: [4, 6, 8, 10, 12, 20], que: ['Una hoja en un estanque sube y baja {N} veces en {t}.', 'Junto a una piedra de un estanque pasan {N} olas en {t}.'], hace: 'Una hoja en un estanque sube y baja a {F}.', cuantas: '¿Cuántas veces sube y baja en {t}?', u: 'veces' },
    { f: [1, 2, 4, 5], t: [3, 4, 5, 6, 10], que: ['Agitas una soga: la subes y la bajas {N} veces en {t}.'], hace: 'Agitas una soga a {F}.', cuantas: '¿Cuántas veces la subes y la bajas en {t}?', u: 'veces' },
    { f: [80, 100, 125, 200, 250, 400], t: [2, 3, 4, 5], que: ['Un sensor cuenta {N} vibraciones de la cuerda de una guitarra en {t}.'], hace: 'La cuerda de una guitarra vibra a {F} durante {t}.', cuantas: '¿Cuántas vibraciones da?', u: 'vibraciones' },
    { f: [250, 400, 500], t: [2, 3, 4, 6], que: ['Un diapasón da {N} vibraciones en {t}.'], hace: 'Un diapasón vibra a {F} durante {t}.', cuantas: '¿Cuántas vibraciones da?', u: 'vibraciones' }
  ];
  function cuenta() {
    var c = azar(CUENTAS), f = azar(c.f), t = azar(c.t), n = r9(f * t);
    if (!entero(n) || n < 2) return null;
    return { c: c, f: f, t: t, n: n, que: azar(c.que).replace('{N}', fmt(n)).replace('{t}', con(t, 's')) };
  }
  function peCuentaF() {
    var x = cuenta(); if (!x) return null;
    return {
      en: x.que + ' ' + azar(PIDE_F),
      ok: con(x.f, 'Hz'),
      falsas: [
        si(r9(x.t / x.n), { h: con(r9(x.t / x.n), 'Hz'), err: 'Ése es el periodo, t/n. La frecuencia cuenta vibraciones por segundo: f = n/t.' }),
        si(r9(x.n * x.t), { h: con(r9(x.n * x.t), 'Hz'), err: 'Se divide: f = n/t = ' + fmt(x.n) + '/' + fmt(x.t) + '.' }),
        { h: con(x.n, 'Hz'), err: 'Falta dividir entre el tiempo: la frecuencia es por segundo.' }
      ].concat(deslices(x.f, 'Hz', fr(fmt(x.n), fmt(x.t)) + ' = ' + con(x.f, 'Hz'))),
      pasos: ['f = ' + fr('n', 't') + ' = ' + fr(fmt(x.n), fmt(x.t)) + ' = <b>' + con(x.f, 'Hz') + '</b>: ' + fmt(x.f) + ' por segundo.'],
      datos: { tipo: 'f', T: r9(1 / x.f) }
    };
  }
  function peCuentaT() {
    var x = cuenta(); if (!x) return null;
    var T = r9(x.t / x.n);
    if (!exacto(T, 3)) return null;
    return {
      en: x.que + ' ' + azar(PIDE_T),
      ok: con(T, 's'),
      falsas: [
        si(r9(x.n / x.t), { h: con(r9(x.n / x.t), 's'), err: 'Ésa es la frecuencia, n/t. El periodo es lo que dura una: T = t/n.' }),
        si(r9(x.n * x.t), { h: con(r9(x.n * x.t), 's'), err: 'Se divide: T = t/n = ' + fmt(x.t) + '/' + fmt(x.n) + '.' }),
        { h: con(x.t, 's'), err: 'Eso duran todas. El periodo es lo que dura una: T = t/n.' }
      ].concat(deslices(T, 's', fr(fmt(x.t), fmt(x.n)) + ' = ' + con(T, 's'))),
      pasos: ['T = ' + fr('t', 'n') + ' = ' + fr(fmt(x.t), fmt(x.n)) + ' = <b>' + con(T, 's') + '</b>: lo que dura una.'],
      datos: { tipo: 'T', f: x.f, u: 's' }
    };
  }
  function peCuentaN() {
    var x = cuenta(); if (!x) return null;
    var u = x.c.u;
    return {
      en: x.c.hace.replace('{F}', con(x.f, 'Hz')).replace('{t}', con(x.t, 's')) + ' ' + x.c.cuantas.replace('{t}', con(x.t, 's')),
      ok: con(x.n, u),
      falsas: [
        x.f !== x.n ? { h: con(x.f, u), err: 'Ésas son las de un segundo. En ' + con(x.t, 's') + ': n = f · t.' } : null,
        si(r9(x.f / x.t), { h: con(r9(x.f / x.t), u), err: 'Se multiplica: n = f · t = ' + fmt(x.f) + ' × ' + fmt(x.t) + '.' }),
        si(r9(x.t / x.f), { h: con(r9(x.t / x.f), u), err: 'Se multiplica: n = f · t = ' + fmt(x.f) + ' × ' + fmt(x.t) + '.' })
      ].concat(deslices(x.n, u, fmt(x.f) + ' × ' + fmt(x.t) + ' = ' + fmt(x.n))),
      pasos: ['Cada segundo da ' + fmt(x.f) + '; en ' + con(x.t, 's') + ': n = f · t = ' + fmt(x.f) + ' × ' + fmt(x.t) + ' = <b>' + con(x.n, u) + '</b>.'],
      datos: { tipo: 'n', f: x.f, t: x.t, u: u }
    };
  }

  function genPeriodo(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(elige([peFaT, peTaF]), 'Periodo y frecuencia');
    if (nivel === 2) return intenta(elige([peMsaF, peKHzaT, peFaMs]), 'Periodo y frecuencia');
    return intenta(elige([peCuentaF, peCuentaT, peCuentaN]), 'Periodo y frecuencia');
  }

  /* ==================================================================
     ondas-rapidez · v = λ/T = λ f · λ = v/f · f = v/λ
     ================================================================== */
  // Ondas que no son sonido: su rapidez creíble (m/s), sus frecuencias (Hz) y sus λ (m). En el agua,
  // la rapidez de las olas de verdad: v ≈ 1.25 √λ (con λ en m), con 25 % de holgura.
  var ONDAS = [
    { el: 'una onda en una cuerda tensa', En: 'En una cuerda tensa', v: [60, 500], f: [50, 60, 80, 100, 120, 150, 200, 250, 300, 400], lam: [0.2, 0.25, 0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5, 2] },
    { el: 'una onda en una soga', En: 'En una soga que agitas', v: [1, 12], f: [0.5, 1, 1.5, 2, 2.5, 3, 4], lam: [0.5, 1, 1.5, 2, 2.5, 3, 4] },
    { el: 'las olas de un estanque', En: 'En un estanque', agua: true, f: [0.5, 1, 1.5, 2, 2.5, 3, 4], lam: [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.8, 1] },
    { el: 'las olas de una tina', En: 'En una tina', agua: true, f: [1, 2, 3, 4, 5], lam: [0.05, 0.1, 0.15, 0.2] }
  ];
  function creible(o, v, lam) {
    if (o.agua) { var r = v / (1.25 * Math.sqrt(lam)); return r >= 0.75 && r <= 1.25; }
    return v >= o.v[0] && v <= o.v[1];
  }
  // Las combinaciones (onda, λ, f) creíbles y de cabeza.
  var COMBOS_ONDAS = [];
  ONDAS.forEach(function (o) {
    o.lam.forEach(function (lam) {
      o.f.forEach(function (f) {
        var v = r9(lam * f);
        if (creible(o, v, lam) && limpio(v)) COMBOS_ONDAS.push({ o: o, lam: lam, f: f, v: v });
      });
    });
  });
  // Sonido en cada medio de la tabla: (medio, f, λ) con f entera y audible (de 20 a 20,000 Hz) y λ de
  // la lista amable; o f «redonda» (1, 2 o 5 por una potencia de 10) y λ exacta de a lo más 4 cifras.
  var LAMS = [0.02, 0.05, 0.1, 0.2, 0.25, 0.4, 0.5, 0.8, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 15, 20];
  var REDONDAS = [100, 200, 500, 1000, 2000, 5000, 10000];
  var COMBOS_SONIDO = [];
  CLAVES_MEDIOS.forEach(function (m) {
    var v = MEDIOS[m].v, vistos = {};
    function pon(f, lam, amable) {
      if (vistos[f]) return;
      vistos[f] = true;
      COMBOS_SONIDO.push({ m: m, v: v, f: f, lam: lam, amable: amable });
    }
    LAMS.forEach(function (lam) {
      var f = r9(v / lam);
      if (entero(f) && f >= 20 && f <= 20000) pon(f, lam, true);
    });
    REDONDAS.forEach(function (f) {
      var lam = r9(v / f);
      if (exacto(lam, 4) && cifras(lam) <= 4 && lam >= 0.01) pon(f, lam, false);
    });
  });
  var COMBOS_AIRE = COMBOS_SONIDO.filter(function (c) { return c.m === 'aire'; });

  function cuentaV(lam, f) { return 'v = ' + L + ' f = ' + fmt(lam) + ' × ' + fmt(f) + ' = <b>' + con(r9(lam * f), 'm/s') + '</b>'; }
  function cuentaLam(v, f) { return L + ' = ' + fr('v', 'f') + ' = ' + fr(fmt(v), fmt(f)) + ' = <b>' + con(r9(v / f), 'm') + '</b>'; }
  function cuentaFv(v, lam) { return 'f = ' + fr('v', L) + ' = ' + fr(fmt(v), fmt(lam)) + ' = <b>' + con(r9(v / lam), 'Hz') + '</b>'; }
  // Las falsas de v = λ f.
  function falsasV(lam, f, v) {
    return [
      si(r9(lam / f), { h: con(r9(lam / f), 'm/s'), err: 'Se multiplica: v = ' + L + ' f. Dividir es para despejar ' + L + ' o f.' }),
      si(r9(f / lam), { h: con(r9(f / lam), 'm/s'), err: 'Se multiplica: v = ' + L + ' f = ' + fmt(lam) + ' × ' + fmt(f) + '.' }),
      si(r9(lam + f), { h: con(r9(lam + f), 'm/s'), err: 'No se suman: v = ' + L + ' f = ' + fmt(lam) + ' × ' + fmt(f) + '.' })
    ].concat(deslices(v, 'm/s', fmt(lam) + ' × ' + fmt(f) + ' = ' + con(v, 'm/s')));
  }
  // Las falsas de λ = v/f.
  function falsasLam(v, f, lam) {
    return [
      si(r9(f / v), { h: con(r9(f / v), 'm'), err: 'Volteaste la fracción: ' + L + ' = ' + fr('v', 'f') + '.' }),
      si(r9(v * f), { h: con(r9(v * f), 'm'), err: 'Se divide: de v = ' + L + ' f, ' + L + ' = ' + fr('v', 'f') + '.' }),
      si(r9(v - f), { h: con(r9(v - f), 'm'), err: 'No se restan: ' + L + ' = ' + fr('v', 'f') + '.' })
    ].concat(deslices(lam, 'm', fr(fmt(v), fmt(f)) + ' = ' + con(lam, 'm')));
  }
  // Las falsas de f = v/λ.
  function falsasF(v, lam, f) {
    return [
      si(r9(lam / v), { h: con(r9(lam / v), 'Hz'), err: 'Volteaste la fracción: f = ' + fr('v', L) + '.' }),
      si(r9(v * lam), { h: con(r9(v * lam), 'Hz'), err: 'Se divide: de v = ' + L + ' f, f = ' + fr('v', L) + '.' }),
      { h: con(v, 'Hz'), err: 'Ésa es la rapidez. f = ' + fr('v', L) + ' = ' + fr(fmt(v), fmt(lam)) + '.' }
    ].concat(deslices(f, 'Hz', fr(fmt(v), fmt(lam)) + ' = ' + con(f, 'Hz')));
  }

  // Nivel 1: v = λ f en una cuerda, una soga o el agua.
  function raV() {
    var c = azar(COMBOS_ONDAS);
    return {
      en: c.o.En + ', ' + azar(['la onda tiene ' + L + ' = ' + con(c.lam, 'm') + ' y f = ' + con(c.f, 'Hz') + '.',
        'la longitud de onda es de ' + con(c.lam, 'm') + ' y la frecuencia, de ' + con(c.f, 'Hz') + '.']) + ' ' +
        azar(['¿Con qué rapidez avanza la onda?', '¿Cuánto vale v?']),
      ok: con(c.v, 'm/s'),
      falsas: falsasV(c.lam, c.f, c.v),
      pasos: [cuentaV(c.lam, c.f) + '.'],
      datos: { tipo: 'v', lam: c.lam, f: c.f }
    };
  }
  // Nivel 1: λ = v/f en el aire.
  var EN_EL_AIRE = ['En el aire, el sonido va a 340 m/s.', 'El sonido va a 340 m/s en el aire.'];
  // Cómo se dice un sonido, según su frecuencia: una voz va de 80 a 1,100 Hz; un silbido, de 500 a 5,000.
  var SONIDOS = [['una nota de {F}', 40, 4200], ['un sonido de {F}', 20, 20000], ['un silbido de {F}', 500, 5000], ['una voz de {F}', 80, 1100]];
  function sonidoDe(f) {
    return azar(SONIDOS.filter(function (s) { return f >= s[1] && f <= s[2]; }))[0].replace('{F}', con(f, 'Hz'));
  }
  function raLamAire() {
    var c = azar(COMBOS_AIRE.filter(function (x) { return x.f >= 50 && x.f <= 8000 && x.lam <= 8; }));
    return {
      en: azar(EN_EL_AIRE) + ' ¿Qué longitud de onda tiene ' + sonidoDe(c.f) + '?',
      ok: con(c.lam, 'm'),
      falsas: falsasLam(V_AIRE, c.f, c.lam),
      pasos: [cuentaLam(V_AIRE, c.f) + '.'],
      datos: { tipo: 'lam', v: V_AIRE, f: c.f, m: 'aire' }
    };
  }
  // Nivel 2: λ = v/f o f = v/λ con la tabla de Gil.
  function raLamMedio() {
    var c = azar(COMBOS_SONIDO.filter(function (x) { return x.m !== 'aire'; }));
    return {
      en: vaA(c.m) + ' ¿Qué longitud de onda tiene ahí ' + sonidoDe(c.f) + '?',
      ok: con(c.lam, 'm'),
      falsas: falsasLam(c.v, c.f, c.lam).concat([
        si(r9(V_AIRE / c.f), { h: con(r9(V_AIRE / c.f), 'm'), err: 'Ésa es la del aire. En ' + MEDIOS[c.m].el + ', v = ' + con(c.v, 'm/s') + '.' })
      ]),
      pasos: [cuentaLam(c.v, c.f) + '.'],
      datos: { tipo: 'lam', v: c.v, f: c.f, m: c.m }
    };
  }
  function raFMedio() {
    var c = azar(COMBOS_SONIDO.filter(function (x) { return x.amable; }));
    return {
      en: vaA(c.m) + ' Un sonido tiene ahí ' + L + ' = ' + con(c.lam, 'm') + '. ¿Cuál es su frecuencia?',
      ok: con(c.f, 'Hz'),
      falsas: falsasF(c.v, c.lam, c.f),
      pasos: [cuentaFv(c.v, c.lam) + '.'],
      datos: { tipo: 'fv', v: c.v, lam: c.lam, m: c.m }
    };
  }
  // Nivel 2: v = λ/T o λ = v · T (una cuerda, una soga o el agua).
  function raVconT() {
    var c = azar(COMBOS_ONDAS), T = r9(1 / c.f);
    if (!exacto(T, 3)) return null;
    return {
      en: c.o.En + ', la onda tiene ' + L + ' = ' + con(c.lam, 'm') + ' y un periodo de ' + con(T, 's') + '. ¿Con qué rapidez avanza?',
      ok: con(c.v, 'm/s'),
      falsas: [
        si(r9(c.lam * T), { h: con(r9(c.lam * T), 'm/s'), err: 'Se divide: avanza una ' + L + ' en cada periodo, v = ' + fr(L, 'T') + '.' }),
        si(r9(T / c.lam), { h: con(r9(T / c.lam), 'm/s'), err: 'Volteaste la fracción: v = ' + fr(L, 'T') + '.' }),
        { h: con(c.lam, 'm/s'), err: 'Falta dividir entre el periodo: v = ' + fr(L, 'T') + ' = ' + fr(fmt(c.lam), fmt(T)) + '.' }
      ].concat(deslices(c.v, 'm/s', fr(fmt(c.lam), fmt(T)) + ' = ' + con(c.v, 'm/s'))),
      pasos: ['Avanza una ' + L + ' en cada periodo: v = ' + fr(L, 'T') + ' = ' + fr(fmt(c.lam), fmt(T)) + ' = <b>' + con(c.v, 'm/s') + '</b>.'],
      datos: { tipo: 'v', lam: c.lam, f: c.f }
    };
  }
  function raLamconT() {
    var c = azar(COMBOS_ONDAS), T = r9(1 / c.f);
    if (!exacto(T, 3)) return null;
    return {
      en: c.o.En + ', la onda avanza a ' + con(c.v, 'm/s') + ' y tiene un periodo de ' + con(T, 's') + '. ¿Cuál es su longitud de onda?',
      ok: con(c.lam, 'm'),
      falsas: [
        si(r9(c.v / T), { h: con(r9(c.v / T), 'm'), err: 'Se multiplica: de v = ' + fr(L, 'T') + ', ' + L + ' = v · T.' }),
        si(r9(T / c.v), { h: con(r9(T / c.v), 'm'), err: 'Se multiplica: ' + L + ' = v · T = ' + fmt(c.v) + ' × ' + fmt(T) + '.' }),
        { h: con(c.v, 'm'), err: 'Ésa es la rapidez. En un periodo avanza ' + L + ' = v · T.' }
      ].concat(deslices(c.lam, 'm', fmt(c.v) + ' × ' + fmt(T) + ' = ' + con(c.lam, 'm'))),
      pasos: ['De v = ' + fr(L, 'T') + ': ' + L + ' = v · T = ' + fmt(c.v) + ' × ' + fmt(T) + ' = <b>' + con(c.lam, 'm') + '</b>.'],
      datos: { tipo: 'lam', v: c.v, f: c.f }
    };
  }
  // Nivel 3: con cm, kHz o ms.
  function raCm() {
    var c = azar(COMBOS_ONDAS.filter(function (x) { return x.o.agua; })), cm = r9(c.lam * 100);
    return {
      en: c.o.En + azar([', las crestas están a ' + con(cm, 'cm') + ' una de otra', ', de una cresta a la siguiente hay ' + con(cm, 'cm')]) + ' y la frecuencia es de ' + con(c.f, 'Hz') + '. ¿Con qué rapidez avanzan las olas, en m/s?',
      ok: con(c.v, 'm/s'),
      falsas: [
        si(r9(cm * c.f), { h: con(r9(cm * c.f), 'm/s'), err: 'Primero pasa los cm a m: ' + pasa(cm, 'cm', 'm') + '.' }),
        si(r9(c.lam / c.f), { h: con(r9(c.lam / c.f), 'm/s'), err: 'Se multiplica: v = ' + L + ' f.' }),
        si(r9(c.f / c.lam), { h: con(r9(c.f / c.lam), 'm/s'), err: 'Se multiplica: v = ' + L + ' f = ' + fmt(c.lam) + ' × ' + fmt(c.f) + '.' })
      ].concat(deslices(c.v, 'm/s', fmt(c.lam) + ' × ' + fmt(c.f) + ' = ' + con(c.v, 'm/s'))),
      pasos: ['De cresta a cresta es ' + L + ': ' + pasa(cm, 'cm', 'm') + '.', cuentaV(c.lam, c.f) + '.'],
      datos: { tipo: 'v', lam: c.lam, f: c.f }
    };
  }
  // Lo que pita en kHz, con sus frecuencias creíbles (Hz).
  var PITAN = [['Un silbato da un sonido de {F}.', 2000, 5000], ['Una alarma de humo pita a {F}.', 3000, 4500], ['Un pájaro canta a {F}.', 1000, 8000]];
  function raKHz() {
    var c = azar(COMBOS_AIRE.filter(function (x) { return x.f >= 1000 && x.f <= 8000 && x.f % 100 === 0; }));
    var p = azar(PITAN.filter(function (s) { return c.f >= s[1] && c.f <= s[2]; }));
    if (!p) return null;
    var fk = r9(c.f / 1000), cm = r9(c.lam * 100);
    return {
      en: p[0].replace('{F}', con(fk, 'kHz')) + ' En el aire, a 340 m/s, ¿qué longitud de onda tiene, en cm?',
      ok: con(cm, 'cm'),
      falsas: [
        si(r9(V_AIRE / fk), { h: con(r9(V_AIRE / fk), 'cm'), err: 'Primero pasa los kHz a Hz: ' + pasa(fk, 'kHz', 'Hz') + '.' }),
        { h: con(c.lam, 'cm'), err: 'Ésos son metros: ' + pasa(c.lam, 'm', 'cm') + '.' },
        si(r9(c.f / V_AIRE * 100), { h: con(r9(c.f / V_AIRE * 100), 'cm'), err: 'Volteaste la fracción: ' + L + ' = ' + fr('v', 'f') + '.' })
      ].concat(deslices(cm, 'cm', fr('340', fmt(c.f)) + ' = ' + con(c.lam, 'm') + ' = ' + con(cm, 'cm'))),
      pasos: [pasa(fk, 'kHz', 'Hz') + '.', cuentaLam(V_AIRE, c.f).replace(/<\/?b>/g, '') + '.', pasa(c.lam, 'm', 'cm').replace(/= ([^=]*)$/, '= <b>$1</b>') + '.'],
      datos: { tipo: 'lam', v: V_AIRE, f: c.f, m: 'aire', u: 'cm' }
    };
  }
  function raMs() {
    var c = azar(COMBOS_ONDAS.filter(function (x) { return x.f >= 50; })), tms = r9(1000 / c.f), ts = r9(1 / c.f);
    if (!exacto(tms, 1)) return null;
    return {
      en: c.o.En + ', la onda avanza a ' + con(c.v, 'm/s') + ' y su periodo es de ' + con(tms, 'ms') + '. ¿Cuál es su longitud de onda?',
      ok: con(c.lam, 'm'),
      falsas: [
        si(r9(c.v * tms), { h: con(r9(c.v * tms), 'm'), err: 'Primero pasa los ms a s: ' + pasa(tms, 'ms', 's') + '.' }),
        si(r9(c.v / ts), { h: con(r9(c.v / ts), 'm'), err: 'Se multiplica: ' + L + ' = v · T.' }),
        si(r9(ts / c.v), { h: con(r9(ts / c.v), 'm'), err: 'Se multiplica: ' + L + ' = v · T = ' + fmt(c.v) + ' × ' + fmt(ts) + '.' })
      ].concat(deslices(c.lam, 'm', fmt(c.v) + ' × ' + fmt(ts) + ' = ' + con(c.lam, 'm'))),
      pasos: [pasa(tms, 'ms', 's') + '.', L + ' = v · T = ' + fmt(c.v) + ' × ' + fmt(ts) + ' = <b>' + con(c.lam, 'm') + '</b>.'],
      datos: { tipo: 'lam', v: c.v, f: c.f }
    };
  }
  // Nivel 3: el mismo sonido en dos medios: la frecuencia no cambia, λ sí.
  var DOS_MEDIOS = [];
  COMBOS_SONIDO.forEach(function (a) {
    if (!a.amable) return;
    CLAVES_MEDIOS.forEach(function (m) {
      if (m === a.m) return;
      var lam = r9(MEDIOS[m].v / a.f);
      if (exacto(lam, 3) && cifras(lam) <= 3 && lam >= 0.05 && lam <= 30) DOS_MEDIOS.push({ a: a, m: m, lam: lam });
    });
  });
  function raDosMedios() {
    var d = azar(DOS_MEDIOS), a = d.a, A = MEDIOS[a.m], B = MEDIOS[d.m];
    return {
      en: azar(['Un sonido tiene ', 'Una nota tiene ']) + L + ' = ' + con(a.lam, 'm') + ' en ' + A.el + ', a ' + con(A.v, 'm/s') + '. ' + azar(['Pasa ', 'Entra ']) + aEl(B.el) + ', a ' + con(B.v, 'm/s') + '. ¿Qué ' + L + ' tiene ahí?',
      ok: con(d.lam, 'm'),
      falsas: [
        { h: con(a.lam, 'm'), err: 'La frecuencia no cambia, pero la rapidez sí: ' + L + ' cambia con ella.' },
        si(r9(B.v / a.lam), { h: con(r9(B.v / a.lam), 'm'), err: 'Ésa es v/' + L + '. Primero la frecuencia, f = ' + fr(fmt(A.v), fmt(a.lam)) + ' = ' + con(a.f, 'Hz') + '.' }),
        si(r9(a.lam * A.v / B.v), { h: con(r9(a.lam * A.v / B.v), 'm'), err: 'Al revés: donde va más rápido, la ' + L + ' es más larga.' }),
        si(r9(a.f), { h: con(a.f, 'm'), err: 'Ésa es la frecuencia, en Hz. Falta ' + L + ' = ' + fr(fmt(B.v), fmt(a.f)) + '.' })
      ],
      pasos: ['La frecuencia no cambia: f = ' + fr(fmt(A.v), fmt(a.lam)) + ' = ' + con(a.f, 'Hz') + '.', cuentaLam(B.v, a.f) + '.'],
      datos: { tipo: 'lam', v: B.v, f: a.f, m: d.m, de: a.m, lam0: a.lam }
    };
  }
  // Nivel 3: ¿por qué medio va? Con λ y f sale v, y se busca en la tabla.
  var GRUPOS = { metal: ['aluminio', 'cobre', 'hierro', 'plomo'], gas: ['aire', 'hidrogeno', 'oxigeno', 'helio'] };
  function raQueMedio() {
    var tipo = Math.random() < 0.55 ? 'metal' : 'gas', grupo = GRUPOS[tipo];
    var c = azar(COMBOS_SONIDO.filter(function (x) { return grupo.indexOf(x.m) >= 0 && x.amable; }));
    var en = tipo === 'metal'
      ? azar(['Un sonido de {F} viaja por una barra de metal con {L}. ¿De qué metal es?', 'Golpeas un riel de metal: el sonido, de {F}, tiene ahí {L}. ¿De qué metal es?'])
      : azar(['Un sonido de {F} viaja por un tanque de gas con {L}. ¿Qué gas es?', 'Dentro de un globo, un sonido de {F} tiene {L}. ¿Qué gas hay en el globo?']);
    en = en.replace('{F}', con(c.f, 'Hz')).replace('{L}', L + ' = ' + con(c.lam, 'm'));
    return {
      en: en,
      ok: MEDIOS[c.m].nombre,
      falsas: grupo.filter(function (m) { return m !== c.m; }).map(function (m) {
        return { h: MEDIOS[m].nombre, err: 'En ' + MEDIOS[m].el + ' va a ' + con(MEDIOS[m].v, 'm/s') + '; aquí, v = ' + L + ' f = ' + con(c.v, 'm/s') + '.' };
      }),
      pasos: [cuentaV(c.lam, c.f).replace(/<\/?b>/g, '') + ': en la tabla, <b>' + MEDIOS[c.m].el + '</b>.'],
      datos: { tipo: 'medio', lam: c.lam, f: c.f, m: c.m }
    };
  }

  function genRapidez(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(elige([raV, raV, raLamAire]), 'Rapidez de una onda');
    if (nivel === 2) return intenta(elige([raLamMedio, raFMedio, raVconT, raLamconT]), 'Rapidez de una onda');
    return intenta(elige([raCm, raKHz, raMs, raDosMedios, raDosMedios, raQueMedio]), 'Rapidez de una onda');
  }

  /* ==================================================================
     ondas-sonido · el espectro audible · las cualidades · el eco · el trueno · los decibeles
     ================================================================== */
  // ¿Lo oímos? Lo que suena, con sus frecuencias (Hz). k: se dice en kHz.
  var SUENAN = [
    { x: 'Un elefante llama a su manada con un sonido de {F}.', f: [5, 8, 10, 12, 14] },
    { x: 'Antes de un sismo, el suelo vibra a {F}.', f: [2, 4, 5, 8, 10] },
    { x: 'Una ballena azul canta a {F}.', f: [8, 10, 12, 14] },
    { x: 'Una bocina de graves suena a {F}.', f: [30, 40, 50, 60, 80] },
    { x: 'La cuerda de una guitarra vibra a {F}.', f: [80, 100, 150, 200, 300] },
    { x: 'Una cantante sostiene una nota de {F}.', f: [200, 300, 500, 800, 1000] },
    { x: 'Un silbato suena a {F}.', f: [2000, 2500, 3000, 4000], k: true },
    { x: 'El tono de prueba de un audífono es de {F}.', f: [6000, 8000, 10000, 12000, 16000], k: true },
    { x: 'Un silbato para perros suena a {F}.', f: [22000, 25000, 30000, 35000, 40000], k: true },
    { x: 'Un murciélago se orienta con sonidos de {F}.', f: [30000, 40000, 50000, 60000, 80000], k: true },
    { x: 'Un delfín se orienta con chasquidos de {F}.', f: [40000, 60000, 80000, 100000, 120000], k: true }
  ];
  var CATEGORIAS = {
    infra: 'Infrasonido: menos de 15' + NB + 'Hz',
    audible: 'Audible: de 15 a 20,000' + NB + 'Hz',
    ultra: 'Ultrasonido: más de 20,000' + NB + 'Hz',
    nada: 'No es sonido: no lo oímos'
  };
  function categoria(f) { return f < 15 ? 'infra' : f > 20000 ? 'ultra' : 'audible'; }
  function soAudible() {
    var s = azar(SUENAN), f = azar(s.f), enK = s.k && Math.random() < 0.6;
    var dicho = enK ? con(r9(f / 1000), 'kHz') : con(f, 'Hz'), cat = categoria(f);
    var hz = enK ? ' ' + pasa(r9(f / 1000), 'kHz', 'Hz') + '.' : '';
    var por = { infra: 'tiene menos de 15 Hz', audible: 'está entre 15 y 20,000 Hz', ultra: 'tiene más de 20,000 Hz' };
    var falsas = ['infra', 'audible', 'ultra'].filter(function (c) { return c !== cat; }).map(function (c) {
      return { h: CATEGORIAS[c], err: (enK ? 'Son ' + con(f, 'Hz') + ': ' : con(f, 'Hz') + ' ') + por[cat] + '.' };
    });
    falsas.push({ h: CATEGORIAS.nada, err: 'Sí es sonido: es una vibración que viaja por un medio. Que lo oigamos depende de la frecuencia.' });
    return {
      en: s.x.replace('{F}', dicho) + ' ¿Qué es para el oído humano?',
      ok: CATEGORIAS[cat],
      falsas: falsas,
      pasos: [(hz ? hz.trim() + ' ' : '') + 'Oímos de 15 a 20,000 Hz: ' + con(f, 'Hz') + ' ' + por[cat] + '. Es <b>' + CATEGORIAS[cat].split(':')[0].toLowerCase() + '</b>.'],
      datos: { tipo: 'audible', f: f }
    };
  }
  // ¿Qué cualidad cambia?
  var CUALIDADES = {
    tono: 'El tono: más agudo o más grave',
    intensidad: 'La intensidad: más fuerte o más débil',
    timbre: 'El timbre: suena a otra cosa',
    rapidez: 'La rapidez: llega más rápido'
  };
  var NOTAS = [110, 131, 147, 165, 196, 220, 247, 262, 294, 330, 349, 392, 440, 494, 523, 587, 659, 698, 784, 880];
  function soCualidad() {
    var que = azar(['tono', 'tono', 'intensidad', 'intensidad', 'timbre']), en, pasos;
    if (que === 'tono') {
      var i = Math.floor(Math.random() * (NOTAS.length - 3)), a = NOTAS[i], b = NOTAS[i + 1 + Math.floor(Math.random() * 3)];
      if (Math.random() < 0.5) { var t = a; a = b; b = t; }
      var db = azar([50, 60, 70]);
      en = azar(['Una cantante pasa de una nota de {A} a una de {B}, igual de fuerte, a {D}.', 'Un violín toca primero una nota de {A} y luego una de {B}, las dos a {D}.'])
        .replace('{A}', con(a, 'Hz')).replace('{B}', con(b, 'Hz')).replace('{D}', con(db, 'dB'));
      pasos = ['Cambia la frecuencia, de ' + con(a, 'Hz') + ' a ' + con(b, 'Hz') + ': cambia <b>el tono</b>. Se oye más ' + (b > a ? 'agudo' : 'grave') + '.'];
    } else if (que === 'intensidad') {
      var d1 = azar([40, 50, 60, 70]), d2 = d1 + azar([10, 20, 30]), f = azar(NOTAS);
      if (Math.random() < 0.4) { var u = d1; d1 = d2; d2 = u; }
      en = azar(['Bajas el volumen de una bocina de {A} a {B}; suena la misma nota, de {F}.', 'Una flauta toca la misma nota, de {F}, primero a {A} y luego a {B}.'])
        .replace('{A}', con(d1, 'dB')).replace('{B}', con(d2, 'dB')).replace('{F}', con(f, 'Hz'));
      if (/Bajas/.test(en) && d2 > d1) en = en.replace('Bajas', 'Subes');
      pasos = ['La frecuencia es la misma; cambian los decibeles, de ' + con(d1, 'dB') + ' a ' + con(d2, 'dB') + ': cambia <b>la intensidad</b>.'];
    } else {
      var n = azar(NOTAS), d = azar([50, 60, 70]), par2 = azar([['una guitarra', 'un piano'], ['una flauta', 'un violín'], ['una trompeta', 'un saxofón'], ['tu voz', 'la de tu amigo']]);
      en = cap(par2[0]) + ' y ' + par2[1] + ' dan la misma nota, de ' + con(n, 'Hz') + ', a ' + con(d, 'dB') + '. ¿En qué se distinguen?';
      pasos = ['Misma frecuencia y mismos decibeles: los distingue <b>el timbre</b>.'];
    }
    if (que !== 'timbre') en += ' ¿Qué cualidad del sonido cambia?';
    var ERR = {
      tono: 'El tono es la frecuencia. Aquí ' + (que === 'tono' ? 'cambia' : 'no cambia') + '.',
      intensidad: 'La intensidad se mide en decibeles. Aquí ' + (que === 'intensidad' ? 'cambia' : 'no cambian') + '.',
      timbre: 'El timbre distingue un instrumento de otro. Aquí suena el mismo.',
      rapidez: 'En el aire, todos los sonidos van a 340 m/s: la rapidez la pone el medio.'
    };
    return {
      en: en,
      ok: CUALIDADES[que],
      falsas: Object.keys(CUALIDADES).filter(function (k) { return k !== que; }).map(function (k) { return { h: CUALIDADES[k], err: ERR[k] }; }),
      pasos: pasos,
      datos: { tipo: 'cualidad', que: que }
    };
  }
  // ¿En qué medio va más rápido (o más lento)?
  function soMedio() {
    var lista = F.barajar(CLAVES_MEDIOS).slice(0, 4), rapido = Math.random() < 0.6;
    var orden = lista.slice().sort(function (a, b) { return MEDIOS[a].v - MEDIOS[b].v; });
    var bien = rapido ? orden[3] : orden[0];
    var dichos = lista.map(function (m) { return MEDIOS[m].el; });
    var en = 'El sonido puede viajar por ' + dichos.slice(0, 3).join(', ') + ' o ' + dichos[3] + '. ¿En cuál va más ' + (rapido ? 'rápido' : 'lento') + '?';
    return {
      en: en,
      ok: MEDIOS[bien].nombre,
      falsas: lista.filter(function (m) { return m !== bien; }).map(function (m) {
        return { h: MEDIOS[m].nombre, err: 'En ' + MEDIOS[m].el + ' va a ' + con(MEDIOS[m].v, 'm/s') + '; en ' + MEDIOS[bien].el + ', a ' + con(MEDIOS[bien].v, 'm/s') + '.' };
      }),
      pasos: ['En la tabla: ' + orden.map(function (m) { return MEDIOS[m].el.replace(/^el /, '') + ', ' + con(MEDIOS[m].v, 'm/s'); }).join('; ') + '. Va más ' + (rapido ? 'rápido' : 'lento') + ' en <b>' + MEDIOS[bien].el + '</b>.'],
      datos: { tipo: 'medio-orden', lista: lista, rapido: rapido, m: bien }
    };
  }
  // El vacío.
  var VACIO = [
    'En el espacio, a 10 m de ti, explota un pequeño cohete. Sin radio, ¿lo oyes?',
    'Un astronauta golpea con un martillo una placa de su nave, por fuera. Otro, a 5 m y sin radio, ¿lo oye?',
    'En la Luna no hay aire. Un astronauta le grita a otro que está a 3 m, sin radio. ¿Lo oye?',
    'Una película muestra una nave que estalla en el espacio con un gran estruendo. ¿Así sería?'
  ];
  function soVacio() {
    var en = azar(VACIO), peli = /película/.test(en);
    var no = peli ? 'No: en el vacío no hay sonido' : 'No: en el vacío el sonido no viaja';
    return {
      en: en,
      ok: no,
      falsas: [
        { h: 'Sí: el sonido va a 340' + NB + 'm/s', err: 'Va a 340 m/s en el aire. En el vacío no hay aire ni nada que vibre.' },
        { h: 'Sí: en el vacío va más rápido', err: 'En el vacío el sonido no viaja: necesita un medio que vibre.' },
        { h: 'Sí, pero más débil', err: 'Ni débil: sin un medio, la vibración no tiene por dónde pasar.' }
      ],
      pasos: ['El sonido es una onda mecánica: necesita un medio. <b>En el vacío no se propaga.</b>'],
      datos: { tipo: 'vacio' }
    };
  }
  // El eco: va y vuelve, 2d = v t.
  var ECOS = [
    { x: 'Gritas frente a un cerro', d: [85, 680] },
    { x: 'Aplaudes frente a un edificio', d: [51, 340] },
    { x: 'Silbas en una barranca', d: [102, 680] },
    { x: 'Gritas frente a la pared de un cañón', d: [136, 680] },
    { x: 'Das un aplauso frente a una barda lejana', d: [51, 255] }
  ];
  function eco() {
    var e = azar(ECOS), t = r9(azar([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 25, 26, 28, 30, 32, 35, 36, 38, 40]) / 10);
    var d = r9(V_AIRE * t / 2);
    if (d < e.d[0] || d > e.d[1]) return null;
    return { e: e, t: t, d: d };
  }
  function soEcoD() {
    var x = eco(); if (!x) return null;
    return {
      en: x.e.x + azar([' y oyes el eco ', ' y el eco te llega ', ' y escuchas el eco ']) + con(x.t, 's') + ' después. El sonido va a 340 m/s. ' + azar(['¿A qué distancia está?', '¿Qué tan lejos está?']),
      ok: con(x.d, 'm'),
      falsas: [
        { h: con(r9(2 * x.d), 'm'), err: 'Eso recorre el sonido de ida y vuelta: 2d = v t. La pared está a la mitad.' },
        si(r9(4 * x.d), { h: con(r9(4 * x.d), 'm'), err: 'Lo que recorre el sonido es 2d = v t; d es la mitad, no el doble.' }),
        si(r9(V_AIRE / x.t), { h: con(r9(V_AIRE / x.t), 'm'), err: 'Se multiplica: 2d = v t = 340 × ' + fmt(x.t) + '.' }),
        si(r9(V_AIRE / x.t / 2), { h: con(r9(V_AIRE / x.t / 2), 'm'), err: 'Se multiplica: 2d = v t = 340 × ' + fmt(x.t) + '.' })
      ],
      pasos: ['Va y vuelve: 2d = v t = 340 × ' + fmt(x.t) + ' = ' + con(r9(2 * x.d), 'm'), 'así que d = <b>' + con(x.d, 'm') + '</b>.'],
      datos: { tipo: 'eco', v: V_AIRE, t: x.t, pide: 'd' }
    };
  }
  // Nivel 3: el tiempo del eco.
  function soEcoT() {
    var x = eco(); if (!x) return null;
    return {
      en: x.e.x + ', que está a ' + con(x.d, 'm') + '. El sonido va a 340 m/s. ¿Cuánto tarda en oírse el eco?',
      ok: con(x.t, 's'),
      falsas: [
        si(r9(x.t / 2), { h: con(r9(x.t / 2), 's'), err: 'Eso tarda sólo la ida. El eco va y vuelve: recorre 2d = ' + con(r9(2 * x.d), 'm') + '.' }),
        si(r9(V_AIRE / x.d), { h: con(r9(V_AIRE / x.d), 's'), err: 'Volteaste la fracción: t = ' + fr('2d', 'v') + '.' }),
        si(r9(2 * x.t), { h: con(r9(2 * x.t), 's'), err: 'El doble se le pone a la distancia, una sola vez: t = ' + fr('2d', 'v') + ' = ' + fr(fmt(2 * x.d), '340') + '.' })
      ].concat(deslices(x.t, 's', fr(fmt(2 * x.d), '340') + ' = ' + con(x.t, 's'))),
      pasos: ['Va y vuelve: 2d = ' + con(r9(2 * x.d), 'm') + '.', 't = ' + fr('2d', 'v') + ' = ' + fr(fmt(2 * x.d), '340') + ' = <b>' + con(x.t, 's') + '</b>.'],
      datos: { tipo: 'eco', v: V_AIRE, d: x.d, pide: 't' }
    };
  }
  // Nivel 3: el sonar, en el agua de mar o en un lago.
  function soSonar() {
    var mar = Math.random() < 0.6, m = mar ? 'mar' : 'agua', v = MEDIOS[m].v;
    var t = azar(mar ? [0.2, 0.4, 0.6, 0.8, 1, 2, 4, 6] : [0.02, 0.04, 0.06, 0.08, 0.1, 0.2]);
    var d = r9(v * t / 2);
    if (!exacto(d, 2) || cifras(d) > 4) return null;
    var en = mar
      ? 'Un barco manda un pulso de sonar al fondo del mar y el eco vuelve ' + con(t, 's') + ' después. En el agua de mar, el sonido va a 1,533 m/s. ¿Qué tan hondo está el fondo?'
      : 'Una lancha manda un pulso de sonar al fondo de un lago y el eco vuelve ' + con(t, 's') + ' después. En el agua, el sonido va a 1,493 m/s. ¿Qué tan hondo está?';
    return {
      en: en,
      ok: con(d, 'm'),
      falsas: [
        { h: con(r9(2 * d), 'm'), err: 'Eso recorre el pulso de ida y vuelta: 2d = v t. El fondo está a la mitad.' },
        si(r9(V_AIRE * t / 2), { h: con(r9(V_AIRE * t / 2), 'm'), err: 'Usaste la rapidez del aire, 340 m/s. En el agua va a ' + con(v, 'm/s') + '.' }),
        si(r9(v / t / 2), { h: con(r9(v / t / 2), 'm'), err: 'Se multiplica: 2d = v t = ' + fmt(v) + ' × ' + fmt(t) + '.' }),
        si(r9(4 * d), { h: con(r9(4 * d), 'm'), err: 'Lo que recorre el pulso es 2d = v t; d es la mitad, no el doble.' })
      ],
      pasos: ['Va y vuelve: 2d = v t = ' + fmt(v) + ' × ' + fmt(t) + ' = ' + con(r9(2 * d), 'm'), 'así que d = <b>' + con(d, 'm') + '</b>.'],
      datos: { tipo: 'eco', v: v, t: t, pide: 'd' }
    };
  }
  // El trueno: la luz llega casi al instante; el sonido tarda t. d = 340 t.
  var TRUENOS = ['Ves un relámpago y oyes el trueno {t} después.', 'Cuentas {t} entre el relámpago y el trueno.', 'Durante una tormenta, el trueno llega {t} después del relámpago.',
    'Desde tu ventana ves un rayo y, {t} después, oyes el trueno.', 'En el campo, el trueno te llega {t} después del rayo.'];
  function soTrueno() {
    var t = azar([3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]), d = r9(V_AIRE * t);
    return {
      en: azar(TRUENOS).replace('{t}', con(t, 's')) + ' Con 340 m/s, ' + azar(['¿a qué distancia cayó el rayo?', '¿qué tan lejos está la tormenta?']),
      ok: con(d, 'm'),
      falsas: [
        { h: con(r9(d / 2), 'm'), err: 'Eso sería un eco. El trueno sólo viene: d = v t, sin dividir entre 2.' },
        si(r9(V_AIRE / t), { h: con(r9(V_AIRE / t), 'm'), err: 'Se multiplica: d = v t = 340 × ' + fmt(t) + '.' }),
        { h: con(r9(2 * d), 'm'), err: 'El sonido sólo hace el viaje de ida: d = v t = 340 × ' + fmt(t) + '.' }
      ].concat(deslices(d, 'm', '340 × ' + fmt(t) + ' = ' + con(d, 'm'))),
      pasos: ['La luz llega casi al instante; el sonido tarda ' + con(t, 's') + ': d = v t = 340 × ' + fmt(t) + ' = <b>' + con(d, 'm') + '</b>.'],
      datos: { tipo: 'trueno', t: t, pide: 'd', u: 'm' }
    };
  }
  // Nivel 3: el trueno en km, o el tiempo con la distancia en km.
  function soTruenoKm() {
    var t = azar([3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]), d = r9(V_AIRE * t), km = r9(d / 1000);
    if (Math.random() < 0.5) {
      return {
        en: azar(TRUENOS).replace('{t}', con(t, 's')) + ' Con 340 m/s, ¿a cuántos km cayó el rayo?',
        ok: con(km, 'km'),
        falsas: [
          { h: con(d, 'km'), err: 'Ésos son metros: ' + pasa(d, 'm', 'km') + '.' },
          { h: con(r9(km / 2), 'km'), err: 'Eso sería un eco. El trueno sólo viene: d = v t.' },
          si(r9(V_AIRE / t / 1000), { h: con(r9(V_AIRE / t / 1000), 'km'), err: 'Se multiplica: d = v t = 340 × ' + fmt(t) + '.' })
        ].concat(deslices(km, 'km', '340 × ' + fmt(t) + ' = ' + con(d, 'm') + ' = ' + con(km, 'km'))),
        pasos: ['d = v t = 340 × ' + fmt(t) + ' = ' + con(d, 'm') + '.', pasa(d, 'm', 'km').replace(/= ([^=]*)$/, '= <b>$1</b>') + '.'],
        datos: { tipo: 'trueno', t: t, pide: 'd', u: 'km' }
      };
    }
    return {
      en: 'Un rayo cae a ' + con(km, 'km') + ' de ti. Con 340 m/s, ¿cuánto tarda en llegarte el trueno?',
      ok: con(t, 's'),
      falsas: [
        si(r9(km / V_AIRE), { h: con(r9(km / V_AIRE), 's'), err: 'Primero pasa los km a m: ' + pasa(km, 'km', 'm') + '.' }),
        { h: con(r9(2 * t), 's'), err: 'Eso sería un eco, de ida y vuelta. El trueno sólo viene: t = ' + fr('d', 'v') + '.' },
        si(r9(V_AIRE / d), { h: con(r9(V_AIRE / d), 's'), err: 'Volteaste la fracción: t = ' + fr('d', 'v') + '.' })
      ].concat(deslices(t, 's', fr(fmt(d), '340') + ' = ' + con(t, 's'))),
      pasos: [pasa(km, 'km', 'm') + '.', 't = ' + fr('d', 'v') + ' = ' + fr(fmt(d), '340') + ' = <b>' + con(t, 's') + '</b>.'],
      datos: { tipo: 'trueno', d: d, pide: 't' }
    };
  }
  // Los decibeles: cada 10 dB más, 10 veces más intenso.
  var RUIDOS = [
    { x: 'un susurro', db: 20 }, { x: 'una biblioteca', db: 40 }, { x: 'una conversación', db: 60 },
    { x: 'una calle con tráfico', db: 80 }, { x: 'una licuadora', db: 90 }, { x: 'un concierto de rock', db: 110 }
  ];
  function veces(n) { return con(n, 'veces'); }
  function saltos(k) { var s = []; for (var i = 0; i < k; i++) s.push('10'); return s.join(' × '); }
  function falsasDb(a, b) {
    var k = (b - a) / 10, x = Math.pow(10, k);
    return [
      { h: veces(b - a), err: 'Los decibeles no son veces: cada 10 dB multiplican por 10, ' + saltos(k) + '.' },
      k > 1 ? { h: veces(k), err: 'Son ' + fmt(k) + ' saltos de 10 dB, y cada uno multiplica por 10: ' + saltos(k) + '.' } : null,
      a > 0 && entero(b / a) && b / a > 1 ? { h: veces(b / a), err: con(b, 'dB') + ' no es ' + fmt(b / a) + ' veces ' + con(a, 'dB') + ': cada 10 dB multiplican por 10.' } : null,
      k + 1 <= 7 ? { h: veces(Math.pow(10, k + 1)), err: 'Contaste un salto de más: de ' + con(a, 'dB') + ' a ' + con(b, 'dB') + ' hay ' + fmt(k) + ' saltos de 10 dB.' } : null,
      k > 1 ? { h: veces(Math.pow(10, k - 1)), err: 'Contaste un salto de menos: de ' + con(a, 'dB') + ' a ' + con(b, 'dB') + ' hay ' + fmt(k) + ' saltos de 10 dB.' } : null,
      k === 1 ? { h: veces(2), err: '10 dB más no es el doble: es 10 veces más intenso.' } : null
    ].filter(function (f) { return f && (f.h !== veces(x)); });
  }
  function soDb() {
    var a, b, en;
    if (Math.random() < 0.5) {
      a = azar([20, 30, 40, 50, 60, 70]); b = a + azar([10, 20, 30, 40]);
      if (b > 110) return null;
      en = azar(['Subes el volumen de una bocina de {A} a {B}.', 'Un perro ladra a {A} y otro, más cerca, a {B}.', 'Un salón pasa de {A} a {B} cuando entra el grupo.',
        'Un sonómetro marca {A} en la mañana y {B} a mediodía.', 'En tu cuarto se oyen {A}; en la calle, {B}.'])
        .replace('{A}', con(a, 'dB')).replace('{B}', con(b, 'dB')) + ' ¿Cuántas veces más intenso es el sonido?';
    } else {
      var i = Math.floor(Math.random() * RUIDOS.length), j = Math.floor(Math.random() * RUIDOS.length);
      if (RUIDOS[j].db <= RUIDOS[i].db || RUIDOS[j].db - RUIDOS[i].db > 60 || (RUIDOS[j].db - RUIDOS[i].db) % 10) return null;
      a = RUIDOS[i].db; b = RUIDOS[j].db;
      en = cap(RUIDOS[j].x) + ' suena a ' + con(b, 'dB') + ' y ' + RUIDOS[i].x + ', a ' + con(a, 'dB') + '. ¿Cuántas veces más intenso es el primero?';
    }
    var k = (b - a) / 10, x = Math.pow(10, k);
    return {
      en: en,
      ok: veces(x),
      falsas: falsasDb(a, b),
      pasos: ['De ' + con(a, 'dB') + ' a ' + con(b, 'dB') + ' hay ' + fmt(k) + (k === 1 ? ' salto' : ' saltos') + ' de 10 dB: ' + saltos(k) + ' = <b>' + veces(x) + '</b>.'],
      datos: { tipo: 'db', a: a, b: b }
    };
  }
  // Nivel 3: de «veces» a dB.
  function soDbAlReves() {
    var k = azar([1, 2, 3, 4, 5, 6]), x = Math.pow(10, k), a = azar([20, 30, 40, 50]);
    if (a + 10 * k > 120) return null;
    var en = azar(['Una bocina suena {X} más intensa que otra, que da {A}.', 'Un ruido es {X} más intenso que una conversación tranquila de {A}.'])
      .replace('{X}', veces(x)).replace('{A}', con(a, 'dB')) + ' ¿A cuántos dB suena?';
    var b = a + 10 * k;
    return {
      en: en,
      ok: con(b, 'dB'),
      falsas: [
        { h: con(a + k, 'dB'), err: 'Cada vez que se multiplica por 10 son 10 dB, no 1: ' + fmt(k) + ' × 10 = ' + con(10 * k, 'dB') + ' más.' },
        { h: con(a + 10 * (k + 1), 'dB'), err: 'Cuenta los ceros de ' + fmt(x) + ': tiene ' + fmt(k) + ', así que son ' + con(10 * k, 'dB') + ' más, no ' + con(10 * (k + 1), 'dB') + '.' },
        k > 1 ? { h: con(10 * k, 'dB'), err: 'Ésos son los decibeles que sube. Súmalos a los ' + con(a, 'dB') + ' de la otra.' } : null,
        x <= 100 ? { h: con(a + x, 'dB'), err: 'Las veces no se suman a los dB: cada 10 veces son 10 dB más.' } : null,
        { h: con(a * 10 * k, 'dB'), err: 'Los dB no se multiplican: se suman 10 dB por cada vez que se multiplica por 10.' }
      ],
      pasos: [(k === 1 ? '10 veces es 1 salto de 10 dB.' : fmt(x) + ' = ' + saltos(k) + ': ' + fmt(k) + ' saltos de 10 dB.'), con(a, 'dB') + ' + ' + con(10 * k, 'dB') + ' = <b>' + con(b, 'dB') + '</b>.'],
      datos: { tipo: 'db', a: a, b: b, pide: 'b' }
    };
  }

  function genSonido(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(elige([soAudible, soAudible, soCualidad, soMedio, soVacio]), 'El sonido');
    if (nivel === 2) return intenta(elige([soEcoD, soEcoD, soTrueno, soDb, soDb]), 'El sonido');
    return intenta(elige([soEcoT, soSonar, soTruenoKm, soTruenoKm, soDbAlReves, soDb]), 'El sonido');
  }

  M.GENERADORES['ondas-periodo'] = genPeriodo;
  M.GENERADORES['ondas-rapidez'] = genRapidez;
  M.GENERADORES['ondas-sonido'] = genSonido;

  // Para las pruebas: los formatos, la tabla, las combinaciones y el filtro de lo ya resuelto.
  M.ondas = {
    fmt: fmt, exacto: exacto, repite: repite, cantidades: cantidades, huella: huella, claveTexto: claveTexto,
    MEDIOS: MEDIOS, COMBOS_ONDAS: COMBOS_ONDAS, COMBOS_SONIDO: COMBOS_SONIDO, DOS_MEDIOS: DOS_MEDIOS,
    CATEGORIAS: CATEGORIAS, CUALIDADES: CUALIDADES,
    YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA
  };
})();
