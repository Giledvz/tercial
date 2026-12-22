/*
 * ejercicios-mitosis.js — generadores de Biología, «Mitosis y meiosis», para la práctica sin fin y el reto de la tele.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. La pregunta (meta.ask) va
 * sin signos: la práctica le pone los dos puntos. Cuatro generadores, con tres niveles cada uno:
 *
 *   mit-fases     reconocer la fase por lo que pasa, qué pasa en cada una, cuál sigue y en qué orden van. Los errores: lo que
 *                 en realidad pasa en la fase que se escogió.
 *   mit-cuenta    cromosomas y cromátidas en cada fase, con especies de verdad; en el nivel 3, la meiosis y la cuenta al revés.
 *                 Todo se calcula con cuenta(2n, fase): aquí no hay resultados escritos a mano. Los errores: reducir en la
 *                 mitosis, contar cromátidas por cromosomas y no contar cada cromátida suelta.
 *   mit-cual      ¿mitosis o meiosis?: por el caso, por lo que sale y por lo que hace cada una.
 *   mit-meiosis   las fases de la meiosis, las palabras (homólogos, haploide, entrecruzamiento) y sus porqués.
 *
 * En una tanda no se repite un enunciado (memoria de nueve). En el nivel 2, que usa el reto, la pregunta y el enunciado juntos
 * no pasan de 120 caracteres; una opción, de 45, y los pasos juntos, de 170.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var TEMA = 'Mitosis y meiosis';

  /* ---------- Azar y armado (como en ejercicios-mendel.js) ---------- */
  function azar(l) { return l[Math.floor(Math.random() * l.length)]; }
  function barajar(l) { var a = l.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function largo(h) { return String(h).replace(/<[^>]+>/g, '').length; }
  // falsas: [[texto, error], …]. Se escogen tres distintas de la correcta y entre sí.
  function armar(ask, enunciado, correcta, falsas, pasos, clave) {
    var vistas = {}, malas = [];
    vistas[correcta] = true;
    barajar(falsas).forEach(function (f) { if (malas.length === 3 || vistas[f[0]]) return; vistas[f[0]] = true; malas.push(f); });
    function val(h) { return { k: 't:' + h, h: h }; }
    return {
      enunciado: enunciado, correcta: val(correcta),
      opciones: barajar([{ val: val(correcta), ok: true }].concat(malas.map(function (f) { return { val: val(f[0]), ok: false, err: f[1] }; }))),
      meta: { tema: TEMA, texto: true, ask: ask, pasos: pasos, datos: { claves: [clave] } }
    };
  }
  function cabeEnReto(e) {
    return largo(e.meta.ask) + largo(e.enunciado) <= 120 && largo(e.meta.pasos.join(' ')) <= 170 && e.opciones.every(function (o) { return largo(o.val.h) <= 45; });
  }
  var EN_LA_LECCION = { 'cuenta:humano:mitosis:hija:c': true };       // la pregunta con la que empieza la lección
  var recientes = [];
  function sinRepetir(arma) {
    return function (nivel) {
      var e, k = 0;
      do { e = arma(nivel); k++; } while (k < 60 && (e.opciones.length !== 4 || EN_LA_LECCION[e.meta.datos.claves[0]] ||
        recientes.indexOf(e.meta.ask + '|' + e.enunciado) >= 0 || (nivel === 2 && !cabeEnReto(e))));
      recientes.push(e.meta.ask + '|' + e.enunciado);
      if (recientes.length > 9) recientes.shift();
      return e;
    };
  }
  function pesos(pares) { var s = 0, r = Math.random() * pares.reduce(function (a, p) { return a + p[0]; }, 0); for (var i = 0; i < pares.length; i++) { s += pares[i][0]; if (r < s) return pares[i][1]; } return pares[0][1]; }

  /* =====================================================================
     Las fases
     ===================================================================== */
  // hace: qué pasa (opción); es: la fase en una frase, para explicar un error; pistas: cómo se reconoce
  var FASES = [
    { id: 'g1', n: 'Fase G1', en: 'En la fase G1', hace: 'La célula crece, sin copiar su ADN', es: 'la célula crece y cada cromosoma tiene un solo hilo',
      pistas: ['La célula crece y todavía no copia su ADN.', 'Cada cromosoma es un solo hilo, sin copia.', 'La célula acaba de nacer y hace su trabajo de siempre.'] },
    { id: 's', n: 'Fase S', en: 'En la fase S', hace: 'Se copia el ADN', es: 'se copia el ADN',
      pistas: ['Junto a cada hilo de ADN se forma otro idéntico.', 'Las cromátidas pasan de 46 a 92, y los cromosomas siguen siendo 46.', 'Cada cromosoma pasa de tener una cromátida a tener dos.'] },
    { id: 'g2', n: 'Fase G2', en: 'En la fase G2', hace: 'La célula revisa la copia de su ADN', es: 'el ADN ya está copiado y la célula revisa la copia',
      pistas: ['El ADN ya está copiado y la célula revisa que no haya errores.', 'La célula ya tiene todo doble, pero los cromosomas todavía no se ven.', 'Es lo último que hace la célula antes de empezar la mitosis.'] },
    { id: 'pro', n: 'Profase', en: 'En la profase', hace: 'Aparecen los cromosomas en X', es: 'aparecen los cromosomas y se deshace la envoltura del núcleo',
      pistas: ['El ADN se enrolla y ya se ven los cromosomas en X.', 'La envoltura del núcleo empieza a deshacerse.', 'Los centrosomas se van a los polos y se forma el huso.'] },
    { id: 'meta', n: 'Metafase', en: 'En la metafase', hace: 'Los cromosomas se forman en el centro', es: 'los cromosomas están en fila, en el centro, con sus cromátidas unidas',
      pistas: ['Los cromosomas se alinean en la placa ecuatorial.', 'Los cromosomas están en fila, con sus dos cromátidas unidas.', 'Cada cromosoma está sujeto desde los dos polos y no avanza hacia ninguno.'] },
    { id: 'ana', n: 'Anafase', en: 'En la anafase', hace: 'Se separan las cromátidas hermanas', es: 'las cromátidas hermanas se separan',
      pistas: ['Las cromátidas hermanas van hacia polos opuestos.', 'Las fibras del huso jalan una cromátida a cada polo.', 'Los cromosomas de la célula pasan de 46 a 92.'] },
    { id: 'telo', n: 'Telofase', en: 'En la telofase', hace: 'Se forman dos núcleos nuevos', es: 'se forma un núcleo en cada polo, pero sigue siendo una sola célula',
      pistas: ['Hay dos núcleos, pero todavía es una sola célula.', 'Se forma una envoltura alrededor de cada juego de cromosomas.', 'Los cromosomas ya llegaron a los polos y se desenrollan.'] },
    { id: 'cito', n: 'Citocinesis', en: 'En la citocinesis', hace: 'El citoplasma se parte en dos', es: 'el citoplasma se parte y quedan dos células',
      pistas: ['La membrana se estrangula por la mitad y quedan dos células.', 'El citoplasma se reparte entre las dos células hijas.'] }
  ];
  function fase(id) { return FASES.filter(function (f) { return f.id === id; })[0]; }
  // Las vecinas confunden más: de siete, las cuatro más cercanas en el ciclo
  function vecinas(f) { var k = FASES.indexOf(f); return FASES.filter(function (x) { return x !== f; }).sort(function (a, b) { return Math.abs(FASES.indexOf(a) - k) - Math.abs(FASES.indexOf(b) - k); }).slice(0, 5); }
  function deFase(f) { return f.en.replace(/^En /, '').replace(/^la /, 'de la '); }         // «de la metafase»
  function reconoce(nivel) {
    var f = azar(nivel === 1 ? [3, 4, 5, 6, 7, 1].map(function (i) { return FASES[i]; }) : FASES), p = azar(f.pistas);
    return armar('Qué fase es', p, f.n, vecinas(f).map(function (x) { return [x.n, x.en + ', ' + x.es + '.']; }), ['Es ' + f.en.replace(/^En /, '') + ': ' + f.es + '.'], 'fase:' + f.id);
  }
  function quePasa() {
    var f = azar(FASES);
    return armar('Qué pasa en esta fase', f.n + '.', f.hace, vecinas(f).map(function (x) { return [x.hace, 'Eso pasa ' + x.en.toLowerCase().replace('fase g1', 'fase G1').replace('fase s', 'fase S').replace('fase g2', 'fase G2') + '.']; }),
      [f.en + ', ' + f.es + '.'], 'pasa:' + f.id);
  }
  function queSigue(nivel) {
    var k = 1 + Math.floor(Math.random() * (FASES.length - 2)), antes = Math.random() < 0.4, f = FASES[k], r = FASES[antes ? k - 1 : k + 1];
    var falsas = FASES.filter(function (x) { return x !== r; }).sort(function (a, b) { return Math.abs(FASES.indexOf(a) - k) - Math.abs(FASES.indexOf(b) - k); }).slice(0, 4).map(function (x) {
      return [x.n, x === f ? 'Ésa es la fase en la que está; la pregunta es cuál va ' + (antes ? 'antes' : 'después') + '.' : x.en + ', ' + x.es + '.'];
    });
    var dicho = nivel === 1 ? 'La célula está ' + f.en.toLowerCase().replace('fase g1', 'fase G1').replace('fase s', 'fase S').replace('fase g2', 'fase G2') + '.' : azar(f.pistas);
    return armar(antes ? 'Qué fase fue antes' : 'Qué fase sigue', dicho, r.n, falsas, ['Está en la ' + f.n.replace(/^F/, 'f').replace(/^[A-Z]/, function (c) { return c.toLowerCase(); }) + (antes ? '; antes va la ' : '; sigue la ') + r.n.replace(/^[A-Z]/, function (c) { return c.toLowerCase(); }) + '.'],
      'sigue:' + (antes ? 'antes:' : '') + f.id);
  }
  function orden() {
    var ks = barajar([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 3).sort(function (a, b) { return a - b; });
    function dice(is) { return is.map(function (i, j) { var n = FASES[i].n; return j ? n.replace(/^[A-Z]/, function (c) { return c.toLowerCase(); }) : n; }).join(', '); }
    function mal(is) {
      for (var i = 0; i < is.length - 1; i++) if (is[i] > is[i + 1]) { var a = FASES[is[i + 1]], b = FASES[is[i]]; return a.n + ' va antes que ' + b.n.replace(/^[A-Z]/, function (c) { return c.toLowerCase(); }) + '.'; }
      return '';
    }
    var a = ks[0], b = ks[1], c = ks[2], otros = [[b, a, c], [a, c, b], [c, b, a], [b, c, a], [c, a, b]];
    return armar('Cuál es el orden correcto', 'De lo primero a lo último.', dice(ks), otros.map(function (o) { return [dice(o), mal(o)]; }), ['El ciclo completo es G1, S, G2, profase, metafase, anafase, telofase y citocinesis.'], 'orden:' + ks.join(''));
  }
  // Preguntas sueltas: [pregunta, enunciado, correcta, [[falsa, error] × 3 o 4], porqué]
  function suelta(lista, prefijo) {
    var i = Math.floor(Math.random() * lista.length), x = lista[i];
    return armar(x[0], x[1], x[2], x[3], [x[4]], prefijo + ':' + i);
  }
  var CASOS_FASES = [
    ['Qué no puede pasar', 'Una sustancia impide que se forme el huso.', 'Que las cromátidas lleguen a los polos', [['Que se copie el ADN', 'El ADN se copia en la fase S, antes de que se forme el huso.'], ['Que el ADN se enrolle en cromosomas', 'Los cromosomas se enrollan solos; el huso sólo los mueve.'], ['Que la célula crezca', 'La célula crece en la interfase, sin huso.']], 'Las fibras del huso son las que jalan las cromátidas.'],
    ['Qué tiene', 'Una célula terminó la telofase, pero no la citocinesis.', 'Dos núcleos en una sola célula', [['Un solo núcleo con el doble de ADN', 'En la telofase ya se formaron los dos núcleos.'], ['Ningún núcleo', 'La envoltura se deshace en la profase; en la telofase se forman dos.'], ['Un núcleo en cada una de dos células', 'Para tener dos células falta la citocinesis.']], 'La telofase forma los dos núcleos; la citocinesis parte la célula.'],
    ['Qué le falta', 'Una célula quiere dividirse, pero se saltó la fase S.', 'La copia de su ADN', [['El huso', 'El huso se forma en la profase.'], ['La envoltura del núcleo', 'El núcleo lo tiene desde que nació.'], ['La mitad de sus cromosomas', 'Los tiene completos, pero sin copia.']], 'En la fase S se copia el ADN: sin ella no alcanza para dos.'],
    ['En qué fase están', 'En el microscopio, muchas células tienen sus cromosomas en una sola fila.', 'Metafase', [['Profase', 'En la profase apenas aparecen y están regados.'], ['Anafase', 'En la anafase son dos grupos que se alejan.'], ['Telofase', 'En la telofase ya están en los dos polos.']], 'La fila en el centro es la placa ecuatorial: metafase.'],
    ['En qué fase está', 'No se ven cromosomas, pero la célula tiene el doble de ADN que cuando nació.', 'Fase G2', [['Fase G1', 'En G1 todavía no copia su ADN.'], ['Profase', 'En la profase ya se ven los cromosomas.'], ['Metafase', 'En la metafase los cromosomas se ven, y en fila.']], 'El ADN ya se copió, en la fase S, y aún no se enrolla: G2.'],
    ['En qué fase está', 'La célula tiene dos grupos iguales de cromosomas que se alejan uno del otro.', 'Anafase', [['Metafase', 'En la metafase hay un solo grupo, en fila.'], ['Profase', 'En la profase hay un solo grupo, regado.'], ['Fase S', 'En la fase S los cromosomas todavía no se ven.']], 'Las cromátidas hermanas van hacia polos opuestos.'],
    ['Por qué se copia el ADN antes', 'Antes de partirse, la célula copia todo su ADN.', 'Para que cada hija reciba un juego completo', [['Para que la célula crezca más rápido', 'Copiar el ADN no la hace crecer: la prepara para repartirlo.'], ['Para que una hija tenga más que la otra', 'Las dos reciben lo mismo.'], ['Para que las hijas salgan distintas', 'En la mitosis salen iguales a la madre.']], 'Si no lo copiara, a cada hija le tocaría la mitad.'],
    ['Qué une a las cromátidas hermanas', 'En la metafase, cada cromosoma tiene forma de X.', 'El centrómero', [['El centrosoma', 'El centrosoma forma el huso, en los polos.'], ['La placa ecuatorial', 'La placa es el lugar donde se alinean.'], ['La membrana', 'La membrana rodea a la célula.']], 'El centrómero es el punto donde se unen las dos.'],
    ['Para qué sirve el huso', 'En la profase, los centrosomas se van a los polos y forman el huso.', 'Para mover y repartir los cromosomas', [['Para copiar el ADN', 'El ADN se copió antes, en la fase S.'], ['Para partir el citoplasma', 'El citoplasma se parte en la citocinesis, cuando el huso ya no está.'], ['Para formar la envoltura del núcleo', 'El huso no forma envolturas: jala cromosomas.']], 'Sus fibras alinean los cromosomas y luego jalan las cromátidas.']
  ];
  M.GENERADORES['mit-fases'] = sinRepetir(function (nivel) {
    if (nivel === 1) return pesos([[5, reconoce], [3, quePasa], [2, queSigue]])(1);
    if (nivel === 2) return pesos([[4, reconoce], [2, queSigue], [1.5, orden], [2.5, function () { return suelta(CASOS_FASES, 'caso'); }]])(2);
    return pesos([[3, queSigue], [2.5, orden], [4, function () { return suelta(CASOS_FASES, 'caso'); }], [1.5, reconoce]])(3);
  });

  /* =====================================================================
     La cuenta
     ===================================================================== */
  // Especies con su número de cromosomas (2n)
  var ESPECIES = [['humano', 'una célula humana', 46], ['perro', 'una célula de perro', 78], ['gato', 'una célula de gato', 38], ['raton', 'una célula de ratón', 40], ['maiz', 'una célula de maíz', 20], ['cebolla', 'una célula de cebolla', 16],
    ['mosca', 'una célula de mosca de la fruta', 8], ['caballo', 'una célula de caballo', 64], ['vaca', 'una célula de vaca', 60], ['conejo', 'una célula de conejo', 44], ['chicharo', 'una célula de chícharo', 14], ['gallina', 'una célula de gallina', 78],
    ['burro', 'una célula de burro', 62], ['jitomate', 'una célula de jitomate', 24], ['borrego', 'una célula de borrego', 54]];
  // Cromosomas (c) y cromátidas (t) de UNA célula en cada momento, a partir del 2n
  var MOMENTOS = {
    mitosis: { g1: ['en la fase G1', 1, 1], g2: ['en la fase G2', 1, 2], pro: ['en la profase', 1, 2], meta: ['en la metafase', 1, 2], ana: ['en la anafase', 2, 2], hija: ['cada célula hija', 1, 1] },
    meiosis: { meta1: ['en la metafase I', 1, 2], ana1: ['en la anafase I', 1, 2], dos: ['cada célula al terminar la primera división', 0.5, 1], meta2: ['cada célula en la metafase II', 0.5, 1], gameto: ['cada una de las cuatro células', 0.5, 0.5] }
  };
  function cuenta(dosN, div, m, que) { return dosN * MOMENTOS[div][m][que === 'c' ? 1 : 2]; }
  function porque(dosN, div, m, que) {
    var c = cuenta(dosN, div, m, 'c'), t = cuenta(dosN, div, m, 't');
    if (div === 'mitosis') {
      if (m === 'g1') return 'En G1 no se ha copiado el ADN: cada cromosoma es una sola cromátida.' + (que === 'c' ? '' : ' Son ' + t + '.');
      if (m === 'ana') return 'Al separarse, cada cromátida ya cuenta como cromosoma: ' + dosN + ' × 2 = ' + dosN * 2 + '.';
      if (m === 'hija') return que === 'c' ? 'La mitosis reparte copias: cada hija queda con los mismos ' + dosN + '.' : 'Cada hija recibe una cromátida de cada cromosoma: ' + dosN + '.';
      return que === 'c' ? 'Siguen siendo ' + dosN + ': cada uno trae dos cromátidas, pero unidas cuentan como un cromosoma.' : 'Cada cromosoma ya trae dos cromátidas: ' + dosN + ' × 2 = ' + t + '.';
    }
    if (m === 'meta1' || m === 'ana1') return que === 'c' ? 'Se separan los homólogos enteros, no las cromátidas: siguen siendo ' + dosN + ' en toda la célula.' : 'Cada cromosoma trae dos cromátidas: ' + dosN + ' × 2 = ' + t + '.';
    if (m === 'gameto') return 'La meiosis deja la mitad: ' + dosN + ' ÷ 2 = ' + c + (que === 'c' ? '.' : ', y cada cromosoma es una sola cromátida.');
    return que === 'c' ? 'Cada célula recibe un cromosoma de cada pareja: ' + dosN + ' ÷ 2 = ' + c + '.' : 'Son ' + c + ' cromosomas, y cada uno trae dos cromátidas: ' + c + ' × 2 = ' + t + '.';
  }
  function errorDe(v, dosN, div, m, que) {                                    // por qué alguien contestaría eso
    var c = cuenta(dosN, div, m, 'c'), t = cuenta(dosN, div, m, 't');
    if (que === 'c' && v === t) return 'Contaste cromátidas. Se piden cromosomas.';
    if (que === 't' && v === c) return 'Contaste cromosomas. Se piden cromátidas.';
    if (v === dosN / 2) return div === 'mitosis' ? 'Lo partiste a la mitad, y la mitosis no reduce: eso lo hace la meiosis.' : m === 'gameto' ? 'Revisa la cuenta.' : 'Lo partiste a la mitad antes de tiempo o una vez de más.';
    if (v === dosN * 4) return 'Lo duplicaste dos veces, y el ADN se copia una sola vez.';
    if (v === dosN * 2) return m === 'hija' ? 'Ese doble se reparte entre las dos hijas.' : div === 'meiosis' && m !== 'meta1' && m !== 'ana1' ? 'Ese doble es de toda la célula madre, antes de dividirse.' : 'Lo duplicaste, y aquí no toca.';
    if (v === dosN) return div === 'meiosis' ? 'Ése es el número completo: la meiosis deja la mitad.' : 'Ése es el número de cromosomas antes de que se separen las cromátidas.';
    if (v === dosN / 4) return 'Lo partiste dos veces, y el número de cromosomas baja una sola vez.';
    return 'Revisa qué se cuenta: cromosomas o cromátidas.';
  }
  function cuantos(nivel) {
    var esp = azar(ESPECIES), dosN = esp[2], div = nivel === 1 ? 'mitosis' : nivel === 2 ? azar(['mitosis', 'mitosis', 'meiosis']) : azar(['mitosis', 'meiosis', 'meiosis']);
    var m = div === 'mitosis' ? azar(nivel === 1 ? ['g1', 'meta', 'hija', 'pro'] : ['ana', 'g2', 'meta', 'hija']) : azar(nivel === 2 ? ['gameto', 'gameto', 'dos'] : ['dos', 'meta2', 'ana1', 'meta1', 'gameto']), que = azar(['c', 't']);
    if (nivel === 1 && m === 'g1') que = 't';
    var r = cuenta(dosN, div, m, que), todos = [dosN / 2, dosN, dosN * 2, dosN * 4].concat(dosN % 4 === 0 ? [dosN / 4] : []);
    var nom = que === 'c' ? 'Cuántos cromosomas' : 'Cuántas cromátidas', donde = MOMENTOS[div][m][0], dice = 'U' + esp[1].slice(1) + ' tiene ' + dosN + ' cromosomas';
    var ask = /^cada/.test(donde) ? nom + ' tiene ' + donde : nom + ' tiene ' + donde;
    return armar(ask, dice + (/^cada/.test(donde) || nivel === 3 ? ' y se divide por ' + div + '.' : '.'), String(r), todos.filter(function (v) { return v !== r; }).map(function (v) { return [String(v), errorDe(v, dosN, div, m, que)]; }),
      [porque(dosN, div, m, que)], 'cuenta:' + esp[0] + ':' + div + ':' + m + ':' + que);
  }
  // Al revés: del dato en una fase al número de la especie, o al de sus gametos
  function alReves() {
    var esp = azar(ESPECIES), dosN = esp[2], x = azar([
      ['meta', 't', 'En la metafase de una mitosis se cuentan ' + dosN * 2 + ' cromátidas.', dosN * 2],
      ['ana', 'c', 'En la anafase de una mitosis se cuentan ' + dosN * 2 + ' cromosomas.', dosN * 2],
      ['gameto', 'c', 'Un óvulo tiene ' + dosN / 2 + ' cromosomas.', dosN / 2],
      ['dos', 't', 'Al terminar la primera división de la meiosis, cada célula tiene ' + dosN + ' cromátidas.', dosN]]);
    var pide = x[0] === 'gameto' ? 'cuerpo' : azar(['hija', 'gameto']);
    if (x[0] === 'dos') pide = 'cuerpo';
    var r = pide === 'gameto' ? dosN / 2 : dosN;
    var ask = pide === 'hija' ? 'Cuántos cromosomas tendrá cada hija' : pide === 'gameto' ? 'Cuántos cromosomas tiene un óvulo de esa especie' : 'Cuántos cromosomas tiene una célula de su piel';
    var pasos = x[0] === 'gameto' ? 'El óvulo trae la mitad: ' + dosN / 2 + ' × 2 = ' + dosN + '.' : x[0] === 'dos' ? 'Son ' + dosN / 2 + ' cromosomas de dos cromátidas: la mitad. Completos son ' + dosN + '.'
      : (x[0] === 'meta' ? 'Cada cromosoma trae dos cromátidas: ' : 'Cada cromosoma se separó en dos: ') + dosN * 2 + ' ÷ 2 = ' + dosN + (pide === 'gameto' ? '. Un óvulo trae la mitad: ' + dosN / 2 + '.' : '. Cada hija recibe ésos.');
    var falsas = [dosN / 2, dosN, dosN * 2, dosN * 4].concat(dosN % 4 === 0 ? [dosN / 4] : []).filter(function (v) { return v !== r; }).map(function (v) {
      return [String(v), v === x[3] ? 'Ése es el dato del enunciado; falta la cuenta.' : v === dosN ? 'Ése es el número completo: un óvulo trae la mitad.' : v === dosN / 2 ? 'Lo partiste a la mitad una vez de más.' : v === dosN * 2 ? 'Lo duplicaste una vez de más.' : v === dosN * 4 ? 'Multiplicaste en vez de dividir.' : 'Lo partiste dos veces de más.'];
    });
    return armar(ask, x[2], String(r), falsas, [pasos], 'reves:' + x[0] + ':' + pide + ':' + dosN);
  }
  M.GENERADORES['mit-cuenta'] = sinRepetir(function (nivel) { return nivel === 3 && Math.random() < 0.45 ? alReves() : cuantos(nivel); });

  /* =====================================================================
     ¿Mitosis o meiosis?
     ===================================================================== */
  var DE_MITOSIS = ['Una raspada en la rodilla cicatriza.', 'Un hueso de la pierna crece.', 'Se repone la piel que se te cae.', 'La raíz de una planta se alarga.', 'Un embrión pasa de una célula a millones.', 'La médula de los huesos repone glóbulos rojos.', 'Una amiba se parte en dos amibas idénticas.', 'A un ajolote le vuelve a crecer una pata.', 'Se renueva el intestino por dentro.', 'De una rama cortada crece una planta completa.'];
  var DE_MEIOSIS = ['En un ovario se forma un óvulo.', 'En un testículo se forman espermatozoides.', 'Se preparan las células que se van a unir en la fecundación.', 'Una perra forma sus óvulos.', 'Un toro forma sus espermatozoides.', 'Una célula con 46 cromosomas da células con 23.'];
  function porCaso() {
    var mito = Math.random() < 0.55, caso = azar(mito ? DE_MITOSIS : DE_MEIOSIS), va = azar([
      ['Mitosis: salen 2 células iguales', 'Meiosis: salen 4 células distintas', 'Mitosis: salen 4 células distintas', 'Meiosis: salen 2 células iguales'],
      ['Mitosis: quedan los mismos cromosomas', 'Meiosis: queda la mitad de los cromosomas', 'Mitosis: queda la mitad de los cromosomas', 'Meiosis: quedan los mismos cromosomas'],
      ['Mitosis: con una sola división', 'Meiosis: con dos divisiones', 'Mitosis: con dos divisiones', 'Meiosis: con una sola división']
    ].slice(/idénticas/.test(caso) ? 1 : 0).filter(function (v, i) { return !(/da células con 23/.test(caso) && i === 1); }));       // el caso no debe decir ya la respuesta
    var deMas = 'Para crecer, reponer y sanar hacen falta células iguales: eso es mitosis.', deGam = 'Los óvulos y los espermatozoides se forman por meiosis.';
    var err = mito ? [[va[1], deMas], [va[2], 'Sí es mitosis, pero eso lo hace la meiosis.'], [va[3], deMas + ' Y la meiosis no es así.']] : [[va[0], deGam], [va[3], 'Sí es meiosis, pero eso lo hace la mitosis.'], [va[2], deGam + ' Y la mitosis no es así.']];
    return armar('Qué división es', caso, mito ? va[0] : va[1], err, [mito ? 'Hacen falta células iguales: mitosis, una división que deja 2 con todos los cromosomas.' : 'Son células para la reproducción: meiosis, dos divisiones que dejan 4 con la mitad.'], 'caso:' + caso.slice(0, 18));
  }
  var CUAL = [
    ['Qué división fue', 'De una célula salieron cuatro, cada una con la mitad de los cromosomas.', 'Una meiosis', [['Una mitosis', 'Una mitosis da dos células, con todos los cromosomas.'], ['Dos mitosis seguidas', 'Dos mitosis dan cuatro células, pero con todos los cromosomas.'], ['Una fecundación', 'La fecundación junta dos células; no parte ninguna.']], 'Cuatro células con la mitad: sólo la meiosis reduce.'],
    ['Qué pasó', 'De una célula salieron cuatro, todas iguales a ella.', 'Dos mitosis seguidas', [['Una meiosis', 'La meiosis da cuatro, pero distintas y con la mitad.'], ['Una mitosis', 'Una sola mitosis da dos células.'], ['Dos meiosis seguidas', 'Una célula que ya quedó con la mitad no hace otra meiosis.']], 'Una mitosis da 2 iguales; las 2 se dividen otra vez y son 4 iguales.'],
    ['En qué se parecen', 'La mitosis y la meiosis.', 'Copian el ADN una sola vez', [['Dan células iguales a la madre', 'Sólo la mitosis; las de la meiosis son distintas.'], ['Tienen dos divisiones', 'Sólo la meiosis; la mitosis tiene una.'], ['Dejan la mitad de los cromosomas', 'Sólo la meiosis; la mitosis deja los mismos.']], 'En las dos, el ADN se copia antes de empezar, una vez.'],
    ['En qué se distinguen', 'La mitosis y la meiosis.', 'En cuántas divisiones hacen', [['En que sólo una copia el ADN', 'Las dos copian su ADN antes de empezar.'], ['En que sólo una usa el huso', 'En las dos, el huso mueve los cromosomas.'], ['En que sólo una parte la célula', 'Las dos terminan partiendo la célula.']], 'La mitosis hace una división; la meiosis, dos seguidas.'],
    ['Cuál se hace por meiosis', 'Sólo una de estas cuatro.', 'Formar un óvulo', [['Cerrar una herida', 'Para sanar hacen falta células iguales: mitosis.'], ['Alargar un hueso', 'Para crecer hacen falta células iguales: mitosis.'], ['Reponer la piel', 'La piel nueva es igual a la de antes: mitosis.']], 'Los óvulos y los espermatozoides se forman por meiosis.'],
    ['Cuál se hace por mitosis', 'Sólo una de estas cuatro.', 'Crecer de bebé a adulto', [['Formar un espermatozoide', 'Los espermatozoides se forman por meiosis.'], ['Formar un óvulo', 'Los óvulos se forman por meiosis.'], ['Dejar en 23 los cromosomas', 'Reducir a la mitad es cosa de la meiosis.']], 'Para crecer se hacen muchas células iguales: mitosis.'],
    ['Cuál es cierta', 'Sobre las células que salen de una mitosis.', 'Son iguales a la célula madre', [['Tienen la mitad de los cromosomas', 'Eso lo deja la meiosis.'], ['Son cuatro', 'De una mitosis salen dos.'], ['Son todas distintas', 'Las distintas salen de la meiosis.']], 'Reciben copias idénticas del ADN de la madre.'],
    ['Cuál es cierta', 'Sobre las células que salen de una meiosis.', 'Son distintas entre sí', [['Son iguales a la célula madre', 'Eso pasa en la mitosis.'], ['Son dos', 'Hay dos divisiones: salen cuatro.'], ['Tienen todos los cromosomas', 'Les queda uno de cada pareja: la mitad.']], 'Llevan mezclas distintas de lo de la mamá y lo del papá.'],
    ['Qué división es', 'Una célula 2n da dos células 2n.', 'Mitosis', [['Meiosis', 'La meiosis da cuatro células n.'], ['La primera división de la meiosis', 'Al terminar la primera división, las células ya son n.'], ['La segunda división de la meiosis', 'La segunda división empieza con células n.']], 'Se conserva el número y salen dos: mitosis.'],
    ['Qué división es', 'Una célula 2n da cuatro células n.', 'Meiosis', [['Mitosis', 'La mitosis da dos células, y con los mismos cromosomas.'], ['Dos mitosis seguidas', 'Dos mitosis dan cuatro células, pero 2n.'], ['Una fecundación', 'La fecundación junta dos células n en una 2n.']], 'Queda la mitad de los cromosomas: meiosis.'],
    ['Qué división es', 'Una célula n da dos células n, iguales a ella.', 'Mitosis', [['Meiosis', 'Para hacer meiosis hacen falta parejas de cromosomas, y una célula n no tiene.'], ['Una fecundación', 'La fecundación junta dos células; no parte ninguna.'], ['La primera división de la meiosis', 'Esa división empieza con una célula 2n.']], 'Las hijas son iguales a la madre: mitosis, aunque sea haploide.'],
    ['Qué sale', 'Una célula 46, XX hace mitosis.', 'Dos células 46, XX', [['Dos células 23, X', 'La mitosis no reduce: las hijas quedan completas.'], ['Cuatro células 23, X', 'Eso saldría de una meiosis.'], ['Dos células 92, XXXX', 'El ADN se copia, pero luego se reparte entre las dos.']], 'Las hijas salen iguales a la madre: 46, XX.'],
    ['Qué sale', 'Una célula 46, XX hace meiosis.', 'Cuatro células 23, X', [['Dos células 46, XX', 'Eso saldría de una mitosis.'], ['Dos células 23, X', 'Son dos divisiones: salen cuatro.'], ['Cuatro células 46, XX', 'Eso saldría de dos mitosis seguidas.']], 'La meiosis deja uno de cada pareja: 23, y un solo X.'],
    ['Por qué no sirve la meiosis', 'Para sanar una cortada en un dedo.', 'La piel nueva tendría la mitad de cromosomas', [['La meiosis no copia el ADN', 'Sí lo copia, una vez, antes de empezar.'], ['La meiosis da muy pocas células', 'Da cuatro, más que la mitosis.'], ['La meiosis no usa el huso', 'Lo usa, y dos veces.']], 'Para sanar hacen falta células iguales a las de antes.']
  ];
  M.GENERADORES['mit-cual'] = sinRepetir(function (nivel) {
    if (Math.random() < (nivel === 1 ? 0.6 : nivel === 2 ? 0.5 : 0.35)) return porCaso();
    return suelta(nivel === 1 ? CUAL.slice(4, 8).concat(CUAL.slice(0, 1)) : nivel === 2 ? CUAL.slice(0, 10) : CUAL.slice(0, 4).concat(CUAL.slice(8)), 'cual');
  });

  /* =====================================================================
     La meiosis
     ===================================================================== */
  var MEI = [
    { n: 'Profase I', es: 'los homólogos se juntan y se intercambian pedazos', pistas: ['Los homólogos se juntan y se intercambian pedazos.', 'Los cromosomas de una pareja se cruzan.', 'El de la mamá y el del papá se emparejan, uno junto al otro.'] },
    { n: 'Metafase I', es: 'los homólogos están en el centro, por parejas', pistas: ['Los homólogos se forman en el centro, por parejas.', 'Al azar, de cada pareja uno queda de un lado y el otro del otro.', 'En el centro de la célula hay parejas, no cromosomas de uno en uno.'] },
    { n: 'Anafase I', es: 'se separan los homólogos, con sus dos cromátidas unidas', pistas: ['Se separan los homólogos.', 'A cada polo va un cromosoma entero de cada pareja.', 'Los cromosomas van a los polos con sus dos cromátidas todavía unidas.'] },
    { n: 'Telofase I', es: 'quedan dos células con un cromosoma de cada pareja', pistas: ['Quedan dos células, cada una con un cromosoma de cada pareja.', 'El número de cromosomas ya bajó a la mitad, y faltan cromátidas por separar.'] },
    { n: 'Metafase II', es: 'los cromosomas se alinean de uno en uno, en dos células', pistas: ['En dos células a la vez, los cromosomas se alinean de uno en uno.', 'Las células ya son haploides, y sus cromosomas de dos cromátidas están en fila.'] },
    { n: 'Anafase II', es: 'se separan las cromátidas hermanas', pistas: ['Se separan las cromátidas hermanas.', 'En dos células a la vez, cada cromátida va a un polo.', 'Pasa lo mismo que en la anafase de la mitosis.'] }
  ];
  function faseMeiosis() {
    var f = azar(MEI), p = azar(f.pistas);
    return armar('Qué fase de la meiosis es', p, f.n, MEI.filter(function (x) { return x !== f; }).map(function (x) { return [x.n, 'En la ' + x.n.charAt(0).toLowerCase() + x.n.slice(1) + ', ' + x.es + '.']; }),
      ['En la ' + f.n.charAt(0).toLowerCase() + f.n.slice(1) + ', ' + f.es + '.'], 'mei:' + f.n);
  }
  var NOMBRES = [
    ['Homólogos', 'son los dos cromosomas de una pareja', ['Los dos cromosomas de una pareja: uno de la mamá y otro del papá.', 'Dos cromosomas del mismo tamaño que se juntan en la profase I.']],
    ['Cromátidas hermanas', 'son las dos copias de un mismo cromosoma', ['Las dos copias idénticas de un cromosoma, unidas por el centrómero.', 'Los dos brazos iguales de una X, salidos de copiar un solo hilo.']],
    ['Entrecruzamiento', 'es el intercambio de pedazos entre homólogos', ['Dos homólogos se cruzan y se intercambian pedazos.', 'Por esto, un cromosoma puede llevar una punta que era de su pareja.']],
    ['Haploide', 'es la célula con un solo cromosoma de cada pareja', ['Una célula con un solo cromosoma de cada pareja.', 'Así es un espermatozoide: tiene n cromosomas.']],
    ['Diploide', 'es la célula con los dos cromosomas de cada pareja', ['Una célula con los dos cromosomas de cada pareja.', 'Así es una célula de tu piel: tiene 2n cromosomas.']],
    ['Gameto', 'es un óvulo o un espermatozoide', ['Un óvulo o un espermatozoide.', 'La célula que sale de una meiosis y se une con otra en la fecundación.']],
    ['Fecundación', 'es la unión de un óvulo y un espermatozoide', ['Un óvulo y un espermatozoide se unen, y 23 + 23 vuelven a ser 46.', 'De dos células con la mitad de los cromosomas se forma una completa.']],
    ['Cigoto', 'es la primera célula, la que queda de la fecundación', ['La primera célula de un bebé.', 'La célula que se forma cuando el espermatozoide entra al óvulo.']]
  ];
  function nombre() {
    var x = azar(NOMBRES);
    return armar('Cómo se llama', azar(x[2]), x[0], NOMBRES.filter(function (y) { return y !== x; }).map(function (y) { return [y[0], y[0] + ' ' + y[1] + '.']; }), [x[0] + ' ' + x[1] + '.'], 'nombre:' + x[0]);
  }
  var IDEAS = [
    ['Qué se separa', 'En la anafase I de la meiosis.', 'Los cromosomas homólogos', [['Las cromátidas hermanas', 'Ésas se separan en la anafase II y en la mitosis.'], ['Los centrosomas', 'Los centrosomas ya estaban en los polos desde la profase.'], ['Los dos núcleos', 'En la anafase no hay núcleos: la envoltura se deshizo.']], 'De cada pareja, un cromosoma entero va a cada polo.'],
    ['Qué se separa', 'En la anafase II de la meiosis.', 'Las cromátidas hermanas', [['Los cromosomas homólogos', 'Los homólogos ya se separaron en la anafase I.'], ['El óvulo y el espermatozoide', 'Los gametos todavía no se forman.'], ['Los dos núcleos', 'En la anafase no hay núcleos: la envoltura se deshizo.']], 'Es como en la mitosis: cada cromátida va a un polo.'],
    ['Cuándo baja a la mitad', 'El número de cromosomas de una célula que hace meiosis.', 'En la primera división', [['En la segunda división', 'En la segunda se separan cromátidas: el número ya había bajado.'], ['Al copiar el ADN', 'Al copiarlo se duplican las cromátidas; nada baja.'], ['En la fecundación', 'En la fecundación sube: se juntan dos mitades.']], 'Al separarse los homólogos, a cada célula le toca uno de cada pareja.'],
    ['Cuántas veces se copia el ADN', 'En toda la meiosis, que tiene dos divisiones.', 'Una, antes de empezar', [['Dos, una por división', 'Entre las dos divisiones no se copia: por eso queda la mitad.'], ['Ninguna', 'Si no se copiara, no habría cromátidas hermanas.'], ['Cuatro, una por célula', 'Las cuatro células se reparten una sola copia.']], 'Una copia y dos divisiones: por eso cada célula queda con la mitad.'],
    ['Cuántos cromosomas tendría el bebé', 'Imagina que el óvulo y el espermatozoide se formaron por mitosis.', '92', [['46', 'Eso trae cada uno, y se juntan dos.'], ['23', 'Eso trae cada uno cuando se forma por meiosis.'], ['184', 'Se juntan dos células de 46, no cuatro.']], 'Cada uno traería 46, y 46 + 46 = 92.'],
    ['Por qué dos hermanos no son iguales', 'Tienen la misma mamá y el mismo papá.', 'Cada gameto lleva una mezcla distinta', [['Uno tiene más cromosomas que el otro', 'Los dos tienen 46.'], ['Uno se formó por mitosis y otro por meiosis', 'Los dos empezaron con una fecundación.'], ['Uno heredó sólo de la mamá', 'Los dos recibieron 23 de cada quien.']], 'El entrecruzamiento y el azar mezclan lo que lleva cada óvulo y cada espermatozoide.'],
    ['Para qué sirve el entrecruzamiento', 'Los homólogos se intercambian pedazos en la profase I.', 'Para que los gametos salgan distintos', [['Para copiar el ADN', 'El ADN se copió antes, en la fase S.'], ['Para reducir los cromosomas', 'Intercambiar pedazos no cambia la cuenta.'], ['Para reparar la membrana', 'La membrana no participa.']], 'Mezcla en un mismo cromosoma lo de la mamá y lo del papá.'],
    ['Cuál célula es haploide', 'En el cuerpo de una mujer.', 'Un óvulo', [['Una célula de su piel', 'Tiene 46: es diploide.'], ['Una célula de su hueso', 'Tiene 46: es diploide.'], ['La primera célula de su bebé', 'Ya juntó 23 + 23: es diploide.']], 'Haploide es la que trae uno de cada pareja: los gametos.'],
    ['Cuántas células salen', 'De una célula que hace la meiosis completa.', 'Cuatro', [['Dos', 'Dos salen de la primera división, y falta la segunda.'], ['Una', 'Una división siempre deja más de una.'], ['Ocho', 'Son dos divisiones: 1, 2, 4.']], 'Son dos divisiones seguidas: de 1 a 2 y de 2 a 4.'],
    ['Cuántos cromosomas trae', 'Un espermatozoide humano.', '23', [['46', 'Con 46, el bebé tendría 92.'], ['92', 'Eso es el doble de una célula del cuerpo.'], ['2', 'Trae uno de cada una de las 23 parejas.']], 'La meiosis deja uno de cada pareja: 46 ÷ 2 = 23.'],
    ['En qué se distinguen', 'La metafase I de la meiosis y la metafase de la mitosis.', 'En la I se forman por parejas', [['En la I ya hay dos células', 'Las dos células quedan hasta la telofase I.'], ['En la I no hay huso', 'Hay huso: por eso se alinean.'], ['En la I cada cromosoma es un solo hilo', 'Cada cromosoma ya trae dos cromátidas.']], 'En la mitosis se forman de uno en uno; en la metafase I, por parejas.'],
    ['Cuál se parece a la mitosis', 'De las dos divisiones de la meiosis.', 'La segunda: separa cromátidas', [['La primera: separa cromátidas', 'La primera separa homólogos.'], ['La primera: copia el ADN', 'El ADN se copia antes de la primera.'], ['Ninguna de las dos', 'La segunda separa cromátidas hermanas, igual que la mitosis.']], 'En la segunda, los cromosomas se alinean de uno en uno y se separan sus cromátidas.'],
    ['Cómo queda cada célula', 'Al terminar la primera división de la meiosis.', 'Con un cromosoma de cada pareja', [['Con una cromátida de cada cromosoma', 'Las cromátidas se separan hasta la segunda división.'], ['Con las parejas completas', 'Las parejas se separaron en la anafase I.'], ['Igual que la célula madre', 'La madre tenía los dos de cada pareja.']], 'Los homólogos se fueron a polos distintos.'],
    ['Cuántos óvulos quedan', 'Cuando una célula del ovario hace la meiosis.', 'Uno', [['Cuatro', 'Salen cuatro células, pero sólo una llega a ser óvulo.'], ['Dos', 'De las cuatro células, sólo una llega a ser óvulo.'], ['Ninguno', 'Una de las cuatro sí llega a ser óvulo.']], 'Salen cuatro células y sólo una llega a óvulo; en el hombre, las cuatro dan espermatozoides.']
  ];
  M.GENERADORES['mit-meiosis'] = sinRepetir(function (nivel) {
    if (nivel === 1) return pesos([[5, nombre], [3, function () { return suelta(IDEAS.slice(7, 10).concat(IDEAS.slice(0, 2)), 'idea1'); }], [2, faseMeiosis]])();
    if (nivel === 2) return pesos([[4, faseMeiosis], [2, nombre], [4, function () { return suelta(IDEAS.slice(0, 10), 'idea'); }]])();
    return pesos([[3, faseMeiosis], [1, nombre], [6, function () { return suelta(IDEAS, 'idea'); }]])();
  });
})();
