/*
 * ejercicios-torca-hooke.js — Física, semana 25: «La torca y la ley de Hooke».
 * Generadores para la práctica sin fin y el reto relámpago.
 *
 * Se carga después de ejercicios-motor.js y ejercicios-fisica.js: usa los ayudantes de M.fisica (armar,
 * azar…). Sale del temario de la UNAM (estática: torca y equilibrio; la ley de Hooke y la energía de un resorte). No
 * hay hoja de Gil para este tema. Las letras van como en la lección: τ = Fd es la torca, en N·m (d, la distancia del
 * eje a donde se aplica la fuerza; con la fuerza perpendicular, el brazo de palanca), y τ = Fd sen θ con la fuerza
 * inclinada; el equilibrio pide F neta = 0 y τ neta = 0; el peso es P = mg, con g = 10 m/s²; F = kx, con k en N/m y x
 * la deformación en metros; E = ½kx², en joules. La torca se deja en N·m, nunca en joules. Tres generadores con
 * cuentas, con tres niveles cada uno, y uno de concepto:
 *
 *   th-torca       la torca.
 *                  1 · τ = Fd con la fuerza perpendicular (una llave, una puerta, un pedal, una llave de cruz, una
 *                      barreta, un volante); la fuerza o la distancia que hacen falta; la misma torca con otra llave
 *                  2 · la distancia en centímetros, pasada a metros con un paréntesis; la fuerza o la distancia (en
 *                      cm) que hacen falta; la misma torca con otra llave, en cm
 *                  3 · la fuerza inclinada 30° (sen 30° = ½); la fuerza hacia el eje (τ = 0); la fuerza inclinada
 *                      que hace falta; la torca neta de dos fuerzas que giran en sentidos contrarios
 *   th-equilibrio  el equilibrio: F neta = 0 y τ neta = 0.
 *                  1 · el sube y baja: dónde se sienta el otro, o cuánta masa tiene (m₁d₁ = m₂d₂: g se cancela);
 *                      hacia dónde se inclina; la barreta que levanta una piedra
 *                  2 · con cuánto empuja el apoyo (con la tabla o sin ella); la romana; dos niños de un lado
 *                  3 · la tabla pareja sobre dos apoyos, con una caja (cuánto empuja cada apoyo); la tabla pareja
 *                      apoyada fuera de su centro: su peso actúa en el centro
 *   th-hooke       la ley de Hooke y la energía de un resorte.
 *                  1 · F = kx, k = F/x y x = F/k en metros; la proporción (al doble de fuerza, el doble de estirón)
 *                  2 · x en centímetros, pasada a metros; la pesa que cuelga (mg = kx); E = ½kx²; al doble de
 *                      estirón, 4 veces la energía; el área bajo la gráfica de F contra x (un triángulo)
 *                  3 · la canica que lanza un resorte, sin fricción (½kx² = ½mv², o = mgh); cuánto estirarlo para
 *                      que guarde cierta energía; la energía del resorte con una pesa colgada; k desde dos medidas
 *                      del largo (x es la deformación, no el largo)
 *   th-ideas       concepto: la manija lejos de las bisagras, empujar hacia el eje, N·m y no joules, el par de
 *                  fuerzas, las dos condiciones, el apoyo, la barra pareja, qué mide k, x es la deformación, el
 *                  resorte jala de regreso, el límite elástico, la energía al doble de estirón, el dinamómetro.
 *                  Tiene pocas versiones por naturaleza y no cuenta para el mínimo de 200 enunciados. Recuerda las
 *                  que ya salieron en cada nivel para no repetirlas en una tanda.
 *
 * Números para hacer de cabeza (Gil enseña sin calculadora): cada respuesta y cada opción falsa sale exacta, con a lo
 * más dos decimales y cuatro cifras; si no, no se ofrece. Las raíces salen exactas (k/m es un cuadrado perfecto). La
 * física no integra: el área bajo la gráfica de F contra x se saca como triángulo. Cada opción falsa es un error real,
 * con su explicación. Lo que la lección ya resuelve no sale aquí: ver YA_RESUELTOS. M.torcaHooke queda expuesto para
 * las pruebas y para la tarea.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var azar = F.azar;
  var NB = ' ';
  var MENOS = F.MENOS;

  /* ---------- Números y textos ---------- */
  function r6(x) { return Math.round(x * 1e6) / 1e6; }
  // Quita el ruido de los flotantes: 0.1 × 3 = 0.30000000000000004 → 0.3.
  function limpia(x) { return Number(Number(x).toPrecision(10)); }
  // Punto decimal, coma en los miles (1,200) y signo menos tipográfico.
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
  // Cifras significativas: 1,250 → 3; 0.06 → 1; 1.5 → 2.
  function cifras(x) {
    return Math.abs(Math.round(x * 100) / 100).toFixed(2).replace('.', '').replace(/^0+/, '').replace(/0+$/, '').length;
  }
  // Un número para hacer de cabeza (o un error que engañe): exacto, positivo, de a lo más cuatro cifras.
  function limpio(x, tope) { return exacto(x) && x > 0 && cifras(x) <= 4 && x <= (tope || 100000); }
  function falsa(cond, h, err) { return cond ? { h: h, err: err } : null; }
  // El número y su unidad, con un espacio que no se parte (F.juntar no une «N/m»).
  function con(x, u) { return fmt(x) + NB + u; }
  // Una falsa con número: sólo si sale de cabeza.
  function falsaN(x, u, err, tope) { x = limpia(x); return limpio(x, tope) ? { h: con(x, u), err: err } : null; }
  function sub(x, i) { return x + '<sub>' + i + '</sub>'; }
  var NETA = sub('τ', 'neta');
  // Los centímetros pasan a metros con un paréntesis, como en Conversiones de unidades.
  function par(html) { return '<span class="conv-pot"><span class="conv-par">(</span>' + html + '<span class="conv-par">)</span></span>'; }
  var M_DE_CM = par(fr('1' + NB + 'm', '100' + NB + 'cm'));
  function pasaCm(cm) { return con(cm, 'cm') + NB + M_DE_CM + ' = ' + con(limpia(cm / 100), 'm'); }

  /* ---------- Lo que ya está resuelto en la lección no sale aquí ----------
     Huella de un ejercicio: sus cantidades, cada una con su papel, ya en las unidades de la lista, ordenadas y
     unidas con «|». Cada dato se anota una sola vez, en una sola unidad: los centímetros, ya en metros; las masas que
     cuelgan o se sientan, ya como pesos en newtons (una niña de 30 kg es P:300; una pesa de 500 g que cuelga de un
     resorte es F:5). Los papeles y sus unidades:
       la torca       F (la fuerza, N; si hay dos, las dos), d (la distancia del eje a donde se empuja, m; si hay
                      dos, las dos), tau (la torca, N·m; con dos fuerzas, la neta, sin signo), ang (el ángulo entre la
                      fuerza y la barra, en grados: 90 si es perpendicular y se dice; 0 si apunta al eje);
       el equilibrio  P (los pesos de lo que se sienta o cuelga, N), d (sus distancias al apoyo o al eje, m), tau (la
                      torca de cada lado, N·m), N (la fuerza de un apoyo, N), Pt (el peso de la tabla o de la barra,
                      N), L (su largo, m), a (dónde está la caja o el apoyo, medido desde un extremo, m);
       Hooke          k (N/m), x (la deformación, m), F (la fuerza del resorte o el peso que cuelga, N), E (la
                      energía, J), largo (el largo del resorte, m), m (la masa de lo que lanza el resorte, kg),
                      v (m/s), h (m), kx (por cuánto se multiplica el estirón: 2 = al doble).
     Los números van como en JavaScript, con seis cifras: «0.25», «1000», sin unidades ni comas. Una entrada junta
     todo lo que se dice de un mismo problema, con sus respuestas; puede traer de más, nunca de menos. Un ejercicio la
     repite si todas sus cantidades (datos y respuesta) están en ella, o si dos de sus datos están en ella aunque
     pregunte otra cosa: 200 N/m y 0.05 m son el resorte de las reglas, aunque se pida la energía y no la fuerza. Un
     dato que vale 0 no cuenta como dato. Una pregunta sin cantidades (las de concepto) se compara por su texto:
     «texto:<enunciado en minúsculas, sin etiquetas>». */
  var YA_RESUELTOS = [
    // La escena de la romana: el costal de 5 kg (50 N) a 0.1 m; el pilón de 1 kg (10 N) a 0.1, 0.3 y 0.5 m: 5 N·m
    // contra 1, 3 y 5 N·m.
    'P:10|P:50|d:0.1|d:0.1|d:0.3|d:0.5|tau:1|tau:3|tau:5|tau:5',
    // La escena del resorte: 40 N/m con pesas de 200 g (2 N): 0.05, 0.1 y 0.15 m; al final guarda 0.45 J.
    'F:2|k:40|x:0.05',
    'F:4|k:40|x:0.1',
    'E:0.45|F:6|k:40|x:0.15',
    // La torca: la puerta, 20 N a 0.9 m de las bisagras, 18 N·m; a 0.3 m hacen falta 60 N.
    'F:20|ang:90|d:0.9|tau:18',
    'F:60|ang:90|d:0.3|tau:18',
    // La llave: 30 N·m con una llave de 20 cm, 150 N; con una de 40 cm, 75 N.
    'F:150|d:0.2|tau:30',
    'F:75|d:0.4|tau:30',
    // Los centímetros: 80 N en una llave de 25 cm, 20 N·m.
    'F:80|d:0.25|tau:20',
    // La fuerza inclinada: 80 N en una llave de 0.3 m; perpendicular, 24 N·m; a 30°, 12 N·m; hacia el eje, 0.
    'F:80|ang:90|d:0.3|tau:24',
    'F:80|ang:30|d:0.3|tau:12',
    'F:80|ang:0|d:0.3|tau:0',
    // El sube y baja: 30 kg a 2 m y 40 kg a 1.5 m, 600 N·m de cada lado; el apoyo empuja con 700 N y la tabla.
    'N:700|P:300|P:400|d:1.5|d:2|tau:600|tau:600',
    // La tabla de 3 m y 200 N sobre dos apoyos, con una caja de 600 N a 1 m del extremo izquierdo: 500 y 300 N.
    'L:3|N:300|N:500|P:600|Pt:200|a:1',
    // Cuidado: la llave de 30 cm empujada a 10 cm de su punta: d = 20 cm. La tabla pareja de 4 m (en las reglas), su
    // peso a 2 m de cada extremo; la de 3 m (en Cuidado), a 1.5 m.
    'd:0.1|d:0.2|d:0.3',
    'L:4|a:2',
    'L:3|a:1.5',
    // Hooke: 200 N/m estirado 0.05 m, 10 N y 0.25 J; estirado 0.1 m, 20 N y 1 J.
    'E:0.25|F:10|k:200|x:0.05',
    'E:1|F:20|k:200|kx:2|x:0.1',
    // El dinamómetro de 1,000 N/m con la mochila de 3 kg (30 N): 0.03 m.
    'F:30|k:1000|x:0.03',
    // La canica de 20 g que lanza el resorte de 200 N/m comprimido 5 cm: 0.25 J, 5 m/s, 1.25 m.
    'E:0.25|h:1.25|k:200|m:0.02|v:5|x:0.05',
    // Cuidado: el resorte de 12 cm que se estira a 15 cm: x = 3 cm.
    'largo:0.12|largo:0.15|x:0.03',
    // Cuidado: el resorte de 50 N/m estirado 4 cm jala con 2 N (no con 200 N).
    'F:2|k:50|x:0.04',
    // Ejemplo 1: Ana (25 kg) en la punta de un sube y baja de 4 m, a 2 m; Luis (40 kg) a 1.25 m; 500 N·m de cada
    // lado; con la tabla de 20 kg (200 N), el apoyo empuja con 850 N.
    'L:4|N:850|P:250|P:400|Pt:200|d:1.25|d:2|tau:500|tau:500',
    // Ejemplo 2: la pesa de 500 g (5 N) estira 4 cm: 125 N/m; la de 1.5 kg (15 N) lo estira 0.12 m y guarda 0.9 J.
    'F:5|k:125|x:0.04',
    'E:0.9|F:15|k:125|x:0.12'
  ];
  // No hay hoja de Gil para La torca y la ley de Hooke: la lista queda vacía.
  var DE_LA_HOJA = [];
  // La tarea del cuaderno (examenes-pdf/tarea-torca-hooke.html): sus 144 huellas, de excluir-practica.json, para
  // que la práctica no repita sus ejercicios.
  var EN_LA_TAREA = [
    "E:0.06|h:0.2|k:75|m:0.03|x:0.04", "E:0.096|k:30|m:0.012|v:4|x:0.08", "E:0.11|E:1.76|kx:4", "E:0.17|E:1.53|kx:3",
    "E:0.24|k:192|m:0.12|v:2|x:0.05", "E:0.26|h:0.4|k:52|m:0.065|x:0.1", "E:0.35|E:1.4|kx:2",
    "E:0.35|F:2.8|F:7|k:70|x:0.04|x:0.1", "E:0.35|h:1|k:280|m:0.035|x:0.05", "E:0.3|k:240|x:0.05",
    "E:0.52|E:1.04|k:650|x:0.04", "E:0.56|F:7|x:0.16", "E:0.63|h:0.42|k:350|m:0.15|x:0.06", "E:0.81|k:200|x:0.09",
    "E:0.84|F:14|x:0.12", "E:0.88|h:1.1|k:275|m:0.08|x:0.08", "E:0.98|k:196|m:0.16|v:3.5|x:0.1",
    "E:0.98|k:400|x:0.07", "E:0.99|k:88|m:0.22|v:3|x:0.15", "E:1.12|k:350|x:0.08", "E:1.2|k:240|m:0.15|v:4|x:0.1",
    "E:1.47|F:21|x:0.14", "E:1.62|h:0.9|k:400|m:0.18|x:0.09", "E:1.75|k:350|x:0.1", "E:2.2|k:110|x:0.2",
    "E:2.7|k:60|x:0.3", "E:2.94|k:1200|x:0.07", "E:3.15|k:280|x:0.15", "E:4.6|F:46|k:230|x:0.2",
    "E:5.4|k:270|m:0.3|v:6|x:0.2", "F:10.2|k:340|largo:0.125|largo:0.155|x:0.03", "F:10.5|F:3.5|kx:3|x:0.028|x:0.084",
    "F:105|F:130|F:22|ang:90|d:0.34|d:0.56|d:0.65|tau:0.3|tau:14.3|tau:44.2|tau:58.8", "F:11.2|k:70|x:0.16",
    "F:110|F:28|F:35|ang:90|d:0.44|d:0.62|d:0.95|tau:0.1|tau:21.7|tau:26.6|tau:48.4", "F:110|ang:30|d:0.22|tau:12.1",
    "F:110|ang:90|d:0.36|tau:39.6", "F:115|F:38|ang:90|d:0.22|d:0.45|tau:17.1|tau:25.3|tau:8.2",
    "F:115|ang:90|d:0.38|tau:43.7", "F:11|F:5.5|kx:0.5|x:0.033|x:0.066",
    "F:125|F:175|ang:90|d:0.34|d:0.52|tau:5.5|tau:59.5|tau:65", "F:125|ang:90|d:0.44|tau:55", "F:12|k:75|x:0.16",
    "F:130|ang:90|d:0.24|tau:31.2", "F:135|F:155|ang:90|d:0.38|d:0.44|tau:0.5|tau:58.9|tau:59.4",
    "F:135|ang:90|d:0.32|tau:43.2", "F:13|F:26|kx:2|x:0.052|x:0.104", "F:13|k:260|x:0.05",
    "F:140|F:95|ang:90|d:0.32|d:0.42|tau:39.9|tau:4.9|tau:44.8", "F:140|ang:30|d:0.65|tau:45.5|tau:78.8",
    "F:140|ang:90|d:0.45|tau:63", "F:145|ang:90|d:0.34|tau:49.3",
    "F:14|F:52|F:65|ang:90|d:0.26|d:0.55|d:0.65|tau:16.9|tau:2.6|tau:28.6|tau:9.1", "F:14|k:350|x:0.04",
    "F:14|k:500|x:0.028", "F:160|ang:90|d:0.65|tau:104", "F:17|k:680|x:0.025", "F:210|ang:0|d:0.38|tau:0",
    "F:21|k:140|x:0.15", "F:21|k:600|x:0.035", "F:220|ang:30|d:0.38|tau:41.8", "F:220|ang:90|d:0.55|tau:121",
    "F:225|F:280|ang:90|d:0.45|d:0.56|tau:126", "F:22|F:85|ang:90|d:0.24|d:0.55|tau:12.1|tau:20.4|tau:8.3",
    "F:22|ang:90|d:0.85|tau:18.7", "F:240|ang:90|d:0.26|tau:62.4", "F:26|F:34|ang:90|d:0.65|d:0.85|tau:0|tau:22.1",
    "F:26|ang:90|d:0.95|tau:24.7", "F:26|k:200|x:0.13", "F:27|k:540|x:0.05", "F:280|ang:30|d:0.24|tau:33.6|tau:67.2",
    "F:280|ang:90|d:0.22|tau:61.6", "F:28|k:1400|x:0.02", "F:3.3|k:30|x:0.11", "F:3.8|k:95|x:0.04",
    "F:33|F:42|k:1500|x:0.022|x:0.028", "F:33|ang:0|d:0.95|tau:0", "F:34|ang:90|d:0.45|tau:15.3",
    "F:35|ang:90|d:0.32|tau:11.2", "F:35|d:0.24|tau:8.4|tau:840", "F:360|ang:30|ang:90|d:0.175|tau:31.5|tau:63",
    "F:360|ang:30|d:0.26|tau:46.8", "F:36|k:1500|x:0.024", "F:4.2|F:67.2|k:140|largo:0.45|largo:0.48|x:0.03",
    "F:4.2|k:60|x:0.07", "F:4.5|k:60|x:0.075", "F:42|ang:90|d:0.55|tau:23.1", "F:42|k:1200|x:0.035",
    "F:5.6|k:160|x:0.035", "F:52.5|k:700|x:0.075", "F:52|ang:30|d:0.45|tau:11.7|tau:23.4",
    "F:55|ang:90|d:0.62|tau:34.1", "F:55|d:0.14|d:0.32|d:0.46|tau:17.6|tau:7.7",
    "F:56|ang:30|d:0.85|tau:23.8|tau:47.6", "F:6.3|k:35|x:0.18", "F:6.5|k:50|x:0.13", "F:6.8|k:40|x:0.17",
    "F:65|ang:30|d:0.48|tau:15.6|tau:31.2", "F:65|ang:90|d:0.42|tau:27.3", "F:7.8|k:130|x:0.06",
    "F:72|F:88|ang:90|d:0.45|d:0.55|tau:0|tau:39.6", "F:7|k:175|x:0.04", "F:7|k:280|x:0.025", "F:8.4|k:420|x:0.02",
    "F:85|ang:90|d:0.48|tau:40.8", "F:85|d:0.18|tau:15.3", "F:9.2|k:460|largo:0.085|largo:0.105|x:0.02",
    "F:9.9|k:220|x:0.045", "F:95|ang:30|d:0.36|tau:17.1|tau:34.2", "F:95|ang:90|d:0.28|tau:26.6",
    "F:99|k:1800|x:0.055", "L:2.8|N:105|N:210|N:315|P:420|a:0.7", "L:3.2|N:135|N:265|P:260|Pt:140|a:0.8",
    "L:3.6|P:84|Pt:132|a:1.1|d:0.7", "L:4.4|N:1270|P:330|P:660|Pt:280|d:1.1|d:2.2",
    "L:4.5|N:345|N:555|P:630|Pt:270|a:1.5", "L:4.6|P:330|P:370|P:530|d:1.1|d:2.2|d:2.3",
    "L:4.8|N:220|N:440|Pt:660|a:1.2", "N:1020|N:1200|P:340|P:680|Pt:180", "N:1140|P:310|P:620|Pt:210|d:1.15|d:2.3",
    "N:1300|P:370|P:740|Pt:190|d:1.05|d:2.1", "N:1310|P:380|P:760|Pt:170|d:0.95|d:1.9",
    "N:1400|P:390|P:780|Pt:230|d:1.1|d:2.2", "N:2.94|P:0.6|P:0.84|Pt:1.5|d:0.35|d:0.49",
    "N:870|P:290|P:580|d:1.2|d:2.4", "N:920|P:230|P:690|d:0.8|d:2.4", "P:210|P:770|d:0.6|d:2.2",
    "P:220|P:550|d:0.76|d:1.9", "P:260|P:520|d:1.05|d:2.1", "P:270|P:570|d:0.9|d:1.9", "P:28|P:8|d:0.06|d:0.21",
    "P:330|P:510|d:1.1|d:1.7", "P:340|P:850|d:0.92|d:2.3", "P:45|P:7.5|d:0.07|d:0.42",
    "texto:al tomar una curva, gael gira el volante con las dos manos: una sube y la otra baja, con fuerzas iguales y opuestas. ¿está en equilibrio el volante?",
    "texto:en su cuaderno, ximena escribió que apretó un tornillo con una torca de 12 joules. ¿qué le corriges?",
    "texto:jalas el pedal de tu bici hacia el eje, a lo largo de la biela. ¿gira la biela?",
    "texto:leonardo estira tanto el resorte de un bolígrafo que ya no regresa a su largo. ¿qué le pasó? ¿sigue cumpliendo f = kx?",
    "texto:para abrir la puerta del salón, emilio empuja a un palmo de las bisagras y apenas la mueve; regina la abre con un dedo desde la orilla. ¿por qué?",
    "texto:santiago y su hermana nivelan un sube y baja. él se recorre hacia la punta de su lado. ¿qué lado baja?",
    "texto:un dinamómetro marca 4.6 n con una bolsa de dulces colgada. ¿mide la masa o el peso? ¿qué masa tiene la bolsa?",
    "texto:un lanzador de dardos de juguete funciona con un resorte. si lo comprimes el doble, ¿guarda el doble de energía?",
    "texto:un mecánico no logra aflojar un birlo oxidado. mete un tubo en el mango de la llave, empuja con la misma fuerza y lo afloja. ¿qué cambió?",
    "texto:una tabla pareja se apoya en un tronco justo en su centro y se queda quieta. ¿por qué su peso no la hace girar?"
  ];

  function plano(html) {
    return String(html || '').replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<\/?sub>/g, '').replace(/<[^>]+>/g, ' ')
      .replace(/[  ]/g, ' ').replace(/−/g, '-').replace(/\s+/g, ' ');
  }
  function claveTexto(html) { return 'texto:' + plano(html).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function valor(v) { return typeof v === 'number' ? String(Number(v.toPrecision(6))) : String(v); }
  // Las cantidades de un ejercicio, desde sus papeles: { F: 80, d: 0.25 } → ['F:80', 'd:0.25'].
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
     th-torca · τ = Fd
     ================================================================== */
  // Dónde se empuja: el texto y las distancias al eje (m) y fuerzas (N) creíbles. En cm, las mismas distancias.
  var PALANCAS = [
    { id: 'llave', d: [0.15, 0.2, 0.25, 0.3, 0.35, 0.4], F: [20, 25, 30, 40, 50, 60, 70, 80, 100, 120, 150, 200],
      torca: 'Empujas el extremo de una llave de {d} con {F}, perpendicular a la llave.',
      corta: 'Empujas el extremo de una llave de {d} con {F}, perpendicular.',
      pideF: 'Una tuerca se afloja con una torca de {tau}. ¿Con qué fuerza, perpendicular, empujas el extremo de una llave de {d}?',
      pideD: 'Una tuerca se afloja con una torca de {tau}, y empujas con {F}, perpendicular. ¿Qué tan larga debe ser la llave?',
      inclinada: 'Empujas el extremo de una llave de {d} con {F}, inclinada: la fuerza forma 30° con la llave.',
      alEje: 'Empujas el extremo de una llave de {d} con {F}, pero hacia la tuerca, a lo largo de la llave.',
      cosa: 'una llave', sitio: 'el extremo de la llave' },
    { id: 'puerta', d: [0.5, 0.6, 0.7, 0.75, 0.8, 0.9], F: [4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40],
      torca: 'Empujas una puerta a {d} de las bisagras con {F}, perpendicular a la puerta.',
      corta: 'Empujas una puerta a {d} de las bisagras con {F}, perpendicular.',
      pideF: 'Una puerta se abre con una torca de {tau}. ¿Con qué fuerza, perpendicular, la empujas a {d} de las bisagras?',
      pideD: 'Una puerta se abre con una torca de {tau}. Si la empujas con {F}, perpendicular, ¿a qué distancia de las bisagras empujas?',
      inclinada: 'Empujas una puerta a {d} de las bisagras con {F}, inclinada: la fuerza forma 30° con la puerta.',
      alEje: 'Empujas una puerta abierta a {d} de las bisagras con {F}, pero hacia las bisagras, a lo largo de la puerta.',
      cosa: 'una puerta', sitio: 'la puerta' },
    { id: 'pedal', d: [0.15, 0.16, 0.17, 0.18], F: [100, 200, 300, 400, 500, 600],
      torca: 'Pisas el pedal de una bicicleta con {F}, perpendicular a la biela, que mide {d} del eje al pedal.',
      corta: 'Pisas un pedal con {F}, perpendicular a la biela, de {d}.',
      pideF: 'Para subir una cuesta hace falta una torca de {tau} en la biela, de {d}. ¿Con qué fuerza, perpendicular, pisas el pedal?',
      pideD: 'Pisas un pedal con {F}, perpendicular a la biela, y haces una torca de {tau}. ¿Cuánto mide la biela, del eje al pedal?',
      inclinada: 'Pisas un pedal con {F}, inclinada: la fuerza forma 30° con la biela, que mide {d} del eje al pedal.',
      cosa: 'una biela', sitio: 'el pedal' },
    { id: 'cruz', d: [0.2, 0.25, 0.3, 0.35], F: [50, 60, 80, 100, 120, 150, 200, 250, 300],
      torca: 'Para cambiar una llanta, empujas un brazo de la llave de cruz a {d} del centro, con {F}, perpendicular.',
      corta: 'Empujas un brazo de una llave de cruz a {d} del centro con {F}, perpendicular.',
      pideF: 'Un birlo de llanta se afloja con una torca de {tau}. ¿Con qué fuerza, perpendicular, empujas la llave de cruz a {d} del centro?',
      pideD: 'Un birlo de llanta se afloja con una torca de {tau}, y empujas con {F}, perpendicular. ¿A qué distancia del centro empujas la llave de cruz?',
      inclinada: 'Empujas un brazo de una llave de cruz a {d} del centro con {F}, inclinada: la fuerza forma 30° con el brazo.',
      alEje: 'Empujas un brazo de una llave de cruz, a {d} del centro, con {F}, pero hacia el centro, a lo largo del brazo.',
      cosa: 'una llave de cruz', sitio: 'el brazo de la llave' },
    { id: 'barreta', d: [0.6, 0.8, 1, 1.2, 1.5], F: [50, 60, 80, 100, 120, 150, 200, 250, 300],
      torca: 'Empujas el extremo de una barreta con {F}, perpendicular, a {d} de donde se apoya.',
      corta: 'Empujas una barreta con {F}, perpendicular, a {d} de su apoyo.',
      pideF: 'Para mover una piedra hace falta una torca de {tau}. ¿Con qué fuerza, perpendicular, empujas una barreta a {d} de su apoyo?',
      pideD: 'Para mover una piedra hace falta una torca de {tau}, y empujas con {F}, perpendicular. ¿A qué distancia del apoyo de la barreta empujas?',
      alEje: 'Empujas una barreta a {d} de su apoyo con {F}, pero hacia el apoyo, a lo largo de la barreta.',
      cosa: 'una barreta', sitio: 'la barreta' },
    { id: 'volante', d: [0.18, 0.2], F: [10, 15, 20, 25, 30, 40, 50],
      torca: 'Giras el volante de un auto: empujas su borde, a {d} del centro, con {F}, perpendicular al radio.',
      corta: 'Empujas el borde de un volante, a {d} del centro, con {F}, perpendicular.',
      pideF: 'Para girar el volante de un auto hace falta una torca de {tau}. ¿Con qué fuerza, perpendicular al radio, empujas su borde, a {d} del centro?',
      pideD: 'Empujas el borde de un volante con {F}, perpendicular al radio, y haces una torca de {tau}. ¿A qué distancia del centro está el borde?',
      cosa: 'un volante', sitio: 'el volante' }
  ];
  // Las que sirven para cada cosa: la mitad de la llave de cruz y del volante cambian poco.
  var CON_CM = PALANCAS.filter(function (p) { return p.id === 'llave' || p.id === 'puerta' || p.id === 'cruz' || p.id === 'pedal'; });
  var CON_OTRA = PALANCAS.filter(function (p) { return p.id === 'llave' || p.id === 'barreta' || p.id === 'cruz'; });
  function pDatos(p, d, Fz, tau, cm) {
    return { d: cm ? con(limpia(d * 100), 'cm') : con(d, 'm'), F: con(Fz, 'N'), tau: con(tau, 'N·m') };
  }
  function errPunto(a, x, c) { return 'Revisa el punto decimal: ' + fmt(a) + ' × ' + fmt(x) + ' = ' + fmt(c) + '.'; }

  // 1 · La torca, con la fuerza perpendicular.
  function tCalc() {
    var p = azar(PALANCAS), d = azar(p.d), Fz = azar(p.F), tau = limpia(Fz * d);
    if (!limpio(tau)) return null;
    return {
      en: plantilla(p.torca, pDatos(p, d, Fz, tau)) + ' ¿Qué torca haces?',
      ok: con(tau, 'N·m'), falsas: [
        falsaN(Fz / d, 'N·m', 'Dividiste: la torca es la fuerza por la distancia, τ = Fd.'),
        falsaN(tau * 10, 'N·m', errPunto(Fz, d, tau)),
        falsaN(tau / 10, 'N·m', errPunto(Fz, d, tau)),
        falsa(true, con(tau, 'J'), 'La torca no va en joules: τ = Fd se deja en N·m. El joule es del trabajo, donde el cuerpo avanza.')
      ],
      pasos: ['La fuerza es perpendicular: d es el brazo de palanca.', 'τ = Fd = ' + fmt(Fz) + ' × ' + fmt(d) + ' = ' + b(con(tau, 'N·m')) + '.'],
      ask: 'Calcula la torca',
      datos: { tipo: 'torca', ctx: p.id }, dados: { F: Fz, ang: 90, d: d }, pide: { tau: tau }
    };
  }
  // 1 · La fuerza que hace falta: F = τ/d.
  function tFuerza() {
    var p = azar(PALANCAS), d = azar(p.d), Fz = azar(p.F), tau = limpia(Fz * d);
    if (!limpio(tau)) return null;
    return {
      en: plantilla(p.pideF, pDatos(p, d, Fz, tau)),
      ok: con(Fz, 'N'), falsas: [
        falsaN(tau * d, 'N', 'Multiplicaste: de τ = Fd, F = τ/d.'),
        falsaN(d / tau, 'N', 'Al revés: F = τ/d, la torca entre la distancia.'),
        falsaN(Fz * 10, 'N', 'Revisa el punto decimal: ' + fmt(tau) + ' ÷ ' + fmt(d) + ' = ' + fmt(Fz) + '.'),
        falsaN(Fz / 10, 'N', 'Revisa el punto decimal: ' + fmt(tau) + ' ÷ ' + fmt(d) + ' = ' + fmt(Fz) + '.'),
        falsa(true, con(tau, 'N'), 'Ésa es la torca: falta dividir entre la distancia, F = τ/d.')
      ],
      pasos: ['De τ = Fd: F = ' + fr('τ', 'd') + ' = ' + fr(fmt(tau), fmt(d)) + ' = ' + b(con(Fz, 'N')) + '.'],
      ask: 'Calcula la fuerza',
      datos: { tipo: 'fuerza', ctx: p.id }, dados: { ang: 90, d: d, tau: tau }, pide: { F: Fz }
    };
  }
  // 1 · La distancia que hace falta: d = τ/F.
  function tDist() {
    var p = azar(PALANCAS), d = azar(p.d), Fz = azar(p.F), tau = limpia(Fz * d);
    if (!limpio(tau)) return null;
    return {
      en: plantilla(p.pideD, pDatos(p, d, Fz, tau)),
      ok: con(d, 'm'), falsas: [
        falsaN(tau * Fz, 'm', 'Multiplicaste: de τ = Fd, d = τ/F.'),
        falsaN(Fz / tau, 'm', 'Al revés: d = τ/F, la torca entre la fuerza.'),
        falsaN(d * 10, 'm', 'Revisa el punto decimal: ' + fmt(tau) + ' ÷ ' + fmt(Fz) + ' = ' + fmt(d) + '.'),
        falsaN(d * 100, 'cm', 'Revisa la unidad: ' + fmt(tau) + ' ÷ ' + fmt(Fz) + ' = ' + fmt(d) + ' m, que son ' + fmt(limpia(d * 100)) + ' cm.', 1)
      ],
      pasos: ['De τ = Fd: d = ' + fr('τ', 'F') + ' = ' + fr(fmt(tau), fmt(Fz)) + ' = ' + b(con(d, 'm')) + '.'],
      ask: 'Calcula la distancia',
      datos: { tipo: 'distancia', ctx: p.id }, dados: { F: Fz, ang: 90, tau: tau }, pide: { d: d }
    };
  }
  // 1 · La misma torca con otra llave: al doble de distancia, la mitad de fuerza.
  function tOtra() {
    var p = azar(CON_OTRA), d1 = azar(p.d), d2 = azar(p.d), F1 = azar(p.F);
    if (d1 === d2) return null;
    var tau = limpia(F1 * d1), F2 = limpia(tau / d2);
    if (!limpio(tau) || !limpio(F2) || F2 < 5) return null;
    var cosa = p.id === 'barreta' ? 'empujándola a ' : 'empujando el extremo de ' + p.cosa + ' de ';
    var cosa2 = p.id === 'barreta' ? 'Si la empujas a ' : 'Con ' + p.cosa.replace('una ', 'otra ').replace('un ', 'otro ') + ' de ';
    var en = p.id === 'barreta'
      ? 'Con una barreta mueves una piedra empujando con ' + con(F1, 'N') + ', perpendicular, a ' + con(d1, 'm') + ' del apoyo. ¿Con qué fuerza la mueves si empujas a ' + con(d2, 'm') + ' del apoyo?'
      : 'Aflojas una tuerca con ' + con(F1, 'N') + ', perpendicular, ' + cosa + con(d1, 'm') + '. ' + cosa2 + con(d2, 'm') + ', ¿con qué fuerza la aflojas?';
    return {
      en: en,
      ok: con(F2, 'N'), falsas: [
        falsaN(F1 * d2 / d1, 'N', 'Al revés: con más distancia al eje hace falta menos fuerza.'),
        falsa(true, con(F1, 'N'), 'La fuerza cambia: lo que se queda igual es la torca, ' + con(tau, 'N·m') + '.'),
        falsaN(tau, 'N', 'Ésa es la torca, ' + con(tau, 'N·m') + ': falta dividir entre ' + con(d2, 'm') + '.'),
        falsaN(F1 + (d1 - d2) * 100, 'N', 'La fuerza no cambia por restas: la torca, Fd, debe ser la misma.')
      ],
      pasos: ['La torca que hace falta es la misma: τ = ' + fmt(F1) + ' × ' + fmt(d1) + ' = ' + con(tau, 'N·m') + '.',
        'F = ' + fr(fmt(tau), fmt(d2)) + ' = ' + b(con(F2, 'N')) + '.'],
      ask: 'Calcula la fuerza',
      datos: { tipo: 'otra', ctx: p.id }, dados: { F: F1, d: [d1, d2] }, pide: { F: F2, tau: tau }
    };
  }

  // 2 · La torca con la distancia en centímetros.
  function tCm() {
    var p = azar(CON_CM), d = azar(p.d), Fz = azar(p.F), tau = limpia(Fz * d), cm = limpia(d * 100);
    if (!limpio(tau)) return null;
    return {
      en: plantilla(p.corta, pDatos(p, d, Fz, tau, true)) + ' ¿Qué torca haces?',
      ok: con(tau, 'N·m'), falsas: [
        falsaN(Fz * cm, 'N·m', 'Faltó pasar los centímetros a metros: ' + con(cm, 'cm') + ' son ' + con(d, 'm') + '.'),
        falsaN(Fz * cm / 10, 'N·m', 'En un metro hay 100 cm, no 10: ' + con(cm, 'cm') + ' son ' + con(d, 'm') + '.'),
        falsaN(Fz / d, 'N·m', 'Dividiste: la torca es la fuerza por la distancia, τ = Fd.'),
        falsa(true, con(tau, 'J'), 'La torca no va en joules: se deja en N·m.')
      ],
      pasos: [pasaCm(cm) + '.', 'τ = ' + fmt(Fz) + ' × ' + fmt(d) + ' = ' + b(con(tau, 'N·m')) + '.'],
      ask: 'Calcula la torca',
      datos: { tipo: 'torcaCm', ctx: p.id }, dados: { F: Fz, ang: 90, d: d }, pide: { tau: tau }
    };
  }
  // 2 · La fuerza que hace falta, con la distancia en centímetros.
  function tFuerzaCm() {
    var p = azar(CON_CM), d = azar(p.d), Fz = azar(p.F), tau = limpia(Fz * d), cm = limpia(d * 100);
    if (!limpio(tau)) return null;
    return {
      en: 'Hace falta una torca de ' + con(tau, 'N·m') + '. ¿Con qué fuerza, perpendicular, empujas ' + p.sitio + ' a ' + con(cm, 'cm') + ' del eje?',
      ok: con(Fz, 'N'), falsas: [
        falsaN(tau / cm, 'N', 'Faltó pasar los centímetros a metros: ' + con(cm, 'cm') + ' son ' + con(d, 'm') + '.'),
        falsaN(tau * d, 'N', 'Multiplicaste: de τ = Fd, F = τ/d.'),
        falsaN(Fz / 10, 'N', 'Revisa el punto decimal: ' + fmt(tau) + ' ÷ ' + fmt(d) + ' = ' + fmt(Fz) + '.'),
        falsaN(Fz * 10, 'N', 'Revisa el punto decimal: ' + fmt(tau) + ' ÷ ' + fmt(d) + ' = ' + fmt(Fz) + '.')
      ],
      pasos: [pasaCm(cm) + '.', 'F = ' + fr(fmt(tau), fmt(d)) + ' = ' + b(con(Fz, 'N')) + '.'],
      ask: 'Calcula la fuerza',
      datos: { tipo: 'fuerzaCm', ctx: p.id }, dados: { ang: 90, d: d, tau: tau }, pide: { F: Fz }
    };
  }
  // 2 · La distancia que hace falta, en centímetros.
  function tDistCm() {
    var p = azar(CON_CM), d = azar(p.d), Fz = azar(p.F), tau = limpia(Fz * d), cm = limpia(d * 100);
    if (!limpio(tau)) return null;
    return {
      en: 'Hace falta una torca de ' + con(tau, 'N·m') + ' y empujas ' + p.sitio + ' con ' + con(Fz, 'N') + ', perpendicular. ¿A cuántos centímetros del eje empujas?',
      ok: con(cm, 'cm'), falsas: [
        falsaN(d, 'cm', 'Ésos son metros: ' + con(d, 'm') + ' son ' + con(cm, 'cm') + '.'),
        falsaN(Fz / tau * 100, 'cm', 'Al revés: d = τ/F, la torca entre la fuerza.'),
        falsaN(cm * 10, 'cm', 'En un metro hay 100 cm: ' + con(d, 'm') + ' son ' + con(cm, 'cm') + '.'),
        falsaN(cm / 10, 'cm', 'En un metro hay 100 cm: ' + con(d, 'm') + ' son ' + con(cm, 'cm') + '.')
      ],
      pasos: ['d = ' + fr(fmt(tau), fmt(Fz)) + ' = ' + con(d, 'm') + ', que son ' + b(con(cm, 'cm')) + '.'],
      ask: 'Calcula la distancia',
      datos: { tipo: 'distCm', ctx: p.id }, dados: { F: Fz, ang: 90, tau: tau }, pide: { d: d }
    };
  }
  // 2 · La misma torca con otra llave, en centímetros.
  function tOtraCm() {
    var p = azar(CON_OTRA.filter(function (w) { return w.id !== 'barreta'; })), d1 = azar(p.d), d2 = azar(p.d), F1 = azar(p.F);
    if (d1 === d2) return null;
    var tau = limpia(F1 * d1), F2 = limpia(tau / d2), c1 = limpia(d1 * 100), c2 = limpia(d2 * 100);
    if (!limpio(tau) || !limpio(F2) || F2 < 5) return null;
    return {
      en: 'Con ' + p.cosa + ' de ' + con(c1, 'cm') + ' aflojas una tuerca empujando con ' + con(F1, 'N') + '. ¿Con cuánta fuerza la aflojas con una de ' + con(c2, 'cm') + '?',
      ok: con(F2, 'N'), falsas: [
        falsaN(F1 * d2 / d1, 'N', 'Al revés: con más distancia al eje hace falta menos fuerza.'),
        falsa(true, con(F1, 'N'), 'Lo que se queda igual es la torca, no la fuerza.'),
        falsaN(F1 * c1, 'N', 'Ésa es la torca, con los centímetros sin pasar: falta dividir entre la otra distancia.'),
        falsaN(tau, 'N', 'Ésa es la torca, ' + con(tau, 'N·m') + ': falta dividir entre ' + con(d2, 'm') + '.')
      ],
      pasos: ['La torca es la misma: ' + fmt(F1) + ' × ' + fmt(d1) + ' = ' + con(tau, 'N·m') + '.',
        'F = ' + fr(fmt(tau), fmt(d2)) + ' = ' + b(con(F2, 'N')) + '.'],
      ask: 'Calcula la fuerza',
      datos: { tipo: 'otraCm', ctx: p.id }, dados: { F: F1, d: [d1, d2] }, pide: { F: F2, tau: tau }
    };
  }

  // 3 · La fuerza inclinada 30°: τ = Fd sen 30° = ½Fd.
  var INCLINAN = PALANCAS.filter(function (p) { return p.inclinada; });
  var AL_EJE = PALANCAS.filter(function (p) { return p.alEje; });
  function tInclinada() {
    var p = azar(INCLINAN), d = azar(p.d), Fz = azar(p.F), tau = limpia(Fz * d / 2), todo = limpia(Fz * d);
    if (!limpio(tau)) return null;
    var cos = limpia(Math.round(todo * 0.87 * 10) / 10);
    return {
      en: plantilla(p.inclinada, pDatos(p, d, Fz, tau)) + ' ¿Qué torca haces?',
      ok: con(tau, 'N·m'), falsas: [
        falsa(true, con(todo, 'N·m'), 'Ésa sería con la fuerza perpendicular: inclinada, τ = Fd sen θ, y sen 30° = ½.'),
        falsa(cos > 0 && cos !== tau && cos !== todo, '≈' + NB + con(cos, 'N·m'), 'Usaste cos 30° ≈ 0.87: va el seno, sen 30° = ½. Lo que hace girar es la parte perpendicular de la fuerza.'),
        falsaN(todo * 30, 'N·m', 'Multiplicaste por el ángulo: va sen 30° = ½, no 30.'),
        falsaN(todo * 2, 'N·m', 'Al revés: sen 30° = ½, así que la torca es la mitad de Fd, no el doble.')
      ],
      pasos: ['Con la fuerza inclinada: τ = Fd sen θ, y sen 30° = ½.', 'τ = ' + fmt(Fz) + ' × ' + fmt(d) + ' × ½ = ' + b(con(tau, 'N·m')) + '.'],
      ask: 'Calcula la torca',
      datos: { tipo: 'inclinada', ctx: p.id }, dados: { F: Fz, ang: 30, d: d }, pide: { tau: tau }
    };
  }
  // 3 · La fuerza inclinada 30° que hace falta: F = τ/(d sen 30°) = 2τ/d.
  function tInclinadaF() {
    var p = azar(INCLINAN), d = azar(p.d), Fz = azar(p.F), tau = limpia(Fz * d / 2);
    if (!limpio(tau)) return null;
    return {
      en: 'Hace falta una torca de ' + con(tau, 'N·m') + ', y empujas ' + p.sitio + ' a ' + con(d, 'm') + ' del eje, con la fuerza inclinada 30°. ¿Con qué fuerza empujas?',
      ok: con(Fz, 'N'), falsas: [
        falsaN(tau / d, 'N', 'Ésa sería con la fuerza perpendicular: inclinada 30°, sólo la mitad hace girar.'),
        falsaN(tau / d / 2, 'N', 'Al revés: como sen 30° = ½, hace falta el doble de fuerza, no la mitad.'),
        falsaN(tau * d * 2, 'N', 'Multiplicaste: F = τ/(d sen 30°).'),
        falsaN(Fz * 10, 'N', 'Revisa el punto decimal: ' + fmt(tau) + ' ÷ ' + fmt(limpia(d / 2)) + ' = ' + fmt(Fz) + '.')
      ],
      pasos: ['τ = Fd sen 30°, con sen 30° = ½: F = ' + fr('τ', 'd × ½') + '.', 'F = ' + fr(fmt(tau), fmt(limpia(d / 2))) + ' = ' + b(con(Fz, 'N')) + '.'],
      ask: 'Calcula la fuerza',
      datos: { tipo: 'inclinadaF', ctx: p.id }, dados: { ang: 30, d: d, tau: tau }, pide: { F: Fz }
    };
  }
  // 3 · La fuerza que apunta al eje: no hace girar.
  function tHaciaEje() {
    var p = azar(AL_EJE), d = azar(p.d), Fz = azar(p.F), todo = limpia(Fz * d);
    if (!limpio(todo)) return null;
    return {
      en: plantilla(p.alEje, pDatos(p, d, Fz, todo)) + ' ¿Qué torca haces?',
      ok: con(0, 'N·m'), falsas: [
        falsa(true, con(todo, 'N·m'), 'Así sería perpendicular: si la fuerza apunta al eje, no hace girar.'),
        falsaN(todo / 2, 'N·m', 'Ésa sería con la fuerza inclinada 30°: hacia el eje, el ángulo es 0° y sen 0° = 0.'),
        falsaN(Fz / d, 'N·m', 'La torca no es F/d; y si la fuerza apunta al eje, es cero.'),
        falsa(true, con(Fz, 'N·m'), 'Una fuerza que apunta al eje no hace torca: τ = Fd sen 0° = 0.')
      ],
      pasos: ['La fuerza apunta al eje: el ángulo es 0° y sen 0° = 0.', 'τ = ' + fmt(Fz) + ' × ' + fmt(d) + ' × 0 = ' + b(con(0, 'N·m')) + ': no gira.'],
      ask: 'Calcula la torca',
      datos: { tipo: 'haciaEje', ctx: p.id }, dados: { F: Fz, ang: 0, d: d }, pide: { tau: 0 }
    };
  }
  // 3 · La torca neta de dos fuerzas que giran en sentidos contrarios (+ contra las manecillas, − a favor).
  var GIRAN = [
    { cosa: 'un carrusel', d: [0.5, 1, 1.2, 1.5, 2], F: [20, 25, 30, 40, 50, 60, 80] },
    { cosa: 'una puerta giratoria', d: [0.4, 0.5, 0.6, 0.8, 0.9, 1], F: [10, 15, 20, 25, 30, 40, 50] },
    { cosa: 'una rueda de la fortuna de juguete', d: [0.1, 0.15, 0.2, 0.25, 0.3], F: [2, 4, 5, 6, 8, 10, 12] }
  ];
  var DOS = [['Sofía', 'Diego'], ['Carla', 'Iván'], ['Paola', 'Hugo'], ['Rosa', 'Toño'], ['Lucía', 'Pablo'], ['Elena', 'Mateo'], ['Julia', 'Bruno'], ['Marta', 'Raúl']];
  function tNeta() {
    var g = azar(GIRAN), n = azar(DOS), d1 = azar(g.d), d2 = azar(g.d), F1 = azar(g.F), F2 = azar(g.F);
    var t1 = limpia(F1 * d1), t2 = limpia(F2 * d2), neta = limpia(t1 - t2);
    if (!limpio(t1) || !limpio(t2) || neta === 0 || F1 === F2 || d1 === d2) return null;
    // Que gane la torca, no la fuerza: si no, «gana la fuerza más grande» daría lo mismo.
    if ((t1 > t2) === (F1 > F2)) return null;
    var sentido = function (x) { return x > 0 ? 'contra las manecillas' : 'a favor de las manecillas'; };
    var a = Math.abs(neta);
    return {
      en: n[0] + ' empuja ' + g.cosa + ' con ' + con(F1, 'N') + ', a ' + con(d1, 'm') + ' del eje, contra las manecillas del reloj; ' + n[1] + ', con ' + con(F2, 'N') + ' a ' + con(d2, 'm') + ', a favor. Las dos fuerzas son perpendiculares. ¿Cuál es la torca neta?',
      ok: con(a, 'N·m') + ', ' + sentido(neta), falsas: [
        falsa(true, con(a, 'N·m') + ', ' + sentido(-neta), 'El signo: gana la torca más grande, ' + con(Math.max(t1, t2), 'N·m') + ', no la fuerza más grande.'),
        falsaN(t1 + t2, 'N·m', 'Las torcas giran en sentidos contrarios: se restan, no se suman.'),
        falsa(limpio(Math.abs(F1 - F2) * Math.abs(d1 - d2)) && limpia(Math.abs(F1 - F2) * Math.abs(d1 - d2)) !== a,
          con(limpia(Math.abs(F1 - F2) * Math.abs(d1 - d2)), 'N·m') + ', ' + sentido(neta), 'Restaste fuerzas y distancias por separado: se resta cada torca completa, Fd.'),
        falsa(true, con(Math.abs(F1 - F2), 'N') + ', ' + sentido(F1 - F2), 'Ésa es la diferencia de las fuerzas: la torca es Fd.')
      ],
      pasos: [n[0] + ': +' + fmt(F1) + ' × ' + fmt(d1) + ' = +' + con(t1, 'N·m') + '; ' + n[1] + ': ' + MENOS + fmt(F2) + ' × ' + fmt(d2) + ' = ' + MENOS + con(t2, 'N·m') + '.',
        NETA + ' = ' + fmt(t1) + ' ' + MENOS + ' ' + fmt(t2) + ' = ' + (neta > 0 ? '+' : '') + fmt(neta) + NB + 'N·m: ' + b(con(a, 'N·m') + ', ' + sentido(neta)) + '.'],
      ask: 'Calcula la torca neta',
      datos: { tipo: 'neta', cosa: g.cosa }, dados: { F: [F1, F2], ang: 90, d: [d1, d2] }, pide: { tau: a }
    };
  }

  function genTorca(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([tCalc, tCalc, tFuerza, tDist, tOtra], 'La torca', 1);
    if (nivel === 2) return intenta([tCm, tCm, tFuerzaCm, tDistCm, tOtraCm], 'La torca', 2);
    return intenta([tInclinada, tInclinada, tInclinadaF, tHaciaEje, tNeta, tNeta, tNeta, tNeta, tNeta], 'La torca', 3);
  }

  /* ==================================================================
     th-equilibrio · F neta = 0 y τ neta = 0
     ================================================================== */
  // Masas creíbles: niños de 20 a 40 kg y adultos de 50 a 90 kg; un sube y baja de 3 a 4 m: a lo más 2 m del apoyo.
  var NINOS = [20, 24, 25, 28, 30, 32, 35, 36, 40];
  var ADULTOS = [50, 54, 56, 60, 64, 70, 72, 75, 80, 84, 90];
  var PERSONAS = NINOS.concat(ADULTOS);
  var D_SUBE = [0.5, 0.6, 0.75, 0.8, 0.9, 1, 1.2, 1.25, 1.4, 1.5, 1.6, 1.75, 1.8, 2];
  var TRES = [['Sofía', 'Diego', 'Iván'], ['Carla', 'Hugo', 'Rosa'], ['Paola', 'Bruno', 'Elena'], ['Lucía', 'Mateo', 'Julia'], ['Marta', 'Raúl', 'Toño']];
  function errG(quien) { return 'Usaste el peso de ' + quien + ' (en N) y la masa del otro (en kg): las dos en kg, o las dos en N.'; }

  // 1 · Dónde se sienta el otro: m₁d₁ = m₂d₂.
  function eDist() {
    var n = azar(DOS), m1 = azar(PERSONAS), m2 = azar(PERSONAS), d1 = azar(D_SUBE);
    if (m1 === m2) return null;
    var d2 = limpia(m1 * d1 / m2), t1 = limpia(m1 * 10 * d1);
    if (!limpio(d2) || d2 > 2 || d2 < 0.3) return null;
    return {
      en: n[0] + ' (' + con(m1, 'kg') + ') se sienta en un sube y baja a ' + con(d1, 'm') + ' del apoyo. ¿A qué distancia del apoyo, del otro lado, se sienta ' + n[1] + ' (' + con(m2, 'kg') + ') para que quede nivelado?',
      ok: con(d2, 'm'), falsas: [
        falsaN(m2 * d1 / m1, 'm', 'Al revés: el que pesa más se sienta más cerca del apoyo.'),
        falsa(true, con(d1, 'm'), 'Con masas distintas, la misma distancia no nivela: las torcas no serían iguales.'),
        falsaN(d2 * 10, 'm', errG(n[0])),
        falsa(limpio(t1), con(t1, 'N·m'), 'Ésa es la torca de ' + n[0] + ': falta dividir entre el peso de ' + n[1] + '.')
      ],
      pasos: ['Las torcas se igualan, y g se cancela: ' + fmt(m1) + ' × ' + fmt(d1) + ' = ' + fmt(m2) + ' × d.',
        'd = ' + fr(fmt(limpia(m1 * d1)), fmt(m2)) + ' = ' + b(con(d2, 'm')) + '.'],
      ask: 'Calcula la distancia',
      datos: { tipo: 'subeDist' }, dados: { P: [m1 * 10, m2 * 10], d: d1 }, pide: { d: d2, tau: t1 }
    };
  }
  // 1 · Cuánta masa tiene el otro.
  function eMasa() {
    var n = azar(DOS), m1 = azar(PERSONAS), d1 = azar(D_SUBE), d2 = azar(D_SUBE);
    if (d1 === d2) return null;
    var m2 = limpia(m1 * d1 / d2);
    if (!limpio(m2) || m2 < 18 || m2 > 95 || m2 !== Math.round(m2)) return null;
    return {
      en: n[0] + ' (' + con(m1, 'kg') + ') está a ' + con(d1, 'm') + ' del apoyo de un sube y baja. Del otro lado, a ' + con(d2, 'm') + ', se sienta ' + n[1] + ', y queda nivelado. ¿Qué masa tiene ' + n[1] + '?',
      ok: con(m2, 'kg'), falsas: [
        falsaN(m1 * d2 / d1, 'kg', 'Al revés: quien está más lejos del apoyo necesita menos masa.'),
        falsa(true, con(m1, 'kg'), 'Con distancias distintas, la misma masa no nivela.'),
        falsaN(m2 * 10, 'kg', 'Ése es su peso, en newtons: su masa es ' + con(m2, 'kg') + '.'),
        falsaN(m1 * d1 * 10, 'kg', 'Ésa es la torca de ' + n[0] + ', en N·m: falta dividir entre ' + con(d2, 'm') + ' y g.')
      ],
      pasos: ['Las torcas se igualan, y g se cancela: ' + fmt(m1) + ' × ' + fmt(d1) + ' = m × ' + fmt(d2) + '.',
        'm = ' + fr(fmt(limpia(m1 * d1)), fmt(d2)) + ' = ' + b(con(m2, 'kg')) + '.'],
      ask: 'Calcula la masa',
      datos: { tipo: 'subeMasa' }, dados: { P: m1 * 10, d: [d1, d2] }, pide: { P: m2 * 10 }
    };
  }
  // 1 · Hacia dónde se inclina: lo decide la torca, no el peso.
  function eLado() {
    var n = azar(DOS), m1 = azar(PERSONAS), m2 = azar(PERSONAS), d1 = azar(D_SUBE), d2 = azar(D_SUBE);
    var t1 = limpia(m1 * 10 * d1), t2 = limpia(m2 * 10 * d2);
    if (m1 === m2 || d1 === d2 || t1 === t2 || !limpio(t1) || !limpio(t2)) return null;
    if ((t1 > t2) === (m1 > m2)) return null;
    var baja = t1 > t2 ? n[0] : n[1], otro = t1 > t2 ? n[1] : n[0];
    return {
      en: 'En un sube y baja, ' + n[0] + ' (' + con(m1, 'kg') + ') se sienta a ' + con(d1, 'm') + ' del apoyo, y ' + n[1] + ' (' + con(m2, 'kg') + '), a ' + con(d2, 'm') + ', del otro lado. ¿Qué pasa?',
      ok: 'Baja el lado de ' + baja, falsas: [
        falsa(true, 'Baja el lado de ' + otro, 'Comparaste las masas: lo que decide es la torca, el peso por la distancia al apoyo.'),
        falsa(true, 'Se queda nivelado', 'Las torcas no son iguales: ' + con(t1, 'N·m') + ' contra ' + con(t2, 'N·m') + '.'),
        falsa(true, 'No se sabe sin el peso de la tabla', 'La tabla es pareja y está apoyada en su centro: su peso cae en el apoyo y no hace torca.')
      ],
      pasos: [n[0] + ': ' + fmt(m1 * 10) + ' × ' + fmt(d1) + ' = ' + con(t1, 'N·m') + '; ' + n[1] + ': ' + fmt(m2 * 10) + ' × ' + fmt(d2) + ' = ' + con(t2, 'N·m') + '.',
        'Gana la torca más grande: ' + b('baja el lado de ' + baja) + '.'],
      ask: 'Elige la correcta',
      datos: { tipo: 'lado', nombres: n }, dados: { P: [m1 * 10, m2 * 10], d: [d1, d2] }, pide: { tau: [t1, t2] }
    };
  }
  // 1 · La barreta: una piedra de un lado del apoyo, tu fuerza del otro.
  function eBarreta() {
    var P = azar([200, 300, 400, 500, 600, 800, 900, 1000, 1200, 1500]), d1 = azar([0.1, 0.15, 0.2, 0.25, 0.3]), d2 = azar([0.6, 0.8, 1, 1.2, 1.5]);
    var Fz = limpia(P * d1 / d2), t = limpia(P * d1);
    if (!limpio(Fz) || Fz < 10) return null;
    return {
      en: 'Una piedra de ' + con(P, 'N') + ' carga una barreta a ' + con(d1, 'm') + ' de su apoyo. ¿Con qué fuerza, perpendicular, empujas del otro lado, a ' + con(d2, 'm') + ' del apoyo, para equilibrarla?',
      ok: con(Fz, 'N'), falsas: [
        falsaN(P * d2 / d1, 'N', 'Al revés: como empujas más lejos del apoyo, te basta menos fuerza.'),
        falsa(true, con(P, 'N'), 'Con la barreta no hace falta todo el peso: las torcas se igualan, y tú estás más lejos.'),
        falsaN(t, 'N', 'Ésa es la torca de la piedra, ' + con(t, 'N·m') + ': falta dividir entre ' + con(d2, 'm') + '.'),
        falsaN(P / d2, 'N', 'Faltó la distancia de la piedra: ' + fmt(P) + ' × ' + fmt(d1) + ' = F × ' + fmt(d2) + '.')
      ],
      pasos: ['Las torcas se igualan: ' + fmt(P) + ' × ' + fmt(d1) + ' = F × ' + fmt(d2) + '.', 'F = ' + fr(fmt(t), fmt(d2)) + ' = ' + b(con(Fz, 'N')) + '.'],
      ask: 'Calcula la fuerza',
      datos: { tipo: 'barreta' }, dados: { P: P, d: [d1, d2] }, pide: { F: Fz, tau: t }
    };
  }

  // 2 · Con cuánto empuja el apoyo: F neta = 0.
  function eApoyo() {
    var n = azar(DOS), m1 = azar(PERSONAS), m2 = azar(PERSONAS), mt = azar([10, 12, 15, 18, 20, 25]);
    if (m1 === m2) return null;
    var tabla = Math.random() < 0.6, N = limpia(10 * (m1 + m2 + (tabla ? mt : 0)));
    var en = tabla
      ? n[0] + ' (' + con(m1, 'kg') + ') y ' + n[1] + ' (' + con(m2, 'kg') + ') nivelan un sube y baja de ' + con(mt, 'kg') + '. ¿Con qué fuerza empuja el apoyo?'
      : n[0] + ' (' + con(m1, 'kg') + ') y ' + n[1] + ' (' + con(m2, 'kg') + ') nivelan un sube y baja. Sin contar la tabla, ¿con qué fuerza empuja el apoyo?';
    return {
      en: en,
      ok: con(N, 'N'), falsas: [
        falsa(tabla, con(10 * (m1 + m2), 'N'), 'Faltó la tabla: el apoyo también la sostiene.'),
        falsa(!tabla, con(10 * Math.max(m1, m2), 'N'), 'El apoyo sostiene a los dos, no sólo al que pesa más.'),
        falsa(true, con(m1 + m2 + (tabla ? mt : 0), 'N'), 'Sumaste las masas: el apoyo sostiene pesos, P = mg.'),
        falsa(true, con(10 * Math.abs(m1 - m2), 'N'), 'Los pesos no se restan: los dos jalan hacia abajo y el apoyo los sostiene a los dos.'),
        falsa(true, con(5 * (m1 + m2 + (tabla ? mt : 0)), 'N'), 'El apoyo no sostiene la mitad: sostiene todo el peso.')
      ],
      pasos: ['F neta = 0: el apoyo empuja hacia arriba con todo el peso.',
        'N = ' + (tabla ? '(' + fmt(m1) + ' + ' + fmt(m2) + ' + ' + fmt(mt) + ')' : '(' + fmt(m1) + ' + ' + fmt(m2) + ')') + ' × 10 = ' + b(con(N, 'N')) + '.'],
      ask: 'Calcula la fuerza del apoyo',
      datos: { tipo: 'apoyo', tabla: tabla }, dados: { P: [m1 * 10, m2 * 10], Pt: tabla ? mt * 10 : null }, pide: { N: N }
    };
  }
  // 2 · La romana: el gancho cerca del eje, el pilón se corre (la barra sola ya queda nivelada).
  function eRomana() {
    var d1 = azar([4, 5, 6, 8, 10, 12]), m2 = azar([0.5, 1, 1.5, 2]), m1 = azar([2, 3, 4, 5, 6, 7.5, 8, 9, 10, 12, 15, 20, 25]);
    var d2 = limpia(m1 * d1 / m2);
    if (!limpio(d2) || d2 > 70 || d2 < 5 || d2 === d1) return null;
    return {
      en: 'El gancho de una romana está a ' + con(d1, 'cm') + ' del eje y su pilón tiene ' + con(m2, 'kg') + '. ¿A cuántos cm del eje equilibra un costal de ' + con(m1, 'kg') + '?',
      ok: con(d2, 'cm'), falsas: [
        falsaN(m2 * d1 / m1, 'cm', 'Al revés: el pilón pesa menos, así que va más lejos del eje.'),
        falsa(true, con(d1, 'cm'), 'A la misma distancia, el pilón tendría que pesar lo mismo que el costal.'),
        falsaN(d2 * 10, 'cm', 'Usaste el peso de uno y la masa del otro: los dos en kg o los dos en N.'),
        falsaN(m1 * d1, 'cm', 'Faltó dividir entre la masa del pilón: ' + fmt(m1) + ' × ' + fmt(d1) + ' = ' + fmt(m2) + ' × d.')
      ],
      pasos: ['La barra sola ya queda nivelada. Las torcas se igualan: ' + fmt(m1) + ' × ' + fmt(d1) + ' = ' + fmt(m2) + ' × d.',
        'd = ' + fr(fmt(limpia(m1 * d1)), fmt(m2)) + ' = ' + b(con(d2, 'cm')) + '.'],
      ask: 'Calcula la distancia',
      datos: { tipo: 'romana' }, dados: { P: [m1 * 10, m2 * 10], d: d1 / 100 }, pide: { d: d2 / 100 }
    };
  }
  // 2 · Dos niños de un lado: las torcas de ese lado se suman.
  function eDosNinos() {
    var cerca = [0.5, 0.6, 0.75, 0.8, 0.9, 1, 1.2, 1.25, 1.5];
    var n = azar(TRES), m1 = azar(NINOS), m3 = azar(NINOS), m2 = azar(ADULTOS), d1 = azar(cerca), d3 = azar(cerca);
    if (d1 === d3) return null;
    var t = limpia(m1 * d1 + m3 * d3), d2 = limpia(t / m2);
    if (!limpio(d2) || d2 > 2 || d2 < 0.3) return null;
    return {
      en: n[0] + ' (' + con(m1, 'kg') + ') está a ' + con(d1, 'm') + ' del apoyo y ' + n[2] + ' (' + con(m3, 'kg') + '), a ' + con(d3, 'm') + ', del mismo lado. ¿Dónde se sienta ' + n[1] + ' (' + con(m2, 'kg') + ')?',
      ok: con(d2, 'm') + ' del apoyo', falsas: [
        falsaN(m1 * d1 / m2, 'm', 'Faltó ' + n[2] + ': las torcas de un mismo lado se suman.'),
        falsaN(m3 * d3 / m2, 'm', 'Faltó ' + n[0] + ': las torcas de un mismo lado se suman.'),
        falsaN(limpia(d1 + d3), 'm', 'Las distancias no se suman: se suman las torcas, cada masa por su distancia.'),
        falsaN(d2 * 10, 'm', errG(n[1]))
      ],
      pasos: [fmt(m1) + ' × ' + fmt(d1) + ' + ' + fmt(m3) + ' × ' + fmt(d3) + ' = ' + fmt(t) + ', y g se cancela.',
        'd = ' + fr(fmt(t), fmt(m2)) + ' = ' + b(con(d2, 'm')) + '.'],
      ask: 'Calcula la distancia',
      datos: { tipo: 'dosNinos' }, dados: { P: [m1 * 10, m3 * 10, m2 * 10], d: [d1, d3] }, pide: { d: d2 }
    };
  }

  // 3 · La tabla pareja sobre dos apoyos, con una caja: torcas alrededor de un apoyo.
  function eDosApoyos() {
    var L = azar([2, 2.4, 3, 4, 5, 6]), Pt = azar([100, 150, 200, 300, 400, 500]), Pc = azar([100, 150, 200, 300, 400, 500, 600, 800, 900, 1000, 1200]);
    var a = azar([0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5, 2, 2.5, 3, 4, 4.5, 5].filter(function (x) { return x < L && x !== L / 2; }));
    if (!a) return null;
    var Nd = limpia(Pt / 2 + Pc * a / L), Ni = limpia(Pt + Pc - Nd);
    if (!limpio(Nd) || !limpio(Ni)) return null;
    var der = Math.random() < 0.5, ok = der ? Nd : Ni, otro = der ? Ni : Nd;
    var sinTabla = limpia(der ? Pc * a / L : Pc * (L - a) / L);
    return {
      en: 'Una tabla pareja de ' + con(L, 'm') + ' y ' + con(Pt, 'N') + ' descansa sobre dos apoyos, uno en cada extremo. Una caja de ' + con(Pc, 'N') + ' está a ' + con(a, 'm') + ' del extremo izquierdo. ¿Con qué fuerza empuja el apoyo ' + (der ? 'derecho' : 'izquierdo') + '?',
      ok: con(ok, 'N'), falsas: [
        falsa(otro !== ok, con(otro, 'N'), 'Ésa es la del otro apoyo: el que está más cerca de la caja empuja más.'),
        falsaN(sinTabla, 'N', 'Faltó el peso de la tabla: es pareja, así que actúa en su centro, a ' + con(L / 2, 'm') + ' de cada apoyo.'),
        falsaN((Pt + Pc) / 2, 'N', 'Los apoyos sólo empujan igual si la caja está en el centro: aquí no.'),
        falsa(true, con(Pt + Pc, 'N'), 'Ésa es la suma de los dos apoyos: F neta = 0 da la suma, y τ neta = 0 la reparte.')
      ],
      pasos: [der
        ? 'Torcas alrededor del apoyo izquierdo: N × ' + fmt(L) + ' = ' + fmt(Pt) + ' × ' + fmt(L / 2) + ' + ' + fmt(Pc) + ' × ' + fmt(a) + '.'
        : 'Torcas alrededor del apoyo derecho: N × ' + fmt(L) + ' = ' + fmt(Pt) + ' × ' + fmt(L / 2) + ' + ' + fmt(Pc) + ' × ' + fmt(limpia(L - a)) + '.',
        'N = ' + fr(fmt(limpia(ok * L)), fmt(L)) + ' = ' + b(con(ok, 'N')) + '. El otro apoyo: ' + fmt(Pt + Pc) + ' − ' + fmt(ok) + ' = ' + con(otro, 'N') + '.'],
      ask: 'Calcula la fuerza del apoyo',
      datos: { tipo: 'dosApoyos', der: der }, dados: { L: L, P: Pc, Pt: Pt, a: a }, pide: { N: [ok, otro] }
    };
  }
  // 3 · La tabla pareja apoyada fuera de su centro: su peso actúa en el centro.
  function eBarra() {
    var L = azar([2, 3, 4, 5, 6]), Pt = azar([50, 60, 80, 100, 120, 150, 200, 240, 300, 400, 500]);
    var a = azar([0.25, 0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.5, 2].filter(function (x) { return x < L / 2; }));
    if (!a) return null;
    var brazo = limpia(L / 2 - a), P = limpia(Pt * brazo / a);
    if (!limpio(P) || P < 10) return null;
    return {
      en: 'Una tabla pareja de ' + con(L, 'm') + ' y ' + con(Pt, 'N') + ' se apoya a ' + con(a, 'm') + ' de un extremo. ¿Qué peso hay que colgar en ese extremo para que quede nivelada?',
      ok: con(P, 'N'), falsas: [
        falsaN(Pt * (L - a) / a, 'N', 'El peso de la tabla no actúa en el otro extremo: es pareja, así que actúa en su centro.'),
        falsaN(Pt * (L / 2) / a, 'N', 'El brazo del peso de la tabla se mide desde el apoyo: ' + fmt(L / 2) + ' − ' + fmt(a) + ' = ' + con(brazo, 'm') + '.'),
        falsa(true, con(Pt, 'N'), 'Con brazos distintos, pesos iguales no nivelan: las torcas sí deben ser iguales.'),
        falsaN(Pt * brazo, 'N', 'Ésa es la torca del peso de la tabla, ' + con(limpia(Pt * brazo), 'N·m') + ': falta dividir entre ' + con(a, 'm') + '.')
      ],
      pasos: ['Su peso actúa en el centro, a ' + fmt(L / 2) + ' − ' + fmt(a) + ' = ' + con(brazo, 'm') + ' del apoyo.',
        'P × ' + fmt(a) + ' = ' + fmt(Pt) + ' × ' + fmt(brazo) + ', así que P = ' + fr(fmt(limpia(Pt * brazo)), fmt(a)) + ' = ' + b(con(P, 'N')) + '.'],
      ask: 'Calcula el peso',
      datos: { tipo: 'barra' }, dados: { L: L, Pt: Pt, a: a }, pide: { P: P, d: brazo }
    };
  }
  // 3 · Dos niños de un lado y la fuerza del apoyo: las dos condiciones.
  function eDosCondiciones() {
    var n = azar(DOS), m1 = azar(PERSONAS), m2 = azar(PERSONAS), d1 = azar(D_SUBE), mt = azar([10, 15, 20, 25]);
    if (m1 === m2) return null;
    var d2 = limpia(m1 * d1 / m2), N = limpia(10 * (m1 + m2 + mt));
    if (!limpio(d2) || d2 > 2 || d2 < 0.3) return null;
    return {
      en: n[0] + ' (' + con(m1, 'kg') + ') se sienta a ' + con(d1, 'm') + ' del apoyo de un sube y baja de ' + con(mt, 'kg') + ', y ' + n[1] + ' (' + con(m2, 'kg') + ') lo nivela del otro lado. ¿Dónde se sienta ' + n[1] + ', y con qué fuerza empuja el apoyo?',
      ok: con(d2, 'm') + ' y ' + con(N, 'N'), falsas: [
        falsa(true, con(d2, 'm') + ' y ' + con(10 * (m1 + m2), 'N'), 'Faltó la tabla en la fuerza del apoyo: también la sostiene.'),
        falsa(limpio(m2 * d1 / m1), con(limpia(m2 * d1 / m1), 'm') + ' y ' + con(N, 'N'), 'Al revés: el que pesa más va más cerca del apoyo.'),
        falsa(true, con(d2, 'm') + ' y ' + con(m1 + m2 + mt, 'N'), 'El apoyo sostiene pesos, no masas: P = mg.'),
        falsa(true, con(d1, 'm') + ' y ' + con(N, 'N'), 'Con masas distintas, la misma distancia no nivela.')
      ],
      pasos: ['τ neta = 0: ' + fmt(m1) + ' × ' + fmt(d1) + ' = ' + fmt(m2) + ' × d, así que d = ' + con(d2, 'm') + '.',
        'F neta = 0: N = (' + fmt(m1) + ' + ' + fmt(m2) + ' + ' + fmt(mt) + ') × 10 = ' + con(N, 'N') + '. ' + b(con(d2, 'm') + ' y ' + con(N, 'N')) + '.'],
      ask: 'Calcula la distancia y la fuerza',
      datos: { tipo: 'dosCondiciones' }, dados: { P: [m1 * 10, m2 * 10], Pt: mt * 10, d: d1 }, pide: { N: N, d: d2 }
    };
  }

  function genEquilibrio(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([eDist, eDist, eMasa, eLado, eBarreta], 'El equilibrio', 1);
    if (nivel === 2) return intenta([eApoyo, eRomana, eRomana, eDosNinos, eDosNinos, eDosNinos, eDosNinos], 'El equilibrio', 2);
    return intenta([eDosApoyos, eDosApoyos, eBarra, eDosCondiciones], 'El equilibrio', 3);
  }

  /* ==================================================================
     th-hooke · F = kx y E = ½kx²
     ================================================================== */
  // Resortes creíbles: de 10 a 1,000 N/m, estirados o comprimidos unos centímetros.
  var RESORTES = [
    { txt: 'el resorte de un dinamómetro', k: [20, 25, 40, 50, 80, 100, 200, 250, 400, 500], x: [0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.1, 0.12, 0.15, 0.2], estira: true },
    { txt: 'el resorte de un juguete', k: [10, 20, 40, 50, 80, 100, 150, 200], x: [0.02, 0.04, 0.05, 0.06, 0.08, 0.1, 0.15, 0.2, 0.25, 0.3], estira: true },
    { txt: 'el resorte de una puerta mosquitero', k: [50, 80, 100, 150, 200, 250, 300], x: [0.05, 0.06, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3], estira: true },
    { txt: 'un resorte del laboratorio', k: [10, 20, 25, 40, 50, 80, 100, 120, 150], x: [0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25], estira: true },
    { txt: 'un resorte de colchón', k: [200, 250, 300, 400, 500, 600, 800, 1000], x: [0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.08], estira: false },
    { txt: 'el resorte de una báscula de cocina', k: [500, 800, 1000], x: [0.01, 0.02, 0.03, 0.04], estira: false }
  ];
  var LAB = RESORTES.filter(function (r) { return r.estira; });
  function verbo(r) { return r.estira ? 'se estira' : 'se comprime'; }
  function hace(r) { return r.estira ? 'jala' : 'empuja'; }
  function errPuntoK(a, x, c) { return 'Revisa el punto decimal: ' + fmt(a) + ' × ' + fmt(x) + ' = ' + fmt(c) + '.'; }

  // 1 · F = kx.
  function hF() {
    var r = azar(RESORTES), k = azar(r.k), x = azar(r.x), Fz = limpia(k * x);
    if (!limpio(Fz)) return null;
    return {
      en: cap(r.txt) + ', de ' + con(k, 'N/m') + ', ' + verbo(r) + ' ' + con(x, 'm') + '. ¿Con qué fuerza ' + hace(r) + '?',
      ok: con(Fz, 'N'), falsas: [
        falsaN(k / x, 'N', 'Dividiste: la ley de Hooke es F = kx, k por x.'),
        falsaN(x / k, 'N', 'Al revés, y dividiendo: F = kx.'),
        falsaN(Fz * 10, 'N', errPuntoK(k, x, Fz)),
        falsaN(Fz / 10, 'N', errPuntoK(k, x, Fz)),
        falsaN(Fz * x / 2, 'J', 'Ésa sería la energía, ½kx²: te piden la fuerza, F = kx.')
      ],
      pasos: ['F = kx = ' + fmt(k) + ' × ' + fmt(x) + ' = ' + b(con(Fz, 'N')) + '.'],
      ask: 'Calcula la fuerza',
      datos: { tipo: 'F' }, dados: { k: k, x: x }, pide: { F: Fz }
    };
  }
  // 1 · k = F/x.
  function hK() {
    var r = azar(RESORTES), k = azar(r.k), x = azar(r.x), Fz = limpia(k * x);
    if (!limpio(Fz)) return null;
    return {
      en: 'Con ' + con(Fz, 'N') + ', ' + r.txt + ' ' + verbo(r) + ' ' + con(x, 'm') + '. ¿Cuánto vale su constante?',
      ok: con(k, 'N/m'), falsas: [
        falsaN(Fz * x, 'N/m', 'Multiplicaste: de F = kx, k = F/x.'),
        falsaN(x / Fz, 'N/m', 'Al revés: k = F/x, la fuerza entre la deformación.'),
        falsaN(k * 10, 'N/m', 'Revisa el punto decimal: ' + fmt(Fz) + ' ÷ ' + fmt(x) + ' = ' + fmt(k) + '.'),
        falsaN(k / 10, 'N/m', 'Revisa el punto decimal: ' + fmt(Fz) + ' ÷ ' + fmt(x) + ' = ' + fmt(k) + '.')
      ],
      pasos: ['De F = kx: k = ' + fr('F', 'x') + ' = ' + fr(fmt(Fz), fmt(x)) + ' = ' + b(con(k, 'N/m')) + '.'],
      ask: 'Calcula la constante del resorte',
      datos: { tipo: 'k' }, dados: { F: Fz, x: x }, pide: { k: k }
    };
  }
  // 1 · x = F/k.
  function hX() {
    var r = azar(RESORTES), k = azar(r.k), x = azar(r.x), Fz = limpia(k * x);
    if (!limpio(Fz)) return null;
    return {
      en: cap(r.txt) + ', de ' + con(k, 'N/m') + ', ' + verbo(r) + ' con una fuerza de ' + con(Fz, 'N') + '. ¿Cuánto ' + verbo(r) + '?',
      ok: con(x, 'm'), falsas: [
        falsaN(Fz * k, 'm', 'Multiplicaste: de F = kx, x = F/k.'),
        falsaN(k / Fz, 'm', 'Al revés: x = F/k, la fuerza entre la constante.'),
        falsaN(x * 10, 'm', 'Revisa el punto decimal: ' + fmt(Fz) + ' ÷ ' + fmt(k) + ' = ' + fmt(x) + '.'),
        falsaN(x * 100, 'm', 'Ésos serían centímetros: ' + con(x, 'm') + ' son ' + con(limpia(x * 100), 'cm') + '.')
      ],
      pasos: ['De F = kx: x = ' + fr('F', 'k') + ' = ' + fr(fmt(Fz), fmt(k)) + ' = ' + b(con(x, 'm')) + '.'],
      ask: 'Calcula la deformación',
      datos: { tipo: 'x' }, dados: { F: Fz, k: k }, pide: { x: x }
    };
  }
  // 1 · La proporción: al doble de fuerza, el doble de estirón.
  function hProp() {
    var r = azar(LAB), x1 = azar([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8]), F1 = azar([1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20]);
    var F2 = azar([2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 20, 24, 25, 30, 40]);
    if (F1 === F2) return null;
    var x2 = limpia(x1 * F2 / F1), k = limpia(F1 / (x1 / 100));
    if (!limpio(x2) || x2 > 30 || k < 10 || k > 1000) return null;
    return {
      en: 'Con ' + con(F1, 'N') + ', ' + r.txt + ' se estira ' + con(x1, 'cm') + '. ¿Cuánto se estira con ' + con(F2, 'N') + '?',
      ok: con(x2, 'cm'), falsas: [
        falsaN(x1 * F1 / F2, 'cm', 'Al revés: con más fuerza, se estira más.'),
        falsaN(x1 + F2 - F1, 'cm', 'No se suma la diferencia: F y x son proporcionales, crecen las mismas veces.'),
        falsa(true, con(x1, 'cm'), 'Con otra fuerza, el estirón cambia: F = kx.'),
        falsaN(x1 * F2, 'cm', 'Faltó dividir entre ' + con(F1, 'N') + ': cada newton estira ' + fr(fmt(x1), fmt(F1)) + ' cm.')
      ],
      pasos: ['F y x son proporcionales: la fuerza cambia ' + fr(fmt(F2), fmt(F1)) + ' veces, y el estirón también.',
        'x = ' + fmt(x1) + ' × ' + fr(fmt(F2), fmt(F1)) + ' = ' + b(con(x2, 'cm')) + '.'],
      ask: 'Calcula la deformación',
      datos: { tipo: 'prop' }, dados: { F: [F1, F2], x: limpia(x1 / 100) }, pide: { x: limpia(x2 / 100) }
    };
  }
  function de(t) { return t.indexOf('el ') === 0 ? 'del ' + t.slice(3) : 'de ' + t; }

  // 2 · F = kx, con x en centímetros.
  function hCm() {
    var r = azar(RESORTES), k = azar(r.k), x = azar(r.x), Fz = limpia(k * x), cm = limpia(x * 100);
    if (!limpio(Fz)) return null;
    return {
      en: cap(r.txt) + ', de ' + con(k, 'N/m') + ', ' + verbo(r) + ' ' + con(cm, 'cm') + '. ¿Con qué fuerza ' + hace(r) + '?',
      ok: con(Fz, 'N'), falsas: [
        falsaN(k * cm, 'N', 'Faltó pasar los centímetros a metros: ' + con(cm, 'cm') + ' son ' + con(x, 'm') + '.'),
        falsaN(k * cm / 10, 'N', 'En un metro hay 100 cm, no 10: ' + con(cm, 'cm') + ' son ' + con(x, 'm') + '.'),
        falsaN(k / cm, 'N', 'Dividiste: F = kx, con x en metros.'),
        falsaN(k * x * x / 2, 'J', 'Ésa sería la energía, ½kx²: te piden la fuerza.')
      ],
      pasos: [pasaCm(cm) + '.', 'F = kx = ' + fmt(k) + ' × ' + fmt(x) + ' = ' + b(con(Fz, 'N')) + '.'],
      ask: 'Calcula la fuerza',
      datos: { tipo: 'Fcm' }, dados: { k: k, x: x }, pide: { F: Fz }
    };
  }
  // 2 · La pesa que cuelga: mg = kx.
  var PESAS = [[0.1, '100 g'], [0.2, '200 g'], [0.25, '250 g'], [0.5, '500 g'], [1, '1 kg'], [1.5, '1.5 kg'], [2, '2 kg'], [2.5, '2.5 kg'], [3, '3 kg'], [4, '4 kg'], [5, '5 kg']];
  function nom(p) { return p[1].replace(' ', NB); }
  function hCuelga() {
    var r = azar(LAB), k = azar(r.k), p = azar(PESAS), P = limpia(p[0] * 10), x = limpia(P / k), cm = limpia(x * 100);
    if (!limpio(cm) || cm < 1 || cm > 30) return null;
    return {
      en: 'Cuelgas una pesa de ' + nom(p) + ' ' + de(r.txt) + ', de ' + con(k, 'N/m') + '. ¿Cuántos centímetros se estira?',
      ok: con(cm, 'cm'), falsas: [
        falsaN(cm / 10, 'cm', 'Faltó g: la pesa jala con su peso, P = mg = ' + con(P, 'N') + ', no con su masa.'),
        falsaN(x, 'cm', 'Ésos son metros: ' + con(x, 'm') + ' son ' + con(cm, 'cm') + '.'),
        falsaN(P * k / 100, 'cm', 'Multiplicaste: de mg = kx, x = mg/k.'),
        falsaN(k / P, 'cm', 'Al revés: x = mg/k, el peso entre la constante.')
      ],
      pasos: ['P = mg = ' + con(P, 'N') + ', y mg = kx.', 'x = ' + fr(fmt(P), fmt(k)) + ' = ' + con(x, 'm') + ' = ' + b(con(cm, 'cm')) + '.'],
      ask: 'Calcula la deformación',
      datos: { tipo: 'cuelga' }, dados: { F: P, k: k }, pide: { x: x }
    };
  }
  // 2 · La energía que guarda: E = ½kx².
  function hEnergia() {
    var r = azar(RESORTES), k = azar(r.k), x = azar(r.x), E = limpia(k * x * x / 2), Fz = limpia(k * x);
    if (!limpio(E) || E < 0.01) return null;
    return {
      en: cap(r.txt) + ', de ' + con(k, 'N/m') + ', está ' + (r.estira ? 'estirado ' : 'comprimido ') + con(x, 'm') + '. ¿Cuánta energía guarda?',
      ok: con(E, 'J'), falsas: [
        falsaN(k * x * x, 'J', 'Faltó el ½: E<sub>pe</sub> = ½kx².'),
        falsaN(k * x / 2, 'J', 'Faltó elevar x al cuadrado: E<sub>pe</sub> = ½kx².'),
        falsaN(Fz, 'J', 'Ésa es la fuerza, kx, en newtons: la energía es ½kx².'),
        falsaN(k * k * x * x / 2, 'J', 'Va k, no k²: E<sub>pe</sub> = ½kx².')
      ],
      pasos: ['E<sub>pe</sub> = ½kx² = ½ × ' + fmt(k) + ' × ' + fmt(limpia(x * x)) + ' = ' + b(con(E, 'J')) + '.'],
      ask: 'Calcula la energía',
      datos: { tipo: 'E' }, dados: { k: k, x: x }, pide: { E: E }
    };
  }
  // 2 · Al doble de estirón, 4 veces la energía.
  function hDoble() {
    var r = azar(LAB), k = azar(r.k), x = azar(r.x), n = azar([2, 2, 3]), E = limpia(k * x * x / 2), E2 = limpia(E * n * n), x2 = limpia(x * n);
    if (!limpio(E) || !limpio(E2) || x2 > 0.4) return null;
    var veces = n === 2 ? 'al doble' : 'al triple';
    return {
      en: 'Estirado ' + con(x, 'm') + ', ' + r.txt + ' guarda ' + con(E, 'J') + '. ¿Cuánta guarda estirado ' + veces + ', ' + con(x2, 'm') + '?',
      ok: con(E2, 'J'), falsas: [
        falsaN(E * n, 'J', 'Así crece la fuerza: la energía va con x²; ' + veces + ' de estirón, ' + (n * n) + ' veces la energía.'),
        falsa(true, con(E, 'J'), 'Con más estirón, el resorte guarda más energía.'),
        falsaN(E * n * n * n, 'J', 'Va x², no x³: ' + n + '² = ' + (n * n) + ' veces.'),
        falsaN(E / (n * n), 'J', 'Al revés: con más estirón, más energía, no menos.')
      ],
      pasos: ['E<sub>pe</sub> = ½kx²: con x ' + veces + ', la energía crece ' + n + '² = ' + (n * n) + ' veces.', 'E<sub>pe</sub> = ' + fmt(E) + ' × ' + (n * n) + ' = ' + b(con(E2, 'J')) + '.'],
      ask: 'Calcula la energía',
      datos: { tipo: 'doble' }, dados: { E: E, kx: n, x: x }, pide: { E: E2, x: x2 }
    };
  }
  // 2 · El área bajo la gráfica de F contra x: un triángulo.
  function hArea() {
    var k = azar([10, 20, 25, 40, 50, 80, 100, 120, 150, 200, 250, 300, 400, 500]), x = azar([0.02, 0.04, 0.05, 0.06, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3]);
    var Fz = limpia(k * x), E = limpia(Fz * x / 2);
    if (!limpio(Fz) || !limpio(E) || E < 0.01) return null;
    return {
      en: 'En la gráfica de F contra x de un resorte, la recta va del origen a ' + con(Fz, 'N') + ' en x = ' + con(x, 'm') + '. ¿Qué energía guarda?',
      ok: con(E, 'J'), falsas: [
        falsaN(Fz * x, 'J', 'Ése es el rectángulo: bajo la recta queda un triángulo, la mitad.'),
        falsaN(Fz / x, 'J', 'Ésa es la pendiente, k = F/x, en N/m: la energía es el área.'),
        falsaN(Fz / 2, 'J', 'Faltó la base: el área es ½ × base × altura.'),
        falsaN(Fz * x * x / 2, 'J', 'El área es ½ × base × altura, sin elevar nada al cuadrado.')
      ],
      pasos: ['Es el área del triángulo: E<sub>pe</sub> = ½ × ' + fmt(x) + ' × ' + fmt(Fz) + ' = ' + b(con(E, 'J')) + '.'],
      ask: 'Calcula la energía',
      datos: { tipo: 'area' }, dados: { F: Fz, x: x }, pide: { E: E, k: k }
    };
  }

  // 3 · La canica (o el carrito) que lanza el resorte, sin fricción: ½kx² = ½mv².
  var CANICAS = [[0.01, '10 g', 'una canica'], [0.02, '20 g', 'una canica'], [0.025, '25 g', 'una canica'], [0.04, '40 g', 'una canica'],
    [0.05, '50 g', 'un carrito'], [0.1, '100 g', 'un carrito'], [0.2, '200 g', 'un carrito'], [0.25, '250 g', 'un carrito'], [0.5, '500 g', 'un carrito']];
  function hCanicaV() {
    var c = azar(CANICAS), n = azar([10, 20, 30, 40, 50, 60, 80, 100]), k = limpia(c[0] * n * n), x = azar([0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.1, 0.12, 0.15, 0.2]);
    var v = limpia(x * n), E = limpia(k * x * x / 2), v2 = limpia(v * v);
    if (k < 10 || k > 1000 || k !== Math.round(k) || !limpio(v) || v < 0.5 || v > 12 || !limpio(E) || E > 10) return null;
    var raiz2 = Math.round(v * Math.SQRT2 * 10) / 10;
    return {
      en: 'Un resorte de ' + con(k, 'N/m') + ', comprimido ' + con(x, 'm') + ', lanza ' + c[2] + ' de ' + nom(c) + ' por una mesa sin fricción. ¿Con qué rapidez sale?',
      ok: con(v, 'm/s'), falsas: [
        falsaN(v2, 'm/s', 'Ése es v²: falta sacar la raíz.'),
        falsaN(2 * v2, 'm/s', 'Ése es 2E/m sin dividir entre 2 ni sacar la raíz: ½mv² = E, así que v² = 2E/m.'),
        falsa(raiz2 !== v && exacto(raiz2), '≈' + NB + con(raiz2, 'm/s'), 'Pusiste el ½ de un solo lado: ½kx² = ½mv², y los dos ½ se cancelan.'),
        falsaN(E, 'm/s', 'Ésa es la energía, ' + con(E, 'J') + ': de ella sale la rapidez, ½mv² = E.')
      ],
      pasos: ['E<sub>pe</sub> = ½kx² = ½ × ' + fmt(k) + ' × ' + fmt(limpia(x * x)) + ' = ' + con(E, 'J') + ', y toda se vuelve cinética.',
        '½ × ' + fmt(c[0]) + ' × v² = ' + fmt(E) + ': v² = ' + fmt(v2) + ', v = ' + b(con(v, 'm/s')) + '.'],
      ask: 'Calcula la rapidez',
      datos: { tipo: 'canicaV' }, dados: { k: k, m: c[0], x: x }, pide: { E: E, v: v }
    };
  }
  // 3 · Hacia arriba, sin fricción: ½kx² = mgh.
  function hCanicaH() {
    var c = azar(CANICAS), k = azar([10, 20, 40, 50, 80, 100, 150, 200, 250, 400, 500]), x = azar([0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.1, 0.12, 0.15, 0.2]);
    var E = limpia(k * x * x / 2), P = limpia(c[0] * 10), h = limpia(E / P);
    if (!limpio(E) || E > 5 || !limpio(h) || h < 0.05 || h > 8) return null;
    var cosa = c[2] === 'un carrito' ? 'una pelota' : c[2];
    return {
      en: 'Un resorte de ' + con(k, 'N/m') + ', comprimido ' + con(x, 'm') + ', lanza hacia arriba ' + cosa + ' de ' + nom(c) + '. Sin fricción, ¿qué altura alcanza?',
      ok: con(h, 'm'), falsas: [
        falsaN(2 * h, 'm', 'Faltó el ½: la energía del resorte es ½kx².'),
        falsaN(h * 10, 'm', 'Faltó g: la energía potencial es mgh, con el peso, no con la masa.'),
        falsaN(k * x / P, 'm', 'Usaste la fuerza, kx, en lugar de la energía, ½kx².'),
        falsaN(E, 'm', 'Ésa es la energía, en joules: falta dividir entre el peso, mg = ' + con(P, 'N') + '.')
      ],
      pasos: ['E<sub>pe</sub> = ½kx² = ½ × ' + fmt(k) + ' × ' + fmt(limpia(x * x)) + ' = ' + con(E, 'J') + '; arriba, toda es potencial, mgh.',
        'h = ' + fr(fmt(E), fmt(P)) + ' = ' + b(con(h, 'm')) + '.'],
      ask: 'Calcula la altura',
      datos: { tipo: 'canicaH' }, dados: { k: k, m: c[0], x: x }, pide: { E: E, h: h }
    };
  }
  // 3 · Cuánto estirarlo para que guarde cierta energía: x = √(2E/k).
  function hXdeE() {
    var r = azar(LAB), k = azar(r.k), x = azar(r.x), E = limpia(k * x * x / 2), x2 = limpia(x * x);
    if (!limpio(E)) return null;
    var sin2 = Math.round(x / Math.SQRT2 * 100) / 100;
    return {
      en: '¿Cuánto hay que estirar ' + r.txt + ', de ' + con(k, 'N/m') + ', para que guarde ' + con(E, 'J') + '?',
      ok: con(x, 'm'), falsas: [
        falsaN(x2, 'm', 'Ése es x²: falta sacar la raíz.'),
        falsa(sin2 > 0 && sin2 !== x, '≈' + NB + con(sin2, 'm'), 'Faltó el 2: de ½kx² = E, x² = 2E/k.'),
        falsaN(2 * E / k * 10, 'm', 'Faltó la raíz, y revisa el punto decimal: x² = 2E/k.'),
        falsaN(x * 10, 'm', 'Revisa el punto decimal: √' + fmt(x2) + ' = ' + fmt(x) + '.'),
        falsaN(E / k * 100, 'm', 'La energía no es kx: es ½kx², así que x = √(2E/k).')
      ],
      pasos: ['De ½kx² = E: x² = ' + fr('2E', 'k') + ' = ' + fr(fmt(limpia(2 * E)), fmt(k)) + ' = ' + fmt(x2) + '.', 'x = √' + fmt(x2) + ' = ' + b(con(x, 'm')) + '.'],
      ask: 'Calcula la deformación',
      datos: { tipo: 'xDeE' }, dados: { E: E, k: k }, pide: { x: x }
    };
  }
  // 3 · La energía del resorte con una pesa colgada y quieta: ½kx², no mgx.
  function hCuelgaE() {
    var r = azar(LAB), k = azar(r.k), p = azar(PESAS), P = limpia(p[0] * 10), x = limpia(P / k), E = limpia(k * x * x / 2), mgx = limpia(P * x);
    if (!exacto(x) || x > 0.3 || x < 0.01 || !limpio(E)) return null;
    return {
      en: 'Cuelgas una pesa de ' + nom(p) + ' ' + de(r.txt) + ', de ' + con(k, 'N/m') + ', y la dejas quieta. ¿Cuánta energía guarda el resorte?',
      ok: con(E, 'J'), falsas: [
        falsaN(mgx, 'J', 'Ése es el peso por el estirón: la fuerza del resorte crece de 0 a mg, y la energía es el triángulo, la mitad.'),
        falsaN(k * x / 2, 'J', 'Faltó elevar x al cuadrado: E<sub>pe</sub> = ½kx².'),
        falsaN(E * 10000, 'J', 'Usaste x en centímetros: en ½kx², x va en metros.'),
        falsaN(P / k / 2, 'J', 'Ésa es la mitad del estirón, en metros: falta ½kx².')
      ],
      pasos: ['Quieta, mg = kx: x = ' + fr(fmt(P), fmt(k)) + ' = ' + con(x, 'm') + '.', 'E<sub>pe</sub> = ½kx² = ½ × ' + fmt(k) + ' × ' + fmt(limpia(x * x)) + ' = ' + b(con(E, 'J')) + '.'],
      ask: 'Calcula la energía',
      datos: { tipo: 'cuelgaE' }, dados: { F: P, k: k }, pide: { E: E, x: x }
    };
  }
  // 3 · k desde dos medidas del largo: x es lo que se estira, no el largo.
  function hKdos() {
    var r = azar(LAB), L1 = azar([8, 10, 12, 15, 20, 25, 30]), F1 = azar([1, 2, 4, 5, 6, 8, 10]), F2 = azar([2, 3, 4, 6, 8, 10, 12, 15, 16, 20]), dx = azar([1, 2, 3, 4, 5, 6, 8, 10]);
    if (F2 <= F1) return null;
    var k = limpia((F2 - F1) / (dx / 100)), L0 = limpia(L1 - F1 / k * 100), L2 = limpia(L1 + dx);
    if (k < 10 || k > 1000 || !limpio(k) || !(L0 >= 4) || !exacto(L0)) return null;
    return {
      en: 'Con ' + con(F1, 'N') + ', ' + r.txt + ' mide ' + con(L1, 'cm') + ', y con ' + con(F2, 'N') + ', ' + con(L2, 'cm') + '. ¿Cuánto vale su constante?',
      ok: con(k, 'N/m'), falsas: [
        falsaN(F2 / (L2 / 100), 'N/m', 'Usaste el largo total: k = F/x, con x lo que se estiró.'),
        falsaN((F2 - F1) / dx, 'N/m', 'Faltó pasar los centímetros a metros: ' + con(dx, 'cm') + ' son ' + con(limpia(dx / 100), 'm') + '.'),
        falsaN(F1 / (L1 / 100), 'N/m', 'Usaste el largo total: lo que cuenta es la deformación.'),
        falsaN((F2 + F1) / (dx / 100), 'N/m', 'La fuerza que lo estira esos ' + con(dx, 'cm') + ' es la diferencia, ' + fmt(F2) + ' − ' + fmt(F1) + ' = ' + con(F2 - F1, 'N') + '.')
      ],
      pasos: ['Con ' + con(F2 - F1, 'N') + ' más, se estira ' + fmt(L2) + ' − ' + fmt(L1) + ' = ' + con(dx, 'cm') + ' más, que son ' + con(limpia(dx / 100), 'm') + '.',
        'k = ' + fr(fmt(F2 - F1), fmt(limpia(dx / 100))) + ' = ' + b(con(k, 'N/m')) + '.'],
      ask: 'Calcula la constante del resorte',
      datos: { tipo: 'kDos' }, dados: { F: [F1, F2], largo: [limpia(L1 / 100), limpia(L2 / 100)] }, pide: { k: k, x: limpia(dx / 100) }
    };
  }

  function genHooke(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([hF, hF, hK, hX, hProp], 'La ley de Hooke', 1);
    if (nivel === 2) return intenta([hCm, hCuelga, hEnergia, hEnergia, hDoble, hArea], 'La ley de Hooke', 2);
    return intenta([hCanicaV, hCanicaH, hXdeE, hCuelgaE, hKdos], 'La ley de Hooke', 3);
  }

  /* ==================================================================
     th-ideas · concepto (pocas versiones por naturaleza)
     ================================================================== */
  // [tema, nivel, pregunta, correcta, [[falsa, por qué no]…], porque]. Las del nivel 2 caben en el reto.
  var IDEAS = [
    ['torca', 1, '¿Por qué la manija de una puerta está lejos de las bisagras?', 'Lejos del eje, la misma fuerza hace más torca',
      [['Para que la puerta pese menos', 'El peso de la puerta no cambia: lo que cambia es la distancia al eje.'],
        ['Para que no choque con la pared', 'La razón es la torca: τ = Fd crece con la distancia a las bisagras.'],
        ['Porque ahí la puerta es más fuerte', 'Es por la torca: lejos de las bisagras, la misma fuerza la hace girar más.']],
      'τ = Fd: con d grande basta una fuerza chica. Por eso cuesta tanto abrir una puerta empujándola cerca de las bisagras.'],
    ['torca', 1, 'Empujas una puerta justo en la línea de las bisagras. ¿Qué pasa?', 'No gira: la distancia al eje es cero',
      [['Gira más rápido', 'Ahí la distancia al eje es cero: no hay torca.'],
        ['Gira igual que desde la manija', 'La torca depende de la distancia al eje: ahí es cero.'],
        ['Se abre con menos fuerza', 'Al revés: por más fuerza que hagas, no gira.']],
      'Con d = 0, la torca es τ = F × 0 = 0: por más fuerte que empujes, la puerta no gira.'],
    ['torca', 1, '¿En qué unidad se deja la torca?', 'En N·m',
      [['En joules', 'El joule es del trabajo y de la energía: la torca se deja en N·m.'],
        ['En newtons', 'Eso es una fuerza: la torca es fuerza por distancia.'],
        ['En N/m', 'Ésa es la unidad de k, la constante de un resorte.']],
      'τ = Fd: newtons por metros, N·m. El joule también es un N·m, pero la torca nunca se escribe en joules.'],
    ['torca', 1, '¿Por qué es más fácil aflojar una tuerca con una llave más larga?', 'Con más distancia al eje, basta menos fuerza',
      [['Porque la llave larga pesa más', 'El peso de la llave no la afloja: es la distancia al eje.'],
        ['Porque agarra mejor la tuerca', 'Agarra igual: lo que cambia es la distancia a donde empujas.'],
        ['No es más fácil: cuesta lo mismo', 'Sí es más fácil: al doble de distancia, la mitad de fuerza.']],
      'La tuerca pide cierta torca, τ = Fd: si d crece al doble, la fuerza que hace falta baja a la mitad.'],
    ['hooke', 1, '¿Qué mide la constante k de un resorte?', 'Qué tan duro es: los newtons por cada metro',
      [['Cuánto mide el resorte', 'k no es un largo: son los newtons que hacen falta para estirarlo 1 m.'],
        ['Cuánto pesa el resorte', 'k no es un peso: dice qué tan duro es.'],
        ['Cuánta energía guarda', 'La energía es ½kx²: depende también de cuánto lo estires.']],
      'k = F/x, en N/m. Un resorte duro tiene una k grande; uno blando, una k chica.'],
    ['hooke', 1, 'Un resorte mide 10 cm y, estirado, 14 cm. ¿Cuánto vale x?', '4 cm',
      [['14 cm', 'Ése es el largo estirado: x es lo que se estiró.'],
        ['10 cm', 'Ése es su largo sin estirar.'],
        ['24 cm', 'No se suman: x es la diferencia.']],
      'x es la deformación, lo que cambió el largo: 14 − 10 = 4 cm, que son 0.04 m.'],
    ['hooke', 1, '¿Hacia dónde jala un resorte estirado?', 'De regreso, hacia su largo natural',
      [['Hacia donde lo estiraste', 'Al revés: el resorte se opone a que lo estires.'],
        ['Hacia ningún lado', 'Estirado, sí jala: F = kx.'],
        ['Siempre hacia abajo', 'Jala de regreso, hacia su largo natural, sin importar hacia dónde lo estiraste.']],
      'Por eso algunos libros escriben F = −kx: el signo dice que jala al revés de como lo estiras.'],
    ['equilibrio', 2, 'Dos fuerzas iguales y contrarias giran un volante, una en cada lado. ¿Está en equilibrio?', 'No: la fuerza neta es 0, pero la torca no',
      [['Sí: las fuerzas se cancelan', 'Falta la otra condición: la torca neta no es 0, y el volante gira.'],
        ['Sí: no se mueve de lugar', 'No se traslada, pero gira: le falta τ neta = 0.'],
        ['No: la fuerza neta no es 0', 'Las fuerzas sí se cancelan: lo que no es 0 es la torca.']],
      'Es un par de fuerzas: F neta = 0, pero las dos hacen girar hacia el mismo lado. El equilibrio pide las dos condiciones.'],
    ['equilibrio', 2, '¿Qué dos condiciones pide el equilibrio?', 'Fuerza neta cero y torca neta cero',
      [['Sólo que la fuerza neta sea cero', 'Falta la torca: con un par de fuerzas, la fuerza neta es 0 y aun así gira.'],
        ['Que no haya ninguna fuerza', 'Puede haber muchas: lo que importa es que se cancelen.'],
        ['Que las fuerzas sean iguales', 'No hace falta: en un sube y baja, los pesos pueden ser distintos.']],
      'F neta = 0 para que no se traslade, como en la primera ley de Newton, y τ neta = 0 para que no gire.'],
    ['equilibrio', 2, '¿Con qué fuerza empuja el apoyo de un sube y baja en equilibrio?', 'Con todo el peso que sostiene',
      [['Con la diferencia de los pesos', 'El apoyo sostiene todo: a los dos niños y a la tabla.'],
        ['Con cero: las torcas se cancelan', 'Las torcas se cancelan, pero la fuerza neta también debe ser 0.'],
        ['Con el peso del que pesa más', 'Sostiene a los dos niños y a la tabla, no sólo a uno.']],
      'F neta = 0: el apoyo empuja hacia arriba con la suma de los pesos de los niños y de la tabla.'],
    ['hooke', 2, 'Si estiras un resorte al doble, ¿qué le pasa a la energía que guarda?', 'Se hace 4 veces más grande',
      [['Se hace el doble', 'Eso le pasa a la fuerza: la energía va con x².'],
        ['No cambia', 'Crece: ½kx² depende de cuánto lo estires.'],
        ['Se hace la mitad', 'Al revés: crece, y con el cuadrado.']],
      'E<sub>pe</sub> = ½kx²: con x al doble, x² crece 2² = 4 veces. La fuerza, kx, sólo crece al doble.'],
    ['hooke', 2, '¿Qué pasa si estiras un resorte más allá de su límite elástico?', 'Se deforma y ya no regresa a su largo',
      [['Regresa igual, pero más lento', 'Más allá del límite elástico ya no regresa a su largo.'],
        ['Se vuelve más duro', 'Se deforma para siempre o se rompe.'],
        ['Sigue cumpliendo F = kx', 'Más allá del límite elástico, F = kx deja de cumplirse.']],
      'La ley de Hooke vale sólo dentro del límite elástico: más allá, el resorte queda estirado para siempre, o se rompe.'],
    ['torca', 2, '¿En qué se parecen y en qué no la torca y el trabajo?', 'Los dos son Fd, pero la d es distinta',
      [['Son lo mismo: los dos en joules', 'La torca nunca va en joules: su d va al eje, y nada avanza.'],
        ['La torca es F/d; el trabajo, Fd', 'Los dos multiplican: τ = Fd y W = Fd.'],
        ['El trabajo no tiene distancia', 'Sí la tiene: lo que avanza el cuerpo.']],
      'En el trabajo, d es lo que avanza el cuerpo, en joules; en la torca, d va del eje a la fuerza, en N·m.'],
    ['torca', 2, 'Empujas una llave hacia la tuerca, a lo largo de la llave. ¿Qué torca haces?', 'Ninguna: la fuerza apunta al eje',
      [['La más grande posible', 'La más grande sale con la fuerza perpendicular a la llave.'],
        ['La mitad de la más grande', 'Ésa sale con la fuerza inclinada 30°.'],
        ['Fd, como siempre', 'τ = Fd vale con la fuerza perpendicular: hacia el eje, sen 0° = 0.']],
      'τ = Fd sen θ: la fuerza apunta al eje, θ = 0° y sen 0° = 0. Empujar hacia la tuerca no la hace girar.'],
    ['equilibrio', 3, 'Una barra pareja cuelga de un hilo atado en su centro. ¿Por qué se queda nivelada?', 'Su peso actúa en el centro: no hace torca',
      [['Porque el hilo la sostiene derecha', 'El hilo sólo jala hacia arriba: lo que importa es dónde actúa el peso.'],
        ['Porque no pesa', 'Sí pesa: su peso actúa en el centro, justo bajo el hilo.'],
        ['No se queda nivelada', 'Sí: con el peso en el centro, bajo el hilo, la torca es cero.']],
      'En una barra pareja, el peso actúa en su centro. Si se cuelga de ahí, la distancia al eje es 0: no hay torca.'],
    ['equilibrio', 3, 'Un sube y baja está nivelado. Si el niño más ligero se recorre hacia el apoyo, ¿qué pasa?', 'Baja el lado del más pesado',
      [['Baja el lado del más ligero', 'Al acercarse al apoyo, su torca baja: gana la del otro.'],
        ['Sigue nivelado', 'Su peso es el mismo, pero su distancia bajó: su torca también.'],
        ['Depende del peso de la tabla', 'La tabla, pareja y apoyada al centro, no hace torca.']],
      'Su torca, peso por distancia, baja al acercarse al apoyo: gana la torca del más pesado y baja su lado.'],
    ['torca', 3, '¿Qué sentido de giro lleva el signo positivo en una torca?', 'Contra las manecillas del reloj',
      [['A favor de las manecillas', 'Ése es el negativo.'],
        ['El de la fuerza más grande', 'El signo dice hacia dónde gira, no qué tan grande es.'],
        ['Ninguno: la torca no tiene signo', 'Sí lo tiene: dice hacia dónde gira.']],
      'Se usa la misma regla que con los ángulos: contra las manecillas del reloj, +; a favor, −.'],
    ['hooke', 3, 'Algunos libros escriben F = −kx. ¿Qué dice el signo?', 'Que el resorte jala al revés de como lo estiras',
      [['Que la fuerza siempre es negativa', 'El signo no es de la fuerza: dice que va al revés de x.'],
        ['Que k es negativa', 'k siempre es positiva: es qué tan duro es el resorte.'],
        ['Que el resorte se encoge con la fuerza', 'Se estira con la fuerza: el signo dice hacia dónde jala él.']],
      'Si lo estiras hacia abajo, jala hacia arriba; si lo comprimes, empuja hacia afuera. Su tamaño es kx.'],
    ['hooke', 3, '¿Cómo funciona un dinamómetro?', 'Su resorte se estira en proporción a la fuerza',
      [['Mide la masa directamente', 'Mide la fuerza: el peso, P = mg.'],
        ['Su resorte se estira igual con cualquier fuerza', 'Se estira más con más fuerza: F = kx.'],
        ['Mide la energía del resorte', 'Su escala marca newtons: lee la fuerza, F = kx.']],
      'F = kx: como x es proporcional a la fuerza, una escala pareja junto al resorte marca los newtons.'],
    ['hooke', 3, 'Un resorte comprimido lanza una canica por una mesa sin fricción. ¿De dónde sale su energía cinética?', 'De la energía que guardaba el resorte',
      [['De la fuerza del resorte, kx', 'Una fuerza no es energía: la energía que guardaba era ½kx².'],
        ['Del peso de la canica', 'La mesa es plana: la canica no baja.'],
        ['De la nada: se crea al soltarla', 'La energía no se crea: el resorte se la pasa.']],
      'El resorte guardaba ½kx²; al soltarlo, se vuelve cinética: ½kx² = ½mv², como en Energía mecánica.']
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

  M.GENERADORES['th-torca'] = genTorca;
  M.GENERADORES['th-equilibrio'] = genEquilibrio;
  M.GENERADORES['th-hooke'] = genHooke;
  M.GENERADORES['th-ideas'] = genIdeas;

  // Para las pruebas y la tarea: los formatos y el filtro de lo ya resuelto.
  M.torcaHooke = {
    fmt: fmt, con: con, repite: repite, huella: huella, cantidades: cantidades, claveTexto: claveTexto, plano: plano,
    cabeEnReto: cabeEnReto, IDEAS: IDEAS, YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA
  };
})();
