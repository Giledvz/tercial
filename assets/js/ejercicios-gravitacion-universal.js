/*
 * ejercicios-gravitacion-universal.js — Física, semana 24: «La gravitación universal».
 * Generadores para la práctica sin fin y el reto relámpago.
 *
 * Se carga después de ejercicios-motor.js y ejercicios-fisica.js: usa los ayudantes de M.fisica (armar,
 * azar…). Sale del temario de la UNAM, 2.10 (Ley de la Gravitación Universal. Movimiento de planetas). No hay
 * hoja de Gil para este tema; la fórmula va como él la escribe en Conversiones y despejes: F = G m₁m₂/r², con
 * G = 6.67 × 10⁻¹¹ N·m²/kg² y r entre los centros. El peso es P = mg, con g = 10 m/s² en la Tierra (en la Luna,
 * 1.6 m/s²); T es el periodo. Tres generadores con cuentas, con tres niveles cada uno, y uno de concepto:
 *
 *   gu-ley      la ley de la gravitación.
 *               1 · proporciones: una masa o las dos cambian, o la distancia (al doble, la cuarta parte)
 *               2 · la fuerza con notación científica, sin calculadora (6.67 × 3 ≈ 20, 6.67 × 1.5 ≈ 10…);
 *                   dos cambios a la vez (una masa y la distancia); a qué distancia la fuerza baja k veces
 *               3 · despeja r, como en la hoja de Gil; despeja la otra masa (o la de un planeta); la fuerza con la
 *                   distancia en km
 *   gu-peso     el peso y la gravedad.
 *               1 · P = mg en la Tierra y su despeje; el peso en la Luna; la masa no cambia en la Luna
 *               2 · g en otro planeta por proporciones (veces la masa y veces el radio de la Tierra); el peso
 *                   allá; el peso a d radios del centro; de lo que pesa en la Tierra a lo que pesa en la Luna
 *               3 · g = GM/R² con notación científica; a qué altura pesa k² veces menos; el peso a una altura
 *                   dada en km; el peso en otro planeta desde el peso en la Tierra
 *   gu-kepler   las leyes de Kepler: T² = r³ con r en UA y T en años.
 *               1 · el periodo desde el radio medio y al revés; cuántas veces más tarda (o más lejos está);
 *                   dónde va más rápido (o más lento), con lo más cerca y lo más lejos del Sol
 *               2 · el radio medio, el promedio de lo más cerca y lo más lejos; cuántas veces más tarda, con dos
 *                   distancias; las lunas de un planeta (o los satélites de la Tierra): T² proporcional a r³
 *               3 · el periodo de un cometa desde lo más cerca y lo más lejos; lo más lejos desde el periodo; el
 *                   radio medio en metros (1 UA ≈ 1.5 × 10¹¹ m); la distancia de otra luna
 *   gu-ideas    concepto: la Luna que cae sin llegar, los astronautas, masa y peso, la fuerza mutua, G y g, el Sol
 *               en un foco, dónde va más rápido, las órbitas abiertas. Tiene pocas versiones por naturaleza y no
 *               cuenta para el mínimo de 200 enunciados. Recuerda las que ya salieron en cada nivel para no
 *               repetirlas en una tanda.
 *
 * Números para hacer de cabeza (Gil enseña sin calculadora): en la ley, lo que multiplica a 6.67 es 1 o un múltiplo
 * de 1.5 (6.67 × 1.5 ≈ 10, × 3 ≈ 20, × 4.5 ≈ 30…): la respuesta sale exacta o con «≈», redondeada a dos cifras con un
 * error de menos de 0.1 %. Cada opción falsa sale de la misma cuenta con el error, y sólo se ofrece si también se
 * escribe así; en decimal, con a lo más dos decimales. En Kepler, radios cuadrados perfectos y periodos cubos
 * perfectos: las raíces salen exactas. Cada opción falsa es un error real, con su explicación. Lo que la lección ya
 * resuelve no sale aquí: ver YA_RESUELTOS. M.gravitacionUniversal queda expuesto para las pruebas y para la tarea.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var azar = F.azar;
  var NB = ' ';
  var MENOS = F.MENOS;

  /* ---------- Números y textos ---------- */
  function r6(x) { return Math.round(x * 1e6) / 1e6; }
  // Quita el ruido de los flotantes: 6.67e-11 × 3e15 = 200099.99999999997 → 200100.
  function limpia(x) { return Number(Number(x).toPrecision(10)); }
  // Punto decimal, coma en los miles (14,920) y signo menos tipográfico.
  function fmt(x) {
    var r = r6(x); if (r === 0) r = 0;
    var p = String(Math.abs(r)).split('.');
    if (p[0].length >= 4) p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (r < 0 ? MENOS : '') + p.join('.');
  }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function b(s) { return '<b>' + s + '</b>'; }
  function plantilla(t, v) { return t.replace(/\{(\w+)\}/g, function (_, k) { return v[k]; }); }
  // Exacto con dos decimales o menos.
  function exacto(x) { return isFinite(x) && Math.abs(r6(x) * 100 - Math.round(r6(x) * 100)) < 1e-6; }
  // Cifras significativas: 14,920 → 4; 0.06 → 1; 1.5 → 2.
  function cifras(x) {
    return Math.abs(Math.round(x * 100) / 100).toFixed(2).replace('.', '').replace(/^0+/, '').replace(/0+$/, '').length;
  }
  // Un número para hacer de cabeza (o un error que engañe): exacto, positivo, de a lo más cuatro cifras
  // significativas y creíble.
  function limpio(x, tope) { return exacto(x) && x > 0 && cifras(x) <= 4 && x <= (tope || 1000000); }
  function falsa(cond, h, err) { return cond ? { h: h, err: err } : null; }

  // Notación científica: x = c × 10^e, con 1 ≤ c < 10.
  function partes(x) {
    var s = Math.abs(limpia(x)).toExponential(9).split('e');
    return { c: Number(Number(s[0]).toPrecision(9)), e: Number(s[1]) };
  }
  function pot(e) { return '10<sup>' + (e < 0 ? MENOS + (-e) : e) + '</sup>'; }
  function sci(x) { var p = partes(x); return fmt(p.c) + NB + '×' + NB + pot(p.e); }
  // En decimal si es corto (de 0.01 a menos de 100,000, con a lo más dos decimales); si no, en notación científica.
  function corto(x) { var a = Math.abs(x); return a >= 0.01 && a < 100000 && exacto(a); }
  function num(x) { return corto(x) ? fmt(x) : sci(x); }
  // El número y su unidad, con un espacio que no se parte (F.juntar no une «N·m²/kg²», «UA» ni una potencia de 10).
  function con(x, u) { return num(x) + NB + u; }
  function cant(v, u) { return (v.aprox ? '≈' + NB : '') + con(v.x, u); }
  // En el peso, en Kepler y en las proporciones, los números van en decimal aunque sean grandes (531,441): son
  // cuentas de cabeza, no de notación científica.
  function numP(x) { var a = Math.abs(x); return exacto(a) && a >= 0.01 && a < 1e9 ? fmt(x) : sci(x); }
  function conP(x, u) { return numP(x) + NB + u; }
  // ¿Se escribe de cabeza? En decimal, con a lo más tres cifras; en notación científica, con un coeficiente de a lo
  // más tres cifras y dos decimales (6.67, 2.25, 1.5).
  function escribible(x) {
    if (!isFinite(x) || x <= 0) return false;
    if (corto(x)) return cifras(x) <= 3;
    var p = partes(x);
    return exacto(p.c) && cifras(p.c) <= 3;
  }
  // Un valor de la ley: exacto si se escribe de cabeza; si no, redondeado a dos cifras, con «≈», siempre que el
  // redondeo cambie menos del 0.1 % (6.67 × 3 = 20.01 ≈ 20). Si no, no sirve: { x, aprox } o null.
  function redondo(v) {
    if (!isFinite(v) || v <= 0) return null;
    var p = limpia(v);
    if (escribible(p)) return { x: p, aprox: false };
    var n = Number(p.toPrecision(2));
    if (Math.abs(p - n) / n < 1e-3 && escribible(n)) return { x: n, aprox: true };
    return null;
  }
  // Las listas de valores: cada coeficiente por cada potencia de 10, dentro del rango.
  function enRango(rango, coef) {
    var out = [];
    for (var e = Math.floor(Math.log10(rango[0])) - 1; e <= Math.ceil(Math.log10(rango[1])); e++) {
      coef.forEach(function (c) {
        var x = limpia(c * Math.pow(10, e));
        if (x >= rango[0] && x <= rango[1] && out.indexOf(x) < 0) out.push(x);
      });
    }
    return out;
  }
  function dentroDe(lista, rango) { return lista.filter(function (x) { return x >= rango[0] && x <= rango[1]; }); }
  function sub(x, i) { return x + '<sub>' + i + '</sub>'; }
  var M1 = sub('m', 1), M2 = sub('m', 2), GT = '6.67' + NB + '×' + NB + pot(-11);
  var T1 = sub('T', 1), T2 = sub('T', 2), R1 = sub('r', 1), R2 = sub('r', 2);

  /* ---------- Lo que ya está resuelto en la lección no sale aquí ----------
     Huella de un ejercicio: sus cantidades, cada una con su papel, ya en las unidades de la lista, ordenadas y
     unidas con «|». Cada dato se anota una sola vez, en una sola unidad. Los papeles y sus unidades:
       la ley        m1 y m2 (las masas, kg; m1 es la menor, sin importar el orden en que se dicen), M (la masa
                     de un planeta o de un asteroide que se pide, kg), r (la distancia entre los
                     centros, m; los km ya pasados a m), F (la fuerza, N), F0 (la fuerza de antes, N), ka y kb (por
                     cuánto se multiplica una masa y la otra: 2 = al doble, 0.5 = a la mitad), kr (por cuánto se
                     multiplica la distancia), kF (por cuánto se multiplica la fuerza), r0 (la distancia de antes, m);
       el peso       m (la masa, kg), P (el peso que se pide o se da, N), Pt (el peso en la Tierra, cuando además se
                     pide otro, N), g (la gravedad del lugar, m/s²: 1.6 en la Luna; o la que se pide), kM y kR (veces
                     la masa y veces el radio de la Tierra), d (la distancia al centro de la Tierra, en radios
                     terrestres: una altura de 6,400 km es d:2; la altura en km no se anota aparte), kP (cuántas veces
                     menos pesa: 4 = la cuarta parte), M (la masa de un planeta, kg) y R (su radio, m);
       Kepler        r (el radio medio, UA; si se dan dos órbitas, los dos), T (el periodo, años), rc y rl (lo más cerca y lo más lejos del Sol, UA),
                     kr (cuántas veces más lejos), kT (cuántas veces más tarda), r1 y r2 (los radios de dos lunas, km),
                     T1 y T2 (sus periodos, en días u horas).
     Los números van como en JavaScript, con seis cifras: «20000000», «2e-7», «6e+24», «0.0667», sin unidades ni
     comas. Una fuerza con «≈» se anota como se escribe, sin el «≈» (≈ 2 × 10⁻⁷ N es «F:2e-7»). Una entrada junta todo
     lo que se dice de un mismo problema, con sus respuestas; puede traer de más, nunca de menos. Un ejercicio la
     repite si todas sus cantidades (datos y respuesta) están en ella, o si dos de sus datos están en ella aunque
     pregunte otra cosa: 2 × 10⁷ kg y 5 × 10⁷ kg son los barcos del ejemplo, aunque estén a otra distancia. Un dato que
     vale 0 no cuenta como dato. Una pregunta sin cantidades (las de concepto) se compara por su texto:
     «texto:<enunciado en minúsculas, sin etiquetas>». */
  var YA_RESUELTOS = [
    // La escena: la órbita exagerada (e = 0.4), lo más lejos 7/3 ≈ 2.3 veces más lejos que lo más cerca; la fuerza,
    // 49/9 ≈ 5.4 veces más chica ahí; la rapidez, 2.3 veces menor; dos áreas de un octavo de vuelta (3 s de 24 s).
    // Ningún generador usa esas razones: se anotan para la tarea.
    'kF:5.44|kr:2.33',
    // Las proporciones: 36 N, al triple de distancia, bajan a 4 N.
    'F0:36|F:4|kF:0.111111|kr:3',
    // Dos personas de 50 y 60 kg, a 1 m: F ≈ 2 × 10⁻⁷ N.
    'F:2e-7|m1:50|m2:60|r:1',
    // La g de la Tierra: M ≈ 6 × 10²⁴ kg y R ≈ 6.4 × 10⁶ m dan g ≈ 9.8 m/s².
    'M:6e+24|R:6400000|g:9.8',
    // Lejos de la superficie: en el suelo, 10 m/s²; a 2R del centro, 2.5 m/s²; a 3R, ≈ 1.1 m/s². En Cuidado, el
    // satélite a 6,400 km de altura (2R) es el mismo.
    'd:1|g:10',
    'd:2|g:2.5',
    'd:3|g:1.1',
    // En la Luna: el astronauta de 90 kg pesa 144 N (900 N en la Tierra); en Cuidado, la persona de 60 kg, 96 N
    // (600 N en la Tierra), y su masa sigue siendo 60 kg.
    'P:144|Pt:900|g:1.6|m:90',
    'P:96|Pt:600|g:1.6|m:60',
    // Otro planeta: el doble de masa, 20 m/s²; el doble de radio, 2.5 m/s²; 4 veces la masa y el doble de radio,
    // 10 m/s².
    'g:20|kM:2|kR:1',
    'g:2.5|kM:1|kR:2',
    'g:10|kM:4|kR:2',
    // Kepler: a 4 UA, 8 años (también en Cuidado); a 9 UA, 27 años; la Tierra, 1 y 1; Marte, Júpiter y Saturno, con
    // sus datos de la tabla.
    'T:8|r:4',
    'T:27|r:9',
    'T:1|r:1',
    'T:1.88|r:1.52',
    'T:11.86|r:5.2',
    'T:29.46|r:9.54',
    // Kepler por proporciones: la estación espacial, 1.5 horas; los satélites del GPS, 4 veces más lejos, 12 horas.
    'T1:1.5|T2:12|kr:4',
    // La fuerza entre la Tierra y la Luna, unos 2 × 10²⁰ N (Cuidado).
    'F:2e+20',
    // Ejemplo 1: los barcos de 2 × 10⁷ kg y 5 × 10⁷ kg, a 100 m: 6.67 N; a 1 km, 6.67 × 10⁻² N (10 veces más lejos,
    // 100 veces menos).
    'F:6.67|m1:20000000|m2:50000000|r:100',
    'F0:6.67|F:0.0667|kF:0.01|kr:10|m1:20000000|m2:50000000|r:1000|r0:100',
    // Ejemplo 2: el cometa de 64 años: radio medio de 16 UA; en lo más cerca, 2 UA; en lo más lejos, 30 UA.
    'T:64|r:16|rc:2|rl:30'
  ];
  // No hay hoja de Gil para La gravitación universal: la lista queda vacía.
  var DE_LA_HOJA = [];
  // La tarea del cuaderno (examenes-pdf/tarea-gravitacion-universal.html): sus 124 huellas.
  var EN_LA_TAREA = [
    'F0:0.9|F:0.6|kF:0.666667|ka:6|kr:3',
    'F0:42|F:56|kF:1.33333|ka:0.333333|kr:0.5',
    'F0:50|F:2|kF:0.04|kr:5',
    'F0:7|F:140|kF:20|ka:4|kb:5',
    'F:0.000001|F:2.5e-7|kF:0.25|kr:2|m1:6|m2:144|r:0.24|r:0.48',
    'F:0.00000667|m1:360|m2:400|r:1.2',
    'F:0.0004|m1:18000|m2:27000|r:9',
    'F:0.00667|m1:27000000|m2:48000000|r:3600',
    'F:0.5|m1:540|m2:720000000000000|r:7200',
    'F:0.667|M:1000000000000000|m1:490|r:7000',
    'F:1e-7|m1:45|m2:48|r:1.2',
    'F:2000|m1:270|m2:9e+24|r:9000000',
    'F:2|m1:48000000|m2:64000000|r:320',
    'F:4000000000|m1:2700000000000000|m2:18000000000000000|r:900000',
    'F:4e-8|F:6000|m1:16|m2:54|r:1.2',
    'F:500000000000000000000|m1:2e+22|m2:5.4e+26|r:1200000000',
    'F:6.67e-8|m1:14|m2:35|r:0.7',
    'F:6.67e-8|m1:22|m2:55|r:1.1',
    'F:6.67e-8|m1:35|m2:56|r:1.4',
    'F:6.67e-9|F:6e-8|m1:36|m2:225|r:9',
    'F:6.67e-9|m1:18|m2:72|r:3.6',
    'F:6.67e-9|m1:54|m2:96|r:7.2',
    'F:600000000|F:600000000000000|m1:4500000000000|m2:18000000000000|r:3000',
    'F:66.7|m1:1080|m2:4.8e+24|r:72000000',
    'F:6670|M:5e+24|m1:980|r:7000000',
    'F:6670|m1:2400000000000|m2:240000000000000|r:2400000',
    'F:6670|m1:2400|m2:5.4e+23|r:3600000',
    'M:1.35e+23|R:3000000|g:1',
    'M:1.44e+22|R:1200000|g:0.667',
    'M:2.4e+23|R:2000000|g:4',
    'M:2.7e+23|R:3000000|g:2',
    'M:3.6e+24|R:6000000|g:6.67',
    'M:4.8e+24|R:8000000|g:5',
    'M:4.8e+26|R:40000000|g:20',
    'M:5.4e+24|R:6000000|g:10',
    'M:7.2e+23|R:4000000|g:3',
    'M:7.2e+26|R:40000000|g:30',
    'M:9.6e+24|P:570|R:8000000|g:10|m:57',
    'P:105.6|Pt:660|g:1.6|m:66',
    'P:118.4|g:1.6|m:74',
    'P:120|Pt:750|d:2.5',
    'P:121.6|Pt:760|g:1.6|m:76',
    'P:140.8|g:1.6|m:88',
    'P:14500|m:1450',
    'P:150|d:8|m:960',
    'P:153.6|g:1.6|m:16|m:96',
    'P:180|Pt:450|kM:0.9|kR:1.5',
    'P:184|g:1.6|m:115',
    'P:2.8|m:0.28',
    'P:224|Pt:560|g:4|kM:0.1|kR:0.5|m:56',
    'P:27.2|g:1.6|m:17',
    'P:3.84|g:1.6|m:2.4',
    'P:300|d:5|g:0.4|m:750',
    'P:307.2|Pt:1920|g:1.6|m:192',
    'P:315|g:5|kM:0.32|kR:0.8|m:63',
    'P:36|m:3.6',
    'P:470|m:47',
    'P:54.4|Pt:340|g:1.6|m:34',
    'P:672|Pt:560|kM:7.5|kR:2.5',
    'P:70|Pt:630|d:3',
    'P:830|m:83',
    'P:86.4|g:1.6|m:54',
    'P:9600|d:1.25|m:1500',
    'T1:0.6|T2:75|kT:125|kr:25',
    'T1:0.75|T2:48|kT:64|kr:16|r1:130000|r2:2080000',
    'T1:1.75|T2:14|kT:8|kr:4',
    'T1:16|T2:2|kT:0.125|kr:0.25',
    'T1:2.75|T2:22|kT:8|r1:10000|r2:40000',
    'T1:25|T2:5.4|kT:0.216|kr:0.36',
    'T1:27.3|T2:1|kT:0.037037|kr:0.111111',
    'T1:2|T2:128|kT:64|kr:16',
    'T1:4|T2:13.5|kT:3.375|kr:2.25',
    'T:0.216|r:0.36',
    'T:0.512|r:0.64',
    'T:0.729|r:0.81',
    'T:1.21|T:1.331|r:1.21',
    'T:1.728|r:1.44',
    'T:1000|r:100|rc:4|rl:196',
    'T:125|r:25',
    'T:216|r:36|rc:0.5|rl:71.5',
    'T:3.375|r:2.25|rc:1.25|rl:3.25',
    'T:343|r:49',
    'T:512|r:64|rc:40|rl:88',
    'T:729|r:81|rc:6|rl:156',
    'd:0.5|d:1.5|g:4.4|g:40',
    'd:1.25|g:6.4',
    'd:10|g:0.1',
    'd:2.5|g:1.6',
    'd:20|g:0.025',
    'd:4|g:0.625',
    'd:6|kP:36',
    'd:7|kP:49',
    'g:1.6|kM:0.0123457|kR:0.277778',
    'g:12.5|kM:80|kR:8',
    'g:16|kM:2.5|kR:1.25',
    'g:2.5|kM:0.04|kR:0.4',
    'g:20|kM:4.5|kR:1.5',
    'g:24|kM:15|kR:2.5',
    'g:30|kM:300|kR:10',
    'g:4|kM:1.6|kR:2',
    'kF:0.0277778|kr:6',
    'kF:0.25|ka:5|kb:5|kr:10',
    'kF:0.333333|ka:3|kb:4|kr:6',
    'kF:0.444444|kr:1.5',
    'kF:16|kr:0.25',
    'kF:1|ka:0.25|kr:0.5',
    'kF:2.25|kr:1.5|r:17.5|rc:14|rl:21',
    'kF:2|ka:8|kr:2',
    'kF:5|ka:5',
    'kT:1000|kr:100',
    'kT:64|kr:16|r:0.3|r:4.8',
    'texto:cuando saltas, la tierra te jala hacia abajo. ¿tú también la jalas a ella? ¿con cuánta fuerza?',
    'texto:dibujó la órbita de la tierra como una elipse con el sol justo en el centro.',
    'texto:dijo que en la estación espacial los astronautas flotan porque allá arriba ya no hay gravedad.',
    'texto:en la estación espacial, un astronauta suelta su cepillo de dientes y el cepillo se queda flotando frente a él. ¿lo sigue jalando la tierra?',
    'texto:escribió que, por tener más masa, la tierra ejerce sobre la luna una fuerza mayor que la que recibe de ella.',
    'texto:para sacar tu peso con la ley de la gravitación, ¿qué distancia usas si estás parado en el suelo?',
    'texto:si de pronto la luna dejara de avanzar de lado, ¿qué le pasaría?',
    'texto:si la tierra y la luna se jalan con la misma fuerza, ¿por qué la luna gira alrededor de la tierra y no al revés?',
    'texto:tu compañero de banca y tú se atraen. ¿por qué no terminan pegados aunque pase toda la clase?',
    'texto:un cometa llega desde muy lejos, pasa junto al sol y se vuelve a alejar. ¿dónde avanza más despacio?',
    'texto:una astronauta viaja de la tierra a marte. en el camino, ¿qué le cambia: la masa, el peso o los dos?',
    'texto:¿por qué la distancia de la tierra al sol cambia un poco a lo largo del año?',
    'texto:¿qué vale lo mismo en la tierra, en la luna y en júpiter: g o g?'
  ];

  function plano(html) {
    return String(html || '').replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<\/?sub>/g, '').replace(/<[^>]+>/g, ' ')
      .replace(/[  ]/g, ' ').replace(/−/g, '-').replace(/\s+/g, ' ');
  }
  function claveTexto(html) { return 'texto:' + plano(html).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function valor(v) { return typeof v === 'number' ? String(Number(v.toPrecision(6))) : String(v); }
  // Las cantidades de un ejercicio, desde sus papeles: { m1: 50, r: 1 } → ['m1:50', 'r:1'].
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
    return cantidades(d).join('|');
  }
  var LISTAS = YA_RESUELTOS.concat(DE_LA_HOJA, EN_LA_TAREA);
  var RESUELTOS = LISTAS.filter(function (k) { return k.indexOf('texto:') !== 0; }).map(function (k) { return k.split('|'); });
  var TEXTOS = {};
  LISTAS.forEach(function (k) { if (k.indexOf('texto:') === 0) TEXTOS[k] = true; });
  function dentro(lista, entrada) {
    var resto = entrada.slice();
    return lista.every(function (c) { var i = resto.indexOf(c); if (i < 0) return false; resto.splice(i, 1); return true; });
  }
  // p = { en, dados: { papel: valor }, pide: { papel: valor } }.
  function repite(p) {
    if (TEXTOS[claveTexto(p.en)]) return true;
    var todas = cantidades(p.dados).concat(cantidades(p.pide)).sort();
    var datos = cantidades(p.dados).filter(function (c) { return c.split(':')[1] !== '0'; });
    return RESUELTOS.some(function (e) {
      if (todas.length >= 2 && dentro(todas, e)) return true;
      return datos.filter(function (c) { return e.indexOf(c) >= 0; }).length >= 2;
    });
  }

  /* ---------- Armado ----------
     q = { en, ok, falsas: [{ h, err }] (las que no salen van como null), pasos, datos, dados, pide, ask }.
     Hacen falta tres falsas distintas entre sí y de la correcta: si no, se buscan otros datos. En el nivel 2,
     el del reto, la pregunta cabe en 120 caracteres, cada opción en 45 y el «porque» en 170. */
  function limpiaFalsas(lista) { return lista.filter(function (f) { return f && f.h !== undefined && f.h !== null; }); }
  function suficientes(q) {
    var vistas = {}, n = 0;
    vistas[F.juntar(q.ok)] = true;
    limpiaFalsas(q.falsas).forEach(function (f) {
      var h = F.juntar(f.h);
      if (!vistas[h]) { vistas[h] = true; n++; }
    });
    return n >= 3;
  }
  function cabeEnReto(q) {
    if (plano(q.en).trim().length > 120) return false;
    if (plano(q.ok).trim().length > 45) return false;
    if (limpiaFalsas(q.falsas).some(function (f) { return plano(f.h).trim().length > 45; })) return false;
    return plano((q.pasos || []).join(' ')).trim().length <= 170;
  }
  function arma(q, tema) {
    return F.armar(q.en, q.ok, limpiaFalsas(q.falsas), {
      ask: q.ask || 'Resuelve', tema: tema, pasos: q.pasos || [], texto: true,
      datos: Object.assign({}, q.datos, { dados: q.dados, pide: q.pide })
    });
  }
  function intenta(fns, tema, nivel) {
    var p = null, respaldo = null, q;
    for (var i = 0; i < 4000; i++) {
      q = azar(fns)();
      if (!q || !suficientes(q)) continue;
      if (nivel === 2 && !cabeEnReto(q)) continue;
      if (!repite(q)) { p = q; break; }
      respaldo = respaldo || q;
    }
    q = p || respaldo;
    return arma(q, tema);
  }
  function nivelValido(n) { return n === 2 || n === 3 ? n : 1; }

  /* ==================================================================
     gu-ley · F = G m₁m₂/r²
     ================================================================== */
  // Lo que se atrae, con masas (kg) y distancias entre centros (m) creíbles. con: la distancia se da; sinR: se da la
  // fuerza y se pide la distancia; sinM: se da una masa, la distancia y la fuerza, y se pide la otra masa.
  var COEF = [1, 1.2, 1.5, 2, 2.5, 3, 4, 4.5, 5, 6, 7.5, 8, 9];
  var COEF_R = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8];
  var PARES = [
    { con: 'Dos personas, de {m1} y {m2}, están a {r} de distancia.',
      sinR: 'Dos personas, de {m1} y {m2}, se atraen con {F}. ¿A qué distancia están?',
      sinM: 'Una persona de {m1} atrae con {F} a otra que está a {r}. ¿Qué masa tiene la otra?',
      m1: [40, 100], m2: [40, 100], r: [0.5, 5] },
    { con: 'Dos esferas de plomo, de {m1} y {m2}, tienen sus centros a {r}.',
      sinR: 'Dos esferas de plomo, de {m1} y {m2}, se atraen con {F}. ¿A qué distancia están sus centros?',
      sinM: 'Una esfera de plomo de {m1} atrae con {F} a otra que tiene su centro a {r}. ¿Qué masa tiene la otra?',
      m1: [1, 300], m2: [0.5, 300], r: [0.1, 2], rho: [11340, 11340] },
    { con: 'Dos camiones, de {m1} y {m2}, tienen sus centros a {r}.',
      sinR: 'Dos camiones, de {m1} y {m2}, se atraen con {F}. ¿A qué distancia están sus centros?',
      sinM: 'Un camión de {m1} atrae con {F} a otro que tiene su centro a {r}. ¿Qué masa tiene el otro?',
      m1: [8000, 40000], m2: [8000, 40000], r: [5, 80] },
    { con: 'Dos barcos, de {m1} y {m2}, tienen sus centros a {r}.',
      sinR: 'Dos barcos, de {m1} y {m2}, se atraen con {F}. ¿A qué distancia están sus centros?',
      sinM: 'Un barco de {m1} atrae con {F} a otro que tiene su centro a {r}. ¿Qué masa tiene el otro?',
      m1: [1e7, 1e8], m2: [1e7, 1e8], r: [100, 3000] },
    { con: 'Dos asteroides, de {m1} y {m2}, tienen sus centros a {r}.',
      sinR: 'Dos asteroides, de {m1} y {m2}, se atraen con {F}. ¿A qué distancia están sus centros?',
      sinM: 'Un asteroide de {m1} atrae con {F} a otro que tiene su centro a {r}. ¿Qué masa tiene el otro?',
      m1: [1e12, 1e16], m2: [1e12, 1e16], r: [1e4, 1e7], km: true, rho: [5000, 5000] },
    { con: 'Una nave de {m1} está a {r} del centro de un asteroide de {m2}.',
      sinR: 'Una nave de {m1} y un asteroide de {m2} se atraen con {F}. ¿A qué distancia del centro del asteroide está la nave?',
      sinM: 'Un asteroide atrae con {F} a una nave de {m1} que está a {r} de su centro. ¿Qué masa tiene el asteroide?',
      m1: [1000, 50000], m2: [1e12, 1e15], r: [1000, 1e5], km: true, rho: [0, 5000] },
    { con: 'Un satélite de {m1} está a {r} del centro de un planeta de {m2}.',
      sinR: 'Un satélite de {m1} y un planeta de {m2} se atraen con {F}. ¿A qué distancia del centro del planeta está el satélite?',
      sinM: 'Un planeta atrae con {F} a un satélite de {m1} que está a {r} de su centro. ¿Qué masa tiene el planeta?',
      m1: [100, 10000], m2: [1e23, 1e26], r: [1e6, 1e8], km: true, rho: [0, 10000] },
    { con: 'Un planeta de {m1} y su luna, de {m2}, tienen sus centros a {r}.',
      sinR: 'Un planeta de {m1} y su luna, de {m2}, se atraen con {F}. ¿A qué distancia están sus centros?',
      sinM: 'Un planeta atrae con {F} a su luna, de {m1}, que está a {r} de su centro. ¿Qué masa tiene el planeta?',
      m1: [1e23, 1e26], m2: [1e20, 1e23], r: [1e8, 3e9], km: true, rho: [10000, 5000] }
  ];
  PARES.forEach(function (w) {
    w.M1 = enRango(w.m1, COEF); w.M2 = enRango(w.m2, COEF); w.R = enRango(w.r, COEF_R);
  });
  var PREGUNTA_F = ['¿Con qué fuerza se atraen?', '¿Cuánto vale la fuerza de gravedad entre ellos?'];
  // Nada se encima: los centros quedan más lejos que la suma de los radios. Para las esferas de plomo, su radio de
  // verdad (11,340 kg/m³); para un asteroide, un planeta o una luna, el radio más chico que podría tener (con la
  // densidad más alta creíble: 5,000 y 10,000 kg/m³). Una persona, un camión, un barco, una nave o un satélite no
  // son esferas: sus distancias ya van holgadas.
  function radioMin(m, rho) { return rho ? Math.cbrt(3 * m / (4 * Math.PI * rho)) : 0; }
  function cabe(w, m1, m2, r) { return !w.rho || r >= 1.2 * (radioMin(m1, w.rho[0]) + radioMin(m2, w.rho[1])); }

  // Lo que multiplica a 6.67, de cabeza: 1, o un múltiplo de 1.5 (6.67 × 1.5 ≈ 10, × 3 ≈ 20, × 4.5 ≈ 30, × 6 ≈ 40,
  // × 7.5 ≈ 50, × 9 ≈ 60), por una potencia de 10.
  var AMIGABLES = [1, 1.5, 3, 4.5, 6, 7.5, 9];
  function conG(q) { return AMIGABLES.indexOf(partes(q).c) >= 0 ? redondo(6.67e-11 * q) : null; }
  // Las dos masas en la huella, sin importar el orden en que se dicen: m1, la menor.
  function masas(a, b) { return { m1: Math.min(a, b), m2: Math.max(a, b) }; }
  // La fuerza de la ley, de cabeza: { x, aprox } o null.
  function ley(m1, m2, r) { return conG(m1 * m2 / (r * r)); }
  function falsaN(v, u, err) { var w = redondo(v); return w ? { h: cant(w, u), err: err } : null; }
  // Una falsa que también multiplica a G: sale sólo si se hace de cabeza (q es lo que multiplica a 6.67 × 10⁻¹¹).
  function falsaG(q, u, err) { var w = conG(q); return w ? { h: cant(w, u), err: err } : null; }
  // El paso de la cuenta: 6.67 × 10⁻¹¹ × (c × 10^e); 6.67 × c ≈ n, así que F ≈ …
  function pasoG(q, v, letra, u) {
    var pq = partes(q), igual = v.aprox ? ' ≈ ' : ' = ';
    var t = letra + ' = ' + GT + ' × ' + sci(q);
    if (pq.c !== 1) {
      var prod = redondo(6.67 * pq.c);
      t += '; 6.67 × ' + fmt(pq.c) + (prod && prod.aprox ? ' ≈ ' : ' = ') + fmt(prod ? prod.x : 6.67 * pq.c) + ', así que ' + letra;
    }
    return t + igual + b(con(v.x, u)) + '.';
  }
  // El cuadrado de una distancia con exponente par: 25 × 10⁶, para sacarle la raíz de cabeza.
  function cuadradoPar(r) {
    var p = partes(r), c2 = limpia(p.c * p.c);
    return fmt(c2) + NB + '×' + NB + pot(2 * p.e);
  }

  // 2 y 3 · La fuerza, directa (km: la distancia se da en km).
  function lDirecta(km) {
    return function () {
      var w = azar(km ? PARES.filter(function (x) { return x.km; }) : PARES);
      var m1 = azar(w.M1), m2 = azar(w.M2), r = azar(w.R);
      if ((km && r < 1000) || !cabe(w, m1, m2, r)) return null;
      var v = ley(m1, m2, r); if (!v) return null;
      var q = m1 * m2 / (r * r), pr = partes(r);
      var rTxt = km ? con(r / 1000, 'km') : con(r, 'm');
      var en = plantilla(w.con, { m1: con(m1, 'kg'), m2: con(m2, 'kg'), r: rTxt }) + ' ' + azar(PREGUNTA_F);
      var pasos = [];
      if (km) pasos.push('r = ' + rTxt + ' = ' + con(r, 'm') + '.');
      pasos.push(M1 + M2 + ' = ' + sci(m1 * m2) + ' y r² = ' + sci(r * r) + '.');
      pasos.push(pasoG(q, v, 'F', 'N'));
      return {
        en: en, ok: cant(v, 'N'), falsas: [
          falsaG(m1 * m2 / r, 'N', 'Faltó elevar r al cuadrado: F = G' + M1 + M2 + '/r².'),
          falsaG(q * 1e22, 'N', 'G es 6.67 × ' + pot(-11) + ': su exponente es negativo.'),
          pr.e !== 0 ? falsaG(q * Math.pow(10, pr.e), 'N', 'Al elevar al cuadrado, el exponente se duplica: (' + pot(pr.e) + ')² = ' + pot(2 * pr.e) + '.') : null,
          falsaN(q, 'N', 'Faltó multiplicar por G = 6.67 × ' + pot(-11) + '.'),
          falsaG(m1 * m2 * r * r, 'N', 'r² divide: va abajo, no arriba.'),
          pr.c !== 1 ? falsaG(m1 * m2 / (pr.c * Math.pow(10, 2 * pr.e)), 'N', 'Faltó elevar al cuadrado el ' + fmt(pr.c) + ': r² = ' + sci(r * r) + '.') : null,
          km ? falsaG(q * 1e6, 'N', 'Faltó pasar los km a m: ' + rTxt + ' = ' + con(r, 'm') + '.') : null
        ],
        pasos: pasos, ask: 'Calcula la fuerza',
        datos: { tipo: 'F', m1: m1, m2: m2, r: r, resp: v.x, aprox: v.aprox }, dados: Object.assign(masas(m1, m2), { r: r }), pide: { F: v.x }
      };
    };
  }

  // 3 · Despeja r: r² = Gm₁m₂/F. La fuerza se da exacta: 6.67 × 10^k.
  function lDespejaR() {
    var w = azar(PARES), m1 = azar(w.M1), m2 = azar(w.M2), r = azar(w.R);
    var q = m1 * m2 / (r * r), pq = partes(q);
    if (pq.c !== 1 || !cabe(w, m1, m2, r)) return null;
    var Fv = limpia(6.67 * Math.pow(10, pq.e - 11)), r2 = limpia(r * r), pr = partes(r);
    var en = plantilla(w.sinR, { m1: con(m1, 'kg'), m2: con(m2, 'kg'), F: con(Fv, 'N') });
    return {
      en: en, ok: con(r, 'm'), falsas: [
        falsaN(r2, 'm', 'Faltó sacar la raíz: ése es r².'),
        pr.c !== 1 ? falsaN(pr.c * Math.pow(10, 2 * pr.e), 'm', 'Faltó sacarle la raíz a la potencia: √' + pot(2 * pr.e) + ' = ' + pot(pr.e) + '.') : null,
        falsaN(r2 / 2, 'm', 'La raíz no es dividir entre 2: √' + cuadradoPar(r) + ' = ' + sci(r) + '.'),
        falsaN(1 / r, 'm', 'Volteaste la fracción: r² = G' + M1 + M2 + '/F, no F/(G' + M1 + M2 + ').'),
        falsaN(r * 10, 'm', 'Al sacar la raíz, el exponente se divide entre 2: √' + pot(2 * pr.e) + ' = ' + pot(pr.e) + '.')
      ],
      pasos: ['Despeja: r² = ' + fr('G' + M1 + M2, 'F') + '.',
        'G' + M1 + M2 + ' = ' + GT + ' × ' + sci(m1 * m2) + ' = ' + sci(6.67e-11 * m1 * m2) + '.',
        'r² = ' + fr(sci(6.67e-11 * m1 * m2), sci(Fv)) + ' = ' + cuadradoPar(r) + ', así que r = ' + b(con(r, 'm')) + '.'],
      ask: 'Calcula la distancia',
      datos: { tipo: 'r', m1: m1, m2: m2, F: Fv, resp: r }, dados: Object.assign(masas(m1, m2), { F: Fv }), pide: { r: r }
    };
  }

  // 3 · Despeja la otra masa (o la de un planeta): m₂ = Fr²/(Gm₁). La fuerza se da exacta: 6.67 × 10^k.
  function lDespejaM() {
    var w = azar(PARES), m1 = azar(w.M1), m2 = azar(w.M2), r = azar(w.R);
    var q = m1 * m2 / (r * r), pq = partes(q);
    if (pq.c !== 1 || !cabe(w, m1, m2, r)) return null;
    var Fv = limpia(6.67 * Math.pow(10, pq.e - 11));
    var en = plantilla(w.sinM, { m1: con(m1, 'kg'), F: con(Fv, 'N'), r: con(r, 'm') });
    var esPlaneta = /planeta|asteroide/.test(w.sinM.split('?')[0].split('. ').pop());
    return {
      en: en, ok: con(m2, 'kg'), falsas: [
        falsaN(m2 / r, 'kg', 'Faltó elevar r al cuadrado: ' + M2 + ' = ' + fr('Fr²', 'G' + M1) + '.'),
        falsaN(m2 * m1, 'kg', 'Faltó dividir entre la masa que ya conoces, ' + con(m1, 'kg') + '.'),
        falsaN(m2 / Math.pow(r, 4), 'kg', 'r² va arriba: ' + M2 + ' = ' + fr('Fr²', 'G' + M1) + '.'),
        falsaN(m2 * 1e22, 'kg', 'G es 6.67 × ' + pot(-11) + ': al dividir entre ella, el exponente cambia de signo.'),
        falsaN(m2 / 100, 'kg', 'Revisa los exponentes: ' + fr(sci(Fv) + ' × ' + sci(r * r), GT + ' × ' + sci(m1)) + '.')
      ],
      pasos: ['Despeja: ' + M2 + ' = ' + fr('Fr²', 'G' + M1) + '.',
        'Fr² = ' + sci(Fv) + ' × ' + sci(r * r) + ' = ' + sci(Fv * r * r) + '; G' + M1 + ' = ' + sci(6.67e-11 * m1) + '.',
        M2 + ' = ' + fr(sci(Fv * r * r), sci(6.67e-11 * m1)) + ' = ' + b(con(m2, 'kg')) + '.'],
      ask: 'Calcula la masa',
      datos: { tipo: 'm2', m1: m1, F: Fv, r: r, resp: m2, planeta: esPlaneta },
      dados: esPlaneta ? { F: Fv, m1: m1, r: r } : Object.assign(m1 < m2 ? { m1: m1 } : { m2: m1 }, { F: Fv, r: r }),
      pide: esPlaneta ? { M: m2 } : (m1 < m2 ? { m2: m2 } : { m1: m2 })
    };
  }

  // 1 y 2 · Proporciones. [cómo se dice, por cuánto se multiplica la fuerza, falsas [factor, por qué], nivel,
  // papeles { ka, kb, kr }].
  var CAMBIOS = [
    ['la distancia entre ellos se duplica', 1 / 4, [[1 / 2, 'La distancia va al cuadrado: al doble, la cuarta parte, no la mitad.'],
      [4, 'Al alejarlos, la fuerza baja, no sube.'], [2, 'Al alejarlos, la fuerza baja; y la distancia va al cuadrado.']], 1, { kr: 2 }],
    ['la distancia entre ellos se triplica', 1 / 9, [[1 / 3, 'La distancia va al cuadrado: al triple, la novena parte.'],
      [9, 'Al alejarlos, la fuerza baja, no sube.'], [1 / 6, 'Al cuadrado es 3 × 3 = 9, no 3 × 2 = 6.']], 1, { kr: 3 }],
    ['la distancia entre ellos se cuadruplica', 1 / 16, [[1 / 4, 'La distancia va al cuadrado: 4² = 16.'],
      [16, 'Al alejarlos, la fuerza baja, no sube.'], [1 / 8, 'Al cuadrado es 4 × 4 = 16, no 4 × 2 = 8.']], 1, { kr: 4 }],
    ['la distancia entre ellos se reduce a la mitad', 4, [[2, 'La distancia va al cuadrado: a la mitad, 2² = 4 veces la fuerza.'],
      [1 / 4, 'Al acercarlos, la fuerza sube, no baja.'], [1 / 2, 'Al acercarlos, la fuerza sube; y la distancia va al cuadrado.']], 1, { kr: 0.5 }],
    ['la distancia entre ellos se reduce a la tercera parte', 9, [[3, 'La distancia va al cuadrado: a la tercera parte, 3² = 9 veces la fuerza.'],
      [1 / 9, 'Al acercarlos, la fuerza sube, no baja.'], [6, 'Al cuadrado es 3 × 3 = 9, no 3 × 2 = 6.']], 1, { kr: 1 / 3 }],
    ['una de las masas se duplica', 2, [[4, 'Las masas no van al cuadrado: al doble de masa, el doble de fuerza.'],
      [1 / 2, 'Con más masa, la fuerza sube, no baja.'], [1, 'Sí cambia: la fuerza es proporcional a cada masa.']], 1, { ka: 2 }],
    ['una de las masas se triplica', 3, [[9, 'Las masas no van al cuadrado: al triple de masa, el triple de fuerza.'],
      [1 / 3, 'Con más masa, la fuerza sube, no baja.'], [1, 'Sí cambia: la fuerza es proporcional a cada masa.']], 1, { ka: 3 }],
    ['las dos masas se duplican', 4, [[2, 'Cambian las dos masas: 2 × 2 = 4.'],
      [16, 'Las masas no van al cuadrado: 2 × 2 = 4.'], [1 / 4, 'Con más masa, la fuerza sube, no baja.']], 1, { ka: 2, kb: 2 }],
    ['una de las masas se reduce a la mitad', 1 / 2, [[1 / 4, 'Las masas no van al cuadrado: a la mitad de masa, la mitad de fuerza.'],
      [2, 'Con menos masa, la fuerza baja, no sube.'], [1, 'Sí cambia: la fuerza es proporcional a cada masa.']], 1, { ka: 0.5 }],
    ['una masa se duplica y la distancia también', 1 / 2, [[1, 'La distancia va al cuadrado: 2 ÷ 2² = 1/2, no 2 ÷ 2.'],
      [8, 'Al alejarlos, la fuerza baja: la distancia divide.'], [1 / 4, 'Faltó la masa: al doble, el doble de fuerza.']], 2, { ka: 2, kr: 2 }],
    ['una masa se triplica y la distancia se duplica', 3 / 4, [[3 / 2, 'La distancia va al cuadrado: 3 ÷ 2² = 3/4.'],
      [12, 'Al alejarlos, la fuerza baja: la distancia divide.'], [1 / 4, 'Faltó la masa: al triple, el triple de fuerza.']], 2, { ka: 3, kr: 2 }],
    ['las dos masas se duplican y la distancia también', 1, [[2, 'La distancia va al cuadrado: 4 ÷ 2² = 1.'],
      [16, 'Al alejarlos, la fuerza baja: la distancia divide.'], [1 / 4, 'Faltaron las masas: 2 × 2 = 4 veces.']], 2, { ka: 2, kb: 2, kr: 2 }],
    ['una masa se cuadruplica y la distancia se duplica', 1, [[2, 'La distancia va al cuadrado: 4 ÷ 2² = 1.'],
      [16, 'Al alejarlos, la fuerza baja: la distancia divide.'], [1 / 4, 'Faltó la masa: 4 veces la masa, 4 veces la fuerza.']], 2, { ka: 4, kr: 2 }],
    ['una masa se reduce a la mitad y la distancia también', 2, [[1, 'La distancia va al cuadrado: (1/2) ÷ (1/2)² = 2.'],
      [1 / 8, 'Al acercarlos, la fuerza sube: la distancia divide.'], [4, 'Faltó la masa: a la mitad, la mitad de fuerza.']], 2, { ka: 0.5, kr: 0.5 }],
    ['una masa se multiplica por 9 y la distancia se triplica', 1, [[3, 'La distancia va al cuadrado: 9 ÷ 3² = 1.'],
      [81, 'Al alejarlos, la fuerza baja: la distancia divide.'], [1 / 9, 'Faltó la masa: 9 veces la masa, 9 veces la fuerza.']], 2, { ka: 9, kr: 3 }],
    ['las dos masas se triplican y la distancia se duplica', 9 / 4, [[9 / 2, 'La distancia va al cuadrado: 9 ÷ 2² = 9/4.'],
      [36, 'Al alejarlos, la fuerza baja: la distancia divide.'], [1 / 4, 'Faltaron las masas: 3 × 3 = 9 veces.']], 2, { ka: 3, kb: 3, kr: 2 }],
    ['una masa se duplica y la distancia se triplica', 2 / 9, [[2 / 3, 'La distancia va al cuadrado: 2 ÷ 3² = 2/9.'],
      [18, 'Al alejarlos, la fuerza baja: la distancia divide.'], [1 / 9, 'Faltó la masa: al doble, el doble de fuerza.']], 2, { ka: 2, kr: 3 }],
    ['las dos masas se reducen a la mitad', 1 / 4, [[1 / 2, 'Cambian las dos masas: (1/2) × (1/2) = 1/4.'],
      [1 / 16, 'Las masas no van al cuadrado: (1/2) × (1/2) = 1/4.'], [4, 'Con menos masa, la fuerza baja, no sube.']], 2, { ka: 0.5, kb: 0.5 }]
  ];
  var FUERZAS = [12, 16, 18, 20, 24, 27, 32, 36, 40, 45, 48, 54, 60, 64, 72, 80, 81, 90, 96, 100, 108, 120, 144, 150, 160,
    180, 200, 225, 240, 288, 300, 320, 360, 400, 450, 480, 500, 540, 600, 640, 720, 800, 900, 960, 1000, 1200, 1440,
    1600, 1800, 2000, 2400, 2700, 3600];
  // Fuerzas en notación científica: chicas (esferas, personas) o enormes (un planeta y su luna).
  var COEF_F = [1.2, 1.6, 2, 2.4, 3.2, 3.6, 4, 4.8, 6, 7.2, 8, 9];
  var CHICAS = enRango([1e-11, 1e-6], COEF_F), ENORMES = enRango([1e18, 1e22], COEF_F);
  var QUIENES = ['Dos cuerpos', 'Dos asteroides', 'Una nave y un asteroide'];
  function fraccionTxt(k) {
    if (Math.abs(k - Math.round(k)) < 1e-9) return fmt(k);
    var d = [2, 3, 4, 8, 9, 16, 27, 64].filter(function (x) { return Math.abs(k * x - Math.round(k * x)) < 1e-9; })[0];
    return d ? fmt(Math.round(k * d)) + '/' + d : fmt(k);
  }
  function lProporcion(nivel) {
    return function () {
      var c = azar(CAMBIOS.filter(function (x) { return x[3] === nivel; }));
      var sciF = nivel === 2 && Math.random() < 0.5;
      var F0 = sciF ? azar(Math.random() < 0.5 ? CHICAS : ENORMES) : azar(FUERZAS);
      var quien = sciF ? (F0 < 1 ? azar(['Dos esferas', 'Dos personas']) : 'Un planeta y su luna') : azar(QUIENES);
      var Fn = limpia(F0 * c[1]);
      var bien = sciF ? escribible(Fn) : limpio(Fn, 1e6);
      if (!bien) return null;
      var cn = sciF ? con : conP;
      var en = quien + ' se atraen con ' + cn(F0, 'N') + '. Si ' + c[0] + ', ¿con qué fuerza se atraen?';
      var falsas = c[2].map(function (e) {
        var x = limpia(F0 * e[0]);
        return falsa(sciF ? escribible(x) : limpio(x, 1e7), cn(x, 'N'), e[1]);
      });
      var p = c[4], dados = { F0: F0, ka: p.ka, kb: p.kb, kr: p.kr };
      return {
        en: en, ok: cn(Fn, 'N'), falsas: falsas,
        pasos: [cap(c[0]) + ': la fuerza se multiplica por ' + fraccionTxt(c[1]) + '.',
          'F = ' + (sciF ? num(F0) : numP(F0)) + ' × ' + fraccionTxt(c[1]) + ' = ' + b(cn(Fn, 'N')) + '.'],
        ask: 'Usa las proporciones',
        datos: { tipo: 'prop', F0: F0, ka: p.ka || 1, kb: p.kb || 1, kr: p.kr || 1, resp: Fn }, dados: dados, pide: { F: Fn, kF: c[1] }
      };
    };
  }

  // 2 · ¿A qué distancia la fuerza baja (o sube) k veces? La distancia cambia √k veces.
  var VECES_F = [[4, 'con la cuarta parte de esa fuerza', 2], [9, 'con la novena parte de esa fuerza', 3],
    [16, 'con 16 veces menos fuerza', 4], [25, 'con 25 veces menos fuerza', 5],
    [1 / 4, 'con 4 veces más fuerza', 1 / 2], [1 / 9, 'con 9 veces más fuerza', 1 / 3]];
  var DISTANCIAS = [
    { quien: 'Dos esferas', r: [0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5, 2, 3], u: 'm' },
    { quien: 'Dos barcos', r: [60, 90, 100, 120, 150, 200, 240, 300, 400, 450, 500, 600, 900, 1200], u: 'm' },
    { quien: 'Dos asteroides', r: [3, 6, 9, 10, 12, 15, 20, 30, 40, 50, 60, 90, 120, 150, 300], u: 'km' },
    { quien: 'Una nave y un asteroide', r: [1.5, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 20], u: 'km' }
  ];
  function lDistancia() {
    var w = azar(DISTANCIAS), r0 = azar(w.r), k = azar(VECES_F), kr = k[2], r = limpia(r0 * kr);
    if (!limpio(r, 1e5) || r < 0.05) return null;
    var menos = k[0] > 1;
    var en = w.quien + ' a ' + conP(r0, w.u) + ' de distancia se atraen con cierta fuerza. ¿A qué distancia se atraen ' + k[1] + '?';
    var veces = menos ? k[0] : 1 / k[0], raiz = Math.sqrt(veces);
    var lineal = limpia(menos ? r0 * veces : r0 / veces), reves = limpia(menos ? r0 / raiz : r0 * raiz);
    var revesLineal = limpia(menos ? r0 / veces : r0 * veces);
    return {
      en: en, ok: conP(r, w.u), falsas: [
        falsa(limpio(lineal, 1e7) && lineal >= 0.01, conP(lineal, w.u), 'La fuerza va con el cuadrado de la distancia: para ' + fmt(veces) + ' veces ' + (menos ? 'menos' : 'más') + ' fuerza, la distancia cambia √' + fmt(veces) + ' = ' + fmt(raiz) + ' veces.'),
        falsa(limpio(reves, 1e7) && reves >= 0.01, conP(reves, w.u), menos ? 'Para que la fuerza baje, hay que alejarlos, no acercarlos.' : 'Para que la fuerza suba, hay que acercarlos, no alejarlos.'),
        falsa(limpio(revesLineal, 1e7) && revesLineal >= 0.01, conP(revesLineal, w.u), 'Al revés y sin la raíz: la distancia cambia √' + fmt(veces) + ' = ' + fmt(raiz) + ' veces.'),
        falsa(limpio(r0 * veces * veces, 1e7), conP(limpia(r0 * veces * veces), w.u), 'La distancia cambia √' + fmt(veces) + ' veces, no ' + fmt(veces) + '².')
      ],
      pasos: [fmt(veces) + ' veces ' + (menos ? 'menos' : 'más') + ' fuerza: r² cambia ' + fmt(veces) + ' veces y r, √' + fmt(veces) + ' = ' + fmt(raiz) + ' veces.',
        'r = ' + fmt(r0) + (menos ? ' × ' : ' ÷ ') + fmt(raiz) + ' = ' + b(conP(r, w.u)) + '.'],
      ask: 'Calcula la distancia',
      datos: { tipo: 'dist', r0: r0, kF: 1 / k[0], resp: r }, dados: { kF: limpia(1 / k[0]), r0: w.u === 'km' ? r0 * 1000 : r0 },
      pide: { r: w.u === 'km' ? r * 1000 : r }
    };
  }

  function genLey(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([lProporcion(1)], 'La ley de la gravitación', 1);
    if (nivel === 2) return intenta([lDirecta(false), lDirecta(false), lProporcion(2), lDistancia], 'La ley de la gravitación', 2);
    return intenta([lDespejaR, lDespejaR, lDespejaM, lDirecta(true)], 'La ley de la gravitación', 3);
  }

  /* ==================================================================
     gu-peso · P = mg, g = GM/R²
     ================================================================== */
  var OBJETOS = [
    { dice: 'una mochila', m: [2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 7.5, 8, 9, 10, 12, 15], luna: true },
    { dice: 'un perro', m: [4, 5, 6, 8, 9, 10, 12, 14, 15, 18, 20, 22, 25, 28, 30, 32, 35, 40, 45] },
    { dice: 'una persona', m: [40, 42, 45, 48, 50, 52, 55, 58, 60, 62, 65, 68, 70, 72, 75, 78, 80, 85, 90, 95], luna: true },
    { dice: 'una bicicleta', m: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20] },
    { dice: 'un costal de cemento', m: [25, 50] },
    { dice: 'una moto', m: [90, 100, 110, 120, 130, 140, 150, 160, 180, 200, 220, 250] },
    { dice: 'un coche', m: [800, 850, 900, 950, 1000, 1100, 1200, 1250, 1300, 1400, 1500, 1600, 1800, 2000] },
    { dice: 'un caballo', m: [300, 320, 350, 380, 400, 420, 450, 480, 500, 550, 600] },
    { dice: 'un astronauta con su traje', m: [100, 110, 120, 125, 130, 140, 150, 160, 175, 180], luna: true },
    { dice: 'un robot explorador', m: [15, 20, 25, 40, 50, 180, 200, 400, 900, 1000], luna: true },
    { dice: 'una roca', m: [0.5, 1, 1.5, 2, 2.5, 4, 5, 10, 20], luna: true }
  ];
  var SATELITES = [
    { dice: 'un satélite', m: [90, 100, 144, 160, 180, 200, 225, 250, 360, 400, 450, 500, 640, 720, 800, 900, 1000, 1200,
      1250, 1440, 1600, 1800, 2000, 2500] },
    { dice: 'una nave', m: [180, 360, 400, 450, 500, 720, 800, 900, 1000, 1600, 1800, 2000, 2500, 3600, 4500] }
  ];
  var LUNA = ', donde g = 1.6' + NB + 'm/s²';
  var G_LUNA = 1.6;
  function veces(k) {
    if (k === 2) return 'el doble de';
    if (k === 3) return 'el triple de';
    if (k === 0.5) return 'la mitad de';
    return fmt(k) + ' veces';
  }
  function masaTxt(kM) { return kM === 1 ? 'la misma masa que la Tierra' : veces(kM) + ' la masa de la Tierra'; }
  function radioTxt(kR) { return kR === 1 ? 'el mismo radio' : veces(kR) + ' su radio'; }
  var KM = [0.5, 1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 16, 18, 20, 25, 27, 32, 36, 50, 64, 100];
  var KR = [0.5, 1, 2, 3, 4, 5, 6, 10];
  function gPlaneta(kM, kR) { return limpia(10 * kM / (kR * kR)); }
  // Un planeta creíble, como en el nivel 3: su densidad (la de la Tierra, unos 5,500 kg/m³, por kM/kR³), entre
  // 600 y 12,000 kg/m³. Así no sale, por ejemplo, uno con 25 veces la masa de la Tierra y 10 veces su radio
  // (≈ 140 kg/m³, cinco veces menos denso que Saturno).
  function creible(kM, kR) { var rho = 5500 * kM / (kR * kR * kR); return rho >= 600 && rho <= 12000; }

  // 1 · P = mg en la Tierra.
  function pTierra() {
    var o = azar(OBJETOS), m = azar(o.m), P = limpia(10 * m);
    return {
      en: cap(o.dice) + ' tiene una masa de ' + conP(m, 'kg') + '. ¿Cuánto pesa en la Tierra?', ok: conP(P, 'N'), falsas: [
        falsa(true, conP(m, 'N'), 'Faltó multiplicar por g = 10' + NB + 'm/s².'),
        falsa(true, conP(P, 'kg'), 'El peso es una fuerza: va en newtons, no en kilogramos.'),
        falsa(limpio(m / 10), conP(limpia(m / 10), 'N'), 'P = mg multiplica: no se divide entre g.'),
        falsa(limpio(100 * m), conP(limpia(100 * m), 'N'), 'Revisa los ceros: ' + fmt(m) + ' × 10 = ' + fmt(P) + '.')
      ],
      pasos: ['P = mg = ' + fmt(m) + ' × 10 = ' + b(conP(P, 'N')) + '.'], ask: 'Calcula el peso',
      datos: { tipo: 'P=mg', m: m, g: 10, resp: P }, dados: { m: m }, pide: { P: P }
    };
  }
  // 1 · m = P/g en la Tierra.
  function pMasa() {
    var o = azar(OBJETOS), m = azar(o.m), P = limpia(10 * m);
    return {
      en: 'En la Tierra, ' + o.dice + ' pesa ' + conP(P, 'N') + '. ¿Cuál es su masa?', ok: conP(m, 'kg'), falsas: [
        falsa(limpio(10 * P, 1e7), conP(limpia(10 * P), 'kg'), 'Multiplicaste por g: la masa es m = P/g, se divide.'),
        falsa(true, conP(P, 'kg'), 'El peso y la masa no son lo mismo: m = P/g.'),
        falsa(true, conP(m, 'N'), 'La masa va en kilogramos, no en newtons.'),
        falsa(limpio(m / 10), conP(limpia(m / 10), 'kg'), 'Revisa los ceros: ' + fmt(P) + ' ÷ 10 = ' + fmt(m) + '.')
      ],
      pasos: ['m = ' + fr('P', 'g') + ' = ' + fr(fmt(P), '10') + ' = ' + b(conP(m, 'kg')) + '.'], ask: 'Calcula la masa',
      datos: { tipo: 'm=P/g', P: P, g: 10, resp: m }, dados: { P: P }, pide: { m: m }
    };
  }
  // 1 · El peso en la Luna.
  function pLuna() {
    var o = azar(OBJETOS.filter(function (x) { return x.luna; })), m = azar(o.m), P = limpia(G_LUNA * m);
    if (!limpio(P)) return null;
    return {
      en: cap(o.dice) + ' de ' + conP(m, 'kg') + ' va a la Luna' + LUNA + '. ¿Cuánto pesa allá?', ok: conP(P, 'N'), falsas: [
        falsa(true, conP(limpia(10 * m), 'N'), 'Ése es su peso en la Tierra: en la Luna, g = 1.6' + NB + 'm/s².'),
        falsa(true, conP(m, 'N'), 'Faltó multiplicar por g = 1.6' + NB + 'm/s².'),
        falsa(limpio(m / G_LUNA), conP(limpia(m / G_LUNA), 'N'), 'P = mg multiplica: no se divide entre g.'),
        falsa(true, conP(P, 'kg'), 'El peso es una fuerza: va en newtons, no en kilogramos.')
      ],
      pasos: ['La masa no cambia: ' + conP(m, 'kg') + '. P = mg = ' + fmt(m) + ' × 1.6 = ' + b(conP(P, 'N')) + '.'], ask: 'Calcula el peso',
      datos: { tipo: 'P=mg', m: m, g: G_LUNA, resp: P }, dados: { g: G_LUNA, m: m }, pide: { P: P }
    };
  }
  // 1 · La masa no cambia en la Luna.
  function pMasaLuna() {
    var o = azar(OBJETOS.filter(function (x) { return x.luna; })), m = azar(o.m);
    return {
      en: cap(o.dice) + ' tiene una masa de ' + conP(m, 'kg') + ' en la Tierra. ¿Cuál es su masa en la Luna?', ok: conP(m, 'kg'), falsas: [
        falsa(limpio(m / 6), conP(limpia(m / 6), 'kg'), 'La masa no cambia: lo que baja, más o menos a la sexta parte, es el peso.'),
        falsa(limpio(G_LUNA * m), conP(limpia(G_LUNA * m), 'kg'), 'Multiplicaste por la g de la Luna: eso da su peso, en N, no su masa.'),
        falsa(true, conP(limpia(10 * m), 'N'), 'Ése es su peso en la Tierra; su masa es ' + conP(m, 'kg') + ' en todas partes.'),
        falsa(true, '0' + NB + 'kg', 'En la Luna sí hay gravedad, y la masa no desaparece: es la misma.')
      ],
      pasos: ['La masa es la cantidad de materia: no cambia de un lugar a otro. Sigue siendo ' + b(conP(m, 'kg')) + '.'],
      ask: 'Elige la correcta',
      datos: { tipo: 'masa', m: m, resp: m }, dados: { g: G_LUNA, m: m }, pide: {}
    };
  }
  // 2 · g en otro planeta, por proporciones.
  function pPlaneta() {
    var kM = azar(KM), kR = azar(KR);
    if ((kM === 1 && kR === 1) || !creible(kM, kR)) return null;
    var g = gPlaneta(kM, kR);
    if (!limpio(g) || g < 0.4 || g > 60) return null;
    var lin = limpia(10 * kM / kR), rev = limpia(10 * kR * kR / kM), mul = limpia(10 * kM * kR * kR), dos = limpia(10 * kM / (2 * kR));
    return {
      en: 'Un planeta tiene ' + masaTxt(kM) + ' y ' + radioTxt(kR) + '. ¿Cuánto vale g en su superficie?', ok: conP(g, 'm/s²'), falsas: [
        falsa(kR !== 1 && limpio(lin), conP(lin, 'm/s²'), 'El radio va al cuadrado: se divide entre ' + fmt(kR) + '² = ' + fmt(kR * kR) + '.'),
        falsa(limpio(rev), conP(rev, 'm/s²'), 'Al revés: la masa multiplica y el radio divide.'),
        falsa(kR !== 1 && limpio(mul, 1e5), conP(mul, 'm/s²'), 'El radio divide: con más radio, g baja.'),
        falsa(kR !== 1 && kR !== 2 && limpio(dos), conP(dos, 'm/s²'), 'Al cuadrado es ' + fmt(kR) + ' × ' + fmt(kR) + ', no ' + fmt(kR) + ' × 2.'),
        falsa(limpio(kM / (kR * kR)), conP(limpia(kM / (kR * kR)), 'm/s²'), 'Faltó multiplicar por la g de la Tierra, 10' + NB + 'm/s².')
      ],
      pasos: ['g = 10 × ' + fr(fmt(kM), fmt(kR) + '²') + ' = 10 × ' + fr(fmt(kM), fmt(kR * kR)) + ' = ' + b(conP(g, 'm/s²')) + '.'],
      ask: 'Calcula la gravedad',
      datos: { tipo: 'gProp', kM: kM, kR: kR, resp: g }, dados: { kM: kM, kR: kR }, pide: { g: g }
    };
  }
  // 2 · El peso en otro planeta.
  function pPesoPlaneta() {
    var o = azar(OBJETOS), m = azar(o.m), kM = azar(KM), kR = azar(KR);
    if ((kM === 1 && kR === 1) || !creible(kM, kR)) return null;
    var g = gPlaneta(kM, kR), P = limpia(m * g);
    if (!limpio(g) || g < 0.4 || g > 60 || !limpio(P, 1e6)) return null;
    var Pl = limpia(m * 10 * kM / kR), Pt = limpia(10 * m), Pr = limpia(m * 10 * kR * kR / kM);
    return {
      en: cap(o.dice) + ' de ' + conP(m, 'kg') + ' llega a un planeta con ' + masaTxt(kM) + ' y ' + radioTxt(kR) + '. ¿Cuánto pesa allá?',
      ok: conP(P, 'N'), falsas: [
        falsa(kR !== 1 && limpio(Pl, 1e7), conP(Pl, 'N'), 'El radio va al cuadrado: g = 10 × ' + fmt(kM) + '/' + fmt(kR * kR) + '.'),
        falsa(true, conP(Pt, 'N'), 'Ése es su peso en la Tierra: allá g cambia.'),
        falsa(limpio(Pr, 1e7), conP(Pr, 'N'), 'Al revés: la masa del planeta multiplica y el radio divide.'),
        falsa(true, conP(g, 'N'), 'Ésa es la g del planeta: falta multiplicar por la masa, ' + conP(m, 'kg') + '.')
      ],
      pasos: ['g = 10 × ' + fr(fmt(kM), fmt(kR) + '²') + ' = ' + conP(g, 'm/s²') + '.', 'P = mg = ' + fmt(m) + ' × ' + fmt(g) + ' = ' + b(conP(P, 'N')) + '.'],
      ask: 'Calcula el peso',
      datos: { tipo: 'PProp', m: m, kM: kM, kR: kR, resp: P }, dados: { kM: kM, kR: kR, m: m }, pide: { P: P }
    };
  }
  // 2 · El peso a d radios del centro de la Tierra.
  function pAltura() {
    var s = azar(SATELITES), m = azar(s.m), d = azar([2, 3, 4, 5, 10]), P = limpia(10 * m / (d * d));
    if (!limpio(P)) return null;
    var lin = limpia(10 * m / d), suelo = limpia(10 * m / ((d - 1) * (d - 1))), rev = limpia(10 * m * d * d);
    return {
      en: cap(s.dice) + ' de ' + conP(m, 'kg') + ' está a ' + fmt(d) + ' radios terrestres del centro de la Tierra. ¿Cuánto pesa ahí?',
      ok: conP(P, 'N'), falsas: [
        falsa(limpio(lin), conP(lin, 'N'), 'La distancia va al cuadrado: g baja ' + fmt(d) + '² = ' + fmt(d * d) + ' veces.'),
        falsa(true, conP(limpia(10 * m), 'N'), 'Ése es su peso en el suelo: lejos del centro, g baja.'),
        falsa(d > 2 && limpio(suelo), conP(suelo, 'N'), 'La distancia ya está medida desde el centro: son ' + fmt(d) + ' radios, no ' + fmt(d - 1) + '.'),
        falsa(limpio(rev, 1e8), conP(rev, 'N'), 'Lejos, g baja: la distancia divide.')
      ],
      pasos: ['A ' + fmt(d) + 'R del centro, g = ' + fr('10', fmt(d) + '²') + ' = ' + fr('10', fmt(d * d)) + '.',
        'P = ' + fmt(m) + ' × ' + fr('10', fmt(d * d)) + ' = ' + b(conP(P, 'N')) + '.'],
      ask: 'Calcula el peso',
      datos: { tipo: 'PAltura', m: m, d: d, resp: P }, dados: { d: d, m: m }, pide: { P: P }
    };
  }
  // 2 · De lo que pesa en la Tierra a lo que pesa en la Luna.
  function pTierraLuna() {
    var o = azar(OBJETOS.filter(function (x) { return x.luna; })), m = azar(o.m), Pt = limpia(10 * m), P = limpia(G_LUNA * m);
    if (!limpio(P)) return null;
    return {
      en: cap(o.dice) + ' pesa ' + conP(Pt, 'N') + ' en la Tierra. ¿Cuánto pesa en la Luna' + LUNA + '?', ok: conP(P, 'N'), falsas: [
        falsa(limpio(G_LUNA * Pt, 1e7), conP(limpia(G_LUNA * Pt), 'N'), 'Usaste el peso como si fuera la masa: primero, m = P/g = ' + conP(m, 'kg') + '.'),
        falsa(true, conP(Pt, 'N'), 'El peso sí cambia; la masa, no.'),
        falsa(true, conP(m, 'N'), 'Ésa es su masa, en kg: falta multiplicar por 1.6.'),
        falsa(limpio(Pt / G_LUNA), conP(limpia(Pt / G_LUNA), 'N'), 'P = mg multiplica: no se divide entre g.')
      ],
      pasos: ['m = ' + fr('P', 'g') + ' = ' + fr(fmt(Pt), '10') + ' = ' + conP(m, 'kg') + '.', 'En la Luna, P = ' + fmt(m) + ' × 1.6 = ' + b(conP(P, 'N')) + '.'],
      ask: 'Calcula el peso',
      datos: { tipo: 'TierraLuna', Pt: Pt, resp: P }, dados: { Pt: Pt, g: G_LUNA }, pide: { P: P, m: m }
    };
  }
  // 3 · g = GM/R², con notación científica.
  var MASAS_P = enRango([1e22, 2e27], COEF), RADIOS_P = enRango([1e6, 8e7], COEF_R);
  function pGdeMR() {
    var Mp = azar(MASAS_P), Rp = azar(RADIOS_P), enKm = Math.random() < 0.4;
    // Un planeta creíble: su densidad, entre la de Saturno (unos 700 kg/m³) y 12,000 kg/m³.
    var rho = Mp / (4 / 3 * Math.PI * Rp * Rp * Rp);
    if (rho < 600 || rho > 12000) return null;
    var v = conG(Mp / (Rp * Rp));
    if (!v || v.x < 0.5 || v.x > 40) return null;
    var q = Mp / (Rp * Rp), pr = partes(Rp);
    var rTxt = enKm ? con(Rp / 1000, 'km') : con(Rp, 'm');
    var pasos = [];
    if (enKm) pasos.push('R = ' + rTxt + ' = ' + con(Rp, 'm') + '.');
    pasos.push('g = G' + fr('M', 'R²') + ' = ' + GT + ' × ' + fr(sci(Mp), sci(Rp * Rp)) + '.');
    pasos.push(pasoG(q, v, 'g', 'm/s²'));
    return {
      en: 'Un planeta tiene una masa de ' + con(Mp, 'kg') + ' y un radio de ' + rTxt + '. ¿Cuánto vale g en su superficie?',
      ok: cant(v, 'm/s²'), falsas: [
        falsaG(Mp / Rp, 'm/s²', 'Faltó elevar R al cuadrado: g = GM/R².'),
        falsaN(q, 'm/s²', 'Faltó multiplicar por G = 6.67 × ' + pot(-11) + '.'),
        falsaG(q * 1e22, 'm/s²', 'G es 6.67 × ' + pot(-11) + ': su exponente es negativo.'),
        pr.e !== 0 ? falsaG(q * Math.pow(10, pr.e), 'm/s²', 'Al elevar al cuadrado, el exponente se duplica: (' + pot(pr.e) + ')² = ' + pot(2 * pr.e) + '.') : null,
        enKm ? falsaG(q * 1e6, 'm/s²', 'Faltó pasar los km a m: ' + rTxt + ' = ' + con(Rp, 'm') + '.') : null,
        pr.c !== 1 ? falsaG(Mp / (pr.c * Math.pow(10, 2 * pr.e)), 'm/s²', 'Faltó elevar al cuadrado el ' + fmt(pr.c) + ': R² = ' + sci(Rp * Rp) + '.') : null
      ],
      pasos: pasos, ask: 'Calcula la gravedad',
      datos: { tipo: 'gGM', M: Mp, R: Rp, resp: v.x, aprox: v.aprox }, dados: { M: Mp, R: Rp }, pide: { g: v.x }
    };
  }
  // 3 · ¿A qué altura pesa k² veces menos? A k radios del centro: (k − 1) radios sobre el suelo.
  var MENOS_P = [[2, 'la cuarta parte de lo que pesa'], [3, 'la novena parte de lo que pesa'], [4, '16 veces menos que'],
    [5, '25 veces menos que'], [10, '100 veces menos que']];
  function pAlturaFraccion() {
    var o = azar(SATELITES.concat(OBJETOS.filter(function (x) { return x.luna; }))), k = azar(MENOS_P), d = k[0];
    var h = (d - 1) * 6400;
    return {
      en: '¿A qué altura sobre el suelo pesa ' + o.dice + ' ' + k[1] + ' en la superficie? El radio de la Tierra es de 6,400' + NB + 'km.',
      ok: conP(h, 'km'), falsas: [
        falsa(true, conP(d * 6400, 'km'), 'Ésa es la distancia al centro: la altura se cuenta desde el suelo, un radio menos.'),
        falsa(true, conP((d * d - 1) * 6400, 'km'), 'El peso baja con el cuadrado: para ' + fmt(d * d) + ' veces menos, la distancia al centro crece √' + fmt(d * d) + ' = ' + fmt(d) + ' veces.'),
        falsa(true, conP(d * d * 6400, 'km'), 'La distancia al centro crece √' + fmt(d * d) + ' = ' + fmt(d) + ' veces, no ' + fmt(d * d) + '.'),
        falsa(d > 2, conP((d - 2) * 6400, 'km'), 'A ' + fmt(d) + ' radios del centro, la altura es ' + fmt(d - 1) + ' radios: se resta uno, no dos.')
      ],
      pasos: [fmt(d * d) + ' veces menos peso: la distancia al centro crece √' + fmt(d * d) + ' = ' + fmt(d) + ' veces, a ' + fmt(d) + 'R.',
        'La altura es ' + fmt(d) + 'R − R = ' + fmt(d - 1) + ' × 6,400 = ' + b(conP(h, 'km')) + '.'],
      ask: 'Calcula la altura',
      datos: { tipo: 'alturaFr', kP: d * d, resp: h }, dados: { kP: d * d }, pide: { d: d }
    };
  }
  // 3 · El peso a una altura dada en km.
  function pAlturaKm() {
    var s = azar(SATELITES), m = azar(s.m), d = azar([2, 3, 4, 5, 10]), h = (d - 1) * 6400, P = limpia(10 * m / (d * d));
    if (!limpio(P)) return null;
    var desdeSuelo = limpia(10 * m / ((d - 1) * (d - 1))), lin = limpia(10 * m / d);
    return {
      en: cap(s.dice) + ' de ' + conP(m, 'kg') + ' da vueltas a ' + conP(h, 'km') + ' de altura sobre el suelo. El radio de la Tierra es de 6,400' + NB + 'km. ¿Cuánto pesa ahí?',
      ok: conP(P, 'N'), falsas: [
        falsa(limpio(desdeSuelo), conP(desdeSuelo, 'N'), 'r se mide desde el centro: r = R + ' + conP(h, 'km') + ' = ' + fmt(d) + 'R, no ' + fmt(d - 1) + 'R.'),
        falsa(limpio(lin), conP(lin, 'N'), 'La distancia va al cuadrado: g baja ' + fmt(d) + '² = ' + fmt(d * d) + ' veces.'),
        falsa(true, conP(limpia(10 * m), 'N'), 'Ése es su peso en el suelo: allá arriba, g baja.'),
        falsa(limpio(10 * m / Math.pow(d + 1, 2)), conP(limpia(10 * m / Math.pow(d + 1, 2)), 'N'), 'A ' + conP(h, 'km') + ' de altura, r = ' + fmt(d) + 'R: se suma un solo radio.')
      ],
      pasos: ['r = 6,400 + ' + fmt(h) + ' = ' + conP(d * 6400, 'km') + ' = ' + fmt(d) + 'R; g = ' + fr('10', fmt(d * d)) + '.',
        'P = ' + fmt(m) + ' × ' + fr('10', fmt(d * d)) + ' = ' + b(conP(P, 'N')) + '.'],
      ask: 'Calcula el peso',
      datos: { tipo: 'PAltura', m: m, d: d, resp: P }, dados: { d: d, m: m }, pide: { P: P }
    };
  }
  // 3 · El peso en otro planeta, desde el peso en la Tierra.
  function pPlanetaDesdeP() {
    var Pt = azar([400, 450, 500, 540, 600, 640, 700, 720, 750, 800, 810, 900, 960, 1000]), kM = azar(KM), kR = azar(KR);
    if ((kM === 1 && kR === 1) || !creible(kM, kR)) return null;
    var P = limpia(Pt * kM / (kR * kR));
    if (!limpio(P, 1e5) || P < 20) return null;
    var lin = limpia(Pt * kM / kR), rev = limpia(Pt * kR * kR / kM), mas = limpia(10 * Pt * kM / (kR * kR));
    return {
      en: 'Una persona pesa ' + conP(Pt, 'N') + ' en la Tierra. ¿Cuánto pesaría en un planeta con ' + masaTxt(kM) + ' y ' + radioTxt(kR) + '?',
      ok: conP(P, 'N'), falsas: [
        falsa(kR !== 1 && limpio(lin, 1e6), conP(lin, 'N'), 'El radio va al cuadrado: el peso se divide entre ' + fmt(kR * kR) + '.'),
        falsa(limpio(rev, 1e6), conP(rev, 'N'), 'Al revés: la masa del planeta multiplica y el radio divide.'),
        falsa(true, conP(Pt, 'N'), 'Su masa no cambia, pero su peso sí: allá g es otra.'),
        falsa(limpio(mas, 1e6), conP(mas, 'N'), 'El peso ya trae la g de la Tierra: no se multiplica otra vez por 10.')
      ],
      pasos: ['El peso cambia como g: × ' + fr(fmt(kM), fmt(kR) + '²') + ' = × ' + fr(fmt(kM), fmt(kR * kR)) + '.',
        'P = ' + fmt(Pt) + ' × ' + fr(fmt(kM), fmt(kR * kR)) + ' = ' + b(conP(P, 'N')) + '.'],
      ask: 'Calcula el peso',
      datos: { tipo: 'PdesdeP', Pt: Pt, kM: kM, kR: kR, resp: P }, dados: { Pt: Pt, kM: kM, kR: kR }, pide: { P: P }
    };
  }

  function genPeso(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([pTierra, pMasa, pLuna, pLuna, pMasaLuna], 'El peso y la gravedad', 1);
    if (nivel === 2) return intenta([pPlaneta, pPlaneta, pPesoPlaneta, pAltura, pTierraLuna], 'El peso y la gravedad', 2);
    return intenta([pGdeMR, pGdeMR, pAlturaFraccion, pAlturaKm, pPlanetaDesdeP], 'El peso y la gravedad', 3);
  }

  /* ==================================================================
     gu-kepler · T² = r³ (r en UA, T en años); T² proporcional a r³
     ================================================================== */
  // Lo que da vueltas al Sol, a cualquiera de estas distancias (de 0.3 a 100 UA). No «una roca del cinturón de
  // asteroides»: el cinturón está a unas 2 a 3.5 UA.
  var CUERPOS = ['un asteroide', 'un cometa', 'un planeta enano', 'una sonda espacial', 'una roca espacial'];
  var CUADRADOS = [4, 9, 16, 25, 36, 49, 64, 81, 100];
  function t32(r) { return Math.round(Math.pow(Math.sqrt(r), 3)); }
  var DIST_UA = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 35, 40, 50];
  // Para el periodo desde el radio y al revés: los pares de CUADRADOS ya los usan la lección (n = 2, 3, 4) y la tarea
  // (n = 5 a 10), así que van también cuatro lejanos, de 121 a 400 UA. Con ellos la cuenta sale por (√r)³ = n³, no
  // por r³, y sólo da vueltas tan lejos un cometa o un planeta enano.
  var CUADRADOS_SOLOS = CUADRADOS.concat([121, 144, 225, 400]);
  function lejano(r) { return r > 100; }
  function cuerpoPara(r) { return azar(lejano(r) ? ['un cometa', 'un planeta enano'] : CUERPOS); }

  // 1 · El periodo desde el radio medio.
  function kTdeR() {
    var r = azar(CUADRADOS_SOLOS), c = cuerpoPara(r), T = t32(r);
    var en = cap(c) + ' da vueltas al Sol con un radio medio de ' + conP(r, 'UA') + '. ' + azar(['¿Cuánto tarda en dar una vuelta?', '¿Cuál es su periodo, en años?']);
    return {
      en: en, ok: conP(T, 'años'), falsas: [
        falsa(true, conP(r, 'años'), 'T y r no son iguales: T² = r³.'),
        falsa(true, conP(r * r * r, 'años'), 'Ése es T² = ' + fmt(r) + '³: falta sacar la raíz cuadrada.'),
        falsa(true, conP(r * r, 'años'), 'T² = r³: se saca la raíz de ' + fmt(r) + '³, no se eleva ' + fmt(r) + ' al cuadrado.'),
        falsa(true, conP(Math.sqrt(r), 'años'), 'Sacaste la raíz de ' + fmt(r) + ', pero va ' + fmt(r) + '³.')
      ],
      pasos: lejano(r)
        ? ['T² = r³ = ' + fmt(r) + '³.', 'T = √(' + fmt(r) + '³) = (√' + fmt(r) + ')³ = ' + fmt(Math.sqrt(r)) + '³ = ' + b(conP(T, 'años')) + '.']
        : ['T² = r³ = ' + fmt(r) + '³ = ' + fmt(r * r * r) + '.', 'T = √' + fmt(r * r * r) + ' = ' + b(conP(T, 'años')) + ', porque ' + fmt(T) + '² = ' + fmt(T * T) + '.'],
      ask: 'Calcula el periodo',
      datos: { tipo: 'TdeR', r: r, resp: T }, dados: { r: r }, pide: { T: T }
    };
  }
  // 1 · El radio medio desde el periodo.
  function kRdeT() {
    var r = azar(CUADRADOS_SOLOS), c = cuerpoPara(r), T = t32(r), rc = Math.round(Math.cbrt(T));
    return {
      en: cap(c) + ' tarda ' + conP(T, 'años') + ' en darle la vuelta al Sol. ¿Cuál es el radio medio de su órbita?', ok: conP(r, 'UA'), falsas: [
        falsa(true, conP(T, 'UA'), 'r y T no son iguales: r³ = T².'),
        falsa(true, conP(T * T, 'UA'), 'Ése es r³ = ' + fmt(T) + '²: falta sacar la raíz cúbica.'),
        falsa(true, conP(rc, 'UA'), 'Sacaste la raíz cúbica de ' + fmt(T) + ', pero va ' + fmt(T) + '².'),
        falsa(Number.isInteger(Math.sqrt(T)), conP(Math.sqrt(T), 'UA'), 'Sacaste la raíz cuadrada de ' + fmt(T) + ': va la raíz cúbica de ' + fmt(T) + '².')
      ],
      pasos: lejano(r)
        ? ['r³ = T² = ' + fmt(T) + '².', 'r = ∛(' + fmt(T) + '²) = (∛' + fmt(T) + ')² = ' + fmt(rc) + '² = ' + b(conP(r, 'UA')) + '.']
        : ['r³ = T² = ' + fmt(T) + '² = ' + fmt(T * T) + '.', 'r = ' + b(conP(r, 'UA')) + ', porque ' + fmt(r) + '³ = ' + fmt(r * r * r) + '.'],
      ask: 'Calcula el radio medio',
      datos: { tipo: 'RdeT', T: T, resp: r }, dados: { T: T }, pide: { r: r }
    };
  }
  // 1 · ¿Cuántas veces más tarda? (o ¿cuántas veces más lejos está?)
  function kVeces() {
    var k = azar(CUADRADOS), kT = t32(k), rk = Math.round(Math.sqrt(k));
    if (Math.random() < 0.5) {
      return {
        en: 'Un planeta está ' + fmt(k) + ' veces más lejos del Sol que otro. ¿Cuántas veces más tarda en darle la vuelta?',
        ok: fmt(kT) + ' veces', falsas: [
          falsa(true, fmt(k) + ' veces', 'T no crece igual que r: T² crece como r³.'),
          falsa(true, fmt(k * k * k) + ' veces', 'Ése es cuánto crece T² = r³: falta la raíz cuadrada.'),
          falsa(true, fmt(k * k) + ' veces', 'T² crece ' + fmt(k) + '³ = ' + fmt(k * k * k) + ' veces; T, su raíz.'),
          falsa(true, fmt(rk) + ' veces', 'Sacaste la raíz de ' + fmt(k) + ', pero va ' + fmt(k) + '³.')
        ],
        pasos: ['r crece ' + fmt(k) + ' veces: T² crece ' + fmt(k) + '³ = ' + fmt(k * k * k) + ' veces.', 'T crece √' + fmt(k * k * k) + ' = ' + b(fmt(kT) + ' veces') + '.'],
        ask: 'Usa la tercera ley',
        datos: { tipo: 'veces', kr: k, resp: kT }, dados: { kr: k }, pide: { kT: kT }
      };
    }
    return {
      en: 'Un planeta tarda ' + fmt(kT) + ' veces más que otro en darle la vuelta al Sol. ¿Cuántas veces más lejos está?',
      ok: fmt(k) + ' veces', falsas: [
        falsa(true, fmt(kT) + ' veces', 'r no crece igual que T: r³ crece como T².'),
        falsa(true, fmt(kT * kT) + ' veces', 'Ése es cuánto crece r³ = T²: falta la raíz cúbica.'),
        falsa(true, fmt(Math.round(Math.cbrt(kT))) + ' veces', 'Sacaste la raíz cúbica de ' + fmt(kT) + ', pero va ' + fmt(kT) + '².')
      ],
      pasos: ['T crece ' + fmt(kT) + ' veces: r³ crece ' + fmt(kT) + '² = ' + fmt(kT * kT) + ' veces.', 'r crece ∛' + fmt(kT * kT) + ' = ' + b(fmt(k) + ' veces') + '.'],
      ask: 'Usa la tercera ley',
      datos: { tipo: 'vecesR', kT: kT, resp: k }, dados: { kT: kT }, pide: { kr: k }
    };
  }
  // 1 · ¿Dónde va más rápido (o más lento)? La segunda ley, con lo más cerca y lo más lejos del Sol.
  function kRapido() {
    var rc = azar(DIST_UA), rl = azar(DIST_UA.filter(function (x) { return x >= 1.5 * rc; }));
    if (!rl) return null;
    var c = azar(CUERPOS), medio = limpia((rc + rl) / 2), rapido = Math.random() < 0.6;
    var cerca = conP(rc, 'UA') + ', en lo más cerca', lejos = conP(rl, 'UA') + ', en lo más lejos';
    return {
      en: cap(c) + ' pasa a ' + conP(rc, 'UA') + ' del Sol en lo más cerca y a ' + conP(rl, 'UA') + ' en lo más lejos. ¿Dónde va más ' + (rapido ? 'rápido' : 'lento') + '?',
      ok: 'A ' + (rapido ? cerca : lejos), falsas: [
        falsa(true, 'A ' + (rapido ? lejos : cerca), rapido ? 'Lejos del Sol va más lento: barre la misma área con una línea más larga.' : 'Cerca del Sol va más rápido: la línea es corta y tiene que avanzar más.'),
        falsa(true, 'Va igual de rápido en toda la órbita', 'No: barre áreas iguales en tiempos iguales, así que cerca del Sol va más rápido.'),
        falsa(true, 'A ' + conP(medio, 'UA') + ', en el radio medio', 'Va más rápido en lo más cerca y más lento en lo más lejos.')
      ],
      pasos: ['Segunda ley: barre áreas iguales en tiempos iguales. Cerca del Sol va más rápido; lejos, más lento: ' + b('a ' + (rapido ? cerca : lejos)) + '.'],
      ask: 'Elige la correcta',
      datos: { tipo: rapido ? 'rapido' : 'lento', rc: rc, rl: rl }, dados: { rc: rc, rl: rl }, pide: {}
    };
  }
  // 2 · El radio medio: el promedio de lo más cerca y lo más lejos.
  // Lo que da la vuelta al Sol: un cometa si su órbita es alargada (lo más lejos, al menos 4 veces lo más cerca:
  // excentricidad de 0.6 o más); si no, un asteroide.
  function quien(rc, rl) { return rl >= 4 * rc ? 'Un cometa' : 'Un asteroide'; }
  function kRadioMedio() {
    var rc = azar(DIST_UA), rl = azar(DIST_UA.filter(function (x) { return x >= 1.5 * rc; }));
    if (!rl) return null;
    var r = limpia((rc + rl) / 2), dif = limpia(rl - rc), suma = limpia(rc + rl), mitadDif = limpia((rl - rc) / 2);
    return {
      en: quien(rc, rl) + ' pasa a ' + conP(rc, 'UA') + ' del Sol en lo más cerca y a ' + conP(rl, 'UA') + ' en lo más lejos. ¿Cuál es el radio medio de su órbita?',
      ok: conP(r, 'UA'), falsas: [
        falsa(true, conP(suma, 'UA'), 'Faltó dividir entre 2: es el promedio de los dos.'),
        falsa(true, conP(dif, 'UA'), 'Restaste: el radio medio es el promedio, (' + fmt(rc) + ' + ' + fmt(rl) + ')/2.'),
        falsa(true, conP(mitadDif, 'UA'), 'Es la mitad de la suma, no de la resta.'),
        falsa(true, conP(limpia(rl / 2), 'UA'), 'Faltó sumar lo más cerca: (' + fmt(rc) + ' + ' + fmt(rl) + ')/2.')
      ],
      pasos: ['r = ' + fr(fmt(rc) + ' + ' + fmt(rl), '2') + ' = ' + fr(fmt(suma), '2') + ' = ' + b(conP(r, 'UA')) + '.'],
      ask: 'Calcula el radio medio',
      datos: { tipo: 'medio', rc: rc, rl: rl, resp: r }, dados: { rc: rc, rl: rl }, pide: { r: r }
    };
  }
  // 2 · Cuántas veces más tarda, con dos distancias en UA.
  var DIST_1 = [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 1.2, 1.25, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10, 12];
  function kDosDist() {
    var r1 = azar(DIST_1), k = azar([4, 9, 16, 25]), r2 = limpia(r1 * k);
    if (r2 > 120) return null;
    var kT = t32(k), rk = Math.round(Math.sqrt(k));
    var a = azar(['Un asteroide', 'Un planeta enano', 'Una roca']), bq = a === 'Una roca' ? 'otra' : 'otro';
    return {
      en: a + ' da vueltas al Sol a ' + conP(r1, 'UA') + ' y ' + bq + ', a ' + conP(r2, 'UA') + '. ¿Cuántas veces más tarda ' + (bq === 'otra' ? 'la segunda' : 'el segundo') + '?',
      ok: fmt(kT) + ' veces', falsas: [
        falsa(true, fmt(k) + ' veces', 'T no crece igual que r: T² crece como r³.'),
        falsa(true, fmt(k * k * k) + ' veces', 'Ése es cuánto crece T²: falta la raíz cuadrada.'),
        falsa(true, fmt(k * k) + ' veces', 'T² crece ' + fmt(k) + '³ = ' + fmt(k * k * k) + ' veces; T, su raíz.'),
        falsa(true, fmt(rk) + ' veces', 'Sacaste la raíz de ' + fmt(k) + ', pero va ' + fmt(k) + '³.')
      ],
      pasos: [fr(fmt(r2), fmt(r1)) + ' = ' + fmt(k) + ' veces más lejos: T² crece ' + fmt(k) + '³ = ' + fmt(k * k * k) + ' veces.',
        'T crece √' + fmt(k * k * k) + ' = ' + b(fmt(kT) + ' veces') + '.'],
      ask: 'Usa la tercera ley',
      datos: { tipo: 'dosDist', r1: r1, r2: r2, resp: kT }, dados: { r: [r1, r2] }, pide: { kT: kT }
    };
  }
  // 2 · Las lunas de un planeta (o los satélites de la Tierra): T² proporcional a r³.
  var ORBITAN = [
    { quien: 'Una luna da la vuelta a su planeta en {T1}. Otra luna del mismo planeta está {k}. ¿Cuánto tarda?', u: 'días',
      T: [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20] },
    { quien: 'Un satélite da la vuelta a la Tierra en {T1}. Otro está {k} del centro de la Tierra. ¿Cuánto tarda?', u: 'horas',
      T: [1.5, 2, 2.5, 3, 4, 5, 6] }
  ];
  var LEJOS = [[4, '4 veces más lejos'], [9, '9 veces más lejos'], [1 / 4, 'a la cuarta parte de la distancia']];
  function kLunas() {
    var w = azar(ORBITAN), T1 = azar(w.T), k = azar(w.u === 'horas' ? LEJOS.slice(0, 2) : LEJOS), kr = k[0];
    var kT = Math.pow(kr, 1.5), T2 = limpia(T1 * kT);
    if (!limpio(T2, 1e4)) return null;
    var lin = limpia(T1 * kr), cua = limpia(T1 * kr * kr), cub = limpia(T1 * kr * kr * kr), raiz = limpia(T1 * Math.sqrt(kr));
    var en = plantilla(w.quien, { T1: conP(T1, w.u), k: k[1] });
    return {
      en: en, ok: conP(T2, w.u), falsas: [
        falsa(limpio(lin, 1e6), conP(lin, w.u), 'T no crece igual que r: T² crece como r³.'),
        falsa(limpio(cub, 1e8), conP(cub, w.u), 'Ése sería T² = r³: falta la raíz cuadrada.'),
        falsa(limpio(cua, 1e7), conP(cua, w.u), 'T² crece como r³: T crece como la raíz de r³, no como r².'),
        falsa(limpio(raiz, 1e6), conP(raiz, w.u), 'Va la raíz de r³, no la raíz de r.')
      ],
      pasos: ['r ' + (kr > 1 ? 'crece ' + fmt(kr) + ' veces' : 'baja a la cuarta parte') + ': T² cambia ' + fraccionTxt(kr) + '³ = ' + fraccionTxt(kr * kr * kr) + ' veces, y T, ' + fraccionTxt(kT) + ' veces.',
        'T = ' + fmt(T1) + ' × ' + fraccionTxt(kT) + ' = ' + b(conP(T2, w.u)) + '.'],
      ask: 'Usa la tercera ley',
      datos: { tipo: 'lunas', T1: T1, kr: kr, resp: T2 }, dados: { T1: T1, kr: kr }, pide: { T2: T2 }
    };
  }
  // 3 · El periodo de un cometa, desde lo más cerca y lo más lejos.
  function kCometaT() {
    var r = azar(CUADRADOS), rc = azar([0.3, 0.5, 0.6, 0.8, 1, 1.5, 2, 2.5, 3, 4, 5, 6].filter(function (x) { return x < r * 0.6; }));
    if (!rc) return null;
    var rl = limpia(2 * r - rc), T = t32(r);
    return {
      en: quien(rc, rl) + ' pasa a ' + conP(rc, 'UA') + ' del Sol en lo más cerca y a ' + conP(rl, 'UA') + ' en lo más lejos. ¿Cuánto tarda en darle la vuelta al Sol?',
      ok: conP(T, 'años'), falsas: [
        falsa(true, conP(r, 'años'), 'Ése es el radio medio, en UA: falta Kepler, T² = r³.'),
        falsa(true, conP(r * r * r, 'años'), 'Ése es T² = ' + fmt(r) + '³: falta sacar la raíz.'),
        falsa(true, conP(r * r, 'años'), 'T² = r³: se saca la raíz de ' + fmt(r) + '³, no se eleva ' + fmt(r) + ' al cuadrado.'),
        falsa(true, conP(limpia(rc + rl), 'años'), 'Ésa es la suma de las distancias: primero el radio medio, su promedio; luego Kepler.')
      ],
      pasos: ['El radio medio: r = ' + fr(fmt(rc) + ' + ' + fmt(rl), '2') + ' = ' + conP(r, 'UA') + '.',
        'T² = ' + fmt(r) + '³ = ' + fmt(r * r * r) + ', así que T = ' + b(conP(T, 'años')) + '.'],
      ask: 'Calcula el periodo',
      datos: { tipo: 'cometaT', rc: rc, rl: rl, resp: T }, dados: { rc: rc, rl: rl }, pide: { T: T, r: r }
    };
  }
  // 3 · Lo más lejos, desde el periodo y lo más cerca.
  function kCometaLejos() {
    var r = azar(CUADRADOS), rc = azar([0.3, 0.5, 0.6, 0.8, 1, 1.5, 2, 2.5, 3, 4, 5, 6].filter(function (x) { return x < r * 0.6; }));
    if (!rc) return null;
    var rl = limpia(2 * r - rc), T = t32(r);
    return {
      en: quien(rc, rl) + ' tarda ' + conP(T, 'años') + ' en darle la vuelta al Sol, y en lo más cerca pasa a ' + conP(rc, 'UA') + '. ¿A qué distancia del Sol queda en lo más lejos?',
      ok: conP(rl, 'UA'), falsas: [
        falsa(true, conP(r, 'UA'), 'Ése es el radio medio: lo más lejos es 2r menos lo más cerca.'),
        falsa(true, conP(limpia(r - rc), 'UA'), 'Lo más cerca y lo más lejos suman 2r = ' + fmt(2 * r) + ', no r.'),
        falsa(true, conP(2 * r, 'UA'), 'Faltó restar lo más cerca: ' + fmt(2 * r) + ' − ' + fmt(rc) + '.'),
        falsa(true, conP(limpia(r + rc), 'UA'), 'Lo más cerca y lo más lejos suman 2r: lo más lejos es 2r − ' + fmt(rc) + '.')
      ],
      pasos: ['r³ = T² = ' + fmt(T) + '² = ' + fmt(T * T) + ', así que r = ' + conP(r, 'UA') + '.',
        'Lo más lejos: 2 × ' + fmt(r) + ' − ' + fmt(rc) + ' = ' + b(conP(rl, 'UA')) + '.'],
      ask: 'Calcula la distancia',
      datos: { tipo: 'cometaLejos', T: T, rc: rc, resp: rl }, dados: { T: T, rc: rc }, pide: { r: r, rl: rl }
    };
  }
  // 3 · El radio medio en metros: 1 UA ≈ 1.5 × 10¹¹ m.
  function kUAm() {
    var c = azar(CUERPOS), r = azar(CUADRADOS), T = t32(r);
    var v = redondo(r * 1.5e11);
    if (!v) return null;
    var ok = '≈' + NB + con(v.x, 'm');
    function enM(x, err) { var w = redondo(x); return w ? { h: '≈' + NB + con(w.x, 'm'), err: err } : null; }
    return {
      en: cap(c) + ' tarda ' + con(T, 'años') + ' en darle la vuelta al Sol. ¿Cuál es el radio medio de su órbita, en metros? Usa 1' + NB + 'UA ≈ 1.5' + NB + '×' + NB + pot(11) + NB + 'm.',
      ok: ok, falsas: [
        enM(T * 1.5e11, 'Usaste el periodo como si fuera el radio: primero, r³ = T².'),
        enM(r * 1e11, 'Faltó multiplicar por 1.5: 1' + NB + 'UA ≈ 1.5 × ' + pot(11) + NB + 'm.'),
        enM(r * 1.5e12, 'Revisa el exponente: 1' + NB + 'UA ≈ 1.5 × ' + pot(11) + NB + 'm.'),
        enM(Math.round(Math.cbrt(T)) * 1.5e11, 'Sacaste la raíz cúbica de T, pero va T²: r³ = ' + fmt(T * T) + '.')
      ],
      pasos: ['r³ = T² = ' + fmt(T * T) + ', así que r = ' + con(r, 'UA') + '.',
        'r ≈ ' + fmt(r) + ' × 1.5 × ' + pot(11) + (v.aprox ? ' ≈ ' : ' = ') + b(con(v.x, 'm')) + '.'],
      ask: 'Calcula el radio medio',
      datos: { tipo: 'UAm', T: T, resp: v.x }, dados: { T: T }, pide: { r: r }
    };
  }
  // 3 · La distancia de otra luna, desde los dos periodos.
  var RADIOS_LUNA = [50000, 60000, 80000, 100000, 120000, 150000, 200000, 250000, 300000, 400000, 500000];
  function kLunasR() {
    var r1 = azar(RADIOS_LUNA), T1 = azar([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]), k = azar([[8, 4], [27, 9], [1 / 8, 1 / 4]]);
    var T2 = limpia(T1 * k[0]), r2 = limpia(r1 * k[1]);
    if (!limpio(T2, 1e4) || !limpio(r2, 1e8) || r2 < 10000) return null;
    var lin = limpia(r1 * k[0]), cua = limpia(r1 * k[0] * k[0]), cub = limpia(r1 * Math.cbrt(k[0]));
    return {
      en: 'Una luna está a ' + conP(r1, 'km') + ' del centro de su planeta y le da la vuelta en ' + conP(T1, 'días') + '. Otra luna del mismo planeta tarda ' + conP(T2, 'días') + '. ¿A qué distancia del centro está?',
      ok: conP(r2, 'km'), falsas: [
        falsa(limpio(lin, 1e9), conP(lin, 'km'), 'r no crece igual que T: r³ crece como T².'),
        falsa(limpio(cua, 1e10), conP(cua, 'km'), 'Ése sería r³: falta la raíz cúbica de ' + fraccionTxt(k[0] * k[0]) + '.'),
        falsa(limpio(cub, 1e9), conP(cub, 'km'), 'Va la raíz cúbica de T², no la de T.'),
        falsa(limpio(r1 * Math.sqrt(k[0] * k[0] * k[0]), 1e10), conP(limpia(r1 * Math.sqrt(k[0] * k[0] * k[0])), 'km'), 'Al revés: r³ crece como T², no r² como T³.')
      ],
      pasos: [fr(fmt(T2), fmt(T1)) + ': T cambia ' + fraccionTxt(k[0]) + ' veces; r³ cambia ' + fraccionTxt(k[0]) + '² = ' + fraccionTxt(k[0] * k[0]) + ' veces y r, ∛' + fraccionTxt(k[0] * k[0]) + ' = ' + fraccionTxt(k[1]) + ' veces.',
        'r = ' + fmt(r1) + ' × ' + fraccionTxt(k[1]) + ' = ' + b(conP(r2, 'km')) + '.'],
      ask: 'Calcula la distancia',
      datos: { tipo: 'lunasR', r1: r1, T1: T1, T2: T2, resp: r2 }, dados: { T1: T1, T2: T2, r1: r1 }, pide: { r2: r2 }
    };
  }

  function genKepler(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([kTdeR, kRdeT, kVeces, kRapido, kRapido], 'Kepler', 1);
    if (nivel === 2) return intenta([kRadioMedio, kDosDist, kLunas, kLunas], 'Kepler', 2);
    return intenta([kCometaT, kCometaLejos, kUAm, kLunasR, kLunasR], 'Kepler', 3);
  }

  /* ==================================================================
     gu-ideas · concepto (pocas versiones por naturaleza)
     ================================================================== */
  // [tema, nivel, pregunta, correcta, [[falsa, por qué no]…], porque]. Las del nivel 2 caben en el reto.
  var IDEAS = [
    ['orbita', 1, '¿Por qué la Luna no se cae a la Tierra?', 'Sí cae, pero va tan rápido de lado que no llega',
      [['Porque allá no hay gravedad', 'Sí hay: la Tierra la jala, y por eso da vueltas en lugar de irse derecho.'],
        ['Porque el vacío la sostiene', 'El vacío no sostiene nada: en el vacío las cosas caen igual.'],
        ['Porque la Luna no tiene masa', 'Tiene mucha: la Tierra la jala con unos 2 × ' + pot(20) + NB + 'N.']],
      'Cae hacia la Tierra todo el tiempo, pero avanza tan rápido de lado que nunca llega: es una órbita.'],
    ['orbita', 1, '¿Por qué flotan los astronautas en la estación espacial?', 'Caen con su nave, al mismo ritmo',
      [['Allá arriba no hay gravedad', 'Sí hay: a esa altura, g es casi 9' + NB + 'm/s².'],
        ['Están fuera del alcance de la Tierra', 'La gravedad de la Tierra llega hasta la Luna y más allá.'],
        ['El vacío no deja que caigan', 'En el vacío las cosas caen igual, sin aire que las frene.']],
      'La estación y los astronautas caen juntos alrededor de la Tierra: nada los aprieta contra el piso.'],
    ['peso', 1, '¿Qué le pasa a tu masa si viajas a la Luna?', 'No cambia',
      [['Baja a más o menos la sexta parte', 'Eso le pasa a tu peso, no a tu masa.'],
        ['Se vuelve cero', 'La masa es la cantidad de materia: no desaparece.'],
        ['Aumenta', 'La masa no cambia de un lugar a otro.']],
      'La masa es la cantidad de materia: es la misma en todas partes. El peso, P = mg, sí cambia.'],
    ['peso', 1, '¿Qué le pasa a tu peso si viajas a la Luna?', 'Baja a más o menos la sexta parte',
      [['No cambia', 'Cambia, porque en la Luna g ≈ 1.6' + NB + 'm/s², no 10.'],
        ['Se vuelve cero', 'La Luna también atrae: g ≈ 1.6' + NB + 'm/s².'],
        ['Aumenta', 'La Luna tiene menos masa que la Tierra: atrae menos.']],
      'Tu masa es la misma, pero g ≈ 1.6' + NB + 'm/s², más o menos la sexta parte de la de la Tierra.'],
    ['mutua', 1, 'La Tierra jala a la Luna. ¿Con qué fuerza jala la Luna a la Tierra?', 'Con la misma fuerza',
      [['Con unas 80 veces menos fuerza', 'Ésa es la razón de sus masas: las fuerzas miden lo mismo.'],
        ['Con ninguna: sólo la Tierra jala', 'La gravedad es mutua: cada masa jala a la otra.'],
        ['Con más fuerza, porque está más lejos', 'Las dos fuerzas miden lo mismo y apuntan al revés.']],
      'Tercera ley de Newton: las dos fuerzas miden lo mismo. La Luna se acelera más porque tiene menos masa.'],
    ['kepler', 1, '¿Dónde está el Sol en la órbita de un planeta?', 'En uno de los focos de la elipse',
      [['En el centro de la elipse', 'No: está en un foco, por eso el planeta se acerca y se aleja.'],
        ['En el punto más lejano de la órbita', 'Está adentro de la órbita, en un foco.'],
        ['Fuera de la órbita', 'Está adentro, en uno de los focos.']],
      'Primera ley de Kepler: cada planeta da vueltas en una elipse, con el Sol en uno de sus focos.'],
    ['ley', 1, '¿Qué es G?', 'Una constante, la misma en todo el universo',
      [['La aceleración de la gravedad en la Tierra', 'Ésa es g, la minúscula: depende del planeta.'],
        ['La fuerza de gravedad', 'Ésa es F, en newtons.'],
        ['La masa de la Tierra', 'Ésa es M, en kilogramos.']],
      'G = 6.67 × ' + pot(-11) + NB + 'N·m²/kg² en todas partes; g cambia de un planeta a otro.'],
    ['ley', 2, '¿Por qué casi no se nota la gravedad entre dos personas?', 'G es diminuta y sus masas, chicas',
      [['Entre personas no hay gravedad', 'Sí hay: todo lo que tiene masa atrae a todo lo demás.'],
        ['El aire la bloquea', 'Nada bloquea la gravedad: es diminuta, nada más.'],
        ['La gravedad sólo atrae planetas', 'Atrae todo lo que tiene masa.']],
      'Entre dos personas, la fuerza es de apenas unos ' + pot(-7) + NB + 'N: se nota cuando una masa es un planeta.'],
    ['ley', 2, '¿En qué se parecen la ley de Coulomb y la de la gravitación?', 'Las dos bajan con la distancia al cuadrado',
      [['Las dos pueden atraer o repeler', 'La gravedad sólo atrae.'],
        ['Las dos tienen la misma constante', 'G es muchísimo más chica que K.'],
        ['Las dos dependen de la carga', 'La gravedad depende de las masas.']],
      'Las dos tienen r² abajo: al doble de distancia, la cuarta parte de fuerza.'],
    ['mutua', 2, '¿Por qué cae la manzana y no vemos subir a la Tierra?', 'La Tierra tiene muchísima más masa',
      [['La manzana no jala a la Tierra', 'Sí la jala, con la misma fuerza: tercera ley.'],
        ['La Tierra jala más fuerte', 'Las dos fuerzas miden lo mismo.'],
        ['La Tierra está fija', 'Se mueve, pero tan poquito que no se nota.']],
      'Las fuerzas son iguales, pero con tanta masa, la aceleración de la Tierra es diminuta.'],
    ['kepler', 2, '¿Cómo es la órbita de un objeto que viene de fuera del Sistema Solar y pasa una sola vez?', 'Una hipérbola',
      [['Una elipse muy chica', 'Una elipse es cerrada: volvería.'],
        ['Una circunferencia', 'Una circunferencia es cerrada: daría vueltas.'],
        ['Una línea recta', 'El Sol lo atrae y desvía su camino.']],
      'Va tan rápido que el Sol sólo lo desvía: se va en una hipérbola, como ʻOumuamua en 2017.'],
    ['peso', 2, '¿Por qué g baja al subir muy alto sobre la Tierra?', 'Aumenta la distancia al centro',
      [['Porque hay menos aire', 'El aire no tiene que ver: es la distancia al centro.'],
        ['Porque la masa de la Tierra baja', 'La masa de la Tierra es la misma.'],
        ['Porque allá no hay gravedad', 'Sí hay: sólo es más chica.']],
      'g = GM/R²: baja con el cuadrado de la distancia al centro de la Tierra.'],
    ['kepler', 3, '¿Cuándo está la Tierra más cerca del Sol?', 'A principios de enero',
      [['A mediados de julio', 'Ahí está más lejos: las estaciones no se deben a la distancia.'],
        ['En la primavera', 'Pasa por lo más cerca a principios de enero.'],
        ['Siempre está a la misma distancia', 'Casi: su órbita es casi un círculo, pero no del todo.']],
      'Su órbita es una elipse casi redonda (e ≈ 0.017): a principios de enero pasa más cerca y va un poco más rápido.'],
    ['kepler', 3, '¿Por qué el cometa Halley va mucho más rápido cerca del Sol que lejos de él?', 'Barre áreas iguales en tiempos iguales',
      [['Porque cerca del Sol pierde masa', 'Su masa casi no cambia: es la segunda ley de Kepler.'],
        ['Porque el Sol lo empuja hacia afuera', 'El Sol sólo lo atrae, hacia él.'],
        ['Porque lejos del Sol choca con el polvo', 'Es la segunda ley: cerca, la línea al Sol es corta.']],
      'Su órbita es muy alargada (e ≈ 0.97): cerca del Sol, la línea es corta y tiene que avanzar más para barrer la misma área.'],
    ['ley', 3, 'Si G fuera el doble, ¿qué le pasaría a tu peso en la Tierra?', 'Sería el doble',
      [['Sería 4 veces más', 'G no va al cuadrado: P = GMm/R².'],
        ['No cambiaría', 'El peso depende de G: P = GMm/R².'],
        ['Sería la mitad', 'Con G más grande, la fuerza sube.']],
      'P = GMm/R²: al doble de G, el doble de peso. Tu masa no cambiaría.']
  ];
  function ideaQ(it) {
    return {
      en: it[2], ok: it[3], falsas: it[4].map(function (x) { return falsa(true, x[0], x[1]); }), pasos: [it[5]],
      datos: { tipo: 'idea', tema: it[0], nivel: it[1] }, dados: {}, pide: {}, ask: 'Elige la correcta'
    };
  }
  // La práctica sin fin no evita repetir: cada nivel recuerda lo que ya salió y no lo repite hasta acabar la lista.
  var YA_SALIERON = { 1: [], 2: [], 3: [] };
  function genIdeas(nivel) {
    nivel = nivelValido(nivel);
    var lista = IDEAS.filter(function (it) { return it[1] === nivel && (nivel !== 2 || cabeEnReto(ideaQ(it))); });
    var vistas = YA_SALIERON[nivel];
    var nuevas = lista.filter(function (it) { return vistas.indexOf(it[2]) < 0; });
    if (!nuevas.length) {
      var ultima = vistas[vistas.length - 1];
      vistas.length = 0;
      nuevas = lista.filter(function (it) { return it[2] !== ultima; });
    }
    var it = azar(nuevas);
    vistas.push(it[2]);
    return intenta([function () { return ideaQ(it); }], 'Ideas', nivel);
  }

  M.GENERADORES['gu-ley'] = genLey;
  M.GENERADORES['gu-peso'] = genPeso;
  M.GENERADORES['gu-kepler'] = genKepler;
  M.GENERADORES['gu-ideas'] = genIdeas;

  // Para las pruebas y la tarea: los formatos y el filtro de lo ya resuelto.
  M.gravitacionUniversal = {
    fmt: fmt, sci: sci, num: num, redondo: redondo, repite: repite, huella: huella, cantidades: cantidades,
    claveTexto: claveTexto, IDEAS: IDEAS, YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA
  };
})();
