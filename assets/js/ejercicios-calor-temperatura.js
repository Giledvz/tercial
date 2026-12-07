/*
 * ejercicios-calor-temperatura.js — Física, semana 14: «Calor y temperatura». Generadores para la práctica
 * sin fin y el reto relámpago.
 *
 * Se carga después de ejercicios-motor.js y ejercicios-fisica.js: usa los ayudantes de M.fisica
 * (armar, azar…). Tres generadores, con tres niveles cada uno. Todo sale de la hoja de Gil «Física 8 —
 * Energía», parte «Calor»: su tabla de escalas (el agua se congela a 0 °C, 32 °F y 273 K, y hierve a
 * 100 °C, 212 °F y 373 K), su fórmula Q = m · C_e · (T_f − T_i), con la masa en gramos, sus calores
 * específicos (tabla TABLA, tal cual) y 1 cal = 4.18 J. Aquí T es la temperatura.
 *
 *   calor-escalas      °C, °F y K.
 *                      1 · °C → K y K → °C (K = °C + 273)
 *                      2 · °C → °F y °F → °C (°F = 9/5 °C + 32), con temperaturas que dan enteros
 *                      3 · los cambios de temperatura (1 °C = 1 K = 1.8 °F) y K ↔ °F en dos pasos
 *   calor-especifico   Q = m · C_e · (T_f − T_i).
 *                      1 · el calor para calentar algo, en cal
 *                      2 · el calor que cede al enfriarse (Q negativo); con el C_e en J; la masa; la
 *                          masa en kg, que pasa a gramos con un paréntesis
 *                      3 · la temperatura final (al calentarse o al enfriarse); la masa en J; Q en cal
 *                          y luego en J (1 cal = 4.18 J); los J que pasan a cal; el hielo abajo de 0 °C
 *   calor-equilibrio   cede = gana: m₁ C_e1 (T₁ − T_e) = m₂ C_e2 (T_e − T₂).
 *                      1 · dos aguas de la misma masa; el calor que cede la caliente
 *                      2 · dos aguas de distinta masa; el calor que gana el agua o cede el metal, con T_e
 *                      3 · la T_e de un metal en agua; la temperatura a la que estaba el metal
 *
 * Números para hacer de cabeza: con los C_e que no son redondos, la masa por el cambio de temperatura
 * es una sola cifra seguida de ceros (0.11 × 200 × 50 = 1,100 cal); de °C a °F, múltiplos de 5 °C; en
 * el equilibrio, T_e entera. Nada cruza un cambio de estado: el agua se queda entre 0 °C y 100 °C, el
 * hielo abajo de 0 °C y el plomo abajo de 250 °C. Cada opción falsa es un error real, con su
 * explicación: usar T_f en lugar del cambio, sumar las temperaturas, la masa en kg, olvidar el signo o
 * el C_e, voltear la fracción, olvidar el + 32, sumar el 273 o el 32 a un cambio, promediar sin las
 * masas, cruzar las masas… Si un error no da un número limpio, no se ofrece.
 * Lo que la lección ya resuelve no sale aquí, ni los problemas de la hoja: ver YA_RESUELTOS.
 * M.calor queda expuesto para las pruebas.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var azar = F.azar, MENOS = F.MENOS;
  var NB = ' ';

  /* ---------- Números y textos ---------- */
  function r6(x) { return Math.round(x * 1e6) / 1e6; }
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
  function gC(x) { return con(x, '°C'); }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function cap(q) { return q.charAt(0).toUpperCase() + q.slice(1); }
  // Entre paréntesis si es negativo: 3 × (−5).
  function pn(x) { return x < 0 ? '(' + fmt(x) + ')' : fmt(x); }
  // Una falsa sólo si su número es limpio: exacto, de a lo más cuatro cifras y creíble.
  function limpio(x, tope) { return exacto(x) && Math.abs(x) > 0 && cifras(x) <= 4 && Math.abs(x) <= (tope || 10000000); }
  function si(x, falsa, tope) { return limpio(x, tope) ? falsa : null; }
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var r = a % b; a = b; b = r; } return a || 1; }

  var Q_ = 'Q', TI = 'T<sub>i</sub>', TF = 'T<sub>f</sub>', TE = 'T<sub>e</sub>', CE = 'C<sub>e</sub>';
  var T1 = 'T<sub>1</sub>', T2 = 'T<sub>2</sub>';
  var DT = '(' + TF + ' − ' + TI + ')';
  var F_Q = 'Q = m · ' + CE + ' · ' + DT;
  var U_CAL = 'cal/(g·°C)', U_J = 'J/(g·°C)';

  // g → kg… al revés: aquí la masa va en gramos. kg → g y J → cal con un paréntesis, como en Conversiones.
  function par(html) { return '<span class="conv-pot"><span class="conv-par">(</span>' + html + '<span class="conv-par">)</span></span>'; }
  function tacha(u) { return '<span class="conv-u conv-u--tachada">' + u + '</span>'; }
  var G_DE_KG = par(fr('1,000' + NB + 'g', '1' + NB + tacha('kg')));
  var J_DE_CAL = par(fr('4.18' + NB + 'J', '1' + NB + tacha('cal')));
  var CAL_DE_J = par(fr('1' + NB + 'cal', '4.18' + NB + tacha('J')));
  function pasaKg(kg) { return fmt(kg) + NB + tacha('kg') + NB + G_DE_KG + ' = ' + con(kg * 1000, 'g'); }
  function pasaCal(c) { return fmt(c) + NB + tacha('cal') + NB + J_DE_CAL + ' = ' + con(r6(c * 4.18), 'J'); }
  function pasaJ(j) { return fmt(j) + NB + tacha('J') + NB + CAL_DE_J + ' = ' + con(r6(j / 4.18), 'cal'); }
  // La masa como se dice: 200 g; 1.5 kg si son mil gramos o más y se pide en kg.
  function masa(m, enKg) { return enKg ? con(m / 1000, 'kg') : con(m, 'g'); }

  /* ---------- La tabla de Gil (calores específicos) ----------
     n: el C_e en milésimas, para hacer las cuentas con enteros. */
  var TABLA = {
    agua: { cal: '1', ncal: 1000, J: '4.182', nJ: 4182 },
    hielo: { cal: '0.5', ncal: 500, J: '2.09', nJ: 2090 },
    aluminio: { cal: '0.214', ncal: 214, J: '0.896', nJ: 896 },
    vidrio: { cal: '0.186', ncal: 186, J: '0.779', nJ: 779 },
    hierro: { cal: '0.11', ncal: 110, J: '0.46', nJ: 460 },
    cobre: { cal: '0.092', ncal: 92, J: '0.385', nJ: 385 },
    plomo: { cal: '0.031', ncal: 31, J: '0.13', nJ: 130 }
  };
  function ceTexto(s, enJ) { return CE + ' = ' + (enJ ? TABLA[s].J + NB + U_J : TABLA[s].cal + NB + U_CAL); }
  function ceNum(s, enJ) { return (enJ ? TABLA[s].nJ : TABLA[s].ncal) / 1000; }
  function ceN(s, enJ) { return enJ ? TABLA[s].nJ : TABLA[s].ncal; }
  // Q = m · C_e · ΔT con enteros: el C_e en milésimas.
  function calor(m, s, dT, enJ) { return r6(m * dT * ceN(s, enJ) / 1000); }
  // ¿Se hace de cabeza C_e × (m × ΔT)? Con un C_e de 1 o 0.5, cualquier producto de hasta tres cifras;
  // con 0.11, de hasta dos; con los demás, una sola cifra (de 1 a 5) seguida de ceros.
  function cifrasEnteras(x) { return String(Math.abs(Math.round(x))).replace(/0+$/, '').length; }
  function amable(m, dT, s, enJ) {
    var p = Math.abs(m * dT), n = ceN(s, enJ), c = cifrasEnteras(p), q = calor(m, s, Math.abs(dT), enJ);
    if (!exacto(q) || cifras(q) > 4) return false;
    if (n === 1000 || n === 500) return c <= 3;
    if (n === 110 || n === 130 || n === 460) return c <= 2;
    var lider = Number(String(Math.round(p)).charAt(0));
    return c === 1 && lider <= 5;
  }

  /* ---------- Lo que ya está resuelto en la lección (y en la tarea) no sale aquí ----------
     Huella de un ejercicio: las cantidades con unidad de su enunciado y de su respuesta, ordenadas y
     unidas con «|»: «C:20|C:70|M:2000|Q:100000». Las clases son C temperatura en °C (con su signo),
     F en °F (con su signo), K en kelvin, M masa (en g; los kg pasan a g), Q calor en cal y J calor o
     energía en J (estas dos, sin signo). Las fracciones quedan como «9/5». Los calores específicos
     (0.11 cal/(g·°C), 4.182 J/(g·°C)), el «1 cal = 4.18 J» y los números sin unidad no cuentan. Una
     entrada junta todo lo que se dice de un mismo problema, con sus respuestas. Un ejercicio de aquí la
     repite si todas sus cantidades (datos y respuesta) están en ella, o si sus datos (dos o más, de dos
     clases distintas) están en ella aunque pregunte otra cosa. M.calor.huella('<enunciado>',
     '<respuesta>') la arma; scratch/semana-14/ct-huellas.mjs arma las de la lección. */
  var YA_RESUELTOS = [
    // Idea central: la taza de café (200 g, de 90 °C a 20 °C, cede 14,000 cal) y la alberca inflable
    // (1,000 kg, de 27 °C a 20 °C, cede 7,000,000 cal).
    'C:20|C:27|C:20|C:90|M:200|M:1000000|Q:14000|Q:7000000',
    // Observa: el hierro de 500 g a 100 °C en 550 g de agua a 23 °C: T_e = 30 °C, 3,850 cal; 100 g de
    // agua y 100 g de hierro a 20 °C con 1,100 cal: 31 °C y 120 °C.
    'C:100|C:23|C:30|M:500|M:550|Q:3850', 'C:120|C:20|C:20|C:31|M:100|M:100|Q:1100|Q:1100',
    // Escalas: 30 °C = 86 °F = 303 K; 104 °F = 40 °C; 253 K = −20 °C; de 20 °C a 30 °C: 10 °C, 10 K, 18 °F.
    'C:30|F:86|K:303', 'C:40|F:104', 'C:-20|K:253', 'C:10|C:20|C:30|F:18|K:10',
    // Calor específico: 300 g de aluminio de 20 °C a 70 °C, 3,210 cal; 200 g de vidrio de 80 °C a 30 °C,
    // −1,860 cal; 920 cal al cobre de 20 °C a 70 °C, 200 g; 10,000 cal a 500 g de agua: sube 20 °C, de
    // 15 °C a 35 °C; 500 cal = 2,090 J; 2.5 kg = 2,500 g.
    'C:20|C:70|M:300|Q:3210', 'C:30|C:80|M:200|Q:1860', 'C:20|C:70|M:200|Q:920',
    'C:15|C:20|C:35|M:500|Q:10000', 'J:2090|Q:500', 'M:2500|M:2500',
    // Equilibrio: la escena con números (ya arriba) y la ley cero (sin números).
    // Cuidado: 2 kg de agua que suben 30 °C: 60,000 cal (no 60 cal); 10 °C son 18 °F (no 50 °F).
    'C:30|M:2000|Q:60|Q:60000', 'C:10|F:18|F:50',
    // Ejemplo 1: la olla con 2 kg de agua, de 20 °C a 70 °C: 100,000 cal = 418,000 J.
    'C:20|C:70|J:418000|M:2000|Q:100000',
    // Ejemplo 2: el baño del bebé: 6 kg a 60 °C con 9 kg a 20 °C quedan a 36 °C; 144,000 cal.
    'C:20|C:36|C:60|M:6000|M:9000|Q:144000'
  ];
  // La hoja de Gil «Física 8 — Energía» (examenes-pdf/fisica-8.html): sus problemas de calor, con sus
  // respuestas en cal. Tampoco salen aquí: es la hoja que el grupo resuelve a mano.
  var DE_LA_HOJA = [
    // 500 g de 10 °C a 80 °C: agua 35,000 cal, plomo 1,085 cal y aluminio 7,490 cal.
    'C:10|C:80|M:500|Q:35000', 'C:10|C:80|M:500|Q:1085', 'C:10|C:80|M:500|Q:7490',
    // 50 g de cobre de 20 °C a 120 °C: 460 cal.
    'C:120|C:20|M:50|Q:460',
    // Plomo que absorbe 560 cal y sube de 25 °C a 185 °C: ≈ 112.9 g.
    'C:185|C:25|M:1129/10|Q:560',
    // 200 g de agua de la llave de 26 °C a 54 °C: 5,600 cal; y de 54 °C a 0 °C: −10,800 cal.
    'C:26|C:54|M:200|Q:5600', 'C:0|C:54|M:200|Q:10800',
    // 125 g de hierro a 350 °C con 400 g de agua a 30 °C: T_e ≈ 40.6 °C.
    'C:30|C:350|C:203/5|M:125|M:400'
  ];
  // La tarea del cuaderno (examenes-pdf/tarea-calor-temperatura.html): 165 huellas, de sus 165 ejercicios
  // (scratch/tareas/cuaderno/calor-temperatura/excluir-practica.json), armadas igual que las de arriba.
  var EN_LA_TAREA = [
    'C:-123|K:150', 'C:-12|C:38|C:48|M:275|M:500|Q:2750', 'C:-13|K:260', 'C:-14|K:259', 'C:-180|K:93',
    'C:-18|C:-3|M:2000|Q:15000', 'C:-20|C:-8|C:12|M:80|Q:480', 'C:-20|C:10|C:5|M:200|M:200|Q:1000', 'C:-24|K:249',
    'C:-25|C:60|C:85|M:400|Q:10000', 'C:-26|K:247|K:299', 'C:-30|F:-22', 'C:-32|K:241', 'C:-35|F:-31',
    'C:-45|F:-49', 'C:-50|F:-58', 'C:-5|C:20|F:45|K:25', 'C:-5|C:45|C:51|M:500|M:775', 'C:-65|F:-85|K:208',
    'C:-6|K:267', 'C:-73|K:200', 'C:-7|K:266', 'C:100|C:107/5|M:100|M:100|Q:2140', 'C:100|C:122|C:22|M:400|Q:3680',
    'C:100|C:15|C:32|M:1250|M:460|Q:7820', 'C:100|C:17|C:25|M:800|M:825|Q:6600',
    'C:100|C:19|C:41|M:1000|M:295|Q:6490', 'C:100|C:19|C:50|M:100|M:2000', 'C:100|C:27|C:50|M:1500|M:300',
    'C:100|M:50|M:50|Q:155', 'C:105|F:189|F:221', 'C:10|C:20|C:30|J:20910|M:500', 'C:10|M:500|M:500',
    'C:110|F:230', 'C:111|C:21|C:90|M:200|Q:1980', 'C:115|K:388', 'C:120|F:248', 'C:125|F:257|K:398',
    'C:135|F:275', 'C:140|F:284|K:413', 'C:145|F:261|F:275', 'C:145|F:293', 'C:14|K:287',
    'C:15|C:35|C:95|M:120|M:360', 'C:15|C:45|J:6270000|M:50000|Q:1500000',
    'C:15|C:55|M:1000|M:500|Q:3720|Q:40000|Q:43720', 'C:15|C:60|M:800|Q:36|Q:36000', 'C:165|F:329',
    'C:16|C:31|M:8000|Q:120000', 'C:17', 'C:170|F:338|K:443', 'C:177|K:450', 'C:17|C:23|C:40|M:2000|Q:46000',
    'C:17|C:42|M:600|Q:15000', 'C:180|C:205|C:25|M:2000|Q:39600', 'C:180|C:20|C:60|C:84|M:210|M:350',
    'C:185|F:365', 'C:18|C:31|C:70|M:10000|M:30000|Q:390000', 'C:18|C:32|C:88|M:150|M:600',
    'C:18|C:34|C:82|M:3000|M:9000|Q:144000', 'C:18|C:38|M:450|Q:279', 'C:18|C:46|C:74|M:300|M:300',
    'C:18|C:58|M:1500|M:1500|Q:60000', 'C:18|C:78|M:200|Q:12000', 'C:195|C:20|M:400|Q:14980',
    'C:19|C:23|C:42|M:250|Q:5750', 'C:19|C:64|M:3000|M:3000|Q:135000', 'C:205|F:401',
    'C:20|C:23|C:53|M:124|M:400|Q:372', 'C:20|C:32|C:68|M:2500|M:7500', 'C:20|C:50|C:70|M:1200|Q:6600',
    'C:20|C:60|M:450|Q:18000', 'C:20|F:59|F:95', 'C:20|M:100|M:400|Q:1488|Q:2000',
    'C:21|C:230|C:30|C:61|M:1000|M:1070|Q:42800', 'C:21|C:31|C:81|M:230|M:500|Q:2300', 'C:21|C:41|M:500|Q:2140',
    'C:21|C:56|M:200|Q:7000', 'C:21|C:71|M:400|Q:1840', 'C:21|K:294', 'C:22|C:55|C:88|M:160|M:160|Q:5280',
    'C:22|C:72|M:900|Q:4950', 'C:22|C:92|M:1000|M:250|Q:17500|Q:7700', 'C:235|F:455', 'C:23|C:63|J:8960|M:250',
    'C:23|C:73|M:400|Q:2200', 'C:24|C:44|J:25092|M:300|Q:25092|Q:6000', 'C:24|C:44|M:350|Q:1302',
    'C:24|C:64|M:750|Q:30000', 'C:24|C:9|J:1254000|M:20000|Q:300000|Q:300000', 'C:25|C:65|M:1250|M:1250|Q:10700',
    'C:25|C:85|M:500|Q:5580', 'C:25|F:45', 'C:25|K:25', 'C:260|F:500|K:533', 'C:26|C:76|J:17920|M:400',
    'C:26|C:76|M:800|Q:1240', 'C:27|C:77|J:38500|M:2000|M:2000', 'C:28|C:78|M:600|Q:6420',
    'C:30|C:52|C:63|C:74|M:200|M:600', 'C:30|C:80|M:500|Q:2750', 'C:30|C:80|M:600|Q:2760', 'C:327|K:600',
    'C:32|C:82|J:83600|M:400|Q:20000', 'C:33|K:306', 'C:34', 'C:34|C:84|M:400|Q:4280', 'C:35|C:80|M:300|Q:13500',
    'C:35|C:85|M:1000|Q:9300', 'C:35|C:85|M:120|Q:6000', 'C:35|C:95|M:300|Q:1980', 'C:35|F:63', 'C:37|K:310',
    'C:400|K:673', 'C:40|C:80|M:3000', 'C:40|C:90|M:150|Q:1395|Q:1395', 'C:40|C:90|M:400|Q:3720', 'C:41|K:65',
    'C:45|C:95|M:600|Q:930', 'C:45|F:113', 'C:45|F:81', 'C:50|F:122', 'C:52|C:92|M:750|Q:6420', 'C:55|F:131',
    'C:55|F:99', 'C:55|K:55', 'C:56|K:329', 'C:65|C:85|M:650|Q:1430', 'C:65|F:117', 'C:68|K:341',
    'C:75|F:135|F:203|F:68|M:600|Q:45000', 'C:7|K:280', 'C:85|F:153', 'C:87|C:95|F:171', 'C:95|F:203',
    'F:135|K:75', 'F:207|K:115|K:373', 'F:225|K:125', 'F:243|K:135|K:238', 'J:10450|Q:2500|Q:2500',
    'J:1254|Q:300|Q:300', 'J:20900|J:20900|Q:5000', 'J:8360', 'K:310', 'M:100|M:100|M:300', 'M:200|M:200|M:800',
    'Q:12000', 'texto:a un metro de una estufa de resistencias al rojo sientes la cara caliente.',
    'texto:con el mismo calor y la misma masa, ¿qué sube más su temperatura, el cobre o el vidrio?',
    'texto:dos sartenes de la misma masa, una de hierro y otra de aluminio, están en fuegos iguales. ¿cuál se calienta más rápido?',
    'texto:el aceite de la sartén está más caliente que el agua de la olla.',
    'texto:el aire caliente del quemador sube y llena un globo aerostático.',
    'texto:el mango de metal de una sartén se calienta sobre la estufa.',
    'texto:en un cuarto, el aire tibio del calentador sube y el frío baja.',
    'texto:en una pecera, el agua tibia del calentador del fondo sube.',
    'texto:la luz del sol que entra por la ventana calienta el sillón.',
    'texto:las moléculas del aire en la sombra tienen menos energía cinética media que al sol.',
    'texto:las tortillas se calientan sobre el comal.',
    'texto:sacas del horno un molde de aluminio y uno de vidrio, de la misma masa y a la misma temperatura. si los dos bajan lo mismo, ¿cuál cede más calor?',
    'texto:tocas el cofre de un auto que estuvo al sol y te quemas los dedos.',
    'texto:tu mano le pasa energía a una ventana fría.',
    'texto:tus pies descalzos se enfrían sobre el piso de loseta.',
    'texto:un refresco frío recibe energía del aire del cuarto hasta quedar igual que él.',
    'texto:una bolsa de gel caliente le pasa energía a la espalda adolorida.',
    'texto:una lámpara de calor mantiene tibios a los pollitos de una granja.'
  ];

  var DIM = { '°C': 'C', '°F': 'F', K: 'K', kg: 'M', g: 'M', cal: 'Q', J: 'J' };
  var POR = { kg: 1000 };
  var CON_SIGNO = { C: true, F: true };
  function razon(n, d) { var k = mcd(n, d); return [n / k, d / k]; }
  // «31.5» → [63, 2]; «1,350» → [1350, 1].
  function decimal(s) {
    var p = s.replace(/,/g, '').split('.');
    return razon(Number(p[0] + (p[1] || '')), p[1] ? Math.pow(10, p[1].length) : 1);
  }
  function plano(html) {
    return String(html || '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/[  ]/g, ' ');
  }
  // Las cantidades con unidad de un texto: ['C:20', 'M:200', …]. El «1 cal = 4.18 J» de la conversión
  // y los C_e (cal/(g·°C), J/(g·°C)) no cuentan. En «2 kg (1,000 g / 1 kg)» la fracción se lee como
  // texto: por eso los pasos nunca entran aquí, sólo el enunciado y la respuesta.
  function cantidades(html) {
    var t = plano(html).replace(/1\s?cal\s?=\s?4\.18\s?J/g, ' ').replace(/\s+/g, ' ');
    var re = /(−)?\s?(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)\s?(°C|°F|kg|cal|K|J|g)(?![A-Za-zÀ-ɏ\/·])/g;
    var out = [], m;
    while ((m = re.exec(t))) {
      var clase = DIM[m[3]], n = decimal(m[2]), v = razon(n[0] * (POR[m[3]] || 1), n[1]);
      var signo = m[1] && CON_SIGNO[clase] && v[0] !== 0 ? '-' : '';
      out.push(clase + ':' + signo + v[0] + (v[1] !== 1 ? '/' + v[1] : ''));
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
  // dos decimales. Los C_e de la tabla se valen tal cual.
  var DE_TABLA = {};
  Object.keys(TABLA).forEach(function (s) { DE_TABLA[TABLA[s].cal] = true; DE_TABLA[TABLA[s].J] = true; });
  function deCabeza(q) {
    var nums = plano(q.en + ' ' + q.ok).match(/\d[\d,]*(?:\.\d+)?/g) || [];
    return nums.every(function (n) {
      if (DE_TABLA[n]) return true;
      var p = n.replace(/,/g, '').split('.');
      var c = (p[0] + (p[1] || '')).replace(/^0+/, '').replace(/0+$/, '').length;
      return c <= 4 && (!p[1] || p[1].length <= 2);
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
  function rango(a, b, paso) { var r = []; for (var x = a; x <= b + 1e-9; x += paso || 1) r.push(x); return r; }

  /* ==================================================================
     calor-escalas · K = °C + 273 · °F = 9/5 °C + 32 · °C = 5/9 (°F − 32)
     ================================================================== */
  // Situaciones con su rango de temperaturas creíbles, en °C. {T} es la temperatura en la escala que
  // da el enunciado. c5: sólo múltiplos de 5 (para °F).
  var SITUACIONES = [
    { t: [-25, -22, -20, -18, -15, -12, -10, -5], f: ['Un congelador está a {T}.', 'Dentro del congelador, el termómetro marca {T}.'] },
    { t: [-10, -8, -5, -3, 0, 2, 5, 8, 10, 12, 15, 18, 20, 22, 25, 28, 30, 32, 35, 38, 40], f: ['Un día amanece a {T}.', 'En la tarde, el termómetro de la calle marca {T}.', 'El pronóstico dice que mañana habrá {T}.'] },
    { t: [12, 15, 16, 18, 20, 22, 24, 25], f: ['El agua de la llave sale a {T}.'] },
    { t: [22, 24, 25, 26, 27, 28, 30], f: ['El agua de una alberca está a {T}.'] },
    { t: [-40], f: ['En el invierno de Alaska, el termómetro llega a {T}.'] },
    { t: [60, 65, 70, 75, 80, 85, 90], f: ['Un café recién servido está a {T}.', 'Una taza de té está a {T}.'] },
    { t: [150, 160, 175, 180, 190, 200, 210, 220, 225, 230, 240, 250], f: ['Un horno está a {T}.', 'Para hornear un pastel, el horno se pone a {T}.'] }
  ];
  function situacion(c5) {
    var s = azar(SITUACIONES), ts = s.t.filter(function (t) { return !c5 || t % 5 === 0; });
    if (!ts.length) return null;
    return { t: azar(ts), f: azar(s.f) };
  }
  function di(frase, valor) { return frase.replace('{T}', valor); }
  var PREG = {
    K: ['¿Cuánto es en kelvin?', '¿Cuántos kelvin son?'],
    C: ['¿Cuánto es en °C?', '¿Cuántos grados Celsius son?'],
    F: ['¿Cuánto es en °F?', '¿A cuántos °F equivale?']
  };

  // Nivel 1: °C → K.
  function esCaK() {
    var s = situacion(false); if (!s) return null;
    var c = s.t, k = c + 273;
    return {
      en: di(s.f, gC(c)) + ' ' + azar(PREG.K),
      ok: con(k, 'K'),
      falsas: [
        { h: con(c - 273, 'K'), err: 'Se suma: K = °C + 273. Los kelvin nunca son negativos.' },
        { h: con(c + 32, 'K'), err: 'El 32 es de Fahrenheit. Para kelvin: K = °C + 273.' },
        c !== 0 ? { h: con(273 - c, 'K'), err: 'Al revés: K = °C + 273 = ' + pn(c) + ' + 273.' } : null,
        { h: con(c + 373, 'K'), err: 'A 373 K hierve el agua; el 0 °C es 273 K: K = °C + 273.' }
      ],
      pasos: ['K = °C + 273 = ' + fmt(c) + ' + 273 = <b>' + con(k, 'K') + '</b>. Los kelvin van sin °.'],
      datos: { tipo: 'escala', de: 'C', a: 'K', v: c }
    };
  }
  // Nivel 1: K → °C.
  function esKaC() {
    var s = situacion(false); if (!s) return null;
    var c = s.t, k = c + 273;
    return {
      en: di(s.f, con(k, 'K')) + ' ' + azar(PREG.C),
      ok: gC(c),
      falsas: [
        { h: gC(k + 273), err: 'Se resta: °C = K − 273.' },
        { h: gC(k - 32), err: 'El 32 es de Fahrenheit. De kelvin a °C se resta 273.' },
        { h: gC(k - 373), err: 'Se resta 273: el agua se congela a 273 K, que son 0 °C.' },
        c !== 0 ? { h: gC(273 - k), err: 'Al revés: °C = K − 273 = ' + fmt(k) + ' − 273.' } : null
      ],
      pasos: ['°C = K − 273 = ' + fmt(k) + ' − 273 = <b>' + gC(c) + '</b>.'],
      datos: { tipo: 'escala', de: 'K', a: 'C', v: k }
    };
  }
  // Nivel 2: °C → °F, con múltiplos de 5.
  function cuentaCF(c) {
    var nueve = r6(c * 9 / 5);
    return '°F = ' + fr('9', '5') + ' × ' + pn(c) + ' + 32 = ' + fmt(nueve) + ' + 32 = <b>' + con(nueve + 32, '°F') + '</b>';
  }
  function esCaF() {
    var s = situacion(true); if (!s) return null;
    var c = s.t, f = r6(c * 9 / 5 + 32);
    return {
      en: di(s.f, gC(c)) + ' ' + azar(PREG.F),
      ok: con(f, '°F'),
      falsas: [
        { h: con(f - 32, '°F'), err: 'Falta sumar 32: el agua se congela a 0 °C, que son 32 °F.' },
        si(r6((c + 32) * 9 / 5), { h: con(r6((c + 32) * 9 / 5), '°F'), err: 'Primero se multiplica por ' + fr('9', '5') + ' y luego se suma 32.' }),
        si(r6(c * 5 / 9 + 32), { h: con(r6(c * 5 / 9 + 32), '°F'), err: 'Volteaste la fracción: de °C a °F es por ' + fr('9', '5') + '.' }),
        { h: con(c + 32, '°F'), err: 'Falta multiplicar por ' + fr('9', '5') + ': cada °C son 1.8 °F.' }
      ],
      pasos: [cuentaCF(c) + '.'],
      datos: { tipo: 'escala', de: 'C', a: 'F', v: c }
    };
  }
  // Nivel 2: °F → °C.
  function cuentaFC(f) {
    var c = r6((f - 32) * 5 / 9);
    return '°C = ' + fr('5', '9') + ' (' + fmt(f) + ' − 32) = ' + fr('5', '9') + ' × ' + pn(f - 32) + ' = <b>' + gC(c) + '</b>';
  }
  function esFaC() {
    var s = situacion(true); if (!s) return null;
    var c = s.t, f = r6(c * 9 / 5 + 32);
    return {
      en: di(s.f, con(f, '°F')) + ' ' + azar(PREG.C),
      ok: gC(c),
      falsas: [
        { h: gC(f - 32), err: 'Falta multiplicar por ' + fr('5', '9') + ': °C = ' + fr('5', '9') + ' (°F − 32).' },
        si(r6((f - 32) * 9 / 5), { h: gC(r6((f - 32) * 9 / 5)), err: 'Volteaste la fracción: de °F a °C es por ' + fr('5', '9') + '.' }),
        si(r6(f * 5 / 9 - 32), { h: gC(r6(f * 5 / 9 - 32)), err: 'Primero se resta 32 y luego se multiplica por ' + fr('5', '9') + '.' }),
        { h: gC(f - 273), err: 'El 273 es de los kelvin. De °F a °C: ' + fr('5', '9') + ' (°F − 32).' }
      ],
      pasos: [cuentaFC(f) + '.'],
      datos: { tipo: 'escala', de: 'F', a: 'C', v: f }
    };
  }
  // Nivel 3: un cambio de temperatura. Situaciones con su rango de cambios creíbles.
  var CAMBIOS = [
    { d: [5, 10, 15, 20], f: ['En una mañana, la temperatura de la calle sube {D}.', 'De la tarde a la noche, la temperatura baja {D}.'] },
    { d: [10, 20, 30, 40, 50, 60, 70, 80], f: ['En la estufa, el agua de una olla sube {D}.', 'Al sacarla del fuego, el agua de una olla baja {D}.'] },
    { d: [50, 100, 150, 200], f: ['Al prenderlo, un horno sube {D}.'] }
  ];
  function cambio() { var s = azar(CAMBIOS); return { d: azar(s.d), f: azar(s.f) }; }
  function esCambioF() {
    var s = cambio(), d = s.d, f = r6(d * 1.8);
    return {
      en: s.f.replace('{D}', gC(d)) + ' ¿Cuántos °F es ese cambio?',
      ok: con(f, '°F'),
      falsas: [
        { h: con(f + 32, '°F'), err: 'El + 32 es para una temperatura, no para un cambio: un cambio de 1 °C es de 1.8 °F.' },
        { h: con(d, '°F'), err: 'Un grado Fahrenheit es más chico: un cambio de 1 °C es de 1.8 °F.' },
        si(r6(d * 5 / 9), { h: con(r6(d * 5 / 9), '°F'), err: 'Volteaste la fracción: un cambio en °F es ' + fr('9', '5') + ' del cambio en °C.' }),
        { h: con(d + 32, '°F'), err: 'Un cambio se multiplica por 1.8; el 32 no cuenta.' }
      ],
      pasos: ['De 0 °C a 100 °C hay 100 grados y de 32 °F a 212 °F hay 180: cada °C son 1.8 °F.',
        fmt(d) + ' × 1.8 = <b>' + con(f, '°F') + '</b>. En un cambio, el 32 no se suma.'],
      datos: { tipo: 'cambio', de: 'C', a: 'F', v: d }
    };
  }
  function esCambioK() {
    var s = cambio(), d = s.d;
    return {
      en: s.f.replace('{D}', gC(d)) + ' ¿Cuántos kelvin es ese cambio?',
      ok: con(d, 'K'),
      falsas: [
        { h: con(d + 273, 'K'), err: 'El 273 es para una temperatura, no para un cambio: un cambio de 1 °C es de 1 K.' },
        { h: con(r6(d * 1.8), 'K'), err: 'Eso sería en °F. Un kelvin mide lo mismo que un grado Celsius.' },
        d !== 273 ? { h: con(Math.abs(273 - d), 'K'), err: 'En un cambio no se suma ni se resta 273: 1 °C de cambio es 1 K.' } : null,
        { h: con(d + 32, 'K'), err: 'El 32 es de Fahrenheit, y en un cambio tampoco cuenta.' }
      ],
      pasos: ['Un kelvin mide lo mismo que un grado Celsius: sólo cambia dónde empieza la escala.',
        'Un cambio de ' + gC(d) + ' es de <b>' + con(d, 'K') + '</b>.'],
      datos: { tipo: 'cambio', de: 'C', a: 'K', v: d }
    };
  }
  // Nivel 3: de °F a °C, un cambio (múltiplo de 9 °F).
  var CAMBIOS_F = [
    { d: [9, 18, 27, 36], f: ['En una tarde, un termómetro en Fahrenheit sube {D}.', 'De la mañana a la tarde, la temperatura de una ciudad de Texas sube {D}.'] },
    { d: [54, 72, 90, 108, 126, 144], f: ['En la estufa, el agua de una olla sube {D}, según un termómetro en Fahrenheit.'] },
    { d: [180, 270, 360], f: ['Al prenderlo, un horno con termómetro en Fahrenheit sube {D}.'] }
  ];
  function esCambioFC() {
    var s = azar(CAMBIOS_F), d = azar(s.d), c = r6(d * 5 / 9), f = azar(s.f);
    return {
      en: f.replace('{D}', con(d, '°F')) + ' ¿Cuántos °C es ese cambio?',
      ok: gC(c),
      falsas: [
        { h: gC(d), err: 'Un grado Fahrenheit es más chico: 1.8 °F son 1 °C.' },
        { h: gC(r6(d * 1.8)), err: 'Al revés: de °F a °C se divide entre 1.8, o se multiplica por ' + fr('5', '9') + '.' },
        d > 32 ? si(r6((d - 32) * 5 / 9), { h: gC(r6((d - 32) * 5 / 9)), err: 'El − 32 es para una temperatura, no para un cambio.' }) : null,
        d > 32 ? { h: gC(d - 32), err: 'En un cambio no se resta 32: se multiplica por ' + fr('5', '9') + '.' } : { h: gC(d + 32), err: 'En un cambio no se suma 32: se multiplica por ' + fr('5', '9') + '.' }
      ],
      pasos: ['Cada °C son 1.8 °F: un cambio en °F se multiplica por ' + fr('5', '9') + '.',
        fr('5', '9') + ' × ' + fmt(d) + ' = <b>' + gC(c) + '</b>. En un cambio, el 32 no cuenta.'],
      datos: { tipo: 'cambio', de: 'F', a: 'C', v: d }
    };
  }
  // Nivel 3: de kelvin a °F (o al revés), en dos pasos, pasando por °C.
  function esKaF() {
    var s = situacion(true); if (!s) return null;
    var c = s.t, k = c + 273, f = r6(c * 9 / 5 + 32);
    var alReves = Math.random() < 0.5;
    if (alReves) {
      return {
        en: di(s.f, con(f, '°F')) + ' ' + azar(PREG.K),
        ok: con(k, 'K'),
        falsas: [
          { h: con(c, 'K'), err: 'Ésos son °C. Falta el segundo paso: K = °C + 273.' },
          { h: con(f + 273, 'K'), err: 'Primero pasa los °F a °C; luego suma 273.' },
          si(r6((f - 32) * 9 / 5 + 273), { h: con(r6((f - 32) * 9 / 5 + 273), 'K'), err: 'Volteaste la fracción: °C = ' + fr('5', '9') + ' (°F − 32).' }),
          { h: con(c - 273, 'K'), err: 'Se suma: K = °C + 273.' }
        ],
        pasos: [cuentaFC(f).replace(/<\/?b>/g, '') + '.', 'K = ' + fmt(c) + ' + 273 = <b>' + con(k, 'K') + '</b>.'],
        datos: { tipo: 'escala', de: 'F', a: 'K', v: f }
      };
    }
    return {
      en: di(s.f, con(k, 'K')) + ' ' + azar(PREG.F),
      ok: con(f, '°F'),
      falsas: [
        { h: con(c, '°F'), err: 'Ésos son °C. Falta el segundo paso: °F = ' + fr('9', '5') + ' °C + 32.' },
        si(r6(k * 9 / 5 + 32), { h: con(r6(k * 9 / 5 + 32), '°F'), err: 'Primero pasa los kelvin a °C: °C = K − 273.' }),
        { h: con(k - 32, '°F'), err: 'De kelvin a °F hay dos pasos: °C = K − 273 y °F = ' + fr('9', '5') + ' °C + 32.' },
        { h: con(f - 32, '°F'), err: 'Falta sumar 32 en el segundo paso.' }
      ],
      pasos: ['°C = ' + fmt(k) + ' − 273 = ' + gC(c) + '.', cuentaCF(c) + '.'],
      datos: { tipo: 'escala', de: 'K', a: 'F', v: k }
    };
  }

  function genEscalas(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(elige([esCaK, esKaC]), 'Escalas');
    if (nivel === 2) return intenta(elige([esCaF, esFaC]), 'Escalas');
    return intenta(elige([esCambioF, esCambioK, esCambioFC, esKaF, esKaF]), 'Escalas');
  }

  /* ==================================================================
     calor-especifico · Q = m · C_e · (T_f − T_i)
     ================================================================== */
  // Lo que se calienta o se enfría: su sustancia, cómo se dice con su masa, sus masas (g; kg: que se
  // dicen en kg), y sus temperaturas frías y calientes creíbles (°C).
  var COSAS = [
    { s: 'agua', su: function (m) { return 'una taza con ' + con(m, 'g') + ' de agua'; }, ms: [150, 200, 250, 300], frio: [15, 18, 20, 22, 25], caliente: [40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90] },
    { s: 'agua', su: function (m, kg) { return 'una olla con ' + masa(m, kg) + ' de agua'; }, ms: [500, 1000, 1500, 2000, 2500, 3000], kg: true, frio: [15, 16, 18, 20, 22, 24, 25], caliente: [40, 50, 60, 70, 75, 80, 90, 100] },
    { s: 'agua', su: function (m, kg) { return 'una cubeta con ' + masa(m, kg) + ' de agua'; }, ms: [4000, 5000, 8000, 10000], kg: true, frio: [15, 18, 20], caliente: [30, 35, 38, 40, 45] },
    { s: 'aluminio', su: function (m, kg) { return 'una sartén de aluminio de ' + masa(m, kg); }, ms: [500, 1000, 2000], kg: true, frio: [20, 22, 25], caliente: [120, 145, 170, 200, 220, 225] },
    { s: 'aluminio', su: function (m) { return 'un molde de aluminio de ' + con(m, 'g'); }, ms: [200, 250, 400, 500], frio: [20, 25], caliente: [120, 145, 170, 180, 200, 220, 225] },
    { s: 'aluminio', su: function (m) { return 'una lata de aluminio de ' + con(m, 'g'); }, ms: [10, 20, 25], frio: [5, 10, 20, 25], caliente: [30, 35, 40, 45, 50] },
    { s: 'hierro', su: function (m) { return 'un clavo de hierro de ' + con(m, 'g'); }, ms: [5, 10, 20, 50], frio: [20, 25], caliente: [60, 70, 100, 120, 150, 220, 225] },
    { s: 'hierro', su: function (m, kg) { return 'una barra de hierro de ' + masa(m, kg); }, ms: [200, 300, 500, 1000, 2000], kg: true, frio: [15, 20, 25], caliente: [45, 65, 70, 75, 100, 115, 120, 150, 200, 220, 225] },
    { s: 'hierro', su: function (m, kg) { return 'una sartén de hierro de ' + masa(m, kg); }, ms: [1000, 1500, 2000], kg: true, frio: [20, 25], caliente: [120, 145, 170, 200, 220] },
    { s: 'cobre', su: function (m) { return 'un cable de cobre de ' + con(m, 'g'); }, ms: [20, 50, 100, 200], frio: [20, 25], caliente: [40, 45, 50, 60, 70, 75, 100, 120] },
    { s: 'cobre', su: function (m, kg) { return 'una olla de cobre de ' + masa(m, kg); }, ms: [500, 1000, 2000], kg: true, frio: [20, 25], caliente: [70, 120, 125, 145, 220, 225] },
    { s: 'plomo', su: function (m) { return 'una plomada de pesca de ' + con(m, 'g'); }, ms: [50, 100, 200, 500], frio: [15, 20, 25], caliente: [45, 70, 120, 220, 225] },
    { s: 'plomo', su: function (m, kg) { return 'un bloque de plomo de ' + masa(m, kg); }, ms: [500, 1000, 2000], kg: true, frio: [20, 25], caliente: [70, 120, 125, 220, 225] },
    { s: 'vidrio', su: function (m) { return 'un vaso de vidrio de ' + con(m, 'g'); }, ms: [100, 200, 250, 500], frio: [20, 25, 30], caliente: [45, 50, 70, 75, 80, 95, 100] },
    { s: 'vidrio', su: function (m) { return 'un frasco de vidrio de ' + con(m, 'g'); }, ms: [200, 250, 400, 500], frio: [20, 25, 30], caliente: [45, 70, 75, 80, 95, 100] },
    { s: 'hielo', su: function (m) { return 'un cubo de hielo de ' + con(m, 'g'); }, ms: [10, 20, 25, 30, 40, 50], frio: [-25, -20, -18, -16, -15, -12, -10], caliente: [-8, -6, -5, -4, -2] },
    { s: 'hielo', su: function (m, kg) { return 'una bolsa de hielo de ' + masa(m, kg); }, ms: [500, 1000, 2000], kg: true, frio: [-25, -20, -18, -15], caliente: [-10, -8, -5, -4, -2] }
  ];
  // Una cosa, con su masa y sus temperaturas. «enfria»: de caliente a frío. Se busca que la cuenta
  // salga de cabeza; enKg: sólo las que se dicen en kg; chicas: sólo las de menos de 1 kg.
  function cosa(o) {
    o = o || {};
    var lista = COSAS.filter(function (c) {
      if (o.s && c.s !== o.s) return false;
      if (o.sinHielo && c.s === 'hielo') return false;
      if (o.hielo && c.s !== 'hielo') return false;
      if (o.enKg && !c.kg) return false;
      return true;
    });
    for (var i = 0; i < 40; i++) {
      var c = azar(lista), ms = c.ms.filter(function (m) { return o.enKg ? m >= 1000 : (o.chicas ? m < 1000 : true); });
      if (!ms.length) continue;
      var m = azar(ms), ti = azar(o.enfria ? c.caliente : c.frio), tf = azar(o.enfria ? c.frio : c.caliente);
      if (ti === tf) continue;
      if (!amable(m, tf - ti, c.s, o.enJ)) continue;
      var kg = o.enKg || (m >= 1000 && c.kg);
      return { c: c, s: c.s, m: m, ti: ti, tf: tf, kg: kg, dicho: c.su(m, kg) };
    }
    return null;
  }
  // La cuenta en el pizarrón: Q = 200 × 0.11 × (70 − 20) = 200 × 0.11 × 50 = 1,100 cal.
  function cuentaQ(m, s, ti, tf, enJ) {
    var ce = enJ ? TABLA[s].J : TABLA[s].cal, u = enJ ? 'J' : 'cal', d = tf - ti;
    return 'Q = ' + fmt(m) + ' × ' + ce + ' × (' + fmt(tf) + ' − ' + pn(ti) + ') = ' + fmt(m) + ' × ' + ce + ' × ' + pn(d) +
      ' = <b>' + con(calor(m, s, d, enJ), u) + '</b>';
  }
  var CALIENTA = ['Calientas {X} de {I} a {F}.', '{X} se calienta de {I} a {F}.'];
  var ENFRIA = ['{X} se enfría de {I} a {F}.', 'Dejas enfriar {X}, de {I} a {F}.'];
  function frase(lista, x) { return cap(azar(lista).replace('{X}', x.dicho).replace('{I}', gC(x.ti)).replace('{F}', gC(x.tf))); }
  function conCe(x, enJ, pregunta) { return 'Con ' + ceTexto(x.s, enJ) + ', ' + pregunta; }
  // Las falsas de Q (que se calienta o se enfría).
  function falsasQ(x, enJ, q) {
    var u = enJ ? 'J' : 'cal', d = x.tf - x.ti;
    return [
      si(calor(x.m, x.s, x.tf, enJ), { h: con(calor(x.m, x.s, x.tf, enJ), u), err: 'Usaste ' + TF + '. Va el cambio: ' + TF + ' − ' + TI + ' = ' + fmt(x.tf) + ' − ' + pn(x.ti) + ' = ' + gC(d) + '.' }),
      si(calor(x.m, x.s, x.tf + x.ti, enJ), { h: con(calor(x.m, x.s, x.tf + x.ti, enJ), u), err: 'Las temperaturas se restan: ' + TF + ' − ' + TI + '.' }),
      { h: con(-q, u), err: q > 0 ? 'El signo: ' + TF + ' − ' + TI + ' = ' + gC(d) + ' es positivo, porque gana calor.' : 'Falta el signo: ' + TF + ' − ' + TI + ' = ' + gC(d) + '. Q sale negativo porque cede calor.' },
      x.kg ? si(r6(q / 1000), { h: con(r6(q / 1000), u), err: 'La masa va en gramos, porque la tabla es por gramo: ' + masa(x.m, true) + ' = ' + con(x.m, 'g') + '.' })
        : si(r6(q / 1000), { h: con(r6(q / 1000), u), err: 'La masa va en gramos, no en kg: la tabla de ' + CE + ' es por gramo.' }),
      x.s !== 'agua' ? si(r6(x.m * d), { h: con(r6(x.m * d), u), err: 'Falta multiplicar por el ' + CE + ' del ' + x.s + '.' }) : null
    ];
  }
  function pasosQ(x, enJ, que) {
    var p = ['Datos: m = ' + con(x.m, 'g') + ', ' + ceTexto(x.s, enJ) + ', ' + TI + ' = ' + gC(x.ti) + ' y ' + TF + ' = ' + gC(x.tf) + '. Buscas Q.'];
    if (x.kg) p[0] = 'La masa, en gramos: ' + pasaKg(x.m / 1000) + '.';
    p.push(cuentaQ(x.m, x.s, x.ti, x.tf, enJ) + '.' + (que ? ' ' + que : ''));
    return p;
  }
  // Nivel 1: el calor para calentar algo, en cal.
  function qCalienta() {
    var x = cosa({ chicas: true }); if (!x) return null;
    var q = calor(x.m, x.s, x.tf - x.ti);
    return {
      en: frase(CALIENTA, x) + ' ' + conCe(x, false, azar(['¿cuánto calor recibe?', '¿cuánto calor gana?', '¿cuánto vale Q?'])),
      ok: con(q, 'cal'),
      falsas: falsasQ(x, false, q),
      pasos: pasosQ(x, false, 'Es positivo: gana calor.'),
      datos: { tipo: 'q', s: x.s, m: x.m, ti: x.ti, tf: x.tf, u: 'cal', pide: 'q' }
    };
  }
  // Nivel 2: el calor que cede al enfriarse: Q negativo.
  function qEnfria() {
    var x = cosa({ enfria: true, chicas: true }); if (!x) return null;
    var q = calor(x.m, x.s, x.tf - x.ti);
    return {
      en: frase(ENFRIA, x) + ' ' + conCe(x, false, '¿cuánto vale Q, con su signo?'),
      ok: con(q, 'cal'),
      falsas: falsasQ(x, false, q),
      pasos: pasosQ(x, false, 'Es negativo: cede calor.'),
      datos: { tipo: 'q', s: x.s, m: x.m, ti: x.ti, tf: x.tf, u: 'cal', pide: 'q' }
    };
  }
  // Nivel 2: con el C_e en J/(g·°C): Q sale en J.
  function qJoules() {
    var x = cosa({ enJ: true, chicas: true, sinHielo: true }); if (!x) return null;
    var q = calor(x.m, x.s, x.tf - x.ti, true);
    var f = falsasQ(x, true, q);
    f.push({ h: con(q, 'cal'), err: 'Con el ' + CE + ' en ' + U_J + ', Q sale en joules.' });
    return {
      en: frase(CALIENTA, x) + ' ' + conCe(x, true, '¿cuánto calor recibe, en joules?'),
      ok: con(q, 'J'),
      falsas: f,
      pasos: pasosQ(x, true, ''),
      datos: { tipo: 'q', s: x.s, m: x.m, ti: x.ti, tf: x.tf, u: 'J', pide: 'q' }
    };
  }
  // Nivel 2: la masa en kg: primero a gramos.
  function qKg() {
    var x = cosa({ enKg: true, sinHielo: Math.random() < 0.7, enfria: Math.random() < 0.3 }); if (!x) return null;
    var q = calor(x.m, x.s, x.tf - x.ti), enfria = x.tf < x.ti;
    return {
      en: frase(enfria ? ENFRIA : CALIENTA, x) + ' ' + conCe(x, false, enfria ? '¿cuánto vale Q, con su signo?' : '¿cuánto calor recibe?'),
      ok: con(q, 'cal'),
      falsas: falsasQ(x, false, q),
      pasos: pasosQ(x, false, enfria ? 'Es negativo: cede calor.' : ''),
      datos: { tipo: 'q', s: x.s, m: x.m, ti: x.ti, tf: x.tf, u: 'cal', pide: 'q' }
    };
  }
  // Nivel 2 y 3: la masa, con el calor y las temperaturas.
  function qMasa(enJ) {
    return function () {
      var x = cosa({ chicas: true, enJ: enJ, sinHielo: enJ }); if (!x || x.s === 'agua' && enJ) return null;
      var d = x.tf - x.ti, q = calor(x.m, x.s, d, enJ), u = enJ ? 'J' : 'cal', ce = ceNum(x.s, enJ);
      if (d < 0 || [10, 20, 50, 100, 200].indexOf(d) < 0) return null;
      var cosaSin = x.dicho.replace(/ de [\d,.]+ (?:g|kg)$/, '').replace(/ con [\d,.]+ (?:g|kg) de /, ' con ');
      if (cosaSin === x.dicho) return null;
      var en = cap(cosaSin) + ' recibe ' + con(q, u) + ' y sube de ' + gC(x.ti) + ' a ' + gC(x.tf) + '. ' + conCe(x, enJ, '¿cuál es la masa' + (x.s === 'agua' ? ' del agua?' : '?'));
      var prod = r6(ce * d);
      return {
        en: en,
        ok: con(x.m, 'g'),
        falsas: [
          si(r6(q / d), { h: con(r6(q / d), 'g'), err: 'Falta dividir también entre el ' + CE + ': m = ' + fr('Q', CE + ' ' + DT) + '.' }, 100000),
          si(r6(q * ce / d), { h: con(r6(q * ce / d), 'g'), err: 'El ' + CE + ' divide: m = ' + fr('Q', CE + ' ' + DT) + '.' }),
          si(r6(q / ce), { h: con(r6(q / ce), 'g'), err: 'Falta dividir entre el cambio de temperatura, ' + gC(d) + '.' }, 100000),
          si(r6(q / (ce * x.tf)), { h: con(r6(q / (ce * x.tf)), 'g'), err: 'Usaste ' + TF + '. Va el cambio: ' + TF + ' − ' + TI + ' = ' + gC(d) + '.' }),
          si(r6(x.m / 1000), { h: con(r6(x.m / 1000), 'g'), err: 'La tabla es por gramo: la masa sale en gramos, ' + con(x.m, 'g') + '.' })
        ],
        pasos: ['Despeja: m = ' + fr('Q', CE + ' ' + DT) + '.',
          'm = ' + fr(fmt(q), TABLA[x.s][enJ ? 'J' : 'cal'] + ' × ' + fmt(d)) + ' = ' + fr(fmt(q), fmt(prod)) + ' = <b>' + con(x.m, 'g') + '</b>.'],
        datos: { tipo: 'q', s: x.s, m: x.m, ti: x.ti, tf: x.tf, u: u, q: q, pide: 'm' }
      };
    };
  }
  // Nivel 3: la temperatura final, con el calor que recibe o que cede.
  function qTFinal() {
    var enfria = Math.random() < 0.4;
    var x = cosa({ chicas: Math.random() < 0.6, enfria: enfria }); if (!x) return null;
    var d = x.tf - x.ti, q = calor(x.m, x.s, d), ce = ceNum(x.s), mc = r6(x.m * ce);
    var verbo = enfria ? 'cede ' + con(-q, 'cal') : 'recibe ' + con(q, 'cal');
    var en = cap(x.dicho) + ' está a ' + gC(x.ti) + ' y ' + verbo + '. ' + conCe(x, false, '¿a qué temperatura ' + (enfria ? 'queda?' : 'llega?'));
    return {
      en: en,
      ok: gC(x.tf),
      falsas: [
        { h: gC(Math.abs(d)), err: 'Eso es lo que ' + (enfria ? 'baja' : 'sube') + ': ' + TF + ' − ' + TI + ' = ' + gC(d) + '. Falta ' + (enfria ? 'restárselo a ' : 'sumárselo a ') + TI + '.' },
        { h: gC(x.ti - d), err: enfria ? 'Si cede calor, se enfría: ' + TF + ' = ' + fmt(x.ti) + ' − ' + fmt(-d) + '.' : 'Si recibe calor, se calienta: ' + TF + ' = ' + fmt(x.ti) + ' + ' + fmt(d) + '.' },
        x.s !== 'agua' ? si(r6(x.ti + q / x.m), { h: gC(r6(x.ti + q / x.m)), err: 'Falta el ' + CE + ': el cambio es ' + fr('Q', 'm ' + CE) + ' = ' + fr(fmt(q), fmt(mc)) + '.' }) : null,
        x.kg ? si(r6(x.ti + q / (x.m / 1000) / ce), { h: gC(r6(x.ti + q / (x.m / 1000) / ce)), err: 'La masa va en gramos: ' + masa(x.m, true) + ' = ' + con(x.m, 'g') + '.' }, 2000) : null,
        { h: gC(r6(x.tf + x.ti)), err: 'El cambio se le suma a ' + TI + ' una sola vez: ' + TF + ' = ' + TI + ' + ' + fr('Q', 'm ' + CE) + '.' }
      ],
      pasos: [(x.kg ? 'La masa, en gramos: ' + pasaKg(x.m / 1000) + '. ' : '') + 'Q = ' + con(q, 'cal') + (enfria ? ', negativo porque cede.' : '.') + ' Despeja: ' + TF + ' − ' + TI + ' = ' + fr('Q', 'm ' + CE) + ' = ' + fr(fmt(q), fmt(x.m) + ' × ' + TABLA[x.s].cal) + ' = ' + gC(d) + '.',
        TF + ' = ' + fmt(x.ti) + (d < 0 ? ' − ' + fmt(-d) : ' + ' + fmt(d)) + ' = <b>' + gC(x.tf) + '</b>.'],
      datos: { tipo: 'q', s: x.s, m: x.m, ti: x.ti, tf: x.tf, u: 'cal', q: q, pide: 'tf' }
    };
  }
  // Nivel 3: Q en cal y luego en J, con 1 cal = 4.18 J (agua).
  function qCalAJ() {
    var x = cosa({ s: 'agua' }); if (!x) return null;
    var d = x.tf - x.ti, q = calor(x.m, 'agua', d), j = r6(q * 4.18);
    if (d < 0 || cifras(q) > 1 || !limpio(j)) return null;
    return {
      en: frase(CALIENTA, x) + ' ¿Cuánto calor recibe, en joules? Usa ' + ceTexto('agua') + ' y 1' + NB + 'cal = 4.18' + NB + 'J.',
      ok: con(j, 'J'),
      falsas: [
        { h: con(q, 'J'), err: 'Ésas son calorías: con ' + CE + ' en ' + U_CAL + ', Q sale en cal. Falta multiplicar por 4.18.' },
        si(r6(x.m * x.tf * 4.18), { h: con(r6(x.m * x.tf * 4.18), 'J'), err: 'Usaste ' + TF + '. Va el cambio: ' + gC(d) + '.' }),
        si(r6(q / 1000 * 4.18), { h: con(r6(q / 1000 * 4.18), 'J'), err: 'La masa va en gramos: la tabla es por gramo.' }),
        si(r6(q * 418), { h: con(r6(q * 418), 'J'), err: '1 cal = 4.18 J: se multiplica por 4.18, no por 418.' }, 1e9)
      ],
      pasos: [(x.kg ? 'La masa, en gramos: ' + pasaKg(x.m / 1000) + '. ' : '') + cuentaQ(x.m, 'agua', x.ti, x.tf).replace(/<\/?b>/g, '') + '.',
        'A joules, con un paréntesis: ' + pasaCal(q).replace(/ = ([^=]*)$/, ' = <b>$1</b>') + '.'],
      datos: { tipo: 'q', s: 'agua', m: x.m, ti: x.ti, tf: x.tf, u: 'J', conv: true, pide: 'q' }
    };
  }
  // Nivel 3: el calor llega en J: primero a cal; luego, la temperatura final (agua).
  function qJaT() {
    var x = cosa({ s: 'agua' }); if (!x) return null;
    var d = x.tf - x.ti, q = calor(x.m, 'agua', d), j = r6(q * 4.18);
    if (d < 0 || cifras(q) > 1 || !limpio(j)) return null;
    var cosaSin = x.dicho;
    return {
      en: 'A ' + cosaSin + ', a ' + gC(x.ti) + ', una parrilla le da ' + con(j, 'J') + '. ¿A qué temperatura llega? Usa 1' + NB + 'cal = 4.18' + NB + 'J.',
      ok: gC(x.tf),
      falsas: [
        { h: gC(d), err: 'Eso es lo que sube. Falta sumarlo a la temperatura del principio, ' + gC(x.ti) + '.' },
        si(r6(x.ti + j / x.m), { h: gC(r6(x.ti + j / x.m)), err: 'Los joules primero pasan a calorías: ' + con(j, 'J') + ' = ' + con(q, 'cal') + '.' }),
        si(r6(j / x.m), { h: gC(r6(j / x.m)), err: 'Los joules primero pasan a calorías, y lo que sube se le suma a ' + gC(x.ti) + '.' }),
        { h: gC(x.ti - d), err: 'Si recibe calor, se calienta: se suma.' }
      ],
      pasos: [(x.kg ? 'La masa, en gramos: ' + pasaKg(x.m / 1000) + '. ' : '') + 'A calorías: ' + pasaJ(j) + '.',
        TF + ' − ' + TI + ' = ' + fr(fmt(q), fmt(x.m) + ' × 1') + ' = ' + gC(d) + ', así que ' + TF + ' = ' + fmt(x.ti) + ' + ' + fmt(d) + ' = <b>' + gC(x.tf) + '</b>.'],
      datos: { tipo: 'q', s: 'agua', m: x.m, ti: x.ti, tf: x.tf, u: 'J', q: j, conv: true, pide: 'tf' }
    };
  }
  // Nivel 3: el hielo, abajo de 0 °C: las temperaturas negativas se restan con cuidado.
  function qHielo() {
    var x = cosa({ hielo: true }); if (!x) return null;
    var d = x.tf - x.ti, q = calor(x.m, 'hielo', d);
    var f = falsasQ(x, false, q);
    f.push(si(calor(x.m, 'hielo', Math.abs(x.tf) + Math.abs(x.ti)), { h: con(calor(x.m, 'hielo', Math.abs(x.tf) + Math.abs(x.ti)), 'cal'), err: 'Con negativos: ' + TF + ' − ' + TI + ' = ' + fmt(x.tf) + ' − (' + fmt(x.ti) + ') = ' + fmt(x.tf) + ' + ' + fmt(-x.ti) + ' = ' + gC(d) + '.' }));
    f.push(si(calor(x.m, 'agua', d), { h: con(calor(x.m, 'agua', d), 'cal'), err: 'El ' + CE + ' del hielo es 0.5, no 1: el de 1 es el agua líquida.' }));
    return {
      en: frase(CALIENTA, x) + ' Sigue siendo hielo. ' + conCe(x, false, '¿cuánto calor recibe?'),
      ok: con(q, 'cal'),
      falsas: f,
      pasos: pasosQ(x, false, ''),
      datos: { tipo: 'q', s: 'hielo', m: x.m, ti: x.ti, tf: x.tf, u: 'cal', pide: 'q' }
    };
  }

  function genEspecifico(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(qCalienta, 'Calor específico');
    if (nivel === 2) return intenta(elige([qEnfria, qJoules, qMasa(false), qKg]), 'Calor específico');
    return intenta(elige([qTFinal, qTFinal, qMasa(true), qCalAJ, qJaT, qHielo]), 'Calor específico');
  }

  /* ==================================================================
     calor-equilibrio · m₁ C_e1 (T₁ − T_e) = m₂ C_e2 (T_e − T₂)
     ================================================================== */
  // Dos aguas que se mezclan. Cada situación, con sus masas (g; «kg»: se dicen en kg) y sus
  // temperaturas. Se arman al cargar todas las que dan una T_e entera, con al menos 2 °C de cada lado.
  var MEZCLAS = [
    { id: 'jarra', kg: false, m: [100, 150, 200, 250, 300, 400, 500, 600], cal: rango(50, 100, 5), fria: [15, 16, 18, 20, 22, 24, 25],
      f: ['En una jarra mezclas {M1} de agua a {T1} con {M2} de agua a {T2}.', 'Echas {M1} de agua a {T1} en un vaso con {M2} de agua a {T2}.'] },
    { id: 'cubeta', kg: true, m: [1000, 2000, 3000, 4000, 5000, 6000, 8000, 10000], cal: [40, 45, 50, 55, 60, 65, 70, 75, 80], fria: [10, 12, 14, 15, 16, 18, 20, 22, 25],
      f: ['En una cubeta mezclas {M1} de agua a {T1} con {M2} de agua a {T2}.', 'Para trapear, mezclas {M1} de agua a {T1} con {M2} a {T2}.'] },
    { id: 'tina', kg: true, m: [2000, 3000, 4000, 5000, 6000, 8000, 9000, 10000, 12000, 15000], cal: [50, 55, 60, 65, 70], fria: [15, 16, 18, 20, 22, 24], te: [33, 40],
      f: ['Para el baño de un bebé, mezclas {M1} de agua a {T1} con {M2} a {T2}.', 'En una tina mezclas {M1} de agua a {T1} con {M2} a {T2}.'] }
  ];
  var COMBOS_MEZCLA = [];
  MEZCLAS.forEach(function (s) {
    s.m.forEach(function (m1) {
      s.m.forEach(function (m2) {
        s.cal.forEach(function (t1) {
          s.fria.forEach(function (t2) {
            var te = r6((m1 * t1 + m2 * t2) / (m1 + m2));
            if (Math.abs(te - Math.round(te)) > 1e-9 || te - t2 < 2 || t1 - te < 2) return;
            if (s.te && (te < s.te[0] || te > s.te[1])) return;
            COMBOS_MEZCLA.push({ s: s, m1: m1, m2: m2, t1: t1, t2: t2, te: te });
          });
        });
      });
    });
  });
  function dicho(s, m) { return s.kg ? con(m / 1000, 'kg') : con(m, 'g'); }
  function mezcla(iguales) {
    var lista = COMBOS_MEZCLA.filter(function (c) { return iguales ? c.m1 === c.m2 : c.m1 !== c.m2; });
    var c = azar(lista);
    var en = azar(c.s.f).replace('{M1}', dicho(c.s, c.m1)).replace('{T1}', gC(c.t1)).replace('{M2}', dicho(c.s, c.m2)).replace('{T2}', gC(c.t2));
    return { c: c, en: en };
  }
  // «Cede = gana», reducido: 200 (80 − T_e) = 600 (T_e − 20) → entre 200: (80 − T_e) = 3 (T_e − 20).
  function coef(a) { return a === 1 ? '' : fmt(a) + ' '; }
  function pasosIgualar(k1, t1, k2, t2, te, quien1, quien2) {
    var g = mcd(Math.round(k1 * 1000), Math.round(k2 * 1000)) / 1000, a = r6(k1 / g), b = r6(k2 / g);
    var dicho1 = quien1 + ' cede ' + fmt(k1) + ' (' + fmt(t1) + ' − ' + TE + ')', dicho2 = quien2 + ' gana ' + fmt(k2) + ' (' + TE + ' − ' + fmt(t2) + ')';
    var reducida = g !== 1 ? ', o sea, ' + coef(a) + '(' + fmt(t1) + ' − ' + TE + ') = ' + coef(b) + '(' + TE + ' − ' + fmt(t2) + ')' : '';
    return [cap(dicho1) + '; ' + dicho2 + '.',
      'Cede = gana: ' + fmt(k1) + ' (' + fmt(t1) + ' − ' + TE + ') = ' + fmt(k2) + ' (' + TE + ' − ' + fmt(t2) + ')' + reducida + '.',
      fmt(r6(a * t1 + b * t2)) + ' = ' + fmt(r6(a + b)) + TE + ', así que ' + TE + ' = <b>' + gC(te) + '</b>.'];
  }
  // Nivel 1: dos aguas de la misma masa: T_e es el promedio.
  function eqIgual() {
    var x = mezcla(true), c = x.c;
    return {
      en: x.en + ' ¿A qué temperatura queda el agua?',
      ok: gC(c.te),
      falsas: [
        { h: gC(c.t1 + c.t2), err: 'Las temperaturas no se suman: ' + TE + ' queda entre ' + gC(c.t2) + ' y ' + gC(c.t1) + '.' },
        { h: gC(c.t1 - c.t2), err: 'Ésa es la diferencia. Con la misma masa, ' + TE + ' queda justo a la mitad.' },
        si(r6((c.t1 - c.t2) / 2), { h: gC(r6((c.t1 - c.t2) / 2)), err: 'Ésa es la mitad de la diferencia: falta sumársela a ' + gC(c.t2) + '.' }),
        { h: gC(c.t1), err: 'El agua caliente se enfría y la fría se calienta: las dos quedan en medio.' }
      ],
      pasos: ['Las dos son agua y tienen la misma masa: lo que baja una lo sube la otra.',
        TE + ' = ' + fr(fmt(c.t1) + ' + ' + fmt(c.t2), '2') + ' = <b>' + gC(c.te) + '</b>.'],
      datos: { tipo: 'te', k1: c.m1, t1: c.t1, k2: c.m2, t2: c.t2, pide: 'te' }
    };
  }
  // Nivel 1 y 2: el calor que cede el agua caliente, si ya se sabe T_e.
  function eqCede(iguales) {
    return function () {
      var x = mezcla(iguales), c = x.c, q = r6(c.m1 * (c.t1 - c.te));
      var m1 = con(c.m1, 'g');
      return {
        en: x.en + ' Queda a ' + gC(c.te) + '. ¿Cuánto calor cede la caliente?',
        ok: con(q, 'cal'),
        falsas: [
          si(r6(c.m1 * (c.t1 - c.t2)), { h: con(r6(c.m1 * (c.t1 - c.t2)), 'cal'), err: 'La caliente no baja hasta ' + gC(c.t2) + ': baja hasta ' + TE + ' = ' + gC(c.te) + '.' }),
          si(r6(c.m1 * c.te), { h: con(r6(c.m1 * c.te), 'cal'), err: 'Va el cambio de temperatura: ' + gC(c.t1) + ' − ' + gC(c.te) + '.' }),
          si(r6(c.m1 * c.t1), { h: con(r6(c.m1 * c.t1), 'cal'), err: 'Va el cambio de temperatura, no ' + T1 + ': ' + fmt(c.t1) + ' − ' + fmt(c.te) + '.' }),
          c.s.kg ? si(r6(q / 1000), { h: con(r6(q / 1000), 'cal'), err: 'La masa va en gramos: ' + dicho(c.s, c.m1) + ' = ' + m1 + '.' }) : null,
          si(r6(c.m2 * (c.t1 - c.te)), c.m2 !== c.m1 ? { h: con(r6(c.m2 * (c.t1 - c.te)), 'cal'), err: 'Ésa no es su masa: la caliente es la de ' + dicho(c.s, c.m1) + '.' } : null)
        ],
        pasos: [(c.s.kg ? 'La masa, en gramos: ' + pasaKg(c.m1 / 1000) + '. ' : '') + 'La caliente baja de ' + gC(c.t1) + ' a ' + gC(c.te) + '.',
          'Cede ' + fmt(c.m1) + ' × 1 × (' + fmt(c.t1) + ' − ' + fmt(c.te) + ') = <b>' + con(q, 'cal') + '</b>, lo mismo que gana la fría: ' + fmt(c.m2) + ' × (' + fmt(c.te) + ' − ' + fmt(c.t2) + ') = ' + con(q, 'cal') + '.'],
        datos: { tipo: 'qe', m: c.m1, c: 1, de: c.t1, a: c.te, otro: { m: c.m2, c: 1, de: c.t2, a: c.te }, pide: 'q' }
      };
    };
  }
  // Nivel 2: dos aguas de distinta masa.
  function eqDistinta() {
    var x = mezcla(false), c = x.c;
    var prom = r6((c.t1 + c.t2) / 2), cruz = r6((c.m2 * c.t1 + c.m1 * c.t2) / (c.m1 + c.m2));
    return {
      en: x.en + ' ¿A qué temperatura queda el agua?',
      ok: gC(c.te),
      falsas: [
        si(prom, { h: gC(prom), err: 'El promedio sólo vale con la misma masa. Aquí la de ' + dicho(c.s, Math.max(c.m1, c.m2)) + ' jala más a ' + TE + '.' }),
        si(cruz, { h: gC(cruz), err: 'Cruzaste las masas: la de ' + dicho(c.s, c.m1) + ' es la que está a ' + gC(c.t1) + '.' }),
        { h: gC(c.t1 - c.te), err: 'Eso es lo que baja la caliente. ' + TE + ' = ' + gC(c.t1) + ' − ' + gC(c.t1 - c.te) + '.' },
        { h: gC(c.te - c.t2), err: 'Eso es lo que sube la fría. ' + TE + ' = ' + gC(c.t2) + ' + ' + gC(c.te - c.t2) + '.' }
      ],
      pasos: ['Las dos son agua: el ' + CE + ' es el mismo y se cancela.'].concat(pasosIgualar(c.m1, c.t1, c.m2, c.t2, c.te, 'la caliente', 'la fría').slice(1)),
      datos: { tipo: 'te', k1: c.m1, t1: c.t1, k2: c.m2, t2: c.t2, pide: 'te' }
    };
  }
  // Un metal en agua. Se arman al cargar todos los que dan T_e entera: el metal caliente (del agua
  // caliente o hirviendo, de 60 °C a 100 °C) en agua de la llave, o el metal frío en agua caliente.
  var METALES = [
    { s: 'hierro', su: [['un bloque de hierro', 'lo'], ['una pieza de hierro', 'la'], ['una barra de hierro', 'la']] },
    { s: 'cobre', su: [['un bloque de cobre', 'lo'], ['una pieza de cobre', 'la']] },
    { s: 'vidrio', su: [['unas canicas de vidrio', 'las']], total: true },
    { s: 'plomo', su: [['unos plomos de pesca', 'los']], total: true },
    { s: 'aluminio', su: [['un bloque de aluminio', 'lo'], ['una pieza de aluminio', 'la']] }
  ];
  var M_METAL = [50, 100, 150, 200, 250, 300, 400, 500, 600, 800, 1000];
  var M_AGUA = rango(50, 1000, 50);
  var COMBOS_METAL = [];
  METALES.forEach(function (me) {
    var n = TABLA[me.s].ncal;
    M_METAL.forEach(function (m1) {
      var k = r6(m1 * n / 1000);
      M_AGUA.forEach(function (m2) {
        // El metal caliente en agua de la llave, y el metal a temperatura ambiente en agua caliente.
        rango(60, 100, 5).forEach(function (t1) {
          rango(12, 28).forEach(function (t2) { prueba(t1, t2, true); });
        });
        rango(15, 25).forEach(function (t1) {
          rango(50, 95, 5).forEach(function (t2) { prueba(t1, t2, false); });
        });
        function prueba(t1, t2, caliente) {
          var te = r6((k * t1 + m2 * t2) / (k + m2));
          if (Math.abs(te - Math.round(te)) > 1e-9 || Math.abs(te - t2) < 2 || Math.abs(t1 - te) < 3) return;
          if (!exacto(k) || cifras(k) > 3) return;
          COMBOS_METAL.push({ me: me, s: me.s, m1: m1, k: k, m2: m2, t1: t1, t2: t2, te: te, caliente: caliente });
        }
      });
    });
  });
  function metal() {
    var c = azar(COMBOS_METAL), su = azar(c.me.su), lo = su[1];
    var nombre = c.me.total ? su[0] + ', de ' + con(c.m1, 'g') + ' en total' : su[0] + ' de ' + con(c.m1, 'g');
    var agua = (c.m2 <= 300 ? 'un vaso con ' : 'una olla con ') + con(c.m2, 'g') + ' de agua a ' + gC(c.t2);
    var en = c.caliente
      ? 'Sacas ' + nombre + ' del agua ' + (c.t1 === 100 ? 'hirviendo' : 'caliente') + ', a ' + gC(c.t1) + ', y ' + lo + ' metes en ' + agua + '.'
      : 'Metes ' + nombre + ', a ' + gC(c.t1) + ', en ' + agua + '.';
    return { c: c, en: en, ce: ceTexto(c.s), nombre: nombre, lo: lo, agua: agua };
  }
  // Nivel 2: con T_e, el calor que gana el agua (o cede el metal, que es lo mismo).
  function eqCalorMetal() {
    var x = metal(), c = x.c, q = r6(Math.abs(c.m2 * (c.te - c.t2)));
    var aguaGana = c.caliente, pideAgua = Math.random() < 0.5;
    var quien = pideAgua ? 'el agua' : 'el ' + c.s;
    var verbo = (pideAgua === aguaGana) ? 'gana' : 'cede';
    var dTm = Math.abs(c.t1 - c.te), dTa = Math.abs(c.te - c.t2);
    return {
      en: x.en + ' Quedan a ' + gC(c.te) + '. Con ' + x.ce + ', ¿cuánto calor ' + verbo + ' ' + quien + '?',
      ok: con(q, 'cal'),
      falsas: [
        si(r6(c.m2 * dTm), { h: con(r6(c.m2 * dTm), 'cal'), err: 'Mezclaste: con la masa del agua va el cambio del agua, ' + gC(dTa) + '.' }),
        si(r6(c.k * dTa), { h: con(r6(c.k * dTa), 'cal'), err: 'Mezclaste: con la masa y el ' + CE + ' del ' + c.s + ' va su cambio, ' + gC(dTm) + '.' }),
        si(r6(c.m1 * dTm), { h: con(r6(c.m1 * dTm), 'cal'), err: 'Falta el ' + CE + ' del ' + c.s + ': ' + fmt(c.m1) + ' × ' + TABLA[c.s].cal + ' × ' + fmt(dTm) + '.' }),
        si(r6(c.m2 * c.te), { h: con(r6(c.m2 * c.te), 'cal'), err: 'Va el cambio de temperatura, no ' + TE + '.' }),
        si(r6(c.m2 * Math.abs(c.t1 - c.t2)), { h: con(r6(c.m2 * Math.abs(c.t1 - c.t2)), 'cal'), err: 'El agua no llega a ' + gC(c.t1) + ': se queda en ' + TE + ' = ' + gC(c.te) + '.' })
      ],
      pasos: ['Lo que cede uno lo gana el otro: el agua, ' + fmt(c.m2) + ' × 1 × ' + fmt(dTa) + ' = ' + con(q, 'cal') + '.',
        'El ' + c.s + ', ' + fmt(c.m1) + ' × ' + TABLA[c.s].cal + ' × ' + fmt(dTm) + ' = ' + con(q, 'cal') + '. ' + cap(quien) + ' ' + verbo + ' <b>' + con(q, 'cal') + '</b>.'],
      datos: { tipo: 'qe', m: c.m2, c: 1, de: c.t2, a: c.te, otro: { m: c.m1, c: ceNum(c.s), de: c.t1, a: c.te }, pide: 'q' }
    };
  }
  // Nivel 3: la T_e de un metal en agua.
  function eqTeMetal() {
    var x = metal(), c = x.c;
    var sinCe = r6((c.m1 * c.t1 + c.m2 * c.t2) / (c.m1 + c.m2)), prom = r6((c.t1 + c.t2) / 2);
    var signo = c.k !== c.m2 ? r6((c.k * c.t1 - c.m2 * c.t2) / (c.k - c.m2)) : NaN;
    var hasta = r6(c.t2 + c.k * (c.t1 - c.t2) / c.m2);
    var pc = pasosIgualar(c.caliente ? c.k : c.m2, c.caliente ? c.t1 : c.t2, c.caliente ? c.m2 : c.k, c.caliente ? c.t2 : c.t1, c.te,
      c.caliente ? 'el ' + c.s : 'el agua', c.caliente ? 'el agua' : 'el ' + c.s);
    return {
      en: x.en + ' Con ' + x.ce + ', ¿a qué temperatura quedan?',
      ok: gC(c.te),
      falsas: [
        si(sinCe, { h: gC(sinCe), err: 'Falta el ' + CE + ' del ' + c.s + ': cede ' + fmt(c.m1) + ' × ' + TABLA[c.s].cal + ' por cada grado.' }),
        si(prom, { h: gC(prom), err: 'El promedio sólo vale con la misma masa y la misma sustancia.' }),
        signo > 0 && signo < 1000 ? si(signo, { h: gC(signo), err: 'Revisa el orden de las restas: ' + TE + ' tiene que quedar entre ' + gC(Math.min(c.t1, c.t2)) + ' y ' + gC(Math.max(c.t1, c.t2)) + '.' }) : null,
        { h: gC(Math.abs(c.t1 - c.te)), err: 'Eso es lo que ' + (c.caliente ? 'baja' : 'sube') + ' el ' + c.s + '. ' + TE + ' es la temperatura a la que quedan.' },
        { h: gC(Math.abs(c.te - c.t2)), err: 'Eso es lo que ' + (c.caliente ? 'sube' : 'baja') + ' el agua. ' + TE + ' es la temperatura a la que quedan.' },
        hasta !== c.te && hasta > 0 && hasta < 100 ? si(hasta, { h: gC(hasta), err: 'El ' + c.s + ' no llega a ' + gC(c.t2) + ': los dos se encuentran en ' + TE + '.' }) : null
      ],
      pasos: ['El ' + c.s + ': ' + fmt(c.m1) + ' × ' + TABLA[c.s].cal + ' = ' + fmt(c.k) + ' cal por cada grado; el agua: ' + fmt(c.m2) + ' × 1 = ' + fmt(c.m2) + '.'].concat(pc),
      datos: { tipo: 'te', k1: c.k, t1: c.t1, k2: c.m2, t2: c.t2, pide: 'te' }
    };
  }
  // Nivel 3: ¿a qué temperatura estaba el metal?
  function eqT1Metal() {
    var x = metal(), c = x.c;
    if (!c.caliente) return null;
    var baja = r6(c.m2 * (c.te - c.t2) / c.k);
    var en = 'Calientas ' + x.nombre + ' en agua y ' + x.lo + ' metes en ' + x.agua +
      '. Quedan a ' + gC(c.te) + '. Con ' + x.ce + ', ¿a qué temperatura estaba el ' + c.s + '?';
    return {
      en: en,
      ok: gC(c.t1),
      falsas: [
        { h: gC(baja), err: 'Eso es lo que bajó el ' + c.s + '. Falta sumárselo a ' + TE + ': ' + fmt(c.te) + ' + ' + fmt(baja) + '.' },
        si(r6(c.te + c.m2 * (c.te - c.t2) / c.m1), { h: gC(r6(c.te + c.m2 * (c.te - c.t2) / c.m1)), err: 'Falta el ' + CE + ' del ' + c.s + ': ' + fmt(c.m1) + ' × ' + TABLA[c.s].cal + ' = ' + fmt(c.k) + '.' }),
        c.te - baja > 0 ? { h: gC(r6(c.te - baja)), err: 'El ' + c.s + ' estaba más caliente: cedió calor. Se suma: ' + fmt(c.te) + ' + ' + fmt(baja) + '.' } : null,
        si(r6(c.t2 + baja), { h: gC(r6(c.t2 + baja)), err: 'Lo que bajó el ' + c.s + ' se cuenta desde ' + TE + ', no desde la temperatura del agua.' })
      ],
      pasos: ['El agua gana ' + fmt(c.m2) + ' × 1 × (' + fmt(c.te) + ' − ' + fmt(c.t2) + ') = ' + con(r6(c.m2 * (c.te - c.t2)), 'cal') + '; el ' + c.s + ' cede lo mismo.',
        fmt(c.k) + ' (' + T1 + ' − ' + fmt(c.te) + ') = ' + fmt(r6(c.m2 * (c.te - c.t2))) + ', así que ' + T1 + ' − ' + fmt(c.te) + ' = ' + fmt(baja) + ' y ' + T1 + ' = <b>' + gC(c.t1) + '</b>.'],
      datos: { tipo: 'te', k1: c.k, t1: c.t1, k2: c.m2, t2: c.t2, te: c.te, pide: 't1' }
    };
  }

  function genEquilibrio(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(elige([eqIgual, eqIgual, eqCede(true)]), 'Equilibrio');
    if (nivel === 2) return intenta(elige([eqDistinta, eqDistinta, eqCede(false)]), 'Equilibrio');
    return intenta(elige([eqTeMetal, eqTeMetal, eqT1Metal, eqCalorMetal]), 'Equilibrio');
  }

  M.GENERADORES['calor-escalas'] = genEscalas;
  M.GENERADORES['calor-especifico'] = genEspecifico;
  M.GENERADORES['calor-equilibrio'] = genEquilibrio;

  // Para las pruebas: los formatos, la tabla, las combinaciones y el filtro de lo ya resuelto.
  M.calor = {
    fmt: fmt, exacto: exacto, repite: repite, cantidades: cantidades, huella: huella, claveTexto: claveTexto,
    TABLA: TABLA, COMBOS_MEZCLA: COMBOS_MEZCLA, COMBOS_METAL: COMBOS_METAL,
    YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA
  };
})();
