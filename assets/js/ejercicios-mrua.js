/*
 * ejercicios-mrua.js — Física, semana 10: «Movimiento rectilíneo uniformemente acelerado», con la
 * caída libre y el tiro vertical. Generadores para la práctica sin fin y el reto relámpago.
 *
 * Se carga después de ejercicios-motor.js y ejercicios-fisica.js: usa los ayudantes de
 * M.fisica (armar, azar…). Cuatro generadores, con tres niveles cada uno. Las fórmulas son las de
 * Gil: v_f = v_0 + at, d = v_0t + ½at² y v_f² − v_0² = 2ad; g = 10 m/s².
 *
 *   mrua-acelerar   v_f = v_0 + at: la aceleración, la velocidad final o el tiempo.
 *                   1 · en m/s y s, acelerando o frenando
 *                   2 · con km/h, que se pasan a m/s con dos paréntesis
 *                   3 · de regreso a km/h, dos velocidades en km/h, un minuto acelerando
 *   mrua-distancia  d = v_0t + ½at² y v_f² − v_0² = 2ad.
 *                   1 · desde el reposo o con v_0; la velocidad tras recorrer d; la pista que hace falta
 *                   2 · frenar: la distancia hasta detenerse (también desde km/h) o en unos segundos
 *                   3 · la aceleración con dos velocidades y una distancia, el trapecio de la v–t,
 *                       el tiempo para recorrer d desde el reposo
 *   mrua-caida      caída libre: v_0 = 0 y a = g = 10 m/s².
 *                   1 · con el tiempo, la velocidad o la altura; el tiempo para llegar a una
 *                       velocidad; la masa no importa
 *                   2 · con la altura, el tiempo o la velocidad con que llega
 *                   3 · cuánto cae entre dos instantes (1, 3, 5, 7…); la altura para llegar a una
 *                       rapidez dada en km/h; a qué altura va después de unos segundos
 *   mrua-tiro       tiro vertical, como en la hoja de Gil: hacia arriba es positivo, arriba v_f = 0 y
 *                   a = g = −10 m/s², con las mismas tres fórmulas (sin t = v_0/g ni h = v_0²/2g).
 *                   1 · el tiempo de subida y la altura máxima
 *                   2 · la velocidad o la altura en un instante; el tiempo en el aire
 *                   3 · con qué velocidad lanzar para subir h; arriba v = 0 pero a = −10 m/s²; con
 *                       qué velocidad vuelve a la mano; en qué dos instantes pasa por una altura
 *
 * Todos los números salen para hacer de cabeza. Cada opción falsa es un error real, con su
 * explicación: olvidar v_0, sumar las velocidades, multiplicar en vez de dividir, el signo de la
 * aceleración al frenar o al subir, no convertir los km/h o voltear sus paréntesis, el medio o el
 * cuadrado de ½at², la raíz de v_f² = 2ad, el tiempo de subida contra el de todo el vuelo… Si un
 * error no da un número limpio, no se ofrece: se buscan otros datos.
 * Lo que la lección ya resuelve no sale aquí: ver YA_RESUELTOS (ahí se agregan los de la tarea).
 * M.mrua queda expuesto para las pruebas.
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
  // Se escribe exacto con dos decimales o menos (sin «≈») y no es infinito.
  function exacto(x) { return isFinite(x) && Math.abs(x * 100 - Math.round(x * 100)) < 1e-6; }
  function entero(x) { return isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9; }
  function con(x, u) { return fmt(x) + NB + u; }
  // Lo que tiene dirección lleva su signo: +10 m/s, −10 m/s.
  function sig(x) { return (x > 0 ? '+' : '') + fmt(x); }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  // Un número negativo dentro de una cuenta va entre paréntesis: × (−5).
  function pn(x) { return x < 0 ? '(' + fmt(x) + ')' : fmt(x); }
  function minus(q) { return q.charAt(0).toLowerCase() + q.slice(1); }
  var V0 = 'v<sub>0</sub>', VF = 'v<sub>f</sub>', HMAX = 'h<sub>máx</sub>', MEDIO = fr('1', '2');
  var F_VF = VF + ' = ' + V0 + ' + at', F_D = 'd = ' + V0 + 't + ' + MEDIO + 'at²', F_V2 = VF + '² ' + MENOS + ' ' + V0 + '² = 2ad';

  // km/h ↔ m/s con dos paréntesis, como en Conversiones y MRU: uno para la distancia y otro para el tiempo.
  function par(html) { return '<span class="conv-pot"><span class="conv-par">(</span>' + html + '<span class="conv-par">)</span></span>'; }
  var KM_A_M = par(fr('1,000' + NB + 'm', '1' + NB + 'km')), H_A_S = par(fr('1' + NB + 'h', '3,600' + NB + 's'));
  var M_A_KM = par(fr('1' + NB + 'km', '1,000' + NB + 'm')), S_A_H = par(fr('3,600' + NB + 's', '1' + NB + 'h'));
  var KMH = { 18: 5, 36: 10, 54: 15, 72: 20, 90: 25, 108: 30, 144: 40 };
  var A_KMH = { 5: 18, 10: 36, 15: 54, 20: 72, 25: 90, 30: 108, 40: 144 };
  function pasaKmh(kmh) { return 'A m/s, con dos paréntesis: ' + con(kmh, 'km/h') + NB + KM_A_M + H_A_S + ' = ' + con(KMH[kmh], 'm/s') + '.'; }
  function regresaKmh(v) { return 'De regreso a km/h, con los paréntesis volteados: ' + con(v, 'm/s') + NB + M_A_KM + S_A_H + ' = ' + con(A_KMH[v], 'km/h') + '.'; }

  /* ---------- Lo que ya está resuelto en la lección (y en la tarea) no sale aquí ----------
     Cada ejercicio se reduce a las cantidades con unidad de su enunciado y de su respuesta, en m, s,
     m/s y m/s², sin signo y ordenadas: «A:5|L:90|T:6|V:30» (A aceleración, L distancia o altura,
     T tiempo, V velocidad). Una entrada de la lista junta todo lo que la lección (o la tarea) dice de
     un mismo movimiento, con sus respuestas; los «0» de «parte del reposo» o «se detiene» no cuentan.
     Un ejercicio de aquí la repite si todas sus cantidades (datos y respuesta) están en ella, o si
     sus datos (dos o más, de dos clases distintas) están en ella aunque pregunte otra cosa.
     Las de la tarea se agregan igual: M.mrua.huella('<enunciado>', '<respuestas>') da la entrada de
     un ejercicio (con todas sus respuestas juntas). */
  var YA_RESUELTOS = [
    // Idea central, la v–t de la regla y la trampa del ½at²: de 10 a 30 m/s en 5 s, a = 4 m/s², 100 m.
    'A:4|L:100|T:5|V:10|V:30',
    // Idea central y la trampa de frenar: de 20 a 8 m/s en 4 s, a = −3 m/s².
    'A:3|T:4|V:20|V:8',
    // El carrito de la escena: desde el reposo con a = 2 m/s², cada segundo.
    'A:2|L:1|T:1|V:2', 'A:2|L:4|T:2|V:4', 'A:2|L:9|T:3|V:6', 'A:2|L:16|T:4|V:8',
    // La pelota de la escena: sale a 10 m/s, sube 1 s y 5 m, vuelve a los 2 s a 10 m/s.
    'L:5|T:1|T:2|V:10|V:10',
    // Las unidades (54 km/h = 15 m/s) y la trampa de convertir: del reposo a 54 km/h en 5 s, a = 3 m/s².
    'V:15|V:15', 'A:3|T:5|V:15',
    // Caída libre: tarda 2 s, cae 20 m y llega a 20 m/s.
    'L:20|T:2|V:20',
    // Ejemplo 1: de 108 km/h a 0 en 6 s, a = −5 m/s² y 90 m.
    'A:5|L:90|T:6|V:30',
    // Ejemplo 2: la pelota a 15 m/s sube 1.5 s y 11.25 m, y vuelve a los 3 s a 15 m/s.
    'L:45/4|T:3/2|T:3|V:15|V:15',
    // La tarea del cuaderno (examenes-pdf/tarea-mrua.html): sus 134 ejercicios, con sus respuestas.
    'A:1/2|L:517/4|T:11|V:9', 'A:1/2|L:81|T:18', 'A:1/2|T:125|V:125/2', 'A:1/2|T:12|V:13|V:19', 'A:10|V:9',
    'A:11/2|L:44|T:4|V:22', 'A:11/2|L:99|V:33', 'A:11/4|L:2475/2|T:30|V:165/2', 'A:25/4|T:6|V:75/2',
    'A:2|L:108|T:9|V:3', 'A:2|L:196|T:7|V:21', 'A:2|T:9/2|V:25/2|V:7/2', 'A:2|T:9|V:26|V:8',
    'A:3/2|L:147|V:21', 'A:3/2|L:272|T:16|V:5', 'A:3/2|T:12|V:18', 'A:3/2|T:16|V:33|V:9', 'A:3/2|T:8|V:12',
    'A:3/2|T:8|V:17|V:5', 'A:31/5|L:155/2|T:5|V:31', 'A:32/5|T:15/4|V:24', 'A:38/5|L:95|V:38',
    'A:3|L:441/2|T:9|V:11', 'A:3|L:56|V:19|V:5', 'A:3|T:11|V:33', 'A:3|T:7/2|V:15/2|V:18', 'A:3|T:7|V:10|V:31',
    'A:3|T:7|V:11|V:32', 'A:3|T:7|V:13|V:34|V:34', 'A:3|T:7|V:21', 'A:3|T:7|V:28|V:7', 'A:3|T:7|V:29|V:8',
    'A:3|T:9|V:27|V:27', 'A:4/5|L:25|T:5|V:3', 'A:4|L:133/2|T:7/2|V:26', 'A:4|L:140|T:7|V:6',
    'A:4|L:90|V:27|V:3', 'A:4|L:95|V:29|V:9', 'A:4|T:17/2|V:34', 'A:4|T:7|V:28', 'A:4|T:7|V:3|V:31',
    'A:4|T:9|V:36', 'A:5/2|L:259/4|T:7|V:18', 'A:5/2|L:676/5|V:26', 'A:5/2|T:14|V:12|V:47',
    'A:5/2|T:29|V:145/2', 'A:5/2|T:31|V:155/2', 'A:5/2|T:34/5|V:17', 'A:5/2|T:7|V:20|V:5/2',
    'A:5/2|T:8|V:19|V:39', 'A:5/2|T:9|V:25|V:5/2', 'A:5|L:36|V:13|V:23', 'A:5|L:66|V:26|V:4',
    'A:5|L:841/10|V:29', 'A:5|T:19/2|V:95/2', 'A:5|T:7/2|V:11/2|V:23',
    'A:6/5|A:9/10|L:135|L:180|L:315|T:15|T:20|V:18', 'A:6/5|L:243/5|T:9', 'A:6|L:147|T:7',
    'A:6|L:315/4|T:9/2|V:31', 'A:6|L:70|V:11|V:31', 'A:6|T:7/2|V:25|V:4', 'A:7/2|T:6|V:28|V:7',
    'A:7/2|T:7|V:28|V:7/2', 'A:7/4|T:3|V:14|V:35/4', 'A:7/4|T:50|V:175/2', 'A:7/4|T:8|V:14', 'A:7|L:14|V:14',
    'A:7|L:175/2|V:35', 'A:7|L:63/2|V:21', 'A:7|T:9/2|V:63/2', 'A:8|L:45|V:11|V:29', 'A:8|L:49|V:28|V:28',
    'A:8|T:9/2|V:36', 'A:9/10|L:80|V:12', 'A:9/2|L:144|T:8|V:36', 'A:9/2|L:81|V:27', 'L:105|T:6|V:28|V:7',
    'L:1089/20|T:33/10|V:33', 'L:108|T:4|V:47|V:7', 'L:121/20|T:11/10|V:11', 'L:121/5|T:22/5|V:22',
    'L:133|T:7|V:33|V:5', 'L:1369/20|T:37/10|V:37', 'L:144/5|T:12/5|V:24', 'L:144|T:9|V:25|V:7',
    'L:1521/20|T:39/10|V:39', 'L:165/2|T:3|V:25/2|V:85/2', 'L:1681/20|T:41/10|V:41', 'L:169/5|T:13/5|V:26',
    'L:171/4|T:9/2|V:19', 'L:1849/20|T:43/10|V:43', 'L:196/5|T:14/5|V:28', 'L:231|T:14|V:33',
    'L:2401/20|T:49/10|V:49', 'L:24|T:4|V:3|V:9', 'L:256/5|T:16/5|V:32', 'L:289/20|T:17/10|V:17',
    'L:289/5|T:17/5|V:34', 'L:28|T:4|V:21/2|V:7/2', 'L:295/4|T:5/2|V:17|V:42', 'L:30|T:3/2|V:25/2|V:55/2',
    'L:315/4|T:7|V:20|V:5/2', 'L:33/4|T:3/2|V:13|V:2', 'L:35|T:2|V:14|V:21', 'L:36/5|T:6/5|V:12',
    'L:361/5|T:19/5|V:38', 'L:4/5|T:2/5|V:4', 'L:432|T:16|V:13|V:41', 'L:441/20|T:21/10|V:21',
    'L:484/5|T:22/5|V:44', 'L:48|T:8|V:12', 'L:49/20|T:7/10|V:7', 'L:49/2|T:7/2|V:23/2|V:5/2',
    'L:49/5|T:7/5|V:14', 'L:5/2|T:1|V:15/2|V:5/2', 'L:529/20|T:23/10|V:23', 'L:529/5|T:23/5|V:46',
    'L:56|T:8|V:14', 'L:5|T:2|V:15/2|V:25/2', 'L:64/5|T:8/5|V:16', 'L:70|T:4|V:5/2|V:75/2',
    'L:729/20|T:27/10|V:27', 'L:75/4|T:3|V:10|V:5/2', 'L:81/5|T:9/5|V:18', 'L:841/20|T:29/10|V:29',
    'L:9/20|T:3/10|V:3', 'L:961/20|T:31/10|V:31', 'T:13/2|V:65/2|V:65/2', 'T:2/5|V:2|V:2', 'T:48/5|V:48|V:48',
    'T:6/5|V:19|V:7', 'T:9/2|V:45/2|V:45/2', 'V:115/2|V:115/2'
  ];

  var A_SI = { m: [1, 1], km: [1000, 1], s: [1, 1], min: [60, 1], h: [3600, 1], 'm/s': [1, 1], 'km/h': [5, 18], 'm/s²': [1, 1] };
  var DIM = { m: 'L', km: 'L', s: 'T', min: 'T', h: 'T', 'm/s': 'V', 'km/h': 'V', 'm/s²': 'A' };
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var r = a % b; a = b; b = r; } return a || 1; }
  function razon(n, d) { var g = mcd(n, d); return [n / g, d / g]; }
  // «31.5» → [63, 2]; «1,350» → [1350, 1].
  function decimal(s) {
    var p = s.replace(/,/g, '').split('.');
    return razon(Number(p[0] + (p[1] || '')), p[1] ? Math.pow(10, p[1].length) : 1);
  }
  // Las cantidades con unidad de un texto, ya en el SI y sin signo: ['A:5', 'T:6', …].
  function cantidades(html) {
    var t = String(html || '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/[  ]/g, ' ');
    var re = /(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)\s?(m\/s²|km\/h|m\/s|km|min|m|s|h)(?![A-Za-zÀ-ɏ²])/g;
    var out = [], m;
    while ((m = re.exec(t))) {
      var n = decimal(m[1]), f = A_SI[m[2]], v = razon(n[0] * f[0], n[1] * f[1]);
      out.push(DIM[m[2]] + ':' + v[0] + (v[1] !== 1 ? '/' + v[1] : ''));
    }
    return out;
  }
  function huella(enunciado, respuesta) { return cantidades(enunciado).concat(cantidades(respuesta || '')).sort().join('|'); }
  var RESUELTOS = YA_RESUELTOS.map(function (k) { return k.split('|'); });
  // ¿Están todas las cantidades de «lista» en la entrada (contando las repetidas)?
  function dentro(lista, entrada) {
    var resto = entrada.slice();
    return lista.every(function (c) { var i = resto.indexOf(c); if (i < 0) return false; resto.splice(i, 1); return true; });
  }
  function repite(p) {
    var datos = cantidades(p.en), todas = datos.concat(cantidades(p.ok));
    if (todas.length < 2) return false;
    var clases = {};
    datos.forEach(function (c) { clases[c.charAt(0)] = true; });
    var bastan = Object.keys(clases).length >= 2;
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
  function siExacto(x, falsa) { return exacto(x) ? falsa : null; }

  /* ==================================================================
     mrua-acelerar · v_f = v_0 + at
     ================================================================== */
  // Quién se mueve, con velocidades y aceleraciones de verdad (m/s y m/s²).
  var ACTORES = [
    { q: 'Un auto', v0s: [0, 5, 10, 15, 20], as: [1, 2, 3, 4, 5], frenos: [2, 3, 4, 5, 6], ts: [2, 3, 4, 5], vmax: 40 },
    { q: 'Una moto', v0s: [0, 4, 6, 8, 10], as: [2, 3, 4, 6], frenos: [3, 4, 5, 6], ts: [2, 3, 4, 5], vmax: 40 },
    { q: 'Un ciclista', v0s: [0, 2, 3, 4, 5, 6], as: [1, 2], frenos: [1, 2], ts: [2, 3, 4], vmax: 14 },
    { q: 'Un autobús', v0s: [0, 5, 10], as: [1, 2], frenos: [1, 2, 3], ts: [3, 4, 5, 6, 8, 10], vmax: 25 },
    { q: 'Un avión', v0s: [0, 10, 20], as: [2, 3], frenos: [], ts: [5, 10, 15, 20], vmax: 90 }
  ];
  var FINALES_FRENO = [0, 0, 0, 2, 4, 5, 6, 8, 10];

  // Un movimiento al azar: { c, frena, v0, vf, a, t }, con todo en su rango.
  function movimiento() {
    var c = azar(ACTORES), frena = c.frenos.length > 0 && Math.random() < 0.4, t = azar(c.ts), a, v0, vf;
    if (frena) { a = -azar(c.frenos); vf = azar(FINALES_FRENO); v0 = vf - a * t; }
    else { a = azar(c.as); v0 = azar(c.v0s); vf = v0 + a * t; }
    if (v0 > c.vmax || vf > c.vmax || v0 === vf) return null;
    return { c: c, frena: frena, v0: v0, vf: vf, a: a, t: t };
  }
  function datos(m, sin) {
    var d = [];
    if (sin !== 'v0') d.push(V0 + ' = ' + con(m.v0, 'm/s'));
    if (sin !== 'vf') d.push(VF + ' = ' + con(m.vf, 'm/s'));
    if (sin !== 'a') d.push('a = ' + con(m.a, 'm/s²'));
    if (sin !== 't') d.push('t = ' + con(m.t, 's'));
    return 'Datos: ' + d.slice(0, -1).join(', ') + ' y ' + d[d.length - 1] + '.';
  }

  // La aceleración, con v_0, v_f y t.
  function acelA() {
    var m = movimiento();
    if (!m) return null;
    var v0 = m.v0, vf = m.vf, a = m.a, t = m.t, q = m.c.q;
    var en = m.frena
      ? q + ' va a ' + con(v0, 'm/s') + ' y frena ' + (vf ? 'hasta ' + con(vf, 'm/s') : 'hasta detenerse') + ' en ' + con(t, 's') + '. ¿Cuál es su aceleración?'
      : v0 ? q + ' pasa de ' + con(v0, 'm/s') + ' a ' + con(vf, 'm/s') + ' en ' + con(t, 's') + '. ¿Cuál es su aceleración?'
        : q + ' arranca del reposo y llega a ' + con(vf, 'm/s') + ' en ' + con(t, 's') + '. ¿Cuál es su aceleración?';
    return {
      en: en,
      ok: con(a, 'm/s²'),
      falsas: [
        v0 && vf && vf / t !== a ? siExacto(vf / t, { h: con(vf / t, 'm/s²'), err: 'Dividiste sólo la velocidad final. La aceleración es lo que cambia la velocidad entre el tiempo: ' + VF + ' ' + MENOS + ' ' + V0 + ' = ' + fmt(vf) + ' ' + MENOS + ' ' + fmt(v0) + '.' }) : null,
        v0 && vf ? siExacto((vf + v0) / t, { h: con((vf + v0) / t, 'm/s²'), err: 'Sumaste las velocidades. La aceleración usa lo que cambió: ' + VF + ' ' + MENOS + ' ' + V0 + '.' }) : null,
        { h: con((vf - v0) * t, 'm/s²'), err: 'Multiplicaste por el tiempo; se divide: a = ' + fr(VF + ' ' + MENOS + ' ' + V0, 't') + '.' },
        m.frena ? { h: con(-a, 'm/s²'), err: 'Frena: la velocidad baja, así que la aceleración es negativa. Es la final menos la inicial: ' + fmt(vf) + ' ' + MENOS + ' ' + fmt(v0) + ' = ' + fmt(vf - v0) + '.' }
          : { h: con(-a, 'm/s²'), err: 'Restaste al revés: es la final menos la inicial, ' + fmt(vf) + ' ' + MENOS + ' ' + fmt(v0) + '. Si acelera, a sale positiva.' },
        { h: con(a, 'm/s'), err: 'La aceleración se mide en m/s²: (m/s) ÷ s = m/s².' }
      ],
      pasos: [datos(m, 'a') + ' Buscas a.',
        'a = ' + fr(VF + ' ' + MENOS + ' ' + V0, 't') + ' = ' + fr(fmt(vf) + ' ' + MENOS + ' ' + fmt(v0), fmt(t)) + ' = <b>' + con(a, 'm/s²') + '</b>' + (m.frena ? ': negativa, porque frena.' : '.')]
    };
  }

  // La velocidad final, con v_0, a y t.
  function acelVf() {
    var m = movimiento();
    if (!m) return null;
    var v0 = m.v0, vf = m.vf, a = m.a, t = m.t, q = m.c.q, cambio = Math.abs(a * t);
    var en = m.frena
      ? q + ' va a ' + con(v0, 'm/s') + ' y frena a razón de ' + con(-a, 'm/s²') + ' durante ' + con(t, 's') + '. ¿Qué velocidad lleva al final?'
      : v0 ? q + ' va a ' + con(v0, 'm/s') + ' y acelera ' + con(a, 'm/s²') + ' durante ' + con(t, 's') + '. ¿Qué velocidad lleva al final?'
        : q + ' arranca del reposo y acelera ' + con(a, 'm/s²') + '. ¿Qué velocidad lleva al cabo de ' + con(t, 's') + '?';
    return {
      en: en,
      ok: con(vf, 'm/s'),
      falsas: [
        v0 ? { h: con(cambio, 'm/s'), err: 'Eso es lo que ' + (m.frena ? 'pierde' : 'gana') + ' en ' + con(t, 's') + ', a·t. Falta la velocidad que traía: ' + V0 + ' = ' + con(v0, 'm/s') + '.' } : null,
        t !== 1 && v0 + a >= 0 ? { h: con(v0 + a, 'm/s'), err: 'Faltó multiplicar la aceleración por el tiempo: en ' + con(t, 's') + ' cambia ' + fmt(Math.abs(a)) + ' × ' + t + ' = ' + con(cambio, 'm/s') + '.' } : null,
        m.frena ? { h: con(v0 - a * t, 'm/s'), err: 'Frena: la aceleración es negativa, a = ' + con(a, 'm/s²') + '. La velocidad baja: ' + fmt(v0) + ' ' + MENOS + ' ' + fmt(cambio) + '.' } : null,
        siExacto(v0 + a * t / 2, { h: con(v0 + a * t / 2, 'm/s'), err: 'El medio es de la fórmula de la distancia. La velocidad final es ' + F_VF + ', sin medio.' }),
        { h: con(vf, 'm/s²'), err: 'Una velocidad se mide en m/s, no en m/s².' }
      ],
      pasos: [datos(m, 'vf') + ' Buscas ' + VF + '.',
        F_VF + ' = ' + fmt(v0) + ' + ' + pn(a) + ' × ' + t + ' = <b>' + con(vf, 'm/s') + '</b>.']
    };
  }

  // El tiempo, con v_0, v_f y a.
  function acelT() {
    var m = movimiento();
    if (!m) return null;
    var v0 = m.v0, vf = m.vf, a = m.a, t = m.t, q = m.c.q, cambio = Math.abs(vf - v0), aa = Math.abs(a);
    var en = m.frena
      ? (vf ? q + ' va a ' + con(v0, 'm/s') + ' y frena a razón de ' + con(aa, 'm/s²') + '. ¿Cuánto tarda en bajar a ' + con(vf, 'm/s') + '?'
        : q + ' va a ' + con(v0, 'm/s') + ' y frena a razón de ' + con(aa, 'm/s²') + '. ¿Cuánto tarda en detenerse?')
      : v0 ? '¿Cuánto tarda ' + minus(q) + ' en pasar de ' + con(v0, 'm/s') + ' a ' + con(vf, 'm/s') + ' si acelera ' + con(a, 'm/s²') + '?'
        : q + ' arranca del reposo y acelera ' + con(a, 'm/s²') + '. ¿Cuánto tarda en llegar a ' + con(vf, 'm/s') + '?';
    return {
      en: en,
      ok: con(t, 's'),
      falsas: [
        v0 && vf ? siExacto(Math.max(vf, v0) / aa, { h: con(Math.max(vf, v0) / aa, 's'), err: 'Usaste una sola velocidad. El tiempo depende de lo que cambia: ' + fmt(vf) + ' ' + MENOS + ' ' + fmt(v0) + ' = ' + fmt(vf - v0) + ' m/s.' }) : null,
        v0 && vf ? siExacto((vf + v0) / aa, { h: con((vf + v0) / aa, 's'), err: 'Sumaste las velocidades; se usa lo que cambió: ' + VF + ' ' + MENOS + ' ' + V0 + '.' }) : null,
        { h: con(cambio * aa, 's'), err: 'Multiplicaste por la aceleración; se divide: t = ' + fr(VF + ' ' + MENOS + ' ' + V0, 'a') + '.' },
        siExacto(aa / cambio, { h: con(aa / cambio, 's'), err: 'Volteaste la fracción: arriba va lo que cambia la velocidad, ' + VF + ' ' + MENOS + ' ' + V0 + '.' }),
        m.frena ? { h: con(-t, 's'), err: 'Un tiempo no sale negativo. Si frena, a es negativa: t = ' + fr(fmt(vf) + ' ' + MENOS + ' ' + fmt(v0), fmt(a)) + ' = ' + con(t, 's') + '.' } : null
      ],
      pasos: [datos(m, 't') + ' Buscas t.',
        'De ' + F_VF + ': t = ' + fr(VF + ' ' + MENOS + ' ' + V0, 'a') + ' = ' + fr(fmt(vf) + ' ' + MENOS + ' ' + fmt(v0), fmt(a)) + ' = <b>' + con(t, 's') + '</b>.']
    };
  }

  // Nivel 2: con km/h. Del reposo a una velocidad, o de una velocidad hasta detenerse.
  // Con sus aceleraciones de verdad, en m/s²: «as» al acelerar, «frenos» al frenar.
  var EN_KMH = [
    { q: 'Un auto', vs: [36, 54, 72, 90, 108], as: [1, 2, 2.5, 3, 4, 5], frenos: [2, 3, 4, 5, 6] },
    { q: 'Un autobús', vs: [36, 54, 72], as: [0.5, 1, 1.5, 2], frenos: [1, 2, 3] },
    { q: 'Una moto', vs: [36, 54, 72, 90], as: [2, 2.5, 3, 4, 5], frenos: [2, 3, 4, 5, 6] },
    { q: 'Un tren', vs: [54, 72, 90, 108], as: [0.25, 0.5, 1], frenos: [0.5, 1, 1.5] }
  ];
  var SEGUNDOS_KMH = [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 60];
  function acelA2() {
    var c = azar(EN_KMH), kmh = azar(c.vs), v = KMH[kmh], frena = Math.random() < 0.5, t = azar(SEGUNDOS_KMH);
    var a = v / t, s = frena ? -1 : 1;
    if ((frena ? c.frenos : c.as).indexOf(a) < 0) return null;
    return {
      en: frena ? c.q + ' va a ' + con(kmh, 'km/h') + ' y frena hasta detenerse en ' + con(t, 's') + '. ¿Cuál es su aceleración?'
        : c.q + ' arranca del reposo y llega a ' + con(kmh, 'km/h') + ' en ' + con(t, 's') + '. ¿Cuál es su aceleración?',
      ok: con(s * a, 'm/s²'),
      falsas: [
        siExacto(kmh / t, { h: con(s * kmh / t, 'm/s²'), err: 'Usaste km/h con segundos. ' + pasaKmh(kmh) }),
        frena ? { h: con(a, 'm/s²'), err: 'Frena: la velocidad baja, así que la aceleración es negativa: (0 ' + MENOS + ' ' + v + ') ÷ ' + t + '.' } : null,
        { h: con(s * v * t, 'm/s²'), err: 'Multiplicaste por el tiempo; se divide: a = ' + fr(VF + ' ' + MENOS + ' ' + V0, 't') + '.' },
        siExacto(kmh * 3.6 / t, { h: con(s * kmh * 3.6 / t, 'm/s²'), err: 'Volteaste los paréntesis: así no se tachan los km ni las horas. El m/s es más grande que el km/h, así que el número baja: ' + con(kmh, 'km/h') + ' = ' + con(v, 'm/s') + '.' }),
        siExacto(kmh / 60 / t, { h: con(s * kmh / 60 / t, 'm/s²'), err: 'Una hora tiene 3,600 s, no 60: ' + con(kmh, 'km/h') + ' = ' + con(v, 'm/s') + '.' })
      ],
      pasos: [pasaKmh(kmh),
        'a = ' + fr(frena ? '0 ' + MENOS + ' ' + v : v + ' ' + MENOS + ' 0', t) + ' = <b>' + con(s * a, 'm/s²') + '</b>.']
    };
  }

  // Nivel 2: cuánto tarda en detenerse desde km/h.
  function acelT2() {
    var c = azar(EN_KMH), kmh = azar(c.vs), v = KMH[kmh], aa = azar(c.frenos), t = v / aa;
    if (t * 2 !== Math.round(t * 2) || t > 60) return null;
    return {
      en: c.q + ' va a ' + con(kmh, 'km/h') + ' y frena a razón de ' + con(aa, 'm/s²') + '. ¿Cuánto tarda en detenerse?',
      ok: con(t, 's'),
      falsas: [
        siExacto(kmh / aa, { h: con(kmh / aa, 's'), err: 'Usaste km/h con m/s². ' + pasaKmh(kmh) }),
        { h: con(v * aa, 's'), err: 'Multiplicaste; se divide: t = ' + fr(VF + ' ' + MENOS + ' ' + V0, 'a') + '.' },
        { h: con(-t, 's'), err: 'Un tiempo no sale negativo. Si frena, a es negativa: t = ' + fr('0 ' + MENOS + ' ' + v, MENOS + aa) + ' = ' + con(t, 's') + '.' },
        siExacto(kmh * 3.6 / aa, { h: con(kmh * 3.6 / aa, 's'), err: 'Volteaste los paréntesis: el número baja al pasar a m/s, ' + con(kmh, 'km/h') + ' = ' + con(v, 'm/s') + '.' })
      ],
      pasos: [pasaKmh(kmh),
        't = ' + fr('0 ' + MENOS + ' ' + v, MENOS + aa) + ' = <b>' + con(t, 's') + '</b>.']
    };
  }

  // Nivel 2: la velocidad final en m/s, con la inicial en km/h.
  function acelVf2() {
    var c = azar(EN_KMH), kmh = azar(c.vs), v0 = KMH[kmh], a = azar(c.as), t = azar([2, 3, 4, 5, 8, 10, 20]), vf = v0 + a * t;
    if (vf > 40 || !entero(vf) || a * t < 2) return null;
    return {
      en: c.q + ' va a ' + con(kmh, 'km/h') + ' y acelera ' + con(a, 'm/s²') + ' durante ' + con(t, 's') + '. ¿Qué velocidad lleva al final, en m/s?',
      ok: con(vf, 'm/s'),
      falsas: [
        { h: con(kmh + a * t, 'm/s'), err: 'Sumaste km/h con m/s. ' + pasaKmh(kmh) },
        { h: con(a * t, 'm/s'), err: 'Eso es lo que gana en ' + con(t, 's') + '; falta sumarle la que traía, ' + con(v0, 'm/s') + '.' },
        { h: con(v0 + a, 'm/s'), err: 'Faltó multiplicar la aceleración por el tiempo: ' + a + ' × ' + t + ' = ' + con(a * t, 'm/s') + '.' },
        siExacto(kmh / 60 + a * t, { h: con(kmh / 60 + a * t, 'm/s'), err: 'Una hora tiene 3,600 s, no 60: ' + con(kmh, 'km/h') + ' = ' + con(v0, 'm/s') + '.' })
      ],
      pasos: [pasaKmh(kmh),
        F_VF + ' = ' + v0 + ' + ' + a + ' × ' + t + ' = <b>' + con(vf, 'm/s') + '</b>.']
    };
  }

  // Nivel 3: la velocidad final, de regreso en km/h.
  function acelVf3() {
    var c = azar(EN_KMH), kmh = azar([18, 36, 54, 72]), v0 = KMH[kmh], a = azar(c.as), t = azar([2, 4, 5, 6, 10, 20]), vf = v0 + a * t;
    if (!A_KMH[vf] || vf === v0 || vf > 30) return null;
    var gana = a * t;
    return {
      en: c.q + ' va a ' + con(kmh, 'km/h') + ' y acelera ' + con(a, 'm/s²') + ' durante ' + con(t, 's') + '. ¿A cuántos km/h va al final?',
      ok: con(A_KMH[vf], 'km/h'),
      falsas: [
        { h: con(vf, 'km/h'), err: con(vf, 'm/s') + ' está en m/s. Falta regresarlo a km/h, con los paréntesis volteados.' },
        { h: con(kmh + gana, 'km/h'), err: 'Sumaste a los km/h lo que ganó en m/s, ' + con(gana, 'm/s') + '. Antes, todo en las mismas unidades.' },
        A_KMH[gana] && gana !== v0 ? { h: con(A_KMH[gana], 'km/h'), err: 'Eso es sólo lo que ganó, ' + con(gana, 'm/s') + '. Falta sumarle la velocidad que traía.' } : null,
        siExacto((v0 + a) * 3.6, { h: con((v0 + a) * 3.6, 'km/h'), err: 'Faltó multiplicar la aceleración por el tiempo: gana ' + fmt(a) + ' × ' + t + ' = ' + con(gana, 'm/s') + '.' })
      ],
      pasos: [pasaKmh(kmh),
        F_VF + ' = ' + v0 + ' + ' + fmt(a) + ' × ' + t + ' = ' + con(vf, 'm/s') + '.',
        regresaKmh(vf).replace(con(A_KMH[vf], 'km/h') + '.', '<b>' + con(A_KMH[vf], 'km/h') + '</b>.')]
    };
  }

  // Nivel 3: cuánto tarda en pasar de una velocidad a otra, las dos en km/h.
  function acelDosKmh() {
    var c = azar(EN_KMH), k0 = azar([18, 36, 54, 72]), kf = azar([54, 72, 90, 108]), v0 = KMH[k0], vf = KMH[kf], a = azar(c.as);
    if (vf <= v0 || c.vs.indexOf(kf) < 0) return null;
    var t = (vf - v0) / a;
    if (!entero(t) || t > 80) return null;
    return {
      en: '¿Cuánto tarda ' + minus(c.q) + ' en pasar de ' + con(k0, 'km/h') + ' a ' + con(kf, 'km/h') + ' si acelera ' + con(a, 'm/s²') + '?',
      ok: con(t, 's'),
      falsas: [
        siExacto((kf - k0) / a, { h: con((kf - k0) / a, 's'), err: 'Usaste km/h con m/s². Pasa las dos a m/s: ' + con(v0, 'm/s') + ' y ' + con(vf, 'm/s') + '.' }),
        siExacto(vf / a, { h: con(vf / a, 's'), err: 'Usaste sólo la final; arranca a ' + con(v0, 'm/s') + ', así que cambia ' + vf + ' ' + MENOS + ' ' + v0 + ' = ' + con(vf - v0, 'm/s') + '.' }),
        siExacto((vf + v0) / a, { h: con((vf + v0) / a, 's'), err: 'Sumaste las velocidades; se usa lo que cambió: ' + vf + ' ' + MENOS + ' ' + v0 + '.' }),
        { h: con((vf - v0) * a, 's'), err: 'Multiplicaste por la aceleración; se divide: t = ' + fr(VF + ' ' + MENOS + ' ' + V0, 'a') + '.' }
      ],
      pasos: ['Pasa las dos a m/s con los dos paréntesis: ' + con(k0, 'km/h') + ' = ' + con(v0, 'm/s') + ' y ' + con(kf, 'km/h') + ' = ' + con(vf, 'm/s') + '.',
        't = ' + fr(vf + ' ' + MENOS + ' ' + v0, fmt(a)) + ' = <b>' + con(t, 's') + '</b>.']
    };
  }

  // Nivel 3: acelera durante uno o dos minutos.
  function acelMinuto() {
    var a = azar([0.2, 0.25, 0.5]), mn = azar([1, 2]), t = 60 * mn, vf = a * t;
    if (vf > 60) return null;
    return {
      en: 'Un tren arranca del reposo y acelera ' + con(a, 'm/s²') + ' durante ' + (mn === 1 ? '1' + NB + 'min' : con(mn, 'min')) + '. ¿Qué velocidad alcanza?',
      ok: con(vf, 'm/s'),
      falsas: [
        { h: con(a * mn, 'm/s'), err: 'Usaste los minutos como si fueran segundos: ' + con(mn, 'min') + ' = ' + con(t, 's') + '.' },
        { h: con(t / a, 'm/s'), err: 'Dividiste; la velocidad que gana es la aceleración por el tiempo: ' + fmt(a) + ' × ' + t + '.' },
        { h: con(a * t / 2, 'm/s'), err: 'El medio es de la fórmula de la distancia; aquí ' + F_VF + ', sin medio.' },
        { h: con(a * t * t, 'm/s'), err: 'El tiempo no va al cuadrado: ' + F_VF + '.' }
      ],
      pasos: ['Parte del reposo: ' + V0 + ' = 0, y t = ' + con(mn, 'min') + ' = ' + con(t, 's') + '.',
        F_VF + ' = 0 + ' + fmt(a) + ' × ' + t + ' = <b>' + con(vf, 'm/s') + '</b>.']
    };
  }

  function genAcelerar(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(azar([acelA, acelA, acelVf, acelT]), 'Acelerar y frenar');
    if (nivel === 2) return intenta(azar([acelA2, acelA2, acelT2, acelVf2]), 'Con km/h');
    return intenta(azar([acelVf3, acelDosKmh, acelMinuto]), 'Problemas');
  }

  /* ==================================================================
     mrua-distancia · d = v_0t + ½at² y v_f² − v_0² = 2ad
     ================================================================== */
  // Quién se mueve, con sus velocidades iniciales (m/s), sus aceleraciones (m/s²) y su velocidad máxima.
  var MOVILES = [
    { q: 'Un ciclista', v0s: [2, 3, 4, 5, 6], as: [0.5, 1, 2], vmax: 15 },
    { q: 'Un patinador', v0s: [2, 3, 4], as: [0.5, 1, 2], vmax: 12 },
    { q: 'Un esquiador', v0s: [2, 4, 5, 6], as: [1, 2, 3, 4], vmax: 30 },
    { q: 'Un carrito', v0s: [1, 2, 3, 4], as: [1, 2, 3, 4], vmax: 20 },
    { q: 'Un auto', v0s: [5, 10, 12, 15, 20], as: [1, 2, 3, 4], vmax: 40 },
    { q: 'Una moto', v0s: [5, 10, 12, 15, 20], as: [2, 3, 4, 5, 6, 8], vmax: 45 },
    { q: 'Un autobús', v0s: [5, 10], as: [0.5, 1], vmax: 25 }
  ];
  // Alguien que puede acelerar a, y llegar a v si se da.
  function quienCon(a, v) {
    var c = MOVILES.filter(function (m) { return m.as.indexOf(a) >= 0 && (v === undefined || v <= m.vmax); });
    return c.length ? azar(c) : null;
  }

  // Nivel 1: desde el reposo, en un tiempo.
  function distReposo() {
    var a = azar([0.5, 1, 2, 3, 4, 5, 6, 8]), t = azar([2, 3, 4, 5, 6, 8, 10]), d = a * t * t / 2, c = quienCon(a, a * t);
    if (!c || !exacto(d) || d > 400) return null;
    return {
      en: c.q + ' arranca del reposo y acelera ' + con(a, 'm/s²') + '. ¿Qué distancia recorre en ' + con(t, 's') + '?',
      ok: con(d, 'm'),
      falsas: [
        { h: con(a * t * t, 'm'), err: 'Te faltó el medio: d = ' + MEDIO + 'at².' },
        { h: con(a * t / 2, 'm'), err: 'Te faltó el cuadrado del tiempo: ' + t + '² = ' + (t * t) + '.' },
        { h: con(a * t, 'm'), err: 'a·t = ' + con(a * t, 'm/s') + ' es la velocidad que alcanza, no la distancia.' },
        siExacto(Math.pow(a * t / 2, 2), { h: con(Math.pow(a * t / 2, 2), 'm'), err: 'El cuadrado es sólo del tiempo: ' + MEDIO + ' × ' + a + ' × ' + t + '².' })
      ],
      pasos: ['Arranca del reposo: ' + V0 + ' = 0, a = ' + con(a, 'm/s²') + ' y t = ' + con(t, 's') + '.',
        F_D + ' = 0 + ' + MEDIO + ' × ' + a + ' × ' + t + '² = <b>' + con(d, 'm') + '</b>.']
    };
  }

  // Nivel 1: con velocidad inicial.
  function distConV0() {
    var c = azar(MOVILES), v0 = azar(c.v0s), a = azar(c.as), t = azar([2, 3, 4, 5, 6]);
    var d = v0 * t + a * t * t / 2, vf = v0 + a * t;
    if (!exacto(d) || vf > c.vmax) return null;
    return {
      en: c.q + ' va a ' + con(v0, 'm/s') + ' y acelera ' + con(a, 'm/s²') + ' durante ' + con(t, 's') + '. ¿Qué distancia recorre en ese tiempo?',
      ok: con(d, 'm'),
      falsas: [
        { h: con(v0 * t, 'm'), err: 'Eso es lo que recorrería sin acelerar, como en el MRU. Falta lo que gana por acelerar: ' + MEDIO + 'at².' },
        { h: con(v0 * t + a * t * t, 'm'), err: 'Te faltó el medio: es ' + MEDIO + 'at², no at².' },
        siExacto((v0 * t + a * t * t) / 2, { h: con((v0 * t + a * t * t) / 2, 'm'), err: 'El medio es sólo de la parte de a: ' + v0 + ' × ' + t + ' + ' + MEDIO + ' × ' + a + ' × ' + t + '².' }),
        { h: con(vf * t, 'm'), err: 'Usaste la velocidad final, ' + con(vf, 'm/s') + ', como si la llevara todo el tiempo; empezó más lento.' },
        siExacto(v0 * t + a * t / 2, { h: con(v0 * t + a * t / 2, 'm'), err: 'Te faltó el cuadrado del tiempo en ' + MEDIO + 'at².' })
      ],
      pasos: ['Datos: ' + V0 + ' = ' + con(v0, 'm/s') + ', a = ' + con(a, 'm/s²') + ' y t = ' + con(t, 's') + '.',
        F_D + ' = ' + v0 + ' × ' + t + ' + ' + MEDIO + ' × ' + a + ' × ' + t + '² = ' + fmt(v0 * t) + ' + ' + fmt(a * t * t / 2) + ' = <b>' + con(d, 'm') + '</b>.']
    };
  }

  // Nivel 1: desde el reposo, la velocidad después de recorrer d (sin tiempo).
  var V_Y_A = [[4, 1], [6, 1], [8, 2], [10, 2], [12, 2], [12, 3], [16, 2], [16, 4], [20, 4], [20, 5], [24, 3], [24, 4], [30, 5], [30, 3]];
  function distVtrasD() {
    var par0 = azar(V_Y_A), vf = par0[0], a = par0[1], d = vf * vf / (2 * a), tt = vf / a, c = quienCon(a, vf);
    if (!c || !entero(d)) return null;
    return {
      en: c.q + ' arranca del reposo y acelera ' + con(a, 'm/s²') + '. ¿Qué velocidad lleva cuando ha recorrido ' + con(d, 'm') + '?',
      ok: con(vf, 'm/s'),
      falsas: [
        { h: con(2 * a * d, 'm/s'), err: 'Te faltó la raíz: ' + VF + '² = 2 × ' + a + ' × ' + d + ' = ' + (2 * a * d) + ', así que ' + VF + ' = ' + con(vf, 'm/s') + '.' },
        siExacto(Math.sqrt(a * d), { h: con(Math.sqrt(a * d), 'm/s'), err: 'Te faltó el 2: ' + F_V2 + '.' }),
        tt !== vf ? { h: con(tt, 'm/s'), err: fmt(tt) + ' es el tiempo que tarda, en segundos: t = ' + fr(VF, 'a') + '.' } : null,
        { h: con(a * d, 'm/s'), err: 'Te faltaron el 2 y la raíz: ' + VF + '² = 2ad.' }
      ],
      pasos: ['No aparece t: ' + F_V2 + ', con ' + V0 + ' = 0.',
        VF + '² = 2 × ' + a + ' × ' + d + ' = ' + (2 * a * d) + ', así que ' + VF + ' = <b>' + con(vf, 'm/s') + '</b>.']
    };
  }

  // Nivel 1: la pista que necesita un avión para despegar.
  var DESPEGUES = [[40, 2], [50, 2], [60, 2], [60, 3], [70, 2.5], [80, 4], [90, 4.5]];
  function distPista() {
    var par0 = azar(DESPEGUES), vf = par0[0], a = par0[1], d = vf * vf / (2 * a);
    if (!entero(d)) return null;
    return {
      en: 'Un avión arranca del reposo en la pista y acelera ' + con(a, 'm/s²') + '. Despega a ' + con(vf, 'm/s') + '. ¿Qué largo de pista necesita?',
      ok: con(d, 'm'),
      falsas: [
        { h: con(vf * vf / a, 'm'), err: 'Te faltó el 2: d = ' + fr(VF + '²', '2a') + '.' },
        siExacto(vf / (2 * a), { h: con(vf / (2 * a), 'm'), err: 'Te faltó el cuadrado de la velocidad: ' + vf + '² = ' + (vf * vf) + '.' }),
        { h: con(vf * vf / 2, 'm'), err: 'Te faltó dividir entre la aceleración: d = ' + fr(VF + '²', '2a') + '.' },
        { h: con(2 * a * vf, 'm'), err: 'Despejaste al revés: de ' + VF + '² = 2ad, d = ' + fr(VF + '²', '2a') + '.' }
      ],
      pasos: ['No aparece t: ' + F_V2 + ', con ' + V0 + ' = 0.',
        'd = ' + fr(VF + '²', '2a') + ' = ' + fr(vf + '²', '2 × ' + a) + ' = ' + fr(vf * vf, 2 * a) + ' = <b>' + con(d, 'm') + '</b>.']
    };
  }

  // Nivel 2: la distancia de frenado, en m/s o desde km/h.
  function distFrenado(kmh) {
    var v0, k = null, aa = azar([2, 4, 5, 6, 8]);
    if (kmh) { k = azar([36, 54, 72, 90, 108]); v0 = KMH[k]; }
    else v0 = azar([10, 12, 15, 16, 20, 24, 25, 30]);
    var d = v0 * v0 / (2 * aa), tt = v0 / aa;
    if (!exacto(d) || d * 10 !== Math.round(d * 10)) return null;
    var en = kmh ? 'Un auto a ' + con(k, 'km/h') + ' frena a razón de ' + con(aa, 'm/s²') + ' hasta detenerse. ¿Qué distancia recorre al frenar?'
      : 'Un auto va a ' + con(v0, 'm/s') + ' y frena a razón de ' + con(aa, 'm/s²') + ' hasta detenerse. ¿Qué distancia recorre al frenar?';
    return {
      en: en,
      ok: con(d, 'm'),
      falsas: [
        { h: con(-d, 'm'), err: 'La distancia sale positiva: con a = ' + con(-aa, 'm/s²') + ', 0 ' + MENOS + ' ' + v0 + '² = 2 × (' + MENOS + aa + ') × d.' },
        { h: con(v0 * v0 / aa, 'm'), err: 'Te faltó el 2: ' + F_V2 + '.' },
        tt !== d ? siExacto(tt, { h: con(tt, 'm'), err: fmt(tt) + ' es el tiempo que tarda en detenerse, en segundos: ' + v0 + ' ÷ ' + aa + '.' }) : null,
        kmh ? siExacto(k * k / (2 * aa), { h: con(k * k / (2 * aa), 'm'), err: 'Usaste km/h con m/s². ' + pasaKmh(k) }) : siExacto(v0 * v0 / 2, { h: con(v0 * v0 / 2, 'm'), err: 'Te faltó la aceleración: d = ' + fr(V0 + '²', '2a') + '.' })
      ],
      pasos: (kmh ? [pasaKmh(k)] : ['Se detiene: ' + VF + ' = 0, con a = ' + con(-aa, 'm/s²') + '. Sin tiempo: ' + F_V2 + '.']).concat([
        '0 ' + MENOS + ' ' + v0 + '² = 2 × (' + MENOS + aa + ') × d, así que d = <b>' + con(d, 'm') + '</b>.'])
    };
  }

  // Nivel 2: frena durante unos segundos, sin llegar a detenerse.
  function distFrenaT() {
    var v0 = azar([12, 15, 16, 20, 24, 25, 30]), aa = azar([2, 3, 4, 5]), t = azar([2, 3, 4]);
    if (aa * t >= v0) return null;
    var d = v0 * t - aa * t * t / 2;
    if (!exacto(d)) return null;
    return {
      en: 'Un auto va a ' + con(v0, 'm/s') + ' y frena a razón de ' + con(aa, 'm/s²') + '. ¿Qué distancia recorre en los primeros ' + con(t, 's') + '?',
      ok: con(d, 'm'),
      falsas: [
        { h: con(v0 * t + aa * t * t / 2, 'm'), err: 'Frena: a es negativa, ' + con(-aa, 'm/s²') + ', y el ' + MEDIO + 'at² resta.' },
        { h: con(v0 * t, 'm'), err: 'Eso recorrería sin frenar. Falta ' + MEDIO + 'at², que aquí resta.' },
        { h: con(v0 * t - aa * t * t, 'm'), err: 'Te faltó el medio: ' + MEDIO + ' × ' + aa + ' × ' + t + '² = ' + fmt(aa * t * t / 2) + '.' },
        siExacto(v0 * t - aa * t / 2, { h: con(v0 * t - aa * t / 2, 'm'), err: 'Te faltó el cuadrado del tiempo: ' + t + '² = ' + (t * t) + '.' })
      ],
      pasos: ['Frena: a = ' + con(-aa, 'm/s²') + '.',
        F_D + ' = ' + v0 + ' × ' + t + ' + ' + MEDIO + ' × (' + MENOS + aa + ') × ' + t + '² = ' + fmt(v0 * t) + ' ' + MENOS + ' ' + fmt(aa * t * t / 2) + ' = <b>' + con(d, 'm') + '</b>.']
    };
  }

  // Nivel 3: la aceleración con dos velocidades y una distancia.
  function distAporD() {
    var v0 = azar([4, 5, 6, 8, 10, 12, 15]), vf = azar([10, 12, 15, 16, 20, 24, 25, 30]), d = azar([10, 16, 20, 25, 30, 40, 50, 64, 75, 100, 150, 200]);
    if (vf <= v0) return null;
    var a = (vf * vf - v0 * v0) / (2 * d), c = quienCon(a, vf);
    if (!c || !exacto(a)) return null;
    return {
      en: c.q + ' pasa de ' + con(v0, 'm/s') + ' a ' + con(vf, 'm/s') + ' mientras recorre ' + con(d, 'm') + '. ¿Cuál es su aceleración?',
      ok: con(a, 'm/s²'),
      falsas: [
        siExacto(Math.pow(vf - v0, 2) / (2 * d), { h: con(Math.pow(vf - v0, 2) / (2 * d), 'm/s²'), err: 'Elevaste la resta al cuadrado: es ' + VF + '² ' + MENOS + ' ' + V0 + '² = ' + (vf * vf) + ' ' + MENOS + ' ' + (v0 * v0) + ', no (' + vf + ' ' + MENOS + ' ' + v0 + ')².' }),
        siExacto((vf * vf - v0 * v0) / d, { h: con((vf * vf - v0 * v0) / d, 'm/s²'), err: 'Te faltó el 2: a = ' + fr(VF + '² ' + MENOS + ' ' + V0 + '²', '2d') + '.' }),
        siExacto(vf * vf / (2 * d), { h: con(vf * vf / (2 * d), 'm/s²'), err: 'Te faltó restar ' + V0 + '²: no parte del reposo.' }),
        siExacto((vf - v0) / d, { h: con((vf - v0) / d, 'm/s²'), err: 'Dividiste el cambio de velocidad entre la distancia; sin tiempo, usa ' + F_V2 + '.' })
      ],
      pasos: ['No aparece t: ' + F_V2 + '.',
        'a = ' + fr(vf + '² ' + MENOS + ' ' + v0 + '²', '2 × ' + d) + ' = ' + fr(vf * vf - v0 * v0, 2 * d) + ' = <b>' + con(a, 'm/s²') + '</b>.']
    };
  }

  // Nivel 3: con dos velocidades y el tiempo, el área de la v–t (un trapecio).
  function distTrapecio() {
    var v0 = azar([2, 4, 5, 6, 8, 10, 12]), vf = azar([10, 12, 14, 16, 18, 20, 24, 30]), t = azar([2, 3, 4, 5, 6, 8, 10, 20, 40]);
    if (vf <= v0) return null;
    var d = (v0 + vf) / 2 * t, a = (vf - v0) / t;
    var q = a <= 1 ? 'Un tren' : quienCon(a, vf) ? quienCon(a, vf).q : null;
    if (!q || !exacto(d) || !exacto(a) || d > 1000) return null;
    return {
      en: q + ' pasa de ' + con(v0, 'm/s') + ' a ' + con(vf, 'm/s') + ' en ' + con(t, 's') + ', con aceleración constante. ¿Qué distancia recorre?',
      ok: con(d, 'm'),
      falsas: [
        { h: con(vf * t, 'm'), err: 'Usaste la velocidad final todo el tiempo; empezó más lento. Usa el promedio: ' + fr(V0 + ' + ' + VF, '2') + '.' },
        { h: con(v0 * t, 'm'), err: 'Usaste la velocidad inicial todo el tiempo; aceleró. Usa el promedio: ' + fr(V0 + ' + ' + VF, '2') + '.' },
        { h: con((v0 + vf) * t, 'm'), err: 'Te faltó dividir entre 2: es el promedio de las dos velocidades por el tiempo.' },
        { h: con((vf - v0) / 2 * t, 'm'), err: 'Eso es sólo el triángulo de la v–t; falta el rectángulo de abajo, ' + V0 + '·t = ' + con(v0 * t, 'm') + '.' }
      ],
      pasos: ['En la v–t, el área bajo la recta es un trapecio: d = ' + fr(V0 + ' + ' + VF, '2') + ' · t.',
        'd = ' + fr(v0 + ' + ' + vf, '2') + ' × ' + t + ' = ' + fmt((v0 + vf) / 2) + ' × ' + t + ' = <b>' + con(d, 'm') + '</b>.']
    };
  }

  // Nivel 3: el tiempo para recorrer d desde el reposo.
  function distTreposo() {
    var a = azar([0.5, 1, 2, 3, 4, 5, 6, 8]), t = azar([2, 3, 4, 5, 6, 8, 10]), d = a * t * t / 2, c = quienCon(a, a * t);
    if (!c || !entero(d) || d > 400) return null;
    return {
      en: c.q + ' arranca del reposo y acelera ' + con(a, 'm/s²') + '. ¿Cuánto tarda en recorrer ' + con(d, 'm') + '?',
      ok: con(t, 's'),
      falsas: [
        { h: con(2 * d / a, 's'), err: 'Te faltó la raíz: t² = ' + fr('2d', 'a') + ' = ' + fmt(2 * d / a) + ', así que t = ' + con(t, 's') + '.' },
        siExacto(Math.sqrt(d / a), { h: con(Math.sqrt(d / a), 's'), err: 'Te faltó el 2: de d = ' + MEDIO + 'at², t² = ' + fr('2d', 'a') + '.' }),
        { h: con(d / a, 's'), err: 'Dividiste la distancia entre la aceleración: de d = ' + MEDIO + 'at², t² = ' + fr('2d', 'a') + ' y falta la raíz.' },
        { h: con(a * t, 's'), err: 'Calculaste ' + VF + ' = √(2ad) = ' + con(a * t, 'm/s') + ': es la velocidad que alcanza, no el tiempo.' }
      ],
      pasos: ['Del reposo: d = ' + MEDIO + 'at², así que t² = ' + fr('2d', 'a') + '.',
        't² = ' + fr('2 × ' + d, a) + ' = ' + fmt(t * t) + ', así que t = <b>' + con(t, 's') + '</b>.']
    };
  }

  function genDistancia(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(azar([distReposo, distConV0, distConV0, distVtrasD, distPista]), 'La distancia');
    if (nivel === 2) return intenta(azar([function () { return distFrenado(false); }, function () { return distFrenado(true); }, distFrenaT]), 'Frenar');
    return intenta(azar([distAporD, distTrapecio, distTreposo]), 'Problemas');
  }

  /* ==================================================================
     mrua-caida · Caída libre: v_0 = 0 y a = g = 10 m/s²
     ================================================================== */
  // Qué cae y desde dónde, con tiempos que tienen sentido (en s).
  var CAIDAS = [
    { en: 'Sueltas una piedra desde un puente y tarda {t} en llegar al agua.', ts: [2, 3, 4, 5] },
    { en: 'Una maceta cae de un balcón y tarda {t} en llegar al suelo.', ts: [1, 1.5, 2, 3] },
    { en: 'Dejas caer una moneda en un pozo y tarda {t} en llegar al fondo.', ts: [1, 2, 3] },
    { en: 'Una manzana se suelta de su rama y tarda {t} en llegar al suelo.', ts: [0.5, 1] },
    { en: 'Un clavadista se deja caer desde una roca y tarda {t} en llegar al agua.', ts: [1.5, 2, 2.5, 3] },
    { en: 'Desde un globo se suelta un costal de arena y tarda {t} en llegar al suelo.', ts: [4, 5, 6] }
  ];
  function caidaT() { var c = azar(CAIDAS), t = azar(c.ts); return { en: c.en.replace('{t}', con(t, 's')), t: t }; }

  // Nivel 1: la velocidad con que llega.
  function caidaTV() {
    var c = caidaT(), t = c.t, v = G * t;
    return {
      en: c.en + ' ¿Con qué velocidad llega?',
      ok: con(v, 'm/s'),
      falsas: [
        { h: con(G * t / 2, 'm/s'), err: 'El medio es de la altura, no de la velocidad: ' + VF + ' = gt.' },
        t !== 1 ? { h: con(G * t * t, 'm/s'), err: 'El tiempo no va al cuadrado en la velocidad: ' + VF + ' = gt.' } : null,
        { h: con(G * t * t / 2, 'm/s'), err: con(G * t * t / 2, 'm') + ' es lo que cae, h = ' + MEDIO + 'gt². La velocidad es ' + VF + ' = gt.' },
        { h: con(v, 'm'), err: 'Una velocidad se mide en m/s.' }
      ],
      pasos: ['Caída libre: ' + V0 + ' = 0 y g = ' + con(G, 'm/s²') + '.',
        VF + ' = gt = 10 × ' + fmt(t) + ' = <b>' + con(v, 'm/s') + '</b>.']
    };
  }

  // Nivel 1: la altura de la que cayó.
  function caidaTH() {
    var c = caidaT(), t = c.t, h = G * t * t / 2;
    return {
      en: c.en + ' ¿Desde qué altura cayó?',
      ok: con(h, 'm'),
      falsas: [
        { h: con(G * t * t, 'm'), err: 'Te faltó el medio: h = ' + MEDIO + 'gt² = 5t².' },
        t !== 1 ? { h: con(G * t / 2, 'm'), err: 'Te faltó el cuadrado del tiempo: ' + fmt(t) + '² = ' + fmt(t * t) + '.' } : null,
        { h: con(G * t, 'm'), err: con(G * t, 'm/s') + ' es la velocidad con que llega, no la altura.' },
        siExacto(Math.pow(G * t, 2) / 2, { h: con(Math.pow(G * t, 2) / 2, 'm'), err: 'El cuadrado es sólo del tiempo: ' + MEDIO + ' × 10 × ' + fmt(t) + '².' })
      ],
      pasos: ['Caída libre: ' + V0 + ' = 0 y g = ' + con(G, 'm/s²') + '.',
        'h = ' + MEDIO + 'gt² = ' + MEDIO + ' × 10 × ' + fmt(t) + '² = 5 × ' + fmt(t * t) + ' = <b>' + con(h, 'm') + '</b>.']
    };
  }

  // Nivel 1: cuánto tarda en llegar a una velocidad.
  function caidaVT() {
    var v = azar([10, 15, 20, 25, 30, 40, 50]), t = v / G;
    return {
      en: 'Sueltas una piedra desde lo alto de un acantilado. ¿Cuánto tarda en ir a ' + con(v, 'm/s') + '?',
      ok: con(t, 's'),
      falsas: [
        { h: con(v * G, 's'), err: 'Multiplicaste; de ' + VF + ' = gt, t = ' + fr(VF, 'g') + '.' },
        siExacto(v / 5, { h: con(v / 5, 's'), err: 'Dividiste entre 5: el medio es de la altura. Aquí t = ' + fr(VF, 'g') + ' = ' + fr(v, 10) + '.' }),
        siExacto(G / v, { h: con(G / v, 's'), err: 'Volteaste la fracción: t = ' + fr(VF, 'g') + '.' }),
        siExacto(v / 20, { h: con(v / 20, 's'), err: 'Dividiste entre 2g; ese 2g es de ' + VF + '² = 2gh. Aquí t = ' + fr(VF, 'g') + '.' })
      ],
      pasos: ['Caída libre: ' + V0 + ' = 0 y g = ' + con(G, 'm/s²') + '. De ' + VF + ' = gt:',
        't = ' + fr(VF, 'g') + ' = ' + fr(v, 10) + ' = <b>' + con(t, 's') + '</b>.']
    };
  }

  // Nivel 1: la masa no importa.
  var PAREJAS = [['una bola de boliche de 6 kg', 'una pelota de tenis de 60 g', 'La bola de boliche', 'La pelota de tenis'],
    ['un martillo de 1 kg', 'un clavo de 10 g', 'El martillo', 'El clavo'],
    ['una sandía de 5 kg', 'una naranja de 200 g', 'La sandía', 'La naranja']];
  function caidaMasa() {
    var p = azar(PAREJAS);
    return {
      en: 'Sin aire, sueltas al mismo tiempo y desde la misma altura ' + p[0] + ' y ' + p[1] + '. ¿Cuál llega primero al suelo?',
      ok: 'Llegan al mismo tiempo',
      falsas: [
        { h: p[2], err: 'Pesar más no hace que caiga más rápido: sin aire, todo gana 10 m/s cada segundo.' },
        { h: p[3], err: 'Ser más ligero no cambia cómo cae: sin aire, todo cae con la misma aceleración, g.' },
        { h: 'Depende de la altura', err: 'La altura cambia cuánto tardan, pero los dos tardan lo mismo.' }
      ],
      pasos: ['Sin aire, todo cae con la misma aceleración, g = ' + con(G, 'm/s²') + ': la masa no importa.',
        'Los dos tardan lo mismo: <b>llegan al mismo tiempo</b>.'],
      ask: 'Elige la correcta'
    };
  }

  // Nivel 2: con la altura, el tiempo o la velocidad con que llega.
  var ALTURAS = [
    { en: 'Una maceta cae desde un balcón a {h} de altura.', hs: [5, 20, 45], a: 'al suelo' },
    { en: 'Sueltas una piedra desde un puente a {h} sobre el río.', hs: [20, 45, 80, 125], a: 'al agua' },
    { en: 'Desde un helicóptero se suelta un paquete a {h} de altura.', hs: [80, 125, 180, 245, 320], a: 'al suelo' },
    { en: 'Desde la azotea de un edificio de {h} se deja caer una pelota.', hs: [45, 80, 125, 180], a: 'al suelo' },
    { en: 'Dejas caer una piedra a un pozo de {h} de hondo.', hs: [20, 45, 80], a: 'al fondo' },
    { en: 'Un clavadista se deja caer desde una roca a {h} sobre el agua.', hs: [5, 20, 45], a: 'al agua' }
  ];
  function caidaH() { var c = azar(ALTURAS), h = azar(c.hs); return { en: c.en.replace('{h}', con(h, 'm')), h: h, t: Math.sqrt(2 * h / G), a: c.a }; }

  function caidaHT() {
    var c = caidaH(), h = c.h, t = c.t;
    return {
      en: c.en + ' ¿Cuánto tarda en llegar ' + c.a + '?',
      ok: con(t, 's'),
      falsas: [
        siExacto(h / G, { h: con(h / G, 's'), err: 'Dividiste la altura entre g. De h = ' + MEDIO + 'gt², t² = ' + fr('2h', 'g') + ', y falta la raíz.' }),
        t !== 1 ? { h: con(2 * h / G, 's'), err: 'Te faltó la raíz: t² = ' + fr('2 × ' + h, 10) + ' = ' + fmt(t * t) + ', así que t = ' + con(t, 's') + '.' } : null,
        siExacto(h / (2 * G), { h: con(h / (2 * G), 's'), err: 'Dividiste entre 2g. De h = ' + MEDIO + 'gt², t² = ' + fr('2h', 'g') + '.' }),
        { h: con(G * t, 's'), err: con(G * t, 'm/s') + ' es la velocidad con que llega, no el tiempo.' }
      ],
      pasos: ['Caída libre: h = ' + MEDIO + 'gt² = 5t².',
        '5t² = ' + h + ', así que t² = ' + fmt(t * t) + ' y t = <b>' + con(t, 's') + '</b>.']
    };
  }

  function caidaHV() {
    var c = caidaH(), h = c.h, t = c.t, v = G * t;
    return {
      en: c.en + ' ¿Con qué velocidad llega ' + c.a + '?',
      ok: con(v, 'm/s'),
      falsas: [
        { h: con(2 * G * h, 'm/s'), err: 'Te faltó la raíz: ' + VF + '² = 2 × 10 × ' + h + ' = ' + (2 * G * h) + ', así que ' + VF + ' = ' + con(v, 'm/s') + '.' },
        { h: con(h / t, 'm/s'), err: con(h / t, 'm/s') + ' es su velocidad media: cae ' + con(h, 'm') + ' en ' + con(t, 's') + '. Llega al doble, porque va cada vez más rápido.' },
        t !== 1 ? { h: con(G * t * t, 'm/s'), err: 'Usaste t² en vez de t: t² = ' + fmt(t * t) + ', así que t = ' + con(t, 's') + ' y ' + VF + ' = 10 × ' + fmt(t) + '.' } : null,
        { h: con(G * h, 'm/s'), err: 'Te faltaron el 2 y la raíz: ' + VF + '² = 2gh.' }
      ],
      pasos: ['Sin tiempo: ' + VF + '² = 2gh = 2 × 10 × ' + h + ' = ' + (2 * G * h) + '.',
        VF + ' = <b>' + con(v, 'm/s') + '</b>.']
    };
  }

  // Nivel 3: cuánto cae entre dos instantes: 5, 15, 25, 35… (los 1, 3, 5, 7 del carrito, por 5).
  var MUY_ALTO = ['Sueltas una piedra desde un acantilado muy alto.', 'Desde un globo muy alto se suelta un costal de arena.',
    'Una piedra cae a un pozo muy hondo.'];
  function caidaSegundo() {
    var n = azar([2, 3, 4, 5, 6]), d = G / 2 * (2 * n - 1);
    return {
      en: azar(MUY_ALTO) + ' ¿Cuántos metros cae entre t = ' + con(n - 1, 's') + ' y t = ' + con(n, 's') + '?',
      ok: con(d, 'm'),
      falsas: [
        { h: con(5 * n * n, 'm'), err: 'Eso es todo lo que cae en ' + con(n, 's') + '. En los primeros ' + con(n - 1, 's') + ' ya había caído ' + con(5 * (n - 1) * (n - 1), 'm') + '.' },
        { h: con(G * n, 'm'), err: con(G * n, 'm/s') + ' es su velocidad en t = ' + con(n, 's') + ', no lo que cae.' },
        { h: con(5 * (n - 1) * (n - 1), 'm'), err: 'Eso es lo que cayó antes, hasta t = ' + con(n - 1, 's') + '.' },
        { h: con(G * (n - 1), 'm'), err: con(G * (n - 1), 'm/s') + ' es su velocidad en t = ' + con(n - 1, 's') + '; en ese segundo va cada vez más rápido.' }
      ],
      pasos: ['h = 5t²: en t = ' + con(n, 's') + ' lleva ' + con(5 * n * n, 'm') + ' y en t = ' + con(n - 1, 's') + ', ' + con(5 * (n - 1) * (n - 1), 'm') + '.',
        (5 * n * n) + ' ' + MENOS + ' ' + (5 * (n - 1) * (n - 1)) + ' = <b>' + con(d, 'm') + '</b>: crecen como 1, 3, 5, 7…'],
      ask: 'Resuelve'
    };
  }

  // Nivel 3: la altura para llegar al suelo con cierta rapidez, en km/h.
  function caidaKmh() {
    var k = azar([18, 36, 54, 72, 90, 108, 144]), v = KMH[k], h = v * v / (2 * G);
    return {
      en: '¿Desde qué altura hay que soltar ' + azar(['una piedra', 'una pelota', 'una canica', 'un balín']) + ' para que llegue al suelo a ' + con(k, 'km/h') + '?',
      ok: con(h, 'm'),
      falsas: [
        siExacto(k * k / (2 * G), { h: con(k * k / (2 * G), 'm'), err: 'Usaste km/h con m/s². ' + pasaKmh(k) }),
        { h: con(v * v / G, 'm'), err: 'Te faltó el 2: h = ' + fr(VF + '²', '2g') + '.' },
        siExacto(v / (2 * G), { h: con(v / (2 * G), 'm'), err: 'Te faltó el cuadrado: ' + v + '² = ' + (v * v) + '.' }),
        { h: con(v * v / 2, 'm'), err: 'Te faltó la g: h = ' + fr(VF + '²', '2g') + '.' }
      ],
      pasos: [pasaKmh(k),
        'h = ' + fr(VF + '²', '2g') + ' = ' + fr(v + '²', 20) + ' = <b>' + con(h, 'm') + '</b>.']
    };
  }

  // Nivel 3: a qué altura va después de unos segundos (lo que queda, no lo que cayó).
  function caidaAltura() {
    var h0 = azar([45, 80, 100, 125, 150, 180, 200]), t = azar([1, 2, 3, 4]), cayo = G * t * t / 2, h = h0 - cayo;
    if (h <= 0) return null;
    return {
      en: 'Sueltas una piedra desde ' + con(h0, 'm') + ' de altura. ¿A qué altura sobre el suelo está al cabo de ' + con(t, 's') + '?',
      ok: con(h, 'm'),
      falsas: [
        { h: con(cayo, 'm'), err: 'Eso es lo que ha caído. Su altura es lo que le queda: ' + h0 + ' ' + MENOS + ' ' + fmt(cayo) + '.' },
        h0 - 2 * cayo > 0 ? { h: con(h0 - 2 * cayo, 'm'), err: 'Te faltó el medio: en ' + con(t, 's') + ' cae ' + MEDIO + ' × 10 × ' + t + '² = ' + con(cayo, 'm') + '.' } : null,
        t !== 1 ? { h: con(h0 - G * t / 2, 'm'), err: 'Te faltó el cuadrado del tiempo: cae 5 × ' + t + '² = ' + con(cayo, 'm') + '.' } : null,
        h0 - G * t !== h ? { h: con(h0 - G * t, 'm'), err: 'Restaste su velocidad, 10 × ' + t + ' = ' + con(G * t, 'm/s') + '; se resta lo que cayó, ' + con(cayo, 'm') + '.' } : null
      ],
      pasos: ['En ' + con(t, 's') + ' cae h = 5t² = 5 × ' + t + '² = ' + con(cayo, 'm') + '.',
        'Le quedan ' + h0 + ' ' + MENOS + ' ' + fmt(cayo) + ' = <b>' + con(h, 'm') + '</b> sobre el suelo.']
    };
  }

  function genCaida(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(Math.random() < 0.12 ? caidaMasa : azar([caidaTV, caidaTH, caidaTH, caidaVT]), 'Caída libre');
    if (nivel === 2) return intenta(azar([caidaHT, caidaHV]), 'Caída libre');
    return intenta(azar([caidaSegundo, caidaKmh, caidaAltura]), 'Caída libre');
  }

  /* ==================================================================
     mrua-tiro · Tiro vertical, como lo enseña Gil: hacia arriba es positivo, arriba v_f = 0 y
     a = g = −10 m/s², y se resuelve con las mismas tres fórmulas del MRUA.
     ================================================================== */
  var A_G = 'a = g = ' + con(-G, 'm/s²');
  var LANZAMIENTOS = [
    { en: 'Un malabarista lanza una pelota hacia arriba a {v}.', vs: [5, 6, 8] },
    { en: 'Lanzas una pelota hacia arriba a {v}.', vs: [10, 15, 20, 25] },
    { en: 'Pateas un balón hacia arriba a {v}.', vs: [15, 20, 25] },
    { en: 'Una fuente echa un chorro hacia arriba a {v}.', vs: [10, 20, 30] },
    { en: 'Una resortera lanza una piedra hacia arriba a {v}.', vs: [20, 25, 30, 35, 40] },
    { en: 'Una flecha sale hacia arriba a {v}.', vs: [30, 35, 40, 45, 50, 60] }
  ];
  function lanza(vs) {
    var c = azar(LANZAMIENTOS), v0 = azar(vs ? c.vs.filter(function (v) { return vs.indexOf(v) >= 0; }) : c.vs);
    if (v0 === undefined) return null;
    return { en: c.en.replace('{v}', con(v0, 'm/s')), v0: v0, sube: v0 / G, hmax: v0 * v0 / (2 * G) };
  }

  // Nivel 1: cuánto tarda en subir.
  function tiroT() {
    var c = lanza();
    if (!c) return null;
    var v0 = c.v0, t = c.sube;
    return {
      en: c.en + ' ¿Cuánto tarda en llegar a lo más alto?',
      ok: con(t, 's'),
      falsas: [
        { h: con(2 * t, 's'), err: 'Ése es el tiempo de subir y bajar. A lo más alto llega a la mitad: de 0 = ' + v0 + ' ' + MENOS + ' 10t, t = ' + fr(v0, 10) + '.' },
        { h: con(v0 * G, 's'), err: 'Multiplicaste. De 0 = ' + v0 + ' ' + MENOS + ' 10t se despeja dividiendo: t = ' + fr(v0, 10) + '.' },
        siExacto(G / v0, { h: con(G / v0, 's'), err: 'Volteaste la fracción. De 0 = ' + v0 + ' ' + MENOS + ' 10t, t = ' + fr(v0, 10) + '.' }),
        siExacto(v0 / (2 * G), { h: con(v0 / (2 * G), 's'), err: 'Dividiste entre 20, que sale en la altura máxima. Para el tiempo: 0 = ' + v0 + ' ' + MENOS + ' 10t, t = ' + fr(v0, 10) + '.' }),
        c.hmax !== t ? { h: con(c.hmax, 's'), err: con(c.hmax, 'm') + ' es la altura máxima, no el tiempo.' } : null
      ],
      pasos: ['Arriba, ' + VF + ' = 0 y ' + A_G + '. Con ' + F_VF + ':',
        '0 = ' + v0 + ' ' + MENOS + ' 10t, así que t = ' + fr(v0, 10) + ' = <b>' + con(t, 's') + '</b>.']
    };
  }

  // Nivel 1: la altura máxima.
  function tiroH() {
    var c = lanza();
    if (!c) return null;
    var v0 = c.v0, h = c.hmax;
    return {
      en: c.en + ' ¿Qué altura máxima alcanza?',
      ok: con(h, 'm'),
      falsas: [
        { h: con(v0 * v0 / G, 'm'), err: 'Te faltó el 2: 0 ' + MENOS + ' ' + v0 + '² = 2(' + MENOS + '10)d, así que d = ' + fr(v0 * v0, 20) + '. Es lo que subiría sin frenar, a ' + con(v0, 'm/s') + ' todo el tiempo.' },
        { h: con(v0 * v0 / 2, 'm'), err: 'Te faltó la aceleración: 2(' + MENOS + '10) = ' + MENOS + '20, así que d = ' + fr(v0 * v0, 20) + '.' },
        { h: con(2 * v0 * v0 / G, 'm'), err: 'Usaste el tiempo de subir y bajar. Sube sólo durante ' + con(c.sube, 's') + '.' },
        siExacto(v0 / 2, { h: con(v0 / 2, 'm'), err: 'Te faltó el cuadrado: ' + v0 + '² = ' + (v0 * v0) + '.' })
      ],
      pasos: ['Arriba, ' + VF + ' = 0 y ' + A_G + '. Sin tiempo, con ' + F_V2 + ':',
        '0 ' + MENOS + ' ' + v0 + '² = 2(' + MENOS + '10)d, así que d = ' + fr(v0 * v0, 20) + ' = <b>' + con(h, 'm') + '</b>.']
    };
  }

  // Nivel 2: la velocidad en un instante (de subida o de bajada).
  function tiroVt() {
    var c = lanza([20, 25, 30, 40, 50, 60]);
    if (!c) return null;
    var v0 = c.v0, t = azar([1, 2, 3, 4, 5, 6, 7]);
    if (t >= 2 * c.sube || t === c.sube) return null;
    var v = v0 - G * t;
    return {
      en: c.en + ' ¿Qué velocidad lleva al cabo de ' + con(t, 's') + '? Hacia arriba es positivo.',
      ok: sig(v) + NB + 'm/s',
      falsas: [
        { h: sig(v0 + G * t) + NB + 'm/s', err: 'La gravedad la frena: ' + A_G + ', así que pierde 10 m/s cada segundo.' },
        v < 0 ? { h: sig(-v) + NB + 'm/s', err: 'A los ' + con(t, 's') + ' ya pasó lo más alto (' + con(c.sube, 's') + '): va bajando, y su velocidad es negativa.' }
          : { h: sig(-v) + NB + 'm/s', err: 'Todavía no llega arriba (' + con(c.sube, 's') + '): sigue subiendo, y su velocidad es positiva.' },
        { h: sig(v0 - G * t / 2) + NB + 'm/s', err: 'El medio es de la altura. La velocidad es ' + F_VF + ' = ' + v0 + ' ' + MENOS + ' 10t.' },
        { h: sig(G * t) + NB + 'm/s', err: 'Faltó la velocidad con que salió: ' + VF + ' = ' + v0 + ' ' + MENOS + ' 10 × ' + t + '.' }
      ],
      pasos: [F_VF + ', con ' + A_G + '.',
        VF + ' = ' + v0 + ' ' + MENOS + ' 10 × ' + t + ' = <b>' + sig(v) + NB + 'm/s</b>' + (v < 0 ? ': ya va bajando.' : ': todavía sube.')]
    };
  }

  // Nivel 2: la altura en un instante.
  function tiroHt() {
    var c = lanza([20, 25, 30, 40, 50]);
    if (!c) return null;
    var v0 = c.v0, t = azar([1, 2, 3, 4, 5, 6]);
    if (t >= 2 * c.sube) return null;
    var h = v0 * t - G * t * t / 2;
    return {
      en: c.en + ' ¿A qué altura está al cabo de ' + con(t, 's') + '?',
      ok: con(h, 'm'),
      falsas: [
        { h: con(v0 * t, 'm'), err: 'Eso subiría sin frenar. Falta lo que la gravedad le quita: ' + MEDIO + 'at² = ' + MEDIO + '(' + MENOS + '10)t² = ' + MENOS + '5t².' },
        v0 * t - G * t * t >= 0 && v0 * t - G * t * t !== h ? { h: con(v0 * t - G * t * t, 'm'), err: 'Te faltó el medio: ' + MEDIO + '(' + MENOS + '10)t² = ' + MENOS + '5t², no ' + MENOS + '10t².' } : null,
        { h: con(v0 * t + G * t * t / 2, 'm'), err: 'La gravedad la frena: a es negativa, así que el ' + MEDIO + 'at² resta.' },
        t !== 1 ? { h: con(v0 * t - G * t / 2, 'm'), err: 'Te faltó el cuadrado del tiempo: ' + t + '² = ' + (t * t) + '.' } : null
      ],
      pasos: [F_D + ', con ' + A_G + ': d = ' + v0 + 't ' + MENOS + ' 5t².',
        'd = ' + v0 + ' × ' + t + ' ' + MENOS + ' 5 × ' + t + '² = ' + (v0 * t) + ' ' + MENOS + ' ' + (5 * t * t) + ' = <b>' + con(h, 'm') + '</b>.']
    };
  }

  // Nivel 2: cuánto tiempo está en el aire.
  function tiroAire() {
    var c = lanza();
    if (!c) return null;
    var v0 = c.v0, t = 2 * c.sube;
    return {
      en: c.en + ' ¿En cuánto tiempo vuelve a donde salió?',
      ok: con(t, 's'),
      falsas: [
        { h: con(c.sube, 's'), err: 'Ése es sólo el tiempo de subida; baja en el mismo tiempo: ' + fmt(c.sube) + ' + ' + fmt(c.sube) + '.' },
        c.hmax !== t ? { h: con(c.hmax, 's'), err: con(c.hmax, 'm') + ' es la altura máxima, no un tiempo.' } : null,
        siExacto(v0 / (2 * G), { h: con(v0 / (2 * G), 's'), err: 'Dividiste entre 20. Sube durante ' + con(c.sube, 's') + ' (de 0 = ' + v0 + ' ' + MENOS + ' 10t) y baja lo mismo: el total es el doble.' }),
        { h: con(4 * c.sube, 's'), err: 'Contaste de más: sube ' + con(c.sube, 's') + ' y baja otros ' + con(c.sube, 's') + '.' }
      ],
      pasos: ['Arriba, ' + VF + ' = 0: 0 = ' + v0 + ' ' + MENOS + ' 10t, así que sube durante ' + con(c.sube, 's') + ' y baja en el mismo tiempo.',
        fmt(c.sube) + ' + ' + fmt(c.sube) + ' = <b>' + con(t, 's') + '</b>.']
    };
  }

  // Nivel 3: con qué velocidad lanzar para que suba h.
  function tiroV0() {
    var v0 = azar([30, 40, 50, 60]), h = v0 * v0 / (2 * G), t = v0 / G;
    return {
      en: '¿A qué velocidad hay que lanzar una piedra hacia arriba para que suba ' + con(h, 'm') + '?',
      ok: con(v0, 'm/s'),
      falsas: [
        { h: con(2 * G * h, 'm/s'), err: 'Te faltó la raíz: ' + V0 + '² = ' + (2 * G * h) + ', así que ' + V0 + ' = ' + con(v0, 'm/s') + '.' },
        siExacto(h / G, { h: con(h / G, 'm/s'), err: 'Dividiste la altura entre 10. De 0 ' + MENOS + ' ' + V0 + '² = 2(' + MENOS + '10)(' + fmt(h) + '), ' + V0 + '² = ' + (v0 * v0) + '.' }),
        { h: con(t, 'm/s'), err: fmt(t) + ' es el tiempo que tarda en subir, en segundos, no una velocidad.' },
        siExacto(Math.sqrt(G * h), { h: con(Math.sqrt(G * h), 'm/s'), err: 'Te faltó el 2: ' + V0 + '² = 2 × 10 × ' + fmt(h) + ' = ' + (v0 * v0) + '.' })
      ],
      pasos: ['Arriba, ' + VF + ' = 0 y ' + A_G + '. Sin tiempo: 0 ' + MENOS + ' ' + V0 + '² = 2(' + MENOS + '10)(' + fmt(h) + '), así que ' + V0 + '² = ' + (v0 * v0) + '.',
        V0 + ' = <b>' + con(v0, 'm/s') + '</b>.']
    };
  }

  // Nivel 3: arriba, la velocidad es 0 pero la aceleración no.
  function tiroArriba() {
    var c = lanza();
    if (!c) return null;
    return {
      en: c.en + ' En el punto más alto, ¿cuánto valen su velocidad y su aceleración? Hacia arriba es positivo.',
      ok: 'v = 0 y a = ' + con(-G, 'm/s²'),
      falsas: [
        { h: 'v = 0 y a = 0', err: 'Si la aceleración fuera 0, se quedaría arriba, flotando. La gravedad sigue jalando: ' + A_G + '.' },
        { h: 'v = ' + con(c.v0, 'm/s') + ' y a = ' + con(-G, 'm/s²'), err: 'Ésa es la velocidad con que salió. Arriba se detiene un instante: v = 0.' },
        { h: 'v = 0 y a = +' + con(G, 'm/s²'), err: 'La gravedad jala hacia abajo: con hacia arriba positivo, ' + A_G + '.' }
      ],
      pasos: ['Arriba se detiene un instante: ' + VF + ' = 0.',
        'La gravedad no se apaga: <b>' + A_G + '</b>, y por eso empieza a caer.'],
      ask: 'Elige la correcta'
    };
  }

  // Nivel 3: con qué velocidad vuelve a la mano.
  function tiroVuelve() {
    var c = lanza([15, 20, 25]);
    if (!c) return null;
    var v0 = c.v0;
    return {
      en: c.en + ' ¿Con qué velocidad vuelve a donde salió? Hacia arriba es positivo.',
      ok: sig(-v0) + NB + 'm/s',
      falsas: [
        { h: '0' + NB + 'm/s', err: 'Arriba sí va a 0. Al volver lleva la misma rapidez con que salió.' },
        { h: sig(v0) + NB + 'm/s', err: 'La rapidez es la misma, pero ahora va hacia abajo: su velocidad es negativa.' },
        { h: sig(-2 * v0) + NB + 'm/s', err: 'No gana más de lo que perdió: baja en el mismo tiempo que subió, ' + con(c.sube, 's') + '.' }
      ],
      pasos: ['Sube durante ' + con(c.sube, 's') + ' y baja en el mismo tiempo, así que gana lo que perdió.',
        'Vuelve con ' + con(v0, 'm/s') + ' de rapidez, hacia abajo: <b>' + sig(-v0) + NB + 'm/s</b>.']
    };
  }

  // Nivel 3: en qué dos instantes pasa por una altura (de subida y de bajada).
  function tiroDos() {
    var v0 = azar([20, 30, 40, 50]), sube = v0 / G, t1 = azar([1, 2, 3, 4]);
    if (t1 >= sube) return null;
    var t2 = 2 * sube - t1, h = v0 * t1 - G * t1 * t1 / 2;
    return {
      en: 'Lanzas una piedra hacia arriba a ' + con(v0, 'm/s') + '. ¿En qué instantes está a ' + con(h, 'm') + ' de altura?',
      ok: con(t1, 's') + ' y ' + con(t2, 's'),
      falsas: [
        { h: 'Sólo en t = ' + con(t1, 's'), err: 'También pasa por ahí al bajar, en t = ' + con(t2, 's') + ': la parábola corta dos veces esa altura.' },
        { h: 'Sólo en t = ' + con(t2, 's'), err: 'Antes pasó por ahí de subida, en t = ' + con(t1, 's') + ': la parábola corta dos veces esa altura.' },
        { h: 'En t = ' + con(sube, 's'), err: 'En t = ' + con(sube, 's') + ' está en lo más alto, a ' + con(v0 * v0 / (2 * G), 'm') + '.' }
      ],
      pasos: ['h = ' + v0 + 't ' + MENOS + ' 5t² = ' + h + ', así que 5t² ' + MENOS + ' ' + v0 + 't + ' + h + ' = 0, o t² ' + MENOS + ' ' + (v0 / 5) + 't + ' + (h / 5) + ' = 0.',
        '(t ' + MENOS + ' ' + t1 + ')(t ' + MENOS + ' ' + t2 + ') = 0: <b>' + con(t1, 's') + ' y ' + con(t2, 's') + '</b>, de subida y de bajada.']
    };
  }

  function genTiro(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(azar([tiroT, tiroH]), 'Tiro vertical');
    if (nivel === 2) return intenta(azar([tiroVt, tiroHt, tiroAire]), 'Tiro vertical');
    return intenta(azar([tiroV0, tiroArriba, tiroVuelve, tiroDos]), 'Tiro vertical');
  }

  M.GENERADORES['mrua-acelerar'] = genAcelerar;
  M.GENERADORES['mrua-distancia'] = genDistancia;
  M.GENERADORES['mrua-caida'] = genCaida;
  M.GENERADORES['mrua-tiro'] = genTiro;

  // Para las pruebas: los formatos y el filtro de lo ya resuelto.
  M.mrua = { fmt: fmt, exacto: exacto, repite: repite, cantidades: cantidades, huella: huella, YA_RESUELTOS: YA_RESUELTOS, KMH: KMH };
})();
