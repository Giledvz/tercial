/* ejercicios-placas-relieve.js — la práctica de «Placas, volcanes, sismos y relieve» (Geografía). Se carga después de
 * ejercicios-motor.js. Cuatro generadores, con tres niveles (1, lo básico; 2, el del reto; 3, para pensar):
 *   pl-limites   qué hacen las placas en cada límite, qué dejan y las capas de la Tierra;
 *   pl-tiembla   dónde tiembla y por qué, el Cinturón de Fuego, los volcanes de México y el riesgo en un sismo;
 *   pl-sierras   las sierras de México: por dónde van y cuál se cruza en un viaje;
 *   pl-relieve   las cuatro formas del relieve y dónde están.
 * Los datos son los de la lección; ningún viaje es uno de los que ella resuelve. */
(function () {
  'use strict';
  var M = window.TercialMotor;
  if (!M) return;
  var NB = '\u00a0', TEMA = 'Placas, volcanes, sismos y relieve', vistos = {};
  function azar(n) { return Math.floor(Math.random() * n); }
  function uno(a) { return a[azar(a.length)]; }
  function barajar(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = azar(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function toma(a, n) { return barajar(a).slice(0, n); }
  function sin(a, f) { return a.filter(function (x) { return !f(x); }); }
  function miles(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function metros(v) { return miles(v) + NB + 'm'; }
  function lista(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (/^h?i/i.test(a[a.length - 1]) ? ' e ' : ' y ') + a[a.length - 1]; }
  function vTxt(h) { return { k: 't:' + h, h: h }; }
  // Una pregunta: lo que se pide, el caso, la buena, su porqué y las falsas con lo que se le contesta a quien las escoge.
  function p(ask, enun, bien, por, mal) { return { ask: ask, enun: enun, bien: bien, por: por, mal: mal }; }
  function armar(q) {
    var buena = vTxt(q.bien), limpio = q.por.replace(/<\/?b>/g, '');
    return { enunciado: q.enun, correcta: buena,
      opciones: barajar([{ val: buena, ok: true }].concat(toma(q.mal, 3).map(function (m) { return { val: vTxt(m[0]), ok: false, err: m[1] + (limpio.indexOf(m[1]) < 0 && m[1].indexOf(limpio) < 0 ? ' ' + limpio : '') }; }))),
      meta: { ask: q.ask, pasos: [q.por], tema: TEMA, texto: true, datos: { claves: ['texto:' + q.ask + '|' + q.enun + '|' + q.bien] } } };
  }
  // Cada nivel tiene sus familias; no se repite ninguna de las últimas preguntas.
  function registra(id, familias) {
    M.GENERADORES[id] = function (nivel) {
      nivel = nivel === 2 || nivel === 3 ? nivel : 1;
      var k = id + nivel, F = familias.filter(function (f) { return f[0].indexOf(nivel) >= 0; }), bolsa = [], q, i, c; vistos[k] = vistos[k] || [];
      F.forEach(function (f) { for (i = 0; i < f[1]; i++) bolsa.push(f[2]); });
      for (i = 0; i < 40; i++) { q = uno(bolsa)(nivel); c = q.ask + q.enun + q.bien; if (vistos[k].indexOf(c) < 0) break; }
      vistos[k].push(c); if (vistos[k].length > 14) vistos[k].shift(); return armar(q);
    };
  }

  /* ── Los límites entre placas ── */
  var HACEN = [['Chocan y una se hunde', 'Una se hunde cuando es oceánica: es más densa.'], ['Chocan y ninguna se hunde', 'Ninguna se hunde cuando las dos son continentales.'],
    ['Se separan', 'Donde se separan sube magma y se hace suelo nuevo.'], ['Se deslizan de lado', 'Donde se deslizan de lado hay sismos, sin volcanes.']];
  var LIMITE = [['Convergente, con subducción', 'Convergente es que chocan; con subducción, que una se hunde.'], ['Convergente, con plegamiento', 'Convergente es que chocan; con plegamiento, que la roca se dobla y sube.'],
    ['Divergente', 'Divergente es que se separan.'], ['Transformante', 'Transformante es que se deslizan de lado.']];
  var DEJA = [['Una fosa y una fila de volcanes', 'Eso queda donde una placa se hunde.'], ['Una cordillera muy alta, casi sin volcanes', 'Eso queda donde chocan dos continentales.'],
    ['Suelo nuevo en el fondo del mar', 'Eso queda donde las placas se separan.'], ['Una falla y sismos, sin volcanes', 'Eso queda donde se deslizan de lado.']];
  // [nombre con artículo, «en…», límite, por qué]
  var SITIOS = [['La costa de Guerrero', 'En la costa de Guerrero', 0, 'La placa de Cocos se hunde bajo la Norteamericana.'], ['Los Andes', 'En los Andes', 0, 'Una placa oceánica se hunde bajo América del Sur.'], ['Japón', 'En Japón', 0, 'Una placa oceánica se hunde frente a Japón.'],
    ['El Himalaya', 'En el Himalaya', 1, 'India y Asia chocan; las dos son continentales.'], ['Islandia', 'En Islandia', 2, 'Por Islandia pasa la dorsal Mesoatlántica: las placas se separan.'], ['El centro del océano Atlántico', 'En el centro del océano Atlántico', 2, 'Ahí está la dorsal Mesoatlántica: las placas se separan.'],
    ['La falla de San Andrés', 'En la falla de San Andrés, en California', 3, 'Las placas pasan una junto a la otra.']];
  // El golfo de California se desliza y también se abre: sólo se usa donde «se separan» no es una de las opciones.
  var GOLFO = ['El golfo de California', 'En el golfo de California', 3, 'La placa del Pacífico se desliza junto a la Norteamericana.'];
  // [lo que se ve, límite, por qué]
  var PISTAS = [
    ['Hay una fosa junto a la costa y, tierra adentro, una fila de volcanes.', 0, 'La fosa y los volcanes quedan donde una placa se hunde.'],
    ['Chocan una placa oceánica y una continental.', 0, 'La oceánica es más densa: por eso se hunde.'],
    ['Tiembla en la costa y, lejos del mar, hay volcanes.', 0, 'Donde una placa se hunde hay sismos en la costa y volcanes tierra adentro.'],
    ['Las capas de roca están dobladas y forman una cordillera altísima.', 1, 'Cuando chocan dos continentales, la roca se dobla y sube.'],
    ['Hay montañas muy altas y sismos, pero casi no hay volcanes.', 1, 'Cuando chocan dos continentales no se hunde ninguna: casi no hay volcanes.'],
    ['Chocan dos placas continentales: ninguna es más densa.', 1, 'Ninguna se hunde: la roca se dobla y sube.'],
    ['En el fondo del mar, el magma forma una cordillera nueva.', 2, 'Eso es una dorsal: las placas se separan y sube magma.'],
    ['A la mitad del océano aparece suelo nuevo.', 2, 'Donde las placas se separan sube magma y se hace suelo nuevo.'],
    ['Queda un hueco y el magma sube a llenarlo.', 2, 'El hueco queda porque las placas se separan.'],
    ['Una carretera quedó partida: un pedazo ya no está frente al otro.', 3, 'Los dos lados se corrieron: las placas pasan una junto a la otra.'],
    ['Hay una falla y muchos sismos, pero ningún volcán.', 3, 'De lado no se hunde ninguna placa ni sube magma: sismos, sin volcanes.'],
    ['Una placa pasa junto a la otra y las orillas se atoran.', 3, 'Si pasan una junto a la otra, se deslizan de lado.']];
  function otras(grupo, i) { return sin(grupo, function (x) { return x === grupo[i]; }); }
  function de(grupo, i, ask, enun, por) { return p(ask, enun, grupo[i][0], por || grupo[i][1], otras(grupo, i)); }
  function dondePasa() {
    var L = [0, 1, 2, 3].map(function (i) { return uno(SITIOS.filter(function (s) { return s[2] === i; })); }), i = azar(4), caso = ['Una placa se hunde bajo otra.', 'Chocan dos placas y ninguna se hunde.', 'Dos placas se separan y nace suelo nuevo.', 'Dos placas se deslizan de lado.'][i];
    return p('Dónde pasa esto', caso, L[i][1], L[i][3], otras(L, i).map(function (s) { return [s[1], s[3]]; }));
  }
  function cualNo() {   // tres iguales y uno distinto
    var ig = SITIOS.filter(function (s) { return s[2] === 0; }), di = uno(sin(SITIOS, function (s) { return s[2] === 0; }).concat([GOLFO]));
    return p('En cuál no se hunde ninguna placa', 'En tres de estos lugares, una placa se hunde. En el otro, no.', di[0], di[3], ig.map(function (s) { return [s[0], s[3]]; }));
  }
  var CAPAS = [['La corteza', 'La corteza es la capa de afuera, de roca, y es la más delgada.'], ['El manto', 'El manto es roca muy caliente que fluye muy despacio.'], ['El núcleo externo', 'El núcleo externo es de hierro líquido.'], ['El núcleo interno', 'El núcleo interno es de hierro sólido y está en el centro.']];
  var SONCAPAS = [['La más delgada: es el suelo que pisas.', 0], ['Ahí están los continentes y el fondo del mar.', 0], ['La más gruesa: roca muy caliente que fluye muy despacio.', 1], ['Ahí la roca caliente sube y la que se enfría baja.', 1], ['Es de hierro líquido.', 2], ['Queda entre el manto y el núcleo interno.', 2], ['Es de hierro sólido.', 3], ['Está en el mero centro de la Tierra.', 3]];
  var DEQUE = [['De roca sólida, y es la más delgada', 'Así es la corteza.'], ['De roca que fluye muy despacio', 'Así es el manto.'], ['De hierro líquido', 'Así es el núcleo externo.'], ['De hierro sólido', 'Así es el núcleo interno.']];
  var SUELTAS = [
    function () { return p('Qué mueve las placas', 'Son enormes y no paran: avanzan unos centímetros al año.', 'Las corrientes del manto', 'En el manto, la roca caliente sube y la que se enfría baja. Esas corrientes arrastran las placas.', [['Los volcanes', 'Los volcanes salen donde se encuentran las placas: son un resultado, no la causa.'], ['Las mareas del océano', 'Las mareas mueven el agua, no las placas.'], ['Los sismos', 'Un sismo pasa porque las placas ya se movían y se atoraron.']]); },
    function () { return p('Por qué se hunde la oceánica', 'Choca con una placa continental.', 'Porque es más densa', 'El basalto de la placa oceánica es más denso que la roca de los continentes.', [['Porque es más grande', 'El tamaño no decide; decide la densidad.'], ['Porque tiene agua encima', 'El agua no la empuja hacia abajo; decide la densidad.'], ['Porque va más rápido', 'La rapidez no decide; decide la densidad.']]); },
    function () { return p('A qué paso se mueven las placas', 'No se nota, pero nunca paran.', 'Unos centímetros al año', 'Cocos avanza unos 6' + NB + 'cm al año; América y Europa se alejan 2.5' + NB + 'cm al año.', [['Unos centímetros al día', 'Sería cientos de veces más rápido.'], ['Unos metros al año', 'Sería unas cien veces más rápido.'], ['Unos kilómetros al siglo', 'En un siglo avanzan unos metros, no kilómetros.']]); },
    function () { return p('Por qué hay volcanes tierra adentro', 'Frente a la costa, una placa se hunde.', 'La placa suelta agua y la roca se funde', 'A unos 100' + NB + 'km de profundidad la placa suelta agua; con ella la roca de arriba se funde y el magma sube.', [['La placa choca con el núcleo', 'El núcleo empieza mucho más abajo, a casi 2,900' + NB + 'km.'], ['El mar se mete y hierve', 'No es agua del mar que hierve: es roca que se funde.'], ['Las placas se separan ahí', 'Ahí las placas chocan; no se separan.']]); },
    function () { return p('Cuál es el orden', 'Las capas de la Tierra, de afuera hacia adentro.', 'Corteza, manto, núcleo externo e interno', 'De afuera hacia adentro: corteza, manto, núcleo externo y núcleo interno.', [['Manto, corteza, núcleo externo e interno', 'La corteza está por fuera del manto.'], ['Corteza, núcleo externo e interno, manto', 'El manto está entre la corteza y el núcleo externo.'], ['Corteza, manto, núcleo interno y externo', 'El interno es el del centro.']]); },
    function () { return p('Qué es una placa', 'Cocos es una; la Norteamericana es otra.', 'Cada pedazo de la capa rígida de la Tierra', 'Una placa es cada pedazo en que está partida la capa rígida de afuera.', [['Cada continente con sus islas', 'Una placa puede llevar continente y océano, o sólo océano.'], ['Cada grieta del suelo', 'La grieta donde el terreno se desliza es una falla.'], ['Cada capa del interior de la Tierra', 'Las capas son la corteza, el manto y los núcleos.']]); },
    function () { return p('Qué es la subducción', 'Pasa frente a la costa de Guerrero.', 'Una placa se hunde bajo otra', 'Subducción es que una placa se hunde bajo otra.', [['Dos placas se separan', 'Donde se separan hay una dorsal.'], ['La roca se dobla y sube', 'Eso es plegamiento.'], ['Dos placas se deslizan de lado', 'Eso es un límite transformante.']]); },
    function () { return p('Qué es una dorsal', 'Hay una a la mitad del Atlántico.', 'Una cordillera de suelo nuevo en el mar', 'En una dorsal las placas se separan, sube magma y se forma suelo nuevo.', [['La parte más honda del mar', 'Eso es una fosa, y está donde una placa se hunde.'], ['Una grieta por donde el terreno se desliza', 'Eso es una falla.'], ['Una fila de volcanes en un continente', 'Eso queda donde una placa se hunde.']]); },
    function () { return p('Qué es una fosa', 'Hay una frente a Acapulco.', 'Una zanja muy honda en el fondo del mar', 'La fosa queda donde una placa se dobla para hundirse.', [['Una cordillera en el fondo del mar', 'Eso es una dorsal.'], ['El hueco que deja un volcán', 'Eso es un cráter.'], ['Una grieta por donde el terreno se desliza', 'Eso es una falla.']]); }
  ];
  var QUIERE = [['Que las placas chocan', 'Convergente: van hacia el mismo punto y chocan.'], ['Que las placas se separan', 'Divergente: cada una se va para su lado.'], ['Que las placas se deslizan de lado', 'Transformante: pasan una junto a la otra.'], ['Que las placas no se mueven', 'Todas las placas se mueven, unos centímetros al año.']];
  SUELTAS.push(
    function () { return p('Cuál se hunde', 'Chocan una placa oceánica y una continental.', 'La oceánica', 'La oceánica es más densa: por eso se hunde.', [['La continental', 'La continental es menos densa y queda arriba.'], ['Se hunden las dos', 'Sólo se hunde la más densa.'], ['Ninguna se hunde', 'Eso pasa cuando chocan dos continentales.']]); },
    function () { return p('Dónde esperas una fila de volcanes', 'En tierra, cerca de una costa.', 'Donde se hunde una placa oceánica', 'La placa que se hunde suelta agua, la roca se funde y sube el magma.', [['Donde chocan dos continentales', 'Ahí se levanta una cordillera, casi sin volcanes.'], ['Donde se deslizan de lado', 'Ahí hay sismos, sin volcanes.'], ['Lejos de todos los límites', 'Los volcanes salen casi siempre junto a los límites.']]); },
    function () { return p('Dónde hay sismos, pero no volcanes', 'Piensa en California.', 'Donde se deslizan de lado', 'De lado no se hunde ninguna placa ni sube magma: hay sismos, sin volcanes.', [['Donde se hunde una placa', 'Ahí hay sismos y también volcanes.'], ['Donde se separan', 'Ahí sube magma.'], ['Lejos de todos los límites', 'Lejos de los límites casi no tiembla.']]); },
    function () { return p('Por qué casi no tiene volcanes', 'El Himalaya.', 'Ahí no se hunde ninguna placa oceánica', 'Sin una placa que se hunda y suelte agua, la roca de abajo no se funde.', [['Hace demasiado frío', 'El frío de la superficie no llega al magma.'], ['Las placas ya no se mueven', 'India sigue empujando a Asia.'], ['Es demasiado alto para el magma', 'El Pico de Orizaba pasa de 5,000' + NB + 'm y es un volcán.']]); },
    function () { return p('Cuánto mide de grueso', 'La corteza de la Tierra.', 'De 5 a 70' + NB + 'km', 'La corteza mide de 5 a 70' + NB + 'km: es la capa más delgada.', [['De 5 a 70' + NB + 'm', 'Son kilómetros, no metros.'], ['Unos 700' + NB + 'km', 'Es mucho más delgada: a lo más, unos 70' + NB + 'km.'], ['Casi 2,900' + NB + 'km', 'Eso mide el manto.']]); });
  function sigue() { var i = azar(3); return p('Qué capa sigue', 'De afuera hacia adentro, después ' + ['de la corteza', 'del manto', 'del núcleo externo'][i] + '.', CAPAS[i + 1][0], 'De afuera hacia adentro: corteza, manto, núcleo externo y núcleo interno.', otras(CAPAS, i + 1)); }
  function loQueAvanza() {
    var c = uno([['La placa de Cocos avanza 6' + NB + 'cm al año.', 6, 'avanza'], ['América se aleja de Europa 2.5' + NB + 'cm al año.', 2.5, 'se aleja']]), años = uno(c[1] === 6 ? [50, 100, 150, 200, 300, 500] : [40, 80, 120, 200, 400, 600]), cm = c[1] * años, m = cm / 100;
    return p('Cuánto ' + c[2] + ' en ' + años + ' años', c[0], metros(m), años + ' × ' + c[1] + ' = ' + miles(cm) + NB + 'cm, que son ' + metros(m) + '.', [[metros(cm), 'Ésos son centímetros; en metros se divide entre 100.'], [metros(m * 10), 'Un metro tiene 100' + NB + 'cm, no 10.'], [miles(m * 10) + NB + 'cm', metros(m) + ' son ' + miles(cm) + NB + 'cm.']]);
  }
  var PARES = [['El Himalaya y los Andes.', 'En los dos chocan placas', 'En los dos las placas chocan; en los Andes, además, una se hunde.', [['En los dos se hunde una placa', 'En el Himalaya no se hunde ninguna: las dos son continentales.'], ['En los dos las placas se separan', 'Donde se separan no se levantan cordilleras en tierra.'], ['En los dos las placas van de lado', 'De lado se deslizan en San Andrés.']]],
    ['Japón y la costa de Guerrero.', 'En los dos se hunde una placa', 'En los dos lugares una placa oceánica se hunde.', [['En los dos chocan continentes', 'Una de las placas es oceánica: por eso se hunde.'], ['En los dos las placas se separan', 'Se separan en las dorsales, como en Islandia.'], ['En los dos las placas van de lado', 'De lado se deslizan en San Andrés.']]],
    ['Islandia y el centro del Atlántico.', 'En los dos se separan las placas', 'La dorsal Mesoatlántica corre por el centro del Atlántico y pasa por Islandia.', [['En los dos se hunde una placa', 'Donde una se hunde hay una fosa, no una dorsal.'], ['En los dos chocan continentes', 'Dos continentales chocan en el Himalaya.'], ['En los dos las placas van de lado', 'De lado se deslizan en San Andrés.']]],
    ['San Andrés y el golfo de California.', 'En los dos las placas van de lado', 'En los dos la placa del Pacífico se desliza junto a la Norteamericana.', [['En los dos se hunde una placa', 'Ninguna se hunde; por eso no hay fila de volcanes.'], ['En los dos chocan continentes', 'No chocan: pasan una junto a la otra.'], ['En los dos se levantó una cordillera', 'Las cordilleras se levantan donde las placas chocan.']]]];
  registra('pl-limites', [
    [[1, 2], 4, function () { var s = uno(SITIOS); return de(HACEN, s[2], 'Qué hacen ahí las placas', s[1] + '.', s[3]); }],
    [[2, 3], 3, function () { var s = uno(SITIOS); return de(LIMITE, s[2], 'Qué límite hay', s[1] + '.', s[3] + ' ' + LIMITE[s[2]][1]); }],
    [[1, 2, 3], 4, function (n) { var s = uno(PISTAS); return n === 3 ? de(LIMITE, s[1], 'Qué límite es', s[0], s[2] + ' ' + LIMITE[s[1]][1]) : de(HACEN, s[1], 'Qué hacen las placas', s[0], s[2]); }],
    [[1, 2], 2, function () { var i = azar(4); return de(DEJA, i, 'Qué deja', ['Una placa oceánica choca con una continental.', 'Chocan dos placas continentales.', 'Dos placas se separan bajo el mar.', 'Dos placas se deslizan de lado.'][i],
      ['Como frente a Guerrero: una fosa en el mar y volcanes tierra adentro.', 'Como en el Himalaya: la roca se dobla y sube.', 'Como en el Atlántico: sube magma y se hace suelo nuevo.', 'Como en San Andrés: hay sismos, pero no sube magma.'][i]); }],
    [[1], 2, function () { var i = azar(4); return de(LIMITE, i, 'Cómo se llama ese límite', HACEN[i][0] + '.'); }],
    [[1, 2], 3, function () { var s = uno(SONCAPAS); return de(CAPAS, s[1], 'Qué capa de la Tierra es', s[0]); }], [[2, 3], 1, function () { var i = azar(4); return de(DEQUE, i, 'De qué es', CAPAS[i][0] + '.', CAPAS[i][1]); }],
    [[1, 2, 3], 6, function () { return uno(SUELTAS)(); }], [[2, 3], 3, dondePasa], [[1, 2], 2, sigue],
    [[1, 2, 3], 3, function () { var s = uno(sin(SITIOS, function (x) { return x[0] === 'Islandia'; })); return de(DEJA, s[2], 'Qué hay ahí', s[1] + '.', s[3]); }],
    [[1, 2], 2, function () { var i = azar(3); return de(QUIERE, i, 'Qué quiere decir', '«Límite ' + ['convergente', 'divergente', 'transformante'][i] + '».'); }], [[3], 2, cualNo], [[3], 4, loQueAvanza],
    [[3], 3, function () { var q = uno(PARES); return p('Qué tienen en común', q[0], q[1], q[2], q[3]); }]
  ]);

  /* ── Sismos y volcanes ── */
  var SUBE = ['Jalisco', 'Colima', 'Michoacán', 'Guerrero', 'Oaxaca', 'Chiapas'], CASI = ['Yucatán', 'Quintana Roo', 'Campeche', 'Tamaulipas'];
  function lejos(e) { return [e, e + ' está lejos de los límites entre placas.']; }
  function cerca(e) { return [e, 'Bajo la costa de ' + e + ' se hunde una placa.']; }
  function masTiembla(n) { var a = uno(SUBE); return p('En cuál tiembla más', n > 1 ? 'Compara estos cuatro estados.' : 'Sólo uno de estos estados está junto al límite de una placa.', a, cerca(a)[1], toma(CASI, 3).map(lejos)); }
  function menosTiembla() { var a = uno(CASI), b = Math.random() < .4 ? [['Baja California', 'En Baja California las placas se deslizan de lado.']] : []; return p('En cuál casi no tiembla', 'Tres de estos estados están junto al límite de una placa.', a, lejos(a)[1], b.concat(toma(SUBE, 3 - b.length).map(cerca))); }
  var CAUSA = [['Una placa se hunde bajo la costa', 'Eso pasa en el Pacífico, de Jalisco a Chiapas.'], ['Dos placas se deslizan de lado', 'Eso pasa en el golfo de California.'], ['Dos placas se separan', 'Eso pasa en las dorsales, a la mitad del océano.'], ['El calor que hace', 'El clima no provoca sismos.'], ['Un volcán que está por hacer erupción', 'Los sismos intensos son por las placas, no por los volcanes.']];
  function porQueTiembla() { var bc = Math.random() < .22, e = bc ? 'Baja California' : 'la costa de ' + uno(SUBE), i = bc ? 1 : 0; return p('Por qué tiembla ahí', 'En ' + e + '.', CAUSA[i][0], bc ? 'La placa del Pacífico se desliza junto a la Norteamericana.' : 'Una placa se hunde debajo de la Norteamericana; las orillas se atoran y de golpe brincan.', [CAUSA[1 - i], CAUSA[bc ? 3 : 2], CAUSA[4]]); }
  var PLACAS = [['Cocos y Norteamericana', 'Cocos se hunde bajo la Norteamericana, de Michoacán a Chiapas.'], ['Pacífico y Norteamericana', 'Ésas se deslizan de lado en el golfo de California.'], ['Rivera y Norteamericana', 'Rivera es la placa chica que se hunde frente a Jalisco.'], ['Cocos y Pacífico', 'Bajo la tierra de México, la otra placa es la Norteamericana.']];
  var TIPOVAPOR = [['Una fumarola', 'Una fumarola echa vapor y gases.'], ['Un géiser', 'Un géiser lanza un chorro de agua caliente.'], ['Aguas termales', 'En las aguas termales el agua caliente brota sin brincar.'], ['Una erupción', 'En una erupción salen lava, ceniza y rocas.']];
  var SECUND = [['Un géiser', 'El géiser es agua calentada por el magma.'], ['Las aguas termales', 'Las aguas termales son agua calentada por el magma.'], ['Una fumarola', 'La fumarola es vapor de agua calentada por el magma.']], DEERUP = [['La lava', 'La lava sale en una erupción.'], ['La ceniza', 'La ceniza sale en una erupción.'], ['Las rocas que lanza un volcán', 'Esas rocas salen en una erupción.']];
  var VOLC = [['El Paricutín', 'El Paricutín nació en 1943, en Michoacán.'], ['El Popocatépetl', 'El Popocatépetl mide 5,419' + NB + 'm y sigue echando ceniza.'], ['El Pico de Orizaba', 'El Pico de Orizaba mide 5,610' + NB + 'm: es la montaña más alta de México.'], ['El volcán de Colima', 'El volcán de Colima es el del oeste del Eje Volcánico.']];
  var SONVOLC = [['Nació en una milpa de Michoacán, en 1943.', 0], ['Es el más joven de los cuatro.', 0], ['Se apagó en 1952, a los nueve años de nacer.', 0], ['Es la montaña más alta de México.', 2], ['Mide 5,610' + NB + 'm.', 2], ['Es el más oriental de los cuatro: queda del lado del Golfo.', 2], ['Es el más occidental de los cuatro: queda del lado del Pacífico.', 3], ['Está junto a la Ciudad de México y a Puebla, y echa ceniza.', 1]];
  var RIESGO = [['El suelo blando', 'El suelo blando se sacude más y durante más tiempo que la roca.'], ['La construcción sin mantenimiento', 'Un edificio mal hecho o descuidado aguanta menos.'], ['Las laderas que se deslavan', 'Una ladera se puede deslavar con el sismo.']], NORIESGO = [['La altitud de la ciudad', 'Estar más alto no aumenta el riesgo.'], ['El calor o el frío que haga', 'El clima no cambia el riesgo en un sismo.'], ['El tamaño del estado', 'Un estado grande no se sacude más por ser grande.']];
  var TIEMBLAN = [
    function () { return p('Qué es una falla', 'En California hay una muy famosa, la de San Andrés.', 'Una fractura donde el terreno se desliza', 'Una falla es la fractura por donde se desliza el terreno.', [['Un volcán que ya se apagó', 'Un volcán es por donde sale magma.'], ['La parte más honda del mar', 'Eso es una fosa.'], ['Una cordillera bajo el mar', 'Eso es una dorsal.']]); },
    function () { return p('Por qué tiembla de golpe', 'Las placas se mueven todo el tiempo, muy despacio.', 'Se atoran, la roca se dobla y brinca', 'Las orillas se atoran, la roca se dobla y, de golpe, brinca: eso es un sismo.', [['Las placas se cansan y se frenan', 'Las placas no se detienen; lo que se atora es la orilla.'], ['El magma empuja y las rompe', 'La sacudida es el brinco de la roca atorada.'], ['Una placa cae hasta el núcleo', 'Las placas se hunden despacio; no caen.']]); },
    function () { return p('Qué placa se hunde', 'Frente a la costa de Oaxaca.', 'La de Cocos', 'Cocos se hunde bajo la Norteamericana, unos 6' + NB + 'cm al año.', [['La Norteamericana', 'La Norteamericana queda arriba: es la continental.'], ['La del Pacífico', 'La del Pacífico se desliza de lado, en el golfo de California.'], ['La de Rivera', 'Rivera, más chica, se hunde frente a Jalisco.']]); },
    function () { return p('Qué placa se hunde', 'Frente a Jalisco; es más chica que la de Cocos.', 'La de Rivera', 'Rivera es la placa chica que se hunde frente a Jalisco.', [['La Norteamericana', 'La Norteamericana queda arriba: es la continental.'], ['La del Pacífico', 'La del Pacífico se desliza de lado, en el golfo de California.'], ['La de Cocos', 'Cocos es la grande: se hunde más al sur.']]); },
    function () { return p('Por qué se sacudió más', 'En 1985, el centro de la Ciudad de México se movió cinco veces más que donde hay roca.', 'Está sobre el lodo de un antiguo lago', 'El suelo blando se sacude más y durante más tiempo que la roca.', [['Está más cerca del mar', 'El sismo empezó a unos 400' + NB + 'km, lejos de toda la ciudad.'], ['Está a mayor altitud', 'La altitud no aumenta el riesgo.'], ['Está al pie de un volcán', 'Los volcanes no hacen que el suelo se sacuda más.']]); },
    function () { return p('Hacia dónde va el Eje Volcánico', 'Es una franja de volcanes.', 'De oeste a este, de costa a costa', 'El Eje Volcánico cruza el país de oeste a este.', [['De norte a sur, por el Pacífico', 'Ésa es la Sierra Madre Occidental.'], ['De norte a sur, por el Golfo', 'Ésa es la Sierra Madre Oriental.'], ['Rodea la península de Yucatán', 'En Yucatán no hay volcanes: está lejos de los límites.']]); },
    function () { return p('Qué tienen en común', lista(toma(['el Popocatépetl', 'el Paricutín', 'el Pico de Orizaba', 'el volcán de Colima'], 3)).replace(/^e/, 'E') + '.', 'Están en el Eje Volcánico', 'Casi todos los volcanes activos de México están en el Eje Volcánico.', [['Están en la Sierra Madre Occidental', 'Están en la franja que cruza el centro, no en la del oeste.'], ['Los tres ya se apagaron', 'El Popocatépetl y el de Colima siguen activos.'], ['Nacieron en el siglo pasado', 'Sólo el Paricutín nació en el siglo XX.']]); },
    function () { return p('Qué calienta el agua', 'En los géiseres, las aguas termales y las fumarolas.', 'El magma que está abajo', 'El magma calienta el agua que está entre las rocas: es vulcanismo secundario.', [['El Sol', 'El Sol no calienta el agua que está bajo tierra.'], ['El roce entre las placas', 'La calienta el magma, no el roce.'], ['La lava que cae encima', 'Si hay lava es una erupción; esto pasa sin ella.']]); },
    function () { return p('En qué estado nació', 'El Paricutín.', 'Michoacán', 'El Paricutín nació en Michoacán, en una milpa.', [['Colima', 'En Colima está el volcán de Colima.'], ['Puebla', 'Junto a Puebla están el Popocatépetl y el Pico de Orizaba.'], ['Guerrero', 'Guerrero queda al sur del Eje Volcánico.']]); },
    function () { return p('Por qué hay volcanes en el centro', 'El Popocatépetl y el Paricutín están lejos de la costa.', 'Debajo hay una placa hundida y sube magma', 'La placa de Cocos avanza acostada y luego cae: ahí se funde la roca y sube el magma.', [['Ahí se separan dos placas', 'En el centro de México ninguna placa se separa.'], ['Es la parte más alta del país', 'La altitud no hace volcanes; al revés, ellos levantan el terreno.'], ['El suelo es el de un antiguo lago', 'Eso hace que se sacuda más, no que haya volcanes.']]); }
  ];
  // El mundo: el Cinturón de Fuego (los países de afuera quedan lejos del Pacífico) y las cinco placas de México
  var ENFUEGO = ['Chile', 'Japón', 'Filipinas', 'Nueva Zelanda', 'México'], AFUERA = ['Brasil', 'Egipto', 'Suecia', 'Sudáfrica', 'Nigeria'];
  function enElCinturon(n) { var e = uno(ENFUEGO); return p('Qué país está en el Cinturón de Fuego', n > 1 ? 'Compara estos cuatro países.' : 'Sólo uno de estos países está a la orilla del Pacífico.', e, e + ' está a la orilla del Pacífico, en el Cinturón de Fuego.', toma(AFUERA, 3).map(function (q) { return [q, q + ' queda lejos del océano Pacífico.']; })); }
  var DEMEXICO = [['La de Cocos', 'Cocos se hunde frente a la costa, de Michoacán a Chiapas.'], ['La de Rivera', 'Rivera se hunde frente a Jalisco.'], ['La del Pacífico', 'La del Pacífico lleva la península de Baja California.'], ['La del Caribe', 'La del Caribe queda junto a Chiapas.'], ['La Norteamericana', 'La Norteamericana lleva casi todo México.']];
  var LEJANAS = [['La de Nazca', 'Nazca está frente a América del Sur.'], ['La Africana', 'La Africana queda del otro lado del Atlántico.'], ['La Euroasiática', 'La Euroasiática lleva a Europa y a casi toda Asia.']];
  function noToca() { var e = uno(LEJANAS); return p('Qué placa no toca a México', 'En México se encuentran cinco placas; una de éstas no es de ellas.', e[0], e[1], toma(DEMEXICO, 3)); }
  TIEMBLAN.push(
    function () { return p('Cómo se llama esa zona', 'Rodea al océano Pacífico; ahí ocurre la mayoría de los sismos del mundo.', 'El Cinturón de Fuego', 'El Cinturón de Fuego rodea al Pacífico: ahí ocurren dos de cada tres sismos de magnitud 5.5 o más.', [['El Eje Volcánico', 'El Eje Volcánico cruza México, de oeste a este.'], ['La dorsal Mesoatlántica', 'Esa dorsal corre por el centro del Atlántico.'], ['La falla de San Andrés', 'San Andrés es una sola falla, en California.']]); },
    function () { return p('Dónde ocurren casi todos los sismos', 'En un mapa del mundo, los puntos de los sismos forman líneas.', 'Junto a los límites entre placas', 'Nueve de cada diez ocurren junto a un límite: ahí las placas se atoran y brincan.', [['En el centro de las placas', 'Ahí casi no tiembla: está lejos de los límites.'], ['Donde hace más calor', 'El clima no provoca sismos.'], ['En las costas de todos los mares', 'No en todas: en la costa de Brasil casi no tiembla.']]); });
  function casiNo() { var e = uno(CASI); return p('Por qué casi no tiembla ahí', 'En ' + e + '.', 'Está lejos de los límites', e + ' está lejos de donde se encuentran las placas.', [['Es un terreno plano', 'La forma del terreno no decide si tiembla.'], ['No tiene volcanes', 'Tampoco hay en la costa de Oaxaca y ahí sí tiembla.'], ['Está cerca del nivel del mar', 'Acapulco también, y ahí tiembla mucho.']]); }
  function alturas() {
    return uno([
      function () { return p('Cuánto más alto es', 'El Pico de Orizaba mide 5,610' + NB + 'm y el Popocatépetl, 5,419' + NB + 'm.', '191' + NB + 'm', '5,610 − 5,419 = 191' + NB + 'm.', [['209' + NB + 'm', 'Revisa la resta: 5,610 − 5,419.'], ['1,191' + NB + 'm', 'Los dos pasan de 5,000' + NB + 'm: la diferencia es chica.'], ['291' + NB + 'm', 'Revisa la resta en las centenas.']]); },
      function () { return p('Cuánto creció', 'El Paricutín medía 30' + NB + 'm el primer día y 424' + NB + 'm al apagarse.', '394' + NB + 'm', '424 − 30 = 394' + NB + 'm.', [['454' + NB + 'm', 'Se resta, no se suma.'], ['424' + NB + 'm', 'Ésa es la altura final; ya tenía 30' + NB + 'm.'], ['124' + NB + 'm', 'Revisa la resta: 424 − 30.']]); },
      function () { return p('Cuántos años estuvo activo', 'El Paricutín nació en 1943 y se apagó en 1952.', '9 años', '1952 − 1943 = 9 años.', [['19 años', 'Revisa la resta: 1952 − 1943.'], ['11 años', 'Revisa la resta: 1952 − 1943.'], ['1 año', 'Al año ya medía 336' + NB + 'm, pero siguió activo.']]); }
    ])();
  }
  function edificio() {
    var c = uno([['Los cuatro edificios son iguales y pasa el mismo sismo.', 'El que está sobre el antiguo lago', RIESGO[0][1], [['El que está sobre roca', 'La roca se mueve menos que el suelo blando.'], ['El que está a mayor altitud', NORIESGO[0][1]], ['El que está más al norte', 'Estar al norte o al sur no decide; decide el suelo.']]],
      ['Las cuatro casas están sobre el mismo suelo y pasa el mismo sismo.', 'La que tiene grietas y nadie la repara', RIESGO[1][1], [['La que está en el terreno más plano', 'El terreno plano no se deslava.'], ['La que está a mayor altitud', NORIESGO[0][1]], ['La que da al sur', 'Hacia dónde da la casa no cambia el riesgo.']]],
      ['Son cuatro casas iguales y pasa el mismo sismo.', 'La que está al pie de una ladera suelta', RIESGO[2][1], [['La que está sobre roca, en lo plano', 'La roca se mueve menos y ahí nada se deslava.'], ['La que está a mayor altitud', NORIESGO[0][1]], ['La que está lejos del mar', 'Un sismo se puede sentir muy lejos de la costa.']]]]);
    return p('Cuál corre más riesgo', c[0], c[1], c[2], c[3]);
  }
  registra('pl-tiembla', [
    [[1, 2], 4, masTiembla], [[1, 2, 3], 4, menosTiembla], [[1, 2, 3], 3, porQueTiembla], [[1, 2, 3], 2, casiNo],
    [[2, 3], 3, function () { var c = uno([['Frente a la costa de Guerrero.', 0], ['Frente a la costa de Oaxaca.', 0], ['Frente a la costa de Chiapas.', 0], ['Frente a la costa de Michoacán.', 0], ['Frente a Jalisco, donde se hunde una placa chica.', 2], ['En el golfo de California.', 1], ['Junto a Baja California.', 1]]); return de(PLACAS, c[1], 'Qué placas se encuentran', c[0]); }],
    [[1, 2], 3, function () { var c = uno([['De una grieta salen vapor y gases.', 0], ['Un chorro de agua caliente brinca cada cierto tiempo.', 1], ['Brota agua caliente y la gente se baña ahí.', 2], ['Salen lava, ceniza y rocas.', 3]]); return de(TIPOVAPOR, c[1], 'Qué es', c[0]); }],
    [[1, 2, 3], 2, function () { var a = uno(SECUND); return p('Cuál es vulcanismo secundario', 'Es agua calentada por el magma, sin erupción.', a[0], a[1], DEERUP); }],
    [[2, 3], 2, function () { var a = uno(DEERUP); return p('Cuál no es vulcanismo secundario', 'Tres son agua calentada por el magma.', a[0], a[1], SECUND); }],
    [[1, 2, 3], 4, function () { var s = uno(SONVOLC); return de(VOLC, s[1], 'Qué volcán es', s[0]); }],
    [[1, 2, 3], 6, function () { return uno(TIEMBLAN)(); }], [[1, 2], 3, enElCinturon], [[2, 3], 2, noToca], [[2, 3], 3, edificio], [[3], 3, alturas],
    [[1, 2, 3], 2, function () { var a = uno(RIESGO); return p('Qué aumenta el riesgo en un sismo', 'Sólo una de estas cosas lo aumenta.', a[0], a[1], NORIESGO); }],
    [[2, 3], 2, function () { var a = uno(NORIESGO); return p('Qué no aumenta el riesgo en un sismo', 'Las otras tres sí lo aumentan.', a[0], a[1], RIESGO); }]
  ]);

  /* ── Las sierras ── */
  var SIERRAS = [
    ['Occidental', 'La Occidental', 'Al oeste, paralela al Pacífico', ['Sonora', 'Chihuahua', 'Sinaloa', 'Durango', 'Nayarit', 'Zacatecas'], 'La Sierra Madre Occidental'],
    ['Oriental', 'La Oriental', 'Al este, paralela al Golfo', ['Coahuila', 'Nuevo León', 'Tamaulipas', 'San Luis Potosí', 'Querétaro', 'Hidalgo', 'Veracruz'], 'La Sierra Madre Oriental'],
    ['del Sur', 'La del Sur', 'Al sur, junto al Pacífico', ['Guerrero', 'Oaxaca'], 'La Sierra Madre del Sur'],
    ['Eje', 'El Eje Volcánico', 'Por el centro, de costa a costa', ['Estado de México', 'Ciudad de México', 'Morelos', 'Tlaxcala'], 'El Eje Volcánico'],
    ['Baja', 'La de Baja California', 'A lo largo de una península', ['Baja California', 'Baja California Sur'], 'La Sierra de Baja California'],
    ['Chiapas', 'La de Chiapas', 'Al sureste, junto al Pacífico', ['Chiapas'], 'La Sierra Madre de Chiapas']
  ];
  // Hay estados por los que pasa más de una (INEGI): esa segunda sierra nunca se ofrece como falsa.
  var TAMBIEN = { 'Durango': [1], 'Zacatecas': [1], 'Nayarit': [2, 3], 'Querétaro': [3], 'Hidalgo': [3], 'Veracruz': [2, 3, 5], 'Guerrero': [3], 'Oaxaca': [3, 5], 'Estado de México': [2], 'Morelos': [2] };
  function toca(i, e) { return SIERRAS[i][3].indexOf(e) >= 0 || (TAMBIEN[e] || []).indexOf(i) >= 0; }
  // Los estados por los que de seguro no pasa la sierra i.
  function fuera(i) { return [].concat.apply([], SIERRAS.map(function (s) { return s[3]; })).filter(function (e) { return !toca(i, e); }); }
  var VIAJES = [['Durango', 'Mazatlán', 0], ['Hermosillo', 'Ciudad Juárez', 0], ['Hidalgo del Parral', 'Culiacán', 0], ['Saltillo', 'Monterrey', 1], ['Matehuala', 'Ciudad Victoria', 1], ['Pachuca', 'Huejutla', 1, 3], ['Chilpancingo', 'Acapulco', 2], ['Oaxaca', 'Huatulco', 2], ['Iguala', 'Zihuatanejo', 2], ['Toluca', 'la Ciudad de México', 3], ['Toluca', 'Cuernavaca', 3], ['Loreto', 'Ciudad Constitución', 4], ['Arriaga', 'Tuxtla Gutiérrez', 5]];
  var VA = SIERRAS.map(function (s) { return s[4] + ' va ' + s[2].charAt(0).toLowerCase() + s[2].slice(1) + '.'; });
  // Tres falsas para la sierra i: siempre va una de las que más se le parecen.
  var PARECE = [[1, 2], [0, 3], [3, 5], [2, 1], [0, 5], [2, 3]];
  function falsas(i, col, no) { function vale(j) { return j !== i && !(no && no(j)); } var a = uno(PARECE[i].filter(vale).concat(PARECE[i].some(vale) ? [] : [0, 1, 2, 3, 4, 5].filter(vale))), r = toma([0, 1, 2, 3, 4, 5].filter(function (j) { return vale(j) && j !== a; }), 2); return [a].concat(r).map(function (j) { return [SIERRAS[j][col], VA[j]]; }); }
  function viaje(n) { var v = uno(VIAJES), ida = Math.random() < .5, a = ida ? v[0] : v[1], b = ida ? v[1] : v[0]; return p('Qué sierra cruzas', 'Vas de ' + a + ' a ' + b + '.', SIERRAS[v[2]][1], VA[v[2]], falsas(v[2], 1, function (j) { return j === v[3]; })); }
  function conArt(e) { return (e === 'Estado de México' ? 'el ' : e === 'Ciudad de México' ? 'la ' : '') + e; }
  function porEstados(k) { return function () { var i = uno(k > 2 ? [0, 0, 1, 1, 1, 3] : [0, 0, 1, 1, 2, 3, 3]), e = toma(SIERRAS[i][3], k); return p('Qué sierra es', 'Pasa por ' + lista(e.map(conArt)) + '.', SIERRAS[i][1], VA[i], falsas(i, 1, function (j) { return e.every(function (x) { return toca(j, x); }); })); }; }
  function porAhi() { var i = uno([0, 0, 0, 1, 1, 1, 2, 3, 3]), e = uno(SIERRAS[i][3].filter(function (x) { return (TAMBIEN[x] || []).length < 3; })); return p('Qué sierra pasa por ahí', 'Estás en ' + conArt(e) + '.', SIERRAS[i][1], VA[i], falsas(i, 1, function (j) { return toca(j, e); })); }
  function dueño(e) { for (var i = 0; i < 6; i++) if (SIERRAS[i][3].indexOf(e) >= 0) return SIERRAS[i][4]; }
  function estadoNo() { var i = uno([0, 0, 1, 1, 3]), si = toma(SIERRAS[i][3], 3), no = uno(fuera(i)); return p('Por qué estado no pasa', SIERRAS[i][4] + '.', no, 'Por ' + conArt(no) + ' pasa otra: ' + dueño(no).replace(/^(La|El)/, function (x) { return x.toLowerCase(); }) + '.', si.map(function (e) { return [e, 'Por ' + conArt(e) + ' sí pasa.']; })); }
  function estadoSi() { var i = uno([0, 0, 1, 1, 2, 3]), si = uno(SIERRAS[i][3]), no = toma(fuera(i), 3); return p('Por qué estado pasa', SIERRAS[i][4] + '.', si, VA[i], no.map(function (e) { return [e, 'Por ' + conArt(e) + ' pasa otra: ' + dueño(e).replace(/^(La|El)/, function (x) { return x.toLowerCase(); }) + '.']; })); }
  function enQueViaje() { var v = uno(VIAJES), otros = toma(VIAJES.filter(function (x) { return x[2] !== v[2] && x[3] !== v[2]; }), 3); function s(x) { return 'De ' + x[0] + ' a ' + x[1]; } return p('En qué viaje la cruzas', SIERRAS[v[2]][4] + '.', s(v), VA[v[2]], otros.map(function (x) { return [s(x), 'Ahí cruzas otra: ' + SIERRAS[x[2]][4].replace(/^(La|El)/, function (q) { return q.toLowerCase(); }) + '.']; })); }
  var RUMBO = [['Oeste', '«Occidental» es oeste, por donde se mete el Sol.'], ['Este', '«Oriental» es este, por donde sale el Sol.'], ['Norte', 'El norte es «septentrional».'], ['Sur', 'El sur es «meridional».']];
  var QUEDA = [
    function () { return p('Qué hay entre las dos', 'La Sierra Madre Occidental y la Oriental.', 'La Altiplanicie Mexicana', 'Las sierras rodean la Altiplanicie, que es alta y plana.', [['La Depresión del Balsas', 'El Balsas queda entre el Eje Volcánico y la Sierra Madre del Sur.'], ['La Llanura Costera del Golfo', 'Esa llanura queda entre la Oriental y el Golfo.'], ['El golfo de California', 'El golfo queda entre Sonora y la península.']]); },
    function () { return p('Qué hay entre los dos', 'El Eje Volcánico y la Sierra Madre del Sur.', 'La Depresión del Balsas', 'El Balsas es una depresión: está más bajo que todo lo que lo rodea.', [['La Altiplanicie Mexicana', 'La Altiplanicie queda entre la Occidental y la Oriental.'], ['La Llanura Costera del Golfo', 'Esa llanura queda junto al Golfo.'], ['El golfo de California', 'El golfo queda al noroeste.']]); },
    function () { return p('Qué hay entre las dos', 'La Sierra Madre Oriental y el golfo de México.', 'La Llanura Costera del Golfo', 'La llanura es baja y plana, y está junto al mar.', [['La Altiplanicie Mexicana', 'La Altiplanicie queda del otro lado de la sierra.'], ['La Depresión del Balsas', 'El Balsas queda al sur del Eje Volcánico.'], ['El Eje Volcánico', 'El Eje Volcánico cruza por el centro.']]); }
  ];
  registra('pl-sierras', [
    [[1, 2, 3], 5, viaje], [[1, 2], 4, porAhi], [[2, 3], 4, porEstados(3)], [[1, 2], 3, porEstados(2)], [[1, 2, 3], 3, estadoSi], [[2, 3], 4, estadoNo], [[3], 5, enQueViaje],
    [[1, 2], 3, function () { var i = uno([0, 1, 2, 3, 5]); return Math.random() < .5 ? p('Por dónde va', SIERRAS[i][4] + '.', SIERRAS[i][2], VA[i], falsas(i, 2)) : p('Qué sierra es', 'Va ' + SIERRAS[i][2].charAt(0).toLowerCase() + SIERRAS[i][2].slice(1) + '.', SIERRAS[i][1], VA[i], falsas(i, 1)); }],
    [[1], 1, function () { var i = azar(2); return de(RUMBO, i, 'Qué quiere decir', ['«Occidental», como en Sierra Madre Occidental.', '«Oriental», como en Sierra Madre Oriental.'][i]); }], [[1, 2, 3], 2, function () { return uno(QUEDA)(); }]
  ]);

  /* ── Las formas del relieve ── */
  var FORMAS = [['Montaña', 'Una montaña es alta y tiene cima.'], ['Meseta', 'Una meseta es alta y plana.'], ['Llanura', 'Una llanura es baja y plana.'], ['Depresión', 'Una depresión está más baja que todo lo que la rodea.']];
  function inventado() {
    var i = azar(4), a = 100 * (15 + azar(12)), b = 10 * (1 + azar(9)), c = 100 * (2 + azar(4)), d = c + 100 * (14 + azar(8)), h = 100 * (30 + azar(20)) + 10 * azar(10);
    return de(FORMAS, i, 'Qué forma es', [uno(['El terreno sube hasta una cima de ' + metros(h) + '.', 'Tiene laderas y una punta, a ' + metros(h) + '.']), uno(['Es un terreno plano y extenso, a ' + metros(a) + '.', 'Subiste ' + metros(a) + ' y arriba todo es plano.']), uno(['Es un terreno plano, a ' + metros(b) + ' sobre el mar.', 'Junto a la costa todo es plano, a ' + metros(b) + '.']), uno(['El fondo está a ' + metros(c) + ' y todo alrededor, a más de ' + metros(d) + '.', 'Bajas a ' + metros(c) + ' y te rodean montañas de ' + metros(d) + '.'])][i]);
  }
  var LUGAR = [['El Pico de Orizaba.', 0], ['La zona del Balsas, más baja que todo lo que la rodea.', 3], ['El centro del país: alto y plano, entre dos sierras.', 1], ['La costa de Tamaulipas y Veracruz: baja y plana.', 2], ['El terreno del río Amazonas.', 2], ['El terreno del río Misisipi.', 2], ['El terreno del río Ganges.', 2], ['El Popocatépetl.', 0]];
  var MUNDO = [['El Himalaya', 'Asia', 'm'], ['Los Andes', 'América del Sur', 'm'], ['Las Rocosas', 'América del Norte', 'm'], ['Los Alpes', 'Europa', 'm'], ['La llanura del Ganges', 'Asia', 'l'], ['La llanura del Amazonas', 'América del Sur', 'l'], ['La llanura del Misisipi', 'América del Norte', 'l'], ['La llanura del Yangtsé', 'Asia', 'l']], PARTES = ['Asia', 'América del Sur', 'América del Norte', 'Europa'];
  function dice(x) { return x[0] + (/^(Los|Las)/.test(x[0]) ? ' están en ' : ' está en ') + x[1] + '.'; }
  function donde() { var x = uno(MUNDO); return p('Dónde está', x[0] + '.', 'En ' + x[1], dice(x), PARTES.filter(function (q) { return q !== x[1]; }).map(function (q) { var y = uno(MUNDO.filter(function (z) { return z[1] === q; })); return ['En ' + q, dice(y)]; })); }
  function cualMontaña() { var L = MUNDO.slice(0, 4), i = azar(4); return p('Qué cordillera está ahí', 'En ' + L[i][1] + '.', L[i][0], dice(L[i]), otras(L, i).map(function (x) { return [x[0], dice(x)]; })); }
  var DISTINGUE = [
    ['Una meseta y una llanura.', 'La meseta está alta y la llanura, baja', 'Las dos son planas; la meseta está alta.', [['La meseta tiene cima y la llanura, no', 'La que tiene cima es la montaña.'], ['La llanura está alta y la meseta, baja', 'Es al revés.'], ['La llanura es plana y la meseta, no', 'Las dos son planas.']]],
    ['Una montaña y una meseta.', 'La montaña tiene cima y la meseta es plana', 'Las dos son altas; la meseta es plana arriba.', [['La montaña es alta y la meseta, baja', 'Las dos son altas.'], ['La meseta tiene cima y la montaña, no', 'Es al revés.'], ['La montaña está junto al mar y la meseta, no', 'Eso no las distingue.']]],
    ['Una llanura y una depresión.', 'La depresión está rodeada de tierra más alta', 'La depresión está más baja que todo lo que la rodea.', [['La llanura está rodeada de tierra más alta', 'Es al revés.'], ['La depresión siempre está bajo el mar', 'La del Balsas está a unos 500' + NB + 'm sobre el nivel del mar.'], ['La llanura es alta y la depresión, baja', 'La llanura también es baja.']]]];
  function bajada() { var a = 100 * (18 + azar(8)), b = 100 * (2 + azar(5)), r = uno([['Vas de una meseta a ' + metros(a) + ' a una depresión a ' + metros(b) + '.', 'Cuánto bajas'], ['Vas de una depresión a ' + metros(b) + ' a una meseta a ' + metros(a) + '.', 'Cuánto subes']]); return p(r[1], r[0], metros(a - b), miles(a) + ' − ' + miles(b) + ' = ' + metros(a - b) + '.', [[metros(a + b), 'Se resta, no se suma.'], [metros(a), 'Ésa es la altitud de la meseta; la depresión no está en cero.'], [metros(a - b + uno([100, -100])), 'Revisa la resta: ' + miles(a) + ' − ' + miles(b) + '.']]); }
  var PIENSA = [
    function () { return p('Por qué vive ahí tanta gente', 'En las llanuras del ' + uno(['Ganges', 'Yangtsé']) + ', en Asia.', 'Es plano y hay agua para sembrar', 'En lo plano y con agua es más fácil sembrar, construir y moverse.', [['Es alto y no hace calor', 'Las llanuras son bajas.'], ['Hay volcanes que dan calor', 'Lo que atrae es el terreno plano y el agua.'], ['Está lejos de los ríos y no se inunda', 'Es al revés: vive junto a los ríos.']]); },
    function () { return p('Dónde es más fácil sembrar', 'Comparas cuatro lugares.', 'En una llanura con un río', 'Terreno plano y agua: por eso las llanuras están tan pobladas.', [['En la ladera de una montaña', 'En la ladera la tierra se deslava y cuesta trabajo sembrar.'], ['En una cumbre con nieve', 'Con nieve casi nada crece.'], ['En una meseta sin agua', 'Es plana, pero sin agua no se da la siembra.']]); },
    function () { return p('Cómo se formó', 'El Himalaya.', 'Chocaron dos placas continentales', 'India chocó con Asia, la roca se plegó y se levantó la cordillera.', [['Se separaron dos placas', 'Al separarse se forma suelo nuevo en el mar.'], ['Una placa se hundió y salió magma', 'En el Himalaya no se hunde ninguna y casi no hay volcanes.'], ['Dos placas se deslizaron de lado', 'De lado queda una falla, no una cordillera.']]); },
    function () { return p('Cuál está a mayor altitud', 'Todos están en México.', 'La Altiplanicie Mexicana', 'La Altiplanicie va de unos 1,000' + NB + 'm en el norte a más de 2,000 en el sur.', [['La Llanura Costera del Golfo', 'Casi toda está a menos de 200' + NB + 'm.'], ['El fondo del Balsas', 'Está entre 200 y 500' + NB + 'm.'], ['La playa de Acapulco', 'Está al nivel del mar.']]); },
    function () { return p('Qué es el relieve', 'Lo ves cuando viajas por carretera.', 'Las formas de la superficie de la Tierra', 'El relieve son las formas de la superficie: montañas, mesetas, llanuras y depresiones.', [['Las capas del interior de la Tierra', 'Ésas son la corteza, el manto y los núcleos.'], ['El clima de cada lugar', 'El clima es la lluvia y la temperatura.'], ['Las placas que se mueven', 'Las placas levantan montañas, pero el relieve son las formas.']]); },
    function () { return p('Qué dos preguntas te haces', 'Para reconocer una forma del relieve.', 'Qué tan alto está y qué tan plano es', 'Con la altitud y lo plano distingues las cuatro formas.', [['Qué clima tiene y quién vive ahí', 'Eso no dice qué forma tiene el terreno.'], ['De qué roca es y cuánto pesa', 'La roca no decide la forma.'], ['En qué país está y cómo se llama', 'El nombre no te dice la forma.']]); }
  ];
  registra('pl-relieve', [
    [[1, 2, 3], 6, inventado], [[1, 2], 4, function () { var x = uno(LUGAR); return de(FORMAS, x[1], 'Qué forma del relieve es', x[0]); }],
    [[1, 2, 3], 4, donde], [[1, 2], 2, cualMontaña], [[2, 3], 3, function () { var q = uno(DISTINGUE); return p('En qué se distinguen', q[0], q[1], q[2], q[3]); }], [[3], 5, bajada], [[1, 2, 3], 4, function () { return uno(PIENSA)(); }],
    [[1], 2, function () { var i = azar(4); return de(FORMAS, i, 'Qué forma es', ['Alta y con cima.', 'Alta y plana.', 'Baja y plana.', 'Más baja que todo lo que la rodea.'][i]); }]
  ]);
})();
