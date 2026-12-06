/*
 * ejercicios-leyes-newton.js — Física, semana 11: «Leyes de Newton». Generadores para la práctica sin
 * fin y el reto relámpago.
 *
 * Se carga después de ejercicios-motor.js y ejercicios-fisica.js: usa los ayudantes de M.fisica
 * (armar, azar…). Cuatro generadores, con tres niveles cada uno. Las fórmulas son las de Gil:
 * F = ma y sus despejes; P = mg, con g = 10 m/s² en la Tierra y 1.6 m/s² en la Luna; y, con una
 * fuerza inclinada, F_x = F cos θ y F_y = F sen θ, como en su hoja de vectores.
 *
 *   newton-fma     F = ma.
 *                  1 · la fuerza, la masa o la aceleración, en kg, m/s² y N
 *                  2 · con gramos o con cm/s² (un paréntesis); la fuerza a partir de un cambio de
 *                      velocidad en m/s, al acelerar o al frenar
 *                  3 · con km/h (dos paréntesis); otra fuerza sobre la misma masa; la misma fuerza
 *                      sobre otra masa
 *   newton-peso    P = mg y m = P/g.
 *                  1 · el peso a partir de la masa (también «la báscula dice…») y la masa a partir
 *                      del peso, en la Tierra
 *                  2 · en la Luna (g = 1.6 m/s²): el peso, la masa, y que la masa no cambia
 *                  3 · la fuerza neta a partir del peso; el peso en otro planeta a partir del de la
 *                      Tierra; la masa a partir del peso en otro planeta
 *   newton-neta    La fuerza neta.
 *                  1 · en la misma línea: se suman o se restan, con su sentido; la aceleración que da;
 *                      dos fuerzas iguales y opuestas
 *                  2 · perpendiculares, con ternas (3-4-5, 5-12-13, 8-15-17, 7-24-25 y sus múltiplos):
 *                      la magnitud, la aceleración y la dirección θ = tan⁻¹(y/x)
 *                  3 · inclinada, con 60°, 30°, 45° o la terna 3-4-5 (cos θ = 4/5): la aceleración
 *                      a = F cos θ / m y las componentes F cos θ y F sen θ; ninguna caja se levanta
 *                      (F sen θ < mg)
 *   newton-leyes   Preguntas de concepto.
 *                  1 · qué ley explica cada situación
 *                  2 · las ideas equivocadas: hace falta una fuerza para seguir, a velocidad constante
 *                      hay fuerza neta, acción y reacción se anulan, el peso y el piso son pareja, el
 *                      grande empuja más, la pared no empuja
 *                  3 · proporciones: la fuerza y la masa se multiplican; quién sale más rápido al
 *                      empujarse y a qué rapidez
 *
 * Todos los números salen para hacer de cabeza. Cada opción falsa es un error real, con su
 * explicación: confundir F = ma con P = mg, dividir o multiplicar al revés, no convertir los g, los
 * cm/s² o los km/h, usar sólo una velocidad, sumar fuerzas perpendiculares, usar F o F sen θ en vez
 * de F cos θ, tomar el peso por la masa… Si un error no da un número limpio, no se ofrece.
 * Lo que la lección ya resuelve no sale aquí, ni lo de la hoja de Física 4: ver YA_RESUELTOS.
 * M.newton queda expuesto para las pruebas.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var azar = F.azar, MENOS = F.MENOS;
  var NB = ' ';
  var G = 10, G_LUNA = 1.6;

  /* ---------- Números y textos ---------- */
  // Punto decimal, coma de miles, signo menos tipográfico y a lo más dos decimales.
  function fmt(x) {
    var r = Math.round(x * 100) / 100;
    if (r === 0) r = 0;
    var s = Math.abs(r).toFixed(2).replace(/\.?0+$/, '');
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (r < 0 ? MENOS : '') + p.join('.');
  }
  // Se escribe exacto con dos decimales o menos y no es infinito.
  function exacto(x) { return isFinite(x) && Math.abs(x * 100 - Math.round(x * 100)) < 1e-6; }
  function entero(x) { return isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9; }
  function con(x, u) { return fmt(x) + NB + u; }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function cap(q) { return q.charAt(0).toUpperCase() + q.slice(1); }
  function siExacto(x, falsa) { return exacto(x) ? falsa : null; }
  // Un error que da un número absurdo (millones) no engaña a nadie: no se ofrece.
  function creible(x, falsa) { return exacto(x) && Math.abs(x) <= 100000 ? falsa : null; }
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var r = a % b; a = b; b = r; } return a || 1; }
  // c√r con su unidad: «2√3 m/s²»; si r = 1, sólo el número.
  function raiz(c, r) { return r === 1 ? fmt(c) : (c === 1 ? '' : fmt(c)) + '√' + r; }
  function conRaiz(c, r, u) { return raiz(c, r) + NB + u; }
  var TAN = 'tan<sup>' + MENOS + '1</sup>';
  var FX = 'F<sub>x</sub>', FY = 'F<sub>y</sub>', V0 = 'v<sub>0</sub>', VF = 'v<sub>f</sub>', FNETA = 'F<sub>neta</sub>';

  // g → kg, cm/s² → m/s² con un paréntesis; km/h → m/s con dos, como en Conversiones.
  function par(html) { return '<span class="conv-pot"><span class="conv-par">(</span>' + html + '<span class="conv-par">)</span></span>'; }
  var KG_DE_G = par(fr('1' + NB + 'kg', '1,000' + NB + 'g'));
  var M_DE_CM = par(fr('1' + NB + 'm', '100' + NB + 'cm'));
  var KM_A_M = par(fr('1,000' + NB + 'm', '1' + NB + 'km')), H_A_S = par(fr('1' + NB + 'h', '3,600' + NB + 's'));
  var KMH = { 18: 5, 36: 10, 54: 15, 72: 20, 90: 25, 108: 30, 126: 35, 144: 40 };
  function pasaG(g) { return con(g, 'g') + NB + KG_DE_G + ' = ' + con(g / 1000, 'kg'); }
  function pasaCm(cm) { return con(cm, 'cm/s²') + NB + M_DE_CM + ' = ' + con(cm / 100, 'm/s²'); }
  function pasaKmh(k) { return con(k, 'km/h') + NB + KM_A_M + H_A_S + ' = ' + con(KMH[k], 'm/s'); }

  /* ---------- Lo que ya está resuelto en la lección (y en la tarea) no sale aquí ----------
     Huella de un ejercicio con números: las cantidades con unidad de su enunciado y de su respuesta,
     en el SI y sin signo, ordenadas y unidas con «|»: «A:3|F:3600|M:1200|T:5|V:20|V:5». Las clases son
     F fuerza o peso (N), M masa (kg), A aceleración (m/s², también g), V velocidad (m/s), T tiempo (s)
     y D ángulo (°). Los g pasan a kg, los cm/s² a m/s², los km/h a m/s y los min a s; las fracciones
     quedan como «3/2». Los números sin unidad (el 0 de «del reposo», el 4/5 de un coseno) y los que van
     con raíz no cuentan. Una entrada junta todo lo que se dice de un mismo problema, con sus
     respuestas. Un ejercicio de aquí la repite si todas sus cantidades (datos y respuesta) están en
     ella, o si sus datos (dos o más, de dos clases distintas) están en ella aunque pregunte otra cosa.
     Huella de una pregunta sin números (Las tres leyes): «texto:» y su enunciado en minúsculas, sin
     etiquetas y con un espacio entre palabras; sólo se excluye esa pregunta, tal cual.
     M.newton.huella('<enunciado>', '<respuestas>') arma cualquiera de las dos. */
  var YA_RESUELTOS = [
    // Idea central: un newton le da a 1 kg una aceleración de 1 m/s².
    'A:1|F:1|M:1',
    // La segunda ley y sus despejes: un carrito de 8 kg, 2 m/s², 16 N.
    'A:2|F:16|M:8',
    // Las unidades: 2,000 g y 300 cm/s², F = 6 N.
    'A:3|F:6|M:2',
    // Un cambio de velocidad: 10 kg, de 2 a 8 m/s en 3 s, a = 2 m/s² y F = 20 N.
    'A:2|F:20|M:10|T:3|V:2|V:8',
    // Masa y peso: 50 kg pesan 500 N; en la Luna, 80 N; 450 N son 45 kg.
    'F:500|M:50', 'A:8/5|F:80|M:50', 'F:450|M:45',
    // La fuerza neta en la misma línea: 50 N y 20 N dan 70 N o 30 N.
    'F:20|F:50|F:70', 'F:20|F:30|F:50',
    // Perpendiculares: 30 N y 40 N dan 50 N.
    'F:30|F:40|F:50',
    // Cuidado, las unidades: 500 g y 6 m/s², F = 3 N.
    'A:6|F:3|M:1/2',
    // Ejemplo 1: 1,200 kg, de 18 km/h (5 m/s) a 72 km/h (20 m/s) en 5 s: a = 3 m/s² y F = 3,600 N.
    'A:3|F:3600|M:1200|T:5|V:20|V:5',
    // Ejemplo 2: 20 kg, 80 N a 60°: F_x = 40 N, a = 2 m/s², F_y ≈ 69 N y P = 200 N.
    'A:2|D:60|F:200|F:40|F:69|F:80|M:20'
  ];
  // La hoja de Gil «Física 4 — Dinámica» (examenes-pdf/fisica-4.html): sus problemas de números
  // limpios, con sus respuestas. Tampoco salen aquí: es la hoja que el grupo resuelve a mano.
  var DE_LA_HOJA = [
    'A:15|F:45|M:3', 'A:6|F:54|M:9', 'A:3|F:120|M:40|T:1|V:3', 'A:3/2|F:300|M:200', 'A:50|F:75|M:3/2',
    'A:5/2|F:25|M:10', 'A:10|F:60|M:6', 'A:2|F:200|M:100', 'A:3|F:120|M:40', 'A:2|F:80|M:40|T:3|V:6',
    'A:5/2|F:500|M:200', 'A:30|F:75|M:5/2', 'A:15/2|F:150|M:20', 'A:3|F:750|M:250', 'A:3|F:27/2|M:9/2',
    'A:47/2|F:7050|M:300', 'F:600|M:60', 'F:8500|M:850', 'F:2500|M:250', 'F:350|M:35', 'F:25|M:5/2',
    'A:4|F:8|M:2', 'F:700|M:70', 'A:2|F:400|F:80|M:40',
    'A:10|F:800|M:80', 'A:8/5|F:128|M:80', 'A:4|F:320|M:80', 'A:9|F:720|M:80', 'A:25|F:2000|M:80'
  ];
  // La tarea del cuaderno (examenes-pdf/tarea-leyes-newton.html): aquí van sus huellas.
  // 143 huellas, de los 143 ejercicios (scratch/tareas/cuaderno/leyes-newton/excluir-practica.json).
  var EN_LA_TAREA = [
    'A:0|F:0|F:75|F:75|M:18', 'A:1/2|F:7/2|M:7', 'A:10|F:11500|M:1150', 'A:10|F:17500|M:1750',
    'A:10|F:19/5|M:19/50', 'A:10|F:24|M:12/5', 'A:10|F:270|M:27', 'A:10|F:380|M:38',
    'A:10|F:3|M:3/10|M:3/10', 'A:10|F:630|M:63', 'A:10|F:65|M:13/2', 'A:10|F:920|M:92',
    'A:11/2|F:132|M:24', 'A:11/4|F:16|F:37|F:66|F:87|M:24', 'A:11/5|F:990|M:450',
    'A:11|F:33/10|M:3/10|M:3/10', 'A:12/5|F:2040|M:850', 'A:12|F:9|M:3/4|M:3/4', 'A:13/10|F:39/2|M:15',
    'A:13/20|A:13/20|F:26|M:40', 'A:13/2|F:6370|M:980|T:3|V:39/2', 'A:1500|F:240|M:4/25|T:1/50|V:30',
    'A:15|F:12|M:4/5|M:4/5', 'A:16/5|D:60|F:160|M:25', 'A:18|F:9/2|M:1/4', 'A:2/5|A:2/5|F:12|M:30',
    'A:20|F:7|M:7/20|M:7/20', 'A:23/10|D:60|F:46|M:10', 'A:2|A:3|F:78|F:78|M:26|M:39',
    'A:2|F:124|M:62|T:2|V:4', 'A:2|F:156|M:78|T:3|V:10|V:4', 'A:2|F:2500|M:1250|T:7|V:31/2|V:59/2',
    'A:2|F:26|F:38|F:64|M:32', 'A:3/20|F:6000|M:40000', 'A:3/2|D:60|F:66|M:22', 'A:3/2|F:105|M:70',
    'A:3/2|F:148|F:54|F:94|M:36', 'A:3/2|F:90|M:60', 'A:3/4|A:3/4|F:3/10|M:2/5|M:2/5', 'A:3/4|F:72|M:96',
    'A:3|A:4|F:168|M:42|M:42|M:56|M:56', 'A:3|D:60|F:84|M:14', 'A:3|F:21|M:7', 'A:3|F:24/5|M:8/5|M:8/5',
    'A:3|F:3180|M:1060|T:19/2|V:57/2', 'A:3|F:3450|M:1150|T:6|V:18', 'A:3|T:11/2|V:33/2',
    'A:4/5|A:4/5|F:720|M:900', 'A:4/5|F:760|M:950', 'A:4|F:44|M:11', 'A:4|F:860|M:215|T:9/2|V:24|V:6',
    'A:5/2|A:5/2|F:3/2|M:3/5|M:3/5', 'A:5/2|D:60|F:110|M:22', 'A:5/2|F:115|M:46',
    'A:5/2|F:13|F:84|F:85|M:34', 'A:5/2|F:16|F:63|F:65|M:26', 'A:5/2|F:360|F:90|M:36',
    'A:5/2|F:4100|M:1640|T:6|V:10|V:25', 'A:5/4|F:42|F:56|F:70|M:56', 'A:5|F:36|F:77|F:85|M:17',
    'A:5|F:6|M:6/5|M:6/5', 'A:6/5|F:2600|F:312|F:3360|M:300', 'A:6|F:10200|M:1700|T:9/4|V:27/2',
    'A:6|F:27/10|M:9/20|M:9/20', 'A:6|F:6300|M:1050|T:4|V:24', 'A:6|F:9|M:3/2|M:3/2',
    'A:7/10|A:7/10|F:7/20|M:1/2', 'A:7/20|A:7/20|F:84|M:240', 'A:7/2|A:7/5|F:91|M:26|M:65',
    'A:7/2|F:3150|M:900', 'A:7/2|F:3325|M:950|T:4|V:22|V:8', 'A:7/4|D:60|F:42|M:12',
    'A:7/4|F:105|F:240|F:345|M:60', 'A:7/5|A:7/5|F:7|M:5', 'A:7|F:14000|M:2000|T:7/2|V:49/2',
    'A:7|F:21/5|M:3/5', 'A:7|F:63/10|M:9/10|M:9/10', 'A:7|F:63|M:9', 'A:7|F:9450|M:1350|T:3|V:30|V:9',
    'A:8/5|F:112|M:70', 'A:8/5|F:12|M:15/2', 'A:8/5|F:1350|F:216|M:135', 'A:8/5|F:176|M:110',
    'A:8/5|F:224|M:140', 'A:8/5|F:28/5|M:7/2', 'A:8/5|F:2|M:5/4', 'A:8/5|F:384/5|M:48',
    'A:8/5|F:44/5|M:11/2', 'A:8/5|F:48/5|M:6', 'A:8/5|F:88|M:55', 'A:8|F:28|M:7/2',
    'A:9/20|A:9/20|F:9/10|M:2', 'A:9/2|F:27|F:47|F:74|M:6', 'A:9/2|F:810|M:180', 'D:30|F:180|M:45',
    'D:30|F:70', 'D:45|F:120', 'D:45|F:96|M:16', 'F:0|F:40|F:55|F:95', 'F:0|F:45000|F:45000|V:30',
    'F:11|F:60|F:61', 'F:128|F:153|F:25', 'F:18|F:25|F:25|F:32', 'F:2000|F:2100|F:2900', 'F:230|M:23',
    'F:25|F:35|F:55|F:65', 'F:27|F:36|F:45', 'F:27|F:37|F:64', 'F:28|F:36|F:64', 'F:28|F:45|F:53',
    'F:33|F:56|F:65', 'F:34|F:34', 'F:35|F:50|F:85', 'F:35|F:55|F:90', 'F:39|F:80|F:89', 'F:40|F:41|F:9',
    'F:48|F:55|F:73', 'F:65', 'F:65|F:72|F:97', 'F:95', 'M:160|M:240|V:1/5|V:3/10', 'M:30|M:5|V:1/2|V:3',
    'M:40|M:64|V:12/5|V:3/2', 'M:54|M:72|V:6/5|V:9/10', 'V:8',
    'texto:al clavar un clavo, el martillo rebota hacia arriba.',
    'texto:con el mismo empujón, una pelota de tenis sale más rápido que una bola de boliche.',
    'texto:empujas una puerta para abrirla.',
    'texto:en un choque, el cinturón de seguridad te detiene; sin él, seguirías hacia adelante.',
    'texto:la tierra jala hacia abajo una manzana que cae del árbol.',
    'texto:para sacar la cátsup, mueves el frasco hacia abajo y lo frenas de golpe.',
    'texto:quitas de golpe la tarjeta que tapa un vaso y la moneda que estaba encima cae dentro.',
    'texto:si dos personas empujan un auto descompuesto en vez de una, el auto acelera más.',
    'texto:un bat golpea una pelota de beisbol hacia adelante.',
    'texto:un ciclista frena en seco y sale disparado por encima del manubrio.',
    'texto:un clavadista empuja el trampolín hacia abajo y el trampolín lo lanza hacia arriba.',
    'texto:un futbolista cabecea el balón y siente el golpe en la frente.',
    'texto:un helicóptero empuja el aire hacia abajo con sus aspas y se sostiene en el aire.',
    'texto:un imán jala un clip hacia la izquierda.',
    'texto:un tráiler cargado necesita más fuerza de frenado que vacío para detenerse igual de rápido.',
    'texto:una lancha acelera más con el motor a toda potencia que con el motor a la mitad.',
    'texto:«cuando empujo una caja, ella me empuja con la misma fuerza; como se anulan, la caja no se puede mover.»',
    'texto:«un libro está quieto sobre la mesa. su peso y el empuje de la mesa son acción y reacción: por eso son iguales.»'
  ];

  var A_SI = { 'cm/s²': [1, 100], 'm/s²': [1, 1], 'km/h': [5, 18], 'm/s': [1, 1], kg: [1, 1], g: [1, 1000], N: [1, 1], s: [1, 1], min: [60, 1], '°': [1, 1] };
  var DIM = { 'cm/s²': 'A', 'm/s²': 'A', 'km/h': 'V', 'm/s': 'V', kg: 'M', g: 'M', N: 'F', s: 'T', min: 'T', '°': 'D' };
  function razon(n, d) { var k = mcd(n, d); return [n / k, d / k]; }
  // «31.5» → [63, 2]; «1,350» → [1350, 1].
  function decimal(s) {
    var p = s.replace(/,/g, '').split('.');
    return razon(Number(p[0] + (p[1] || '')), p[1] ? Math.pow(10, p[1].length) : 1);
  }
  function plano(html) {
    return String(html || '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/[  ]/g, ' ');
  }
  // Las cantidades con unidad de un texto, ya en el SI y sin signo: ['A:5', 'F:30', …].
  function cantidades(html) {
    var t = plano(html).replace(/√\d+/g, '√r');
    var re = /(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)\s?(cm\/s²|m\/s²|km\/h|m\/s|kg|min|g|N|s|°)(?![A-Za-zÀ-ɏ²\/])/g;
    var out = [], m;
    while ((m = re.exec(t))) {
      var n = decimal(m[1]), f = A_SI[m[2]], v = razon(n[0] * f[0], n[1] * f[1]);
      out.push(DIM[m[2]] + ':' + v[0] + (v[1] !== 1 ? '/' + v[1] : ''));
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
     p = { en, ok, falsas: [{ h, err }] (las que no salen limpias van como null), pasos, ask }.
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
      ask: p.ask || 'Resuelve', tema: tema, pasos: p.pasos, texto: p.texto !== false
    });
  }
  function intenta(fn, tema) {
    var p = null, respaldo = null;
    for (var i = 0; i < 400; i++) {
      var q = fn();
      if (!q || !suficientes(q)) continue;
      if (!repite(q)) { p = q; break; }
      respaldo = respaldo || q;
    }
    return arma(p || respaldo, tema);
  }
  function nivelValido(n) { return n === 2 || n === 3 ? n : 1; }

  /* ==================================================================
     newton-fma · F = ma
     ================================================================== */
  // Quién recibe la fuerza, con masas (kg) y aceleraciones (m/s²) de verdad. «lo»: lo o la.
  var CUERPOS = [
    { q: 'una caja', lo: 'la', ms: [2, 4, 5, 8, 12, 15, 20, 25, 30, 40, 50], as: [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6] },
    { q: 'un carrito de baleros', lo: 'lo', ms: [4, 5, 6, 8, 12, 15], as: [0.5, 1, 1.5, 2, 3, 4] },
    { q: 'un carrito del súper', lo: 'lo', ms: [12, 15, 18, 25, 30], as: [0.5, 1, 1.5, 2] },
    { q: 'un trineo', lo: 'lo', ms: [15, 20, 25, 30, 35, 45], as: [0.5, 1, 1.5, 2, 2.5, 3] },
    { q: 'un bloque de hielo', lo: 'lo', ms: [5, 8, 10, 12, 16, 24], as: [0.5, 1, 1.5, 2, 3, 4, 5] },
    { q: 'una moto', lo: 'la', ms: [120, 150, 180, 220, 240], as: [1.5, 2, 2.5, 3, 4, 5] },
    { q: 'un auto', lo: 'lo', ms: [800, 900, 1000, 1100, 1300, 1400], as: [1, 1.5, 2, 2.5, 3, 4] },
    { q: 'una camioneta', lo: 'la', ms: [1600, 1800, 2000, 2500], as: [0.5, 1, 1.5, 2, 2.5] },
    { q: 'un elevador', lo: 'lo', ms: [400, 500, 600, 750], as: [0.5, 1, 1.5, 2] }
  ];
  function cuerpo() { var c = azar(CUERPOS); return { c: c, m: azar(c.ms), a: azar(c.as) }; }

  // La fuerza, con la masa y la aceleración.
  function fmaF() {
    var x = cuerpo(), c = x.c, m = x.m, a = x.a, f = m * a;
    var en = Math.random() < 0.5
      ? '¿Qué fuerza neta necesita ' + c.q + ' de ' + con(m, 'kg') + ' para acelerar a ' + con(a, 'm/s²') + '?'
      : cap(c.q) + ' de ' + con(m, 'kg') + ' acelera a ' + con(a, 'm/s²') + '. ¿Cuál es la magnitud de la fuerza neta que recibe?';
    return {
      en: en,
      ok: con(f, 'N'),
      falsas: [
        siExacto(m / a, { h: con(m / a, 'N'), err: 'Dividiste la masa entre la aceleración. La fuerza es la masa por la aceleración: F = ma.' }),
        { h: con(m * G, 'N'), err: 'Eso es su peso, P = mg. La fuerza que le da ' + con(a, 'm/s²') + ' es F = ma = ' + fmt(m) + ' × ' + fmt(a) + '.' },
        { h: con(f * G, 'N'), err: 'Sobra la g: F = ma, sin g. La g sólo entra en el peso, P = mg.' },
        { h: con(f, 'kg'), err: 'La fuerza se mide en newtons: kg × m/s² = N.' }
      ],
      pasos: ['Datos: m = ' + con(m, 'kg') + ' y a = ' + con(a, 'm/s²') + '. Buscas F.',
        'F = ma = ' + fmt(m) + ' × ' + fmt(a) + ' = <b>' + con(f, 'N') + '</b>.']
    };
  }

  // La masa, con la fuerza y la aceleración.
  function fmaM() {
    var x = cuerpo(), c = x.c, m = x.m, a = x.a, f = m * a;
    var en = Math.random() < 0.5
      ? 'Una fuerza neta de ' + con(f, 'N') + ' le da a ' + c.q + ' una aceleración de ' + con(a, 'm/s²') + '. ¿Cuál es su masa?'
      : '¿Qué masa tiene ' + c.q + ' si una fuerza neta de ' + con(f, 'N') + ' ' + c.lo + ' acelera a ' + con(a, 'm/s²') + '?';
    return {
      en: en,
      ok: con(m, 'kg'),
      falsas: [
        creible(f * a, { h: con(f * a, 'kg'), err: 'Multiplicaste. Despeja la masa de F = ma: m = ' + fr('F', 'a') + '.' }),
        siExacto(a / f, { h: con(a / f, 'kg'), err: 'Volteaste la fracción: m = ' + fr('F', 'a') + ', la fuerza arriba.' }),
        siExacto(f / G, { h: con(f / G, 'kg'), err: 'Dividiste entre g: así sale la masa a partir del peso. Aquí la fuerza le da ' + con(a, 'm/s²') + ': m = ' + fr('F', 'a') + '.' }),
        { h: con(m, 'N'), err: 'La masa se mide en kg; los newtons son de la fuerza.' }
      ],
      pasos: ['Datos: F = ' + con(f, 'N') + ' y a = ' + con(a, 'm/s²') + '. Buscas m.',
        'De F = ma: m = ' + fr('F', 'a') + ' = ' + fr(fmt(f), fmt(a)) + ' = <b>' + con(m, 'kg') + '</b>.']
    };
  }

  // La aceleración, con la fuerza y la masa.
  function fmaA() {
    var x = cuerpo(), c = x.c, m = x.m, a = x.a, f = m * a;
    var en = Math.random() < 0.5
      ? 'Una fuerza neta de ' + con(f, 'N') + ' actúa sobre ' + c.q + ' de ' + con(m, 'kg') + '. ¿Qué aceleración le da?'
      : '¿Qué aceleración le da una fuerza neta de ' + con(f, 'N') + ' a ' + c.q + ' de ' + con(m, 'kg') + '?';
    return {
      en: en,
      ok: con(a, 'm/s²'),
      falsas: [
        creible(f * m, { h: con(f * m, 'm/s²'), err: 'Multiplicaste. Despeja la aceleración de F = ma: a = ' + fr('F', 'm') + '.' }),
        siExacto(m / f, { h: con(m / f, 'm/s²'), err: 'Volteaste la fracción: a = ' + fr('F', 'm') + ', la fuerza arriba.' }),
        siExacto(a / G, { h: con(a / G, 'm/s²'), err: 'Dividiste entre el peso, mg. Se divide entre la masa: a = ' + fr('F', 'm') + '.' }),
        { h: con(a, 'N'), err: 'La aceleración se mide en m/s²: N ÷ kg = m/s².' }
      ],
      pasos: ['Datos: F = ' + con(f, 'N') + ' y m = ' + con(m, 'kg') + '. Buscas a.',
        'De F = ma: a = ' + fr('F', 'm') + ' = ' + fr(fmt(f), fmt(m)) + ' = <b>' + con(a, 'm/s²') + '</b>.']
    };
  }

  // Nivel 2: masas en gramos.
  var EN_GRAMOS = [
    { q: 'una pelota', ms: [50, 100, 150, 200, 250], as: [10, 20, 30, 40, 50, 60, 80] },
    { q: 'un balón', ms: [400, 450, 500, 600], as: [5, 10, 15, 20, 25, 30, 40] },
    { q: 'un carrito de juguete', ms: [200, 250, 400, 500, 800], as: [0.5, 1, 2, 2.5, 4, 5] },
    { q: 'un libro', ms: [500, 800, 1200, 1500, 2500], as: [0.5, 1, 2, 3, 4] },
    { q: 'una mochila', ms: [2000, 3000, 4000, 5000], as: [0.5, 1, 1.5, 2, 3] }
  ];
  function fmaGramosF() {
    var c = azar(EN_GRAMOS), g = azar(c.ms), a = azar(c.as), kg = g / 1000, f = kg * a;
    if (!exacto(f)) return null;
    return {
      en: '¿Qué fuerza neta le da a ' + c.q + ' de ' + con(g, 'g') + ' una aceleración de ' + con(a, 'm/s²') + '?',
      ok: con(f, 'N'),
      falsas: [
        { h: con(g * a, 'N'), err: 'Convierte antes de sustituir: ' + pasaG(g) + '.' },
        siExacto(g / 100 * a, { h: con(g / 100 * a, 'N'), err: 'Kilo es mil: los g se dividen entre 1,000, no entre 100. ' + pasaG(g) + '.' }),
        siExacto(kg / a, { h: con(kg / a, 'N'), err: 'Dividiste. La fuerza es la masa por la aceleración: F = ma.' }),
        { h: con(f, 'kg'), err: 'La fuerza se mide en newtons, N.' }
      ],
      pasos: ['Datos: m = ' + pasaG(g) + ' y a = ' + con(a, 'm/s²') + '.',
        'F = ma = ' + fmt(kg) + ' × ' + fmt(a) + ' = <b>' + con(f, 'N') + '</b>.']
    };
  }
  function fmaGramosA() {
    var c = azar(EN_GRAMOS), g = azar(c.ms), a = azar(c.as), kg = g / 1000, f = kg * a;
    if (!exacto(f)) return null;
    return {
      en: 'Una fuerza neta de ' + con(f, 'N') + ' actúa sobre ' + c.q + ' de ' + con(g, 'g') + '. ¿Qué aceleración le da?',
      ok: con(a, 'm/s²'),
      falsas: [
        siExacto(f / g, { h: con(f / g, 'm/s²'), err: 'Convierte antes de sustituir: ' + pasaG(g) + '.' }),
        siExacto(f / (g / 100), { h: con(f / (g / 100), 'm/s²'), err: 'Kilo es mil: los g se dividen entre 1,000, no entre 100. ' + pasaG(g) + '.' }),
        siExacto(f * kg, { h: con(f * kg, 'm/s²'), err: 'Multiplicaste. Despeja: a = ' + fr('F', 'm') + '.' }),
        siExacto(kg / f, { h: con(kg / f, 'm/s²'), err: 'Volteaste la fracción: a = ' + fr('F', 'm') + '.' }),
        { h: con(a, 'N'), err: 'La aceleración se mide en m/s², no en N.' }
      ],
      pasos: ['Datos: F = ' + con(f, 'N') + ' y m = ' + pasaG(g) + '.',
        'a = ' + fr('F', 'm') + ' = ' + fr(fmt(f), fmt(kg)) + ' = <b>' + con(a, 'm/s²') + '</b>.']
    };
  }
  // Nivel 2: aceleraciones en cm/s², como en la hoja de Gil.
  function fmaCmM() {
    var x = cuerpo(), c = x.c, m = x.m, a = x.a, f = m * a, cm = a * 100;
    return {
      en: 'Una fuerza neta de ' + con(f, 'N') + ' le da a ' + c.q + ' una aceleración de ' + con(cm, 'cm/s²') + '. ¿Cuál es su masa?',
      ok: con(m, 'kg'),
      falsas: [
        siExacto(f / cm, { h: con(f / cm, 'kg'), err: 'Convierte antes de sustituir: ' + pasaCm(cm) + '.' }),
        siExacto(f / (cm / 1000), { h: con(f / (cm / 1000), 'kg'), err: 'Centi es cien: los cm se dividen entre 100. ' + pasaCm(cm) + '.' }),
        { h: con(f * a, 'kg'), err: 'Multiplicaste. Despeja: m = ' + fr('F', 'a') + '.' },
        { h: con(m, 'N'), err: 'La masa se mide en kg.' }
      ],
      pasos: ['Datos: F = ' + con(f, 'N') + ' y a = ' + pasaCm(cm) + '.',
        'm = ' + fr('F', 'a') + ' = ' + fr(fmt(f), fmt(a)) + ' = <b>' + con(m, 'kg') + '</b>.']
    };
  }
  function fmaCmF() {
    var x = cuerpo(), c = x.c, m = x.m, a = x.a, f = m * a, cm = a * 100;
    return {
      en: cap(c.q) + ' de ' + con(m, 'kg') + ' acelera a ' + con(cm, 'cm/s²') + '. ¿Qué fuerza neta recibe?',
      ok: con(f, 'N'),
      falsas: [
        { h: con(m * cm, 'N'), err: 'Convierte antes de sustituir: ' + pasaCm(cm) + '.' },
        siExacto(m * cm / 1000, { h: con(m * cm / 1000, 'N'), err: 'Centi es cien: los cm se dividen entre 100. ' + pasaCm(cm) + '.' }),
        siExacto(m / a, { h: con(m / a, 'N'), err: 'Dividiste. F = ma: se multiplica.' }),
        { h: con(f, 'kg'), err: 'La fuerza se mide en newtons, N.' }
      ],
      pasos: ['Datos: m = ' + con(m, 'kg') + ' y a = ' + pasaCm(cm) + '.',
        'F = ma = ' + fmt(m) + ' × ' + fmt(a) + ' = <b>' + con(f, 'N') + '</b>.']
    };
  }
  // Nivel 2: la aceleración sale de un cambio de velocidad (en m/s), al acelerar o al frenar.
  // vmax: la rapidez más alta que se puede creer para cada uno (un carrito del súper no va a 6 m/s).
  var EN_MOVIMIENTO = [
    { q: 'un auto', lo: 'lo', vmax: 35, ms: [800, 900, 1000, 1100, 1300, 1400], v0s: [0, 5, 10, 15], as: [1, 2, 2.5, 3, 4], frenos: [2, 4, 5, 6], ts: [2, 3, 4, 5, 6] },
    { q: 'una moto', lo: 'la', vmax: 30, ms: [150, 180, 220, 250], v0s: [0, 4, 6, 10], as: [2, 3, 4, 5], frenos: [3, 4, 5], ts: [2, 3, 4, 5] },
    { q: 'un ciclista', lo: 'lo', vmax: 12, ms: [65, 75, 85, 90], v0s: [0, 2, 3, 4], as: [0.5, 1, 1.5, 2], frenos: [1, 2, 3], ts: [2, 3, 4] },
    { q: 'un carrito del súper', lo: 'lo', vmax: 3, ms: [15, 25, 30, 35], v0s: [0, 1], as: [0.5, 1], frenos: [0.5, 1], ts: [2, 3, 4] },
    { q: 'un trineo', lo: 'lo', vmax: 10, ms: [20, 25, 30, 50], v0s: [0, 2, 4], as: [1, 1.5, 2, 3], frenos: [1, 2], ts: [2, 3, 4] }
  ];
  function fmaCambio() {
    var c = azar(EN_MOVIMIENTO), m = azar(c.ms), t = azar(c.ts), frena = Math.random() < 0.35, a, v0, vf;
    if (frena) { a = azar(c.frenos); vf = azar([0, 0, 0, 2, 4]); v0 = vf + a * t; }
    else { a = azar(c.as); v0 = azar(c.v0s); vf = v0 + a * t; }
    if (v0 > c.vmax || vf > c.vmax || !exacto(vf)) return null;
    var f = m * a, cambio = Math.abs(vf - v0), en;
    if (frena) en = cap(c.q) + ' de ' + con(m, 'kg') + ' va a ' + con(v0, 'm/s') + (vf ? ' y frena hasta ' + con(vf, 'm/s') : ' y se detiene') + ' en ' + con(t, 's') + '. ¿Qué fuerza neta ' + c.lo + ' frena?';
    else if (v0) en = cap(c.q) + ' de ' + con(m, 'kg') + ' pasa de ' + con(v0, 'm/s') + ' a ' + con(vf, 'm/s') + ' en ' + con(t, 's') + '. ¿Qué fuerza neta ' + c.lo + ' acelera?';
    else en = cap(c.q) + ' de ' + con(m, 'kg') + ' sale del reposo y llega a ' + con(vf, 'm/s') + ' en ' + con(t, 's') + '. ¿Qué fuerza neta ' + c.lo + ' acelera?';
    return {
      en: en,
      ok: con(f, 'N'),
      falsas: [
        v0 && vf ? siExacto(m * Math.max(v0, vf) / t, { h: con(m * Math.max(v0, vf) / t, 'N'), err: 'Usaste una sola velocidad. La aceleración usa lo que cambió: ' + fmt(Math.max(v0, vf)) + ' ' + MENOS + ' ' + fmt(Math.min(v0, vf)) + ' = ' + con(cambio, 'm/s') + '.' }) : null,
        v0 && vf ? siExacto(m * (v0 + vf) / t, { h: con(m * (v0 + vf) / t, 'N'), err: 'Sumaste las velocidades. La aceleración usa lo que cambió: ' + VF + ' ' + MENOS + ' ' + V0 + '.' }) : null,
        { h: con(m * cambio, 'N'), err: 'Faltó dividir entre el tiempo: primero a = ' + fr(VF + ' ' + MENOS + ' ' + V0, 't') + ' = ' + (frena ? MENOS : '') + con(a, 'm/s²') + '.' },
        { h: con(a, 'N'), err: 'Ésa es la aceleración, ' + con(a, 'm/s²') + '. Falta multiplicar por la masa: F = ma.' }
      ],
      // Como en MRUA: frenar es aceleración negativa; la fuerza que se pide es su magnitud.
      pasos: ['Primero, la aceleración: a = ' + fr(VF + ' ' + MENOS + ' ' + V0, 't') + ' = ' + fr(fmt(vf) + ' ' + MENOS + ' ' + fmt(v0), fmt(t)) +
          ' = ' + (frena ? MENOS : '') + con(a, 'm/s²') + (frena ? ': el signo menos dice que frena.' : '.'),
        (frena ? 'La magnitud de la fuerza: F = ma = ' : 'F = ma = ') + fmt(m) + ' × ' + fmt(a) + ' = <b>' + con(f, 'N') + '</b>.']
    };
  }

  // Nivel 3: con km/h, que se pasan a m/s con dos paréntesis.
  var EN_KMH = [
    { q: 'un auto', lo: 'lo', ms: [800, 900, 1000, 1100, 1300, 1400, 1500], as: [1, 1.5, 2, 2.5, 3, 4, 5] },
    { q: 'una camioneta', lo: 'la', ms: [1600, 1800, 2000, 2500], as: [1, 1.5, 2, 2.5, 3] },
    { q: 'una moto', lo: 'la', ms: [150, 180, 200, 250], as: [2, 2.5, 3, 4, 5] },
    { q: 'un autobús', lo: 'lo', ms: [8000, 10000, 12000], as: [0.5, 1, 1.5] }
  ];
  var SEGUNDOS_KMH = [2, 3, 4, 5, 6, 8, 10, 12, 15, 20];
  function fmaKmh() {
    var c = azar(EN_KMH), m = azar(c.ms), t = azar(SEGUNDOS_KMH), ks = Object.keys(KMH).map(Number);
    var frena = Math.random() < 0.3, k0, k1;
    if (frena) { k0 = azar(ks); k1 = 0; }
    else { k1 = azar(ks); k0 = Math.random() < 0.4 ? 0 : azar(ks); if (k0 >= k1) return null; }
    var v0 = k0 ? KMH[k0] : 0, v1 = k1 ? KMH[k1] : 0, cambio = Math.abs(v1 - v0), a = cambio / t;
    if (c.as.indexOf(a) < 0) return null;
    var f = m * a, en;
    if (frena) en = cap(c.q) + ' de ' + con(m, 'kg') + ' va a ' + con(k0, 'km/h') + ' y frena hasta detenerse en ' + con(t, 's') + '. ¿Qué fuerza neta ' + c.lo + ' frena?';
    else if (k0) en = cap(c.q) + ' de ' + con(m, 'kg') + ' pasa de ' + con(k0, 'km/h') + ' a ' + con(k1, 'km/h') + ' en ' + con(t, 's') + '. ¿Qué fuerza neta ' + c.lo + ' acelera?';
    else en = cap(c.q) + ' de ' + con(m, 'kg') + ' arranca del reposo y llega a ' + con(k1, 'km/h') + ' en ' + con(t, 's') + '. ¿Qué fuerza neta ' + c.lo + ' acelera?';
    var pasos = [];
    if (k0) pasos.push(pasaKmh(k0) + '.');
    if (k1) pasos.push(pasaKmh(k1) + '.');
    pasos.push('a = ' + fr(fmt(cambio), fmt(t)) + ' = ' + con(a, 'm/s²') + ', y F = ma = ' + fmt(m) + ' × ' + fmt(a) + ' = <b>' + con(f, 'N') + '</b>.');
    return {
      en: en,
      ok: con(f, 'N'),
      falsas: [
        siExacto(m * Math.abs(k1 - k0) / t, { h: con(m * Math.abs(k1 - k0) / t, 'N'), err: 'Convierte antes de sustituir: los km/h a m/s, con dos paréntesis, uno para la distancia y otro para el tiempo.' }),
        { h: con(m * cambio, 'N'), err: 'Faltó dividir entre el tiempo: a = ' + fr(fmt(cambio), fmt(t)) + ' = ' + con(a, 'm/s²') + '.' },
        { h: con(a, 'N'), err: 'Ésa es la aceleración, ' + con(a, 'm/s²') + '. Falta F = ma.' },
        k0 && k1 ? siExacto(m * v1 / t, { h: con(m * v1 / t, 'N'), err: 'Usaste sólo la velocidad final. La aceleración usa lo que cambió: ' + fmt(v1) + ' ' + MENOS + ' ' + fmt(v0) + '.' }) : null
      ],
      pasos: pasos
    };
  }
  // Nivel 3: otra fuerza sobre la misma masa.
  var VECES = [2, 3, 4, 0.5, 1.5];
  function fmaOtraF() {
    var x = cuerpo(), c = x.c, m = x.m, a1 = x.a, f1 = m * a1, k = azar(VECES), f2 = f1 * k, a2 = a1 * k;
    if (!exacto(f2) || !exacto(a2)) return null;
    return {
      en: 'Una fuerza neta de ' + con(f1, 'N') + ' le da a ' + c.q + ' una aceleración de ' + con(a1, 'm/s²') + '. ¿Qué aceleración le daría una de ' + con(f2, 'N') + '?',
      ok: con(a2, 'm/s²'),
      falsas: [
        siExacto(a1 / k, { h: con(a1 / k, 'm/s²'), err: 'Al revés: con ' + (k > 1 ? 'más' : 'menos') + ' fuerza, la aceleración ' + (k > 1 ? 'crece' : 'baja') + ' en la misma proporción.' }),
        { h: con(a1, 'm/s²'), err: 'La aceleración cambia con la fuerza: la masa es la misma, ' + con(m, 'kg') + '.' },
        siExacto(a1 * k * k, { h: con(a1 * k * k, 'm/s²'), err: 'No va al cuadrado: la aceleración es proporcional a la fuerza.' }),
        creible(f2 * m, { h: con(f2 * m, 'm/s²'), err: 'Multiplicaste por la masa. Se divide: a = ' + fr('F', 'm') + '.' })
      ],
      pasos: ['La masa: m = ' + fr(fmt(f1), fmt(a1)) + ' = ' + con(m, 'kg') + '.',
        'a = ' + fr(fmt(f2), fmt(m)) + ' = <b>' + con(a2, 'm/s²') + '</b>: la fuerza se multiplicó por ' + fmt(k) + ', y la aceleración también.']
    };
  }
  // Nivel 3: la misma fuerza sobre otra masa.
  function fmaOtraM() {
    var x = cuerpo(), c = x.c, m1 = x.m, a1 = x.a, f = m1 * a1, k = azar([2, 3, 4, 0.5]), m2 = m1 * k, a2 = a1 / k;
    if (!exacto(m2) || !exacto(a2)) return null;
    return {
      en: 'Una fuerza le da ' + con(a1, 'm/s²') + ' a ' + c.q + ' de ' + con(m1, 'kg') + '. ¿Qué aceleración le da la misma fuerza a ' + c.q + ' de ' + con(m2, 'kg') + '?',
      ok: con(a2, 'm/s²'),
      falsas: [
        siExacto(a1 * k, { h: con(a1 * k, 'm/s²'), err: 'Al revés: con ' + (k > 1 ? 'más' : 'menos') + ' masa, acelera ' + (k > 1 ? 'menos' : 'más') + '. Es inversamente proporcional a la masa.' }),
        { h: con(a1, 'm/s²'), err: 'Con otra masa cambia la aceleración: a = ' + fr('F', 'm') + '.' },
        siExacto(a1 / (k * k), { h: con(a1 / (k * k), 'm/s²'), err: 'No va al cuadrado: con ' + fmt(k) + ' veces la masa, la aceleración se divide entre ' + fmt(k) + '.' }),
        { h: con(f, 'm/s²'), err: 'Ése es el valor de la fuerza, ' + con(f, 'N') + '. Falta dividir entre la masa nueva.' }
      ],
      pasos: ['La fuerza: F = ' + fmt(m1) + ' × ' + fmt(a1) + ' = ' + con(f, 'N') + '.',
        'a = ' + fr(fmt(f), fmt(m2)) + ' = <b>' + con(a2, 'm/s²') + '</b>.']
    };
  }

  function genFma(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(azar([fmaF, fmaF, fmaM, fmaA]), 'F = ma');
    if (nivel === 2) return intenta(azar([fmaGramosF, fmaGramosA, fmaCmM, fmaCmF, fmaCambio, fmaCambio]), 'F = ma');
    return intenta(azar([fmaKmh, fmaKmh, fmaOtraF, fmaOtraM]), 'F = ma');
  }

  /* ==================================================================
     newton-peso · P = mg
     ================================================================== */
  var CON_PESO = [
    { q: 'una mochila', ms: [3, 4, 5, 6, 7, 8] },
    { q: 'un perro', ms: [8, 12, 15, 18, 22, 25, 30] },
    { q: 'una persona', ms: [45, 48, 52, 55, 58, 65, 68, 72, 75, 85] },
    { q: 'un costal de cemento', ms: [25, 50] },
    { q: 'un refrigerador', ms: [45, 55, 65, 90] },
    { q: 'una moto', ms: [120, 140, 160, 180] },
    { q: 'un auto', ms: [900, 1000, 1100, 1300, 1500] },
    { q: 'una sandía', ms: [3, 4, 5, 6, 8] },
    { q: 'un melón', ms: [1.2, 1.5, 2] },
    { q: 'un libro', ms: [0.4, 0.5, 0.8, 1.2] },
    { q: 'un elefante', ms: [3000, 4000, 5000, 6000] },
    { q: 'un piano', ms: [180, 220, 250, 300] }
  ];
  function pesoP() {
    var c = azar(CON_PESO), m = azar(c.ms), p = m * G;
    var en = azar([
      '¿Cuánto pesa ' + c.q + ' de ' + con(m, 'kg') + '?',
      'Calcula el peso de ' + c.q + ' de ' + con(m, 'kg') + '.',
      '¿Cuál es la magnitud del peso de ' + c.q + ' de ' + con(m, 'kg') + '?'
    ]);
    return {
      en: en,
      ok: con(p, 'N'),
      falsas: [
        { h: con(m, 'kg'), err: 'Eso es su masa. El peso es una fuerza: P = mg = ' + fmt(m) + ' × 10.' },
        { h: con(m, 'N'), err: 'Faltó multiplicar por g: P = mg = ' + fmt(m) + ' × 10.' },
        siExacto(m / G, { h: con(m / G, 'N'), err: 'Dividiste entre g. El peso es P = mg: se multiplica.' }),
        { h: con(p, 'kg'), err: 'El peso es una fuerza: va en N, no en kg.' }
      ],
      pasos: ['Datos: m = ' + con(m, 'kg') + ' y g = ' + con(G, 'm/s²') + '.',
        'P = mg = ' + fmt(m) + ' × 10 = <b>' + con(p, 'N') + '</b>.']
    };
  }
  function pesoBascula() {
    var m = azar([42, 47, 53, 56, 61, 64, 67, 73, 78, 82, 88, 95]), p = m * G;
    return {
      en: 'Te subes a la báscula y marca «' + con(m, 'kg') + '». En física, ¿cuál es tu peso?',
      ok: con(p, 'N'),
      falsas: [
        { h: con(m, 'kg'), err: 'Lo que marca la báscula es tu masa. Tu peso es una fuerza: P = mg, en N.' },
        { h: con(m, 'N'), err: 'Faltó multiplicar por g: P = ' + fmt(m) + ' × 10.' },
        { h: con(p, 'kg'), err: 'El peso va en N, no en kg.' },
        siExacto(m / G, { h: con(m / G, 'N'), err: 'Dividiste entre g; el peso se multiplica: P = mg.' })
      ],
      pasos: ['La báscula da tu masa: m = ' + con(m, 'kg') + '.',
        'P = mg = ' + fmt(m) + ' × 10 = <b>' + con(p, 'N') + '</b>.']
    };
  }
  function pesoM() {
    var c = azar(CON_PESO), m = azar(c.ms), p = m * G;
    var en = Math.random() < 0.5
      ? cap(c.q) + ' pesa ' + con(p, 'N') + '. ¿Cuál es su masa?'
      : '¿Qué masa tiene ' + c.q + ' que pesa ' + con(p, 'N') + '?';
    return {
      en: en,
      ok: con(m, 'kg'),
      falsas: [
        { h: con(p, 'kg'), err: 'Su peso no es su masa: m = ' + fr('P', 'g') + ' = ' + fr(fmt(p), '10') + '.' },
        { h: con(p * G, 'kg'), err: 'Multiplicaste por g. Para sacar la masa se divide: m = ' + fr('P', 'g') + '.' },
        { h: con(m, 'N'), err: 'La masa va en kg; el peso, en N.' },
        siExacto(p / 100, { h: con(p / 100, 'kg'), err: 'Se divide entre g = 10, no entre 100.' })
      ],
      pasos: ['Datos: P = ' + con(p, 'N') + ' y g = ' + con(G, 'm/s²') + '.',
        'm = ' + fr('P', 'g') + ' = ' + fr(fmt(p), '10') + ' = <b>' + con(m, 'kg') + '</b>.']
    };
  }

  // Nivel 2: en la Luna, g = 1.6 m/s². Las masas, de 5 en 5: 1.6 × 5 = 8.
  var EN_LA_LUNA = [
    { q: 'un astronauta', ms: [65, 75, 85, 90, 95] },
    { q: 'un robot explorador', ms: [25, 40, 60, 75, 120, 150] },
    { q: 'una roca', ms: [5, 10, 15, 20, 30, 45] },
    { q: 'una caja de herramientas', ms: [10, 15, 20, 35] },
    { q: 'un vehículo lunar', ms: [200, 210, 250, 300] }
  ];
  var LUNA = 'En la Luna, g = ' + con(G_LUNA, 'm/s²') + '.';
  function pesoLuna() {
    var c = azar(EN_LA_LUNA), m = azar(c.ms), p = m * G_LUNA;
    if (!entero(p)) return null;
    return {
      en: LUNA + ' ¿Cuánto pesa allá ' + c.q + ' de ' + con(m, 'kg') + '?',
      ok: con(p, 'N'),
      falsas: [
        { h: con(m * G, 'N'), err: 'Ése es su peso en la Tierra. En la Luna, g = 1.6: P = ' + fmt(m) + ' × 1.6.' },
        { h: con(m, 'N'), err: 'La masa no cambia, pero el peso sí: P = mg = ' + fmt(m) + ' × 1.6.' },
        siExacto(m / G_LUNA, { h: con(m / G_LUNA, 'N'), err: 'Dividiste. El peso es P = mg: se multiplica.' }),
        { h: con(p, 'kg'), err: 'El peso va en N, no en kg.' }
      ],
      pasos: ['Datos: m = ' + con(m, 'kg') + ' y g = ' + con(G_LUNA, 'm/s²') + '.',
        'P = mg = ' + fmt(m) + ' × 1.6 = <b>' + con(p, 'N') + '</b>.']
    };
  }
  function pesoLunaM() {
    var c = azar(EN_LA_LUNA), m = azar(c.ms), p = m * G_LUNA;
    if (!entero(p)) return null;
    return {
      en: LUNA + ' Allá, ' + c.q + ' pesa ' + con(p, 'N') + '. ¿Cuál es su masa?',
      ok: con(m, 'kg'),
      falsas: [
        siExacto(p / G, { h: con(p / G, 'kg'), err: 'Usaste la g de la Tierra. En la Luna, m = ' + fr(fmt(p), '1.6') + '.' }),
        siExacto(p * G_LUNA, { h: con(p * G_LUNA, 'kg'), err: 'Multiplicaste. La masa se despeja: m = ' + fr('P', 'g') + '.' }),
        { h: con(p, 'kg'), err: 'Ése es su peso, y va en N. La masa es m = ' + fr('P', 'g') + '.' }
      ],
      pasos: ['Datos: P = ' + con(p, 'N') + ' y g = ' + con(G_LUNA, 'm/s²') + '.',
        'm = ' + fr('P', 'g') + ' = ' + fr(fmt(p), '1.6') + ' = <b>' + con(m, 'kg') + '</b>.']
    };
  }
  function pesoIgual() {
    var c = azar(EN_LA_LUNA.concat(CON_PESO.slice(0, 6))), m = azar(c.ms);
    if (!exacto(m * G_LUNA) || !exacto(m * 0.16)) return null;
    return {
      en: cap(c.q) + ' tiene una masa de ' + con(m, 'kg') + ' en la Tierra. ¿Cuál es su masa en la Luna?',
      ok: con(m, 'kg'),
      falsas: [
        { h: con(m * G_LUNA, 'kg'), err: 'Eso sería su peso en la Luna, ' + fmt(m) + ' × 1.6, y el peso va en N. La masa no cambia.' },
        { h: con(0, 'kg'), err: 'En la Luna sí hay gravedad, más débil. Y la masa no depende de la gravedad: no cambia.' },
        { h: con(m * 0.16, 'kg'), err: 'La masa no baja en la Luna: lo que baja es el peso.' }
      ],
      pasos: ['La masa es la misma en todas partes; lo que cambia con g es el peso.',
        'En la Luna sigue teniendo <b>' + con(m, 'kg') + '</b>.']
    };
  }

  // Nivel 3: la fuerza neta a partir del peso, como en la hoja de Gil.
  function pesoNeta() {
    var c = azar(CON_PESO.slice(0, 7)), m = azar(c.ms), a = azar([0.5, 1, 1.5, 2, 2.5, 3, 4]), p = m * G, f = m * a;
    if (!exacto(f)) return null;
    return {
      en: '¿Qué fuerza neta hay que aplicarle a ' + c.q + ' que pesa ' + con(p, 'N') + ' para que acelere a ' + con(a, 'm/s²') + '?',
      ok: con(f, 'N'),
      falsas: [
        { h: con(p * a, 'N'), err: 'Usaste el peso como si fuera la masa. Primero m = ' + fr('P', 'g') + ' = ' + con(m, 'kg') + '.' },
        { h: con(p + f, 'N'), err: 'No le sumes el peso: la fuerza neta es la que lo acelera, F = ma.' },
        { h: con(p, 'N'), err: 'Ése es su peso. La fuerza neta es F = ma, con m = ' + con(m, 'kg') + '.' },
        siExacto(p / a, { h: con(p / a, 'N'), err: 'Dividiste. Primero la masa, m = ' + fr('P', 'g') + ', y luego F = ma.' })
      ],
      pasos: ['La masa: m = ' + fr('P', 'g') + ' = ' + fr(fmt(p), '10') + ' = ' + con(m, 'kg') + '.',
        'F = ma = ' + fmt(m) + ' × ' + fmt(a) + ' = <b>' + con(f, 'N') + '</b>.']
    };
  }
  var PLANETAS = [
    { q: 'Marte', g: 4 }, { q: 'Mercurio', g: 4 }, { q: 'Venus', g: 9 }, { q: 'Júpiter', g: 25 }, { q: 'la Luna', g: G_LUNA }
  ];
  var VIAJEROS = [
    { q: 'un robot', ms: [20, 30, 40, 50, 60, 75, 90] },
    { q: 'una sonda', ms: [100, 150, 200, 250, 300] },
    { q: 'un astronauta', ms: [65, 75, 85, 95] },
    { q: 'una roca', ms: [5, 10, 15, 25, 40] }
  ];
  function pesoPlaneta() {
    var pl = azar(PLANETAS), c = azar(VIAJEROS), m = azar(c.ms), p = m * G, p2 = m * pl.g;
    if (!exacto(p2)) return null;
    return {
      en: 'En ' + pl.q + ', g = ' + con(pl.g, 'm/s²') + '. ¿Cuánto pesa allá ' + c.q + ' que en la Tierra pesa ' + con(p, 'N') + '?',
      ok: con(p2, 'N'),
      falsas: [
        { h: con(p * pl.g, 'N'), err: 'Usaste el peso como si fuera la masa. Primero m = ' + fr(fmt(p), '10') + ' = ' + con(m, 'kg') + '.' },
        { h: con(p, 'N'), err: 'El peso cambia con g; la que no cambia es la masa.' },
        { h: con(m, 'N'), err: 'Su masa es ' + con(m, 'kg') + '. Falta multiplicar por la g de allá: P = mg.' },
        siExacto(p / pl.g, { h: con(p / pl.g, 'N'), err: 'Dividiste entre la g de allá. Primero la masa, m = ' + fr('P', '10') + ', y luego P = mg.' })
      ],
      pasos: ['Su masa, con g = 10: m = ' + fr(fmt(p), '10') + ' = ' + con(m, 'kg') + '; es la misma allá.',
        'P = mg = ' + fmt(m) + ' × ' + fmt(pl.g) + ' = <b>' + con(p2, 'N') + '</b>.']
    };
  }
  function pesoPlanetaM() {
    var pl = azar(PLANETAS), c = azar(VIAJEROS), m = azar(c.ms), p = m * pl.g;
    if (!exacto(p)) return null;
    return {
      en: 'En ' + pl.q + ' (g = ' + con(pl.g, 'm/s²') + '), ' + c.q + ' pesa ' + con(p, 'N') + '. ¿Cuál es su masa?',
      ok: con(m, 'kg'),
      falsas: [
        siExacto(p / G, { h: con(p / G, 'kg'), err: 'Usaste la g de la Tierra. Allá, m = ' + fr(fmt(p), fmt(pl.g)) + '.' }),
        { h: con(p * pl.g, 'kg'), err: 'Multiplicaste. La masa se despeja: m = ' + fr('P', 'g') + '.' },
        { h: con(p, 'kg'), err: 'Ése es su peso, en N. Su masa es m = ' + fr('P', 'g') + '.' }
      ],
      pasos: ['Datos: P = ' + con(p, 'N') + ' y g = ' + con(pl.g, 'm/s²') + '.',
        'm = ' + fr('P', 'g') + ' = ' + fr(fmt(p), fmt(pl.g)) + ' = <b>' + con(m, 'kg') + '</b>.']
    };
  }

  function genPeso(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(azar([pesoP, pesoP, pesoBascula, pesoM, pesoM]), 'Masa y peso');
    if (nivel === 2) return intenta(azar([pesoLuna, pesoLuna, pesoLunaM, pesoIgual]), 'Masa y peso');
    return intenta(azar([pesoNeta, pesoNeta, pesoPlaneta, pesoPlanetaM]), 'Masa y peso');
  }

  /* ==================================================================
     newton-neta · la fuerza neta
     ================================================================== */
  // Sobre qué actúan las fuerzas, con masas que dejan la cuenta limpia.
  var JALADOS = [
    { q: 'una caja', lo: 'la', ms: [5, 10, 20, 25, 40, 50] },
    { q: 'un carrito', lo: 'lo', ms: [4, 5, 10, 20, 25] },
    { q: 'un trineo', lo: 'lo', ms: [10, 20, 25, 50] },
    { q: 'un sillón', lo: 'lo', ms: [20, 25, 40, 50] },
    { q: 'un costal', lo: 'lo', ms: [10, 20, 25, 40] }
  ];
  var LADO = { d: 'la derecha', i: 'la izquierda' };
  var FUERZAS_LINEA = [10, 15, 20, 25, 30, 40, 45, 50, 60, 70, 75, 80, 90, 100, 120, 150];
  function netaLinea() {
    var c = azar(JALADOS), f1 = azar(FUERZAS_LINEA), f2 = azar(FUERZAS_LINEA), mismo = Math.random() < 0.4;
    if (f1 === f2) return null;
    var como = azar([
      ['Sobre ' + c.q + ' actúan dos fuerzas en la misma línea: ', ' y '],
      ['Dos personas empujan ' + c.q + ' en la misma línea: una con ', ' y otra con '],
      ['Dos cuerdas jalan ' + c.q + ' en la misma línea: una con ', ' y otra con ']
    ]);
    var en = como[0] + con(f1, 'N') + ' hacia la derecha' + como[1] + con(f2, 'N') + ' hacia ' + (mismo ? LADO.d : LADO.i) + '. ¿Cuál es la fuerza neta?';
    var neta = mismo ? f1 + f2 : Math.abs(f1 - f2), lado = mismo || f1 > f2 ? LADO.d : LADO.i, otro = lado === LADO.d ? LADO.i : LADO.d;
    var falsas = mismo ? [
      { h: con(Math.abs(f1 - f2), 'N') + ' hacia ' + LADO.d, err: 'Las dos jalan hacia la derecha: se suman, ' + fmt(f1) + ' + ' + fmt(f2) + '.' },
      { h: con(f1 + f2, 'N') + ' hacia ' + LADO.i, err: 'Las dos van hacia la derecha: la neta también.' },
      { h: con(Math.max(f1, f2), 'N') + ' hacia ' + LADO.d, err: 'Te faltó una: la neta es la suma de todas las fuerzas.' }
    ] : [
      { h: con(f1 + f2, 'N') + ' hacia ' + lado, err: 'Van en sentidos contrarios: se restan, ' + fmt(Math.max(f1, f2)) + ' ' + MENOS + ' ' + fmt(Math.min(f1, f2)) + '.' },
      { h: con(neta, 'N') + ' hacia ' + otro, err: 'Gana la mayor: la neta va hacia donde jala la de ' + con(Math.max(f1, f2), 'N') + '.' },
      { h: con(0, 'N'), err: 'Sólo se anulan si son iguales. Aquí una es mayor: se restan.' }
    ];
    return {
      en: en,
      ok: con(neta, 'N') + ' hacia ' + lado,
      falsas: falsas,
      pasos: [mismo ? 'Van en el mismo sentido: se suman.' : 'Van en sentidos contrarios: se restan, y gana el sentido de la mayor.',
        mismo ? fmt(f1) + ' + ' + fmt(f2) + ' = <b>' + con(neta, 'N') + ' hacia ' + lado + '</b>.'
          : fmt(Math.max(f1, f2)) + ' ' + MENOS + ' ' + fmt(Math.min(f1, f2)) + ' = <b>' + con(neta, 'N') + ' hacia ' + lado + '</b>.']
    };
  }
  function netaLineaA() {
    var c = azar(JALADOS), m = azar(c.ms), f1 = azar(FUERZAS_LINEA), f2 = azar(FUERZAS_LINEA), mismo = Math.random() < 0.35;
    if (f1 === f2) return null;
    var neta = mismo ? f1 + f2 : Math.abs(f1 - f2), a = neta / m;
    if (!exacto(a) || a > 20 || !exacto(a * 2) || Math.round(a * 2) !== a * 2) return null;
    return {
      en: 'Dos personas empujan ' + c.q + ' de ' + con(m, 'kg') + ' sobre un piso liso: una con ' + con(f1, 'N') + ' hacia la derecha y otra con ' + con(f2, 'N') +
        ' hacia ' + (mismo ? LADO.d : LADO.i) + '. ¿Qué aceleración tiene?',
      ok: con(a, 'm/s²'),
      falsas: [
        mismo ? siExacto(Math.abs(f1 - f2) / m, { h: con(Math.abs(f1 - f2) / m, 'm/s²'), err: 'Empujan hacia el mismo lado: las fuerzas se suman.' })
          : siExacto((f1 + f2) / m, { h: con((f1 + f2) / m, 'm/s²'), err: 'Empujan en sentidos contrarios: primero la neta, ' + fmt(Math.max(f1, f2)) + ' ' + MENOS + ' ' + fmt(Math.min(f1, f2)) + ' = ' + con(neta, 'N') + '.' }),
        { h: con(neta, 'm/s²'), err: 'Ésa es la fuerza neta, en N. Falta dividir entre la masa: a = ' + fr(FNETA, 'm') + '.' },
        siExacto(f1 / m, { h: con(f1 / m, 'm/s²'), err: 'Usaste una sola fuerza. Primero la neta, con las dos.' }),
        siExacto(neta * m, { h: con(neta * m, 'm/s²'), err: 'Multiplicaste por la masa. Se divide: a = ' + fr(FNETA, 'm') + '.' })
      ],
      pasos: ['La neta: ' + (mismo ? fmt(f1) + ' + ' + fmt(f2) : fmt(Math.max(f1, f2)) + ' ' + MENOS + ' ' + fmt(Math.min(f1, f2))) + ' = ' + con(neta, 'N') + '.',
        'a = ' + fr(FNETA, 'm') + ' = ' + fr(fmt(neta), fmt(m)) + ' = <b>' + con(a, 'm/s²') + '</b>.']
    };
  }
  function netaCero() {
    var c = azar(JALADOS), m = azar(c.ms), f = azar(FUERZAS_LINEA);
    return {
      en: 'Dos personas jalan ' + c.q + ' de ' + con(m, 'kg') + ' en sentidos contrarios, con ' + con(f, 'N') + ' cada una. ¿Qué aceleración tiene?',
      ok: con(0, 'm/s²'),
      falsas: [
        siExacto(2 * f / m, { h: con(2 * f / m, 'm/s²'), err: 'Jalan en sentidos contrarios: se restan. ' + fmt(f) + ' ' + MENOS + ' ' + fmt(f) + ' = 0.' }),
        siExacto(f / m, { h: con(f / m, 'm/s²'), err: 'Usaste una sola fuerza. Con las dos, la neta es 0.' }),
        { h: con(f, 'N'), err: 'La fuerza neta es 0: son iguales y opuestas.' }
      ],
      pasos: ['La neta: ' + fmt(f) + ' ' + MENOS + ' ' + fmt(f) + ' = 0.',
        'Sin fuerza neta, no acelera: <b>' + con(0, 'm/s²') + '</b>.']
    };
  }

  // Nivel 2: perpendiculares, con ternas y sus múltiplos.
  var TERNAS = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
  var ESCALAS = [1, 2, 3, 4, 5, 6, 10, 20];
  function terna() {
    var t = azar(TERNAS), k = azar(ESCALAS), x = t[0] * k, y = t[1] * k;
    if (t[2] * k > 400) return null;
    if (Math.random() < 0.5) { var s = x; x = y; y = s; }
    return { x: x, y: y, r: t[2] * k, t: t, k: k };
  }
  var PAREJAS_JALAN = [
    ['Dos cuerdas jalan ', ': una con ', ' al este y otra con ', ' al norte.'],
    ['Dos perros jalan ', ': uno con ', ' al este y otro con ', ' al norte.'],
    ['Dos personas empujan ', ': una con ', ' al este y otra con ', ' al norte.']
  ];
  function perpendiculares(c, z) {
    var w = azar(PAREJAS_JALAN);
    return w[0] + c.q + w[1] + con(z.x, 'N') + w[2] + con(z.y, 'N') + w[3];
  }
  function pasoTerna(z) {
    return 'R = √(' + fmt(z.x) + '² + ' + fmt(z.y) + '²) = √' + fmt(z.r * z.r) + ' = ' + con(z.r, 'N') + ': la terna ' + z.t.join(', ') + (z.k > 1 ? ' por ' + z.k : '') + '.';
  }
  function netaPerp() {
    var z = terna();
    if (!z) return null;
    var c = azar(JALADOS);
    return {
      en: perpendiculares(c, z) + ' ¿Qué magnitud tiene la fuerza neta?',
      ok: con(z.r, 'N'),
      falsas: [
        { h: con(z.x + z.y, 'N'), err: 'No se suman como números: son perpendiculares. R = √(x² + y²).' },
        { h: con(Math.abs(z.x - z.y), 'N'), err: 'Se restan sólo si van en sentidos contrarios. Éstas son perpendiculares: Pitágoras.' },
        { h: con(z.r * z.r, 'N'), err: 'Faltó sacar la raíz: ' + fmt(z.x) + '² + ' + fmt(z.y) + '² = ' + fmt(z.r * z.r) + ', y √' + fmt(z.r * z.r) + ' = ' + fmt(z.r) + '.' }
      ],
      pasos: ['Son perpendiculares: la neta es la hipotenusa.', pasoTerna(z).replace(con(z.r, 'N'), '<b>' + con(z.r, 'N') + '</b>')]
    };
  }
  function netaPerpA() {
    var z = terna();
    if (!z) return null;
    var c = azar(JALADOS), m = azar(c.ms), a = z.r / m;
    if (!exacto(a) || a > 30 || Math.round(a * 2) !== a * 2) return null;
    return {
      en: cap(c.q) + ' de ' + con(m, 'kg') + ', en un piso liso, recibe ' + con(z.x, 'N') + ' al este y ' + con(z.y, 'N') + ' al norte. ¿Qué aceleración tiene?',
      ok: con(a, 'm/s²'),
      falsas: [
        siExacto((z.x + z.y) / m, { h: con((z.x + z.y) / m, 'm/s²'), err: 'No se suman como números: la neta es R = √(x² + y²) = ' + con(z.r, 'N') + '.' }),
        { h: con(z.r, 'm/s²'), err: 'Ésa es la fuerza neta, ' + con(z.r, 'N') + '. Falta dividir entre la masa.' },
        siExacto(Math.max(z.x, z.y) / m, { h: con(Math.max(z.x, z.y) / m, 'm/s²'), err: 'Usaste una sola fuerza. Primero la neta, con Pitágoras.' }),
        siExacto(z.r * m, { h: con(z.r * m, 'm/s²'), err: 'Multiplicaste por la masa; se divide: a = ' + fr('R', 'm') + '.' })
      ],
      pasos: [pasoTerna(z), 'a = ' + fr('R', 'm') + ' = ' + fr(fmt(z.r), fmt(m)) + ' = <b>' + con(a, 'm/s²') + '</b>.']
    };
  }
  function tan(n, d) { var k = mcd(n, d); return TAN + '(' + fr(n / k, d / k) + ')'; }
  function netaDir() {
    var z = terna();
    if (!z) return null;
    var c = azar(JALADOS);
    return {
      en: perpendiculares(c, z) + ' ¿Qué ángulo forma la neta con el este?',
      ok: 'θ = ' + tan(z.y, z.x),
      falsas: [
        { h: 'θ = ' + tan(z.x, z.y), err: 'Volteaste la fracción: tan θ = ' + fr('y', 'x') + ', la del norte entre la del este.' },
        { h: 'θ = ' + tan(z.y, z.r), err: 'Con la resultante (la hipotenusa) sale el seno, no la tangente: θ = ' + TAN + '(' + fr('y', 'x') + ').' },
        { h: 'θ = 45°', err: 'Sólo es 45° si las dos fuerzas son iguales.' },
        { h: 'θ = 90°', err: '90° sería el norte. La neta queda entre las dos fuerzas.' }
      ],
      pasos: ['Medido desde el este: x = ' + con(z.x, 'N') + ' (este) e y = ' + con(z.y, 'N') + ' (norte).',
        'θ = ' + TAN + '(' + fr('y', 'x') + ') = ' + TAN + '(' + fr(fmt(z.y), fmt(z.x)) + ') = <b>' + tan(z.y, z.x) + '</b>.']
    };
  }

  // Nivel 3: inclinada. cos y sen como n√r/d.
  var ANGULOS = [
    { q: '60°', cos: [1, 1, 2], sen: [1, 3, 2] },
    { q: '30°', cos: [1, 3, 2], sen: [1, 1, 2] },
    { q: '45°', cos: [1, 2, 2], sen: [1, 2, 2] },
    { q: null, cos: [4, 1, 5], sen: [3, 1, 5] }
  ];
  // F·(n√r/d)/m como [c, r] con c exacto, o null.
  function por(f, v, m) { var c = f * v[0] / (v[2] * (m || 1)); return exacto(c) ? [c, v[1]] : null; }
  function valor(cr) { return cr[0] * Math.sqrt(cr[1]); }
  function razonTexto(v) { return v[1] === 1 ? fr(fmt(v[0]), fmt(v[2])) : fr((v[0] === 1 ? '' : fmt(v[0])) + '√' + v[1], fmt(v[2])); }
  function inclinada() {
    var an = azar(ANGULOS), c = azar(JALADOS), m = azar(c.ms), f = azar([10, 20, 30, 40, 50, 60, 80, 100, 120, 150, 200]);
    // Ninguna caja se levanta: la componente vertical es menor que el peso.
    if (f * an.sen[0] * Math.sqrt(an.sen[1]) / an.sen[2] >= m * G) return null;
    return { an: an, c: c, m: m, f: f, como: an.q ? 'con una cuerda que forma ' + an.q + ' con el piso' : 'con una cuerda inclinada (cos θ = ' + fr('4', '5') + ', sen θ = ' + fr('3', '5') + ')' };
  }
  function cosTexto(an) { return an.q ? 'cos ' + an.q : 'cos θ'; }
  function senTexto(an) { return an.q ? 'sen ' + an.q : 'sen θ'; }
  function netaIncl() {
    var z = inclinada();
    if (!z) return null;
    var an = z.an, a = por(z.f, an.cos, z.m), fx = por(z.f, an.cos), fy = por(z.f, an.sen);
    if (!a || !fx || !fy) return null;
    var aSen = por(z.f, an.sen, z.m);
    return {
      en: 'Jalas ' + z.c.q + ' de ' + con(z.m, 'kg') + ' ' + z.como + ', con una fuerza de ' + con(z.f, 'N') + '. El piso es liso. ¿Qué aceleración tiene?',
      ok: conRaiz(a[0], a[1], 'm/s²'),
      falsas: [
        siExacto(z.f / z.m, { h: con(z.f / z.m, 'm/s²'), err: 'Usaste toda la fuerza. Sólo la componente horizontal acelera: ' + FX + ' = F cos θ.' }),
        aSen ? { h: conRaiz(aSen[0], aSen[1], 'm/s²'), err: 'Usaste el seno: ésa es la componente vertical, la que jala hacia arriba. La que acelera es F cos θ.' } : null,
        { h: conRaiz(fx[0], fx[1], 'm/s²'), err: 'Eso es ' + FX + ', en N. Falta dividir entre la masa: a = ' + fr(FX, 'm') + '.' },
        siExacto(fx[0] * z.m, { h: conRaiz(fx[0] * z.m, fx[1], 'm/s²'), err: 'Multiplicaste por la masa. Se divide: a = ' + fr(FX, 'm') + '.' })
      ],
      pasos: [FX + ' = F ' + cosTexto(z.an) + ' = ' + fmt(z.f) + ' × ' + razonTexto(an.cos) + ' = ' + conRaiz(fx[0], fx[1], 'N') + '. ' + FY + ' = ' + conRaiz(fy[0], fy[1], 'N') + ' es menor que su peso, ' + con(z.m * G, 'N') + ': no se levanta.',
        'a = ' + fr(FX, 'm') + ' = <b>' + conRaiz(a[0], a[1], 'm/s²') + '</b>.']
    };
  }
  function netaComponente() {
    var z = inclinada();
    if (!z) return null;
    var an = z.an, fx = por(z.f, an.cos), fy = por(z.f, an.sen), sube = Math.random() < 0.45;
    if (!fx || !fy) return null;
    var pide = sube ? fy : fx, otra = sube ? fx : fy;
    return {
      en: 'Jalas ' + z.c.q + ' de ' + con(z.m, 'kg') + ' ' + z.como + ', con una fuerza de ' + con(z.f, 'N') + '. ' +
        (sube ? '¿Con qué fuerza ' + z.c.lo + ' jala la cuerda hacia arriba?' : '¿Qué componente de la fuerza ' + z.c.lo + ' acelera hacia adelante?'),
      ok: conRaiz(pide[0], pide[1], 'N'),
      falsas: [
        { h: con(z.f, 'N'), err: 'Ésa es toda la fuerza, a lo largo de la cuerda. ' + (sube ? 'Hacia arriba va F sen θ.' : 'Hacia adelante va F cos θ.') },
        Math.abs(valor(otra) - valor(pide)) > 1e-9 ? { h: conRaiz(otra[0], otra[1], 'N'), err: sube ? 'Ésa es la horizontal, F cos θ. Hacia arriba va F sen θ.' : 'Ésa es la vertical, F sen θ. Hacia adelante va F cos θ.' } : null,
        siExacto(z.f / 2, { h: con(z.f / 2, 'N'), err: 'No siempre es la mitad: ' + (sube ? senTexto(an) + ' = ' : cosTexto(an) + ' = ') + razonTexto(sube ? an.sen : an.cos) + '.' }),
        siExacto(pide[0] * (sube ? an.sen : an.cos)[2], { h: conRaiz(pide[0] * (sube ? an.sen : an.cos)[2], pide[1], 'N'), err: 'Faltó dividir entre el ' + (sube ? an.sen : an.cos)[2] + ' de la razón: ' + razonTexto(sube ? an.sen : an.cos) + '.' })
      ],
      pasos: [(sube ? FY + ' = F ' + senTexto(an) + ' = ' + fmt(z.f) + ' × ' + razonTexto(an.sen) : FX + ' = F ' + cosTexto(an) + ' = ' + fmt(z.f) + ' × ' + razonTexto(an.cos)) +
        ' = <b>' + conRaiz(pide[0], pide[1], 'N') + '</b>.']
    };
  }

  function genNeta(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(azar([netaLinea, netaLinea, netaLineaA, netaLineaA, netaCero]), 'La fuerza neta');
    if (nivel === 2) return intenta(azar([netaPerp, netaPerp, netaPerpA, netaDir]), 'La fuerza neta');
    return intenta(azar([netaIncl, netaIncl, netaComponente]), 'La fuerza neta');
  }

  /* ==================================================================
     newton-leyes · preguntas de concepto
     ================================================================== */
  var LEY = ['La primera ley (inercia)', 'La segunda ley (F = ma)', 'La tercera ley (acción y reacción)'];
  // Situaciones: [texto, ley que la explica (0, 1 o 2)]. Las variantes multiplican los textos.
  var VEHICULOS = ['El autobús', 'El microbús', 'El metro', 'El camión', 'El tren', 'El auto'];
  var LLEVA = [['los pasajeros', 'se van'], ['tu mochila', 'se va'], ['las bolsas del súper', 'se van'], ['el perro que va sentado', 'se va']];
  var FIJAS = [
    ['Jalas rápido el mantel y los platos se quedan sobre la mesa.', 0],
    ['Sacudes una toalla y el polvo se desprende.', 0],
    ['Golpeas el mango de un martillo contra el piso y la cabeza se encaja más.', 0],
    ['En una curva, tu cuerpo se va hacia afuera del auto.', 0],
    ['Un disco de hockey sigue deslizándose sobre el hielo sin que nadie lo empuje.', 0],
    ['Una nave lejos de todo apaga sus motores y sigue a la misma velocidad.', 0],
    ['Pateas un balón más fuerte y sale con más rapidez.', 1],
    ['Un camión cargado arranca más despacio que uno vacío con el mismo motor.', 1],
    ['Al caminar, empujas el piso hacia atrás y avanzas.', 2],
    ['Un remero empuja el agua hacia atrás con el remo y la lancha avanza.', 2],
    ['Un cohete expulsa gases hacia abajo y sube.', 2],
    ['Disparas un rifle y te golpea el hombro hacia atrás.', 2],
    ['Sueltas un globo inflado sin amarrar y sale volando.', 2],
    ['Saltas de una lancha al muelle y la lancha se va hacia atrás.', 2],
    ['Un nadador empuja la pared de la alberca y sale disparado.', 2],
    ['Dos patinadores se empujan y se separan.', 2],
    ['Un pulpo expulsa agua hacia atrás y avanza.', 2],
    ['Una manguera de bomberos echa agua y empuja hacia atrás a quien la sostiene.', 2]
  ];
  var CARGAS = [['un carrito del súper vacío', 'uno lleno', 'el vacío'], ['una carretilla vacía', 'una llena de arena', 'la vacía'],
    ['una patineta sola', 'una con un niño encima', 'la sola'], ['un trineo vacío', 'uno con dos niños', 'el vacío'], ['una caja vacía', 'una llena de libros', 'la vacía']];
  // Por qué es cada ley (los pasos) y por qué no es la que se eligió: POR_QUE_NO[correcta][elegida].
  var POR_QUE = [
    'Nada lo empuja hacia ese lado: sigue como iba. Es la inercia: <b>la primera ley</b>.',
    'Una fuerza cambia la velocidad, y con más masa la cambia menos. Es F = ma: <b>la segunda ley</b>.',
    'Dos cuerpos se empujan uno al otro con fuerzas iguales y opuestas: <b>la tercera ley</b>.'
  ];
  var POR_QUE_NO = [
    [null, 'Aquí ninguna fuerza empuja hacia ese lado: el cuerpo sigue como iba. Es la inercia, la primera ley.',
      'No lo explica un empujón entre dos cuerpos: el cuerpo sigue como iba porque nada lo cambia. Es la inercia, la primera ley.'],
    ['Aquí sí hay una fuerza que cambia la velocidad, y con más masa la cambia menos: es F = ma, la segunda ley.', null,
      'Lo que importa aquí es cuánto acelera con esa fuerza y esa masa: a = F/m, la segunda ley.'],
    ['Aquí dos cuerpos se empujan uno al otro: uno empuja y el otro le responde. Es acción y reacción, la tercera ley.',
      'Lo que lo mueve es la reacción del otro cuerpo: iguales y opuestas, en cuerpos distintos. Es la tercera ley.', null]
  ];
  var CORTA = ['Es la inercia, la primera ley.', 'Es F = ma, la segunda ley.', 'Es acción y reacción, la tercera ley.'];
  function situacion() {
    var r = Math.random();
    if (r < 0.3) {
      var v = azar(VEHICULOS), l = azar(LLEVA), frena = Math.random() < 0.5;
      return [v + (frena ? ' frena de golpe y ' : ' arranca de golpe y ') + l[0] + ' ' + l[1] + (frena ? ' hacia adelante.' : ' hacia atrás.'), 0];
    }
    if (r < 0.42) {
      var c = azar(CARGAS);
      return ['Empujas con la misma fuerza ' + c[0] + ' y ' + c[1] + ': ' + c[2] + ' acelera más.', 1];
    }
    return azar(FIJAS);
  }
  function leyQue() {
    var s = situacion(), ok = s[1];
    var falsas = [0, 1, 2].filter(function (k) { return k !== ok; }).map(function (k) {
      return { h: LEY[k], err: POR_QUE_NO[ok][k] };
    });
    falsas.push({ h: 'Ninguna: la fuerza se le acaba', err: 'Un cuerpo no trae una fuerza que se le acabe. ' + CORTA[ok] });
    return {
      en: s[0] + ' ¿Qué ley de Newton lo explica?',
      ok: LEY[ok],
      falsas: falsas,
      pasos: [POR_QUE[ok]],
      ask: 'Elige la correcta'
    };
  }

  // Nivel 2: las ideas equivocadas.
  var DESLIZAN = [['Un carrito de baleros', 'una pista lisa'], ['Un disco de hockey', 'el hielo'], ['Un bloque de hielo', 'un piso muy liso'], ['Una piedra plana', 'un lago congelado']];
  function errSigue() {
    var d = azar(DESLIZAN);
    return {
      en: d[0] + ' se desliza por ' + d[1] + ' y nada se le opone. ¿Qué pasa con su velocidad?',
      ok: 'No cambia: sigue igual',
      falsas: [
        { h: 'Baja poco a poco: se le acaba la fuerza', err: 'Un cuerpo no trae una fuerza que se le acabe. Sin fuerza neta, la velocidad no cambia: es la primera ley.' },
        { h: 'Aumenta poco a poco', err: 'Para que aumente hace falta una fuerza neta hacia adelante, y nada lo empuja.' },
        { h: 'Se detiene de inmediato', err: 'Nada lo frena: sigue igual, por inercia.' }
      ],
      pasos: ['Sin fuerza neta, a = 0: la velocidad no cambia.', 'Es la primera ley: <b>sigue igual</b>.'],
      ask: 'Elige la correcta'
    };
  }
  var RUEDAN = [['Un autobús', 'él'], ['Un auto', 'él'], ['Una moto', 'ella'], ['Un camión', 'él'], ['Una camioneta', 'ella'], ['Un tráiler', 'él']];
  function errConstante() {
    var v = azar(RUEDAN), k = azar([40, 50, 60, 70, 80, 90, 100, 110]);
    return {
      en: v[0] + ' va a ' + con(k, 'km/h') + ' constantes por una carretera recta. ¿Cuánto vale la fuerza neta sobre ' + v[1] + '?',
      ok: con(0, 'N'),
      falsas: [
        { h: 'La del motor, hacia adelante', err: 'El motor sí empuja, pero el aire y el piso frenan igual: la neta es 0. Por eso la velocidad no cambia.' },
        { h: 'Más que 0: si no, se detendría', err: 'No hace falta una fuerza neta para seguir: hace falta para cambiar la velocidad.' },
        { h: 'Depende de su rapidez', err: 'A cualquier rapidez constante, a = 0, y la neta es 0.' }
      ],
      pasos: ['Velocidad constante y en línea recta: a = 0.', 'F<sub>neta</sub> = ma = m × 0 = <b>' + con(0, 'N') + '</b>.'],
      ask: 'Elige la correcta'
    };
  }
  function errBaja() {
    var x = azar([['Un paracaidista baja', 'él', [4, 5, 6]], ['Un elevador sube', 'él', [1, 2, 3]], ['Un elevador baja', 'él', [1, 2, 3]], ['Un globo de helio sube', 'él', [1, 2, 3]]]), v = azar(x[2]);
    var sube = x[0].indexOf('sube') >= 0;
    return {
      en: x[0] + ' a ' + con(v, 'm/s') + ' constantes. ¿Cuánto vale la fuerza neta sobre ' + x[1] + '?',
      ok: con(0, 'N'),
      falsas: [
        { h: 'Su peso, hacia abajo', err: 'Su peso sí actúa, pero otra fuerza lo equilibra: a velocidad constante, la neta es 0.' },
        { h: sube ? 'Una fuerza hacia arriba, porque sube' : 'Una fuerza hacia abajo, porque baja', err: 'Moverse no requiere fuerza neta; acelerar sí. A velocidad constante, la neta es 0.' },
        { h: sube ? 'Una fuerza hacia abajo, porque pesa' : 'Una fuerza hacia arriba, la del aire', err: 'Las fuerzas que actúan se equilibran: si la neta no fuera 0, su velocidad cambiaría.' }
      ],
      pasos: ['Velocidad constante: a = 0.', 'La neta es <b>' + con(0, 'N') + '</b>: sus fuerzas se equilibran.'],
      ask: 'Elige la correcta'
    };
  }
  var JALAN = [['Un caballo', 'una carreta', 'la carreta', 'lo'], ['Un tractor', 'un remolque', 'el remolque', 'lo'], ['Un perro', 'un trineo', 'el trineo', 'lo'],
    ['Una niña', 'un carrito', 'el carrito', 'la'], ['Una grúa', 'un auto', 'el auto', 'la']];
  function errAnulan() {
    var j = azar(JALAN);
    return {
      en: j[0] + ' jala ' + j[1] + ' y ' + j[2] + ' ' + j[3] + ' jala con la misma fuerza. Si son iguales y opuestas, ¿por qué no se anulan?',
      ok: 'Actúan en cuerpos distintos',
      falsas: [
        { h: 'La acción es un poco mayor', err: 'Son exactamente iguales: es la tercera ley. Una actúa sobre ' + j[2] + ' y la otra sobre quien jala.' },
        { h: 'La reacción llega un poco después', err: 'Acción y reacción ocurren al mismo tiempo. No se anulan porque actúan en cuerpos distintos.' },
        { h: 'Sí se anulan: por eso nada se mueve', err: 'Sólo se anulan fuerzas sobre el mismo cuerpo, y éstas actúan en cuerpos distintos.' }
      ],
      pasos: ['Acción y reacción son iguales y opuestas, pero cada una actúa sobre un cuerpo distinto.', 'Por eso <b>no se anulan</b>.'],
      ask: 'Elige la correcta'
    };
  }
  var APOYADOS = [
    ['Estás de pie en el piso.', 'tu peso', 'Tú jalas a la Tierra hacia arriba', 'El piso te empuja hacia arriba', 'Tú empujas el piso hacia abajo'],
    ['Un libro está sobre la mesa.', 'su peso', 'El libro jala a la Tierra hacia arriba', 'La mesa empuja el libro hacia arriba', 'El libro empuja la mesa hacia abajo'],
    ['Un garrafón está en el piso.', 'su peso', 'El garrafón jala a la Tierra hacia arriba', 'El piso empuja el garrafón hacia arriba', 'El garrafón empuja el piso hacia abajo'],
    ['Una maceta está en el balcón.', 'su peso', 'La maceta jala a la Tierra hacia arriba', 'El balcón empuja la maceta hacia arriba', 'La maceta empuja el balcón hacia abajo'],
    ['Un gato duerme en el sillón.', 'su peso', 'El gato jala a la Tierra hacia arriba', 'El sillón empuja al gato hacia arriba', 'El gato empuja el sillón hacia abajo']
  ];
  function errPiso() {
    var x = azar(APOYADOS);
    return {
      en: x[0] + ' ¿Cuál es la reacción de ' + x[1] + '?',
      ok: x[2],
      falsas: [
        { h: x[3], err: 'Ésa también actúa sobre el mismo cuerpo que el peso: no son pareja. La reacción del peso actúa sobre la Tierra.' },
        { h: x[4], err: 'Ésa es la reacción del empuje del piso, no la del peso.' },
        { h: 'El peso no tiene reacción', err: 'Toda fuerza tiene su pareja: la Tierra jala hacia abajo y el cuerpo jala a la Tierra hacia arriba.' }
      ],
      pasos: ['El peso es la Tierra jalando hacia abajo; su pareja actúa sobre la Tierra.', '<b>' + x[2] + '</b>.'],
      ask: 'Elige la correcta'
    };
  }
  var CHOCAN = [['Un camión', 'un auto pequeño', 'El auto', 'El camión'], ['Un autobús', 'una moto', 'La moto', 'El autobús'],
    ['Un tráiler', 'un auto', 'El auto', 'El tráiler'], ['Una bola de boliche', 'un pino', 'El pino', 'La bola'], ['Un martillo', 'un clavo', 'El clavo', 'El martillo'],
    ['Un jugador grande', 'uno pequeño', 'El pequeño', 'El grande']];
  function errChoque() {
    var x = azar(CHOCAN), acel = Math.random() < 0.4;
    if (acel) {
      return {
        en: x[0] + ' choca de frente con ' + x[1] + '. Las fuerzas son iguales. ¿Cuál acelera más?',
        ok: x[2] + ': tiene menos masa',
        falsas: [
          { h: x[3] + ': empuja más fuerte', err: 'Las fuerzas son iguales (tercera ley). Con la misma fuerza, acelera más el de menos masa: a = F/m.' },
          { h: 'Los dos igual', err: 'La fuerza es la misma, pero las masas no: el de menos masa acelera más.' },
          { h: 'El que iba más rápido', err: 'La aceleración depende de la fuerza y de la masa: a = F/m.' }
        ],
        pasos: ['Reciben la misma fuerza; a = F/m.', '<b>' + x[2] + '</b>, que tiene menos masa, acelera más.'],
        ask: 'Elige la correcta'
      };
    }
    return {
      en: x[0] + ' choca de frente con ' + x[1] + '. ¿Cuál recibe una fuerza mayor?',
      ok: 'Los dos reciben la misma',
      falsas: [
        { h: x[2] + ' recibe más: tiene menos masa', err: 'Por la tercera ley, las dos fuerzas son iguales. ' + x[2] + ' acelera más porque tiene menos masa.' },
        { h: x[3] + ' recibe más: tiene más masa', err: 'Las fuerzas de un choque son acción y reacción: iguales y opuestas.' },
        { h: 'El que iba más rápido', err: 'La rapidez no cambia la tercera ley: las fuerzas son iguales y opuestas.' }
      ],
      pasos: ['Es acción y reacción: iguales y opuestas.', '<b>Los dos reciben la misma fuerza</b>; acelera más el de menos masa.'],
      ask: 'Elige la correcta'
    };
  }
  function errPared() {
    var f = azar([20, 30, 40, 50, 60, 80, 100, 120, 150]);
    return {
      en: 'Empujas una pared con ' + con(f, 'N') + ' y no se mueve. ¿Con qué fuerza te empuja la pared a ti?',
      ok: con(f, 'N') + ', hacia ti',
      falsas: [
        { h: con(0, 'N') + ': las paredes no empujan', err: 'La pared te empuja: por eso no la atraviesas. Es la tercera ley.' },
        { h: con(f, 'N') + ', hacia la pared', err: 'Es igual, pero en sentido opuesto: hacia ti.' },
        { h: con(2 * f, 'N') + ', hacia ti', err: 'Acción y reacción son iguales: ' + con(f, 'N') + '.' }
      ],
      pasos: ['Tercera ley: la pared te empuja igual y en sentido opuesto.', '<b>' + con(f, 'N') + ', hacia ti</b>.'],
      ask: 'Elige la correcta'
    };
  }

  // Nivel 3: proporciones.
  var CAMBIOS_F = [[2, 'se duplica'], [3, 'se triplica'], [4, 'se cuadruplica'], [0.5, 'se reduce a la mitad'], [1, 'no cambia']];
  var CAMBIOS_M = [[1, 'no cambia'], [2, 'se duplica'], [3, 'se triplica'], [0.5, 'se reduce a la mitad']];
  var EFECTO = { '0.25': 'Se reduce a la cuarta parte', '0.33': 'Se reduce a la tercera parte', '0.5': 'Se reduce a la mitad', '0.67': 'Se multiplica por 2/3',
    '0.75': 'Se multiplica por 3/4', '1': 'No cambia', '1.5': 'Se multiplica por 1.5', '2': 'Se duplica', '3': 'Se triplica', '4': 'Se cuadruplica',
    '6': 'Se multiplica por 6', '8': 'Se multiplica por 8', '9': 'Se multiplica por 9', '16': 'Se multiplica por 16', '0.11': 'Se reduce a la novena parte',
    '0.17': 'Se reduce a la sexta parte', '0.125': 'Se reduce a la octava parte', '1.33': 'Se multiplica por 4/3' };
  function efecto(r) {
    var k = Math.round(r * 100) / 100;
    return EFECTO[String(k)] || EFECTO[String(Math.round(r * 1000) / 1000)] || null;
  }
  var EMPUJADOS = ['un carrito', 'una caja', 'un trineo', 'un auto', 'una patineta'];
  function propLey() {
    var cf = azar(CAMBIOS_F), cm = azar(CAMBIOS_M);
    if (cf[0] === 1 && cm[0] === 1) return null;
    var q = azar(EMPUJADOS), r = cf[0] / cm[0], ok = efecto(r);
    var mal = [[cm[0] / cf[0], 'Al revés: más fuerza da más aceleración; más masa, menos. a = F/m.'],
      [cf[0] * cm[0], 'La masa divide: a = F/m. Si la masa crece, la aceleración baja.'],
      [1, 'Cambió la fuerza o la masa, así que cambia la aceleración: a = F/m.'],
      [r * r, 'No va al cuadrado: la aceleración es proporcional a la fuerza e inversamente proporcional a la masa.']];
    if (cm[0] !== 1) mal.push([cf[0], 'Sólo tomaste en cuenta la fuerza; la masa también cambió: a = F/m.']);
    if (cf[0] !== 1) mal.push([1 / cm[0], 'Sólo tomaste en cuenta la masa; la fuerza también cambió: a = F/m.']);
    if (!ok) return null;
    var falsas = [];
    mal.forEach(function (x) {
      var h = efecto(x[0]);
      if (h && h !== ok) falsas.push({ h: h, err: x[1] });
    });
    var en = 'Si la fuerza neta sobre ' + q + ' ' + cf[1] + ' y su masa ' + cm[1] + ', ¿qué pasa con su aceleración?';
    if (cm[0] === 1) en = 'Si la fuerza neta sobre ' + q + ' ' + cf[1] + ' y su masa no cambia, ¿qué pasa con su aceleración?';
    if (cf[0] === 1) en = 'Si ' + q + ' recibe la misma fuerza neta pero su masa ' + cm[1] + ', ¿qué pasa con su aceleración?';
    return {
      en: en,
      ok: ok,
      falsas: falsas,
      pasos: ['a = F/m: la fuerza se multiplica por ' + fmt(cf[0]) + ' y la masa por ' + fmt(cm[0]) + '.',
        'La aceleración se multiplica por ' + fmt(cf[0]) + ' ÷ ' + fmt(cm[0]) + ': <b>' + ok.charAt(0).toLowerCase() + ok.slice(1) + '</b>.'],
      ask: 'Elige la correcta'
    };
  }
  var PAREJAS = [[20, 40], [25, 50], [30, 60], [35, 70], [40, 80], [45, 90], [20, 60], [25, 75], [30, 90], [50, 100]];
  function propPatinan() {
    var p = azar(PAREJAS), veces = p[1] / p[0], palabra = veces === 2 ? 'al doble' : 'al triple', inv = Math.random() < 0.5;
    var m1 = inv ? p[1] : p[0], m2 = inv ? p[0] : p[1];
    return {
      en: 'Dos patinadores se empujan: uno de ' + con(m1, 'kg') + ' y otro de ' + con(m2, 'kg') + '. ¿Quién sale más rápido?',
      ok: 'El de ' + con(p[0], 'kg') + ', ' + palabra,
      falsas: [
        { h: 'El de ' + con(p[1], 'kg') + ', ' + palabra, err: 'Las fuerzas son iguales, pero con más masa acelera menos: el de ' + con(p[1], 'kg') + ' sale más lento.' },
        { h: 'Los dos igual: las fuerzas son iguales', err: 'Las fuerzas sí son iguales, pero las masas no: el de menos masa acelera más.' },
        { h: 'El de ' + con(p[0], 'kg') + ', ' + (veces === 2 ? 'al cuádruple' : 'nueve veces más'), err: 'Va en razón inversa a la masa, sin cuadrado: ' + fmt(p[1]) + ' ÷ ' + fmt(p[0]) + ' = ' + veces + '.' }
      ],
      pasos: ['Se empujan con fuerzas iguales; el de menos masa acelera más.', 'Con ' + veces + ' veces menos masa, sale <b>' + palabra + '</b> de rápido.'],
      ask: 'Elige la correcta'
    };
  }
  var QUIENES = [['Un niño', 'un adulto', 'el adulto', 'el niño'], ['Una niña', 'su papá', 'su papá', 'la niña'], ['Un patinador', 'otro más grande', 'el grande', 'el primero']];
  function propRapidez() {
    var q = azar(QUIENES), p = azar(PAREJAS.filter(function (x) { return q[0] === 'Un patinador' || x[1] >= 60; }));
    var v2 = azar(p[1] / p[0] === 2 ? [0.5, 1, 1.5] : [0.3, 0.6, 0.9]), v1 = v2 * p[1] / p[0];
    return {
      en: q[0] + ' de ' + con(p[0], 'kg') + ' y ' + q[1] + ' de ' + con(p[1], 'kg') + ' se empujan en patines. Si ' + q[2] + ' sale a ' + con(v2, 'm/s') + ', ¿a qué rapidez sale ' + q[3] + '?',
      ok: con(v1, 'm/s'),
      falsas: [
        siExacto(v2 * p[0] / p[1], { h: con(v2 * p[0] / p[1], 'm/s'), err: 'Al revés: el de menos masa sale más rápido.' }),
        { h: con(v2, 'm/s'), err: 'Las fuerzas son iguales, pero las rapideces no: van en razón inversa a las masas.' },
        siExacto(v2 * Math.pow(p[1] / p[0], 2), { h: con(v2 * Math.pow(p[1] / p[0], 2), 'm/s'), err: 'Es la razón de las masas, sin cuadrado: ' + fmt(p[1]) + ' ÷ ' + fmt(p[0]) + ' = ' + fmt(p[1] / p[0]) + '.' })
      ],
      pasos: ['Con la misma fuerza y el mismo tiempo, las rapideces van en razón inversa a las masas.',
        fmt(v2) + ' × ' + fr(fmt(p[1]), fmt(p[0])) + ' = <b>' + con(v1, 'm/s') + '</b>.'],
      ask: 'Elige la correcta'
    };
  }

  function genLeyes(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(leyQue, 'Las tres leyes');
    if (nivel === 2) return intenta(azar([errSigue, errConstante, errConstante, errBaja, errAnulan, errPiso, errPiso, errChoque, errPared]), 'Las tres leyes');
    return intenta(azar([propLey, propLey, propPatinan, propRapidez]), 'Las tres leyes');
  }

  M.GENERADORES['newton-fma'] = genFma;
  M.GENERADORES['newton-peso'] = genPeso;
  M.GENERADORES['newton-neta'] = genNeta;
  M.GENERADORES['newton-leyes'] = genLeyes;

  // Para las pruebas: los formatos y el filtro de lo ya resuelto.
  M.newton = {
    fmt: fmt, exacto: exacto, repite: repite, cantidades: cantidades, huella: huella, claveTexto: claveTexto,
    YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA, KMH: KMH
  };
})();
