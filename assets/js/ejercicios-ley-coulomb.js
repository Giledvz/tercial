/*
 * ejercicios-ley-coulomb.js — Física, semana 16: «Carga eléctrica y ley de Coulomb». Generadores para la
 * práctica sin fin y el reto relámpago.
 *
 * Se carga después de ejercicios-motor.js y ejercicios-fisica.js: usa los ayudantes de M.fisica
 * (armar, azar…). Tres generadores, con tres niveles cada uno. Todo sale de la hoja de Gil «Física 10 —
 * Electricidad y magnetismo», hasta la ley de Coulomb: la carga del electrón, q = −1.6 × 10⁻¹⁹ C; las tres
 * formas de electrizar; sus listas de conductores y aislantes; F = K q₁q₂/r² con K = 9 × 10⁹ N·m²/C².
 *
 *   coulomb-carga   la carga.
 *                   1 · el signo (le sobran o le faltan electrones); cómo se electrizó; conductor o
 *                       aislante; cuántos electrones, con la carga en C
 *                   2 · cuántos electrones, con la carga en nC o µC; la carga de n electrones, en C
 *                   3 · al frotar: cuántos electrones pasaron y hacia dónde; la carga de n electrones,
 *                       en nC o µC; cuántos de más o de menos
 *   coulomb-ley     F = K q₁q₂/r², q₂ = F r²/(K q₁) y r² = K q₁q₂/F.
 *                   1 · la fuerza, con las cargas en C y la distancia en m
 *                   2 · la fuerza con µC, nC y cm, que se convierten antes; ¿se atraen o se repelen?
 *                   3 · una carga desconocida, con su signo; la distancia; la fuerza con µC y nC juntos
 *   coulomb-veces   qué pasa con la fuerza.
 *                   1 · si la distancia o una carga cambia (sin números); la fuerza a otra distancia
 *                   2 · si cambia una carga, o una carga y la distancia a la vez
 *                   3 · cuántas veces más grande o más chica; a qué distancia la fuerza vale tanto
 *
 * Números para hacer de cabeza: cargas de 1 a 10 µC o de 10 a 500 nC; distancias de 1 a 100 cm; con
 * cargas en µC, K q₁ q₂ = 9 ab × 10⁻³, y con r de 3, 30 o 300 cm el 9 se cancela. Las fuerzas van de
 * 1 mN a 90 N, con a lo más dos cifras (tres en el nivel 3), en decimal corto o en notación científica
 * con su coeficiente de 1 a menos de 10. Para contar electrones se usa 1.6 × 10⁻¹⁹ C, con números que dan
 * exacto (8 × 10⁻⁹ C son 5 × 10¹⁰ electrones). Cada opción falsa es un error real, con su explicación:
 * no pasar los µC o los cm, dividir entre r y no entre r², (10⁻⁶)(10⁻⁶) = 10³⁶, dar la fuerza con signo,
 * el doble de distancia como la mitad de fuerza, olvidar la raíz… Si un error no da un número limpio,
 * no se ofrece.
 * Lo que la lección ya resuelve no sale aquí, ni los problemas de la hoja: ver YA_RESUELTOS.
 * M.coulomb queda expuesto para las pruebas.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var azar = F.azar;
  var NB = '\u00a0';
  var MENOS = F.MENOS;
  var MU = '\u00b5';
  var UC = MU + 'C';
  var K = 9e9;
  var E = 1.6e-19;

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
  // x = c × 10^e, con 1 ≤ c < 10.
  function partes(x) {
    var s = Math.abs(r12(x)).toExponential(10).split('e');
    return { c: Number(s[0]), e: Number(s[1]) };
  }
  function cifras(x) { return Math.abs(r12(x)).toExponential(10).split('e')[0].replace('.', '').replace(/0+$/, '').length; }
  function exacto(x, dec) {
    var k = Math.pow(10, dec);
    return isFinite(x) && Math.abs(x * k - Math.round(x * k)) < 1e-6 * Math.max(1, Math.abs(x * k));
  }
  function pot(e) { return '10<sup>' + (e < 0 ? MENOS + (-e) : e) + '</sup>'; }
  // Notación científica: 2 × 10⁻⁶ (el coeficiente, de 1 a menos de 10).
  function sci(x) { var p = partes(x); return (x < 0 ? MENOS : '') + fmt(p.c) + ' × ' + pot(p.e); }
  function con(txt, u) { return txt + NB + u; }
  // Un número: en decimal si es corto (de 0.01 a 999, con a lo más tres decimales); si no, en notación científica.
  function corto(x) { var a = Math.abs(x); return a >= 0.01 && a < 1000 && exacto(a, 3); }
  function numTxt(x) { return corto(x) ? fmt(x) : sci(x); }
  function enN(x) { return con(numTxt(x), 'N'); }
  function enC(q) { return con(sci(q), 'C'); }
  function enM(x) { return con(fmt(x), 'm'); }
  function enCm(x) { return con(fmt(x), 'cm'); }
  function limpio(x) { return isFinite(x) && x !== 0 && cifras(x) <= 3; }
  function si(x, falsa) { return limpio(x) ? falsa : null; }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function sub(n) { return '<sub>' + n + '</sub>'; }
  var Q1 = 'q' + sub(1), Q2 = 'q' + sub(2), R2 = 'r<sup>2</sup>';
  var K_TXT = '9 × ' + pot(9);

  // µC → C y cm → m con un paréntesis, como en Conversiones: la unidad que se cancela va tachada.
  function tacha(u) { return '<span class="conv-u conv-u--tachada">' + u + '</span>'; }
  function par(n, d) { return '<span class="conv-pot"><span class="conv-par">(</span>' + fr(n, d) + '<span class="conv-par">)</span></span>'; }
  function expDe(u) { return u === UC ? -6 : -9; }
  function pasaQ(a, u) {
    return fmt(Math.abs(a)) + NB + tacha(u) + ' ' + par(pot(expDe(u)) + NB + 'C', '1' + NB + tacha(u)) + ' = ' + enC(Math.abs(a) * Math.pow(10, expDe(u)));
  }
  function pasaR(c) { return fmt(c) + NB + tacha('cm') + ' ' + par('1' + NB + 'm', '100' + NB + tacha('cm')) + ' = ' + enM(c / 100); }
  // Las mismas, sin paréntesis, para los pasos cortos del reto: «4 µC = 4 × 10⁻⁶ C».
  function cortaQ(a, u) { return con(fmt(Math.abs(a)), u) + ' = ' + enC(Math.abs(a) * Math.pow(10, expDe(u))); }
  function cortaR(c) { return enCm(c) + ' = ' + enM(c / 100); }

  /* ---------- Lo que ya está resuelto en la lección (y en la tarea) no sale aquí ----------
     Huella de un ejercicio: las cantidades con unidad de su enunciado y de su respuesta, ordenadas y
     unidas con «|»: «F:2e0|q:4e-6|q:5e-6|r:3e-1». Las clases son q carga en C, sin signo (los µC y los
     nC pasan a C), r distancia en m (los cm pasan a m), F fuerza en N (los mN pasan a N), n un número de
     electrones y X un número de veces. Cada número se escribe con un entero sin ceros al final y su
     exponente de 10: 2 µC → «q:2e-6»; 30 cm → «r:3e-1»; 10.8 N → «F:108e-1»; 20 N → «F:2e1»;
     5 × 10¹⁰ electrones → «n:5e10». Los datos fijos no cuentan: K = 9 × 10⁹ N·m²/C², la carga del
     electrón (1.6 × 10⁻¹⁹ C) y los 6.24 × 10¹⁸ electrones de un coulomb; tampoco los números sin unidad.
     Una entrada junta todo lo que se dice de un mismo problema, con sus respuestas (y los «así no» de
     la lección). Un ejercicio de aquí la repite si todas sus cantidades (datos y respuesta) están en
     ella, o si sus datos (dos o más, de dos clases distintas) están en ella aunque pregunte otra cosa.
     Una pregunta sin cantidades se compara por su texto: «texto:<enunciado en minúsculas, sin
     etiquetas>». M.coulomb.huella('<enunciado>', '<respuesta>') la arma; para la lección lo hace
     scratch/semana-16/lc-huellas.mjs. */
  var YA_RESUELTOS = [
    // Idea central: un globo con −8 × 10⁻⁹ C tiene 5 × 10¹⁰ electrones de más.
    'n:5e10|q:8e-9',
    // La escena (y el «Cuidado»): 2 µC y 6 µC a 10, 20 y 30 cm: 10.8 N, 2.7 N y 1.2 N; con −6 µC, 1.2 N
    // y 2.7 N; al doble de distancia, 2.7 N y no 5.4 N.
    'F:108e-1|F:12e-1|F:27e-1|F:54e-1|q:2e-6|q:6e-6|r:1e-1|r:2e-1|r:3e-1',
    // La regla: 4 µC y 5 µC a 30 cm: F = 0.18/0.09 = 2 N.
    'F:2e0|q:4e-6|q:5e-6|r:3e-1',
    // Ejemplo 1: 3 µC y −6 µC a 9 cm: se atraen con 20 N.
    'F:2e1|q:3e-6|q:6e-6|r:9e-2',
    // Ejemplo 2: −5 µC atrae a otra a 15 cm con 4 N: la otra vale 2 µC y es positiva.
    'F:4e0|q:2e-6|q:5e-6|r:15e-2'
  ];
  // La hoja de Gil «Física 10 — Electricidad y magnetismo» (examenes-pdf/fisica-10.html): sus tres
  // problemas de Coulomb, con sus respuestas exactas. Tampoco salen aquí: es la hoja que el grupo
  // resuelve a mano.
  var DE_LA_HOJA = [
    // 2 C y 4 C a 30 cm: F = 8 × 10¹¹ N.
    'F:8e11|q:2e0|q:4e0|r:3e-1',
    // 3 × 10⁻⁶ C y 4 × 10⁻⁶ C a 50 cm: F = 0.432 N.
    'F:432e-3|q:3e-6|q:4e-6|r:5e-1',
    // 2 × 10⁻⁶ C a 60 cm, se rechazan con 0.3 N: la otra vale 6 × 10⁻⁶ C, positiva.
    'F:3e-1|q:2e-6|q:6e-6|r:6e-1'
  ];
  // La tarea del cuaderno (examenes-pdf/tarea-ley-coulomb.html): 158 huellas, de sus 158 ejercicios
  // (scratch/tareas/cuaderno/ley-coulomb/excluir-practica.json), armadas igual que las de arriba.
  var EN_LA_TAREA = [
    'F:125e-1|F:5e1|r:1e-1', 'F:12e-2|F:6e-1', 'F:135e-2|F:135e10|q:6e-6|q:9e-6|r:6e-1',
    'F:14e-1|q:2e-6|q:7e-6|r:3e-1', 'F:14e-2|q:5e-8|q:7e-6|r:15e-2', 'F:14e0|F:28e0', 'F:14e0|F:35e-1|r:4e-2|r:8e-2',
    'F:14e0|F:42e0', 'F:14e0|q:5e-6|q:7e-6|r:15e-2', 'F:15e-1|F:45e-2|q:15e-7|q:1e-5|r:3e-1',
    'F:15e-1|q:25e-8|q:6e-7|r:3e-2', 'F:15e-2|q:15e-7|q:4e-6|r:6e-1', 'F:15e0|q:6e-6|q:9e-6|r:18e-2',
    'F:1e0|F:25e0|r:1e-1|r:5e-1', 'F:1e0|q:25e-7|q:4e-6|r:3e-1', 'F:1e0|q:25e-7|q:9e-6|r:45e-2',
    'F:1e1|F:25e-1|r:2e-1|r:4e-1', 'F:1e1|F:4e1|r:18e-2|r:9e-2', 'F:21e-1|q:3e-6|q:7e-6|r:3e-1',
    'F:225e-2|F:25e-2|r:12e-2|r:4e-2', 'F:25e-1|q:1e-5|q:25e-9|r:3e-2', 'F:25e-1|q:3e-6|r:18e-2',
    'F:25e-2|F:25e-2|q:25e-7|q:9e-6|r:9e-1', 'F:25e-2|q:25e-8|q:9e-7|r:9e-2', 'F:25e0|q:25e-7|q:4e-6|r:6e-2',
    'F:27e-2|q:4e-8|q:75e-9|r:1e-2', 'F:28e-1|F:63e-1', 'F:28e-1|F:7e-1|r:25e-2|r:5e-1',
    'F:28e-1|q:4e-8|q:7e-6|r:3e-2', 'F:32e-1|q:8e-6|q:9e-6|r:45e-2', 'F:35e-1|q:5e-6|q:7e-6|r:3e-1',
    'F:35e0|q:7e-6|q:8e-6|r:12e-2', 'F:3e-1|q:15e-7|q:2e-6|r:3e-1', 'F:3e0|F:75e0|r:3e-1|r:6e-2',
    'F:3e0|q:15e-7|q:2e-7|r:3e-2', 'F:3e0|q:15e-7|q:5e-6|r:15e-2', 'F:3e0|q:4e-7|q:75e-8|r:3e-2',
    'F:3e1|q:3e-6|q:9e-6|r:9e-2', 'F:45e-2|q:45e-9|q:4e-6|r:6e-2', 'F:45e-2|q:4e-6|q:8e-6|r:8e-1',
    'F:45e-2|q:6e-7|q:75e-9|r:3e-2', 'F:4e-2|q:6e-7|q:6e-8|r:9e-2', 'F:54e-1|q:25e-8|q:6e-6|r:5e-2',
    'F:54e-2|q:15e-7|q:1e-5|r:5e-1', 'F:54e-2|q:25e-7|q:6e-6|r:5e-1', 'F:56e-1|F:56e-5|q:7e-6|q:8e-6|r:3e-1',
    'F:56e-1|q:7e-6|q:8e-8|r:3e-2', 'F:5e-1|q:25e-7|q:2e-6|r:3e-1', 'F:5e-1|q:25e-7|q:8e-6|r:6e-1',
    'F:5e-1|q:2e-6|q:9e-7|r:18e-2', 'F:5e-1|q:5e-6|q:9e-6|r:9e-1', 'F:5e-1|q:5e-8|q:9e-6|r:9e-2',
    'F:5e-3|q:25e-8|q:2e-7|r:3e-1|r:3e-1', 'F:5e0|q:15e-7|q:3e-6|r:9e-2', 'F:5e0|q:2e-6|q:9e-6|r:18e-2',
    'F:63e-1|q:4e-6|q:7e-6|r:2e-1', 'F:63e0|F:7e0|r:15e-2|r:5e-2', 'F:6e-1|q:15e-7|q:1e-6|r:15e-2',
    'F:75e-1|q:15e-7|q:2e-6|r:6e-2', 'F:75e-1|q:15e-7|q:8e-6|r:12e-2', 'F:7e-1|q:7e-6|q:9e-6|r:9e-1',
    'F:7e0|q:25e-7|q:7e-6|r:15e-2', 'F:7e1|q:1e-6|q:7e-6|r:3e-2', 'F:81e-1|q:1e-6|q:9e-6|r:1e-1',
    'F:8e-1|q:1e-5|q:5e-6|r:75e-2', 'F:9e-1|q:25e-8|q:4e-8|r:1e-2', 'F:9e-1|q:7e-6|q:7e-6|r:7e-1',
    'F:9e1|q:1e-6|q:9e-6|r:3e-2', 'X:16e0|r:28e-2|r:7e-2', 'X:25e0|X:5e0|r:35e-2|r:7e-2', 'n:11e11|q:176e-9',
    'n:15e11|q:24e-8|q:24e-8', 'n:15e9|q:24e-10', 'n:175e10|q:28e-8', 'n:275e11|q:44e-7', 'n:275e8|q:44e-10',
    'n:325e11|q:52e-7', 'n:35e10|q:56e-9', 'n:35e9|n:896e-30|q:56e-10', 'n:375e10|q:6e-7', 'n:45e11|q:72e-8',
    'n:525e8|q:84e-10', 'n:625e7|q:1e-9', 'n:65e10|q:104e-9', 'n:75e8|q:12e-10', 'n:7e12|q:112e-8',
    'n:8e10|q:128e-10', 'n:9e10|q:144e-10', 'q:12e-7|q:12e-7', 'q:15e-8|q:15e-8', 'q:15e-9|q:45e-9', 'q:1e-5|q:1e-5',
    'q:1e-9|q:9e-6', 'q:25e-7|q:25e-7', 'q:25e-8|q:25e-8', 'q:2e-7|q:2e-7', 'q:2e-9|q:2e-9', 'q:2e-9|q:8e-9',
    'q:35e-8|q:35e-8', 'q:35e-9|q:35e-9', 'q:3e-6|q:3e-6', 'q:3e-6|q:5e-6', 'q:3e-8|q:75e-10', 'q:3e-9|q:7e-9',
    'q:45e-10|q:45e-10', 'q:4e-9|q:4e-9', 'q:5e-6|q:5e-6', 'q:6e-6|q:6e-6', 'q:6e-8|q:6e-8', 'q:7e-9|q:7e-9',
    'q:8e-7|q:8e-7', 'q:9e-7|q:9e-7',
    'texto:al quitarte un suéter de lana en un día seco, oyes chasquidos y se te paran los pelos del brazo.',
    'texto:con un alambre de cobre unes una esfera cargada y otra neutra, y las dos quedan cargadas.',
    'texto:dos cuerpos se repelen, y uno es positivo. ¿qué signo tiene el otro?',
    'texto:dos esferas de metal que se cargaron al tocar la misma esfera negativa.',
    'texto:dos reglas de plástico frotadas con el mismo trapo de lana.', 'texto:el mango de madera de una sartén.',
    'texto:el papel aluminio que envuelve una torta.',
    'texto:frotas la punta de un popote de plástico y la carga no pasa del lugar que frotaste.',
    'texto:la banqueta de cemento.',
    'texto:la esfera a repele a la b, y la b atrae a la c, que es positiva. ¿qué signo tiene la a?',
    'texto:la seda que le quitó electrones a un vidrio.', 'texto:los contactos de oro de un chip.',
    'texto:pasas una regla frotada sobre tu amiga, sin tocarla, y su pelo se levanta.',
    'texto:q1 → 2q1, q2 → 3q2 f → □', 'texto:q1 → 2q1, r → 2r f → □', 'texto:q1 → 3q1 f → □',
    'texto:q1 → 3q1, q2 → 3q2 r → 3r, f → □', 'texto:r → 4r f → □', 'texto:r → 5r f → □',
    'texto:sacas la ropa de la secadora y los calcetines salen pegados a una playera.',
    'texto:te deslizas sobre el asiento del coche y, al bajarte, sientes un toque al cerrar la puerta.',
    'texto:tocas la esfera de un generador, parado en un banco de plástico, y se te levanta el pelo.',
    'texto:tocas un extremo de una barra de cobre con un globo cargado y la carga se reparte por toda la barra.',
    'texto:un gato se acurruca en una cobija de lana y, al acariciarlo, le saltan chispitas.',
    'texto:un peine con menos electrones que protones.', 'texto:un suéter que perdió electrones al frotarlo.',
    'texto:una bandera de tela.',
    'texto:una barra de plástico con electrones de más y una bolita de unicel positiva.',
    'texto:una bolita a la que le pasaron electrones.',
    'texto:una bolita de papel aluminio toca la esfera cargada de un generador y sale disparada.',
    'texto:una charola de plata.', 'texto:una esfera con electrones de más y otra con electrones de menos.',
    'texto:una esfera que le cedió electrones a otra.',
    'texto:una gota de agua cargada cae sobre una esfera de metal neutra, y la esfera queda cargada.',
    'texto:una gota de nube con electrones de más.', 'texto:una hoja con tantos electrones como protones.',
    'texto:una lata vacía rueda hacia un tubo de plástico frotado que acercas sin tocarla.',
    'texto:una medalla de bronce.', 'texto:una moneda sin electrones de más ni de menos.',
    'texto:una pantalla a la que le faltan electrones.',
    'texto:una pantalla recién limpiada jala el polvo del aire sin tocarlo. ¿cómo se electriza el polvo?',
    'texto:una regla de plástico que ganó electrones.',
    'texto:una tira de papel aluminio colgada de un hilo se inclina hacia un globo cargado que pasa cerca.',
    'texto:una varilla de vidrio frotada con seda, y esa misma seda.',
    'texto:«la varilla de vidrio quedó positiva porque la seda le pasó protones.»',
    'texto:¿por qué un cable lleva cobre por dentro y un forro de plástico por fuera?'
  ];

  function clave(x) {
    var s = Math.abs(r12(x)).toExponential(10).split('e');
    var dig = s[0].replace('.', '').replace(/0+$/, '') || '0';
    return dig + 'e' + (Number(s[1]) - (dig.length - 1));
  }
  function plano(html) {
    return String(html || '').replace(/<svg[\s\S]*?<\/svg>/g, ' ')
      .replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<\/?sub>/g, '').replace(/<[^>]+>/g, ' ')
      .replace(/[\u00a0\u202f]/g, ' ').replace(/\u2212/g, '-').replace(/\s+/g, ' ');
  }
  var UNIDADES = { '\u00b5C': ['q', 1e-6], '\u03bcC': ['q', 1e-6], nC: ['q', 1e-9], C: ['q', 1], cm: ['r', 0.01], m: ['r', 1], N: ['F', 1], mN: ['F', 1e-3], electrones: ['n', 1], veces: ['X', 1] };
  var RE = /(?<![\d.,^])(?:(\d+(?:\.\d+)?) ?× ?)?10\^(-?\d+) ?([\u00b5\u03bc]C|nC|C|N|electrones)(?![\w\u00c0-\u024f\u00b7\/\u00b2^])|(?<![\d.,^])(?<!\^-)(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?) ?([\u00b5\u03bc]C|nC|mN|cm|C|m|N|electrones|veces)(?![\w\u00c0-\u024f\u00b7\/\u00b2^])/g;
  // Las cantidades con unidad de un texto: ['q:2e-6', 'r:3e-1', …]. Los pasos nunca entran aquí, sólo
  // el enunciado y la respuesta.
  function cantidades(html) {
    var t = plano(html), out = [], m;
    RE.lastIndex = 0;
    while ((m = RE.exec(t))) {
      var v, u;
      if (m[3]) { v = (m[1] ? Number(m[1]) : 1) * Math.pow(10, Number(m[2])); u = m[3]; }
      else { v = Number(m[4].replace(/,/g, '')); u = m[5]; }
      var d = UNIDADES[u];
      v = r12(v * d[1]);
      if (d[0] === 'q' && v === 1.6e-19) continue;
      if (d[0] === 'n' && (v === 6.24e18 || v === 6.25e18)) continue;
      out.push(d[0] + ':' + clave(v));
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
  // De cabeza: cada número del enunciado y de la respuesta, con a lo más tres cifras significativas
  // (los exponentes de 10 no cuentan).
  function deCabeza(q) {
    var t = plano(q.en + ' ' + q.ok).replace(/\^-?\d+/g, ' ');
    var nums = t.match(/\d[\d,]*(?:\.\d+)?/g) || [];
    return nums.every(function (n) {
      var s = n.replace(/,/g, '').replace('.', '').replace(/^0+/, '').replace(/0+$/, '');
      return s.length <= 3;
    });
  }
  function intenta(fn, tema) {
    var p = null, respaldo = null;
    for (var i = 0; i < 600; i++) {
      var q = fn();
      if (!q || !deCabeza(q) || !suficientes(q)) continue;
      if (!repite(q)) { p = q; break; }
      respaldo = respaldo || q;
    }
    return arma(p || respaldo, tema);
  }
  function nivelValido(n) { return n === 2 || n === 3 ? n : 1; }
  function elige(lista) { return azar(lista); }
  // Los errores de potencia de 10: diez veces más o diez veces menos.
  function deslices(x, txt, bien) {
    return [
      si(x * 10, { h: txt(x * 10), err: 'Revisa las potencias de 10: ' + bien + '.' }),
      si(x / 10, { h: txt(x / 10), err: 'Revisa las potencias de 10: ' + bien + '.' })
    ];
  }

  /* ==================================================================
     coulomb-carga · la carga eléctrica
     ================================================================== */
  // Cuerpos que se cargan, con el signo que les da el frotamiento de todos los días (0: cualquiera).
  var CUERPOS = [
    { x: 'un globo frotado', s: -1 }, { x: 'un peine de plástico', s: -1 }, { x: 'una barra de plástico frotada', s: -1 },
    { x: 'una varilla de vidrio frotada', s: 1 }, { x: 'una esfera de metal', s: 0 }, { x: 'una bolita de unicel', s: 0 },
    { x: 'la esfera de un laboratorio', s: 0 }
  ];
  function cuerpo(signo) { return azar(CUERPOS.filter(function (c) { return c.s === 0 || c.s === signo; })); }
  // Números de electrones que dan cargas exactas: n = m × 10^e, con 1.6 m de a lo más dos cifras.
  var N_M = [1, 1.25, 2, 2.5, 3, 4, 5, 6, 7.5];
  function electrones() {
    var n = r12(azar(N_M) * Math.pow(10, azar([10, 11, 12, 13])));
    var q = r12(n * E);
    if (q < 1e-9 || q > 1e-5) return null;
    return { n: n, q: q };
  }
  // La carga en nC o en µC, la que se lea mejor (de 1 a 999 nC; de ahí, en µC).
  function enUnidad(q) {
    var a = Math.abs(q);
    if (a >= 1e-6 && exacto(a / 1e-6, 2)) return { a: r12(q / 1e-6), u: UC };
    if (a >= 1e-9 && a < 1e-6 && exacto(a / 1e-9, 1)) return { a: r12(q / 1e-9), u: 'nC' };
    return null;
  }
  function qTxt(c) { return con(fmt(c.a), c.u); }
  function nTxt(n) { return con(sci(n), 'electrones'); }
  // n = q / (1.6 × 10⁻¹⁹ C), con los números y las potencias por separado.
  function cuentaN(q, n) {
    var p = partes(q), m = r12(p.c / 1.6);
    var exp = '10<sup>' + (p.e < 0 ? MENOS + (-p.e) : p.e) + ' + 19</sup>';
    return 'n = ' + fr(sci(Math.abs(q)), '1.6 × ' + pot(-19)) + ' = (' + fmt(p.c) + ' ÷ 1.6) × ' + exp + ' = ' +
      (m < 1 ? fmt(m) + ' × ' + pot(p.e + 19) + ' = ' : '') + '<b>' + nTxt(n) + '</b>';
  }

  // Nivel 1: el signo. Le sobran o le faltan electrones.
  var SIGNO_OPC = {
    neg: { h: 'Negativa', err: 'Los electrones son negativos: con electrones de más, el cuerpo es negativo.' },
    pos: { h: 'Positiva', err: 'Con electrones de menos, el cuerpo es positivo.' },
    neutra: { h: 'Ninguna: es neutra', err: 'Sería neutra con los electrones y los protones parejos.' },
    nose: { h: 'No se puede saber', err: 'Sí se puede: electrones de más, negativa; de menos, positiva.' }
  };
  function caSigno() {
    var sobran = Math.random() < 0.5, c = cuerpo(sobran ? -1 : 1);
    var en = cap(azar([
      'a ' + c.x + ' le ' + (sobran ? 'sobran' : 'faltan') + ' electrones. ¿Qué carga tiene?',
      c.x + ' tiene ' + (sobran ? 'más' : 'menos') + ' electrones que protones. ¿Qué carga tiene?'
    ]));
    var ok = sobran ? 'neg' : 'pos';
    var falsas = ['neg', 'pos', 'neutra', 'nose'].filter(function (k) { return k !== ok; }).map(function (k) {
      var o = SIGNO_OPC[k];
      return { h: o.h, err: k === 'neg' || k === 'pos' ? (sobran ? 'Le sobran electrones, que son negativos: es negativa.' : 'Le faltan electrones: le quedan más protones, así que es positiva.') : o.err };
    });
    return { en: en, ok: SIGNO_OPC[ok].h, falsas: falsas, pasos: [sobran ? 'Con electrones de más, <b>negativa</b>.' : 'Con electrones de menos, <b>positiva</b>.'], datos: { tipo: 'signo', sobran: sobran } };
  }
  // Nivel 1: qué le pasó a un cuerpo que quedó positivo o negativo.
  function caQuePaso() {
    var pos = Math.random() < 0.5, c = cuerpo(pos ? 1 : -1);
    var en = cap(c.x) + ' quedó con carga ' + (pos ? 'positiva' : 'negativa') + '. ¿Qué le pasó?';
    var O = {
      pe: { h: 'Perdió electrones', err: pos ? '' : 'Si perdiera electrones, quedaría positiva.' },
      ge: { h: 'Ganó electrones', err: pos ? 'Si ganara electrones, quedaría negativa.' : '' },
      gp: { h: 'Ganó protones', err: 'Los protones no se mueven de su núcleo: sólo pasan electrones.' },
      pp: { h: 'Perdió protones', err: 'Los protones no se mueven de su núcleo: sólo pasan electrones.' }
    };
    var ok = pos ? 'pe' : 'ge';
    return {
      en: en, ok: O[ok].h,
      falsas: ['pe', 'ge', 'gp', 'pp'].filter(function (k) { return k !== ok; }).map(function (k) { return O[k]; }),
      pasos: [pos ? 'Positivo es que le faltan electrones: <b>perdió electrones</b>. Los protones no se mueven.' : 'Negativo es que le sobran electrones: <b>ganó electrones</b>.'],
      datos: { tipo: 'quePaso', pos: pos }
    };
  }
  // Nivel 1: cómo se electrizó.
  var FORMAS = {
    frotamiento: ['Frotas un globo en tu pelo.', 'Te peinas el pelo seco con un peine de plástico.', 'Frotas una varilla de vidrio con un pañuelo de seda.',
      'Caminas sobre una alfombra y, al tocar la perilla de la puerta, salta una chispita.', 'Frotas una barra de plástico con un trapo de lana.'],
    contacto: ['Tocas una esfera de metal neutra con otra que tiene electrones de más.', 'Una esfera cargada toca a otra que estaba neutra, y las dos quedan cargadas.',
      'Con una barra cargada tocas una bolita de unicel, y la bolita queda cargada.'],
    induccion: ['Acercas un globo cargado a unos papelitos, sin tocarlos, y los levanta.', 'Acercas un peine cargado a un chorrito de agua, sin tocarlo, y el chorrito se dobla.',
      'Acercas una barra cargada a una esfera de metal, sin tocarla.']
  };
  var FORMA_H = { frotamiento: 'Por frotamiento', contacto: 'Por contacto', induccion: 'Por inducción', no: 'No se electriza' };
  var FORMA_ERR = {
    frotamiento: 'Por frotamiento es al frotar dos cuerpos: uno le arranca electrones al otro.',
    contacto: 'Por contacto es cuando un cuerpo cargado toca a otro y le pasa electrones.',
    induccion: 'Por inducción es sin tocarlo: sólo se acerca un cuerpo cargado.',
    no: 'Sí se electriza: '
  };
  function caForma() {
    var forma = azar(['frotamiento', 'frotamiento', 'contacto', 'induccion']);
    var sit = azar(FORMAS[forma]);
    var en = sit + ' ' + azar(['¿Cómo se electriza?', '¿De qué forma se electriza?']);
    var explica = { frotamiento: 'al frotarse, uno gana electrones y el otro los pierde.', contacto: 'al tocarse, uno le pasa electrones al otro.', induccion: 'sin tocarlo, sus electrones se reacomodan.' }[forma];
    var falsas = ['frotamiento', 'contacto', 'induccion', 'no'].filter(function (k) { return k !== forma; }).map(function (k) {
      return { h: FORMA_H[k], err: k === 'no' ? FORMA_ERR.no + explica : FORMA_ERR[k] };
    });
    return { en: en, ok: FORMA_H[forma], falsas: falsas, pasos: [cap(FORMA_H[forma].toLowerCase()) + ': ' + explica], datos: { tipo: 'forma', forma: forma } };
  }
  // Conductor o aislante: las listas de la hoja.
  var CONDUCTORES = ['cobre', 'oro', 'plata', 'bronce', 'aluminio'];
  var ARTICULO = { cobre: 'El', oro: 'El', plata: 'La', bronce: 'El', aluminio: 'El', madera: 'La', 'plástico': 'El', tela: 'La', cemento: 'El' };
  var AISLANTES = ['madera', 'plástico', 'tela', 'cemento'];
  var USOS = [
    { en: 'Quieres pasar la carga de una esfera a otra con un alambre. ¿De qué material lo haces?', cond: true },
    { en: 'Necesitas un cable que lleve la corriente de la pared a una lámpara. ¿De qué material es el alambre?', cond: true },
    { en: 'Frotas un solo punto de una esfera y la carga se reparte por toda su superficie. ¿De qué puede ser la esfera?', cond: true },
    { en: '¿Cuál de estos materiales es un buen conductor de la electricidad?', cond: true },
    { en: 'Vas a hacer el mango de unas pinzas para electricista. ¿De qué material lo haces?', cond: false },
    { en: 'Una esfera cargada debe quedarse con su carga. ¿De qué material haces su soporte?', cond: false },
    { en: 'Frotas un punto de un objeto y la carga se queda sólo en ese punto. ¿De qué puede ser el objeto?', cond: false },
    { en: '¿Cuál de estos materiales es aislante?', cond: false }
  ];
  function barajados(lista, k) { return F.barajar(lista).slice(0, k); }
  function caConductor() {
    var u = azar(USOS);
    var ok = azar(u.cond ? CONDUCTORES : AISLANTES);
    var otros = barajados(u.cond ? AISLANTES : CONDUCTORES, 3);
    return {
      en: u.en, ok: cap(ok),
      falsas: otros.map(function (m) {
        return { h: cap(m), err: ARTICULO[m] + ' ' + m + (u.cond ? ' es aislante: la carga se queda donde la pusiste.' : ' es conductor: la carga se reparte y se va por él.') };
      }),
      pasos: [(u.cond ? 'Conductores' : 'Aislantes') + ' de la hoja: ' + (u.cond ? CONDUCTORES : AISLANTES).join(', ') + '. Aquí, <b>' + ok + '</b>.'],
      datos: { tipo: 'material', cond: u.cond, ok: ok }
    };
  }
  // Cuántos electrones: con la carga en C (nivel 1) o en nC o µC (nivel 2 y 3).
  function caCuantos(enUnidades) {
    return function () {
      var x = electrones(); if (!x) return null;
      var signo = Math.random() < 0.5 ? -1 : 1, q = signo * x.q, c = cuerpo(signo);
      var u = enUnidades ? enUnidad(q) : null;
      if (enUnidades && !u) return null;
      var dicho = u ? qTxt(u) : enC(q);
      var p = partes(x.q), e = p.e;
      var en = cap(c.x) + ' tiene una carga de ' + dicho + '. ' + (signo < 0 ? '¿Cuántos electrones tiene de más?' : '¿Cuántos electrones le faltan?');
      var bien = cuentaN(x.q, x.n).replace(/<\/?b>/g, '');
      var falsas = [
        si(x.n * 1e-38, { h: nTxt(x.n * 1e-38), err: 'Al dividir potencias, los exponentes se restan: ' + pot(e) + ' ÷ ' + pot(-19) + ' = ' + pot(e + 19) + '.' }),
        si(x.q * E, { h: nTxt(x.q * E), err: 'Se divide entre la carga de un electrón, no se multiplica: ' + bien + '.' }),
        si(1 / x.n, { h: nTxt(1 / x.n), err: 'Volteaste la fracción: n = ' + fr('q', '1.6 × ' + pot(-19) + NB + 'C') + '.' })
      ].concat(deslices(x.n, nTxt, bien));
      if (signo < 0) falsas.push({ h: con(sci(-x.n), 'electrones'), err: 'Un número de electrones no lleva signo: el ' + MENOS + ' de la carga dice que le sobran.' });
      if (u) {
        falsas.push(si(x.n * (u.u === 'nC' ? 1e9 : 1e6), { h: nTxt(x.n * (u.u === 'nC' ? 1e9 : 1e6)), err: 'Pasa la carga a coulombs: ' + cortaQ(u.a, u.u) + '.' }));
        if (u.u === 'nC') falsas.push(si(x.n * 1e3, { h: nTxt(x.n * 1e3), err: 'Un nC es ' + pot(-9) + NB + 'C, no ' + pot(-6) + NB + 'C.' }));
      }
      var pasos = (u ? [cortaQ(u.a, u.u) + ', sin el signo.'] : []).concat([cuentaN(x.q, x.n) + ' ' + (signo < 0 ? 'de más' : 'de menos') + '.']);
      return { en: en, ok: nTxt(x.n), falsas: falsas, pasos: pasos, datos: { tipo: 'n', q: q } };
    };
  }
  // La carga de n electrones de más o de menos: en C (nivel 2) o en nC o µC (nivel 3).
  function caCargaDeN(enUnidades) {
    return function () {
      var x = electrones(); if (!x) return null;
      var sobran = Math.random() < 0.5, signo = sobran ? -1 : 1, c = cuerpo(signo), q = signo * x.q;
      var u = enUnidades ? enUnidad(q) : null;
      if (enUnidades && !u) return null;
      var dice = function (v) {
        if (!u) return enC(v);
        return con(fmt(r12(v / Math.pow(10, expDe(u.u)))), u.u);
      };
      var en = cap(azar(['a ' + c.x + ' le ' + (sobran ? 'sobran ' : 'faltan ') + nTxt(x.n) + '.', c.x + ' tiene ' + nTxt(x.n) + (sobran ? ' de más.' : ' de menos.')])) +
        ' ¿Qué carga tiene' + (u ? ', en ' + u.u + '?' : '?');
      var pn = partes(x.n);
      var falsas = [
        { h: dice(-q), err: sobran ? 'Le sobran electrones, que son negativos: su carga es negativa.' : 'Le faltan electrones: su carga es positiva.' },
        si(x.n / E, { h: enC(signo * x.n / E), err: 'Se multiplica por la carga de un electrón: q = n × 1.6 × ' + pot(-19) + NB + 'C.' }),
        si(x.q * 1e38, { h: enC(signo * x.q * 1e38), err: 'Al multiplicar potencias, los exponentes se suman: ' + pot(pn.e) + ' · ' + pot(-19) + ' = ' + pot(pn.e - 19) + '.' }),
        si(x.n * 1e-19, { h: dice(signo * x.n * 1e-19), err: 'Falta multiplicar por 1.6: cada electrón lleva 1.6 × ' + pot(-19) + NB + 'C.' })
      ];
      if (u) falsas.push({ h: enC(q).replace('C', u.u), err: 'Eso está en coulombs: ' + enC(q) + ' = ' + dice(q) + '.' });
      else { falsas.push(si(x.q * 10, { h: enC(signo * x.q * 10), err: 'Revisa el exponente: ' + fmt(pn.c) + ' × 1.6 = ' + fmt(pn.c * 1.6) + '.' })); }
      var pasos = ['q = n × 1.6 × ' + pot(-19) + NB + 'C = ' + fmt(pn.c) + ' × 1.6 × ' + pot(pn.e) + ' · ' + pot(-19) + ' = ' + enC(x.q) + '.',
        (sobran ? 'Le sobran: es negativa' : 'Le faltan: es positiva') + ', <b>' + dice(q) + '</b>.'];
      return { en: en, ok: dice(q), falsas: falsas, pasos: pasos, datos: { tipo: 'qDeN', n: x.n, sobran: sobran, u: u ? u.u : 'C' } };
    };
  }
  // Nivel 3: al frotar, cuántos electrones pasaron y hacia dónde.
  var FROTES = [
    { a: 'una barra de plástico', b: 'un trapo de lana', A: 'la barra', B: 'la lana', s: -1 },
    { a: 'un globo', b: 'tu pelo', A: 'el globo', B: 'tu pelo', s: -1 },
    { a: 'un peine de plástico', b: 'tu pelo', A: 'el peine', B: 'tu pelo', s: -1 },
    { a: 'una varilla de vidrio', b: 'un pañuelo de seda', A: 'la varilla', B: 'la seda', s: 1 }
  ];
  function a_(x) { return x.indexOf('el ') === 0 ? 'al ' + x.slice(3) : 'a ' + x; }
  function de_(x) { return x.indexOf('el ') === 0 ? 'del ' + x.slice(3) : 'de ' + x; }
  function caFrota() {
    var f = azar(FROTES), x = electrones(); if (!x) return null;
    var u = enUnidad(f.s * x.q); if (!u) return null;
    var en = 'Frotas ' + f.a + ' con ' + f.b + ', y ' + f.A + ' queda con ' + qTxt(u) + '. ¿Cuántos electrones pasaron, y hacia dónde?';
    var bien = f.s < 0 ? de_(f.B) + ' ' + a_(f.A) : de_(f.A) + ' ' + a_(f.B);
    var mal = f.s < 0 ? de_(f.A) + ' ' + a_(f.B) : de_(f.B) + ' ' + a_(f.A);
    var nn = sci(x.n);
    var p = partes(x.q);
    return {
      en: en, ok: nn + ', ' + bien,
      falsas: [
        { h: nn + ', ' + mal, err: cap(f.A) + ' quedó ' + (f.s < 0 ? 'negativa: ganó' : 'positiva: perdió') + ' electrones. Pasaron ' + bien + '.' },
        { h: nn + ' protones, ' + mal, err: 'Los protones no se mueven de su núcleo: pasan electrones.' },
        si(x.n * 1e-38, { h: sci(x.n * 1e-38) + ', ' + bien, err: 'Al dividir potencias, los exponentes se restan: ' + pot(p.e) + ' ÷ ' + pot(-19) + ' = ' + pot(p.e + 19) + '.' }),
        si(x.n * (u.u === 'nC' ? 1e9 : 1e6), { h: sci(x.n * (u.u === 'nC' ? 1e9 : 1e6)) + ', ' + bien, err: 'Pasa la carga a coulombs: ' + cortaQ(u.a, u.u) + '.' })
      ],
      pasos: [cortaQ(u.a, u.u) + '.', cuentaN(x.q, x.n) + '.', cap(f.A) + ' quedó ' + (f.s < 0 ? 'negativa: los ganó' : 'positiva: los perdió') + '. Pasaron <b>' + bien + '</b>.'],
      datos: { tipo: 'frota', q: x.q, n: x.n, bien: bien }
    };
  }

  function genCarga(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(elige([caSigno, caQuePaso, caForma, caConductor, caCuantos(false), caCuantos(false), caCuantos(false), caCuantos(false)]), 'La carga');
    if (nivel === 2) return intenta(elige([caCuantos(true), caCuantos(true), caCargaDeN(false), caCargaDeN(false), caConductor, caForma]), 'La carga');
    return intenta(elige([caFrota, caFrota, caCargaDeN(true), caCargaDeN(true), caCuantos(true)]), 'La carga');
  }

  /* ==================================================================
     coulomb-ley · F = K q₁q₂/r²
     ================================================================== */
  var CARGAS_UC = [1, 2, 3, 4, 5, 6, 8, 10];
  var CARGAS_NC = [10, 20, 30, 40, 50, 60, 80, 100, 200, 300, 400, 500];
  var DIST = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 20, 25, 30, 40, 50, 60, 90, 100];
  function mkQ(a, u) { return { a: a, u: u, q: r12(a * Math.pow(10, expDe(u))) }; }
  function unaCarga(u, signo) { return mkQ(signo * azar(u === UC ? CARGAS_UC : CARGAS_NC), u); }
  var signoAzar = function () { return Math.random() < 0.6 ? 1 : -1; };
  function fuerza(q1, q2, r) { return r12(K * Math.abs(q1) * Math.abs(q2) / (r * r)); }
  // Fuerzas creíbles: de 1 mN a 90 N.
  function creible(f) { return f >= 1e-3 && f <= 90; }
  function verbo(q1, q2) { return q1 * q2 < 0 ? 'atraen' : 'repelen'; }
  function decide(q1, q2) { return q1 * q2 < 0 ? 'Signos contrarios: se atraen.' : 'El mismo signo: se repelen.'; }
  // Las parejas de cuerpos para cada par de unidades, con la distancia más corta (en cm, de centro a
  // centro) a la que caben: dos globos no se acercan a menos de 20 cm; dos esferas, a menos de 3 cm.
  var PAREJAS = {
    uu: [['Dos esferas de metal', 3], ['Dos esferas de un laboratorio', 3], ['Dos cargas', 0]],
    nn: [['Dos globos frotados', 20], ['Dos bolitas de unicel', 2], ['Dos cargas', 0]]
  };
  // Las del reto, más cortas.
  var CORTAS = { uu: [['Dos esferas de metal', 3], ['Dos cargas', 0]], nn: [['Dos globos', 20], ['Dos bolitas de unicel', 2], ['Dos cargas', 0]] };
  function quienes(lista, c) { return azar(lista.filter(function (x) { return c >= x[1]; }))[0]; }
  // K q₁ q₂, con los números y las potencias por separado.
  function arriba(c1, c2) {
    return 'K' + Q1 + Q2 + ' = (' + K_TXT + ')(' + sci(Math.abs(c1.q)) + ')(' + sci(Math.abs(c2.q)) + ') = ' + numTxt(r12(K * Math.abs(c1.q) * Math.abs(c2.q)));
  }
  // Los errores de la fuerza.
  function falsasF(c1, c2, r, f, convQ, convR) {
    var bien = 'F = ' + fr('K' + Q1 + Q2, R2) + ' = ' + enN(f);
    var e1 = partes(c1.q).e, e2 = partes(c2.q).e;
    var L = [
      si(f * r, { h: enN(f * r), err: 'Falta elevar la distancia al cuadrado: se divide entre ' + R2 + ' = ' + fmt(r * r) + ', no entre r.' }),
      si(f * r / 2, { h: enN(f * r / 2), err: R2 + ' es r × r: (' + fmt(r) + ')<sup>2</sup> = ' + fmt(r * r) + ', no ' + fmt(r) + ' × 2.' }),
      si(f / K, { h: enN(f / K), err: 'Falta multiplicar por K = ' + K_TXT + '.' })
    ].concat(deslices(f, enN, bien));
    if (c1.q * c2.q < 0) L.push({ h: con(MENOS + numTxt(f), 'N'), err: 'La magnitud de la fuerza va sin signo: el ' + MENOS + ' sólo dice que se atraen.' });
    if (convQ) {
      var factor = 1 / (Math.pow(10, expDe(c1.u)) * Math.pow(10, expDe(c2.u)));
      L.push(si(f * factor, { h: enN(f * factor), err: 'Pasa las cargas a coulombs antes de sustituir: ' + cortaQ(c1.a, c1.u) + '.' }));
    } else {
      // (10⁻⁶)(10⁻⁶) = 10³⁶ o 10⁰.
      L.push(si(f * Math.pow(10, e1 * e2 - e1 - e2), { h: enN(f * Math.pow(10, e1 * e2 - e1 - e2)), err: 'Al multiplicar potencias, los exponentes se suman: ' + pot(e1) + ' · ' + pot(e2) + ' = ' + pot(e1 + e2) + ', no ' + pot(e1 * e2) + '.' }));
      L.push(si(f * Math.pow(10, -e1 - e2), { h: enN(f * Math.pow(10, -e1 - e2)), err: 'Al multiplicar potencias, los exponentes se suman: ' + pot(e1) + ' · ' + pot(e2) + ' = ' + pot(e1 + e2) + ', no ' + pot(0) + '.' }));
    }
    if (convR) L.push(si(f * 1e-4, { h: enN(f * 1e-4), err: 'Pasa la distancia a metros: ' + cortaR(r * 100) + ', y ' + R2 + ' = ' + fmt(r * r) + '.' }));
    return L;
  }
  // Una pareja de cargas y una distancia con una fuerza limpia. tipo: 'C' (en C y m), 'u' (µC o nC y cm), 'mix'.
  function pareja(tipo, maxCifras) {
    var us = tipo === 'mix' ? [UC, 'nC'] : azar([[UC, UC], [UC, UC], ['nC', 'nC'], [UC, 'nC']]);
    if (tipo === 'mix') us = Math.random() < 0.5 ? [UC, 'nC'] : ['nC', UC];
    var c1 = unaCarga(us[0], signoAzar()), c2 = unaCarga(us[1], signoAzar());
    var c = azar(DIST), r = c / 100, f = fuerza(c1.q, c2.q, r);
    if (!creible(f) || cifras(f) > maxCifras) return null;
    return { c1: c1, c2: c2, c: c, r: r, f: f, clase: us[0] === us[1] ? (us[0] === UC ? 'uu' : 'nn') : 'un' };
  }
  function datosF(x) { return { tipo: 'F', q1: x.c1.q, q2: x.c2.q, r: x.r }; }
  // Nivel 1: con las cargas en C y la distancia en m.
  function leF1() {
    var x = pareja('C', 2); if (!x) return null;
    var q1 = enC(x.c1.q), q2 = enC(x.c2.q), r = enM(x.r);
    var junto = Math.random() < 0.3;
    var en = azar([
      'Dos cargas, de ' + q1 + ' y ' + q2 + ', están a ' + r + ' en el vacío. ',
      Q1 + ' = ' + q1 + ', ' + Q2 + ' = ' + q2 + ' y r = ' + r + '. '
    ]) + (junto ? '¿Se atraen o se repelen, y con qué fuerza?' : azar(['¿Cuánto vale la fuerza entre ellas?', '¿Cuánto vale F?']));
    var ok = enN(x.f);
    var falsas = falsasF(x.c1, x.c2, x.r, x.f, false, false);
    var pasos = [arriba(x.c1, x.c2) + '.', R2 + ' = (' + fmt(x.r) + ')<sup>2</sup> = ' + fmt(x.r * x.r) + '.',
      'F = ' + fr(numTxt(r12(K * Math.abs(x.c1.q * x.c2.q))), fmt(x.r * x.r)) + ' = <b>' + ok + '</b>.'];
    if (junto) {
      var v = verbo(x.c1.q, x.c2.q), otro = v === 'atraen' ? 'repelen' : 'atraen';
      ok += '; se ' + v;
      falsas = falsas.map(function (f) { return f && { h: f.h.indexOf(MENOS) === 0 ? f.h : f.h + '; se ' + v, err: f.err }; });
      falsas.push({ h: enN(x.f) + '; se ' + otro, err: 'Cargas iguales se repelen; contrarias se atraen.' });
      pasos.push(decide(x.c1.q, x.c2.q));
    }
    return { en: en, ok: ok, falsas: falsas, pasos: pasos, datos: Object.assign(datosF(x), { junto: junto }) };
  }
  // Nivel 2 (y 3, con µC y nC juntos): con µC, nC y cm, que se convierten antes.
  function leF2(tipo, maxCifras, largos) {
    return function () {
      var x = pareja(tipo, maxCifras); if (!x) return null;
      var q1 = qTxt(x.c1), q2 = qTxt(x.c2), r = enCm(x.c);
      var v = verbo(x.c1.q, x.c2.q), junto = Math.random() < 0.35;
      var pide = junto ? '¿Se atraen o se repelen, y con qué fuerza?' : azar(['¿Con qué fuerza se ' + v + '?', '¿Cuánto vale la fuerza?']);
      var en;
      if (x.clase === 'un' && x.c >= 3) {
        var esfera = x.c1.u === UC ? x.c1 : x.c2, chica = x.c1.u === UC ? x.c2 : x.c1;
        var conGlobo = x.c >= 20 && Math.random() < 0.5;
        en = (conGlobo
          ? (largos ? 'Un globo frotado, con ' : 'Un globo con ') + qTxt(chica) + ', está a ' + r + ' de una esfera con ' + qTxt(esfera) + '. '
          : (largos ? 'Una esfera de metal con ' : 'Una esfera con ') + qTxt(esfera) + ' está a ' + r + ' de una bolita de unicel con ' + qTxt(chica) + '. ') + pide;
      } else if (x.clase === 'un') {
        en = Q1 + ' = ' + q1 + ', ' + Q2 + ' = ' + q2 + ' y r = ' + r + '. ' + pide;
      } else {
        en = azar(largos ? [
          quienes(PAREJAS[x.clase], x.c) + ', con ' + q1 + ' y ' + q2 + ', están a ' + r + ' una de otra. ',
          quienes(PAREJAS[x.clase], x.c) + ' tienen cargas de ' + q1 + ' y ' + q2 + ', y sus centros están a ' + r + '. ',
          Q1 + ' = ' + q1 + ', ' + Q2 + ' = ' + q2 + ' y r = ' + r + '. '
        ] : [
          quienes(CORTAS[x.clase], x.c) + ', con ' + q1 + ' y ' + q2 + ', están a ' + r + '. ',
          quienes(CORTAS[x.clase], x.c) + ' de ' + q1 + ' y ' + q2 + ' están a ' + r + '. ',
          Q1 + ' = ' + q1 + ', ' + Q2 + ' = ' + q2 + ' y r = ' + r + '. '
        ]) + pide;
      }
      var ok = enN(x.f);
      var falsas = falsasF(x.c1, x.c2, x.r, x.f, true, true);
      var conv = largos
        ? [pasaQ(x.c1.a, x.c1.u) + ', ' + pasaQ(x.c2.a, x.c2.u) + ' y ' + pasaR(x.c) + '.']
        : ['Convierte: ' + cortaQ(x.c1.a, x.c1.u) + ', ' + cortaQ(x.c2.a, x.c2.u) + ' y ' + cortaR(x.c) + '.'];
      var kqq = numTxt(r12(K * Math.abs(x.c1.q * x.c2.q)));
      var pasos = conv.concat([largos
        ? 'F = ' + fr(kqq, '(' + fmt(x.r) + ')<sup>2</sup>') + ' = ' + fr(kqq, fmt(x.r * x.r)) + ' = <b>' + ok + '</b>.'
        : 'F = ' + fr(kqq, fmt(x.r * x.r)) + ' = <b>' + ok + '</b>.']);
      if (largos) pasos.splice(1, 0, arriba(x.c1, x.c2) + '.');
      if (junto) {
        var otro = v === 'atraen' ? 'repelen' : 'atraen';
        ok += '; se ' + v;
        falsas = falsas.map(function (f) { return f && { h: f.h.indexOf(MENOS) === 0 ? f.h : f.h + '; se ' + v, err: f.err }; });
        falsas.push({ h: enN(x.f) + '; se ' + otro, err: 'Cargas iguales se repelen; contrarias se atraen.' });
      }
      if (junto || x.c1.q * x.c2.q < 0) pasos.push(decide(x.c1.q, x.c2.q));
      return { en: en, ok: ok, falsas: falsas, pasos: pasos, datos: Object.assign(datosF(x), { junto: junto }) };
    };
  }
  // Nivel 3: la carga desconocida, con su signo.
  function leQ() {
    var x = pareja('u', 2); if (!x) return null;
    var atrae = x.c1.q * x.c2.q < 0;
    var dicho = qTxt(x.c1), r = enCm(x.c), f = enN(x.f);
    var en = azar([
      x.c >= 3 ? 'Una esfera con ' + dicho + (atrae ? ' atrae' : ' repele') + ' a otra, que está a ' + r + ', con una fuerza de ' + f + '. ¿Cuánto vale la carga de la otra, con su signo?'
        : 'Una carga de ' + dicho + (atrae ? ' atrae' : ' repele') + ' a otra, que está a ' + r + ', con una fuerza de ' + f + '. ¿Cuánto vale la otra, con su signo?',
      'Dos cargas se ' + (atrae ? 'atraen' : 'repelen') + ' con ' + f + ' cuando están a ' + r + '. Una es de ' + dicho + '. ¿Cuánto vale la otra, con su signo?'
    ]);
    var q2 = x.c2.q;
    var falsas = [
      { h: enC(-q2), err: (atrae ? 'Se atraen: tienen signos contrarios. ' : 'Se repelen: tienen el mismo signo. ') + 'Como la primera es ' + (x.c1.q > 0 ? 'positiva' : 'negativa') + ', la otra es ' + (q2 > 0 ? 'positiva' : 'negativa') + '.' },
      si(q2 / x.r, { h: enC(q2 / x.r), err: 'Falta elevar la distancia al cuadrado: q' + sub(2) + ' = ' + fr('F ' + R2, 'K' + Q1) + '.' }),
      si(q2 * 1e4, { h: enC(q2 * 1e4), err: 'Pasa la distancia a metros: ' + cortaR(x.c) + '.' }),
      si(q2 * Math.pow(10, expDe(x.c1.u)), { h: enC(q2 * Math.pow(10, expDe(x.c1.u))), err: 'Pasa ' + Q1 + ' a coulombs: ' + cortaQ(x.c1.a, x.c1.u) + '.' }),
      si(q2 * K * K, { h: enC(q2 * K * K), err: 'K va abajo, junto a ' + Q1 + ': ' + Q2 + ' = ' + fr('F ' + R2, 'K' + Q1) + '.' })
    ].concat(deslices(Math.abs(q2), function (v) { return enC(Math.sign(q2) * v); }, Q2 + ' = ' + enC(q2)));
    var arribaT = r12(x.f * x.r * x.r), abajoT = r12(K * Math.abs(x.c1.q));
    var pasos = ['Convierte: ' + cortaQ(x.c1.a, x.c1.u) + ', sin el signo, y ' + cortaR(x.c) + '.',
      Q2 + ' = ' + fr('F ' + R2, 'K' + Q1) + ' = ' + fr(fmt(x.f) + ' × ' + fmt(x.r * x.r), K_TXT + ' × ' + sci(Math.abs(x.c1.q))) + ' = ' + fr(numTxt(arribaT), numTxt(abajoT)) + ' = ' + enC(Math.abs(q2)) + '.',
      (atrae ? 'Se atraen: signos contrarios' : 'Se repelen: el mismo signo') + '. ' + Q2 + ' = <b>' + enC(q2) + '</b>.'];
    return { en: en, ok: enC(q2), falsas: falsas, pasos: pasos, datos: { tipo: 'q2', q1: x.c1.q, r: x.r, F: x.f, atrae: atrae } };
  }
  // Nivel 3: la distancia.
  function leR() {
    var x = pareja('u', 2); if (!x) return null;
    var v = verbo(x.c1.q, x.c2.q);
    var en = azar([
      'Dos cargas de ' + qTxt(x.c1) + ' y ' + qTxt(x.c2) + ' se ' + v + ' con una fuerza de ' + enN(x.f) + '. ¿A qué distancia están?',
      Q1 + ' = ' + qTxt(x.c1) + ', ' + Q2 + ' = ' + qTxt(x.c2) + ' y F = ' + enN(x.f) + '. ¿Cuánto vale r, en metros?'
    ]);
    var r = x.r, r2 = r12(r * r), kqq = r12(K * Math.abs(x.c1.q * x.c2.q));
    var factor = 1 / Math.sqrt(Math.pow(10, expDe(x.c1.u)) * Math.pow(10, expDe(x.c2.u)));
    var falsas = [
      si(r2, { h: enM(r2), err: 'Eso es ' + R2 + '. Falta sacar la raíz: r = √' + fmt(r2) + ' = ' + enM(r) + '.' }),
      si(r / 10, { h: enM(r / 10), err: 'Revisa la raíz: ' + fmt(r) + ' × ' + fmt(r) + ' = ' + fmt(r2) + ', así que √' + fmt(r2) + ' = ' + fmt(r) + '.' }),
      si(x.c, { h: enM(x.c), err: 'Ésos son centímetros: ' + enM(r) + ' = ' + enCm(x.c) + '.' }),
      si(1 / r, { h: enM(r12(1 / r)), err: 'Volteaste el despeje: ' + R2 + ' = ' + fr('K' + Q1 + Q2, 'F') + '.' }),
      exacto(r * factor, 0) || limpio(r * factor) ? si(r * factor, { h: enM(r * factor), err: 'Pasa las cargas a coulombs: ' + cortaQ(x.c1.a, x.c1.u) + '.' }) : null
    ];
    var pasos = ['Convierte: ' + cortaQ(x.c1.a, x.c1.u) + ' y ' + cortaQ(x.c2.a, x.c2.u) + '.',
      R2 + ' = ' + fr('K' + Q1 + Q2, 'F') + ' = ' + fr(numTxt(kqq), fmt(x.f)) + ' = ' + fmt(r2) + '.',
      'r = √' + fmt(r2) + ' = <b>' + enM(r) + '</b>.'];
    return { en: en, ok: enM(r), falsas: falsas, pasos: pasos, datos: { tipo: 'r', q1: x.c1.q, q2: x.c2.q, F: x.f } };
  }

  function genLey(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(leF1, 'Ley de Coulomb');
    if (nivel === 2) return intenta(leF2('u', 2, false), 'Ley de Coulomb');
    return intenta(elige([leQ, leQ, leR, leR, leF2('mix', 3, true)]), 'Ley de Coulomb');
  }

  /* ==================================================================
     coulomb-veces · cuántas veces cambia la fuerza
     ================================================================== */
  var FUERZAS = [0.4, 0.8, 0.9, 1.2, 1.6, 1.8, 2, 2.4, 2.7, 3.6, 4, 4.5, 6, 7.2, 8, 9, 12, 16, 18, 20, 24, 27, 32, 36, 45, 48, 54, 72, 81];
  var DIST_V = [2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 25, 27, 30, 36, 40, 45, 50, 60];
  // Cómo se dice un cambio de la distancia (k veces) o de una carga (m veces).
  var DICE_R = { 2: 'se duplica', 3: 'se triplica', 4: 'se cuadruplica', 0.5: 'se reduce a la mitad', '1/3': 'se reduce a la tercera parte' };
  // Lo que le pasa a la fuerza al multiplicarse por x.
  var RESULTADO = { 4: 'Se cuadruplica', 9: 'Se hace 9 veces más grande', 2: 'Se duplica', 3: 'Se triplica', 0.5: 'Baja a la mitad', 0.25: 'Baja a la cuarta parte', '1/9': 'Baja a la novena parte', '1/3': 'Baja a la tercera parte', 1: 'No cambia', 16: 'Se hace 16 veces más grande', '1/16': 'Baja a la dieciseisava parte' };
  function resultado(x) {
    var k = Math.abs(x - 1 / 9) < 1e-9 ? '1/9' : Math.abs(x - 1 / 3) < 1e-9 ? '1/3' : Math.abs(x - 1 / 16) < 1e-9 ? '1/16' : String(r12(x));
    return RESULTADO[k];
  }
  // Nivel 1: sin números.
  var CAMBIOS = [
    { que: 'la distancia entre ellas', dice: 'se duplica', x: 0.25, mal: [[0.5, 'La distancia va al cuadrado: 2 × 2 = 4. Baja a la cuarta parte.'], [4, 'Al revés: más lejos, menos fuerza.'], [2, 'Al revés: más lejos, menos fuerza.']] },
    { que: 'la distancia entre ellas', dice: 'se triplica', x: 1 / 9, mal: [[1 / 3, 'La distancia va al cuadrado: 3 × 3 = 9. Baja a la novena parte.'], [9, 'Al revés: más lejos, menos fuerza.'], [3, 'Al revés: más lejos, menos fuerza.']] },
    { que: 'la distancia entre ellas', dice: 'se reduce a la mitad', x: 4, mal: [[2, 'La distancia va al cuadrado: a la mitad, la fuerza crece 2 × 2 = 4 veces.'], [0.25, 'Al revés: más cerca, más fuerza.'], [0.5, 'Al revés: más cerca, más fuerza.']] },
    { que: 'la distancia entre ellas', dice: 'se reduce a la tercera parte', x: 9, mal: [[3, 'La distancia va al cuadrado: 3 × 3 = 9 veces más fuerza.'], [1 / 9, 'Al revés: más cerca, más fuerza.'], [1 / 3, 'Al revés: más cerca, más fuerza.']] },
    { que: 'la distancia entre ellas', dice: 'se cuadruplica', x: 1 / 16, mal: [[0.25, 'La distancia va al cuadrado: 4 × 4 = 16.'], [16, 'Al revés: más lejos, menos fuerza.'], [4, 'Al revés: más lejos, menos fuerza.']] },
    { que: 'una de las cargas', dice: 'se duplica', x: 2, mal: [[4, 'Las cargas no van al cuadrado: el doble de carga, el doble de fuerza.'], [0.5, 'Más carga, más fuerza.'], [1, 'La fuerza depende de las cargas: con el doble, el doble.']] },
    { que: 'una de las cargas', dice: 'se triplica', x: 3, mal: [[9, 'Las cargas no van al cuadrado: el triple de carga, el triple de fuerza.'], [1 / 3, 'Más carga, más fuerza.'], [1, 'La fuerza depende de las cargas: con el triple, el triple.']] },
    { que: 'una de las cargas', dice: 'se reduce a la mitad', x: 0.5, mal: [[0.25, 'Las cargas no van al cuadrado: la mitad de carga, la mitad de fuerza.'], [2, 'Menos carga, menos fuerza.'], [1, 'La fuerza depende de las cargas: con la mitad, la mitad.']] },
    { que: 'cada una de las dos cargas', dice: 'se duplica', x: 4, mal: [[2, 'Cambian las dos: 2 × 2 = 4.'], [0.25, 'Más carga, más fuerza.'], [1, 'La fuerza depende de las cargas.']] }
  ];
  function veSimbolica() {
    var c = azar(CAMBIOS), v = azar(['repelen', 'atraen']);
    var en = azar([
      'Dos cargas se ' + v + '. Si ' + c.que + ' ' + c.dice + ', ¿qué pasa con la fuerza?',
      'Dos esferas cargadas se ' + v + '. ¿Qué pasa con la fuerza si ' + c.que + ' ' + c.dice + '?'
    ]);
    return {
      en: en, ok: resultado(c.x),
      falsas: c.mal.map(function (m) { return { h: resultado(m[0]), err: m[1] }; }),
      pasos: [(c.que.indexOf('distancia') >= 0 ? 'La distancia va al cuadrado' : 'Las cargas no van al cuadrado') + ': la fuerza se multiplica por ' + (c.x < 1 ? fr('1', fmt(r12(1 / c.x))) : fmt(c.x)) + '. <b>' + resultado(c.x) + '</b>.'],
      datos: { tipo: 'simbolica', x: c.x }
    };
  }
  function factorTxt(k) { return k > 1 ? fmt(k) : fr('1', fmt(r12(1 / k))); }
  // m / k² como fracción: 3 / 2² → 3/4; 2 / (1/3)² → 18.
  function razonTxt(m, k) {
    var a = Math.round(m * 6), b = Math.round(6 * k * k * 36), d = (function g(x, y) { return y ? g(y, x % y) : x; })(a * 36, b);
    var n = a * 36 / d, q = b / d;
    return q === 1 ? fmt(n) : fr(fmt(n), fmt(q));
  }
  // La fuerza a otra distancia (nivel 1) y con una carga que cambia (nivel 2).
  function veNumerica(conCarga) {
    return function () {
      var f = azar(FUERZAS), c = azar(DIST_V), v = azar(['repelen', 'atraen']);
      var k = azar(conCarga ? [1, 2, 3, 0.5] : [2, 3, 0.5, 1 / 3]);
      var m = conCarga ? azar([2, 3, 0.5]) : 1;
      var c2 = r12(c * k);
      if (!exacto(c2, 0) || c2 < 1 || c2 > 100) return null;
      var f2 = r12(f * m / (k * k));
      if (!limpio(f2) || !creible(f2) || cifras(f2) > 3) return null;
      var dq = { 2: 'se duplica', 3: 'se triplica', 0.5: 'baja a la mitad' }[m];
      var en;
      if (!conCarga || k === 1) {
        en = conCarga
          ? 'Dos cargas se ' + v + ' con ' + enN(f) + ' a ' + enCm(c) + '. Si una carga ' + dq + ', sin moverlas, ¿cuánto vale la fuerza?'
          : azar([(Math.min(c, c2) >= 3 ? 'Dos esferas cargadas' : 'Dos cargas') + ' se ' + v + ' con ' + enN(f) + ' cuando están a ' + enCm(c) + '. ¿Con qué fuerza se ' + v + ' a ' + enCm(c2) + '?',
            'A ' + enCm(c) + ', dos cargas se ' + v + ' con ' + enN(f) + '. Si las pones a ' + enCm(c2) + ', ¿cuánto vale la fuerza?']);
      } else {
        en = 'Dos cargas se ' + v + ' con ' + enN(f) + ' a ' + enCm(c) + '. Si una carga ' + dq + ' y las pones a ' + enCm(c2) + ', ¿cuánto vale la fuerza?';
      }
      var mal = [
        k !== 1 ? si(f * m / k, { h: enN(f * m / k), err: 'La distancia va al cuadrado: ' + (k > 1 ? 'a ' + fmt(k) + ' veces la distancia, la fuerza se divide entre ' + fmt(k * k) : 'a ' + factorTxt(k) + ' de la distancia, la fuerza se multiplica por ' + fmt(r12(1 / (k * k)))) + '.' }) : null,
        k !== 1 ? si(f * m * k * k, { h: enN(f * m * k * k), err: k > 1 ? 'Al revés: más lejos, menos fuerza.' : 'Al revés: más cerca, más fuerza.' }) : null,
        k !== 1 && m === 1 ? si(f * k, { h: enN(f * k), err: k > 1 ? 'Al revés: más lejos, menos fuerza; y la distancia va al cuadrado.' : 'Al revés: más cerca, más fuerza; y la distancia va al cuadrado.' }) : null,
        m === 1 ? { h: enN(f), err: 'La fuerza sí cambia con la distancia: va entre ' + R2 + '.' } : null,
        m !== 1 ? si(f * m * m / (k * k), { h: enN(f * m * m / (k * k)), err: 'Las cargas no van al cuadrado: ' + (m > 1 ? 'con ' + fmt(m) + ' veces la carga, ' + fmt(m) + ' veces la fuerza' : 'con la mitad de carga, la mitad de fuerza') + '.' }) : null,
        m !== 1 ? si(f / (m * k * k), { h: enN(f / (m * k * k)), err: m > 1 ? 'Más carga, más fuerza.' : 'Menos carga, menos fuerza.' }) : null,
        m !== 1 && k !== 1 ? si(f / (k * k), { h: enN(f / (k * k)), err: 'Falta la carga: también cambió, y multiplica la fuerza por ' + factorTxt(m) + '.' }) : null,
        m !== 1 && k !== 1 ? si(f * m, { h: enN(f * m), err: 'Falta la distancia: también cambió, y va al cuadrado.' }) : null,
        m !== 1 && k === 1 ? { h: enN(f), err: 'La fuerza depende de las cargas: si una cambia, la fuerza también.' } : null
      ];
      var pasos = [];
      if (k !== 1) pasos.push('La distancia ' + (k > 1 ? 'se multiplica por ' + fmt(k) + ': la fuerza se divide entre ' + fmt(k) + ' × ' + fmt(k) + ' = ' + fmt(k * k) : 'baja a ' + factorTxt(k) + ': la fuerza se multiplica por ' + fmt(r12(1 / k)) + ' × ' + fmt(r12(1 / k)) + ' = ' + fmt(r12(1 / (k * k)))) + '.');
      if (m !== 1) pasos.push('La carga ' + dq + ': la fuerza se multiplica por ' + factorTxt(m) + '.');
      pasos.push('F = ' + fmt(f) + ' × ' + razonTxt(m, k) + ' = <b>' + enN(f2) + '</b>.');
      return { en: en, ok: enN(f2), falsas: mal, pasos: pasos, datos: { tipo: 'F2', F: f, m: m, k: k } };
    };
  }
  // Nivel 3: cuántas veces más grande o más chica.
  function veCuantas() {
    var c = azar(DIST_V), k = azar([2, 3, 4, 5]), cerca = Math.random() < 0.5;
    var c2 = cerca ? r12(c / k) : r12(c * k);
    if (!exacto(c2, 0) || c2 < 1 || c2 > 100) return null;
    var v = azar(['repelen', 'atraen']);
    var en = cerca
      ? 'Dos cargas que se ' + v + ' están a ' + enCm(c) + '. Si las acercas a ' + enCm(c2) + ', ¿cuántas veces más grande es la fuerza?'
      : 'Dos cargas que se ' + v + ' están a ' + enCm(c) + '. Si las alejas a ' + enCm(c2) + ', ¿cuántas veces más chica es la fuerza?';
    var x = k * k;
    var falsas = [
      { h: con(fmt(k), 'veces'), err: 'La distancia va al cuadrado: ' + fmt(k) + ' × ' + fmt(k) + ' = ' + fmt(x) + '.' },
      2 * k !== x ? { h: con(fmt(2 * k), 'veces'), err: 'Al cuadrado es ' + fmt(k) + ' × ' + fmt(k) + ', no ' + fmt(k) + ' × 2.' } : null,
      si(Math.abs(c - c2), { h: con(fmt(Math.abs(c - c2)), 'veces'), err: 'Las distancias no se restan: se dividen, ' + fmt(Math.max(c, c2)) + ' ÷ ' + fmt(Math.min(c, c2)) + ' = ' + fmt(k) + ', y eso se eleva al cuadrado.' }),
      si(x * x, { h: con(fmt(x * x), 'veces'), err: 'Sólo la distancia va al cuadrado, una vez: ' + fmt(k) + '<sup>2</sup> = ' + fmt(x) + '.' })
    ].filter(function (f) { return f && f.h !== con(fmt(x), 'veces'); });
    return {
      en: en, ok: con(fmt(x), 'veces'), falsas: falsas,
      pasos: ['La distancia ' + (cerca ? 'baja ' : 'crece ') + fmt(k) + ' veces: ' + fmt(Math.max(c, c2)) + ' ÷ ' + fmt(Math.min(c, c2)) + ' = ' + fmt(k) + '.', 'Al cuadrado: ' + fmt(k) + ' × ' + fmt(k) + ' = <b>' + con(fmt(x), 'veces') + '</b> ' + (cerca ? 'más grande' : 'más chica') + '.'],
      datos: { tipo: 'X', c: c, c2: c2 }
    };
  }
  // Nivel 3: a qué distancia la fuerza vale tanto.
  function veDistancia() {
    var f = azar(FUERZAS), c = azar(DIST_V), x = azar([4, 9, 16, 0.25, 1 / 9]);
    var f2 = r12(f * x), c2 = r12(c / Math.sqrt(x));
    if (!limpio(f2) || !creible(f2) || cifras(f2) > 3 || !exacto(c2, 0) || c2 < 1 || c2 > 100) return null;
    var v = azar(['repelen', 'atraen']);
    var en = 'Dos cargas se ' + v + ' con ' + enN(f) + ' a ' + enCm(c) + '. ¿A qué distancia la fuerza sería de ' + enN(f2) + '?';
    var raiz = r12(Math.sqrt(x));
    return {
      en: en, ok: enCm(c2),
      falsas: [
        si(c / x, { h: enCm(r12(c / x)), err: x > 1 ? 'La fuerza crece ' + fmt(x) + ' veces; la distancia baja sólo √' + fmt(x) + ' = ' + fmt(raiz) + ' veces.' : 'La fuerza baja ' + fmt(r12(1 / x)) + ' veces; la distancia crece sólo √' + fmt(r12(1 / x)) + ' = ' + fmt(r12(1 / raiz)) + ' veces.' }),
        si(c * raiz, { h: enCm(r12(c * raiz)), err: x > 1 ? 'Al revés: para más fuerza, más cerca.' : 'Al revés: para menos fuerza, más lejos.' }),
        si(c * x, { h: enCm(r12(c * x)), err: (x > 1 ? 'Al revés: para más fuerza, más cerca' : 'Al revés: para menos fuerza, más lejos') + '; y la distancia cambia la raíz.' }),
        si(c / 2, raiz !== 2 ? { h: enCm(r12(c / 2)), err: 'No se divide entre 2: la distancia cambia la raíz de lo que cambió la fuerza.' } : null)
      ],
      pasos: ['La fuerza ' + (x > 1 ? 'crece ' + fmt(x) + ' veces' : 'baja a ' + factorTxt(x)) + ': la distancia va al cuadrado, así que cambia la raíz, ' + (raiz > 1 ? fmt(raiz) + ' veces, más cerca' : fmt(r12(1 / raiz)) + ' veces, más lejos') + '.',
        'r = ' + enCm(c) + (raiz > 1 ? ' ÷ ' + fmt(raiz) : ' × ' + fmt(r12(1 / raiz))) + ' = <b>' + enCm(c2) + '</b>.'],
      datos: { tipo: 'r2', c: c, F: f, F2: f2 }
    };
  }

  function genVeces(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(elige([veSimbolica, veNumerica(false), veNumerica(false)]), 'Cuántas veces');
    if (nivel === 2) return intenta(elige([veNumerica(true), veNumerica(true), veNumerica(false), veSimbolica]), 'Cuántas veces');
    return intenta(elige([veCuantas, veDistancia, veDistancia, veNumerica(true)]), 'Cuántas veces');
  }

  M.GENERADORES['coulomb-carga'] = genCarga;
  M.GENERADORES['coulomb-ley'] = genLey;
  M.GENERADORES['coulomb-veces'] = genVeces;

  // Para las pruebas: los formatos y el filtro de lo ya resuelto.
  M.coulomb = {
    fmt: fmt, sci: sci, exacto: exacto, repite: repite, cantidades: cantidades, huella: huella, claveTexto: claveTexto, clave: clave,
    CONDUCTORES: CONDUCTORES, AISLANTES: AISLANTES,
    YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA
  };
})();
