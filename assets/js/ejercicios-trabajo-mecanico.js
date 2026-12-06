/*
 * ejercicios-trabajo-mecanico.js — Física, semana 12: «Trabajo mecánico». Generadores para la práctica
 * sin fin y el reto relámpago.
 *
 * Se carga después de ejercicios-motor.js y ejercicios-fisica.js: usa los ayudantes de M.fisica
 * (armar, azar…). Cuatro generadores, con tres niveles cada uno. Las fórmulas son las de la hoja de
 * Gil «Física 6»: el trabajo se escribe T, T = F d, en joules (1 J = 1 N · m); el peso, P = mg, con
 * g = 10 m/s²; al subir algo a velocidad constante, F = P y la distancia es la altura: T = Ph = mgh.
 * Con la fuerza inclinada, sólo trabaja F cos θ: T = F d cos θ.
 *
 *   trabajo-fd         T = F d y sus despejes.
 *                      1 · el trabajo, la fuerza o la distancia, en N, m y J
 *                      2 · con cm o km (un paréntesis): el trabajo, la fuerza y la distancia en cm
 *                      3 · dos fuerzas que empujan juntas; el mismo empuje en otra distancia; la
 *                          distancia con decimales
 *   trabajo-levantar   Levantar: F = P = mg, d = h, T = Ph = mgh.
 *                      1 · el trabajo con el peso o con la masa
 *                      2 · los despejes (la altura, la masa, el peso) y las masas en gramos
 *                      3 · pisos de un edificio, subir tu propio peso, varias cajas, una grúa o un
 *                          elevador
 *   trabajo-cero       Cuándo es cero, el signo y el trabajo neto.
 *                      1 · sostener quieto, empujar la pared, cargar caminando (T = 0), revueltos con
 *                          casos en que sí hay trabajo
 *                      2 · una fuerza en contra trabaja en negativo: los frenos, detener algo, bajar
 *                          una caja despacio
 *                      3 · el trabajo neto: la suma de los trabajos, igual a F_neta · d; el trabajo
 *                          del peso al arrastrar algo en horizontal
 *   trabajo-inclinada  La fuerza inclinada: T = F d cos θ.
 *                      1 · a 60° (cos 60° = ½), con la cuerda horizontal (0°) y el peso al arrastrar
 *                          (90°)
 *                      2 · con las ternas 3-4-5 y 5-12-13 (cos θ = 4/5, 3/5, 12/13 o 5/13) y 60°;
 *                          la fuerza que hace falta
 *                      3 · con 30° o 45° (resultado exacto con √3 o √2), a 120° (cos 120° = −½,
 *                          trabajo negativo) y la distancia
 *                      Ninguna caja jalada se levanta: F sen θ es menor que su peso.
 *
 * Todos los números salen para hacer de cabeza. Cada opción falsa es un error real, con su
 * explicación: sumar o dividir en vez de multiplicar, no convertir los cm, los km o los g, usar la masa
 * en vez del peso (T = mh), multiplicar por el tiempo, olvidar el coseno o usar el seno, olvidar el
 * signo de una fuerza en contra… Si un error no da un número limpio, no se ofrece.
 * Lo que la lección ya resuelve no sale aquí, ni lo de la hoja de Física 6: ver YA_RESUELTOS.
 * M.trabajo queda expuesto para las pruebas.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var azar = F.azar, MENOS = F.MENOS;
  var NB = ' ';
  var G = 10;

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
  // Un error que da un número absurdo (millones de joules, kilómetros de altura) no engaña a nadie: no se
  // ofrece.
  function creible(x, falsa) { return exacto(x) && Math.abs(x) <= 1000000 ? falsa : null; }
  function chico(x, falsa) { return exacto(x) && Math.abs(x) <= 1000 ? falsa : null; }
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var r = a % b; a = b; b = r; } return a || 1; }
  // c√r con su unidad: «150√3 J»; si r = 1, sólo el número.
  function raiz(c, r) { return r === 1 ? fmt(c) : (c === 1 ? '' : fmt(c)) + '√' + r; }
  function conRaiz(c, r, u) { return raiz(c, r) + NB + u; }
  function por(a, b) { return fmt(a) + ' × ' + fmt(b); }
  var FC = 'F cos θ', FS = 'F sen θ';

  // cm → m, km → m y g → kg con un paréntesis, como en Conversiones.
  function par(html) { return '<span class="conv-pot"><span class="conv-par">(</span>' + html + '<span class="conv-par">)</span></span>'; }
  var M_DE_CM = par(fr('1' + NB + 'm', '100' + NB + 'cm'));
  var M_DE_KM = par(fr('1,000' + NB + 'm', '1' + NB + 'km'));
  var KG_DE_G = par(fr('1' + NB + 'kg', '1,000' + NB + 'g'));
  function pasaCm(cm) { return con(cm, 'cm') + NB + M_DE_CM + ' = ' + con(cm / 100, 'm'); }
  function pasaKm(km) { return con(km, 'km') + NB + M_DE_KM + ' = ' + con(km * 1000, 'm'); }
  function pasaG(g) { return con(g, 'g') + NB + KG_DE_G + ' = ' + con(g / 1000, 'kg'); }

  /* ---------- Lo que ya está resuelto en la lección (y en la tarea) no sale aquí ----------
     Huella de un ejercicio: las cantidades con unidad de su enunciado y de su respuesta, en N, m, kg,
     J, s y grados, sin signo, ordenadas y unidas con «|»: «D:6/5|F:250|M:25|T:300». Las clases son
     T trabajo (J), F fuerza o peso (N), M masa (kg, también g), D distancia o altura (m, también cm y
     km), S tiempo (s, también min) y A ángulo (°). Los cm y los km pasan a m, los g a kg y los min a
     s; las fracciones quedan como «6/5». Los números sin unidad (los 3 pisos, el 4/5 de un coseno) y
     los que van con raíz (50√3 N) no cuentan. Una entrada junta todo lo que se dice de un mismo
     problema, con sus respuestas. Un ejercicio de aquí la repite si todas sus cantidades (datos y
     respuesta) están en ella, o si sus datos (dos o más, de dos clases distintas) están en ella aunque
     pregunte otra cosa, o si, sin las masas, quedan tres o más y están en ella (la masa de una caja
     jalada no cambia el trabajo de la cuerda). M.trabajo.huella('<enunciado>', '<respuesta>') la arma. */
  var YA_RESUELTOS = [
    // Idea central: 100 g pesan 1 N; subirlos 1 m cuesta 1 J. Y 1 J = 1 N · m.
    'D:1|F:1|M:1/10|T:1', 'D:1|F:1|T:1',
    // Observa: el mueble, 50 N en 3 m, 150 J; la cuerda, 50 N con 40 N y 30 N, 120 J; la mochila de 5 kg
    // (50 N) en 3 m, 0 J; la caja de 5 kg (50 N) sube 0.8 m, 40 J.
    'D:3|F:50|T:150', 'D:3|F:30|F:40|F:50|T:120', 'D:3|F:50|M:5|T:0', 'D:4/5|F:50|M:5|T:40',
    // La gráfica fuerza–distancia: 50 N en 3 m, 150 J (la misma del mueble).
    // T = F d y sus despejes: el carrito, 30 N en 12 m, 360 J.
    'D:12|F:30|T:360',
    // Las unidades: 40 N en 250 cm (2.5 m), 100 J; 1.2 km son 1,200 m.
    'D:5/2|F:40|T:100',
    // Levantar: 120 N a 1.5 m, 180 J; el garrafón de 20 kg (200 N) a 0.8 m, 160 J; 300 J en 2 m: 150 N, 15 kg;
    // el libro de 800 g (8 N) a 2 m, 16 J.
    'D:3/2|F:120|T:180', 'D:4/5|F:200|M:20|T:160', 'D:2|F:150|M:15|T:300', 'D:2|F:8|M:4/5|T:16',
    // La fuerza inclinada: el ejemplo de la tabla, 50 N a 60° en 4 m, 100 J.
    'A:60|D:4|F:25|F:50|T:100',
    // Trabajo negativo: los frenos, 3,000 N en 20 m, −60,000 J.
    'D:20|F:3000|T:60000',
    // Trabajo neto: 80 N contra 30 N en 5 m: 400 J, −150 J, 250 J; F_neta = 50 N.
    'D:5|F:30|F:50|F:80|T:150|T:250|T:400',
    // Cuidado: 5 kg a 2 m, 100 J (no 10); 30 N en 80 cm (0.8 m), 24 J (no 2,400).
    'D:2|F:50|M:5|T:10|T:100', 'D:4/5|F:30|T:24|T:2400',
    // Ejemplo 1: el repartidor, 25 kg (250 N) a 1.2 m, 300 J.
    'D:6/5|F:250|M:25|T:300',
    // Ejemplo 2: 30 kg, 100 N a 60°, 8 m: F cos 60° = 50 N, 400 J; F sen 60° ≈ 87 N < 300 N.
    'A:60|D:8|F:100|F:300|F:50|F:87|M:30|T:400'
  ];
  // La hoja de Gil «Física 6 — Trabajo mecánico» (examenes-pdf/fisica-6.html): sus problemas, con sus
  // respuestas con g = 10 m/s². Tampoco salen aquí: es la hoja que el grupo resuelve a mano.
  var DE_LA_HOJA = [
    'D:5|F:100|T:500', 'D:3/4|F:49|T:147/4', 'D:3/2|F:60|T:90', 'D:3|F:25|T:75', 'D:2|F:10|M:1|T:20',
    'D:1/2|F:196|T:98', 'F:196|S:120|T:0', 'D:17/100|F:77/10|T:1309/1000', 'D:19|T:59',
    'D:20|F:9000|M:900|T:180000', 'D:6|F:780|M:78|T:4680', 'D:650|F:250|T:162500', 'D:8|F:15|T:120',
    'D:4|F:35|T:140', 'D:6/5|F:18|T:108/5', 'D:3/10|F:1/2|T:3/20', 'D:3/2|F:30|M:3|T:45',
    'D:12|F:2500|M:250|T:30000', 'D:15|F:22|T:330', 'D:80|F:60|T:4800', 'D:25|F:28|T:700',
    'D:2/5|F:3/2|T:3/5'
  ];
  // La tarea del cuaderno (examenes-pdf/tarea-trabajo-mecanico.html): 143 huellas, de sus 143 ejercicios
  // (scratch/tareas/cuaderno/trabajo-mecanico/excluir-practica.json), armadas igual que las de arriba.
  var EN_LA_TAREA = [
    'A:0|D:9|F:36|F:36|T:324', 'A:120|D:11|F:30|F:60|T:330', 'A:120|D:5|F:140|F:70|T:350',
    'A:120|D:5|F:24|F:48|T:120', 'A:180|D:7/2|F:120|F:120|T:420', 'A:30|D:7|F:200', 'A:45|D:9|F:60',
    'A:60|A:60|D:11|F:35|F:70|T:385|T:770', 'A:60|D:14|F:150|F:75|T:1050', 'A:60|D:16|F:40|F:80|T:640',
    'A:60|D:25|F:1200|F:2400|T:30000', 'A:60|D:25|F:200|F:35|F:70|M:20|T:875', 'A:60|D:7|F:45|F:90|T:315',
    'A:90|A:90|D:9|F:70', 'A:90|D:12|M:2/5', 'A:90|D:30|D:8/5|M:40|T:640', 'A:90|D:60|M:12', 'A:90|D:7|F:300',
    'D:1/5|D:1/5|F:55|T:11', 'D:11/10|F:180|M:18|T:198', 'D:11/5|F:45|T:99',
    'D:11|F:100|F:125|F:450|F:75|M:45|T:825', 'D:11|F:30|F:78|T:330', 'D:12|D:3|F:640|M:64|T:7680',
    'D:12|F:105|F:180|F:75|T:1260', 'D:12|F:120|F:125|T:1440', 'D:12|F:18000|T:216000',
    'D:12|F:850|M:85|T:10200', 'D:13/10|D:13/10|F:60|T:78', 'D:13/10|F:280|M:28|T:364',
    'D:13/10|F:90|M:9|T:117', 'D:14|D:3/2|F:30|T:420|T:45', 'D:14|F:1500|F:600|F:900|T:8400',
    'D:14|F:3000|M:300|T:42000', 'D:14|F:3500|M:350|T:49000', 'D:14|F:650|T:9100',
    'D:15/2|F:14000|M:1400|T:105000', 'D:15/2|F:600|T:4500', 'D:1500|D:1500|F:340|T:510000',
    'D:15|F:80|T:1200', 'D:16/25|D:16/25|F:5/2|T:8/5', 'D:16/5|F:3/2|T:24/5', 'D:16|F:1250|T:20000',
    'D:16|F:13|T:208', 'D:17/10|F:160|M:16|T:272', 'D:17/10|F:4|F:4000|M:2/5|M:2/5|M:2/5|T:34/5',
    'D:1800|D:1800|F:35|T:63000', 'D:18|F:19|T:342', 'D:18|F:4200|M:420|T:75600', 'D:2/5|D:2/5|F:90|T:36',
    'D:2400|D:2400|F:20|T:48000', 'D:24|F:350|T:8400', 'D:24|F:35|T:840', 'D:25/2|F:180|T:2250',
    'D:2500|D:2500|F:120|T:300000', 'D:25|F:60|T:1500|T:2400|T:900', 'D:2|F:7/2|M:7/20|M:7/20|T:7',
    'D:3/10|D:3/10|F:7|T:21/10', 'D:3/10|F:5/2|T:3/4', 'D:3/20|D:3/20|F:360|T:54', 'D:3/20|D:3/20|F:60|T:9',
    'D:3/2|D:3/2|F:2/5|T:3/5', 'D:3/2|F:180|M:18|T:27|T:270', 'D:3/2|F:220|M:22|T:330',
    'D:3/2|F:260|M:26|T:390', 'D:3/2|F:700|T:1050', 'D:3/4|D:3/4|F:18|T:27/2', 'D:3/4|F:28|M:14/5|M:14/5|T:21',
    'D:3/5|D:3/5|D:3/5|F:45|T:27|T:2700', 'D:3/5|D:3/5|F:25|T:15', 'D:3500|D:3500|F:60|T:210000',
    'D:35|F:360|T:12600', 'D:4/5|F:12|F:33/2|F:9/2|T:48/5', 'D:400|D:400|F:1250|T:500000',
    'D:40|F:700|T:28000', 'D:5/2|F:1800|M:180|T:4500', 'D:5/2|F:28|F:36|F:64|T:90',
    'D:5/4|D:5/4|F:14|F:32|F:46|T:40', 'D:5/4|F:12|M:6/5|M:6/5|T:15', 'D:5/4|F:240|T:300', 'D:5/4|F:36|T:45',
    'D:5|F:0|F:220|F:220|T:0', 'D:5|F:110|F:140|F:190|T:300|T:550|T:700|T:950', 'D:5|F:66|T:230|T:330|T:560',
    'D:5|F:68|F:85|T:340', 'D:6/5|F:125|T:150', 'D:6/5|F:170|T:204', 'D:6/5|F:3/2|T:9/5',
    'D:6|D:9/5|F:65|T:117|T:390', 'D:6|F:8500|M:850|T:51000', 'D:7/10|F:16|M:8/5|T:56/5',
    'D:7/20|D:7/20|F:12|T:21/5', 'D:7/20|D:7/20|F:140|T:49', 'D:7/2|F:24|T:84', 'D:7/5|F:350|M:35|T:490',
    'D:7/5|F:410|M:41|T:574', 'D:7/5|F:65|T:91', 'D:7/5|F:6|M:3/5|T:42/5', 'D:7|F:100|F:125|T:700',
    'D:7|F:120|T:840|T:840', 'D:7|F:12|F:14|F:6|F:8|T:98', 'D:7|F:15|T:105', 'D:7|F:30|F:34|T:210',
    'D:7|F:35|F:60|F:95|T:420', 'D:8/5|F:13/2|M:13/20|M:13/20|T:52/5', 'D:8/5|F:15/2|M:3/4|M:3/4|T:12',
    'D:8/5|F:15|M:3/2|T:24', 'D:8/5|F:190|M:19|T:304', 'D:8/5|F:45|T:72', 'D:8/5|F:65|T:104',
    'D:8|F:900|T:7200', 'D:9/10|F:3|M:3/10|T:27/10', 'D:9/10|F:450|M:45|T:405',
    'D:9/10|F:45|M:9/2|M:9/2|T:81/2', 'D:9/20|D:9/20|F:20|T:9', 'D:9/20|D:9/20|F:40|T:18',
    'D:9/2|F:140|F:60|F:80|T:360', 'D:9/2|F:1600|T:7200', 'D:9/2|F:20|M:2|T:90', 'D:9/2|F:280|M:28|T:1260',
    'D:9/2|F:3/5|T:27/10', 'D:9/2|F:60|F:65|T:270', 'D:9/5|F:130|M:13|T:234', 'D:9/5|F:5/2|M:1/4|M:1/4|T:9/2',
    'D:900|D:900|F:80|T:72000', 'D:9|F:1400|T:12600', 'D:9|F:300|M:30|T:2700', 'D:9|F:620|M:62|T:5580',
    'F:150', 'M:20', 'M:6',
    'texto:caminas con el paraguas abierto, siempre a la misma altura. ¿hace trabajo tu mano sobre él?',
    'texto:empujas un auto atascado en el lodo y no se mueve nada. ¿haces trabajo sobre él?',
    'texto:un atleta lanza la bala: la empuja y la bala avanza con su mano. ¿hace trabajo sobre ella?',
    'texto:un auto avanza por una carretera recta y plana. ¿hace trabajo su peso?',
    'texto:un clavadista se deja caer de la plataforma al agua. ¿hace trabajo su peso?',
    'texto:un estante sostiene unos libros durante todo el año. ¿hace trabajo sobre ellos?',
    'texto:un perro jala de la correa a su dueño, que lo sigue. ¿hace trabajo sobre él?',
    'texto:un pesista sostiene la barra sobre su cabeza, quieto. ¿hace trabajo sobre la barra?',
    'texto:un señor carga a su hijo, quieto, todo el desfile y acaba agotado. ¿hizo trabajo sobre él?',
    'texto:una grúa sube una viga al tercer piso de una obra. ¿hace trabajo el cable sobre la viga?',
    'texto:una mamá empuja la carriola de su bebé por el parque. ¿hace trabajo sobre la carriola?',
    'texto:una niña sube la escalera de la resbaladilla. ¿hace trabajo al subir su propio cuerpo?'
  ];

  var A_SI = { km: [1000, 1], cm: [1, 100], m: [1, 1], kg: [1, 1], g: [1, 1000], J: [1, 1], N: [1, 1], s: [1, 1], min: [60, 1], '°': [1, 1] };
  var DIM = { km: 'D', cm: 'D', m: 'D', kg: 'M', g: 'M', J: 'T', N: 'F', s: 'S', min: 'S', '°': 'A' };
  function razon(n, d) { var k = mcd(n, d); return [n / k, d / k]; }
  // «31.5» → [63, 2]; «1,350» → [1350, 1].
  function decimal(s) {
    var p = s.replace(/,/g, '').split('.');
    return razon(Number(p[0] + (p[1] || '')), p[1] ? Math.pow(10, p[1].length) : 1);
  }
  function plano(html) {
    return String(html || '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/[  ]/g, ' ');
  }
  // Las cantidades con unidad de un texto, ya en N, m, kg, J, s y grados, y sin signo: ['D:5', 'F:30', …].
  function cantidades(html) {
    var t = plano(html).replace(/\d*√\d+/g, '√r');
    var re = /(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)\s?(km|cm|kg|min|m|g|J|N|s|°)(?![A-Za-zÀ-ɏ²\/])/g;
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
    // La masa de lo que jala una cuerda no cambia el trabajo: sin ella, también cuenta (si quedan tres).
    var sinMasa = todas.filter(function (c) { return c.charAt(0) !== 'M'; });
    return RESUELTOS.some(function (e) {
      return dentro(todas, e) || (bastan && dentro(datos, e)) || (sinMasa.length >= 3 && sinMasa.length < todas.length && dentro(sinMasa, e));
    });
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
      ask: p.ask || 'Resuelve', tema: tema, pasos: p.pasos, texto: p.texto !== false, datos: p.datos
    });
  }
  // De cabeza: cada número del enunciado y de la respuesta, con a lo más tres cifras significativas y
  // dos decimales (1,350 sí; 1,125 y 112.5 no).
  function deCabeza(q) {
    var nums = plano(q.en + ' ' + q.ok).match(/\d[\d,]*(?:\.\d+)?/g) || [];
    return nums.every(function (n) {
      var p = n.replace(/,/g, '').split('.');
      var cifras = (p[0] + (p[1] || '')).replace(/^0+/, '').replace(/0+$/, '').length;
      return cifras <= 3 && (!p[1] || p[1].length <= 2);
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
  // Un entero al azar entre a y b, de k en k.
  function entre(a, b, k) { k = k || 1; return a + k * Math.floor(Math.random() * (Math.floor((b - a) / k) + 1)); }

  /* ==================================================================
     trabajo-fd · T = F d
     ================================================================== */
  // Quién empuja o jala qué, en la dirección en que se mueve. su: el sujeto con su verbo; lo: lo o la;
  // mueve, hace y verbo, conjugados para la pregunta. fs en N y ds en m, de verdad.
  var EMPUJAN = [
    { su: 'Empujas un carrito del súper', lo: 'lo', mueve: 'mueves', hace: 'haces', verbo: 'empujas', fs: [20, 25, 30, 40, 50], ds: [5, 6, 8, 10, 15, 20, 30, 40] },
    { su: 'Arrastras una maleta con ruedas', lo: 'la', mueve: 'mueves', hace: 'haces', verbo: 'arrastras', fs: [15, 20, 25, 30, 40], ds: [10, 20, 30, 40, 50, 60] },
    { su: 'Empujas un mueble', lo: 'lo', mueve: 'mueves', hace: 'haces', verbo: 'empujas', fs: [80, 90, 120, 160, 200, 250], ds: [2, 3, 4, 5, 6] },
    { su: 'Empujas una caja por el piso', lo: 'la', mueve: 'mueves', hace: 'haces', verbo: 'empujas', fs: [40, 60, 70, 75, 90, 120], ds: [2, 3, 4, 6, 8, 10] },
    { su: 'Dos amigos empujan un auto descompuesto', lo: 'lo', mueve: 'mueven', hace: 'hacen', verbo: 'empujan', fs: [300, 400, 450, 500, 600, 800], ds: [5, 10, 15, 20, 30] },
    { su: 'Un caballo jala una carreta', lo: 'la', mueve: 'mueve', hace: 'hace', verbo: 'jala', fs: [200, 250, 300, 400, 500], ds: [20, 40, 50, 100, 200] },
    { su: 'Un niño jala su carrito de juguete', lo: 'lo', mueve: 'mueve', hace: 'hace', verbo: 'jala', fs: [2, 3, 4, 5, 6, 8, 10], ds: [3, 4, 5, 6, 10, 12] }
  ];
  function empuje() { var c = azar(EMPUJAN); return { c: c, f: azar(c.fs), d: azar(c.ds) }; }
  var EN_J = 'El trabajo se mide en joules: N · m = J.';

  // El trabajo, con la fuerza y la distancia.
  function fdT() {
    var x = empuje(), c = x.c, f = x.f, d = x.d, t = f * d;
    return {
      en: c.su + ' con una fuerza horizontal de ' + con(f, 'N') + ' y ' + c.lo + ' ' + c.mueve + ' ' + con(d, 'm') + '. ¿Qué trabajo ' + c.hace + '?',
      ok: con(t, 'J'),
      falsas: [
        { h: con(f + d, 'J'), err: 'Sumaste. El trabajo es la fuerza por la distancia: T = F d = ' + por(f, d) + '.' },
        siExacto(f / d, { h: con(f / d, 'J'), err: 'Dividiste. T = F d: la fuerza se multiplica por la distancia.' }),
        { h: con(t, 'N'), err: EN_J },
        { h: con(t * G, 'J'), err: 'Sobra la g: sólo entra al levantar algo, para su peso. Aquí T = F d = ' + por(f, d) + '.' }
      ],
      pasos: ['Datos: F = ' + con(f, 'N') + ' y d = ' + con(d, 'm') + '. Buscas T.',
        'T = F d = ' + por(f, d) + ' = <b>' + con(t, 'J') + '</b>.']
    };
  }
  // La fuerza, con el trabajo y la distancia.
  function fdF() {
    var x = empuje(), c = x.c, f = x.f, d = x.d, t = f * d;
    return {
      en: c.su + ' ' + con(d, 'm') + ' y ' + c.hace + ' un trabajo de ' + con(t, 'J') + '. ¿Con qué fuerza ' + c.lo + ' ' + c.verbo + '?',
      ok: con(f, 'N'),
      falsas: [
        creible(t * d, { h: con(t * d, 'N'), err: 'Multiplicaste. Despeja la fuerza de T = F d: F = ' + fr('T', 'd') + '.' }),
        siExacto(d / t, { h: con(d / t, 'N'), err: 'Volteaste la fracción: F = ' + fr('T', 'd') + ', el trabajo arriba.' }),
        { h: con(f * 10, 'N'), err: 'Revisa la división: ' + fmt(t) + ' ÷ ' + fmt(d) + ' = ' + fmt(f) + '.' },
        { h: con(f, 'J'), err: 'La fuerza se mide en newtons; los joules son del trabajo.' }
      ],
      pasos: ['Datos: T = ' + con(t, 'J') + ' y d = ' + con(d, 'm') + '. Buscas F.',
        'De T = F d: F = ' + fr('T', 'd') + ' = ' + fr(fmt(t), fmt(d)) + ' = <b>' + con(f, 'N') + '</b>.']
    };
  }
  // La distancia, con el trabajo y la fuerza.
  function fdD() {
    var x = empuje(), c = x.c, f = x.f, d = x.d, t = f * d;
    return {
      en: c.su + ' con una fuerza horizontal de ' + con(f, 'N') + ' y ' + c.hace + ' un trabajo de ' + con(t, 'J') + '. ¿Qué distancia ' + c.lo + ' ' + c.mueve + '?',
      ok: con(d, 'm'),
      falsas: [
        chico(t * f, { h: con(t * f, 'm'), err: 'Multiplicaste. Despeja la distancia de T = F d: d = ' + fr('T', 'F') + '.' }),
        siExacto(f / t, { h: con(f / t, 'm'), err: 'Volteaste la fracción: d = ' + fr('T', 'F') + ', el trabajo arriba.' }),
        { h: con(d * 10, 'm'), err: 'Revisa la división: ' + fmt(t) + ' ÷ ' + fmt(f) + ' = ' + fmt(d) + '.' },
        { h: con(d, 'N'), err: 'La distancia se mide en metros.' }
      ],
      pasos: ['Datos: T = ' + con(t, 'J') + ' y F = ' + con(f, 'N') + '. Buscas d.',
        'De T = F d: d = ' + fr('T', 'F') + ' = ' + fr(fmt(t), fmt(f)) + ' = <b>' + con(d, 'm') + '</b>.']
    };
  }

  // Nivel 2: distancias cortas, en cm.
  var CORTOS = [
    { su: 'Empujas un libro sobre la mesa', lo: 'lo', mueve: 'mueves', hace: 'haces', verbo: 'empujas', fs: [2, 3, 4, 5, 6, 8], cms: [20, 25, 40, 50, 60, 80] },
    { su: 'Jalas un cajón', lo: 'lo', mueve: 'mueves', hace: 'haces', verbo: 'jalas', fs: [10, 12, 15, 20, 25, 30], cms: [20, 30, 40, 50] },
    { su: 'Empujas una silla', lo: 'la', mueve: 'mueves', hace: 'haces', verbo: 'empujas', fs: [20, 30, 40, 50, 60], cms: [50, 60, 75, 80, 120, 150] },
    { su: 'Empujas un mueble', lo: 'lo', mueve: 'mueves', hace: 'haces', verbo: 'empujas', fs: [80, 100, 120, 150, 200], cms: [20, 40, 50, 60, 75, 120, 150] },
    { su: 'Un robot empuja una pelota', lo: 'la', mueve: 'mueve', hace: 'hace', verbo: 'empuja', fs: [0.5, 1, 1.5, 2, 4], cms: [20, 40, 50, 60, 80] }
  ];
  function corto() { var c = azar(CORTOS); return { c: c, f: azar(c.fs), cm: azar(c.cms) }; }
  function fdCmT() {
    var x = corto(), c = x.c, f = x.f, cm = x.cm, d = cm / 100, t = f * d;
    if (!exacto(t)) return null;
    return {
      en: c.su + ' con ' + con(f, 'N') + ' y ' + c.lo + ' ' + c.mueve + ' ' + con(cm, 'cm') + '. ¿Qué trabajo ' + c.hace + '?',
      ok: con(t, 'J'),
      falsas: [
        { h: con(f * cm, 'J'), err: 'Convierte antes de sustituir: ' + pasaCm(cm) + '.' },
        siExacto(f * cm / 10, { h: con(f * cm / 10, 'J'), err: 'Centi es cien: los cm se dividen entre 100. ' + pasaCm(cm) + '.' }),
        siExacto(f * cm / 1000, { h: con(f * cm / 1000, 'J'), err: 'Centi es cien, no mil: ' + pasaCm(cm) + '.' }),
        { h: con(t, 'N'), err: EN_J }
      ],
      pasos: ['Datos: F = ' + con(f, 'N') + ' y d = ' + pasaCm(cm) + '.',
        'T = F d = ' + por(f, d) + ' = <b>' + con(t, 'J') + '</b>.']
    };
  }
  function fdCmF() {
    var x = corto(), c = x.c, f = x.f, cm = x.cm, d = cm / 100, t = f * d;
    if (!exacto(t)) return null;
    return {
      en: c.su + ' ' + con(cm, 'cm') + ' y ' + c.hace + ' un trabajo de ' + con(t, 'J') + '. ¿Con qué fuerza ' + c.lo + ' ' + c.verbo + '?',
      ok: con(f, 'N'),
      falsas: [
        siExacto(t / cm, { h: con(t / cm, 'N'), err: 'Convierte antes de sustituir: ' + pasaCm(cm) + '.' }),
        siExacto(t / (cm / 10), { h: con(t / (cm / 10), 'N'), err: 'Centi es cien: los cm se dividen entre 100. ' + pasaCm(cm) + '.' }),
        siExacto(t * d, { h: con(t * d, 'N'), err: 'Multiplicaste. Despeja: F = ' + fr('T', 'd') + '.' }),
        { h: con(f, 'J'), err: 'La fuerza se mide en newtons.' }
      ],
      pasos: ['Datos: T = ' + con(t, 'J') + ' y d = ' + pasaCm(cm) + '.',
        'F = ' + fr('T', 'd') + ' = ' + fr(fmt(t), fmt(d)) + ' = <b>' + con(f, 'N') + '</b>.']
    };
  }
  function fdCmD() {
    var x = corto(), c = x.c, f = x.f, cm = x.cm, d = cm / 100, t = f * d;
    if (!exacto(t)) return null;
    return {
      en: c.su + ' con ' + con(f, 'N') + ' y ' + c.hace + ' un trabajo de ' + con(t, 'J') + '. ¿Cuántos centímetros ' + c.lo + ' ' + c.mueve + '?',
      ok: con(cm, 'cm'),
      falsas: [
        { h: con(d, 'cm'), err: 'Ésos son metros: ' + fr(fmt(t), fmt(f)) + ' = ' + con(d, 'm') + ', que son ' + con(cm, 'cm') + '.' },
        siExacto(cm / 10, { h: con(cm / 10, 'cm'), err: 'Un metro tiene 100 cm: ' + con(d, 'm') + ' = ' + con(cm, 'cm') + '.' }),
        creible(t * f * 100, { h: con(t * f * 100, 'cm'), err: 'Multiplicaste. Despeja: d = ' + fr('T', 'F') + '.' }),
        siExacto(f / t * 100, { h: con(f / t * 100, 'cm'), err: 'Volteaste la fracción: d = ' + fr('T', 'F') + ', el trabajo arriba.' })
      ],
      pasos: ['d = ' + fr('T', 'F') + ' = ' + fr(fmt(t), fmt(f)) + ' = ' + con(d, 'm') + '.',
        'En centímetros: ' + con(d, 'm') + NB + par(fr('100' + NB + 'cm', '1' + NB + 'm')) + ' = <b>' + con(cm, 'cm') + '</b>.']
    };
  }
  // Nivel 2: distancias largas, en km.
  var LARGOS = [
    { su: 'Un caballo jala una carreta', lo: 'la', mueve: 'mueve', hace: 'hace', fs: [200, 250, 300, 400, 500], kms: [0.5, 1, 1.2, 1.5, 2] },
    { su: 'Un ciclista pedalea', lo: 'se', mueve: 'mueve', hace: 'hace', fs: [40, 50, 60, 80], kms: [1, 2, 2.5, 3, 4, 5] },
    { su: 'Un tractor jala un remolque', lo: 'lo', mueve: 'mueve', hace: 'hace', fs: [1000, 1500, 2000], kms: [0.2, 0.3, 0.5] }
  ];
  function fdKm() {
    var c = azar(LARGOS), f = azar(c.fs), km = azar(c.kms), d = km * 1000, t = f * d;
    var en = c.lo === 'se'
      ? c.su + ' con una fuerza de ' + con(f, 'N') + ' a lo largo de ' + con(km, 'km') + '. ¿Qué trabajo ' + c.hace + '?'
      : c.su + ' con una fuerza horizontal de ' + con(f, 'N') + ' y ' + c.lo + ' ' + c.mueve + ' ' + con(km, 'km') + '. ¿Qué trabajo ' + c.hace + '?';
    return {
      en: en,
      ok: con(t, 'J'),
      falsas: [
        { h: con(f * km, 'J'), err: 'Convierte antes de sustituir: ' + pasaKm(km) + '.' },
        { h: con(f * km * 100, 'J'), err: 'Kilo es mil: los km se multiplican por 1,000. ' + pasaKm(km) + '.' },
        creible(t * 10, { h: con(t * 10, 'J'), err: 'Un kilómetro tiene 1,000 m, no 10,000: ' + pasaKm(km) + '.' }),
        { h: con(t, 'N'), err: EN_J }
      ],
      pasos: ['Datos: F = ' + con(f, 'N') + ' y d = ' + pasaKm(km) + '.',
        'T = F d = ' + por(f, d) + ' = <b>' + con(t, 'J') + '</b>.']
    };
  }

  // Nivel 3: dos fuerzas juntas, en la misma dirección.
  var JUNTOS = [
    { su: 'Dos amigos empujan juntos un auto descompuesto', lo: 'lo', fs: [150, 200, 250, 300, 350, 400], ds: [4, 5, 6, 10, 12, 20] },
    { su: 'Tú y tu hermano empujan juntos un ropero', lo: 'lo', fs: [60, 70, 80, 90, 100, 120], ds: [2, 3, 4, 5] },
    { su: 'Dos caballos jalan juntos una carreta', lo: 'la', fs: [200, 250, 300, 400, 500], ds: [20, 50, 100, 200] }
  ];
  function fdJuntos() {
    var c = azar(JUNTOS), f1 = azar(c.fs), f2 = azar(c.fs), d = azar(c.ds);
    if (f1 === f2) return null;
    var t = (f1 + f2) * d;
    return {
      en: c.su + ', con ' + con(f1, 'N') + ' y ' + con(f2, 'N') + ' en la misma dirección, y ' + c.lo + ' mueven ' + con(d, 'm') + '. ¿Qué trabajo hacen entre los dos?',
      ok: con(t, 'J'),
      falsas: [
        { h: con(Math.max(f1, f2) * d, 'J'), err: 'Ése es sólo el trabajo de uno. Entre los dos: ' + por(f1, d) + ' + ' + por(f2, d) + ', o (' + fmt(f1) + ' + ' + fmt(f2) + ') × ' + fmt(d) + '.' },
        { h: con(Math.abs(f1 - f2) * d, 'J'), err: 'Restaste: las dos fuerzas van en la misma dirección y se suman.' },
        creible(f1 * f2 * d, { h: con(f1 * f2 * d, 'J'), err: 'Las fuerzas no se multiplican entre sí: se suman, y la suma va por la distancia.' }),
        { h: con(f1 + f2 + d, 'J'), err: 'Sumaste la distancia. La fuerza total, ' + con(f1 + f2, 'N') + ', se multiplica por ' + con(d, 'm') + '.' }
      ],
      pasos: ['La fuerza total: ' + fmt(f1) + ' + ' + fmt(f2) + ' = ' + con(f1 + f2, 'N') + '.',
        'T = F d = ' + por(f1 + f2, d) + ' = <b>' + con(t, 'J') + '</b>, lo mismo que ' + por(f1, d) + ' + ' + por(f2, d) + '.']
    };
  }
  // Nivel 3: el mismo empuje en otra distancia.
  function fdOtra() {
    var x = empuje(), c = x.c, f = x.f, d1 = x.d, d2 = azar(c.ds);
    if (d1 === d2) return null;
    var t1 = f * d1, t2 = f * d2;
    return {
      en: c.su + ' ' + con(d1, 'm') + ' y ' + c.hace + ' un trabajo de ' + con(t1, 'J') + '. Con la misma fuerza, ¿qué trabajo ' + c.hace + ' en ' + con(d2, 'm') + '?',
      ok: con(t2, 'J'),
      falsas: [
        creible(t1 * d2, { h: con(t1 * d2, 'J'), err: 'Usaste el trabajo como si fuera la fuerza. Primero F = ' + fr(fmt(t1), fmt(d1)) + ' = ' + con(f, 'N') + '.' }),
        siExacto(t1 * d1 / d2, { h: con(t1 * d1 / d2, 'J'), err: 'Al revés: con ' + (d2 > d1 ? 'más' : 'menos') + ' distancia, el trabajo ' + (d2 > d1 ? 'crece' : 'baja') + ' en la misma proporción.' }),
        { h: con(t1, 'J'), err: 'El trabajo cambia con la distancia: T = F d, con la misma F.' },
        { h: con(f, 'J'), err: 'Ésa es la fuerza, ' + con(f, 'N') + '. Falta multiplicarla por ' + con(d2, 'm') + '.' }
      ],
      pasos: ['La fuerza: F = ' + fr(fmt(t1), fmt(d1)) + ' = ' + con(f, 'N') + '.',
        'T = ' + por(f, d2) + ' = <b>' + con(t2, 'J') + '</b>.']
    };
  }
  // Nivel 3: la distancia con decimales.
  function fdDecimal() {
    var x = empuje(), c = x.c, f = x.f, d = azar([1.5, 2.5, 0.5, 1.2, 0.8, 2.4, 3.5, 4.5]), t = f * d;
    if (!exacto(t) || !entero(t)) return null;
    return {
      en: c.su + ' con una fuerza horizontal de ' + con(f, 'N') + ' y ' + c.hace + ' un trabajo de ' + con(t, 'J') + '. ¿Qué distancia ' + c.lo + ' ' + c.mueve + '?',
      ok: con(d, 'm'),
      falsas: [
        chico(t * f, { h: con(t * f, 'm'), err: 'Multiplicaste. Despeja: d = ' + fr('T', 'F') + '.' }),
        siExacto(f / t, { h: con(f / t, 'm'), err: 'Volteaste la fracción: d = ' + fr('T', 'F') + ', el trabajo arriba.' }),
        siExacto(d * 10, { h: con(d * 10, 'm'), err: 'Revisa el punto decimal: ' + fr(fmt(t), fmt(f)) + ' = ' + fmt(d) + '.' }),
        siExacto(d / 10, { h: con(d / 10, 'm'), err: 'Revisa el punto decimal: ' + fr(fmt(t), fmt(f)) + ' = ' + fmt(d) + '.' })
      ],
      pasos: ['De T = F d: d = ' + fr('T', 'F') + ' = ' + fr(fmt(t), fmt(f)) + ' = <b>' + con(d, 'm') + '</b>.']
    };
  }

  function genFd(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(azar([fdT, fdT, fdF, fdD]), 'T = F d');
    if (nivel === 2) return intenta(azar([fdCmT, fdCmT, fdCmF, fdCmD, fdKm]), 'T = F d');
    return intenta(azar([fdJuntos, fdJuntos, fdOtra, fdDecimal]), 'T = F d');
  }

  /* ==================================================================
     trabajo-levantar · F = P = mg y T = Ph
     ================================================================== */
  // Qué se sube y a dónde: «del piso a un estante, a 1.5 m de altura». ms en kg y hs en m.
  var SUBEN = [
    { q: 'una caja', a: 'del piso a un estante', ms: [2, 3, 4, 6, 7, 8, 9, 10, 12, 15, 20], hs: [1, 1.2, 1.4, 1.5, 1.6, 1.8, 2] },
    { q: 'una mochila', a: 'del piso a un estante', ms: [3, 4, 6, 7, 8, 9], hs: [1, 1.2, 1.4, 1.5, 1.6, 1.8, 2] },
    { q: 'un costal de cemento', a: 'del piso a la caja de un camión', ms: [25, 50], hs: [1, 1.1, 1.2, 1.3, 1.4, 1.5] },
    { q: 'un bulto de croquetas', a: 'del piso a la caja de una camioneta', ms: [10, 15, 20, 25], hs: [0.8, 0.9, 1, 1.1, 1.2] },
    { q: 'una maleta', a: 'del piso a la cajuela de un auto', ms: [8, 10, 12, 14, 15, 16, 18, 20, 23], hs: [0.6, 0.7, 0.8] },
    { q: 'una cubeta con mezcla', a: 'del suelo a la azotea', ms: [10, 12, 14, 15, 16, 18, 20], hs: [3, 6, 9] },
    { q: 'una maceta', a: 'del piso a una repisa', ms: [2, 3, 4, 6, 8], hs: [1, 1.2, 1.4, 1.6, 1.8] }
  ];
  function subida() { var c = azar(SUBEN); return { c: c, m: azar(c.ms), h: azar(c.hs) }; }
  function aDonde(c, h) { return c.a + ', a ' + con(h, 'm') + ' de altura'; }

  // El trabajo, con la masa.
  function levMasa() {
    var x = subida(), c = x.c, m = x.m, h = x.h, p = m * G, t = p * h;
    return {
      en: 'Subes ' + c.q + ' de ' + con(m, 'kg') + ' ' + aDonde(c, h) + '. ¿Qué trabajo haces?',
      ok: con(t, 'J'),
      falsas: [
        { h: con(m * h, 'J'), err: 'Usaste la masa: T = mh está mal. La fuerza es su peso, P = mg = ' + fmt(m) + ' × 10 = ' + con(p, 'N') + '.' },
        { h: con(p, 'J'), err: 'Ése es su peso, ' + con(p, 'N') + '. Falta multiplicarlo por la altura: T = Ph.' },
        siExacto(p / h, { h: con(p / h, 'J'), err: 'Dividiste entre la altura. T = Ph: se multiplica.' }),
        { h: con(t, 'N'), err: EN_J }
      ],
      pasos: ['El peso: P = mg = ' + fmt(m) + ' × 10 = ' + con(p, 'N') + '. Para subirla, F = P.',
        'T = Ph = ' + por(p, h) + ' = <b>' + con(t, 'J') + '</b>.']
    };
  }
  // El trabajo, con el peso.
  function levPeso() {
    var x = subida(), c = x.c, m = x.m, h = x.h, p = m * G, t = p * h;
    return {
      en: 'Subes ' + c.q + ' que pesa ' + con(p, 'N') + ' ' + aDonde(c, h) + '. ¿Qué trabajo haces?',
      ok: con(t, 'J'),
      falsas: [
        { h: con(t * G, 'J'), err: 'Ya te dieron el peso, en N: no lo multipliques otra vez por g. T = Ph.' },
        entero(h) ? { h: con(p + h, 'J'), err: 'Sumaste. El trabajo es el peso por la altura: T = Ph.' } : null,
        siExacto(p / h, { h: con(p / h, 'J'), err: 'Dividiste entre la altura. T = Ph: se multiplica.' }),
        { h: con(m * h, 'J'), err: 'Usaste la masa, ' + con(m, 'kg') + ': T = mh está mal. Al levantar, la fuerza es el peso, ' + con(p, 'N') + '.' }
      ],
      pasos: ['Datos: P = ' + con(p, 'N') + ' y h = ' + con(h, 'm') + '. Para subirla, F = P.',
        'T = Ph = ' + por(p, h) + ' = <b>' + con(t, 'J') + '</b>.']
    };
  }

  // Nivel 2: la altura, con el trabajo y la masa.
  function levAltura() {
    var x = subida(), c = x.c, m = x.m, h = x.h, p = m * G, t = p * h;
    return {
      en: 'Subir ' + c.q + ' de ' + con(m, 'kg') + ' ' + c.a + ' cuesta ' + con(t, 'J') + '. ¿A qué altura queda?',
      ok: con(h, 'm'),
      falsas: [
        { h: con(t / m, 'm'), err: 'Dividiste entre la masa. Primero el peso: P = mg = ' + con(p, 'N') + ', y luego h = ' + fr('T', 'P') + '.' },
        chico(t * p, { h: con(t * p, 'm'), err: 'Multiplicaste. Despeja: h = ' + fr('T', 'P') + '.' }),
        siExacto(p / t, { h: con(p / t, 'm'), err: 'Volteaste la fracción: h = ' + fr('T', 'P') + ', el trabajo arriba.' }),
        { h: con(t / G, 'm'), err: 'Dividiste sólo entre g. Se divide entre el peso: h = ' + fr('T', 'P') + ', con P = mg = ' + con(p, 'N') + '.' }
      ],
      pasos: ['El peso: P = mg = ' + fmt(m) + ' × 10 = ' + con(p, 'N') + '.',
        'De T = Ph: h = ' + fr('T', 'P') + ' = ' + fr(fmt(t), fmt(p)) + ' = <b>' + con(h, 'm') + '</b>.']
    };
  }
  // Nivel 2: la masa o el peso, con el trabajo y la altura.
  function levCuanto() {
    var x = subida(), c = x.c, m = x.m, h = x.h, p = m * G, t = p * h, pideMasa = Math.random() < 0.5;
    var en = 'Subir ' + c.q + ' ' + aDonde(c, h) + ', cuesta ' + con(t, 'J') + '. ' + (pideMasa ? '¿Cuál es su masa?' : '¿Cuánto pesa?');
    if (pideMasa) {
      return {
        en: en,
        ok: con(m, 'kg'),
        falsas: [
          { h: con(p, 'kg'), err: 'Eso es su peso, ' + fr(fmt(t), fmt(h)) + ' = ' + con(p, 'N') + '. La masa es m = ' + fr('P', 'g') + '.' },
          creible(t * h, { h: con(t * h, 'kg'), err: 'Multiplicaste. Primero el peso: P = ' + fr('T', 'h') + '.' }),
          { h: con(p * G, 'kg'), err: 'Multiplicaste por g. La masa sale de dividir: m = ' + fr('P', 'g') + '.' },
          siExacto(t / 10, { h: con(t / 10, 'kg'), err: 'Faltó dividir entre la altura: P = ' + fr(fmt(t), fmt(h)) + '.' })
        ],
        pasos: ['El peso: P = ' + fr('T', 'h') + ' = ' + fr(fmt(t), fmt(h)) + ' = ' + con(p, 'N') + '.',
          'La masa: m = ' + fr('P', 'g') + ' = ' + fr(fmt(p), '10') + ' = <b>' + con(m, 'kg') + '</b>.']
      };
    }
    return {
      en: en,
      ok: con(p, 'N'),
      falsas: [
        creible(t * h, { h: con(t * h, 'N'), err: 'Multiplicaste. Despeja: P = ' + fr('T', 'h') + '.' }),
        { h: con(m, 'N'), err: 'Dividiste también entre g: ésa es la masa, ' + con(m, 'kg') + '. El peso es P = ' + fr('T', 'h') + '.' },
        siExacto(h / t, { h: con(h / t, 'N'), err: 'Volteaste la fracción: P = ' + fr('T', 'h') + ', el trabajo arriba.' }),
        { h: con(p, 'kg'), err: 'El peso es una fuerza: va en N.' }
      ],
      pasos: ['De T = Ph: P = ' + fr('T', 'h') + ' = ' + fr(fmt(t), fmt(h)) + ' = <b>' + con(p, 'N') + '</b>.']
    };
  }
  // Nivel 2: masas en gramos.
  var EN_GRAMOS = [
    { q: 'un libro', a: 'del piso a un estante', gs: [400, 500, 600, 700, 900], hs: [1, 1.2, 1.5, 1.8, 2] },
    { q: 'una botella de agua', a: 'del piso a la mesa', gs: [500, 600, 1500], hs: [0.7, 0.8, 0.9] },
    { q: 'una lata de chiles', a: 'de la mesa a la alacena', gs: [200, 300, 400, 500], hs: [0.5, 0.6, 0.8, 1] },
    { q: 'un frasco de mermelada', a: 'de la mesa a una repisa', gs: [250, 300, 500], hs: [0.6, 0.8, 1, 1.2] },
    { q: 'una piña', a: 'del piso a la mesa', gs: [1200, 1500, 2000], hs: [0.7, 0.8, 0.9] }
  ];
  function levGramos() {
    var c = azar(EN_GRAMOS), g = azar(c.gs), h = azar(c.hs), kg = g / 1000, p = kg * G, t = p * h;
    if (!exacto(t)) return null;
    return {
      en: 'Subes ' + c.q + ' de ' + con(g, 'g') + ' ' + aDonde(c, h) + '. ¿Qué trabajo haces?',
      ok: con(t, 'J'),
      falsas: [
        { h: con(g * G * h, 'J'), err: 'Convierte antes de sustituir: ' + pasaG(g) + '.' },
        siExacto(g / 100 * G * h, { h: con(g / 100 * G * h, 'J'), err: 'Kilo es mil: los g se dividen entre 1,000. ' + pasaG(g) + '.' }),
        siExacto(kg * h, { h: con(kg * h, 'J'), err: 'Usaste la masa: T = mh está mal. Primero el peso: P = ' + fmt(kg) + ' × 10 = ' + con(p, 'N') + '.' }),
        { h: con(p, 'J'), err: 'Ése es su peso, ' + con(p, 'N') + '. Falta multiplicarlo por la altura.' }
      ],
      pasos: ['La masa: ' + pasaG(g) + '. El peso: P = ' + fmt(kg) + ' × 10 = ' + con(p, 'N') + '.',
        'T = Ph = ' + por(p, h) + ' = <b>' + con(t, 'J') + '</b>.']
    };
  }

  // Nivel 3: pisos de un edificio (3 m cada uno).
  var PISO = 3;
  function levPisos() {
    var n = azar([2, 4, 5, 6]), m = azar([8, 10, 12, 14, 15, 16, 18, 20, 25]), p = m * G, h = n * PISO, t = p * h;
    return {
      en: 'Con una cuerda, subes una cubeta de ' + con(m, 'kg') + ' a la azotea de un edificio de ' + n + ' pisos. Cada piso mide ' + con(PISO, 'm') + '. ¿Qué trabajo haces?',
      ok: con(t, 'J'),
      falsas: [
        { h: con(p * PISO, 'J'), err: 'Eso es sólo un piso. La altura es ' + n + ' × ' + PISO + ' = ' + con(h, 'm') + '.' },
        { h: con(p * n, 'J'), err: 'Usaste los pisos como si fueran metros: h = ' + n + ' × ' + PISO + ' = ' + con(h, 'm') + '.' },
        { h: con(m * h, 'J'), err: 'Usaste la masa: T = mh está mal. Primero el peso: P = ' + con(p, 'N') + '.' },
        { h: con(p * (n + PISO), 'J'), err: 'Los pisos se multiplican por lo que mide cada uno: ' + n + ' × ' + PISO + ' = ' + con(h, 'm') + '.' }
      ],
      pasos: ['La altura: h = ' + n + ' × ' + PISO + ' = ' + con(h, 'm') + '. El peso: P = ' + fmt(m) + ' × 10 = ' + con(p, 'N') + '.',
        'T = Ph = ' + por(p, h) + ' = <b>' + con(t, 'J') + '</b>.']
    };
  }
  // Nivel 3: subir tu propio peso por la escalera.
  function levPersona() {
    var m = entre(45, 95, 5), n = azar([1, 2, 3, 4, 5]), p = m * G, h = n * PISO, t = p * h;
    return {
      en: 'Una persona de ' + con(m, 'kg') + ' sube por la escalera ' + (n === 1 ? 'un piso' : n + ' pisos') + ' de ' + con(PISO, 'm') + (n === 1 ? '' : ' cada uno') + '. ¿Qué trabajo hace para subir su propio peso?',
      ok: con(t, 'J'),
      falsas: [
        { h: con(m * h, 'J'), err: 'Usaste la masa: T = mh está mal. La fuerza es su peso: P = ' + fmt(m) + ' × 10 = ' + con(p, 'N') + '.' },
        n > 1 ? { h: con(p * PISO, 'J'), err: 'Eso es sólo un piso: h = ' + n + ' × ' + PISO + ' = ' + con(h, 'm') + '.' } : null,
        { h: con(0, 'J'), err: 'Sí hay trabajo: su peso sube ' + con(h, 'm') + '. Subir su propio cuerpo es como levantar una carga.' },
        { h: con(p, 'J'), err: 'Ése es su peso, ' + con(p, 'N') + '. Falta multiplicarlo por la altura.' },
        { h: con(p * h * G, 'J'), err: 'El peso ya trae la g: T = Ph = ' + por(p, h) + '.' }
      ],
      pasos: ['El peso: P = ' + fmt(m) + ' × 10 = ' + con(p, 'N') + '. La altura: h = ' + (n === 1 ? con(PISO, 'm') : n + ' × ' + PISO + ' = ' + con(h, 'm')) + '.',
        'T = Ph = ' + por(p, h) + ' = <b>' + con(t, 'J') + '</b>.']
    };
  }
  // Nivel 3: varias cajas iguales.
  function levVarias() {
    var n = azar([4, 5, 6, 8, 10, 12]), m = azar([5, 8, 10, 12, 15, 20]), h = azar([1, 1.2, 1.5]), p = m * G, t = n * p * h;
    if (!exacto(t)) return null;
    return {
      en: 'Subes ' + n + ' cajas de ' + con(m, 'kg') + ' cada una del piso a la caja de un camión, a ' + con(h, 'm') + ' de altura. ¿Qué trabajo haces en total?',
      ok: con(t, 'J'),
      falsas: [
        { h: con(p * h, 'J'), err: 'Eso es una sola caja. Son ' + n + ': ' + n + ' × ' + con(p * h, 'J') + '.' },
        { h: con(n * m * h, 'J'), err: 'Usaste la masa: T = mh está mal. Cada caja pesa P = ' + fmt(m) + ' × 10 = ' + con(p, 'N') + '.' },
        siExacto(n * p / h, { h: con(n * p / h, 'J'), err: 'Dividiste entre la altura; se multiplica: T = Ph.' }),
        { h: con(n * p, 'J'), err: 'Ése es el peso de todas, ' + con(n * p, 'N') + '. Falta multiplicarlo por la altura.' }
      ],
      pasos: ['El peso de todas: ' + n + ' × ' + fmt(m) + ' × 10 = ' + con(n * p, 'N') + '.',
        'T = Ph = ' + por(n * p, h) + ' = <b>' + con(t, 'J') + '</b>.']
    };
  }
  // Nivel 3: una grúa o un elevador, para cargas grandes.
  var MAQUINAS = [
    { su: 'Una grúa sube una viga de acero', ms: [200, 300, 400, 500, 600, 800], hs: [10, 12, 15, 20, 25, 30] },
    { su: 'Un elevador de carga sube un piano', ms: [200, 250, 300, 350], hs: [3, 6, 9, 12, 15] },
    { su: 'Una grúa sube un auto', ms: [800, 900, 1000, 1200, 1500], hs: [2, 3, 4, 5, 6] },
    { su: 'Un montacargas sube una tarima', ms: [100, 150, 200, 250, 300, 400], hs: [1, 1.5, 2, 2.5, 3] }
  ];
  function levMaquina() {
    var c = azar(MAQUINAS), m = azar(c.ms), h = azar(c.hs), p = m * G, t = p * h;
    return {
      en: c.su + ' de ' + con(m, 'kg') + ' hasta ' + con(h, 'm') + ' de altura, a velocidad constante. ¿Qué trabajo hace?',
      ok: con(t, 'J'),
      falsas: [
        { h: con(m * h, 'J'), err: 'Usaste la masa: T = mh está mal. La fuerza es el peso: P = ' + fmt(m) + ' × 10 = ' + con(p, 'N') + '.' },
        { h: con(p, 'J'), err: 'Ése es su peso, ' + con(p, 'N') + '. Falta multiplicarlo por la altura.' },
        siExacto(p / h, { h: con(p / h, 'J'), err: 'Dividiste entre la altura; se multiplica: T = Ph.' }),
        { h: con(t, 'N'), err: EN_J }
      ],
      pasos: ['A velocidad constante, F = P = mg = ' + fmt(m) + ' × 10 = ' + con(p, 'N') + '.',
        'T = Ph = ' + por(p, h) + ' = <b>' + con(t, 'J') + '</b>.']
    };
  }

  function genLevantar(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(azar([levMasa, levMasa, levPeso]), 'Levantar');
    if (nivel === 2) return intenta(azar([levAltura, levCuanto, levGramos, levGramos]), 'Levantar');
    return intenta(azar([levPisos, levPersona, levVarias, levMaquina]), 'Levantar');
  }

  /* ==================================================================
     trabajo-cero · cuándo es cero, el signo y el trabajo neto
     ================================================================== */
  // Nivel 1: sin desplazamiento, o con la fuerza perpendicular, no hay trabajo.
  function ceroSostener() {
    var m = azar([8, 10, 12, 15, 18, 20, 23, 25]), h = azar([0.5, 0.8, 1, 1.2]), min = azar([1, 2, 3, 5, 10]), p = m * G;
    return {
      en: 'Sostienes una maleta de ' + con(m, 'kg') + ' a ' + con(h, 'm') + ' del piso durante ' + con(min, 'min') + ', sin moverte. ¿Qué trabajo haces sobre la maleta?',
      ok: con(0, 'J'),
      falsas: [
        { h: con(p * h, 'J'), err: 'La maleta no se mueve: la altura a la que la sostienes no es una distancia recorrida. d = 0, así que T = 0.' },
        creible(p * min * 60, { h: con(p * min * 60, 'J'), err: 'El tiempo no es una distancia. Si la maleta no se mueve, d = 0 y T = 0, aunque te canses.' }),
        { h: con(m * h, 'J'), err: 'La maleta no se mueve: d = 0 y T = 0. Cansarse no es trabajar.' },
        { h: con(p, 'J'), err: 'Ése es su peso, en N. Como no se mueve, T = 0.' }
      ],
      pasos: ['La maleta no se mueve: d = 0.', 'T = F d = ' + con(p, 'N') + ' × 0 = <b>' + con(0, 'J') + '</b>, aunque te canses.']
    };
  }
  function ceroPared() {
    var f = azar([100, 150, 200, 250, 300, 400]), s = azar([10, 20, 30, 45, 60]);
    return {
      en: 'Empujas una pared con una fuerza de ' + con(f, 'N') + ' durante ' + con(s, 's') + ', y la pared no se mueve. ¿Qué trabajo haces?',
      ok: con(0, 'J'),
      falsas: [
        { h: con(f * s, 'J'), err: 'El tiempo no es una distancia. La pared no se mueve: d = 0 y T = 0.' },
        { h: con(f, 'J'), err: 'Ésa es la fuerza, en N. Sin desplazamiento no hay trabajo: T = 0.' },
        siExacto(f / s, { h: con(f / s, 'J'), err: 'El trabajo no es fuerza entre tiempo. La pared no se mueve: T = 0.' })
      ],
      pasos: ['La pared no se mueve: d = 0.', 'T = F d = ' + con(f, 'N') + ' × 0 = <b>' + con(0, 'J') + '</b>, aunque te canses.']
    };
  }
  var CARGAN = [
    { su: 'Caminas', q: 'por un pasillo plano con una mochila de', de: 'en la espalda', obj: 'la mochila', con: 'la sostienes', ms: [3, 4, 5, 6, 7, 8], ds: [10, 20, 25, 30, 40, 50, 100] },
    { su: 'Un mesero camina', q: 'por el restaurante con una charola de', de: 'a la misma altura', obj: 'la charola', con: 'la sostiene', ms: [1, 2, 3, 4], ds: [5, 8, 10, 12, 15, 20] },
    { su: 'Un cartero camina', q: 'por la banqueta con una bolsa de', de: 'colgada del hombro', obj: 'la bolsa', con: 'la sostiene', ms: [4, 5, 6, 8], ds: [50, 100, 200, 300] }
  ];
  function ceroCargar() {
    var c = azar(CARGAN), m = azar(c.ms), d = azar(c.ds), p = m * G;
    return {
      en: c.su + ' ' + con(d, 'm') + ' ' + c.q + ' ' + con(m, 'kg') + ' ' + c.de + '. ¿Qué trabajo hace sobre ' + c.obj + ' la fuerza con que ' + c.con + '?',
      ok: con(0, 'J'),
      falsas: [
        { h: con(p * d, 'J'), err: 'Esa fuerza va hacia arriba y el movimiento, hacia adelante: es perpendicular (90°) y no trabaja. T = 0.' },
        { h: con(m * d, 'J'), err: 'La fuerza que sostiene va hacia arriba y ' + c.obj + ' avanza en horizontal: no trabaja. T = 0.' },
        { h: con(p, 'J'), err: 'Ése es su peso, en N. Como la fuerza es perpendicular al movimiento, T = 0.' }
      ],
      pasos: ['La fuerza que sostiene va hacia arriba; el movimiento, en horizontal: forman 90°.',
        'Una fuerza perpendicular al movimiento no trabaja: <b>' + con(0, 'J') + '</b>.']
    };
  }
  // Para revolver: casos en que sí hay trabajo, con el «0 J» como error.
  function ceroSi() {
    if (Math.random() < 0.5) {
      var p = fdT();
      p.falsas.push({ h: con(0, 'J'), err: 'Sí hay trabajo: la fuerza mueve el cuerpo en su misma dirección.' });
      return p;
    }
    var q = levMasa();
    q.falsas.push({ h: con(0, 'J'), err: 'Sí hay trabajo: la fuerza va hacia arriba y el cuerpo sube.' });
    return q;
  }

  // Nivel 2: una fuerza en contra del movimiento trabaja en negativo.
  var FRENAN = [
    { su: 'Un auto avanza', lo: 'lo', fs: [2000, 2500, 3000, 4000, 5000, 6000], ds: [5, 8, 10, 12, 15, 20, 25, 30, 40] },
    { su: 'Una bicicleta avanza', lo: 'la', fs: [100, 150, 200, 250, 300], ds: [2, 3, 4, 5, 6, 8, 10] },
    { su: 'Una moto avanza', lo: 'la', fs: [800, 1000, 1200, 1500], ds: [5, 8, 10, 12, 15, 20] },
    { su: 'Un camión avanza', lo: 'lo', fs: [8000, 10000, 12000, 15000], ds: [10, 20, 25, 30, 40] }
  ];
  function negFrenos() {
    var c = azar(FRENAN), f = azar(c.fs), d = azar(c.ds), t = f * d;
    return {
      en: c.su + ' ' + con(d, 'm') + ' mientras sus frenos ' + c.lo + ' frenan con una fuerza de ' + con(f, 'N') + '. ¿Qué trabajo hacen los frenos?',
      ok: con(-t, 'J'),
      falsas: [
        { h: con(t, 'J'), err: 'Los frenos empujan en contra del movimiento (180°, cos 180° = ' + MENOS + '1): su trabajo es negativo.' },
        { h: con(0, 'J'), err: 'Sí hay trabajo: la fuerza va en contra, pero el vehículo sí se mueve. Es negativo: T = ' + MENOS + 'F d.' },
        siExacto(f / d, { h: con(-f / d, 'J'), err: 'Dividiste. T = ' + MENOS + 'F d: se multiplica.' }),
        { h: con(-t, 'N'), err: EN_J }
      ],
      pasos: ['Los frenos van en contra del movimiento: forman 180° con él.',
        'T = ' + MENOS + 'F d = ' + MENOS + por(f, d) + ' = <b>' + con(-t, 'J') + '</b>.']
    };
  }
  function negDetener() {
    var f = azar([20, 25, 30, 40, 50, 60, 70, 80, 90]), d = azar([0.5, 1, 1.5, 2, 2.5, 3, 4]), t = f * d;
    if (!exacto(t)) return null;
    return {
      en: 'Detienes un carrito del súper: lo empujas en contra con ' + con(f, 'N') + ' mientras avanza ' + con(d, 'm') + '. ¿Qué trabajo haces?',
      ok: con(-t, 'J'),
      falsas: [
        { h: con(t, 'J'), err: 'Tu fuerza va en contra de su movimiento: el trabajo es negativo, T = ' + MENOS + 'F d.' },
        { h: con(0, 'J'), err: 'El carrito sí se mueve mientras lo empujas: hay trabajo, y es negativo.' },
        siExacto(f / d, { h: con(-f / d, 'J'), err: 'Dividiste. T = ' + MENOS + 'F d: se multiplica.' }),
        { h: con(-f, 'J'), err: 'Ésa es la fuerza, en N. Falta multiplicarla por la distancia: T = ' + MENOS + por(f, d) + '.' }
      ],
      pasos: ['Tu fuerza va en contra del movimiento: 180°.',
        'T = ' + MENOS + 'F d = ' + MENOS + por(f, d) + ' = <b>' + con(-t, 'J') + '</b>.']
    };
  }
  function negPortero() {
    var f = azar([150, 200, 250, 300, 400, 500, 600]), cm = azar([10, 15, 20, 25, 30, 40, 50]), d = cm / 100, t = f * d;
    return {
      en: 'Un portero frena el balón con ' + con(f, 'N') + ' en contra mientras avanza ' + con(cm, 'cm') + '. ¿Qué trabajo hace sobre el balón?',
      ok: con(-t, 'J'),
      falsas: [
        { h: con(t, 'J'), err: 'Empuja en contra del movimiento del balón: el trabajo es negativo.' },
        { h: con(-f * cm, 'J'), err: 'Convierte antes de sustituir: ' + pasaCm(cm) + '.' },
        { h: con(0, 'J'), err: 'El balón sí avanza mientras lo frena: hay trabajo, y es negativo.' },
        siExacto(f * cm / 1000, { h: con(-f * cm / 1000, 'J'), err: 'Centi es cien: ' + pasaCm(cm) + '.' })
      ],
      pasos: ['d = ' + pasaCm(cm) + ', en contra del movimiento: 180°.',
        'T = ' + MENOS + 'F d = ' + MENOS + por(f, d) + ' = <b>' + con(-t, 'J') + '</b>.']
    };
  }
  function negBajar() {
    var m = azar([3, 4, 5, 6, 7, 8, 9, 10, 12, 15]), h = azar([0.8, 1, 1.2, 1.4, 1.5, 1.6, 1.8, 2]), p = m * G, t = p * h;
    return {
      en: 'Bajas despacio una caja de ' + con(m, 'kg') + ' de un estante a ' + con(h, 'm') + ' hasta el piso. ¿Qué trabajo hace tu fuerza sobre la caja?',
      ok: con(-t, 'J'),
      falsas: [
        { h: con(t, 'J'), err: 'Tu fuerza va hacia arriba (la sostienes) y la caja baja: van en contra, y el trabajo es negativo.' },
        { h: con(0, 'J'), err: 'La caja sí se mueve: baja ' + con(h, 'm') + '. Tu fuerza va en contra, así que el trabajo es negativo.' },
        { h: con(-m * h, 'J'), err: 'Usaste la masa. Tu fuerza vale lo que su peso: P = ' + fmt(m) + ' × 10 = ' + con(p, 'N') + '.' },
        { h: con(-p, 'J'), err: 'Ése es su peso, en N. Falta multiplicarlo por la altura.' }
      ],
      pasos: ['Para bajarla despacio, la sostienes con F = P = ' + fmt(m) + ' × 10 = ' + con(p, 'N') + ', hacia arriba; la caja baja: 180°.',
        'T = ' + MENOS + 'Ph = ' + MENOS + por(p, h) + ' = <b>' + con(-t, 'J') + '</b>.']
    };
  }

  // Nivel 3: el trabajo neto, por los dos caminos.
  var CON_FRICCION = [
    { q: 'una caja', fs: [50, 60, 80, 100, 120, 150], frs: [10, 20, 25, 30, 40], ds: [2, 3, 4, 5, 6, 8, 10] },
    { q: 'un mueble', fs: [150, 200, 250, 300], frs: [50, 80, 100, 120, 150], ds: [2, 3, 4, 5] },
    { q: 'un costal', fs: [100, 120, 150, 200], frs: [40, 50, 60, 80], ds: [2, 3, 4, 5, 6] }
  ];
  function netoFriccion() {
    var c = azar(CON_FRICCION), f = azar(c.fs), fr2 = azar(c.frs), d = azar(c.ds);
    if (fr2 >= f) return null;
    var tf = f * d, tr = fr2 * d, t = tf - tr;
    return {
      en: 'Empujas ' + c.q + ' con una fuerza horizontal de ' + con(f, 'N') + ' y la fricción del piso ' + (c.q === 'un mueble' || c.q === 'un costal' ? 'lo' : 'la') + ' frena con ' + con(fr2, 'N') + '. Avanza ' + con(d, 'm') + '. ¿Cuál es el trabajo neto?',
      ok: con(t, 'J'),
      falsas: [
        { h: con(tf, 'J'), err: 'Ése es sólo tu trabajo. Falta el de la fricción, que es negativo: ' + MENOS + por(fr2, d) + ' = ' + con(-tr, 'J') + '.' },
        { h: con(tf + tr, 'J'), err: 'Sumaste la fricción: va en contra, así que su trabajo es negativo.' },
        { h: con(-tr, 'J'), err: 'Ése es sólo el trabajo de la fricción. El neto suma los dos: ' + con(tf, 'J') + ' + (' + con(-tr, 'J') + ').' },
        { h: con(f - fr2, 'J'), err: 'Ésa es la fuerza neta, ' + con(f - fr2, 'N') + '. Falta multiplicarla por la distancia: T = F<sub>neta</sub> d.' }
      ],
      pasos: ['Tu trabajo: ' + por(f, d) + ' = ' + con(tf, 'J') + '. El de la fricción: ' + MENOS + por(fr2, d) + ' = ' + con(-tr, 'J') + '.',
        'T<sub>neto</sub> = ' + fmt(tf) + ' ' + MENOS + ' ' + fmt(tr) + ' = <b>' + con(t, 'J') + '</b>; también F<sub>neta</sub> d = ' + por(f - fr2, d) + '.']
    };
  }
  function netoContrarios() {
    var f1 = azar([60, 80, 90, 100, 120, 150]), f2 = azar([30, 40, 50, 60, 70]), d = azar([2, 3, 4, 5, 6]);
    if (f2 >= f1) return null;
    var pideNeto = Math.random() < 0.5, t1 = f1 * d, t2 = f2 * d;
    var en = 'Dos niños jalan un carrito en sentidos contrarios: uno con ' + con(f1, 'N') + ' y otro con ' + con(f2, 'N') + '. El carrito avanza ' + con(d, 'm') + ' hacia el que jala más. ';
    if (pideNeto) {
      return {
        en: en + '¿Cuál es el trabajo neto?',
        ok: con(t1 - t2, 'J'),
        falsas: [
          { h: con(t1 + t2, 'J'), err: 'Sumaste los dos: el que jala hacia atrás hace trabajo negativo.' },
          { h: con(t1, 'J'), err: 'Ése es sólo el trabajo del que jala más. Falta el del otro: ' + con(-t2, 'J') + '.' },
          { h: con(-t2, 'J'), err: 'Ése es sólo el del que jala hacia atrás.' },
          { h: con(f1 - f2, 'J'), err: 'Ésa es la fuerza neta, ' + con(f1 - f2, 'N') + '. Falta multiplicarla por la distancia.' }
        ],
        pasos: ['Uno hace ' + por(f1, d) + ' = ' + con(t1, 'J') + '; el otro, ' + MENOS + por(f2, d) + ' = ' + con(-t2, 'J') + '.',
          'T<sub>neto</sub> = ' + fmt(t1) + ' ' + MENOS + ' ' + fmt(t2) + ' = <b>' + con(t1 - t2, 'J') + '</b>, igual que ' + por(f1 - f2, d) + '.']
      };
    }
    return {
      en: en + '¿Qué trabajo hace el que jala con ' + con(f2, 'N') + '?',
      ok: con(-t2, 'J'),
      falsas: [
        { h: con(t2, 'J'), err: 'Jala en contra del movimiento: su trabajo es negativo.' },
        { h: con(0, 'J'), err: 'El carrito sí se mueve: su fuerza trabaja, y en negativo.' },
        { h: con(t1 - t2, 'J'), err: 'Ése es el trabajo neto, de los dos. El de él solo es ' + MENOS + por(f2, d) + '.' },
        { h: con(-t1, 'J'), err: 'Usaste la fuerza del otro niño. Él jala con ' + con(f2, 'N') + '.' }
      ],
      pasos: ['Su fuerza va en contra del movimiento: 180°.',
        'T = ' + MENOS + 'F d = ' + MENOS + por(f2, d) + ' = <b>' + con(-t2, 'J') + '</b>.']
    };
  }
  function netoPeso() {
    var c = azar(CON_FRICCION), m = azar([10, 15, 20, 25, 30, 40, 50]), f = azar(c.fs), d = azar(c.ds), p = m * G;
    return {
      en: 'Arrastras ' + c.q + ' de ' + con(m, 'kg') + ' por el piso con una fuerza horizontal de ' + con(f, 'N') + ', a lo largo de ' + con(d, 'm') + '. ¿Qué trabajo hace su peso?',
      ok: con(0, 'J'),
      falsas: [
        { h: con(-p * d, 'J'), err: 'El peso va hacia abajo y el movimiento, en horizontal: forman 90°, y cos 90° = 0. No trabaja.' },
        { h: con(p * d, 'J'), err: 'El peso es perpendicular al movimiento: no trabaja. T = 0.' },
        { h: con(f * d, 'J'), err: 'Ése es el trabajo de tu fuerza. El del peso es 0: es perpendicular al movimiento.' },
        { h: con(m * d, 'J'), err: 'El peso no trabaja al arrastrar algo en horizontal: forma 90° con el movimiento.' }
      ],
      pasos: ['El peso va hacia abajo; el movimiento, en horizontal: 90°.',
        'T = F d cos 90° = F d × 0 = <b>' + con(0, 'J') + '</b>.']
    };
  }

  function genCero(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(azar([ceroSostener, ceroPared, ceroCargar, ceroCargar, ceroSi, ceroSi]), 'Cero o negativo');
    if (nivel === 2) return intenta(azar([negFrenos, negFrenos, negDetener, negPortero, negBajar]), 'Cero o negativo');
    return intenta(azar([netoFriccion, netoFriccion, netoContrarios, netoContrarios, netoPeso]), 'Cero o negativo');
  }

  /* ==================================================================
     trabajo-inclinada · T = F d cos θ
     ================================================================== */
  // cos y sen como n√r/d. q: cómo se dice el ángulo en el enunciado.
  var A60 = { q: '60°', cos: [1, 1, 2], sen: [1, 3, 2], g: 60 };
  var TERNAS = [
    { q: 'cos θ = ' + fr('4', '5'), cos: [4, 1, 5], sen: [3, 1, 5] },
    { q: 'cos θ = ' + fr('3', '5'), cos: [3, 1, 5], sen: [4, 1, 5] },
    { q: 'cos θ = ' + fr('12', '13'), cos: [12, 1, 13], sen: [5, 1, 13] },
    { q: 'cos θ = ' + fr('5', '13'), cos: [5, 1, 13], sen: [12, 1, 13] }
  ];
  var RAICES = [
    { q: '30°', cos: [1, 3, 2], sen: [1, 1, 2], g: 30 },
    { q: '45°', cos: [1, 2, 2], sen: [1, 2, 2], g: 45 }
  ];
  function razonTexto(v) { return v[1] === 1 ? fr(fmt(v[0]), fmt(v[2])) : fr((v[0] === 1 ? '' : fmt(v[0])) + '√' + v[1], fmt(v[2])); }
  function valor(v) { return v[0] * Math.sqrt(v[1]) / v[2]; }
  // x·(n√r/d) como [c, r] con c exacto, o null.
  function veces(x, v) { var c = x * v[0] / v[2]; return exacto(c) ? [c, v[1]] : null; }
  var JALADOS = [
    { q: 'una caja', lo: 'la', ms: [10, 15, 20, 25, 30, 40, 50] },
    { q: 'un costal', lo: 'lo', ms: [20, 25, 40, 50] },
    { q: 'un trineo', lo: 'lo', ms: [10, 15, 20, 30] },
    { q: 'una maleta', lo: 'la', ms: [10, 15, 20, 25] }
  ];
  var FUERZAS = [20, 30, 40, 50, 60, 65, 80, 90, 100, 120, 130, 150, 160, 180, 195, 200, 260];
  // Una cuerda que jala una carga sin levantarla: F sen θ < mg.
  function jalon(an) {
    var c = azar(JALADOS), m = azar(c.ms), f = azar(FUERZAS), d = azar([2, 3, 4, 5, 6, 8, 10, 12, 15, 20]);
    if (f * valor(an.sen) >= m * G) return null;
    var dice = an.g ? 'que forma ' + an.q + ' con el piso' : 'inclinada (' + an.q + ')';
    return { c: c, m: m, f: f, d: d, an: an, dice: dice };
  }
  function cosTexto(an) { return an.g ? 'cos ' + an.q : 'cos θ'; }
  function senTexto(an) { return an.g ? 'sen ' + an.q : 'sen θ'; }
  function inclT(an) {
    var z = jalon(an);
    if (!z) return null;
    var fx = veces(z.f, an.cos), fy = veces(z.f, an.sen);
    if (!fx || !fy) return null;
    var t = [fx[0] * z.d, fx[1]], ts = [fy[0] * z.d, fy[1]];
    if (!entero(t[0])) return null;
    return {
      en: 'Una cuerda ' + z.dice + ' jala ' + z.c.q + ' de ' + con(z.m, 'kg') + ' con ' + con(z.f, 'N') + ' y ' + z.c.lo + ' arrastra ' + con(z.d, 'm') + '. ¿Qué trabajo hace?',
      ok: conRaiz(t[0], t[1], 'J'),
      falsas: [
        { h: con(z.f * z.d, 'J'), err: 'Sin el coseno: sólo trabaja la parte de la fuerza que va hacia adelante, ' + FC + '.' },
        Math.abs(valor(an.sen) - valor(an.cos)) > 1e-9 ? { h: conRaiz(ts[0], ts[1], 'J'), err: 'Usaste el seno: ésa es la parte vertical, que no trabaja. La que trabaja es ' + FC + '.' } : null,
        { h: con(z.m * G * z.d, 'J'), err: 'Usaste el peso de la carga. La fuerza que trabaja es la de la cuerda, ' + FC + '.' },
        { h: conRaiz(fx[0], fx[1], 'J'), err: 'Eso es ' + FC + ', en N. Falta multiplicarlo por la distancia: T = F d cos θ.' }
      ],
      pasos: [FC + ' = ' + fmt(z.f) + ' × ' + razonTexto(an.cos) + ' = ' + conRaiz(fx[0], fx[1], 'N') + '; ' + FS + ' = ' + conRaiz(fy[0], fy[1], 'N') + ', menor que su peso, ' + con(z.m * G, 'N') + ': no se levanta.',
        'T = ' + FC + ' · d = ' + raiz(fx[0], fx[1]) + ' × ' + fmt(z.d) + ' = <b>' + conRaiz(t[0], t[1], 'J') + '</b>.'],
      datos: { f: z.f, m: z.m, sen: valor(an.sen) }
    };
  }
  // Nivel 1: con la cuerda horizontal (0°): T = F d.
  function inclCero() {
    var c = azar(JALADOS), m = azar(c.ms), f = azar([20, 30, 40, 50, 60, 80, 100]), d = azar([2, 3, 4, 5, 6, 8, 10]);
    return {
      en: 'Una cuerda horizontal jala ' + c.q + ' de ' + con(m, 'kg') + ' con ' + con(f, 'N') + ' y ' + c.lo + ' arrastra ' + con(d, 'm') + '. ¿Qué trabajo hace?',
      ok: con(f * d, 'J'),
      falsas: [
        { h: con(f * d / 2, 'J'), err: 'La cuerda va horizontal: θ = 0° y cos 0° = 1. Toda la fuerza trabaja: T = F d.' },
        { h: con(0, 'J'), err: 'La cuerda jala en la dirección del movimiento: cos 0° = 1, y T = F d.' },
        { h: con(m * G * d, 'J'), err: 'Usaste el peso de la carga. La que trabaja es la fuerza de la cuerda.' },
        { h: con(f, 'J'), err: 'Ésa es la fuerza, en N. Falta multiplicarla por la distancia.' }
      ],
      pasos: ['La cuerda va en la dirección del movimiento: θ = 0° y cos 0° = 1.',
        'T = F d = ' + por(f, d) + ' = <b>' + con(f * d, 'J') + '</b>.'],
      datos: { f: f, m: m, sen: 0 }
    };
  }
  // Nivel 1: el peso al arrastrar algo en horizontal (90°).
  function inclNoventa() {
    var c = azar(JALADOS), m = azar(c.ms), d = azar([2, 3, 4, 5, 6, 8, 10, 12]), p = m * G;
    return {
      en: 'Arrastras ' + c.q + ' de ' + con(m, 'kg') + ' ' + con(d, 'm') + ' por un piso plano. Su peso forma 90° con el movimiento. ¿Qué trabajo hace su peso?',
      ok: con(0, 'J'),
      falsas: [
        { h: con(p * d, 'J'), err: 'cos 90° = 0: una fuerza perpendicular al movimiento no trabaja. T = 0.' },
        { h: con(-p * d, 'J'), err: 'El peso no va en contra del movimiento: forma 90°, y cos 90° = 0. T = 0.' },
        { h: con(m * d, 'J'), err: 'A 90°, cos 90° = 0: el peso no trabaja.' },
        { h: con(p, 'J'), err: 'Ése es su peso, en N. Su trabajo es 0: cos 90° = 0.' }
      ],
      pasos: ['T = F d cos 90°, y cos 90° = 0.', 'T = ' + por(p, d) + ' × 0 = <b>' + con(0, 'J') + '</b>.']
    };
  }
  // Nivel 2: la fuerza que hace falta, con 60°.
  function inclFuerza() {
    var z = jalon(A60);
    if (!z) return null;
    var fx = z.f / 2, t = fx * z.d;
    if (!exacto(t)) return null;
    return {
      en: 'Una cuerda que forma 60° con el piso arrastra ' + z.c.q + ' de ' + con(z.m, 'kg') + ' ' + con(z.d, 'm') + ': hace ' + con(t, 'J') + '. ¿Con qué fuerza jala?',
      ok: con(z.f, 'N'),
      falsas: [
        { h: con(fx, 'N'), err: 'Ésa es ' + FC + ', la parte que trabaja. Como cos 60° = ½, la cuerda jala con el doble.' },
        creible(t * z.d, { h: con(t * z.d, 'N'), err: 'Multiplicaste. Despeja: F cos 60° = ' + fr('T', 'd') + '.' }),
        { h: con(z.f / 4, 'N'), err: 'Al revés: ' + FC + ' = ' + fr(fmt(t), fmt(z.d)) + ' = ' + con(fx, 'N') + ', y como cos 60° = ½, F es el doble.' },
        siExacto(z.d / t, { h: con(z.d / t, 'N'), err: 'Volteaste la fracción: ' + FC + ' = ' + fr('T', 'd') + '.' })
      ],
      pasos: [FC + ' = ' + fr('T', 'd') + ' = ' + fr(fmt(t), fmt(z.d)) + ' = ' + con(fx, 'N') + '.',
        'Como cos 60° = ½, F = ' + fmt(fx) + ' × 2 = <b>' + con(z.f, 'N') + '</b>.'],
      datos: { f: z.f, m: z.m, sen: valor(A60.sen) }
    };
  }
  // Nivel 3: a 120° del movimiento, el trabajo es negativo (cos 120° = −½).
  function inclObtuso() {
    var f = azar([20, 30, 40, 50, 60, 80, 100]), d = azar([1, 2, 3, 4, 5, 6]), m = azar([15, 20, 25, 30]), t = f * d / 2;
    if (f * Math.sqrt(3) / 2 >= m * G) return null;
    return {
      en: 'Un carrito de ' + con(m, 'kg') + ' avanza ' + con(d, 'm') + ' mientras lo frenas con una cuerda que forma 120° con su movimiento, con ' + con(f, 'N') + '. ¿Qué trabajo hace la cuerda?',
      ok: con(-t, 'J'),
      falsas: [
        { h: con(t, 'J'), err: 'Pasado de 90°, el coseno es negativo: cos 120° = ' + MENOS + '½. El trabajo es negativo.' },
        { h: con(-f * d, 'J'), err: 'Así sería a 180°. A 120°, cos 120° = ' + MENOS + '½: T = ' + MENOS + 'F d ÷ 2.' },
        { h: con(f * d, 'J'), err: 'Falta el coseno, y es negativo: cos 120° = ' + MENOS + '½.' },
        { h: con(0, 'J'), err: 'Sólo a 90° el trabajo es 0. A 120°, cos 120° = ' + MENOS + '½.' }
      ],
      pasos: ['cos 120° = ' + MENOS + '½, como en la ley de cosenos: pasado de 90°, el coseno es negativo.',
        'T = F d cos 120° = ' + por(f, d) + ' × (' + MENOS + '½) = <b>' + con(-t, 'J') + '</b>.'],
      datos: { f: f, m: m, sen: Math.sqrt(3) / 2 }
    };
  }
  // Nivel 3: la distancia, con 60° o una terna.
  function inclDistancia() {
    var an = azar([A60].concat(TERNAS)), z = jalon(an);
    if (!z) return null;
    var fx = veces(z.f, an.cos);
    if (!fx || fx[1] !== 1) return null;
    var t = fx[0] * z.d;
    return {
      en: 'Una cuerda ' + z.dice + ' jala ' + z.c.q + ' de ' + con(z.m, 'kg') + ' con ' + con(z.f, 'N') + ' y hace un trabajo de ' + con(t, 'J') + '. ¿Qué distancia ' + z.c.lo + ' arrastra?',
      ok: con(z.d, 'm'),
      falsas: [
        siExacto(t / z.f, { h: con(t / z.f, 'm'), err: 'Sin el coseno: se divide entre la parte que trabaja, ' + FC + ' = ' + con(fx[0], 'N') + '.' }),
        chico(t * fx[0], { h: con(t * fx[0], 'm'), err: 'Multiplicaste. Despeja: d = ' + fr('T', FC) + '.' }),
        siExacto(fx[0] / t, { h: con(fx[0] / t, 'm'), err: 'Volteaste la fracción: d = ' + fr('T', FC) + '.' }),
        siExacto(t / (z.m * G), { h: con(t / (z.m * G), 'm'), err: 'Usaste el peso de la carga. Se divide entre ' + FC + ', la parte de la fuerza de la cuerda que trabaja.' })
      ],
      pasos: [FC + ' = ' + fmt(z.f) + ' × ' + razonTexto(an.cos) + ' = ' + con(fx[0], 'N') + '.',
        'd = ' + fr('T', FC) + ' = ' + fr(fmt(t), fmt(fx[0])) + ' = <b>' + con(z.d, 'm') + '</b>.'],
      datos: { f: z.f, m: z.m, sen: valor(an.sen) }
    };
  }

  function genInclinada(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(azar([function () { return inclT(A60); }, function () { return inclT(A60); }, function () { return inclT(A60); }, inclCero, inclNoventa]), 'Fuerza inclinada');
    if (nivel === 2) return intenta(azar([function () { return inclT(azar(TERNAS)); }, function () { return inclT(azar(TERNAS)); }, function () { return inclT(A60); }, inclFuerza]), 'Fuerza inclinada');
    return intenta(azar([function () { return inclT(azar(RAICES)); }, function () { return inclT(azar(RAICES)); }, inclObtuso, inclDistancia]), 'Fuerza inclinada');
  }

  M.GENERADORES['trabajo-fd'] = genFd;
  M.GENERADORES['trabajo-levantar'] = genLevantar;
  M.GENERADORES['trabajo-cero'] = genCero;
  M.GENERADORES['trabajo-inclinada'] = genInclinada;

  // Para las pruebas: los formatos y el filtro de lo ya resuelto.
  M.trabajo = {
    fmt: fmt, exacto: exacto, repite: repite, cantidades: cantidades, huella: huella, claveTexto: claveTexto,
    YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA
  };
})();
