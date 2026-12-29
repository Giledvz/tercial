/*
 * ejercicios-densidad-presion.js — Física, semana 18: «Densidad y presión». Generadores para la práctica
 * sin fin y el reto relámpago.
 *
 * Se carga después de ejercicios-motor.js y ejercicios-fisica.js: usa los ayudantes de M.fisica
 * (armar, azar…). Cuatro generadores, con tres niveles cada uno. Todo sale de la hoja de Gil «Física 11»,
 * hasta el principio de Arquímedes, con g = 10 m/s² y las densidades de la tabla de la lección (alcohol 790,
 * hielo 920, agua 1,000, agua de mar 1,020, aluminio 2,700, acero 7,850, cobre 8,900, plomo 11,300,
 * mercurio 13,600 y oro 19,300 kg/m³). Aquí P es la presión.
 *
 *   fluidos-densidad      ρ = m/V, m = ρV y V = m/ρ.
 *                         1 · la densidad, la masa o el volumen, en g y cm³ o en kg y m³; qué es la
 *                             densidad (la misma para un anillo que para un lingote); de qué es un bloque
 *                         2 · de g/cm³ a kg/m³ y al revés; la masa de unos litros o cm³; el volumen en
 *                             litros; la densidad en kg/m³ con g y cm³
 *                         3 · la masa de un bloque o de una pecera, por sus medidas; de qué material es
 *   fluidos-presion       P = F/A, F = PA, A = F/P; Pascal, F/A = f/a; la presión atmosférica.
 *                         1 · la presión, la fuerza o el área, en N y m²; menos área, más presión; dónde
 *                             hay menos presión atmosférica
 *                         2 · con la masa (F = mg) y el área en cm²; la prensa hidráulica, con la fuerza o
 *                             con un coche; en qué émbolo hay más presión
 *                         3 · un cubo macizo en el piso; una caja por su cara más chica; el área del
 *                             émbolo grande
 *   fluidos-hidrostatica  P_h = ρgh y h = P_h/(ρg).
 *                         1 · en agua, con h en metros; qué cambia la presión (la profundidad, no la forma
 *                             ni la cantidad); por qué agujero sale más rápido el agua
 *                         2 · en el mar, en alcohol o en mercurio; con h en cm; la profundidad; qué líquido
 *                             da una recta de tal pendiente
 *                         3 · cuánta más presión hay más abajo; qué profundidad de agua aprieta como tanto
 *                             mercurio; la fuerza sobre un tapón o una escotilla; un buzo en el mar
 *   fluidos-arquimedes    E = ρgV; flota o se hunde; si flota, E = peso; el dinamómetro marca peso − empuje.
 *                         1 · el empuje, con V en m³; flota o se hunde; el empuje de lo que flota; qué
 *                             cambia el empuje
 *                         2 · el empuje con V en L, mL o cm³; lo que marca el dinamómetro; el empuje a
 *                             partir de dos lecturas
 *                         3 · de qué material es, por sus dos lecturas; el volumen, por el empuje; el agua
 *                             que desaloja lo que flota; lo que marca con un bloque de metal
 *
 * Números para hacer de cabeza: cada número del enunciado y de la respuesta tiene a lo más tres cifras
 * significativas (la presión del nivel del mar, 101,300 Pa, es la única excepción). Masas de 10 g a 3,000
 * kg; volúmenes de 10 cm³ a 3 m³; áreas de 1 cm² a 5 m²; profundidades de 10 cm a 200 m. Cada opción falsa
 * es un error real, con su explicación: la fracción volteada, multiplicar en vez de dividir, los cm² entre
 * 100 y no entre 10,000, los cm³ entre 1,000 y no entre 1,000,000, olvidar g, la densidad del cuerpo en el
 * empuje, sumar el empuje, la prensa al revés, la misma fuerza en los dos émbolos… Si un error no da un
 * número limpio, no se ofrece.
 * Lo que la lección ya resuelve no sale aquí, ni los problemas de la hoja: ver YA_RESUELTOS.
 * M.fluidos queda expuesto para las pruebas.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var azar = F.azar;
  var NB = ' ';
  var MENOS = F.MENOS;
  var G = 10;

  /* ---------- Números y textos ---------- */
  function r12(x) { return x === 0 ? 0 : Number(x.toPrecision(12)); }
  // Punto decimal, coma de miles, signo menos tipográfico.
  function fmt(x) {
    var r = r12(x);
    if (r === 0) r = 0;
    var s = Math.abs(r).toFixed(9).replace(/\.?0+$/, '');
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (r < 0 ? MENOS : '') + p.join('.');
  }
  function cifras(x) { return Math.abs(r12(x)).toExponential(10).split('e')[0].replace('.', '').replace(/0+$/, '').length; }
  function exacto(x, dec) {
    var k = Math.pow(10, dec);
    return isFinite(x) && Math.abs(x * k - Math.round(x * k)) < 1e-6 * Math.max(1, Math.abs(x * k));
  }
  function con(x, u) { return fmt(x) + NB + u; }
  // Un número limpio: positivo, con a lo más tres cifras y seis decimales.
  function limpio(x) { return isFinite(x) && x > 0 && cifras(x) <= 3 && exacto(x, 6); }
  function si(x, falsa) { return limpio(x) ? falsa : null; }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function b(s) { return '<b>' + s + '</b>'; }
  var PH = 'P<sub>h</sub>';
  var RHO = 'ρ';
  function rhoEs(d, u) { return '(' + RHO + ' = ' + con(d, u || 'kg/m³') + ')'; }

  // Las conversiones con un paréntesis, como en Conversiones: la unidad que se cancela va tachada y, si
  // es un área o un volumen, el paréntesis va al cuadrado o al cubo.
  function tacha(u) { return '<span class="conv-u conv-u--tachada">' + u + '</span>'; }
  function par(n, d, e) {
    return '<span class="conv-pot"><span class="conv-par">(</span>' + fr(n, d) + '<span class="conv-par">)</span>' +
      (e ? '<span class="conv-exp">' + e + '</span>' : '') + '</span>';
  }
  // En el reto (nivel 2) los pasos van cortos, sin paréntesis.
  function cm2aM2(a, corto) {
    if (corto) return con(a, 'cm²') + ' = ' + con(a / 1e4, 'm²');
    return fmt(a) + NB + tacha('cm') + '² ' + par('1' + NB + 'm', '100' + NB + tacha('cm'), 2) + ' = ' + con(a / 1e4, 'm²');
  }
  function cm3aM3(v, corto) {
    if (corto) return con(v, 'cm³') + ' = ' + con(v / 1e6, 'm³');
    return fmt(v) + NB + tacha('cm') + '³ ' + par('1' + NB + 'm', '100' + NB + tacha('cm'), 3) + ' = ' + con(v / 1e6, 'm³');
  }
  function mLaM3(v, corto) {
    if (corto) return con(v, 'mL') + ' = ' + con(v / 1e6, 'm³');
    return fmt(v) + NB + tacha('mL') + ' ' + par('1' + NB + 'm³', '1,000,000' + NB + tacha('mL')) + ' = ' + con(v / 1e6, 'm³');
  }
  function LaM3(v, corto) {
    if (corto) return con(v, 'L') + ' = ' + con(v / 1000, 'm³');
    return fmt(v) + NB + tacha('L') + ' ' + par('1' + NB + 'm³', '1,000' + NB + tacha('L')) + ' = ' + con(v / 1000, 'm³');
  }
  function cmaM(c, corto) {
    if (corto) return con(c, 'cm') + ' = ' + con(c / 100, 'm');
    return fmt(c) + NB + tacha('cm') + ' ' + par('1' + NB + 'm', '100' + NB + tacha('cm')) + ' = ' + con(c / 100, 'm');
  }
  function gaKg(m, corto) {
    if (corto) return con(m, 'g') + ' = ' + con(m / 1000, 'kg');
    return fmt(m) + NB + tacha('g') + ' ' + par('1' + NB + 'kg', '1,000' + NB + tacha('g')) + ' = ' + con(m / 1000, 'kg');
  }
  // Un volumen en m³ a partir de cm³, mL o L.
  function aM3(v, u, corto) { return u === 'cm³' ? cm3aM3(v, corto) : u === 'mL' ? mLaM3(v, corto) : LaM3(v, corto); }
  var EN_M3 = { 'cm³': 1e-6, mL: 1e-6, L: 1e-3 };

  /* ---------- Las sustancias de la tabla ---------- */
  var SUST = {
    alcohol: { n: 'alcohol', d: 790 },
    hielo: { n: 'hielo', d: 920 },
    agua: { n: 'agua', d: 1000 },
    mar: { n: 'agua de mar', d: 1020 },
    aluminio: { n: 'aluminio', d: 2700 },
    acero: { n: 'acero', d: 7850 },
    cobre: { n: 'cobre', d: 8900 },
    plomo: { n: 'plomo', d: 11300 },
    mercurio: { n: 'mercurio', d: 13600 },
    oro: { n: 'oro', d: 19300 }
  };
  var SOLIDOS = ['hielo', 'aluminio', 'acero', 'cobre', 'plomo', 'oro'];
  var METALES = ['aluminio', 'acero', 'cobre', 'plomo', 'oro'];
  var LIQUIDOS = ['alcohol', 'agua', 'mar', 'mercurio'];
  // Cosas de cada material, para que los enunciados no se parezcan.
  var COSAS = {
    hielo: ['un bloque de hielo', 'un trozo de hielo', 'un cubo de hielo'],
    aluminio: ['un bloque de aluminio', 'una pieza de aluminio', 'un cilindro de aluminio', 'una barra de aluminio'],
    acero: ['una pieza de acero', 'un bloque de acero', 'una pesa de acero', 'un cilindro de acero'],
    cobre: ['una pieza de cobre', 'un bloque de cobre', 'un lingote de cobre', 'un cilindro de cobre'],
    plomo: ['una pesa de plomo', 'un bloque de plomo', 'un lingote de plomo', 'una pieza de plomo'],
    oro: ['un lingote de oro', 'una pieza de oro', 'un bloque de oro', 'una pepita de oro']
  };
  // Cosas sin material, para preguntar de qué son o su densidad.
  var SIN_MATERIAL = ['un bloque', 'una pieza', 'un cilindro', 'un lingote', 'una pesa', 'una barra', 'un cubo macizo'];
  function cosa(k) { return azar(COSAS[k]); }
  function nombreLiq(k) { return SUST[k].n; }

  /* ---------- Lo que ya está resuelto en la lección no sale aquí ----------
     Huella de un ejercicio: las cantidades con unidad de su enunciado y de su respuesta, ordenadas y
     unidas con «|»: «F:3e2|A:15e-4|A:6e-2|m:12e2». Las clases son d densidad en kg/m³ (los g/cm³ y g/mL
     pasan a kg/m³), m masa en kg (los g pasan a kg), V volumen en m³ (los cm³, mL y L pasan a m³), A área
     en m² (los cm² pasan a m²), F fuerza en N (peso, empuje y lo que marca un dinamómetro), P presión en Pa,
     a presión en atm y L longitud en m (lados, profundidades y alturas; los cm pasan a m). Cada número se
     escribe con un entero sin ceros al final y su exponente de 10: 2.7 g/cm³ → «d:27e2»; 600 cm² →
     «A:6e-2»; 20 L → «V:2e-2»; 13.7 N → «F:137e-1»; 30,000 Pa → «P:3e4». No cuentan los números sin
     unidad, ni g = 10 m/s², ni las pendientes en Pa/m. Una entrada junta todo lo que se dice de un mismo
     problema, con sus respuestas (y los «así no» de la lección); puede traer de más (lo que dice la escena,
     por ejemplo), nunca de menos. Un ejercicio de aquí la repite si todas
     sus cantidades (datos y respuesta) están en ella, o si sus datos (dos o más, de dos clases distintas)
     están en ella aunque pregunte otra cosa. Una pregunta sin cantidades se compara por su texto:
     «texto:<enunciado en minúsculas, sin etiquetas>». M.fluidos.huella('<enunciado>', '<respuesta>') la
     arma; para la lección lo hace scratch/semana-18/dp-huellas.mjs. */
  var YA_RESUELTOS = [
    // Idea central y Arquímedes: un balón de 400 g flota: pesa 4 N, recibe 4 N y desaloja 0.4 L.
    'F:4e0|F:4e0|V:4e-4|m:4e-1',
    // La escena de la presión hidrostática y la regla: un tanque de agua de 6 m; a 1, 2, 3, 4 y 5 m, de
    // 10,000 a 50,000 Pa; a 0 m, 0 Pa.
    'L:0e0|L:1e0|L:2e0|L:3e0|L:4e0|L:5e0|L:6e0|P:0e0|P:1e4|P:2e4|P:3e4|P:4e4|P:5e4|d:1e3',
    // La escena de Arquímedes (y el «Cuidado»): un cubo de aluminio de 10 cm, 1,000 cm³ = 0.001 m³ = 1 L,
    // 2,700 kg/m³, 27 N; en 2 L de agua; a la mitad, 500 cm³, 5 N y 22 N, el agua en 2.5 L; sumergido,
    // 10 N y 17 N, el agua en 3 L. Así no: E = 2,700 × 10 × 0.001 = 27 N.
    'F:1e1|F:1e1|F:17e0|F:22e0|F:27e0|F:27e0|F:5e0|L:1e-1|V:1e-3|V:1e-3|V:1e-3|V:25e-4|V:2e-3|V:3e-3|V:5e-4|d:1e3|d:27e2|m:27e-1',
    // La densidad con números: 270 g en 100 cm³, 2.7 g/cm³, aluminio; y 2.7 g/cm³ = 2,700 kg/m³.
    'V:1e-4|d:27e2|d:27e2|d:27e2|m:27e-2',
    // 1 g/cm³ = 1 g/mL = 1,000 kg/m³; un mL de agua tiene 1 g, y un litro, 1 kg.
    'V:1e-3|V:1e-6|d:1e3|d:1e3|d:1e3|m:1e-3|m:1e0',
    // El mercurio, 13,600 kg/m³ = 13.6 g/cm³; el acero, 7.85 g/cm³ = 7,850 kg/m³ (así no: 7.85 kg/m³).
    'd:136e2|d:136e2', 'd:785e-2|d:785e1|d:785e1',
    // Los volúmenes: 1 m³ = 1,000 L; 1 L = 1,000 cm³ = 1,000 mL; un garrafón de 20 L, 0.02 m³ y 20 kg.
    'V:1e0|V:1e0', 'V:1e-3|V:1e-3|V:1e-3', 'V:2e-2|V:2e-2|d:1e3|m:2e1',
    // De cm² a m²: 1 m² = 10,000 cm²; 200 cm² = 0.02 m²; 40 cm² = 0.004 m² (así no: 0.4 m²).
    'A:1e0|A:1e0', 'A:2e-2|A:2e-2', 'A:4e-1|A:4e-3|A:4e-3',
    // El ladrillo de 2 kg, de 20 cm × 10 cm × 5 cm: 20 N; acostado, 200 cm² = 0.02 m² y 1,000 Pa;
    // parado, 50 cm² = 0.005 m² y 4,000 Pa.
    'A:2e-2|A:2e-2|A:5e-3|A:5e-3|F:2e1|L:1e-1|L:2e-1|L:5e-2|P:1e3|P:4e3|m:2e0',
    // La presión atmosférica: 1 atm ≈ 101,300 Pa; a 1,500 m, 0.83 atm; en la Ciudad de México, a
    // 2,240 m, 0.76 atm.
    'P:1013e2|a:1e0', 'L:15e2|a:83e-2', 'L:224e1|a:76e-2',
    // La prensa de la figura: 50 N en 10 cm², 200 N en 40 cm², 50,000 Pa.
    'A:1e-3|A:4e-3|F:2e2|F:5e1|P:5e4',
    // Con agua, a 10 m, 100,000 Pa (la presa y el lago); a 80 cm, 8,000 Pa (así no: 800,000 Pa).
    'L:1e1|L:1e1|P:1e5|P:1e5|d:1e3', 'L:8e-1|P:8e3|P:8e5|d:1e3',
    // Flota o se hunde: el hielo, 920 kg/m³, en el agua; el plomo, 11,300 kg/m³, en el mercurio, 13,600.
    'd:1e3|d:92e1', 'd:113e2|d:136e2',
    // Ejemplo 1: una camioneta de 1,500 kg, émbolos de 600 cm² y 15 cm²: F = 15,000 N, f = 375 N, 250,000 Pa.
    'A:15e-4|A:6e-2|F:15e3|F:375e0|P:25e4|m:15e2',
    // Ejemplo 2: una barra de acero de 2 cm × 4 cm × 25 cm en agua: 200 cm³ = 0.0002 m³, 1.57 kg,
    // 15.7 N, E = 2 N, marca 13.7 N; desaloja 200 cm³ de agua, 200 g.
    'F:137e-1|F:157e-1|F:2e0|F:2e0|L:25e-2|L:2e-2|L:4e-2|V:2e-4|V:2e-4|V:2e-4|d:1e3|d:785e1|m:157e-2|m:2e-1'
  ];
  // La hoja de Gil «Física 11» (examenes-pdf/fisica-11.html): sus problemas, con sus respuestas. Tampoco
  // salen aquí: es la hoja que el grupo resuelve a mano.
  var DE_LA_HOJA = [
    // La madera: 1,200 g en 255,319 cm³ (0.0047 g/cm³).
    'V:255319e-6|d:47e-1|m:12e-1',
    // El plomo: 1,500 kg en 0.13274 m³, 11,300 kg/m³.
    'V:13274e-5|d:113e2|m:15e2',
    // 1,000 kg de alcohol, de 790 kg/m³: 1.27 m³.
    'V:127e-2|V:12658e-4|d:79e1|m:1e3',
    // 15 m³ de mercurio, de 13,600 kg/m³: 204,000 kg, que pesan 2,040,000 N (1,999,200 N con 9.8).
    'F:19992e2|F:204e4|V:15e0|d:136e2|m:204e3',
    // 420 Pa en 0.3 m²: 126 N. 100 N en 0.02 m²: 5,000 Pa.
    'A:3e-1|F:126e0|P:42e1', 'A:2e-2|F:1e2|P:5e3',
    // Las prensas: 20 cm² y 8 cm², 150 N → 375 N; 10 cm² y 150 cm², 10,500 N → 700 N.
    'A:2e-3|A:8e-4|F:15e1|F:375e0', 'A:15e-3|A:1e-3|F:105e2|F:7e2',
    // La alberca de 5 m: 50,000 Pa (49,000 Pa con 9.8).
    'L:5e0|P:49e3|P:5e4|d:1e3',
    // El submarino a 8,000,000 Pa en agua de mar de 1,020 kg/m³.
    'P:8e6|d:102e1',
    // El buzo a 399,840 Pa en agua de mar: 40 m con 9.8 (39.2 m con 10).
    'L:392e-1|L:4e1|P:39984e1|d:102e1',
    // El cubo de acero de 20 cm en agua: 0.008 m³, 80 N (78.4 N con 9.8).
    'F:784e-1|F:8e1|L:2e-1|V:8e-3|d:1e3|d:785e1'
  ];
  // La tarea del cuaderno (examenes-pdf/tarea-densidad-presion.html): 152 huellas, de sus 152 ejercicios
  // (scratch/tareas/cuaderno/densidad-presion/excluir-practica.json), armadas igual que las de arriba.
  var EN_LA_TAREA = [
    'A:12e-2|F:18e1|P:15e2', 'A:12e-3|A:12e-4|F:9e1|F:9e2', 'A:12e-3|A:5e-4|F:12e2|F:5e1',
    'A:12e-4|A:3e-4|F:15e1|F:6e2', 'A:14e-2|P:25e1|P:25e2|m:35e0', 'A:15e-3|A:4e-4|F:3e3|F:8e1',
    'A:15e-3|P:3e4|m:45e0', 'A:16e-3|A:2e-4|F:25e1|F:2e4', 'A:16e-3|F:64e1|P:4e4',
    'A:1e-1|A:1e-4|P:1e5|P:6e6|m:4e3|m:6e1', 'A:1e-2|A:25e-5|F:3e3|F:75e0', 'A:1e-3|A:6e-2|F:15e1|F:9e3',
    'A:24e-3|A:6e-4|F:36e2|F:9e1', 'A:25e-1|A:25e-3|A:25e-3', 'A:25e-2|A:25e-2|A:25e-2|L:1e0',
    'A:25e-2|A:25e-2|A:4e-1|P:125e1|P:2e3|m:5e1', 'A:25e-2|F:1e3|P:4e3', 'A:25e-2|P:2e4|m:5e2',
    'A:25e-4|A:8e-2|F:75e1|m:24e2', 'A:2e-2|A:3e-4|F:4e3|F:6e1', 'A:2e-4|A:3e-2|F:3e1|F:45e2',
    'A:2e-4|P:275e4|m:55e0', 'A:2e-5|P:125e3|m:25e-2', 'A:36e-3|P:25e2|m:9e0', 'A:3e-1|F:75e1|P:25e2',
    'A:3e-2|A:3e-2|A:3e-2|L:1e0', 'A:3e-2|A:5e-4|F:1e2|m:6e2', 'A:3e-2|A:6e-4|F:15e1|m:75e1',
    'A:3e-2|A:6e-4|F:225e1|F:45e0|F:9e-1', 'A:3e-2|F:9e1|P:3e3', 'A:3e-4|A:45e-3|F:15e1|F:225e2',
    'A:45e-4|A:45e-4|A:45e-4|L:1e0', 'A:4e-2|A:5e-4|F:1e2|m:8e2', 'A:4e-2|A:5e-4|F:24e2|F:3e1',
    'A:4e-2|F:48e1|P:12e3', 'A:4e-4|F:1e2|P:25e4', 'A:5e-2|A:8e-4|F:1e2|F:625e1', 'A:5e-5|F:12e0|P:24e4',
    'A:6e-2|F:15e2|P:25e3', 'A:6e-2|F:45e1|P:27e0|P:75e2', 'A:6e-2|F:72e0|P:12e2', 'A:6e-2|P:25e4|m:15e2',
    'A:6e-4|F:3e1|P:5e4', 'A:8e-3|F:24e2|P:3e5', 'A:8e-4|A:8e-4|A:8e-4|L:1e0', 'F:11e3|V:11e-1|m:11e2',
    'F:12e1|V:12e-3|d:1e3', 'F:132e-1|F:15e0|F:18e-1|V:18e-5', 'F:15e1|V:15e-3|d:1e3', 'F:16e-1|V:16e-5|d:1e3',
    'F:175e-1|V:25e-5|m:2e0', 'F:24e-1|V:24e-5|d:1e3', 'F:255e0|V:25e-3|d:102e1', 'F:316e0|V:4e-2|d:79e1',
    'F:34e0|V:2e-3', 'F:408e-2|V:3e-5|d:136e2', 'F:408e1|V:4e-1|d:102e1', 'F:549e-2|F:579e-2|V:3e-5|d:193e2',
    'F:553e-2|V:7e-4|d:79e1', 'F:65e1|m:65e0', 'F:6e2|V:6e-2|d:1e3', 'F:711e-2|V:9e-4|d:79e1',
    'F:714e-1|V:7e-3|d:102e1', 'F:791e-1|F:7e0|V:7e-4', 'F:7e-1|V:7e-5|d:1e3', 'F:7e1|V:7e-3|d:1e3',
    'F:9e0|V:9e-4|d:1e3', 'L:13e-1|P:13e3|d:1e3', 'L:15e-1', 'L:15e-2|P:204e2|d:136e2', 'L:15e1|L:3e2|P:306e4',
    'L:1e-1|L:25e-2|L:6e-2|P:12e2|P:5e3|m:3e0', 'L:1e0|V:15e-4|V:15e-4|V:15e-4', 'L:1e0|V:8e-5|V:8e-5|V:8e-5',
    'L:1e0|d:103e1|d:103e1|d:103e1|m:1e0', 'L:1e0|d:126e1|d:126e1|d:126e1|m:1e0', 'L:1e0|d:25e2|d:25e2|d:25e2|m:1e0',
    'L:1e0|d:35e2|d:35e2|d:35e2|m:1e0', 'L:1e0|d:45e2|d:45e2|d:45e2|m:1e0', 'L:1e0|d:68e1|d:68e1|d:68e1|m:1e0',
    'L:1e0|d:6e2|d:6e2|d:6e2|m:1e0', 'L:1e0|d:86e1|d:86e1|d:86e1|m:1e0', 'L:1e1|L:3e1|P:204e3', 'L:1e2|L:3e2',
    'L:266e1', 'L:27e0|P:27e4|d:1e3', 'L:32e-1|P:32e3|d:1e3', 'L:35e-2|P:476e2|d:136e2', 'L:36e-1|P:36e3|d:1e3',
    'L:3e-1|P:306e1|d:102e1', 'L:42e-1|P:42e3|d:1e3', 'L:4e0', 'L:55e-2|P:55e2|P:55e4', 'L:55e0|P:561e3|d:102e1',
    'L:5e-1|L:5e-1', 'L:5e-1|P:51e2|d:102e1', 'L:65e-2|P:65e2|d:1e3', 'L:7e-1|P:553e1|d:79e1',
    'L:7e-1|P:952e2|d:136e2', 'L:85e-2|P:85e2|d:1e3', 'L:85e0|P:425e3|P:85e4', 'L:8e-1|P:632e1|d:79e1',
    'L:95e-2|P:95e2|d:1e3', 'L:9e-1|P:918e1|d:102e1', 'L:9e1|P:918e3|d:102e1', 'P:135e3|P:45e3',
    'V:115e-6|V:125e-6|m:115e-3', 'V:12e-5|d:79e1|m:948e-4', 'V:15e-2|d:92e1|m:138e0', 'V:15e-4|d:1e3|m:15e-1',
    'V:15e-6|d:136e2|m:204e-3', 'V:15e-6|d:27e2|m:405e-4', 'V:15e-6|d:92e1|m:138e-4',
    'V:1e0|V:35e-2|V:35e-2|V:35e-2', 'V:1e0|V:45e-2|V:45e-2|V:45e-2', 'V:1e0|V:4e-3|V:4e-3|V:4e-3',
    'V:1e0|V:75e-5|V:75e-5|V:75e-5', 'V:25e-1|d:13e2|m:325e1', 'V:25e-4|d:102e1|m:255e-2', 'V:2e-1|d:6e2|m:12e1',
    'V:3e-5|d:89e2|m:267e-3', 'V:3e-5|m:3e-2', 'V:3e-6|d:113e2|m:339e-4', 'V:3e-7|d:193e2|m:579e-5',
    'V:4e-2|d:24e2|m:96e0', 'V:4e-5|d:9e2|m:36e-3', 'V:4e-6|d:105e2|d:105e2|m:42e-3', 'V:4e-6|d:27e2|m:108e-4',
    'V:4e-6|d:785e1|m:314e-4', 'V:65e-2|m:65e1', 'V:6e-2|d:785e1|m:471e0', 'V:6e-5|d:25e2|m:15e-2',
    'V:6e-6|d:89e2|m:534e-4', 'V:75e-2|m:75e1', 'V:7e-4|d:136e2|m:952e-2', 'V:7e-5|d:12e2|m:84e-3',
    'V:7e-5|d:79e1|m:553e-4', 'd:214e-1|d:214e2|d:214e2', 'd:24e1', 'd:25e2', 'm:3e2|m:5e-3',
    'texto:cierras una botella de plástico vacía en una montaña y la bajas a la playa. ¿qué le pasa?',
    'texto:con el mismo martillazo, ¿cuál entra más fácil en la madera: un clavo con punta o uno chato?',
    'texto:graficas la presión contra la profundidad en agua y en alcohol. ¿cuál de las dos rectas sube más rápido?',
    'texto:sobre una caja pones otra igual. ¿qué le pasa a la presión sobre el piso?',
    'texto:un cubito de hielo, en un vaso de alcohol.', 'texto:un cubo de oro, en mercurio.',
    'texto:un tinaco en la azotea surte las llaves de una casa de dos pisos. ¿en qué piso sale el agua con más presión?',
    'texto:un tractor de llantas anchas no se atasca en el lodo, y un coche sí. ¿por qué?',
    'texto:una pesa de acero, en mercurio.', 'texto:«una canica de vidrio se hunde en el agua porque pesa mucho.»',
    'texto:¿por qué se te tapan los oídos cuando un avión baja para aterrizar?'
  ];

  function clave(x) {
    var s = Math.abs(r12(x)).toExponential(10).split('e');
    var dig = s[0].replace('.', '').replace(/0+$/, '') || '0';
    return dig + 'e' + (Number(s[1]) - (dig.length - 1));
  }
  function plano(html) {
    return String(html || '').replace(/<svg[\s\S]*?<\/svg>/g, ' ')
      .replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<\/?sub>/g, '').replace(/<[^>]+>/g, ' ')
      .replace(/[  ]/g, ' ').replace(/−/g, '-').replace(/\s+/g, ' ');
  }
  var UNIDADES = {
    'kg/m³': ['d', 1], 'g/cm³': ['d', 1000], 'g/mL': ['d', 1000],
    'm³': ['V', 1], 'cm³': ['V', 1e-6], mL: ['V', 1e-6], L: ['V', 1e-3],
    'm²': ['A', 1], 'cm²': ['A', 1e-4],
    kg: ['m', 1], g: ['m', 1e-3],
    N: ['F', 1], Pa: ['P', 1], atm: ['a', 1],
    m: ['L', 1], cm: ['L', 0.01], metros: ['L', 1]
  };
  var RE = /(?<![\d.,^])(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?) ?(kg\/m³|g\/cm³|g\/mL|cm³|cm²|m³|m²|mL|kg|cm|Pa|atm|metros|N|L|g|m)(?![\wÀ-ɏ·\/²³^])/g;
  // Las cantidades con unidad de un texto: ['d:27e2', 'V:1e-3', …]. Los pasos nunca entran aquí, sólo el
  // enunciado y la respuesta.
  function cantidades(html) {
    var t = plano(html), out = [], m;
    RE.lastIndex = 0;
    while ((m = RE.exec(t))) {
      var d = UNIDADES[m[2]];
      out.push(d[0] + ':' + clave(r12(Number(m[1].replace(/,/g, '')) * d[1])));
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
  // De cabeza: cada número del enunciado y de la respuesta, con a lo más tres cifras significativas. La
  // presión al nivel del mar, 101,300 Pa, es un dato de memoria: no cuenta.
  function deCabeza(q) {
    var t = plano(q.en + ' ' + q.ok).replace(/\^-?\d+/g, ' ').replace(/101,300/g, ' ');
    var nums = t.match(/\d[\d,]*(?:\.\d+)?/g) || [];
    return nums.every(function (n) {
      var s = n.replace(/,/g, '').replace('.', '').replace(/^0+/, '').replace(/0+$/, '');
      return s.length <= 3;
    });
  }
  function intenta(fn, tema) {
    var p = null, respaldo = null;
    for (var i = 0; i < 2000; i++) {
      var q = fn();
      if (!q || !deCabeza(q) || !suficientes(q)) continue;
      if (!repite(q)) { p = q; break; }
      respaldo = respaldo || q;
    }
    return arma(p || respaldo, tema);
  }
  function nivelValido(n) { return n === 2 || n === 3 ? n : 1; }
  // Los errores de potencia de 10: diez veces más o diez veces menos.
  function deslices(x, u, bien) {
    return [
      si(x * 10, { h: con(x * 10, u), err: 'Revisa la cuenta: ' + bien + '.' }),
      si(x / 10, { h: con(x / 10, u), err: 'Revisa la cuenta: ' + bien + '.' })
    ];
  }
  // Una pregunta de opciones de texto: la correcta y sus falsas, cada una con su explicación.
  function deTexto(en, ok, falsas, pasos, datos) {
    return { en: en, ok: ok, falsas: falsas.map(function (f) { return { h: f[0], err: f[1] }; }), pasos: pasos, datos: datos };
  }

  /* ==================================================================
     fluidos-densidad · ρ = m/V
     ================================================================== */
  var V_CM3 = [10, 20, 25, 40, 50, 80, 100, 150, 200, 250, 300, 400, 500];
  var V_M3 = [0.002, 0.004, 0.005, 0.01, 0.02, 0.03, 0.05, 0.1, 0.2, 0.3, 0.5, 2];
  // Nivel 1: ρ = m/V, en g y cm³ (g/mL con líquidos) o en kg y m³. No se dice el material.
  function deDensidad() {
    var k = azar(SOLIDOS.concat(LIQUIDOS)), s = SUST[k], liq = LIQUIDOS.indexOf(k) >= 0;
    var enG = Math.random() < 0.6;
    var V = enG ? azar(V_CM3) : azar(V_M3);
    var d = enG ? s.d / 1000 : s.d, m = r12(d * V);
    var uV = enG ? (liq ? 'mL' : 'cm³') : 'm³', uM = enG ? 'g' : 'kg', uD = enG ? (liq ? 'g/mL' : 'g/cm³') : 'kg/m³';
    if (!limpio(m) || m > 3000) return null;
    var en = liq
      ? cap(con(V, uV)) + ' de un líquido tienen una masa de ' + con(m, uM) + '. ¿Cuál es su densidad?'
      : cap(azar(SIN_MATERIAL)) + ' tiene una masa de ' + con(m, uM) + ' y ocupa ' + con(V, uV) + '. ¿Cuál es su densidad?';
    var bien = RHO + ' = ' + fmt(m) + ' ÷ ' + fmt(V) + ' = ' + con(d, uD);
    var falsas = [
      si(V / m, { h: con(V / m, uD), err: 'Volteaste la fracción: ' + RHO + ' = m/V, la masa entre el volumen.' }),
      si(m * V, { h: con(m * V, uD), err: 'La masa se divide entre el volumen, no se multiplica: ' + bien + '.' }),
      enG ? si(d * 1000, { h: con(d * 1000, uD), err: 'Con ' + uM + ' y ' + uV + ' ya sale en ' + uD + ': el × 1,000 es para pasar a kg/m³.' })
        : si(d / 1000, { h: con(d / 1000, uD), err: 'Con kg y m³ ya sale en kg/m³: el ÷ 1,000 es para pasar a g/cm³.' })
    ].concat(deslices(d, uD, bien));
    return {
      en: en, ok: con(d, uD), falsas: falsas,
      pasos: [RHO + ' = ' + fr('m', 'V') + ' = ' + fr(fmt(m), fmt(V)) + ' = ' + b(con(d, uD)) + '. Es ' + s.n + '.'],
      datos: { tipo: 'rho', m: enG ? m / 1000 : m, V: enG ? V * 1e-6 : V, u: uD }
    };
  }
  // Nivel 1: m = ρV, con su densidad en el enunciado.
  function deMasa() {
    var k = azar(SOLIDOS.concat(LIQUIDOS)), s = SUST[k], liq = LIQUIDOS.indexOf(k) >= 0;
    var enG = Math.random() < 0.5;
    var V = enG ? azar(V_CM3) : azar(V_M3);
    var d = enG ? s.d / 1000 : s.d, m = r12(d * V);
    var uV = enG ? (liq ? 'mL' : 'cm³') : 'm³', uM = enG ? 'g' : 'kg', uD = enG ? (liq ? 'g/mL' : 'g/cm³') : 'kg/m³';
    if (!limpio(m) || m > 3000) return null;
    var quien = liq ? con(V, uV) + ' de ' + s.n : cosa(k) + ' de ' + con(V, uV);
    var en = cap(quien) + ' ' + rhoEs(d, uD) + (liq ? '. ¿Qué masa tienen?' : '. ¿Qué masa tiene?');
    var bien = 'm = ' + fmt(d) + ' × ' + fmt(V) + ' = ' + con(m, uM);
    var otra = enG ? 'kg' : 'g';
    var falsas = [
      si(d / V, { h: con(d / V, uM), err: 'De ' + RHO + ' = m/V, la masa es m = ' + RHO + 'V: se multiplica.' }),
      si(V / d, { h: con(V / d, uM), err: 'Ése sería el volumen de una masa; la masa es m = ' + RHO + 'V.' }),
      { h: con(m, otra), err: 'Con ' + uD + ' y ' + uV + ', la masa sale en ' + uM + ', no en ' + otra + '.' }
    ].concat(deslices(m, uM, bien));
    return {
      en: en, ok: con(m, uM), falsas: falsas,
      pasos: ['m = ' + RHO + 'V = ' + fmt(d) + ' × ' + fmt(V) + ' = ' + b(con(m, uM)) + '.'],
      datos: { tipo: 'm', d: d * (enG ? 1000 : 1), V: V * (enG ? 1e-6 : 1), u: uM }
    };
  }
  // Nivel 1: V = m/ρ.
  function deVolumen() {
    var k = azar(SOLIDOS), s = SUST[k];
    var enG = Math.random() < 0.6;
    var V = enG ? azar(V_CM3) : azar(V_M3);
    var d = enG ? s.d / 1000 : s.d, m = r12(d * V);
    var uV = enG ? 'cm³' : 'm³', uM = enG ? 'g' : 'kg', uD = enG ? 'g/cm³' : 'kg/m³';
    if (!limpio(m) || m > 3000) return null;
    var en = cap(cosa(k)) + ' ' + rhoEs(d, uD) + ' tiene una masa de ' + con(m, uM) + '. ¿Qué volumen ocupa?';
    var bien = 'V = ' + fmt(m) + ' ÷ ' + fmt(d) + ' = ' + con(V, uV);
    var falsas = [
      si(m * d, { h: con(m * d, uV), err: 'Se divide: V = m/' + RHO + ', la masa entre la densidad.' }),
      si(d / m, { h: con(d / m, uV), err: 'Volteaste la fracción: V = m/' + RHO + '.' }),
      { h: con(V, enG ? 'm³' : 'cm³'), err: 'Con ' + uM + ' y ' + uD + ', el volumen sale en ' + uV + '.' }
    ].concat(deslices(V, uV, bien));
    return {
      en: en, ok: con(V, uV), falsas: falsas,
      pasos: ['V = ' + fr('m', RHO) + ' = ' + fr(fmt(m), fmt(d)) + ' = ' + b(con(V, uV)) + '.'],
      datos: { tipo: 'V', m: m * (enG ? 1e-3 : 1), d: d * (enG ? 1000 : 1), u: uV }
    };
  }
  // Nivel 1: qué es la densidad.
  var PAREJAS = [
    ['un anillo de oro', 'un lingote de oro'], ['una moneda de cobre', 'un cable de cobre'],
    ['una lata de aluminio', 'una escalera de aluminio'], ['un perdigón de plomo', 'una pesa de plomo'],
    ['una gota de agua', 'una alberca llena de agua'], ['un cubito de hielo', 'un iceberg'],
    ['un tornillo de acero', 'un puente de acero']
  ];
  var MITADES = ['un lingote de oro', 'una barra de aluminio', 'un bloque de hielo', 'un tubo de cobre', 'una pesa de plomo'];
  function deConcepto() {
    var tipo = azar(['pareja', 'pareja', 'mitad', 'litro', 'kilo']);
    if (tipo === 'pareja') {
      var p = azar(PAREJAS), chico = p[0], grande = p[1];
      return deTexto('¿Qué tiene más densidad: ' + chico + ' o ' + grande + '?', 'Los dos, la misma', [
        [cap(grande), 'Tiene más masa, pero también más volumen: la densidad es de la sustancia, no del tamaño.'],
        [cap(chico), 'La densidad no cambia con el tamaño: los dos son de la misma sustancia.'],
        ['No se puede saber sin pesarlos', 'Sí se puede: son de la misma sustancia, así que tienen la misma densidad.']
      ], ['Son de la misma sustancia: tienen ' + b('la misma densidad') + ', aunque uno tenga mucha más masa.'], { tipo: 'texto' });
    }
    if (tipo === 'mitad') {
      return deTexto('Partes ' + azar(MITADES) + ' a la mitad. ¿Qué pasa con la densidad de cada mitad?', 'No cambia', [
        ['Baja a la mitad', 'Cada mitad tiene la mitad de la masa y la mitad del volumen: m/V queda igual.'],
        ['Se duplica', 'Cada mitad tiene la mitad de la masa y la mitad del volumen: m/V queda igual.'],
        ['Depende de cómo lo partas', 'Como lo partas, la sustancia es la misma: su densidad no cambia.']
      ], ['Cada mitad tiene la mitad de la masa y la mitad del volumen: la densidad ' + b('no cambia') + '.'], { tipo: 'texto' });
    }
    if (tipo === 'litro') {
      var par2 = F.barajar(azar([['alcohol', 'agua'], ['agua', 'mar'], ['alcohol', 'mercurio'], ['agua', 'mercurio'], ['alcohol', 'mar'], ['mar', 'mercurio']]));
      var A1 = SUST[par2[0]], A2 = SUST[par2[1]], mas = A1.d > A2.d ? A1 : A2;
      return deTexto('Un litro de ' + A1.n + ' ' + rhoEs(A1.d) + ' y uno de ' + A2.n + ' ' + rhoEs(A2.d) + '. ¿Cuál tiene más masa?',
        'El de ' + mas.n, [
          ['El de ' + (mas === A1 ? A2 : A1).n, 'Con el mismo volumen, tiene más masa el más denso: m = ' + RHO + 'V.'],
          ['Los dos, la misma: es un litro', 'Ocupan lo mismo, pero no pesan lo mismo: m = ' + RHO + 'V.'],
          ['No se puede saber sin pesarlos', 'Sí se puede: con el mismo volumen, tiene más masa el más denso.']
        ], ['Con el mismo volumen, m = ' + RHO + 'V es mayor con más densidad: ' + b('el de ' + mas.n) + '.'], { tipo: 'texto' });
    }
    var par3 = F.barajar(azar([['aluminio', 'oro'], ['aluminio', 'plomo'], ['acero', 'oro'], ['hielo', 'aluminio'], ['cobre', 'oro'], ['aluminio', 'cobre']]));
    var B1 = SUST[par3[0]], B2 = SUST[par3[1]], menos = B1.d < B2.d ? B1 : B2;
    return deTexto('¿Qué ocupa más volumen: un kilo de ' + B1.n + ' ' + rhoEs(B1.d) + ' o un kilo de ' + B2.n + ' ' + rhoEs(B2.d) + '?',
      'El de ' + menos.n, [
        ['El de ' + (menos === B1 ? B2 : B1).n, 'Al revés: con la misma masa, el más denso ocupa menos. V = m/' + RHO + '.'],
        ['Los dos, el mismo: es un kilo', 'Tienen la misma masa, pero no la misma densidad: V = m/' + RHO + '.'],
        ['No se puede saber sin medirlos', 'Sí se puede: con la misma masa, ocupa más el menos denso.']
      ], ['Con la misma masa, V = m/' + RHO + ' es mayor con menos densidad: ' + b('el de ' + menos.n) + '.'], { tipo: 'texto' });
  }
  // Nivel 1 y 3: de qué material es. Con la tabla de la lección.
  function opcionesMaterial(k, rho, unidad) {
    var otros = F.barajar(METALES.concat(['hielo']).filter(function (x) { return x !== k; })).slice(0, 4);
    return otros.map(function (x) {
      var dd = unidad === 'g/cm³' ? SUST[x].d / 1000 : SUST[x].d;
      return { h: cap(SUST[x].n), err: 'El ' + SUST[x].n + ' tiene ' + con(dd, unidad) + '; éste tiene ' + con(rho, unidad) + '.' };
    });
  }
  function deCual() {
    var k = azar(SOLIDOS), s = SUST[k];
    var V = azar([10, 20, 50, 100, 200]), rho = s.d / 1000, m = r12(rho * V);
    if (!limpio(m)) return null;
    var en = cap(azar(SIN_MATERIAL)) + ' de ' + con(V, 'cm³') + ' tiene una masa de ' + con(m, 'g') + '. ¿De qué material es?';
    return {
      en: en, ok: cap(s.n), falsas: opcionesMaterial(k, rho, 'g/cm³'),
      pasos: [RHO + ' = ' + fr(fmt(m), fmt(V)) + ' = ' + con(rho, 'g/cm³') + ': en la tabla, ' + b(s.n) + '.'],
      datos: { tipo: 'material', m: m / 1000, V: V * 1e-6 }
    };
  }

  // Nivel 2: de g/cm³ a kg/m³ y al revés. El aluminio, el acero, el mercurio y el agua ya están en la lección.
  function deConvierte() {
    var k = azar(['alcohol', 'hielo', 'mar', 'cobre', 'plomo', 'oro']), s = SUST[k];
    var g = s.d / 1000, kgm = s.d, liq = LIQUIDOS.indexOf(k) >= 0;
    var quien = liq ? (k === 'mar' ? 'El agua de mar' : 'El ' + s.n) : cap(cosa(k));
    if (Math.random() < 0.55) {
      return {
        en: quien + ' tiene una densidad de ' + con(g, 'g/cm³') + '. ¿Cuánto es en kg/m³?',
        ok: con(kgm, 'kg/m³'),
        falsas: [
          { h: con(g, 'kg/m³'), err: 'Falta convertir: 1 g/cm³ = 1,000 kg/m³, se multiplica por 1,000.' },
          si(g / 1000, { h: con(g / 1000, 'kg/m³'), err: 'Al revés: de g/cm³ a kg/m³ se multiplica por 1,000.' }),
          si(g * 10, { h: con(g * 10, 'kg/m³'), err: 'Los cm van al cubo, (100 cm/1 m)³, no al cuadrado: es un volumen.' }),
          si(g * 1e6, { h: con(g * 1e6, 'kg/m³'), err: 'Faltó pasar los gramos a kilos: (1 kg/1,000 g).' })
        ],
        pasos: ['Por 1,000: ' + fmt(g) + ' × 1,000 = ' + b(con(kgm, 'kg/m³')) + '.'],
        datos: { tipo: 'dconv', d: kgm, u: 'kg/m³' }
      };
    }
    return {
      en: quien + ' tiene una densidad de ' + con(kgm, 'kg/m³') + '. ¿Cuánto es en g/cm³?',
      ok: con(g, 'g/cm³'),
      falsas: [
        { h: con(kgm, 'g/cm³'), err: 'Falta convertir: de kg/m³ a g/cm³ se divide entre 1,000.' },
        si(kgm * 1000, { h: con(kgm * 1000, 'g/cm³'), err: 'Al revés: de kg/m³ a g/cm³ se divide entre 1,000.' }),
        si(kgm / 10, { h: con(kgm / 10, 'g/cm³'), err: 'Los cm van al cubo, (1 m/100 cm)³, no al cuadrado: es un volumen.' }),
        si(kgm / 1e6, { h: con(kgm / 1e6, 'g/cm³'), err: 'Faltó pasar los kilos a gramos: (1,000 g/1 kg).' })
      ],
      pasos: ['Entre 1,000: ' + fmt(kgm) + ' ÷ 1,000 = ' + b(con(g, 'g/cm³')) + '.'],
      datos: { tipo: 'dconv', d: kgm, u: 'g/cm³' }
    };
  }
  // Nivel 2: la masa de unos litros, mL o cm³, con ρ en kg/m³: el volumen pasa a m³.
  // Cada recipiente, con lo que le cabe: una botella no lleva 200 L, ni un tanque medio litro.
  var RECIPIENTES = [
    { n: 'una botella con', L: [0.5, 2, 3], mL: [250, 500, 600, 750] },
    { n: 'una cubeta con', L: [4, 5, 10] },
    { n: 'un frasco con', mL: [250, 500, 750] },
    { n: 'un garrafón con', L: [10, 20] },
    { n: 'un tanque con', L: [50, 100, 200] },
    { n: 'un tambo con', L: [50, 100, 200] }
  ];
  function deMasaLitros(corto) {
    return function () {
      var liq = Math.random() < 0.6, k = liq ? azar(['alcohol', 'mar', 'mercurio', 'agua']) : azar(METALES), s = SUST[k];
      // El mercurio, poquito y en un frasco: pesa mucho.
      var hg = k === 'mercurio', rec = hg ? { n: 'un frasco con', mL: [20, 50, 100, 200, 250] } : azar(RECIPIENTES);
      var u = !liq ? 'cm³' : rec.mL && (!rec.L || Math.random() < 0.4) ? 'mL' : 'L';
      var v = liq ? azar(rec[u]) : azar(V_CM3);
      var V = r12(v * EN_M3[u]), m = r12(s.d * V);
      if (!limpio(m) || m > 3000) return null;
      var en = liq
        ? cap(rec.n) + ' ' + con(v, u) + ' de ' + s.n + ' ' + rhoEs(s.d) + '. ¿Qué masa de ' + s.n + ' tiene?'
        : cap(cosa(k)) + ' de ' + con(v, u) + ' ' + rhoEs(s.d) + '. ¿Qué masa tiene?';
      var falsas = [
        si(s.d * v, { h: con(s.d * v, 'kg'), err: 'Pasa el volumen a m³ antes: ' + aM3(v, u, true) + '.' }),
        u === 'cm³' ? si(s.d * v / 1000, { h: con(s.d * v / 1000, 'kg'), err: 'Un m³ tiene 1,000,000 cm³, no 1,000.' })
          : u === 'mL' ? si(s.d * v / 1000, { h: con(s.d * v / 1000, 'kg'), err: 'Un m³ tiene 1,000,000 mL; 1,000 son los mL de un litro.' })
            : si(s.d * v / 1e6, { h: con(s.d * v / 1e6, 'kg'), err: 'Un m³ tiene 1,000 L, no 1,000,000.' }),
        si(V / s.d, { h: con(V / s.d, 'kg'), err: 'La masa es m = ' + RHO + 'V: se multiplica.' })
      ].concat(deslices(m, 'kg', 'm = ' + fmt(s.d) + ' × ' + fmt(V) + ' = ' + con(m, 'kg')));
      return {
        en: en, ok: con(m, 'kg'), falsas: falsas,
        pasos: [aM3(v, u, corto) + '.', 'm = ' + RHO + 'V = ' + fmt(s.d) + ' × ' + fmt(V) + ' = ' + b(con(m, 'kg')) + '.'],
        datos: { tipo: 'm', d: s.d, V: V, u: 'kg' }
      };
    };
  }
  // Nivel 2: el volumen en litros, a partir de la masa.
  function deLitros(corto) {
    return function () {
      var k = azar(['alcohol', 'mar', 'mercurio', 'agua']), s = SUST[k];
      var L = azar(k === 'mercurio' ? [0.1, 0.2, 0.25, 0.5] : [0.5, 2, 3, 4, 5, 10, 20, 50, 100, 200]), V = r12(L / 1000), m = r12(s.d * V);
      if (!limpio(m) || m > 3000 || (k === 'agua' && L === 20)) return null;
      var en = '¿Cuántos litros ocupan ' + con(m, 'kg') + ' de ' + s.n + ' ' + rhoEs(s.d) + '?';
      var falsas = [
        { h: con(V, 'L'), err: 'Ese número está en m³: ' + con(V, 'm³') + ' = ' + con(L, 'L') + '.' },
        si(L * 1000, { h: con(L * 1000, 'L'), err: 'Un m³ tiene 1,000 L, no 1,000,000.' }),
        si(m * s.d, { h: con(m * s.d, 'L'), err: 'Se divide: V = m/' + RHO + '.' }),
        si(s.d / m, { h: con(s.d / m, 'L'), err: 'Volteaste la fracción: V = m/' + RHO + '.' })
      ];
      return {
        en: en, ok: con(L, 'L'), falsas: falsas,
        pasos: ['V = ' + fr('m', RHO) + ' = ' + fr(fmt(m), fmt(s.d)) + ' = ' + con(V, 'm³') + '.',
          (corto ? con(V, 'm³') + ' × 1,000 = ' : 'En litros, × 1,000: ') + b(con(L, 'L')) + '.'],
        datos: { tipo: 'V', m: m, d: s.d, u: 'L' }
      };
    };
  }
  // Nivel 2: la densidad en kg/m³, con la masa en g y el volumen en cm³.
  function deDensidadKg(corto) {
    return function () {
      var k = azar(SOLIDOS), s = SUST[k];
      var V = azar(V_CM3), m = r12(s.d / 1000 * V);
      if (!limpio(m)) return null;
      var en = cap(azar(SIN_MATERIAL)) + ' de ' + con(m, 'g') + ' ocupa ' + con(V, 'cm³') + '. ¿Cuál es su densidad, en kg/m³?';
      var falsas = [
        { h: con(s.d / 1000, 'kg/m³'), err: 'Eso es en g/cm³; en kg/m³ es 1,000 veces más.' },
        si(s.d / 1000 / 1000, { h: con(s.d / 1e6, 'kg/m³'), err: 'Pasaste los gramos a kg pero no los cm³ a m³.' }),
        si(s.d * 1000, { h: con(s.d * 1000, 'kg/m³'), err: 'Pasaste los cm³ a m³ pero no los gramos a kg.' }),
        si(V / m * 1000, { h: con(V / m * 1000, 'kg/m³'), err: 'Volteaste la fracción: ' + RHO + ' = m/V.' })
      ];
      return {
        en: en, ok: con(s.d, 'kg/m³'), falsas: falsas,
        pasos: [corto ? RHO + ' = ' + fmt(m) + ' ÷ ' + fmt(V) + ' = ' + con(s.d / 1000, 'g/cm³') + '.'
          : RHO + ' = ' + fr(fmt(m) + NB + 'g', fmt(V) + NB + 'cm³') + ' = ' + con(s.d / 1000, 'g/cm³') + '.',
        'Por 1,000: ' + b(con(s.d, 'kg/m³')) + '.'],
        datos: { tipo: 'rho', m: m / 1000, V: V * 1e-6, u: 'kg/m³' }
      };
    };
  }
  // Nivel 3: la masa de un bloque por sus medidas, en kg. Los lados en cm.
  var LADOS = [2, 4, 5, 10, 20, 25, 40, 50];
  function deBloque() {
    var k = azar(METALES), s = SUST[k];
    var a = azar(LADOS), c = azar(LADOS), e = azar([2, 4, 5, 10]);
    if (a > 20 && c > 20) return null;
    var vcm = a * c * e, V = r12(vcm / 1e6), m = r12(s.d * V);
    if (!limpio(m) || m > 300 || m < 0.05) return null;
    var porG = Math.random() < 0.5;
    var en = cap(cosa(k)) + ' mide ' + con(a, 'cm') + ' × ' + con(c, 'cm') + ' × ' + con(e, 'cm') + ' ' +
      (porG ? rhoEs(s.d / 1000, 'g/cm³') : rhoEs(s.d)) + '. ¿Qué masa tiene, en kg?';
    var falsas = [
      si(m * 1000, { h: con(m * 1000, 'kg'), err: 'Ésos son gramos: ' + con(m * 1000, 'g') + ' = ' + con(m, 'kg') + '.' }),
      si(m / 1000, { h: con(m / 1000, 'kg'), err: 'Revisa la conversión: un m³ tiene 1,000,000 cm³.' }),
      si(s.d * (a + c + e) / 1e6, { h: con(s.d * (a + c + e) / 1e6, 'kg'), err: 'El volumen es el producto de los lados, no la suma.' }),
      si(m * 100, { h: con(m * 100, 'kg'), err: 'Un m³ tiene 1,000,000 cm³: los cm van al cubo, no al cuadrado.' })
    ];
    var pasos = ['V = ' + fmt(a) + ' × ' + fmt(c) + ' × ' + fmt(e) + ' = ' + con(vcm, 'cm³') + '.'];
    if (porG) pasos.push('m = ' + RHO + 'V = ' + fmt(s.d / 1000) + ' × ' + fmt(vcm) + ' = ' + con(r12(m * 1000), 'g') + ' = ' + b(con(m, 'kg')) + '.');
    else pasos.push(cm3aM3(vcm) + '.', 'm = ' + RHO + 'V = ' + fmt(s.d) + ' × ' + fmt(V) + ' = ' + b(con(m, 'kg')) + '.');
    return { en: en, ok: con(m, 'kg'), falsas: falsas, pasos: pasos, datos: { tipo: 'mBloque', d: s.d, lados: [a / 100, c / 100, e / 100], u: 'kg' } };
  }
  // Nivel 3: el agua (o el alcohol) de una pecera o de un tinaco por sus medidas.
  function dePecera() {
    var k = azar(['agua', 'agua', 'alcohol', 'mar']), s = SUST[k];
    var dentro = azar([['una pecera', [20, 25, 30, 40, 50, 60]], ['un tanque', [40, 50, 60, 80, 100]], ['una tina', [40, 50, 60, 100]]]);
    var a = azar(dentro[1]), c = azar(dentro[1]), e = azar(dentro[1]);
    var vcm = a * c * e, V = r12(vcm / 1e6), m = r12(s.d * V);
    if (!limpio(m) || m > 1000) return null;
    var liquido = k === 'agua' ? 'agua' : s.n + ' ' + rhoEs(s.d);
    var en = cap(dentro[0]) + ' de ' + con(a, 'cm') + ' × ' + con(c, 'cm') + ' × ' + con(e, 'cm') + ' está llena de ' + liquido + '. ¿Qué masa de ' + s.n + ' tiene?';
    var falsas = [
      si(s.d * vcm / 1000, { h: con(s.d * vcm / 1000, 'kg'), err: 'Un m³ tiene 1,000,000 cm³, no 1,000.' }),
      si(s.d * vcm / 1e4, { h: con(s.d * vcm / 1e4, 'kg'), err: 'Entre 10,000 es para los cm²; para los cm³, entre 1,000,000.' }),
      si(m / 1000, { h: con(m / 1000, 'kg'), err: 'Revisa la cuenta: m = ' + RHO + 'V = ' + fmt(s.d) + ' × ' + fmt(V) + '.' }),
      si(V, { h: con(V, 'kg'), err: 'Ése es el volumen en m³; falta multiplicar por la densidad.' })
    ];
    return {
      en: en, ok: con(m, 'kg'), falsas: falsas,
      pasos: ['V = ' + fmt(a) + ' × ' + fmt(c) + ' × ' + fmt(e) + ' = ' + con(vcm, 'cm³') + '.', cm3aM3(vcm) + '.',
        'm = ' + RHO + 'V = ' + fmt(s.d) + ' × ' + fmt(V) + ' = ' + b(con(m, 'kg')) + '.'],
      datos: { tipo: 'mBloque', d: s.d, lados: [a / 100, c / 100, e / 100], u: 'kg' }
    };
  }
  // Nivel 3: de qué material es, por su masa y sus medidas.
  function deCualMedidas() {
    var k = azar(SOLIDOS), s = SUST[k];
    var cubo = Math.random() < 0.5;
    var a = azar([2, 3, 4, 5, 10]), dims = cubo ? [a, a, a] : [azar([2, 4, 5]), azar([5, 10]), azar([10, 20])];
    var vcm = dims[0] * dims[1] * dims[2], rho = s.d / 1000, mg = r12(rho * vcm);
    var enKg = mg >= 1000, m = enKg ? r12(mg / 1000) : mg;
    if (!limpio(m)) return null;
    var en = (cubo ? 'Un cubo macizo de ' + con(a, 'cm') + ' de lado' : cap(azar(SIN_MATERIAL)) + ' de ' + dims.map(function (x) { return con(x, 'cm'); }).join(' × ')) +
      ' tiene una masa de ' + con(m, enKg ? 'kg' : 'g') + '. ¿De qué material es?';
    return {
      en: en, ok: cap(s.n), falsas: opcionesMaterial(k, rho, 'g/cm³'),
      pasos: ['V = ' + dims.map(fmt).join(' × ') + ' = ' + con(vcm, 'cm³') + (enKg ? '; m = ' + con(mg, 'g') : '') + '.',
        RHO + ' = ' + fr(fmt(mg), fmt(vcm)) + ' = ' + con(rho, 'g/cm³') + ': ' + b(s.n) + '.'],
      datos: { tipo: 'material', m: mg / 1000, lados: dims.map(function (x) { return x / 100; }) }
    };
  }

  function genDensidad(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(azar([deDensidad, deDensidad, deMasa, deVolumen, deConcepto, deCual]), 'Densidad');
    if (nivel === 2) return intenta(azar([deConvierte, deMasaLitros(true), deMasaLitros(true), deLitros(true), deDensidadKg(true)]), 'Densidad');
    return intenta(azar([deBloque, dePecera, deCualMedidas, deMasaLitros(false), deDensidadKg(false)]), 'Densidad');
  }

  /* ==================================================================
     fluidos-presion · P = F/A y Pascal
     ================================================================== */
  // Lo que se apoya, con pesos (N) y áreas (m²) que le quedan.
  var APOYOS = [
    { t: 'una caja', apoya: 'se apoya en', F: [60, 80, 120, 150, 200, 300, 400, 500, 600], A: [0.04, 0.05, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3] },
    { t: 'un mueble', apoya: 'se apoya en', F: [300, 400, 500, 600, 800, 1200, 1500], A: [0.04, 0.05, 0.08, 0.1, 0.2, 0.25] },
    { t: 'una estatua', apoya: 'tiene una base de', F: [3000, 4000, 5000, 6000, 8000, 12000, 15000], A: [0.25, 0.4, 0.5, 0.6, 0.8, 1.2, 1.5, 2] },
    { t: 'una máquina', apoya: 'se apoya en', F: [2000, 3000, 4000, 6000, 8000, 12000], A: [0.2, 0.25, 0.4, 0.5, 0.8, 1.2, 1.5] },
    { t: 'un tinaco lleno', apoya: 'se apoya en', F: [6000, 8000, 11000, 12000], A: [0.5, 0.8, 1.1, 1.2, 1.5] },
    { t: 'un refrigerador', apoya: 'se apoya en', F: [600, 800, 900, 1200], A: [0.04, 0.05, 0.06, 0.08, 0.3, 0.4] }
  ];
  // Nivel 1: P = F/A, con el peso en N y el área en m².
  function prPresion() {
    var o = azar(APOYOS), Fz = azar(o.F), A = azar(o.A), P = r12(Fz / A);
    if (!limpio(P) || P < 100 || P > 100000) return null;
    var en = cap(o.t) + ' que pesa ' + con(Fz, 'N') + ' ' + o.apoya + ' ' + con(A, 'm²') + '. ¿Qué presión ejerce sobre el piso?';
    var bien = 'P = ' + fmt(Fz) + ' ÷ ' + fmt(A) + ' = ' + con(P, 'Pa');
    return {
      en: en, ok: con(P, 'Pa'),
      falsas: [
        si(Fz * A, { h: con(Fz * A, 'Pa'), err: 'La fuerza se divide entre el área, no se multiplica: ' + bien + '.' }),
        si(A / Fz, { h: con(A / Fz, 'Pa'), err: 'Volteaste la fracción: P = F/A, la fuerza entre el área.' })
      ].concat(deslices(P, 'Pa', bien)),
      pasos: ['P = ' + fr('F', 'A') + ' = ' + fr(fmt(Fz), fmt(A)) + ' = ' + b(con(P, 'Pa')) + '.'],
      datos: { tipo: 'P', F: Fz, A: A }
    };
  }
  // Nivel 1: F = PA.
  var SUPERFICIES = [['una ventana', 'el viento la empuja'], ['un letrero', 'el viento lo empuja'], ['una puerta', 'el viento la empuja'],
    ['la tapa de una caja', 'el aire de adentro la empuja'], ['una vela de barco', 'el viento la empuja']];
  function prFuerza() {
    var P = azar([50, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 800]), A = azar([0.5, 1.2, 1.5, 2, 2.5, 3, 4, 5, 0.4, 0.8]);
    var Fz = r12(P * A);
    if (!limpio(Fz)) return null;
    var o = azar(SUPERFICIES);
    var en = 'Sobre ' + o[0] + ' de ' + con(A, 'm²') + ', ' + o[1] + ' con una presión de ' + con(P, 'Pa') + '. ¿Con qué fuerza?';
    var bien = 'F = ' + fmt(P) + ' × ' + fmt(A) + ' = ' + con(Fz, 'N');
    return {
      en: en, ok: con(Fz, 'N'),
      falsas: [
        si(P / A, { h: con(P / A, 'N'), err: 'De P = F/A, la fuerza es F = PA: se multiplica.' }),
        si(A / P, { h: con(A / P, 'N'), err: 'De P = F/A, la fuerza es F = PA: se multiplica.' })
      ].concat(deslices(Fz, 'N', bien)),
      pasos: ['F = PA = ' + fmt(P) + ' × ' + fmt(A) + ' = ' + b(con(Fz, 'N')) + '.'],
      datos: { tipo: 'F', P: P, A: A }
    };
  }
  // Nivel 1: A = F/P.
  function prArea() {
    var o = azar(APOYOS), Fz = azar(o.F), A = azar(o.A), P = r12(Fz / A);
    if (!limpio(P) || P < 100 || P > 100000) return null;
    var en = cap(o.t) + ' que pesa ' + con(Fz, 'N') + ' aprieta el piso con ' + con(P, 'Pa') + '. ¿En qué área se apoya?';
    var bien = 'A = ' + fmt(Fz) + ' ÷ ' + fmt(P) + ' = ' + con(A, 'm²');
    return {
      en: en, ok: con(A, 'm²'),
      falsas: [
        si(Fz * P, { h: con(Fz * P, 'm²'), err: 'De P = F/A, el área es A = F/P: se divide.' }),
        si(P / Fz, { h: con(P / Fz, 'm²'), err: 'Volteaste la fracción: A = F/P.' })
      ].concat(deslices(A, 'm²', bien)),
      pasos: ['A = ' + fr('F', 'P') + ' = ' + fr(fmt(Fz), fmt(P)) + ' = ' + b(con(A, 'm²')) + '.'],
      datos: { tipo: 'A', F: Fz, P: P }
    };
  }
  // Nivel 1: menos área, más presión; la presión atmosférica.
  var PORQUES = [
    ['¿Por qué corta mejor un cuchillo afilado que uno sin filo?', 'Su filo tiene menos área: más presión'],
    ['¿Por qué una tachuela entra en la madera con la punta y no con la cabeza?', 'La punta tiene menos área: más presión'],
    ['¿Por qué con raquetas para nieve no te hundes en la nieve?', 'Tu peso se reparte en más área: menos presión'],
    ['¿Por qué un tráiler pesado lleva muchas llantas?', 'Su peso se reparte en más área: menos presión'],
    ['¿Por qué duele más que te pisen con un tacón de aguja que con un tenis?', 'El tacón tiene menos área: más presión'],
    ['¿Por qué las mochilas llevan correas anchas?', 'El peso se reparte en más área: menos presión']
  ];
  var LUGARES = [['en Acapulco, al nivel del mar', 0], ['en Guadalajara, a unos 1,500 m', 1500], ['en la Ciudad de México, a unos 2,240 m', 2240],
    ['en Toluca, a unos 2,660 m', 2660], ['en la cima del Pico de Orizaba, a unos 5,600 m', 5600]];
  function prConcepto() {
    var tipo = azar(['porque', 'porque', 'veces', 'aire']);
    if (tipo === 'porque') {
      var p = azar(PORQUES), menos = /menos área/.test(p[1]);
      return deTexto(p[0], p[1], [
        [menos ? 'Hace más fuerza' : 'Hace menos fuerza', 'La fuerza es la misma: lo que cambia es el área, y con ella la presión.'],
        [menos ? 'Tiene más área: más presión' : 'Tiene menos área: menos presión', 'Al revés: menos área, más presión; más área, menos presión.'],
        ['Pesa menos', 'El peso no cambia: cambia el área en que se reparte.']
      ], ['P = F/A: con la misma fuerza, ' + b(menos ? 'menos área da más presión' : 'más área da menos presión') + '.'], { tipo: 'texto' });
    }
    if (tipo === 'veces') {
      var c = azar([['el doble de área', 'Baja a la mitad'], ['la mitad del área', 'Se duplica'], ['el triple de área', 'Baja a la tercera parte'], ['la tercera parte del área', 'Se triplica']]);
      var todas = ['Se duplica', 'Baja a la mitad', 'Se triplica', 'Baja a la tercera parte', 'No cambia'];
      var falsas = F.barajar(todas.filter(function (t) { return t !== c[1]; })).slice(0, 3).map(function (t) {
        return [t, t === 'No cambia' ? 'La fuerza es la misma, pero no el área: P = F/A cambia.' : 'Con la misma fuerza, la presión va al revés que el área: P = F/A.'];
      });
      return deTexto('La misma fuerza se reparte ahora en ' + c[0] + '. ¿Qué pasa con la presión?', c[1], falsas,
        ['P = F/A: si el área se multiplica, la presión se divide. ' + b(c[1]) + '.'], { tipo: 'texto' });
    }
    var menor = Math.random() < 0.5, lugares = F.barajar(LUGARES).slice(0, 4);
    var ok = lugares.reduce(function (x, y) { return (menor ? y[1] > x[1] : y[1] < x[1]) ? y : x; });
    return deTexto('¿Dónde es ' + (menor ? 'menor' : 'mayor') + ' la presión atmosférica?', cap(ok[0]), lugares.filter(function (l) { return l !== ok; }).map(function (l) {
      return [cap(l[0]), menor ? 'Ahí hay más aire encima que ' + ok[0] + ': más presión.' : 'Ahí hay menos aire encima que ' + ok[0] + ': menos presión.'];
    }), ['Más arriba, menos aire encima y menos presión: ' + b(ok[0]) + '.'], { tipo: 'texto' });
  }

  // Nivel 2: la presión con la masa (F = mg) y el área en cm².
  var PARADOS = [
    { t: function (m, a) { return 'Una persona de ' + con(m, 'kg') + ' está parada en un pie; su suela mide ' + con(a, 'cm²') + '.'; }, m: [40, 50, 60, 70, 80], a: [100, 120, 150, 200, 250], pies: 1 },
    { t: function (m, a) { return 'Una persona de ' + con(m, 'kg') + ' está parada en sus dos pies; cada suela mide ' + con(a, 'cm²') + '.'; }, m: [40, 50, 60, 80], a: [100, 125, 150, 200, 250], pies: 2 },
    { t: function (m, a) { return 'Una caja de ' + con(m, 'kg') + ' se apoya en una cara de ' + con(a, 'cm²') + '.'; }, m: [5, 6, 8, 12, 15, 30, 40, 60], a: [200, 250, 300, 400, 500, 600, 800, 1200], pies: 1 },
    { t: function (m, a) { return 'Una maceta de ' + con(m, 'kg') + ' se apoya en una base de ' + con(a, 'cm²') + '.'; }, m: [4, 5, 6, 8, 12, 15], a: [100, 150, 200, 250, 300, 400], pies: 1 }
  ];
  function prConMasa(corto) {
    return function () {
      var o = azar(PARADOS), m = azar(o.m), a = azar(o.a), Fz = m * G, at = a * o.pies, A = r12(at / 1e4), P = r12(Fz / A);
      if (!limpio(P)) return null;
      var en = o.t(m, a) + ' ¿Qué presión ejerce sobre el piso?';
      var falsas = [
        si(m / A, { h: con(m / A, 'Pa'), err: 'La fuerza es el peso, F = mg = ' + con(Fz, 'N') + ', no la masa.' }),
        si(Fz / at, { h: con(Fz / at, 'Pa'), err: 'Pasa los cm² a m² antes: entre 10,000.' }),
        si(Fz / (at / 100), { h: con(Fz / (at / 100), 'Pa'), err: 'De cm² a m² es entre 10,000, no entre 100.' }),
        o.pies === 2 ? si(P * 2, { h: con(P * 2, 'Pa'), err: 'Está en sus dos pies: el área es el doble, ' + con(at, 'cm²') + '.' }) : null,
        si(Fz * A, { h: con(Fz * A, 'Pa'), err: 'La fuerza se divide entre el área: P = F/A.' })
      ];
      var pasos = ['F = mg = ' + fmt(m) + ' × 10 = ' + con(Fz, 'N') + '.'];
      if (o.pies === 2) pasos.push('A = 2 × ' + fmt(a) + ' = ' + con(at, 'cm²') + '.');
      pasos.push(cm2aM2(at, corto) + '.', 'P = ' + fmt(Fz) + ' ÷ ' + fmt(A) + ' = ' + b(con(P, 'Pa')) + '.');
      return { en: en, ok: con(P, 'Pa'), falsas: falsas, pasos: pasos, datos: { tipo: 'Pmasa', m: m, a: a / 1e4, pies: o.pies } };
    };
  }
  // Nivel 2: la prensa hidráulica. F/A = f/a, con las áreas en cm² (no hace falta pasarlas a m²).
  var RAZONES = [2, 4, 5, 8, 10, 20, 25, 40, 50];
  function prPrensa(corto) {
    return function () {
      var a = azar([2, 4, 5, 10, 20, 25]), r = azar(RAZONES), A = a * r, f = azar([10, 20, 30, 40, 50, 60, 80, 100, 150, 200, 250, 300]);
      var Fz = f * r;
      if (!limpio(Fz) || A > 2000) return null;
      var grande = Math.random() < 0.6;
      var en = grande
        ? 'Una prensa tiene émbolos de ' + con(a, 'cm²') + ' y ' + con(A, 'cm²') + '. Si empujas el chico con ' + con(f, 'N') + ', ¿qué fuerza sale en el grande?'
        : 'Una prensa tiene émbolos de ' + con(A, 'cm²') + ' y ' + con(a, 'cm²') + '. ¿Qué fuerza en el chico levanta ' + con(Fz, 'N') + ' en el grande?';
      var ok = grande ? Fz : f;
      var falsas = grande ? [
        si(f / r, { h: con(f / r, 'N'), err: 'Al revés: la fuerza grande va con el área grande.' }),
        { h: con(f, 'N'), err: 'Lo que se transmite igual es la presión, no la fuerza.' },
        si(f * A, { h: con(f * A, 'N'), err: 'Falta dividir entre el área chica: F = f × A/a.' })
      ] : [
        si(Fz * r, { h: con(Fz * r, 'N'), err: 'Al revés: en el émbolo chico va la fuerza chica.' }),
        { h: con(Fz, 'N'), err: 'Lo que se transmite igual es la presión, no la fuerza.' },
        si(Fz / A, { h: con(Fz / A, 'N'), err: 'Falta multiplicar por el área chica: f = F × a/A.' })
      ];
      return {
        en: en, ok: con(ok, 'N'), falsas: falsas.concat(deslices(ok, 'N', (grande ? 'F' : 'f') + ' = ' + con(ok, 'N'))),
        pasos: [corto ? 'El grande tiene ' + fmt(r) + ' veces el área: ' + (grande ? fmt(f) + ' × ' + fmt(r) : fmt(Fz) + ' ÷ ' + fmt(r)) + ' = ' + b(con(ok, 'N')) + '.'
          : fr('F', 'A') + ' = ' + fr('f', 'a') + '; ' + fmt(A) + ' ÷ ' + fmt(a) + ' = ' + fmt(r) + ': el área grande es ' + fmt(r) + ' veces la chica.',
        corto ? '' : (grande ? 'F = ' + fmt(f) + ' × ' + fmt(r) : 'f = ' + fmt(Fz) + ' ÷ ' + fmt(r)) + ' = ' + b(con(ok, 'N')) + '.'].filter(Boolean),
        datos: { tipo: 'prensa', a: a * 1e-4, A: A * 1e-4, f: grande ? f : null, F: grande ? null : Fz }
      };
    };
  }
  // Nivel 2: la prensa con un coche, una camioneta o una moto: F = mg.
  var VEHICULOS = [['un coche', [900, 1000, 1200, 1500, 1600, 1800]], ['una camioneta', [2000, 2400, 2500, 3000]], ['una moto', [150, 200, 250, 300]]];
  function prPrensaCoche(corto) {
    return function () {
      var v = azar(VEHICULOS), m = azar(v[1]), Fz = m * G;
      var a = azar([4, 5, 6, 8, 10, 15, 20, 25]), r = azar([10, 20, 25, 40, 50, 60, 80, 100]), A = a * r, f = r12(Fz / r);
      if (!limpio(f) || A > 2000 || !limpio(A)) return null;
      var en = 'Un gato hidráulico sube ' + v[0] + ' de ' + con(m, 'kg') + ' con émbolos de ' + con(A, 'cm²') + ' y ' + con(a, 'cm²') + '. ¿Qué fuerza se hace en el chico?';
      return {
        en: en, ok: con(f, 'N'),
        falsas: [
          si(m / r, { h: con(m / r, 'N'), err: 'La fuerza que hay que levantar es el peso: F = mg = ' + con(Fz, 'N') + '.' }),
          si(Fz * r, { h: con(Fz * r, 'N'), err: 'Al revés: en el émbolo chico va la fuerza chica.' }),
          { h: con(Fz, 'N'), err: 'Lo que se transmite igual es la presión, no la fuerza.' },
          si(Fz / A, { h: con(Fz / A, 'N'), err: 'Falta multiplicar por el área chica: f = F × a/A.' })
        ],
        pasos: ['F = mg = ' + fmt(m) + ' × 10 = ' + con(Fz, 'N') + '.',
          (corto ? fmt(A) + ' ÷ ' + fmt(a) + ' = ' + fmt(r) + '; ' : 'Con ' + fr('F', 'A') + ' = ' + fr('f', 'a') + ', el área grande es ' + fmt(A) + ' ÷ ' + fmt(a) + ' = ' + fmt(r) + ' veces la chica: ') +
          'f = ' + fmt(Fz) + ' ÷ ' + fmt(r) + ' = ' + b(con(f, 'N')) + '.'],
        datos: { tipo: 'prensaM', a: a * 1e-4, A: A * 1e-4, m: m }
      };
    };
  }
  // Nivel 2: en qué émbolo hay más presión, y más fuerza.
  function prPascalConcepto() {
    var pregunta = azar(['presion', 'fuerza']);
    if (pregunta === 'presion') {
      return deTexto('En una prensa hidráulica, ¿en qué émbolo es mayor la presión?', 'Es la misma en los dos', [
        ['En el grande', 'En el grande es mayor la fuerza; la presión es la misma: F/A = f/a.'],
        ['En el chico', 'El líquido lleva la presión igual a todos sus puntos: es la misma en los dos.'],
        ['Depende de cuál empujes', 'Empujes cuál empujes, la presión llega igual a todo el líquido.']
      ], ['Pascal: la presión llega igual a todo el líquido, ' + b('es la misma en los dos') + '.'], { tipo: 'texto' });
    }
    return deTexto('En una prensa hidráulica, ¿en qué émbolo es mayor la fuerza?', 'En el grande', [
      ['En el chico', 'Al revés: con la misma presión, más área da más fuerza.'],
      ['Es la misma en los dos', 'Lo que es igual es la presión: la fuerza es mayor donde hay más área.'],
      ['Depende de cuál empujes', 'Con la misma presión, siempre hay más fuerza en el émbolo de más área.']
    ], ['La presión es la misma: F = PA, ' + b('más fuerza en el grande') + '.'], { tipo: 'texto' });
  }
  // Nivel 3: la presión de un cubo macizo sobre el piso.
  function prCubo() {
    var k = azar(METALES.concat(['hielo'])), s = SUST[k], l = azar([5, 10, 20, 30, 40, 50]);
    if (k !== 'hielo' && l > 20) return null;
    var V = r12(Math.pow(l / 100, 3)), m = r12(s.d * V), Fz = r12(m * G), A = r12(Math.pow(l / 100, 2)), P = r12(Fz / A);
    if (!limpio(P) || !limpio(m)) return null;
    var en = 'Un cubo macizo de ' + s.n + ' ' + rhoEs(s.d) + ', de ' + con(l, 'cm') + ' de lado, descansa en el piso. ¿Qué presión ejerce?';
    var acm = l * l;
    return {
      en: en, ok: con(P, 'Pa'),
      falsas: [
        si(m / A, { h: con(m / A, 'Pa'), err: 'Faltó el peso: F = mg = ' + con(Fz, 'N') + '.' }),
        si(Fz / acm, { h: con(Fz / acm, 'Pa'), err: 'Pasa el área a m²: ' + con(acm, 'cm²') + ' = ' + con(A, 'm²') + '.' }),
        si(Fz / (acm / 100), { h: con(Fz / (acm / 100), 'Pa'), err: 'De cm² a m² es entre 10,000, no entre 100.' }),
        si(Fz * A, { h: con(Fz * A, 'Pa'), err: 'La fuerza se divide entre el área: P = F/A.' })
      ],
      pasos: [cmaM(l) + '; V = ' + fmt(l / 100) + '³ = ' + con(V, 'm³') + '.', 'm = ' + RHO + 'V = ' + fmt(s.d) + ' × ' + fmt(V) + ' = ' + con(m, 'kg') + '; F = mg = ' + con(Fz, 'N') + '.',
        'A = ' + fmt(l / 100) + '² = ' + con(A, 'm²') + '; P = ' + fmt(Fz) + ' ÷ ' + fmt(A) + ' = ' + b(con(P, 'Pa')) + '.'],
      datos: { tipo: 'Pcubo', d: s.d, l: l / 100 }
    };
  }
  // Nivel 3: una caja por su cara más chica (o más grande).
  function prCara() {
    var m = azar([10, 12, 15, 20, 24, 30, 40, 48, 60]), d = F.barajar([azar([10, 20, 25]), azar([30, 40]), azar([50, 60, 80])]);
    var s = d.slice().sort(function (x, y) { return x - y; });
    var chica = Math.random() < 0.6;
    var a = chica ? s[0] * s[1] : s[1] * s[2], A = r12(a / 1e4), Fz = m * G, P = r12(Fz / A);
    var otra = chica ? s[1] * s[2] : s[0] * s[1], Potra = r12(Fz / (otra / 1e4));
    if (!limpio(P)) return null;
    var en = 'Una caja de ' + con(m, 'kg') + ' mide ' + d.map(function (x) { return con(x, 'cm'); }).join(' × ') + '. ¿Qué presión ejerce apoyada en su cara más ' + (chica ? 'chica' : 'grande') + '?';
    return {
      en: en, ok: con(P, 'Pa'),
      falsas: [
        si(Potra, { h: con(Potra, 'Pa'), err: 'Ésa es la cara más ' + (chica ? 'grande' : 'chica') + ': la más ' + (chica ? 'chica' : 'grande') + ' mide ' + fmt(s[chica ? 0 : 1]) + ' × ' + fmt(s[chica ? 1 : 2]) + '.' }),
        si(m / A, { h: con(m / A, 'Pa'), err: 'Faltó el peso: F = mg = ' + con(Fz, 'N') + '.' }),
        si(Fz / (a / 100), { h: con(Fz / (a / 100), 'Pa'), err: 'De cm² a m² es entre 10,000, no entre 100.' }),
        si(Fz / a, { h: con(Fz / a, 'Pa'), err: 'Pasa el área a m² antes: entre 10,000.' })
      ],
      pasos: ['La cara más ' + (chica ? 'chica' : 'grande') + ': ' + fmt(s[chica ? 0 : 1]) + ' × ' + fmt(s[chica ? 1 : 2]) + ' = ' + con(a, 'cm²') + '; ' + cm2aM2(a) + '.',
        'F = mg = ' + con(Fz, 'N') + '; P = ' + fmt(Fz) + ' ÷ ' + fmt(A) + ' = ' + b(con(P, 'Pa')) + '.'],
      datos: { tipo: 'Pcara', m: m, lados: d.map(function (x) { return x / 100; }), chica: chica }
    };
  }
  // Nivel 3: el área del émbolo grande.
  function prPrensaArea() {
    var a = azar([2, 4, 5, 10, 20]), r = azar([5, 10, 20, 25, 30, 40, 50]), A = a * r, f = azar([20, 50, 100, 150, 200, 250, 300]), Fz = f * r;
    if (!limpio(Fz) || A > 2000) return null;
    var en = 'El émbolo chico de una prensa mide ' + con(a, 'cm²') + '. ¿Qué área necesita el grande para que ' + con(f, 'N') + ' levanten ' + con(Fz, 'N') + '?';
    return {
      en: en, ok: con(A, 'cm²'),
      falsas: [
        si(a / r, { h: con(a / r, 'cm²'), err: 'Al revés: para más fuerza, más área.' }),
        si(r, { h: con(r, 'cm²'), err: 'Falta multiplicar por el área chica: A = a × F/f.' }),
        si(a * Fz, { h: con(a * Fz, 'cm²'), err: 'Falta dividir entre la fuerza chica: A = a × F/f.' }),
        si(a * Fz / f / 10, { h: con(A / 10, 'cm²'), err: 'Revisa la cuenta: A = ' + fmt(a) + ' × ' + fmt(r) + '.' })
      ],
      pasos: ['La fuerza crece ' + fmt(Fz) + ' ÷ ' + fmt(f) + ' = ' + fmt(r) + ' veces: el área, también.', 'A = ' + fmt(a) + ' × ' + fmt(r) + ' = ' + b(con(A, 'cm²')) + '.'],
      datos: { tipo: 'prensaA', a: a * 1e-4, f: f, F: Fz }
    };
  }

  function genPresion(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(azar([prPresion, prPresion, prFuerza, prArea, prConcepto, prConcepto]), 'Presión y Pascal');
    if (nivel === 2) return intenta(azar([prConMasa(true), prConMasa(true), prPrensa(true), prPrensa(true), prPrensaCoche(true), prPascalConcepto]), 'Presión y Pascal');
    return intenta(azar([prCubo, prCara, prPrensaArea, prPrensaCoche(false), prConMasa(false)]), 'Presión y Pascal');
  }

  /* ==================================================================
     fluidos-hidrostatica · P_h = ρgh
     ================================================================== */
  // Profundidades en m: las de la lección (1 a 5 m y 10 m) quedan fuera.
  var LUGARES_H = [
    { donde: 'en una alberca', fondo: 'el fondo de una alberca', h: [1.2, 1.4, 1.5, 1.6, 1.7, 1.8, 2.2, 2.4, 2.5, 2.8, 3.5] },
    { donde: 'en una fosa de clavados', fondo: 'el fondo de una fosa de clavados', h: [4.5, 5.5, 6] },
    { donde: 'en una cisterna', fondo: 'el fondo de una cisterna', h: [1.2, 1.4, 1.5, 1.6, 1.8, 2.2, 2.5] },
    { donde: 'en un tanque de agua', fondo: 'el fondo de un tanque de agua', h: [1.2, 1.5, 1.8, 2.5, 3.5] },
    { donde: 'en un lago', fondo: 'el fondo de un lago', h: [6, 7, 7.5, 8, 9, 12, 15, 18, 20, 25, 30, 35] },
    { donde: 'en una presa', fondo: 'el fondo de una presa', h: [15, 20, 25, 30, 40, 45, 50, 60, 70, 80] },
    { donde: 'en un cenote', fondo: 'el fondo de un cenote', h: [6, 7, 8, 9, 12, 15, 18, 20, 25, 30] },
    { donde: 'en un pozo de agua', fondo: 'el fondo de un pozo de agua', h: [6, 7, 8, 9, 12, 15] }
  ];
  function hiAgua() {
    var l = azar(LUGARES_H), h = azar(l.h), P = r12(1000 * G * h), t = Math.random();
    if (!limpio(P)) return null;
    var en = t < 0.4 ? '¿Qué presión hidrostática hay ' + l.donde + ', a ' + con(h, 'm') + ' de profundidad?'
      : t < 0.7 ? cap(l.fondo) + ' está a ' + con(h, 'm') + ' de la superficie. ¿Qué presión hidrostática hay en el fondo?'
        : /alberca|clavados|lago|cenote/.test(l.donde) ? 'Un buzo nada ' + l.donde + ', a ' + con(h, 'm') + ' de profundidad. ¿Qué presión del agua soporta?'
          : 'Un sensor ' + l.donde + ' está a ' + con(h, 'm') + ' de profundidad. ¿Qué presión del agua marca?';
    var bien = PH + ' = 1,000 × 10 × ' + fmt(h) + ' = ' + con(P, 'Pa');
    return {
      en: en, ok: con(P, 'Pa'),
      falsas: [
        si(1000 * h, { h: con(1000 * h, 'Pa'), err: 'Faltó g: ' + bien + '.' }),
        si(10 * h, { h: con(10 * h, 'Pa'), err: 'La densidad del agua en kg/m³ es 1,000, no 1.' }),
        si(10000 / h, { h: con(10000 / h, 'Pa'), err: 'La profundidad multiplica: ' + PH + ' = ' + RHO + 'gh.' }),
        si(P * 10, { h: con(P * 10, 'Pa'), err: 'Revisa la cuenta: ' + bien + '.' })
      ],
      pasos: [PH + ' = ' + RHO + 'gh = 1,000 × 10 × ' + fmt(h) + ' = ' + b(con(P, 'Pa')) + '.'],
      datos: { tipo: 'Ph', d: 1000, h: h }
    };
  }
  // Nivel 1: qué cambia la presión.
  var FORMAS = [['un tubo angosto', 'una alberca ancha'], ['una botella', 'un lago'], ['un vaso', 'una cubeta'], ['una presa angosta', 'una presa ancha']];
  var FUGAS = ['Una botella llena de agua tiene tres agujeros, uno arriba de otro.', 'Un garrafón lleno de agua tiene dos agujeros, uno arriba y otro abajo.',
    'Un tinaco tiene una fuga cerca de la superficie y otra cerca del fondo.', 'Una lata llena de agua tiene agujeros a 5, 10 y 15 cm de profundidad.'];
  function hiConcepto() {
    var tipo = azar(['forma', 'fuga', 'veces', 'depende', 'oidos']);
    if (tipo === 'forma') {
      var f = F.barajar(azar(FORMAS));
      return deTexto(cap(f[0]) + ' y ' + f[1] + ', llenos de agua: ¿dónde es mayor la presión a ' + azar(['20 cm', '50 cm', '1 m']) + ' de profundidad?', 'Es la misma en los dos', [
        ['En ' + f[0], 'La forma no importa: a la misma profundidad, la misma presión.'],
        ['En ' + f[1], 'Más agua no es más presión: importa la profundidad.'],
        ['En el que tenga más agua', 'Sólo importan el líquido y la profundidad, no cuánta agua hay.']
      ], [PH + ' = ' + RHO + 'gh: mismo líquido y misma profundidad, ' + b('la misma presión') + '.'], { tipo: 'texto' });
    }
    if (tipo === 'fuga') {
      return deTexto(azar(FUGAS) + ' ¿Por dónde sale el agua más rápido?', 'Por el de más abajo', [
        ['Por el de más arriba', 'Al revés: arriba hay menos agua encima y menos presión.'],
        ['Por todos igual', 'No: la presión crece con la profundidad.'],
        ['Por el de en medio', 'La presión crece con la profundidad: es mayor en el de más abajo.']
      ], ['Más hondo, más presión: el agua sale más rápido ' + b('por el de más abajo') + '.'], { tipo: 'texto' });
    }
    if (tipo === 'veces') {
      var c = azar([['al doble de profundidad', 'Se duplica'], ['a la mitad de profundidad', 'Baja a la mitad'], ['al triple de profundidad', 'Se triplica']]);
      var todas = ['Se duplica', 'Baja a la mitad', 'Se triplica', 'No cambia', 'Se cuadruplica'];
      return deTexto('Un buzo baja ' + c[0] + '. ¿Qué pasa con la presión del agua sobre él?', c[1],
        F.barajar(todas.filter(function (t) { return t !== c[1]; })).slice(0, 3).map(function (t) {
          return [t, t === 'No cambia' ? 'Sí cambia: ' + PH + ' = ' + RHO + 'gh crece con la profundidad.' : t === 'Se cuadruplica' ? 'La profundidad no va al cuadrado: ' + PH + ' es proporcional a h.' : PH + ' = ' + RHO + 'gh es proporcional a h: cambia igual que la profundidad.'];
        }), [PH + ' es proporcional a h: ' + b(c[1].toLowerCase()) + '.'], { tipo: 'texto' });
    }
    if (tipo === 'depende') {
      return deTexto('¿De qué depende la presión del agua en el fondo de un recipiente?', 'De la profundidad', [
        ['De cuánta agua tiene', 'No: una presa angosta y un lago, igual de hondos, aprietan igual.'],
        ['De la forma del recipiente', 'La forma no importa: sólo el líquido y la profundidad.'],
        ['Del ancho del fondo', 'El ancho no importa: sólo el líquido y la profundidad.']
      ], [PH + ' = ' + RHO + 'gh: con agua, sólo importa ' + b('la profundidad') + '.'], { tipo: 'texto' });
    }
    return deTexto(azar(['¿Por qué te duelen los oídos al bajar al fondo de una alberca?', '¿Por qué la cortina de una presa es más gruesa abajo que arriba?']),
      'Más hondo, más presión', [
        ['Abajo el agua está más fría', 'No es la temperatura: la presión crece con la profundidad.'],
        ['Abajo hay menos aire', 'Lo que aprieta es el agua: más hondo, más agua encima.'],
        ['Más arriba, más presión', 'Al revés: la presión crece al bajar.']
      ], ['La presión crece con la profundidad: ' + b('más hondo, más presión') + '.'], { tipo: 'texto' });
  }
  // Nivel 2: otros líquidos (y el mar). Cada lugar con las profundidades que le caben: un frasco de
  // mercurio no mide 75 cm, ni un tambo 6 m.
  var EN_LIQ = {
    mar: [
      { d: 'en el mar', h: [6, 7, 8, 9, 15, 20, 25, 30, 35, 45, 50, 60, 70, 80, 100, 150] },
      { d: 'en el golfo de México', h: [7, 8, 9, 15, 20, 25, 30, 35, 45, 50, 60, 70, 80, 100, 150] },
      { d: 'en una bahía', h: [6, 7, 8, 9, 15, 20, 25, 30] }
    ],
    alcohol: [
      { d: 'en un tambo de alcohol', h: [0.2, 0.3, 0.4, 0.5, 0.6] },
      { d: 'en una cuba de alcohol', h: [0.3, 0.4, 0.5, 0.6, 1.2, 1.5] },
      { d: 'en un tanque de alcohol', h: [1.5, 2, 2.5, 3, 4, 5, 6] }
    ],
    mercurio: [
      { d: 'en un frasco de mercurio', h: [0.02, 0.04, 0.05, 0.08, 0.1] },
      { d: 'en un tubo con mercurio', h: [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75] },
      { d: 'en una columna de mercurio', h: [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75] }
    ]
  };
  function hiLiquido(corto) {
    return function () {
      var k = azar(['mar', 'mar', 'alcohol', 'mercurio']), s = SUST[k], l = azar(EN_LIQ[k]), h = azar(l.h), donde = l.d;
      var P = r12(s.d * G * h);
      if (!limpio(P)) return null;
      var enCm = h < 1, dicho = enCm ? con(r12(h * 100), 'cm') : con(h, 'm');
      var en = Math.random() < 0.6 || k !== 'mar'
        ? '¿Qué presión hidrostática hay ' + donde + ' ' + rhoEs(s.d) + ', a ' + dicho + ' de profundidad?'
        : 'Un ' + azar(['buzo', 'submarino', 'robot submarino']) + ' baja a ' + dicho + ' de profundidad ' + donde + ' ' + rhoEs(s.d) + '. ¿Qué presión del agua soporta?';
      var falsas = [
        si(1000 * G * h, { h: con(1000 * G * h, 'Pa'), err: 'Usa la densidad del líquido, ' + con(s.d, 'kg/m³') + ', no la del agua.' }),
        si(s.d * h, { h: con(s.d * h, 'Pa'), err: 'Faltó g: ' + PH + ' = ' + RHO + 'gh.' }),
        enCm ? si(s.d * G * h * 100, { h: con(s.d * G * h * 100, 'Pa'), err: 'Pasa la profundidad a metros: ' + cmaM(r12(h * 100), true) + '.' }) : null,
        si(s.d / 1000 * G * h, { h: con(s.d / 1000 * G * h, 'Pa'), err: 'La densidad va en kg/m³: ' + con(s.d, 'kg/m³') + '.' }),
        si(P * 10, { h: con(P * 10, 'Pa'), err: 'Revisa la cuenta: ' + PH + ' = ' + fmt(s.d) + ' × 10 × ' + fmt(h) + '.' })
      ];
      var pasos = enCm ? [cmaM(r12(h * 100), corto) + '.'] : [];
      pasos.push(PH + ' = ' + fmt(s.d) + ' × 10 × ' + fmt(h) + ' = ' + b(con(P, 'Pa')) + '.');
      return { en: en, ok: con(P, 'Pa'), falsas: falsas, pasos: pasos, datos: { tipo: 'Ph', d: s.d, h: h } };
    };
  }
  // Nivel 2: en agua, con h en cm. Los 80 cm ya están en la lección.
  var CHICOS = [['en una pecera', [15, 20, 25, 30, 35, 40, 45, 50, 60]], ['en una cubeta', [10, 15, 20, 25, 30, 35]],
    ['en una tina', [15, 20, 25, 30, 35, 40, 45, 50]], ['en un vaso', [4, 5, 6, 8, 10, 12, 15]],
    ['en un tinaco', [40, 50, 60, 70, 90, 120, 140, 150]], ['en un garrafón', [10, 15, 20, 25, 30, 40]]];
  function hiCm(corto) {
    return function () {
      var l = azar(CHICOS), c = azar(l[1]), h = r12(c / 100), P = r12(1000 * G * h);
      if (!limpio(P)) return null;
      var en = Math.random() < 0.5 ? '¿Qué presión hidrostática hay ' + l[0] + ' con agua, a ' + con(c, 'cm') + ' de profundidad?'
        : 'Un sensor está ' + l[0] + ' con agua, ' + con(c, 'cm') + ' abajo de la superficie. ¿Qué presión del agua marca?';
      return {
        en: en, ok: con(P, 'Pa'),
        falsas: [
          si(1000 * G * c, { h: con(1000 * G * c, 'Pa'), err: 'Pasa la profundidad a metros: ' + cmaM(c, true) + '.' }),
          si(1000 * h, { h: con(1000 * h, 'Pa'), err: 'Faltó g: ' + PH + ' = ' + RHO + 'gh.' }),
          si(1000 * G * c / 10, { h: con(1000 * G * c / 10, 'Pa'), err: 'De cm a m es entre 100, no entre 10.' }),
          si(10 * c, { h: con(10 * c, 'Pa'), err: 'La densidad del agua va en kg/m³: 1,000.' })
        ],
        pasos: [cmaM(c, corto) + '.', PH + ' = 1,000 × 10 × ' + fmt(h) + ' = ' + b(con(P, 'Pa')) + '.'],
        datos: { tipo: 'Ph', d: 1000, h: h }
      };
    };
  }
  // Nivel 2: la profundidad, h = P_h/(ρg).
  var SENSORES = ['Un sensor', 'Un medidor de presión', 'El reloj de un buzo'];
  function hiProfundidad(corto) {
    return function () {
      var mar = Math.random() < 0.4, d = mar ? 1020 : 1000;
      var h = azar(mar ? [5, 6, 7, 8, 9, 15, 20, 25, 30, 35, 45, 50, 60] : [1.5, 2.5, 6, 7, 8, 9, 12, 15, 18, 20, 25, 30, 35, 45, 60]), P = r12(d * G * h);
      if (!limpio(P)) return null;
      var donde = mar ? 'en el mar ' + rhoEs(1020) : azar(['en un lago', 'en una presa', 'en un cenote', 'en una alberca']);
      if (!mar && h < 5 !== (donde === 'en una alberca')) return null;
      var en = azar(SENSORES) + ' ' + donde + ' marca ' + con(P, 'Pa') + ' de presión del agua. ¿A qué profundidad está?';
      return {
        en: en, ok: con(h, 'm'),
        falsas: [
          si(P / d, { h: con(P / d, 'm'), err: 'Faltó g: h = ' + PH + '/(' + RHO + 'g).' }),
          si(P / G, { h: con(P / G, 'm'), err: 'Faltó la densidad: h = ' + PH + '/(' + RHO + 'g).' }),
          mar ? si(P / 10000, { h: con(P / 10000, 'm'), err: 'En el mar, ' + RHO + ' = 1,020: ' + RHO + 'g = 10,200.' }) : null,
          si(h * 10, { h: con(h * 10, 'm'), err: 'Revisa la cuenta: ' + fmt(P) + ' ÷ ' + fmt(d * G) + ' = ' + fmt(h) + '.' }),
          si(h / 10, { h: con(h / 10, 'm'), err: 'Revisa la cuenta: ' + fmt(P) + ' ÷ ' + fmt(d * G) + ' = ' + fmt(h) + '.' })
        ],
        pasos: [corto ? 'h = ' + fmt(P) + ' ÷ ' + fmt(d * G) + ' = ' + b(con(h, 'm')) + '.'
          : 'h = ' + fr(PH, RHO + 'g') + ' = ' + fr(fmt(P), fmt(d) + ' × 10') + ' = ' + b(con(h, 'm')) + '.'],
        datos: { tipo: 'h', d: d, P: P }
      };
    };
  }
  // Nivel 2: la recta de P_h contra h y su pendiente, ρg (el puente con matemáticas).
  function hiPendiente() {
    var k = azar(LIQUIDOS), s = SUST[k], pend = s.d * G;
    var en = 'La gráfica de ' + PH + ' contra h en un líquido es una recta con pendiente de ' + fmt(pend) + NB + 'Pa/m. ¿Qué líquido es?';
    var nombre = function (x) { return cap(SUST[x].n) + ', ' + con(SUST[x].d, 'kg/m³'); };
    return {
      en: en, ok: nombre(k),
      falsas: LIQUIDOS.filter(function (x) { return x !== k; }).map(function (x) {
        return { h: nombre(x), err: 'Con ' + SUST[x].n + ', la pendiente sería ' + RHO + 'g = ' + fmt(SUST[x].d * G) + NB + 'Pa/m.' };
      }),
      pasos: ['La pendiente es ' + RHO + 'g: ' + RHO + ' = ' + fmt(pend) + ' ÷ 10 = ' + con(s.d, 'kg/m³') + ', ' + b(s.n) + '.'],
      datos: { tipo: 'liquido', pend: pend }
    };
  }
  // Nivel 3: cuánta más presión hay más abajo.
  function hiDiferencia() {
    var mar = Math.random() < 0.5, d = mar ? 1020 : 1000;
    var h1 = azar([2, 3, 4, 5, 6, 8, 10]), h2 = h1 + azar([2, 4, 5, 6, 10, 15, 20]), dif = r12(d * G * (h2 - h1));
    if (!limpio(dif) || !limpio(d * G * h2) || !limpio(d * G * h1)) return null;
    var donde = mar ? 'en el mar ' + rhoEs(1020) : 'en un lago';
    var en = '¿Cuánta más presión hidrostática hay a ' + con(h2, 'm') + ' que a ' + con(h1, 'm') + ' de profundidad, ' + donde + '?';
    return {
      en: en, ok: con(dif, 'Pa'),
      falsas: [
        si(d * G * h2, { h: con(d * G * h2, 'Pa'), err: 'Ésa es la presión a ' + fmt(h2) + NB + 'm; falta restarle la de ' + fmt(h1) + NB + 'm.' }),
        si(d * G * (h1 + h2), { h: con(d * G * (h1 + h2), 'Pa'), err: 'Se restan, no se suman: la diferencia es de ' + fmt(h2 - h1) + NB + 'm.' }),
        mar ? si(10000 * (h2 - h1), { h: con(10000 * (h2 - h1), 'Pa'), err: 'En el mar, ' + RHO + ' = 1,020.' }) : si(1000 * (h2 - h1), { h: con(1000 * (h2 - h1), 'Pa'), err: 'Faltó g: ' + RHO + 'g = 10,000.' }),
        si(d * (h2 - h1), { h: con(d * (h2 - h1), 'Pa'), err: 'Faltó g: ' + PH + ' = ' + RHO + 'gh.' })
      ],
      pasos: ['La diferencia de profundidad: ' + fmt(h2) + ' − ' + fmt(h1) + ' = ' + con(h2 - h1, 'm') + '.', fmt(d) + ' × 10 × ' + fmt(h2 - h1) + ' = ' + b(con(dif, 'Pa')) + '.'],
      datos: { tipo: 'dif', d: d, h1: h1, h2: h2 }
    };
  }
  // Nivel 3: qué profundidad de agua aprieta como tanto mercurio (o alcohol).
  function hiEquivale() {
    var k = azar(['mercurio', 'mercurio', 'alcohol', 'mar']), s = SUST[k];
    var c = k === 'mercurio' ? azar([5, 10, 20, 25, 50]) : azar([100, 200, 300, 500]);
    var hLiq = r12(c / 100), hAgua = r12(hLiq * s.d / 1000);
    if (!limpio(hAgua)) return null;
    var dicho = c < 100 ? con(c, 'cm') : con(hLiq, 'm');
    var en = '¿Qué profundidad de agua aprieta lo mismo que ' + dicho + ' de ' + s.n + ' ' + rhoEs(s.d) + '?';
    return {
      en: en, ok: con(hAgua, 'm'),
      falsas: [
        { h: con(hLiq, 'm'), err: 'A la misma profundidad no aprietan igual: el ' + s.n + ' tiene otra densidad.' },
        si(hLiq * 1000 / s.d, { h: con(r12(hLiq * 1000 / s.d), 'm'), err: 'Al revés: ' + (s.d > 1000 ? 'el agua es menos densa, así que hace falta más agua.' : 'el agua es más densa, así que hace falta menos agua.') }),
        si(hAgua * 10, { h: con(hAgua * 10, 'm'), err: 'Revisa la cuenta: h = ' + fmt(s.d) + ' × ' + fmt(hLiq) + ' ÷ 1,000.' }),
        si(hAgua / 10, { h: con(hAgua / 10, 'm'), err: 'Revisa la cuenta: h = ' + fmt(s.d) + ' × ' + fmt(hLiq) + ' ÷ 1,000.' }),
        c < 100 ? si(c * s.d / 1000, { h: con(c * s.d / 1000, 'm'), err: 'Pasa los cm a m: ' + cmaM(c, true) + '.' }) : null
      ],
      pasos: [PH + ' = ' + fmt(s.d) + ' × 10 × ' + fmt(hLiq) + ' = ' + con(s.d * G * hLiq, 'Pa') + '.', 'En agua, h = ' + fmt(s.d * G * hLiq) + ' ÷ 10,000 = ' + b(con(hAgua, 'm')) + '.'],
      datos: { tipo: 'equivale', d: s.d, h: hLiq }
    };
  }
  // Nivel 3: la fuerza del agua sobre un tapón o una escotilla: F = P_h × A.
  function hiFuerza() {
    var tapon = Math.random() < 0.6;
    var h, a, A, d = 1000, dicho;
    if (tapon) { var c = azar([20, 30, 40, 50, 60, 80]); h = c / 100; a = azar([10, 20, 25, 40, 50]); A = r12(a / 1e4); dicho = con(c, 'cm'); }
    else { d = 1020; h = azar([10, 20, 50, 100]); A = azar([0.2, 0.5, 0.8, 1]); dicho = con(h, 'm'); }
    var P = r12(d * G * h), Fz = r12(P * A);
    if (!limpio(Fz) || !limpio(P)) return null;
    var en = tapon
      ? 'El tapón de una tina mide ' + con(a, 'cm²') + ' y está a ' + dicho + ' de profundidad. ¿Con qué fuerza lo empuja el agua?'
      : 'La escotilla de un submarino mide ' + con(A, 'm²') + ' y está a ' + dicho + ' de profundidad en el mar ' + rhoEs(1020) + '. ¿Con qué fuerza la empuja el agua?';
    var falsas = tapon ? [
      si(P * a, { h: con(P * a, 'N'), err: 'Pasa el área a m²: ' + cm2aM2(a, true) + '.' }),
      si(P * a / 100, { h: con(P * a / 100, 'N'), err: 'De cm² a m² es entre 10,000, no entre 100.' }),
      si(1000 * G * (h * 100) * A, { h: con(1000 * G * h * 100 * A, 'N'), err: 'Pasa la profundidad a metros: ' + cmaM(h * 100, true) + '.' }),
      si(P / A, { h: con(P / A, 'N'), err: 'De P = F/A, la fuerza es F = PA: se multiplica.' })
    ] : [
      si(1000 * G * h * A, { h: con(1000 * G * h * A, 'N'), err: 'En el mar, ' + RHO + ' = 1,020.' }),
      si(P / A, { h: con(P / A, 'N'), err: 'De P = F/A, la fuerza es F = PA: se multiplica.' }),
      si(d * h * A, { h: con(d * h * A, 'N'), err: 'Faltó g: ' + PH + ' = ' + RHO + 'gh.' }),
      si(P, { h: con(P, 'N'), err: 'Ésa es la presión, en Pa; falta multiplicarla por el área.' })
    ];
    var pasos = tapon ? [cmaM(h * 100) + '; ' + PH + ' = 1,000 × 10 × ' + fmt(h) + ' = ' + con(P, 'Pa') + '.', cm2aM2(a) + '.', 'F = PA = ' + fmt(P) + ' × ' + fmt(A) + ' = ' + b(con(Fz, 'N')) + '.']
      : [PH + ' = 1,020 × 10 × ' + fmt(h) + ' = ' + con(P, 'Pa') + '.', 'F = PA = ' + fmt(P) + ' × ' + fmt(A) + ' = ' + b(con(Fz, 'N')) + '.'];
    return { en: en, ok: con(Fz, 'N'), falsas: falsas, pasos: pasos, datos: { tipo: 'Fh', d: d, h: h, A: A } };
  }

  function genHidrostatica(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(azar([hiAgua, hiAgua, hiAgua, hiConcepto, hiConcepto]), 'Presión hidrostática');
    if (nivel === 2) return intenta(azar([hiLiquido(true), hiLiquido(true), hiCm(true), hiProfundidad(true), hiProfundidad(true), hiPendiente]), 'Presión hidrostática');
    return intenta(azar([hiDiferencia, hiEquivale, hiFuerza, hiProfundidad(false), hiLiquido(false)]), 'Presión hidrostática');
  }

  /* ==================================================================
     fluidos-arquimedes · E = ρgV
     ================================================================== */
  // Nivel 1: el empuje, sumergido por completo en agua, con V en m³.
  // Lo que se hunde, con volúmenes (m³) que le quedan.
  var SUMERGIDOS = [['una roca', [0.002, 0.003, 0.004, 0.005, 0.006, 0.008, 0.01, 0.02, 0.05]], ['una piedra', [0.0005, 0.001, 0.002, 0.003, 0.004]],
    ['una pesa de metal', [0.0002, 0.0005, 0.001, 0.002]], ['un yunque', [0.005, 0.006, 0.008, 0.01]], ['un tabique', [0.0015, 0.002]]];
  function arEmpuje() {
    var conRho = Math.random() < 0.5, k = azar(METALES), s = SUST[k], o = azar(SUMERGIDOS);
    var V = conRho ? azar([0.0002, 0.0005, 0.001, 0.002, 0.003, 0.004, 0.005]) : azar(o[1]), E = r12(1000 * G * V);
    var quien = conRho ? cosa(k) : o[0];
    var en = cap(quien) + ' de ' + con(V, 'm³') + (conRho ? ' ' + rhoEs(s.d) : '') + ' está sumergid' + (/^una /.test(quien) ? 'a' : 'o') + ' por completo en agua. ¿Qué empuje recibe?';
    var falsas = [
      si(1000 * V, { h: con(1000 * V, 'N'), err: 'Faltó g: ' + RHO + 'V = ' + con(1000 * V, 'kg') + ' es la masa del agua desalojada; su peso es ' + con(E, 'N') + '.' }),
      conRho ? si(s.d * G * V, { h: con(s.d * G * V, 'N'), err: 'En el empuje va la densidad del fluido, el agua, no la del cuerpo: eso es su peso.' }) : null,
      { h: '0' + NB + 'N', err: 'Aunque se hunda, el agua lo empuja hacia arriba: E = ' + RHO + 'gV.' },
      si(E * 10, { h: con(E * 10, 'N'), err: 'Revisa la cuenta: E = 1,000 × 10 × ' + fmt(V) + ' = ' + con(E, 'N') + '.' }),
      si(E / 10, { h: con(E / 10, 'N'), err: 'Revisa la cuenta: E = 1,000 × 10 × ' + fmt(V) + ' = ' + con(E, 'N') + '.' })
    ];
    return {
      en: en, ok: con(E, 'N'), falsas: falsas,
      pasos: ['E = ' + RHO + 'gV, con la densidad del agua: 1,000 × 10 × ' + fmt(V) + ' = ' + b(con(E, 'N')) + '.'],
      datos: { tipo: 'E', d: 1000, V: V }
    };
  }
  // Nivel 1: flota o se hunde, por la densidad.
  function arFlota() {
    var k = azar(SOLIDOS), l = azar(LIQUIDOS), s = SUST[k], liq = SUST[l];
    if (s.d === liq.d) return null;
    var flota = s.d < liq.d;
    var en = cap(cosa(k)) + ' ' + rhoEs(s.d) + ' se suelta en ' + (l === 'mar' ? 'el mar' : l === 'agua' ? 'agua' : liq.n) + ' ' + rhoEs(liq.d) + '. ¿Flota o se hunde?';
    var O = [
      ['Flota', 'Es más denso que el ' + (l === 'mar' ? 'agua de mar' : liq.n) + ': se hunde.'],
      ['Se hunde', 'Es menos denso que el ' + (l === 'mar' ? 'agua de mar' : liq.n) + ': flota.'],
      ['Queda a media agua', 'Eso pasa sólo si las dos densidades son iguales.'],
      ['Depende de su tamaño', 'No depende de lo grande ni de lo pesado: decide la densidad.']
    ];
    var ok = flota ? 'Flota' : 'Se hunde';
    return deTexto(en, ok, O.filter(function (o) { return o[0] !== ok; }),
      [fmt(s.d) + (flota ? ' &lt; ' : ' &gt; ') + fmt(liq.d) + ': es ' + (flota ? 'menos' : 'más') + ' denso que el líquido, ' + b(ok.toLowerCase()) + '.'],
      { tipo: 'flota', d: s.d, dl: liq.d });
  }
  // Nivel 1 y 2: lo que flota recibe un empuje igual a su peso.
  var FLOTANTES = [['un barco de juguete', [50, 150, 200, 250, 300, 500]], ['un patito de hule', [20, 30, 50, 80]], ['una pelota', [60, 100, 150, 250, 450]],
    ['un trozo de madera', [100, 200, 300, 600, 800]], ['una botella vacía', [20, 30, 50]]];
  var FLOTANTES_KG = [['una lancha', [150, 200, 300, 500, 800]], ['un tronco', [20, 40, 50, 80, 120]], ['una boya', [5, 8, 15, 25]], ['un kayak con su remero', [80, 90, 100, 120]]];
  function arFlotando() {
    var enG = Math.random() < 0.55, o = azar(enG ? FLOTANTES : FLOTANTES_KG), m = azar(o[1]);
    var kg = enG ? r12(m / 1000) : m, E = r12(kg * G);
    var en = cap(o[0]) + ' de ' + con(m, enG ? 'g' : 'kg') + ' flota en ' + azar(['el agua', 'un lago', 'una alberca']) + '. ¿Qué empuje recibe?';
    return {
      en: en, ok: con(E, 'N'),
      falsas: [
        enG ? si(m * G, { h: con(m * G, 'N'), err: 'Pasa los gramos a kilos: ' + gaKg(m, true) + '.' }) : si(E * 1000, { h: con(E * 1000, 'N'), err: 'La masa ya está en kilos: E = mg = ' + con(E, 'N') + '.' }),
        si(kg, { h: con(kg, 'N'), err: 'Ésa es la masa en kg; el empuje es igual al peso, mg = ' + con(E, 'N') + '.' }),
        { h: '0' + NB + 'N', err: 'Si flota, el empuje lo sostiene: es igual a su peso.' },
        si(E / 2, { h: con(E / 2, 'N'), err: 'Flota quieto: el empuje es igual a todo su peso, no a la mitad.' })
      ],
      pasos: [(enG ? gaKg(m, true) + '. ' : '') + 'Flota: E = peso = mg = ' + fmt(kg) + ' × 10 = ' + b(con(E, 'N')) + '.'],
      datos: { tipo: 'Eflota', m: kg }
    };
  }
  // Nivel 1: qué cambia el empuje.
  function arConcepto() {
    var tipo = azar(['hondo', 'mismo', 'huevo', 'mismo']);
    if (tipo === 'hondo') {
      return deTexto('Una piedra ya sumergida por completo baja más hondo en una alberca. ¿Qué pasa con el empuje?', 'No cambia', [
        ['Aumenta', 'El empuje depende del volumen sumergido, no de la profundidad: ya está todo adentro.'],
        ['Disminuye', 'El empuje depende del volumen sumergido, que ya no cambia.'],
        ['Se vuelve cero en el fondo', 'Mientras esté en el agua, el agua la empuja: E = ' + RHO + 'gV.']
      ], ['E = ' + RHO + 'gV: el volumen sumergido ya no cambia, así que el empuje ' + b('no cambia') + '.'], { tipo: 'texto' });
    }
    if (tipo === 'huevo') {
      return deTexto('Un huevo se hunde en agua de la llave y flota en agua con mucha sal. ¿Por qué?', 'El agua con sal es más densa', [
        ['El huevo se hace más ligero', 'El huevo no cambia: cambia el líquido.'],
        ['La sal empuja al huevo', 'Lo que cambia es la densidad del agua, que ahora es mayor que la del huevo.'],
        ['El agua con sal es menos densa', 'Al revés: con sal, el agua es más densa.']
      ], ['Con sal, el agua es más densa que el huevo: ' + b('flota') + '.'], { tipo: 'texto' });
    }
    var p = F.barajar(azar([['aluminio', 'plomo'], ['aluminio', 'oro'], ['acero', 'aluminio'], ['cobre', 'aluminio']]));
    return deTexto('Dos cubos del mismo tamaño, uno de ' + SUST[p[0]].n + ' y otro de ' + SUST[p[1]].n + ', están sumergidos en agua. ¿Cuál recibe más empuje?', 'Los dos, el mismo', [
      ['El de ' + SUST[p[0]].n, 'El empuje depende del volumen y de la densidad del agua, no del material del cubo.'],
      ['El de ' + SUST[p[1]].n, 'El empuje depende del volumen y de la densidad del agua, no del material del cubo.'],
      ['El más pesado', 'Pesa más, pero desaloja la misma agua: el mismo empuje.']
    ], ['Desalojan la misma agua: E = ' + RHO + 'gV es ' + b('el mismo') + '.'], { tipo: 'texto' });
  }
  // Nivel 2: el empuje con V en L, mL o cm³, en agua, agua de mar o alcohol.
  var OBJ_V = [['una lata', 'cm³', [250, 350, 400, 500]], ['una piedra', 'cm³', [200, 300, 400, 500, 600, 800]], ['un balón', 'L', [2, 3, 4, 5]],
    ['una botella cerrada', 'mL', [250, 500, 600, 750]], ['una caja cerrada', 'L', [2, 5, 8, 10, 20]]];
  function arEmpujeUnidades(corto) {
    return function () {
      var o = azar(OBJ_V), v = azar(o[2]), u = o[1], V = r12(v * EN_M3[u]);
      var l = azar(['agua', 'agua', 'mar', 'alcohol']), s = SUST[l], E = r12(s.d * G * V);
      if (!limpio(E)) return null;
      var donde = l === 'agua' ? 'agua' : l === 'mar' ? 'el mar ' + rhoEs(1020) : 'alcohol ' + rhoEs(790);
      var en = cap(o[0]) + ' de ' + con(v, u) + ' se sumerge por completo en ' + donde + '. ¿Qué empuje recibe?';
      var falsas = [
        si(s.d * G * v, { h: con(s.d * G * v, 'N'), err: 'Pasa el volumen a m³: ' + aM3(v, u, true) + '.' }),
        u === 'L' ? si(s.d * G * v / 1e6, { h: con(s.d * G * v / 1e6, 'N'), err: 'Un m³ tiene 1,000 L, no 1,000,000.' })
          : si(s.d * G * v / 1000, { h: con(s.d * G * v / 1000, 'N'), err: 'Un m³ tiene 1,000,000 ' + u + ', no 1,000.' }),
        si(s.d * V, { h: con(s.d * V, 'N'), err: 'Faltó g: ' + RHO + 'V es la masa del ' + (l === 'alcohol' ? 'alcohol' : 'agua') + ' desalojada.' }),
        l !== 'agua' ? si(1000 * G * V, { h: con(1000 * G * V, 'N'), err: 'Usa la densidad del líquido en que está: ' + con(s.d, 'kg/m³') + '.' }) : null,
        si(E * 10, { h: con(E * 10, 'N'), err: 'Revisa la cuenta: E = ' + fmt(s.d) + ' × 10 × ' + fmt(V) + '.' })
      ];
      return {
        en: en, ok: con(E, 'N'), falsas: falsas,
        pasos: [aM3(v, u, corto) + '.', 'E = ' + RHO + 'gV = ' + fmt(s.d) + ' × 10 × ' + fmt(V) + ' = ' + b(con(E, 'N')) + '.'],
        datos: { tipo: 'E', d: s.d, V: V }
      };
    };
  }
  // Nivel 2: lo que marca el dinamómetro dentro del agua.
  function arDinamometro(corto) {
    return function () {
      // El peso sale de un metal de la tabla: una pieza de verdad.
      var k = azar(METALES), L = azar([0.1, 0.2, 0.25, 0.4, 0.5, 1, 1.5, 2]), V = r12(L / 1000), E = r12(1000 * G * V);
      var W = r12(SUST[k].d * G * V), R = r12(W - E);
      if (!limpio(W) || !limpio(R) || W > 200) return null;
      var conL = Math.random() < 0.5;
      var en = 'Una pieza pesa ' + con(W, 'N') + ' en el aire y, sumergida en agua, desaloja ' +
        (conL ? con(L, 'L') : con(V, 'm³')) + '. ¿Cuánto marca el dinamómetro?';
      return {
        en: en, ok: con(R, 'N'),
        falsas: [
          { h: con(W + E, 'N'), err: 'El empuje va hacia arriba: se resta, no se suma.' },
          { h: con(E, 'N'), err: 'Ése es el empuje; el dinamómetro marca el peso menos el empuje.' },
          { h: con(W, 'N'), err: 'Adentro del agua marca menos: el agua lo empuja hacia arriba.' },
          si(W - 1000 * V, { h: con(W - 1000 * V, 'N'), err: 'Faltó g en el empuje: E = 1,000 × 10 × ' + fmt(V) + ' = ' + con(E, 'N') + '.' })
        ],
        pasos: [(conL ? (corto ? con(L, 'L') + ' = ' + con(V, 'm³') : LaM3(L)) + '; ' : '') + 'E = 1,000 × 10 × ' + fmt(V) + ' = ' + con(E, 'N') + '.',
          'Marca ' + fmt(W) + ' − ' + fmt(E) + ' = ' + b(con(R, 'N')) + '.'],
        datos: { tipo: 'R', W: W, V: V }
      };
    };
  }
  // Nivel 2: el empuje a partir de las dos lecturas.
  function arDosLecturas() {
    var W = azar([12, 15, 20, 24, 30, 36, 40, 45, 50, 60, 80, 90]), E = azar([2, 3, 4, 5, 6, 8, 10, 12, 15, 20]);
    // Que se hunda y que su densidad, 1,000 × W/E, no pase de la del oro.
    if (W / E < 1.2 || W / E > 19.3) return null;
    var R = W - E;
    var en = 'Un objeto colgado de un dinamómetro marca ' + con(W, 'N') + ' en el aire y ' + con(R, 'N') + ' sumergido en agua. ¿Qué empuje recibe?';
    return {
      en: en, ok: con(E, 'N'),
      falsas: [
        { h: con(W + R, 'N'), err: 'Se restan: el empuje es lo que deja de marcar, ' + fmt(W) + ' − ' + fmt(R) + '.' },
        { h: con(R, 'N'), err: 'Eso es lo que marca en el agua; el empuje es lo que dejó de marcar.' },
        { h: con(W, 'N'), err: 'Ése es su peso; el empuje es lo que dejó de marcar.' },
        si(W / R, { h: con(W / R, 'N'), err: 'Se restan, no se dividen.' })
      ],
      pasos: ['Lectura = peso − empuje: E = ' + fmt(W) + ' − ' + fmt(R) + ' = ' + b(con(E, 'N')) + '.'],
      datos: { tipo: 'E2', W: W, R: R }
    };
  }
  // Nivel 3: de qué material es, por sus dos lecturas.
  function arMaterial() {
    var k = azar(METALES), s = SUST[k];
    var V = azar([0.0001, 0.0002, 0.0005, 0.001, 0.002]), E = r12(1000 * G * V), W = r12(s.d * G * V), R = r12(W - E);
    if (!limpio(W) || !limpio(R)) return null;
    var en = 'Una pieza de metal pesa ' + con(W, 'N') + ' en el aire y ' + con(R, 'N') + ' sumergida en agua. ¿De qué metal es?';
    var nombre = function (x) { return cap(SUST[x].n) + ', ' + con(SUST[x].d, 'kg/m³'); };
    return {
      en: en, ok: nombre(k),
      falsas: METALES.filter(function (x) { return x !== k; }).map(function (x) {
        return { h: nombre(x), err: 'Su densidad es ' + RHO + ' = m/V = ' + fmt(s.d) + NB + 'kg/m³, no ' + fmt(SUST[x].d) + '.' };
      }),
      pasos: ['E = ' + fmt(W) + ' − ' + fmt(R) + ' = ' + con(E, 'N') + '; V = E/(' + RHO + 'g) = ' + fmt(E) + ' ÷ 10,000 = ' + con(V, 'm³') + '.',
        'm = ' + fmt(W) + ' ÷ 10 = ' + con(r12(W / G), 'kg') + '; ' + RHO + ' = ' + fmt(r12(W / G)) + ' ÷ ' + fmt(V) + ' = ' + con(s.d, 'kg/m³') + ': ' + b(s.n) + '.'],
      datos: { tipo: 'metal', W: W, R: R }
    };
  }
  // Nivel 3: el volumen de un cuerpo sumergido, por su empuje.
  function arVolumen() {
    var l = azar(['agua', 'agua', 'mar', 'alcohol']), s = SUST[l];
    var vcm = azar([100, 200, 250, 300, 400, 500, 800, 1000, 2000]), V = r12(vcm / 1e6), E = r12(s.d * G * V);
    if (!limpio(E)) return null;
    var donde = l === 'agua' ? 'agua' : l === 'mar' ? 'el mar ' + rhoEs(1020) : 'alcohol ' + rhoEs(790);
    var en = 'Un objeto sumergido por completo en ' + donde + ' recibe un empuje de ' + con(E, 'N') + '. ¿Qué volumen tiene, en cm³?';
    return {
      en: en, ok: con(vcm, 'cm³'),
      falsas: [
        si(E / s.d * 1e6, { h: con(r12(E / s.d * 1e6), 'cm³'), err: 'Faltó g: V = E/(' + RHO + 'g).' }),
        si(V, { h: con(V, 'cm³'), err: 'Ese número está en m³: ' + con(V, 'm³') + ' = ' + con(vcm, 'cm³') + '.' }),
        si(vcm / 1000, { h: con(vcm / 1000, 'cm³'), err: 'Un m³ tiene 1,000,000 cm³: ' + con(V, 'm³') + ' = ' + con(vcm, 'cm³') + '.' }),
        si(vcm * 10, { h: con(vcm * 10, 'cm³'), err: 'Revisa la cuenta: V = ' + fmt(E) + ' ÷ ' + fmt(s.d * G) + ' = ' + con(V, 'm³') + '.' })
      ],
      pasos: ['V = ' + fr('E', RHO + 'g') + ' = ' + fr(fmt(E), fmt(s.d * G)) + ' = ' + con(V, 'm³') + '.', 'En cm³, × 1,000,000: ' + b(con(vcm, 'cm³')) + '.'],
      datos: { tipo: 'Vsum', d: s.d, E: E }
    };
  }
  // Nivel 3: cuánta agua desaloja lo que flota.
  function arDesaloja() {
    var o = azar(FLOTANTES_KG), m = azar(o[1]), E = m * G, d = 1000, V = r12(E / (d * G));
    if (!limpio(V)) return null;
    var en = cap(o[0]) + ' de ' + con(m, 'kg') + ' flota en ' + azar(['un lago', 'un río', 'una presa']) + '. ¿Qué volumen de agua desaloja?';
    return {
      en: en, ok: con(V, 'm³'),
      falsas: [
        si(E / d, { h: con(E / d, 'm³'), err: 'Faltó g: V = E/(' + RHO + 'g).' }),
        si(m / (d * G), { h: con(m / (d * G), 'm³'), err: 'El empuje es el peso, E = mg = ' + con(E, 'N') + ', no la masa.' }),
        si(m, { h: con(m, 'm³'), err: 'Un kilo de agua ocupa un litro, no un m³: V = ' + con(V, 'm³') + '.' })
      ],
      pasos: ['Flota: E = mg = ' + con(E, 'N') + '.', 'V = ' + fr('E', RHO + 'g') + ' = ' + fr(fmt(E), fmt(d * G)) + ' = ' + b(con(V, 'm³')) + '.'],
      datos: { tipo: 'Vflota', m: m, d: d }
    };
  }
  // Nivel 3: un bloque de metal colgado de un dinamómetro, dentro del agua.
  function arBloque() {
    var k = azar(METALES), s = SUST[k], vcm = azar([100, 200, 250, 300, 400, 500, 1000]), V = r12(vcm / 1e6);
    var W = r12(s.d * G * V), E = r12(1000 * G * V), R = r12(W - E);
    if (!limpio(W) || !limpio(R)) return null;
    var quien = cosa(k);
    var en = cap(quien) + ' de ' + con(vcm, 'cm³') + ' ' + rhoEs(s.d) + ' cuelga de un dinamómetro, sumergid' + (/^una /.test(quien) ? 'a' : 'o') + ' en agua. ¿Cuánto marca?';
    return {
      en: en, ok: con(R, 'N'),
      falsas: [
        si(W + E, { h: con(W + E, 'N'), err: 'El empuje va hacia arriba: se resta.' }),
        si(W, { h: con(W, 'N'), err: 'Ése es su peso en el aire; adentro del agua marca menos.' }),
        si(E, { h: con(E, 'N'), err: 'Ése es el empuje; el dinamómetro marca el peso menos el empuje.' }),
        si(W - E / 10, { h: con(W - E / 10, 'N'), err: 'Faltó g en el empuje: E = 1,000 × 10 × ' + fmt(V) + ' = ' + con(E, 'N') + '.' })
      ],
      pasos: [cm3aM3(vcm) + '; peso: ' + fmt(s.d) + ' × 10 × ' + fmt(V) + ' = ' + con(W, 'N') + '.', 'E = 1,000 × 10 × ' + fmt(V) + ' = ' + con(E, 'N') + '; marca ' + fmt(W) + ' − ' + fmt(E) + ' = ' + b(con(R, 'N')) + '.'],
      datos: { tipo: 'Rbloque', d: s.d, V: V }
    };
  }

  function genArquimedes(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(azar([arEmpuje, arEmpuje, arFlota, arFlota, arFlotando, arConcepto]), 'Arquímedes');
    if (nivel === 2) return intenta(azar([arEmpujeUnidades(true), arEmpujeUnidades(true), arDinamometro(true), arDinamometro(true), arDosLecturas, arFlota]), 'Arquímedes');
    return intenta(azar([arMaterial, arVolumen, arDesaloja, arBloque, arEmpujeUnidades(false)]), 'Arquímedes');
  }

  M.GENERADORES['fluidos-densidad'] = genDensidad;
  M.GENERADORES['fluidos-presion'] = genPresion;
  M.GENERADORES['fluidos-hidrostatica'] = genHidrostatica;
  M.GENERADORES['fluidos-arquimedes'] = genArquimedes;

  // Para las pruebas: los formatos, la tabla y el filtro de lo ya resuelto.
  M.fluidos = {
    fmt: fmt, exacto: exacto, repite: repite, cantidades: cantidades, huella: huella, claveTexto: claveTexto, clave: clave,
    SUST: SUST, YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA
  };
})();
