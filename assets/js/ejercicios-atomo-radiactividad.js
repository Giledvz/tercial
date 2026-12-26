/*
 * ejercicios-atomo-radiactividad.js — Física, semana 21: «El átomo y la radiactividad». Generadores para la
 * práctica sin fin y el reto relámpago.
 *
 * Se carga después de ejercicios-motor.js y ejercicios-fisica.js: usa los ayudantes de M.fisica (armar,
 * azar…). Sale del temario de la UNAM, tema 9 (no hay hoja de Gil para este tema). Cinco generadores con
 * cuentas, con tres niveles cada uno, y uno de concepto e historia:
 *
 *   ar-atomo    Z, A, neutrones (A − Z) y electrones (en un átomo neutro, tantos como protones); la notación
 *               con A arriba y Z abajo; los isótopos (mismo Z, distinto A). Núcleos reales: los isótopos
 *               estables de 33 elementos y los radiactivos de la lección.
 *               1 · protones y neutrones en la notación; electrones de un átomo neutro; A con Z y los neutrones
 *               2 · neutrones con el nombre y Z; la notación con los protones y los neutrones; cuál es isótopo;
 *                   en qué se distinguen dos isótopos
 *               3 · la notación de un átomo neutro con sus electrones y neutrones; los neutrones de un isótopo
 *                   con los del otro; protones, neutrones y electrones juntos
 *   ar-bohr     los niveles del hidrógeno, E_n = −13.6 eV/n², con la tabla −13.6, −3.4, ≈ −1.51, −0.85,
 *               ≈ −0.54 y ≈ −0.38 eV (n = 1 a 6). El fotón lleva la diferencia; al bajar se emite y al subir se
 *               absorbe. Los saltos entre 5 y 6 no salen: con la tabla redondeada su diferencia (0.16) no es la
 *               de verdad (0.17).
 *               1 · emite o absorbe y cuánta energía; qué fotón hace falta; qué luz es (ultravioleta, visible
 *                   con su color o infrarroja); cuánto le falta para quedar libre; E_n con la fórmula
 *               2 · a qué nivel llega; qué fotón lleva más (o menos) energía; un salto con la fórmula
 *               3 · dos pasos (absorbe y luego baja); si un fotón se absorbe o no; cuánto le falta para quedar
 *                   libre después de absorber
 *   ar-decae    alfa (Z − 2, A − 4), beta (Z + 1, A igual) y gamma (nada cambia), con núcleos reales y su
 *               decaimiento real: la serie del uranio-238 hasta el plomo-206 y los de la lección.
 *               1 · qué núcleo queda; sus protones; su número de masa; qué radiación soltó
 *               2 · los neutrones del que queda; la ecuación; de qué núcleo venía; antes y después
 *               3 · dos o tres decaimientos seguidos de la serie del uranio; cuántas alfas y betas hay de un
 *                   núcleo de la serie a otro
 *   ar-vida     la vida media: tras cada una queda la mitad; tras n, (1/2)^n.
 *               1 · cuánto queda; cuántas vidas medias pasaron; cuánto tiempo pasó
 *               2 · qué fracción queda; cuánto se desintegró; en qué porcentaje queda
 *               3 · cuánto había; cuál es la vida media; la edad con el carbono-14
 *   ar-energia  E = mc² en notación científica, con c = 3 × 10^8 m/s; la reacción en cadena; la fisión del
 *               uranio-235 y la fusión con sus números.
 *               1 · la energía de una masa en kg
 *               2 · la energía de una masa en g o mg; la masa que se volvió energía
 *               3 · la fusión de hidrógeno (se pierde 0.7 % de la masa); la reacción en cadena; cuántos
 *                   neutrones suelta una fisión
 *   ar-ideas    concepto e historia: los modelos atómicos, Rutherford, Bohr y los espectros, Becquerel y los
 *               Curie, alfa, beta y gamma (qué son y qué las detiene), la vida media, los detectores, la fisión y
 *               la fusión, sus usos y cómo protegerse. Tiene pocas versiones por naturaleza y no cuenta para el
 *               mínimo de 200 enunciados. Se registra entero (ar-ideas) y por tema (ar-ideas-atomo,
 *               ar-ideas-bohr, ar-ideas-radiactividad y ar-ideas-nuclear), para que cada modo tenga las suyas.
 *
 * Números para hacer de cabeza: Z y A de núcleos reales; las energías de la tabla con dos decimales; masas que
 * se parten a la mitad varias veces (64, 80, 96, 120, 160 g…) y tiempos que son múltiplos exactos de la vida
 * media; en E = mc², el 9 de c² por una cifra. Cada opción falsa es un error real, con su explicación. Lo que la
 * lección ya resuelve no sale aquí: ver YA_RESUELTOS. M.atomoRadiactividad queda expuesto para las pruebas y
 * para la tarea.
 *
 * Datos (verificados el 2026-12-08; ver el reporte): la serie del uranio-238 con sus decaimientos y vidas
 * medias (Wikipedia, «Decay chain»); vidas medias de H-3, C-14, Co-60, Sr-90, I-131, Cs-137, Tc-99, Pu-239,
 * Po-210, Am-241, Rn-222, Th-234 y U-238 («List of radioactive nuclides by half-life»); Tc-99m, 6.0066 h,
 * transición isomérica con un gamma de 140.5 keV («Technetium-99m»); los isótopos estables («List of elements
 * by stability of isotopes»); los símbolos y nombres, de ecoems/quimica/elementos.js. Las vidas medias van
 * redondeadas como en los libros (8 días, 30 años…).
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
  function r2(x) { return Math.round(x * 100) / 100; }
  // Punto decimal, coma en los miles (5,730) y signo menos tipográfico.
  function fmt(x) {
    var r = r6(x); if (r === 0) r = 0;
    var p = String(Math.abs(r)).split('.');
    if (p[0].length >= 4) p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (r < 0 ? MENOS : '') + p.join('.');
  }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function b(s) { return '<b>' + s + '</b>'; }
  function sup(k) { return '<sup>' + (k < 0 ? MENOS : '') + Math.abs(k) + '</sup>'; }
  function eV(x, aprox) { return (aprox ? '≈' + NB : '') + fmt(x) + NB + 'eV'; }
  function g(x) { return fmt(x) + NB + 'g'; }
  function entero(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  // Un número para hacer de cabeza: a lo más dos decimales.
  function limpio(x) { return isFinite(x) && Math.abs(r6(x) * 100 - Math.round(r6(x) * 100)) < 1e-6; }
  function siLimpio(x, falsa) { return limpio(x) && r6(x) > 0 ? falsa : null; }

  /* ---------- Los elementos: Z → símbolo y nombre (los de ecoems/quimica/elementos.js) ---------- */
  var EL = {
    1: ['H', 'hidrógeno'], 2: ['He', 'helio'], 3: ['Li', 'litio'], 4: ['Be', 'berilio'], 5: ['B', 'boro'],
    6: ['C', 'carbono'], 7: ['N', 'nitrógeno'], 8: ['O', 'oxígeno'], 9: ['F', 'flúor'], 10: ['Ne', 'neón'],
    11: ['Na', 'sodio'], 12: ['Mg', 'magnesio'], 13: ['Al', 'aluminio'], 14: ['Si', 'silicio'], 15: ['P', 'fósforo'],
    16: ['S', 'azufre'], 17: ['Cl', 'cloro'], 18: ['Ar', 'argón'], 19: ['K', 'potasio'], 20: ['Ca', 'calcio'],
    21: ['Sc', 'escandio'], 22: ['Ti', 'titanio'], 23: ['V', 'vanadio'], 24: ['Cr', 'cromo'], 25: ['Mn', 'manganeso'],
    26: ['Fe', 'hierro'], 27: ['Co', 'cobalto'], 28: ['Ni', 'níquel'], 29: ['Cu', 'cobre'], 30: ['Zn', 'zinc'],
    35: ['Br', 'bromo'], 36: ['Kr', 'kriptón'], 37: ['Rb', 'rubidio'], 38: ['Sr', 'estroncio'], 39: ['Y', 'itrio'],
    40: ['Zr', 'circonio'], 41: ['Nb', 'niobio'], 42: ['Mo', 'molibdeno'], 43: ['Tc', 'tecnecio'], 44: ['Ru', 'rutenio'],
    45: ['Rh', 'rodio'], 46: ['Pd', 'paladio'], 47: ['Ag', 'plata'], 48: ['Cd', 'cadmio'], 49: ['In', 'indio'],
    50: ['Sn', 'estaño'], 51: ['Sb', 'antimonio'], 52: ['Te', 'telurio'], 53: ['I', 'yodo'], 54: ['Xe', 'xenón'],
    55: ['Cs', 'cesio'], 56: ['Ba', 'bario'], 57: ['La', 'lantano'], 77: ['Ir', 'iridio'], 78: ['Pt', 'platino'],
    79: ['Au', 'oro'], 80: ['Hg', 'mercurio'], 81: ['Tl', 'talio'], 82: ['Pb', 'plomo'], 83: ['Bi', 'bismuto'],
    84: ['Po', 'polonio'], 85: ['At', 'astato'], 86: ['Rn', 'radón'], 87: ['Fr', 'francio'], 88: ['Ra', 'radio'],
    89: ['Ac', 'actinio'], 90: ['Th', 'torio'], 91: ['Pa', 'protactinio'], 92: ['U', 'uranio'], 93: ['Np', 'neptunio'],
    94: ['Pu', 'plutonio'], 95: ['Am', 'americio'], 96: ['Cm', 'curio'], 97: ['Bk', 'berkelio']
  };
  // La notación: A arriba, Z abajo y el símbolo (el de Z, o el que se le pase).
  function nuc(A, Z, simbolo) {
    var s = simbolo || (EL[Z] ? EL[Z][0] : null);
    if (!s) return null;
    return '<span class="ar-nuclido"><span class="ar-nuclido__az"><span>' + A + '</span><span>' + Z + '</span></span>' + s + '</span>';
  }
  // «carbono-14», «tecnecio-99m».
  function nombre(Z, A) { return EL[Z][1] + '-' + A; }
  // La etiqueta de la huella: «C-14», «Tc-99m».
  function etiqueta(Z, A) { return EL[Z][0] + '-' + A; }

  /* ---------- Los núcleos ----------
     ISO: [Z, A] de núcleos reales. Los estables de cada elemento (Wikipedia, «List of elements by stability of
     isotopes») y los radiactivos de la lección: H-3, C-14, P-32, K-40, Co-60, Sr-90, I-131, Cs-137, la serie
     del uranio-238, U-235, Pu-239 y Am-241. */
  var ISO = [
    [1, 1], [1, 2], [1, 3], [2, 3], [2, 4], [3, 6], [3, 7], [4, 9], [5, 10], [5, 11], [6, 12], [6, 13], [6, 14],
    [7, 14], [7, 15], [8, 16], [8, 17], [8, 18], [9, 19], [10, 20], [10, 21], [10, 22], [11, 23], [12, 24], [12, 25],
    [12, 26], [13, 27], [14, 28], [14, 29], [14, 30], [15, 31], [15, 32], [16, 32], [16, 33], [16, 34], [16, 36],
    [17, 35], [17, 37], [18, 36], [18, 38], [18, 40], [19, 39], [19, 40], [19, 41], [20, 40], [20, 42], [20, 43],
    [20, 44], [20, 46], [26, 54], [26, 56], [26, 57], [26, 58], [27, 59], [27, 60], [28, 58], [28, 60], [28, 61],
    [28, 62], [28, 64], [29, 63], [29, 65], [30, 64], [30, 66], [30, 67], [30, 68], [30, 70], [38, 84], [38, 86],
    [38, 87], [38, 88], [38, 90], [47, 107], [47, 109], [50, 112], [50, 114], [50, 115], [50, 116], [50, 117],
    [50, 118], [50, 119], [50, 120], [50, 122], [50, 124], [53, 127], [53, 131], [55, 133], [55, 137], [79, 197],
    [80, 196], [80, 198], [80, 199], [80, 200], [80, 201], [80, 202], [80, 204], [82, 204], [82, 206], [82, 207],
    [82, 208], [82, 210], [82, 214], [83, 210], [83, 214], [84, 210], [84, 214], [84, 218], [86, 222], [88, 226],
    [90, 230], [90, 234], [91, 234], [92, 234], [92, 235], [92, 238], [94, 239], [95, 241]
  ];
  function isotoposDe(Z) { return ISO.filter(function (s) { return s[0] === Z; }); }

  /* ---------- Los decaimientos reales ----------
     [Z, A, radiación, vida media]. La serie del uranio-238 (Wikipedia, «Decay chain»: U-238 α 4.463 × 10^9 a,
     Th-234 β 24.11 d, Pa-234 β 6.70 h, U-234 α 2.455 × 10^5 a, Th-230 α 7.54 × 10^4 a, Ra-226 α 1600 a, Rn-222 α
     3.82 d, Po-218 α 3.1 min, Pb-214 β 27 min, Bi-214 β 19.9 min, Po-214 α 164 µs, Pb-210 β 22.2 a, Bi-210 β
     5.01 d, Po-210 α 138.4 d → Pb-206, estable) y los demás de la lección. Aquí «beta» es la beta menos: Z + 1. */
  var DEC = [
    [92, 238, 'alfa'], [90, 234, 'beta'], [91, 234, 'beta'], [92, 234, 'alfa'], [90, 230, 'alfa'], [88, 226, 'alfa'],
    [86, 222, 'alfa'], [84, 218, 'alfa'], [82, 214, 'beta'], [83, 214, 'beta'], [84, 214, 'alfa'], [82, 210, 'beta'],
    [83, 210, 'beta'], [84, 210, 'alfa'],
    // La serie del torio-232 (Bi-212 se parte en dos caminos y no sale suelto).
    [90, 232, 'alfa'], [88, 228, 'beta'], [89, 228, 'beta'], [90, 228, 'alfa'], [88, 224, 'alfa'], [86, 220, 'alfa'],
    [84, 216, 'alfa'], [82, 212, 'beta'], [84, 212, 'alfa'], [81, 208, 'beta'],
    // La serie del uranio-235 (Ac-227: 98.6 % beta; Bi-211: 99.7 % alfa).
    [92, 235, 'alfa'], [90, 231, 'beta'], [91, 231, 'alfa'], [89, 227, 'beta'], [90, 227, 'alfa'], [88, 223, 'alfa'],
    [86, 219, 'alfa'], [84, 215, 'alfa'], [82, 211, 'beta'], [83, 211, 'alfa'], [81, 207, 'beta'],
    // El principio de la del neptunio-237.
    [93, 237, 'alfa'], [91, 233, 'beta'], [92, 233, 'alfa'], [90, 229, 'alfa'],
    // Los de la lección y otros que se usan.
    [94, 239, 'alfa'], [95, 241, 'alfa'], [94, 241, 'beta'],
    [1, 3, 'beta'], [6, 14, 'beta'], [15, 32, 'beta'], [27, 60, 'beta'], [38, 90, 'beta'], [53, 131, 'beta'],
    [55, 137, 'beta'], [43, 99, 'beta'], [43, '99m', 'gamma']
  ];
  // Las tres series naturales, en orden: cada uno decae en el siguiente. En la del torio, el bismuto-212 suelta
  // una beta en 64 de cada 100 casos (el camino que va aquí) y una alfa en los demás; los dos caminos llegan
  // al plomo-208 con las mismas alfas y betas.
  var SERIES = [
    { nombre: 'del uranio-238', nucs: [[92, 238], [90, 234], [91, 234], [92, 234], [90, 230], [88, 226], [86, 222], [84, 218],
      [82, 214], [83, 214], [84, 214], [82, 210], [83, 210], [84, 210], [82, 206]] },
    { nombre: 'del torio-232', nucs: [[90, 232], [88, 228], [89, 228], [90, 228], [88, 224], [86, 220], [84, 216], [82, 212],
      [83, 212], [84, 212], [82, 208]] },
    { nombre: 'del uranio-235', nucs: [[92, 235], [90, 231], [91, 231], [89, 227], [90, 227], [88, 223], [86, 219], [84, 215],
      [82, 211], [83, 211], [81, 207], [82, 207]] }
  ];
  var SERIE = SERIES[0].nucs;
  function masa(A) { return typeof A === 'string' ? parseInt(A, 10) : A; }
  // El núcleo que queda: alfa Z − 2 y A − 4; beta Z + 1; gamma, el mismo sin la «m».
  function hija(Z, A, tipo) {
    var a = masa(A);
    if (tipo === 'alfa') return [Z - 2, a - 4];
    if (tipo === 'beta') return [Z + 1, a];
    return [Z, a];
  }
  var GRIEGA = { alfa: 'alfa (α)', beta: 'beta (β)', gamma: 'gamma (γ)' };

  /* ---------- Lo que ya está resuelto en la lección no sale aquí ----------
     Huella de un ejercicio: sus cantidades, cada una con su papel, ordenadas y unidas con «|». Los papeles:
       el átomo        Z (protones), A (número de masa), N (neutrones), e (electrones de un átomo neutro);
       el decaimiento  nuc (el núcleo que decae, «U-238», «Tc-99m»), dec (alfa, beta o gamma), hija (el que
                       queda, «Th-234»), Zf, Af y Nf (sus protones, su número de masa y sus neutrones), y en una
                       cadena, na y nb (cuántas alfas y cuántas betas);
       Bohr            ni y nf (el nivel de salida y el de llegada), Ef (la energía del fotón, en eV, sin signo),
                       n y En (un nivel y su energía, con signo), Eion (lo que falta para quedar libre, en eV);
       la vida media   nuc, T (la vida media: «8d», «6h», «5730a»; d días, h horas, a años), m0 (lo que había,
                       «80g»), nv (cuántas vidas medias), t (el tiempo, como T), m (lo que queda, «10g»), fr (la
                       fracción que queda, «1/8»), p (el porcentaje), des (lo que se desintegró, «70g»);
       E = mc²         mk (la masa en kg, «0.001») y EJ (la energía en J, como «9e13»).
     Los números van como en JavaScript («-13.6», «1.89»), sin unidades. Una entrada junta todo lo que se dice de
     un mismo problema, con sus respuestas; puede traer de más, nunca de menos. Un ejercicio la repite si todas
     sus cantidades (datos y respuesta) están en ella, o si dos de sus datos que no son de identidad (nuc, dec,
     hija, Z, A, T y t no cuentan) están en ella aunque pregunte otra cosa: 80 g y dos vidas medias es la cuenta
     de la lección, con el núcleo que sea. Una pregunta sin cantidades se compara por su texto:
     «texto:<enunciado en minúsculas, sin etiquetas>».
     M.atomoRadiactividad.huella({ nuc: 'I-131', T: '8d', m0: '80g', nv: 2, m: '20g' }) la arma desde los
     papeles; M.atomoRadiactividad.huella('<enunciado>') arma la de texto. La tarea escribe así las suyas en
     EN_LA_TAREA. */
  var YA_RESUELTOS = [
    // Las partes del átomo: el carbono-14, ¹⁴₆C, con 6 protones, 14 − 6 = 8 neutrones y 6 electrones; el
    // carbono-12, su isótopo, con 6 neutrones (también en el Cuidado).
    'A:14|N:8|Z:6|e:6', 'A:12|N:6|Z:6|e:6',
    // Bohr: la tabla del hidrógeno, la energía de ionización y los dos saltos de la escena (y el de subir de 1 a 2).
    'En:-13.6|n:1', 'En:-3.4|n:2', 'En:-1.51|n:3', 'En:-0.85|n:4', 'Eion:13.6|n:1|ni:1',
    'Ef:1.89|nf:2|ni:3', 'Ef:1.89|nf:3|ni:2', 'Ef:10.2|nf:1|ni:2', 'Ef:10.2|nf:2|ni:1',
    // La radiactividad: el uranio-238 suelta una alfa y queda torio-234; el torio-234, una beta y queda
    // protactinio-234.
    'A:238|Af:234|N:146|Nf:144|Z:92|Zf:90|dec:alfa|hija:Th-234|nuc:U-238',
    'A:234|Af:234|N:144|Nf:143|Z:90|Zf:91|dec:beta|hija:Pa-234|nuc:Th-234',
    // Ejemplo 1: el radio-226 (Z = 88) suelta una alfa y queda radón-222 (Z = 86): 138 y 136 neutrones.
    'A:226|Af:222|N:138|Nf:136|Z:88|Zf:86|dec:alfa|hija:Rn-222|nuc:Ra-226',
    // La regla de la vida media: 80 g → 40 → 20 → 10 g; y la escena: 80 g de yodo-131 (8 días) → 40, 20, 10 y 5 g
    // en 8, 16, 24 y 32 días.
    'T:8d|des:40|fr:1/2|m0:80g|m:40g|nuc:I-131|nv:1|p:50|t:8d', 'T:8d|des:60|fr:1/4|m0:80g|m:20g|nuc:I-131|nv:2|p:25|t:16d',
    'T:8d|des:70|fr:1/8|m0:80g|m:10g|nuc:I-131|nv:3|p:12.5|t:24d', 'T:8d|des:75|fr:1/16|m0:80g|m:5g|nuc:I-131|nv:4|p:6.25|t:32d',
    // Ejemplo 2: el tecnecio-99m (6 horas): en un día, 24 h, pasan 4 vidas medias y queda 1/16 de la dosis.
    'T:6h|fr:1/16|nuc:Tc-99m|nv:4|p:6.25|t:24h',
    // E = mc²: un gramo, 0.001 kg, da 9 × 10¹³ J.
    'EJ:9e13|mk:0.001'
  ];
  // No hay hoja de Gil para este tema: sus hojas de física terminan en «Física 11 — Densidad, presión y óptica».
  // Si un día hay hoja con problemas del átomo o de la radiactividad, sus huellas van aquí.
  var DE_LA_HOJA = [];
  // La tarea del cuaderno (examenes-pdf/tarea-atomo-radiactividad.html): las huellas de sus 140 ejercicios.
  var EN_LA_TAREA = [
    'A:101|A:104|N:57|N:60|Z:44',
    'A:102|N:58|Z:44',
    'A:103|N:58|Z:45|e:45',
    'A:105|A:108|N:59|N:62|Z:46|Z:46',
    'A:106|N:60|Z:46|e:46',
    'A:114|N:66|Z:48',
    'A:121|N:70|Z:51|e:51',
    'A:126|N:74|Z:52',
    'A:132|N:78|Z:54|e:54',
    'A:134|Af:134|Z:55|Zf:56|dec:beta|hija:Ba-134|nuc:Cs-134',
    'A:136|A:136|N:80|N:82|Z:54|Z:56',
    'A:137|Af:137|Z:56|Zf:56|dec:gamma|hija:Ba-137|nuc:Ba-137m',
    'A:138|A:140|N:82|N:82|Z:56|Z:58',
    'A:139|N:82|Z:57|e:57',
    'A:141|Z:59|e:59',
    'A:147|Af:143|Z:62|Zf:60|dec:alfa|hija:Nd-143|nuc:Sm-147',
    'A:148|Af:144|Z:64|Zf:62|dec:alfa|hija:Sm-144|nuc:Gd-148',
    'A:153|Af:153|Z:62|Zf:63|dec:beta|hija:Eu-153|nuc:Sm-153',
    'A:166|Af:166|Z:67|Zf:68|dec:beta|hija:Er-166|nuc:Ho-166',
    'A:177|Af:177|Z:71|Zf:72|dec:beta|hija:Hf-177|nuc:Lu-177',
    'A:180|N:108|Z:72',
    'A:184|N:110|N:258|Z:74',
    'A:188|Af:188|Z:75|Zf:76|dec:beta|hija:Os-188|nuc:Re-188',
    'A:191|N:114|Z:77|e:77',
    'A:193|N:116|Z:77',
    'A:196|N:118|Z:78',
    'A:198|Af:198|Z:79|Zf:80|dec:beta|hija:Hg-198|nuc:Au-198',
    'A:205|N:124|Z:81|e:81',
    'A:209|Af:209|Z:82|Zf:83|dec:beta|hija:Bi-209|nuc:Pb-209',
    'A:232|Af:228|Z:92|Zf:90|dec:alfa|hija:Th-228|nuc:U-232',
    'A:242|Af:238|Z:94|Zf:92|dec:alfa|hija:U-238|nuc:Pu-242',
    'A:242|Af:238|Z:96|Zf:94|dec:alfa|hija:Pu-238|nuc:Cm-242',
    'A:243|Af:239|Z:95|Zf:93|dec:alfa|hija:Np-239|nuc:Am-243',
    'A:251|Af:247|Z:98|Zf:96|dec:alfa|hija:Cm-247|nuc:Cf-251',
    'A:45|Af:45|Z:20|Zf:21|dec:beta|hija:Sc-45|nuc:Ca-45',
    'A:46|N:24|Z:22|e:22',
    'A:47|N:25|Z:22',
    'A:50|N:26|Z:24|e:24',
    'A:55|N:30|Z:25|e:25',
    'A:70|A:72|N:38|N:40|Z:32|Z:32',
    'A:71|N:40|Z:31|e:31',
    'A:74|N:42|Z:32|e:32',
    'A:78|N:44|Z:34|e:34',
    'A:84|N:48|Z:36|e:36',
    'A:85|Af:85|Z:36|Zf:37|dec:beta|hija:Rb-85|nuc:Kr-85',
    'A:89|Af:89|Z:38|Zf:39|dec:beta|hija:Y-89|nuc:Sr-89',
    'A:90|Af:90|Z:39|Zf:40|dec:beta|hija:Zr-90|nuc:Y-90',
    'A:93|N:52|Z:41|e:41',
    'A:98|N:56|Z:42|e:42',
    'A:99|Af:99|Z:42|Zf:43|dec:beta|hija:Tc-99|nuc:Mo-99',
    'Af:143|Zf:54|hija:Sr-90|hija:Xe-143|k:3|nuc:U-235',
    'EJ:1.08e17|mk:1.2',
    'EJ:1.2e10|EJ:3.6e18|mk:40',
    'EJ:1.35e14|mk:0.0015',
    'EJ:1.8e18|mk:20',
    'EJ:3.15e14|mk:0.0035',
    'EJ:4.5e18|mk:50',
    'Ef:2.55|En:-0.85|En:-3.4|nf:2|ni:4',
    'Ef:2|En:-3.4|ni:2',
    'Ef:3.02|En:-0.38|En:-3.4|nf:6|ni:2',
    'Ef:5|En:-13.6|ni:1',
    'Eion:1.51|En:-1.51|ni:3',
    'Eion:3.4|En:-3.4|ni:2',
    'T:10.7a|fr:1/8|nuc:Kr-85|nv:3|t:32.1a',
    'T:100a|m0:104g|m:13g|nuc:Ni-63|nv:3|t:300a',
    'T:12.3a|m0:50g|m:6.25g|nuc:H-3|nv:3|t:36.9a',
    'T:138d|m0:608g|m:19g|nuc:Po-210|nv:5|t:690d',
    'T:14.3d|m0:36g|m:9g|nuc:P-32|nv:2|t:28.6d',
    'T:1600a|m0:384g|m:6g|nuc:Ra-226|nv:6|t:9600a',
    'T:163d|m0:44g|m:11g|nuc:Ca-45|nv:2|t:326d',
    'T:163d|m0:88g|m:5.5g|nuc:Ca-45|nv:4|t:652d',
    'T:2.7d|m0:84g|m:10.5g|nuc:Au-198|nv:3|t:8.1d',
    'T:24d|m0:1{,}000g|m:62.5g|nuc:Th-234|nv:4|t:96d',
    'T:29a|m0:76g|m:9.5g|nuc:Sr-90|nv:3|t:87a',
    'T:3.6d|fr:1/4|nuc:Ra-224|nv:2|p:25|t:7.2d',
    'T:3.8d|fr:1/64|nuc:Rn-222|nv:6|t:22.8d',
    'T:30a|des:69|m0:92g|m:23g|nuc:Cs-137|nv:2|t:60a',
    'T:30a|m0:28g|m:3.5g|nuc:Cs-137|nv:3|t:90a',
    'T:432a|nuc:Am-241|t:10a',
    'T:44.5d|m0:20g|m:5g|nuc:Fe-59|nv:2|t:89d',
    'T:5.2d|fr:1/16|nuc:Xe-133|nv:4|t:20.8d',
    'T:5.2d|m0:56g|m:7g|nuc:Xe-133|nv:3|t:15.6d',
    'T:5.3a|m0:272g|m:17g|nuc:Co-60|nv:4|t:21.2a',
    'T:50.5d|fr:1/4|nuc:Sr-89|nv:2|t:101d',
    'T:5730a|fr:1/128|nuc:C-14|nv:7|t:40110a',
    'T:5730a|fr:1/64|nuc:C-14|nv:6|t:34380a',
    'T:64h|fr:1/8|nuc:Y-90|nv:3|t:192h',
    'T:66h|nuc:Mo-99|nv:4|t:264h',
    'T:87d|m0:52g|m:26g|nuc:S-35|nv:1|t:87d',
    'T:88a|dec:alfa|fr:1/4|hija:U-234|nuc:Pu-238|nv:2|t:176a',
    'Z:88|dec:alfa|dec:beta|hija:Fr-221|nuc:Ra-225',
    'Z:93|dec:alfa|dec:beta|hija:U-233|nuc:Np-237',
    'Z:96|dec:alfa|dec:alfa|dec:alfa|hija:Th-232|nuc:Cm-244',
    'dec:gamma|hija:Ni-60|nuc:Ni-60',
    'fr:1/2|nuc:U-238',
    'fr:1/32|nv:5',
    'hija:Cs-137|hija:Rb-96|k:3|nuc:U-235',
    'hija:Pb-207|na:7|nb:4|nuc:U-235',
    'hija:Pb-208|na:6|nb:4|nuc:Th-232',
    'hija:Pb-210|na:4|nb:2|nuc:Ra-226',
    'n:1|n:6',
    'na:2|nb:1',
    'na:3|nb:2',
    'nf:1',
    'texto:el sol brilla porque en su centro se parten núcleos pesados.',
    'texto:en el pastel con pasas de thomson, ¿qué eran las pasas y qué era el pastel?',
    'texto:en la beta, ¿de dónde sale el electrón, si el núcleo no tiene electrones?',
    'texto:en la luz de una estrella se ven las líneas del helio. ¿qué se concluye?',
    'texto:en laguna verde, veracruz, ¿se parten núcleos o se unen?',
    'texto:en un hospital, el cobalto-60 de radioterapia suelta betas y rayos gamma. ¿por qué su cuarto tiene muros gruesos de concreto y no basta con aluminio?',
    'texto:según dalton, en 1808, ¿se puede partir un átomo?',
    'texto:si un átomo midiera lo que un estadio, ¿de qué tamaño sería su núcleo?',
    'texto:un paciente con la tiroides enferma toma yodo-131. ¿por qué la radiación llega justo ahí?',
    'texto:un técnico acerca un aparato a una muestra y oye clics cada vez más seguidos. ¿qué aparato es?',
    'texto:un técnico cambia una fuente radiactiva rápido, con pinzas largas y detrás de un vidrio con plomo. ¿qué tres maneras de protegerse usa?',
    'texto:una empacadora pasa sus especias frente a una fuente de rayos gamma. ¿para qué lo hace?',
    'texto:una fuente suelta alfa, beta y gamma, y enfrente le pones una hoja de papel. ¿cuáles pasan?',
    'texto:¿cuál lleva más energía, un fotón de luz roja o uno de luz violeta?',
    'texto:¿cuántas veces es más ligero un electrón que un protón?',
    'texto:¿cómo se llaman los dos elementos que encontraron los curie, más radiactivos que el uranio?',
    'texto:¿de dónde sale la energía de una fisión o de una fusión?',
    'texto:¿dónde pasa la fusión sin que nadie la provoque, y qué hacen en ella los núcleos?',
    'texto:¿en qué ciencias ganó marie curie el nobel, y cuándo?',
    'texto:¿para qué lleva un dosímetro la enfermera de un área de radioterapia?',
    'texto:¿por qué el hidrógeno caliente da sólo unas cuantas líneas de colores?',
    'texto:¿por qué la gamma sólo se detiene con plomo grueso o con concreto?',
    'texto:¿por qué los electrones no se alejan del núcleo?',
    'texto:¿por qué una masa tan chica da tanta energía?',
    'texto:¿qué concluyó rutherford en 1911 sobre el centro del átomo?',
    'texto:¿qué detiene la beta: una hoja de papel, unos milímetros de aluminio o plomo grueso?',
    'texto:¿qué dice el carbono-14 de una madera antigua?',
    'texto:¿qué es la fisión, y qué núcleo se parte en las centrales nucleares?',
    'texto:¿qué esperaba ver rutherford con las alfa si el átomo era como lo imaginó thomson?',
    'texto:¿qué les pasó a las placas fotográficas que becquerel guardó con uranio en 1896?',
    'texto:¿qué partículas forman el núcleo, y qué carga tiene cada una?',
    'texto:¿qué pasa con los 2 o 3 neutrones que suelta una fisión?',
    'texto:¿qué propuso bohr en 1913 sobre la energía del electrón?',
    'texto:¿qué se ve en una cámara de niebla cuando la cruza la radiación?',
    'texto:¿qué significa el signo menos en la energía de los niveles?',
    'texto:¿qué vio rutherford en la lámina de oro que no cuadraba con el pastel con pasas?'
  ];

  function plano(html) {
    return String(html || '').replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<\/?sub>/g, '').replace(/<[^>]+>/g, ' ')
      .replace(/[  ]/g, ' ').replace(/−/g, '-').replace(/\s+/g, ' ');
  }
  function claveTexto(html) { return 'texto:' + plano(html).toLowerCase().replace(/\s+/g, ' ').trim(); }
  var NO_CUENTAN = { nuc: true, dec: true, hija: true, Z: true, A: true, T: true, t: true };
  function valor(v) { return typeof v === 'number' ? String(r6(v)) : String(v); }
  // Las cantidades de un ejercicio, desde sus papeles: { Z: 6, A: 14 } → ['A:14', 'Z:6'].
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
    var datos = cantidades(p.dados).filter(function (c) { return !NO_CUENTAN[c.split(':')[0]]; });
    // La fracción que queda y las vidas medias son un mismo dato (1/4 son 2 mitades): con las dos, cuenta una sola.
    if (datos.some(function (c) { return c.indexOf('nv:') === 0; })) datos = datos.filter(function (c) { return c.indexOf('fr:') !== 0; });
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
  // «Z = 86» no se parte de renglón: el signo igual va pegado a la letra y al número. Tampoco el número y su
  // unidad, aunque el número termine en un exponente (10⁸ m/s): F.juntar no conoce eV, días ni años.
  var UNIDAD_SUELTA = /(\d|<\/sup>) (eV|mg|kg|g|J|m\/s|m²\/s²|%|días|día|años|año|horas|hora|segundos)(?![A-Za-zÁÉÍÓÚáéíóúñÑ])/g;
  function pega(html) {
    return String(html).replace(/ = /g, NB + '=' + NB).replace(/ ≈ /g, NB + '≈' + NB).replace(UNIDAD_SUELTA, '$1' + NB + '$2');
  }
  function arma(q, tema) {
    var falsas = limpia(q.falsas).map(function (f) { return { h: pega(f.h), err: pega(f.err) }; });
    return F.armar(pega(q.en), pega(q.ok), falsas, {
      ask: q.ask || 'Resuelve', tema: tema, pasos: (q.pasos || []).map(pega), texto: true,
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
  function falsa(h, err) { return h === null || h === undefined || /^-/.test(String(h)) ? null : { h: h, err: err }; }
  // Para hacer de cabeza: a lo más dos decimales y cuatro cifras.
  function deCabeza(x) { return limpio(x) && String(Math.abs(r6(x))).replace('.', '').replace(/^0+/, '').replace(/0+$/, '').length <= 4; }
  // La masa en kg, sin perder las chicas (r6 las volvería 0).
  function p6(x) { return Number(x.toPrecision(6)); }

  /* ==================================================================
     ar-atomo · Z, A, neutrones, electrones e isótopos
     ================================================================== */
  function pn(p, n) { return p + ' protones y ' + n + ' neutrones'; }
  // 1 · Protones y neutrones de un núcleo en notación.
  function aPN() {
    var s = azar(ISO), Z = s[0], A = s[1], N = A - Z;
    var en = azar(['¿Cuántos protones y cuántos neutrones tiene el núcleo ' + nuc(A, Z) + '?',
      'Un núcleo es ' + nuc(A, Z) + '. ¿Cuántos protones y neutrones tiene?']);
    return {
      en: en, ok: pn(Z, N), falsas: [
        falsa(pn(N, Z), 'Al revés: Z, el de abajo, son los protones; los neutrones son A − Z.'),
        falsa(pn(Z, A), 'A, el de arriba, cuenta protones y neutrones: los neutrones son ' + A + ' − ' + Z + ' = ' + N + '.'),
        falsa(pn(A, N), 'Los protones son Z, el número de abajo: ' + Z + '.'),
        falsa(pn(A, Z), 'A cuenta protones y neutrones juntos; los protones son Z, el de abajo.')
      ],
      pasos: ['Abajo, Z = ' + Z + ': ' + Z + ' protones. Arriba, A = ' + A + '. Neutrones: ' + A + ' − ' + Z + ' = ' + N + '. ' + b(pn(Z, N)) + '.'],
      datos: { tipo: 'pn', Z: Z, A: A }, dados: { Z: Z, A: A }, pide: { N: N }
    };
  }
  // 1 · Los electrones de un átomo neutro.
  function aElectrones() {
    var s = azar(ISO), Z = s[0], A = s[1], N = A - Z;
    var en = azar(['Un átomo neutro de ' + nombre(Z, A) + ' tiene Z = ' + Z + '. ¿Cuántos electrones tiene?',
      '¿Cuántos electrones tiene un átomo neutro ' + nuc(A, Z) + '?']);
    return {
      en: en, ok: String(Z), falsas: [
        falsa(String(A), 'A cuenta protones y neutrones. En un átomo neutro hay tantos electrones como protones: Z.'),
        N !== Z ? falsa(String(N), 'Ésos son los neutrones, A − Z. Los electrones de un átomo neutro son tantos como los protones.') : null,
        falsa('0', 'Neutro no quiere decir sin electrones: tiene tantos como protones, y sus cargas se cancelan.'),
        falsa(String(A + Z), 'Neutro: tantos electrones como protones, Z = ' + Z + '. Nada se suma.')
      ],
      pasos: ['Neutro: tantos electrones como protones. Z = ' + Z + ': ' + b(Z + ' electrones') + '.'],
      datos: { tipo: 'e', Z: Z, A: A }, dados: { Z: Z, A: A }, pide: { e: Z }
    };
  }
  // 1 · A con los protones y los neutrones.
  function aMasa() {
    var s = azar(ISO), Z = s[0], A = s[1], N = A - Z;
    var en = azar(['Un núcleo de ' + EL[Z][1] + ' tiene ' + Z + ' protones y ' + N + ' neutrones. ¿Cuál es su número de masa A?',
      'Un núcleo tiene ' + Z + ' protones y ' + N + ' neutrones. ¿Cuánto vale A?']);
    return {
      en: en, ok: String(A), falsas: [
        falsa(String(N), 'A no son sólo los neutrones: cuenta protones más neutrones.'),
        N !== Z ? falsa(String(Z), 'Ése es Z, los protones. A cuenta protones más neutrones.') : null,
        N !== Z ? falsa(String(Math.abs(N - Z)), 'A no es la diferencia: se suman, ' + Z + ' + ' + N + '.') : null,
        falsa(String(A + Z), 'Contaste dos veces los protones: A = ' + Z + ' + ' + N + '.')
      ],
      pasos: ['A = protones + neutrones = ' + Z + ' + ' + N + ' = ' + b(String(A)) + '.'],
      datos: { tipo: 'A', Z: Z, N: N }, dados: { Z: Z, N: N }, pide: { A: A }
    };
  }
  // 2 · Neutrones, con el nombre y Z.
  function aNeutrones() {
    var s = azar(ISO), Z = s[0], A = s[1], N = A - Z;
    var en = azar(['El ' + nombre(Z, A) + ' tiene Z = ' + Z + '. ¿Cuántos neutrones tiene?',
      'El número atómico del ' + EL[Z][1] + ' es ' + Z + '. ¿Cuántos neutrones tiene el ' + nombre(Z, A) + '?']);
    return {
      en: en, ok: String(N), falsas: [
        falsa(String(A), 'El ' + A + ' es A, protones más neutrones: los neutrones son ' + A + ' − ' + Z + '.'),
        N !== Z ? falsa(String(Z), 'Z son los protones; los neutrones son A − Z.') : null,
        falsa(String(A + Z), 'Se resta: los neutrones son A − Z.')
      ],
      pasos: ['El número del nombre es A = ' + A + '. Neutrones: A − Z = ' + A + ' − ' + Z + ' = ' + b(String(N)) + '.'],
      datos: { tipo: 'N', Z: Z, A: A }, dados: { Z: Z, A: A }, pide: { N: N }
    };
  }
  // 2 · La notación, con los protones y los neutrones.
  function aNotacion() {
    var s = azar(ISO), Z = s[0], A = s[1], N = A - Z, sim = EL[Z][0];
    var en = 'Un núcleo de ' + EL[Z][1] + ' tiene ' + Z + ' protones y ' + N + ' neutrones. ¿Cómo se escribe?';
    return {
      en: en, ok: nuc(A, Z), falsas: [
        falsa(nuc(Z, A, sim), 'Arriba va A, el número de masa; abajo, Z, los protones.'),
        N !== Z ? falsa(nuc(N, Z, sim), 'Arriba va A, protones más neutrones: ' + Z + ' + ' + N + ' = ' + A + '.') : null,
        N !== Z ? falsa(nuc(A, N, sim), 'Abajo va Z, el número de protones: ' + Z + '.') : null,
        falsa(nuc(A + Z, Z, sim), 'Contaste dos veces los protones: A = ' + Z + ' + ' + N + ' = ' + A + '.')
      ],
      pasos: ['A = ' + Z + ' + ' + N + ' = ' + A + ' va arriba; Z = ' + Z + ', abajo: ' + b(nuc(A, Z)) + '.'],
      datos: { tipo: 'notacion', Z: Z, N: N }, dados: { Z: Z, N: N }, pide: { A: A }
    };
  }
  // 2 · Cuál es isótopo de un núcleo.
  function aIsotopo() {
    var s = azar(ISO), Z = s[0], A = s[1], N = A - Z;
    var hermanos = isotoposDe(Z).filter(function (x) { return x[1] !== A; });
    if (!hermanos.length) return null;
    var o = azar(hermanos);
    var isobaros = ISO.filter(function (x) { return x[1] === A && x[0] !== Z; });
    var isotonos = ISO.filter(function (x) { return x[1] - x[0] === N && x[0] !== Z; });
    var cerca = ISO.filter(function (x) { return x[0] !== Z && Math.abs(x[0] - Z) <= 2 && Math.abs(x[1] - A) <= 4; });
    var falsas = [];
    if (isobaros.length) { var i1 = azar(isobaros); falsas.push(falsa(nuc(i1[1], i1[0]), 'Tiene el mismo A, pero otro Z: es otro elemento. Los isótopos comparten Z.')); }
    if (isotonos.length) { var i2 = azar(isotonos); falsas.push(falsa(nuc(i2[1], i2[0]), 'Tiene los mismos neutrones, pero otro Z: es otro elemento.')); }
    cerca.forEach(function (x) { falsas.push(falsa(nuc(x[1], x[0]), 'Tiene ' + x[0] + ' protones, no ' + Z + ': es otro elemento.')); });
    return {
      en: '¿Cuál de estos núcleos es un isótopo del ' + nuc(A, Z) + '?', ok: nuc(o[1], o[0]), falsas: falsas,
      pasos: ['Un isótopo tiene el mismo Z, ' + Z + ', y otro A: ' + b(nuc(o[1], o[0])) + ', otro ' + EL[Z][1] + '.'],
      datos: { tipo: 'isotopo', Z: Z, A: A }, dados: { Z: Z, A: A }, pide: { A: o[1] }, ask: 'Elige la correcta'
    };
  }
  // 2 · En qué se distinguen dos isótopos.
  function aDistinguen() {
    var Z = azar(ISO)[0], lista = isotoposDe(Z);
    if (lista.length < 2) return null;
    var dos = F.barajar(lista).slice(0, 2).sort(function (x, y) { return x[1] - y[1]; });
    var A1 = dos[0][1], A2 = dos[1][1];
    return {
      en: 'El ' + nombre(Z, A1) + ' y el ' + nombre(Z, A2) + ' son isótopos (Z = ' + Z + '). ¿En qué se distinguen?',
      ok: 'En los neutrones: ' + (A1 - Z) + ' y ' + (A2 - Z), falsas: [
        falsa('En los protones: ' + A1 + ' y ' + A2, 'Ésos son sus A. Los protones son Z = ' + Z + ' en los dos: por eso son el mismo elemento.'),
        falsa('En los electrones: ' + A1 + ' y ' + A2, 'Neutros, los dos tienen ' + Z + ' electrones, tantos como protones.'),
        falsa('En nada: son el mismo elemento', 'Son el mismo elemento, pero no iguales: cambian los neutrones.')
      ],
      pasos: ['Mismo Z = ' + Z + '. Neutrones: ' + A1 + ' − ' + Z + ' = ' + (A1 - Z) + ' y ' + A2 + ' − ' + Z + ' = ' + (A2 - Z) + '. ' + b('Se distinguen en los neutrones') + '.'],
      datos: { tipo: 'distinguen', Z: Z, A1: A1, A2: A2 }, dados: { Z: Z, A: [A1, A2] }, pide: { N: [A1 - Z, A2 - Z] }, ask: 'Elige la correcta'
    };
  }
  // 3 · La notación de un átomo neutro con sus electrones y neutrones.
  function aNeutro() {
    var s = azar(ISO), Z = s[0], A = s[1], N = A - Z, sim = EL[Z][0];
    return {
      en: 'Un átomo neutro tiene ' + Z + ' electrones y ' + N + ' neutrones. ¿Cuál es su núcleo?', ok: nuc(A, Z), falsas: [
        N !== Z ? falsa(nuc(N, Z, sim), 'A cuenta protones y neutrones: A = ' + Z + ' + ' + N + ' = ' + A + '.') : null,
        N !== Z && EL[N] ? falsa(nuc(A, N), 'Z son los protones, y en un átomo neutro hay tantos como electrones: Z = ' + Z + '.') : null,
        falsa(nuc(A + Z, Z, sim), 'Los electrones no cuentan en A: A = protones + neutrones = ' + A + '.'),
        falsa(nuc(Z, A, sim), 'Arriba va A, el número de masa; abajo, Z.')
      ],
      pasos: ['Neutro: ' + Z + ' electrones, así que Z = ' + Z + ' (' + EL[Z][1] + '). A = ' + Z + ' + ' + N + ' = ' + A + ': ' + b(nuc(A, Z)) + '.'],
      datos: { tipo: 'neutro', Z: Z, N: N }, dados: { e: Z, N: N }, pide: { Z: Z, A: A }
    };
  }
  // 3 · Los neutrones de un isótopo, con los del otro.
  function aOtroIsotopo() {
    var Z = azar(ISO)[0], lista = isotoposDe(Z);
    if (lista.length < 2) return null;
    var dos = F.barajar(lista).slice(0, 2), A1 = dos[0][1], A2 = dos[1][1], N1 = A1 - Z, N2 = A2 - Z;
    return {
      en: 'El ' + nombre(Z, A1) + ' tiene ' + N1 + ' neutrones. ¿Cuántos tiene el ' + nombre(Z, A2) + '?', ok: String(N2), falsas: [
        falsa(String(N1), 'Son isótopos: mismo número de protones, pero distinto de neutrones.'),
        falsa(String(A2), A2 + ' es A, protones más neutrones.'),
        N1 - (A2 - A1) > 0 ? falsa(String(N1 - (A2 - A1)), 'Al revés: el de A más grande tiene más neutrones.') : null,
        A2 - N1 > 0 && A2 - N1 !== N2 ? falsa(String(A2 - N1), 'Restaste los neutrones del otro. Los protones son ' + A1 + ' − ' + N1 + ' = ' + Z + ', y los neutrones, ' + A2 + ' − ' + Z + '.') : null
      ],
      pasos: ['Protones: Z = ' + A1 + ' − ' + N1 + ' = ' + Z + ', los mismos en los dos. Neutrones del otro: ' + A2 + ' − ' + Z + ' = ' + b(String(N2)) + '.'],
      datos: { tipo: 'otro', A1: A1, N1: N1, A2: A2 }, dados: { A: [A1, A2], N: N1 }, pide: { N: N2 }
    };
  }
  // 3 · Protones, neutrones y electrones de un átomo neutro, juntos.
  function aTodo() {
    var s = azar(ISO), Z = s[0], A = s[1], N = A - Z;
    var t = function (p, n, e) { return p + ' p, ' + n + ' n y ' + e + ' e'; };
    return {
      en: 'Un átomo neutro es ' + nuc(A, Z) + '. ¿Cuántos protones (p), neutrones (n) y electrones (e) tiene?',
      ok: t(Z, N, Z), falsas: [
        N !== Z ? falsa(t(N, Z, N), 'Al revés: Z, el de abajo, son los protones.') : null,
        falsa(t(Z, A, Z), 'Los neutrones son A − Z, no A.'),
        N !== Z ? falsa(t(Z, N, N), 'Los electrones de un átomo neutro son tantos como los protones, no como los neutrones.') : null,
        falsa(t(Z, N, 0), 'Neutro no es sin electrones: tiene tantos como protones.')
      ],
      pasos: ['Z = ' + Z + ' protones; ' + A + ' − ' + Z + ' = ' + N + ' neutrones; neutro: ' + Z + ' electrones. ' + b(t(Z, N, Z)) + '.'],
      datos: { tipo: 'todo', Z: Z, A: A }, dados: { Z: Z, A: A }, pide: { N: N, e: Z }
    };
  }
  function genAtomo(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([aPN, aPN, aElectrones, aMasa], 'El átomo', 1);
    if (nivel === 2) return intenta([aNeutrones, aNeutrones, aNotacion, aIsotopo, aDistinguen], 'El átomo', 2);
    return intenta([aNeutro, aNeutro, aOtroIsotopo, aTodo], 'El átomo', 3);
  }

  /* ==================================================================
     ar-bohr · los niveles del hidrógeno
     ================================================================== */
  // La tabla, con dos decimales, y cuáles están redondeados.
  var NIV = { 1: -13.6, 2: -3.4, 3: -1.51, 4: -0.85, 5: -0.54, 6: -0.38 };
  var APROX = { 3: true, 5: true, 6: true };
  function En(n) { return -13.6 / (n * n); }
  function nivE(n) { return eV(NIV[n], APROX[n]); }
  // Los saltos entre los niveles 1 a 6, menos 5 ↔ 6: [de, a, energía del fotón, ¿redondeada?].
  var SALTOS = [];
  for (var si = 1; si <= 6; si++) for (var sf = 1; sf <= 6; sf++) {
    if (si === sf || (si >= 5 && sf >= 5)) continue;
    SALTOS.push({ i: si, f: sf, E: r2(Math.abs(NIV[si] - NIV[sf])), ap: !!(APROX[si] || APROX[sf]), emite: si > sf });
  }
  var BAJAN = SALTOS.filter(function (s) { return s.emite; });
  // De qué luz es el fotón de un salto: según el nivel de abajo.
  var COLOR = { 3: 'roja', 4: 'azul verdosa', 5: 'azul violeta', 6: 'violeta' };
  function luz(s) {
    var bajo = Math.min(s.i, s.f), alto = Math.max(s.i, s.f);
    if (bajo === 1) return 'Ultravioleta: no se ve';
    if (bajo === 2) return 'Luz visible: ' + COLOR[alto];
    return 'Infrarroja: no se ve';
  }
  function resta(alto, bajo, ap) {
    return fmt(NIV[alto]) + ' − (' + fmt(NIV[bajo]) + ') ' + (ap ? '≈' : '=') + ' ' + eV(r2(NIV[alto] - NIV[bajo]));
  }
  function verbo(emite) { return emite ? 'Emite' : 'Absorbe'; }
  function hayFotón(s) { return 'Uno de ' + eV(s.E, s.ap); }
  // 1 · Emite o absorbe, y cuánta energía.
  function bSalto() {
    var s = azar(SALTOS), alto = Math.max(s.i, s.f), bajo = Math.min(s.i, s.f);
    var mueve = s.emite ? 'baja' : 'sube';
    var en = azar([
      'Un electrón del átomo de hidrógeno ' + mueve + ' del nivel ' + s.i + ' (' + nivE(s.i) + ') al ' + s.f + ' (' + nivE(s.f) + '). ¿Qué pasa con la luz?',
      'En una lámpara de hidrógeno, un electrón salta del nivel ' + s.i + ', con ' + nivE(s.i) + ', al ' + s.f + ', con ' + nivE(s.f) + '. ¿Qué pasa?',
      'En el gas de una estrella, el electrón de un hidrógeno pasa del nivel ' + s.i + ' (' + nivE(s.i) + ') al ' + s.f + ' (' + nivE(s.f) + '). ¿Qué pasa?'
    ]);
    var suma = r2(Math.abs(NIV[s.i]) + Math.abs(NIV[s.f]));
    var porVerbo = s.emite ? 'Al bajar, el electrón suelta energía: emite un fotón.' : 'Para subir, el electrón necesita energía: absorbe un fotón.';
    var ok = verbo(s.emite) + ' un fotón de ' + eV(s.E, s.ap);
    return {
      en: en, ok: ok, falsas: [
        falsa(verbo(!s.emite) + ' un fotón de ' + eV(s.E, s.ap), porVerbo),
        falsa(verbo(s.emite) + ' un fotón de ' + eV(suma, s.ap), 'El fotón lleva la diferencia, ' + resta(alto, bajo, s.ap) + '; sumaste las energías.'),
        falsa(verbo(s.emite) + ' un fotón de ' + eV(Math.abs(NIV[s.f]), APROX[s.f]), 'Ésa es la energía del nivel ' + s.f + ', no la del salto.'),
        falsa(verbo(s.emite) + ' un fotón de ' + eV(Math.abs(NIV[s.i]), APROX[s.i]), 'Ésa es la energía del nivel ' + s.i + ', no la del salto.'),
        falsa(verbo(!s.emite) + ' un fotón de ' + eV(suma, s.ap), porVerbo + ' Y lleva la diferencia, no la suma.')
      ],
      pasos: [resta(alto, bajo, s.ap).replace(/ (≈|=) (.*)$/, ' $1 ' + b('$2')) + '. ' + (s.emite ? 'Baja: lo emite.' : 'Sube: lo absorbe.')],
      datos: { tipo: 'salto', i: s.i, f: s.f }, dados: { ni: s.i, nf: s.f }, pide: { Ef: s.E }
    };
  }
  // 1 · Qué energía lleva (o debe traer) el fotón.
  function bFoton() {
    var s = azar(SALTOS), alto = Math.max(s.i, s.f), bajo = Math.min(s.i, s.f);
    var en = s.emite
      ? azar(['¿Qué energía lleva el fotón que suelta un hidrógeno cuando su electrón baja del nivel ' + s.i + ' (' + nivE(s.i) + ') al ' + s.f + ' (' + nivE(s.f) + ')?',
        'El electrón de un hidrógeno cae del nivel ' + s.i + ', con ' + nivE(s.i) + ', al ' + s.f + ', con ' + nivE(s.f) + '. ¿Qué energía tiene el fotón que sale?',
        'Una lámpara de hidrógeno brilla porque sus electrones bajan. ¿Qué fotón da el salto del nivel ' + s.i + ' (' + nivE(s.i) + ') al ' + s.f + ' (' + nivE(s.f) + ')?'])
      : azar(['¿Qué energía debe tener el fotón que hace subir al electrón de un hidrógeno del nivel ' + s.i + ' (' + nivE(s.i) + ') al ' + s.f + ' (' + nivE(s.f) + ')?',
        'Para subir del nivel ' + s.i + ' (' + nivE(s.i) + ') al ' + s.f + ' (' + nivE(s.f) + '), ¿qué fotón absorbe el electrón de un hidrógeno?',
        'Una estrella tiene hidrógeno con su electrón en el nivel ' + s.i + ' (' + nivE(s.i) + '). ¿Qué fotón debe absorber para subir al ' + s.f + ' (' + nivE(s.f) + ')?']);
    var suma = r2(Math.abs(NIV[s.i]) + Math.abs(NIV[s.f]));
    return {
      en: en, ok: (s.emite ? '' : 'Uno de ') + eV(s.E, s.ap), falsas: [
        falsa((s.emite ? '' : 'Uno de ') + eV(suma, s.ap), 'El fotón lleva la diferencia, ' + resta(alto, bajo, s.ap) + '; sumaste.'),
        falsa((s.emite ? '' : 'Uno de ') + eV(Math.abs(NIV[s.f]), APROX[s.f]), 'Ésa es la energía del nivel ' + s.f + ', no la del salto.'),
        falsa((s.emite ? '' : 'Uno de ') + eV(Math.abs(NIV[s.i]), APROX[s.i]), 'Ésa es la energía del nivel ' + s.i + ', no la del salto.'),
        falsa((s.emite ? '' : 'Uno de ') + (s.ap ? '≈' + NB : '') + MENOS + fmt(s.E) + NB + 'eV', 'La energía de un fotón no es negativa: es lo que separa a los dos niveles.')
      ],
      pasos: [resta(alto, bajo, s.ap).replace(/ (≈|=) (.*)$/, ' $1 ' + b('$2')) + ': la diferencia.'],
      datos: { tipo: 'foton', i: s.i, f: s.f }, dados: { ni: s.i, nf: s.f }, pide: { Ef: s.E }
    };
  }
  // 1 · De qué luz es.
  function bLuz() {
    var s = azar(SALTOS), ok = luz(s);
    var en = s.emite
      ? azar(['Al bajar del nivel ' + s.i + ' al ' + s.f + ', el electrón del hidrógeno suelta un fotón. ¿De qué luz es?',
        'Un hidrógeno emite el fotón del salto del nivel ' + s.i + ' al ' + s.f + '. ¿En qué parte del espectro cae?',
        'En el espectro del hidrógeno, ¿dónde cae la línea del salto del nivel ' + s.i + ' al ' + s.f + '?'])
      : azar(['Para subir del nivel ' + s.i + ' al ' + s.f + ', el electrón del hidrógeno absorbe un fotón. ¿De qué luz es?',
        'Un hidrógeno absorbe el fotón que sube a su electrón del nivel ' + s.i + ' al ' + s.f + '. ¿En qué parte del espectro cae?',
        'En el espectro de una estrella falta la línea del hidrógeno que sube del nivel ' + s.i + ' al ' + s.f + '. ¿De qué luz es esa línea?']);
    var falsas = [
      falsa('Ultravioleta: no se ve', 'Ultravioleta son los saltos que llegan al nivel 1 o salen de él, con más de 10 eV.'),
      falsa('Infrarroja: no se ve', 'Infrarrojos son los saltos entre el nivel 3 o el 4 y los de arriba, con menos de 1.7 eV.'),
      falsa('Rayos gamma', 'Los rayos gamma salen del núcleo, con muchísima más energía.')
    ];
    var alto = Math.max(s.i, s.f), bajo = Math.min(s.i, s.f);
    if (bajo === 2) falsas.push(falsa('Luz visible: ' + (alto === 3 ? 'violeta' : 'roja'), 'Roja es la del salto entre 3 y 2, la de menos energía; violeta, la de 6 y 2.'));
    else falsas.push(falsa('Luz visible: ' + azar(['roja', 'violeta']), 'La luz visible del hidrógeno es la de los saltos al nivel 2, o desde él.'));
    falsas = falsas.filter(function (f) { return f.h !== ok; });
    return {
      en: en, ok: ok, falsas: falsas,
      pasos: ['El nivel de abajo es el ' + bajo + ': ' + (bajo === 1 ? 'los saltos al 1 son ultravioleta' : bajo === 2 ? 'los saltos al 2 son luz visible' : 'los saltos al 3 o al 4 son infrarrojos') + '. ' + b(ok) + '.'],
      datos: { tipo: 'luz', i: s.i, f: s.f }, dados: { ni: s.i, nf: s.f }, pide: { luz: ok }, ask: 'Elige la correcta'
    };
  }
  // 1 · Cuánto le falta para quedar libre.
  function bLibre() {
    var n = azar([2, 3, 4, 5, 6]), E = Math.abs(NIV[n]), ap = !!APROX[n];
    var en = azar(['El electrón de un hidrógeno está en el nivel ' + n + ' (' + nivE(n) + '). ¿Cuánta energía necesita, como mínimo, para quedar libre?',
      'Un hidrógeno tiene su electrón en el nivel ' + n + ', con ' + nivE(n) + '. ¿Cuánta energía hace falta, como mínimo, para ionizarlo?']);
    return {
      en: en, ok: eV(E, ap), falsas: [
        falsa(eV(13.6), '13.6 eV hacen falta desde el nivel 1; desde el ' + n + ' basta llegar de ' + fmt(NIV[n]) + ' a 0.'),
        falsa(eV(r2(13.6 - E), ap), 'Ésa es la del salto del nivel 1 al ' + n + '. Para quedar libre, hay que llegar a 0.'),
        falsa(eV(r2(13.6 + E), ap), 'Sumaste 13.6: para quedar libre basta llegar de ' + fmt(NIV[n]) + ' a 0.'),
        falsa((ap ? '≈' + NB : '') + MENOS + fmt(E) + NB + 'eV', 'La energía que le das es positiva: lo que le falta para llegar a 0.')
      ],
      pasos: ['Libre es llegar a 0: 0 − (' + fmt(NIV[n]) + ') ' + (ap ? '≈ ' : '= ') + b(eV(E)) + '.'],
      datos: { tipo: 'libre', n: n }, dados: { ni: n, En: NIV[n] }, pide: { Eion: E }
    };
  }
  // 1 · E_n con la fórmula, en niveles que no están en la tabla de la lección.
  function bFormula() {
    var n = azar([5, 10, 20]), E = En(n);
    var formula = 'E<sub>n</sub> = −' + fr('13.6 eV', 'n²');
    var en = azar(['Con ' + formula + ', ¿cuánto vale la energía del nivel ' + n + ' del hidrógeno?',
      'En el hidrógeno, ' + formula + '. ¿Cuánto vale E<sub>' + n + '</sub>?']);
    return {
      en: en, ok: eV(E), falsas: [
        siLimpio(13.6 / n, falsa(eV(-13.6 / n), 'Falta elevar al cuadrado: n² = ' + n + ' × ' + n + ' = ' + n * n + '.')),
        siLimpio(13.6 / (2 * n), falsa(eV(-13.6 / (2 * n)), 'n² es ' + n + ' × ' + n + ', no 2 × ' + n + '.')),
        falsa(eV(-E), 'Las energías de los niveles son negativas: el electrón está amarrado.'),
        falsa(eV(-13.6 * n * n), 'Se divide entre n², no se multiplica.')
      ],
      pasos: ['n² = ' + n * n + ': E = −' + fr('13.6', String(n * n)) + ' = ' + b(eV(E)) + '.'],
      datos: { tipo: 'formula', n: n }, dados: { n: n }, pide: { En: E }
    };
  }
  // 2 · A qué nivel llega.
  function bLlega() {
    var s = azar(SALTOS);
    var en = s.emite
      ? azar(['El electrón de un hidrógeno está en el nivel ' + s.i + ' (' + nivE(s.i) + ') y emite un fotón de ' + eV(s.E, s.ap) + '. ¿A qué nivel baja?',
        'Un hidrógeno con su electrón en el nivel ' + s.i + ' (' + nivE(s.i) + ') suelta un fotón de ' + eV(s.E, s.ap) + '. ¿Adónde llega?'])
      : azar(['El electrón de un hidrógeno está en el nivel ' + s.i + ' (' + nivE(s.i) + ') y absorbe un fotón de ' + eV(s.E, s.ap) + '. ¿A qué nivel sube?',
        'Un hidrógeno con su electrón en el nivel ' + s.i + ' (' + nivE(s.i) + ') absorbe un fotón de ' + eV(s.E, s.ap) + '. ¿Adónde llega?']);
    var llega = function (n) { return 'Al ' + n + ' (' + nivE(n) + ')'; };
    var falsas = [];
    [1, 2, 3, 4, 5, 6].forEach(function (n) {
      if (n === s.f || n === s.i) return;
      var malDir = s.emite ? n > s.i : n < s.i;
      falsas.push(falsa(llega(n), malDir
        ? (s.emite ? 'Al emitir, el electrón pierde energía: baja, no sube.' : 'Al absorber, el electrón gana energía: sube, no baja.')
        : 'Llega a ' + fmt(NIV[s.i]) + (s.emite ? ' − ' : ' + ') + fmt(s.E) + ' ' + (s.ap ? '≈' : '=') + ' ' + fmt(NIV[s.f]) + ' eV: el nivel ' + s.f + '.'));
    });
    // Las vecinas primero: las otras, sólo a veces.
    falsas = falsas.filter(function (f, k) { return Math.random() < 0.7 || k < 2; });
    return {
      en: en, ok: llega(s.f), falsas: falsas,
      pasos: [fmt(NIV[s.i]) + (s.emite ? ' − ' : ' + ') + fmt(s.E) + ' ' + (s.ap ? '≈' : '=') + ' ' + fmt(NIV[s.f]) + ' eV: ' + b('el nivel ' + s.f) + '.'],
      datos: { tipo: 'llega', i: s.i, f: s.f }, dados: { ni: s.i, Ef: s.E }, pide: { nf: s.f }, ask: 'Elige la correcta'
    };
  }
  // 2 · Qué fotón lleva más (o menos) energía.
  function bCompara() {
    var dos = F.barajar(BAJAN).slice(0, 2), x = dos[0], y = dos[1];
    if (x.E === y.E) return null;
    var mas = Math.random() < 0.5;
    var gana = (x.E > y.E) === mas ? x : y, pierde = gana === x ? y : x;
    var txt = function (s) { return 'de ' + s.i + ' (' + nivE(s.i).replace(NB + 'eV', '') + ') a ' + s.f + ' (' + nivE(s.f).replace(NB + 'eV', '') + ')'; };
    var en = '¿Qué fotón lleva ' + (mas ? 'más' : 'menos') + ' energía: el ' + txt(x) + ' o el ' + txt(y) + '? Las energías van en eV.';
    var op = function (s, E, ap) { return 'El de ' + s.i + ' a ' + s.f + ': ' + eV(E, ap); };
    var suma = function (s) { return r2(Math.abs(NIV[s.i]) + Math.abs(NIV[s.f])); };
    return {
      en: en, ok: op(gana, gana.E, gana.ap), falsas: [
        falsa(op(pierde, pierde.E, pierde.ap), 'Ése lleva ' + eV(pierde.E, pierde.ap) + ' y el otro ' + eV(gana.E, gana.ap) + ': lleva ' + (mas ? 'menos' : 'más') + '.'),
        falsa(op(gana, suma(gana), gana.ap), 'El fotón lleva la diferencia de los niveles, no la suma.'),
        falsa(op(pierde, suma(pierde), pierde.ap), 'El fotón lleva la diferencia de los niveles, no la suma.')
      ],
      pasos: ['De ' + x.i + ' a ' + x.f + ': ' + eV(x.E, x.ap) + '. De ' + y.i + ' a ' + y.f + ': ' + eV(y.E, y.ap) + '. ' + b('El de ' + gana.i + ' a ' + gana.f) + ' lleva ' + (mas ? 'más' : 'menos') + '.'],
      datos: { tipo: 'compara', mas: mas, x: [x.i, x.f], y: [y.i, y.f] },
      dados: { ni: [x.i, y.i], nf: [x.f, y.f] }, pide: { Ef: gana.E }, ask: 'Elige la correcta'
    };
  }
  // 2 · Un salto con la fórmula: niveles 1, 2, 4, 5 y 10, que salen exactos.
  var PARES_FORMULA = [[2, 1], [4, 1], [5, 1], [10, 1], [4, 2], [5, 2], [10, 2], [5, 4], [10, 4], [10, 5]];
  function bConFormula() {
    var p = azar(PARES_FORMULA), alto = p[0], bajo = p[1], baja = Math.random() < 0.5;
    var E = r6(En(alto) - En(bajo));
    var i = baja ? alto : bajo, f = baja ? bajo : alto;
    var formula = 'E<sub>n</sub> = −' + fr('13.6 eV', 'n²');
    var en = 'Con ' + formula + ', ¿qué energía lleva el fotón cuando el electrón del hidrógeno ' + (baja ? 'baja' : 'sube') + ' del nivel ' + i + ' al ' + f + '?';
    var malCuadrado = r6(13.6 / Math.pow(alto - bajo, 2));
    var suma = r6(-En(alto) - En(bajo)), sinCuadrado = r6(13.6 / bajo - 13.6 / alto);
    return {
      en: en, ok: eV(E), falsas: [
        siLimpio(suma, falsa(eV(suma), 'El fotón lleva la diferencia de los niveles; sumaste.')),
        limpio(malCuadrado) && malCuadrado !== E ? falsa(eV(malCuadrado), 'No se restan los niveles antes: se calcula cada energía y luego se restan.') : null,
        falsa(eV(r6(-En(bajo))), 'Ésa es la energía del nivel ' + bajo + ', no la del salto.'),
        siLimpio(sinCuadrado, falsa(eV(sinCuadrado), 'Falta elevar n al cuadrado en cada nivel.'))
      ],
      pasos: ['E<sub>' + alto + '</sub> = ' + fmt(En(alto)) + ' eV y E<sub>' + bajo + '</sub> = ' + fmt(En(bajo)) + ' eV. ' + fmt(En(alto)) + ' − (' + fmt(En(bajo)) + ') = ' + b(eV(E)) + '.'],
      datos: { tipo: 'conFormula', i: i, f: f }, dados: { ni: i, nf: f }, pide: { Ef: E }
    };
  }
  // 3 · Dos pasos: absorbe y sube; luego baja a otro nivel.
  var DOS_PASOS = [];
  SALTOS.forEach(function (sube) {
    if (sube.emite) return;
    SALTOS.forEach(function (bajada) {
      if (!bajada.emite || bajada.i !== sube.f || bajada.f === sube.i) return;
      DOS_PASOS.push([sube, bajada]);
    });
  });
  function bDosPasos() {
    var p = azar(DOS_PASOS), sube = p[0], bajada = p[1];
    var en = azar([
      'El electrón de un hidrógeno, en el nivel ' + sube.i + ' (' + nivE(sube.i) + '), absorbe un fotón de ' + eV(sube.E, sube.ap) + '. Luego baja al nivel ' + bajada.f + ' (' + nivE(bajada.f) + '). ¿Qué fotón emite?',
      'Un hidrógeno con su electrón en el nivel ' + sube.i + ' (' + nivE(sube.i) + ') absorbe ' + eV(sube.E, sube.ap) + '; después su electrón cae al nivel ' + bajada.f + ' (' + nivE(bajada.f) + '). ¿Qué fotón suelta?',
      'En una estrella, un hidrógeno en el nivel ' + sube.i + ' (' + nivE(sube.i) + ') absorbe un fotón de ' + eV(sube.E, sube.ap) + ' y luego su electrón baja al ' + bajada.f + ' (' + nivE(bajada.f) + '). ¿Qué fotón emite?',
      'Un electrón de hidrógeno sube del nivel ' + sube.i + ' (' + nivE(sube.i) + ') con un fotón de ' + eV(sube.E, sube.ap) + ' y después cae al nivel ' + bajada.f + ' (' + nivE(bajada.f) + '). ¿Qué fotón suelta al caer?'
    ]);
    var directo = SALTOS.filter(function (s) { return s.i === sube.i && s.f === bajada.f; })[0] ||
      SALTOS.filter(function (s) { return s.i === bajada.f && s.f === sube.i; })[0];
    var ap = sube.ap || bajada.ap;
    return {
      en: en, ok: hayFotón(bajada), falsas: [
        falsa('Uno de ' + eV(sube.E, sube.ap), 'Ése es el que absorbió; al bajar suelta la diferencia entre el nivel ' + bajada.i + ' y el ' + bajada.f + '.'),
        directo && directo.E !== bajada.E ? falsa('Uno de ' + eV(directo.E, directo.ap), 'Ése sería el salto entre el ' + sube.i + ' y el ' + bajada.f + '; pero antes subió al ' + sube.f + '.') : null,
        falsa('Uno de ' + eV(r2(sube.E + bajada.E), ap), 'Sumaste los dos fotones: el que suelta es sólo el de la bajada.'),
        siLimpio(r2(Math.abs(NIV[bajada.f])), falsa('Uno de ' + eV(Math.abs(NIV[bajada.f]), APROX[bajada.f]), 'Ésa es la energía del nivel ' + bajada.f + ', no la del salto.'))
      ],
      pasos: [fmt(NIV[sube.i]) + ' + ' + fmt(sube.E) + ' ' + (sube.ap ? '≈' : '=') + ' ' + fmt(NIV[sube.f]) + ' eV: sube al nivel ' + sube.f + '. Baja al ' + bajada.f + ': ' + resta(bajada.i, bajada.f, bajada.ap).replace(/ (≈|=) (.*)$/, ' $1 ' + b('$2')) + '.'],
      datos: { tipo: 'dosPasos', s: sube.i, m: sube.f, k: bajada.f },
      dados: { ni: [sube.i, bajada.i], Ef: sube.E, nf: [sube.f, bajada.f] }, pide: { Ef: bajada.E }
    };
  }
  // 3 · ¿Absorbe el fotón? Sólo si trae justo la diferencia con otro nivel. Los fotones son los de la tabla y
  // siempre traen menos de lo que el electrón necesita para quedar libre.
  var ENERGIAS = []; BAJAN.forEach(function (s) { if (ENERGIAS.indexOf(s.E) < 0) ENERGIAS.push(s.E); });
  var ABSORBE = [];
  [1, 2, 3, 4, 5].forEach(function (s) {
    ENERGIAS.forEach(function (X) {
      if (X >= Math.abs(NIV[s]) - 0.05) return;
      var sube = SALTOS.filter(function (j) { return !j.emite && j.i === s && j.E === X; })[0];
      if (sube) { ABSORBE.push({ s: s, X: X, m: sube.f, ap: sube.ap }); return; }
      // Que de verdad no haya ningún nivel a esa distancia (con los valores exactos, hasta n = 60).
      var llega = En(s) + X, cerca = false;
      for (var n = 1; n <= 60; n++) if (Math.abs(En(n) - llega) < 0.02) cerca = true;
      if (!cerca) ABSORBE.push({ s: s, X: X, m: null, ap: BAJAN.some(function (j) { return j.E === X && j.ap; }) });
    });
  });
  function bAbsorbe() {
    var c = azar(ABSORBE), s = c.s, X = c.X;
    var en = azar([
      'Un hidrógeno tiene su electrón en el nivel ' + s + ' (' + nivE(s) + '). Le llega un fotón de ' + eV(X, c.ap) + '. ¿Lo absorbe?',
      'A un hidrógeno con el electrón en el nivel ' + s + ' (' + nivE(s) + ') le llega un fotón de ' + eV(X, c.ap) + '. ¿Qué pasa?',
      'El electrón de un hidrógeno está en el nivel ' + s + ', con ' + nivE(s) + ', y recibe un fotón de ' + eV(X, c.ap) + '. ¿Lo absorbe?',
      'Un fotón de ' + eV(X, c.ap) + ' llega a un hidrógeno con su electrón en el nivel ' + s + ' (' + nivE(s) + '). ¿Lo absorbe?'
    ]);
    var llega = r2(NIV[s] + X);
    if (c.m) {
      var vecino = c.m < 6 ? c.m + 1 : c.m - 1;
      return {
        en: en, ok: 'Sí: sube al nivel ' + c.m, falsas: [
          falsa('No: no hay nivel a esa distancia', fmt(NIV[s]) + ' + ' + fmt(X) + ' ' + (c.ap ? '≈' : '=') + ' ' + fmt(NIV[c.m]) + ' eV: es justo el nivel ' + c.m + '.'),
          vecino !== s ? falsa('Sí: sube al nivel ' + vecino, 'Llega a ' + fmt(NIV[c.m]) + ' eV: el nivel ' + c.m + '.') : null,
          falsa('No: al absorber, el electrón baja', 'Al absorber, el electrón gana energía: sube.'),
          falsa('Sí: queda libre', 'Para quedar libre necesita ' + eV(Math.abs(NIV[s]), APROX[s]) + '; este fotón trae menos.')
        ],
        pasos: [fmt(NIV[s]) + ' + ' + fmt(X) + ' ' + (c.ap ? '≈' : '=') + ' ' + fmt(NIV[c.m]) + ' eV, la del nivel ' + c.m + ': ' + b('lo absorbe y sube') + '.'],
        datos: { tipo: 'absorbe', s: s, X: X, m: c.m }, dados: { ni: s, Ef: X }, pide: { nf: c.m }, ask: 'Elige la correcta'
      };
    }
    var junto = [1, 2, 3, 4, 5, 6].filter(function (n) { return NIV[n] > NIV[s]; }).sort(function (x, y) { return Math.abs(NIV[x] - llega) - Math.abs(NIV[y] - llega); })[0];
    return {
      en: en, ok: 'No: no hay nivel a esa distancia', falsas: [
        falsa('Sí: absorbe cualquier fotón', 'Sólo absorbe los que traen justo la diferencia entre dos niveles.'),
        junto ? falsa('Sí: sube al nivel ' + junto, fmt(NIV[s]) + ' + ' + fmt(X) + ' ≈ ' + fmt(llega) + ' eV, y el nivel ' + junto + ' está en ' + fmt(NIV[junto]) + ' eV: no le atina.') : null,
        falsa('Sí: queda libre', 'Para quedar libre necesita ' + eV(Math.abs(NIV[s]), APROX[s]) + '; este fotón trae menos.'),
        falsa('No: los fotones sólo se emiten', 'También se absorben, si traen justo la diferencia.')
      ],
      pasos: [fmt(NIV[s]) + ' + ' + fmt(X) + ' ≈ ' + fmt(llega) + ' eV: ningún nivel tiene esa energía. ' + b('No lo absorbe') + '.'],
      datos: { tipo: 'absorbe', s: s, X: X, m: null }, dados: { ni: s, Ef: X }, pide: { nf: 0 }, ask: 'Elige la correcta'
    };
  }
  // 3 · Cuánto le falta para quedar libre, después de absorber.
  function bLibreDespues() {
    var s = azar(SALTOS.filter(function (j) { return !j.emite; }));
    var en = azar(['El electrón de un hidrógeno, en el nivel ' + s.i + ' (' + nivE(s.i) + '), absorbe un fotón de ' + eV(s.E, s.ap) + '. ¿Cuánta energía más necesita para quedar libre?',
      'Un hidrógeno en el nivel ' + s.i + ' (' + nivE(s.i) + ') absorbe ' + eV(s.E, s.ap) + '. ¿Cuánto le falta, como mínimo, para ionizarse?',
      'Tras absorber un fotón de ' + eV(s.E, s.ap) + ', el electrón de un hidrógeno que estaba en el nivel ' + s.i + ' (' + nivE(s.i) + ') sube. ¿Cuánto le falta para quedar libre?']);
    var falta = Math.abs(NIV[s.f]), ap = !!APROX[s.f];
    return {
      en: en, ok: eV(falta, ap), falsas: [
        falsa(eV(Math.abs(NIV[s.i]), APROX[s.i]), 'Ésa le faltaba antes, en el nivel ' + s.i + '. Ya subió al ' + s.f + '.'),
        falsa(eV(s.E, s.ap), 'Ése es el fotón que absorbió.'),
        falsa(eV(r2(Math.abs(NIV[s.i]) + s.E), ap), 'Al absorber, le falta menos, no más: se resta.'),
        falsa(eV(13.6), '13.6 eV son desde el nivel 1.')
      ],
      pasos: [fmt(NIV[s.i]) + ' + ' + fmt(s.E) + ' ' + (s.ap ? '≈' : '=') + ' ' + fmt(NIV[s.f]) + ' eV: está en el nivel ' + s.f + '. Para llegar a 0 le faltan ' + b(eV(falta, ap)) + '.'],
      datos: { tipo: 'libreDespues', i: s.i, f: s.f }, dados: { ni: s.i, Ef: s.E }, pide: { Eion: falta }
    };
  }
  function genBohr(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([bSalto, bSalto, bSalto, bFoton, bFoton, bLuz, bLuz, bLibre, bFormula], 'Bohr', 1);
    if (nivel === 2) return intenta([bLlega, bLlega, bCompara, bCompara, bCompara, bConFormula], 'Bohr', 2);
    return intenta([bDosPasos, bDosPasos, bAbsorbe, bAbsorbe, bLibreDespues], 'Bohr', 3);
  }

  /* ==================================================================
     ar-decae · alfa, beta y gamma
     ================================================================== */
  function nucDe(Z, A) { return nuc(A, Z); }
  // Los núcleos falsos de cada radiación, con su error: { z, a, h, err }.
  function falsosHija(Z, a, tipo) {
    var lista = [];
    var pon = function (z, aa, err) { if (EL[z] && z > 0 && aa > 0) lista.push({ z: z, a: aa, h: nucDe(z, aa), err: err }); };
    if (tipo === 'alfa') {
      pon(Z - 2, a - 2, 'La alfa se lleva 2 protones y 2 neutrones: A baja 4.');
      pon(Z - 4, a - 4, 'La alfa sólo lleva 2 protones: Z baja 2.');
      pon(Z + 2, a + 4, 'La alfa sale del núcleo: Z y A bajan, no suben.');
      pon(Z - 2, a, 'A también baja: la alfa se lleva 4 de masa.');
      pon(Z, a - 4, 'Z también baja: la alfa lleva 2 protones.');
      pon(Z + 1, a, 'Eso hace una beta. La alfa le quita 2 a Z y 4 a A.');
    } else if (tipo === 'beta') {
      pon(Z - 1, a, 'Un neutrón se vuelve protón: Z sube, no baja.');
      pon(Z + 1, a - 1, 'A no cambia: el neutrón que se volvió protón sigue en el núcleo.');
      pon(Z, a, 'Eso pasa con la gamma; la beta le suma 1 a Z.');
      pon(Z - 2, a - 4, 'Eso hace una alfa. La beta le suma 1 a Z y deja A igual.');
      pon(Z + 2, a, 'La beta le suma 1 a Z, no 2.');
    } else {
      pon(Z + 1, a, 'Eso hace una beta. La gamma es una onda: no cambia ni Z ni A.');
      pon(Z - 2, a - 4, 'Eso hace una alfa. La gamma no cambia ni Z ni A.');
      pon(Z - 1, a, 'La gamma no cambia Z: el núcleo sigue siendo el mismo elemento.');
    }
    return lista;
  }
  function decAzar(sinGamma) { return azar(DEC.filter(function (d) { return !sinGamma || d[2] !== 'gamma'; })); }
  function datosDec(d) {
    var h = hija(d[0], d[1], d[2]);
    return { nuc: etiqueta(d[0], d[1]), hija: etiqueta(h[0], h[1]) };
  }
  function suelta(t) { return t === 'gamma' ? 'un rayo gamma (γ)' : 'una partícula ' + GRIEGA[t]; }
  function cambioZ(t, Z) {
    if (t === 'alfa') return 'La alfa se lleva 2 protones: Z = ' + Z + ' − 2 = ' + b(String(Z - 2)) + '.';
    if (t === 'beta') return 'Un neutrón se vuelve protón: Z = ' + Z + ' + 1 = ' + b(String(Z + 1)) + '.';
    return 'La gamma no cambia Z: sigue en ' + b(String(Z)) + '.';
  }
  function cambioA(t, a) {
    if (t === 'alfa') return 'La alfa se lleva 4 de masa: A = ' + a + ' − 4 = ' + b(String(a - 4)) + '.';
    if (t === 'beta') return 'Con la beta, A no cambia: sigue en ' + b(String(a)) + '.';
    return 'La gamma no cambia A: sigue en ' + b(String(a)) + '.';
  }
  function cambio(tipo, Z, a) {
    if (tipo === 'alfa') return 'Alfa: Z = ' + Z + ' − 2 = ' + (Z - 2) + ' y A = ' + a + ' − 4 = ' + (a - 4) + '.';
    if (tipo === 'beta') return 'Beta: Z = ' + Z + ' + 1 = ' + (Z + 1) + ' y A sigue en ' + a + '.';
    return 'Gamma: no cambian ni Z ni A.';
  }
  // 1 · Qué núcleo queda.
  function dQueda() {
    var d = decAzar(), Z = d[0], A = d[1], a = masa(A), t = d[2], h = hija(Z, A, t), x = datosDec(d);
    var en = azar(['El ' + nombre(Z, A) + ' (Z = ' + Z + ') suelta ' + suelta(t) + '. ¿Qué núcleo queda?',
      'El núcleo ' + nuc(A, Z) + ' emite ' + suelta(t) + '. ¿En qué se convierte?']);
    return {
      en: en, ok: nucDe(h[0], h[1]), falsas: falsosHija(Z, a, t),
      pasos: [cambio(t, Z, a) + ' Z = ' + h[0] + ' es el ' + EL[h[0]][1] + ': ' + b(nucDe(h[0], h[1])) + '.'],
      datos: { tipo: 'queda', Z: Z, A: a, dec: t }, dados: { nuc: x.nuc, dec: t }, pide: { hija: x.hija, Zf: h[0], Af: h[1] }, ask: 'Elige la correcta'
    };
  }
  // 1 · Los protones o el número de masa del que queda.
  function dNumero() {
    var d = decAzar(), Z = d[0], A = d[1], a = masa(A), t = d[2], h = hija(Z, A, t), x = datosDec(d);
    var pideZ = Math.random() < 0.5;
    var en = 'El ' + nombre(Z, A) + ' (Z = ' + Z + ') suelta ' + suelta(t) + '. ' +
      (pideZ ? '¿Cuántos protones tiene el núcleo que queda?' : '¿Cuál es el número de masa del núcleo que queda?');
    var falsas;
    if (pideZ) falsas = t === 'alfa' ? [falsa(String(Z - 4), 'La alfa lleva 2 protones, no 4.'), falsa(String(Z + 2), 'La alfa sale: Z baja.'), falsa(String(Z), 'La alfa sí cambia Z: se lleva 2 protones.'), falsa(String(Z + 1), 'Eso hace una beta.')]
      : t === 'beta' ? [falsa(String(Z - 1), 'Un neutrón se vuelve protón: Z sube.'), falsa(String(Z), 'Eso pasa con la gamma; la beta suma 1 a Z.'), falsa(String(Z - 2), 'Eso hace una alfa.'), falsa(String(Z + 2), 'La beta le suma 1, no 2.')]
      : [falsa(String(Z + 1), 'Eso hace una beta; la gamma no cambia Z.'), falsa(String(Z - 2), 'Eso hace una alfa.'), falsa(String(Z - 1), 'La gamma no cambia Z.')];
    else falsas = t === 'alfa' ? [falsa(String(a - 2), 'La alfa se lleva 4 de masa: 2 protones y 2 neutrones.'), falsa(String(a), 'La alfa sí cambia A: se lleva 4.'), falsa(String(a + 4), 'La alfa sale: A baja.'), falsa(String(a - 1), 'La alfa se lleva 4 de masa, no 1.')]
      : t === 'beta' ? [falsa(String(a - 1), 'A no cambia: el neutrón que se vuelve protón sigue en el núcleo.'), falsa(String(a + 1), 'A no cambia con la beta.'), falsa(String(a - 4), 'Eso hace una alfa.')]
      : [falsa(String(a - 4), 'Eso hace una alfa; la gamma no cambia A.'), falsa(String(a - 1), 'La gamma no cambia A.'), falsa(String(a + 1), 'La gamma no cambia A.')];
    return {
      en: en, ok: String(pideZ ? h[0] : h[1]), falsas: falsas,
      pasos: [pideZ ? cambioZ(t, Z) : cambioA(t, a)],
      datos: { tipo: pideZ ? 'Zf' : 'Af', Z: Z, A: a, dec: t }, dados: { nuc: x.nuc, dec: t }, pide: pideZ ? { Zf: h[0] } : { Af: h[1] }
    };
  }
  // 1 · Qué radiación soltó.
  function dCual() {
    var d = decAzar(), Z = d[0], A = d[1], a = masa(A), t = d[2], h = hija(Z, A, t), x = datosDec(d);
    var en = azar(['El ' + nombre(Z, A) + ' (Z = ' + Z + ') se transforma en ' + nombre(h[0], h[1]) + ' (Z = ' + h[0] + '). ¿Qué radiación soltó?',
      'El núcleo ' + nuc(A, Z) + ' se vuelve ' + nuc(h[1], h[0]) + '. ¿Qué soltó?']);
    var OP = { alfa: 'Una alfa (α)', beta: 'Una beta (β)', gamma: 'Un rayo gamma (γ)' };
    var POR = {
      alfa: 'La alfa le quita 2 a Z y 4 a A.', beta: 'La beta le suma 1 a Z y deja A igual.', gamma: 'La gamma no cambia ni Z ni A.'
    };
    var aqui = t === 'gamma' ? 'Aquí Z y A no cambiaron.' : 'Aquí Z pasó de ' + Z + ' a ' + h[0] + ' y A, de ' + a + ' a ' + h[1] + '.';
    var falsas = ['alfa', 'beta', 'gamma'].filter(function (k) { return k !== t; }).map(function (k) {
      return falsa(OP[k], POR[k] + ' ' + aqui);
    });
    falsas.push(falsa('Un neutrón', 'Si saliera un neutrón, Z seguiría en ' + Z + ' y A bajaría a ' + (a - 1) + '.'));
    return {
      en: en, ok: OP[t], falsas: falsas,
      pasos: [(t === 'gamma' ? 'Z y A siguen iguales: el núcleo sólo soltó energía.' : 'Z: de ' + Z + ' a ' + h[0] + '; A: de ' + a + ' a ' + h[1] + '. ' + POR[t]) + ' ' + b(OP[t]) + '.'],
      datos: { tipo: 'cual', Z: Z, A: a, dec: t }, dados: { nuc: x.nuc, hija: x.hija }, pide: { dec: t }, ask: 'Elige la correcta'
    };
  }
  // 2 · Los neutrones del que queda.
  function dNeutrones() {
    var d = decAzar(true), Z = d[0], A = d[1], a = masa(A), t = d[2], h = hija(Z, A, t), x = datosDec(d);
    var Nf = h[1] - h[0], N = a - Z;
    var en = azar(['El ' + nombre(Z, A) + ' (Z = ' + Z + ') suelta una partícula ' + GRIEGA[t] + '. ¿Cuántos neutrones tiene el núcleo que queda?',
      'Al soltar una ' + t + ', el ' + nuc(A, Z) + ' se transforma. ¿Cuántos neutrones le quedan?']);
    return {
      en: en, ok: String(Nf), falsas: [
        falsa(String(N), 'Ésos tenía antes: ' + a + ' − ' + Z + '. ' + (t === 'alfa' ? 'La alfa se lleva 2.' : 'En la beta, un neutrón se vuelve protón.')),
        t === 'alfa' ? falsa(String(N - 4), 'La alfa lleva 2 neutrones, no 4.') : falsa(String(N + 1), 'Un neutrón se vuelve protón: los neutrones bajan.'),
        falsa(String(h[1]), 'Ése es A del que queda; los neutrones son A − Z.'),
        falsa(String(h[1] - Z), 'Usaste el Z de antes: el que queda tiene Z = ' + h[0] + '.')
      ],
      pasos: [cambio(t, Z, a) + ' Neutrones: ' + h[1] + ' − ' + h[0] + ' = ' + b(String(Nf)) + '.'],
      datos: { tipo: 'Nf', Z: Z, A: a, dec: t }, dados: { nuc: x.nuc, dec: t }, pide: { Nf: Nf }
    };
  }
  // 2 · La ecuación del decaimiento.
  var ELECTRON = '<span class="ar-nuclido"><span class="ar-nuclido__az"><span>0</span><span>' + MENOS + '1</span></span>e</span>';
  function dEcuacion() {
    var d = decAzar(true), Z = d[0], A = d[1], a = masa(A), t = d[2], h = hija(Z, A, t);
    var part = t === 'alfa' ? nuc(4, 2) : ELECTRON;
    var ec = function (z, aa) { return nuc(A, Z) + ' → ' + nucDe(z, aa) + ' + ' + part; };
    var falsas = falsosHija(Z, a, t).map(function (f) { return falsa(ec(f.z, f.a), f.err); });
    return {
      en: 'El ' + nombre(Z, A) + ' (Z = ' + Z + ') suelta una partícula ' + GRIEGA[t] + '. ¿Cuál es su ecuación?', ok: ec(h[0], h[1]), falsas: falsas,
      pasos: [(t === 'alfa' ? 'La alfa es un núcleo de helio, ' + nuc(4, 2) + '. ' : 'La beta es un electrón, de carga −1. ') + 'Arriba y abajo cuadran: ' + a + ' = ' + h[1] + ' + ' + (t === 'alfa' ? 4 : 0) + ' y ' + Z + ' = ' + h[0] + ' + ' + (t === 'alfa' ? '2' : '(−1)') + '. Queda ' + b(nucDe(h[0], h[1])) + '.'],
      datos: { tipo: 'ecuacion', Z: Z, A: a, dec: t }, dados: { nuc: etiqueta(Z, A), dec: t }, pide: { hija: etiqueta(h[0], h[1]) }, ask: 'Elige la correcta'
    };
  }
  // 2 · De qué núcleo venía.
  function dVenia() {
    var d = decAzar(true), Z = d[0], A = d[1], a = masa(A), t = d[2], h = hija(Z, A, t), x = datosDec(d);
    var en = azar(['Un núcleo suelta una partícula ' + GRIEGA[t] + ' y queda ' + nombre(h[0], h[1]) + ' (Z = ' + h[0] + '). ¿Qué núcleo era?',
      'Tras emitir una ' + t + ', queda ' + nuc(h[1], h[0]) + '. ¿De qué núcleo salió?']);
    var falsas = [];
    var pon = function (z, aa, err) { if (EL[z]) falsas.push(falsa(nucDe(z, aa), err)); };
    if (t === 'alfa') {
      pon(h[0] - 2, h[1] - 4, 'Al revés: el de antes tenía más. La alfa se llevó 2 protones y 4 de masa.');
      pon(h[0] + 2, h[1], 'El de antes también tenía 4 más de masa.');
      pon(h[0], h[1] + 4, 'El de antes también tenía 2 protones más.');
      pon(h[0] + 4, h[1] + 4, 'La alfa lleva 2 protones, no 4.');
    } else {
      pon(h[0] + 1, h[1], 'Al revés: con la beta Z sube, así que el de antes tenía uno menos.');
      pon(h[0] - 1, h[1] - 1, 'Con la beta, A no cambia.');
      pon(h[0] + 2, h[1] + 4, 'Ése vendría de soltar una alfa, no una beta.');
      pon(h[0], h[1], 'Ése es el que queda.');
    }
    return {
      en: en, ok: nucDe(Z, a), falsas: falsas,
      pasos: [(t === 'alfa' ? 'Antes tenía 2 protones y 4 de masa más: Z = ' + h[0] + ' + 2 = ' + Z + ' y A = ' + h[1] + ' + 4 = ' + a : 'Antes tenía un protón menos: Z = ' + h[0] + ' − 1 = ' + Z + ', y el mismo A = ' + a) + '. ' + b(nucDe(Z, a)) + ', ' + EL[Z][1] + '.'],
      datos: { tipo: 'venia', Z: Z, A: a, dec: t }, dados: { hija: x.hija, dec: t }, pide: { nuc: x.nuc }, ask: 'Elige la correcta'
    };
  }
  // 2 · Protones y neutrones, antes y después.
  function dAntesDespues() {
    var d = decAzar(true), Z = d[0], A = d[1], a = masa(A), t = d[2], h = hija(Z, A, t), x = datosDec(d);
    var N = a - Z, Nf = h[1] - h[0];
    var txt = function (p, n) { return p + ' p y ' + n + ' n'; };
    var en = azar(['El ' + nombre(Z, A) + ' (Z = ' + Z + ') suelta una ' + t + '. ¿Cuántos protones (p) y neutrones (n) tiene después?',
      'Tras soltar una ' + t + ', ¿cuántos protones (p) y neutrones (n) le quedan al ' + nuc(A, Z) + '?']);
    return {
      en: en, ok: txt(h[0], Nf), falsas: [
        falsa(txt(Z, N), 'Ésos tenía antes. ' + cambio(t, Z, a)),
        falsa(txt(Nf, h[0]), 'Al revés: los protones son Z = ' + h[0] + '.'),
        t === 'alfa' ? falsa(txt(h[0], N - 4), 'La alfa lleva 2 neutrones, no 4.') : falsa(txt(h[0], N), 'En la beta, un neutrón se vuelve protón: hay uno menos.'),
        t === 'alfa' ? falsa(txt(Z - 4, N), 'La alfa lleva 2 protones y 2 neutrones.') : falsa(txt(Z - 1, N + 1), 'Al revés: un neutrón se vuelve protón.')
      ],
      pasos: ['Antes: ' + Z + ' protones y ' + a + ' − ' + Z + ' = ' + N + ' neutrones. ' + cambio(t, Z, a) + ' Después: ' + b(txt(h[0], Nf)) + '.'],
      datos: { tipo: 'antesDespues', Z: Z, A: a, dec: t }, dados: { nuc: x.nuc, dec: t }, pide: { Zf: h[0], Nf: Nf }
    };
  }
  // 3 · Dos o tres decaimientos seguidos de una serie natural.
  function tipoEn(s, k) { var p = s.nucs[k], q = s.nucs[k + 1]; return q[1] === p[1] - 4 ? 'alfa' : 'beta'; }
  function dCadena() {
    var s = azar(SERIES), largo = azar([2, 2, 3]), k0 = Math.floor(Math.random() * (s.nucs.length - largo));
    var p = s.nucs[k0], q = s.nucs[k0 + largo], tipos = [];
    for (var k = k0; k < k0 + largo; k++) tipos.push(tipoEn(s, k));
    var lista = tipos.map(function (t) { return 'una ' + t; });
    var dice = lista.length === 2 ? lista[0] + ' y luego ' + lista[1] : lista[0] + ', luego ' + lista[1] + ' y luego ' + lista[2];
    var en = azar(['El ' + nombre(p[0], p[1]) + ' (Z = ' + p[0] + ') suelta ' + dice + '. ¿Qué núcleo queda al final?',
      'En la serie ' + s.nombre + ', el ' + nuc(p[1], p[0]) + ' suelta ' + dice + '. ¿Qué núcleo queda?']);
    var na = tipos.filter(function (t) { return t === 'alfa'; }).length, nb = largo - na;
    var falsas = [];
    var pon = function (z, aa, err) { if (EL[z] && !(z === q[0] && aa === q[1])) falsas.push(falsa(nucDe(z, aa), err)); };
    pon(p[0] - 2 * na - nb, q[1], 'La beta le suma 1 a Z, no se lo resta.');
    pon(q[0], p[1] - 4 * na - 4 * nb, 'La beta no cambia A: sólo las alfas le quitan 4.');
    pon(p[0] - 2 * na, q[1], 'Faltan las betas: cada una le suma 1 a Z.');
    var u = s.nucs[k0 + largo - 1]; pon(u[0], u[1], 'Ése queda antes de la última; falta ' + lista[lista.length - 1] + '.');
    pon(q[0] - 2, q[1] - 4, 'Contaste una alfa de más: ' + (na === 1 ? 'hay una sola.' : 'son ' + na + '.'));
    pon(q[0] - 1, q[1], 'La beta le suma 1 a Z: revisa las cuentas de Z.');
    var pasos = [];
    for (var j = k0; j < k0 + largo; j++) pasos.push(nucDe(s.nucs[j][0], s.nucs[j][1]) + ' → ' + nucDe(s.nucs[j + 1][0], s.nucs[j + 1][1]));
    return {
      en: en, ok: nucDe(q[0], q[1]), falsas: falsas,
      pasos: [pasos.join('; ') + '. Queda ' + b(nucDe(q[0], q[1])) + ', ' + nombre(q[0], q[1]) + '.'],
      datos: { tipo: 'cadena', serie: s.nombre, desde: k0, largo: largo }, dados: { nuc: etiqueta(p[0], p[1]), dec: tipos }, pide: { hija: etiqueta(q[0], q[1]) }, ask: 'Elige la correcta'
    };
  }
  // 3 · Cuántas alfas y cuántas betas hay de un núcleo de una serie a otro (dos pasos o más).
  function dCuantas() {
    var s = azar(SERIES), L = s.nucs.length;
    var k0 = Math.floor(Math.random() * (L - 2)), k1 = k0 + 2 + Math.floor(Math.random() * (L - k0 - 2));
    var p = s.nucs[k0], q = s.nucs[k1];
    var dA = p[1] - q[1], dZ = p[0] - q[0];
    var na = dA / 4, nb = 2 * na - dZ;
    if (na < 1) return null;
    var zBajo = dZ > 0 ? 'Z bajó ' + dZ : dZ === 0 ? 'Z quedó igual' : 'Z subió ' + -dZ;
    var txt = function (x, y) { return x + (x === 1 ? ' alfa' : ' alfas') + ' y ' + y + (y === 1 ? ' beta' : ' betas'); };
    var en = azar(['En la serie ' + s.nombre + ', el ' + nombre(p[0], p[1]) + ' (Z = ' + p[0] + ') llega al ' + nombre(q[0], q[1]) + ' (Z = ' + q[0] + '). ¿Cuántas alfas y betas suelta?',
      '¿Cuántas alfas y cuántas betas hay del ' + nuc(p[1], p[0]) + ' al ' + nuc(q[1], q[0]) + ', en la serie ' + s.nombre + '?']);
    var falsas = [
      nb !== na ? falsa(txt(nb, na), 'Al revés: las alfas salen de A, que baja ' + dA + ' = 4 × ' + na + '.') : null,
      falsa(txt(na, 0), 'Con ' + na + (na === 1 ? ' alfa' : ' alfas') + ', Z bajaría ' + 2 * na + ', y ' + zBajo + ': faltan betas.'),
      dA / 2 !== na ? falsa(txt(dA / 2, nb), 'Cada alfa se lleva 4 de masa, no 2.') : null,
      falsa(txt(na, na + nb), 'Las alfas bajan Z ' + 2 * na + ' y ' + zBajo + ': son ' + nb + (nb === 1 ? ' beta.' : ' betas.')),
      falsa(txt(na + 1, nb), 'A bajó ' + dA + ' = 4 × ' + na + ': son ' + na + (na === 1 ? ' alfa.' : ' alfas.')),
      nb > 0 ? falsa(txt(na, nb - 1), 'Esas alfas bajan Z ' + 2 * na + ' y ' + zBajo + ': hay ' + nb + (nb === 1 ? ' beta.' : ' betas.')) : null
    ];
    return {
      en: en, ok: txt(na, nb), falsas: falsas,
      pasos: ['A baja ' + p[1] + ' − ' + q[1] + ' = ' + dA + ': ' + na + (na === 1 ? ' alfa' : ' alfas') + '. Bajan Z ' + 2 * na + ', y ' + zBajo + ': ' + nb + (nb === 1 ? ' beta' : ' betas') + '. ' + b(txt(na, nb)) + '.'],
      datos: { tipo: 'cuantas', p: p, q: q }, dados: { nuc: etiqueta(p[0], p[1]), hija: etiqueta(q[0], q[1]) }, pide: { na: na, nb: nb }, ask: 'Elige la correcta'
    };
  }
  function genDecae(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([dQueda, dQueda, dNumero, dNumero, dCual], 'Radiactividad', 1);
    if (nivel === 2) return intenta([dNeutrones, dEcuacion, dVenia, dAntesDespues], 'Radiactividad', 2);
    return intenta([dCadena, dCadena, dCuantas, dCuantas], 'Radiactividad', 3);
  }

  /* ==================================================================
     ar-vida · la vida media
     ================================================================== */
  // [Z, A, vida media, unidad (d días, h horas, a años), cómo se dice la unidad]. Redondeadas como en los libros.
  var VIDAS = [
    [53, 131, 8, 'd'], [43, '99m', 6, 'h'], [84, 210, 138, 'd'], [6, 14, 5730, 'a'], [88, 226, 1600, 'a'],
    [95, 241, 432, 'a'], [90, 234, 24, 'd'], [55, 137, 30, 'a'], [38, 90, 29, 'a'], [27, 60, 5.3, 'a'],
    [1, 3, 12.3, 'a'], [86, 222, 3.8, 'd']
  ];
  var UNIDAD = { d: ['día', 'días'], h: ['hora', 'horas'], a: ['año', 'años'] };
  function dur(x, u) { return fmt(x) + NB + UNIDAD[u][x === 1 ? 0 : 1]; }
  var MASAS = [16, 24, 32, 40, 48, 60, 64, 72, 80, 96, 100, 120, 128, 140, 160, 180, 192, 200, 240, 256, 300, 320, 400, 480, 500, 640, 800];
  // Lo que queda tras n vidas medias, con a lo más un decimal.
  function queda(m0, n) { return r6(m0 / Math.pow(2, n)); }
  function unDecimal(x) { return Math.abs(x * 10 - Math.round(x * 10)) < 1e-9; }
  // El tecnecio-99m sólo sale cuando no hay gramos: en un estudio se usan cantidades diminutas.
  function vAzar(nmin, nmax, conTc) {
    var v = azar(VIDAS.filter(function (x) { return conTc || x[1] !== '99m'; })), n = nmin + Math.floor(Math.random() * (nmax - nmin + 1)), m0 = azar(MASAS);
    if (!unDecimal(queda(m0, n))) return null;
    var T = v[2], u = v[3], t = r6(n * T);
    return { Z: v[0], A: v[1], T: T, u: u, n: n, m0: m0, m: queda(m0, n), t: t, nom: nombre(v[0], v[1]), et: etiqueta(v[0], v[1]) };
  }
  function cadenaMitades(m0, n) { var s = [g(m0)]; for (var k = 1; k <= n; k++) s.push(fmt(queda(m0, k))); return s.join(' → ') + NB + 'g'; }
  function dadosVida(c, extra) {
    return Object.assign({ nuc: c.et, T: valor(c.T) + c.u, t: valor(c.t) + c.u, m0: valor(c.m0) + 'g', nv: c.n }, extra || {});
  }
  function fraccion(n) { return n === 0 ? '1' : fr(1, String(Math.pow(2, n))); }
  // 1 · Cuánto queda.
  function vQueda() {
    var c = vAzar(1, 4); if (!c) return null;
    var en = azar(['Una muestra de ' + g(c.m0) + ' de ' + c.nom + ', con una vida media de ' + dur(c.T, c.u) + '. ¿Cuánto queda de ' + c.nom + ' tras ' + dur(c.t, c.u) + '?',
      'El ' + c.nom + ' tiene una vida media de ' + dur(c.T, c.u) + '. De una muestra de ' + g(c.m0) + ', ¿cuánto queda en ' + dur(c.t, c.u) + '?']);
    return {
      en: en, ok: g(c.m), falsas: [
        c.n >= 2 ? falsa(g(queda(c.m0, c.n - 1)), 'Ahí queda tras ' + (c.n - 1) + (c.n - 1 === 1 ? ' vida media' : ' vidas medias') + '; en ' + dur(c.t, c.u) + ' caben ' + c.n + '.') : null,
        unDecimal(queda(c.m0, c.n + 1)) ? falsa(g(queda(c.m0, c.n + 1)), 'Contaste una mitad de más: en ' + dur(c.t, c.u) + ' caben ' + c.n + '.') : null,
        c.n >= 2 ? falsa(g(0), 'No se acaba: cada vida media se va la mitad de lo que queda, no la mitad de lo que había.') : null,
        falsa(g(c.m0 - c.m), 'Eso es lo que se desintegró; te piden lo que queda.'),
        entero(c.m0 / (2 * c.n)) && c.n >= 3 ? falsa(g(c.m0 / (2 * c.n)), 'No se divide entre 2 × ' + c.n + ': se parte a la mitad ' + c.n + ' veces.') : null
      ],
      pasos: [fmt(c.t) + ' ÷ ' + fmt(c.T) + ' = ' + c.n + (c.n === 1 ? ' vida media' : ' vidas medias') + ': ' + cadenaMitades(c.m0, c.n) + '. Quedan ' + b(g(c.m)) + '.'],
      datos: { tipo: 'queda', m0: c.m0, n: c.n, T: c.T, t: c.t }, dados: dadosVida(c), pide: { m: valor(c.m) + 'g' }
    };
  }
  // 1 · Cuántas vidas medias pasaron.
  function vCuantas() {
    var c = vAzar(2, 5); if (!c) return null;
    var en = azar(['De ' + g(c.m0) + ' de ' + c.nom + ' quedan ' + g(c.m) + '. ¿Cuántas vidas medias pasaron?',
      'Una muestra de ' + c.nom + ' tenía ' + g(c.m0) + ' y ahora tiene ' + g(c.m) + '. ¿Cuántas vidas medias han pasado?']);
    var razon = Math.pow(2, c.n);
    return {
      en: en, ok: String(c.n), falsas: [
        falsa(String(razon), fmt(c.m0) + ' ÷ ' + fmt(c.m) + ' = ' + razon + ' es cuántas veces más chica; ' + razon + ' = 2 × … × 2, ' + c.n + ' mitades.'),
        falsa(String(c.n + 1), 'Contaste los números, ' + cadenaMitades(c.m0, c.n) + '; las vidas medias son las flechas: ' + c.n + '.'),
        falsa(String(c.n - 1), 'Cuenta las flechas: ' + cadenaMitades(c.m0, c.n) + ' son ' + c.n + ' mitades.'),
        razon / 2 !== c.n && razon / 2 !== c.n + 1 ? falsa(String(razon / 2), 'Cuenta las mitades, una por una: ' + cadenaMitades(c.m0, c.n) + '.') : null
      ],
      pasos: [cadenaMitades(c.m0, c.n) + ': ' + b(c.n + ' vidas medias') + '.'],
      datos: { tipo: 'cuantas', m0: c.m0, m: c.m }, dados: { nuc: c.et, m0: valor(c.m0) + 'g', m: valor(c.m) + 'g' }, pide: { nv: c.n }
    };
  }
  // 1 · Cuánto tiempo pasó.
  function vTiempo() {
    var c = vAzar(2, 4); if (!c) return null;
    var en = azar(['El ' + c.nom + ' tiene una vida media de ' + dur(c.T, c.u) + '. ¿Cuánto tarda una muestra de ' + g(c.m0) + ' en quedar en ' + g(c.m) + '?',
      'De ' + g(c.m0) + ' de ' + c.nom + ' (vida media de ' + dur(c.T, c.u) + ') quedan ' + g(c.m) + '. ¿Cuánto tiempo pasó?']);
    var razon = Math.pow(2, c.n);
    return {
      en: en, ok: dur(c.t, c.u), falsas: [
        falsa(dur(r6(razon * c.T), c.u), fmt(c.m0) + ' ÷ ' + fmt(c.m) + ' = ' + razon + ' no son ' + razon + ' vidas medias: son ' + c.n + ' mitades.'),
        falsa(dur(r6((c.n + 1) * c.T), c.u), 'Contaste los números, no las mitades: son ' + c.n + ' vidas medias.'),
        falsa(dur(r6((c.n - 1) * c.T), c.u), 'Son ' + c.n + ' mitades: ' + cadenaMitades(c.m0, c.n) + '.'),
        falsa(dur(r6(c.T / c.n), c.u), 'Se multiplica: ' + c.n + ' vidas medias × ' + dur(c.T, c.u) + '.')
      ].filter(function (f) { return f && deCabeza(parseFloat(plano(f.h).replace(/,/g, ''))); }),
      pasos: [cadenaMitades(c.m0, c.n) + ': ' + c.n + ' vidas medias. ' + c.n + ' × ' + fmt(c.T) + ' = ' + b(dur(c.t, c.u)) + '.'],
      datos: { tipo: 'tiempo', m0: c.m0, m: c.m, T: c.T }, dados: dadosVida(c, { m: valor(c.m) + 'g' }), pide: { t: valor(c.t) + c.u }
    };
  }
  // 2 · Qué fracción queda.
  function vFraccion() {
    var c = vAzar(2, 5, true); if (!c) return null;
    var en = azar(['El ' + c.nom + ' tiene una vida media de ' + dur(c.T, c.u) + '. ¿Qué fracción de una muestra queda tras ' + dur(c.t, c.u) + '?',
      'Tras ' + dur(c.t, c.u) + ', ¿qué parte queda de una muestra de ' + c.nom + ' (vida media de ' + dur(c.T, c.u) + ')?']);
    var c2 = Object.assign({}, c); delete c2.m0;
    return {
      en: en, ok: fraccion(c.n), falsas: [
        falsa(fr(1, String(2 * c.n)), 'No es 1 entre 2 × ' + c.n + ': es la mitad de la mitad, ' + c.n + ' veces.'),
        falsa(fraccion(c.n - 1), 'Una mitad de menos: en ' + dur(c.t, c.u) + ' caben ' + c.n + ' vidas medias.'),
        falsa(fraccion(c.n + 1), 'Una mitad de más: en ' + dur(c.t, c.u) + ' caben ' + c.n + ' vidas medias.'),
        falsa(fr(1, String(c.n)), 'No es 1 entre ' + c.n + ': cada vida media queda la mitad.')
      ],
      pasos: [fmt(c.t) + ' ÷ ' + fmt(c.T) + ' = ' + c.n + ' vidas medias: (' + fr(1, 2) + ')<sup>' + c.n + '</sup> = ' + b(fraccion(c.n)) + '.'],
      datos: { tipo: 'fraccion', n: c.n, T: c.T, t: c.t }, dados: { nuc: c.et, T: valor(c.T) + c.u, t: valor(c.t) + c.u, nv: c.n }, pide: { fr: '1/' + Math.pow(2, c.n) }, ask: 'Elige la correcta'
    };
  }
  // 2 · Cuánto se desintegró.
  function vDesintegro() {
    var c = vAzar(1, 4); if (!c) return null;
    var des = r6(c.m0 - c.m);
    var en = 'De una muestra de ' + g(c.m0) + ' de ' + c.nom + ' (vida media de ' + dur(c.T, c.u) + '), ¿cuánto se desintegró en ' + dur(c.t, c.u) + '?';
    return {
      en: en, ok: g(des), falsas: [
        falsa(g(c.m), 'Eso es lo que queda; se desintegró el resto: ' + fmt(c.m0) + ' − ' + fmt(c.m) + '.'),
        c.n >= 2 ? falsa(g(c.m0), 'No se acaba toda: cada vida media se va la mitad de lo que queda.') : null,
        c.n >= 2 ? falsa(g(r6(c.m0 - queda(c.m0, c.n - 1))), 'Ése se desintegra en ' + (c.n - 1) + (c.n - 1 === 1 ? ' vida media' : ' vidas medias') + '; aquí son ' + c.n + '.') : falsa(g(r6(c.m0 * 3 / 4)), 'En una sola vida media se desintegra la mitad.'),
        unDecimal(queda(c.m0, c.n + 1)) ? falsa(g(r6(c.m0 - queda(c.m0, c.n + 1))), 'Contaste una vida media de más: caben ' + c.n + '.') : null
      ],
      pasos: [c.n + (c.n === 1 ? ' vida media' : ' vidas medias') + ': ' + cadenaMitades(c.m0, c.n) + '. Se desintegró ' + fmt(c.m0) + ' − ' + fmt(c.m) + ' = ' + b(g(des)) + '.'],
      datos: { tipo: 'desintegro', m0: c.m0, n: c.n }, dados: dadosVida(c), pide: { des: des }
    };
  }
  // 2 · En qué porcentaje queda.
  function vPorcentaje() {
    var c = vAzar(1, 4, true); if (!c) return null;
    var p = r6(100 / Math.pow(2, c.n));
    var pc = function (x) { return fmt(x) + NB + '%'; };
    var en = '¿Qué porcentaje de una muestra de ' + c.nom + ' (vida media de ' + dur(c.T, c.u) + ') queda tras ' + dur(c.t, c.u) + '?';
    return {
      en: en, ok: pc(p), falsas: [
        falsa(pc(100 - p), 'Ése es el porcentaje que se desintegró.'),
        deCabeza(100 / Math.pow(2, c.n + 1)) ? falsa(pc(r6(100 / Math.pow(2, c.n + 1))), 'Una mitad de más: caben ' + c.n + ' vidas medias.') : null,
        c.n >= 2 ? falsa(pc(r6(100 / Math.pow(2, c.n - 1))), 'Una mitad de menos: caben ' + c.n + ' vidas medias.') : falsa(pc(0), 'En una vida media queda la mitad.'),
        c.n >= 2 ? falsa(pc(r6(100 - 50 * c.n > 0 ? 100 - 50 * c.n : 0)), 'Cada vida media se va la mitad de lo que queda, no la mitad del total.') : null
      ],
      pasos: [c.n + (c.n === 1 ? ' vida media' : ' vidas medias') + ': 100 % → ' + [1, 2, 3, 4].slice(0, c.n).map(function (k) { return fmt(100 / Math.pow(2, k)); }).join(' → ') + ' %. Queda ' + b(pc(p)) + '.'],
      datos: { tipo: 'porcentaje', n: c.n }, dados: { nuc: c.et, T: valor(c.T) + c.u, t: valor(c.t) + c.u, nv: c.n }, pide: { p: p }
    };
  }
  // 3 · Cuánto había.
  function vHabia() {
    var c = vAzar(2, 5); if (!c || c.m < 1) return null;
    var en = azar(['Hoy quedan ' + g(c.m) + ' de ' + c.nom + ' (vida media de ' + dur(c.T, c.u) + '). ¿Cuánto había hace ' + dur(c.t, c.u) + '?',
      'Tras ' + dur(c.t, c.u) + ', una muestra de ' + c.nom + ' tiene ' + g(c.m) + '. Su vida media es de ' + dur(c.T, c.u) + '. ¿Cuánto tenía al principio?']);
    return {
      en: en, ok: g(c.m0), falsas: [
        falsa(g(r6(c.m * 2 * c.n)), 'No se multiplica por 2 × ' + c.n + ': se duplica ' + c.n + ' veces.'),
        falsa(g(r6(c.m * Math.pow(2, c.n - 1))), 'Una vez menos: hacia atrás, cada vida media se duplica, y son ' + c.n + '.'),
        falsa(g(r6(c.m * Math.pow(2, c.n + 1))), 'Una vez más: son ' + c.n + ' vidas medias.'),
        siLimpio(r6(c.m / Math.pow(2, c.n)), falsa(g(r6(c.m / Math.pow(2, c.n))), 'Hacia atrás se duplica: antes había más, no menos.'))
      ],
      pasos: [c.n + ' vidas medias. Hacia atrás, el doble cada vez: ' + [c.m].concat([1, 2, 3, 4, 5].slice(0, c.n).map(function (k) { return c.m * Math.pow(2, k); })).map(fmt).join(' → ') + NB + 'g. Había ' + b(g(c.m0)) + '.'],
      datos: { tipo: 'habia', m: c.m, n: c.n }, dados: { nuc: c.et, T: valor(c.T) + c.u, t: valor(c.t) + c.u, m: valor(c.m) + 'g', nv: c.n }, pide: { m0: valor(c.m0) + 'g' }
    };
  }
  // 3 · Cuál es la vida media, con un núcleo real.
  function vVida() {
    var c = vAzar(2, 4); if (!c) return null;
    var en = 'De ' + g(c.m0) + ' de ' + c.nom + ' quedan ' + g(c.m) + ' tras ' + dur(c.t, c.u) + '. ¿Cuál es su vida media?';
    var razon = Math.pow(2, c.n);
    return {
      en: en, ok: dur(c.T, c.u), falsas: [
        falsa(dur(r6(c.t / razon), c.u), 'Se divide entre ' + c.n + ' vidas medias, no entre ' + razon + '.'),
        falsa(dur(r6(c.t / 2), c.u), 'La mitad del tiempo no es la vida media: aquí pasaron ' + c.n + '.'),
        falsa(dur(r6(c.t / (c.n + 1)), c.u), 'Contaste los números, no las mitades: son ' + c.n + '.'),
        falsa(dur(r6(c.t * c.n), c.u), 'Se divide: ' + fmt(c.t) + ' ÷ ' + c.n + '.')
      ].filter(function (f) { return f && deCabeza(parseFloat(plano(f.h).replace(/,/g, ''))); }),
      pasos: [cadenaMitades(c.m0, c.n) + ': ' + c.n + ' vidas medias en ' + dur(c.t, c.u) + '. ' + fmt(c.t) + ' ÷ ' + c.n + ' = ' + b(dur(c.T, c.u)) + '.'],
      datos: { tipo: 'vida', m0: c.m0, m: c.m, t: c.t }, dados: { nuc: c.et, m0: valor(c.m0) + 'g', m: valor(c.m) + 'g', t: valor(c.t) + c.u, nv: c.n }, pide: { T: valor(c.T) + c.u }
    };
  }
  // 3 · La edad con el carbono-14 (5,730 años): queda la cuarta, la octava o la dieciseisava parte.
  var CUANTO = { 2: ['la cuarta parte', 4], 3: ['la octava parte', 8], 4: [null, 16] };
  function vEdad() {
    var n = azar([2, 3, 4]), cosa = azar(['Un hueso', 'Un pedazo de madera', 'Una tela antigua', 'El carbón de una fogata antigua', 'Una semilla']);
    var parte = n === 4 ? fr(1, 16) : CUANTO[n][0], den = CUANTO[n][1];
    var vivo = /carbón/.test(cosa) ? 'cuando era madera viva' : /tela/.test(cosa) ? 'cuando era planta viva' : 'cuando estaba vivo';
    var en = cosa + ' tiene ' + parte + ' del carbono-14 que tenía ' + vivo + '. La vida media del carbono-14 es de 5,730 años. ¿Cuántos años tiene?';
    var edad = 5730 * n;
    var cadena = '1 → ' + [1, 2, 3, 4].slice(0, n).map(function (k) { return '1/' + Math.pow(2, k); }).join(' → ');
    return {
      en: en, ok: dur(edad, 'a'), falsas: [
        falsa(dur(5730 * den, 'a'), 'No son ' + den + ' vidas medias: ' + cadena + ' son ' + n + ' mitades.'),
        falsa(dur(5730 * (n + 1), 'a'), 'Una vida media de más: ' + cadena + ' son ' + n + ' mitades.'),
        falsa(dur(5730 * (n - 1), 'a'), 'Una vida media de menos: ' + cadena + ' son ' + n + ' mitades.'),
        entero(5730 / den) ? falsa(dur(5730 / den, 'a'), 'Se multiplica la vida media por las mitades, no se divide.') : null
      ],
      pasos: [cadena + ': ' + n + ' vidas medias. ' + n + ' × 5,730 = ' + b(dur(edad, 'a')) + '.'],
      datos: { tipo: 'edad', n: n }, dados: { nuc: 'C-14', T: '5730a', fr: '1/' + den, nv: n }, pide: { t: edad + 'a' }
    };
  }
  function genVida(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([vQueda, vQueda, vCuantas, vTiempo], 'Vida media', 1);
    if (nivel === 2) return intenta([vFraccion, vDesintegro, vPorcentaje, vQueda], 'Vida media', 2);
    return intenta([vHabia, vVida, vEdad, vTiempo], 'Vida media', 3);
  }

  /* ==================================================================
     ar-energia · E = mc², la reacción en cadena, la fisión y la fusión
     ================================================================== */
  // a × 10^k, con a de 1 a 9.99 (normalizado).
  function norma(a, k) { a = r6(a); while (a >= 10 - 1e-9) { a = r6(a / 10); k++; } while (a < 1 - 1e-9) { a = r6(a * 10); k--; } return [a, k]; }
  function sci(a, k) { var n = norma(a, k); return fmt(n[0]) + ' × 10' + sup(n[1]); }
  function J(a, k) { return sci(a, k) + NB + 'J'; }
  function clave(a, k) { var n = norma(a, k); return valor(n[0]) + 'e' + n[1]; }
  var C8 = '3 × 10' + sup(8) + NB + 'm/s';
  var C2 = '(3 × 10' + sup(8) + ')<sup>2</sup> = 9 × 10' + sup(16);
  // Hasta milésimas, como decimal; más chica, en notación científica.
  function kgTxt(a, k) { return (k >= -3 ? fmt(r6(a * Math.pow(10, k))) : sci(a, k)) + NB + 'kg'; }
  // Las preguntas de E = mc². Las de una reacción, sólo con masas chicas (de un gramo para abajo, o casi).
  function frases(txt, chica) {
    var f = [
      '¿Cuánta energía equivale a una masa de ' + txt + '? Usa E = mc², con c = ' + C8 + '.',
      'Con E = mc² y c = ' + C8 + ', ¿cuánta energía tiene, en reposo, una masa de ' + txt + '?',
      'Si una masa de ' + txt + ' se volviera toda energía, ¿cuánta sería? Usa E = mc², con c = ' + C8 + '.'
    ];
    if (chica) f.push('En una reacción nuclear, ' + txt + ' de masa se vuelven energía. Con E = mc² y c = ' + C8 + ', ¿cuánta energía sale?',
      'En la fisión de un trozo de uranio se pierden ' + txt + ' de masa. ¿Cuánta energía se libera? (c = ' + C8 + ')');
    return f;
  }
  function falsasE(a, k) {
    return [
      falsa(J(3 * a, k + 8), 'Falta elevar c al cuadrado: c² = ' + C2 + '.'),
      falsa(J(6 * a, k + 8), 'Al cuadrado no es por 2: c² = ' + C2 + '.'),
      falsa(J(9 * a, k + 8), 'También se eleva el 10' + sup(8) + ': (10' + sup(8) + ')<sup>2</sup> = 10' + sup(16) + '.'),
      falsa(J(3 * a, k + 16), 'También se eleva el 3: 3² = 9.'),
      falsa(J(9 * a, k + 64), 'Al elevar una potencia, los exponentes se multiplican: (10' + sup(8) + ')<sup>2</sup> = 10' + sup(16) + '.')
    ];
  }
  // 1 · La energía de una masa en kg.
  function eKg() {
    var a = azar([1, 2, 3, 4, 5, 6, 7, 8, 9]), k = azar([-7, -6, -5, -4, -3, -2, -1, 0]);
    var mk = p6(a * Math.pow(10, k)), txt = kgTxt(a, k);
    return {
      en: azar(frases(txt, mk <= 0.01)), ok: J(9 * a, k + 16), falsas: falsasE(a, k),
      pasos: ['c² = ' + C2 + '. E = ' + sci(a, k) + ' × 9 × 10' + sup(16) + ' = ' + b(J(9 * a, k + 16)) + '.'],
      datos: { tipo: 'E', mk: mk }, dados: { mk: mk }, pide: { EJ: clave(9 * a, k + 16) }
    };
  }
  // 2 · La energía de una masa en g o mg.
  function eGramos() {
    var a = azar([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 50]), enMg = Math.random() < 0.4;
    var k = enMg ? -6 : -3;               // la masa en kg: a × 10^k
    var mk = p6(a * Math.pow(10, k)), txt = fmt(a) + NB + (enMg ? 'mg' : 'g');
    return {
      en: azar(frases(txt, mk <= 0.01)), ok: J(9 * a, k + 16), falsas: [
        falsa(J(9 * a, 16), 'Pasa la masa a kilogramos: ' + txt + ' = ' + sci(a, k) + ' kg.'),
        falsa(J(9 * a, k + 3 + 16), enMg ? 'Un miligramo es 10' + sup(-6) + ' kg, no 10' + sup(-3) + ' kg.' : 'Un gramo es 10' + sup(-3) + ' kg, no 1 kg.')
      ].concat(falsasE(a, k)),
      pasos: [txt + ' = ' + sci(a, k) + ' kg. E = ' + sci(a, k) + ' × 9 × 10' + sup(16) + ' = ' + b(J(9 * a, k + 16)) + '.'],
      datos: { tipo: 'E', mk: mk }, dados: { mk: mk }, pide: { EJ: clave(9 * a, k + 16) }
    };
  }
  // 2 y 3 · La masa que se volvió energía.
  function eMasaPerdida() {
    var a = azar([1, 2, 3, 4, 5, 6, 7, 8, 9]), k = azar([-7, -6, -5, -4, -3, -2, -1, 0]);
    var E = norma(9 * a, k + 16), Et = J(9 * a, k + 16);
    var en = azar(['En una reacción nuclear se liberan ' + Et + '. ¿Cuánta masa se volvió energía? (c = ' + C8 + ')',
      'Con E = mc² y c = ' + C8 + ', ¿qué masa equivale a una energía de ' + Et + '?']);
    var kgS = function (x, e) { return sci(x, e) + NB + 'kg'; };
    return {
      en: en, ok: kgS(a, k), falsas: [
        falsa(kgS(E[0] / 3, E[1] - 8), 'Se divide entre c² = 9 × 10' + sup(16) + ', no entre c.'),
        falsa(kgS(E[0] * 9, E[1] + 16), 'Se despeja dividiendo: m = E ÷ c².'),
        falsa(kgS(a, k + 8), 'Dividiste entre 9 × 10' + sup(8) + ': c² = 9 × 10' + sup(16) + '.'),
        siLimpio(1.5 * a, falsa(kgS(1.5 * a, k), 'c² = (3 × 10' + sup(8) + ')<sup>2</sup> = 9 × 10' + sup(16) + ', no 6 × 10' + sup(16) + '.'))
      ],
      pasos: ['m = ' + fr('E', 'c²') + ' = ' + fr(sci(9 * a, k + 16), '9 × 10' + sup(16)) + ' = ' + b(kgS(a, k)) + '.'],
      datos: { tipo: 'm', EJ: clave(9 * a, k + 16) }, dados: { EJ: clave(9 * a, k + 16) }, pide: { mk: p6(a * Math.pow(10, k)) }
    };
  }
  // 3 · La fusión de hidrógeno en helio: se pierde cerca del 0.7 % de la masa (7 g por cada kilogramo).
  function eFusion() {
    var kg = azar([1, 2, 3, 4, 5, 6, 8, 10, 20, 50, 100]);
    var dm = r6(0.007 * kg), g = r6(7 * kg), E = norma(dm * 9, 16);
    var en = azar([
      'Al fusionarse hidrógeno en helio se pierde cerca del 0.7 % de la masa: 7 g por kilogramo. ¿Cuánta energía sale de ' + fmt(kg) + NB + 'kg? (c = ' + C8 + ')',
      'En el Sol, el hidrógeno que se vuelve helio pierde 7 g de masa por kilogramo. ¿Cuánta energía sale de ' + fmt(kg) + NB + 'kg de hidrógeno? (c = ' + C8 + ')',
      'Si se fusionan ' + fmt(kg) + NB + 'kg de hidrógeno en helio, se pierden 7 g por kilogramo. Con E = mc² y c = ' + C8 + ', ¿cuánta energía sale?'
    ]);
    return {
      en: en, ok: J(dm * 9, 16), falsas: [
        falsa(J(kg * 9, 16), 'Sólo se vuelve energía la masa que se pierde: ' + fmt(g) + ' g, no los ' + fmt(kg) + ' kg.'),
        falsa(J(g * 9, 16), 'Pasa los gramos a kilogramos: ' + fmt(g) + ' g = ' + fmt(dm) + ' kg.'),
        falsa(J(dm * 3, 8), 'Falta elevar c al cuadrado: c² = 9 × 10' + sup(16) + '.'),
        falsa(J(0.7 * kg * 9, 16), 'El 0.7 % es 0.007 de la masa, no 0.7.')
      ],
      pasos: ['Se pierden ' + fmt(kg) + ' × 7 g = ' + fmt(g) + ' g = ' + fmt(dm) + ' kg. E = ' + fmt(dm) + ' × 9 × 10' + sup(16) + ' = ' + b(J(dm * 9, 16)) + '.'],
      datos: { tipo: 'fusion', kg: kg, mk: dm }, dados: { mk: dm }, pide: { EJ: clave(E[0], E[1]) }
    };
  }
  // 3 · La fisión del uranio-235: supón que se vuelve energía el 0.1 % de la masa (1 g por kilogramo).
  function eFision() {
    var kg = azar([2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 50, 100]);
    var dm = r6(0.001 * kg), E = norma(dm * 9, 16);
    var en = azar([
      'Al partirse el uranio-235 se vuelve energía cerca del 0.1 % de su masa: supón 1 g por kilogramo. ¿Cuánta energía dan ' + fmt(kg) + NB + 'kg? (c = ' + C8 + ')',
      'En una central nuclear se parten ' + fmt(kg) + NB + 'kg de uranio-235. Supón que 1 g de cada kilogramo se vuelve energía. ¿Cuánta sale? (c = ' + C8 + ')'
    ]);
    return {
      en: en, ok: J(dm * 9, 16), falsas: [
        falsa(J(kg * 9, 16), 'Sólo se vuelve energía la masa que se pierde: ' + fmt(kg) + ' g, no los ' + fmt(kg) + ' kg.'),
        falsa(J(kg * 0.9, 16), 'El 0.1 % es 0.001 de la masa, no 0.1.'),
        falsa(J(dm * 3, 8), 'Falta elevar c al cuadrado: c² = 9 × 10' + sup(16) + '.'),
        falsa(J(kg * 9, 19), 'Pasa los gramos a kilogramos: se divide entre 1,000, no se multiplica.')
      ],
      pasos: ['Se pierden ' + fmt(kg) + ' g = ' + sci(kg, -3) + ' kg. E = ' + sci(kg, -3) + ' × 9 × 10' + sup(16) + ' = ' + b(J(dm * 9, 16)) + '.'],
      datos: { tipo: 'fision01', kg: kg, mk: dm }, dados: { mk: dm }, pide: { EJ: clave(E[0], E[1]) }
    };
  }
  // 3 · El Sol pierde unos 4 × 10^9 kg cada segundo.
  function eSol() {
    var t = azar([1, 2, 3, 4, 5, 6, 10]), lapso = t === 1 ? 'un segundo' : t + ' segundos';
    var en = azar(['El Sol pierde unos 4 × 10' + sup(9) + ' kg de masa cada segundo, que se vuelven energía. ¿Cuánta energía suelta en ' + lapso + '? (c = ' + C8 + ')',
      'Cada segundo, unos 4 × 10' + sup(9) + ' kg de la masa del Sol se vuelven energía. Con E = mc² y c = ' + C8 + ', ¿cuánta energía suelta en ' + lapso + '?']);
    return {
      en: en, ok: J(36 * t, 25), falsas: [
        falsa(J(12 * t, 17), 'Falta elevar c al cuadrado: c² = 9 × 10' + sup(16) + '.'),
        falsa(J(36 * t, 17), 'También se eleva el 10' + sup(8) + ': (10' + sup(8) + ')<sup>2</sup> = 10' + sup(16) + '.'),
        t > 1 ? falsa(J(36, 25), 'Ésa es la de un segundo; aquí son ' + t + '.') : falsa(J(36, 144), 'Al multiplicar potencias de 10, los exponentes se suman: 9 + 16 = 25.'),
        falsa(J(4 * t, 9), 'Falta multiplicar por c²: E = mc².')
      ],
      pasos: ['m = ' + (t === 1 ? '' : t + ' × ') + '4 × 10' + sup(9) + ' kg. E = ' + sci(4 * t, 9) + ' × 9 × 10' + sup(16) + ' = ' + b(J(36 * t, 25)) + '.'],
      datos: { tipo: 'sol', t: t, mk: 4 * t * 1e9 }, dados: { mk: 4 * t * 1e9 }, pide: { EJ: clave(36 * t, 25) }
    };
  }
  // 3 · La reacción en cadena: cada fisión suelta 2 o 3 neutrones y cada uno causa otra.
  function eCadena() {
    var nn = azar([2, 3]), gen = nn === 2 ? azar([3, 4, 5, 6, 7]) : azar([3, 4, 5]);
    var total = Math.pow(nn, gen - 1);
    var ord = { 3: 'tercera', 4: 'cuarta', 5: 'quinta', 6: 'sexta', 7: 'séptima' }[gen];
    var en = azar([
      'En una reacción en cadena, cada fisión suelta ' + nn + ' neutrones y cada uno causa otra fisión. La primera generación es una sola fisión. ¿Cuántas hay en la ' + ord + '?',
      'Una fisión suelta ' + nn + ' neutrones, y cada neutrón parte otro núcleo. La primera generación es una fisión. ¿Cuántas hay en la ' + ord + '?',
      'En un trozo de uranio, cada fisión causa ' + nn + ' fisiones más. Si la primera generación es una sola, ¿cuántas fisiones tiene la ' + ord + '?'
    ]);
    return {
      en: en, ok: String(total), falsas: [
        falsa(String(Math.pow(nn, gen)), 'La primera generación es una sola fisión: en la ' + ord + ' se multiplica ' + (gen - 1) + ' veces.'),
        falsa(String(nn * gen), 'No se suma ' + nn + ' cada vez: se multiplica por ' + nn + '.'),
        falsa(String(nn * (gen - 1)), 'Crece multiplicando, no sumando: ' + nn + '<sup>' + (gen - 1) + '</sup>.'),
        falsa(String(Math.pow(nn, gen - 2)), 'Te faltó una generación: la primera es la fisión con que empieza.')
      ],
      pasos: ['1' + [1, 2, 3, 4, 5, 6].slice(0, gen - 1).map(function (k) { return ' → ' + Math.pow(nn, k); }).join('') + ': ' + nn + '<sup>' + (gen - 1) + '</sup> = ' + b(String(total)) + '.'],
      datos: { tipo: 'cadena', nn: nn, gen: gen }, dados: { nn: nn, gen: gen }, pide: { fis: total }
    };
  }
  // 3 · Cuántos neutrones suelta una fisión del uranio-235, o los protones del otro pedazo: A y Z cuadran.
  // Dos fisiones de los libros: bario-141 + kriptón-92 + 3 neutrones y xenón-140 + estroncio-94 + 2 neutrones.
  var FISIONES = [[[56, 141], [36, 92], 3], [[54, 140], [38, 94], 2]];
  function eNeutrones() {
    var f = azar(FISIONES), x = f[0], y = f[1], k = f[2], suma = x[1] + y[1];
    if (Math.random() < 0.5) {
      return {
        en: azar(['Un uranio-235 (Z = 92) recibe un neutrón y se parte en ' + nombre(x[0], x[1]) + ' (Z = ' + x[0] + ') y ' + nombre(y[0], y[1]) + ' (Z = ' + y[0] + '). ¿Cuántos neutrones suelta?',
          'En una central, un neutrón parte un uranio-235 en ' + nombre(x[0], x[1]) + ' y ' + nombre(y[0], y[1]) + '. ¿Cuántos neutrones salen para seguir la cadena?']),
        ok: String(k), falsas: [
          falsa(String(k - 1), 'Falta el neutrón que entra: arriba son 235 + 1 = 236.'),
          falsa(String(k + 1), 'Arriba son 235 + 1 = 236, y abajo ' + x[1] + ' + ' + y[1] + ' = ' + suma + '.'),
          falsa('0', 'Sí suelta: 236 − ' + suma + ' = ' + k + '. Esos neutrones hacen la reacción en cadena.'),
          falsa(String(92 - x[0] - y[0] + 1), 'Los neutrones se cuentan con A, no con Z: 236 − ' + suma + '.')
        ],
        pasos: ['Antes: 235 + 1 = 236. Después: ' + x[1] + ' + ' + y[1] + ' = ' + suma + '. Faltan 236 − ' + suma + ' = ' + b(k + ' neutrones') + '.'],
        datos: { tipo: 'fision', que: 'k', x: x, y: y }, dados: { hija: [etiqueta(x[0], x[1]), etiqueta(y[0], y[1])] }, pide: { k: k }
      };
    }
    return {
      en: azar(['Un uranio-235 (Z = 92) recibe un neutrón y se parte en ' + nombre(x[0], x[1]) + ' (Z = ' + x[0] + '), otro núcleo y ' + k + ' neutrones. ¿Cuántos protones tiene el otro núcleo?',
        'Un neutrón parte un uranio-235 (Z = 92): sale ' + nombre(x[0], x[1]) + ' (Z = ' + x[0] + '), ' + k + ' neutrones y otro núcleo. ¿Cuál es el Z del otro?']),
      ok: String(y[0]), falsas: [
        falsa(String(92 + 1 - x[0]), 'El neutrón que entra no tiene carga: no suma protones.'),
        falsa(String(92 - x[0] - k), 'Los neutrones no tienen carga: no restan protones.'),
        falsa(String(y[1]), 'Ése es su A; los protones salen de Z: 92 − ' + x[0] + '.'),
        falsa(String(x[0]), 'Los dos pedazos no son iguales: 92 − ' + x[0] + '.')
      ],
      pasos: ['Los protones se conservan: 92 = ' + x[0] + ' + Z. Z = 92 − ' + x[0] + ' = ' + b(String(y[0])) + ', el ' + EL[y[0]][1] + '.'],
      datos: { tipo: 'fision', que: 'Z', x: x, y: y }, dados: { hija: etiqueta(x[0], x[1]), k: k }, pide: { Zf: y[0] }
    };
  }
  function genEnergia(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([eKg], 'Fisión y fusión', 1);
    if (nivel === 2) return intenta([eGramos, eGramos, eMasaPerdida], 'Fisión y fusión', 2);
    return intenta([eFusion, eFusion, eFision, eFision, eSol, eCadena, eCadena, eNeutrones, eMasaPerdida], 'Fisión y fusión', 3);
  }

  /* ==================================================================
     ar-ideas · concepto e historia (pocas versiones por naturaleza)
     ================================================================== */
  // [tema, nivel, pregunta, correcta, [[falsa, por qué no]…], porque].
  var IDEAS = [
    ['atomo', 1, '¿Qué descubrió Thomson en 1897?', 'El electrón', [['El núcleo', 'El núcleo lo descubrió Rutherford, con la lámina de oro.'], ['Los niveles de energía', 'Los niveles los propuso Bohr, en 1913.'], ['Que el átomo no se parte', 'Eso decía Dalton; el electrón probó que el átomo sí tiene partes.']], 'Thomson descubrió el electrón: el átomo sí tiene partes.'],
    ['atomo', 1, '¿Qué modelo atómico comparaba al átomo con un pastel con pasas?', 'El de Thomson', [['El de Dalton', 'Para Dalton, el átomo era una esfera que no se parte.'], ['El de Rutherford', 'Rutherford puso un núcleo diminuto en el centro.'], ['El de Bohr', 'Bohr puso al electrón en niveles de energía.']], 'Thomson: una esfera positiva con electrones encajados, como pasas.'],
    ['atomo', 1, 'Para Dalton, ¿cómo eran los átomos?', 'Esferas que no se pueden partir', [['Un núcleo con electrones alrededor', 'Ése es el modelo de Rutherford.'], ['Una esfera positiva con electrones encajados', 'Ése es el modelo de Thomson.'], ['Electrones en niveles de energía', 'Ése es el modelo de Bohr.']], 'Dalton: esferas macizas que no se pueden partir.'],
    ['atomo', 1, '¿Contra qué lanzó Rutherford las partículas alfa?', 'Una lámina de oro muy delgada', [['Una placa de plomo gruesa', 'El plomo grueso las habría detenido todas.'], ['Un gas de hidrógeno', 'Fue una lámina de oro, de unos cuantos miles de átomos de grueso.'], ['Una hoja de papel', 'Una hoja de papel detiene a las alfa.']], 'Rutherford usó una lámina de oro muy delgada.'],
    ['atomo', 2, 'En el experimento de Rutherford, ¿qué pasó con casi todas las partículas alfa?', 'Pasaron derecho', [['Rebotaron', 'Rebotaron muy pocas: casi todas pasaron derecho.'], ['Se quedaron en la lámina', 'Casi todas la atravesaron.'], ['Se volvieron electrones', 'Las alfa no se vuelven electrones.']], 'Casi todas pasaron derecho: el átomo es casi vacío.'],
    ['atomo', 2, '¿Qué concluyó Rutherford con la lámina de oro?', 'Que hay un núcleo diminuto y positivo', [['Que los electrones giran en niveles', 'Eso lo propuso Bohr, después.'], ['Que el átomo es una esfera maciza', 'Si fuera maciza, ninguna alfa pasaría derecho.'], ['Que el núcleo es negativo', 'El núcleo es positivo: por eso repele a las alfa.']], 'Casi vacío, con un núcleo pequeñísimo, positivo y con casi toda la masa.'],
    ['atomo', 2, '¿Por qué unas pocas partículas alfa rebotaron en la lámina de oro?', 'Chocaron casi de frente con un núcleo', [['Chocaron con un electrón', 'El electrón es unas 1,836 veces más ligero que el protón: no puede regresar a una alfa.'], ['La lámina era muy gruesa', 'Era muy delgada: casi todas pasaron.'], ['Se quedaron sin energía', 'Rebotaron porque el núcleo, positivo, las repele.']], 'El núcleo, positivo y con casi toda la masa, repele a la alfa que le llega casi de frente.'],
    ['atomo', 1, '¿Qué partícula del átomo no tiene carga?', 'El neutrón', [['El protón', 'El protón tiene carga positiva.'], ['El electrón', 'El electrón tiene carga negativa.'], ['El núcleo', 'El núcleo es positivo, por sus protones.']], 'El neutrón, en el núcleo, no tiene carga.'],
    ['atomo', 1, '¿Dónde está casi toda la masa del átomo?', 'En el núcleo', [['En los electrones', 'El electrón es unas 1,836 veces más ligero que el protón.'], ['Repartida en todo el átomo', 'El átomo es casi vacío: la masa está en el núcleo.'], ['En el espacio entre núcleo y electrones', 'Ese espacio está casi vacío.']], 'Protones y neutrones, en el núcleo, tienen casi toda la masa.'],
    ['atomo', 2, '¿Qué dice el número atómico Z?', 'Cuántos protones tiene: qué elemento es', [['Cuántos neutrones tiene', 'Los neutrones son A − Z.'], ['Cuántos protones y neutrones tiene', 'Eso lo dice A, el número de masa.'], ['Cuánto pesa el átomo', 'La masa la dice, más o menos, A.']], 'Z cuenta los protones, y dice qué elemento es.'],
    ['atomo', 2, '¿Qué tienen igual dos isótopos?', 'El número de protones', [['El número de neutrones', 'Los isótopos cambian en los neutrones.'], ['El número de masa', 'Los isótopos tienen distinto A.'], ['Nada: son elementos distintos', 'Son el mismo elemento: mismo Z.']], 'Mismo Z, distinto A: son el mismo elemento.'],
    ['atomo', 1, '¿En qué orden salieron los modelos atómicos?', 'Dalton, Thomson, Rutherford, Bohr', [['Thomson, Dalton, Bohr, Rutherford', 'Dalton fue el primero, hacia 1808.'], ['Dalton, Rutherford, Thomson, Bohr', 'Thomson, con su pastel con pasas (1904), va antes que Rutherford (1911).'], ['Bohr, Rutherford, Thomson, Dalton', 'Es al revés: Bohr es de 1913.']], 'Dalton (1808), Thomson (1904), Rutherford (1911) y Bohr (1913).'],
    ['atomo', 3, 'Un compañero dice que en el experimento de Rutherford casi todas las alfa rebotaron. ¿Tiene razón?', 'No: rebotaron muy pocas', [['Sí: el núcleo las regresó', 'El núcleo es diminuto: casi ninguna le pega.'], ['Sí: el oro es muy duro', 'La lámina era muy delgada y casi todas pasaron.'], ['No: ninguna rebotó', 'Unas pocas sí rebotaron: así se descubrió el núcleo.']], 'Rebotan pocas, no la mayoría: el átomo es casi vacío.'],
    ['atomo', 3, '¿Qué trayectoria sigue una alfa que el núcleo desvía?', 'Una rama de hipérbola', [['Una recta', 'El núcleo la empuja: se curva.'], ['Una circunferencia', 'No da vueltas: se acerca, se desvía y se aleja.'], ['Una parábola', 'Por la repulsión del núcleo, es una rama de hipérbola.']], 'El núcleo la repele y la alfa sigue una rama de hipérbola.'],
    ['bohr', 1, '¿Cuál es un postulado del modelo atómico de Bohr?', 'Los electrones giran en niveles sin perder energía', [['Los electrones están encajados en una esfera positiva', 'Ése es el modelo de Thomson.'], ['El átomo es una esfera que no se parte', 'Ése es el modelo de Dalton.'], ['Los electrones pierden energía y caen al núcleo', 'Bohr dijo lo contrario: en sus niveles no pierden energía.']], 'Bohr: los electrones están en estados estacionarios, sin perder energía.'],
    ['bohr', 1, 'Cuando el electrón baja a un nivel más bajo, ¿qué pasa?', 'Emite un fotón', [['Absorbe un fotón', 'Absorbe para subir; al bajar, emite.'], ['No pasa nada', 'Suelta la diferencia de energía como un fotón.'], ['Sale del átomo', 'Sale del átomo si llega a 0, no al bajar.']], 'Al bajar suelta la diferencia de energía: emite un fotón.'],
    ['bohr', 1, '¿Qué necesita el electrón para subir de nivel?', 'Absorber un fotón con justo la diferencia', [['Emitir un fotón', 'Al emitir, baja.'], ['Absorber cualquier fotón', 'Sólo los que traen justo la diferencia entre dos niveles.'], ['Nada: sube solo', 'Para subir necesita energía.']], 'Sube si absorbe un fotón con exactamente esa energía.'],
    ['bohr', 2, '¿Por qué cada elemento tiene su propio espectro de líneas?', 'Porque sus niveles de energía son distintos', [['Porque sus átomos tienen otro color', 'Las líneas salen de los saltos entre niveles.'], ['Porque sus núcleos son radiactivos', 'El espectro sale de los electrones, no del núcleo.'], ['Porque todos los elementos tienen el mismo', 'Cada uno tiene el suyo: es su huella digital.']], 'Sus niveles son distintos, y sus fotones también: es su huella digital.'],
    ['bohr', 1, '¿Para qué sirve la espectroscopía en astronomía?', 'Para saber de qué están hechas las estrellas', [['Para medir qué tan grandes son', 'Las líneas dicen qué elementos tienen.'], ['Para ver su núcleo', 'Las líneas salen de los electrones de sus átomos.'], ['Para saber su edad con el carbono-14', 'Eso sirve para huesos y madera.']], 'Las líneas de su luz dicen qué elementos tienen.'],
    ['bohr', 2, '¿Por qué la energía de los niveles del hidrógeno es negativa?', 'Porque el electrón está amarrado al núcleo', [['Porque el electrón es negativo', 'El signo dice que está amarrado: hay que darle energía para soltarlo.'], ['Porque pierde energía al girar', 'En sus niveles no pierde energía.'], ['Es un error de signo', 'No: en 0 queda libre, y abajo está amarrado.']], 'Hay que darle energía para soltarlo: en 0 queda libre.'],
    ['bohr', 2, 'Conforme n crece, ¿qué pasa con la energía de los niveles del hidrógeno?', 'Se acerca a 0 sin pasarlo', [['Crece sin fin', 'Nunca pasa de 0.'], ['Baja cada vez más', 'Sube: −13.6, −3.4, ≈ −1.51…, cada vez más cerca de 0.'], ['Llega a 0 en el nivel 6', 'Ningún nivel llega a 0: se le acercan sin llegar.']], 'Se amontonan cerca de 0, sin pasarlo: 0 es su límite.'],
    ['bohr', 1, '¿Qué le pasa al átomo de hidrógeno si su electrón llega a energía 0?', 'Se ioniza: el electrón queda libre', [['El electrón cae al núcleo', 'En 0 ya no está amarrado: queda libre.'], ['Se vuelve helio', 'Sigue siendo hidrógeno, sin su electrón.'], ['Emite un rayo gamma', 'Los gamma salen del núcleo.']], 'En 0 el electrón queda libre: el átomo se ionizó.'],
    ['bohr', 1, '¿Qué es un fotón?', 'Un paquetito de energía de luz', [['Una partícula del núcleo', 'Las del núcleo son protones y neutrones.'], ['Un electrón que salió del átomo', 'El fotón es luz.'], ['Una onda de sonido', 'El sonido no es luz.']], 'La luz llega en paquetitos de energía: los fotones.'],
    ['bohr', 1, '¿Qué es un electronvolt (eV)?', 'Una unidad de energía muy chica', [['Una unidad de carga', 'La carga se mide en coulombs.'], ['Una unidad de corriente', 'La corriente se mide en amperes.'], ['La carga de un electrón', 'Es una energía: 1 eV ≈ 1.6 × 10<sup>−19</sup> J.']], '1 eV ≈ 1.6 × 10<sup>−19</sup> J: una energía muy chica.'],
    ['bohr', 3, 'Un compañero dice que el electrón que sube de nivel emite luz. ¿Tiene razón?', 'No: la absorbe', [['Sí: al subir brilla', 'Brilla al bajar, cuando emite.'], ['Sí: emite y absorbe a la vez', 'Para subir sólo absorbe.'], ['No: no pasa nada con la luz', 'Para subir absorbe un fotón.']], 'El que baja emite luz; el que sube, la absorbe.'],
    ['bohr', 3, 'En el hidrógeno, ¿qué saltos dan la luz visible?', 'Los que terminan en el nivel 2', [['Los que terminan en el nivel 1', 'Ésos son ultravioleta: llevan más de 10 eV.'], ['Los que terminan en el nivel 3', 'Ésos son infrarrojos.'], ['Todos', 'Sólo los que llegan al 2: rojo, azul verdoso, azul violeta y violeta.']], 'Al nivel 2: rojo (de 3), azul verdoso (de 4), azul violeta (de 5) y violeta (de 6).'],
    ['radiactividad', 1, '¿Quién descubrió la radiactividad, y en qué año?', 'Becquerel, en 1896', [['Marie Curie, en 1911', 'En 1911 recibió su Nobel de Química.'], ['Rutherford, en 1911', 'En 1911 Rutherford propuso el núcleo.'], ['Thomson, en 1897', 'Thomson descubrió el electrón.']], 'Henri Becquerel, en 1896, con sales de uranio.'],
    ['radiactividad', 1, '¿Cómo descubrió Becquerel la radiactividad?', 'Unas sales de uranio velaron placas fotográficas', [['Vio brillar el uranio en la oscuridad', 'No lo vio: las placas, envueltas, salieron veladas.'], ['Un contador Geiger hizo clic', 'El contador Geiger se inventó después.'], ['Partió un núcleo de uranio', 'La fisión se descubrió muchos años después.']], 'Las placas, envueltas y a oscuras, salieron veladas junto al uranio.'],
    ['radiactividad', 1, '¿Qué elementos descubrieron Marie y Pierre Curie en 1898?', 'El polonio y el radio', [['El uranio y el torio', 'El uranio ya se conocía: Becquerel lo usó.'], ['El helio y el hidrógeno', 'Ésos no los descubrieron los Curie.'], ['El plutonio y el americio', 'Ésos se hicieron en el siglo XX, en laboratorio.']], 'En 1898, el polonio y el radio.'],
    ['radiactividad', 1, '¿En qué áreas recibió Madame Curie el premio Nobel?', 'Física y Química', [['Física y Medicina', 'El segundo fue de Química, en 1911.'], ['Química y Medicina', 'El primero fue de Física, en 1903.'], ['Sólo Física', 'Recibió dos: Física (1903) y Química (1911).']], 'Física (1903, con Pierre Curie y Becquerel) y Química (1911).'],
    ['radiactividad', 1, '¿Qué es una partícula alfa?', 'Un núcleo de helio: 2 protones y 2 neutrones', [['Un electrón que sale del núcleo', 'Ésa es la beta.'], ['Una onda electromagnética', 'Ésa es la gamma.'], ['Un neutrón suelto', 'La alfa lleva 2 protones y 2 neutrones.']], 'La alfa es un núcleo de helio.'],
    ['radiactividad', 1, '¿Qué es la radiación beta?', 'Un electrón que sale cuando un neutrón se vuelve protón', [['Un núcleo de helio', 'Ésa es la alfa.'], ['Una onda electromagnética', 'Ésa es la gamma.'], ['Un protón que sale del núcleo', 'Sale un electrón, y Z sube.']], 'Un neutrón se vuelve protón y sale un electrón: la beta.'],
    ['radiactividad', 1, '¿Qué es la radiación gamma?', 'Una onda electromagnética de muchísima energía', [['Un núcleo de helio', 'Ésa es la alfa.'], ['Un electrón', 'Ésa es la beta.'], ['Un sonido muy agudo', 'Es luz de muchísima energía, que no se ve.']], 'La gamma es luz de muchísima energía, en el extremo del espectro.'],
    ['radiactividad', 2, '¿Qué basta para detener a la radiación alfa?', 'Una hoja de papel', [['Una lámina de aluminio', 'El aluminio detiene a la beta; a la alfa le basta el papel.'], ['Plomo grueso', 'El plomo grueso es para la gamma.'], ['Nada la detiene', 'Es la menos penetrante: un papel la detiene.']], 'A la alfa la detiene una hoja de papel.'],
    ['radiactividad', 2, '¿Qué detiene a la radiación beta?', 'Unos milímetros de aluminio', [['Una hoja de papel', 'La beta atraviesa el papel.'], ['Sólo plomo muy grueso', 'Eso hace falta para la gamma.'], ['El aire, siempre', 'Hace falta una lámina, como de aluminio.']], 'A la beta la detienen unos milímetros de aluminio.'],
    ['radiactividad', 2, '¿Qué hace falta para detener la radiación gamma?', 'Plomo grueso o concreto', [['Una hoja de papel', 'Eso detiene a la alfa.'], ['Unos milímetros de aluminio', 'Eso detiene a la beta.'], ['Una tela gruesa', 'La gamma atraviesa la tela.']], 'Para la gamma, plomo grueso o concreto.'],
    ['radiactividad', 2, '¿Qué radiación no cambia ni Z ni A?', 'La gamma', [['La alfa', 'La alfa le quita 2 a Z y 4 a A.'], ['La beta', 'La beta le suma 1 a Z.'], ['Ninguna: todas cambian el núcleo', 'La gamma es una onda: no cambia ni Z ni A.']], 'La gamma es una onda: el núcleo sigue igual.'],
    ['radiactividad', 1, '¿Qué es la vida media de un núcleo radiactivo?', 'El tiempo en que se desintegra la mitad de una muestra', [['Lo que vive un núcleo, en promedio', 'Es el tiempo en que se va la mitad de los núcleos.'], ['El tiempo en que se acaba la muestra', 'Nunca se acaba: queda la mitad, la cuarta parte…'], ['La mitad de la edad de la Tierra', 'Cada núcleo tiene la suya.']], 'En una vida media se desintegra la mitad de los núcleos.'],
    ['radiactividad', 3, 'Tras dos vidas medias, ¿se acaba una muestra radiactiva?', 'No: queda la cuarta parte', [['Sí: cada una se lleva la mitad', 'Cada una se lleva la mitad de lo que queda.'], ['No: queda la mitad', 'Tras una queda la mitad; tras dos, la mitad de la mitad.'], ['Sí, si es muy radiactiva', 'Siempre queda la cuarta parte tras dos.']], 'Tras una, la mitad; tras dos, la cuarta parte.'],
    ['radiactividad', 3, '¿Se puede saber cuándo se va a desintegrar un núcleo en particular?', 'No: es azar', [['Sí: en una vida media', 'La vida media vale para la mitad de muchos núcleos, no para uno.'], ['Sí: con un contador Geiger', 'El Geiger cuenta las que ya pasaron.'], ['Sí: los más viejos primero', 'No envejecen: cualquiera puede ser el siguiente.']], 'Es azar: la mitad exacta se cumple con muchísimos núcleos.'],
    ['radiactividad', 1, '¿Qué detector hace clic con cada partícula que le llega?', 'El contador Geiger', [['La cámara de niebla', 'La cámara de niebla deja ver estelas.'], ['El dosímetro', 'El dosímetro mide cuánta recibió quien lo lleva.'], ['La placa fotográfica', 'La placa se vela.']], 'El contador Geiger hace clic con cada partícula.'],
    ['radiactividad', 1, '¿En qué detector las partículas dejan estelas, como las de un avión?', 'La cámara de niebla', [['El contador Geiger', 'El Geiger hace clic.'], ['El dosímetro', 'El dosímetro mide cuánta radiación recibes.'], ['El termómetro', 'No detecta radiación.']], 'En la cámara de niebla, cada partícula deja su estela.'],
    ['radiactividad', 2, '¿Qué lleva puesto quien trabaja con radiación, para saber cuánta recibe?', 'Un dosímetro', [['Un contador Geiger', 'El Geiger cuenta las partículas de un lugar; el dosímetro, las que tú recibes.'], ['Una cámara de niebla', 'Es un aparato de laboratorio para ver estelas.'], ['Un imán', 'No mide la radiación.']], 'El dosímetro mide cuánta radiación recibe quien lo lleva.'],
    ['nuclear', 1, '¿Qué pasa en la fisión nuclear?', 'Un núcleo pesado se parte en dos', [['Dos núcleos ligeros se unen', 'Ésa es la fusión.'], ['Un electrón baja de nivel', 'Eso da luz, no energía nuclear.'], ['Un núcleo suelta una alfa', 'Eso es un decaimiento alfa.']], 'Fisión: un núcleo pesado, como el uranio-235, se parte en dos.'],
    ['nuclear', 1, '¿Qué pasa en la fusión nuclear?', 'Dos núcleos ligeros se unen en uno', [['Un núcleo pesado se parte', 'Ésa es la fisión.'], ['El núcleo se derrite', 'Se unen núcleos: hidrógeno en helio.'], ['Un neutrón se vuelve protón', 'Eso es la beta.']], 'Fusión: núcleos ligeros, de hidrógeno, se unen en helio.'],
    ['nuclear', 1, '¿De dónde sale la energía del Sol?', 'De la fusión de hidrógeno en helio', [['De la fisión de uranio', 'Ésa es la de las centrales nucleares.'], ['De quemar carbón', 'Un Sol de carbón se habría apagado hace mucho.'], ['De la radiactividad del radio', 'Es fusión: hidrógeno que se vuelve helio.']], 'El Sol brilla por fusión: hidrógeno en helio.'],
    ['nuclear', 1, '¿Cómo produce energía la central de Laguna Verde, en Veracruz?', 'Con la fisión del uranio', [['Con la fusión del hidrógeno', 'La fusión controlada todavía no produce electricidad.'], ['Con la luz del Sol', 'Eso hacen los paneles solares.'], ['Con el viento', 'Eso hacen los aerogeneradores.']], 'Laguna Verde es una central nuclear: fisión de uranio.'],
    ['nuclear', 2, '¿Qué es la reacción en cadena?', 'Los neutrones de una fisión causan otras', [['Una cadena de electrones que bajan de nivel', 'Es de núcleos: los neutrones parten otros.'], ['La fusión de muchos núcleos', 'Es fisión: cada una suelta 2 o 3 neutrones.'], ['Una serie de decaimientos alfa', 'Ésa es una serie radiactiva.']], 'Cada fisión suelta 2 o 3 neutrones que parten otros núcleos.'],
    ['nuclear', 2, 'En la fisión y en la fusión, ¿de dónde sale la energía?', 'De un poquito de masa que se vuelve energía', [['De la electricidad de los electrones', 'Sale del núcleo: un poco de masa se vuelve energía.'], ['Del calor que se le da al principio', 'Sale mucho más de lo que entra: E = mc².'], ['De la nada', 'Sale de la masa que falta al final: E = mc².']], 'Al final hay un poquito menos de masa: E = mc².'],
    ['nuclear', 1, '¿Qué isótopo se usa para saber la edad de huesos y madera antiguos?', 'El carbono-14', [['El yodo-131', 'Ése se usa para la tiroides.'], ['El cobalto-60', 'Ése se usa en radioterapia.'], ['El americio-241', 'Ése va en los detectores de humo.']], 'La datación con carbono-14.'],
    ['nuclear', 1, '¿Qué isótopo se usa para tratar la tiroides?', 'El yodo-131', [['El carbono-14', 'Ése sirve para fechar.'], ['El americio-241', 'Ése va en los detectores de humo.'], ['El uranio-235', 'Ése se usa en las centrales nucleares.']], 'La tiroides junta el yodo: el yodo-131 la trata.'],
    ['nuclear', 1, '¿Qué isótopo se usa en la radioterapia contra el cáncer?', 'El cobalto-60', [['El carbono-14', 'Ése sirve para fechar.'], ['El americio-241', 'Ése va en los detectores de humo.'], ['El uranio-238', 'No se usa en radioterapia.']], 'El cobalto-60, con sus rayos gamma.'],
    ['nuclear', 1, '¿Qué isótopo llevan los detectores de humo?', 'El americio-241', [['El cobalto-60', 'Ése se usa en radioterapia.'], ['El yodo-131', 'Ése se usa para la tiroides.'], ['El carbono-14', 'Ése sirve para fechar.']], 'Un poquito de americio-241.'],
    ['nuclear', 2, '¿Para qué se usa la radiación gamma en los alimentos y el instrumental médico?', 'Para esterilizarlos', [['Para que brillen', 'La gamma no se ve.'], ['Para volverlos radiactivos', 'La gamma esteriliza sin volverlos radiactivos.'], ['Para cocinarlos', 'Mata los microbios: los esteriliza.']], 'La gamma mata los microbios: esteriliza.'],
    ['nuclear', 2, '¿Cómo se protege quien trabaja con radiación?', 'Poco tiempo, mucha distancia y blindaje', [['Lentes oscuros', 'La radiación atraviesa los lentes.'], ['Tomar mucha agua', 'No protege de la radiación.'], ['Sólo guantes', 'Hace falta poco tiempo, distancia y blindaje.']], 'Tiempo, distancia y blindaje.'],
    ['nuclear', 3, 'Un compañero dice que las centrales nucleares funcionan por fusión, como el Sol. ¿Tiene razón?', 'No: funcionan por fisión', [['Sí: igual que el Sol', 'El Sol es fusión; las centrales, fisión.'], ['Sí: unen uranio', 'Parten el uranio: fisión.'], ['No: queman uranio', 'No lo queman: lo parten.']], 'El Sol es fusión; las centrales, fisión.'],
    ['nuclear', 3, '¿Qué núcleos se usan en la fisión y cuáles en la fusión?', 'Fisión, pesados; fusión, ligeros', [['Fisión, ligeros; fusión, pesados', 'Al revés: la fisión parte núcleos pesados.'], ['Los dos, pesados', 'La fusión une núcleos ligeros, como el hidrógeno.'], ['Los dos, ligeros', 'La fisión parte núcleos pesados, como el uranio.']], 'La fisión parte núcleos pesados; la fusión une ligeros.']
  ];
  function ideaQ(it) {
    return {
      en: it[2], ok: it[3], falsas: it[4].map(function (x) { return falsa(x[0], x[1]); }), pasos: [it[5]],
      datos: { tipo: 'idea', tema: it[0], nivel: it[1] }, dados: {}, pide: {}, ask: 'Elige la correcta'
    };
  }
  function genIdeas(tema) {
    return function (nivel) {
      nivel = nivelValido(nivel);
      var lista = IDEAS.filter(function (it) { return (!tema || it[0] === tema) && it[1] === nivel; });
      if (!lista.length) lista = IDEAS.filter(function (it) { return !tema || it[0] === tema; });
      return intenta([function () { return ideaQ(azar(lista)); }], 'Ideas', nivel);
    };
  }

  M.GENERADORES['ar-atomo'] = genAtomo;
  M.GENERADORES['ar-bohr'] = genBohr;
  M.GENERADORES['ar-decae'] = genDecae;
  M.GENERADORES['ar-vida'] = genVida;
  M.GENERADORES['ar-energia'] = genEnergia;
  M.GENERADORES['ar-ideas'] = genIdeas(null);
  ['atomo', 'bohr', 'radiactividad', 'nuclear'].forEach(function (t) { M.GENERADORES['ar-ideas-' + t] = genIdeas(t); });

  // Para las pruebas y la tarea: los datos, los formatos y el filtro de lo ya resuelto.
  M.atomoRadiactividad = {
    fmt: fmt, repite: repite, huella: huella, cantidades: cantidades, claveTexto: claveTexto,
    EL: EL, ISO: ISO, DEC: DEC, SERIE: SERIE, VIDAS: VIDAS, NIV: NIV, SALTOS: SALTOS, ABSORBE: ABSORBE, DOS_PASOS: DOS_PASOS,
    FISIONES: FISIONES, SERIES: SERIES, IDEAS: IDEAS, hija: hija, En: En,
    YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA
  };
})();
