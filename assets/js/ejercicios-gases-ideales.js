/* Práctica de «Los gases ideales» (Física, semana 28). Usa el motor de ejercicios-motor.js y las herramientas de
 * ejercicios-fisica.js (M.fisica: armar, juntar, azar). Cada generador devuelve
 * { enunciado, correcta, opciones: [{ val, ok, err }], meta }, con meta.pasos para enseñar la solución.
 *
 *   gi-leyes    las tres leyes, con la misma cantidad de gas y algo fijo.
 *               1 · Boyle (T fija): el volumen o la presión final, en un cilindro o en una jeringa tapada; Charles
 *                   (P fija) y Gay-Lussac (V fijo) con las temperaturas ya en kelvin
 *               2 · Charles y Gay-Lussac con °C que se pasan a K (un globo, una jeringa con el émbolo libre, un
 *                   frasco de vidrio cerrado, un cilindro o un recipiente de laboratorio); Boyle hacia atrás (el
 *                   volumen que tenía); Boyle con las dos presiones en mmHg, sin pasarlas a atm
 *               3 · la temperatura final, en °C o en K; Boyle con una presión en mmHg y la otra en atm;
 *                   Gay-Lussac con la presión inicial en mmHg y la final en atm
 *   gi-general  la ley general, P₁V₁/T₁ = P₂V₂/T₂, cuando cambian las tres.
 *               1 · la presión o el volumen final, en kelvin
 *               2 · con °C; el volumen que tenía (hacia atrás). Los pasos sacan primero P₁V₁/T₁, para que el
 *                   «porque» del reto no lleve fracciones con un producto abajo
 *               3 · la temperatura final, en K o en °C; con mL y L, o con mmHg y atm, mezclados
 *   gi-estado   la ecuación de estado, PV = nRT, con R = 0.082 atm·L/(mol·K).
 *               1 · V, P o n, con T en kelvin
 *               2 · n, V o P con T en °C; T en kelvin; la presión en mmHg
 *               3 · T en °C; V en mL; P en mmHg; n con el volumen en mL y la presión en mmHg
 *   gi-ideas    concepto: el globo en el congelador, por qué en kelvin, el cero absoluto, la bolsa de papas, qué es
 *               la presión para la teoría cinética, por qué no se calienta un aerosol y otras. Tiene pocas versiones
 *               por naturaleza y no cuenta para el mínimo de 200 enunciados. Recuerda las que ya salieron en cada
 *               nivel para no repetirlas en una tanda.
 *
 * Números para hacer de cabeza (Gil enseña sin calculadora): todas las opciones, la correcta y las falsas, salen
 * exactas con a lo más dos decimales, o con «≈» si se redondean. Las temperaturas en kelvin quedan redondas
 * (27 °C = 300 K, 127 °C = 400 K, −73 °C = 200 K) y con R = 0.082 se usan 200, 250, 300, 350, 400, 450, 500 o 600 K,
 * que dan RT = 16.4, 20.5, 24.6, 28.7, 32.8, 36.9, 41 o 49.2. Las presiones en mmHg son cuartos de atmósfera
 * (190 mmHg = 0.25 atm; 1,140 mmHg = 1.5 atm). Cada opción falsa es un error real, con su explicación, y sólo se
 * ofrece si se escribe de cabeza. Toda cuenta de los pasos sale de cabeza (ver «De cabeza»). Los datos son de
 * verdad: un globo de fiesta tiene de 2 a 5 L; una jeringa, de 5 a 60 mL; un congelador está a −18 °C; un coche al
 * sol llega a 57 °C; el agua caliente, hasta 97 °C; en el laboratorio, de −73 °C a 327 °C y de 0.25 a 5 atm. Nada
 * de llantas, ollas exprés ni tanques con manómetro (marcan la presión de más, no la total).
 * Lo que la lección ya resuelve no sale aquí: ver YA_RESUELTOS. M.gasesIdeales queda expuesto para las pruebas
 * (scratch/semana-28/gi-prueba-generadores.mjs) y para la tarea. */
(function () {
  'use strict';
  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var azar = F.azar;
  var NB = ' ';
  var R_GAS = 0.082;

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
  function de(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  // El número y su unidad, con un espacio que no se rompe (F.juntar no une atm, mmHg ni °C).
  function con(x, u) { return fmt(x) + NB + u; }
  function atm(x) { return con(x, 'atm'); }
  function mmhg(x) { return con(x, 'mmHg'); }
  function lit(x) { return con(x, 'L'); }
  function ml(x) { return con(x, 'mL'); }
  function kel(x) { return con(x, 'K'); }
  function cel(x) { return con(x, '°C'); }
  function mol(x) { return con(x, 'mol'); }
  // Una opción falsa que no sale exacta se redondea, con «≈».
  function aprox(x, u) {
    if (limpio(x)) return con(x, u);
    if (x < 0.1) return '≈' + NB + con(Number(x.toPrecision(1)), u);
    var d = x >= 100 ? 0 : x >= 10 ? 1 : 2, k = Math.pow(10, d);
    return '≈' + NB + con(Math.round(x * k) / k, u);
  }
  function falsa(cond, h, err) { return cond ? { h: h, err: err } : null; }
  function sub(l, k) { return l + '<sub>' + k + '</sub>'; }
  var P1 = sub('P', 1), P2 = sub('P', 2), V1 = sub('V', 1), V2 = sub('V', 2), T1 = sub('T', 1), T2 = sub('T', 2);
  function prod(a, b) { return fmt(a) + ' × ' + fmt(b); }
  // «T₁ = 27 + 273 = 300 K».
  function aK(c) { return r12(c + 273); }
  function pasaK(nombre, c) { return nombre + ' = ' + fmt(c) + ' + 273 = ' + kel(aK(c)); }
  // El paréntesis que convierte, con la unidad que se cancela tachada, como en Corriente y magnetismo.
  function tacha(u) { return '<span class="conv-u conv-u--tachada">' + u + '</span>'; }
  function par(n, d) { return '<span class="conv-pot"><span class="conv-par">(</span>' + fr(n, d) + '<span class="conv-par">)</span></span>'; }
  function deMm(m) { return fmt(m) + NB + tacha('mmHg') + ' ' + par('1' + NB + 'atm', '760' + NB + tacha('mmHg')) + ' = ' + atm(r12(m / 760)); }
  function aMm(a) { return fmt(a) + NB + tacha('atm') + ' ' + par('760' + NB + 'mmHg', '1' + NB + tacha('atm')) + ' = ' + mmhg(r12(a * 760)); }
  function deMl(x) { return fmt(x) + NB + tacha('mL') + ' ' + par('1' + NB + 'L', '1,000' + NB + tacha('mL')) + ' = ' + lit(r12(x / 1000)); }
  function aMl(x) { return fmt(x) + NB + tacha('L') + ' ' + par('1,000' + NB + 'mL', '1' + NB + tacha('L')) + ' = ' + ml(r12(x * 1000)); }

  /* ---------- Los números con que se arman ---------- */
  var P_CIL = [0.25, 0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.25, 1.5, 1.6, 2, 2.4, 2.5, 3, 4, 5];
  var V_CIL = [0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.5, 1.6, 2, 2.4, 2.5, 3, 3.2, 3.6, 4, 4.5, 4.8, 5, 6, 7.5, 8, 9, 10, 12, 15, 16, 18, 20];
  var P_JER = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3];
  var V_JER = [5, 6, 8, 10, 12, 15, 16, 18, 20, 24, 25, 30, 36, 40, 45, 48, 50, 60];
  var V_GLOBO = [2, 2.5, 3, 3.5, 4, 4.5, 5];
  var T_LAB = [200, 250, 300, 350, 400, 450, 500, 600];
  var C_LAB = [-73, -23, 27, 77, 127, 177, 227, 327];
  var MMHG = [190, 380, 570, 760, 950, 1140, 1520, 2280];
  var N_MOL = [0.05, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.5, 2, 2.5, 3, 4, 5];
  function fueraDeRango(v, min, max) { return !(v >= min - 1e-12 && v <= max + 1e-12); }

  /* ---------- Lo que ya está resuelto en la lección no sale aquí ----------
     Huella de un ejercicio: sus cantidades, cada una con su papel, ya en atm, L, K y mol, ordenadas y unidas con «|».
     Los papeles:
       P1, V1, T1   la presión, el volumen y la temperatura del estado de antes (con las leyes);
       P2, V2, T2   los del estado de después;
       P, V, T      lo que se queda fijo en una ley, cuando el enunciado lo dice (la temperatura de Boyle, la presión
                    de Charles, el volumen de Gay-Lussac), o, con PV = nRT, la presión, el volumen y la temperatura;
       n            los moles, con PV = nRT.
     Cada dato se anota una sola vez y en una sola unidad, ya pasado: 40 mL se anota V1:0.04, nunca también 40;
     1,140 mmHg, P:1.5; 27 °C, T1:300. Lo que se queda fijo se anota una vez, sin 1 ni 2. Los números van como en
     JavaScript, con seis cifras: «0.04», «22.386», sin unidades ni comas. Una entrada junta todo lo que se dice de
     un mismo problema, con sus respuestas; puede traer de más, nunca de menos. Un ejercicio la repite si todas sus
     cantidades (datos y respuesta) están en ella, con sus papeles o con los estados 1 y 2 intercambiados (ir de A a
     B es el mismo problema que ir de B a A); o si tiene 4 cantidades o más y todos sus números están en ella, aunque
     con otros papeles (los mismos números con otra ley). A diferencia de la semana 27, dos datos sueltos no bastan:
     1 atm y 300 K salen en casi todo, y excluirían de más. Una pregunta sin cantidades (las de concepto) se compara
     por su texto: «texto:<enunciado en minúsculas, sin etiquetas>». M.gasesIdeales.huella(datos) da la huella de un
     ejercicio, con los estados en el orden que da la menor en orden alfabético. */
  var YA_RESUELTOS = [
    // La escena de Boyle: 3 L, 2 L y 1.5 L a 300 K, con 1 atm, 1.5 atm y 2 atm.
    'P1:1|P2:1.5|T:300|V1:3|V2:2',
    'P1:1|P2:2|T:300|V1:3|V2:1.5',
    'P1:1.5|P2:2|T:300|V1:2|V2:1.5',
    // La escena de Gay-Lussac: 3 L, con 300 K, 450 K y 600 K, y 1 atm, 1.5 atm y 2 atm.
    'P1:1|P2:1.5|T1:300|T2:450|V:3',
    'P1:1|P2:2|T1:300|T2:600|V:3',
    'P1:1.5|P2:2|T1:450|T2:600|V:3',
    // Reglas: la bolsa de papas (0.76 L a 1 atm, ≈ 1 L a ≈ 0.76 atm); el frasco en el coche al sol (1 atm a 27 °C,
    // 1.1 atm a 57 °C); la ley general con números (6 L, 1 atm y 300 K a 5 L y 400 K: 1.6 atm).
    'P1:1|P2:0.76|V1:0.76|V2:1',
    'P1:1|P2:1.1|T1:300|T2:330',
    'P1:1|P2:1.6|T1:300|T2:400|V1:6|V2:5',
    // Reglas: un mol a 0 °C y 1 atm (≈ 22.4 L) y a 27 °C (24.6 L).
    'P:1|T:273|V:22.386|n:1',
    'P:1|T:273|V:22.4|n:1',
    'P:1|T:300|V:24.6|n:1',
    // Cuidado: de 20 °C a 40 °C (293 K a 313 K); la jeringa de 40 mL a 1 atm, apretada a 2 atm (20 mL); la jeringa de
    // 24.6 mL a 760 mmHg y 27 °C (0.001 mol).
    'T1:293|T2:313',
    'P1:1|P2:2|V1:0.04|V2:0.02',
    'P:1|T:300|V:0.0246|n:0.001',
    // El ejemplo 1: el globo de 4 L a 27 °C, al congelador, a −18 °C: 3.4 L.
    'T1:255|T2:300|V1:3.4|V2:4',
    // El ejemplo 2: 8.2 L de oxígeno a 27 °C y 1,140 mmHg: 0.5 mol.
    'P:1.5|T:300|V:8.2|n:0.5'
  ];
  // No hay hoja de Gil para este tema: la lista queda vacía.
  var DE_LA_HOJA = [];
  // La tarea del cuaderno (examenes-pdf/tarea-gases-ideales.html): sus 130 huellas, de
  // excluir-practica.json, para que la práctica no repita sus ejercicios.
  var EN_LA_TAREA = [
    "P1:0.3|P2:0.45|T1:280|T2:420", "P1:0.5|P2:0.9|T1:200|T2:360", "P1:0.5|P2:1.8|V1:16.2|V2:4.5",
    "P1:0.5|P2:1|T1:280|T2:300|V1:7|V2:3.75", "P1:0.5|P2:2.25|V1:7.2|V2:1.6", "P1:0.5|P2:2|V1:40|V2:10",
    "P1:0.6|P2:1.75|V1:14|V2:4.8", "P1:0.6|P2:2.25|T1:400|T2:600|V1:7|V2:2.8", "P1:0.75|P2:0.9|T1:300|T2:360",
    "P1:0.75|P2:1.5|V1:5.6|V2:2.8", "P1:0.75|P2:3|V1:16.8|V2:4.2", "P1:0.76|P2:1.9|V1:0.5|V2:0.2",
    "P1:0.76|P2:1|V1:1.5|V2:1.14", "P1:0.87|P2:1.2|T1:290|T2:400", "P1:0.8|P2:2|V1:0.035|V2:0.014",
    "P1:0.921053|P2:1.25|T1:280|T2:380", "P1:0.9|P2:1.5|V1:14|V2:8.4", "P1:0.9|P2:1|T1:315|T2:350",
    "P1:0.9|P2:2.1|T1:250|T2:350|V1:6|V2:3.6", "P1:1.05|P2:1.75|T1:240|T1:786|T2:400",
    "P1:1.25|P2:1.2|T1:500|T2:420|V1:1.6|V2:1.4", "P1:1.25|P2:1.75|V1:2.8|V2:2", "P1:1.25|P2:1.8|T1:250|T2:360",
    "P1:1.25|P2:3.5|V1:5.6|V2:2", "P1:1.2|P2:1.4|T1:200|T2:300|V1:3.5|V2:4.5", "P1:1.2|P2:2.4|V1:7|V2:3.5",
    "P1:1.4|P2:1.75|T1:400|T2:500", "P1:1.4|P2:1.75|V1:4|V2:3.2", "P1:1.4|P2:1|V1:0.03|V2:0.042",
    "P1:1.4|P2:3|T1:280|T2:600", "P1:1.4|P2:4|V1:18|V2:6.3", "P1:1.75|P2:1|T1:420|T2:240",
    "P1:1.75|P2:3.5|V1:2.4|V2:1.2|V2:912", "P1:1.8|P2:3|T1:240|T2:200|V1:2|V2:1",
    "P1:2.1|P2:3|T1:360|T2:450|V1:0.8|V2:0.7", "P1:2.25|P2:3|T1:270|T2:360", "P1:2.5|P2:3|T1:240|T2:360|V1:2|V2:2.5",
    "P1:2.5|P2:3|T1:280|T2:360|V1:2.8|V2:3", "P1:2.8|P2:4|T1:360|T2:400|V1:9|V2:7", "P1:2|P2:3.5|T1:320|T2:560",
    "P1:2|P2:3|T1:320|T2:480", "P1:2|P2:4|V1:14|V2:28|V2:7", "P1:3.5|P2:3|T1:280|T2:360|V1:4|V2:6",
    "P1:3.5|P2:3|T1:420|T2:240|V1:3|V2:2", "P1:3.5|P2:4|T1:250|T2:400|V1:5|V2:7", "P1:3|P2:4|T1:273|T2:364", "P:0.1",
    "P:0.3|T:300|V:12.3|n:0.15", "P:0.3|T:600|V:8.2|V:831|n:0.05", "P:0.75", "P:0.75|T:500|V:49.2|n:0.9",
    "P:0.8|T:250|V:41|n:1.6", "P:0.9|T:200|V:8.2|n:0.45", "P:0.9|T:300|V:4.1|n:0.15", "P:0.9|T:450|V:41|n:1",
    "P:1.25", "P:1.4|T:350|V:2.05|n:0.1", "P:1.4|T:350|V:20.5|n:1", "P:1.5|T:400|V:3.28|n:0.15",
    "P:1.75|T:200|V:32.8|n:3.5", "P:1.75|T:250|V:16.4|n:1.4", "P:1.75|T:350|V:3.28|n:0.2",
    "P:2.25|T:300|V:3.28|n:0.3", "P:2.25|T:500|V:16.4|n:0.9", "P:2.25|T:600|V:32.8|n:1.5", "P:2.75",
    "P:2|T:200|V:2.87|n:0.35", "P:2|T:200|V:28.7|n:3.5", "P:2|T:400|V:2.46|n:0.15", "P:3.5",
    "P:3.5|T:250|V:8.2|n:1.4", "P:3.5|T:350|V:1.64|n:0.2", "P:3.5|T:350|V:8.2|n:1", "P:3.5|T:500|V:8.2|n:0.7",
    "P:3|T:250|V:12.3|n:1.8", "P:4.5|T:450|V:0.82|n:0.1", "P:4.5|T:500|V:8.2|n:0.9|n:684", "P:4|T:250|V:12.3|n:2.4",
    "T1:200|T2:300|V1:2.8|V2:4.2", "T1:200|T2:400", "T1:200|T2:560|V1:2|V2:5.6", "T1:250|T2:300|V1:0.03|V2:0.036",
    "T1:270|T2:300|V1:2.7|V2:3", "T1:280|T2:350|V1:10|V2:12.5", "T1:280|T2:360|V1:0.035|V2:0.045", "T1:290|T2:580",
    "T1:300|T2:310|V1:0.6|V2:0.62", "T1:300|T2:360|V1:6|V2:7.2", "T1:300|T2:450|V1:4.2|V2:6.3",
    "T1:300|T2:450|V1:6.4|V2:9.6", "T1:350|T2:400|V1:21|V2:24", "T1:350|T2:480|V1:3.5|V2:4.8",
    "T1:350|T2:500|V1:4.9|V2:7", "T1:420|T2:450|V1:1.4|V2:1.5", "T:173", "T:233", "T:250", "T:263", "T:320", "T:500",
    "V:0.06", "V:0.08", "V:0.75", "V:2.4",
    "texto:aprietas con las manos una pelota de plástico cerrada, sin que se caliente.",
    "texto:calientas un gas en un cilindro cuyo émbolo sube libre, sin atorarse.",
    "texto:con el volumen fijo, un gas pasa de 7 °c a 147 °c. ¿su presión crece veintiún veces?",
    "texto:dos cilindros con émbolo libre tienen la misma cantidad de gas, a la misma presión; uno está a 600 k y el otro a 200 k. ¿cuántas veces más volumen tiene el primero?",
    "texto:dos cuartos iguales están a la misma temperatura, pero uno tiene el doble de partículas de aire. ¿cuál tiene más presión y por qué?",
    "texto:el aire de un tanque cerrado se enfría toda la noche. ¿sus partículas quedan más lentas o más rápidas, en promedio? ¿y la presión del tanque?",
    "texto:el gas de un foco incandescente se calienta al prenderlo.",
    "texto:el oxígeno se vuelve líquido a -183 °c. ¿cuántos kelvin son? ¿sus partículas siguen moviéndose?",
    "texto:el émbolo de un cilindro deja que el volumen se duplique mientras los kelvin también se duplican. ¿qué pasa con la presión?",
    "texto:en una campana de vacío, un globo pequeño crece cuando se saca el aire de alrededor.",
    "texto:las burbujas de gas de la masa del pan crecen dentro del horno.",
    "texto:si a un gas le reduces el volumen a la mitad y a la vez le duplicas los kelvin, ¿cuántas veces crece su presión?",
    "texto:tapas la punta de una jeringa con el dedo y jalas el émbolo despacio.",
    "texto:tu hermano dice que un gas ideal es uno que no contamina. ¿qué es en realidad?",
    "texto:un globo con helio y otro con aire están en el mismo cuarto. ¿en cuál tienen sus partículas más energía cinética promedio?",
    "texto:un globo pasa de un cuarto con aire acondicionado a un patio soleado.",
    "texto:un globo tiene el doble de moles de aire que otro, a la misma presión y temperatura. ¿cómo son sus volúmenes?",
    "texto:un recipiente rígido queda con la mitad de su presión, sin que se escape el gas. ¿qué pasó con sus kelvin?",
    "texto:un termómetro de gas tiene un bulbo rígido y marca la temperatura con la presión.",
    "texto:un émbolo aprieta un gas mientras una flama lo calienta.",
    "texto:una botella de vidrio cerrada, llena de aire, se mete en agua con hielo.",
    "texto:una burbuja sube del fondo de un lago a la superficie sin cambiar de temperatura, y su volumen se triplica. ¿qué le pasó a la presión?",
    "texto:una pelota que rebota sube cada vez menos. ¿así rebotan contra la pared las partículas de un gas ideal?",
    "texto:¿en qué porcentaje es mayor la energía cinética promedio de las partículas en un sauna a 87 °c que en un día de 27 °c?",
    "texto:¿por qué el aire de un globo se deja apretar y el agua de una botella llena casi no?",
    "texto:¿todas las partículas del aire del salón se mueven igual de rápido?"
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
  // El estado 1 por el 2: P1 ↔ P2, V1 ↔ V2, T1 ↔ T2.
  function intercambia(c) { return c.replace(/^([PVT])([12]):/, function (_, l, k) { return l + (k === '1' ? '2' : '1') + ':'; }); }
  function huella(d) {
    if (typeof d === 'string') return claveTexto(d);
    var todas = cantidades(d && (d.dados || d.pide) ? Object.assign({}, d.dados, d.pide) : d);
    var a = todas.join('|'), b = todas.map(intercambia).sort().join('|');
    return a <= b ? a : b;
  }
  var LISTAS = YA_RESUELTOS.concat(DE_LA_HOJA, EN_LA_TAREA);
  var RESUELTOS = LISTAS.filter(function (k) { return k.indexOf('texto:') !== 0; }).map(function (k) { return k.split('|'); });
  var NUMEROS = RESUELTOS.map(function (e) { return e.map(function (c) { return c.split(':')[1]; }); });
  var TEXTOS = {};
  LISTAS.forEach(function (k) { if (k.indexOf('texto:') === 0) TEXTOS[k] = true; });
  function dentro(lista, entrada) {
    var resto = entrada.slice();
    return lista.every(function (c) { var i = resto.indexOf(c); if (i < 0) return false; resto.splice(i, 1); return true; });
  }
  function repite(p) {
    if (TEXTOS[claveTexto(p.en)]) return true;
    var todas = cantidades(Object.assign({}, p.dados, p.pide));
    if (!todas.length) return false;
    var otra = todas.map(intercambia).sort();
    var nums = todas.map(function (c) { return c.split(':')[1]; });
    return RESUELTOS.some(function (e, i) {
      if (dentro(todas, e) || dentro(otra, e)) return true;
      return nums.length >= 4 && dentro(nums, NUMEROS[i]);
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
     ceros del final, una multiplicación es de cabeza si un factor es de hasta 5 y el otro de hasta tres cifras (5 × 246),
     o uno es de hasta 12 y el otro de hasta 100 (12 × 33), o los dos son de hasta 20 (15 × 16), o se parte en 25 × 4 o en
     5 × 2 hasta llegar a eso (0.082 × 250 es 41 × 5; 1.5 × 8.2, 3 × 41). Una división n/d = q, si d × q es de cabeza.
     Se revisan los pasos tal como los verá el alumno: las fracciones con números y las cadenas a × b × c. Las
     conversiones de mmHg a atm son cuartos de atmósfera (190 mmHg cada cuarto), y las de mL a L, entre 1,000. */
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
  function numero(s) { return Number(s.replace(/,/g, '').replace(/−/g, '-')); }
  function deCabeza(q) {
    var ok = true, h = (q.pasos || []).join(' ').replace(/&nbsp;| /g, ' ');
    h = h.replace(/<span class="fr"><span class="fr__n">([^<]*)<\/span><span class="fr__d">([^<]*)<\/span><\/span>/g, function (todo, n, d) {
      var mn = n.trim().match(/^([\d,]+(?:\.\d+)?)$/), md = d.trim().match(/^([\d,]+(?:\.\d+)?)$/);
      if (mn && md) {
        var nn = numero(mn[1]), dd = numero(md[1]), c = r12(nn / dd);
        if (nn !== 1 && exacto(c, 4) && !porCabeza(dd, c)) ok = false;
        if (!exacto(c, 4)) ok = false;
      }
      // Lo de arriba y lo de abajo se quedan, cada uno por su lado: sus multiplicaciones también se revisan.
      return ' ' + n + ' ⁄ ' + d + ' ';
    });
    var t = h.replace(/<[^>]+>/g, ' '), m;
    var cadena = /\d[\d,]*(?:\.\d+)?(?:\s*×\s*\d[\d,]*(?:\.\d+)?)+/g;
    while ((m = cadena.exec(t))) {
      var fs = m[0].split('×').map(function (x) { return numero(x.trim()); });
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
     Boyle: con la temperatura fija, P₁V₁ = P₂V₂
     ================================================================== */
  var PASO_BOYLE = 'Con T fija, Boyle: ' + P1 + V1 + ' = ' + P2 + V2 + '.';
  function enBoyle() {
    return Math.random() < 0.4
      ? { jer: true, u: 'mL', P: P_JER, V: V_JER, min: 5, max: 60, aL: 0.001 }
      : { jer: false, u: 'L', P: P_CIL, V: V_CIL, min: 0.25, max: 30, aL: 1 };
  }
  // El volumen final: V₂ = P₁V₁/P₂.
  function boyleV2() {
    var c = enBoyle(), p1 = de(c.P), p2 = de(c.P), v1 = de(c.V);
    if (p1 === p2) return null;
    var v2 = r12(p1 * v1 / p2), V = function (x) { return con(x, c.u); }, sube = p2 > p1;
    if (!limpio(v2) || fueraDeRango(v2, c.min, c.max)) return null;
    var directa = r12(v1 * p2 / p1), pv = r12(p1 * v1), sinP1 = r12(v1 / p2);
    return {
      en: c.jer
        ? 'Una jeringa tapada tiene ' + V(v1) + ' de aire a ' + atm(p1) + '. Sin cambiar la temperatura, ' +
          (sube ? 'se aprieta el émbolo hasta que la presión llega a ' : 'se jala el émbolo hasta que la presión baja a ') + atm(p2) + '. ¿Qué volumen ocupa el aire?'
        : 'Un gas ocupa ' + V(v1) + ' a ' + atm(p1) + ' en un cilindro con émbolo. Con la temperatura fija, la presión ' +
          (sube ? 'sube' : 'baja') + ' a ' + atm(p2) + '. ¿Qué volumen ocupa?',
      ok: V(v2),
      falsas: [
        falsa(limpio(directa), V(directa), 'La tomaste directa. Con T fija, P y V son inversos: si la presión ' + (sube ? 'sube, el volumen baja.' : 'baja, el volumen sube.')),
        falsa(true, V(v1), 'El volumen sí cambia: lo que no cambia es el producto ' + P1 + V1 + '.'),
        falsa(limpio(pv), V(pv), 'Ése es ' + P1 + V1 + '; falta dividir entre ' + P2 + '.'),
        falsa(p1 !== 1 && limpio(sinP1), V(sinP1), 'Te faltó multiplicar por ' + P1 + ' = ' + atm(p1) + '.')
      ],
      pasos: [PASO_BOYLE, V2 + ' = ' + fr(P1 + V1, P2) + ' = ' + fr(prod(p1, v1), fmt(p2)) + ' = ' + fr(fmt(pv), fmt(p2)) + ' = <b>' + V(v2) + '</b>.'],
      ask: 'El volumen final',
      datos: { tipo: 'boyle-v2', ley: 'boyle', u: c.u, resp: v2, P1: p1, V1: r12(v1 * c.aL), P2: p2, V2: r12(v2 * c.aL) },
      dados: { P1: p1, V1: r12(v1 * c.aL), P2: p2 }, pide: { V2: r12(v2 * c.aL) }
    };
  }
  // La presión final: P₂ = P₁V₁/V₂.
  function boyleP2() {
    var c = enBoyle(), p1 = de(c.P), v1 = de(c.V), v2 = de(c.V);
    if (v1 === v2) return null;
    var p2 = r12(p1 * v1 / v2), V = function (x) { return con(x, c.u); }, aprieta = v2 < v1;
    if (!limpio(p2) || fueraDeRango(p2, c.jer ? 0.5 : 0.25, c.jer ? 3 : 5)) return null;
    var directa = r12(p1 * v2 / v1), pv = r12(p1 * v1), sinP1 = r12(v1 / v2);
    return {
      en: c.jer
        ? 'Una jeringa tapada tiene ' + V(v1) + ' de aire a ' + atm(p1) + '. Sin cambiar la temperatura, ' +
          (aprieta ? 'se aprieta el émbolo hasta ' : 'se jala el émbolo hasta ') + V(v2) + '. ¿Qué presión tiene el aire?'
        : 'Un gas ocupa ' + V(v1) + ' a ' + atm(p1) + ' en un cilindro con émbolo. Con la temperatura fija, ' +
          (aprieta ? 'se aprieta hasta ' : 'se expande hasta ') + V(v2) + '. ¿Qué presión tiene?',
      ok: atm(p2),
      falsas: [
        falsa(limpio(directa), atm(directa), 'La tomaste directa. Con T fija, P y V son inversos: si el volumen ' + (aprieta ? 'baja, la presión sube.' : 'sube, la presión baja.')),
        falsa(true, atm(p1), 'La presión sí cambia: lo que no cambia es el producto ' + P1 + V1 + '.'),
        falsa(limpio(pv), atm(pv), 'Ése es ' + P1 + V1 + '; falta dividir entre ' + V2 + '.'),
        falsa(p1 !== 1 && limpio(sinP1), atm(sinP1), 'Te faltó multiplicar por ' + P1 + ' = ' + atm(p1) + '.')
      ],
      pasos: [PASO_BOYLE, P2 + ' = ' + fr(P1 + V1, V2) + ' = ' + fr(prod(p1, v1), fmt(v2)) + ' = ' + fr(fmt(pv), fmt(v2)) + ' = <b>' + atm(p2) + '</b>.'],
      ask: 'La presión final',
      datos: { tipo: 'boyle-p2', ley: 'boyle', u: 'atm', resp: p2, P1: p1, V1: r12(v1 * c.aL), P2: p2, V2: r12(v2 * c.aL) },
      dados: { P1: p1, V1: r12(v1 * c.aL), V2: r12(v2 * c.aL) }, pide: { P2: p2 }
    };
  }
  // Hacia atrás: el volumen que tenía, V₁ = P₂V₂/P₁.
  function boyleV1() {
    var p1 = de(P_CIL), p2 = de(P_CIL), v2 = de(V_CIL);
    if (p1 === p2) return null;
    var v1 = r12(p2 * v2 / p1);
    if (!limpio(v1) || fueraDeRango(v1, 0.25, 30)) return null;
    var directa = r12(v2 * p1 / p2), pv = r12(p2 * v2);
    return {
      en: 'Con la temperatura fija, un gas pasa de ' + atm(p1) + ' a ' + atm(p2) + ' y termina con ' + lit(v2) + '. ¿Qué volumen tenía antes?',
      ok: lit(v1),
      falsas: [
        falsa(limpio(directa), lit(directa), 'La tomaste directa. Con T fija, P y V son inversos.'),
        falsa(true, lit(v2), 'El volumen sí cambió: lo que no cambia es el producto PV.'),
        falsa(limpio(pv), lit(pv), 'Ése es ' + P2 + V2 + '; falta dividir entre ' + P1 + '.')
      ],
      pasos: [PASO_BOYLE, V1 + ' = ' + fr(P2 + V2, P1) + ' = ' + fr(prod(p2, v2), fmt(p1)) + ' = ' + fr(fmt(pv), fmt(p1)) + ' = <b>' + lit(v1) + '</b>.'],
      ask: 'El volumen inicial',
      datos: { tipo: 'boyle-v1', ley: 'boyle', u: 'L', resp: v1, P1: p1, V1: v1, P2: p2, V2: v2 },
      dados: { P1: p1, P2: p2, V2: v2 }, pide: { V1: v1 }
    };
  }
  // Las dos presiones en mmHg: no hace falta pasarlas a atm.
  function boyleMm() {
    var m1 = de(MMHG), m2 = de(MMHG), v1 = de(V_CIL);
    if (m1 === m2) return null;
    var v2 = r12(m1 * v1 / m2);
    if (!limpio(v2) || fueraDeRango(v2, 0.25, 30) || m1 > 1520 || m2 > 1520) return null;
    var directa = r12(v1 * m2 / m1), pv = r12(m1 * v1);
    return {
      en: 'Un gas ocupa ' + lit(v1) + ' a ' + mmhg(m1) + '. Con la temperatura fija, la presión ' + (m2 > m1 ? 'sube' : 'baja') + ' a ' + mmhg(m2) + '. ¿Qué volumen ocupa?',
      ok: lit(v2),
      falsas: [
        falsa(limpio(directa), lit(directa), 'La tomaste directa. Con T fija, P y V son inversos.'),
        falsa(true, lit(v1), 'El volumen sí cambia: lo que no cambia es el producto PV.'),
        falsa(limpio(pv), lit(pv), 'Ése es ' + P1 + V1 + '; falta dividir entre ' + P2 + '.')
      ],
      pasos: ['Las dos presiones van en mmHg: no hace falta pasarlas a atm.', V2 + ' = ' + fr(P1 + V1, P2) + ' = ' + fr(prod(m1, v1), fmt(m2)) + ' = ' + fr(fmt(pv), fmt(m2)) + ' = <b>' + lit(v2) + '</b>.'],
      ask: 'El volumen final',
      datos: { tipo: 'boyle-mm', ley: 'boyle', u: 'L', resp: v2, P1: r12(m1 / 760), V1: v1, P2: r12(m2 / 760), V2: v2 },
      dados: { P1: r12(m1 / 760), V1: v1, P2: r12(m2 / 760) }, pide: { V2: v2 }
    };
  }
  // Una presión en mmHg y la otra en atm: primero, la misma unidad.
  function boyleMixto() {
    var enMm1 = Math.random() < 0.5, m = de(MMHG), pa = de(P_CIL), v1 = de(V_CIL);
    var p1 = enMm1 ? r12(m / 760) : pa, p2 = enMm1 ? pa : r12(m / 760);
    if (p1 === p2) return null;
    var v2 = r12(p1 * v1 / p2);
    if (!limpio(v2) || fueraDeRango(v2, 0.25, 30)) return null;
    var sinPasar = r12((enMm1 ? m : pa) * v1 / (enMm1 ? pa : m)), directa = r12(v1 * p2 / p1), pv = r12(p1 * v1);
    return {
      en: 'Un gas ocupa ' + lit(v1) + ' a ' + (enMm1 ? mmhg(m) : atm(pa)) + '. Con la temperatura fija, la presión cambia a ' + (enMm1 ? atm(pa) : mmhg(m)) + '. ¿Qué volumen ocupa?',
      ok: lit(v2),
      falsas: [
        falsa(limpio(sinPasar), lit(sinPasar), 'Mezclaste mmHg con atm: las dos presiones van en la misma unidad.'),
        falsa(limpio(directa), lit(directa), 'La tomaste directa. Con T fija, P y V son inversos.'),
        falsa(true, lit(v1), 'El volumen sí cambia: lo que no cambia es el producto PV.'),
        falsa(limpio(pv), lit(pv), 'Ése es ' + P1 + V1 + '; falta dividir entre ' + P2 + '.')
      ],
      pasos: ['Primero, la misma unidad: ' + deMm(m) + '.', PASO_BOYLE,
        V2 + ' = ' + fr(P1 + V1, P2) + ' = ' + fr(prod(p1, v1), fmt(p2)) + ' = ' + fr(fmt(pv), fmt(p2)) + ' = <b>' + lit(v2) + '</b>.'],
      ask: 'El volumen final',
      datos: { tipo: 'boyle-mixto', ley: 'boyle', u: 'L', resp: v2, P1: p1, V1: v1, P2: p2, V2: v2 },
      dados: { P1: p1, V1: v1, P2: p2 }, pide: { V2: v2 }
    };
  }

  /* ==================================================================
     Charles (P fija) y Gay-Lussac (V fijo): directas con los kelvin
     ================================================================== */
  // Lo que se calcula igual en las dos: X₂ = X₁T₂/T₁, con sus errores. x1 en las unidades que se muestran.
  function directa(o) {
    var x2 = r12(o.x1 * o.t2 / o.t1);
    if (!limpio(x2) || fueraDeRango(x2, o.min, o.max)) return null;
    var X = o.fmtX, L1 = o.letra1, L2 = o.letra2, calienta = o.t2 > o.t1;
    var inversa = r12(o.x1 * o.t1 / o.t2), cambio = r12(o.x1 * Math.abs(o.t2 - o.t1) / o.t1);
    var enC = o.c1 !== undefined && o.c1 !== 0 ? r12(o.x1 * o.c2 / o.c1) : -1, sinDividir = r12(o.x1 * o.t2);
    var pasos = [];
    if (o.c1 !== undefined) pasos.push(pasaK(T1, o.c1) + ' y ' + pasaK(T2, o.c2) + '.');
    pasos.push(o.paso);
    pasos.push(L2 + ' = ' + fr(L1 + T2, T1) + ' = ' + fr(prod(o.x1, o.t2), fmt(o.t1)) + ' = ' + fr(fmt(sinDividir), fmt(o.t1)) + ' = <b>' + X(x2) + '</b>.');
    return {
      en: o.en, ok: X(x2),
      falsas: [
        falsa(limpio(inversa), X(inversa), 'La tomaste inversa. Con ' + o.fija + ' fijo, la relación es directa: más kelvin, más ' + o.nombre + '.'),
        falsa(limpio(cambio) && cambio !== x2, X(cambio), calienta ? 'Eso es lo que crece; falta sumarle los ' + X(o.x1) + ' que tenía.' : 'Eso es lo que baja; falta restárselo a los ' + X(o.x1) + ' que tenía.'),
        falsa(limpio(enC), X(enC), 'Usaste °C. Las leyes de los gases van en kelvin.'),
        falsa(true, X(o.x1), 'Sí cambia: con ' + o.fija + ' fijo, ' + o.nombre + ' va con los kelvin.'),
        falsa(limpio(sinDividir) && sinDividir < 10000, X(sinDividir), 'Falta dividir entre ' + T1 + ' = ' + kel(o.t1) + '.')
      ],
      pasos: pasos, ask: o.ask, x2: x2
    };
  }
  var PASO_CHARLES = 'Con P fija, Charles: ' + fr(V1, T1) + ' = ' + fr(V2, T2) + '.';
  var PASO_GL = 'Con V fijo, Gay-Lussac: ' + fr(P1, T1) + ' = ' + fr(P2, T2) + '.';
  function charles(o) {
    var q = directa({ x1: o.v1, t1: o.t1, t2: o.t2, c1: o.c1, c2: o.c2, min: o.min, max: o.max, fmtX: function (x) { return con(x, o.u); },
      letra1: V1, letra2: V2, fija: 'P', nombre: 'volumen', paso: PASO_CHARLES, en: o.en, ask: 'El volumen final' });
    if (!q) return null;
    var aL = o.u === 'mL' ? 0.001 : 1;
    q.datos = { tipo: o.tipo, ley: 'charles', u: o.u, resp: q.x2, V1: r12(o.v1 * aL), T1: o.t1, V2: r12(q.x2 * aL), T2: o.t2 };
    q.dados = { V1: r12(o.v1 * aL), T1: o.t1, T2: o.t2 };
    q.pide = { V2: r12(q.x2 * aL) };
    return q;
  }
  function gayLussac(o) {
    var q = directa({ x1: o.p1, t1: o.t1, t2: o.t2, c1: o.c1, c2: o.c2, min: 0.2, max: 5, fmtX: atm,
      letra1: P1, letra2: P2, fija: 'V', nombre: 'presión', paso: PASO_GL, en: o.en, ask: 'La presión final' });
    if (!q) return null;
    q.datos = { tipo: o.tipo, ley: 'gl', u: 'atm', resp: q.x2, P1: o.p1, T1: o.t1, P2: q.x2, T2: o.t2 };
    q.dados = { P1: o.p1, T1: o.t1, T2: o.t2 };
    q.pide = { P2: q.x2 };
    return q;
  }
  // Nivel 1: con los kelvin dados.
  function charlesK() {
    var v1 = de(V_CIL), t1 = de(T_LAB), t2 = de(T_LAB);
    if (t1 === t2) return null;
    return charles({ tipo: 'charles-k', v1: v1, t1: t1, t2: t2, u: 'L', min: 0.25, max: 30,
      en: 'Un gas ocupa ' + lit(v1) + ' a ' + kel(t1) + ' en un cilindro con émbolo libre, a presión fija. Se ' +
        (t2 > t1 ? 'calienta' : 'enfría') + ' a ' + kel(t2) + '. ¿Qué volumen ocupa?' });
  }
  function glK() {
    var p1 = de(P_CIL), t1 = de(T_LAB), t2 = de(T_LAB);
    if (t1 === t2) return null;
    return gayLussac({ tipo: 'gl-k', p1: p1, t1: t1, t2: t2,
      en: 'Un recipiente rígido tiene un gas a ' + atm(p1) + ' y ' + kel(t1) + '. Se ' + (t2 > t1 ? 'calienta' : 'enfría') + ' a ' + kel(t2) + '. ¿Qué presión tiene?' });
  }
  // Nivel 2: con °C que se pasan a kelvin, en un globo, una jeringa, un frasco o el laboratorio.
  var GLOBO = [
    [17, -18, 'se mete al congelador, a '], [27, -18, 'se mete al congelador, a '],
    [17, 7, 'sale a la calle en una mañana fría, a '], [27, 7, 'sale a la calle en una mañana fría, a '],
    [17, 57, 'se queda en un coche al sol, a '], [27, 57, 'se queda en un coche al sol, a '],
    [-18, 17, 'sale del congelador a un cuarto a '], [-18, 27, 'sale del congelador a un cuarto a ']
  ];
  var FRASCO = [[27, -18, 'se mete al congelador, a '], [7, 77, 'se mete en agua caliente, a '], [17, 97, 'se mete en agua caliente, a '],
    [27, 97, 'se mete en agua caliente, a '], [7, 57, 'se queda en un coche al sol, a '], [-18, 27, 'sale del congelador a un cuarto a ']];
  function charlesC() {
    var k = Math.random(), c1, c2, v1, u = 'L', min = 0.25, max = 30, en;
    if (k < 0.35) {
      var g = de(GLOBO); c1 = g[0]; c2 = g[1]; v1 = de(V_GLOBO); min = 1.5; max = 6;
      en = 'Un globo de ' + lit(v1) + ', a ' + cel(c1) + ', ' + g[2] + cel(c2) + '. Con la misma presión, ¿qué volumen tiene?';
    } else if (k < 0.65) {
      c1 = de([7, 17, 27]); c2 = de([57, 77, 97]); v1 = de(V_JER); u = 'mL'; min = 5; max = 60;
      en = 'Una jeringa con ' + ml(v1) + ' de aire, a ' + cel(c1) + ', se mete en agua a ' + cel(c2) + '; su émbolo se mueve libre. ¿Qué volumen ocupa?';
    } else {
      c1 = de(C_LAB); c2 = de(C_LAB); v1 = de(V_CIL);
      en = 'Un gas ocupa ' + lit(v1) + ' a ' + cel(c1) + ' en un cilindro con émbolo libre. Se ' + (c2 > c1 ? 'calienta' : 'enfría') + ' a ' + cel(c2) + '. ¿Qué volumen ocupa?';
    }
    if (c1 === c2) return null;
    return charles({ tipo: 'charles-c', v1: v1, t1: aK(c1), t2: aK(c2), c1: c1, c2: c2, u: u, min: min, max: max, en: en });
  }
  function glC() {
    var c1, c2, p1, en;
    if (Math.random() < 0.3) {
      var f = de(FRASCO), lugar = de([[1, 'en la costa, a '], [0.76, 'en la Ciudad de México, a ']]);
      c1 = f[0]; c2 = f[1]; p1 = lugar[0];
      en = 'Un frasco de vidrio se cierra ' + lugar[1] + atm(p1) + ' y ' + cel(c1) + ', y ' + f[2] + cel(c2) + '. ¿Qué presión tiene el aire de adentro?';
    } else {
      c1 = de(C_LAB); c2 = de(C_LAB); p1 = de(P_CIL);
      en = 'Un recipiente rígido tiene un gas a ' + atm(p1) + ' y ' + cel(c1) + '. Se ' + (c2 > c1 ? 'calienta' : 'enfría') + ' a ' + cel(c2) + '. ¿Qué presión tiene?';
    }
    if (c1 === c2) return null;
    return gayLussac({ tipo: 'gl-c', p1: p1, t1: aK(c1), t2: aK(c2), c1: c1, c2: c2, en: en });
  }
  // Nivel 3: la temperatura final, en °C o en K. T₂ = T₁X₂/X₁.
  function temperaturaFinal(o) {
    var t2 = r12(o.t1 * o.x2 / o.x1), c2 = r12(t2 - 273), enK = o.enK;
    if (!limpio(t2) || t2 < 150 || t2 > 700 || !exacto(c2, 2)) return null;
    var X = o.fmtX, resp = enK ? t2 : c2, T = enK ? kel : cel;
    var inversa = r12(o.t1 * o.x1 / o.x2), conC = o.c1 !== 0 ? r12(o.c1 * o.x2 / o.x1) : NaN;
    var pasos = [pasaK(T1, o.c1) + '.', o.paso,
      T2 + ' = ' + fr(T1 + o.letra2, o.letra1) + ' = ' + fr(prod(o.t1, o.x2), fmt(o.x1)) + ' = ' + fr(fmt(r12(o.t1 * o.x2)), fmt(o.x1)) + ' = ' + (enK ? '<b>' + kel(t2) + '</b>.' : kel(t2) + '.')];
    if (!enK) pasos.push('En °C: ' + fmt(t2) + ' − 273 = <b>' + cel(c2) + '</b>.');
    return {
      en: o.en + (enK ? ' ¿A qué temperatura, en kelvin?' : ' ¿A qué temperatura, en °C?'),
      ok: T(resp),
      falsas: [
        falsa(!enK && limpio(t2), cel(t2), 'Ésos son kelvin. Para pasar a °C, resta 273.'),
        falsa(enK && exacto(c2, 2) && c2 > 0, kel(c2), 'Ésos son °C. Te pidieron kelvin.'),
        falsa(!enK && exacto(t2 + 273, 2), cel(r12(t2 + 273)), 'De kelvin a °C se resta 273, no se suma.'),
        falsa(!enK && isFinite(conC) && exacto(conC, 2) && conC > 0, cel(conC), 'Usaste °C. Las leyes de los gases van en kelvin.'),
        falsa(enK && isFinite(conC) && exacto(conC, 2) && conC > 0, kel(r12(conC + 273)), 'Calculaste con °C y luego sumaste 273: las leyes van en kelvin desde el principio.'),
        falsa(limpio(inversa) && (enK || exacto(inversa - 273, 2)), T(enK ? inversa : r12(inversa - 273)), 'La tomaste inversa. Es directa: más ' + o.nombre + ', más kelvin.')
      ],
      pasos: pasos, ask: 'La temperatura final', t2: t2, resp: resp
    };
  }
  function charlesT() {
    var c1 = de(C_LAB.concat([7, 17, 37])), v1 = de(V_CIL), v2 = de(V_CIL), enK = Math.random() < 0.35;
    if (v1 === v2) return null;
    var q = temperaturaFinal({ t1: aK(c1), c1: c1, x1: v1, x2: v2, enK: enK, fmtX: lit, letra1: V1, letra2: V2, nombre: 'volumen', paso: PASO_CHARLES,
      en: 'Un gas ocupa ' + lit(v1) + ' a ' + cel(c1) + ' en un cilindro con émbolo libre. Con la presión fija, ' + (v2 > v1 ? 'se expande' : 'se encoge') + ' a ' + lit(v2) + '.' });
    if (!q) return null;
    q.datos = { tipo: 'charles-t', ley: 'charles', u: enK ? 'K' : '°C', resp: q.resp, V1: v1, T1: aK(c1), V2: v2, T2: q.t2 };
    q.dados = { V1: v1, T1: aK(c1), V2: v2 };
    q.pide = { T2: q.t2 };
    return q;
  }
  function glT() {
    var c1 = de(C_LAB.concat([7, 17, 37])), p1 = de(P_CIL), p2 = de(P_CIL), enK = Math.random() < 0.35;
    if (p1 === p2) return null;
    var q = temperaturaFinal({ t1: aK(c1), c1: c1, x1: p1, x2: p2, enK: enK, fmtX: atm, letra1: P1, letra2: P2, nombre: 'presión', paso: PASO_GL,
      en: 'Un recipiente rígido tiene un gas a ' + atm(p1) + ' y ' + cel(c1) + '. Su presión ' + (p2 > p1 ? 'sube' : 'baja') + ' a ' + atm(p2) + '.' });
    if (!q) return null;
    q.datos = { tipo: 'gl-t', ley: 'gl', u: enK ? 'K' : '°C', resp: q.resp, P1: p1, T1: aK(c1), P2: p2, T2: q.t2 };
    q.dados = { P1: p1, T1: aK(c1), P2: p2 };
    q.pide = { T2: q.t2 };
    return q;
  }
  // Nivel 3: Gay-Lussac con la presión inicial en mmHg y la final en atm.
  function glMixto() {
    var m = de(MMHG.slice(0, 7)), c1 = de(C_LAB), c2 = de(C_LAB), p1 = r12(m / 760);
    if (c1 === c2) return null;
    var q = gayLussac({ tipo: 'gl-mixto', p1: p1, t1: aK(c1), t2: aK(c2), c1: c1, c2: c2,
      en: 'Un recipiente rígido tiene un gas a ' + mmhg(m) + ' y ' + cel(c1) + '. Se ' + (c2 > c1 ? 'calienta' : 'enfría') + ' a ' + cel(c2) + '. ¿Qué presión tiene, en atm?' });
    if (!q) return null;
    var sinPasar = r12(m * aK(c2) / aK(c1));
    q.falsas.push(falsa(limpio(sinPasar), atm(sinPasar), 'Ésos son mmHg, no atm: falta dividir entre 760.'));
    q.pasos.unshift('Primero, en atm: ' + deMm(m) + '.');
    return q;
  }
  function genLeyes(nivel) {
    nivel = nivelValido(nivel);
    var fns = nivel === 1 ? [boyleV2, boyleP2, charlesK, glK]
      : nivel === 2 ? [charlesC, glC, boyleV1, boyleMm]
        : [charlesT, glT, boyleMixto, glMixto];
    return intenta(fns, 'Las tres leyes', nivel);
  }

  /* ==================================================================
     La ley general: P₁V₁/T₁ = P₂V₂/T₂
     ================================================================== */
  var PASO_GENERAL = 'Cambian las tres: ' + fr(P1 + V1, T1) + ' = ' + fr(P2 + V2, T2) + '.';
  // pide 'P2' o 'V2'. Con los kelvin (c1, c2: °C, si se dan así). En el nivel 2, primero la constante P₁V₁/T₁.
  function general(pide, nivel, c1, c2, t1, t2) {
    var p1 = de(P_CIL), v1 = de(V_CIL), x = pide === 'P2' ? de(V_CIL) : de(P_CIL);
    if (t1 === t2 || (pide === 'P2' ? x === v1 : x === p1)) return null;
    var num = r12(p1 * v1 * t2), den = r12(t1 * x), res = r12(num / den);
    if (!limpio(res) || fueraDeRango(res, pide === 'P2' ? 0.25 : 0.25, pide === 'P2' ? 5 : 30)) return null;
    if (pide === 'P2' ? res === p1 : res === v1) return null;
    var esP = pide === 'P2', U = esP ? atm : lit, otro = esP ? V2 : P2, mio = esP ? P1 : V1, suyo = esP ? V1 : P1;
    var k = r12(p1 * v1 / t1), kt = r12(k * t2);
    var pasos = [];
    if (c1 !== undefined) pasos.push(pasaK(T1, c1) + ' y ' + pasaK(T2, c2) + '.');
    if (nivel === 2) {
      if (!exacto(k, 4)) return null;
      pasos.push('Cambian las tres: ' + fr(P1 + V1, T1) + ' = ' + fr(prod(p1, v1), fmt(t1)) + ' = ' + fr(fmt(r12(p1 * v1)), fmt(t1)) + ' = ' + fmt(k) + '.');
      pasos.push((esP ? P2 : V2) + ' = ' + fr(fmt(k) + ' × ' + fmt(t2), fmt(x)) + ' = ' + fr(fmt(kt), fmt(x)) + ' = <b>' + U(res) + '</b>.');
    } else {
      pasos.push(PASO_GENERAL);
      pasos.push((esP ? P2 : V2) + ' = ' + fr(mio + suyo + T2, T1 + otro) + ' = ' + fr(fmt(esP ? p1 : v1) + ' × ' + fmt(esP ? v1 : p1) + ' × ' + fmt(t2), prod(t1, x)) + ' = ' +
        fr(fmt(num), fmt(den)) + ' = <b>' + U(res) + '</b>.');
    }
    var soloBoyle = r12((esP ? p1 * v1 : p1 * v1) / x), soloT = r12((esP ? p1 : v1) * t2 / t1), alReves = r12(p1 * v1 * t1 / (t2 * x));
    var enC = c1 !== undefined && c1 !== 0 ? r12(p1 * v1 * c2 / (c1 * x)) : -1;
    var falsas = [
      falsa(limpio(soloBoyle), U(soloBoyle), 'Sólo usaste Boyle: también cambió la temperatura.'),
      falsa(limpio(soloT), U(soloT), 'Sólo usaste los kelvin: también cambió ' + (esP ? 'el volumen.' : 'la presión.')),
      falsa(limpio(alReves), U(alReves), 'Volteaste los kelvin: ' + T2 + ' va arriba, con ' + (esP ? P1 + V1 : P1 + V1) + '.'),
      falsa(limpio(enC), U(enC), 'Usaste °C. La ley general va en kelvin.'),
      falsa(true, U(esP ? p1 : v1), 'Sí cambia: hay que despejar de la ley general.')
    ];
    var dicha = function (t, c) { return c !== undefined ? cel(c) : kel(t); };
    var en = esP
      ? 'Un gas ocupa ' + lit(v1) + ' a ' + atm(p1) + ' y ' + dicha(t1, c1) + '. Luego ocupa ' + lit(x) + ' a ' + dicha(t2, c2) + '. ¿Qué presión tiene?'
      : 'Un gas ocupa ' + lit(v1) + ' a ' + atm(p1) + ' y ' + dicha(t1, c1) + '. Luego está a ' + atm(x) + ' y ' + dicha(t2, c2) + '. ¿Qué volumen ocupa?';
    var d = { P1: p1, V1: v1, T1: t1, T2: t2 };
    d[esP ? 'V2' : 'P2'] = x;
    var pideH = {};
    pideH[pide] = res;
    return {
      en: en, ok: U(res), falsas: falsas, pasos: pasos, ask: esP ? 'La presión final' : 'El volumen final',
      datos: { tipo: 'general-' + (esP ? 'p2' : 'v2') + (c1 !== undefined ? '-c' : '-k'), ley: 'general', u: esP ? 'atm' : 'L', resp: res,
        P1: p1, V1: v1, T1: t1, P2: esP ? res : x, V2: esP ? x : res, T2: t2 },
      dados: d, pide: pideH
    };
  }
  function generalK(pide) { var t1 = de(T_LAB), t2 = de(T_LAB); return general(pide, 1, undefined, undefined, t1, t2); }
  function generalC(pide) { var c1 = de(C_LAB), c2 = de(C_LAB); return general(pide, 2, c1, c2, aK(c1), aK(c2)); }
  // Hacia atrás: el volumen que tenía. V₁ = P₂V₂T₁/(T₂P₁), en dos pasos.
  function generalAntes() {
    var p1 = de(P_CIL), p2 = de(P_CIL), v2 = de(V_CIL), t1 = de(T_LAB), t2 = de(T_LAB);
    if (t1 === t2 || p1 === p2) return null;
    var k = r12(p2 * v2 / t2), v1 = r12(k * t1 / p1);
    if (!exacto(k, 4) || !limpio(v1) || fueraDeRango(v1, 0.25, 30) || v1 === v2) return null;
    var soloBoyle = r12(p2 * v2 / p1), soloT = r12(v2 * t1 / t2), alReves = r12(p2 * v2 * t2 / (t1 * p1));
    return {
      en: 'Un gas termina con ' + lit(v2) + ' a ' + atm(p2) + ' y ' + kel(t2) + '. Antes estaba a ' + atm(p1) + ' y ' + kel(t1) + '. ¿Qué volumen tenía?',
      ok: lit(v1),
      falsas: [
        falsa(limpio(soloBoyle), lit(soloBoyle), 'Sólo usaste Boyle: también cambió la temperatura.'),
        falsa(limpio(soloT), lit(soloT), 'Sólo usaste los kelvin: también cambió la presión.'),
        falsa(limpio(alReves), lit(alReves), 'Volteaste los kelvin: ' + T1 + ' va arriba.'),
        falsa(true, lit(v2), 'Sí cambió: hay que despejar de la ley general.')
      ],
      pasos: ['Cambian las tres: ' + fr(P2 + V2, T2) + ' = ' + fr(prod(p2, v2), fmt(t2)) + ' = ' + fr(fmt(r12(p2 * v2)), fmt(t2)) + ' = ' + fmt(k) + '.',
        V1 + ' = ' + fr(fmt(k) + ' × ' + fmt(t1), fmt(p1)) + ' = ' + fr(fmt(r12(k * t1)), fmt(p1)) + ' = <b>' + lit(v1) + '</b>.'],
      ask: 'El volumen inicial',
      datos: { tipo: 'general-antes', ley: 'general', u: 'L', resp: v1, P1: p1, V1: v1, T1: t1, P2: p2, V2: v2, T2: t2 },
      dados: { P1: p1, T1: t1, P2: p2, V2: v2, T2: t2 }, pide: { V1: v1 }
    };
  }
  // Nivel 3: la temperatura final. T₂ = T₁P₂V₂/(P₁V₁).
  function generalT() {
    var c1 = de(C_LAB.concat([7, 17, 37])), t1 = aK(c1), p1 = de(P_CIL), v1 = de(V_CIL), p2 = de(P_CIL), v2 = de(V_CIL), enK = Math.random() < 0.4;
    if (p1 === p2 || v1 === v2) return null;
    var num = r12(t1 * p2 * v2), den = r12(p1 * v1), t2 = r12(num / den), c2 = r12(t2 - 273);
    if (!limpio(t2) || t2 < 150 || t2 > 700 || !exacto(c2, 2)) return null;
    var T = enK ? kel : cel, resp = enK ? t2 : c2;
    var soloV = r12(t1 * v2 / v1), soloP = r12(t1 * p2 / p1), alReves = r12(t1 * p1 * v1 / (p2 * v2));
    var bien = function (t) { return limpio(t) && (enK || exacto(t - 273, 2)); };
    var comoT = function (t) { return T(enK ? t : r12(t - 273)); };
    var pasos = [pasaK(T1, c1) + '.', PASO_GENERAL,
      T2 + ' = ' + fr(T1 + P2 + V2, P1 + V1) + ' = ' + fr(fmt(t1) + ' × ' + fmt(p2) + ' × ' + fmt(v2), prod(p1, v1)) + ' = ' + fr(fmt(num), fmt(den)) + ' = ' + (enK ? '<b>' + kel(t2) + '</b>.' : kel(t2) + '.')];
    if (!enK) pasos.push('En °C: ' + fmt(t2) + ' − 273 = <b>' + cel(c2) + '</b>.');
    return {
      en: 'Un gas ocupa ' + lit(v1) + ' a ' + atm(p1) + ' y ' + cel(c1) + '. Luego ocupa ' + lit(v2) + ' a ' + atm(p2) + '. ¿A qué temperatura está, en ' + (enK ? 'kelvin?' : '°C?'),
      ok: T(resp),
      falsas: [
        falsa(!enK && limpio(t2), cel(t2), 'Ésos son kelvin. Para pasar a °C, resta 273.'),
        falsa(enK && c2 > 0, kel(c2), 'Ésos son °C. Te pidieron kelvin.'),
        falsa(bien(soloV), comoT(soloV), 'Sólo usaste los volúmenes: también cambió la presión.'),
        falsa(bien(soloP), comoT(soloP), 'Sólo usaste las presiones: también cambió el volumen.'),
        falsa(bien(alReves), comoT(alReves), 'Lo volteaste: ' + P2 + V2 + ' va arriba.')
      ],
      pasos: pasos, ask: 'La temperatura final',
      datos: { tipo: 'general-t', ley: 'general', u: enK ? 'K' : '°C', resp: resp, P1: p1, V1: v1, T1: t1, P2: p2, V2: v2, T2: t2 },
      dados: { P1: p1, V1: v1, T1: t1, P2: p2, V2: v2 }, pide: { T2: t2 }
    };
  }
  // Nivel 3: con mL y L, o con mmHg y atm, mezclados. Primero, las mismas unidades.
  function generalMixto() {
    var enMl = Math.random() < 0.5, t1 = de(T_LAB), t2 = de(T_LAB), p1, v1, v2, m = 0, mlx = 0, dice1;
    if (t1 === t2) return null;
    if (enMl) {
      mlx = de([250, 400, 500, 600, 750, 800, 1200, 1500, 2000, 2500]); v1 = r12(mlx / 1000); p1 = de(P_CIL);
      dice1 = ml(mlx) + ' a ' + atm(p1);
    } else {
      m = de(MMHG); p1 = r12(m / 760); v1 = de(V_CIL);
      dice1 = lit(v1) + ' a ' + mmhg(m);
    }
    v2 = de(V_CIL);
    if (v2 === v1) return null;
    var num = r12(p1 * v1 * t2), den = r12(t1 * v2), p2 = r12(num / den);
    if (!limpio(p2) || fueraDeRango(p2, 0.25, 5) || p2 === p1) return null;
    var sinPasar = enMl ? r12(p1 * mlx * t2 / den) : r12(m * v1 * t2 / den);
    return {
      en: 'Un gas ocupa ' + dice1 + ' y ' + kel(t1) + '. Luego ocupa ' + lit(v2) + ' a ' + kel(t2) + '. ¿Qué presión tiene, en atm?',
      ok: atm(p2),
      falsas: [
        falsa(limpio(sinPasar), atm(sinPasar), enMl ? 'Mezclaste mL con L: los dos volúmenes van en la misma unidad.' : 'Ésos serían mmHg, no atm: la presión de antes estaba en mmHg.'),
        falsa(limpio(r12(p1 * v1 / v2)), atm(r12(p1 * v1 / v2)), 'Sólo usaste Boyle: también cambió la temperatura.'),
        falsa(limpio(r12(p1 * t2 / t1)), atm(r12(p1 * t2 / t1)), 'Sólo usaste los kelvin: también cambió el volumen.'),
        falsa(limpio(r12(p1 * v1 * t1 / (t2 * v2))), atm(r12(p1 * v1 * t1 / (t2 * v2))), 'Volteaste los kelvin: ' + T2 + ' va arriba.'),
        falsa(true, atm(p1), 'Sí cambia: hay que despejar de la ley general.')
      ],
      pasos: ['Primero, las mismas unidades: ' + (enMl ? deMl(mlx) : deMm(m)) + '.', PASO_GENERAL,
        P2 + ' = ' + fr(P1 + V1 + T2, T1 + V2) + ' = ' + fr(fmt(p1) + ' × ' + fmt(v1) + ' × ' + fmt(t2), prod(t1, v2)) + ' = ' + fr(fmt(num), fmt(den)) + ' = <b>' + atm(p2) + '</b>.'],
      ask: 'La presión final',
      datos: { tipo: 'general-mixto', ley: 'general', u: 'atm', resp: p2, P1: p1, V1: v1, T1: t1, P2: p2, V2: v2, T2: t2 },
      dados: { P1: p1, V1: v1, T1: t1, V2: v2, T2: t2 }, pide: { P2: p2 }
    };
  }
  function genGeneral(nivel) {
    nivel = nivelValido(nivel);
    var fns = nivel === 1 ? [function () { return generalK('P2'); }, function () { return generalK('V2'); }]
      : nivel === 2 ? [function () { return generalC('P2'); }, function () { return generalC('V2'); }, generalAntes]
        : [generalT, generalMixto];
    return intenta(fns, 'La ley general', nivel);
  }

  /* ==================================================================
     La ecuación de estado: PV = nRT, con R = 0.082 atm·L/(mol·K)
     ================================================================== */
  // Un estado que cumple PV = nRT con números de cabeza: n, T y P al azar; V = nRT/P.
  function estado(Ts) {
    var n = de(N_MOL), T = de(Ts || T_LAB), P = de(P_CIL), rt = r12(R_GAS * T), V = r12(n * rt / P);
    if (!limpio(V) || fueraDeRango(V, 0.2, 50)) return null;
    return { n: n, T: T, P: P, V: V, rt: rt, nrt: r12(n * rt), pv: r12(P * V) };
  }
  var R_TXT = 'R = 0.082' + NB + 'atm·L/(mol·K)';
  function pasoRT(T) { return 'RT = 0.082 × ' + fmt(T) + ' = ' + fmt(r12(R_GAS * T)) + '.'; }
  // Lo que se pide (V, P, n o T), con sus pasos y sus errores. e: el estado; dice: cómo se dan los datos.
  function resuelveEstado(e, pide, o) {
    o = o || {};
    var pasos = (o.antes || []).slice(), ok, falsas = [], ask, resp, u;
    var M831 = function (x) { return r12(x * 8.31 / R_GAS); };
    if (pide === 'V' || pide === 'P') {
      var esV = pide === 'V', div = esV ? e.P : e.V, res = esV ? e.V : e.P, U = esV ? (o.enMl ? ml : lit) : (o.enMm ? mmhg : atm);
      var aUni = function (x) { return esV ? (o.enMl ? r12(x * 1000) : x) : (o.enMm ? r12(x * 760) : x); };
      resp = aUni(res); u = esV ? (o.enMl ? 'mL' : 'L') : (o.enMm ? 'mmHg' : 'atm');
      pasos.push(pasoRT(e.T));
      pasos.push(pide + ' = ' + fr('nRT', esV ? 'P' : 'V') + ' = ' + fr(prod(e.n, e.rt), fmt(div)) + ' = ' + fr(fmt(e.nrt), fmt(div)) + ' = ' + (o.enMl || o.enMm ? (esV ? lit(res) : atm(res)) + '.' : '<b>' + U(resp) + '</b>.'));
      if (o.enMl) pasos.push('En mL: ' + aMl(res) + '.');
      if (o.enMm) pasos.push('En mmHg: ' + aMm(res) + '.');
      if (o.enMl || o.enMm) pasos[pasos.length - 1] = pasos[pasos.length - 1].replace(/= ([^=]*)\.$/, '= <b>$1</b>.');
      ok = U(resp);
      var r831 = aUni(M831(res)), sinR = aUni(r12(e.n * e.T / div)), sinDiv = aUni(e.nrt), conC = o.c !== undefined && o.c > 0 ? aUni(r12(e.n * R_GAS * o.c / div)) : -1;
      var volteada = aUni(r12(div / e.nrt)), porDiv = aUni(r12(e.nrt * div));
      falsas = [
        falsa(volteada > 0 && volteada !== resp, aprox(volteada, u), 'Lo volteaste: ' + pide + ' = nRT/' + (esV ? 'P' : 'V') + ', con nRT arriba.'),
        falsa(limpio(porDiv) && porDiv < 100000, U(porDiv), 'Multiplicaste por ' + (esV ? 'P' : 'V') + '; había que dividir.'),
        falsa(isFinite(r831) && r831 < 1e6, aprox(r831, u), 'Con atm y L, R = 0.082; 8.31 es para Pa y m³.'),
        falsa(limpio(sinR), U(sinR), 'Te faltó R = 0.082.'),
        falsa(limpio(sinDiv) && sinDiv !== resp, U(sinDiv), 'Ése es nRT; falta dividir entre ' + (esV ? 'P.' : 'V.')),
        falsa(conC > 0, aprox(conC, u), 'Usaste °C. Con PV = nRT, la temperatura va en kelvin.'),
        falsa(o.enMl && limpio(res), con(res, 'mL'), 'Ésos son litros: falta pasarlos a mL.'),
        falsa(o.enMm && limpio(res), con(res, 'mmHg'), 'Ésas son atm: falta pasarlas a mmHg.')
      ];
      ask = esV ? 'El volumen' : 'La presión';
    } else if (pide === 'n') {
      resp = e.n; u = 'mol';
      pasos.push(pasoRT(e.T));
      pasos.push('n = ' + fr('PV', 'RT') + ' = ' + fr(prod(e.P, e.V), fmt(e.rt)) + ' = ' + fr(fmt(e.pv), fmt(e.rt)) + ' = <b>' + mol(e.n) + '</b>.');
      ok = mol(e.n);
      var inv = r12(e.rt / e.pv), soloPV = e.pv, sinT = r12(e.pv / R_GAS), nC = o.c !== undefined && o.c > 0 ? r12(e.pv / (R_GAS * o.c)) : -1;
      falsas = [
        falsa(limpio(inv) && inv !== e.n, mol(inv), 'Lo volteaste: n = PV/(RT), con PV arriba.'),
        falsa(limpio(soloPV) && soloPV !== e.n, mol(soloPV), 'Ése es PV; falta dividir entre RT.'),
        falsa(limpio(sinT), mol(sinT), 'Te faltó la temperatura: se divide entre RT, no sólo entre R.'),
        falsa(nC > 0, aprox(nC, 'mol'), 'Usaste °C. Con PV = nRT, la temperatura va en kelvin.'),
        falsa(true, aprox(r12(e.pv / (8.31 * e.T)), 'mol'), 'Con atm y L, R = 0.082; 8.31 es para Pa y m³.')
      ];
      if (o.sinPasar !== undefined) falsas.push(falsa(true, aprox(o.sinPasar, 'mol'), o.errPasar));
      ask = 'Los moles';
    } else {
      var nr = r12(e.n * R_GAS), enK = !o.enC, Tf = enK ? kel : cel;
      resp = enK ? e.T : r12(e.T - 273); u = enK ? 'K' : '°C';
      pasos.push('nR = ' + prod(e.n, R_GAS) + ' = ' + fmt(nr) + '.');
      pasos.push('T = ' + fr('PV', 'nR') + ' = ' + fr(prod(e.P, e.V), fmt(nr)) + ' = ' + fr(fmt(e.pv), fmt(nr)) + ' = ' + (enK ? '<b>' + kel(e.T) + '</b>.' : kel(e.T) + '.'));
      if (!enK) pasos.push('En °C: ' + fmt(e.T) + ' − 273 = <b>' + cel(resp) + '</b>.');
      ok = Tf(resp);
      var sinR2 = r12(e.pv / e.n);
      falsas = [
        falsa(enK && e.T - 273 > 0, kel(r12(e.T - 273)), 'Ésos son °C. Te pidieron kelvin.'),
        falsa(!enK, cel(e.T), 'Ésos son kelvin. Para pasar a °C, resta 273.'),
        falsa(!enK, cel(r12(e.T + 273)), 'De kelvin a °C se resta 273, no se suma.'),
        falsa(limpio(sinR2) && (enK || sinR2 > 273), Tf(enK ? sinR2 : r12(sinR2 - 273)), 'Te faltó R = 0.082.'),
        falsa(true, enK ? aprox(r12(e.pv / (e.n * 8.31)), 'K') : null, 'Con atm y L, R = 0.082; 8.31 es para Pa y m³.'),
        falsa(e.n !== 1 && limpio(r12(e.pv / R_GAS)) && (enK || r12(e.pv / R_GAS) > 273), Tf(enK ? r12(e.pv / R_GAS) : r12(e.pv / R_GAS - 273)), 'Te faltó dividir entre n = ' + mol(e.n) + '.')
      ];
      ask = 'La temperatura';
    }
    return { ok: ok, falsas: falsas, pasos: pasos, ask: ask, resp: resp, u: u };
  }
  function armaEstado(e, pide, en, o, tipo, extra) {
    var r = resuelveEstado(e, pide, o);
    var d = { n: e.n, P: e.P, V: e.V, T: e.T };
    var pideH = {};
    pideH[pide] = d[pide];
    delete d[pide];
    return {
      en: en, ok: r.ok, falsas: r.falsas, pasos: r.pasos, ask: r.ask,
      datos: Object.assign({ tipo: tipo, ley: 'estado', u: r.u, resp: r.resp, n: e.n, P: e.P, V: e.V, T: e.T }, extra || {}),
      dados: d, pide: pideH
    };
  }
  // «1 mol de un gas ocupa», «2 mol de un gas ocupan».
  function plural(n, uno, varios) { return n === 1 ? uno : varios; }
  // Nivel 1: V, P o n, con T en kelvin.
  function estV() {
    var e = estado(); if (!e) return null;
    return armaEstado(e, 'V', '¿Qué volumen ' + plural(e.n, 'ocupa ', 'ocupan ') + mol(e.n) + ' de un gas a ' + atm(e.P) + ' y ' + kel(e.T) + '?', {}, 'estado-v');
  }
  function estP() {
    var e = estado(); if (!e) return null;
    return armaEstado(e, 'P', 'Un recipiente rígido de ' + lit(e.V) + ' tiene ' + mol(e.n) + ' de un gas a ' + kel(e.T) + '. ¿Qué presión tiene?', {}, 'estado-p');
  }
  function estN() {
    var e = estado(); if (!e) return null;
    return armaEstado(e, 'n', 'Un recipiente rígido de ' + lit(e.V) + ' tiene un gas a ' + atm(e.P) + ' y ' + kel(e.T) + '. ¿Cuántos moles hay?', {}, 'estado-n');
  }
  // Nivel 2: con °C, la temperatura en kelvin y la presión en mmHg.
  var C_ESTADO = [-73, -23, 27, 77, 127, 177, 227, 327];
  function estC() {
    var c = de(C_ESTADO), e = estado([aK(c)]), pide = de(['n', 'V', 'P']); if (!e) return null;
    var o = { c: c, antes: ['T = ' + fmt(c) + ' + 273 = ' + kel(e.T) + '.'] };
    var en = pide === 'n' ? 'Un recipiente rígido de ' + lit(e.V) + ' tiene un gas a ' + atm(e.P) + ' y ' + cel(c) + '. ¿Cuántos moles hay?'
      : pide === 'V' ? '¿Qué volumen ' + plural(e.n, 'ocupa ', 'ocupan ') + mol(e.n) + ' de un gas a ' + atm(e.P) + ' y ' + cel(c) + '?'
        : 'Un recipiente rígido de ' + lit(e.V) + ' tiene ' + mol(e.n) + ' de un gas a ' + cel(c) + '. ¿Qué presión tiene?';
    return armaEstado(e, pide, en, o, 'estado-' + pide + '-c');
  }
  function estT() {
    var e = estado(); if (!e) return null;
    return armaEstado(e, 'T', mol(e.n) + ' de un gas ' + plural(e.n, 'ocupa ', 'ocupan ') + lit(e.V) + ' a ' + atm(e.P) + '. ¿A qué temperatura ' + plural(e.n, 'está', 'están') + ', en kelvin?', {}, 'estado-t');
  }
  function estMm() {
    var e = estado(); if (!e) return null;
    var m = r12(e.P * 760);
    if (MMHG.indexOf(m) < 0) return null;
    var o = { antes: ['P = ' + deMm(m) + '.'], sinPasar: r12(m * e.V / e.rt), errPasar: 'Usaste los mmHg: con R = 0.082, la presión va en atm.' };
    return armaEstado(e, 'n', 'Un recipiente rígido de ' + lit(e.V) + ' tiene un gas a ' + mmhg(m) + ' y ' + kel(e.T) + '. ¿Cuántos moles hay?', o, 'estado-n-mm');
  }
  // Nivel 3: T en °C; V en mL; P en mmHg; n con mL y mmHg.
  function estTC() {
    var e = estado(); if (!e) return null;
    return armaEstado(e, 'T', mol(e.n) + ' de un gas ' + plural(e.n, 'ocupa ', 'ocupan ') + lit(e.V) + ' a ' + atm(e.P) + '. ¿A qué temperatura ' + plural(e.n, 'está', 'están') + ', en °C?', { enC: true }, 'estado-t-c');
  }
  function estVml() {
    var e = estado(); if (!e || e.V >= 3) return null;
    return armaEstado(e, 'V', '¿Qué volumen, en mL, ' + plural(e.n, 'ocupa ', 'ocupan ') + mol(e.n) + ' de un gas a ' + atm(e.P) + ' y ' + kel(e.T) + '?', { enMl: true }, 'estado-v-ml');
  }
  function estPmm() {
    var e = estado(); if (!e) return null;
    if (MMHG.indexOf(r12(e.P * 760)) < 0) return null;
    return armaEstado(e, 'P', 'Un recipiente rígido de ' + lit(e.V) + ' tiene ' + mol(e.n) + ' de un gas a ' + kel(e.T) + '. ¿Qué presión tiene, en mmHg?', { enMm: true }, 'estado-p-mm');
  }
  function estNmix() {
    var e = estado(); if (!e || e.V > 3) return null;
    var m = r12(e.P * 760), mlx = r12(e.V * 1000);
    if (MMHG.indexOf(m) < 0 || !exacto(mlx, 0)) return null;
    var o = { antes: ['V = ' + deMl(mlx) + ' y P = ' + deMm(m) + '.'], sinPasar: r12(m * mlx / e.rt), errPasar: 'Usaste mL y mmHg: con R = 0.082, el volumen va en L y la presión en atm.' };
    return armaEstado(e, 'n', 'Un frasco de ' + ml(mlx) + ' tiene un gas a ' + mmhg(m) + ' y ' + kel(e.T) + '. ¿Cuántos moles hay?', o, 'estado-n-mix');
  }
  function genEstado(nivel) {
    nivel = nivelValido(nivel);
    var fns = nivel === 1 ? [estV, estP, estN]
      : nivel === 2 ? [estC, estT, estMm]
        : [estTC, estVml, estPmm, estNmix];
    return intenta(fns, 'PV = nRT', nivel);
  }

  /* ==================================================================
     Concepto
     ================================================================== */
  // [tema, nivel, pregunta, correcta, [[falsa, por qué], …], porque]
  var IDEAS = [
    ['Charles', 1, 'Metes un globo inflado al congelador. ¿Qué le pasa?',
      'se encoge', [['se infla más', 'Al enfriarse, las partículas van más despacio y empujan menos: se encoge.'],
        ['no le pasa nada', 'Con la presión fija, menos kelvin, menos volumen.'],
        ['revienta', 'Con el frío se encoge; revienta uno que se calienta de más.']],
      'Con la presión fija, el volumen va con los kelvin: menos temperatura, menos volumen.'],
    ['Kelvin', 1, '¿Por qué las leyes de los gases usan kelvin y no grados Celsius?',
      'el doble de K es el doble de energía', [['así salen números más grandes', 'No es por el tamaño: en kelvin, la energía cinética es proporcional a T.'],
        ['el kelvin mide más exacto', 'Miden igual de exacto: un kelvin es del tamaño de un grado Celsius.'],
        ['da lo mismo, se puede usar cualquiera', 'No da lo mismo: de 20 °C a 40 °C no se duplica nada.']],
      'La energía cinética promedio es proporcional a los kelvin: el doble de K, el doble de energía.'],
    ['Cero absoluto', 1, '¿Qué pasa en el cero absoluto, 0 K?',
      'las partículas ya no tendrían energía', [['el agua se congela', 'Eso es a 0 °C, que son 273 K.'],
        ['se mueven más rápido', 'Al contrario: es lo más frío que hay.'],
        ['el gas ocupa más volumen', 'Al contrario: con la presión fija, el volumen va con los kelvin.']],
      '0 K = −273 °C: las partículas ya no tendrían energía cinética. No hay nada más frío.'],
    ['Boyle', 1, 'Una bolsa de papas se cierra en la playa y llega inflada a la Ciudad de México. ¿Por qué?',
      'afuera hay menos presión', [['hace más calor en la ciudad', 'No es el calor: es la altura. Allá el aire está a ≈ 0.76 atm.'],
        ['las papas sueltan gas', 'El aire de adentro es el mismo: sólo ocupa más volumen.'],
        ['adentro hay más aire', 'Nadie le metió aire: el mismo aire se expande.']],
      'Con menos presión afuera, el aire de adentro se expande: con T fija, P y V son inversos.'],
    ['Teoría cinética', 1, 'Para la teoría cinética, ¿qué es la presión de un gas?',
      'el empuje de sus choques en la pared', [['el peso de las partículas', 'Casi no pesan: la presión viene de sus choques.'],
        ['la energía de cada partícula', 'Su energía promedio es la temperatura.'],
        ['el espacio entre las partículas', 'Ese espacio tiene que ver con el volumen.']],
      'Las partículas chocan contra las paredes: la fuerza de sus choques entre el área, P = F/A.'],
    ['Gay-Lussac', 2, '¿Por qué no se debe calentar una lata de aerosol?',
      'sube la presión y puede reventar', [['baja la presión y se aplasta', 'Al calentarse, la presión sube, no baja.'],
        ['el gas se hace líquido', 'Al revés: con el calor, más líquido se hace gas.'],
        ['no pasa nada, la lata es rígida', 'Por ser rígida, el volumen no cambia y la presión sube.']],
      'Con el volumen fijo, si sube la temperatura, sube la presión: la lata puede reventar.'],
    ['Boyle', 1, 'Con la temperatura fija, aprietas un gas a la mitad de su volumen. ¿Qué pasa con su presión?',
      'se duplica', [['se reduce a la mitad', 'Es inversa: menos volumen, más presión.'],
        ['no cambia', 'Con T fija, P y V son inversos: la presión sí cambia.'],
        ['se cuadruplica', 'A la mitad del volumen, el doble de presión, no el cuádruple.']],
      'Con T fija, P y V son inversamente proporcionales: la mitad de volumen, el doble de presión.'],
    ['Teoría cinética', 2, 'Un gas pasa de 150 K a 600 K. ¿Qué pasa con la rapidez de sus partículas?',
      'se duplica', [['se cuadruplica', 'La energía se cuadruplica; la rapidez, sólo al doble: la energía va con su cuadrado.'],
        ['no cambia', 'Más kelvin, más energía: van más rápido.'],
        ['se reduce a la mitad', 'Al calentarse van más rápido, no más despacio.']],
      'Con el cuádruple de kelvin, el cuádruple de energía; la energía va con el cuadrado de la rapidez: el doble.'],
    ['Kelvin', 2, 'Un gas pasa de 50 °C a 100 °C. ¿Se duplica la energía cinética de sus partículas?',
      'no: sube ≈ 15 %', [['sí, porque la temperatura se duplica', 'En °C sí, pero la energía va con los kelvin: de 323 K a 373 K.'],
        ['no: se reduce a la mitad', 'Más temperatura, más energía, no menos.'],
        ['sí: sube 100 %', 'Eso sería al doble de kelvin: de 323 K a 646 K.']],
      'En kelvin va de 323 K a 373 K: la energía crece ≈ 15 %, no al doble.'],
    ['Gay-Lussac', 1, 'Un frasco cerrado se queda en un coche al sol. ¿Qué pasa con la presión del aire de adentro?',
      'sube', [['baja', 'Al calentarse, las partículas chocan más fuerte: la presión sube.'],
        ['no cambia: está cerrado', 'Cerrado, el volumen no cambia; la presión sube con los kelvin.'],
        ['se hace cero', 'El aire sigue ahí, chocando contra las paredes.']],
      'Con el volumen fijo, la presión sube en proporción a los kelvin.'],
    ['Kelvin', 1, '¿0 °C y 0 K son lo mismo?',
      'no: 0 °C son 273 K', [['sí, los dos son el cero', 'Son ceros distintos: el de los °C es donde se congela el agua.'],
        ['no: 0 °C son −273 K', 'En kelvin no hay negativos: 0 °C + 273 = 273 K.'],
        ['no: 0 K son 273 °C', 'Es al revés: 0 K son −273 °C.']],
      'K = °C + 273: 0 °C son 273 K, y 0 K son −273 °C, el cero absoluto.'],
    ['PV = nRT', 2, 'Con R = 0.082 atm·L/(mol·K), ¿en qué unidad va el volumen?',
      'en litros', [['en mililitros', 'R = 0.082 lleva L: los mL se pasan a litros.'],
        ['en metros cúbicos', 'Los m³ van con R = 8.31 y la presión en Pa.'],
        ['en cualquiera', 'La R manda: con 0.082, atm, L, mol y K.']],
      'R = 0.082 atm·L/(mol·K): la presión en atm, el volumen en L, n en mol y T en K.'],
    ['PV = nRT', 1, 'A la misma presión y temperatura, ¿qué ocupa más: 1 mol de hidrógeno o 1 mol de oxígeno?',
      'ocupan lo mismo', [['el oxígeno, porque pesa más', 'El peso no entra en PV = nRT: con los mismos n, P y T, el mismo V.'],
        ['el hidrógeno, porque es más ligero', 'PV = nRT no depende del gas.'],
        ['depende del recipiente', 'Con los mismos n, P y T, el volumen es el mismo.']],
      'PV = nRT no depende del gas: con los mismos n, P y T, el mismo volumen.'],
    ['Teoría cinética', 2, 'Con la temperatura fija, ¿por qué sube la presión al apretar un gas?',
      'chocan más seguido contra las paredes', [['las partículas van más rápido', 'Con T fija van igual de rápido.'],
        ['las partículas crecen', 'No cambian de tamaño: tienen menos espacio.'],
        ['hay más partículas', 'Son las mismas: sólo tienen menos espacio.']],
      'Van igual de rápido, pero con menos espacio chocan más seguido: más presión.'],
    ['Teoría cinética', 2, 'Con el volumen fijo, ¿por qué sube la presión al calentar un gas?',
      'van más rápido y chocan más fuerte', [['hay más partículas', 'Son las mismas: el recipiente está cerrado.'],
        ['las partículas crecen', 'No cambian de tamaño: cambia su rapidez.'],
        ['chocan menos seguido', 'Al ir más rápido, chocan más seguido, no menos.']],
      'Más kelvin, más energía: van más rápido, y chocan más seguido y más fuerte.'],
    ['Cero absoluto', 3, '¿Puede un gas llegar a −300 °C?',
      'no: lo más frío es −273 °C', [['sí, si se enfría lo suficiente', 'No hay nada más frío que el cero absoluto, −273 °C.'],
        ['sí: son 27 K', '−300 + 273 = −27 K, y en kelvin no hay negativos.'],
        ['no: lo más frío es 0 °C', 'Hay temperaturas bajo 0 °C; el límite es −273 °C.']],
      '−300 °C serían −27 K: no existen. El cero absoluto, 0 K = −273 °C, es lo más frío.'],
    ['Boyle', 3, 'Con la temperatura fija, un gas pasa de 1 atm a 4 atm. ¿Cómo cambia su volumen?',
      'queda en la cuarta parte', [['se cuadruplica', 'Es inversa: más presión, menos volumen.'],
        ['no cambia', 'Con T fija, PV no cambia: si P se cuadruplica, V baja.'],
        ['queda en la mitad', 'Cuatro veces la presión: la cuarta parte del volumen.']],
      'Con T fija, PV no cambia: el cuádruple de presión, la cuarta parte del volumen.'],
    ['El gas ideal', 3, '¿Cuál de éstas NO es parte del modelo del gas ideal?',
      'las partículas se atraen', [['las partículas son muy chicas', 'Sí es parte: muy chicas comparadas con la distancia entre ellas.'],
        ['chocan sin perder energía', 'Sí es parte: sus choques son como los de bolas de billar perfectas.'],
        ['se mueven al azar', 'Sí es parte: vuelan en todas direcciones.']],
      'En el gas ideal las partículas son muy chicas, no se atraen y chocan sin perder energía.']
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

  M.GENERADORES['gi-leyes'] = genLeyes;
  M.GENERADORES['gi-general'] = genGeneral;
  M.GENERADORES['gi-estado'] = genEstado;
  M.GENERADORES['gi-ideas'] = genIdeas;
  M.gasesIdeales = {
    fmt: fmt, repite: repite, huella: huella, cantidades: cantidades, claveTexto: claveTexto, IDEAS: IDEAS,
    YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA
  };
})();
