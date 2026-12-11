/* Práctica de «Las leyes de la termodinámica» (Física, semana 29). Usa el motor de ejercicios-motor.js y las
 * herramientas de ejercicios-fisica.js (M.fisica: armar, juntar, azar). Cada generador devuelve
 * { enunciado, correcta, opciones: [{ val, ok, err }], meta }, con meta.pasos para enseñar la solución.
 *
 * La convención es la de la hoja Física 8 y la lección: ΔU = Q − W, con Q el calor que entra al gas (Q < 0 si sale)
 * y W el trabajo que hace el gas (W > 0 si se expande y empuja; W < 0 si lo comprimen). Todo en joules.
 *
 *   lt-primera   la primera ley, con signos, en los cuatro procesos.
 *                1 · ΔU, W o Q, con calor que entra y un gas que empuja; isocórico, en un recipiente rígido (con la
 *                    presión y el volumen como distractor: PV no es trabajo)
 *                2 · los signos: el calor que sale y el trabajo que le hacen al gas; isotérmico (ΔU y Q, al
 *                    expandirse o al comprimirlo); adiabático (ΔU y la temperatura; la bomba de bicicleta)
 *                3 · isobárico con W = PΔV: ΔU o Q, al calentarse o al enfriarse, con el calor en J o en kJ; si dice
 *                    «aire», de cada 7 partes del calor, 5 van a ΔU y 2 al trabajo; si dice «helio», 5, 3 y 2; con
 *                    «un gas», el trabajo es de 20 % a 40 % del calor, como en los gases de verdad
 *   lt-trabajo   el trabajo de un gas, W = PΔV.
 *                1 · con kPa y litros, al expandirse: de V₁ a V₂, o lo que crece el volumen
 *                2 · al comprimirlo (negativo); con Pa y m³; lo que crece el volumen o la presión, desde W; un
 *                    recipiente rígido (W = 0, aunque cambie la presión)
 *                3 · con mL que se pasan a L; con L que se pasan a m³ (y Pa); con kPa que se pasan a Pa (y m³); el
 *                    área bajo la recta de la gráfica de P contra V; el volumen final, desde W
 *   lt-maquinas  las máquinas térmicas: Q_c = W + Q_f, e = W/Q_c y la de Carnot, e = 1 − T_f/T_c, en kelvin.
 *                1 · la eficiencia, el calor que tira o el trabajo, de una máquina térmica, el motor de un coche o
 *                    una máquina de vapor
 *                2 · la de Carnot, en kelvin; el trabajo, el calor que tira o el que toma, desde la eficiencia
 *                3 · la de Carnot, con °C que se pasan a K; el trabajo máximo; la temperatura de la fuente fría o de
 *                    la caliente, desde la de Carnot; ¿es posible?, lo que dice un inventor contra la de Carnot
 *   lt-ideas     concepto: qué ley dice cada cosa, en qué proceso no hay trabajo, ΔU en el isotérmico, la bomba de
 *                bicicleta, la máquina de 100 %, hacia dónde pasa solo el calor, el refrigerador, la entropía y
 *                otras. Tiene pocas versiones por naturaleza y no cuenta para el mínimo de 200 enunciados. Recuerda
 *                las que ya salieron en cada nivel para no repetirlas en una tanda.
 *
 * Números para hacer de cabeza (Gil enseña sin calculadora): joules en múltiplos de 10, 50 o 100; presiones de
 * 100 kPa a 500 kPa; volúmenes de 0.5 L a 10 L (o de 250 mL a 2,500 mL); 1 kPa · 1 L = 1 J. Las eficiencias reales,
 * de 10 % a 40 %, siempre debajo de la de Carnot; las de Carnot salen de temperaturas en kelvin con un cociente
 * amable (300 K y 500 K: 40 %), y en °C son las que dan kelvin redondos (27 °C = 300 K, 227 °C = 500 K). Todas las
 * opciones, la correcta y las falsas, salen exactas con a lo más dos decimales, o con «≈» si se redondean; cada
 * falsa es un error real, con su explicación. Toda cuenta de los pasos sale de cabeza (ver «De cabeza»).
 * Los datos son de verdad: el motor de un coche convierte en trabajo ≈ 25 a 30 % del calor; una máquina de vapor,
 * de 10 % a 25 %; en cada bombazo de una bomba de bicicleta se hacen de 10 J a 50 J de trabajo; un recipiente rígido
 * se calienta, como mucho, al doble de kelvin, y no recibe más calor que 1.5 veces su PV (con aire, sube a lo más
 * 0.6 veces sus kelvin).
 * Lo que la lección ya resuelve no sale aquí: ver YA_RESUELTOS. M.leyesTermodinamica queda expuesto para las pruebas
 * (scratch/semana-29/lt-prueba-generadores.mjs) y para la tarea. */
(function () {
  'use strict';
  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var azar = F.azar;
  var NB = '\u00a0';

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
  // Una cantidad que se escribe de cabeza: finita y con a lo más dos decimales (los joules pueden ser negativos o 0).
  function cabe(x, dec) { return isFinite(x) && exacto(x, dec === undefined ? 2 : dec); }
  function limpio(x, dec) { return cabe(x, dec) && x > 0; }
  function de(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  function rango(a, b, paso) { var out = []; for (var x = a; x <= b + 1e-9; x = r12(x + paso)) out.push(r12(x)); return out; }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  // El número y su unidad, con un espacio que no se rompe (F.juntar no une kPa, kJ, °C, m³ tras «</sup>» ni %).
  function con(x, u) { return fmt(x) + NB + u; }
  function jul(x) { return con(x, 'J'); }
  function kj(x) { return con(x, 'kJ'); }
  function kpa(x) { return con(x, 'kPa'); }
  function pa(x) { return con(x, 'Pa'); }
  function lit(x) { return con(x, 'L'); }
  function ml(x) { return con(x, 'mL'); }
  function m3(x) { return con(x, 'm³'); }
  function kel(x) { return con(x, 'K'); }
  function cel(x) { return con(x, '°C'); }
  function pct(x) { return con(x, '%'); }
  // Una opción falsa que no sale exacta se redondea, con «≈».
  function aprox(x, u) {
    if (cabe(x)) return con(x, u);
    var a = Math.abs(x);
    if (a < 0.1) return '≈' + NB + con(Number(x.toPrecision(1)), u);
    var d = a >= 100 ? 0 : a >= 10 ? 1 : 2, k = Math.pow(10, d);
    return '≈' + NB + con(Math.round(x * k) / k, u);
  }
  // Un porcentaje que no sale exacto, al entero, con «≈».
  function aproxPct(x) { return cabe(x) ? pct(x) : '≈' + NB + pct(Math.round(x)); }
  // Pega a su número las unidades que F.juntar no pega, y el «≈»: en la letra de las preguntas de concepto y en las
  // explicaciones, que se escriben a mano.
  var PEGA = /(\d) (°C|%|kJ|kPa|m³|mL|Pa|K|J|L)(?![\wáéíóúñ²³\/])/g;
  // Los «<» y «>» de las desigualdades van como entidades: todo se escribe con innerHTML.
  function pega(s) {
    return String(s).replace(PEGA, '$1' + NB + '$2').replace(/≈ (?=[\d−])/g, '≈' + NB)
      .replace(/ < /g, ' &lt; ').replace(/ > /g, ' &gt; ');
  }
  function falsa(cond, h, err) { return cond ? { h: h, err: err } : null; }
  function sub(l, k) { return l + '<sub>' + k + '</sub>'; }
  // Un negativo después de un signo va entre paréntesis: −300 − (−500).
  function par0(x) { return x < 0 ? '(' + fmt(x) + ')' : fmt(x); }
  var QC = sub('Q', 'c'), QF = sub('Q', 'f'), TC = sub('T', 'c'), TF = sub('T', 'f'), V1 = sub('V', 1), V2 = sub('V', 2);
  var DU = 'ΔU', DV = 'ΔV';
  var LEY1 = DU + ' = Q − W';
  // El paréntesis que convierte, con la unidad que se cancela tachada, como en Los gases ideales.
  function tacha(u) { return '<span class="conv-u conv-u--tachada">' + u + '</span>'; }
  function par(n, d) { return '<span class="conv-pot"><span class="conv-par">(</span>' + fr(n, d) + '<span class="conv-par">)</span></span>'; }
  function deMl(x) { return fmt(x) + NB + tacha('mL') + ' ' + par('1' + NB + 'L', '1,000' + NB + tacha('mL')) + ' = ' + lit(r12(x / 1000)); }
  function deL(x) { return fmt(x) + NB + tacha('L') + ' ' + par('1' + NB + 'm³', '1,000' + NB + tacha('L')) + ' = ' + m3(r12(x / 1000)); }
  function deKpa(x) { return fmt(x) + NB + tacha('kPa') + ' ' + par('1,000' + NB + 'Pa', '1' + NB + tacha('kPa')) + ' = ' + pa(r12(x * 1000)); }
  function deKj(x) { return kj(x) + ' = ' + jul(r12(x * 1000)); }
  function fueraDeRango(v, min, max) { return !(v >= min - 1e-12 && v <= max + 1e-12); }

  /* ---------- Los números con que se arman ---------- */
  var Q_GEN = rango(100, 2000, 50);                 // calor, J
  var W_GEN = rango(20, 900, 10);                   // trabajo, J
  var P_KPA = [110, 120, 125, 140, 150, 160, 175, 180, 200, 220, 225, 240, 250, 280, 300, 320, 350, 400, 450, 500];
  var P_RIG = [100].concat(P_KPA);                  // un recipiente rígido puede estar a la presión del aire
  var V_LIT = rango(0.5, 10, 0.1);                  // volúmenes de un cilindro, L
  var V_RIG = [0.5, 0.75, 1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  var DV_LIT = [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.25, 1.5, 1.6, 2, 2.4, 2.5, 3, 3.5, 4, 4.5, 5, 6];
  var W_MIN = 10, W_MAX = 1200;                     // el trabajo de un gas en el laboratorio: decenas a cientos de J

  /* ---------- Lo que ya está resuelto en la lección no sale aquí ----------
     Huella de un ejercicio: sus cantidades, cada una con su papel, ya en J, Pa, m³, K o fracción, ordenadas y unidas
     con «|». Los papeles:
       Q, W, dU     el calor que entra al gas, el trabajo que hace el gas y el cambio de su energía interna, en J y con
                    su signo (el calor que sale es negativo; el trabajo que le hacen al gas, también);
       P            la presión, en Pa (120 kPa se anota P:120000);
       V1, V2, V    el volumen de antes, el de después y el de un recipiente rígido, en m³ (3 L se anota 0.003;
                    250 mL, 0.00025);
       dV           lo que cambia el volumen, en m³ y con signo, cuando el enunciado lo da o lo pide así;
       T1, T2       la temperatura del gas antes y después, en K (hoy sólo la anotan las entradas de la escena; si
                    un problema de la tarea la da, se anota igual: de más no estorba);
       Qc, Qf      el calor que la máquina toma de la fuente caliente y el que tira a la fría, en J;
       Tc, Tf       las temperaturas de las fuentes, en K (227 °C se anota Tc:500);
       e, eC        la eficiencia de la máquina y la de Carnot, como fracción (30 % se anota 0.3).
     Cada dato se anota una sola vez, en una sola unidad: 1.4 kJ es Q:1400, nunca también 1.4. En la primera ley van
     siempre Q, W y dU, aunque uno valga 0 (lo dice el proceso: W:0 en el isocórico, Q:0 en el adiabático, dU:0 en el
     isotérmico). Los números van como en JavaScript, con seis cifras: «0.003», «120000», sin unidades ni comas. Una
     entrada junta todo lo que se dice de un mismo problema, con sus respuestas; puede traer de más, nunca de menos.
     Un ejercicio la repite si todas sus cantidades (datos y respuesta) están en ella, con sus papeles; o si tiene 4
     cantidades o más y todos sus números están en ella, aunque con otros papeles. Aquí no se intercambian los
     estados: ir de 3 L a 2 L no es lo mismo que ir de 2 L a 3 L (el trabajo cambia de signo). Una pregunta sin
     cantidades (las de concepto) se compara por su texto: «texto:<enunciado en minúsculas, sin etiquetas>».
     M.leyesTermodinamica.huella(datos) da la huella de un ejercicio. */
  var YA_RESUELTOS = [
    // La escena del calor: aire a 120 kPa, de 3 L y 300 K a 4 L y 400 K, y a 5 L y 500 K; cada tramo, 420 J de calor,
    // 300 J de energía interna y 120 J de trabajo; al final, 840 J, 600 J y 240 J.
    'P:120000|Q:420|T1:300|T2:400|V1:0.003|V2:0.004|W:120|dU:300|dV:0.001',
    'P:120000|Q:420|T1:400|T2:500|V1:0.004|V2:0.005|W:120|dU:300|dV:0.001',
    'P:120000|Q:840|T1:300|T2:500|V1:0.003|V2:0.005|W:240|dU:600|dV:0.002',
    // La escena de la máquina: 1,000 J, 300 J y 700 J, entre 500 K (227 °C) y 300 K (27 °C): 30 % y Carnot 40 %.
    'Qc:1000|Qf:700|Tc:500|Tf:300|W:300|e:0.3|eC:0.4',
    // Reglas: el gas que recibe 800 J y hace 300 J (ΔU = 500 J); 1 kPa · 1 L = 1 J.
    'Q:800|W:300|dU:500',
    'P:1000|V1:0|V2:0.001|W:1|dV:0.001',
    // Cuidado: suelta 300 J y lo comprimen con 500 J (ΔU = 200 J); recibe 500 J y hace 200 J (ΔU = 300 J); con T fija
    // hace 300 J (Q = 300 J); Carnot entre 127 °C y 27 °C (400 K y 300 K: 25 %).
    'Q:-300|W:-500|dU:200',
    'Q:500|W:200|dU:300',
    'Q:300|W:300|dU:0',
    'Tc:400|Tf:300|eC:0.25',
    // El ejemplo 1: a 200 kPa, el aire suelta 700 J y baja de 3 L a 2 L: W = −200 J y ΔU = −500 J.
    'P:200000|Q:-700|V1:0.003|V2:0.002|W:-200|dU:-500|dV:-0.001',
    // El ejemplo 2: toma 2,000 J de una caldera a 327 °C (600 K), hace 500 J y tira el resto al aire, a 27 °C (300 K):
    // 25 %, 1,500 J y Carnot 50 %.
    'Qc:2000|Qf:1500|Tc:600|Tf:300|W:500|e:0.25|eC:0.5'
  ];
  // La hoja de Gil, Física 8, trae las leyes de la termodinámica, pero ningún problema con números: la lista queda
  // vacía.
  var DE_LA_HOJA = [];
  // La tarea del cuaderno (examenes-pdf/tarea-leyes-termodinamica.html): sus 136 huellas, de
  // excluir-practica.json, para que la práctica no repita sus ejercicios.
  var EN_LA_TAREA = [
    "P1:100000|P2:160000|V:0.0045|W:0", "P1:300000|P2:200000|V:0.007|W:0",
    "P:100000|Q:280|V1:0.001|V2:0.0018|W:80|dU:200|dV:0.0008",
    "P:100000|Q:490|V1:0.0025|V2:0.0038|W:130|dU:360|dV:0.0013",
    "P:100000|V1:0.00045|V2:0.00065|W:20|W:20000|dV:0.0002", "P:100000|V1:0.0006|V2:0.0009|W:30|dV:0.0003",
    "P:100000|V1:0.0015|V2:0.0011|W:-40|dV:-0.0004", "P:100000|V1:0.002|V2:0.0035|W:150|dV:0.0015",
    "P:100000|V1:0.003|V2:0.006|W:300|dV:0.003", "P:100000|V1:0.004|V2:0.0046|W:60|dV:0.0006",
    "P:100000|V1:0.005|V2:0.0032|W:-180|dV:-0.0018", "P:100000|V1:0.006|V2:0.0043|W:-170|dV:-0.0017",
    "P:100000|W:200|dV:0.002", "P:100000|W:50|dV:0.0005", "P:130000|V1:0.0045|V2:0.0065|W:260|dV:0.002",
    "P:130000|W:520|dV:0.004", "P:170000|Q:-1190|V1:0.007|V2:0.005|W:-340|dU:-850|dV:-0.002",
    "P:170000|V1:0.005|V2:0.008|W:510|dV:0.003", "P:180000|W:-270|dV:-0.0015",
    "P:190000|V1:0.004|V2:0.002|W:-380|dV:-0.002", "P:210000|V1:0.004|V2:0.007|W:630|dV:0.003",
    "P:210000|V1:0.0055|V2:0.0075|W:420|dV:0.002", "P:230000|V1:0.005|V2:0.007|W:460|dV:0.002",
    "P:250000|W:-300|dV:-0.0012", "P:260000|V1:0.0012|V2:0.0017|W:130|dV:0.0005",
    "P:260000|V1:0.0035|V2:0.002|W:-390|dV:-0.0015", "P:260000|V1:0.006|V2:0.0085|W:650|dV:0.0025",
    "P:270000|V1:0.002|V2:0.004|W:540|dV:0.002", "P:270000|W:810|dV:0.003", "P:290000|W:870|dV:0.003",
    "P:300000|W:210|dV:0.0007", "P:300000|W:270|dV:0.0009", "P:310000|V1:0.004|V2:0.003|W:-310|dV:-0.001",
    "P:310000|W:620|dV:0.002", "P:330000|V1:0.005|V2:0.003|W:-660|dV:-0.002",
    "P:360000|Q:2520|V1:0.0035|V2:0.0055|W:720|dU:1800|dV:0.002", "P:360000|V1:0.0045|V2:0.003|W:-540|dV:-0.0015",
    "P:360000|W:900|dV:0.0025", "P:380000|V1:0.003|V2:0.0035|W:190|dV:0.0005",
    "P:410000|V1:0.0025|V2:0.0045|W:820|dV:0.002", "P:420000|W:210|dV:0.0005",
    "P:480000|V1:0.001|V2:0.0015|W:240|dV:0.0005", "P:600000|V1:0.0009|V2:0.0012|W:180|dV:0.0003",
    "P:600000|W:240|dV:0.0004", "P:600000|W:300|dV:0.0005", "Q:-120|W:280|dU:-400", "Q:-140|W:-440|dU:300",
    "Q:-1600|W:-1100|dU:-500", "Q:-220|W:120|dU:-340", "Q:-240|W:-60|dU:-180", "Q:-260|W:-400|dU:140",
    "Q:-270|W:80|dU:-350|dU:190", "Q:-370|W:-120|dU:-250", "Q:-380|W:120|dU:-500", "Q:-40|W:0|dU:-40",
    "Q:-480|W:-120|dU:-360", "Q:0|Q:980|W:980|dU:-980|dU:0", "Q:0|W:-960|dU:960", "Q:0|W:1200|dU:-1200",
    "Q:110|W:-340|dU:-230|dU:450", "Q:150|W:400|dU:-250", "Q:180|W:300|dU:-120", "Q:2400|W:900|dU:1500",
    "Q:240|W:-210|dU:450", "Q:260|W:0|dU:260", "Q:340|W:-160|dU:500", "Q:380|W:120|dU:260", "Q:420|W:90|dU:330",
    "Q:440|W:350|dU:90", "Q:460|W:130|dU:330|dU:590", "Q:560|W:160|dU:400", "Q:720|W:220|dU:500",
    "Q:860|W:320|dU:540", "Qc:10000|W:2500|e:0.25", "Qc:1250|W:250|e:0.2", "Qc:1450|W:290|e:0.2|e:5",
    "Qc:1650|Qf:1320|W:330", "Qc:1750|Qf:1050|W:700", "Qc:2000|Qf:1100|W:900|e:0.45", "Qc:2250|W:900|e:0.4",
    "Qc:2400|Tc:2000|Tf:500|W:1800|eC:0.75", "Qc:2400|W:1200|e:0.5", "Qc:2750|Qf:2200|W:550", "Qc:3000|W:1350|e:0.45",
    "Qc:3250|Qf:1950|W:1300", "Qc:3600|Qf:1800|W:1800|e:0.5", "Qc:3750|Qf:2250|W:1500|e:0.4",
    "Qc:4250|Qf:2550|W:1700|e:0.4", "Qc:5500|W:1650|e:0.3", "Qc:6000|Qf:4200|W:1800", "Qc:7000|Qf:4900|W:2100|e:0.3",
    "Qc:8000|W:2400|e:0.3", "Qc:8400|W:2100|e:0.25", "Qc:8500|Qf:7650|W:850|e:0.1", "Qc:9000|Qf:8100|W:900|e:0.1",
    "Tc:1000|Tf:500|eC:0.5", "Tc:1000|Tf:550|eC:0.45", "Tc:1050|Tf:315|eC:0.7", "Tc:1140|Tf:285|eC:0.75",
    "Tc:1200|Tf:480|eC:0.6", "Tc:1250|Tf:500|eC:0.6", "Tc:1600|Tf:400|eC:0.75", "Tc:1800|Tf:450|eC:0.75",
    "Tc:2000|Tf:300|eC:0.85", "Tc:2000|Tf:400|eC:0.8", "Tc:390|Tf:273|eC:0.3", "Tc:455|Tf:273|eC:0.4",
    "Tc:475|Tf:285|eC:0.4", "Tc:546|Tf:273|eC:0.5|eC:1", "Tc:630|Tf:315|eC:0.5", "Tc:700|Tf:315|eC:0.55",
    "Tc:700|Tf:420|eC:0.4", "Tc:750|Tf:450|eC:0.4", "Tc:780|Tf:273|eC:0.65", "Tc:800|Tf:600|eC:0.25",
    "Tc:900|Tf:450|e:0.55|eC:0.5", "Tc:950|Tf:285|e:0.45|eC:0.7",
    "texto:al agarrar un hielo, tu amiga dice que el frío pasa del hielo a su mano. ¿qué pasa en realidad?",
    "texto:aprietas muy despacio el aire de un cilindro metido en agua con hielo. ¿qué proceso es y qué vale cero?",
    "texto:calientas un frasco cerrado con aire y después lo dejas enfriar hasta su temperatura de antes. ¿cuánto cambió en total su energía interna?",
    "texto:dejas abierto el refrigerador en una cocina cerrada para refrescarla. ¿se enfría la cocina?",
    "texto:dos tanques iguales tienen la misma cantidad de aire; uno está al sol y el otro a la sombra. ¿cuál tiene más energía interna?",
    "texto:el herrero mete una herradura al rojo en una tina con agua. ¿qué le pasa a la energía interna de cada una?",
    "texto:en el cajón, una cuchara de metal se siente más fría que una de madera. ¿están a distinta temperatura?",
    "texto:en la tina mezclas agua caliente con agua fría y queda tibia. ¿por qué nunca se separa sola en caliente y fría?",
    "texto:en un laboratorio enfrían unos átomos hasta una millonésima de kelvin. ¿podrán llegar a 0 k si siguen intentando?",
    "texto:pones en la estufa una olla exprés bien cerrada. antes de que suelte vapor, ¿qué proceso sigue el aire de adentro y qué vale cero?",
    "texto:sacas una jarra de agua del refrigerador y la dejas en la mesa. ¿hasta cuándo le pasa calor el aire de la cocina?",
    "texto:tapas con el dedo una jeringa con aire y la calientas en tu mano; el émbolo sale despacio. ¿qué proceso es?",
    "texto:tu primo dice: «la plancha está tan caliente porque tiene mucho calor».",
    "texto:un aire acondicionado saca calor de un cuarto fresco y lo echa a la calle, más caliente. ¿cómo puede, si el calor pasa solo de lo caliente a lo frío?",
    "texto:un buzo vacía muy rápido su tanque y el aire que sale se siente frío. ¿qué proceso sigue ese aire?",
    "texto:un globo grande y uno chico tienen aire a la misma temperatura. ¿cuál tiene más energía interna?",
    "texto:un plato y un vaso pasaron la noche en el comedor. sin medirlos, ¿qué sabes de sus temperaturas?",
    "texto:un vendedor ofrece un motor que da más trabajo que el calor que recibe. ¿qué ley rompe?",
    "texto:una planta de luz quema gas para hervir agua y tira parte del calor a un río. ¿por qué no convierte todo ese calor en trabajo?"
  ];

  function plano(html) {
    return String(html || '').replace(/ < /g, ' &lt; ').replace(/ > /g, ' &gt; ')
      .replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<\/?sub>/g, '').replace(/<[^>]+>/g, ' ')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
      .replace(/[\u00a0\u202f]/g, ' ').replace(/−/g, '-').replace(/\s+/g, ' ');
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
    return cantidades(d && (d.dados || d.pide) ? Object.assign({}, d.dados, d.pide) : d).join('|');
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
    var nums = todas.map(function (c) { return c.split(':')[1]; });
    return RESUELTOS.some(function (e, i) {
      if (dentro(todas, e)) return true;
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
     Toda cuenta de los pasos sale sin calculadora; si no, el ejercicio se descarta (en intenta). Es la regla de Los
     gases ideales: sin el punto y sin los ceros del final, una multiplicación es de cabeza si un factor es de hasta 5
     y el otro de hasta tres cifras (4 × 175), o uno es de hasta 12 y el otro de hasta 100 (12 × 35), o los dos son de
     hasta 20 (15 × 16), o se parte en 25 × 4 o en 5 × 2 hasta llegar a eso (225 × 1.2 es 9 × 3 por 100; 0.35 × 2,000,
     7 × 1 por 100). Una división n/d = q, si d × q es de cabeza y q sale exacto. Se revisan los pasos tal como los verá
     el alumno: las fracciones con números y las cadenas a × b × c. Las sumas y las restas de múltiplos de 10 no se
     revisan: salen de cabeza. */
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
    var ok = true, h = (q.pasos || []).join(' ').replace(/&nbsp;| /g, ' ');
    h = h.replace(/<span class="fr"><span class="fr__n">([^<]*)<\/span><span class="fr__d">([^<]*)<\/span><\/span>/g, function (todo, n, d) {
      var mn = n.trim().match(/^([\d,]+(?:\.\d+)?)$/), md = d.trim().match(/^([\d,]+(?:\.\d+)?)$/);
      if (mn && md) {
        var nn = numero(mn[1]), dd = numero(md[1]), c = r12(nn / dd);
        if (!exacto(c, 4)) ok = false;
        else if (nn !== 1 && !porCabeza(dd, c)) ok = false;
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
    var falsas = limpiaFalsas(q.falsas).map(function (f) { return { h: pega(f.h), err: pega(f.err) }; });
    return F.armar(pega(q.en), pega(q.ok), falsas, {
      ask: q.ask || 'Resuelve', tema: tema, pasos: (q.pasos || []).map(pega), texto: true,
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
     La primera ley: ΔU = Q − W
     ================================================================== */
  // Lo que dice cada dato, con su signo.
  function dicenSignos(Q, W) {
    var a = Q > 0 ? 'Entra calor: Q = ' + jul(Q) : Q < 0 ? 'Sale calor: Q = ' + jul(Q) : 'Sin calor: Q = 0';
    var b = W > 0 ? 'el gas empuja: W = ' + jul(W) : W < 0 ? 'lo comprimen: W = ' + jul(W) : 'no hay trabajo: W = 0';
    return a + '; ' + b + '.';
  }
  function cuentaDU(Q, W, du) { return DU + ' = Q − W = ' + fmt(Q) + ' − ' + par0(W) + ' = <b>' + jul(du) + '</b>.'; }
  function primeraDatos(tipo, Q, W, du, resp, extra) {
    return Object.assign({ tipo: tipo, u: 'J', resp: resp, Q: Q, W: W, dU: du }, extra || {});
  }
  // Nivel 1: el cambio de energía interna, con calor que entra y un gas que empuja.
  function primDU() {
    var q = de(Q_GEN), w = de(W_GEN);
    if (w >= q) return null;
    var du = r12(q - w);
    var en = de([
      'Un gas recibe ' + jul(q) + ' de calor y hace ' + jul(w) + ' de trabajo. ¿Cuánto cambia su energía interna?',
      'El gas de un cilindro recibe ' + jul(q) + ' de calor y empuja el émbolo con ' + jul(w) + ' de trabajo. ¿Cuánto cambia su energía interna?',
      'Le das ' + jul(q) + ' de calor a un gas y, al expandirse, hace ' + jul(w) + ' de trabajo. ¿Cuánto cambia su energía interna?'
    ]);
    return {
      en: en, ok: jul(du),
      falsas: [
        falsa(true, jul(r12(q + w)), 'Sumaste el trabajo. W es el trabajo que hace el gas, y se resta: ' + LEY1 + '.'),
        falsa(true, jul(r12(w - q)), 'Restaste al revés: ' + LEY1 + ', el calor menos el trabajo.'),
        falsa(true, jul(q), 'Ése es el calor que recibe; falta restarle el trabajo que hace el gas.'),
        falsa(w !== du, jul(w), 'Ése es el trabajo; ' + LEY1 + '.')
      ],
      pasos: [dicenSignos(q, w), cuentaDU(q, w, du)],
      ask: 'El cambio de energía interna',
      datos: primeraDatos('primera-du', q, w, du, du),
      dados: { Q: q, W: w }, pide: { dU: du }
    };
  }
  // Nivel 1: el trabajo, W = Q − ΔU.
  function primW() {
    var q = de(Q_GEN), w = de(W_GEN);
    if (w >= q) return null;
    var du = r12(q - w);
    return {
      en: de([
        'Un gas recibe ' + jul(q) + ' de calor y su energía interna sube ' + jul(du) + '. ¿Cuánto trabajo hace?',
        'El gas de un cilindro recibe ' + jul(q) + ' de calor, y su energía interna sube ' + jul(du) + '. ¿Cuánto trabajo hace al empujar el émbolo?'
      ]),
      ok: jul(w),
      falsas: [
        falsa(true, jul(r12(q + du)), 'Sumaste. De ' + LEY1 + ', W = Q − ' + DU + '.'),
        falsa(true, jul(r12(du - q)), 'Restaste al revés: W = Q − ' + DU + '.'),
        falsa(true, jul(q), 'Ése es el calor; una parte se quedó como energía interna.'),
        falsa(du !== w, jul(du), 'Ése es el cambio de energía interna; W = Q − ' + DU + '.')
      ],
      pasos: ['De ' + LEY1 + ', W = Q − ' + DU + '.', 'W = ' + fmt(q) + ' − ' + fmt(du) + ' = <b>' + jul(w) + '</b>.'],
      ask: 'El trabajo del gas',
      datos: primeraDatos('primera-w', q, w, du, w),
      dados: { Q: q, dU: du }, pide: { W: w }
    };
  }
  // Nivel 1: el calor, Q = ΔU + W.
  function primQ() {
    var q = de(Q_GEN), w = de(W_GEN);
    if (w >= q) return null;
    var du = r12(q - w);
    return {
      en: de([
        'Un gas hace ' + jul(w) + ' de trabajo y su energía interna sube ' + jul(du) + '. ¿Cuánto calor recibe?',
        'Al expandirse, un gas hace ' + jul(w) + ' de trabajo, y aun así su energía interna sube ' + jul(du) + '. ¿Cuánto calor recibe?'
      ]),
      ok: jul(q),
      falsas: [
        falsa(du !== w, jul(r12(du - w)), 'Restaste el trabajo. De ' + LEY1 + ', Q = ' + DU + ' + W.'),
        falsa(du !== w, jul(r12(w - du)), 'Restaste. De ' + LEY1 + ', Q = ' + DU + ' + W.'),
        falsa(true, jul(du), 'Ése es el cambio de energía interna; el gas también gastó calor en empujar.'),
        falsa(du !== w, jul(w), 'Ése es el trabajo; Q = ' + DU + ' + W.')
      ],
      pasos: ['De ' + LEY1 + ', Q = ' + DU + ' + W.', 'Q = ' + fmt(du) + ' + ' + fmt(w) + ' = <b>' + jul(q) + '</b>.'],
      ask: 'El calor que recibe el gas',
      datos: primeraDatos('primera-q', q, w, du, q),
      dados: { W: w, dU: du }, pide: { Q: q }
    };
  }
  // Nivel 1: isocórico, en un recipiente rígido: W = 0 y ΔU = Q. PV no es trabajo.
  function primIsocorico() {
    var p = de(P_RIG), v = de(V_RIG), pv = r12(p * v), q = de(Q_GEN);
    if (!exacto(pv, 0) || pv % 10 !== 0 || fueraDeRango(q, 0.2 * pv, 1.5 * pv) || q === pv) return null;
    return {
      en: 'Un recipiente rígido de ' + lit(v) + ', con aire a ' + kpa(p) + ', recibe ' + jul(q) + ' de calor. ¿Cuánto cambia la energía interna del aire?',
      ok: jul(q),
      falsas: [
        falsa(true, jul(0), 'El volumen no cambia, pero sí entra calor: todo el calor sube su energía interna.'),
        falsa(true, jul(-q), 'El calor entra: Q > 0, y ' + DU + ' = Q.'),
        falsa(true, jul(r12(q - pv)), 'Restaste PV como si fuera trabajo: el volumen no cambia, así que W = 0.'),
        falsa(true, jul(r12(q + pv)), 'Sumaste PV; con el volumen fijo, W = 0 y ' + DU + ' = Q.')
      ],
      pasos: ['Es rígido: el volumen no cambia, así que W = 0.', DU + ' = Q − W = ' + fmt(q) + ' − 0 = <b>' + jul(q) + '</b>.'],
      ask: 'El cambio de energía interna',
      datos: primeraDatos('isocorico', q, 0, q, q, { P: p, V: v }),
      dados: { P: r12(p * 1000), V: r12(v / 1000), Q: q, W: 0 }, pide: { dU: q }
    };
  }
  // Nivel 2: suelta calor mientras lo comprimen (los dos negativos).
  function primComprimeSuelta() {
    var q = de(Q_GEN), w = de(W_GEN);
    if (q === w) return null;
    var Q = -q, W = -w, du = r12(Q - W);
    return {
      en: 'Un gas suelta ' + jul(q) + ' de calor mientras lo comprimen con ' + jul(w) + ' de trabajo. ¿Cuánto cambia su energía interna?',
      ok: jul(du),
      falsas: [
        falsa(true, jul(r12(-q - w)), 'Te faltó el signo del trabajo: al gas lo comprimen, así que W = ' + jul(W) + '.'),
        falsa(true, jul(r12(q - w)), 'Los signos al revés: el calor sale, Q < 0, y al gas lo comprimen, W < 0.'),
        falsa(true, jul(r12(q + w)), 'Sumaste sin signos: el calor que sale es negativo.'),
        falsa(true, jul(Q), 'Te faltó el trabajo que le hacen al gas.')
      ],
      pasos: [dicenSignos(Q, W), cuentaDU(Q, W, du)],
      ask: 'El cambio de energía interna',
      datos: primeraDatos('comprime-suelta', Q, W, du, du),
      dados: { Q: Q, W: W }, pide: { dU: du }
    };
  }
  // Nivel 2: recibe calor mientras lo comprimen.
  function primComprimeRecibe() {
    var q = de(Q_GEN), w = de(W_GEN);
    if (q === w) return null;
    var W = -w, du = r12(q - W);
    return {
      en: 'A un gas lo comprimen con ' + jul(w) + ' de trabajo mientras recibe ' + jul(q) + ' de calor. ¿Cuánto cambia su energía interna?',
      ok: jul(du),
      falsas: [
        falsa(true, jul(r12(q - w)), 'Te faltó el signo del trabajo: al gas lo comprimen, W = ' + jul(W) + ', y se suma.'),
        falsa(true, jul(r12(w - q)), 'El calor entra: Q > 0; y al gas lo comprimen: W < 0.'),
        falsa(true, jul(r12(-q - w)), 'Los signos al revés: el calor entra, Q > 0.'),
        falsa(true, jul(q), 'Te faltó el trabajo que le hacen al gas.')
      ],
      pasos: [dicenSignos(q, W), cuentaDU(q, W, du)],
      ask: 'El cambio de energía interna',
      datos: primeraDatos('comprime-recibe', q, W, du, du),
      dados: { Q: q, W: W }, pide: { dU: du }
    };
  }
  // Nivel 2: se expande mientras suelta calor.
  function primExpandeSuelta() {
    var q = de(Q_GEN), w = de(W_GEN);
    if (q === w) return null;
    var Q = -q, du = r12(Q - w);
    return {
      en: 'Un gas se expande y hace ' + jul(w) + ' de trabajo mientras suelta ' + jul(q) + ' de calor. ¿Cuánto cambia su energía interna?',
      ok: jul(du),
      falsas: [
        falsa(true, jul(r12(-q + w)), 'El trabajo que hace el gas se resta: ' + LEY1 + ', con W > 0.'),
        falsa(true, jul(r12(q - w)), 'El calor sale: Q = ' + jul(Q) + '.'),
        falsa(true, jul(r12(q + w)), 'Sumaste sin signos: el calor que sale es negativo, y el trabajo del gas se resta.'),
        falsa(true, jul(Q), 'Te faltó restar el trabajo que hace el gas.')
      ],
      pasos: [dicenSignos(Q, w), cuentaDU(Q, w, du)],
      ask: 'El cambio de energía interna',
      datos: primeraDatos('expande-suelta', Q, w, du, du),
      dados: { Q: Q, W: w }, pide: { dU: du }
    };
  }
  // Nivel 2: isotérmico, con la temperatura fija: ΔU = 0 y Q = W. La respuesta trae las dos.
  function dosValores(du, Q) { return DU + ' = ' + jul(du) + ' y Q = ' + jul(Q); }
  function primIsotermico() {
    var w = de(W_GEN), expande = Math.random() < 0.6, W = expande ? w : -w;
    return {
      en: expande
        ? 'A temperatura fija, un gas se expande y hace ' + jul(w) + ' de trabajo. ¿Cuánto cambia su energía interna y cuánto calor recibe?'
        : 'A temperatura fija, comprimen un gas con ' + jul(w) + ' de trabajo. ¿Cuánto cambia su energía interna y cuánto vale Q?',
      ok: dosValores(0, W),
      falsas: [
        falsa(true, dosValores(r12(-W), 0), 'Eso es sin calor, el adiabático. Con T fija, ' + DU + ' = 0 y Q = W.'),
        falsa(true, dosValores(0, 0), 'Isotérmico no es sin calor: ' + (expande ? 'entra el calor que se va en trabajo.' : 'sale el calor del trabajo que le hacen.')),
        falsa(true, dosValores(0, r12(-W)), 'El signo: ' + (expande ? 'el gas hace trabajo, W > 0, así que el calor entra.' : 'al gas lo comprimen, W < 0, así que el calor sale.'))
      ],
      pasos: ['Con T fija, ' + DU + ' = 0; W = ' + jul(W) + '.', 'De ' + LEY1 + ', Q = W = <b>' + jul(W) + '</b>.'],
      ask: 'La energía interna y el calor',
      datos: { tipo: 'isotermico', u: 'J', resp: { dU: 0, Q: W }, Q: W, W: W, dU: 0 },
      dados: { W: W }, pide: { Q: W, dU: 0 }
    };
  }
  // Nivel 2: adiabático, sin calor: ΔU = −W. Al comprimirlo se calienta (la bomba de bicicleta); al expandirse, se
  // enfría. La respuesta dice cuánto cambia ΔU y qué le pasa a la temperatura.
  function primAdiabatico() {
    var bomba = Math.random() < 0.4, w = bomba ? de(rango(10, 50, 10)) : de(W_GEN);
    var expande = bomba ? false : Math.random() < 0.6, W = expande ? w : -w, du = r12(-W);
    var dice = function (x) { return x > 0 ? 'sube ' + jul(x) + ': se calienta' : 'baja ' + jul(-x) + ': se enfría'; };
    var en = bomba
      ? 'Una bomba de bicicleta comprime el aire con ' + jul(w) + ' de trabajo, tan rápido que no sale calor. ¿Qué le pasa al aire?'
      : expande
        ? 'Sin que entre ni salga calor, un gas se expande y hace ' + jul(w) + ' de trabajo. ¿Qué le pasa a su energía interna?'
        : 'Sin que entre ni salga calor, comprimen un gas con ' + jul(w) + ' de trabajo. ¿Qué le pasa a su energía interna?';
    return {
      en: en, ok: dice(du),
      falsas: [
        falsa(true, dice(-du), expande ? 'Al empujar sin recibir calor, el gas gasta su energía interna: ' + DU + ' = −W.' : 'Al comprimirlo, W < 0, así que ' + DU + ' = −W > 0: sube.'),
        falsa(true, 'no cambia: no hay calor', 'Sin calor sí cambia: ' + DU + ' = −W.'),
        falsa(true, (du > 0 ? 'sube ' + jul(du) : 'baja ' + jul(-du)) + ', pero no ' + (du > 0 ? 'se calienta' : 'se enfría'),
          'La energía interna es la de sus partículas: si ' + (du > 0 ? 'sube, sube' : 'baja, baja') + ' la temperatura.')
      ],
      pasos: ['Sin calor: Q = 0; ' + (expande ? 'el gas empuja: W = ' : 'lo comprimen: W = ') + jul(W) + '.', DU + ' = −W = <b>' + jul(du) + '</b>: ' + (du > 0 ? 'se calienta.' : 'se enfría.')],
      ask: 'La energía interna',
      datos: { tipo: bomba ? 'adiabatico-bomba' : 'adiabatico', u: 'J', resp: du, Q: 0, W: W, dU: du },
      dados: { Q: 0, W: W }, pide: { dU: du }
    };
  }
  // Nivel 3: isobárico, con W = PΔV (kPa por L da J). El trabajo es de 20 % a 40 % del calor, como en los gases de
  // verdad a presión fija; con «aire», de cada 7 partes del calor, 2 son trabajo; con «helio», de cada 5, 2.
  var REPARTO = [2.5, 3, 3.5, 4, 4.5, 5];            // Q/W
  function isobarico() {
    var p = de(P_KPA), va = de(V_LIT), vb = de(V_LIT);
    if (va === vb || Math.max(va, vb) > 2 * Math.min(va, vb)) return null;
    var dv = r12(Math.abs(vb - va)), w = r12(p * dv);
    if (!exacto(w, 0) || w % 10 !== 0 || fueraDeRango(w, 20, 900)) return null;
    var k = de(REPARTO), q = r12(w * k);
    if (q % 10 !== 0 || q > 4000) return null;
    var gas = k === 3.5 && Math.random() < 0.6 ? 'el aire de un cilindro' : k === 2.5 && Math.random() < 0.4 ? 'el helio de un cilindro' : 'un gas';
    return { p: p, va: va, vb: vb, dv: dv, w: w, q: q, k: k, gas: gas };
  }
  function pasoW(p, v1, v2, W) {
    return DV + ' = ' + fmt(v2) + ' − ' + fmt(v1) + ' = ' + lit(r12(v2 - v1)) + '; W = PΔV = ' + fmt(p) + ' × ' + par0(r12(v2 - v1)) + ' = ' + jul(W) + '.';
  }
  function primIsobaricoDU() {
    var c = isobarico(); if (!c) return null;
    var calienta = Math.random() < 0.6, v1 = calienta ? Math.min(c.va, c.vb) : Math.max(c.va, c.vb), v2 = calienta ? Math.max(c.va, c.vb) : Math.min(c.va, c.vb);
    var Q = calienta ? c.q : -c.q, W = calienta ? c.w : -c.w, du = r12(Q - W);
    var enKJ = c.q >= 1000 && c.q % 100 === 0 && Math.random() < 0.5;
    var qTxt = enKJ ? kj(r12(c.q / 1000)) : jul(c.q);
    var gas = c.gas.charAt(0).toUpperCase() + c.gas.slice(1);
    var en = calienta
      ? 'Con la presión fija en ' + kpa(c.p) + ', ' + c.gas + ' recibe ' + qTxt + ' de calor y se expande de ' + lit(v1) + ' a ' + lit(v2) + '. ¿Cuánto cambia su energía interna?'
      : 'Con la presión fija en ' + kpa(c.p) + ', ' + c.gas + ' suelta ' + qTxt + ' de calor y su volumen baja de ' + lit(v1) + ' a ' + lit(v2) + '. ¿Cuánto cambia su energía interna?';
    var pv2 = r12(c.p * v2);
    var pasos = [];
    if (enKJ) pasos.push(calienta ? 'Entra calor: Q = ' + deKj(r12(c.q / 1000)) + '.' : 'Sale calor: Q = ' + deKj(r12(-c.q / 1000)) + '.');
    pasos.push(pasoW(c.p, v1, v2, W));
    pasos.push(cuentaDU(Q, W, du));
    return {
      en: en, ok: jul(du),
      falsas: [
        falsa(pv2 !== W, jul(r12(Q - pv2)), 'Usaste ' + V2 + ' en lugar de ' + DV + ': el trabajo es la presión por lo que cambia el volumen.'),
        falsa(true, jul(r12(Q + W)), calienta ? 'El gas se expande: W > 0, y se resta.' : 'Al gas lo comprimen: W < 0, y ' + DU + ' = Q − W.'),
        falsa(true, jul(W), 'Ése es el trabajo; falta ' + LEY1 + '.'),
        falsa(!enKJ, jul(Q), 'Ése es el calor; le falta el trabajo.'),
        falsa(enKJ, jul(r12((calienta ? 1 : -1) * c.q / 1000 - W)), 'Usaste los kJ como si fueran J: ' + kj(r12(c.q / 1000)) + ' = ' + jul(c.q) + '.'),
        falsa(true, jul(r12(Q - 1000 * W)), 'Pasaste los kPa a Pa sin pasar los litros a m³: 1 kPa · 1 L ya es 1 J.')
      ],
      pasos: pasos,
      ask: 'El cambio de energía interna',
      datos: primeraDatos('isobarico-du', Q, W, du, du, { P: c.p, V1: v1, V2: v2, reparto: c.k, gas: gas, kJ: enKJ }),
      dados: { P: r12(c.p * 1000), V1: r12(v1 / 1000), V2: r12(v2 / 1000), Q: Q }, pide: { dU: du }
    };
  }
  function primIsobaricoQ() {
    var c = isobarico(); if (!c) return null;
    var v1 = Math.min(c.va, c.vb), v2 = Math.max(c.va, c.vb), du = r12(c.q - c.w);
    var pv2 = r12(c.p * v2);
    return {
      en: 'Con la presión fija en ' + kpa(c.p) + ', ' + c.gas + ' se expande de ' + lit(v1) + ' a ' + lit(v2) + ', y su energía interna sube ' + jul(du) + '. ¿Cuánto calor recibe?',
      ok: jul(c.q),
      falsas: [
        falsa(true, jul(r12(du - c.w)), 'Restaste el trabajo. De ' + LEY1 + ', Q = ' + DU + ' + W.'),
        falsa(pv2 !== c.w, jul(r12(du + pv2)), 'Usaste ' + V2 + ' en lugar de ' + DV + ': W = PΔV.'),
        falsa(true, jul(du), 'Ése es el cambio de energía interna; también entró el calor que se fue en trabajo.'),
        falsa(true, jul(c.w), 'Ése es el trabajo; Q = ' + DU + ' + W.'),
        falsa(true, jul(r12(du + 1000 * c.w)), 'Pasaste los kPa a Pa sin pasar los litros a m³: 1 kPa · 1 L ya es 1 J.')
      ],
      pasos: [pasoW(c.p, v1, v2, c.w), 'Q = ' + DU + ' + W = ' + fmt(du) + ' + ' + fmt(c.w) + ' = <b>' + jul(c.q) + '</b>.'],
      ask: 'El calor que recibe el gas',
      datos: primeraDatos('isobarico-q', c.q, c.w, du, c.q, { P: c.p, V1: v1, V2: v2, reparto: c.k, gas: c.gas }),
      dados: { P: r12(c.p * 1000), V1: r12(v1 / 1000), V2: r12(v2 / 1000), dU: du }, pide: { Q: c.q }
    };
  }
  function genPrimera(nivel) {
    nivel = nivelValido(nivel);
    var fns = nivel === 1 ? [primDU, primW, primQ, primIsocorico]
      : nivel === 2 ? [primComprimeSuelta, primComprimeRecibe, primExpandeSuelta, primIsotermico, primAdiabatico]
        : [primIsobaricoDU, primIsobaricoDU, primIsobaricoQ];
    return intenta(fns, 'La primera ley', nivel);
  }

  /* ==================================================================
     El trabajo de un gas: W = PΔV
     ================================================================== */
  var PASO_W = 'Con P fija, W = PΔV.';
  // Dos volúmenes distintos y su trabajo, de cabeza, de decenas a cientos de joules.
  // A presión fija, V₂/V₁ = T₂/T₁: el volumen, como la temperatura en kelvin, a lo más se duplica (de 300 K a 600 K).
  function volumenes(p) {
    var va = de(V_LIT), vb = de(V_LIT);
    if (va === vb || Math.max(va, vb) > 2 * Math.min(va, vb)) return null;
    var dv = r12(Math.abs(vb - va)), w = r12(p * dv);
    if (!exacto(w, 0) || w % 10 !== 0 || fueraDeRango(w, W_MIN, W_MAX)) return null;
    return { v1: Math.min(va, vb), v2: Math.max(va, vb), dv: dv, w: w };
  }
  function trabajoDatos(tipo, u, resp, p, v1, v2, W, extra) {
    return Object.assign({ tipo: tipo, u: u, resp: resp, P: p, V1: v1, V2: v2, dV: r12(v2 - v1), W: W }, extra || {});
  }
  // Nivel 1: de V₁ a V₂, con kPa y litros.
  function trabW() {
    var p = de(P_KPA), c = volumenes(p); if (!c) return null;
    var pv2 = r12(p * c.v2), pv1 = r12(p * c.v1);
    return {
      en: de([
        'Con la presión fija en ' + kpa(p) + ', un gas se expande de ' + lit(c.v1) + ' a ' + lit(c.v2) + '. ¿Cuánto trabajo hace?',
        'Un cilindro con émbolo tiene un gas a ' + kpa(p) + '. Al calentarlo, el gas pasa de ' + lit(c.v1) + ' a ' + lit(c.v2) + ' sin que cambie la presión. ¿Cuánto trabajo hace?'
      ]),
      ok: jul(c.w),
      falsas: [
        falsa(true, jul(pv2), 'Multiplicaste por el volumen final; el trabajo va con lo que cambia el volumen, ' + DV + '.'),
        falsa(true, jul(pv1), 'Multiplicaste por el volumen inicial; va ' + DV + ' = ' + V2 + ' − ' + V1 + '.'),
        falsa(true, jul(-c.w), 'El gas se expande y empuja: su trabajo es positivo.'),
        falsa(true, jul(r12(c.w * 1000)), 'Pasaste los kPa a Pa sin pasar los litros a m³: 1 kPa · 1 L ya es 1 J.'),
        falsa(cabe(c.w / 1000), jul(r12(c.w / 1000)), 'Pasaste los litros a m³ sin pasar los kPa a Pa: eso da kJ, no J.')
      ],
      pasos: [PASO_W + ' ' + DV + ' = ' + fmt(c.v2) + ' − ' + fmt(c.v1) + ' = ' + lit(c.dv) + '.',
        'W = ' + fmt(p) + ' × ' + fmt(c.dv) + ' = <b>' + jul(c.w) + '</b>.'],
      ask: 'El trabajo del gas',
      datos: trabajoDatos('w', 'J', c.w, p, c.v1, c.v2, c.w),
      dados: { P: r12(p * 1000), V1: r12(c.v1 / 1000), V2: r12(c.v2 / 1000) }, pide: { W: c.w }
    };
  }
  // Nivel 1: lo que crece el volumen.
  function trabDV() {
    var p = de(P_KPA), dv = de(DV_LIT), w = r12(p * dv);
    if (!exacto(w, 0) || w % 10 !== 0 || fueraDeRango(w, W_MIN, W_MAX)) return null;
    return {
      en: de([
        'Con la presión fija en ' + kpa(p) + ', el volumen de un gas crece ' + lit(dv) + '. ¿Cuánto trabajo hace el gas?',
        'Un gas a ' + kpa(p) + ' se expande ' + lit(dv) + ' sin que cambie su presión. ¿Cuánto trabajo hace?'
      ]),
      ok: jul(w),
      falsas: [
        falsa(true, jul(r12(w * 1000)), 'Pasaste los kPa a Pa sin pasar los litros a m³: 1 kPa · 1 L ya es 1 J.'),
        falsa(cabe(w / 1000), jul(r12(w / 1000)), 'Pasaste los litros a m³ sin pasar los kPa a Pa: eso da kJ, no J.'),
        falsa(true, jul(-w), 'El gas se expande y empuja: su trabajo es positivo.'),
        falsa(cabe(p / dv) && r12(p / dv) !== w, aprox(r12(p / dv), 'J'), 'Dividiste; el trabajo es un producto: W = PΔV.')
      ],
      pasos: [PASO_W, 'W = ' + fmt(p) + ' × ' + fmt(dv) + ' = <b>' + jul(w) + '</b>.'],
      ask: 'El trabajo del gas',
      datos: { tipo: 'dv', u: 'J', resp: w, P: p, dV: dv, W: w },
      dados: { P: r12(p * 1000), dV: r12(dv / 1000) }, pide: { W: w }
    };
  }
  // Nivel 2: al comprimirlo, el trabajo del gas es negativo.
  function trabComprime() {
    var p = de(P_KPA), c = volumenes(p); if (!c) return null;
    var v1 = c.v2, v2 = c.v1, W = -c.w, pv2 = r12(p * v2);
    return {
      en: de([
        'Con la presión fija en ' + kpa(p) + ', enfrían un gas y su volumen baja de ' + lit(v1) + ' a ' + lit(v2) + '. ¿Cuánto trabajo hace el gas?',
        'Con la presión fija en ' + kpa(p) + ', comprimen un gas de ' + lit(v1) + ' a ' + lit(v2) + '. ¿Cuánto trabajo hace el gas?'
      ]),
      ok: jul(W),
      falsas: [
        falsa(true, jul(c.w), 'Al gas lo comprimen: el volumen baja, ' + DV + ' < 0, y su trabajo es negativo.'),
        falsa(true, jul(-pv2), 'Usaste el volumen final; va ' + DV + ' = ' + V2 + ' − ' + V1 + '.'),
        falsa(true, jul(pv2), 'Usaste el volumen final y sin signo; va ' + DV + ' = ' + V2 + ' − ' + V1 + ', que es negativo.'),
        falsa(true, jul(r12(W * 1000)), 'Pasaste los kPa a Pa sin pasar los litros a m³: 1 kPa · 1 L ya es 1 J.')
      ],
      pasos: [DV + ' = ' + fmt(v2) + ' − ' + fmt(v1) + ' = ' + lit(r12(v2 - v1)) + '.', 'W = PΔV = ' + fmt(p) + ' × ' + par0(r12(v2 - v1)) + ' = <b>' + jul(W) + '</b>.'],
      ask: 'El trabajo del gas',
      datos: trabajoDatos('comprime', 'J', W, p, v1, v2, W),
      dados: { P: r12(p * 1000), V1: r12(v1 / 1000), V2: r12(v2 / 1000) }, pide: { W: W }
    };
  }
  // Nivel 2: con Pa y m³.
  function trabPaM3() {
    var p = de(P_KPA), c = volumenes(p); if (!c) return null;
    var P = r12(p * 1000), m1 = r12(c.v1 / 1000), m2 = r12(c.v2 / 1000), dm = r12(m2 - m1), pm2 = r12(P * m2);
    if (!cabe(m1, 4) || !cabe(m2, 4)) return null;
    return {
      en: 'Con la presión fija en ' + pa(P) + ', un gas se expande de ' + m3(m1) + ' a ' + m3(m2) + '. ¿Cuánto trabajo hace?',
      ok: jul(c.w),
      falsas: [
        falsa(true, jul(pm2), 'Multiplicaste por el volumen final; va lo que cambia, ' + DV + '.'),
        falsa(true, jul(-c.w), 'El gas se expande: su trabajo es positivo.'),
        falsa(true, jul(r12(c.w * 1000)), 'Pa por m³ ya da J: no hay que multiplicar por 1,000.'),
        falsa(cabe(c.w / 1000), jul(r12(c.w / 1000)), 'Pa por m³ ya da J: no hay que dividir entre 1,000.')
      ],
      pasos: [DV + ' = ' + fmt(m2) + ' − ' + fmt(m1) + ' = ' + m3(dm) + '.', 'W = PΔV = ' + fmt(P) + ' × ' + fmt(dm) + ' = <b>' + jul(c.w) + '</b>.'],
      ask: 'El trabajo del gas',
      datos: trabajoDatos('pa-m3', 'J', c.w, p, c.v1, c.v2, c.w),
      dados: { P: P, V1: m1, V2: m2 }, pide: { W: c.w }
    };
  }
  // Nivel 2: lo que crece el volumen, desde el trabajo: ΔV = W/P.
  function trabDVdeW() {
    var p = de(P_KPA), dv = de(DV_LIT), w = r12(p * dv);
    if (!exacto(w, 0) || w % 10 !== 0 || fueraDeRango(w, W_MIN, W_MAX)) return null;
    return {
      en: 'Con la presión fija en ' + kpa(p) + ', un gas hace ' + jul(w) + ' de trabajo al expandirse. ¿Cuánto crece su volumen?',
      ok: lit(dv),
      falsas: [
        falsa(r12(p / w) !== dv, aprox(r12(p / w), 'L'), 'Lo pusiste al revés: ' + DV + ' = W/P.'),
        falsa(true, lit(r12(dv * 1000)), 'Multiplicaste por 1,000: con kPa y J, ' + DV + ' ya sale en litros.'),
        falsa(true, aprox(r12(w * p), 'L'), 'Multiplicaste; de W = PΔV, ' + DV + ' = W/P.')
      ],
      pasos: ['De W = PΔV, ' + DV + ' = W/P.', DV + ' = ' + fr(fmt(w), fmt(p)) + ' = <b>' + lit(dv) + '</b>.'],
      ask: 'Lo que crece el volumen',
      datos: { tipo: 'dv-de-w', u: 'L', resp: dv, P: p, dV: dv, W: w },
      dados: { P: r12(p * 1000), W: w }, pide: { dV: r12(dv / 1000) }
    };
  }
  // Nivel 2: la presión, desde el trabajo: P = W/ΔV.
  function trabPdeW() {
    var p = de(P_KPA), dv = de(DV_LIT), w = r12(p * dv);
    if (!exacto(w, 0) || w % 10 !== 0 || fueraDeRango(w, W_MIN, W_MAX)) return null;
    return {
      en: 'Un gas hace ' + jul(w) + ' de trabajo al expandirse ' + lit(dv) + ' con la presión fija. ¿Qué presión tiene?',
      ok: kpa(p),
      falsas: [
        falsa(true, aprox(r12(dv / w), 'kPa'), 'Lo pusiste al revés: P = W/' + DV + '.'),
        falsa(true, aprox(r12(w * dv), 'kPa'), 'Multiplicaste; de W = PΔV, P = W/' + DV + '.'),
        falsa(true, kpa(r12(p * 1000)), 'Ésos serían pascales: con J y L, la presión sale en kPa.'),
        falsa(cabe(p / 1000), kpa(r12(p / 1000)), 'Dividiste entre 1,000 de más: J entre L da kPa.')
      ],
      pasos: ['De W = PΔV, P = W/' + DV + '.', 'P = ' + fr(fmt(w), fmt(dv)) + ' = <b>' + kpa(p) + '</b>.'],
      ask: 'La presión del gas',
      datos: { tipo: 'p-de-w', u: 'kPa', resp: p, P: p, dV: dv, W: w },
      dados: { dV: r12(dv / 1000), W: w }, pide: { P: r12(p * 1000) }
    };
  }
  // Nivel 2: un recipiente rígido no hace trabajo, aunque cambie su presión.
  function trabRigido() {
    var v = de(V_RIG), p1 = de(P_RIG), p2 = de(P_RIG);
    if (p2 <= p1 || p2 > 2 * p1) return null;
    var vdp = r12(v * (p2 - p1)), vp2 = r12(v * p2), vp1 = r12(v * p1);
    if (!exacto(vp1, 0) || !exacto(vp2, 0) || vp1 % 10 !== 0 || vp2 % 10 !== 0) return null;
    return {
      en: 'Al calentar el aire de un recipiente rígido de ' + lit(v) + ', su presión sube de ' + kpa(p1) + ' a ' + kpa(p2) + '. ¿Cuánto trabajo hace el aire?',
      ok: jul(0),
      falsas: [
        falsa(true, jul(vdp), 'Ése es VΔP. El trabajo es PΔV, y el volumen no cambia: W = 0.'),
        falsa(true, jul(vp2), 'Multiplicaste la presión por el volumen; sin cambio de volumen no hay trabajo.'),
        falsa(true, jul(vp1), 'Multiplicaste la presión por el volumen; sin cambio de volumen no hay trabajo.')
      ],
      pasos: ['Es rígido: ' + DV + ' = 0.', 'W = PΔV = P × 0 = <b>' + jul(0) + '</b>, aunque la presión cambie.'],
      ask: 'El trabajo del gas',
      datos: { tipo: 'rigido', u: 'J', resp: 0, V: v, P1: p1, P2: p2, W: 0 },
      dados: { V: r12(v / 1000), P1: r12(p1 * 1000), P2: r12(p2 * 1000) }, pide: { W: 0 }
    };
  }
  // Nivel 3: con mL, que se pasan a L.
  var DV_ML = rango(250, 2500, 50);
  function trabMl() {
    var p = de(P_KPA), m1 = de(DV_ML), m2 = de(DV_ML);
    if (m2 <= m1 || m2 > 2 * m1) return null;
    var dml = r12(m2 - m1), dl = r12(dml / 1000), w = r12(p * dl);
    if (!exacto(w, 0) || w % 10 !== 0 || fueraDeRango(w, W_MIN, W_MAX)) return null;
    return {
      en: 'Con la presión fija en ' + kpa(p) + ', el gas de un cilindro pasa de ' + ml(m1) + ' a ' + ml(m2) + '. ¿Cuánto trabajo hace?',
      ok: jul(w),
      falsas: [
        falsa(true, jul(r12(p * dml)), 'Te faltó pasar los mL a litros: 1,000 mL = 1 L.'),
        falsa(cabe(w / 1000), jul(r12(w / 1000)), 'Pasaste los mL a m³ sin pasar los kPa a Pa: con kPa, el volumen va en litros.'),
        falsa(true, jul(-w), 'El gas se expande: su trabajo es positivo.'),
        falsa(true, jul(r12(p * m2 / 1000)), 'Usaste el volumen final; va lo que cambia, ' + DV + '.')
      ],
      pasos: [DV + ' = ' + fmt(m2) + ' − ' + fmt(m1) + ' = ' + deMl(dml) + '.', 'W = PΔV = ' + fmt(p) + ' × ' + fmt(dl) + ' = <b>' + jul(w) + '</b>.'],
      ask: 'El trabajo del gas',
      datos: trabajoDatos('ml', 'J', w, p, r12(m1 / 1000), r12(m2 / 1000), w),
      dados: { P: r12(p * 1000), V1: r12(m1 / 1e6), V2: r12(m2 / 1e6) }, pide: { W: w }
    };
  }
  // Nivel 3: con Pa y litros: los litros se pasan a m³.
  function trabLPa() {
    var p = de(P_KPA), c = volumenes(p); if (!c) return null;
    var P = r12(p * 1000), dm = r12(c.dv / 1000);
    return {
      en: 'Con la presión fija en ' + pa(P) + ', un gas se expande de ' + lit(c.v1) + ' a ' + lit(c.v2) + '. ¿Cuánto trabajo hace?',
      ok: jul(c.w),
      falsas: [
        falsa(true, jul(r12(P * c.dv)), 'Te faltó pasar los litros a m³: con Pa, el volumen va en m³.'),
        falsa(true, jul(r12(P * c.v2 / 1000)), 'Usaste el volumen final; va lo que cambia, ' + DV + '.'),
        falsa(true, jul(-c.w), 'El gas se expande: su trabajo es positivo.'),
        falsa(cabe(c.w / 1000), jul(r12(c.w / 1000)), 'Dividiste entre 1,000 dos veces: con Pa y m³, sale en J.')
      ],
      pasos: [DV + ' = ' + deL(c.dv) + '.', 'W = PΔV = ' + fmt(P) + ' × ' + fmt(dm) + ' = <b>' + jul(c.w) + '</b>.'],
      ask: 'El trabajo del gas',
      datos: trabajoDatos('l-pa', 'J', c.w, p, c.v1, c.v2, c.w),
      dados: { P: P, V1: r12(c.v1 / 1000), V2: r12(c.v2 / 1000) }, pide: { W: c.w }
    };
  }
  // Nivel 3: con kPa y m³: los kPa se pasan a Pa.
  function trabKpaM3() {
    var p = de(P_KPA), c = volumenes(p); if (!c) return null;
    var P = r12(p * 1000), m1 = r12(c.v1 / 1000), m2 = r12(c.v2 / 1000), dm = r12(m2 - m1);
    if (!cabe(m1, 4) || !cabe(m2, 4)) return null;
    return {
      en: 'Con la presión fija en ' + kpa(p) + ', un gas se expande de ' + m3(m1) + ' a ' + m3(m2) + '. ¿Cuánto trabajo hace?',
      ok: jul(c.w),
      falsas: [
        falsa(cabe(c.w / 1000), jul(r12(c.w / 1000)), 'Te faltó pasar los kPa a Pa: con m³, la presión va en pascales.'),
        falsa(true, jul(r12(c.w * 1000)), 'Multiplicaste por 1,000 de más: con Pa y m³, sale en J.'),
        falsa(true, jul(-c.w), 'El gas se expande: su trabajo es positivo.'),
        falsa(true, jul(r12(P * m2)), 'Usaste el volumen final; va lo que cambia, ' + DV + '.')
      ],
      pasos: ['P = ' + deKpa(p) + '; ' + DV + ' = ' + fmt(m2) + ' − ' + fmt(m1) + ' = ' + m3(dm) + '.', 'W = PΔV = ' + fmt(P) + ' × ' + fmt(dm) + ' = <b>' + jul(c.w) + '</b>.'],
      ask: 'El trabajo del gas',
      datos: trabajoDatos('kpa-m3', 'J', c.w, p, c.v1, c.v2, c.w),
      dados: { P: P, V1: m1, V2: m2 }, pide: { W: c.w }
    };
  }
  // Nivel 3: el área bajo la recta de la gráfica de P contra V.
  function trabGrafica() {
    var p = de(P_KPA), c = volumenes(p); if (!c) return null;
    return {
      en: 'En la gráfica de P contra V, un gas va por una recta horizontal, a ' + kpa(p) + ', de ' + lit(c.v1) + ' a ' + lit(c.v2) + '. ¿Cuánto trabajo hace?',
      ok: jul(c.w),
      falsas: [
        falsa(true, jul(r12(p * c.v2)), 'Tomaste el área desde 0 L; el trabajo es el área bajo la recta, de ' + V1 + ' a ' + V2 + '.'),
        falsa(true, jul(-c.w), 'Va hacia más volumen: el gas se expande y su trabajo es positivo.'),
        falsa(true, jul(r12(c.w * 1000)), 'Pasaste los kPa a Pa sin pasar los litros a m³: 1 kPa · 1 L ya es 1 J.')
      ],
      pasos: ['El trabajo es el área del rectángulo bajo la recta: base ' + DV + ' por altura P.', 'W = ' + fmt(p) + ' × ' + fmt(c.dv) + ' = <b>' + jul(c.w) + '</b>.'],
      ask: 'El área bajo la recta',
      datos: trabajoDatos('grafica', 'J', c.w, p, c.v1, c.v2, c.w),
      dados: { P: r12(p * 1000), V1: r12(c.v1 / 1000), V2: r12(c.v2 / 1000) }, pide: { W: c.w }
    };
  }
  // Nivel 3: el volumen final, desde el trabajo: V₂ = V₁ + W/P.
  function trabV2deW() {
    var p = de(P_KPA), c = volumenes(p); if (!c) return null;
    var expande = Math.random() < 0.6, v1 = expande ? c.v1 : c.v2, v2 = expande ? c.v2 : c.v1, W = expande ? c.w : -c.w, dv = r12(v2 - v1);
    return {
      en: expande
        ? 'Con la presión fija en ' + kpa(p) + ', un gas que ocupa ' + lit(v1) + ' hace ' + jul(c.w) + ' de trabajo al expandirse. ¿Qué volumen tiene al final?'
        : 'Con la presión fija en ' + kpa(p) + ', a un gas que ocupa ' + lit(v1) + ' le hacen ' + jul(c.w) + ' de trabajo al comprimirlo. ¿Qué volumen tiene al final?',
      ok: lit(v2),
      falsas: [
        falsa(true, lit(c.dv), 'Eso es lo que cambia el volumen; falta ' + (expande ? 'sumárselo a ' : 'restárselo a ') + V1 + '.'),
        falsa(r12(v1 - dv) > 0, lit(r12(v1 - dv)), expande ? 'Al expandirse, el volumen crece.' : 'Al comprimirlo, W < 0: el volumen baja.'),
        falsa(r12(v1 + (expande ? 1 : -1) * p / c.w) > 0 && r12(p / c.w) !== c.dv, aprox(r12(v1 + (expande ? 1 : -1) * p / c.w), 'L'), 'Lo pusiste al revés: ' + DV + ' = W/P.'),
        falsa(expande, lit(r12(v1 + c.dv * 1000)), 'Multiplicaste por 1,000: con J y kPa, ' + DV + ' ya sale en litros.')
      ],
      pasos: [DV + ' = ' + fr(fmt(W), fmt(p)) + ' = ' + lit(dv) + '.', V2 + ' = ' + V1 + ' + ' + DV + ' = ' + fmt(v1) + ' + ' + par0(dv) + ' = <b>' + lit(v2) + '</b>.'],
      ask: 'El volumen final',
      datos: trabajoDatos('v2-de-w', 'L', v2, p, v1, v2, W),
      dados: { P: r12(p * 1000), V1: r12(v1 / 1000), W: W }, pide: { V2: r12(v2 / 1000) }
    };
  }
  function genTrabajo(nivel) {
    nivel = nivelValido(nivel);
    var fns = nivel === 1 ? [trabW, trabW, trabDV]
      : nivel === 2 ? [trabComprime, trabPaM3, trabDVdeW, trabPdeW, trabRigido]
        : [trabMl, trabLPa, trabKpaM3, trabGrafica, trabV2deW];
    return intenta(fns, 'El trabajo de un gas', nivel);
  }

  /* ==================================================================
     Las máquinas térmicas: Q_c = W + Q_f, e = W/Q_c y la de Carnot
     ================================================================== */
  // Cada máquina, con las eficiencias que tiene de verdad y lo que toma en cada ciclo.
  var MAQUINAS = [
    { quien: 'una máquina térmica', toma: 'toma', de: ' de calor de la fuente caliente', corto: ' de calor', e: [10, 15, 20, 25, 30, 35, 40], qc: rango(500, 5000, 100) },
    { quien: 'el motor de un coche', toma: 'recibe', de: ' de calor de la gasolina', corto: ' de calor de la gasolina', e: [25, 30], qc: rango(1000, 4000, 100) },
    { quien: 'una máquina de vapor', toma: 'toma', de: ' de calor de la caldera', corto: ' de calor de la caldera', e: [10, 15, 20, 25], qc: rango(1000, 8000, 100) }
  ];
  function maquina() {
    var m = de(MAQUINAS), e = de(m.e), qc = de(m.qc), w = r12(qc * e / 100);
    if (!exacto(w, 0) || w % 10 !== 0) return null;
    return { m: m, e: e, qc: qc, w: w, qf: r12(qc - w) };
  }
  function mayus(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function maqDatos(tipo, u, resp, o) { return Object.assign({ tipo: tipo, u: u, resp: resp }, o); }
  // Nivel 1: la eficiencia, e = W/Q_c.
  function maqE() {
    var c = maquina(); if (!c) return null;
    var aQf = r12(100 * c.w / c.qf), alReves = r12(100 * c.qc / c.w);
    return {
      en: 'En cada ciclo, ' + c.m.quien + ' ' + c.m.toma + ' ' + jul(c.qc) + c.m.de + ' y hace ' + jul(c.w) + ' de trabajo. ¿Cuál es su eficiencia?',
      ok: pct(c.e),
      falsas: [
        falsa(true, pct(r12(100 - c.e)), 'Ésa es la parte que tira a la fuente fría; e = W/' + QC + '.'),
        falsa(true, aproxPct(aQf), 'Dividiste entre el calor que tira; va entre el que toma: e = W/' + QC + '.'),
        falsa(true, aproxPct(alReves), 'Lo pusiste al revés: e = W/' + QC + ', y nunca pasa de 100 %.'),
        falsa(true, pct(r12(c.e / 100)), 'Te faltó pasar a porcentaje: ' + fmt(r12(c.e / 100)) + ' es el ' + pct(c.e) + '.')
      ],
      pasos: ['e = ' + fr('W', QC) + ' = ' + fr(fmt(c.w), fmt(c.qc)) + ' = ' + fmt(r12(c.e / 100)) + ' = <b>' + pct(c.e) + '</b>.'],
      ask: 'La eficiencia',
      datos: maqDatos('e', '%', c.e, { Qc: c.qc, W: c.w, Qf: c.qf, e: r12(c.e / 100) }),
      dados: { Qc: c.qc, W: c.w }, pide: { e: r12(c.e / 100) }
    };
  }
  // Nivel 1: el calor que tira, Q_f = Q_c − W.
  function maqQf() {
    var c = maquina(); if (!c) return null;
    return {
      en: 'En cada ciclo, ' + c.m.quien + ' ' + c.m.toma + ' ' + jul(c.qc) + c.m.de + ' y hace ' + jul(c.w) + ' de trabajo. ¿Cuánto calor tira a la fuente fría?',
      ok: jul(c.qf),
      falsas: [
        falsa(true, jul(r12(c.qc + c.w)), 'Sumaste. De ' + QC + ' = W + ' + QF + ', ' + QF + ' = ' + QC + ' − W.'),
        falsa(c.w !== c.qf, jul(c.w), 'Ése es el trabajo; el calor que tira es lo que sobra.'),
        falsa(true, jul(c.qc), 'Ése es el que toma; tira lo que no se volvió trabajo.')
      ],
      pasos: ['De ' + QC + ' = W + ' + QF + ', ' + QF + ' = ' + QC + ' − W.', QF + ' = ' + fmt(c.qc) + ' − ' + fmt(c.w) + ' = <b>' + jul(c.qf) + '</b>.'],
      ask: 'El calor que tira',
      datos: maqDatos('qf', 'J', c.qf, { Qc: c.qc, W: c.w, Qf: c.qf, e: r12(c.e / 100) }),
      dados: { Qc: c.qc, W: c.w }, pide: { Qf: c.qf }
    };
  }
  // Nivel 1: el trabajo, W = Q_c − Q_f.
  function maqW() {
    var c = maquina(); if (!c) return null;
    return {
      en: 'En cada ciclo, ' + c.m.quien + ' ' + c.m.toma + ' ' + jul(c.qc) + c.m.de + ' y tira ' + jul(c.qf) + ' a la fuente fría. ¿Cuánto trabajo hace?',
      ok: jul(c.w),
      falsas: [
        falsa(true, jul(r12(c.qc + c.qf)), 'Sumaste. De ' + QC + ' = W + ' + QF + ', W = ' + QC + ' − ' + QF + '.'),
        falsa(c.w !== c.qf, jul(c.qf), 'Ése es el calor que tira; el trabajo es lo que no tira.'),
        falsa(true, jul(c.qc), 'Ése es el que toma; ninguna máquina convierte todo en trabajo.')
      ],
      pasos: ['De ' + QC + ' = W + ' + QF + ', W = ' + QC + ' − ' + QF + '.', 'W = ' + fmt(c.qc) + ' − ' + fmt(c.qf) + ' = <b>' + jul(c.w) + '</b>.'],
      ask: 'El trabajo',
      datos: maqDatos('w', 'J', c.w, { Qc: c.qc, W: c.w, Qf: c.qf, e: r12(c.e / 100) }),
      dados: { Qc: c.qc, Qf: c.qf }, pide: { W: c.w }
    };
  }
  // Las temperaturas de Carnot: la fría, de −23 °C a 127 °C (de 250 K a 400 K); la caliente, hasta 1,500 K, y
  // un cociente amable, que da un porcentaje exacto.
  var T_FRIA = rango(250, 400, 10);
  var COCIENTES = [0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9];
  var PARES = [];
  T_FRIA.forEach(function (tf) {
    COCIENTES.forEach(function (r) {
      var tc = r12(tf / r);
      if (exacto(tc, 0) && tc <= 1500 && tc - tf >= 30) PARES.push({ tf: tf, tc: tc, eC: r12(100 * (1 - r)) });
    });
  });
  function carnotPasos(tc, tf, eC) {
    return 'e = 1 − ' + fr(TF, TC) + ' = 1 − ' + fr(fmt(tf), fmt(tc)) + ' = 1 − ' + fmt(r12(tf / tc)) + ' = <b>' + pct(eC) + '</b>.';
  }
  function carnotFalsas(tc, tf, eC) {
    return [
      falsa(true, pct(r12(100 * tf / tc)), 'Te faltó restarlo de 1: e = 1 − ' + TF + '/' + TC + '.'),
      falsa(true, aproxPct(r12(100 * (tc - tf) / tf)), 'Dividiste entre ' + TF + '; va entre ' + TC + ': e = 1 − ' + TF + '/' + TC + '.'),
      falsa(true, pct(100), 'Ni la de Carnot llega a 100 %: siempre tira calor a la fuente fría.')
    ];
  }
  // Nivel 2: la de Carnot, en kelvin.
  function maqCarnot() {
    var c = de(PARES);
    return {
      en: de([
        '¿Cuál es la eficiencia de Carnot entre una fuente a ' + kel(c.tc) + ' y otra a ' + kel(c.tf) + '?',
        'Una máquina trabaja entre ' + kel(c.tc) + ' y ' + kel(c.tf) + '. ¿Cuál es la máxima eficiencia que podría tener?'
      ]),
      ok: pct(c.eC),
      falsas: carnotFalsas(c.tc, c.tf, c.eC),
      pasos: [carnotPasos(c.tc, c.tf, c.eC)],
      ask: 'La eficiencia de Carnot',
      datos: maqDatos('carnot', '%', c.eC, { Tc: c.tc, Tf: c.tf, eC: r12(c.eC / 100) }),
      dados: { Tc: c.tc, Tf: c.tf }, pide: { eC: r12(c.eC / 100) }
    };
  }
  // Nivel 2: desde la eficiencia, el trabajo (W = eQ_c), el calor que tira (Q_f = Q_c − W) o el que toma (Q_c = W/e).
  function maqWdeE() {
    var c = maquina(); if (!c) return null;
    var e = r12(c.e / 100);
    return {
      en: mayus(c.m.quien) + ', con ' + pct(c.e) + ' de eficiencia, ' + c.m.toma + ' ' + jul(c.qc) + c.m.corto + ' por ciclo. ¿Cuánto trabajo hace?',
      ok: jul(c.w),
      falsas: [
        falsa(c.qf !== c.w, jul(c.qf), 'Ése es el calor que tira; el trabajo es ' + pct(c.e) + ' de ' + QC + '.'),
        falsa(true, jul(r12(c.qc * c.e)), 'Multiplicaste por ' + fmt(c.e) + ', no por ' + fmt(e) + ': ' + pct(c.e) + ' = ' + fmt(e) + '.'),
        falsa(true, aprox(r12(c.qc / e), 'J'), 'Dividiste entre la eficiencia; el trabajo es una parte del calor: W = e' + QC + '.')
      ],
      pasos: ['W = e' + QC + ' = ' + fmt(e) + ' × ' + fmt(c.qc) + ' = <b>' + jul(c.w) + '</b>.'],
      ask: 'El trabajo',
      datos: maqDatos('w-de-e', 'J', c.w, { Qc: c.qc, W: c.w, Qf: c.qf, e: e }),
      dados: { e: e, Qc: c.qc }, pide: { W: c.w }
    };
  }
  function maqQfdeE() {
    var c = maquina(); if (!c) return null;
    var e = r12(c.e / 100);
    return {
      en: mayus(c.m.quien) + ', con ' + pct(c.e) + ' de eficiencia, ' + c.m.toma + ' ' + jul(c.qc) + c.m.corto + ' por ciclo. ¿Cuánto calor tira?',
      ok: jul(c.qf),
      falsas: [
        falsa(c.qf !== c.w, jul(c.w), 'Ése es el trabajo; el calor que tira es lo que sobra: ' + QF + ' = ' + QC + ' − W.'),
        falsa(true, jul(r12(c.qc + c.w)), 'Sumaste el trabajo; ' + QF + ' = ' + QC + ' − W.'),
        falsa(true, jul(c.qc), 'Ése es el que toma; una parte se volvió trabajo.')
      ],
      pasos: ['W = e' + QC + ' = ' + fmt(e) + ' × ' + fmt(c.qc) + ' = ' + jul(c.w) + '.', QF + ' = ' + QC + ' − W = ' + fmt(c.qc) + ' − ' + fmt(c.w) + ' = <b>' + jul(c.qf) + '</b>.'],
      ask: 'El calor que tira',
      datos: maqDatos('qf-de-e', 'J', c.qf, { Qc: c.qc, W: c.w, Qf: c.qf, e: e }),
      dados: { e: e, Qc: c.qc }, pide: { Qf: c.qf }
    };
  }
  function maqQcdeE() {
    var c = maquina(); if (!c) return null;
    var e = r12(c.e / 100);
    return {
      en: mayus(c.m.quien) + ', con ' + pct(c.e) + ' de eficiencia, hace ' + jul(c.w) + ' de trabajo por ciclo. ¿Cuánto calor ' + c.m.toma + '?',
      ok: jul(c.qc),
      falsas: [
        falsa(true, jul(r12(c.w * e)), 'Multiplicaste; de W = e' + QC + ', ' + QC + ' = W/e.'),
        falsa(true, aprox(r12(c.w / (1 - e)), 'J'), 'Dividiste entre la parte que tira; ' + QC + ' = W/e.'),
        falsa(true, jul(c.w), 'Ése es el trabajo; el calor que toma es más, porque tira una parte.')
      ],
      pasos: ['De W = e' + QC + ', ' + QC + ' = W/e.', QC + ' = ' + fr(fmt(c.w), fmt(e)) + ' = <b>' + jul(c.qc) + '</b>.'],
      ask: 'El calor que toma',
      datos: maqDatos('qc-de-e', 'J', c.qc, { Qc: c.qc, W: c.w, Qf: c.qf, e: e }),
      dados: { e: e, W: c.w }, pide: { Qc: c.qc }
    };
  }
  // Nivel 3: la de Carnot con °C, que se pasan a kelvin.
  function maqCarnotC() {
    var c = de(PARES), cc = r12(c.tc - 273), cf = r12(c.tf - 273);
    if (cf <= 0) return null;
    var conC = r12(100 * (1 - cf / cc));
    return {
      en: de([
        'Una máquina trabaja entre ' + cel(cc) + ' y ' + cel(cf) + '. ¿Cuál es la máxima eficiencia que podría tener?',
        '¿Cuál es la eficiencia de Carnot entre una fuente a ' + cel(cc) + ' y otra a ' + cel(cf) + '?'
      ]),
      ok: pct(c.eC),
      falsas: [
        falsa(true, aproxPct(conC), 'Usaste los °C: en Carnot, las temperaturas van en kelvin.'),
        falsa(true, pct(r12(100 * c.tf / c.tc)), 'Te faltó restarlo de 1: e = 1 − ' + TF + '/' + TC + '.'),
        falsa(true, aproxPct(r12(100 * (c.tc - c.tf) / c.tf)), 'Dividiste entre ' + TF + '; va entre ' + TC + '.'),
        falsa(true, pct(100), 'Ni la de Carnot llega a 100 %.')
      ],
      pasos: [TC + ' = ' + fmt(cc) + ' + 273 = ' + kel(c.tc) + ' y ' + TF + ' = ' + fmt(cf) + ' + 273 = ' + kel(c.tf) + '.', carnotPasos(c.tc, c.tf, c.eC)],
      ask: 'La eficiencia de Carnot',
      datos: maqDatos('carnot-c', '%', c.eC, { Tc: c.tc, Tf: c.tf, eC: r12(c.eC / 100), cc: cc, cf: cf }),
      dados: { Tc: c.tc, Tf: c.tf }, pide: { eC: r12(c.eC / 100) }
    };
  }
  // Nivel 3: el trabajo máximo que podría hacer con Q_c, entre dos temperaturas en °C.
  function maqWmax() {
    var c = de(PARES), qc = de(rango(500, 6000, 100)), cc = r12(c.tc - 273), cf = r12(c.tf - 273);
    if (cf <= 0) return null;
    var e = r12(c.eC / 100), w = r12(e * qc);
    if (!exacto(w, 0) || w % 10 !== 0) return null;
    var conC = r12(qc * (1 - cf / cc));
    return {
      en: 'Una máquina toma ' + jul(qc) + ' de calor de una fuente a ' + cel(cc) + ' y tira calor a otra a ' + cel(cf) + '. ¿Cuánto trabajo podría hacer, como máximo?',
      ok: jul(w),
      falsas: [
        falsa(true, jul(qc), 'Ninguna máquina convierte en trabajo todo el calor: siempre tira una parte.'),
        falsa(true, jul(r12(qc - w)), 'Ése es el calor que tiraría; el trabajo es la eficiencia de Carnot por ' + QC + '.'),
        falsa(true, aprox(conC, 'J'), 'Usaste los °C: en Carnot, las temperaturas van en kelvin.')
      ],
      pasos: [TC + ' = ' + fmt(cc) + ' + 273 = ' + kel(c.tc) + ' y ' + TF + ' = ' + fmt(cf) + ' + 273 = ' + kel(c.tf) + '.',
        'e = 1 − ' + fr(fmt(c.tf), fmt(c.tc)) + ' = ' + fmt(e) + '.', 'W = e' + QC + ' = ' + fmt(e) + ' × ' + fmt(qc) + ' = <b>' + jul(w) + '</b>.'],
      ask: 'El trabajo máximo',
      datos: maqDatos('wmax', 'J', w, { Qc: qc, Tc: c.tc, Tf: c.tf, eC: e, W: w, cc: cc, cf: cf }),
      dados: { Qc: qc, Tc: c.tc, Tf: c.tf }, pide: { W: w }
    };
  }
  // Nivel 3: la temperatura de la fuente fría, desde la de Carnot: T_f = T_c(1 − e); o la caliente: T_c = T_f/(1 − e).
  function maqTf() {
    var c = de(PARES), e = r12(c.eC / 100);
    return {
      en: 'Una máquina de Carnot tiene ' + pct(c.eC) + ' de eficiencia y su fuente caliente está a ' + kel(c.tc) + '. ¿A qué temperatura está la fría?',
      ok: kel(c.tf),
      falsas: [
        falsa(r12(c.tc * e) !== c.tf, kel(r12(c.tc * e)), 'Multiplicaste por la eficiencia; ' + TF + ' = ' + TC + '(1 − e).'),
        falsa(true, kel(r12(c.tc - c.eC)), 'Restaste el porcentaje a los kelvin; ' + TF + ' = ' + TC + '(1 − e).'),
        falsa(true, kel(r12(c.tc * (1 + e))), 'Así sale más caliente que la caliente: ' + TF + ' = ' + TC + '(1 − e).'),
        falsa(true, aprox(r12(c.tc / (1 - e)), 'K'), 'Dividiste entre 1 − e, y así sale más caliente que la caliente: ' + TF + ' = ' + TC + '(1 − e).')
      ],
      pasos: ['De e = 1 − ' + TF + '/' + TC + ', ' + TF + ' = ' + TC + '(1 − e).', TF + ' = ' + fmt(c.tc) + ' × ' + fmt(r12(1 - e)) + ' = <b>' + kel(c.tf) + '</b>.'],
      ask: 'La temperatura de la fuente fría',
      datos: maqDatos('tf', 'K', c.tf, { Tc: c.tc, Tf: c.tf, eC: e }),
      dados: { Tc: c.tc, eC: e }, pide: { Tf: c.tf }
    };
  }
  function maqTc() {
    var c = de(PARES), e = r12(c.eC / 100), r = r12(1 - e);
    return {
      en: 'Una máquina de Carnot tiene ' + pct(c.eC) + ' de eficiencia y su fuente fría está a ' + kel(c.tf) + '. ¿A qué temperatura está la caliente?',
      ok: kel(c.tc),
      falsas: [
        falsa(true, kel(r12(c.tf * r)), 'Multiplicaste por 1 − e; ' + TC + ' = ' + TF + '/(1 − e).'),
        falsa(cabe(c.tf / e, 0), kel(r12(c.tf / e)), 'Dividiste entre e; ' + TC + ' = ' + TF + '/(1 − e).'),
        falsa(true, kel(r12(c.tf + c.eC)), 'Sumaste el porcentaje a los kelvin; ' + TC + ' = ' + TF + '/(1 − e).'),
        falsa(true, kel(r12(c.tf * (1 + e))), 'Multiplicaste por 1 + e; ' + TC + ' = ' + TF + '/(1 − e).')
      ],
      pasos: ['De e = 1 − ' + TF + '/' + TC + ', ' + TC + ' = ' + TF + '/(1 − e).', TC + ' = ' + fr(fmt(c.tf), fmt(r)) + ' = <b>' + kel(c.tc) + '</b>.'],
      ask: 'La temperatura de la fuente caliente',
      datos: maqDatos('tc', 'K', c.tc, { Tc: c.tc, Tf: c.tf, eC: e }),
      dados: { Tf: c.tf, eC: e }, pide: { Tc: c.tc }
    };
  }
  // Nivel 3: ¿es posible? Lo que dice un inventor, contra la de Carnot entre dos temperaturas en °C.
  function maqPosible() {
    var c = de(PARES), cc = r12(c.tc - 273), cf = r12(c.tf - 273);
    if (cf <= 0) return null;
    var dice = r12(c.eC + de([-15, -10, -5, 5, 10, 15]));
    if (dice < 10 || dice >= 100) return null;
    var posible = dice < c.eC;
    function veredicto(lim, txt) { return (dice < lim ? 'sí' : 'no') + ': la de Carnot es ' + txt; }
    var conC = r12(100 * (1 - cf / cc)), sinUno = r12(100 * c.tf / c.tc), entreF = r12(100 * (c.tc - c.tf) / c.tf);
    return {
      en: 'Un inventor dice que su máquina, entre ' + cel(cc) + ' y ' + cel(cf) + ', tiene ' + pct(dice) + ' de eficiencia. ¿Es posible?',
      ok: veredicto(c.eC, pct(c.eC)),
      falsas: [
        falsa(true, (posible ? 'no' : 'sí') + ': la de Carnot es ' + pct(c.eC), posible
          ? 'Su ' + pct(dice) + ' queda abajo de la de Carnot: sí es posible.'
          : 'Ninguna máquina pasa la de Carnot, y ' + pct(dice) + ' la pasa.'),
        falsa(true, veredicto(conC, aproxPct(conC)), 'Usaste los °C: en Carnot, las temperaturas van en kelvin.'),
        falsa(true, veredicto(sinUno, pct(sinUno)), 'Te faltó restarlo de 1: e = 1 − ' + TF + '/' + TC + '.'),
        falsa(true, veredicto(entreF, aproxPct(entreF)), 'Dividiste entre ' + TF + '; va entre ' + TC + '.')
      ],
      pasos: [TC + ' = ' + fmt(cc) + ' + 273 = ' + kel(c.tc) + ' y ' + TF + ' = ' + fmt(cf) + ' + 273 = ' + kel(c.tf) + '.',
        carnotPasos(c.tc, c.tf, c.eC) + ' ' + (posible ? 'Su ' + pct(dice) + ' queda abajo: sí es posible.' : 'Su ' + pct(dice) + ' la pasa: no es posible.')],
      ask: '¿Es posible?',
      datos: maqDatos('posible', '%', c.eC, { Tc: c.tc, Tf: c.tf, eC: r12(c.eC / 100), e: r12(dice / 100), posible: posible, cc: cc, cf: cf }),
      dados: { Tc: c.tc, Tf: c.tf, e: r12(dice / 100) }, pide: { eC: r12(c.eC / 100) }
    };
  }
  function genMaquinas(nivel) {
    nivel = nivelValido(nivel);
    var fns = nivel === 1 ? [maqE, maqQf, maqW]
      : nivel === 2 ? [maqCarnot, maqWdeE, maqQfdeE, maqQcdeE]
        : [maqCarnotC, maqWmax, maqTf, maqTc, maqPosible];
    return intenta(fns, 'Las máquinas térmicas', nivel);
  }

  /* ==================================================================
     Concepto
     ================================================================== */
  // [tema, nivel, pregunta, correcta, [[falsa, por qué], …], porque]
  var IDEAS = [
    ['Ley cero', 1, '¿Qué ley explica que funcione un termómetro?',
      'la ley cero', [['la primera ley', 'La primera es la conservación de la energía: ΔU = Q − W.'],
        ['la segunda ley', 'La segunda dice hacia dónde pasa solo el calor.'],
        ['la tercera ley', 'La tercera dice que no se llega al cero absoluto.']],
      'El termómetro queda en equilibrio con lo que toca. Si A está en equilibrio con B, y B con C, A y C también: la ley cero.'],
    ['Ley cero', 2, 'Un termómetro marca 20 °C en el aire de un cuarto y en el agua de una cubeta. ¿Pasa calor del aire al agua?',
      'no: están en equilibrio térmico', [['sí: el aire calienta el agua', 'A la misma temperatura no pasa calor de uno al otro.'],
        ['sí: el agua calienta el aire', 'A la misma temperatura no pasa calor de uno al otro.'],
        ['no se puede saber', 'Sí se puede: los dos están en equilibrio con el termómetro.']],
      'Los dos están en equilibrio con el termómetro, así que lo están entre ellos: es la ley cero.'],
    ['Primera ley', 1, '¿Qué dice la primera ley de la termodinámica?',
      'la energía se conserva: ΔU = Q − W', [['el calor pasa solo de lo caliente a lo frío', 'Eso dice la segunda ley.'],
        ['no se puede llegar al cero absoluto', 'Eso dice la tercera ley.'],
        ['A y C en equilibrio si lo están con B', 'Eso dice la ley cero.']],
      'La primera ley es la conservación de la energía: ΔU = Q − W.'],
    ['Primera ley', 2, 'En ΔU = Q − W, como en la lección, ¿qué es W?',
      'el trabajo que hace el gas', [['el trabajo que le hacen al gas', 'Ése va con el otro signo; aquí W es el que hace el gas.'],
        ['el calor que sale', 'El calor es Q; W es el trabajo.'],
        ['los watts', 'Aquí W es el trabajo, en joules.']],
      'Q es el calor que entra al gas y W el trabajo que hace el gas, los dos en joules.'],
    ['Procesos', 1, '¿En qué proceso un gas no hace trabajo?',
      'en el isocórico, con el volumen fijo', [['en el isotérmico', 'Con T fija, ΔU = 0, pero sí hay trabajo: Q = W.'],
        ['en el adiabático', 'En el adiabático no hay calor; trabajo, sí: ΔU = −W.'],
        ['en el isobárico', 'Con P fija, W = PΔV, y el volumen sí cambia.']],
      'W = PΔV: si el volumen no cambia, ΔV = 0 y no hay trabajo.'],
    ['Procesos', 1, '¿Cómo se llama un proceso en el que no entra ni sale calor?',
      'adiabático', [['isotérmico', 'Isotérmico es con la temperatura fija.'],
        ['isocórico', 'Isocórico es con el volumen fijo.'],
        ['isobárico', 'Isobárico es con la presión fija.']],
      'Adiabático: Q = 0, así que ΔU = −W.'],
    ['Procesos', 1, 'En un proceso isotérmico, ¿cuánto cambia la energía interna de un gas ideal?',
      'nada: ΔU = 0', [['lo mismo que el calor que recibe', 'Eso pasa con el volumen fijo, en el isocórico.'],
        ['lo mismo que el trabajo', 'Con T fija, el calor que entra se va todo en trabajo; ΔU no cambia.'],
        ['depende del calor que reciba', 'La energía interna sólo cambia si cambia la temperatura.']],
      'La energía interna de un gas ideal sólo cambia con la temperatura: con T fija, ΔU = 0.'],
    ['Procesos', 2, 'Un gas recibe calor en un recipiente rígido. ¿Qué pasa con su energía interna?',
      'sube tanto como el calor que recibe', [['no cambia', 'Sí cambia: el calor que entra se queda en el gas.'],
        ['sube menos, porque hace trabajo', 'Con el volumen fijo no hay trabajo: W = 0.'],
        ['baja', 'Recibe calor: su energía interna sube.']],
      'Con el volumen fijo, W = 0 y ΔU = Q: todo el calor sube su energía interna.'],
    ['Procesos', 2, 'Con la temperatura fija, un gas se expande. ¿Recibe calor?',
      'sí: el que se va en trabajo', [['no: con T fija no hay calor', 'Sin calor es el adiabático; con T fija, Q = W.'],
        ['no: suelta calor', 'Al expandirse hace trabajo, W > 0, y Q = W > 0: recibe.'],
        ['sí, y su temperatura sube', 'Con T fija, la temperatura no cambia.']],
      'Con T fija, ΔU = 0, así que Q = W: recibe justo el calor que gasta en empujar.'],
    ['Procesos', 2, 'Al inflar rápido una llanta, la bomba de bicicleta se calienta. ¿Por qué?',
      'comprimen el aire sin que suelte calor', [['le entra calor de tu mano', 'Tu mano casi no le da calor: el aire se calienta porque lo comprimen.'],
        ['el aire de la llanta está caliente', 'El aire de la llanta está a la temperatura del cuarto.'],
        ['el aire se expande al entrar', 'Al revés: en la bomba, al aire lo comprimen.']],
      'Es casi adiabático: Q ≈ 0 y W < 0, así que ΔU = −W > 0. Sube su energía interna: se calienta.'],
    ['Procesos', 2, 'Un gas se expande sin que entre ni salga calor. ¿Qué le pasa a su temperatura?',
      'baja', [['sube', 'Al empujar sin recibir calor, gasta su energía interna.'],
        ['no cambia', 'Si su energía interna baja, su temperatura también.'],
        ['llega a 0 K', 'Baja, pero al cero absoluto no se llega.']],
      'Es adiabático: Q = 0, así que ΔU = −W < 0. Baja su energía interna: se enfría.'],
    ['Segunda ley', 1, '¿Hacia dónde pasa el calor solo?',
      'de lo caliente a lo frío', [['de lo frío a lo caliente', 'Para eso hay que gastar trabajo, como en un refrigerador.'],
        ['de lo que tiene más energía interna', 'Un iceberg tiene más energía interna que un café, y el calor va del café al hielo.'],
        ['de lo más grande a lo más chico', 'No importa el tamaño: importa la temperatura.']],
      'El calor pasa solo de lo caliente a lo frío, nunca al revés: es la segunda ley.'],
    ['Segunda ley', 1, '¿Puede una máquina térmica convertir en trabajo todo el calor que recibe?',
      'no: siempre tira una parte a lo frío', [['sí, si no tiene fricción', 'Aun sin fricción tira calor: es la segunda ley.'],
        ['sí, la de Carnot', 'Ni la de Carnot: necesitaría una fuente fría a 0 K.'],
        ['sí, si su fuente está muy caliente', 'Por caliente que esté, siempre tira calor a la fuente fría.']],
      'Ninguna máquina térmica llega a 100 %: siempre tira calor a la fuente fría.'],
    ['Segunda ley', 2, '¿Por qué un refrigerador tiene que estar conectado a la luz?',
      'sacar calor de lo frío cuesta trabajo', [['para producir frío de la nada', 'El frío no se produce: se saca calor.'],
        ['para calentar la comida', 'Hace lo contrario: le saca calor.'],
        ['para que el calor entre solo', 'Solo, el calor iría de la cocina al refrigerador.']],
      'El calor pasa solo de lo caliente a lo frío; para sacarlo de lo frío hay que gastar trabajo.'],
    ['Segunda ley', 2, '¿Para qué tienen escape y radiador los motores de los coches?',
      'para tirar el calor que no se vuelve trabajo', [['para hacer más trabajo', 'Lo que sale por ahí es calor que ya no se aprovecha.'],
        ['para llegar a 100 % de eficiencia', 'Ningún motor llega a 100 %: por eso tira calor.'],
        ['para enfriar la gasolina', 'Lo que se enfría es el motor: tira el calor que sobra.']],
      'Ningún motor convierte todo el calor en trabajo: el resto sale por el escape y el radiador.'],
    ['Segunda ley', 2, 'Al frotarte las manos, se calientan. ¿Qué dice eso?',
      'el trabajo sí se vuelve calor todo', [['que la segunda ley no se cumple', 'Sí se cumple: lo imposible es al revés, todo el calor en trabajo.'],
        ['que el calor se vuelve trabajo', 'Es al revés: tu trabajo se vuelve calor.'],
        ['que tus manos tienen calor', 'Tienen energía interna; el calor es la energía que pasa.']],
      'Todo el trabajo se puede volver calor; lo que no se puede es volver todo el calor trabajo.'],
    ['Calor', 2, '¿Qué tiene un café caliente: calor o energía interna?',
      'energía interna', [['calor', 'El calor es la energía que pasa; el café tiene energía interna.'],
        ['calor y trabajo', 'El calor y el trabajo son energía que pasa, no algo que se tiene.'],
        ['temperatura, que es su calor', 'La temperatura no es calor: mide la energía cinética de sus partículas.']],
      'Un cuerpo tiene energía interna; el calor es la energía que pasa por la diferencia de temperatura.'],
    ['Carnot', 2, 'En la eficiencia de Carnot, ¿por qué las temperaturas van en kelvin?',
      'con °C sale una eficiencia que no es', [['da lo mismo', 'No da lo mismo: entre 400 K y 300 K es 25 %; con °C saldría ≈ 79 %.'],
        ['para que salga 100 %', 'Ni la de Carnot llega a 100 %.'],
        ['porque son más exactos', 'No es por exactitud: la fórmula va con los kelvin.']],
      'e = 1 − T<sub>f</sub>/T<sub>c</sub> va en kelvin: entre 127 °C y 27 °C, 1 − 300/400 = 25 %, no ≈ 79 %.'],
    ['Carnot', 3, 'Un inventor dice que su máquina, entre 400 K y 300 K, tiene 30 % de eficiencia. ¿Es posible?',
      'no: la de Carnot es 25 %', [['sí: es menos de 100 %', 'No basta con bajar de 100 %: no puede pasar la de Carnot.'],
        ['sí: la de Carnot es 75 %', 'Te faltó restar de 1: 1 − 300/400 = 25 %.'],
        ['no: ninguna pasa de 20 %', 'Hay máquinas de más de 20 %: el límite lo da la de Carnot.']],
      'e = 1 − 300/400 = 25 %: ninguna máquina entre esas temperaturas pasa de 25 %, y él dice 30 %.'],
    ['Segunda ley', 3, 'Dicha con la entropía, ¿qué dice la segunda ley?',
      'la entropía del universo nunca baja', [['la entropía del universo nunca sube', 'Al revés: puede subir, pero nunca bajar.'],
        ['la entropía siempre vale cero', 'No: la entropía del universo crece.'],
        ['la energía del universo siempre baja', 'La energía se conserva: ésa es la primera ley.']],
      'Con otra palabra, la segunda ley: la entropía del universo nunca baja.'],
    ['Tercera ley', 1, '¿Qué dice la tercera ley de la termodinámica?',
      'no se puede llegar al cero absoluto', [['la energía se conserva', 'Eso dice la primera ley.'],
        ['ninguna máquina llega a 100 %', 'Eso dice la segunda ley.'],
        ['el calor pasa de lo caliente a lo frío', 'Eso dice la segunda ley.']],
      'La tercera ley: ningún cuerpo llega a 0 K, el cero absoluto.']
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

  M.GENERADORES['lt-primera'] = genPrimera;
  M.GENERADORES['lt-trabajo'] = genTrabajo;
  M.GENERADORES['lt-maquinas'] = genMaquinas;
  M.GENERADORES['lt-ideas'] = genIdeas;
  M.leyesTermodinamica = {
    fmt: fmt, repite: repite, huella: huella, cantidades: cantidades, claveTexto: claveTexto, IDEAS: IDEAS, PARES: PARES,
    YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA
  };
})();
