/*
 * ejercicios-fluidos-movimiento.js — Física, semana 23: «Fluidos en movimiento».
 * Generadores para la práctica sin fin y el reto relámpago.
 *
 * Se carga después de ejercicios-motor.js y ejercicios-fisica.js: usa los ayudantes de M.fisica (armar,
 * azar…). Sale del temario de la UNAM, tema 7 (7.1.5, 7.2.1, 7.2.2 y 7.2.3). No hay hoja de Gil para este
 * tema: las letras son las de Densidad y presión y las de Pérez Montiel. Aquí P es la presión, en Pa; ρ, la
 * densidad (el agua, 1,000 kg/m³); G, el gasto; el peso, F = mg, con g = 10 m/s². Cuatro generadores con
 * cuentas, con tres niveles cada uno, y uno de concepto:
 *
 *   fm-gasto        el gasto: G = V/t y G = Av.
 *                   1 · G = V/t y sus despejes (V = Gt, t = V/G); de L/s a m³/s y de m³/s a L/s (con un
 *                       paréntesis: 1 m³ = 1,000 L)
 *                   2 · el tiempo en minutos (con un paréntesis); G = Av con el área en cm² (con un paréntesis
 *                       al cuadrado: 1 m² = 10,000 cm²); un canal (ancho por hondo por rapidez); v = G/A
 *                   3 · la sección de un tubo, A = G/v; el gasto de una masa de agua (V = m/ρ); cuánto tarda
 *                       en llenar algo una manguera de área y rapidez dadas; cuántos minutos tarda
 *   fm-continuidad  la ecuación de continuidad: A₁v₁ = A₂v₂.
 *                   1 · con las dos áreas (se angosta o se ensancha); con la razón de las áreas («la mitad»)
 *                   2 · con la razón de los diámetros («a la mitad»: el área, a la cuarta parte); con dos
 *                       diámetros en cm; el área de una boquilla; la rapidez en lo ancho
 *                   3 · con radios; un tubo que se ensancha, con diámetros; la rapidez en un tramo desde el
 *                       gasto en L/s; cuántas veces más rápido; qué diámetro da una rapidez
 *   fm-bernoulli    el principio de Bernoulli en un tubo horizontal con agua: P₁ − P₂ = ρ(v₂² − v₁²)/2, con
 *                   ρ/2 = 500.
 *                   1 · dónde es mayor la presión (con rapideces o con áreas); cuánto baja la presión
 *                   2 · la presión en lo angosto (P₂ = P₁ menos lo que baja); la presión donde el tubo se
 *                       ensancha (sube)
 *                   3 · con las áreas o con el diámetro: primero la continuidad y luego Bernoulli; la rapidez
 *                       en lo angosto desde lo que baja la presión (cuadrados exactos)
 *   fm-torricelli   el teorema de Torricelli: v² = 2gh, con h la profundidad bajo la superficie, y luego la
 *                   raíz, como en MRUA.
 *                   1 · la rapidez de salida; la profundidad que da una rapidez
 *                   2 · la profundidad desde dos alturas (en m o en cm); qué pasa a cuatro, nueve o 16 veces
 *                       la profundidad; a qué altura del piso va el agujero
 *                   3 · la botella con agujero, terminada: hasta dónde llega el chorro (cae como en MRUA,
 *                       d = 5t², y avanza como en MRU, d = vt); el gasto que sale por un agujero
 *   fm-ideas        concepto: Bernoulli en la vida diaria (la manguera, las hojas de papel, la cortina del baño,
 *                   el techo de lámina, el atomizador, el ala, el Venturi), la viscosidad, la tensión
 *                   superficial y la capilaridad. Tiene pocas versiones por naturaleza y no cuenta para el
 *                   mínimo de 200 enunciados. Recuerda las que ya salieron en cada nivel para no repetirlas en
 *                   una tanda.
 *
 * Números para hacer de cabeza (Gil enseña sin calculadora): datos de a lo más cuatro cifras significativas;
 * respuestas y opciones falsas exactas, con a lo más dos decimales. En Torricelli, rapideces enteras: la
 * profundidad es v²/20, siempre exacta, y la raíz sale exacta; el tiempo de caída, también (t = k/10). Las
 * unidades se pasan con paréntesis, como en Conversiones; los cm², con el paréntesis al cuadrado. Cada opción
 * falsa es un error real, con su explicación. En la continuidad, el gasto es el mismo en los dos tramos; en
 * Bernoulli, la presión baja donde la rapidez sube. Lo que la lección ya resuelve no sale aquí: ver
 * YA_RESUELTOS. M.fluidosMovimiento queda expuesto para las pruebas y para la tarea.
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
  // El número y su unidad, con un espacio que no se parte (F.juntar no une «L/s» ni «m³/s»).
  function con(x, u) { return fmt(x) + NB + u; }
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
  // Un error de ceros: por 10 o entre 10, como salga limpio.
  function ceros(x, u, err) {
    var k = azar([10, 0.1]), y = r6(x * k);
    if (!limpio(y, 1e7)) { y = r6(x / k); if (!limpio(y, 1e7)) return null; }
    return { h: con(y, u), err: err };
  }
  function dentroDe(lista, rango) { return lista.filter(function (x) { return x >= rango[0] && x <= rango[1]; }); }
  function plantilla(t, v) { return t.replace(/\{(\w+)\}/g, function (_, k) { return v[k]; }); }
  function sub(x, i) { return x + '<sub>' + i + '</sub>'; }
  var A1 = sub('A', 1), A2 = sub('A', 2), V1 = sub('v', 1), V2 = sub('v', 2), P1 = sub('P', 1), P2 = sub('P', 2);
  var D2 = sub('d', 2);

  // Las unidades se pasan con paréntesis, como en Conversiones: uno para los L y los m³ (1 m³ = 1,000 L), uno
  // para los minutos y uno al cuadrado para los cm² (1 m = 100 cm, así que 1 m² = 10,000 cm²).
  function par(html) { return '<span class="conv-pot"><span class="conv-par">(</span>' + html + '<span class="conv-par">)</span></span>'; }
  function parCuadrado(html) {
    return '<span class="conv-pot"><span class="conv-par">(</span>' + html + '<span class="conv-par">)</span><span class="conv-exp">2</span></span>';
  }
  function tacha(u) { return '<span class="conv-u conv-u--tachada">' + u + '</span>'; }
  var M3_DE_L = par(fr('1' + NB + 'm³', '1,000' + NB + tacha('L')));
  var L_DE_M3 = par(fr('1,000' + NB + 'L', '1' + NB + tacha('m³')));
  var S_DE_MIN = par(fr('60' + NB + 's', '1' + NB + tacha('min')));
  var M_DE_CM = parCuadrado(fr('1' + NB + 'm', '100' + NB + tacha('cm')));
  var CM_DE_M = parCuadrado(fr('100' + NB + 'cm', '1' + NB + tacha('m')));
  function fin(x, u, fuerte) { var r = con(x, u); return fuerte ? b(r) : r; }
  function pasaLs(G, fuerte) { return fmt(G) + NB + fr(tacha('L'), 's') + NB + M3_DE_L + ' = ' + fin(G / 1000, 'm³/s', fuerte); }
  function pasaM3s(x, fuerte) { return fmt(x) + NB + fr(tacha('m³'), 's') + NB + L_DE_M3 + ' = ' + fin(x * 1000, 'L/s', fuerte); }
  function pasaMin(k) { return fmt(k) + NB + tacha('min') + NB + S_DE_MIN + ' = ' + con(60 * k, 's'); }
  function pasaCm2(a) { return fmt(a) + NB + tacha('cm') + '²' + NB + M_DE_CM + ' = ' + fr(fmt(a), '10,000') + NB + 'm² = ' + con(a / 10000, 'm²'); }
  function pasaM2(x, fuerte) { return fmt(x) + NB + tacha('m') + '²' + NB + CM_DE_M + ' = ' + fin(x * 10000, 'cm²', fuerte); }

  /* ---------- Lo que ya está resuelto en la lección no sale aquí ----------
     Huella de un ejercicio: sus cantidades, cada una con su papel, ya en las unidades de la lista, ordenadas y
     unidas con «|». Los papeles y sus unidades:
       el gasto      V (volumen, L), G (gasto, L/s; los m³/s ya pasados a L/s), t (tiempo, s; los minutos ya
                     pasados a s), m (masa de agua, kg), A (sección, cm²; los m² ya pasados a cm²), v (rapidez,
                     m/s), w y p (ancho y hondo de un canal, m);
       dos tramos    A1 y A2 (las secciones, cm²), v1 y v2 (las rapideces, m/s), d1 y d2 (los diámetros, cm; si
                     el ejercicio da radios, se anotan sus diámetros), kd (d1/d2, la razón de los diámetros),
                     ka (A1/A2, la razón de las áreas), kv (v2/v1, cuántas veces más rápido), P1 y P2 (las
                     presiones, Pa) y dP (P1 − P2, lo que baja la presión, Pa);
       un agujero    h (profundidad bajo la superficie, m), v (rapidez de salida, m/s), H (altura del agua sobre
                     el piso o el fondo, m), y (altura del agujero sobre el piso o el fondo, m; los cm ya pasados
                     a m), x (hasta dónde llega el chorro, m), tc (el tiempo de caída, s), a (área del agujero,
                     cm²), G (lo que sale, L/s), kh (cuántas veces más hondo) y v2 (la rapidez del otro agujero).
     Los números van como en JavaScript («0.5», «3.162278»), sin unidades ni comas. Una entrada junta todo lo que
     se dice de un mismo problema, con sus respuestas; puede traer de más, nunca de menos. Un ejercicio la repite
     si todas sus cantidades (datos y respuesta) están en ella, o si dos de sus datos están en ella aunque pregunte
     otra cosa: 300 cm² y 1 m/s es el tubo de la escena, aunque se pida otra cosa. Un dato que vale 0 no cuenta
     como dato. Una pregunta sin cantidades (las de concepto) se compara por su texto:
     «texto:<enunciado en minúsculas, sin etiquetas>». */
  var YA_RESUELTOS = [
    // La escena del tubo: de 300 cm² a 100 cm², de 1 m/s a 3 m/s; G = 0.03 m³/s = 30 L/s en los dos tramos;
    // 6,000 Pa y 2,000 Pa (las columnas de 0.6 m y 0.2 m); baja 4,000 Pa.
    'A1:300|A2:100|G:30|P1:6000|P2:2000|dP:4000|ka:3|kv:3|v1:1|v2:3',
    'A:300|G:30|v:1', 'A:100|G:30|v:3',
    // El gasto: la cubeta de 20 L en 10 s (2 L/s = 0.002 m³/s).
    'G:2|V:20|t:10',
    // La regla del diámetro: a la mitad del diámetro, la cuarta parte del área y cuatro veces la rapidez.
    'kd:2|kv:4',
    // Torricelli: la lista de la regla.
    'h:0.2|v:2', 'h:0.45|v:3', 'h:0.8|v:4', 'h:1.25|v:5', 'h:1.8|v:6',
    // La botella terminada (la escena y el puente): el agua a 1 m del piso, agujeros a 0.2, 0.5 y 0.8 m.
    'H:1|h:0.8|tc:0.2|v:4|x:0.8|y:0.2',
    'H:1|h:0.5|tc:0.316228|v:3.162278|x:1|y:0.5',
    'H:1|h:0.2|tc:0.4|v:2|x:0.8|y:0.8',
    // Cuidado: el diámetro a la tercera parte con 2 m/s (nueve veces: 18 m/s, no 6); 300 kg de agua en 10 s
    // (0.03 m³/s = 30 L/s, no 30 kg/s); los 1,200 L en 5 min (4 L/s, no 240).
    'kd:3|kv:9|v1:2|v2:18',
    'G:30|V:300|m:300|t:10',
    'G:4|V:1200|t:300',
    // Ejemplo 1: la manguera de 2 cm² a 1.5 m/s con boquilla de 0.5 cm² (0.3 L/s; 6 m/s; la cubeta de 15 L en
    // 50 s).
    'A1:2|A2:0.5|G:0.3|ka:4|kv:4|v1:1.5|v2:6',
    'A:2|G:0.3|v:1.5', 'A:0.5|G:0.3|v:6', 'A:2|G:0.3|V:15|t:50|v:1.5', 'G:0.3|V:15|t:50',
    // Ejemplo 2: agua a 2 m/s con 50,000 Pa; el diámetro baja a la mitad (8 m/s; baja 30,000 Pa; 20,000 Pa).
    'P1:50000|P2:20000|dP:30000|kd:2|kv:4|v1:2|v2:8'
  ];
  // No hay hoja de Gil para Fluidos en movimiento: la lista queda vacía.
  var DE_LA_HOJA = [];
  // La tarea del cuaderno (examenes-pdf/tarea-fluidos-movimiento.html): sus 131 huellas.
  var EN_LA_TAREA = [
    'A1:1.2|A2:0.006|v1:0.015|v2:3',
    'A1:140|A2:42|v1:0.45|v2:1.5',
    'A1:14|A2:42|v1:2.4|v2:0.8',
    'A1:14|A2:6|v1:0.9|v2:2.1',
    'A1:2.4|A2:0.4|G:0.36|v1:1.5|v2:9',
    'A1:21|A2:7|v1:2|v2:6',
    'A1:24|A2:9',
    'A1:27|A2:9|v1:0.9|v2:0.3|v2:2.7',
    'A1:28|A2:4|v1:0.9|v2:6.3',
    'A1:300000|A2:240000|G:12000|p:1.5|p:2|v1:0.4|v2:0.5|w:12|w:20',
    'A1:33|A2:22|v1:1.2|v2:1.8',
    'A1:350|A2:70|v1:0.25|v2:1.25',
    'A1:35|A2:14|dP:10500|v1:2|v2:5',
    'A1:36|A2:9|v1:0.35|v2:1.4',
    'A1:45|A2:9|v1:0.7|v2:3.5',
    'A1:56|A2:14|v1:0.75|v2:3',
    'A1:70|A2:35|v1:1.1|v2:2.2',
    'A1:7|A2:2|v1:1.2|v2:4.2',
    'A1:85|A2:17|v1:0.3|v2:1.5',
    'A1:9|A2:24|v1:3.2|v2:1.2',
    'A:0.6|G:0.42|v:7',
    'A:1.8|G:0.45|v:2.5',
    'A:12|G:2.1|v:1.75',
    'A:14|G:4.2|v:3',
    'A:180|G:27|v:1.5',
    'A:18|G:4.5|v:2.5',
    'A:2.5|G:0.55|V:1100|t:2000|v:2.2',
    'A:20|G:2.4|v:1.2',
    'A:24|G:1.8|v:0.75',
    'A:2|G:0.7|v:3.5',
    'A:2|G:0.9|v:4.5',
    'A:35|G:2.8|v:0.8',
    'A:3|G:0.54|G:5400|v:1.8',
    'A:45|G:5.4|v:1.2',
    'A:700|G:63|v:0.9',
    'A:7|G:1.4|v:2',
    'A:9|G:2.7|v:3',
    'G:0.15|V:108|t:720',
    'G:0.2',
    'G:0.35|V:14|t:40',
    'G:0.35|V:21|a:0.7|h:1.25|t:60|v:5',
    'G:0.45',
    'G:0.5|V:45000|t:90000',
    'G:0.75|V:27|t:36',
    'G:0.8|V:28|t:35',
    'G:1.2|V:84|m:84|t:70',
    'G:1.4|V:840|t:600',
    'G:1.5',
    'G:1.5|V:1050|t:700',
    'G:1.5|V:990|t:660',
    'G:1.6|V:88|t:55',
    'G:1.75|V:210|t:120',
    'G:14|V:4200|t:300',
    'G:2.25|V:1890|t:840',
    'G:2.25|V:63|t:28',
    'G:2.5|V:1350|t:540',
    'G:2.5|V:350|t:140',
    'G:2.7|V:135|t:50',
    'G:3.5|V:70|t:20',
    'G:35',
    'G:4.5|V:378|t:84',
    'G:4|V:1680|t:420',
    'G:6.5|V:91|t:14',
    'G:6|V:1260|t:210',
    'G:6|V:42|t:7',
    'G:7',
    'G:9|V:117|t:13',
    'H:0.34|h:0.2|v:2|y:0.14',
    'H:0.46|h:0.45|v:3|y:0.01',
    'H:1.05|h:0.8|v:4|y:0.25',
    'H:1.1|h:0.45|v:3|y:0.65',
    'H:1.3|h:1.25|tc:0.1|v:5|x:0.5|y:0.05',
    'H:1.5|h:0.8|v:4|y:0.7',
    'H:1.7|h:0.45|h:1.25|v:3|v:5|y:1.25',
    'H:2.05|h:0.8|tc:0.5|v:4|x:2|y:1.25',
    'H:2|h:0.2|tc:0.6|v:2|x:1.2|y:1.8',
    'H:3.5|h:3.2|v:8|y:0.3',
    'P1:140000|P2:92000|dP:48000|v1:2|v2:10',
    'P1:180000|P2:166500|dP:13500|ka:2|v1:3|v2:6',
    'P1:35000|P2:51000|dP:-16000|v1:6|v2:2',
    'P1:45000|P2:39000|dP:6000|v1:2|v2:4',
    'P1:48000|P2:43000|P2:53000|dP:5000|v1:1.5|v2:3.5',
    'P1:5000|P2:1500|dP:3500|v1:3|v2:4',
    'P1:70000|P2:63000|dP:7000|v1:2.5|v2:4.5',
    'P1:90000|P2:70000|dP:20000|v1:3|v2:7',
    'V:2700',
    'V:32',
    'V:560',
    'V:85',
    'd1:1.5|d2:6|ka:0.0625|kd:0.25|v1:4|v2:0.25',
    'd1:1.8|d2:0.6|ka:9|kd:3|kv:9|v1:0.3|v2:2.7',
    'd1:12.5|d2:5|ka:6.25|kd:2.5',
    'd1:2.4|d2:1.2|ka:4|kd:2|kv:4',
    'd1:2|d2:0.4|ka:25|kd:5|kv:25',
    'd1:3|d2:1.2|ka:6.25|kd:2.5|v1:1.6|v2:10',
    'd1:3|d2:7.5|ka:0.16|kd:0.4|v1:5|v2:0.8',
    'd1:4.5|d2:1.8|ka:6.25|kd:2.5|v1:0.4|v2:1|v2:2.5',
    'd1:4.5|d2:3|ka:2.25|kd:1.5|v1:0.8|v2:1.8',
    'd1:6|d2:1.5|ka:16|kd:4|v1:0.45|v2:7.2',
    'd1:7.5|d2:2.5|ka:9|kd:3|v1:0.7|v2:6.3',
    'dP:1000|v1:0.5|v2:1.5',
    'dP:12000|v1:1|v2:5',
    'dP:1500|v1:1|v2:2',
    'dP:22500|v1:2|v2:7',
    'dP:640|v1:0.4|v2:1.2',
    'dP:7500|v1:1|v2:4',
    'h:0.05|v:1',
    'h:0.45|h:1.8|kh:4|kv:2|v:3|v:6',
    'ka:0.4|v1:3.5|v2:1.4',
    'ka:16|kd:4|kv:16',
    'ka:6|v1:0.45|v2:2.7',
    'kh:9|kv:3',
    'tc:0.2|tc:0.6|v:2|v:5|x:1|x:1.2|y:0.2|y:1.8',
    'tc:0.3|v:5|x:1.5|y:0.45',
    'tc:0.4|v:6|x:2.4|y:0.8',
    'tc:0.8|v:2|x:1.6|y:3.2',
    'texto:al calentarse en el sartén, el aceite de cocina se extiende más rápido que frío. ¿su viscosidad sube o baja con el calor?',
    'texto:al sacar un pincel del agua, sus pelos quedan juntos, en punta. ¿qué los junta?',
    'texto:cuelgas dos hojas de papel, una frente a otra, y soplas en medio. ¿se separan o se acercan? ¿qué aire las empuja?',
    'texto:en el desayuno, la miel escurre de la cuchara mucho más despacio que el agua. ¿cuál de las dos es más viscosa? ¿qué es la viscosidad?',
    'texto:en la parte baja de una barda de tabique aparece una mancha de humedad, aunque nunca le cae agua. ¿cómo sube el agua del suelo?',
    'texto:la perilla de un atomizador lanza aire rápido sobre la boca del tubito. ¿dónde baja la presión? ¿qué empuja el perfume hacia arriba?',
    'texto:llenas un vaso hasta el borde y sigues echando agua con cuidado: queda un poquito más arriba del borde sin derramarse. ¿qué la sostiene?',
    'texto:sorber un licuado espeso con popote cuesta más trabajo que sorber agua. ¿qué propiedad del licuado lo hace difícil?',
    'texto:un terrón de azúcar apenas toca el café y en unos segundos está mojado hasta arriba. ¿cómo se llama lo que pasó?',
    'texto:un ventarrón pasa sobre el techo de lámina de un cuarto cerrado. ¿dónde hay más presión, arriba o abajo de la lámina?',
    'texto:una aguja de coser, puesta con cuidado, se queda sobre el agua de un plato. ¿la sostiene el empuje? ¿qué pasa si le cae una gota de jabón?',
    'texto:una garrafa se vacía por un agujerito en su base. mientras baja el nivel, ¿el chorro sale más rápido o más despacio? ¿por qué?',
    'texto:«el jarabe para la tos tarda en escurrir de la cuchara porque es muy denso.»',
    'texto:¿por qué el agua con jabón se mete mejor entre las fibras de la ropa que el agua sola?',
    'texto:¿por qué las cuentas de bernoulli no sirven para la miel que baja por un tubo?'
  ];

  function plano(html) {
    return String(html || '').replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<\/?sub>/g, '').replace(/<[^>]+>/g, ' ')
      .replace(/[  ]/g, ' ').replace(/−/g, '-').replace(/\s+/g, ' ');
  }
  function claveTexto(html) { return 'texto:' + plano(html).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function valor(v) { return typeof v === 'number' ? String(r6(v)) : String(v); }
  // Las cantidades de un ejercicio, desde sus papeles: { A1: 300, v1: 1 } → ['A1:300', 'v1:1'].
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
  function limpia(lista) { return lista.filter(function (f) { return f && f.h !== undefined && f.h !== null; }); }
  function suficientes(q) {
    var vistas = {}, n = 0;
    vistas[F.juntar(q.ok)] = true;
    limpia(q.falsas).forEach(function (f) {
      var h = F.juntar(f.h);
      if (!vistas[h]) { vistas[h] = true; n++; }
    });
    return n >= 3;
  }
  function cabeEnReto(q) {
    if (plano(q.en).trim().length > 120) return false;
    if (plano(q.ok).trim().length > 45) return false;
    if (limpia(q.falsas).some(function (f) { return plano(f.h).trim().length > 45; })) return false;
    return plano((q.pasos || []).join(' ')).trim().length <= 170;
  }
  function arma(q, tema) {
    return F.armar(q.en, q.ok, limpia(q.falsas), {
      ask: q.ask || 'Resuelve', tema: tema, pasos: q.pasos || [], texto: true,
      datos: Object.assign({}, q.datos, { dados: q.dados, pide: q.pide })
    });
  }
  function intenta(fns, tema, nivel) {
    var p = null, respaldo = null, q;
    for (var i = 0; i < 2000; i++) {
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
     fm-gasto · G = V/t, G = Av
     ================================================================== */
  // Lo que se llena o se vacía, con volúmenes (L) y tiempos (s) creíbles.
  var LLENAN = [
    { dice: 'Una llave llena una cubeta de {V} en {t}', V: [8, 40], t: [5, 120] },
    { dice: 'Una manguera llena un tambo de {V} en {t}', V: [50, 250], t: [20, 300] },
    { dice: 'Una bomba llena un tinaco de {V} en {t}', V: [300, 2500], t: [60, 1000] },
    { dice: 'Una regadera echa {V} de agua en {t}', V: [6, 60], t: [5, 300] },
    { dice: 'Una pipa descarga {V} de agua en {t}', V: [2000, 10000], t: [100, 1000] },
    { dice: 'Por un tubo pasan {V} de agua en {t}', V: [10, 1000], t: [2, 100] }
  ];
  var VOLUMENES = [6, 8, 10, 12, 15, 16, 18, 20, 24, 25, 30, 32, 36, 40, 45, 48, 50, 60, 64, 72, 75, 80, 90, 96, 100,
    120, 125, 150, 160, 180, 200, 240, 250, 300, 360, 400, 450, 480, 500, 600, 720, 750, 800, 900, 1000, 1100, 1200,
    1500, 2000, 2400, 2500, 3000, 4000, 4500, 5000, 6000, 7500, 8000, 9000, 10000];
  var SEGUNDOS = [2, 3, 4, 5, 6, 8, 10, 12, 15, 16, 20, 24, 25, 30, 40, 45, 48, 50, 60, 75, 80, 90, 100, 120, 150,
    180, 200, 240, 250, 300, 400, 500, 600, 750, 800, 1000];
  var GASTOS = [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30,
    40, 50];
  var EN_LS = 'El gasto se mide en L/s (o en m³/s): es volumen entre tiempo, no sólo volumen.';
  function fGasto(V, t, G) { return 'G = ' + fr('V', 't') + ' = ' + fr(fmt(V), fmt(t)) + ' = ' + b(con(G, 'L/s')) + '.'; }

  // 1 · G = V/t.
  function gGasto() {
    var w = azar(LLENAN), V = azar(dentroDe(VOLUMENES, w.V)), t = azar(dentroDe(SEGUNDOS, w.t)), G = r6(V / t);
    if (!limpio(G, 200) || G < 0.1) return null;
    var en = plantilla(w.dice, { V: con(V, 'L'), t: con(t, 's') }) + '. ' + azar(['¿Cuál es el gasto?', '¿Cuál es su gasto, en L/s?']);
    return {
      en: en, ok: con(G, 'L/s'), falsas: [
        falsa(limpio(V * t, 1e7), con(V * t, 'L/s'), 'Multiplicaste: el gasto es el volumen entre el tiempo, G = V/t.'),
        falsa(limpio(t / V), con(t / V, 'L/s'), 'Volteaste la fracción: arriba va el volumen y abajo el tiempo.'),
        falsa(true, con(G, 'L'), EN_LS),
        ceros(G, 'L/s', 'Revisa los ceros: ' + fmt(V) + ' ÷ ' + fmt(t) + ' = ' + fmt(G) + '.')
      ],
      pasos: ['Datos: V = ' + con(V, 'L') + ' y t = ' + con(t, 's') + '.', fGasto(V, t, G)],
      datos: { tipo: 'G=V/t', V: V, t: t, resp: G }, dados: { V: V, t: t }, pide: { G: G }
    };
  }
  // 1 · V = Gt.
  var DAN = [
    { dice: 'Una llave da {G}', G: [0.1, 2], t: [10, 600] },
    { dice: 'Una manguera echa {G}', G: [0.2, 3], t: [10, 600] },
    { dice: 'Una bomba da {G}', G: [0.5, 10], t: [10, 1000] },
    { dice: 'Por un tubo pasan {G}', G: [0.5, 50], t: [2, 300] },
    { dice: 'Una fuente echa {G}', G: [1, 20], t: [10, 600] }
  ];
  function gVolumen() {
    var w = azar(DAN), G = azar(dentroDe(GASTOS, w.G)), t = azar(dentroDe(SEGUNDOS, w.t)), V = r6(G * t);
    if (!limpio(V, 100000)) return null;
    var en = plantilla(w.dice, { G: con(G, 'L/s') }) + '. ¿Cuánta agua sale en ' + con(t, 's') + '?';
    return {
      en: en, ok: con(V, 'L'), falsas: [
        falsa(limpio(G / t), con(G / t, 'L'), 'Dividiste: el volumen es el gasto por el tiempo, V = Gt.'),
        falsa(limpio(t / G), con(t / G, 'L'), 'Dividiste el tiempo entre el gasto: de G = V/t sale V = Gt.'),
        falsa(true, con(V, 'L/s'), 'El volumen se mide en litros; L/s es el gasto.'),
        ceros(V, 'L', 'Revisa los ceros: ' + fmt(G) + ' × ' + fmt(t) + ' = ' + fmt(V) + '.')
      ],
      pasos: ['G = ' + fr('V', 't') + ', así que V = Gt.', 'V = ' + fmt(G) + ' × ' + fmt(t) + ' = ' + b(con(V, 'L')) + '.'],
      datos: { tipo: 'V=Gt', G: G, t: t, resp: V }, dados: { G: G, t: t }, pide: { V: V }
    };
  }
  // 1 · t = V/G.
  var SE_LLENAN = [
    { n: 'una cubeta', V: [8, 40] }, { n: 'una tina', V: [100, 300] }, { n: 'un tambo', V: [100, 250] },
    { n: 'un tinaco', V: [450, 2500] }, { n: 'una cisterna', V: [2000, 10000] }, { n: 'una pecera', V: [20, 200] }
  ];
  function gTiempo() {
    var w = azar(SE_LLENAN), V = azar(dentroDe(VOLUMENES, w.V)), G = azar(GASTOS), t = r6(V / G);
    if (!limpio(t, 3600) || t < 2) return null;
    var en = '¿Cuánto tarda en llenarse ' + w.n + ' de ' + con(V, 'L') + ' con ' + azar(['una llave', 'una manguera', 'una bomba']) +
      ' que da ' + con(G, 'L/s') + '?';
    return {
      en: en, ok: con(t, 's'), falsas: [
        falsa(limpio(V * G, 1e7), con(V * G, 's'), 'Multiplicaste: el tiempo es el volumen entre el gasto, t = V/G.'),
        falsa(limpio(G / V), con(G / V, 's'), 'Volteaste la fracción: arriba va el volumen y abajo el gasto.'),
        falsa(true, con(t, 'min'), 'Sale en segundos: litros entre litros por segundo da segundos.'),
        ceros(t, 's', 'Revisa los ceros: ' + fmt(V) + ' ÷ ' + fmt(G) + ' = ' + fmt(t) + '.')
      ],
      pasos: ['G = ' + fr('V', 't') + ', así que t = ' + fr('V', 'G') + '.', 't = ' + fr(fmt(V), fmt(G)) + ' = ' + b(con(t, 's')) + '.'],
      datos: { tipo: 't=V/G', V: V, G: G, resp: t }, dados: { V: V, G: G }, pide: { t: t }
    };
  }
  // 1 · De L/s a m³/s y de m³/s a L/s.
  var CORREN = ['Un río lleva', 'Por un canal pasan', 'Una bomba da', 'Por una tubería pasan', 'Una presa suelta'];
  var LS_GRANDES = [10, 20, 40, 50, 60, 70, 80, 90, 100, 120, 150, 160, 200, 250, 300, 400, 450, 500, 600, 750, 800, 900,
    1000, 1200, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 8000];
  function gLaM3() {
    var G = azar(LS_GRANDES), x = r6(G / 1000);
    return {
      en: azar(CORREN) + ' ' + con(G, 'L/s') + '. ¿Cuánto es en m³/s?', ok: con(x, 'm³/s'), falsas: [
        falsa(limpio(G * 1000, 1e7), con(G * 1000, 'm³/s'), 'Multiplicaste: un m³ son 1,000 L, así que salen menos m³ que litros.'),
        falsa(limpio(G / 100), con(G / 100, 'm³/s'), 'Un m³ tiene 1,000 L, no 100.'),
        falsa(limpio(G / 10), con(G / 10, 'm³/s'), 'Un m³ tiene 1,000 L, no 10.')
      ],
      pasos: ['1 m³ = 1,000 L.', pasaLs(G, true) + '.'],
      datos: { tipo: 'L->m3', G: G, resp: x }, dados: { G: G }, pide: {}
    };
  }
  var M3S = [0.01, 0.02, 0.04, 0.05, 0.06, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.5, 2, 2.5,
    3, 4, 5];
  function gM3aL() {
    var x = azar(M3S), G = r6(x * 1000);
    return {
      en: azar(CORREN) + ' ' + con(x, 'm³/s') + '. ¿Cuántos L/s son?', ok: con(G, 'L/s'), falsas: [
        falsa(limpio(x * 100), con(x * 100, 'L/s'), 'Un m³ tiene 1,000 L, no 100.'),
        falsa(limpio(x * 10), con(x * 10, 'L/s'), 'Un m³ tiene 1,000 L, no 10.'),
        falsa(limpio(x * 1e6, 1e7), con(x * 1e6, 'L/s'), 'Ésos serían mL (o cm³) por segundo: un m³ tiene 1,000 L.')
      ],
      pasos: ['1 m³ = 1,000 L.', pasaM3s(x, true) + '.'],
      datos: { tipo: 'm3->L', x: x, resp: G }, dados: { G: G }, pide: {}
    };
  }
  // 2 · El tiempo en minutos.
  var EN_MINUTOS = [
    { dice: 'Una bomba llena un tinaco de {V} en {t}', V: [450, 2500] },
    { dice: 'Una manguera llena un tambo de {V} en {t}', V: [100, 250] },
    { dice: 'Una pipa descarga {V} de agua en {t}', V: [2000, 10000] },
    { dice: 'Una llave llena una tina de {V} en {t}', V: [100, 300] },
    { dice: 'Una alberca chica de {V} se llena en {t}', V: [3000, 10000] }
  ];
  var MINUTOS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30];
  function gMinutos() {
    var w = azar(EN_MINUTOS), V = azar(dentroDe(VOLUMENES, w.V)), k = azar(MINUTOS), t = 60 * k, G = r6(V / t);
    if (!limpio(G, 100) || G < 0.1) return null;
    var en = plantilla(w.dice, { V: con(V, 'L'), t: con(k, 'min') }) + '. ¿Cuál es el gasto, en L/s?';
    return {
      en: en, ok: con(G, 'L/s'), falsas: [
        falsa(limpio(V / k, 1e5), con(V / k, 'L/s'), 'Ésos son litros por minuto: pasa los minutos a segundos, 1 min = 60 s.'),
        falsa(limpio(V / (100 * k)), con(V / (100 * k), 'L/s'), 'Un minuto tiene 60 s, no 100.'),
        falsa(limpio(60 * V / k, 1e7), con(60 * V / k, 'L/s'), 'Multiplicaste por 60: en segundos el tiempo es más grande, así que el gasto sale más chico.'),
        falsa(limpio(t / V), con(t / V, 'L/s'), 'Volteaste la fracción: arriba va el volumen y abajo el tiempo.')
      ],
      pasos: ['t = ' + pasaMin(k) + '.', fGasto(V, t, G)],
      datos: { tipo: 'Gmin', V: V, k: k, resp: G }, dados: { V: V, t: t }, pide: { G: G }
    };
  }
  // 2 · G = Av, con el área en cm².
  var CONDUCTOS = [
    { n: 'una manguera', A: [1, 6] }, { n: 'un tubo', A: [2, 100] }, { n: 'una tubería', A: [20, 500] },
    { n: 'un tubo de drenaje', A: [100, 500] }
  ];
  var SECCIONES = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300, 400, 500];
  var RAPIDECES = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  function gAv() {
    var w = azar(CONDUCTOS), A = azar(dentroDe(SECCIONES, w.A)), v = azar(RAPIDECES), G = r6(A * v / 10);
    if (!limpio(G, 500) || G < 0.1) return null;
    var Am = r6(A / 10000), Gm = r6(Am * v);
    return {
      en: 'Por ' + w.n + ' de ' + con(A, 'cm²') + ' de sección, el agua va a ' + con(v, 'm/s') + '. ¿Cuál es el gasto, en L/s?',
      ok: con(G, 'L/s'), falsas: [
        falsa(limpio(A * v, 1e7), con(A * v, 'L/s'), 'Faltó pasar los cm² a m²: un m² tiene 10,000 cm².'),
        falsa(limpio(10 * A * v, 1e7), con(10 * A * v, 'L/s'), 'Un m² tiene 10,000 cm², no 100: el paréntesis va al cuadrado.'),
        falsa(limpio(A / v / 10), con(A / v / 10, 'L/s'), 'Dividiste: el gasto es el área por la rapidez, G = Av.'),
        ceros(G, 'L/s', 'Revisa los ceros: ' + fmt(Am) + ' × ' + fmt(v) + ' = ' + fmt(Gm) + ' m³/s.')
      ],
      pasos: ['A = ' + pasaCm2(A) + '.', 'G = Av = ' + fmt(Am) + ' × ' + fmt(v) + ' = ' + con(Gm, 'm³/s') + '.', pasaM3s(Gm, true) + '.'],
      datos: { tipo: 'G=Av', A: A, v: v, resp: G }, dados: { A: A, v: v }, pide: { G: G }
    };
  }
  // 2 · Un canal: la sección es el ancho por lo hondo.
  var ANCHOS = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  var HONDOS = [0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.5, 2];
  var CANALES = ['Un canal de riego', 'Un canal', 'Un arroyo', 'Una acequia'];
  function gCanal() {
    var w = azar(ANCHOS), p = azar(HONDOS), v = azar([0.5, 1, 1.5, 2, 2.5, 3]), A = r6(w * p), G = r6(A * v);
    if (!limpio(G, 100) || !limpio(A) || w === p) return null;
    return {
      en: azar(CANALES) + ' de ' + con(w, 'm') + ' de ancho lleva el agua a ' + con(p, 'm') + ' de hondo, a ' + con(v, 'm/s') +
        '. ¿Cuál es el gasto, en m³/s?',
      ok: con(G, 'm³/s'), falsas: [
        falsa(limpio(w * v), con(w * v, 'm³/s'), 'Faltó lo hondo: la sección es el ancho por lo hondo.'),
        falsa(limpio(p * v), con(p * v, 'm³/s'), 'Faltó el ancho: la sección es el ancho por lo hondo.'),
        falsa(true, con(A, 'm³/s'), 'Ésa es la sección, en m²: falta multiplicarla por la rapidez.'),
        falsa(limpio(A / v), con(A / v, 'm³/s'), 'Dividiste entre la rapidez: el gasto es G = Av.')
      ],
      pasos: ['A = ' + fmt(w) + ' × ' + fmt(p) + ' = ' + con(A, 'm²') + '.', 'G = Av = ' + fmt(A) + ' × ' + fmt(v) + ' = ' + b(con(G, 'm³/s')) + '.'],
      datos: { tipo: 'canal', w: w, p: p, v: v, resp: G }, dados: { w: w, p: p, v: v }, pide: { A: r6(A * 10000), G: r6(G * 1000) }
    };
  }
  // 2 · v = G/A.
  function gVdeG() {
    var w = azar(CONDUCTOS), A = azar(dentroDe(SECCIONES, w.A)), G = azar(GASTOS.concat([60, 80, 100])), v = r6(10 * G / A);
    if (!limpio(v, 20) || v < 0.2) return null;
    return {
      en: 'Por ' + w.n + ' de ' + con(A, 'cm²') + ' de sección pasan ' + con(G, 'L/s') + '. ¿A qué rapidez va el agua?',
      ok: con(v, 'm/s'), falsas: [
        falsa(limpio(G / A), con(G / A, 'm/s'), 'Pasa los L/s a m³/s y los cm² a m² antes de dividir.'),
        falsa(limpio(G / (10 * A)), con(G / (10 * A), 'm/s'), 'Un m² tiene 10,000 cm², no 100.'),
        falsa(limpio(A / (10 * G)), con(A / (10 * G), 'm/s'), 'Volteaste la fracción: la rapidez es el gasto entre el área, v = G/A.'),
        ceros(v, 'm/s', 'Revisa los ceros: ' + fmt(G / 1000) + ' ÷ ' + fmt(A / 10000) + ' = ' + fmt(v) + '.')
      ],
      pasos: ['G = ' + pasaLs(G) + '.', 'A = ' + pasaCm2(A) + '.',
        'v = ' + fr('G', 'A') + ' = ' + fr(fmt(G / 1000), fmt(A / 10000)) + ' = ' + b(con(v, 'm/s')) + '.'],
      datos: { tipo: 'v=G/A', G: G, A: A, resp: v }, dados: { A: A, G: G }, pide: { v: v }
    };
  }
  // 3 · A = G/v.
  function gArea() {
    var G = azar(GASTOS), v = azar(RAPIDECES), A = r6(10 * G / v), Am = r6(G / 1000 / v);
    if (!limpio(A, 1000) || A < 0.5) return null;
    return {
      en: 'Por un tubo pasan ' + con(G, 'L/s') + ' de agua a ' + con(v, 'm/s') + '. ¿Cuánto mide su sección, en cm²?',
      ok: con(A, 'cm²'), falsas: [
        falsa(limpio(G / v), con(G / v, 'cm²'), 'Faltó pasar los L/s a m³/s y los m² a cm².'),
        falsa(limpio(A / 100), con(A / 100, 'cm²'), 'Un m² tiene 10,000 cm², no 100: el paréntesis va al cuadrado.'),
        falsa(limpio(10 * v / G), con(10 * v / G, 'cm²'), 'Volteaste la fracción: la sección es el gasto entre la rapidez, A = G/v.'),
        falsa(limpio(10 * G * v, 1e5), con(10 * G * v, 'cm²'), 'Multiplicaste: de G = Av sale A = G/v.')
      ],
      pasos: ['G = ' + pasaLs(G) + '.', 'A = ' + fr('G', 'v') + ' = ' + fr(fmt(G / 1000), fmt(v)) + ' = ' + con(Am, 'm²') + '.', pasaM2(Am, true) + '.'],
      datos: { tipo: 'A=G/v', G: G, v: v, resp: A }, dados: { G: G, v: v }, pide: { A: A }
    };
  }
  // 3 · El gasto de una masa de agua: primero el volumen, V = m/ρ.
  var PASAN_KG = [
    { dice: 'Por una compuerta pasan {m} de agua cada {t}', q: [100, 5000] },
    { dice: 'Una bomba mueve {m} de agua en {t}', q: [10, 200] },
    { dice: 'Por una cascada caen {m} de agua cada {t}', q: [500, 20000] }
  ];
  var KG_S = [10, 20, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 750, 800, 1000, 1200, 1500, 2000,
    2500, 3000, 4000, 5000, 8000, 10000, 20000];
  function gMasa() {
    var w = azar(PASAN_KG), t = azar([2, 4, 5, 10, 20, 25, 50, 60]), q = azar(dentroDe(KG_S, w.q)), m = r6(q * t), x = r6(q / 1000);
    if (!limpio(m, 1e6) || !limpio(x)) return null;
    return {
      en: plantilla(w.dice, { m: con(m, 'kg'), t: con(t, 's') }) + '. ¿Cuál es el gasto, en m³/s? El agua tiene ρ = 1,000' + NB + 'kg/m³.',
      ok: con(x, 'm³/s'), falsas: [
        falsa(limpio(q), con(q, 'm³/s'), 'Dividiste la masa entre el tiempo: eso da kg/s. Primero pasa la masa a volumen, V = m/ρ.'),
        falsa(true, con(q, 'kg/s'), 'El gasto es volumen entre tiempo, no masa: pasa los kg a m³ con la densidad.'),
        falsa(limpio(q * 1000, 1e8), con(q * 1000, 'm³/s'), 'Multiplicaste por la densidad: el volumen es la masa entre la densidad, V = m/ρ.'),
        ceros(x, 'm³/s', 'Revisa los ceros: ' + fmt(m) + ' ÷ 1,000 = ' + fmt(m / 1000) + ' m³.')
      ],
      pasos: ['V = ' + fr('m', 'ρ') + ' = ' + fr(con(m, 'kg'), '1,000' + NB + 'kg/m³') + ' = ' + con(m / 1000, 'm³') + '.',
        'G = ' + fr('V', 't') + ' = ' + fr(fmt(m / 1000), fmt(t)) + ' = ' + b(con(x, 'm³/s')) + '.'],
      datos: { tipo: 'masa', m: m, t: t, resp: x }, dados: { m: m, t: t }, pide: { G: q, V: m }
    };
  }
  // 3 · Cuánto tarda en llenar algo una manguera de área y rapidez dadas.
  function gLlenar() {
    var A = azar([1, 2, 3, 4, 5, 6]), v = azar([0.5, 1, 1.5, 2, 2.5, 3, 4, 5]), G = r6(A * v / 10), Gm = r6(A * v / 10000);
    var w = azar(SE_LLENAN), V = azar(dentroDe(VOLUMENES, w.V)), t = r6(V / G);
    if (!limpio(G) || !limpio(t, 7200) || t < 5) return null;
    return {
      en: 'Una manguera de ' + con(A, 'cm²') + ' de sección echa el agua a ' + con(v, 'm/s') + '. ¿Cuánto tarda en llenar ' + w.n + ' de ' + con(V, 'L') + '?',
      ok: con(t, 's'), falsas: [
        falsa(limpio(V / (A * v)), con(V / (A * v), 's'), 'Faltó pasar los cm² a m²: el gasto te salió 10 veces más grande.'),
        falsa(limpio(V / (10 * A * v)), con(V / (10 * A * v), 's'), 'Un m² tiene 10,000 cm², no 100: el paréntesis va al cuadrado.'),
        falsa(limpio(V * G, 1e6), con(V * G, 's'), 'Multiplicaste: el tiempo es el volumen entre el gasto, t = V/G.'),
        ceros(t, 's', 'Revisa los ceros: ' + fmt(V) + ' ÷ ' + fmt(G) + ' = ' + fmt(t) + '.')
      ],
      pasos: ['A = ' + pasaCm2(A) + '.', 'G = Av = ' + fmt(A / 10000) + ' × ' + fmt(v) + ' = ' + con(Gm, 'm³/s') + ' = ' + con(G, 'L/s') + '.',
        't = ' + fr('V', 'G') + ' = ' + fr(fmt(V), fmt(G)) + ' = ' + b(con(t, 's')) + '.'],
      datos: { tipo: 'llenar', A: A, v: v, V: V, resp: t }, dados: { A: A, v: v, V: V }, pide: { G: G, t: t }
    };
  }
  // 3 · Cuántos minutos tarda.
  function gMinLlenar() {
    var w = azar(SE_LLENAN.slice(1)), V = azar(dentroDe(VOLUMENES, w.V)), G = azar(GASTOS), s = r6(V / G), k = r6(s / 60);
    if (!limpio(k, 120) || k < 1) return null;
    return {
      en: '¿Cuántos minutos tarda en llenarse ' + w.n + ' de ' + con(V, 'L') + ' con una llave que da ' + con(G, 'L/s') + '?',
      ok: con(k, 'min'), falsas: [
        falsa(limpio(s, 1e5), con(s, 'min'), 'Ésos son segundos: para pasarlos a minutos, divide entre 60.'),
        falsa(limpio(s / 100), con(s / 100, 'min'), 'Un minuto tiene 60 s, no 100.'),
        falsa(limpio(s * 60, 1e7), con(s * 60, 'min'), 'Multiplicaste por 60: hay menos minutos que segundos.'),
        falsa(limpio(V * G / 60), con(V * G / 60, 'min'), 'Multiplicaste el volumen por el gasto: el tiempo es t = V/G.')
      ],
      pasos: ['t = ' + fr('V', 'G') + ' = ' + fr(fmt(V), fmt(G)) + ' = ' + con(s, 's') + '.',
        fmt(s) + NB + tacha('s') + NB + par(fr('1' + NB + 'min', '60' + NB + tacha('s'))) + ' = ' + b(con(k, 'min')) + '.'],
      datos: { tipo: 'llenarMin', V: V, G: G, resp: k }, dados: { V: V, G: G }, pide: { t: s }
    };
  }
  function genGasto(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([gGasto, gGasto, gVolumen, gTiempo, gLaM3, gM3aL], 'Gasto', 1);
    if (nivel === 2) return intenta([gMinutos, gAv, gAv, gCanal, gVdeG], 'Gasto', 2);
    return intenta([gArea, gMasa, gLlenar, gMinLlenar], 'Gasto', 3);
  }

  /* ==================================================================
     fm-continuidad · A₁v₁ = A₂v₂
     ================================================================== */
  var CONT = 'Continuidad: ' + A1 + V1 + ' = ' + A2 + V2 + '.';
  var A_CHICAS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200];
  var RAZONES = [1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  var V_ENTRAN = [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.5, 2, 2.5, 3, 4, 5];
  var V_SALEN = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 15, 20];
  var PARTES = { 2: 'la mitad', 3: 'la tercera parte', 4: 'la cuarta parte', 5: 'la quinta parte', 10: 'la décima parte' };
  var MISMO_GASTO = 'Lo que se conserva es el gasto, no la rapidez.';
  var SIN_CUADRADO = 'Con áreas no se eleva al cuadrado: eso es cuando te dan diámetros.';
  // 1 · Con las dos áreas: se angosta.
  function cAreas() {
    var k = azar(RAZONES), a2 = azar(A_CHICAS), a1 = r6(k * a2), v1 = azar(V_ENTRAN), v2 = r6(k * v1);
    if (!limpio(a1, 1000) || !limpio(v2, 40)) return null;
    var en = azar([
      'Un tubo pasa de ' + con(a1, 'cm²') + ' a ' + con(a2, 'cm²') + ' de sección. En lo ancho, el agua va a ' + con(v1, 'm/s') +
        '. ¿A qué rapidez va en lo angosto?',
      'Una tubería se angosta de ' + con(a1, 'cm²') + ' a ' + con(a2, 'cm²') + '. Si el agua entra a ' + con(v1, 'm/s') +
        ', ¿a qué rapidez va en lo angosto?'
    ]);
    return {
      en: en, ok: con(v2, 'm/s'), falsas: [
        falsa(limpio(v1 / k), con(v1 / k, 'm/s'), 'Al revés: en lo angosto el agua va más rápido, no más lento.'),
        falsa(true, con(v1, 'm/s'), MISMO_GASTO + ' En lo angosto va más rápido.'),
        falsa(limpio(k * k * v1, 1000), con(k * k * v1, 'm/s'), SIN_CUADRADO),
        falsa(limpio(a1 * v1, 1e5), con(a1 * v1, 'm/s'), A1 + V1 + ' es el gasto: falta dividir entre ' + A2 + '.')
      ],
      pasos: [CONT, V2 + ' = ' + fr(A1 + V1, A2) + ' = ' + fr(fmt(a1) + ' × ' + fmt(v1), fmt(a2)) + ' = ' + b(con(v2, 'm/s')) + '.'],
      datos: { tipo: 'v2=A1v1/A2', A1: a1, A2: a2, v1: v1, resp: v2 }, dados: { A1: a1, A2: a2, v1: v1 }, pide: { v2: v2 }
    };
  }
  // 1 · Con las dos áreas: se ensancha.
  function cEnsancha() {
    var k = azar(RAZONES), a1 = azar(A_CHICAS), a2 = r6(k * a1), v1 = azar(V_SALEN), v2 = r6(v1 / k);
    if (!limpio(a2, 1000) || !limpio(v2) || v2 < 0.1) return null;
    return {
      en: 'Un tubo se ensancha de ' + con(a1, 'cm²') + ' a ' + con(a2, 'cm²') + '. El agua entra a ' + con(v1, 'm/s') + '. ¿A qué rapidez sale?',
      ok: con(v2, 'm/s'), falsas: [
        falsa(limpio(v1 * k, 1000), con(v1 * k, 'm/s'), 'Al revés: donde el tubo es más ancho, el agua va más lenta.'),
        falsa(true, con(v1, 'm/s'), MISMO_GASTO + ' En lo ancho va más lenta.'),
        falsa(limpio(v1 / (k * k)), con(v1 / (k * k), 'm/s'), SIN_CUADRADO),
        falsa(limpio(a1 * v1, 1e5), con(a1 * v1, 'm/s'), A1 + V1 + ' es el gasto: falta dividir entre ' + A2 + '.')
      ],
      pasos: [CONT, V2 + ' = ' + fr(A1 + V1, A2) + ' = ' + fr(fmt(a1) + ' × ' + fmt(v1), fmt(a2)) + ' = ' + b(con(v2, 'm/s')) + '.'],
      datos: { tipo: 'v2=A1v1/A2', A1: a1, A2: a2, v1: v1, resp: v2 }, dados: { A1: a1, A2: a2, v1: v1 }, pide: { v2: v2 }
    };
  }
  // 1 · Con la razón de las áreas.
  function cRazon() {
    var k = azar([2, 3, 4, 5, 10]), v1 = azar(V_ENTRAN), v2 = r6(k * v1);
    if (!limpio(v2, 50)) return null;
    var en = azar([
      'En lo angosto de un tubo, el área es ' + PARTES[k] + ' de la de lo ancho. Si en lo ancho el agua va a ' + con(v1, 'm/s') +
        ', ¿a qué rapidez va en lo angosto?',
      'La boquilla de una manguera tiene ' + PARTES[k] + ' del área de la manguera. Si el agua va a ' + con(v1, 'm/s') +
        ' en la manguera, ¿a qué rapidez sale?'
    ]);
    return {
      en: en, ok: con(v2, 'm/s'), falsas: [
        falsa(limpio(v1 / k), con(v1 / k, 'm/s'), 'Al revés: con menos área, el agua va más rápido.'),
        falsa(true, con(v1, 'm/s'), MISMO_GASTO + ' Con menos área, va más rápido.'),
        falsa(limpio(k * k * v1, 1000), con(k * k * v1, 'm/s'), 'Con el área no se eleva al cuadrado: eso es con el diámetro.'),
        falsa(limpio(v1 + k), con(v1 + k, 'm/s'), 'Se multiplica, no se suma: con ' + PARTES[k] + ' del área, ' + k + ' veces la rapidez.')
      ],
      pasos: ['Con ' + PARTES[k] + ' del área pasa el mismo gasto: el agua va ' + k + ' veces más rápido.',
        V2 + ' = ' + k + ' × ' + fmt(v1) + ' = ' + b(con(v2, 'm/s')) + '.'],
      datos: { tipo: 'razonA', ka: k, v1: v1, resp: v2 }, dados: { ka: k, v1: v1 }, pide: { v2: v2 }
    };
  }
  // El área va con el diámetro al cuadrado: diámetro entre k, área entre k².
  function falsasDiam(k, v1, v2) {
    return [
      falsa(limpio(k * v1, 1000), con(k * v1, 'm/s'), 'El área va con el diámetro al cuadrado: diámetro entre ' + fmt(k) + ', área entre ' + fmt(k * k) + '.'),
      falsa(limpio(v1 / (k * k)), con(v1 / (k * k), 'm/s'), 'Al revés: en lo angosto, el agua va más rápido.'),
      falsa(limpio(v1 / k), con(v1 / k, 'm/s'), 'Al revés, y el área va con el diámetro al cuadrado.'),
      falsa(k !== 2 && limpio(2 * k * v1, 1000), con(2 * k * v1, 'm/s'), fmt(k) + '² no es ' + fmt(k) + ' × 2: es ' + fmt(k) + ' × ' + fmt(k) + ' = ' + fmt(k * k) + '.')
    ];
  }
  // 2 · Con la razón de los diámetros.
  function cDiamRazon() {
    var k = azar([2, 3, 4]), v1 = azar(V_ENTRAN), v2 = r6(k * k * v1);
    if (!limpio(v2, 50)) return null;
    var en = azar([
      'El diámetro de un tubo baja a ' + PARTES[k] + '. En lo ancho, el agua va a ' + con(v1, 'm/s') + '. ¿A qué rapidez va en lo angosto?',
      'Un tubo se angosta: su diámetro baja a ' + PARTES[k] + '. Si el agua entra a ' + con(v1, 'm/s') + ', ¿a qué rapidez sale?'
    ]);
    return {
      en: en, ok: con(v2, 'm/s'), falsas: falsasDiam(k, v1, v2),
      pasos: ['Diámetro entre ' + k + ': el área (A = πr²), entre ' + (k * k) + '.', V2 + ' = ' + (k * k) + ' × ' + fmt(v1) + ' = ' + b(con(v2, 'm/s')) + '.'],
      datos: { tipo: 'razonD', kd: k, v1: v1, resp: v2 }, dados: { kd: k, v1: v1 }, pide: { v2: v2 }
    };
  }
  // Diámetros (o radios) en cm: [el ancho, el angosto].
  var DIAM = [[2, 1], [4, 2], [6, 3], [8, 4], [10, 5], [12, 6], [3, 1], [6, 2], [9, 3], [12, 4], [15, 5], [4, 1], [8, 2],
    [12, 3], [16, 4], [20, 5], [3, 2], [6, 4], [9, 6], [12, 8], [5, 2], [10, 4], [15, 6], [20, 8], [5, 1], [10, 2], [20, 4]];
  function pasoDiam(da, db, letra) {
    var k = r6(da / db);
    return fr(sub(letra, 1), sub(letra, 2)) + ' = ' + fr(fmt(da), fmt(db)) + ' = ' + fmt(k) + ': el área (A = πr²) baja ' + fmt(k * k) + ' veces.';
  }
  // 2 · Con dos diámetros en cm.
  function cDiametros() {
    var d = azar(DIAM), k = r6(d[0] / d[1]), v1 = azar(V_ENTRAN), v2 = r6(k * k * v1);
    if (!limpio(v2, 60)) return null;
    var en = azar([
      'Un tubo de ' + con(d[0], 'cm') + ' de diámetro se angosta a ' + con(d[1], 'cm') + '. En lo ancho, el agua va a ' + con(v1, 'm/s') + '. ¿Y en lo angosto?',
      'El agua entra a ' + con(v1, 'm/s') + ' por un tubo de ' + con(d[0], 'cm') + ' de diámetro y sale por uno de ' + con(d[1], 'cm') + '. ¿A qué rapidez sale?'
    ]);
    return {
      en: en, ok: con(v2, 'm/s'), falsas: falsasDiam(k, v1, v2),
      pasos: [pasoDiam(d[0], d[1], 'd'), V2 + ' = ' + fmt(k * k) + ' × ' + fmt(v1) + ' = ' + b(con(v2, 'm/s')) + '.'],
      datos: { tipo: 'diametros', d1: d[0], d2: d[1], v1: v1, resp: v2 }, dados: { d1: d[0], d2: d[1], kd: k, v1: v1 }, pide: { v2: v2 }
    };
  }
  // 2 · El área de la boquilla.
  function cBoquilla() {
    var a1 = azar([1, 2, 3, 4, 5, 6]), v1 = azar([0.5, 1, 1.5, 2, 2.5, 3]), k = azar([2, 3, 4, 5, 6, 8, 10]), v2 = r6(k * v1), a2 = r6(a1 / k);
    if (!limpio(a2) || !limpio(v2, 40)) return null;
    return {
      en: 'En una manguera de ' + con(a1, 'cm²') + ', el agua va a ' + con(v1, 'm/s') + '. ¿Qué área debe tener la boquilla para que salga a ' + con(v2, 'm/s') + '?',
      ok: con(a2, 'cm²'), falsas: [
        falsa(limpio(a1 * k, 1000), con(a1 * k, 'cm²'), 'Al revés: para que salga más rápido, el área debe ser más chica.'),
        falsa(true, con(a1, 'cm²'), 'Con la misma área, el agua sale igual de rápido.'),
        falsa(limpio(a1 / (k * k)), con(a1 / (k * k), 'cm²'), 'Con áreas no se eleva al cuadrado.'),
        falsa(limpio(a1 * v1, 1000) && a1 * v1 !== a2, con(a1 * v1, 'cm²'), A1 + V1 + ' es el gasto: falta dividir entre ' + V2 + '.')
      ],
      pasos: [CONT, A2 + ' = ' + fr(A1 + V1, V2) + ' = ' + fr(fmt(a1) + ' × ' + fmt(v1), fmt(v2)) + ' = ' + b(con(a2, 'cm²')) + '.'],
      datos: { tipo: 'A2', A1: a1, v1: v1, v2: v2, resp: a2 }, dados: { A1: a1, v1: v1, v2: v2 }, pide: { A2: a2 }
    };
  }
  // 2 · La rapidez en lo ancho.
  function cV1() {
    var k = azar(RAZONES), a2 = azar(A_CHICAS), a1 = r6(k * a2), v2 = azar(V_SALEN), v1 = r6(v2 / k);
    if (!limpio(a1, 1000) || !limpio(v1) || v1 < 0.1) return null;
    return {
      en: 'En lo angosto de un tubo, de ' + con(a2, 'cm²') + ', el agua va a ' + con(v2, 'm/s') + '. ¿A qué rapidez va en lo ancho, de ' + con(a1, 'cm²') + '?',
      ok: con(v1, 'm/s'), falsas: [
        falsa(limpio(v2 * k, 1000), con(v2 * k, 'm/s'), 'Al revés: en lo ancho el agua va más lenta.'),
        falsa(true, con(v2, 'm/s'), MISMO_GASTO),
        falsa(limpio(v2 / (k * k)), con(v2 / (k * k), 'm/s'), SIN_CUADRADO),
        falsa(limpio(a2 * v2, 1e5), con(a2 * v2, 'm/s'), A2 + V2 + ' es el gasto: falta dividir entre ' + A1 + '.')
      ],
      pasos: [CONT, V1 + ' = ' + fr(A2 + V2, A1) + ' = ' + fr(fmt(a2) + ' × ' + fmt(v2), fmt(a1)) + ' = ' + b(con(v1, 'm/s')) + '.'],
      datos: { tipo: 'v1', A1: a1, A2: a2, v2: v2, resp: v1 }, dados: { A1: a1, A2: a2, v2: v2 }, pide: { v1: v1 }
    };
  }
  // 3 · Con radios.
  function cRadios() {
    var d = azar(DIAM), k = r6(d[0] / d[1]), v1 = azar(V_ENTRAN), v2 = r6(k * k * v1);
    if (!limpio(v2, 60)) return null;
    return {
      en: 'El radio de un tubo pasa de ' + con(d[0], 'cm') + ' a ' + con(d[1], 'cm') + '. Si el agua entra a ' + con(v1, 'm/s') + ', ¿a qué rapidez sale?',
      ok: con(v2, 'm/s'), falsas: falsasDiam(k, v1, v2),
      pasos: [pasoDiam(d[0], d[1], 'r'), V2 + ' = ' + fmt(k * k) + ' × ' + fmt(v1) + ' = ' + b(con(v2, 'm/s')) + '.'],
      datos: { tipo: 'diametros', d1: d[0], d2: d[1], v1: v1, resp: v2 }, dados: { d1: 2 * d[0], d2: 2 * d[1], kd: k, v1: v1 }, pide: { v2: v2 }
    };
  }
  // 3 · Un tubo que se ensancha, con diámetros.
  function cDiamEnsancha() {
    var d = azar(DIAM), k = r6(d[0] / d[1]), v1 = azar(V_SALEN), v2 = r6(v1 / (k * k));
    if (!limpio(v2) || v2 < 0.1) return null;
    return {
      en: 'El agua va a ' + con(v1, 'm/s') + ' por un tubo de ' + con(d[1], 'cm') + ' de diámetro, que luego se ensancha a ' + con(d[0], 'cm') + '. ¿A qué rapidez va ahí?',
      ok: con(v2, 'm/s'), falsas: [
        falsa(limpio(v1 * k * k, 1000), con(v1 * k * k, 'm/s'), 'Al revés: donde el tubo es más ancho, el agua va más lenta.'),
        falsa(limpio(v1 / k), con(v1 / k, 'm/s'), 'El área va con el diámetro al cuadrado: diámetro por ' + fmt(k) + ', área por ' + fmt(k * k) + '.'),
        falsa(true, con(v1, 'm/s'), MISMO_GASTO),
        falsa(k !== 2 && limpio(v1 / (2 * k)), con(v1 / (2 * k), 'm/s'), fmt(k) + '² no es ' + fmt(k) + ' × 2: es ' + fmt(k * k) + '.')
      ],
      pasos: [fr(D2, sub('d', 1)) + ' = ' + fr(fmt(d[0]), fmt(d[1])) + ' = ' + fmt(k) + ': el área (A = πr²) crece ' + fmt(k * k) + ' veces.',
        V2 + ' = ' + fr(fmt(v1), fmt(k * k)) + ' = ' + b(con(v2, 'm/s')) + '.'],
      datos: { tipo: 'diametros', d1: d[1], d2: d[0], v1: v1, resp: v2 }, dados: { d1: d[1], d2: d[0], kd: r6(d[1] / d[0]), v1: v1 }, pide: { v2: v2 }
    };
  }
  // 3 · La rapidez en un tramo desde el gasto en L/s.
  function cGastoTramo() {
    var G = azar([0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 15, 20, 30, 40, 50]), k = azar([2, 3, 4, 5]), a2 = azar(A_CHICAS), a1 = r6(k * a2);
    var v2 = r6(10 * G / a2), v1 = r6(10 * G / a1);
    if (!limpio(a1, 1000) || !limpio(v2, 40) || !limpio(v1) || v1 < 0.1) return null;
    return {
      en: 'Por un tubo pasan ' + con(G, 'L/s') + '. En un tramo tiene ' + con(a1, 'cm²') + ' de sección y en otro, ' + con(a2, 'cm²') +
        '. ¿A qué rapidez va el agua en el tramo angosto?',
      ok: con(v2, 'm/s'), falsas: [
        falsa(true, con(v1, 'm/s'), 'Ésa es la del tramo ancho: en el angosto, ' + A2 + ' = ' + con(a2, 'cm²') + '.'),
        falsa(limpio(G / a2), con(G / a2, 'm/s'), 'Pasa los L/s a m³/s y los cm² a m² antes de dividir.'),
        falsa(limpio(a2 / (10 * G)), con(a2 / (10 * G), 'm/s'), 'Volteaste la fracción: la rapidez es el gasto entre el área, v = G/A.'),
        ceros(v2, 'm/s', 'Revisa los ceros: ' + fmt(G / 1000) + ' ÷ ' + fmt(a2 / 10000) + ' = ' + fmt(v2) + '.')
      ],
      pasos: ['G = ' + pasaLs(G) + '.', A2 + ' = ' + pasaCm2(a2) + '.',
        V2 + ' = ' + fr('G', A2) + ' = ' + fr(fmt(G / 1000), fmt(a2 / 10000)) + ' = ' + b(con(v2, 'm/s')) + '.'],
      datos: { tipo: 'gastoTramo', G: G, A1: a1, A2: a2, resp: v2 }, dados: { A1: a1, A2: a2, G: G }, pide: { v2: v2 }
    };
  }
  // 3 · Cuántas veces más rápido.
  function cVeces() {
    var k = azar([2, 3, 4, 5, 10]), radio = azar([false, true]), kk = k * k;
    var en = radio ? 'Si el radio de una manguera baja a ' + PARTES[k] + ' en la boquilla, ¿cuántas veces más rápido sale el agua?'
      : 'Si el diámetro de un tubo baja a ' + PARTES[k] + ', ¿cuántas veces más rápido va el agua en lo angosto?';
    return {
      en: en, ok: fmt(kk) + ' veces más rápido', falsas: [
        falsa(true, fmt(k) + ' veces más rápido', 'El área va con el ' + (radio ? 'radio' : 'diámetro') + ' al cuadrado: entre ' + k + ', el área baja ' + kk + ' veces.'),
        falsa(true, fmt(kk) + ' veces más lento', 'Al revés: con menos área, el agua va más rápido.'),
        falsa(k !== 2, fmt(2 * k) + ' veces más rápido', fmt(k) + '² no es ' + fmt(k) + ' × 2: es ' + fmt(kk) + '.'),
        falsa(true, 'Igual de rápido', MISMO_GASTO)
      ],
      pasos: [(radio ? 'Radio' : 'Diámetro') + ' entre ' + k + ': el área (A = πr²), entre ' + kk + '.', 'El mismo gasto por un área ' + kk + ' veces más chica: ' + b(kk + ' veces más rápido') + '.'],
      datos: { tipo: 'veces', kd: k, resp: kk }, dados: { kd: k }, pide: { kv: kk }
    };
  }
  // 3 · Qué diámetro da una rapidez.
  function cDiamBuscado() {
    var k = azar([2, 3, 4]), kk = k * k, d1 = azar([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12]), d2 = r6(d1 / k);
    if (!limpio(d2)) return null;
    var en = d1 <= 3 ? 'Una manguera mide ' + con(d1, 'cm') + ' de diámetro. ¿Qué diámetro debe tener la boquilla para que el agua salga ' + kk + ' veces más rápido?'
      : 'Un tubo mide ' + con(d1, 'cm') + ' de diámetro. ¿A qué diámetro hay que angostarlo para que el agua vaya ' + kk + ' veces más rápido?';
    return {
      en: en, ok: con(d2, 'cm'), falsas: [
        falsa(limpio(d1 / kk), con(d1 / kk, 'cm'), 'Así el área bajaría ' + (kk * kk) + ' veces: el área va con el diámetro al cuadrado.'),
        falsa(limpio(d1 * k, 100), con(d1 * k, 'cm'), 'Al revés: más ancho, el agua va más lenta.'),
        falsa(true, con(d1, 'cm'), 'Con el mismo diámetro, el agua va igual de rápido.'),
        falsa(limpio(d1 * kk, 200), con(d1 * kk, 'cm'), 'Al revés, y sin la raíz: para ' + kk + ' veces la rapidez, el área es ' + kk + ' veces más chica.')
      ],
      pasos: [kk + ' veces más rápido: el área, ' + kk + ' veces más chica.', 'El área va con el diámetro al cuadrado: el diámetro, entre √' + kk + ' = ' + k + '. ' + D2 + ' = ' + fr(fmt(d1), k) + ' = ' + b(con(d2, 'cm')) + '.'],
      datos: { tipo: 'diamBuscado', d1: d1, kv: kk, resp: d2 }, dados: { d1: d1, kv: kk }, pide: { d2: d2, kd: k }
    };
  }
  function genContinuidad(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([cAreas, cAreas, cEnsancha, cRazon], 'Continuidad', 1);
    if (nivel === 2) return intenta([cDiamRazon, cDiametros, cDiametros, cBoquilla, cV1], 'Continuidad', 2);
    return intenta([cRadios, cDiamEnsancha, cGastoTramo, cGastoTramo, cVeces, cDiamBuscado], 'Continuidad', 3);
  }

  /* ==================================================================
     fm-bernoulli · en un tubo horizontal con agua: P₁ − P₂ = ρ(v₂² − v₁²)/2 = 500(v₂² − v₁²)
     ================================================================== */
  var V_TUBO = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 9, 10, 12];
  var PRESIONES = [20000, 25000, 30000, 40000, 50000, 60000, 80000, 100000, 120000, 150000, 200000];
  var RHO2 = 'Con agua, ρ/2 = 500.';
  var BAJA = 'Donde el agua va más rápido, la presión es menor.';
  var MITAD = 'Faltó la mitad: es ρv²/2, y con agua, ρ/2 = 500.';
  var CUADRADO_ANTES = 'Primero eleva cada rapidez al cuadrado y luego resta.';
  function dP(v1, v2) { return r6(500 * (v2 * v2 - v1 * v1)); }
  // Las dos rapideces enteras, o las dos con .5: así lo que baja la presión es múltiplo de 500 y la presión que
  // queda sale con a lo más cuatro cifras significativas.
  function parejas(v1, v2) { return (Math.round(2 * v1) - Math.round(2 * v2)) % 2 === 0; }
  // P₁ − P₂ = 500 × (v₂² − v₁²) = …
  function pasoB(v1, v2) {
    return P1 + ' − ' + P2 + ' = 500 × (' + fmt(v2 * v2) + ' − ' + fmt(v1 * v1) + ') = ' + con(dP(v1, v2), 'Pa') + '.';
  }
  function mayor(lista, x) { return lista.filter(function (y) { return y > x; }); }
  // 1 · Dónde es mayor la presión, con rapideces.
  function bDonde() {
    var a = azar(V_TUBO), c = azar(V_TUBO.filter(function (y) { return y !== a; })), lenta = Math.min(a, c), rapida = Math.max(a, c);
    return {
      en: 'El agua de un tubo horizontal va a ' + con(a, 'm/s') + ' en un tramo y a ' + con(c, 'm/s') + ' en otro. ¿En cuál es mayor la presión?',
      ok: 'Donde va a ' + con(lenta, 'm/s'), falsas: [
        falsa(true, 'Donde va a ' + con(rapida, 'm/s'), BAJA),
        falsa(true, 'Es igual en los dos', 'No: el que va más rápido tiene menos presión.'),
        falsa(true, 'No se sabe sin el gasto', 'Basta comparar las rapideces: Bernoulli.')
      ],
      pasos: ['Bernoulli: donde el agua va más rápido, la presión baja.', 'La mayor presión está donde va más lento: a ' + b(con(lenta, 'm/s')) + '.'],
      datos: { tipo: 'donde', v1: lenta, v2: rapida, resp: lenta }, dados: { v1: lenta, v2: rapida }, pide: {}
    };
  }
  // 1 · Dónde es mayor la presión, con áreas.
  function bDondeAreas() {
    var k = azar(RAZONES), a2 = azar(A_CHICAS), a1 = r6(k * a2);
    if (!limpio(a1, 1000)) return null;
    var primero = azar([a1, a2]), luego = primero === a1 ? a2 : a1;
    return {
      en: 'Por un tubo horizontal, que pasa de ' + con(primero, 'cm²') + ' a ' + con(luego, 'cm²') + ' de sección, corre agua. ¿Dónde es mayor la presión?',
      ok: 'Donde mide ' + con(a1, 'cm²'), falsas: [
        falsa(true, 'Donde mide ' + con(a2, 'cm²'), 'Ahí el agua va más rápido: su presión es menor.'),
        falsa(true, 'Es igual en las dos', 'No: en lo angosto el agua va más rápido y su presión baja.'),
        falsa(true, 'Depende del gasto', 'Mientras el agua corra, la presión es mayor en lo ancho, donde va más lenta.')
      ],
      pasos: ['En lo ancho el agua va más lenta (continuidad).', 'Donde va más lenta, la presión es mayor: donde mide ' + b(con(a1, 'cm²')) + '.'],
      datos: { tipo: 'dondeA', A1: a1, A2: a2, resp: a1 }, dados: { A1: a1, A2: a2 }, pide: {}
    };
  }
  // 1 · Cuánto baja la presión.
  function bDif() {
    var v1 = azar(V_TUBO), v2 = azar(mayor(V_TUBO, v1));
    if (!v2) return null;
    var d = dP(v1, v2);
    if (!limpio(d, 200000)) return null;
    var en = azar([
      'El agua de un tubo horizontal pasa de ' + con(v1, 'm/s') + ' a ' + con(v2, 'm/s') + '. ¿Cuánto baja su presión?',
      'En un tubo horizontal, el agua va a ' + con(v1, 'm/s') + ' en lo ancho y a ' + con(v2, 'm/s') + ' en lo angosto. ¿Cuánto baja la presión?'
    ]);
    return {
      en: en, ok: con(d, 'Pa'), falsas: [
        falsa(limpio(500 * (v2 - v1) * (v2 - v1)), con(500 * (v2 - v1) * (v2 - v1), 'Pa'), CUADRADO_ANTES),
        falsa(limpio(2 * d, 1e6), con(2 * d, 'Pa'), MITAD),
        falsa(limpio(500 * (v2 - v1)), con(500 * (v2 - v1), 'Pa'), 'Faltó elevar las rapideces al cuadrado.'),
        falsa(limpio(500 * (v2 * v2 + v1 * v1), 1e6), con(500 * (v2 * v2 + v1 * v1), 'Pa'), 'Se restan, no se suman: es la diferencia de los cuadrados.')
      ],
      pasos: [RHO2, pasoB(v1, v2).replace(con(d, 'Pa'), b(con(d, 'Pa')))],
      datos: { tipo: 'dP', v1: v1, v2: v2, resp: d }, dados: { v1: v1, v2: v2 }, pide: { dP: d }
    };
  }
  // 2 · La presión en lo angosto.
  function bP2() {
    var v1 = azar(V_TUBO), v2 = azar(mayor(V_TUBO, v1));
    if (!v2) return null;
    var d = dP(v1, v2), p1 = azar(PRESIONES), p2 = r6(p1 - d);
    if (!parejas(v1, v2) || p2 < 5000 || !limpio(p2, 1e6)) return null;
    return {
      en: 'En un tubo horizontal, el agua va a ' + con(v1, 'm/s') + ' con ' + con(p1, 'Pa') + '. En lo angosto va a ' + con(v2, 'm/s') + '. ¿Qué presión tiene ahí?',
      ok: con(p2, 'Pa'), falsas: [
        falsa(limpio(p1 + d, 1e6), con(p1 + d, 'Pa'), BAJA + ' Se resta.'),
        falsa(limpio(p1 - 2 * d, 1e6), con(p1 - 2 * d, 'Pa'), MITAD),
        falsa(limpio(d, 1e6), con(d, 'Pa'), 'Eso es lo que baja: réstaselo a ' + P1 + '.'),
        falsa(limpio(p1 - 500 * (v2 - v1) * (v2 - v1), 1e6), con(p1 - 500 * (v2 - v1) * (v2 - v1), 'Pa'), CUADRADO_ANTES)
      ],
      pasos: [pasoB(v1, v2), P2 + ' = ' + fmt(p1) + ' − ' + fmt(d) + ' = ' + b(con(p2, 'Pa')) + '.'],
      datos: { tipo: 'P2', P1: p1, v1: v1, v2: v2, resp: p2 }, dados: { P1: p1, v1: v1, v2: v2 }, pide: { P2: p2, dP: d }
    };
  }
  // 2 · Donde el tubo se ensancha, la presión sube.
  function bFrena() {
    var v1 = azar(V_TUBO.slice(2)), v2 = azar(V_TUBO.filter(function (y) { return y < v1; }));
    if (!v2) return null;
    var d = dP(v2, v1), p1 = azar(PRESIONES), p2 = r6(p1 + d);
    if (!parejas(v1, v2) || !limpio(p2, 1e6)) return null;
    return {
      en: 'En un tubo horizontal, el agua va a ' + con(v1, 'm/s') + ' con ' + con(p1, 'Pa') + '. Donde se ensancha, va a ' + con(v2, 'm/s') + '. ¿Qué presión tiene ahí?',
      ok: con(p2, 'Pa'), falsas: [
        falsa(limpio(p1 - d, 1e6), con(p1 - d, 'Pa'), 'Donde el agua va más lenta, la presión sube: se suma.'),
        falsa(limpio(p1 + 2 * d, 1e6), con(p1 + 2 * d, 'Pa'), MITAD),
        falsa(limpio(d, 1e6), con(d, 'Pa'), 'Eso es lo que sube: súmaselo a ' + P1 + '.'),
        falsa(limpio(p1 + 500 * (v1 - v2) * (v1 - v2), 1e6), con(p1 + 500 * (v1 - v2) * (v1 - v2), 'Pa'), CUADRADO_ANTES)
      ],
      pasos: [P2 + ' − ' + P1 + ' = 500 × (' + fmt(v1 * v1) + ' − ' + fmt(v2 * v2) + ') = ' + con(d, 'Pa') + '.',
        P2 + ' = ' + fmt(p1) + ' + ' + fmt(d) + ' = ' + b(con(p2, 'Pa')) + '.'],
      datos: { tipo: 'P2', P1: p1, v1: v1, v2: v2, resp: p2 }, dados: { P1: p1, v1: v1, v2: v2 }, pide: { P2: p2, dP: -d }
    };
  }
  // 3 · Con las áreas: primero la continuidad, luego Bernoulli.
  function bAreasP2() {
    var k = azar([2, 3, 4]), a2 = azar([2, 4, 5, 10, 20, 25, 50, 100]), a1 = k * a2, v1 = azar([0.5, 1, 1.5, 2, 2.5, 3, 4]), v2 = r6(k * v1);
    var d = dP(v1, v2), p1 = azar(PRESIONES), p2 = r6(p1 - d), dMal = dP(v1, k * k * v1);
    if (!parejas(v1, v2) || p2 < 5000 || !limpio(p2, 1e6)) return null;
    return {
      en: 'Un tubo horizontal pasa de ' + con(a1, 'cm²') + ' a ' + con(a2, 'cm²') + '. En lo ancho, el agua va a ' + con(v1, 'm/s') + ' con ' +
        con(p1, 'Pa') + '. ¿Qué presión tiene en lo angosto?',
      ok: con(p2, 'Pa'), falsas: [
        falsa(limpio(p1 + d, 1e6), con(p1 + d, 'Pa'), BAJA + ' Se resta.'),
        falsa(limpio(p1 - dMal, 1e6), con(p1 - dMal, 'Pa'), 'Con áreas no se eleva al cuadrado: ' + V2 + ' = ' + k + ' × ' + fmt(v1) + ' = ' + con(v2, 'm/s') + '.'),
        falsa(limpio(p1 - 2 * d, 1e6), con(p1 - 2 * d, 'Pa'), MITAD),
        falsa(limpio(d, 1e6), con(d, 'Pa'), 'Eso es lo que baja: réstaselo a ' + P1 + '.')
      ],
      pasos: [CONT + ' ' + V2 + ' = ' + fr(fmt(a1) + ' × ' + fmt(v1), fmt(a2)) + ' = ' + con(v2, 'm/s') + '.', pasoB(v1, v2),
        P2 + ' = ' + fmt(p1) + ' − ' + fmt(d) + ' = ' + b(con(p2, 'Pa')) + '.'],
      datos: { tipo: 'P2areas', P1: p1, A1: a1, A2: a2, v1: v1, resp: p2 }, dados: { A1: a1, A2: a2, P1: p1, v1: v1 }, pide: { P2: p2, dP: d, v2: v2 }
    };
  }
  // 3 · Con el diámetro: primero la continuidad, luego Bernoulli.
  function bDiametroP2() {
    var k = azar([2, 3]), v1 = azar([0.5, 1, 1.5, 2, 2.5, 3]), v2 = r6(k * k * v1), d = dP(v1, v2), p1 = azar(PRESIONES), p2 = r6(p1 - d), dMal = dP(v1, k * v1);
    if (!parejas(v1, v2) || p2 < 5000 || !limpio(p2, 1e6)) return null;
    return {
      en: 'En un tubo horizontal, el agua va a ' + con(v1, 'm/s') + ' con ' + con(p1, 'Pa') + '. Luego su diámetro baja a ' + PARTES[k] +
        '. ¿Qué presión tiene en lo angosto?',
      ok: con(p2, 'Pa'), falsas: [
        falsa(limpio(p1 - dMal, 1e6), con(p1 - dMal, 'Pa'), 'El área va con el diámetro al cuadrado: ' + V2 + ' = ' + (k * k) + ' × ' + fmt(v1) + ' = ' + con(v2, 'm/s') + '.'),
        falsa(limpio(p1 + d, 1e6), con(p1 + d, 'Pa'), BAJA + ' Se resta.'),
        falsa(limpio(p1 - 2 * d, 1e6), con(p1 - 2 * d, 'Pa'), MITAD),
        falsa(limpio(d, 1e6), con(d, 'Pa'), 'Eso es lo que baja: réstaselo a ' + P1 + '.')
      ],
      pasos: ['Diámetro entre ' + k + ': el área, entre ' + (k * k) + '. ' + V2 + ' = ' + (k * k) + ' × ' + fmt(v1) + ' = ' + con(v2, 'm/s') + '.', pasoB(v1, v2),
        P2 + ' = ' + fmt(p1) + ' − ' + fmt(d) + ' = ' + b(con(p2, 'Pa')) + '.'],
      datos: { tipo: 'P2diam', P1: p1, kd: k, v1: v1, resp: p2 }, dados: { P1: p1, kd: k, v1: v1 }, pide: { P2: p2, dP: d, v2: v2 }
    };
  }
  // 3 · La rapidez en lo angosto desde lo que baja la presión.
  function bV2() {
    var v1 = azar([1, 2, 3, 4, 5, 6]), v2 = azar([2, 3, 4, 5, 6, 7, 8, 9, 10, 12].filter(function (y) { return y > v1; })), d = dP(v1, v2);
    var c = r6(d / 500), r = Math.sqrt(c);
    return {
      en: 'En un tubo horizontal, el agua va a ' + con(v1, 'm/s') + '. En lo angosto, su presión es ' + con(d, 'Pa') + ' menor. ¿A qué rapidez va ahí?',
      ok: con(v2, 'm/s'), falsas: [
        falsa(true, con(v2 * v2, 'm/s'), 'Faltó sacar la raíz: ' + V2 + '² = ' + fmt(v2 * v2) + '.'),
        falsa(Math.abs(r - Math.round(r)) < 1e-9, con(Math.round(r), 'm/s'), 'Faltó sumar ' + V1 + '² = ' + fmt(v1 * v1) + ' antes de sacar la raíz.'),
        falsa(true, con(c, 'm/s'), 'Faltó sumar ' + V1 + '² y sacar la raíz.'),
        falsa(limpio(v1 * v1 + d / 1000), con(v1 * v1 + d / 1000, 'm/s'), 'Con agua, ρ/2 = 500, no 1,000; y falta la raíz.')
      ],
      pasos: [fmt(d) + ' = 500 × (' + V2 + '² − ' + fmt(v1 * v1) + '), así que ' + V2 + '² − ' + fmt(v1 * v1) + ' = ' + fmt(c) + '.',
        V2 + '² = ' + fmt(v2 * v2) + '; ' + V2 + ' = √' + fmt(v2 * v2) + ' = ' + b(con(v2, 'm/s')) + '.'],
      datos: { tipo: 'v2deP', v1: v1, dP: d, resp: v2 }, dados: { dP: d, v1: v1 }, pide: { v2: v2 }
    };
  }
  function genBernoulli(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([bDonde, bDondeAreas, bDif, bDif], 'Bernoulli', 1);
    if (nivel === 2) return intenta([bP2, bP2, bFrena], 'Bernoulli', 2);
    return intenta([bAreasP2, bDiametroP2, bV2], 'Bernoulli', 3);
  }

  /* ==================================================================
     fm-torricelli · v² = 2gh, con h la profundidad bajo la superficie; luego la raíz
     ================================================================== */
  // Rapideces enteras: la profundidad h = v²/20 sale exacta, y la raíz también.
  var TORR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 25, 30];
  function hDe(v) { return r6(v * v / 20); }
  var DEPOSITOS = [
    { n: 'un tanque de agua', v: [1, 10] }, { n: 'una pileta', v: [1, 7] }, { n: 'un depósito', v: [1, 12] },
    { n: 'una cisterna', v: [1, 8] }, { n: 'una torre de agua', v: [7, 20] }, { n: 'una presa', v: [10, 30] },
    { n: 'una alberca', v: [1, 8] }, { n: 'un tinaco', v: [1, 5] }, { n: 'un estanque', v: [1, 8] },
    { n: 'un aljibe', v: [1, 8] }, { n: 'un tanque elevado', v: [7, 16] }
  ];
  var RAIZ = 'Faltó sacar la raíz: v² = 2gh, y luego la raíz.';
  var TIEMPO = 'Eso es √(h/5), lo que tardaría en caer esa altura, en segundos; la rapidez sale de v² = 2gh.';
  function pasoT(h, v, fuerte) {
    return 'v² = 2gh = 2 × 10 × ' + fmt(h) + ' = ' + fmt(20 * h) + '; v = √' + fmt(20 * h) + ' = ' + fin(v, 'm/s', fuerte) + '.';
  }
  // 1 · La rapidez de salida.
  function tVel() {
    var w = azar(DEPOSITOS), v = azar(dentroDe(TORR, w.v)), h = hDe(v);
    var en = azar([
      cap(w.n) + ' tiene un agujero ' + con(h, 'm') + ' bajo la superficie del agua. ¿Con qué rapidez sale el agua?',
      'El agua de ' + w.n + ' sale por un agujero que está ' + con(h, 'm') + ' bajo la superficie. ¿Con qué rapidez sale?',
      'En ' + w.n + ', un agujero está a ' + con(h, 'm') + ' de profundidad. ¿Con qué rapidez sale el agua?'
    ]);
    return {
      en: en, ok: con(v, 'm/s'), falsas: [
        falsa(limpio(20 * h, 1e4), con(20 * h, 'm/s'), RAIZ),
        falsa(limpio(10 * h), con(10 * h, 'm/s'), 'Faltó el 2 y la raíz: v² = 2gh.'),
        falsa(limpio(v / 10), con(v / 10, 'm/s'), TIEMPO),
        ceros(v, 'm/s', 'Revisa la raíz: √' + fmt(20 * h) + ' = ' + fmt(v) + '.')
      ],
      pasos: ['v² = 2gh = 2 × 10 × ' + fmt(h) + ' = ' + fmt(20 * h) + '.', 'v = √' + fmt(20 * h) + ' = ' + b(con(v, 'm/s')) + '.'],
      datos: { tipo: 'v=raiz(2gh)', h: h, resp: v }, dados: { h: h }, pide: { v: v }
    };
  }
  // 1 · La profundidad que da una rapidez.
  function tProf() {
    var w = azar(DEPOSITOS), v = azar(dentroDe(TORR, w.v)), h = hDe(v);
    var en = azar([
      '¿A qué profundidad bajo la superficie debe estar un agujero en ' + w.n + ' para que el agua salga a ' + con(v, 'm/s') + '?',
      'En ' + w.n + ', ¿qué tan hondo, bajo la superficie, debe ir un agujero para que el agua salga a ' + con(v, 'm/s') + '?',
      '¿Qué tan abajo de la superficie hay que abrir un agujero en ' + w.n + ' para que el agua salga a ' + con(v, 'm/s') + '?'
    ]);
    return {
      en: en, ok: con(h, 'm'), falsas: [
        falsa(limpio(v * v / 10), con(v * v / 10, 'm'), 'Faltó el 2: v² = 2gh, así que h = v²/20.'),
        falsa(limpio(v / 20), con(v / 20, 'm'), 'Faltó elevar la rapidez al cuadrado: h = v²/20.'),
        falsa(limpio(v * v / 2), con(v * v / 2, 'm'), 'Faltó la g: h = v²/(2g) = v²/20.'),
        falsa(limpio(20 * v * v, 1e5), con(20 * v * v, 'm'), 'Multiplicaste: de v² = 20h sale h = v²/20.')
      ],
      pasos: ['v² = 2gh, así que ' + fmt(v * v) + ' = 20h.', 'h = ' + fr(fmt(v * v), '20') + ' = ' + b(con(h, 'm')) + '.'],
      datos: { tipo: 'h=v2/2g', v: v, resp: h }, dados: { v: v }, pide: { h: h }
    };
  }
  // 2 · La profundidad desde dos alturas, en m o en cm.
  var EN_ALTURAS = [
    { n: 'Un tinaco', u: 'm', v: [2, 4], H: 1.8 }, { n: 'Un tanque', u: 'm', v: [2, 8], H: 5 },
    { n: 'Una cisterna', u: 'm', v: [2, 6], H: 3 }, { n: 'Un depósito', u: 'm', v: [2, 8], H: 5 },
    { n: 'Una pileta', u: 'm', v: [2, 5], H: 1.8 }, { n: 'Un tambo', u: 'm', v: [1, 3], H: 1 },
    { n: 'Un garrafón', u: 'cm', v: [1, 3], H: 0.5 }, { n: 'Una botella', u: 'cm', v: [1, 2], H: 0.35 },
    { n: 'Una cubeta', u: 'cm', v: [1, 2], H: 0.4 }, { n: 'Un bote', u: 'cm', v: [1, 3], H: 0.5 }
  ];
  var ALTURAS_M = [0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9, 1, 1.2, 1.5, 2];
  var ALTURAS_CM = [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25];
  function enU(x, u) { return u === 'm' ? con(x, 'm') : con(r6(x * 100), 'cm'); }
  function exactaRaiz(c) { var r = Math.sqrt(c); return Math.abs(r - Math.round(r)) < 1e-9 ? Math.round(r) : null; }
  function tAlturas() {
    var w = azar(EN_ALTURAS), v = azar(dentroDe(TORR, w.v)), h = hDe(v), y = w.u === 'm' ? azar(ALTURAS_M) : r6(azar(ALTURAS_CM) / 100), H = r6(h + y);
    if (H > w.H) return null;
    var vy = exactaRaiz(20 * y), vH = exactaRaiz(20 * H), hc = r6(h * 100);
    var pasoH = w.u === 'm' ? 'h = ' + fmt(H) + ' − ' + fmt(y) + ' = ' + con(h, 'm') + ', la profundidad.'
      : 'h = ' + fmt(r6(H * 100)) + ' − ' + fmt(r6(y * 100)) + ' = ' + con(hc, 'cm') + ' = ' + con(h, 'm') + ', la profundidad.';
    return {
      en: azar([w.n + ' tiene el agua a ' + enU(H, w.u) + ' del fondo y un agujero a ' + enU(y, w.u) + ' del fondo. ¿Con qué rapidez sale el agua?',
        'En ' + w.n.toLowerCase() + ', el agua llega a ' + enU(H, w.u) + ' del fondo. Por un agujero a ' + enU(y, w.u) + ' del fondo, ¿con qué rapidez sale?']),
      ok: con(v, 'm/s'), falsas: [
        falsa(vy && vy !== v, con(vy, 'm/s'), 'h es la profundidad bajo la superficie, no la altura del agujero.'),
        falsa(vH && vH !== v, con(vH, 'm/s'), 'La profundidad se mide desde la superficie hasta el agujero, no hasta el fondo.'),
        falsa(limpio(20 * h, 1e4), con(20 * h, 'm/s'), RAIZ),
        falsa(w.u === 'cm', con(10 * v, 'm/s'), 'Pasa los cm a metros: ' + con(hc, 'cm') + ' = ' + con(h, 'm') + '.'),
        falsa(limpio(v / 10), con(v / 10, 'm/s'), TIEMPO)
      ],
      pasos: [pasoH, 'v² = 2gh = ' + fmt(20 * h) + '; v = √' + fmt(20 * h) + ' = ' + b(con(v, 'm/s')) + '.'],
      datos: { tipo: 'alturas', H: H, y: y, resp: v }, dados: { H: H, y: y }, pide: { h: h, v: v }
    };
  }
  // 2 · A cuatro, nueve o 16 veces la profundidad (o a la cuarta parte).
  var VECES_HONDO = { 4: 'cuatro', 9: 'nueve', 16: '16' };
  function tRazon() {
    var kk = azar([4, 4, 9, 16, 0.25]), v = azar([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8]), k = Math.sqrt(kk), w = r6(k * v);
    if (!limpio(w)) return null;
    var menos = kk < 1;
    var de = azar(['Por un agujero, el agua', 'Por un agujero de un tanque, el agua', 'Por un hoyo en un bote, el agua']);
    var en = menos ? de + ' sale a ' + con(v, 'm/s') + '. ¿A qué rapidez saldría por otro a la cuarta parte de esa profundidad?'
      : de + ' sale a ' + con(v, 'm/s') + '. ¿A qué rapidez saldría por otro a ' + VECES_HONDO[kk] + ' veces esa profundidad?';
    var falsas = menos ? [
      falsa(limpio(v / 4), con(v / 4, 'm/s'), 'La rapidez va con la raíz de la profundidad: la cuarta parte de hondo, la mitad de rápido.'),
      falsa(true, con(v, 'm/s'), 'Menos hondo, menos presión: sale más lento.'),
      falsa(true, con(2 * v, 'm/s'), 'Al revés: menos hondo, sale más lento.')
    ] : [
      falsa(true, con(kk * v, 'm/s'), 'La rapidez va con la raíz de la profundidad: ' + VECES_HONDO[kk] + ' veces más hondo, ' + k + ' veces más rápido.'),
      falsa(true, con(v, 'm/s'), 'Más hondo, más presión: sale más rápido.'),
      falsa(limpio(v / k), con(v / k, 'm/s'), 'Al revés: más hondo, sale más rápido.'),
      falsa(kk !== 4, con(kk / 2 * v, 'm/s'), 'Dividiste entre 2 en vez de sacar la raíz: √' + kk + ' = ' + k + '.')
    ];
    return {
      en: en, ok: con(w, 'm/s'), falsas: falsas,
      pasos: ['v² = 2gh: la rapidez va con la raíz de la profundidad.',
        menos ? 'La cuarta parte de hondo: √(1/4) = 1/2. v = ' + fmt(v) + ' ÷ 2 = ' + b(con(w, 'm/s')) + '.'
          : '√' + kk + ' = ' + k + ', así que v = ' + k + ' × ' + fmt(v) + ' = ' + b(con(w, 'm/s')) + '.'],
      datos: { tipo: 'razonH', v: v, kh: kk, resp: w }, dados: { kh: kk, v: v }, pide: { v2: w }
    };
  }
  // 2 · A qué altura del piso va el agujero.
  function tAgujero() {
    var v = azar([1, 2, 3, 4, 5, 6, 7]), h = hDe(v), H = azar([0.8, 1, 1.2, 1.5, 1.8, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6]), y = r6(H - h);
    if (y < 0.1) return null;
    return {
      en: azar(['Un tanque', 'Un depósito', 'Una torre de agua']) + ' tiene el agua a ' + con(H, 'm') + ' del piso. ¿A qué altura del piso debe ir un agujero para que el agua salga a ' + con(v, 'm/s') + '?',
      ok: con(y, 'm'), falsas: [
        falsa(true, con(h, 'm'), 'Ésa es la profundidad bajo la superficie: el agujero queda a ' + fmt(H) + ' − ' + fmt(h) + ' del piso.'),
        falsa(H - v * v / 10 > 0 && limpio(H - v * v / 10), con(H - v * v / 10, 'm'), 'Faltó el 2: h = v²/20.'),
        falsa(limpio(H - v / 20), con(H - v / 20, 'm'), 'Faltó elevar la rapidez al cuadrado: h = v²/20.'),
        falsa(limpio(H + h, 100), con(H + h, 'm'), 'Se resta: el agujero está abajo de la superficie.')
      ],
      pasos: ['h = ' + fr('v²', '20') + ' = ' + fr(fmt(v * v), '20') + ' = ' + con(h, 'm') + ' bajo la superficie.', 'Altura del agujero: ' + fmt(H) + ' − ' + fmt(h) + ' = ' + b(con(y, 'm')) + '.'],
      datos: { tipo: 'y=H-h', H: H, v: v, resp: y }, dados: { H: H, v: v }, pide: { h: h, y: y }
    };
  }
  // 3 · La botella terminada: hasta dónde llega el chorro. h y la altura del agujero son de la forma 0.05k²,
  // así que la rapidez (v² = 20h) y el tiempo de caída (y = 5t²) salen exactos.
  function tAlcance() {
    var kv = azar([2, 3, 4, 5, 6, 7, 8]), kt = azar([1, 2, 3, 4, 5, 6, 7, 8]), h = hDe(kv), y = r6(0.05 * kt * kt), H = r6(h + y);
    var v = kv, t = r6(kt / 10), x = r6(v * t);
    if (H > 4.5) return null;
    var quien = H <= 1.5 ? azar(['Un tinaco', 'Un bote alto', 'Un tambo']) : azar(['Un tanque', 'Un depósito']);
    return {
      en: quien + ' está en el piso, con el agua a ' + con(H, 'm') + ' de altura; se sigue llenando, así que el nivel no baja. Tiene un agujero a ' +
        con(y, 'm') + ' del piso. ¿A qué distancia de su pared cae el chorro?',
      ok: con(x, 'm'), falsas: [
        falsa(limpio(v * t * t), con(v * t * t, 'm'), 'Faltó sacar la raíz del tiempo: t² = ' + fmt(t * t) + ', t = ' + con(t, 's') + '.'),
        falsa(limpio(v * v * t), con(v * v * t, 'm'), 'Faltó sacar la raíz de la rapidez: v² = ' + fmt(v * v) + ', v = ' + con(v, 'm/s') + '.'),
        falsa(limpio(x / 2), con(x / 2, 'm'), 'En horizontal no hay aceleración: avanza como en MRU, d = vt, sin la mitad.'),
        falsa(y !== x, con(y, 'm'), 'Ésa es la altura que cae: lo que avanza en horizontal es d = vt.')
      ],
      pasos: ['h = ' + fmt(H) + ' − ' + fmt(y) + ' = ' + con(h, 'm') + ': ' + pasoT(h, v),
        'Cae ' + con(y, 'm') + ', como en MRUA: ' + fmt(y) + ' = 5t², t² = ' + fmt(t * t) + ', t = ' + con(t, 's') + '.',
        'Avanza como en MRU: d = vt = ' + fmt(v) + ' × ' + fmt(t) + ' = ' + b(con(x, 'm')) + '.'],
      datos: { tipo: 'alcance', H: H, y: y, resp: x }, dados: { H: H, y: y }, pide: { h: h, tc: t, v: v, x: x }
    };
  }
  // 3 · El gasto que sale por un agujero: G = Av.
  function tGastoAgujero() {
    var a = azar([1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50]), v = azar([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), h = hDe(v), G = r6(a * v / 10);
    if (!limpio(G)) return null;
    var w = azar(DEPOSITOS.filter(function (d) { return v >= d.v[0] && v <= d.v[1]; }));
    if (!w) return null;
    return {
      en: cap(w.n) + ' tiene un agujero de ' + con(a, 'cm²') + ', ' + con(h, 'm') + ' bajo la superficie. ¿Cuántos litros por segundo salen?',
      ok: con(G, 'L/s'), falsas: [
        falsa(limpio(a * v, 1e5), con(a * v, 'L/s'), 'Faltó pasar los cm² a m²: un m² tiene 10,000 cm².'),
        falsa(limpio(2 * a * h), con(2 * a * h, 'L/s'), 'Faltó sacar la raíz: v² = ' + fmt(20 * h) + ', v = ' + con(v, 'm/s') + '.'),
        falsa(limpio(10 * a * v, 1e6), con(10 * a * v, 'L/s'), 'Un m² tiene 10,000 cm², no 100: el paréntesis va al cuadrado.'),
        ceros(G, 'L/s', 'Revisa los ceros: ' + fmt(a / 10000) + ' × ' + fmt(v) + ' = ' + fmt(a * v / 10000) + ' m³/s.')
      ],
      pasos: [pasoT(h, v), 'A = ' + pasaCm2(a) + '.',
        'G = Av = ' + fmt(a / 10000) + ' × ' + fmt(v) + ' = ' + con(a * v / 10000, 'm³/s') + ' = ' + b(con(G, 'L/s')) + '.'],
      datos: { tipo: 'gastoAgujero', a: a, h: h, resp: G }, dados: { a: a, h: h }, pide: { G: G, v: v }
    };
  }
  function genTorricelli(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([tVel, tProf], 'Torricelli', 1);
    if (nivel === 2) return intenta([tAlturas, tAlturas, tRazon, tAgujero], 'Torricelli', 2);
    return intenta([tAlcance, tAlcance, tGastoAgujero], 'Torricelli', 3);
  }

  /* ==================================================================
     fm-ideas · concepto (pocas versiones por naturaleza)
     ================================================================== */
  // [tema, nivel, pregunta, correcta, [[falsa, por qué no]…], porque]. Las del nivel 2 caben en el reto.
  var IDEAS = [
    ['bernoulli', 1, '¿Por qué sale más rápido el agua si tapas con el dedo parte de la punta de la manguera?', 'El mismo gasto pasa por un área más chica',
      [['Porque el dedo empuja el agua', 'El dedo no empuja: sólo achica el área por donde sale.'], ['Porque sale más agua por segundo', 'No sale más: el gasto es el mismo, por un hoyo más chico.'], ['Porque el agua se vuelve más densa', 'El agua casi no se comprime: su densidad no cambia.']],
      'A₁v₁ = A₂v₂: si el área baja, la rapidez sube.'],
    ['bernoulli', 1, 'En un tubo horizontal, ¿qué le pasa a la presión donde el agua va más rápido?', 'Baja',
      [['Sube', 'Al revés: donde va más rápido, la presión es menor.'], ['No cambia', 'Cambia: parte de la energía de presión se vuelve energía cinética.'], ['Se vuelve cero', 'Baja, pero no tiene por qué llegar a cero.']],
      'Bernoulli: donde la rapidez sube, la presión baja.'],
    ['viscosidad', 1, '¿Qué es la viscosidad?', 'La fricción entre las capas de un fluido',
      [['La masa de cada m³ de un fluido', 'Ésa es la densidad.'], ['El empuje de un líquido hacia arriba', 'Ése es el empuje, el de Arquímedes.'], ['La fuerza por cada m² en un fluido', 'Ésa es la presión: P = F/A.']],
      'Entre más viscoso, más le cuesta fluir: la miel, más que el agua.'],
    ['viscosidad', 1, '¿Cuál de estos líquidos es el más viscoso?', 'La miel',
      [['El agua', 'El agua corre fácil; la miel, despacio.'], ['La acetona', 'Fluye todavía más fácil que el agua.'], ['La leche', 'Fluye casi como el agua; la miel, mucho más despacio.']],
      'La miel fluye despacio: tiene mucha fricción entre sus capas.'],
    ['superficie', 1, '¿Por qué un clip de metal puede quedarse sobre el agua?', 'Por la tensión superficial',
      [['Por el empuje de Arquímedes', 'El metal es más denso que el agua: con puro empuje se hundiría.'], ['Porque el metal es menos denso que el agua', 'Es más denso: lo sostiene la «piel» del agua.'], ['Por la viscosidad del agua', 'El agua casi no es viscosa: lo sostiene la tensión superficial.']],
      'La superficie del agua es como una piel que aguanta su peso.'],
    ['superficie', 1, '¿Qué es la capilaridad?', 'Que un líquido suba por un tubo muy delgado',
      [['Que un líquido se evapore', 'Eso es la evaporación.'], ['Que un líquido fluya despacio', 'Eso es la viscosidad.'], ['Que un objeto flote', 'Eso es el empuje de Arquímedes.']],
      'El agua se pega al vidrio más que a sí misma y sube por el tubito.'],
    ['superficie', 1, '¿Cómo puede el zapatero, un insecto, caminar sobre el agua?', 'Lo sostiene la tensión superficial',
      [['Flota porque es menos denso', 'No se mete al agua: se para sobre su «piel».'], ['Nada muy rápido', 'Está parado sobre el agua, no nadando.'], ['Lo sostiene la viscosidad del agua', 'El agua casi no es viscosa: es la tensión superficial.']],
      'Su peso se reparte en sus patas y la «piel» del agua lo aguanta.'],

    ['bernoulli', 2, '¿Por qué se juntan dos hojas de papel si soplas entre ellas?', 'Entre ellas, la presión del aire baja',
      [['El soplo las empuja una hacia la otra', 'Soplas entre ellas: las junta el aire quieto de afuera.'], ['El aire de en medio pesa más', 'No es el peso: es la presión, que baja donde el aire corre.'], ['Se cargan de electricidad', 'No es carga eléctrica: es la presión del aire.']],
      'El aire rápido de en medio tiene menos presión; el de afuera, quieto, las empuja una contra otra.'],
    ['bernoulli', 2, 'Abres la regadera y la cortina del baño se mete hacia ti. ¿Por qué?', 'Adentro, el aire se mueve y su presión baja',
      [['El agua la empuja hacia adentro', 'El agua cae hacia abajo: la mete la diferencia de presión.'], ['El vapor la jala', 'El vapor no jala: la empuja el aire de afuera, con más presión.'], ['Afuera el aire tiene menos presión', 'Al revés: afuera, el aire quieto tiene más presión.']],
      'Donde el aire corre, la presión baja: el aire quieto de afuera, con más presión, empuja la cortina.'],
    ['bernoulli', 2, 'En un ventarrón, ¿por qué puede salir volando un techo de lámina?', 'Arriba el aire corre y su presión baja',
      [['El viento lo levanta desde abajo', 'El viento corre por encima: lo empuja el aire quieto de adentro.'], ['La lámina se hace más ligera', 'Su peso no cambia.'], ['Arriba la presión sube', 'Al revés: donde el aire corre, la presión baja.']],
      'Adentro de la casa, el aire quieto tiene más presión que el de arriba: empuja el techo hacia arriba.'],
    ['bernoulli', 2, 'Al apretar la perilla de un atomizador, ¿por qué sube el líquido por el tubito?', 'Sobre el tubito, la presión del aire baja',
      [['La perilla empuja el líquido', 'La perilla sopla aire; no toca el líquido.'], ['El aire calienta el líquido', 'No lo calienta: es la presión.'], ['El líquido sube por su peso', 'Su peso lo jala hacia abajo.']],
      'El aire rápido sobre el tubito tiene menos presión; la del frasco, mayor, sube el líquido.'],
    ['bernoulli', 2, 'Sobre el ala de un avión, el aire va más rápido que abajo de ella. ¿Dónde es mayor la presión?', 'Abajo del ala',
      [['Arriba del ala', 'Donde el aire va más rápido, la presión es menor.'], ['Es igual arriba y abajo', 'Si fuera igual, la presión no empujaría el ala hacia arriba.'], ['Depende del peso del avión', 'Depende de la rapidez del aire, no del peso.']],
      'Abajo, el aire va más lento y tiene más presión: esa diferencia ayuda a sostener el avión.'],
    ['viscosidad', 2, 'El aceite flota en el agua. ¿Qué te dice eso de él?', 'Que es menos denso que el agua',
      [['Que es menos viscoso que el agua', 'Flotar habla de la densidad; el aceite es más viscoso que el agua.'], ['Que es más denso que el agua', 'Lo más denso se hunde.'], ['Que no tiene viscosidad', 'Sí tiene, y más que el agua.']],
      'Flota por ser menos denso; y aun así es más viscoso: densidad y viscosidad son cosas distintas.'],
    ['viscosidad', 2, 'Si calientas aceite de motor, ¿qué pasa con su viscosidad?', 'Baja: fluye más fácil',
      [['Sube: fluye más lento', 'Al revés: frío está espeso; caliente, fluye.'], ['No cambia', 'Cambia mucho con la temperatura.'], ['Se vuelve más denso', 'Calentarlo no lo hace más denso; lo que cambia es qué tan fácil fluye.']],
      'Caliente, el aceite fluye más fácil: su viscosidad baja. Frío, el motor batalla al arrancar.'],
    ['superficie', 2, '¿Por qué las gotas de agua salen redondas?', 'Por la tensión superficial',
      [['Por la presión del aire', 'El aire empuja igual por todos lados: la forma la da la «piel» del agua.'], ['Por la gravedad', 'La gravedad las aplasta, no las redondea.'], ['Por su viscosidad', 'La viscosidad frena el flujo; no le da forma a la gota.']],
      'La «piel» del agua jala hacia adentro y deja la gota con la menor superficie: redonda.'],
    ['superficie', 2, '¿Qué le hace el jabón al agua?', 'Le baja la tensión superficial',
      [['Le sube la tensión superficial', 'Al revés: con jabón, el clip se hunde.'], ['La hace mucho más densa', 'Casi no cambia su densidad.'], ['La hace mucho más viscosa', 'Casi no cambia su viscosidad.']],
      'Con jabón, la «piel» del agua se debilita: el clip se hunde y el agua moja mejor.'],
    ['superficie', 2, 'Metes en agua un tubo de vidrio delgado y otro grueso. ¿En cuál sube más el agua?', 'En el delgado',
      [['En el grueso', 'Al revés: entre más delgado, más sube.'], ['Igual en los dos', 'Depende del grosor: en el delgado sube más.'], ['En ninguno', 'Sí sube: el agua se pega al vidrio.']],
      'Capilaridad: el agua se pega al vidrio y sube; entre más delgado el tubo, más sube.'],
    ['superficie', 2, '¿Por qué una servilleta de papel absorbe el agua derramada?', 'El agua sube por sus huequitos: capilaridad',
      [['El papel es más denso que el agua', 'La densidad no tiene que ver: el agua sube por los huequitos.'], ['La servilleta evapora el agua', 'No se evapora: se mete por los huequitos del papel.'], ['Por la viscosidad del agua', 'La viscosidad frena; el agua sube por capilaridad.']],
      'El papel tiene huequitos muy delgados: el agua se pega a sus fibras y sube, como en un tubo delgado.'],

    ['bernoulli', 3, '¿Qué mide un tubo de Venturi?', 'La rapidez de un fluido',
      [['Su densidad', 'Para eso hay un densímetro.'], ['Su viscosidad', 'El Venturi no mide la fricción del fluido.'], ['Su temperatura', 'Para eso hay un termómetro.']],
      'Se angosta: con la diferencia de presión entre lo ancho y lo angosto se sabe qué tan rápido va.'],
    ['bernoulli', 3, 'Según Bernoulli, ¿qué se conserva a lo largo de un tubo?', 'La energía de cada m³ de fluido',
      [['La presión', 'La presión cambia: baja donde el fluido va rápido.'], ['La rapidez', 'Cambia con el área: lo dice la continuidad.'], ['La altura', 'La altura puede cambiar; se conserva la suma de las tres energías.']],
      'P + ρv²/2 + ρgh no cambia: es la conservación de la energía, por cada m³.'],
    ['viscosidad', 3, '¿Para qué fluidos funciona bien la ecuación de Bernoulli?', 'Para los de poca viscosidad',
      [['Para los muy viscosos', 'Con mucha fricción se pierde energía: Bernoulli ya no se cumple.'], ['Para cualquiera, aun la miel', 'La miel pierde mucha energía por fricción.'], ['Sólo para los gases', 'Sirve para líquidos y gases, si son poco viscosos.']],
      'Bernoulli supone que no se pierde energía por fricción: sirve para fluidos poco viscosos, como el agua.'],
    ['viscosidad', 3, 'Sueltas una canica en agua y otra igual en miel. ¿Cuál llega primero al fondo?', 'La del agua',
      [['La de la miel', 'La miel la frena más: es más viscosa.'], ['Llegan juntas', 'La viscosidad las frena distinto.'], ['Depende de cuál pese más', 'Son iguales: lo que cambia es el líquido.']],
      'La miel es más viscosa: frena mucho más a la canica.'],
    ['superficie', 3, 'Pones un clip sobre el agua y luego una gota de jabón. ¿Qué pasa con el clip?', 'Se hunde',
      [['Flota mejor', 'Al revés: el jabón debilita la «piel» del agua.'], ['Sigue igual', 'El jabón cambia la tensión superficial.'], ['Sale disparado hacia arriba', 'Nada lo empuja hacia arriba: se hunde.']],
      'El jabón baja la tensión superficial: la «piel» del agua ya no aguanta el clip.'],
    ['superficie', 3, 'En un tubo delgado de vidrio, el agua sube, pero el mercurio baja. ¿Por qué?', 'Se pega más a sí mismo que al vidrio',
      [['Porque es muy pesado', 'Su peso no es la razón: depende de a qué se pega más.'], ['Porque es muy viscoso', 'No es la viscosidad: es que no se pega al vidrio.'], ['Porque está más frío que el agua', 'La temperatura no es la razón.']],
      'El agua se pega más al vidrio que a sí misma y sube; el mercurio, al revés: baja.'],
    ['superficie', 3, '¿Qué ayuda a que el agua suba por el tallo de una planta?', 'La capilaridad, en sus tubitos delgados',
      [['El empuje de Arquímedes', 'El empuje es para lo que está sumergido.'], ['La viscosidad del agua', 'La viscosidad frena el flujo; no lo sube.'], ['La densidad de la planta', 'La densidad no tiene que ver.']],
      'Los tallos tienen tubitos muy delgados: el agua sube por capilaridad, como en una mecha.'],
    ['superficie', 3, '¿Por qué el aceite sube por la mecha de una lámpara?', 'Por capilaridad',
      [['Por el calor de la flama', 'Sube aun con la lámpara apagada.'], ['Por el empuje de Arquímedes', 'El empuje es para lo que está sumergido.'], ['Porque el aceite es menos denso', 'Flotar no es subir por una mecha: es capilaridad.']],
      'La mecha tiene huequitos muy delgados: el aceite se pega a sus fibras y sube.']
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

  M.GENERADORES['fm-gasto'] = genGasto;
  M.GENERADORES['fm-continuidad'] = genContinuidad;
  M.GENERADORES['fm-bernoulli'] = genBernoulli;
  M.GENERADORES['fm-torricelli'] = genTorricelli;
  M.GENERADORES['fm-ideas'] = genIdeas;

  // Para las pruebas y la tarea: los formatos y el filtro de lo ya resuelto.
  M.fluidosMovimiento = {
    fmt: fmt, repite: repite, huella: huella, cantidades: cantidades, claveTexto: claveTexto, IDEAS: IDEAS,
    YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA
  };
})();
