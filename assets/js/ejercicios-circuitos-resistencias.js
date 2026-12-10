/* Práctica de «Los circuitos de resistencias» (Física, semana 27). Usa el motor de ejercicios-motor.js y las
 * herramientas de ejercicios-fisica.js (M.fisica: armar, juntar, azar). Cada generador devuelve
 * { enunciado, correcta, opciones: [{ val, ok, err }], meta }, con meta.pasos para enseñar la solución.
 *
 *   cr-serie     las resistencias en serie: un solo camino, la misma corriente; los voltajes se suman.
 *                1 · R_e de dos o tres; la corriente con dos; el voltaje de una, con la corriente dada
 *                2 · el voltaje de una (primero la corriente); despeja una resistencia; con kΩ, la corriente en
 *                    mA; el voltaje de la fuente desde el de una
 *                3 · tres, entre Ω y kΩ, el voltaje de una; agregar una resistencia; del voltaje de una al de
 *                    otra; despeja una de tres
 *   cr-paralelo  las resistencias en paralelo: el mismo voltaje; las corrientes se suman.
 *                1 · R_e de dos, producto entre suma; n iguales, R/n; la corriente de una rama
 *                2 · R_e de tres, con los inversos; la corriente total; la otra resistencia desde la corriente
 *                    total; con kΩ, la total en mA
 *                3 · despeja una de dos desde R_e; la total con tres; R_e desde la corriente en mA; la corriente
 *                    de una rama con kΩ, en mA
 *   cr-mixtos    la potencia y los arreglos mixtos: P = VI = I²R = V²/R.
 *                1 · P = VI, con la corriente en A o en mA; la corriente de dos aparatos en un circuito de 120 V
 *                    (la que pasa por la pastilla)
 *                2 · P = I²R; P = V²/R; la potencia de una en serie y de una en paralelo
 *                3 · los mixtos: R_e de una en serie con un par en paralelo, y de un par en serie que va en
 *                    paralelo con otra; de regreso, la corriente de una rama; dos pares en paralelo, en serie;
 *                    cuál se calienta más y con qué potencia; la potencia de todo un arreglo mixto; tres
 *                    aparatos en 120 V, y si se bota la pastilla
 *   cr-ideas     concepto: si uno se funde, dónde va el amperímetro y el voltímetro, por qué se bota la pastilla,
 *                por qué una casa va en paralelo, qué pasa al agregar una resistencia, cuál se calienta más. Tiene
 *                pocas versiones por naturaleza y no cuenta para el mínimo de 200 enunciados. Recuerda las que ya
 *                salieron en cada nivel para no repetirlas en una tanda.
 *
 * Números para hacer de cabeza (Gil enseña sin calculadora): todas las opciones, la correcta y las falsas, salen
 * exactas con a lo más dos decimales, o con «≈» si se redondean. Los pares en paralelo dan producto entre suma
 * exacto (3 y 6 dan 2; 4 y 12, 3; 10 y 15, 6) y los tríos, un común denominador chico. Cada opción falsa es un
 * error real, con su explicación, y sólo se ofrece si se escribe de cabeza. Y toda cuenta de los pasos sale de
 * cabeza (ver «De cabeza»): un ejercicio que pida 36 × 48, 24² o 1,296/24 se descarta. Los datos son de verdad: el enchufe da
 * 120 V; una pila, 1.5 o 9 V (con corrientes de mA); la batería del coche, 12 V; las fuentes de laboratorio, de 3 a
 * 60 V y hasta 6 A; una pastilla aguanta 15 o 20 A; los aparatos que se calientan (plancha, tostador, parrilla,
 * secadora, cafetera) se toman como resistencias fijas, con potencias de verdad.
 * Lo que la lección ya resuelve no sale aquí: ver YA_RESUELTOS. M.circuitosResistencias queda expuesto para las
 * pruebas (scratch/semana-27/cr-prueba-generadores.mjs) y para la tarea. */
(function () {
  'use strict';
  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var azar = F.azar;
  var NB = ' ';
  var OM = 'Ω';
  var KOM = 'k' + OM;

  /* ---------- Números y textos ---------- */
  function r12(x) { return x === 0 || typeof x !== 'number' || !isFinite(x) ? x : Number(x.toPrecision(12)); }
  // Punto decimal, coma de miles, signo menos tipográfico.
  function fmt(x) {
    var r = r12(x);
    if (typeof r !== 'number' || !isFinite(r)) return String(r);
    if (r === 0) r = 0;
    var s = Math.abs(r).toFixed(9).replace(/\.?0+$/, '');
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (r < 0 ? F.MENOS : '') + p.join('.');
  }
  function exacto(x, dec) {
    var k = Math.pow(10, dec);
    return isFinite(x) && Math.abs(x * k - Math.round(x * k)) < 1e-9 * Math.max(1, Math.abs(x * k));
  }
  // Una cantidad que se escribe de cabeza: finita, mayor que 0 y con a lo más dos decimales.
  function limpio(x, dec) { return isFinite(x) && x > 0 && exacto(x, dec === undefined ? 2 : dec); }
  function ent(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function de(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function con(x, u) { return fmt(x) + NB + u; }
  function enO(x) { return con(x, OM); }
  function enV(x) { return con(x, 'V'); }
  function enA(x) { return con(x, 'A'); }
  function enW(x) { return con(x, 'W'); }
  function enMA(a) { return con(r12(a * 1000), 'mA'); }        // a, en amperes
  function enKO(o) { return con(r12(o / 1000), KOM); }         // o, en ohms
  function suma(xs) { return xs.reduce(function (a, b) { return a + b; }, 0); }
  function paralelo(xs) { return r12(1 / suma(xs.map(function (x) { return 1 / x; }))); }
  function mcd(a, b) { return b ? mcd(b, a % b) : a; }
  function mcm(a, b) { return a / mcd(a, b) * b; }
  function sub(letra, k) { return letra + '<sub>' + k + '</sub>'; }
  var RE = sub('R', 'e');
  // «4 Ω, 6 Ω y 12 Ω».
  function lista(xs, f) {
    var t = xs.map(f || enO);
    return t.length === 1 ? t[0] : t.slice(0, -1).join(', ') + ' y ' + t[t.length - 1];
  }
  function sumaTxt(xs) { return xs.map(fmt).join(' + '); }
  // Producto entre suma, con el producto y la suma hechos antes: en el reto, la fracción se lee en línea (18/9).
  function prodSuma(a, b) { return 'Producto: ' + fmt(a) + ' × ' + fmt(b) + ' = ' + fmt(a * b) + '; suma: ' + fmt(a) + ' + ' + fmt(b) + ' = ' + fmt(a + b); }
  function falsa(cond, h, err) { return cond ? { h: h, err: err } : null; }

  // mA → A y kΩ → Ω con un paréntesis, como en Corriente y magnetismo: la unidad que se cancela va tachada.
  function tacha(u) { return '<span class="conv-u conv-u--tachada">' + u + '</span>'; }
  function par(n, d) { return '<span class="conv-pot"><span class="conv-par">(</span>' + fr(n, d) + '<span class="conv-par">)</span></span>'; }
  function pasaKO(o) { return fmt(r12(o / 1000)) + NB + tacha(KOM) + ' ' + par('1,000' + NB + OM, '1' + NB + tacha(KOM)) + ' = ' + enO(o); }
  function aMA(a) { return fmt(a) + NB + tacha('A') + ' ' + par('1,000' + NB + 'mA', '1' + NB + tacha('A')) + ' = ' + enMA(a); }
  function deMA(a) { return fmt(r12(a * 1000)) + NB + tacha('mA') + ' ' + par('1' + NB + 'A', '1,000' + NB + tacha('mA')) + ' = ' + enA(a); }
  // Las mismas, sin paréntesis, para los pasos cortos del reto.
  function cortaKO(o) { return enKO(o) + ' = ' + enO(o); }

  /* ---------- Quién da el voltaje ----------
     La batería del coche, 12 V; una pila de 9 V, sólo con corrientes de a lo más 0.1 A; una pila de 1.5 V, con a lo
     más 1 A; una fuente de laboratorio, con lo demás (hasta 6 A). */
  function quien(v, i) {
    if (v === 12 && i <= 20) return 'Una batería de 12' + NB + 'V';
    if (v === 9 && i <= 0.1) return 'Una pila de 9' + NB + 'V';
    if (v === 1.5 && i <= 1) return 'Una pila de 1.5' + NB + 'V';
    return i <= 6 ? 'Una fuente de ' + enV(v) : null;
  }
  var FUENTES = [3, 4.5, 5, 6, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 48, 60];
  var R_CHICAS = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 25, 28, 30, 32, 35, 36, 40, 45, 48, 50, 60, 70, 72, 75, 80, 90, 100];
  var R_KILO = [500, 1000, 1500, 2000, 2500, 3000, 4000, 4500, 5000, 6000, 7500, 8000, 9000, 10000, 12000, 15000, 20000];
  var CORRIENTES = [0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.25, 1.5, 2, 2.5, 3, 4, 5];

  // Los pares en paralelo con producto entre suma exacto (en el nivel 1, entero y con un producto chico), y los
  // tríos con un común denominador de a lo más 120: se suman de cabeza.
  var PARES = [], PARES_1 = [], TRIOS = [];
  (function () {
    var rs = R_CHICAS.concat([120, 150, 180, 200, 240, 300]);
    for (var i = 0; i < rs.length; i++) for (var j = i + 1; j < rs.length; j++) {
      var a = rs[i], b = rs[j], re = r12(a * b / (a + b));
      if (!limpio(re, 1) || a * b > 3600) continue;
      PARES.push([a, b, re]);
      if (exacto(re, 0) && a * b <= 1200) PARES_1.push([a, b, re]);
    }
    for (var x = 0; x < R_CHICAS.length; x++) for (var y = x + 1; y < R_CHICAS.length; y++) for (var z = y + 1; z < R_CHICAS.length; z++) {
      var t = [R_CHICAS[x], R_CHICAS[y], R_CHICAS[z]], den = mcm(mcm(t[0], t[1]), t[2]), r3 = paralelo(t);
      if (den <= 120 && limpio(r3, 1)) TRIOS.push(t.concat([r3, den]));
    }
  })();

  /* ---------- Lo que ya está resuelto en la lección no sale aquí ----------
     Huella de un ejercicio: sus cantidades, cada una con su papel, ya en las unidades de la lista, ordenadas y unidas
     con «|». Cada dato se anota una sola vez y en una sola unidad: en ohms, amperes, volts y watts, ya pasados (2 kΩ
     se anota Rs:2000, nunca también 2; 3 mA, I:0.003). Los papeles:
       Rs    cada resistencia que va en serie (Ω); en un arreglo mixto, la que va en serie con un grupo, o en serie
             dentro de una rama; una resistencia sola también se anota Rs;
       Rp    cada resistencia que va en paralelo con otra (Ω);
       Re    la resistencia equivalente, cuando se da o se pide (Ω);
       V     el voltaje de la fuente, la pila, la batería o el enchufe (V);
       I     la corriente total, la que sale de la fuente (A); en serie, la de todas;
       Vk    el voltaje de una resistencia o de un grupo, cada uno que se da o se pide (V);
       Ik    la corriente de una resistencia o de una rama, cada una que se da o se pide (A);
       P     una potencia: de una resistencia, de un aparato o de todo el circuito (W).
     Cada resistencia se anota aparte, aunque haya iguales (tres de 30 Ω en paralelo son Rp:30 tres veces), y el
     arreglo cuenta como conjunto: 3 y 6 es lo mismo que 6 y 3, porque la lista va ordenada. Los números van como en
     JavaScript, con seis cifras: «0.003», «1500», «0.333333», sin unidades ni comas. Una entrada junta todo lo que se
     dice de un mismo problema, con sus respuestas; puede traer de más, nunca de menos. Un ejercicio la repite si
     todas sus cantidades (datos y respuesta) están en ella, o si dos datos distintos suyos están en ella aunque
     pregunte otra cosa: 12 V y 2 Ω en serie son los de la escena, aunque la otra resistencia sea otra. Un dato que
     vale 0 no cuenta como dato. Una pregunta sin cantidades (las de concepto) se compara por su texto:
     «texto:<enunciado en minúsculas, sin etiquetas>». */
  var VEINTE_FOCOS = Array.apply(null, Array(20)).map(function () { return 'Rs:30'; }).join('|');
  var YA_RESUELTOS = [
    // La escena: 12 V con 2 Ω y 6 Ω. En serie, R_e = 8 Ω, 1.5 A, 3 V y 9 V; las potencias de Reglas, 4.5 W y 13.5 W.
    'I:1.5|P:13.5|P:4.5|Re:8|Rs:2|Rs:6|V:12|Vk:3|Vk:9',
    // En paralelo, 6 A y 2 A, 8 A en total, R_e = 1.5 Ω; las potencias, 72 W y 24 W. Con el interruptor abierto, 6 A.
    'I:6|I:8|Ik:2|Ik:6|P:24|P:72|Re:1.5|Rp:2|Rp:6|V:12',
    // Reglas, en serie: 9 V con 10 Ω, 20 Ω y 30 Ω: 60 Ω, 0.15 A, 1.5 V, 3 V y 4.5 V.
    'I:0.15|Re:60|Rs:10|Rs:20|Rs:30|V:9|Vk:1.5|Vk:3|Vk:4.5',
    // Reglas, en paralelo: 12 V con 20 Ω y 30 Ω: 12 Ω, 0.6 A y 0.4 A, 1 A en total.
    'I:1|Ik:0.4|Ik:0.6|Re:12|Rp:20|Rp:30|V:12',
    // Tres en paralelo: 10 Ω, 15 Ω y 30 Ω dan 5 Ω (también en Cuidado, contra producto entre suma).
    'Re:5|Rp:10|Rp:15|Rp:30',
    // Iguales: dos de 10 Ω dan 5 Ω; tres de 30 Ω, 10 Ω; cuatro de 100 Ω, 25 Ω.
    'Re:5|Rp:10|Rp:10',
    'Re:10|Rp:30|Rp:30|Rp:30',
    'Re:25|Rp:100|Rp:100|Rp:100|Rp:100',
    // Mixto: 12 V con 3 Ω en serie con 4 Ω y 12 Ω en paralelo: 6 Ω, 2 A; 6 V y 6 V; 1.5 A y 0.5 A.
    'I:2|Ik:0.5|Ik:1.5|Re:6|Rp:12|Rp:4|Rs:3|V:12|Vk:6|Vk:6',
    // La pastilla: una plancha y un horno de microondas de 1,200 W en 120 V: 10 A cada uno, 20 A juntos.
    'I:20|Ik:10|Ik:10|P:1200|P:1200|V:120',
    // Cuidado: 30 Ω y 60 Ω en paralelo dan 20 Ω (no 90 Ω); 6 Ω y 12 Ω dan 4 Ω (no 0.25 Ω); 10 Ω, 20 Ω y 20 Ω dan
    // 5 Ω (no 80 Ω, producto entre suma); 9 V con dos de 1.5 kΩ en serie, 3 kΩ y 3 mA (no 3 A).
    'Re:20|Rp:30|Rp:60',
    'Re:4|Rp:12|Rp:6',
    'Re:5|Rp:10|Rp:20|Rp:20',
    'I:0.003|Re:3000|Rs:1500|Rs:1500|V:9',
    // Ejemplo 1: la serie de luces de Navidad, 20 focos de 30 Ω en 120 V: 600 Ω, 0.2 A y 6 V cada uno.
    'I:0.2|Re:600|' + VEINTE_FOCOS + '|V:120|Vk:6',
    // Ejemplo 2: un tostador de 15 Ω y una cafetera de 30 Ω en 120 V: 10 Ω; 8 A y 4 A, 12 A; el tostador, 960 W, y la
    // cafetera, 480 W.
    'I:12|Ik:4|Ik:8|P:480|P:960|Re:10|Rp:15|Rp:30|V:120'
  ];
  // No hay hoja de Gil para este tema: la lista queda vacía.
  var DE_LA_HOJA = [];
  // La tarea del cuaderno (examenes-pdf/tarea-circuitos-resistencias.html): sus 113 huellas, de
  // excluir-practica.json, para que la práctica no repita sus ejercicios.
  var EN_LA_TAREA = [
    "I:0.0012|Re:5000|Rs:2200|Rs:2800|V:6", "I:0.0015|Re:8000|Rs:3300|Rs:4700|V:12",
    "I:0.001|Re:1500|Rs:680|Rs:820|V:1.5", "I:0.001|Re:4500|Rs:1800|Rs:2700|V:4.5|Vk:2.7",
    "I:0.001|Re:9900|Rs:3300|Rs:3300|Rs:3300|V:9.9", "I:0.0022|Re:3000|Rs:1200|Rs:1800|V:6.6",
    "I:0.0025|Rs:1200|Rs:2800|V:10|Vk:3|Vk:7", "I:0.002|I:2|Rs:2400|V:4.8", "I:0.004|Rs:2200|V:8.8",
    "I:0.007|Ik:0.003|Ik:0.004|Rp:1200|Rp:1600|V:4.8", "I:0.012|Re:450|Rs:120|Rs:330|V:5.4|Vk:1.44|Vk:3.96",
    "I:0.015|Rs:220|V:3.3", "I:0.04|P:0.2|V:5", "I:0.06|Re:125|Rs:33|Rs:92|V:7.5", "I:0.07|Re:90|Rs:43|Rs:47|V:6.3",
    "I:0.11|Re:30|Rs:13|Rs:17|V:3.3", "I:0.13|Re:50|Rs:17|Rs:33|V:6.5", "I:0.14|Ik:0.7|Re:55|Rs:11|Rs:44|V:7.7",
    "I:0.15|Re:34|Rs:11|Rs:23|V:5.1", "I:0.25|Re:13|Re:17|Re:30|Rp:26|Rp:26|Rp:34|Rp:34|V:7.5",
    "I:0.25|Re:30|Rs:11|Rs:19|V:7.5", "I:0.25|Re:30|Rs:23|Rs:7|V:7.5|Vk:1.75", "I:0.2|Ik:0.3|Re:33|Rs:11|Rs:22|V:6.6",
    "I:0.2|Ik:1|Re:65|Rs:13|Rs:52|V:13", "I:0.2|Re:44|Re:65|Rp:220|Rp:55|Rs:21|V:13", "I:0.32|P:1.44|V:4.5",
    "I:0.35|P:9.8|Re:80|Rs:37|Rs:43|V:28", "I:0.35|Re:100|Rs:26|Rs:74|V:35|Vk:25.9|Vk:9.1",
    "I:0.35|Re:40|Rs:11|Rs:29|V:14", "I:0.35|Rs:18|Rs:22|V:14|Vk:6.3|Vk:7.7", "I:0.3|P:1.26|P:2.34|Rs:14|Rs:26",
    "I:0.3|P:144|P:36|Re:100|Re:400|Rs:200|Rs:200|V:120", "I:0.3|Re:42|Rs:13|Rs:29|V:12.6",
    "I:0.3|Re:44|Rs:11|Rs:11|Rs:11|Rs:11|V:13.2", "I:0.3|Re:45|Rs:18|Rs:27|V:13.5|Vk:8.1",
    "I:0.3|Re:48|Rs:22|Rs:26|V:14.4|Vk:6.6", "I:0.3|Re:90|Rs:13|Rs:38|Rs:39|V:27|Vk:11.4|Vk:11.7|Vk:3.9",
    "I:0.45|Re:38|Rs:17|Rs:21|V:17.1", "I:0.4|Ik:0.1|Ik:0.3|Re:9.75|Rp:13|Rp:39|V:3.9", "I:0.4|P:3|V:7.5",
    "I:0.4|Re:300|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|Rs:7.5|V:120|Vk:3",
    "I:0.4|Re:40|Rs:19|Rs:21|V:16", "I:0.4|Re:55|Rs:13|Rs:42|V:22", "I:0.4|Rs:22|Rs:43|V:26|Vk:17.2|Vk:8.8",
    "I:0.55|Re:60|Rs:23|Rs:37|V:33", "I:0.5|Ik:0.1|Ik:0.4|Re:44|Re:8.8|Rp:11|Rs:17|Rs:27|V:4.4|Vk:1.7|Vk:2.7",
    "I:0.6|Re:35|Rs:11|Rs:17|Rs:7|V:21|Vk:10.2|Vk:4.2|Vk:6.6", "I:0.6|Re:55|Rs:13|Rs:19|Rs:23|V:33",
    "I:0.7|Re:60|Rs:19|Rs:3|Rs:31|Rs:7|V:42|Vk:13.3", "I:0.8|Re:20|Re:6.3|Rp:63|Rp:7|Rs:5.5|Rs:8.2|V:16",
    "I:0.8|Re:20|Rs:13|Rs:7|V:16|Vk:10.4|Vk:5.6", "I:0.9|Ik:0.7|Ik:0.9|Rp:26|Rp:91|V:18.2",
    "I:1.05|Ik:0.35|Ik:0.7|Rp:11|Rp:22|V:7.7",
    "I:1.2|Ik:0.1|Ik:1.1|Re:11|Re:5.5|Rp:6|Rp:66|Rs:5.5|V:13.2|Vk:6.6|Vk:6.6",
    "I:1.2|Re:42|Re:6|Rp:7|Rs:19|Rs:23|V:7.2", "I:1.4|Ik:0.35|Re:6.5|Rp:26|Rp:26|Rp:26|Rp:26|V:9.1",
    "I:1.65|Ik:0.3|Ik:0.45|Ik:0.9|Rp:17|Rp:34|Rp:51|V:15.3", "I:1.65|Ik:0.55|Ik:1.1|Re:14|Rp:21|Rp:42|V:23.1",
    "I:1.65|Ik:0.55|Ik:1.1|Rp:13|Rp:26|V:14.3", "I:1.6|Ik:0.4|Ik:1.2|Rp:11|Rp:33|V:13.2",
    "I:1.75|Ik:0.35|Ik:1.4|Re:10.4|Rp:13|Rp:52|V:18.2", "I:15|Ik:1.5|Ik:4.5|Ik:9|P:540|V:120",
    "I:16|I:5|Ik:10.5|Ik:5.5|P:1260|P:660|V:120", "I:16|Ik:7.25|Ik:8.75|P:1050|P:870|V:120",
    "I:2.45|Ik:0.35|Ik:0.7|Ik:1.4|Rp:11|Rp:22|Rp:44|V:15.4", "I:2.4|P:288|Re:50|Rp:150|Rp:150|Rp:150|V:120",
    "I:2.8|Ik:0.7|Ik:2.1|Re:5.25|Rp:21|Rp:7|V:14.7", "I:21|Ik:11.5|Ik:9.5|P:1140|P:1380|V:120",
    "I:4|Ik:2|P:32|Rp:8|Rp:8|V:16", "I:5.25|Ik:2.5|Ik:2.75|P:30|P:33|V:12", "Ik:0.02|P:0.88|Rs:2200",
    "Ik:0.1|Ik:0.75|P:12|P:90|V:120", "Ik:0.3|P:1.98|Rs:22", "Ik:1.3|P:33.8|Rs:20", "Ik:1.4|P:35|P:49|Rs:25",
    "Ik:5|P:60|P:60|V:12", "P:2.2|Rs:55|V:11", "P:4|P:7|Rp:28|Rp:49|V:14", "P:4|Rs:64|V:16", "P:6.5|Rs:26|V:13",
    "Re:10.5|Rp:14|Rp:42", "Re:10.5|Rp:21|Rp:28|Rp:84", "Re:10|Rp:11|Rp:110", "Re:11|Rp:22|Rp:33|Rp:66",
    "Re:11|Rp:33|Rp:33|Rp:33", "Re:13|Rp:26|Rp:39|Rp:78", "Re:144|Re:35|Rp:60|Rp:84", "Re:15|Rs:6.8|Rs:8.2",
    "Re:19|Rp:114|Rp:38|Rp:57", "Re:2.7|Rp:27|Rp:3", "Re:22|Rp:110|Rp:110|Rp:110|Rp:110|Rp:110",
    "Re:23.5|Rp:47|Rp:47", "Re:30|Rp:55|Rp:66", "Re:5.25|Rp:42|Rp:6", "Re:5.5|Rp:22|Rp:22|Rp:22|Rp:22",
    "Re:5.5|Rp:22|Rp:8|Rp:88", "Re:55|Rs:22|Rs:33", "Re:6.5|Rp:13|Rp:26|Rp:26", "Re:7.5|Rs:1.5|Rs:2.7|Rs:3.3",
    "Re:72|Rs:12|Rs:27|Rs:33", "Re:9.8|Rp:14|Rp:49|Rp:98", "Re:9.9|Rp:11|Rp:99",
    "texto:conectas un aparato más al multicontacto. ¿sube o baja la resistencia equivalente? ¿y la corriente total?",
    "texto:en la cocina está prendida la cafetera, y alguien enciende el horno de microondas en otro contacto. ¿le baja el voltaje a la cafetera?",
    "texto:en un coche, la radio y la luz del tablero van en paralelo con la batería de 12 v. ¿se reparten esos volts entre las dos?",
    "texto:esta vez r_1 va arriba y r_2 abajo. ¿serie o paralelo?",
    "texto:quieres medir la corriente de r_1 y su voltaje. ¿qué está mal?",
    "texto:un letrero de feria tiene 30 focos en serie. uno se afloja y deja de tocar su base. ¿qué pasa con los otros 29?",
    "texto:una arriba de la otra: ¿están en serie o en paralelo?",
    "texto:una linterna tiene dos foquitos en serie. ¿por el segundo pasa menos corriente, porque el primero ya usó una parte?",
    "texto:¿cuáles van en paralelo, y cuál en serie con ese par?",
    "texto:¿cómo van r_1 y r_2, en serie o en paralelo?",
    "texto:¿por qué dos resistencias en paralelo resisten menos que la menor de las dos?"
  ];

  function plano(html) {
    return String(html || '').replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<\/?sub>/g, '').replace(/<[^>]+>/g, ' ')
      .replace(/[  ]/g, ' ').replace(/−/g, '-').replace(/\s+/g, ' ');
  }
  function claveTexto(html) { return 'texto:' + plano(html).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function valor(v) { return typeof v === 'number' ? String(Number(v.toPrecision(6))) : String(v); }
  function cantidades(d) {
    var out = [];
    Object.keys(d || {}).forEach(function (k) {
      if (d[k] === undefined || d[k] === null) return;
      [].concat(d[k]).forEach(function (v) { out.push(k + ':' + valor(v)); });
    });
    return out.sort();
  }
  function huella(d) {
    if (typeof d === 'string') return claveTexto(d);
    return cantidades(d && (d.dados || d.pide) ? Object.assign({}, d.dados, mezcla(d.dados, d.pide)) : d).join('|');
  }
  // Junta los datos y lo que se pide aunque compartan papel (Rs:4 dado y Rs:6 pedido son dos).
  function mezcla(a, b) {
    var out = {};
    Object.keys(b || {}).forEach(function (k) { out[k] = a && a[k] !== undefined ? [].concat(a[k], b[k]) : b[k]; });
    return out;
  }
  var LISTAS = YA_RESUELTOS.concat(DE_LA_HOJA, EN_LA_TAREA);
  var RESUELTOS = LISTAS.filter(function (k) { return k.indexOf('texto:') !== 0; }).map(function (k) { return k.split('|'); });
  var TEXTOS = {};
  LISTAS.forEach(function (k) { if (k.indexOf('texto:') === 0) TEXTOS[k] = true; });
  function dentro(lista, entrada) {
    var resto = entrada.slice();
    return lista.every(function (c) { var i = resto.indexOf(c); if (i < 0) return false; resto.splice(i, 1); return true; });
  }
  function repite(p) {
    if (TEXTOS[claveTexto(p.en)]) return true;
    var todas = cantidades(p.dados).concat(cantidades(p.pide)).sort();
    var vistos = {};
    var datos = cantidades(p.dados).filter(function (c) {
      if (c.split(':')[1] === '0' || vistos[c]) return false;
      vistos[c] = true;
      return true;
    });
    return RESUELTOS.some(function (e) {
      if (todas.length >= 2 && dentro(todas, e)) return true;
      return datos.filter(function (c) { return e.indexOf(c) >= 0; }).length >= 2;
    });
  }

  /* ---------- Armar ---------- */
  function limpiaFalsas(lista) { return lista.filter(function (f) { return f && f.h !== undefined && f.h !== null; }); }
  function suficientes(q) {
    var vistas = {}, n = 0;
    vistas[F.juntar(q.ok)] = true;
    limpiaFalsas(q.falsas).forEach(function (f) { var h = F.juntar(f.h); if (!vistas[h]) { vistas[h] = true; n++; } });
    return n >= 3;
  }
  function cabeEnReto(q) {
    if (plano(q.en).trim().length > 120) return false;
    if (plano(q.ok).trim().length > 45) return false;
    if (limpiaFalsas(q.falsas).some(function (f) { return plano(f.h).trim().length > 45; })) return false;
    return plano((q.pasos || []).join(' ')).trim().length <= 170;
  }
  /* ---------- De cabeza ----------
     Toda cuenta de los pasos sale sin calculadora; si no, el ejercicio se descarta (en intenta). Sin el punto y sin los
     ceros del final, una multiplicación es de cabeza si un factor es de hasta 5 y el otro de hasta tres cifras (5 × 225),
     o uno es de hasta 12 y el otro de hasta 100 (12 × 48), o los dos son de hasta 20 (18 × 12), o se parte en 25 × 4 o en
     5 × 2 hasta llegar a eso (36 × 25 es 9 × 100; 64 × 15, 32 × 30). Un cuadrado, si la base es de hasta 20, o 25
     (2.5² = 6.25). Una división n/d = q, si d × q es de cabeza. Se revisan los pasos tal como los verá el alumno: las
     fracciones con números, los cuadrados y las cadenas a × b × c. */
  function mantisa(x) {
    var s = String(r12(Math.abs(x)));
    if (s.indexOf('e') >= 0) return Infinity;
    s = s.replace('.', '').replace(/^0+/, '').replace(/0+$/, '');
    return s ? Number(s) : 0;
  }
  function facilProd(A, B) {
    if (A > B) { var t = A; A = B; B = t; }
    if (A <= 1 || (A <= 5 && B <= 999) || (A <= 12 && B <= 100) || (A <= 20 && B <= 20)) return true;
    if (A % 25 === 0 && B % 4 === 0 && facilProd(A / 25, B / 4)) return true;
    if (B % 25 === 0 && A % 4 === 0 && facilProd(A / 4, B / 25)) return true;
    if (A % 5 === 0 && B % 2 === 0 && facilProd(A / 5, B / 2)) return true;
    if (B % 5 === 0 && A % 2 === 0 && facilProd(A / 2, B / 5)) return true;
    return false;
  }
  function porCabeza(a, b) { return facilProd(mantisa(a), mantisa(b)); }
  function cuadradoCabeza(x) { var m = mantisa(x); return m <= 20 || m === 25; }
  function numero(s) { return Number(s.replace(/,/g, '')); }
  function deCabeza(q) {
    var ok = true, h = (q.pasos || []).join(' ').replace(/&nbsp;| /g, ' ');
    h = h.replace(/<span class="fr"><span class="fr__n">([^<]*)<\/span><span class="fr__d">([^<]*)<\/span><\/span>/g, function (todo, n, d) {
      var mn = n.trim().match(/^([\d,]+(?:\.\d+)?)(²?)$/), md = d.trim().match(/^([\d,]+(?:\.\d+)?)$/);
      if (mn && md) {
        var base = numero(mn[1]), nn = mn[2] ? base * base : base, dd = numero(md[1]), c = r12(nn / dd);
        if (mn[2] && !cuadradoCabeza(base)) ok = false;
        if (nn !== 1 && exacto(c, 4) && !porCabeza(dd, c)) ok = false;
      }
      return ' ';
    });
    var t = h.replace(/<[^>]+>/g, ' '), m, cuadrado = /(\d[\d,]*(?:\.\d+)?)²/g;
    while ((m = cuadrado.exec(t))) if (!cuadradoCabeza(numero(m[1]))) ok = false;
    var cadena = /\d[\d,]*(?:\.\d+)?²?(?:\s*×\s*\d[\d,]*(?:\.\d+)?²?)+/g;
    while ((m = cadena.exec(t))) {
      var fs = m[0].split('×').map(function (x) { x = x.trim(); return x.slice(-1) === '²' ? Math.pow(numero(x.slice(0, -1)), 2) : numero(x); });
      for (var i = 1, acum = fs[0]; i < fs.length; acum = r12(acum * fs[i]), i++) if (!porCabeza(acum, fs[i])) ok = false;
    }
    return ok;
  }
  function arma(q, tema) {
    return F.armar(q.en, q.ok, limpiaFalsas(q.falsas), {
      ask: q.ask || 'Resuelve', tema: tema, pasos: q.pasos || [], texto: true,
      datos: Object.assign({}, q.datos, { dados: q.dados, pide: q.pide })
    });
  }
  // Primero se escoge el tipo y se insiste con él, para que cada tipo salga con la misma frecuencia aunque unos
  // encuentren números de cabeza más rápido que otros; si en 2,000 intentos no da, cualquiera.
  function intenta(fns, tema, nivel) {
    var p = null, respaldo = null, q, fn = azar(fns);
    for (var i = 0; i < 4000; i++) {
      q = (i < 2000 ? fn : azar(fns))();
      if (!q || !suficientes(q) || !deCabeza(q)) continue;
      if (nivel === 2 && !cabeEnReto(q)) continue;
      if (!repite(q)) { p = q; break; }
      respaldo = respaldo || q;
    }
    q = p || respaldo;
    return arma(q, tema);
  }
  function nivelValido(n) { return n === 2 || n === 3 ? n : 1; }

  /* ==================================================================
     En serie
     ================================================================== */
  // R_e de dos o tres en serie.
  function sReq(tres) {
    var xs = tres ? [de(R_CHICAS), de(R_CHICAS), de(R_CHICAS)] : [de(R_CHICAS), de(R_CHICAS)];
    if (xs[0] === xs[1] || (tres && (xs[1] === xs[2] || xs[0] === xs[2]))) return null;
    var re = suma(xs), pp = paralelo(xs), mayor = Math.max.apply(null, xs);
    return {
      en: (tres ? 'Tres' : 'Dos') + ' resistencias en serie: ' + lista(xs) + '. ¿Cuánto vale ' + RE + '?',
      ok: enO(re),
      falsas: [
        falsa(limpio(pp), enO(pp), 'Ésa sería en paralelo. En serie se suman: ' + RE + ' = ' + sumaTxt(xs) + '.'),
        falsa(true, enO(mayor), 'En serie no se queda la mayor: se suman todas.'),
        falsa(tres, enO(xs[0] + xs[1]), 'Te faltó sumar la de ' + (tres ? enO(xs[2]) : '') + '.'),
        falsa(!tres && xs[0] * xs[1] <= 9999, enO(xs[0] * xs[1]), 'En serie se suman, no se multiplican.'),
        falsa(limpio(re / xs.length), enO(r12(re / xs.length)), 'Ése es el promedio. En serie se suman todas, sin dividir.')
      ],
      pasos: [RE + ' = ' + sumaTxt(xs) + ' = <b>' + enO(re) + '</b>.'],
      ask: 'La resistencia equivalente',
      datos: { tipo: 's-re', R: xs, resp: re }, dados: { Rs: xs }, pide: { Re: re }
    };
  }
  // La corriente con dos: I = V/R_e.
  function sI() {
    var a = de(R_CHICAS), b = de(R_CHICAS), v = de(FUENTES), re = a + b, i = r12(v / re);
    if (a === b || !limpio(i) || !quien(v, i)) return null;
    var ia = r12(v / a), ip = r12(v / a + v / b);
    return {
      en: quien(v, i) + ' con dos resistencias en serie, de ' + lista([a, b]) + '. ¿Qué corriente pasa?',
      ok: enA(i),
      falsas: [
        falsa(limpio(ia), enA(ia), 'Usaste sólo la de ' + enO(a) + '. La corriente pasa por las dos: ' + RE + ' = ' + fmt(re) + NB + OM + '.'),
        falsa(limpio(ip), enA(ip), 'Ésa sería la total en paralelo. En serie, I = V/' + RE + ', con ' + RE + ' = ' + sumaTxt([a, b]) + '.'),
        falsa(v * re <= 9999, enA(v * re), 'La ley de Ohm es I = V/R: se divide, no se multiplica.'),
        falsa(limpio(re / v), enA(r12(re / v)), 'Al revés: I = V/R, el voltaje entre la resistencia.')
      ],
      pasos: [RE + ' = ' + sumaTxt([a, b]) + ' = ' + enO(re) + '.', 'I = ' + fr('V', RE) + ' = ' + fr(fmt(v), fmt(re)) + ' = <b>' + enA(i) + '</b>.'],
      ask: 'La corriente',
      datos: { tipo: 's-i', V: v, R: [a, b], resp: i }, dados: { V: v, Rs: [a, b] }, pide: { I: i }
    };
  }
  // El voltaje de una, con la corriente dada: V_k = IR_k.
  function sVk() {
    var a = de(R_CHICAS), b = de(R_CHICAS), i = de(CORRIENTES), k = ent(0, 1);
    if (a === b) return null;
    var rs = [a, b], rk = rs[k], ro = rs[1 - k], vk = r12(i * rk);
    if (!limpio(vk) || vk > 60 || r12(i * (a + b)) > 60) return null;
    return {
      en: 'Por una serie de ' + lista(rs) + ' pasan ' + enA(i) + '. ¿Qué voltaje toma la de ' + enO(rk) + '?',
      ok: enV(vk),
      falsas: [
        falsa(true, enV(r12(i * ro)), 'Ése es el de la otra, la de ' + enO(ro) + '.'),
        falsa(true, enV(r12(i * (a + b))), 'Ése es el de las dos juntas, el de la fuente. La de ' + enO(rk) + ' toma V = IR con su propia R.'),
        falsa(limpio(rk / i), enV(r12(rk / i)), 'Al revés: V = IR, se multiplica.'),
        falsa(limpio(i / rk), enV(r12(i / rk)), 'V = IR: se multiplica, no se divide.')
      ],
      pasos: ['En serie, la misma corriente pasa por las dos.', sub('V', k + 1) + ' = I' + sub('R', k + 1) + ' = ' + fmt(i) + ' × ' + fmt(rk) + ' = <b>' + enV(vk) + '</b>.'],
      ask: 'El voltaje',
      datos: { tipo: 's-vk', I: i, R: rs, k: k, resp: vk }, dados: { I: i, Rs: rs }, pide: { Vk: vk }
    };
  }
  // El voltaje de una, en dos pasos: primero la corriente.
  function sVk2() {
    var n = de([2, 2, 3]), rs = [];
    for (var j = 0; j < n; j++) rs.push(de(R_CHICAS));
    if (rs[0] === rs[1] || (n === 3 && (rs[2] === rs[0] || rs[2] === rs[1]))) return null;
    var v = de(FUENTES), re = suma(rs), i = r12(v / re), k = ent(0, n - 1), rk = rs[k], vk = r12(i * rk);
    if (!limpio(i) || !limpio(vk) || !quien(v, i)) return null;
    var otra = r12(i * rs[(k + 1) % n]);
    return {
      en: quien(v, i) + ' con ' + lista(rs) + ' en serie. ¿Qué voltaje toma la de ' + enO(rk) + '?',
      ok: enV(vk),
      falsas: [
        falsa(true, enV(v), 'En serie no toma todo el voltaje: los ' + enV(v) + ' se reparten.'),
        falsa(limpio(v / n), enV(r12(v / n)), 'No se reparten parejo: la mayor resistencia toma más. Primero I = V/' + RE + '.'),
        falsa(true, enV(i), 'Ésa es la corriente, ' + enA(i) + '. Falta multiplicar por ' + enO(rk) + '.'),
        falsa(otra !== vk, enV(otra), 'Ése es el de la de ' + enO(rs[(k + 1) % n]) + '.')
      ],
      pasos: [RE + ' = ' + sumaTxt(rs) + ' = ' + enO(re) + '; I = ' + fr(fmt(v), fmt(re)) + ' = ' + enA(i) + '.',
        'V = ' + fmt(i) + ' × ' + fmt(rk) + ' = <b>' + enV(vk) + '</b>.'],
      ask: 'El voltaje',
      datos: { tipo: 's-vk2', V: v, R: rs, k: k, resp: vk }, dados: { V: v, Rs: rs }, pide: { Vk: vk }
    };
  }
  // Despeja una resistencia: R_e = V/I y se resta lo conocido. Con dos (nivel 2) o con tres (nivel 3).
  function sDespeja(tres) {
    var i = de(CORRIENTES), v = de(FUENTES), re = r12(v / i);
    if (!limpio(re, 1) || !quien(v, i)) return null;
    var conocidas = tres ? [de(R_CHICAS), de(R_CHICAS)] : [de(R_CHICAS)];
    if (tres && conocidas[0] === conocidas[1]) return null;
    var falta = r12(re - suma(conocidas));
    if (!limpio(falta, 1) || falta < 1 || conocidas.indexOf(falta) >= 0) return null;
    var n = conocidas.length + 1, nom = sub('R', n);
    var dice = conocidas.map(function (r, j) { return sub('R', j + 1) + ' = ' + enO(r); }).join(', ');
    return {
      en: quien(v, i) + ' con ' + dice + ' y ' + nom + ' en serie. Pasan ' + enA(i) + '. ¿Cuánto vale ' + nom + '?',
      ok: enO(falta),
      falsas: [
        falsa(true, enO(re), 'Ésa es ' + RE + ', la de todas juntas. Réstale ' + (tres ? 'las otras dos' : sub('R', 1)) + '.'),
        falsa(true, enO(r12(re + suma(conocidas))), 'Se resta, no se suma: ' + nom + ' = ' + RE + ' − ' + (tres ? sumaTxt(conocidas) : sub('R', 1)) + '.'),
        falsa(limpio(v * i - suma(conocidas)) && v * i - suma(conocidas) > 0, enO(r12(v * i - suma(conocidas))), 'La ley de Ohm da R = V/I: se divide.'),
        falsa(limpio(v - suma(conocidas)) && v - suma(conocidas) > 0, enO(r12(v - suma(conocidas))), 'Restaste ohms a volts. Primero ' + RE + ' = V/I.')
      ],
      pasos: [RE + ' = ' + fr(fmt(v), fmt(i)) + ' = ' + enO(re) + '.', nom + ' = ' + fmt(re) + ' − ' + sumaTxt(conocidas) + ' = <b>' + enO(falta) + '</b>.'],
      ask: 'La resistencia',
      datos: { tipo: 's-despeja', V: v, I: i, R: conocidas, resp: falta }, dados: { V: v, I: i, Rs: conocidas }, pide: { Rs: falta }
    };
  }
  // Con kΩ: la corriente, en mA.
  function sKilo() {
    var a = de(R_KILO), b = de(R_KILO), v = de([1.5, 3, 4.5, 5, 6, 9, 12, 15, 18, 24]), re = a + b, i = r12(v / re);
    if (a === b || !limpio(i * 1000) || !quien(v, i)) return null;
    var solo = r12(v / Math.max(a, b)), enPar = r12(v / a + v / b);
    return {
      en: quien(v, i) + ' con ' + lista([a, b], enKO) + ' en serie. ¿Qué corriente pasa, en mA?',
      ok: enMA(i),
      falsas: [
        falsa(limpio(v / (re / 1000)), enA(r12(v / (re / 1000))), 'Pasa los kΩ a ohms: ' + cortaKO(re) + '. Con ohms, sale en amperes.'),
        falsa(limpio(i), con(i, 'mA'), 'Ésos son amperes: ' + enA(i) + ' = ' + enMA(i) + '.'),
        falsa(limpio(solo * 1000), enMA(solo), 'Usaste sólo la de ' + enKO(Math.max(a, b)) + '. La corriente pasa por las dos.'),
        falsa(limpio(enPar * 1000), enMA(enPar), 'Ésa sería la total en paralelo. En serie, ' + RE + ' = ' + enKO(re) + '.')
      ],
      pasos: [RE + ' = ' + sumaTxt([a / 1000, b / 1000]) + ' = ' + pasaKO(re) + '.',
        'I = ' + fr(fmt(v), fmt(re)) + ' = ' + enA(i) + '; ' + aMA(i).replace(/ = ([^=]*)$/, ' = <b>$1</b>') + '.'],
      ask: 'La corriente',
      datos: { tipo: 's-kilo', V: v, R: [a, b], resp: r12(i * 1000), u: 'mA' }, dados: { V: v, Rs: [a, b] }, pide: { I: i }
    };
  }
  // El voltaje de la fuente desde el de una: I = V₁/R₁ y V = IR_e.
  function sFuente() {
    var a = de(R_CHICAS), b = de(R_CHICAS), i = de(CORRIENTES);
    if (a === b) return null;
    var v1 = r12(i * a), v2 = r12(i * b), v = r12(v1 + v2);
    if (!limpio(v1) || !limpio(v) || v > 60) return null;
    return {
      en: 'En una serie de ' + lista([a, b]) + ', la de ' + enO(a) + ' toma ' + enV(v1) + '. ¿De cuántos volts es la fuente?',
      ok: enV(v),
      falsas: [
        falsa(true, enV(v2), 'Ése es el de la de ' + enO(b) + '. La fuente da la suma: ' + sumaTxt([v1, v2]) + '.'),
        falsa(r12(2 * v1) !== v, enV(r12(2 * v1)), 'No se reparten parejo: la de ' + enO(b) + ' toma ' + enV(v2) + '.'),
        falsa(true, enV(v1), 'En serie no todas tienen el mismo voltaje: lo igual es la corriente.'),
        falsa(v1 * (a + b) <= 9999, enV(r12(v1 * (a + b))), 'Primero la corriente: I = ' + fr(fmt(v1), fmt(a)) + ' = ' + enA(i) + '.')
      ],
      pasos: ['I = ' + fr(sub('V', 1), sub('R', 1)) + ' = ' + fr(fmt(v1), fmt(a)) + ' = ' + enA(i) + '.',
        'V = I' + RE + ' = ' + fmt(i) + ' × ' + fmt(a + b) + ' = <b>' + enV(v) + '</b>.'],
      ask: 'El voltaje de la fuente',
      datos: { tipo: 's-fuente', V1: v1, R: [a, b], resp: v }, dados: { Vk: v1, Rs: [a, b] }, pide: { V: v }
    };
  }
  // Tres, entre Ω y kΩ: el voltaje de una.
  function sTresKilo() {
    var rs = [de(R_KILO), de(R_KILO), de([100, 200, 250, 300, 400, 500, 600, 750, 800])];
    if (rs[0] === rs[1] || rs[2] === rs[0]) return null;
    var v = de([4.5, 5, 6, 9, 10, 12, 15, 18, 20, 24]), re = suma(rs), i = r12(v / re), k = ent(0, 2), vk = r12(i * rs[k]);
    if (!limpio(i * 1000) || !limpio(vk) || !quien(v, i)) return null;
    var dice = [enKO(rs[0]), enKO(rs[1]), enO(rs[2])];
    var sinPasar = r12(i * (rs[k] >= 1000 ? rs[k] / 1000 : rs[k]));
    return {
      en: quien(v, i) + ' con tres resistencias en serie: ' + dice[0] + ', ' + dice[1] + ' y ' + dice[2] + '. ¿Qué voltaje toma la de ' + dice[k] + '?',
      ok: enV(vk),
      falsas: [
        falsa(true, enV(v), 'En serie no toma todo el voltaje: se reparte entre las tres.'),
        falsa(limpio(v / 3) && r12(v / 3) !== vk, enV(r12(v / 3)), 'No se reparten parejo: la mayor toma más.'),
        falsa(rs[k] >= 1000 && limpio(sinPasar) && sinPasar !== vk, enV(sinPasar), 'Multiplicaste por los kΩ sin pasarlos a ohms: ' + cortaKO(rs[k]) + '.'),
        falsa(limpio(i * 1000 * rs[k]) && i * 1000 * rs[k] <= 99999, enV(r12(i * 1000 * rs[k])), 'Multiplicaste los mA por ohms. Pasa la corriente a amperes: ' + enMA(i) + ' = ' + enA(i) + '.')
      ],
      pasos: [RE + ' = ' + fmt(rs[0]) + ' + ' + fmt(rs[1]) + ' + ' + fmt(rs[2]) + ' = ' + enO(re) + ' (los kΩ, en ohms).',
        'I = ' + fr(fmt(v), fmt(re)) + ' = ' + enA(i) + '.', 'V = ' + fmt(i) + ' × ' + fmt(rs[k]) + ' = <b>' + enV(vk) + '</b>.'],
      ask: 'El voltaje',
      datos: { tipo: 's-vk2', V: v, R: rs, k: k, resp: vk }, dados: { V: v, Rs: rs }, pide: { Vk: vk }
    };
  }
  // Agregar una resistencia en serie: la corriente baja.
  function sAgrega() {
    var a = de(R_CHICAS), b = de(R_CHICAS), v = de(FUENTES), i1 = r12(v / a), i = r12(v / (a + b));
    if (!limpio(i1) || !limpio(i) || !quien(v, i1)) return null;
    var ip = r12(v / a + v / b), ib = r12(v / b);
    return {
      en: quien(v, i1) + ' con una resistencia de ' + enO(a) + ' da ' + enA(i1) + '. Si agregas otra de ' + enO(b) + ' en serie, ¿qué corriente pasa?',
      ok: enA(i),
      falsas: [
        falsa(true, enA(i1), 'Agregar una en serie sí cambia la corriente: la resistencia sube, de ' + enO(a) + ' a ' + enO(a + b) + '.'),
        falsa(limpio(ip), enA(ip), 'Eso pasaría en paralelo, con otro camino. En serie, la corriente baja.'),
        falsa(limpio(ib) && ib !== i1, enA(ib), 'Usaste sólo la nueva. La corriente pasa por las dos: ' + RE + ' = ' + sumaTxt([a, b]) + '.'),
        falsa(limpio(i1 - i) && r12(i1 - i) !== i, enA(r12(i1 - i)), 'Eso es lo que baja la corriente, no lo que queda.')
      ],
      pasos: [RE + ' = ' + sumaTxt([a, b]) + ' = ' + enO(a + b) + '.', 'I = ' + fr(fmt(v), fmt(a + b)) + ' = <b>' + enA(i) + '</b>: baja.'],
      ask: 'La corriente',
      datos: { tipo: 's-i', V: v, R: [a, b], resp: i }, dados: { V: v, Rs: [a, b], Ik: i1 }, pide: { I: i }
    };
  }
  // Del voltaje de una al de otra: la misma corriente, I = V₁/R₁.
  function sRazon() {
    var a = de(R_CHICAS), b = de(R_CHICAS), i = de(CORRIENTES);
    if (a === b) return null;
    var v1 = r12(i * a), v2 = r12(i * b);
    if (!limpio(v1) || !limpio(v2) || v1 + v2 > 60) return null;
    var inv = r12(v1 * a / b);
    return {
      en: 'En serie, ' + sub('R', 1) + ' = ' + enO(a) + ' toma ' + enV(v1) + '. ¿Qué voltaje toma ' + sub('R', 2) + ' = ' + enO(b) + '?',
      ok: enV(v2),
      falsas: [
        falsa(true, enV(v1), 'En serie lo igual es la corriente, no el voltaje.'),
        falsa(limpio(inv) && inv !== v2, enV(inv), 'Al revés: la mayor resistencia toma el mayor voltaje.'),
        falsa(v1 * b <= 9999 && r12(v1 * b) !== v2, enV(r12(v1 * b)), 'Primero la corriente: I = ' + fr(fmt(v1), fmt(a)) + ' = ' + enA(i) + '.'),
        falsa(true, enV(r12(v1 + v2)), 'Ése es el de la fuente, la suma de los dos.')
      ],
      pasos: ['I = ' + fr(fmt(v1), fmt(a)) + ' = ' + enA(i) + ', la misma en las dos.', sub('V', 2) + ' = ' + fmt(i) + ' × ' + fmt(b) + ' = <b>' + enV(v2) + '</b>.'],
      ask: 'El voltaje',
      datos: { tipo: 's-razon', V1: v1, R: [a, b], resp: v2 }, dados: { Vk: v1, Rs: [a, b] }, pide: { Vk: v2 }
    };
  }
  function genSerie(nivel) {
    nivel = nivelValido(nivel);
    var fns = nivel === 1 ? [function () { return sReq(false); }, function () { return sReq(true); }, sI, sVk]
      : nivel === 2 ? [sVk2, function () { return sDespeja(false); }, sKilo, sFuente]
        : [sTresKilo, sAgrega, sRazon, function () { return sDespeja(true); }];
    return intenta(fns, 'En serie', nivel);
  }

  /* ==================================================================
     En paralelo
     ================================================================== */
  // R_e de dos: producto entre suma.
  function pDos(nivel) {
    var pr = de(nivel === 1 ? PARES_1 : PARES), a = pr[0], b = pr[1], re = pr[2];
    if (Math.random() < 0.5) { var t = a; a = b; b = t; }
    var inv = r12(1 / re);
    return {
      en: 'Dos resistencias en paralelo: ' + lista([a, b]) + '. ¿Cuánto vale ' + RE + '?',
      ok: enO(re),
      falsas: [
        falsa(true, enO(a + b), 'Ésa sería en serie. En paralelo es producto entre suma, y sale menor que la menor.'),
        falsa(a * b <= 99999, enO(a * b), 'Te faltó dividir entre la suma, ' + sumaTxt([a, b]) + ' = ' + fmt(a + b) + '.'),
        falsa(limpio(inv), enO(inv), 'Eso es 1/' + RE + '. Al final se voltea.'),
        falsa(true, enO(Math.min(a, b)), 'Es menor que la menor, no igual a ella.'),
        falsa(limpio((a + b) / 2), enO(r12((a + b) / 2)), 'No es el promedio: con dos caminos, la resistencia baja.')
      ],
      pasos: [prodSuma(a, b) + '.', RE + ' = ' + fr(fmt(a * b), fmt(a + b)) + ' = <b>' + enO(re) + '</b>.'],
      ask: 'La resistencia equivalente',
      datos: { tipo: 'p-re', R: [a, b], resp: re }, dados: { Rp: [a, b] }, pide: { Re: re }
    };
  }
  // n iguales: R/n.
  function pIguales() {
    var n = ent(2, 6), r = de(R_CHICAS.concat([120, 150, 180, 200, 240, 300])), re = r12(r / n);
    if (!limpio(re, 1)) return null;
    var rs = [];
    for (var j = 0; j < n; j++) rs.push(r);
    var palabra = ['', '', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis'][n];
    return {
      en: palabra + ' resistencias iguales, de ' + enO(r) + ' cada una, en paralelo. ¿Cuánto vale ' + RE + '?',
      ok: enO(re),
      falsas: [
        falsa(true, enO(n * r), 'Ésa sería en serie. En paralelo, con ' + n + ' iguales, ' + RE + ' = R/n.'),
        falsa(true, enO(r), 'Con más caminos la resistencia baja: no se queda en ' + enO(r) + '.'),
        falsa(limpio(n / r), enO(r12(n / r)), 'Al revés: ' + RE + ' = R/n = ' + fmt(r) + '/' + n + '.'),
        falsa(limpio(r / (n * n)) && r12(r / (n * n)) !== re, enO(r12(r / (n * n))), 'Se divide una sola vez entre ' + n + '.')
      ],
      pasos: ['Con ' + n + ' iguales, ' + RE + ' = ' + fr('R', 'n') + ' = ' + fr(fmt(r), String(n)) + ' = <b>' + enO(re) + '</b>.'],
      ask: 'La resistencia equivalente',
      datos: { tipo: 'p-re', R: rs, resp: re }, dados: { Rp: rs }, pide: { Re: re }
    };
  }
  // La corriente de una rama: cada una tiene todo el voltaje.
  function pRama() {
    var a = de(R_CHICAS), b = de(R_CHICAS), v = de(FUENTES), k = ent(0, 1);
    if (a === b) return null;
    var rs = [a, b], rk = rs[k], ro = rs[1 - k], ik = r12(v / rk), io = r12(v / ro), it = r12(ik + io);
    if (!limpio(ik) || !limpio(io) || !quien(v, it)) return null;
    var ser = r12(v / (a + b));
    return {
      en: quien(v, it) + ' con ' + lista(rs) + ' en paralelo. ¿Qué corriente pasa por la de ' + enO(rk) + '?',
      ok: enA(ik),
      falsas: [
        falsa(limpio(ser), enA(ser), 'Ésa sería en serie. En paralelo, cada rama tiene los ' + enV(v) + '.'),
        falsa(true, enA(io), 'Ésa es la de la otra rama, la de ' + enO(ro) + '.'),
        falsa(true, enA(it), 'Ésa es la total, la de las dos ramas.'),
        falsa(v * rk <= 9999, enA(v * rk), 'I = V/R: se divide, no se multiplica.')
      ],
      pasos: ['Cada rama tiene los ' + enV(v) + '.', 'I = ' + fr(fmt(v), fmt(rk)) + ' = <b>' + enA(ik) + '</b>.'],
      ask: 'La corriente',
      datos: { tipo: 'p-rama', V: v, R: rs, k: k, resp: ik }, dados: { V: v, Rp: rs }, pide: { Ik: ik }
    };
  }
  // R_e de tres: se suman los inversos y al final se voltea.
  function pTres() {
    var t = de(TRIOS), xs = [t[0], t[1], t[2]], re = t[3], den = t[4];
    if (Math.random() < 0.5) xs.reverse();
    var inv = r12(1 / re), pps = r12(xs[0] * xs[1] * xs[2] / suma(xs)), prom = r12(suma(xs) / 3);
    var nums = xs.map(function (x) { return den / x; });
    return {
      en: 'Tres resistencias en paralelo: ' + lista(xs) + '. ¿Cuánto vale ' + RE + '?',
      ok: enO(re),
      falsas: [
        falsa(true, enO(suma(xs)), 'Ésa sería en serie. En paralelo se suman los inversos.'),
        falsa(pps < 10000 && limpio(pps, 1) && r12(pps) !== re, enO(pps), 'Producto entre suma sólo sirve para dos. Con tres, se suman los inversos.'),
        falsa(limpio(prom, 1) && prom !== re, enO(prom), 'Así no se suman fracciones: 1/' + fmt(xs[0]) + ' + 1/' + fmt(xs[1]) + ' + 1/' + fmt(xs[2]) + ' no es 3/' + fmt(suma(xs)) + '.'),
        falsa(limpio(inv), enO(inv), 'Eso es 1/' + RE + '. Al final se voltea.'),
        falsa(true, enO(Math.min.apply(null, xs)), 'Es menor que la menor, no igual a ella.')
      ],
      pasos: [fr('1', RE) + ' = ' + nums.map(function (n) { return fr(fmt(n), fmt(den)); }).join(' + ') + ' = ' + fr(fmt(suma(nums)), fmt(den)) + '.',
        RE + ' = ' + fr(fmt(den), fmt(suma(nums))) + ' = <b>' + enO(re) + '</b>.'],
      ask: 'La resistencia equivalente',
      datos: { tipo: 'p-re', R: xs, resp: re }, dados: { Rp: xs }, pide: { Re: re }
    };
  }
  // La corriente total con dos: la suma de las ramas.
  function pTotal() {
    var a = de(R_CHICAS), b = de(R_CHICAS), v = de(FUENTES);
    if (a === b) return null;
    var ia = r12(v / a), ib = r12(v / b), it = r12(ia + ib), ser = r12(v / (a + b));
    if (!limpio(ia) || !limpio(ib) || !quien(v, it)) return null;
    return {
      en: quien(v, it) + ' con ' + lista([a, b]) + ' en paralelo. ¿Qué corriente sale de ella?',
      ok: enA(it),
      falsas: [
        falsa(limpio(ser), enA(ser), 'Ésa sería en serie. En paralelo, cada rama tiene los ' + enV(v) + ' y las corrientes se suman.'),
        falsa(true, enA(ia), 'Ésa es sólo la de la rama de ' + enO(a) + '.'),
        falsa(true, enA(ib), 'Ésa es sólo la de la rama de ' + enO(b) + '.'),
        falsa(ia !== ib, enA(r12(Math.abs(ia - ib))), 'Las corrientes de las ramas se suman, no se restan.')
      ],
      pasos: [sub('I', 1) + ' = ' + fr(fmt(v), fmt(a)) + ' = ' + enA(ia) + '; ' + sub('I', 2) + ' = ' + fr(fmt(v), fmt(b)) + ' = ' + enA(ib) + '.',
        'I = ' + sumaTxt([ia, ib]) + ' = <b>' + enA(it) + '</b>.'],
      ask: 'La corriente total',
      datos: { tipo: 'p-total', V: v, R: [a, b], resp: it }, dados: { V: v, Rp: [a, b] }, pide: { I: it }
    };
  }
  // La otra resistencia, desde la corriente total y la de una rama.
  function pOtra() {
    var a = de(R_CHICAS), b = de(R_CHICAS), v = de(FUENTES);
    if (a === b) return null;
    var ia = r12(v / a), ib = r12(v / b), it = r12(ia + ib), reT = r12(v / it);
    if (!limpio(ia) || !limpio(ib) || !quien(v, it)) return null;
    return {
      en: quien(v, it) + ' con dos resistencias en paralelo da ' + enA(it) + '; por ' + sub('R', 1) + ' = ' + enO(a) + ' pasan ' + enA(ia) + '. ¿Cuánto vale ' + sub('R', 2) + '?',
      ok: enO(b),
      falsas: [
        falsa(limpio(reT), enO(reT), 'Ésa es ' + RE + ', con la corriente total. Usa la de la otra rama: ' + fmt(it) + ' − ' + fmt(ia) + ' = ' + enA(ib) + '.'),
        falsa(true, enO(a), 'Ésa es ' + sub('R', 1) + ', con su corriente. ' + sub('R', 2) + ' lleva ' + enA(ib) + '.'),
        falsa(v * ib <= 9999 && limpio(v * ib), enO(r12(v * ib)), 'R = V/I: se divide, no se multiplica.'),
        falsa(limpio(ib), enO(ib), 'Ésa es la corriente de la otra rama, en amperes. Falta R = V/I.')
      ],
      pasos: [sub('I', 2) + ' = ' + fmt(it) + ' − ' + fmt(ia) + ' = ' + enA(ib) + '.', sub('R', 2) + ' = ' + fr(fmt(v), fmt(ib)) + ' = <b>' + enO(b) + '</b>.'],
      ask: 'La resistencia',
      datos: { tipo: 'p-otra', V: v, I: it, I1: ia, R: [a], resp: b }, dados: { V: v, I: it, Ik: ia, Rp: a }, pide: { Rp: b }
    };
  }
  // Con kΩ: la total, en mA.
  function pKilo() {
    var a = de(R_KILO), b = de(R_KILO), v = de([1.5, 3, 4.5, 5, 6, 9, 12, 15, 18, 24]);
    if (a === b) return null;
    var ia = r12(v / a), ib = r12(v / b), it = r12(ia + ib), ser = r12(v / (a + b));
    if (!limpio(ia * 1000) || !limpio(ib * 1000) || !quien(v, it)) return null;
    return {
      en: quien(v, it) + ' con ' + lista([a, b], enKO) + ' en paralelo. ¿Qué corriente total sale, en mA?',
      ok: enMA(it),
      falsas: [
        falsa(limpio(it * 1000), enA(r12(it * 1000)), 'Pasa los kΩ a ohms: ' + cortaKO(a) + '. Con ohms, sale en amperes.'),
        falsa(limpio(ser * 1000), enMA(ser), 'Ésa sería en serie. En paralelo, cada rama tiene los ' + enV(v) + '.'),
        falsa(true, enMA(ia), 'Ésa es sólo la de la rama de ' + enKO(a) + '.'),
        falsa(true, enMA(ib), 'Ésa es sólo la de la rama de ' + enKO(b) + '.')
      ],
      pasos: [sub('I', 1) + ' = ' + fr(fmt(v), fmt(a)) + ' = ' + enMA(ia) + '; ' + sub('I', 2) + ' = ' + fr(fmt(v), fmt(b)) + ' = ' + enMA(ib) + ' (los kΩ, en ohms).',
        'I = ' + sumaTxt([r12(ia * 1000), r12(ib * 1000)]) + ' = <b>' + enMA(it) + '</b>.'],
      ask: 'La corriente total',
      datos: { tipo: 'p-total', V: v, R: [a, b], resp: r12(it * 1000), u: 'mA' }, dados: { V: v, Rp: [a, b] }, pide: { I: it }
    };
  }
  // Despeja una de dos desde R_e: 1/R₂ = 1/R_e − 1/R₁.
  function pDespeja() {
    var pr = de(PARES), r1 = pr[0], r2 = pr[1], re = pr[2];
    if (Math.random() < 0.5) { var t = r1; r1 = r2; r2 = t; }
    if (!exacto(re, 0)) return null;
    var den = mcm(re, r1), resta = den / re - den / r1, mal = r12(r1 * re / (r1 + re));
    return {
      en: 'Una resistencia de ' + enO(r1) + ', en paralelo con otra, da ' + RE + ' = ' + enO(re) + '. ¿Cuánto vale la otra?',
      ok: enO(r2),
      falsas: [
        falsa(true, enO(r1 - re), 'No se restan las resistencias: se restan los inversos, ' + fr('1', fmt(re)) + ' − ' + fr('1', fmt(r1)) + '.'),
        falsa(true, enO(r1 + re), 'Ésa sería en serie. En paralelo, se restan los inversos.'),
        falsa(limpio(mal), enO(mal), 'Producto entre suma de ' + enO(r1) + ' y ' + RE + ' no la despeja: se restan los inversos.'),
        falsa(limpio(1 / r2), enO(r12(1 / r2)), 'Eso es 1/' + sub('R', 2) + '. Al final se voltea.')
      ],
      pasos: [fr('1', sub('R', 2)) + ' = ' + fr('1', fmt(re)) + ' − ' + fr('1', fmt(r1)) + ' = ' + fr(fmt(den / re) + ' − ' + fmt(den / r1), fmt(den)) + ' = ' + fr(fmt(resta), fmt(den)) + '.',
        sub('R', 2) + ' = ' + fr(fmt(den), fmt(resta)) + ' = <b>' + enO(r2) + '</b>.'],
      ask: 'La resistencia',
      datos: { tipo: 'p-despeja', Re: re, R: [r1], resp: r2 }, dados: { Re: re, Rp: r1 }, pide: { Rp: r2 }
    };
  }
  // La total con tres en paralelo.
  function pTresTotal() {
    var t = de(TRIOS), xs = [t[0], t[1], t[2]], v = de(FUENTES);
    var is = xs.map(function (x) { return r12(v / x); }), it = r12(suma(is));
    if (!is.every(function (x) { return limpio(x); }) || !quien(v, it)) return null;
    var ser = r12(v / suma(xs));
    return {
      en: quien(v, it) + ' con tres resistencias en paralelo: ' + lista(xs) + '. ¿Qué corriente sale?',
      ok: enA(it),
      falsas: [
        falsa(limpio(ser) && ser >= 0.05, enA(ser), 'Ésa sería en serie. En paralelo, cada rama tiene los ' + enV(v) + '.'),
        falsa(true, enA(is[0]), 'Ésa es sólo la de la rama de ' + enO(xs[0]) + '.'),
        falsa(true, enA(r12(is[0] + is[1])), 'Te faltó la rama de ' + enO(xs[2]) + '.'),
        falsa(limpio(v * t[3]) && v * t[3] <= 9999, enA(r12(v * t[3])), 'I = V/' + RE + ': se divide entre ' + enO(t[3]) + '.')
      ],
      pasos: ['Cada rama: ' + xs.map(function (x, j) { return fr(fmt(v), fmt(x)) + ' = ' + enA(is[j]); }).join('; ') + '.',
        'I = ' + sumaTxt(is) + ' = <b>' + enA(it) + '</b>.'],
      ask: 'La corriente total',
      datos: { tipo: 'p-total', V: v, R: xs, resp: it }, dados: { V: v, Rp: xs }, pide: { I: it }
    };
  }
  // R_e desde la corriente en mA.
  function pReDesdeI() {
    var v = de([1.5, 3, 4.5, 6, 9, 12, 15, 18, 24]), ma = de([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 24, 25, 30, 40, 45, 50, 60, 75, 80, 90, 100, 120, 150]);
    var i = r12(ma / 1000), re = r12(v / i);
    if (!limpio(re) || !quien(v, i)) return null;
    return {
      en: quien(v, i) + ' alimenta varias resistencias en paralelo y da ' + con(ma, 'mA') + '. ¿Cuánto vale ' + RE + '?',
      ok: enO(re),
      falsas: [
        falsa(limpio(v / ma), enO(r12(v / ma)), 'Pasa los mA a amperes: ' + con(ma, 'mA') + ' = ' + enA(i) + '.'),
        falsa(v * ma <= 99999, enO(r12(v * ma)), 'R = V/I: se divide, no se multiplica.'),
        falsa(limpio(ma / v) && r12(ma / v) !== re, enO(r12(ma / v)), 'Al revés: R = V/I, el voltaje entre la corriente.'),
        falsa(limpio(re / 1000) && re >= 1000, enO(r12(re / 1000)), 'Ésos son kΩ: ' + enKO(re) + ' = ' + enO(re) + '.')
      ],
      pasos: [deMA(i) + '.', RE + ' = ' + fr('V', 'I') + ' = ' + fr(fmt(v), fmt(i)) + ' = <b>' + enO(re) + '</b>.'],
      ask: 'La resistencia equivalente',
      datos: { tipo: 'p-reI', V: v, I: i, resp: re }, dados: { V: v, I: i }, pide: { Re: re }
    };
  }
  // La corriente de una rama, con kΩ, en mA.
  function pRamaKilo() {
    var a = de(R_KILO), b = de(R_KILO), v = de([3, 4.5, 5, 6, 9, 12, 15, 18, 24]), k = ent(0, 1);
    if (a === b) return null;
    var rs = [a, b], ik = r12(v / rs[k]), io = r12(v / rs[1 - k]), it = r12(ik + io);
    if (!limpio(ik * 1000) || !limpio(io * 1000) || !quien(v, it)) return null;
    var ser = r12(v / (a + b));
    return {
      en: quien(v, it) + ' con ' + lista(rs, enKO) + ' en paralelo. ¿Qué corriente pasa por la de ' + enKO(rs[k]) + ', en mA?',
      ok: enMA(ik),
      falsas: [
        falsa(limpio(ik * 1000), enA(r12(ik * 1000)), 'Pasa los kΩ a ohms: ' + cortaKO(rs[k]) + '. Con ohms, sale en amperes.'),
        falsa(limpio(ser * 1000), enMA(ser), 'Ésa sería en serie. En paralelo, cada rama tiene los ' + enV(v) + '.'),
        falsa(true, enMA(io), 'Ésa es la de la otra rama.'),
        falsa(true, enMA(it), 'Ésa es la total, la de las dos ramas.')
      ],
      pasos: ['Cada rama tiene los ' + enV(v) + '; ' + pasaKO(rs[k]) + '.', 'I = ' + fr(fmt(v), fmt(rs[k])) + ' = ' + enA(ik) + ' = <b>' + enMA(ik) + '</b>.'],
      ask: 'La corriente',
      datos: { tipo: 'p-rama', V: v, R: rs, k: k, resp: r12(ik * 1000), u: 'mA' }, dados: { V: v, Rp: rs }, pide: { Ik: ik }
    };
  }
  function genParalelo(nivel) {
    nivel = nivelValido(nivel);
    var fns = nivel === 1 ? [function () { return pDos(1); }, pIguales, pRama]
      : nivel === 2 ? [pTres, pTotal, pOtra, pKilo, function () { return pDos(2); }]
        : [pDespeja, pTresTotal, pReDesdeI, pRamaKilo];
    return intenta(fns, 'En paralelo', nivel);
  }

  /* ==================================================================
     Mixtos y la potencia
     ================================================================== */
  // P = VI, como en Corriente y magnetismo: con la corriente en amperes, o en mA para pasarla.
  function mPVI() {
    var mili = Math.random() < 0.4, v, i, ma = 0;
    if (mili) {
      v = de([1.5, 3, 4.5, 6, 9, 12]);
      ma = de([5, 10, 20, 25, 40, 50, 60, 75, 80, 100, 120, 150, 200, 250, 300, 400, 500]);
      i = r12(ma / 1000);
    } else {
      v = de(FUENTES);
      i = de(CORRIENTES.concat([0.1, 0.15, 0.3, 0.35, 0.45, 0.7, 0.9, 1.4, 1.6, 1.8, 2.4, 3.5, 4.5, 5.5, 6, 8, 10, 12, 15, 16, 18, 20]));
    }
    var p = r12(v * i);
    if (!limpio(p) || !quien(v, i)) return null;
    return {
      en: quien(v, i) + ' da ' + (mili ? con(ma, 'mA') : enA(i)) + ' a un circuito. ¿Qué potencia entrega?',
      ok: enW(p),
      falsas: [
        falsa(mili && v * ma <= 99999, enW(r12(v * ma)), 'Pasa los mA a amperes antes de multiplicar: ' + con(ma, 'mA') + ' = ' + enA(i) + '.'),
        falsa(limpio(v / i), enW(r12(v / i)), 'P = VI: se multiplica. V/I es la resistencia, en ohms.'),
        falsa(limpio(i / v), enW(r12(i / v)), 'P = VI: se multiplica el voltaje por la corriente, no se divide.'),
        falsa(limpio(v + i), enW(r12(v + i)), 'P = VI: el voltaje y la corriente se multiplican, no se suman.'),
        falsa(p * 10 <= 9999, enW(r12(p * 10)), 'Revisa el punto decimal: ' + fmt(v) + ' × ' + fmt(i) + ' = ' + fmt(p) + '.'),
        falsa(limpio(p / 10), enW(r12(p / 10)), 'Revisa el punto decimal: ' + fmt(v) + ' × ' + fmt(i) + ' = ' + fmt(p) + '.')
      ],
      pasos: [(mili ? deMA(i) + '. ' : '') + 'P = VI = ' + fmt(v) + ' × ' + fmt(i) + ' = <b>' + enW(p) + '</b>.'],
      ask: 'La potencia',
      datos: { tipo: 'm-pvi', V: v, I: i, mili: mili, resp: p }, dados: { V: v, I: i }, pide: { P: p }
    };
  }
  // P = I²R.
  function mPI2R() {
    var r = de(R_CHICAS), i = de([0.5, 1, 1.5, 2, 2.5, 3, 4, 5]), p = r12(i * i * r);
    if (!limpio(p) || p > 2000 || i * r > 60) return null;
    return {
      en: 'Por una resistencia de ' + enO(r) + ' pasan ' + enA(i) + '. ¿Qué potencia toma?',
      ok: enW(p),
      falsas: [
        falsa(true, enW(r12(i * r)), 'Ése es su voltaje, V = IR. La potencia es P = I²R: te faltó el cuadrado.'),
        falsa(i * r * r <= 99999, enW(r12(i * r * r)), 'El cuadrado es de la corriente, no de la resistencia: P = I²R.'),
        falsa(r12(i * i) !== p, enW(r12(i * i)), 'Te faltó multiplicar por R: P = I²R.'),
        falsa(limpio(r / i) && r12(r / i) !== p, enW(r12(r / i)), 'P = I²R: se multiplica.')
      ],
      pasos: ['P = I²R = ' + fmt(i) + '² × ' + fmt(r) + ' = ' + fmt(r12(i * i)) + ' × ' + fmt(r) + ' = <b>' + enW(p) + '</b>.'],
      ask: 'La potencia',
      datos: { tipo: 'm-i2r', I: i, R: r, resp: p }, dados: { Ik: i, Rs: r }, pide: { P: p }
    };
  }
  // P = V²/R.
  function mPV2R() {
    var r = de(R_CHICAS), v = de([3, 4.5, 6, 9, 10, 12, 15, 18, 20, 24, 30, 36, 48, 60]), p = r12(v * v / r);
    if (!limpio(p) || v / r > 6) return null;
    return {
      en: 'Una resistencia de ' + enO(r) + ' está en ' + enV(v) + '. ¿Qué potencia toma?',
      ok: enW(p),
      falsas: [
        falsa(limpio(v / r), enW(r12(v / r)), 'Ésa es su corriente, I = V/R. La potencia es P = V²/R.'),
        falsa(v * r <= 99999, enW(r12(v * r)), 'Se divide entre R: P = V²/R.'),
        falsa(true, enW(r12(v * v)), 'Te faltó dividir entre R: P = V²/R.'),
        falsa(limpio(v / (r * r)) && r12(v / (r * r)) !== p, enW(r12(v / (r * r))), 'El cuadrado es del voltaje: P = V²/R.')
      ],
      pasos: ['P = ' + fr('V²', 'R') + ' = ' + fr(fmt(v) + '²', fmt(r)) + ' = ' + fr(fmt(v * v), fmt(r)) + ' = <b>' + enW(p) + '</b>.'],
      ask: 'La potencia',
      datos: { tipo: 'm-v2r', V: v, R: r, resp: p }, dados: { V: v, Rs: r }, pide: { P: p }
    };
  }
  // Una en serie con un par en paralelo: R_e = R₁ + producto entre suma.
  function mReq1(nivel) {
    var pr = de(nivel === 1 ? PARES_1 : PARES), a = pr[0], b = pr[1], rp = pr[2], r1 = de(R_CHICAS);
    if (r1 === a || r1 === b) return null;
    var re = r12(r1 + rp), todas = paralelo([r1, a, b]);
    return {
      en: sub('R', 1) + ' = ' + enO(r1) + ' va en serie con un par en paralelo, de ' + lista([a, b]) + '. ¿Cuánto vale ' + RE + '?',
      ok: enO(re),
      falsas: [
        falsa(true, enO(r1 + a + b), 'Las del par no van en serie: primero su producto entre suma, ' + enO(rp) + '.'),
        falsa(true, enO(rp), 'Ésa es sólo la del par. Falta sumarle ' + sub('R', 1) + ', que va en serie.'),
        falsa(limpio(todas), enO(todas), 'No van las tres en paralelo: ' + sub('R', 1) + ' va en serie con el par.'),
        falsa(limpio(r1 + (a + b) / 2) && r12(r1 + (a + b) / 2) !== re, enO(r12(r1 + (a + b) / 2)), 'El par no da el promedio: da producto entre suma.')
      ],
      pasos: ['El par: ' + fr(fmt(a * b), fmt(a + b)) + ' = ' + enO(rp) + '.', RE + ' = ' + fmt(r1) + ' + ' + fmt(rp) + ' = <b>' + enO(re) + '</b>.'],
      ask: 'La resistencia equivalente',
      datos: { tipo: 'm-re1', Rs: [r1], Rp: [a, b], resp: re }, dados: { Rs: r1, Rp: [a, b] }, pide: { Re: re }
    };
  }
  // Un par en serie que va en paralelo con otra: (R₁ + R₂) ∥ R₃.
  function mReq2() {
    var pr = de(PARES), s = pr[0], r3 = pr[1], re = pr[2];
    if (Math.random() < 0.5) { s = pr[1]; r3 = pr[0]; }
    if (s < 3) return null;
    var r1 = ent(1, s - 1), r2 = s - r1;
    if (R_CHICAS.indexOf(r1) < 0 || R_CHICAS.indexOf(r2) < 0 || r1 === r2) return null;
    var mal = r12(r1 + r2 * r3 / (r2 + r3));
    return {
      en: sub('R', 1) + ' = ' + enO(r1) + ' y ' + sub('R', 2) + ' = ' + enO(r2) + ' van en serie; ese par va en paralelo con ' + sub('R', 3) + ' = ' + enO(r3) + '. ¿Cuánto vale ' + RE + '?',
      ok: enO(re),
      falsas: [
        falsa(true, enO(r1 + r2 + r3), 'No van las tres en serie: el par va en paralelo con ' + sub('R', 3) + '.'),
        falsa(limpio(mal), enO(mal), 'Agrupaste mal: ' + sub('R', 1) + ' y ' + sub('R', 2) + ' van en serie entre sí; primero se suman.'),
        falsa(true, enO(s), 'Ésa es sólo la del par en serie. Falta ponerla en paralelo con ' + sub('R', 3) + '.'),
        falsa(limpio(paralelo([r1, r2, r3])), enO(paralelo([r1, r2, r3])), 'No van las tres en paralelo: ' + sub('R', 1) + ' y ' + sub('R', 2) + ' van en serie.')
      ],
      pasos: ['El par en serie: ' + sumaTxt([r1, r2]) + ' = ' + enO(s) + '.', 'Con ' + enO(r3) + ': ' + RE + ' = ' + fr(fmt(s * r3), fmt(s + r3)) + ' = <b>' + enO(re) + '</b>.'],
      ask: 'La resistencia equivalente',
      datos: { tipo: 'm-re2', Rs: [r1, r2], Rp: [r3], resp: re }, dados: { Rs: [r1, r2], Rp: r3 }, pide: { Re: re }
    };
  }
  // La potencia de una en serie: P = I²R, con la corriente de todo el circuito.
  function mPserie() {
    var a = de(R_CHICAS), b = de(R_CHICAS), v = de(FUENTES), k = ent(0, 1);
    if (a === b) return null;
    var rs = [a, b], re = a + b, i = r12(v / re), rk = rs[k], p = r12(i * i * rk), lleno = r12(v * v / rk);
    if (!limpio(i) || !limpio(p) || !quien(v, i) || p > 2000) return null;
    return {
      en: quien(v, i) + ' con ' + lista(rs) + ' en serie. ¿Qué potencia toma la de ' + enO(rk) + '?',
      ok: enW(p),
      falsas: [
        falsa(limpio(lleno) && lleno <= 99999, enW(lleno), 'No tiene los ' + enV(v) + ': en serie se reparten. Usa P = I²R.'),
        falsa(true, enW(r12(v * i)), 'Ésa es la de todo el circuito, P = VI.'),
        falsa(true, enW(r12(i * rk)), 'Te faltó el cuadrado: P = I²R. Ése es su voltaje.')
      ],
      pasos: ['I = ' + fr(fmt(v), fmt(re)) + ' = ' + enA(i) + '.', 'P = I²R = ' + fmt(i) + '² × ' + fmt(rk) + ' = <b>' + enW(p) + '</b>.'],
      ask: 'La potencia',
      datos: { tipo: 'm-pserie', V: v, R: rs, k: k, resp: p }, dados: { V: v, Rs: rs }, pide: { P: p }
    };
  }
  // La potencia de una en paralelo: P = V²/R, con todo el voltaje.
  function mPparalelo() {
    var a = de(R_CHICAS), b = de(R_CHICAS), v = de(FUENTES), k = ent(0, 1);
    if (a === b) return null;
    var rs = [a, b], rk = rs[k], ro = rs[1 - k], p = r12(v * v / rk), po = r12(v * v / ro), it = r12(v / a + v / b);
    if (!limpio(p) || !limpio(po) || !limpio(it) || !quien(v, it) || p > 2000) return null;
    var conTotal = r12(it * it * rk);
    return {
      en: quien(v, it) + ' con ' + lista(rs) + ' en paralelo. ¿Qué potencia toma la de ' + enO(rk) + '?',
      ok: enW(p),
      falsas: [
        falsa(true, enW(po), 'Ésa es la de la otra, la de ' + enO(ro) + '.'),
        falsa(v * rk <= 99999, enW(r12(v * rk)), 'Se divide entre R: P = V²/R.'),
        falsa(limpio(conTotal) && conTotal <= 99999, enW(conTotal), 'Usaste la corriente total. Por esa rama pasa ' + enA(r12(v / rk)) + '.')
      ],
      pasos: ['En paralelo tiene los ' + enV(v) + '.', 'P = ' + fr('V²', 'R') + ' = ' + fr(fmt(v * v), fmt(rk)) + ' = <b>' + enW(p) + '</b>.'],
      ask: 'La potencia',
      datos: { tipo: 'm-pparalelo', V: v, R: rs, k: k, resp: p }, dados: { V: v, Rp: rs }, pide: { P: p }
    };
  }
  // La pastilla: varios aparatos en un circuito de 120 V; la corriente total es la suma de P/V.
  var APARATOS = [
    ['una plancha', [1080, 1200, 1320]], ['un tostador', [840, 960, 1080]], ['una parrilla eléctrica', [1080, 1200, 1440]],
    ['una secadora de pelo', [1200, 1440, 1560]], ['una cafetera', [600, 720, 840]], ['un horno de microondas', [960, 1080, 1200]],
    ['un calentador eléctrico', [1200, 1440, 1560]], ['una licuadora', [360, 480, 600]], ['un foco incandescente', [60]],
    ['un ventilador', [60, 120]], ['un refrigerador', [240, 360]], ['una lavadora', [480, 600]]
  ];
  // En el nivel 2 (el del reto), dos aparatos y sin pastilla en la pregunta, para que quepa; en el 3, tres y con pastilla.
  function mPastilla(n) {
    var usados = [], ps = [], nombres = [];
    for (var j = 0; j < n; j++) {
      var ap = de(APARATOS), pw = de(ap[1]);
      if (usados.indexOf(ap[0]) >= 0) return null;
      usados.push(ap[0]); ps.push(pw); nombres.push(ap[0] + ' de ' + enW(pw));
    }
    var is = ps.map(function (p) { return r12(p / 120); }), it = r12(suma(is)), lim = de([15, 20]);
    if (!is.every(function (x) { return limpio(x, 1); }) || it > 40) return null;
    var dice = nombres.slice(0, -1).join(', ') + ' y ' + nombres[n - 1];
    return {
      en: 'En un circuito de 120' + NB + 'V' + (n > 2 ? ' con pastilla de ' + enA(lim) : '') + ' conectas ' + dice + '. ¿Qué corriente pasa por la pastilla?',
      ok: enA(it),
      falsas: [
        falsa(true, enA(is[0]), 'Ésa es sólo la de ' + usados[0] + '. Los aparatos van en paralelo: sus corrientes se suman.'),
        falsa(true, enA(is[n - 1]), 'Ésa es sólo la de ' + usados[n - 1] + '. Las corrientes se suman.'),
        falsa(is[0] !== is[1], enA(r12(Math.abs(is[0] - is[1]))), 'Las corrientes de los aparatos se suman, no se restan.'),
        falsa(limpio(it / n) && r12(it / n) !== is[0], enA(r12(it / n)), 'Ése es el promedio. Por la pastilla pasa la suma.')
      ],
      pasos: [is.map(function (x, j) { return fr(fmt(ps[j]), '120') + ' = ' + enA(x); }).join('; ') + '.',
        'I = ' + sumaTxt(is) + ' = <b>' + enA(it) + '</b>' + (n < 3 ? '.' : it > lim ? ': más de ' + enA(lim) + ', se bota.' : ': menos de ' + enA(lim) + ', no se bota.')],
      ask: 'La corriente total',
      datos: { tipo: 'm-pastilla', V: 120, P: ps, resp: it }, dados: { V: 120, P: ps }, pide: { I: it }
    };
  }
  // De regreso: la corriente de una rama del par, en un arreglo R₁ + (R₂ ∥ R₃) con su fuente.
  function mVuelta() {
    var pr = de(PARES), a = pr[0], b = pr[1], rp = pr[2], r1 = de(R_CHICAS), v = de(FUENTES), k = ent(0, 1);
    if (r1 === a || r1 === b) return null;
    var re = r12(r1 + rp), i = r12(v / re), vp = r12(i * rp), rs = [a, b], ik = r12(vp / rs[k]), io = r12(vp / rs[1 - k]);
    if (!limpio(re, 1) || !limpio(i) || !limpio(vp) || !limpio(ik) || !limpio(io) || !quien(v, i)) return null;
    var lleno = r12(v / rs[k]);
    return {
      en: quien(v, i) + ' con ' + sub('R', 1) + ' = ' + enO(r1) + ' en serie con un par en paralelo, de ' + lista(rs) + '. ¿Qué corriente pasa por la de ' + enO(rs[k]) + '?',
      ok: enA(ik),
      falsas: [
        falsa(true, enA(i), 'Ésa es la total; en el par se reparte.'),
        falsa(limpio(lleno), enA(lleno), 'El par no tiene los ' + enV(v) + ': ' + sub('R', 1) + ' se queda con una parte.'),
        falsa(limpio(i / 2) && r12(i / 2) !== ik, enA(r12(i / 2)), 'No se reparte parejo: la menor lleva más.'),
        falsa(io !== ik, enA(io), 'Ésa es la de la otra rama, la de ' + enO(rs[1 - k]) + '.')
      ],
      pasos: [RE + ' = ' + fmt(r1) + ' + ' + fmt(rp) + ' = ' + enO(re) + '; I = ' + fr(fmt(v), fmt(re)) + ' = ' + enA(i) + '.',
        'El par toma ' + fmt(i) + ' × ' + fmt(rp) + ' = ' + enV(vp) + '.', 'I = ' + fr(fmt(vp), fmt(rs[k])) + ' = <b>' + enA(ik) + '</b>.'],
      ask: 'La corriente',
      datos: { tipo: 'm-vuelta', V: v, Rs: [r1], Rp: rs, k: k, resp: ik }, dados: { V: v, Rs: r1, Rp: rs }, pide: { Ik: ik }
    };
  }
  // Dos pares en paralelo, uno tras otro: R_e = (R₁ ∥ R₂) + (R₃ ∥ R₄); a veces, la corriente con su fuente.
  function mCuatro() {
    var p1 = de(PARES), p2 = de(PARES);
    if (p1 === p2) return null;
    var re = r12(p1[2] + p2[2]), xs = [p1[0], p1[1], p2[0], p2[1]];
    if (!limpio(re, 1)) return null;
    var conV = Math.random() < 0.5, v = de(FUENTES), i = r12(v / re);
    if (conV && (!limpio(i) || !quien(v, i))) return null;
    var serie = suma(xs), mal = paralelo(xs), cruz = r12(paralelo([p1[0], p2[0]]) + paralelo([p1[1], p2[1]]));
    var q = function (x) { return conV ? r12(v / x) : x; }, u = conV ? enA : enO;
    var fs = [
      falsa(limpio(q(serie)), u(q(serie)), 'No van las cuatro en serie: cada par va en paralelo.'),
      falsa(limpio(q(mal)), u(q(mal)), 'No van las cuatro en paralelo: los dos pares van uno tras otro.'),
      falsa(limpio(q(cruz)) && cruz !== re, u(q(cruz)), 'Agrupaste mal: el par de ' + lista([p1[0], p1[1]]) + ' va junto.'),
      falsa(limpio(q(p1[2])), u(q(p1[2])), 'Te faltó el otro par, de ' + enO(p2[2]) + ', que va en serie.')
    ];
    return {
      en: (conV ? quien(v, i) + ' con un' : 'Un') + ' par en paralelo, de ' + lista([p1[0], p1[1]]) + ', en serie con otro par en paralelo, de ' + lista([p2[0], p2[1]]) + '. ¿' + (conV ? 'Qué corriente sale?' : 'Cuánto vale ' + RE + '?'),
      ok: u(q(re)),
      falsas: fs,
      pasos: ['Los pares: ' + fr(fmt(p1[0] * p1[1]), fmt(p1[0] + p1[1])) + ' = ' + enO(p1[2]) + ' y ' + fr(fmt(p2[0] * p2[1]), fmt(p2[0] + p2[1])) + ' = ' + enO(p2[2]) + '.',
        RE + ' = ' + fmt(p1[2]) + ' + ' + fmt(p2[2]) + ' = ' + (conV ? enO(re) + '; I = ' + fr(fmt(v), fmt(re)) + ' = <b>' + enA(i) + '</b>.' : '<b>' + enO(re) + '</b>.')],
      ask: conV ? 'La corriente total' : 'La resistencia equivalente',
      datos: { tipo: 'm-cuatro', Rp: xs, V: conV ? v : null, resp: conV ? i : re }, dados: { V: conV ? v : null, Rp: xs }, pide: conV ? { I: i } : { Re: re }
    };
  }
  // Cuál se calienta más, y con qué potencia: en serie, la mayor (P = I²R); en paralelo, la menor (P = V²/R).
  function mCual() {
    var a = de(R_CHICAS), b = de(R_CHICAS), v = de(FUENTES), enSerie = Math.random() < 0.5;
    if (a === b) return null;
    var mayor = Math.max(a, b), menor = Math.min(a, b), i = r12(v / (a + b));
    var pS = function (r) { return r12(i * i * r); }, pP = function (r) { return r12(v * v / r); };
    var it = r12(v / a + v / b);
    if (enSerie ? !(limpio(i) && limpio(pS(mayor)) && limpio(pS(menor)) && quien(v, i)) : !(limpio(pP(mayor)) && limpio(pP(menor)) && limpio(it) && quien(v, it))) return null;
    if (pP(menor) > 5000) return null;
    var dice = function (r, p) { return 'la de ' + enO(r) + ', con ' + enW(p); };
    var ok = enSerie ? dice(mayor, pS(mayor)) : dice(menor, pP(menor));
    return {
      en: quien(v, enSerie ? i : it) + ' con ' + lista([a, b]) + ' en ' + (enSerie ? 'serie' : 'paralelo') + '. ¿Cuál toma más potencia, y cuánta?',
      ok: ok,
      falsas: enSerie ? [
        falsa(true, dice(menor, pS(menor)), 'En serie, con la misma corriente, P = I²R: la mayor toma más.'),
        falsa(limpio(pP(menor)), dice(menor, pP(menor)), 'Eso sería en paralelo. En serie no tienen todo el voltaje.'),
        falsa(limpio(pP(mayor)), dice(mayor, pP(mayor)), 'No tiene los ' + enV(v) + ': en serie se reparten. Usa P = I²R.')
      ] : [
        falsa(true, dice(mayor, pP(mayor)), 'En paralelo, con el mismo voltaje, P = V²/R: la menor toma más.'),
        falsa(limpio(i) && limpio(pS(mayor)), dice(mayor, pS(mayor)), 'Eso sería en serie. En paralelo cada una tiene los ' + enV(v) + '.'),
        falsa(limpio(it * it * menor) && it * it * menor <= 99999, dice(menor, r12(it * it * menor)), 'Usaste la corriente total. En paralelo, P = V²/R.')
      ],
      pasos: enSerie ? ['I = ' + fr(fmt(v), fmt(a + b)) + ' = ' + enA(i) + ', la misma en las dos.', 'P = I²R: ' + fmt(i) + '² × ' + fmt(menor) + ' = ' + enW(pS(menor)) + ' y ' + fmt(i) + '² × ' + fmt(mayor) + ' = <b>' + enW(pS(mayor)) + '</b>.']
        : ['Las dos tienen los ' + enV(v) + '.', 'P = ' + fr('V²', 'R') + ': ' + fr(fmt(v * v), fmt(mayor)) + ' = ' + enW(pP(mayor)) + ' y ' + fr(fmt(v * v), fmt(menor)) + ' = <b>' + enW(pP(menor)) + '</b>.'],
      ask: 'Cuál se calienta más',
      datos: { tipo: 'm-cual', modo: enSerie ? 'serie' : 'paralelo', V: v, R: [a, b], resp: enSerie ? pS(mayor) : pP(menor), cual: enSerie ? mayor : menor },
      dados: enSerie ? { V: v, Rs: [a, b] } : { V: v, Rp: [a, b] }, pide: { P: enSerie ? pS(mayor) : pP(menor) }
    };
  }
  // La potencia de todo un arreglo mixto: P = V²/R_e = VI.
  function mPotTotal() {
    var pr = de(PARES), a = pr[0], b = pr[1], rp = pr[2], r1 = de(R_CHICAS), v = de(FUENTES);
    if (r1 === a || r1 === b) return null;
    var re = r12(r1 + rp), i = r12(v / re), p = r12(v * i);
    if (!limpio(re, 1) || !limpio(i) || !limpio(p) || !quien(v, i) || p > 2000) return null;
    var serie = r12(v * v / (r1 + a + b));
    return {
      en: quien(v, i) + ' con ' + sub('R', 1) + ' = ' + enO(r1) + ' en serie con un par en paralelo, de ' + lista([a, b]) + '. ¿Qué potencia da en total?',
      ok: enW(p),
      falsas: [
        falsa(limpio(serie), enW(serie), 'Las del par no van en serie: primero su producto entre suma, ' + enO(rp) + '.'),
        falsa(true, enW(i), 'Ésa es la corriente, ' + enA(i) + '. Falta P = VI.'),
        falsa(limpio(v * v / r1), enW(r12(v * v / r1)), 'Usaste sólo ' + sub('R', 1) + '. Con todo el arreglo, ' + RE + ' = ' + enO(re) + '.'),
        falsa(limpio(v * v / rp) && r12(v * v / rp) !== p, enW(r12(v * v / rp)), 'Usaste sólo el par. Falta sumarle ' + sub('R', 1) + ', que va en serie.')
      ],
      pasos: [RE + ' = ' + fmt(r1) + ' + ' + fmt(rp) + ' = ' + enO(re) + '; I = ' + fr(fmt(v), fmt(re)) + ' = ' + enA(i) + '.', 'P = VI = ' + fmt(v) + ' × ' + fmt(i) + ' = <b>' + enW(p) + '</b>.'],
      ask: 'La potencia',
      datos: { tipo: 'm-pot', V: v, Rs: [r1], Rp: [a, b], resp: p }, dados: { V: v, Rs: r1, Rp: [a, b] }, pide: { P: p }
    };
  }
  function genMixtos(nivel) {
    nivel = nivelValido(nivel);
    // P = I²R y P = V²/R desde el nivel 2; los arreglos mixtos, en el 3 (así lo pide el temario).
    var fns = nivel === 1 ? [mPVI, function () { return mPastilla(2); }]
      : nivel === 2 ? [mPI2R, mPV2R, mPserie, mPparalelo]
        : [function () { return mReq1(Math.random() < 0.5 ? 1 : 2); }, mReq2, mVuelta, mCuatro, mCual, mPotTotal, function () { return mPastilla(3); }];
    return intenta(fns, 'Mixtos y la potencia', nivel);
  }

  /* ==================================================================
     Concepto
     ================================================================== */
  // [tema, nivel, pregunta, correcta, [[falsa, por qué], …], porque]
  var IDEAS = [
    ['En serie', 1, 'En una serie de luces de Navidad de las viejas, un foco se funde. ¿Qué pasa con los demás?',
      'se apagan todos', [['siguen prendidos', 'En serie hay un solo camino: si un foco se abre, la corriente se corta en todo el circuito.'],
        ['brillan más', 'No pasa corriente por ninguno: el único camino quedó abierto.'],
        ['sólo se apaga el de junto', 'La corriente no llega a ninguno: el camino es uno solo.']],
      'En serie hay un solo camino: si un foco se abre, la corriente se corta en todos.'],
    ['En paralelo', 1, 'En tu casa apagas la licuadora. ¿Qué le pasa al refrigerador?',
      'sigue funcionando igual', [['se apaga también', 'En una casa los aparatos van en paralelo: cada uno tiene su propio camino.'],
        ['recibe más voltaje', 'En paralelo todos reciben el voltaje del enchufe, apagues o no otro.'],
        ['recibe menos voltaje', 'Sigue con el voltaje del enchufe: cada aparato tiene su camino.']],
      'Los aparatos van en paralelo: cada uno tiene su camino y el voltaje del enchufe.'],
    ['Medir', 1, 'Quieres medir la corriente que pasa por una resistencia. ¿Cómo conectas el amperímetro?',
      'en serie con ella', [['en paralelo con ella', 'Así mediría otra cosa: la corriente tiene que pasar por el amperímetro, en serie.'],
        ['en las dos terminales de la pila', 'La corriente tiene que pasar por él: va en serie con la resistencia.'],
        ['donde sea, da lo mismo', 'Sólo en serie pasa por él la corriente de la resistencia.']],
      'La corriente tiene que pasar por el amperímetro: va en serie.'],
    ['Medir', 1, 'Quieres medir el voltaje de una resistencia. ¿Cómo conectas el voltímetro?',
      'en paralelo con ella', [['en serie con ella', 'El voltímetro compara dos puntos: va en paralelo, uno en cada extremo.'],
        ['en serie con la pila', 'Mide entre dos puntos: sus puntas van en los dos extremos de la resistencia.'],
        ['donde sea, da lo mismo', 'Mide entre los dos puntos donde lo conectas: en los extremos de la resistencia.']],
      'Mide entre dos puntos: va en paralelo, en los dos extremos de la resistencia.'],
    ['En paralelo', 2, 'Conectas más y más aparatos en el mismo circuito de la cocina. ¿Por qué se bota la pastilla?',
      'la corriente total sube', [['el voltaje sube', 'El voltaje sigue siendo el del enchufe; lo que sube es la corriente.'],
        ['la resistencia total sube', 'En paralelo, cada aparato nuevo baja la resistencia total.'],
        ['cada aparato toma menos', 'Cada uno toma lo mismo; la total es la suma.']],
      'En paralelo, cada aparato agrega su corriente: la total sube y la pastilla corta.'],
    ['En paralelo', 2, '¿Por qué los contactos de una casa se conectan en paralelo?',
      'cada aparato tiene todo el voltaje', [['así gastan menos', 'Cada aparato toma la potencia que necesita; lo que importa es que tenga todo el voltaje.'],
        ['así pasa menos corriente', 'En paralelo la corriente total es mayor: se suman las de todos.'],
        ['así se apagan juntos', 'Al revés: en paralelo uno se apaga y los demás siguen.']],
      'En paralelo cada aparato recibe todo el voltaje y funciona solo.'],
    ['En serie', 2, 'Agregas una resistencia en serie a un circuito. ¿Qué pasa con la corriente?',
      'baja', [['sube', 'En serie, la resistencia total sube: la corriente baja.'],
        ['se queda igual', 'Cambia: la resistencia total es mayor.'],
        ['se reparte', 'En serie no se reparte: es la misma en todas, y baja.']],
      'En serie las resistencias se suman: con más resistencia, menos corriente.'],
    ['En paralelo', 2, 'Agregas una resistencia en paralelo. ¿Qué pasa con la corriente total?',
      'sube', [['baja', 'Es otro camino: la resistencia total baja y la corriente sube.'],
        ['se queda igual', 'La nueva rama agrega su corriente.'],
        ['se va a cero', 'Las otras ramas siguen igual; sólo se agrega una.']],
      'Cada camino nuevo agrega su corriente: la total sube.'],
    ['En paralelo', 2, 'Dos resistencias, de 5\u00a0Ω y de 20\u00a0Ω, en paralelo. ¿Cómo es su resistencia equivalente?',
      'menor que 5\u00a0Ω', [['entre 5\u00a0Ω y 20\u00a0Ω', 'En paralelo, la equivalente es menor que la menor.'],
        ['mayor que 20\u00a0Ω', 'Eso pasa en serie. En paralelo, menor que la menor.'],
        ['igual a 25\u00a0Ω', 'Ésa sería en serie. En paralelo, menor que la menor.']],
      'En paralelo, cada camino nuevo deja pasar más: la equivalente es menor que la menor.'],
    ['En serie', 2, 'En serie, ¿cuál resistencia toma el mayor voltaje?',
      'la mayor', [['la menor', 'Con la misma corriente, V = IR: la mayor toma más.'],
        ['todas toman igual', 'Sólo si son iguales; si no, la mayor toma más.'],
        ['la primera', 'El orden no importa: con la misma corriente, la mayor toma más.']],
      'En serie la corriente es la misma: con V = IR, la mayor toma más voltaje.'],
    ['En paralelo', 2, 'En paralelo, ¿por cuál resistencia pasa la mayor corriente?',
      'por la menor', [['por la mayor', 'Con el mismo voltaje, I = V/R: la menor deja pasar más.'],
        ['por todas igual', 'Sólo si son iguales; si no, la menor lleva más.'],
        ['por la primera', 'El orden no importa: con el mismo voltaje, la menor lleva más.']],
      'En paralelo el voltaje es el mismo: con I = V/R, la menor lleva más corriente.'],
    ['En serie', 3, 'En una serie, la corriente pasa primero por una resistencia y luego por otra. ¿Cómo es la corriente en la segunda?',
      'la misma que en la primera', [['menor: se gastó en la primera', 'La corriente no se gasta: lo que se gasta es la energía. Es la misma en todas.'],
        ['mayor: ya agarró vuelo', 'En serie es la misma en todas las resistencias.'],
        ['cero', 'Si no pasara, tampoco pasaría por la primera: es un solo camino.']],
      'La corriente no se gasta: en serie es la misma en todas; lo que se reparte es el voltaje.'],
    ['Potencia', 3, 'Dos resistencias distintas en serie. ¿Cuál se calienta más?',
      'la mayor', [['la menor', 'Con la misma corriente, P = I²R: la mayor toma más potencia.'],
        ['las dos igual', 'Tienen la misma corriente, pero no la misma resistencia: P = I²R.'],
        ['ninguna', 'Toda resistencia con corriente se calienta: P = I²R.']],
      'En serie la corriente es la misma: con P = I²R, la mayor se calienta más.'],
    ['Potencia', 3, 'Dos resistencias distintas en paralelo. ¿Cuál se calienta más?',
      'la menor', [['la mayor', 'Con el mismo voltaje, P = V²/R: la menor toma más potencia.'],
        ['las dos igual', 'Tienen el mismo voltaje, pero no la misma resistencia: P = V²/R.'],
        ['ninguna', 'Toda resistencia con corriente se calienta: P = V²/R.']],
      'En paralelo el voltaje es el mismo: con P = V²/R, la menor se calienta más.'],
    ['En paralelo', 3, 'En un circuito con dos ramas en paralelo se abre el interruptor de una. ¿Qué pasa en la otra?',
      'sigue con la misma corriente', [['se apaga también', 'Cada rama tiene su camino: la otra sigue igual.'],
        ['lleva el doble', 'Sigue con el mismo voltaje y la misma resistencia: la misma corriente.'],
        ['lleva la mitad', 'Su voltaje no cambia: su corriente tampoco.']],
      'La otra rama sigue con el mismo voltaje: su corriente no cambia. Sólo baja la total.'],
    ['En serie', 3, 'Tres resistencias iguales en serie con una fuente de 12\u00a0V. ¿Qué voltaje toma cada una?',
      '4\u00a0V', [['12\u00a0V', 'En serie no tienen todo el voltaje: se reparte entre las tres.'],
        ['36\u00a0V', 'Los voltajes se reparten, no se multiplican: 12/3.'],
        ['3\u00a0V', 'Son tres, iguales: 12/3 = 4\u00a0V.']],
      'En serie el voltaje se reparte; iguales, toman lo mismo: 12/3 = 4\u00a0V.']
  ];
  var YA_SALIERON = { 1: [], 2: [], 3: [] };
  function ideaQ(it) {
    return {
      en: it[2], ok: it[3],
      falsas: it[4].map(function (f) { return { h: f[0], err: f[1] }; }),
      pasos: [it[5]], ask: 'Elige la correcta',
      datos: { tipo: 'idea', tema: it[0], nivel: it[1] }, dados: {}, pide: {}
    };
  }
  function genIdeas(nivel) {
    nivel = nivelValido(nivel);
    var todas = IDEAS.filter(function (it) { return it[1] <= nivel; }).map(ideaQ).filter(function (q) {
      return !repite(q) && (nivel !== 2 || cabeEnReto(q));
    });
    var quedan = todas.filter(function (q) { return YA_SALIERON[nivel].indexOf(q.en) < 0; });
    if (!quedan.length) { YA_SALIERON[nivel] = []; quedan = todas; }
    var q = de(quedan);
    YA_SALIERON[nivel].push(q.en);
    return arma(q, 'Concepto');
  }

  M.GENERADORES['cr-serie'] = genSerie;
  M.GENERADORES['cr-paralelo'] = genParalelo;
  M.GENERADORES['cr-mixtos'] = genMixtos;
  M.GENERADORES['cr-ideas'] = genIdeas;
  M.circuitosResistencias = {
    fmt: fmt, repite: repite, huella: huella, cantidades: cantidades, claveTexto: claveTexto, IDEAS: IDEAS,
    PARES: PARES, PARES_1: PARES_1, TRIOS: TRIOS, YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA
  };
})();
