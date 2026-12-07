/*
 * ejercicios-energia-mecanica.js — Física, semana 13: «Energía mecánica». Generadores para la práctica
 * sin fin y el reto relámpago.
 *
 * Se carga después de ejercicios-motor.js y ejercicios-fisica.js: usa los ayudantes de M.fisica
 * (armar, azar…). Tres generadores, con tres niveles cada uno. Las fórmulas son las de la hoja de Gil
 * «Física 8 — Energía»: E_p = mgh, E_c = mv²/2 (con la fracción completa) y E_m = E_c + E_p, en
 * joules, con g = 10 m/s². El peso es P = mg, así que E_p = Ph. Sin fricción, E_m no cambia: para dos
 * puntos, E_c1 + E_p1 = E_c2 + E_p2, y se despeja con los números (nunca una fórmula suelta como
 * v = √(2gh)).
 *
 *   energia-cinetica      E_c = mv²/2 y sus despejes.
 *                         1 · la energía, con la masa y la rapidez; la masa
 *                         2 · la rapidez (primero v², al final la raíz); la masa en gramos; km/h → m/s
 *                             con dos paréntesis
 *                         3 · con el peso en N (primero m = P/g); el doble, el triple o la mitad de
 *                             rapidez; la rapidez con la masa en gramos
 *   energia-potencial     E_p = mgh y sus despejes.
 *                         1 · la energía con la masa y la altura, o con el peso (E_p = Ph)
 *                         2 · la altura; la masa; la masa en gramos
 *                         3 · la altura con el peso; el trabajo para subirlo se queda como E_p; la
 *                             altura sobre otra referencia (una mesa, un toldo)
 *   energia-conservacion  E_m = E_c + E_p, sin fricción.
 *                         1 · la rapidez al llegar abajo, desde el reposo; la E_c abajo; la E_p
 *                             arriba de algo lanzado hacia arriba
 *                         2 · la altura máxima; la E_c a media altura (cae o sube); la E_p a media
 *                             altura
 *                         3 · la rapidez a media altura (cae o sube); la resbaladilla lisa (la altura,
 *                             no el largo); el columpio
 *
 * Todos los números salen para hacer de cabeza: g = 10 m/s² y, para que la rapidez salga entera,
 * v² = 20h (0.2 m → 2 m/s, 0.45 → 3, 0.8 → 4, 1.25 → 5, 1.8 → 6, 2.45 → 7, 3.2 → 8, 5 → 10,
 * 7.2 → 12, 11.25 → 15, 20 → 20). Cada opción falsa es un error real, con su explicación: olvidar el
 * cuadrado o el ÷ 2, multiplicar la rapidez por 2, olvidar la raíz o la g, usar el peso en lugar de la
 * masa, no convertir los g o los km/h, usar el largo de la rampa en lugar de la altura, sumar en lugar
 * de restar a media altura… Si un error no da un número limpio, no se ofrece.
 * Lo que la lección ya resuelve no sale aquí, ni lo de la hoja de Física 8: ver YA_RESUELTOS.
 * M.energia queda expuesto para las pruebas.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var azar = F.azar, MENOS = F.MENOS;
  var NB = ' ';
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
  // Cifras significativas de un número ya exacto: 1,350 → 3; 11.25 → 4; 0.45 → 2.
  function cifras(x) {
    var s = Math.abs(Math.round(x * 100) / 100).toFixed(2).replace('.', '').replace(/^0+/, '').replace(/0+$/, '');
    return s.length;
  }
  function con(x, u) { return fmt(x) + NB + u; }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function cap(q) { return q.charAt(0).toUpperCase() + q.slice(1); }
  // Una falsa sólo si su número es limpio: exacto, positivo, de a lo más cuatro cifras y creíble
  // (un error que da millones de joules o kilómetros de altura no engaña a nadie).
  function limpio(x, tope) { return exacto(x) && x > 0 && cifras(x) <= 4 && x <= (tope || 1000000); }
  function si(x, falsa, tope) { return limpio(x, tope) ? falsa : null; }
  function por(a, b) { return fmt(a) + ' × ' + fmt(b); }
  function cuadrado(x) { return x * x; }
  var EC = 'E<sub>c</sub>', EP = 'E<sub>p</sub>', EMEC = 'E<sub>m</sub>';
  var EC1 = 'E<sub>c1</sub>', EP1 = 'E<sub>p1</sub>', EC2 = 'E<sub>c2</sub>', EP2 = 'E<sub>p2</sub>';
  var F_EC = EC + ' = ' + fr('mv²', '2');
  var EN_J = 'La energía se mide en joules, J, como el trabajo.';

  // g → kg y km/h → m/s con paréntesis, como en Conversiones: uno para los g, dos para los km/h (uno
  // para la distancia y otro para el tiempo). Nunca «÷ 3.6».
  function par(html) { return '<span class="conv-pot"><span class="conv-par">(</span>' + html + '<span class="conv-par">)</span></span>'; }
  function tacha(u) { return '<span class="conv-u conv-u--tachada">' + u + '</span>'; }
  var KG_DE_G = par(fr('1' + NB + 'kg', '1,000' + NB + tacha('g')));
  var M_DE_KM = par(fr('1,000' + NB + 'm', '1' + NB + tacha('km')));
  var S_DE_H = par(fr('1' + NB + tacha('h'), '3,600' + NB + 's'));
  function pasaG(g) { return fmt(g) + NB + tacha('g') + NB + KG_DE_G + ' = ' + con(g / 1000, 'kg'); }
  function pasaKmh(k) {
    return fmt(k) + NB + fr(tacha('km'), tacha('h')) + NB + M_DE_KM + S_DE_H + ' = ' + con(k * 5 / 18, 'm/s');
  }

  /* ---------- Lo que ya está resuelto en la lección (y en la tarea) no sale aquí ----------
     Huella de un ejercicio: las cantidades con unidad de su enunciado y de su respuesta, sin signo,
     ya en kg, m, m/s, N y J, ordenadas y unidas con «|»: «E:540|E:540|H:3|H:9/5|M:30|V:6». Las clases
     son E energía o trabajo (J), M masa (kg, también g), H altura o distancia (m, también cm y km),
     V rapidez (m/s, también km/h) y P peso o fuerza (N). Los g pasan a kg, los cm y los km a m y los
     km/h a m/s (× 5/18); las fracciones quedan como «9/5». Los números sin unidad (las 4 veces, el
     v² = 49) y la g (10 m/s²) no cuentan. Una entrada junta todo lo que se dice de un mismo problema,
     con sus respuestas. Un ejercicio de aquí la repite si todas sus cantidades (datos y respuesta)
     están en ella, o si sus datos (dos o más, de dos clases distintas) están en ella aunque pregunte
     otra cosa, o si, sin las masas, quedan tres o más y están en ella (al caer, la masa se cancela).
     M.energia.huella('<enunciado>', '<respuesta>') la arma; scratch/semana-13/em-huellas.mjs arma las
     de la lección. */
  var YA_RESUELTOS = [
    // Idea central: 1 J = 1 N · m.
    'E:1|P:1',
    // Observa: la maceta de 2 kg cae de 5 m: 100 J arriba, 100 J abajo, 10 m/s; el columpio de 25 kg,
    // con cadenas de 2.5 m, sube 0.8 m: 200 J, 4 m/s.
    'E:100|E:100|H:5|M:2|V:10', 'E:200|E:200|H:4/5|H:5/2|M:25|V:4',
    // Energía potencial: la mochila de 4 kg a 2.5 m, 100 J; la piedra de 30 N a 4 m, 120 J; la caja de
    // 3 kg con 180 J, a 6 m; 80 J a 2 m, 4 kg; subir 8 kg a 1.5 m cuesta 120 J y guarda 120 J.
    'E:100|H:5/2|M:4', 'E:120|H:4|P:30', 'E:180|H:6|M:3', 'E:80|H:2|M:4', 'E:120|E:120|H:3/2|M:8',
    // Energía cinética: el perro de 20 kg a 5 m/s, 250 J; la pelota de 0.2 kg con 10 J, a 10 m/s; la de
    // 0.5 kg a 4 m/s (4 J) y a 8 m/s (16 J).
    'E:250|M:20|V:5', 'E:10|M:1/5|V:10', 'E:16|E:4|M:1/2|V:4|V:8',
    // Conservación: la pelota de 0.2 kg lanzada a 10 m/s: 10 J abajo; a 3 m, 6 J y 4 J; sube 5 m.
    'E:10|E:10|E:4|E:6|H:3|H:5|M:1/5|V:10',
    // Cuidado: 4 kg a 5 m/s, 50 J (no 20 J); el peso de 20 N a 3 m/s: 2 kg, 9 J (no 90 J).
    'E:20|E:50|M:4|V:5', 'E:9|E:90|M:2|P:20|V:3',
    // Ejemplo 1: la ciclista, 60 kg a 18 km/h (5 m/s), 750 J.
    'E:750|M:60|V:5|V:5',
    // Ejemplo 2: el niño de 30 kg en la resbaladilla lisa de 3 m de largo y 1.8 m de alto: 540 J, 6 m/s.
    'E:540|E:540|H:3|H:9/5|M:30|V:6'
  ];
  // La hoja de Gil «Física 8 — Energía» (examenes-pdf/fisica-8.html): sus problemas de energía, con sus
  // respuestas con g = 10 m/s². Tampoco salen aquí: es la hoja que el grupo resuelve a mano.
  var DE_LA_HOJA = [
    'E:45|M:1/10|V:30', 'E:400|M:2|V:20', 'E:100|M:4', 'E:640|M:1/125|V:400', 'E:126|M:7|V:6',
    'M:47/2|V:25/2', 'E:1000|M:20|V:10', 'E:200|M:3', 'P:9/2|V:15', 'E:65|H:13/10|M:5',
    'E:2400|H:6|M:40', 'E:4500|H:6|M:75', 'E:50|H:2|M:5/2', 'E:90|H:9/5|M:5', 'H:103|M:12/25|V:45',
    'E:19600|E:19600|E:19600|H:20|P:980', 'E:0|E:120|E:180|E:60|H:15|M:2/5|V:30'
  ];
  // La tarea del cuaderno (examenes-pdf/tarea-energia-mecanica.html): 148 huellas, de sus 148 ejercicios
  // (scratch/tareas/cuaderno/energia-mecanica/excluir-practica.json), armadas igual que las de arriba.
  var EN_LA_TAREA = [
    'E:108/25|H:36/5|M:3/50|V:12', 'E:1080|E:1080|H:9/5|P:600', 'E:108|E:42|H:5/2|H:7/10|M:6|V:6',
    'E:10|E:14|H:3|H:7/4|M:4/5|V:5', 'E:10|H:5/4|M:4/5|M:4/5', 'E:1116|H:9/5|M:62|V:6', 'E:12/25|M:3/50|V:4',
    'E:121/5|H:121/20|M:2/5|V:11', 'E:128|E:576|E:704|H:11/5|M:32|V:6', 'E:128|M:16|V:4',
    'E:1323|H:21/5|H:49/20|M:54|V:7', 'E:132|E:132|H:11/5|M:6', 'E:1344|H:16/5|H:7|M:42|V:8', 'E:13500|H:15/2|P:1800',
    'E:14/5|H:4/5|M:7/20|V:4', 'E:1400|E:896|H:16/5|H:5|M:28', 'E:1404|M:78|V:6|V:6', 'E:144/25|H:9/5|M:8/25|V:6',
    'E:144|H:9/5|M:8|V:6', 'E:147/10|H:49/20|M:3/5|V:7', 'E:147/10|H:8/5|H:81/20|M:3/5|V:7|V:9',
    'E:147/25|H:49/20|M:6/25|V:7', 'E:147/5|E:153/5|H:5|H:51/20|M:6/5|V:7', 'E:1472|H:16/5|M:46|V:8',
    'E:14|H:1/5|M:7|V:2', 'E:150|M:12|V:5', 'E:15|E:168/5|H:14/5|M:6/5|V:5|V:9', 'E:15|E:180|E:195|H:15|M:6/5|V:5',
    'E:16000|E:4000', 'E:1666|M:68|V:7|V:7', 'E:168|E:168|H:6/5|M:14', 'E:169/10|H:169/20|M:1/5|V:13',
    'E:18/5|E:18/5|M:4/5|V:3', 'E:18/5|M:1/20|V:12', 'E:180000|M:1600|V:15|V:15', 'E:1800|H:12/5|P:750',
    'E:180|E:1800|H:3/2|P:120', 'E:180|H:4|P:45', 'E:18|M:4/25|M:4/25|V:15', 'E:192/5|H:16/5|M:6/5|V:8',
    'E:204|E:4896|H:15/2|H:3/10|M:68|V:12', 'E:20|H:5/4|M:8/5|V:5', 'E:21/2|H:7/5|P:15/2',
    'E:21/5|H:6/5|M:7/20|M:7/20', 'E:210|H:3|M:7', 'E:21|M:21/50|P:21/5|V:10', 'E:220000|M:1100|V:20|V:20',
    'E:224|H:4/5|M:28|P:280|V:4', 'E:225/2|H:5/4|M:9|V:5', 'E:24/25|M:3/25|M:3/25|V:4', 'E:243/20|H:81/20|M:3/10|V:9',
    'E:243|M:6|V:9', 'E:24|E:49/5|H:6|M:2/5|V:13|V:7', 'E:24|M:3/4|V:8', 'E:25/2|E:80|H:1/2|H:37/10|M:5/2|V:8',
    'E:250000|E:62500|V:10|V:20', 'E:25200|E:25200|H:9|P:2800', 'E:264|H:12/5|M:11', 'E:27/10|H:3/5|P:9/2',
    'E:27/2|E:60|H:8|M:3/4|V:14|V:6', 'E:27/2|H:45/4|M:3/25|V:15', 'E:27/5|H:9/10|H:9/10|M:3/5|M:3/5',
    'E:270|H:9/2|P:60', 'E:288/5|H:36/5|M:4/5|V:12', 'E:288|E:864|M:48|V:6', 'E:28|E:567/10|H:2|M:7/5|V:11|V:9',
    'E:29/10|M:29/500|M:29/500|V:10', 'E:2|H:4/5|P:5/2', 'E:3/2|H:5/4|M:3/25|V:5',
    'E:35/2|E:84/5|H:24/5|M:7/20|V:10|V:14', 'E:35/4|H:5/4|M:7/10|V:5', 'E:36/5|E:81/20|H:9/20|M:9/10|V:4|V:5',
    'E:360|H:4|M:9', 'E:36|E:36|H:12/5|P:15', 'E:36|H:3/5|H:3/5|M:6', 'E:3744|H:36/5|M:52|V:12', 'E:378|H:27/10|M:14',
    'E:3872|H:121/20|H:25|M:64|V:11', 'E:39|H:3/5|M:13/2', 'E:400|H:5/2|M:16', 'E:40|H:4/5|M:5|V:4',
    'E:420|E:420|H:3/2|M:28', 'E:42|H:7/2|M:6/5', 'E:437500|M:1400|V:25|V:25',
    'E:44000|E:570240|M:220|V:20|V:20|V:20', 'E:45/2|M:9/5|V:5', 'E:45|M:5/2|V:6', 'E:48|M:6|V:4',
    'E:49/2|H:49/5|M:1/4|V:14', 'E:51/2|H:17/20|H:17/20|M:3', 'E:540|H:9/2|M:12',
    'E:55|E:77/2|H:17/2|H:7/2|M:11/10|V:10', 'E:56/5|H:8/5|P:7', 'E:585000|M:1300|M:5200|V:15|V:30',
    'E:5|H:1/5|M:5/2|V:2', 'E:63/10|M:7/20|P:7/2|V:6', 'E:637|H:49/20|M:26|V:7', 'E:63|M:14|V:3',
    'E:65000|M:1300|V:10', 'E:650|M:52|P:520|V:5', 'E:6525|H:40|H:45/4|M:58|V:15', 'E:680|M:85|P:850|V:4',
    'E:70|H:5|M:7/5', 'E:72|E:8|V:12|V:4', 'E:72|H:9/20|M:16|V:3', 'E:72|M:4|V:6', 'E:7700|H:14|M:55',
    'E:81/10|M:1/5|V:9', 'E:81/20|H:9/20|M:9/10|V:3', 'E:81/20|M:1/10|V:9', 'E:81/4|H:45/4|M:9/50|V:15',
    'E:81/5|M:2/5|V:9', 'E:81000|E:9000|V:10', 'E:8160|H:12|M:68', 'E:81|H:81/20|M:2|V:9', 'E:8400|H:12|P:700',
    'E:88/5|H:16/5|M:11/20|V:8', 'E:9/25|H:6/5|H:9/20|M:2/25|V:3', 'E:9/4|H:5/4|H:5/4|M:9/50|M:9/50|V:5',
    'E:9/4|M:1/2|V:3', 'E:900|M:72|V:5', 'E:9450|M:84|V:15', 'E:9600|H:16|M:60', 'E:96|E:96|H:3/2|H:4/5|M:12',
    'E:96|H:3|P:32', 'E:99|H:13/10|H:9/20|M:22|V:3', 'E:9|E:9000|M:9/200|M:9/200|M:9/200|V:20',
    'E:9|H:2|M:9/20|M:9/20', 'H:16/5|V:64|V:8', 'H:2|H:5|H:5/4|M:1/50|V:5', 'H:49/20|V:7', 'H:5/4|M:27/100|M:6|V:5',
    'V:15/2|V:5/2', 'V:15|V:30', 'V:2|V:8', 'V:3|V:6',
    'texto:dos carritos van igual de rápido, pero uno tiene el doble de masa. ¿cuántas veces más energía cinética lleva?',
    'texto:para llevar 16 veces más energía cinética, ¿cuántas veces más rápido debe correr un atleta?',
    'texto:sin aire, una piedra lanzada hacia arriba sube y vuelve a bajar.',
    'texto:sin contar el aire, una nuez cae de la rama de un nogal.',
    'texto:un auto frena hasta detenerse en una calle plana.',
    'texto:un ciclista deja de pedalear en una calle plana y se detiene poco a poco.',
    'texto:un niño baja por una resbaladilla rasposa y llega abajo más despacio que por una lisa.',
    'texto:un paracaidista baja con el paracaídas abierto, siempre a la misma rapidez.',
    'texto:una caja se desliza por el piso de la bodega y se detiene sola.',
    'texto:una canica baja por una pista muy lisa y sube del otro lado hasta la altura de la que salió.',
    'texto:una clavadista se deja caer de la plataforma; no cuentes el aire.',
    'texto:una pelota rebota en el piso, y en cada bote sube menos.'
  ];

  var A_SI = { 'km/h': [5, 18], 'm/s': [1, 1], km: [1000, 1], cm: [1, 100], m: [1, 1], kg: [1, 1], g: [1, 1000], J: [1, 1], N: [1, 1] };
  var DIM = { 'km/h': 'V', 'm/s': 'V', km: 'H', cm: 'H', m: 'H', kg: 'M', g: 'M', J: 'E', N: 'P' };
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var r = a % b; a = b; b = r; } return a || 1; }
  function razon(n, d) { var k = mcd(n, d); return [n / k, d / k]; }
  // «31.5» → [63, 2]; «1,350» → [1350, 1].
  function decimal(s) {
    var p = s.replace(/,/g, '').split('.');
    return razon(Number(p[0] + (p[1] || '')), p[1] ? Math.pow(10, p[1].length) : 1);
  }
  function plano(html) {
    return String(html || '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/[  ]/g, ' ');
  }
  // Las cantidades con unidad de un texto, ya en kg, m, m/s, N y J, y sin signo: ['H:5', 'M:2', …].
  // En «18 km/h» la fracción con tachas se lee como «km h»: por eso se aceptan los dos.
  function cantidades(html) {
    var t = plano(html).replace(/\d*√\d+/g, '√r').replace(/\bkm\s+h\b/g, 'km/h');
    var re = /(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)\s?(km\/h|m\/s|kg|km|cm|J|N|g|m)(?![A-Za-zÀ-ɏ²\/])/g;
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
    // Al caer, la masa se cancela: sin ella, también cuenta (si quedan tres).
    var sinMasa = todas.filter(function (c) { return c.charAt(0) !== 'M'; });
    return RESUELTOS.some(function (e) {
      return dentro(todas, e) || (bastan && dentro(datos, e)) || (sinMasa.length >= 3 && sinMasa.length < todas.length && dentro(sinMasa, e));
    });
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
  // De cabeza: cada número del enunciado y de la respuesta, con a lo más tres cifras significativas y
  // dos decimales (1,350 sí; 1,125 y 112.5 no). Las alturas de la lista amable (11.25 m) se valen.
  var AMABLES = { '11.25': true };
  function deCabeza(q) {
    var nums = plano(q.en + ' ' + q.ok).match(/\d[\d,]*(?:\.\d+)?/g) || [];
    return nums.every(function (n) {
      if (AMABLES[n]) return true;
      var p = n.replace(/,/g, '').split('.');
      var c = (p[0] + (p[1] || '')).replace(/^0+/, '').replace(/0+$/, '').length;
      return c <= 3 && (!p[1] || p[1].length <= 2);
    });
  }
  function intenta(fn, tema) {
    var p = null, respaldo = null;
    for (var i = 0; i < 400; i++) {
      var q = fn();
      if (!q || !deCabeza(q) || !suficientes(q) || !datosExactos(q.datos)) continue;
      if (!repite(q)) { p = q; break; }
      respaldo = respaldo || q;
    }
    return arma(p || respaldo, tema);
  }
  // Cada dato y cada resultado se escribe exacto, con dos decimales o menos (0.45 × 25 ÷ 2 = 5.625 no).
  function datosExactos(d) {
    return Object.keys(d || {}).every(function (k) {
      var x = d[k];
      return typeof x !== 'number' ? (Array.isArray(x) ? x.every(exacto) : true) : exacto(x);
    });
  }
  function nivelValido(n) { return n === 2 || n === 3 ? n : 1; }
  function elige(lista) { return azar(lista); }

  /* ==================================================================
     energia-cinetica · E_c = mv²/2
     ================================================================== */
  // Lo que se mueve. masa(m): el sujeto con su masa; su: sin la masa; va: el verbo; tras: lo que va
  // después de la rapidez. ms en kg y vs en m/s, de verdad.
  function deMasa(su) { return function (m) { return su + ' de ' + con(m, 'kg'); }; }
  var MOVILES = [
    { su: 'Una corredora', ms: [45, 50, 55, 60], vs: [3, 4, 5, 6, 7, 8], va: 'corre' },
    { su: 'Un corredor', ms: [60, 70, 75, 80, 90], vs: [3, 4, 5, 6, 7, 8], va: 'corre' },
    { su: 'Un perro', ms: [10, 15, 20, 25, 30, 40], vs: [2, 4, 5, 6, 8, 10], va: 'corre' },
    { su: 'Una bicicleta con su ciclista', masa: function (m) { return 'Una bicicleta con su ciclista, de ' + con(m, 'kg') + ' en total,'; },
      ms: [60, 70, 80, 90, 100], vs: [5, 6, 7, 8, 9, 10], va: 'va' },
    { su: 'Un balón de futbol', ms: [0.4, 0.45], vs: [4, 6, 8, 10, 12, 20], va: 'vuela' },
    { su: 'Una pelota', ms: [0.1, 0.2, 0.3, 0.4, 0.5], vs: [2, 4, 5, 6, 8, 10, 12, 15, 20], va: 'va' },
    { su: 'Un auto', ms: [800, 900, 1000, 1200, 1500], vs: [10, 15, 20, 25, 30], va: 'va' },
    { su: 'Una moto con su piloto', masa: function (m) { return 'Una moto con su piloto, de ' + con(m, 'kg') + ' en total,'; },
      ms: [200, 250, 300], vs: [10, 15, 20, 25, 30], va: 'va' },
    { su: 'Una caja', ms: [5, 10, 20, 30, 40, 50], vs: [1, 2, 3], va: 'va', tras: ' sobre una banda transportadora' }
  ];
  function movil() {
    var c = azar(MOVILES);
    return { c: c, m: azar(c.ms), v: azar(c.vs), masa: (c.masa || deMasa(c.su)), tras: c.tras || '' };
  }
  // E_c = mv²/2, con los pasos de pizarrón: primero el cuadrado, luego por la masa y luego entre 2.
  function cuentaEc(m, v) {
    return F_EC + ' = ' + fr(fmt(m) + ' × ' + fmt(v) + '²', '2') + ' = ' + fr(por(m, v * v), '2') + ' = <b>' + con(m * v * v / 2, 'J') + '</b>';
  }
  function falsasEc(m, v, e) {
    return [
      si(m * v / 2, { h: con(m * v / 2, 'J'), err: 'Falta el cuadrado: la rapidez va al cuadrado, ' + fmt(v) + '² = ' + fmt(v * v) + '.' }),
      si(m * v * v, { h: con(m * v * v, 'J'), err: 'Falta dividir entre 2: ' + F_EC + '.' }),
      si(m * v, { h: con(m * v, 'J'), err: 'Multiplicaste la rapidez por 2. Va al cuadrado: ' + fmt(v) + '² = ' + fmt(v) + ' × ' + fmt(v) + ' = ' + fmt(v * v) + '.' }),
      si(cuadrado(m * v) / 2, { h: con(cuadrado(m * v) / 2, 'J'), err: 'Sólo la rapidez va al cuadrado, no la masa: ' + F_EC + '.' }),
      { h: con(e, 'N'), err: EN_J }
    ];
  }

  // La energía, con la masa y la rapidez.
  function ecE() {
    var x = movil(), m = x.m, v = x.v, e = m * v * v / 2;
    return {
      en: x.masa(m) + ' ' + x.c.va + ' a ' + con(v, 'm/s') + x.tras + '. ¿Qué energía cinética lleva?',
      ok: con(e, 'J'),
      falsas: falsasEc(m, v, e),
      pasos: ['Datos: m = ' + con(m, 'kg') + ' y v = ' + con(v, 'm/s') + '. Buscas ' + EC + '.', cuentaEc(m, v) + '.'],
      datos: { tipo: 'ec', m: m, v: v, e: e, pide: 'e' }
    };
  }
  // La masa, con la energía y la rapidez.
  function ecM() {
    var x = movil(), m = x.m, v = x.v, e = m * v * v / 2;
    return {
      en: x.c.su + ' ' + x.c.va + ' a ' + con(v, 'm/s') + x.tras + ' y lleva ' + con(e, 'J') + ' de energía cinética. ¿Cuál es su masa?',
      ok: con(m, 'kg'),
      falsas: [
        si(e / (v * v), { h: con(e / (v * v), 'kg'), err: 'Falta el 2: de ' + F_EC + ', m = ' + fr('2' + EC, 'v²') + '.' }),
        si(2 * e / v, { h: con(2 * e / v, 'kg'), err: 'La rapidez va al cuadrado: se divide entre v² = ' + fmt(v * v) + '.' }),
        si(e * v * v / 2, { h: con(e * v * v / 2, 'kg'), err: 'Despeja: m = ' + fr('2' + EC, 'v²') + '. Se divide entre v², no se multiplica.' }, 100000),
        si(v * v / (2 * e), { h: con(v * v / (2 * e), 'kg'), err: 'Volteaste la fracción: m = ' + fr('2' + EC, 'v²') + ', la energía arriba.' }),
        { h: con(m, 'N'), err: 'La masa se mide en kg; los newtons son del peso.' }
      ],
      pasos: ['Datos: ' + EC + ' = ' + con(e, 'J') + ' y v = ' + con(v, 'm/s') + '. Buscas m.',
        'De ' + F_EC + ': m = ' + fr('2' + EC, 'v²') + ' = ' + fr('2 × ' + fmt(e), fmt(v) + '²') + ' = ' + fr(fmt(2 * e), fmt(v * v)) + ' = <b>' + con(m, 'kg') + '</b>.'],
      datos: { tipo: 'ec', m: m, v: v, e: e, pide: 'm' }
    };
  }
  // La rapidez: primero v², al final la raíz.
  function falsasV(m, v, e) {
    return [
      { h: con(v * v, 'm/s'), err: 'Falta la raíz: v² = ' + fmt(v * v) + ', así que v = √' + fmt(v * v) + ' = ' + con(v, 'm/s') + '.' },
      si(v * v / 2, { h: con(v * v / 2, 'm/s'), err: 'Dividiste ' + EC + ' entre m: falta el 2 y la raíz. v² = ' + fr('2' + EC, 'm') + '.' }),
      si(v / 2, { h: con(v / 2, 'm/s'), err: 'El 2 va arriba: v² = ' + fr('2' + EC, 'm') + ', no ' + fr(EC, '2m') + '.' }),
      si(m * v, { h: con(m * v, 'm/s'), err: 'La masa divide: v² = ' + fr('2' + EC, 'm') + '.' }, 1000)
    ];
  }
  function pasosV(m, v, e, mTexto) {
    return ['Datos: ' + EC + ' = ' + con(e, 'J') + ' y m = ' + (mTexto || con(m, 'kg')) + '. Buscas v.',
      'De ' + F_EC + ': v² = ' + fr('2' + EC, 'm') + ' = ' + fr('2 × ' + fmt(e), fmt(m)) + ' = ' + fmt(v * v) + '.',
      'Falta la raíz: v = √' + fmt(v * v) + ' = <b>' + con(v, 'm/s') + '</b>.'];
  }
  function ecV() {
    var x = movil(), m = x.m, v = x.v, e = m * v * v / 2;
    return {
      en: x.masa(m) + ' lleva ' + con(e, 'J') + ' de energía cinética' + x.tras + '. ¿A qué rapidez ' + x.c.va + '?',
      ok: con(v, 'm/s'),
      falsas: falsasV(m, v, e),
      pasos: pasosV(m, v, e),
      datos: { tipo: 'ec', m: m, v: v, e: e, pide: 'v' }
    };
  }

  // Nivel 2 y 3: pelotas, con la masa en gramos.
  var PELOTAS = [
    { su: 'Una pelota de béisbol', gs: [140, 150], vs: [10, 15, 20, 25, 30], va: 'va' },
    { su: 'Una pelota de tenis', gs: [50, 60], vs: [10, 15, 20, 25, 30], va: 'va' },
    { su: 'Un balón de futbol', gs: [400, 450], vs: [4, 6, 8, 10, 12, 20], va: 'vuela' },
    { su: 'Un balón de basquetbol', gs: [600, 650], vs: [2, 4, 5, 6, 8, 10], va: 'va' },
    { su: 'Una pelota', gs: [100, 200, 250, 300, 400, 500], vs: [2, 4, 5, 6, 8, 10, 12, 15, 20], va: 'va' },
    { su: 'Un frisbi', gs: [150, 175], vs: [4, 6, 8, 10, 12], va: 'vuela' }
  ];
  function ecGramos() {
    var c = azar(PELOTAS), g = azar(c.gs), v = azar(c.vs), m = g / 1000, e = m * v * v / 2;
    return {
      en: c.su + ' de ' + con(g, 'g') + ' ' + c.va + ' a ' + con(v, 'm/s') + '. ¿Qué energía cinética lleva?',
      ok: con(e, 'J'),
      falsas: [
        si(g * v * v / 2, { h: con(g * v * v / 2, 'J'), err: 'Convierte antes de sustituir: ' + pasaG(g) + '.' }),
        si(g / 100 * v * v / 2, { h: con(g / 100 * v * v / 2, 'J'), err: 'Kilo es mil: los g se dividen entre 1,000. ' + pasaG(g) + '.' }),
        si(m * v * v, { h: con(m * v * v, 'J'), err: 'Falta dividir entre 2: ' + F_EC + '.' }),
        si(m * v / 2, { h: con(m * v / 2, 'J'), err: 'Falta el cuadrado: ' + fmt(v) + '² = ' + fmt(v * v) + '.' })
      ],
      pasos: ['m = ' + pasaG(g) + ' y v = ' + con(v, 'm/s') + '.', cuentaEc(m, v) + '.'],
      datos: { tipo: 'ec', m: m, v: v, e: e, pide: 'e' }
    };
  }
  // Nivel 3: la rapidez, con la masa en gramos.
  function ecVGramos() {
    var c = azar(PELOTAS), g = azar(c.gs), v = azar(c.vs), m = g / 1000, e = m * v * v / 2;
    var p = {
      en: c.su + ' de ' + con(g, 'g') + ' lleva ' + con(e, 'J') + ' de energía cinética. ¿A qué rapidez ' + c.va + '?',
      ok: con(v, 'm/s'),
      falsas: falsasV(m, v, e),
      pasos: pasosV(m, v, e, pasaG(g)),
      datos: { tipo: 'ec', m: m, v: v, e: e, pide: 'v' }
    };
    p.falsas[3] = null;
    return p;
  }
  // Nivel 2: la rapidez en km/h, con dos paréntesis.
  var RAPIDOS = [
    { su: 'Un auto', ms: [800, 900, 1000, 1200, 1500], ks: [36, 54, 72, 90, 108], va: 'va' },
    { su: 'Una camioneta', ms: [1500, 2000, 2500], ks: [36, 54, 72, 90], va: 'va' },
    { su: 'Una moto con su piloto', masa: function (m) { return 'Una moto con su piloto, de ' + con(m, 'kg') + ' en total,'; }, ms: [200, 250, 300], ks: [36, 54, 72, 90, 108], va: 'va' },
    { su: 'Una bicicleta con su ciclista', masa: function (m) { return 'Una bicicleta con su ciclista, de ' + con(m, 'kg') + ' en total,'; }, ms: [70, 80, 90, 100], ks: [18, 36], va: 'va' },
    { su: 'Un caballo con su jinete', masa: function (m) { return 'Un caballo con su jinete, de ' + con(m, 'kg') + ' en total,'; }, ms: [500, 600], ks: [18, 36, 54], va: 'galopa' }
  ];
  function ecKmh() {
    var c = azar(RAPIDOS), m = azar(c.ms), k = azar(c.ks), v = k * 5 / 18, e = m * v * v / 2;
    return {
      en: (c.masa || deMasa(c.su))(m) + ' ' + c.va + ' a ' + con(k, 'km/h') + '. ¿Qué energía cinética lleva?',
      ok: con(e, 'J'),
      falsas: [
        si(m * k * k / 2, { h: con(m * k * k / 2, 'J'), err: 'Convierte antes de sustituir: ' + pasaKmh(k) + '.' }),
        si(m * v * v, { h: con(m * v * v, 'J'), err: 'Falta dividir entre 2: ' + F_EC + '.' }),
        si(m * v / 2, { h: con(m * v / 2, 'J'), err: 'Falta el cuadrado: ' + fmt(v) + '² = ' + fmt(v * v) + '.' }),
        si(m * v, { h: con(m * v, 'J'), err: 'Multiplicaste la rapidez por 2. Va al cuadrado: ' + fmt(v) + '² = ' + fmt(v * v) + '.' })
      ],
      pasos: ['m = ' + con(m, 'kg') + ' y v = ' + pasaKmh(k) + '.', cuentaEc(m, v) + '.'],
      datos: { tipo: 'ec', m: m, v: v, e: e, pide: 'e' }
    };
  }
  // Nivel 3: con el peso en N; primero la masa, m = P/g.
  var PESADOS = [
    { su: 'Un perro que pesa', ps: [100, 150, 200, 250, 300], vs: [2, 4, 5, 6, 8], va: 'corre' },
    { su: 'Una corredora que pesa', ps: [450, 500, 550, 600], vs: [3, 4, 5, 6, 7, 8], va: 'corre' },
    { su: 'Un corredor que pesa', ps: [600, 700, 750, 800], vs: [3, 4, 5, 6, 7, 8], va: 'corre' },
    { su: 'Un balón que pesa', ps: [4, 5, 6], vs: [4, 6, 8, 10, 12, 20], va: 'vuela' },
    { su: 'Una caja que pesa', ps: [50, 100, 200, 300, 400], vs: [1, 2, 3], va: 'va', tras: ' sobre una banda transportadora' }
  ];
  function ecPeso() {
    var c = azar(PESADOS), p = azar(c.ps), v = azar(c.vs), m = p / G, e = m * v * v / 2, tras = c.tras || '';
    return {
      en: c.su + ' ' + con(p, 'N') + ' ' + c.va + ' a ' + con(v, 'm/s') + tras + '. ¿Qué energía cinética lleva?',
      ok: con(e, 'J'),
      falsas: [
        si(p * v * v / 2, { h: con(p * v * v / 2, 'J'), err: 'En ' + EC + ' va la masa, no el peso: primero m = ' + fr('P', 'g') + ' = ' + fr(fmt(p), '10') + ' = ' + con(m, 'kg') + '.' }),
        si(p * G * v * v / 2, { h: con(p * G * v * v / 2, 'J'), err: 'La masa es P ÷ g, no P × g: m = ' + fr(fmt(p), '10') + ' = ' + con(m, 'kg') + '.' }),
        si(m * v * v, { h: con(m * v * v, 'J'), err: 'Falta dividir entre 2: ' + F_EC + '.' }),
        si(m * v / 2, { h: con(m * v / 2, 'J'), err: 'Falta el cuadrado: ' + fmt(v) + '² = ' + fmt(v * v) + '.' })
      ],
      pasos: ['Te dan el peso: primero m = ' + fr('P', 'g') + ' = ' + fr(fmt(p), '10') + ' = ' + con(m, 'kg') + '.', cuentaEc(m, v) + '.'],
      datos: { tipo: 'ec', m: m, v: v, e: e, pide: 'e', peso: p }
    };
  }
  // Nivel 3: el doble, el triple o la mitad de rapidez.
  var VECES = [
    { k: 2, dice: 'el doble de rapidez' }, { k: 3, dice: 'el triple de rapidez' }, { k: 0.5, dice: 'la mitad de rapidez' }
  ];
  function ecVeces() {
    var x = movil(), m = x.m, v1 = x.v, z = azar(VECES), v2 = v1 * z.k, e1 = m * v1 * v1 / 2, e2 = e1 * z.k * z.k;
    if (!exacto(v2) || v2 > Math.max.apply(null, x.c.vs)) return null;
    var k2 = z.k * z.k, sube = z.k > 1;
    return {
      en: x.masa(m) + ' lleva ' + con(e1, 'J') + ' de energía cinética a ' + con(v1, 'm/s') + x.tras + '. ¿Qué energía cinética lleva a ' + con(v2, 'm/s') + '?',
      ok: con(e2, 'J'),
      falsas: [
        si(e1 * z.k, { h: con(e1 * z.k, 'J'), err: 'La rapidez va al cuadrado: con ' + z.dice + ', la energía cambia ' + (sube ? fmt(k2) + ' veces' : 'a la cuarta parte') + ', no ' + (sube ? fmt(z.k) : 'a la mitad') + '.' }),
        si(e1 * z.k * k2, { h: con(e1 * z.k * k2, 'J'), err: 'Es al cuadrado, no al cubo: ' + (sube ? fmt(z.k) + '² = ' + fmt(k2) : '(½)² = ¼') + '.' }),
        si(e1 / k2, { h: con(e1 / k2, 'J'), err: 'Al revés: con ' + (sube ? 'más' : 'menos') + ' rapidez, la energía ' + (sube ? 'crece' : 'baja') + '.' }),
        { h: con(e1, 'J'), err: 'La energía cinética cambia con la rapidez: ' + F_EC + '.' }
      ],
      pasos: [(sube ? 'Con ' + z.dice + ', la energía es ' + fmt(z.k) + '² = ' + fmt(k2) + ' veces mayor' : 'Con ' + z.dice + ', la energía es (½)² = ¼ de la que llevaba') + ': la rapidez va al cuadrado.',
        EC + ' = ' + (sube ? por(e1, k2) : fr(fmt(e1), '4')) + ' = <b>' + con(e2, 'J') + '</b>. Con la masa da lo mismo: ' + cuentaEc(m, v2).replace(/<\/?b>/g, '') + '.'],
      datos: { tipo: 'ec', m: m, v: v2, e: e2, pide: 'e', e1: e1, v1: v1 }
    };
  }

  function genCinetica(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(elige([ecE, ecE, ecM]), 'Energía cinética');
    if (nivel === 2) return intenta(elige([ecV, ecV, ecGramos, ecKmh]), 'Energía cinética');
    return intenta(elige([ecPeso, ecVeces, ecVGramos]), 'Energía cinética');
  }

  /* ==================================================================
     energia-potencial · E_p = mgh
     ================================================================== */
  // Qué está alto y dónde: «Una maceta de 2 kg está en un balcón, a 6 m del suelo». ms en kg y hs en m.
  var ALTOS = [
    { su: 'Una maceta', ms: [1, 2, 3, 4, 5], hs: [3, 4, 5, 6, 8, 10, 12, 15], en: 'en un balcón', del: 'del suelo' },
    { su: 'Un libro', ms: [0.5, 1, 1.5, 2], hs: [1.5, 2, 2.5], en: 'en un librero', del: 'del piso' },
    { su: 'Una clavadista', ms: [45, 50, 55, 60], hs: [1, 3, 5, 10], en: 'en un trampolín', del: 'del agua' },
    { su: 'Un clavadista', ms: [60, 65, 70, 75, 80], hs: [1, 3, 5, 10], en: 'en una plataforma', del: 'del agua' },
    { su: 'Una caja', ms: [5, 10, 15, 20, 25, 30, 40, 50], hs: [0.5, 1, 1.5, 2, 2.5], en: 'en un estante', del: 'del piso' },
    { su: 'Una cubeta con agua', ms: [8, 10, 12, 15, 20], hs: [3, 6, 9], en: 'en una azotea', del: 'del suelo' },
    { su: 'Un elevador', ms: [500, 600, 800, 1000], hs: [3, 6, 9, 12, 15], en: 'en un piso', del: 'de la planta baja' },
    { su: 'Una niña', ms: [20, 25, 30, 35, 40], hs: [1.5, 2, 2.5, 3], en: 'arriba de una resbaladilla', del: 'del suelo' }
  ];
  function alto() { var c = azar(ALTOS); return { c: c, m: azar(c.ms), h: azar(c.hs) }; }
  function donde(c, h) { return c.en + ', a ' + con(h, 'm') + ' ' + c.del; }
  function cuentaEp(m, h) { return EP + ' = mgh = ' + fmt(m) + ' × 10 × ' + fmt(h) + ' = <b>' + con(m * G * h, 'J') + '</b>'; }
  function falsasEp(m, h, e) {
    return [
      si(m * h, { h: con(m * h, 'J'), err: 'Falta la g: ' + EP + ' = mgh, con g = 10 m/s².' }),
      si(m * G, { h: con(m * G, 'J'), err: 'Ése es el peso, P = mg = ' + con(m * G, 'N') + '. Falta multiplicarlo por la altura.' }),
      si(e / 2, { h: con(e / 2, 'J'), err: EP + ' no se divide entre 2; el ÷ 2 es de ' + EC + '.' }),
      { h: con(e, 'N'), err: EN_J }
    ];
  }

  // La energía, con la masa y la altura.
  function epE() {
    var x = alto(), m = x.m, h = x.h, e = m * G * h;
    return {
      en: x.c.su + ' de ' + con(m, 'kg') + ' está ' + donde(x.c, h) + '. ¿Qué energía potencial tiene?',
      ok: con(e, 'J'),
      falsas: falsasEp(m, h, e),
      pasos: ['Datos: m = ' + con(m, 'kg') + ' y h = ' + con(h, 'm') + '. Buscas ' + EP + '.', cuentaEp(m, h) + '.'],
      datos: { tipo: 'ep', m: m, h: h, e: e, pide: 'e' }
    };
  }
  // Con el peso: ya trae la g, E_p = Ph.
  var CON_PESO = [
    { su: 'Una caja que pesa', ps: [50, 100, 150, 200, 300, 400], hs: [0.5, 1, 1.5, 2, 2.5], en: 'en un estante', del: 'del piso' },
    { su: 'Una piedra que pesa', ps: [5, 10, 20, 40, 50], hs: [2, 3, 5, 8, 10], en: 'en la orilla de un barranco', del: 'del fondo' },
    { su: 'Una maceta que pesa', ps: [10, 20, 30, 40, 50], hs: [3, 4, 5, 6, 8, 10], en: 'en un balcón', del: 'del suelo' },
    { su: 'Una viga que pesa', ps: [1000, 1500, 2000, 3000], hs: [3, 6, 9, 12], en: 'colgada de una grúa', del: 'del suelo' }
  ];
  function conPeso() { var c = azar(CON_PESO); return { c: c, p: azar(c.ps), h: azar(c.hs) }; }
  function epPeso() {
    var x = conPeso(), p = x.p, h = x.h, e = p * h;
    return {
      en: x.c.su + ' ' + con(p, 'N') + ' está ' + donde(x.c, h) + '. ¿Qué energía potencial tiene?',
      ok: con(e, 'J'),
      falsas: [
        si(p * G * h, { h: con(p * G * h, 'J'), err: 'El peso ya trae la g: P = mg, así que ' + EP + ' = Ph = ' + por(p, h) + '.' }),
        si(p * h / G, { h: con(p * h / G, 'J'), err: 'No se divide entre g: con el peso, ' + EP + ' = Ph = ' + por(p, h) + '.' }),
        si(p * h / 2, { h: con(p * h / 2, 'J'), err: EP + ' no se divide entre 2; el ÷ 2 es de ' + EC + '.' }),
        { h: con(e, 'N'), err: EN_J }
      ],
      pasos: ['Te dan el peso, que ya trae la g: ' + EP + ' = mgh = Ph.', EP + ' = ' + por(p, h) + ' = <b>' + con(e, 'J') + '</b>.'],
      datos: { tipo: 'ep', m: p / G, h: h, e: e, pide: 'e', peso: p }
    };
  }
  // Nivel 2: la altura, con la energía y la masa.
  function falsasH(m, h, e) {
    return [
      si(e / m, { h: con(e / m, 'm'), err: 'Falta la g: h = ' + fr(EP, 'mg') + ' = ' + fr(fmt(e), fmt(m) + ' × 10') + '.' }, 1000),
      si(e / G, { h: con(e / G, 'm'), err: 'Falta la masa: h = ' + fr(EP, 'mg') + '.' }, 1000),
      si(m * G / e, { h: con(m * G / e, 'm'), err: 'Volteaste la fracción: h = ' + fr(EP, 'mg') + ', la energía arriba.' }),
      si(e * m * G, { h: con(e * m * G, 'm'), err: 'Despeja: h = ' + fr(EP, 'mg') + '. Se divide, no se multiplica.' }, 1000)
    ];
  }
  function pasosH(m, h, e) {
    return ['Datos: ' + EP + ' = ' + con(e, 'J') + ' y m = ' + con(m, 'kg') + '. Buscas h.',
      'De ' + EP + ' = mgh: h = ' + fr(EP, 'mg') + ' = ' + fr(fmt(e), fmt(m) + ' × 10') + ' = ' + fr(fmt(e), fmt(m * G)) + ' = <b>' + con(h, 'm') + '</b>.'];
  }
  function epH() {
    var x = alto(), m = x.m, h = x.h, e = m * G * h;
    return {
      en: x.c.su + ' de ' + con(m, 'kg') + ' está ' + x.c.en + ' y tiene ' + con(e, 'J') + ' de energía potencial. ¿A qué altura ' + x.c.del + ' está?',
      ok: con(h, 'm'),
      falsas: falsasH(m, h, e),
      pasos: pasosH(m, h, e),
      datos: { tipo: 'ep', m: m, h: h, e: e, pide: 'h' }
    };
  }
  // Nivel 2: la masa, con la energía y la altura.
  function epM() {
    var x = alto(), m = x.m, h = x.h, e = m * G * h;
    return {
      en: x.c.su + ' está ' + donde(x.c, h) + ', y tiene ' + con(e, 'J') + ' de energía potencial. ¿Cuál es su masa?',
      ok: con(m, 'kg'),
      falsas: [
        si(e / h, { h: con(e / h, 'kg'), err: 'Ése es el peso: P = ' + fr(EP, 'h') + ' = ' + con(e / h, 'N') + '. La masa es m = ' + fr('P', 'g') + '.' }),
        si(e / G, { h: con(e / G, 'kg'), err: 'Falta la altura: m = ' + fr(EP, 'gh') + '.' }),
        si(G * h / e, { h: con(G * h / e, 'kg'), err: 'Volteaste la fracción: m = ' + fr(EP, 'gh') + ', la energía arriba.' }),
        si(e * G * h, { h: con(e * G * h, 'kg'), err: 'Despeja: m = ' + fr(EP, 'gh') + '. Se divide, no se multiplica.' }, 100000)
      ],
      pasos: ['Datos: ' + EP + ' = ' + con(e, 'J') + ' y h = ' + con(h, 'm') + '. Buscas m.',
        'De ' + EP + ' = mgh: m = ' + fr(EP, 'gh') + ' = ' + fr(fmt(e), '10 × ' + fmt(h)) + ' = ' + fr(fmt(e), fmt(G * h)) + ' = <b>' + con(m, 'kg') + '</b>.'],
      datos: { tipo: 'ep', m: m, h: h, e: e, pide: 'm' }
    };
  }
  // Nivel 2: la masa en gramos.
  var LIGEROS = [
    { su: 'Un libro', gs: [200, 300, 400, 500, 600, 800], hs: [1.5, 2, 2.5], en: 'en un librero', del: 'del piso' },
    { su: 'Una manzana', gs: [150, 200, 250], hs: [2, 3, 4, 5], en: 'en la rama de un árbol', del: 'del suelo' },
    { su: 'Un celular', gs: [150, 200, 250], hs: [0.8, 1, 1.2, 1.5], en: 'sobre un mueble', del: 'del piso' },
    { su: 'Una pelota', gs: [100, 200, 300, 400, 500], hs: [1, 1.5, 2, 2.5, 3], en: 'en una repisa', del: 'del piso' },
    { su: 'Un foco', gs: [50, 100], hs: [2, 2.5, 3], en: 'en el techo', del: 'del piso' }
  ];
  function epGramos() {
    var c = azar(LIGEROS), g = azar(c.gs), h = azar(c.hs), m = g / 1000, e = m * G * h;
    return {
      en: c.su + ' de ' + con(g, 'g') + ' está ' + c.en + ', a ' + con(h, 'm') + ' ' + c.del + '. ¿Qué energía potencial tiene?',
      ok: con(e, 'J'),
      falsas: [
        si(g * G * h, { h: con(g * G * h, 'J'), err: 'Convierte antes de sustituir: ' + pasaG(g) + '.' }),
        si(g / 100 * G * h, { h: con(g / 100 * G * h, 'J'), err: 'Kilo es mil: los g se dividen entre 1,000. ' + pasaG(g) + '.' }),
        si(m * h, { h: con(m * h, 'J'), err: 'Falta la g: ' + EP + ' = mgh, con g = 10 m/s².' }),
        si(e / 2, { h: con(e / 2, 'J'), err: EP + ' no se divide entre 2; el ÷ 2 es de ' + EC + '.' })
      ],
      pasos: ['m = ' + pasaG(g) + ' y h = ' + con(h, 'm') + '.', cuentaEp(m, h) + '.'],
      datos: { tipo: 'ep', m: m, h: h, e: e, pide: 'e' }
    };
  }
  // Nivel 3: la altura, con el peso.
  function epPesoH() {
    var x = conPeso(), p = x.p, h = x.h, e = p * h;
    return {
      en: x.c.su + ' ' + con(p, 'N') + ' está ' + x.c.en + ' y tiene ' + con(e, 'J') + ' de energía potencial. ¿A qué altura ' + x.c.del + ' está?',
      ok: con(h, 'm'),
      falsas: [
        si(e / (p * G), { h: con(e / (p * G), 'm'), err: 'El peso ya trae la g: h = ' + fr(EP, 'P') + ' = ' + fr(fmt(e), fmt(p)) + '.' }),
        si(e * G / p, { h: con(e * G / p, 'm'), err: 'No se multiplica por g: con el peso, h = ' + fr(EP, 'P') + '.' }, 1000),
        si(p / e, { h: con(p / e, 'm'), err: 'Volteaste la fracción: h = ' + fr(EP, 'P') + ', la energía arriba.' }),
        si(e / (p / G), { h: con(e / (p / G), 'm'), err: 'Dividiste entre la masa, ' + con(p / G, 'kg') + ': con el peso, h = ' + fr(EP, 'P') + '.' }, 1000)
      ],
      pasos: ['Con el peso, ' + EP + ' = Ph, así que h = ' + fr(EP, 'P') + '.', 'h = ' + fr(fmt(e), fmt(p)) + ' = <b>' + con(h, 'm') + '</b>.'],
      datos: { tipo: 'ep', m: p / G, h: h, e: e, pide: 'h', peso: p }
    };
  }
  // Nivel 3: el trabajo para subirlo se queda guardado como E_p.
  var SUBIDAS = [
    { su: 'Una grúa sube una viga de', ms: [200, 300, 400, 500], hs: [3, 6, 9, 12, 15], hace: 'hace', sube: 'la sube' },
    { su: 'Un albañil sube una cubeta con mezcla de', ms: [10, 12, 15, 20], hs: [3, 6], hace: 'hace', sube: 'la sube' },
    { su: 'Subes una caja de', ms: [4, 5, 6, 8, 10, 12, 15, 20], hs: [1, 1.2, 1.5, 2], hace: 'haces', sube: 'la subes' },
    { su: 'Un elevador sube a una persona de', ms: [50, 60, 70, 80], hs: [3, 6, 9, 12, 15], hace: 'hace', sube: 'la sube' }
  ];
  function epTrabajo() {
    var c = azar(SUBIDAS), m = azar(c.ms), h = azar(c.hs), e = m * G * h;
    return {
      en: c.su + ' ' + con(m, 'kg') + ' y ' + c.hace + ' un trabajo de ' + con(e, 'J') + '. ¿A qué altura ' + c.sube + '?',
      ok: con(h, 'm'),
      falsas: falsasH(m, h, e),
      pasos: ['El trabajo para subirlo, T = mgh, se queda guardado como ' + EP + ' = ' + con(e, 'J') + '.'].concat(pasosH(m, h, e).slice(1)),
      datos: { tipo: 'ep', m: m, h: h, e: e, pide: 'h' }
    };
  }
  // Nivel 3: la altura sobre otra referencia.
  var REFERENCIAS = [
    { su: 'Una lámpara', ms: [1, 1.5, 2, 2.5, 3], hs: [2, 2.1, 2.2, 2.3, 2.4, 2.5], verbo: 'cuelga', ref: 'una mesa', alto: [0.7, 0.75, 0.8], pide: 'la mesa' },
    { su: 'Un cuadro', ms: [2, 3, 4, 5], hs: [1.8, 2, 2.2], verbo: 'cuelga', ref: 'un sillón', alto: [0.4, 0.5, 0.6], pide: 'el sillón' },
    { su: 'Una maceta', ms: [2, 3, 4, 5], hs: [6, 8, 9, 10, 12], verbo: 'está en un balcón', ref: 'un toldo', alto: [2.5, 3, 4], pide: 'el toldo' }
  ];
  function epRef() {
    var c = azar(REFERENCIAS), m = azar(c.ms), H = azar(c.hs), r = azar(c.alto), h = Math.round((H - r) * 100) / 100, e = m * G * h;
    if (h <= 0) return null;
    return {
      en: c.su + ' de ' + con(m, 'kg') + ' ' + c.verbo + ' a ' + con(H, 'm') + ' del piso, arriba de ' + c.ref + ' de ' + con(r, 'm') + ' de alto. ¿Qué energía potencial tiene sobre ' + c.pide + '?',
      ok: con(e, 'J'),
      falsas: [
        si(m * G * H, { h: con(m * G * H, 'J'), err: 'Ésa es sobre el piso. Sobre ' + c.pide + ', h = ' + fmt(H) + ' − ' + fmt(r) + ' = ' + con(h, 'm') + '.' }),
        si(m * G * r, { h: con(m * G * r, 'J'), err: ('Usaste la altura de ' + c.pide).replace('de el ', 'del ') + '. Lo que cuenta es lo que está arriba de ella: h = ' + fmt(H) + ' − ' + fmt(r) + ' = ' + con(h, 'm') + '.' }),
        si(m * G * (H + r), { h: con(m * G * (H + r), 'J'), err: 'Las alturas se restan: h = ' + fmt(H) + ' − ' + fmt(r) + ' = ' + con(h, 'm') + '.' }),
        si(m * h, { h: con(m * h, 'J'), err: 'Falta la g: ' + EP + ' = mgh, con g = 10 m/s².' })
      ],
      pasos: ['La altura sobre ' + c.pide + ': h = ' + fmt(H) + ' − ' + fmt(r) + ' = ' + con(h, 'm') + '.', cuentaEp(m, h) + '.'],
      datos: { tipo: 'ep', m: m, h: h, e: e, pide: 'e', ref: [H, r] }
    };
  }

  function genPotencial(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(elige([epE, epE, epE, epPeso]), 'Energía potencial');
    if (nivel === 2) return intenta(elige([epH, epH, epM, epM, epGramos]), 'Energía potencial');
    return intenta(elige([epPesoH, epTrabajo, epRef, epRef]), 'Energía potencial');
  }

  /* ==================================================================
     energia-conservacion · E_m = E_c + E_p, sin fricción
     ================================================================== */
  // Las alturas amables: v² = 20h da una rapidez entera.
  var AMABLE = { 0.2: 2, 0.45: 3, 0.8: 4, 1.25: 5, 1.8: 6, 2.45: 7, 3.2: 8, 5: 10, 7.2: 12, 11.25: 15, 20: 20 };
  function rapidezDe(h) { return AMABLE[h]; }
  // Lo que cae desde el reposo: cae(m, h) arma la frase; llega: a dónde.
  var CAIDAS = [
    { ms: [1, 2, 3, 4, 5], hs: [3.2, 5, 7.2, 11.25], llega: 'al suelo',
      cae: function (m, h) { return 'Una maceta de ' + con(m, 'kg') + ' se cae de un balcón, a ' + con(h, 'm') + ' del suelo.'; } },
    { ms: [0.1, 0.2, 0.25], hs: [1.8, 2.45, 3.2], llega: 'al suelo',
      cae: function (m, h) { return 'Una manzana de ' + con(m, 'kg') + ' se desprende de una rama, a ' + con(h, 'm') + ' del suelo.'; } },
    { ms: [0.5, 1, 2], hs: [5, 7.2, 11.25, 20], llega: 'al agua',
      cae: function (m, h) { return 'Sueltas una piedra de ' + con(m, 'kg') + ' en la boca de un pozo, a ' + con(h, 'm') + ' del agua.'; } },
    { ms: [50, 60, 64, 70, 80], hs: [5], llega: 'al agua',
      cae: function (m, h) { return 'Un clavadista de ' + con(m, 'kg') + ' se deja caer desde una plataforma a ' + con(h, 'm') + ' del agua.'; } },
    { ms: [0.1, 0.2, 0.25, 0.4, 0.5], hs: [0.8, 1.25, 1.8], llega: 'al piso',
      cae: function (m, h) { return 'Sueltas una pelota de ' + con(m, 'kg') + ' desde ' + con(h, 'm') + ' de altura.'; } },
    { ms: [20, 25, 30, 35, 36, 40], hs: [1.25, 1.8, 2.45, 3.2], llega: 'abajo',
      cae: function (m, h) { return 'Un niño de ' + con(m, 'kg') + ' se suelta desde arriba de una resbaladilla lisa de ' + con(h, 'm') + ' de alto.'; } }
  ];
  function caida() { var c = azar(CAIDAS); return { c: c, m: azar(c.ms), h: azar(c.hs) }; }
  // Raíz exacta (o null): para el error de olvidar la m de un lado, v = √(2mgh) = v√m.
  function raizExacta(x) { var r = Math.round(Math.sqrt(x) * 100) / 100; return Math.abs(r * r - x) < 1e-9 ? r : null; }
  // Los pasos de la caída: arriba toda es potencial, abajo toda es cinética, y se despeja v.
  function pasosCaida(m, h, v, llega) {
    var e = m * G * h;
    return [
      '1, arriba, en reposo: ' + EC1 + ' = 0 y ' + EP1 + ' = ' + fmt(m) + ' × 10 × ' + fmt(h) + ' = ' + con(e, 'J') + '. 2, ' + llega + ': ' + EP2 + ' = 0, así que ' + EC2 + ' = ' + con(e, 'J') + '.',
      fr(fmt(m) + 'v²', '2') + ' = ' + fmt(e) + ', así que v² = ' + fr('2 × ' + fmt(e), fmt(m)) + ' = ' + fmt(v * v) + ' y v = √' + fmt(v * v) + ' = <b>' + con(v, 'm/s') + '</b>.'
    ];
  }
  function falsasCaida(m, h, v) {
    var rm = raizExacta(m);
    return [
      { h: con(v * v, 'm/s'), err: 'Falta la raíz: v² = ' + fmt(v * v) + ', así que v = √' + fmt(v * v) + ' = ' + con(v, 'm/s') + '.' },
      { h: con(v * v / 2, 'm/s'), err: 'Falta el ÷ 2 de ' + EC + ' y la raíz: de mgh = ' + fr('mv²', '2') + ', v² = ' + fmt(v * v) + ' y v = ' + con(v, 'm/s') + '.' },
      si(m * G * h, { h: con(m * G * h, 'J'), err: 'Ésa es la energía, ' + EP + ' = mgh. Falta igualarla a ' + fr('mv²', '2') + ' y despejar v.' }),
      rm && rm !== 1 ? si(v * rm, { h: con(v * rm, 'm/s'), err: 'La m va de los dos lados y se cancela: mgh = ' + fr('mv²', '2') + '.' }, 1000) : null
    ];
  }
  // Nivel 1: la rapidez al llegar abajo, desde el reposo.
  function csV() {
    var x = caida(), m = x.m, h = x.h, v = rapidezDe(h);
    return {
      en: x.c.cae(m, h) + ' ¿Con qué rapidez llega ' + x.c.llega + '?',
      ok: con(v, 'm/s'),
      falsas: falsasCaida(m, h, v),
      pasos: pasosCaida(m, h, v, x.c.llega),
      datos: { tipo: 'cae', m: m, h0: h, h1: 0, v: v, pide: 'v', e0: m * G * h }
    };
  }
  // Nivel 1: la energía cinética abajo.
  function csEcAbajo() {
    var x = caida(), m = x.m, h = x.h, e = m * G * h;
    return {
      en: x.c.cae(m, h) + ' ¿Qué energía cinética tiene justo al llegar ' + x.c.llega + '?',
      ok: con(e, 'J'),
      falsas: [
        { h: con(0, 'J'), err: 'Abajo lo que vale 0 es ' + EP + '. Toda la potencial se volvió cinética.' },
        si(e / 2, { h: con(e / 2, 'J'), err: 'No se divide entre 2: toda la ' + EP + ' de arriba, mgh, se vuelve ' + EC + '.' }),
        si(m * h, { h: con(m * h, 'J'), err: 'Falta la g: arriba, ' + EP + ' = mgh, con g = 10 m/s².' }),
        si(m * G, { h: con(m * G, 'J'), err: 'Ése es el peso, mg, en N. Falta multiplicarlo por la altura.' })
      ],
      pasos: ['Arriba, en reposo: ' + EC1 + ' = 0 y ' + EP1 + ' = ' + fmt(m) + ' × 10 × ' + fmt(h) + ' = ' + con(e, 'J') + '.',
        'Abajo, ' + EP2 + ' = 0, y ' + EMEC + ' no cambia: ' + EC2 + ' = <b>' + con(e, 'J') + '</b>.'],
      datos: { tipo: 'cae', m: m, h0: h, h1: 0, ec: e, pide: 'ec' }
    };
  }
  // Lo que se lanza hacia arriba. ms en kg y vs en m/s; la altura máxima es v²/20.
  var LANZADOS = [
    { su: 'Lanzas hacia arriba una pelota', ms: [0.1, 0.2, 0.3, 0.4, 0.5], vs: [4, 5, 6, 8, 10, 12, 15, 20] },
    { su: 'Una niña lanza hacia arriba una pelota', ms: [0.1, 0.2, 0.25, 0.5], vs: [4, 5, 6, 8, 10, 12] },
    { su: 'Un malabarista lanza hacia arriba una clava', ms: [0.2, 0.25, 0.3], vs: [4, 5, 6, 8] },
    { su: 'Lanzas hacia arriba una piedra', ms: [0.2, 0.4, 0.5, 1], vs: [6, 8, 10, 12, 15, 20] },
    { su: 'Un portero despeja hacia arriba un balón', ms: [0.4, 0.45], vs: [10, 12, 15, 20] }
  ];
  function lanzado() { var c = azar(LANZADOS); return { c: c, m: azar(c.ms), v: azar(c.vs) }; }
  function lanza(c, m, v) { return c.su + ' de ' + con(m, 'kg') + ' a ' + con(v, 'm/s') + '.'; }
  // Nivel 1: la potencial arriba.
  function csEpArriba() {
    var x = lanzado(), m = x.m, v = x.v, e = m * v * v / 2;
    return {
      en: lanza(x.c, m, v) + ' ¿Qué energía potencial tiene en lo más alto?',
      ok: con(e, 'J'),
      falsas: [
        { h: con(0, 'J'), err: 'Arriba, v = 0: lo que vale 0 es ' + EC + '. Toda se volvió potencial.' },
        si(m * v * v, { h: con(m * v * v, 'J'), err: 'Falta dividir entre 2: abajo, ' + F_EC + '.' }),
        si(m * v / 2, { h: con(m * v / 2, 'J'), err: 'Falta el cuadrado: ' + fmt(v) + '² = ' + fmt(v * v) + '.' }),
        si(m * v, { h: con(m * v, 'J'), err: 'Multiplicaste la rapidez por 2. Va al cuadrado: ' + fmt(v) + '² = ' + fmt(v * v) + '.' })
      ],
      pasos: ['Abajo toda es cinética: ' + cuentaEc(m, v).replace(/<\/?b>/g, '') + '.',
        'Arriba, v = 0: toda es potencial, ' + EP + ' = <b>' + con(e, 'J') + '</b>.'],
      datos: { tipo: 'sube', m: m, v0: v, h1: v * v / 20, ep: e, pide: 'ep' }
    };
  }
  // Nivel 2: la altura máxima.
  function csHmax() {
    var x = lanzado(), m = x.m, v = x.v, h = v * v / 20, e = m * v * v / 2;
    return {
      en: lanza(x.c, m, v) + ' ¿Hasta qué altura sube?',
      ok: con(h, 'm'),
      falsas: [
        si(v * v / 10, { h: con(v * v / 10, 'm'), err: 'Falta el ÷ 2 de ' + EC + ': mgh = ' + fr('mv²', '2') + '.' }, 1000),
        si(v / 20, { h: con(v / 20, 'm'), err: 'La rapidez va al cuadrado: ' + fmt(v) + '² = ' + fmt(v * v) + '.' }),
        si(v * v / 2, { h: con(v * v / 2, 'm'), err: 'Falta la g: mgh = ' + fr('mv²', '2') + ', con g = 10 m/s².' }, 1000),
        si(e, { h: con(e, 'm'), err: 'Ésa es la energía, ' + con(e, 'J') + '. Arriba es toda potencial: ' + fmt(m) + ' × 10 × h = ' + fmt(e) + '.' }, 1000)
      ],
      pasos: ['Abajo: ' + EC1 + ' = ' + fr(fmt(m) + ' × ' + fmt(v) + '²', '2') + ' = ' + con(e, 'J') + '.',
        'Arriba, v = 0 y toda es potencial: ' + fmt(m) + ' × 10 × h = ' + fmt(e) + ', así que h = ' + fr(fmt(e), fmt(m * G)) + ' = <b>' + con(h, 'm') + '</b>.'],
      datos: { tipo: 'sube', m: m, v0: v, h1: h, pide: 'h', e0: e }
    };
  }
  // Nivel 2: la cinética a media altura, al caer.
  var BAJAN = [
    { su: 'Una maceta', ms: [1, 2, 3, 4, 5], h0s: [6, 8, 9, 10, 12, 15], cae: 'se cae de un balcón', del: 'del suelo' },
    { su: 'Una piedra', ms: [0.5, 1, 2], h0s: [10, 15, 20], cae: 'se suelta en un pozo', del: 'del agua' },
    { su: 'Un clavadista', ms: [50, 60, 70, 80], h0s: [5, 10], cae: 'se deja caer de una plataforma', del: 'del agua' }
  ];
  function csEcMedia() {
    var c = azar(BAJAN), m = azar(c.ms), h0 = azar(c.h0s), h1 = azar([1, 2, 3, 4, 5, 6, 8]);
    if (h1 >= h0) return null;
    var e0 = m * G * h0, ep = m * G * h1, ec = e0 - ep;
    return {
      en: c.su + ' de ' + con(m, 'kg') + ' ' + c.cae + ', a ' + con(h0, 'm') + ' ' + c.del + '. ¿Qué energía cinética lleva a ' + con(h1, 'm') + ' ' + c.del + '?',
      ok: con(ec, 'J'),
      falsas: [
        si(ep, { h: con(ep, 'J'), err: 'Ésa es su ' + EP + ' a ' + con(h1, 'm') + '. La cinética es lo que ya perdió: ' + fmt(e0) + ' − ' + fmt(ep) + '.' }),
        si(e0, { h: con(e0, 'J'), err: 'Ésa es toda la energía. A ' + con(h1, 'm') + ' todavía le queda ' + EP + ' = ' + con(ep, 'J') + '.' }),
        si(e0 + ep, { h: con(e0 + ep, 'J'), err: 'Se resta: ' + EC2 + ' = ' + fmt(e0) + ' − ' + fmt(ep) + '.' }),
        si(e0 / 2, { h: con(e0 / 2, 'J'), err: 'No está a la mitad de la altura: a ' + con(h1, 'm') + ', ' + EP + ' = ' + con(ep, 'J') + '.' })
      ],
      pasos: ['1, arriba, en reposo: ' + EMEC + ' = ' + EP1 + ' = ' + fmt(m) + ' × 10 × ' + fmt(h0) + ' = ' + con(e0, 'J') + '.',
        '2, a ' + con(h1, 'm') + ': ' + EP2 + ' = ' + fmt(m) + ' × 10 × ' + fmt(h1) + ' = ' + con(ep, 'J') + ', así que ' + EC2 + ' = ' + fmt(e0) + ' − ' + fmt(ep) + ' = <b>' + con(ec, 'J') + '</b>.'],
      datos: { tipo: 'cae', m: m, h0: h0, h1: h1, ec: ec, pide: 'ec' }
    };
  }
  // Nivel 2: la cinética a media altura, al subir.
  function csEcLanzada() {
    var x = lanzado(), m = x.m, v = x.v, hmax = v * v / 20, h1 = azar([0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]);
    if (h1 >= hmax) return null;
    var e0 = m * v * v / 2, ep = m * G * h1, ec = e0 - ep;
    return {
      en: lanza(x.c, m, v) + ' ¿Qué energía cinética tiene cuando va a ' + con(h1, 'm') + ' de altura?',
      ok: con(ec, 'J'),
      falsas: [
        si(e0, { h: con(e0, 'J'), err: 'Ésa es la de abajo. Al subir gana ' + EP + ' = ' + con(ep, 'J') + ' y pierde lo mismo de cinética.' }),
        si(ep, { h: con(ep, 'J'), err: 'Ésa es su ' + EP + ' a ' + con(h1, 'm') + '. Le queda ' + EC2 + ' = ' + fmt(e0) + ' − ' + fmt(ep) + '.' }),
        si(e0 + ep, { h: con(e0 + ep, 'J'), err: 'Se resta: lo que gana de potencial lo pierde de cinética.' }),
        si(m * v * v - ep, { h: con(m * v * v - ep, 'J'), err: 'Abajo falta dividir entre 2: ' + EC1 + ' = ' + fr(fmt(m) + ' × ' + fmt(v) + '²', '2') + ' = ' + con(e0, 'J') + '.' })
      ],
      pasos: ['1, abajo: ' + EP1 + ' = 0 y ' + EC1 + ' = ' + fr(fmt(m) + ' × ' + fmt(v) + '²', '2') + ' = ' + con(e0, 'J') + '.',
        '2, a ' + con(h1, 'm') + ': ' + EP2 + ' = ' + fmt(m) + ' × 10 × ' + fmt(h1) + ' = ' + con(ep, 'J') + ', así que ' + EC2 + ' = ' + fmt(e0) + ' − ' + fmt(ep) + ' = <b>' + con(ec, 'J') + '</b>.'],
      datos: { tipo: 'sube', m: m, v0: v, h1: h1, ec: ec, pide: 'ec' }
    };
  }
  // Nivel 2: la potencial a media altura, si se sabe la cinética.
  function csEpMedia() {
    var x = lanzado(), m = x.m, v = x.v, hmax = v * v / 20, h1 = azar([0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]);
    if (h1 >= hmax) return null;
    var e0 = m * v * v / 2, ep = m * G * h1, ec = e0 - ep;
    return {
      en: lanza(x.c, m, v) + ' Cuando su ' + EC + ' es de ' + con(ec, 'J') + ', ¿cuánto vale su ' + EP + '?',
      ok: con(ep, 'J'),
      falsas: [
        si(ec, { h: con(ec, 'J'), err: 'Ésa es la cinética. Juntas suman ' + EMEC + ' = ' + con(e0, 'J') + ': ' + EP2 + ' = ' + fmt(e0) + ' − ' + fmt(ec) + '.' }),
        si(e0, { h: con(e0, 'J'), err: 'Ésa es toda la energía. Le falta restarle la cinética que todavía lleva.' }),
        si(e0 + ec, { h: con(e0 + ec, 'J'), err: 'Se resta: ' + EC2 + ' + ' + EP2 + ' = ' + con(e0, 'J') + '.' }),
        si(m * v * v - ec, { h: con(m * v * v - ec, 'J'), err: 'Abajo falta dividir entre 2: ' + EC1 + ' = ' + con(e0, 'J') + '.' })
      ],
      pasos: ['Abajo toda es cinética: ' + EMEC + ' = ' + fr(fmt(m) + ' × ' + fmt(v) + '²', '2') + ' = ' + con(e0, 'J') + '.',
        EMEC + ' no cambia: ' + EP2 + ' = ' + fmt(e0) + ' − ' + fmt(ec) + ' = <b>' + con(ep, 'J') + '</b>.'],
      datos: { tipo: 'sube', m: m, v0: v, h1: h1, ec: ec, ep: ep, pide: 'ep' }
    };
  }
  // Nivel 3: la rapidez a media altura, al caer: lo que ya cayó es h0 − h1.
  function csVMedia() {
    var c = azar(BAJAN), m = azar(c.ms), cayo = azar([1.25, 1.8, 3.2, 5, 7.2]), h1 = azar([0.45, 0.8, 1, 1.25, 1.8, 2, 3, 3.2, 4, 5]);
    var h0 = Math.round((cayo + h1) * 100) / 100, v = rapidezDe(cayo);
    if (h0 > 20) return null;
    var e0 = m * G * h0, ep = m * G * h1, ec = e0 - ep;
    var v1 = AMABLE[h1], v0 = AMABLE[h0];
    return {
      en: c.su + ' de ' + con(m, 'kg') + ' ' + c.cae + ', a ' + con(h0, 'm') + ' ' + c.del + '. ¿Con qué rapidez va cuando está a ' + con(h1, 'm') + ' ' + c.del + '?',
      ok: con(v, 'm/s'),
      falsas: [
        { h: con(v * v, 'm/s'), err: 'Falta la raíz: v² = ' + fmt(v * v) + ', así que v = ' + con(v, 'm/s') + '.' },
        v1 ? { h: con(v1, 'm/s'), err: 'Usaste la altura a la que va. Lo que cuenta es lo que ya cayó: ' + fmt(h0) + ' − ' + fmt(h1) + ' = ' + con(cayo, 'm') + '.' } : null,
        v0 ? { h: con(v0, 'm/s'), err: 'Ésa es la rapidez al llegar abajo. A ' + con(h1, 'm') + ' sólo ha caído ' + con(cayo, 'm') + '.' } : null,
        si(ec, { h: con(ec, 'J'), err: 'Ésa es la energía, ' + EC2 + '. Falta igualarla a ' + fr('mv²', '2') + ' y despejar v.' }),
        { h: con(v * v / 2, 'm/s'), err: 'Falta el ÷ 2 de ' + EC + ' y la raíz: v² = ' + fmt(v * v) + ' y v = ' + con(v, 'm/s') + '.' }
      ],
      pasos: ['1, arriba: ' + EP1 + ' = ' + fmt(m) + ' × 10 × ' + fmt(h0) + ' = ' + con(e0, 'J') + '. 2, a ' + con(h1, 'm') + ': ' + EP2 + ' = ' + con(ep, 'J') + ' y ' + EC2 + ' = ' + fmt(e0) + ' − ' + fmt(ep) + ' = ' + con(ec, 'J') + '.',
        fr(fmt(m) + 'v²', '2') + ' = ' + fmt(ec) + ', así que v² = ' + fr('2 × ' + fmt(ec), fmt(m)) + ' = ' + fmt(v * v) + ' y v = <b>' + con(v, 'm/s') + '</b>.'],
      datos: { tipo: 'cae', m: m, h0: h0, h1: h1, v: v, pide: 'v', e0: e0, ep: ep, ec: ec }
    };
  }
  // Nivel 3: la resbaladilla lisa; en E_p va la altura, no el largo.
  function csResbaladilla() {
    var m = azar([20, 25, 30, 35, 36, 40]), h = azar([1.25, 1.8, 2.45, 3.2]), v = rapidezDe(h);
    var L = azar([2 * h, h * 5 / 3, h * 5 / 4]);
    if (!exacto(L) || cifras(L) > 3) return null;
    var e = m * G * h, vL = raizExacta(20 * L);
    var quien = azar(['Un niño', 'Una niña']);
    return {
      en: quien + ' de ' + con(m, 'kg') + ' se suelta desde arriba de una resbaladilla lisa de ' + con(L, 'm') + ' de largo y ' + con(h, 'm') + ' de alto. ¿Con qué rapidez llega abajo?',
      ok: con(v, 'm/s'),
      falsas: [
        { h: con(v * v, 'm/s'), err: 'Falta la raíz: v² = ' + fmt(v * v) + ', así que v = ' + con(v, 'm/s') + '.' },
        vL ? { h: con(vL, 'm/s'), err: 'En ' + EP + ' va la altura, ' + con(h, 'm') + ', no el largo de la resbaladilla.' } : null,
        si(e, { h: con(e, 'J'), err: 'Ésa es la energía, ' + EP1 + ' = ' + con(e, 'J') + '. Falta igualarla a ' + fr('mv²', '2') + ' y despejar v.' }),
        si(m * G * L, { h: con(m * G * L, 'J'), err: 'Usaste el largo: en ' + EP + ' va la altura, ' + con(h, 'm') + '. Y falta despejar v.' }),
        { h: con(v * v / 2, 'm/s'), err: 'Falta el ÷ 2 de ' + EC + ' y la raíz: v² = ' + fmt(v * v) + ' y v = ' + con(v, 'm/s') + '.' }
      ],
      pasos: pasosCaida(m, h, v, 'abajo').map(function (p, i) { return i ? p : 'El largo no se usa: en ' + EP + ' va la altura. ' + p; }),
      datos: { tipo: 'cae', m: m, h0: h, h1: 0, v: v, pide: 'v', largo: L, e0: e }
    };
  }
  // Nivel 3: la rapidez al subir: lo que gana de potencial lo pierde de cinética.
  var SUBEN_V = [[10, 6, 3.2], [10, 8, 1.8], [12, 8, 4], [10, 4, 4.2], [8, 6, 1.4], [12, 6, 5.4], [15, 9, 7.2], [15, 12, 4.05], [20, 12, 12.8], [20, 16, 7.2], [6, 4, 1], [8, 4, 2.4], [10, 2, 4.8], [12, 4, 6.4]];
  function csArriba() {
    var x = lanzado(), m = x.m, z = azar(SUBEN_V), v0 = z[0], v1 = z[1], h1 = z[2];
    if (Math.abs((v0 * v0 - v1 * v1) / 20 - h1) > 1e-9 || x.c.vs.indexOf(v0) < 0) return null;
    var e0 = m * v0 * v0 / 2, ep = m * G * h1, ec = e0 - ep, caeDe = AMABLE[h1];
    return {
      en: lanza(x.c, m, v0) + ' ¿Con qué rapidez va cuando está a ' + con(h1, 'm') + ' de altura?',
      ok: con(v1, 'm/s'),
      falsas: [
        { h: con(v1 * v1, 'm/s'), err: 'Falta la raíz: v² = ' + fmt(v1 * v1) + ', así que v = ' + con(v1, 'm/s') + '.' },
        caeDe && v0 - caeDe > 0 ? { h: con(v0 - caeDe, 'm/s'), err: 'Las rapideces no se restan: se restan las energías. ' + EC2 + ' = ' + fmt(e0) + ' − ' + fmt(ep) + ' = ' + con(ec, 'J') + '.' } : null,
        caeDe ? { h: con(caeDe, 'm/s'), err: 'Ésa es la rapidez con que llegaría si cayera desde ' + con(h1, 'm') + '. Al subir se resta: ' + EC2 + ' = ' + fmt(e0) + ' − ' + fmt(ep) + '.' } : null,
        { h: con(v0, 'm/s'), err: 'Al subir gana ' + EP + ' y pierde lo mismo de ' + EC + ': va más lento.' },
        si(ec, { h: con(ec, 'J'), err: 'Ésa es la energía, ' + EC2 + '. Falta igualarla a ' + fr('mv²', '2') + ' y despejar v.' })
      ],
      pasos: ['1, abajo: ' + EC1 + ' = ' + fr(fmt(m) + ' × ' + fmt(v0) + '²', '2') + ' = ' + con(e0, 'J') + '. 2, a ' + con(h1, 'm') + ': ' + EP2 + ' = ' + con(ep, 'J') + ' y ' + EC2 + ' = ' + fmt(e0) + ' − ' + fmt(ep) + ' = ' + con(ec, 'J') + '.',
        fr(fmt(m) + 'v²', '2') + ' = ' + fmt(ec) + ', así que v² = ' + fr('2 × ' + fmt(ec), fmt(m)) + ' = ' + fmt(v1 * v1) + ' y v = <b>' + con(v1, 'm/s') + '</b>.'],
      datos: { tipo: 'sube', m: m, v0: v0, h1: h1, v: v1, pide: 'v', e0: e0, ec: ec }
    };
  }
  // Nivel 3: el columpio, sin fricción: abajo toda es cinética; en los extremos, toda es potencial.
  function csColumpio() {
    var m = azar([18, 20, 25, 30, 35, 40]), quien = azar(['Una niña', 'Un niño']), h = azar([0.2, 0.45, 0.8, 1.25]), v = rapidezDe(h);
    var sube = Math.random() < 0.5, e = m * G * h;
    if (sube) {
      return {
        en: quien + ' de ' + con(m, 'kg') + ' en un columpio pasa por el punto más bajo a ' + con(v, 'm/s') + '. Sin fricción, ¿hasta qué altura sube sobre ese punto?',
        ok: con(h, 'm'),
        falsas: [
          si(v * v / 10, { h: con(v * v / 10, 'm'), err: 'Falta el ÷ 2 de ' + EC + ': mgh = ' + fr('mv²', '2') + '.' }),
          si(v / 20, { h: con(v / 20, 'm'), err: 'La rapidez va al cuadrado: ' + fmt(v) + '² = ' + fmt(v * v) + '.' }),
          si(v * v / 2, { h: con(v * v / 2, 'm'), err: 'Falta la g: mgh = ' + fr('mv²', '2') + ', con g = 10 m/s².' }),
          si(e, { h: con(e, 'm'), err: 'Ésa es la energía, en J. Arriba es toda potencial: ' + fmt(m) + ' × 10 × h = ' + fmt(e) + '.' }, 1000)
        ],
        pasos: ['Abajo toda es cinética: ' + cuentaEc(m, v).replace(/<\/?b>/g, '') + '.',
          'En el extremo, v = 0 y toda es potencial: ' + fmt(m) + ' × 10 × h = ' + fmt(e) + ', así que h = ' + fr(fmt(e), fmt(m * G)) + ' = <b>' + con(h, 'm') + '</b>.'],
        datos: { tipo: 'sube', m: m, v0: v, h1: h, pide: 'h', e0: e }
      };
    }
    var p = {
      en: quien + ' de ' + con(m, 'kg') + ' se suelta en un columpio desde ' + con(h, 'm') + ' arriba de su punto más bajo. Sin fricción, ¿con qué rapidez pasa por abajo?',
      ok: con(v, 'm/s'),
      falsas: falsasCaida(m, h, v),
      pasos: pasosCaida(m, h, v, 'abajo'),
      datos: { tipo: 'cae', m: m, h0: h, h1: 0, v: v, pide: 'v', e0: e }
    };
    return p;
  }

  function genConservacion(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(elige([csV, csV, csEcAbajo, csEpArriba]), 'Conservación');
    if (nivel === 2) return intenta(elige([csHmax, csHmax, csEcMedia, csEcLanzada, csEpMedia]), 'Conservación');
    return intenta(elige([csVMedia, csResbaladilla, csArriba, csColumpio]), 'Conservación');
  }

  M.GENERADORES['energia-cinetica'] = genCinetica;
  M.GENERADORES['energia-potencial'] = genPotencial;
  M.GENERADORES['energia-conservacion'] = genConservacion;

  // Para las pruebas: los formatos y el filtro de lo ya resuelto.
  M.energia = {
    fmt: fmt, exacto: exacto, repite: repite, cantidades: cantidades, huella: huella, claveTexto: claveTexto,
    YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA, AMABLE: AMABLE
  };
})();
