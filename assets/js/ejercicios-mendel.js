/*
 * ejercicios-mendel.js — generadores de Biología, «Mendel y la herencia»: las palabras clave, las cruzas de un rasgo, los
 * gametos de dos rasgos, lo que no tiene un alelo dominante y lo ligado al sexo, para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cinco generadores, con
 * tres niveles cada uno. La pregunta (meta.ask) va sin signos: la práctica le pone los dos puntos. Los genotipos y los gametos
 * van en <span class="gen">, con el dominante primero, y sólo se usan letras cuya mayúscula y minúscula no se confunden
 * (nada de C, O, P, S, V). Cada problema dice qué letra es cuál. Todo reparto se calcula juntando los gametos: aquí no hay
 * porcentajes escritos a mano.
 *
 *   mendel-palabras    clasificar un genotipo, reconocerlo, qué se ve, qué genotipos puede tener lo que se ve, cuál es
 *                      genotipo y cuál fenotipo, y el nombre de cada cosa. Los errores: confundir lo que se lleva con lo que se
 *                      nota, tomar un gameto por un genotipo y creer que el heterocigoto sale mezclado.
 *   mendel-cruza       el porcentaje de un fenotipo o de un genotipo, el reparto de una cruza dicha con palabras; en el nivel
 *                      3, de los hijos a los padres, cuántos se esperan de un total, la cruza de prueba y dos portadores. Los
 *                      errores: contar sólo los homocigotos dominantes, dar el porcentaje del otro rasgo, usar el 3 a 1 donde no
 *                      toca, dividir entre 3 y mezclar los rasgos.
 *   mendel-gametos     qué gametos da un individuo, cuántos distintos, cuál no puede dar, y el 9 : 3 : 3 : 1. Los errores: no
 *                      separar los pares (Aa, Bb), dejar letras sueltas, olvidar combinaciones e inventar un alelo que no tiene.
 *   mendel-intermedio  las cruzas de maravillas, qué tipo de herencia es (completa, incompleta o codominancia) y las tres leyes.
 *   mendel-sexo        hemofilia y daltonismo: porcentajes de sus hijas, de sus hijos varones y de toda la descendencia, cómo se
 *                      escribe cada quien, de quién se hereda. Los errores: cambiar de grupo, tomar portadora por «con
 *                      hemofilia» y creer que el padre le da su X al hijo varón.
 *
 * En una tanda no se repite un enunciado (memoria de nueve). En el nivel 2, que usa el reto de la tele, la pregunta y el
 * enunciado juntos no pasan de 120 caracteres; una opción, de 45, y los pasos juntos, de 170.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var NB = '\u00a0';                      // espacio duro
  var TEMA = 'Mendel y la herencia';

  /* ---------- Azar ---------- */
  function azar(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  function barajar(lista) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ---------- Escritura ---------- */
  function g(s) { return '<span class="gen">' + s + '</span>'; }
  function pct(n) { return n + NB + '%'; }
  function miles(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function sinEtiquetas(s) { return String(s).replace(/<[^>]+>/g, ''); }
  function mayuscula(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  // «MM, Mm y mm»
  function lista(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1]; }
  function lee(s) { return lista(s.map(g)); }

  /* ---------- Las claves: lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve ecoems/biologia/mendel.html. El color de la semilla no sale en la práctica: es el ejemplo de
     toda la lección.
     EN_LA_TAREA: las claves de la tarea en PDF (output/pdf/tarea-mendel.pdf).
     Cómo se arma la clave:
       'cruza:<rasgo>:<tipo>'     mendel-cruza, con el tipo de la cruza: DD, DH, DR, HH, HR o RR → 'cruza:flor:HH'.
       'gametos:<genotipo>'       mendel-gametos → 'gametos:AaBb'.
       'maravilla:<a>x<b>'        mendel-intermedio, en orden alfabético → 'maravilla:RBxRB'.
       'sexo:<cond>:<madre><padre>'  mendel-sexo; la madre, 0, 1 o 2 copias; el padre, 0 o 1 → 'sexo:hemofilia:01'.
       'frase:<id>'               las preguntas sueltas (su id) → 'frase:prueba'. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    'gametos:AaBb', 'gametos:AABb',
    'cruza:tallo:HH', 'cruza:flor:HR',                                       // «En tu cuaderno»
    'cruza:flor:DH', 'cruza:flor:HH', 'cruza:flor:DR', 'reves:flor:una', 'reves:flor:mitad', 'reves:flor:todas',   // «Cruza tú» y sus retos
    'maravilla:BBxRR', 'maravilla:RBxRB', 'frase:tipo:1', 'frase:tipo:2',    // la maravilla y la sangre AB
    'sexo:hemofilia:01', 'sexo:hemofilia:10'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    'cruza:alas:HR', 'cruza:cuerpo:HH', 'cruza:cuyo:DH', 'cruza:cuyo:HR', 'cruza:inflada:HR', 'cruza:inflada:RR',
    'cruza:jitomate:DR', 'cruza:jitomate:HH', 'cruza:maiz:HH', 'cruza:pelo:DH', 'cruza:pelo:HH', 'cruza:reses:HR', 'cruza:tallo:HH',
    'cruza:tallo:HR', 'cruza:textura:HH', 'cruza:vaina:DH', 'cruza:vaina:DR', 'cruza:vaina:HH', 'frase:Dominante', 'frase:ley:0',
    'frase:ley:1', 'frase:prueba:tallo', 'frase:sexo:portador', 'frase:tipo:6', 'frase:tipo:7', 'gametos:AAbbRr', 'gametos:AaBbDd',
    'gametos:AaDdRr', 'gametos:AaGgHHnnTt', 'gametos:BbHhmm', 'gametos:DDMm', 'gametos:DdEeGG', 'gametos:DdeeFfgg',
    'gametos:EEFfGg', 'gametos:EeTt', 'gametos:GgHh', 'gametos:HhMmNnRr', 'gametos:MmTt', 'gametos:NNRR', 'gametos:NnRR',
    'gametos:RrTt', 'gametos:Tt', 'gametos:aaBBTT', 'gametos:eeFf', 'gametos:ffNnTT', 'palabras:se-ve:cuerpo:H',
    'palabras:se-ve:cuyo:H', 'palabras:se-ve:inflada:R', 'palabras:se-ve:maiz:H', 'palabras:se-ve:pelo:R', 'palabras:se-ve:reses:R',
    'palabras:se-ve:textura:D', 'palabras:se-ve:vaina:H', 'reves:cuerpo:tres', 'reves:cuyo:una', 'reves:tallo:pareja',
    'reves:textura:todas', 'sexo:daltonismo:20', 'sexo:hemofilia:11'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }

  /* ---------- Armar un ejercicio ----------
     falsas: [[texto, error], …]. Se escogen tres distintas de la correcta y entre sí. */
  function armar(ask, enunciado, correcta, falsas, pasos, clave) {
    var vistas = {}, malas = [];
    vistas[sinEtiquetas(correcta)] = true;
    barajar(falsas).forEach(function (f) {
      var k = sinEtiquetas(f[0]);
      if (malas.length === 3 || vistas[k]) return;
      vistas[k] = true;
      malas.push(f);
    });
    function val(h) { return { k: 't:' + h, h: h }; }
    var opciones = [{ val: val(correcta), ok: true }].concat(malas.map(function (f) { return { val: val(f[0]), ok: false, err: f[1] }; }));
    return {
      enunciado: enunciado, correcta: val(correcta), opciones: barajar(opciones),
      meta: { tema: TEMA, texto: true, ask: ask, pasos: pasos, datos: { claves: [clave] } }
    };
  }
  function largo(h) { return sinEtiquetas(h).length; }
  function cabeEnReto(e) {
    return largo(e.meta.ask) + largo(e.enunciado) <= 120 &&
      largo(e.meta.pasos.join(' ')) <= 170 &&
      e.opciones.every(function (o) { return largo(o.val.h) <= 45; });
  }
  var recientes = [];
  function huella(e) { return e.meta.ask + '|' + e.enunciado; }
  function sinRepetir(arma) {
    return function (nivel) {
      var e, k = 0;
      do { e = arma(nivel); k++; } while (k < 60 && (e.opciones.length !== 4 || yaResuelto(e.meta.datos.claves[0]) ||
        recientes.indexOf(huella(e)) >= 0 || (nivel === 2 && !cabeEnReto(e))));
      recientes.push(huella(e));
      if (recientes.length > 9) recientes.shift();
      return e;
    };
  }

  /* ---------- Los rasgos ----------
     Todos siguen a Mendel. L: su letra. uno/par: de quién se habla, con su género. dom y rec: cómo sale cada uno. domP y recP:
     en un reparto. medio: lo que saldría si los rasgos se mezclaran. */
  var RASGOS = [
    { id: 'flor', L: 'M', f: true, uno: 'planta', par: 'plantas', dom: 'de flor morada', rec: 'de flor blanca', domP: 'moradas', recP: 'blancas',
      regla: ['La flor morada', 'domina sobre la blanca'], corta: 'La morada domina.', medio: 'lilas' },
    { id: 'tallo', L: 'T', f: true, uno: 'planta', par: 'plantas', dom: 'de tallo alto', rec: 'de tallo enano', domP: 'altas', recP: 'enanas',
      regla: ['El tallo alto', 'domina sobre el enano'], corta: 'El tallo alto domina.', medio: 'medianas' },
    { id: 'textura', L: 'B', f: true, uno: 'planta', par: 'plantas', dom: 'de semilla lisa', rec: 'de semilla rugosa', domP: 'lisas', recP: 'rugosas',
      regla: ['La semilla lisa', 'domina sobre la rugosa'], corta: 'La lisa domina.', medio: 'un poco rugosas' },
    { id: 'vaina', L: 'E', f: true, uno: 'planta', par: 'plantas', dom: 'de vaina verde', rec: 'de vaina amarilla', domP: 'de vaina verde', recP: 'de vaina amarilla',
      regla: ['La vaina verde', 'domina sobre la amarilla'], corta: 'La vaina verde domina.', medio: 'verde claro' },
    { id: 'inflada', L: 'F', f: true, uno: 'planta', par: 'plantas', dom: 'de vaina inflada', rec: 'de vaina constreñida', domP: 'infladas', recP: 'constreñidas',
      regla: ['La vaina inflada', 'domina sobre la constreñida'], corta: 'La vaina inflada domina.', medio: 'a medio inflar' },
    { id: 'cuyo', L: 'N', f: false, uno: 'cuyo', par: 'cuyos', dom: 'de pelo negro', rec: 'de pelo blanco', domP: 'negros', recP: 'blancos',
      regla: ['En los cuyos, el pelo negro', 'domina sobre el blanco'], corta: 'El negro domina.', medio: 'grises' },
    { id: 'pelo', L: 'D', f: false, uno: 'cuyo', par: 'cuyos', dom: 'de pelo corto', rec: 'de pelo largo', domP: 'de pelo corto', recP: 'de pelo largo',
      regla: ['En los cuyos, el pelo corto', 'domina sobre el largo'], corta: 'El pelo corto domina.', medio: 'de pelo mediano' },
    { id: 'alas', L: 'A', f: true, uno: 'mosca', par: 'moscas', dom: 'de alas largas', rec: 'de alas vestigiales', domP: 'de alas largas', recP: 'de alas vestigiales',
      regla: ['En la mosca de la fruta, las alas largas', 'dominan sobre las vestigiales, cortitas'], corta: 'Las alas largas dominan.', medio: 'de alas medianas' },
    { id: 'cuerpo', L: 'G', f: true, uno: 'mosca', par: 'moscas', dom: 'de cuerpo gris', rec: 'de cuerpo negro', domP: 'grises', recP: 'negras',
      regla: ['En la mosca de la fruta, el cuerpo gris', 'domina sobre el negro'], corta: 'El gris domina.', medio: 'gris oscuro' },
    { id: 'maiz', L: 'M', f: true, uno: 'planta de maíz', par: 'plantas de maíz', dom: 'de grano morado', rec: 'de grano amarillo', domP: 'de grano morado', recP: 'de grano amarillo',
      regla: ['En el maíz, el grano morado', 'domina sobre el amarillo'], corta: 'El grano morado domina.', medio: 'de grano café' },
    { id: 'jitomate', L: 'R', f: true, uno: 'planta de jitomate', par: 'plantas de jitomate', dom: 'de fruto rojo', rec: 'de fruto amarillo', domP: 'de fruto rojo', recP: 'de fruto amarillo',
      regla: ['En el jitomate, el fruto rojo', 'domina sobre el amarillo'], corta: 'El fruto rojo domina.', medio: 'de fruto anaranjado' },
    { id: 'reses', L: 'H', f: true, uno: 'res', par: 'reses', dom: 'sin cuernos', rec: 'con cuernos', domP: 'sin cuernos', recP: 'con cuernos',
      regla: ['En las reses, no tener cuernos', 'domina sobre tenerlos'], corta: 'No tener cuernos domina.', medio: 'con cuernos chiquitos',
      conRec: 'otra que sí tiene', unaRec: 'una que tenga cuernos' }
  ];
  function rasgo(id) { return RASGOS.filter(function (r) { return r.id === id; })[0]; }
  function may(r) { return r.L; }
  function min(r) { return r.L.toLowerCase(); }
  // «La flor morada (M) domina sobre la blanca (m).»
  function regla(r) { return r.regla[0] + ' (' + g(may(r)) + ') ' + r.regla[1] + ' (' + g(min(r)) + ').'; }
  function un(r) { return r.f ? 'una' : 'un'; }
  function otro(r) { return r.f ? 'una' : 'uno'; }
  // «con una de flor blanca», y en las reses «con otra que sí tiene»: así no sale «con una con cuernos».
  function conRec(r) { return r.conRec || otro(r) + ' ' + r.rec; }
  function o(r, s) { return s + (r.f ? 'a' : 'o'); }                 // heterocigot-a / -o
  function tod(r) { return r.f ? 'todas' : 'todos'; }
  function algun(r) { return r.f ? 'alguna' : 'alguno'; }
  function ningun(r) { return r.f ? 'ninguna' : 'ninguno'; }
  function todos(r, como) { return (r.f ? 'Todas ' : 'Todos ') + como; }
  function las(r) { return r.f ? 'las' : 'los'; }

  /* ---------- La herencia, casilla por casilla ---------- */
  // D: homocigoto dominante; H: heterocigoto; R: homocigoto recesivo.
  function gen(r, t) { var A = may(r), a = min(r); return t === 'D' ? A + A : t === 'H' ? A + a : a + a; }
  function junta(x, y) { return x < y ? x + y : y + x; }            // la mayúscula va antes: en ASCII, 'M' < 'm'
  function casillas(p, q) {
    var c = [];
    p.split('').forEach(function (x) { q.split('').forEach(function (y) { c.push(junta(x, y)); }); });
    return c;
  }
  function esDom(gt) { return gt.charAt(0) !== gt.charAt(0).toLowerCase(); }
  function cuenta(cs, f) { return cs.filter(f).length; }
  function distintos(xs) { return xs.filter(function (x, i) { return xs.indexOf(x) === i; }); }
  function daGametos(gt) { var d = distintos(gt.split('')); return d.length === 1 ? 'sólo ' + g(d[0]) : g(d[0]) + ' o ' + g(d[1]); }
  function tipoCruza(a, b) { return ['D', 'H', 'R'].filter(function (t) { return t === a || t === b; }).join('').replace(/^(.)$/, '$1$1'); }

  // Los pasos de una cruza de un rasgo, hasta las cuatro casillas.
  function pasosCruza(p, q) {
    var cs = casillas(p, q).sort();
    return [
      p === q ? 'Cada progenitor puede dar ' + daGametos(p) + '.' : g(p) + ' puede dar ' + daGametos(p) + '; ' + g(q) + ', ' + daGametos(q) + '.',
      distintos(cs).length === 1 ? 'Al juntarse, las cuatro casillas salen ' + g(cs[0]) + '.' : 'Al juntarse salen ' + lee(cs) + '.'
    ];
  }

  /* ================= 1 · Las palabras ================= */
  var NOMBRE = { D: 'Homocigoto dominante', H: 'Heterocigoto', R: 'Homocigoto recesivo' };
  function letra() { return azar(['A', 'B', 'D', 'E', 'F', 'G', 'H', 'M', 'N', 'R', 'T']); }
  function deLetra(L, t) { return t === 'D' ? L + L : t === 'H' ? L + L.toLowerCase() : L.toLowerCase() + L.toLowerCase(); }

  function armaClasifica() {
    var L = letra(), t = azar(['D', 'H', 'R']), gt = deLetra(L, t);
    var err = {
      D: 'Sería ' + g(deLetra(L, 'D')) + ': dos mayúsculas.',
      H: 'Heterocigoto es con dos alelos distintos: ' + g(deLetra(L, 'H')) + '.',
      R: 'Sería ' + g(deLetra(L, 'R')) + ': dos minúsculas.'
    };
    return armar('Cómo se llama este genotipo', g(gt), NOMBRE[t],
      ['D', 'H', 'R'].filter(function (x) { return x !== t; }).map(function (x) { return [NOMBRE[x], err[x]]; })
        .concat([['Gameto', 'Un gameto lleva una sola letra de cada par, y aquí hay dos.']]),
      [t === 'H' ? 'Sus dos alelos son distintos: heterocigoto.' :
        'Sus dos alelos son iguales: homocigoto. Son ' + (t === 'D' ? 'mayúsculas: dominante.' : 'minúsculas: recesivo.')],
      'palabras:clasifica');
  }
  function armaBusca() {
    var L = letra(), t = azar(['D', 'H', 'R']);
    var por = {
      D: 'es homocigoto dominante: dos mayúsculas.', H: 'es heterocigoto: una de cada una.', R: 'es homocigoto recesivo: dos minúsculas.'
    };
    return armar('Cuál de éstos es', NOMBRE[t].toLowerCase(), g(deLetra(L, t)),
      ['D', 'H', 'R'].filter(function (x) { return x !== t; }).map(function (x) { return [g(deLetra(L, x)), g(deLetra(L, x)) + ' ' + por[x]]; })
        .concat([[g(L), 'Una sola letra es un alelo, no un genotipo: faltaría la otra copia.']]),
      [(t === 'H' ? 'Heterocigoto: los dos alelos son distintos.' : 'Homocigoto: los dos alelos son iguales. ' +
        (t === 'D' ? 'Dominante: en mayúscula.' : 'Recesivo: en minúscula.'))],
      'palabras:busca');
  }
  function armaSeVe() {
    var r = azar(RASGOS), t = azar(['D', 'H', 'H', 'R']), gt = gen(r, t), dom = t !== 'R';
    return armar('Cómo se ve', mayuscula(un(r)) + ' ' + r.uno + ' ' + g(gt) + '. ' + regla(r), mayuscula(dom ? r.dom : r.rec), [
      [mayuscula(dom ? r.rec : r.dom), dom ? 'El recesivo sólo se nota con dos copias, y aquí ' + (t === 'H' ? 'hay una.' : 'no hay ninguna.')
        : 'El dominante se nota con una copia, y aquí no hay ninguna ' + g(may(r)) + '.'],
      ['Intermedi' + (r.f ? 'a' : 'o') + ': los rasgos se mezclan', 'Aquí un alelo domina: no se mezclan. Se nota uno o el otro.'],
      ['Con los dos rasgos a la vez', 'Aquí un alelo domina: tapa al otro, así que sólo se nota uno.'],
      ['No se puede saber con el genotipo', 'Sí se puede: si hay una mayúscula, se nota el dominante.']
    ], [t === 'R' ? 'No tiene ninguna ' + g(may(r)) + ', así que se nota el recesivo.' : 'Tiene al menos una ' + g(may(r)) + ', y con una basta para que se note el dominante.'],
    'palabras:se-ve:' + r.id + ':' + t);
  }
  function armaPosibles() {
    var r = azar(RASGOS), dom = Math.random() < 0.6, D = g(gen(r, 'D')), H = g(gen(r, 'H')), R = g(gen(r, 'R'));
    return armar('Qué genotipo puede tener', mayuscula(un(r)) + ' ' + r.uno + ' ' + (dom ? r.dom : r.rec) + '. ' + regla(r),
      dom ? D + ' o ' + H : 'Sólo ' + R, dom ? [
        ['Sólo ' + D, 'También ' + H + ' se ve así: con una copia del dominante basta.'],
        ['Sólo ' + H, 'También ' + D + ' se ve así.'],
        ['Sólo ' + R, 'Ése es el otro: sin el dominante se ve ' + r.rec + '.'],
        [H + ' o ' + R, R + ' no lleva el dominante: se ve ' + r.rec + '.']
      ] : [
        [H + ' o ' + R, H + ' lleva un dominante: se ve ' + r.dom + '.'],
        ['Sólo ' + H, H + ' lleva un dominante: se ve ' + r.dom + '.'],
        [D + ' o ' + H, 'Los dos llevan el dominante: se ven ' + r.dom + '.'],
        ['Cualquiera de los tres', 'Con una sola ' + g(may(r)) + ' ya se vería ' + r.dom + '.']
      ],
      [dom ? 'El dominante se nota con una o con dos copias. Por eso, a simple vista, no se distinguen.' : 'El recesivo sólo se nota cuando las dos copias lo son.'],
      'palabras:posibles:' + r.id + ':' + (dom ? 'd' : 'r'));
  }
  function armaGenoFeno() {
    var geno = Math.random() < 0.5, rs = barajar(RASGOS), r = rs[0];
    function rasgoVisto(x, i) { return mayuscula(i % 2 ? x.dom.replace(/^de /, '') : x.rec.replace(/^de /, '')); }
    if (geno) {
      return armar('Cuál es un genotipo', 'Los otros tres son fenotipos.', azar([g(gen(r, 'H')), g(gen(r, 'R')), 'Dos alelos recesivos', 'Un alelo dominante y uno recesivo']),
        rs.slice(1, 4).map(function (x, i) { return [rasgoVisto(x, i), 'Eso se ve: es un fenotipo.']; }).concat([['Tipo de sangre AB', 'Es lo que se mide en la sangre: un fenotipo.']]),
        ['El genotipo son los alelos que lleva; el fenotipo, lo que se nota.'], 'palabras:genotipo');
    }
    return armar('Cuál es un fenotipo', 'Los otros tres son genotipos.', rasgoVisto(r, azar([0, 1])), [
      [g(gen(rs[1], 'H')), 'Son los alelos que lleva: un genotipo.'], [g(gen(rs[2], 'R')), 'Son los alelos que lleva: un genotipo.'],
      ['Dos alelos dominantes', 'Dice qué alelos lleva: un genotipo.'], ['Un alelo dominante y uno recesivo', 'Dice qué alelos lleva: un genotipo.']
    ], ['El fenotipo es lo que se nota; el genotipo, los alelos que lleva.'], 'palabras:fenotipo');
  }
  // Lo que es cada palabra: [nivel, definición, palabra, [otra, por qué no], …]
  var PALABRAS = [
    [1, 'Lo que se nota de un ser vivo: su color, su forma, su tamaño.', 'Fenotipo', [['Genotipo', 'El genotipo son los alelos que lleva, y no se ven.'], ['Alelo', 'Un alelo es una versión de un gen.'], ['Gameto', 'Un gameto es una célula sexual.']]],
    [1, 'Los alelos que lleva un ser vivo.', 'Genotipo', [['Fenotipo', 'El fenotipo es lo que se nota.'], ['Gameto', 'Un gameto lleva sólo una copia de cada gen.'], ['Dominante', 'Dominante es el alelo que se nota con una sola copia.']]],
    [1, 'Cada una de las versiones de un mismo gen.', 'Alelo', [['Gen', 'El gen es el pedazo de ADN; sus versiones tienen otro nombre.'], ['Gameto', 'Un gameto es una célula sexual.'], ['Fenotipo', 'El fenotipo es lo que se nota.']]],
    [1, 'El alelo que se nota aunque haya una sola copia.', 'Dominante', [['Recesivo', 'El recesivo necesita las dos copias.'], ['Homocigoto', 'Homocigoto es el individuo, no el alelo.'], ['Fenotipo', 'El fenotipo es lo que se nota, no el alelo.']]],
    [1, 'El alelo que sólo se nota si hay dos copias.', 'Recesivo', [['Dominante', 'Al dominante le basta una copia.'], ['Heterocigoto', 'Heterocigoto es el individuo, no el alelo.'], ['Gameto', 'Un gameto es una célula sexual.']]],
    [1, 'Un individuo con dos alelos iguales.', 'Homocigoto', [['Heterocigoto', 'El heterocigoto los tiene distintos.'], ['Dominante', 'Así se llama a un alelo, no al individuo.'], ['Gameto', 'Un gameto lleva un solo alelo de cada gen.']]],
    [1, 'Un individuo con dos alelos distintos.', 'Heterocigoto', [['Homocigoto', 'El homocigoto los tiene iguales.'], ['Recesivo', 'Así se llama a un alelo, no al individuo.'], ['Gameto', 'Un gameto lleva un solo alelo de cada gen.']]],
    [2, 'El pedazo de ADN con la información de un rasgo.', 'Gen', [['Alelo', 'El alelo es cada versión de ese pedazo.'], ['Gameto', 'El gameto es la célula que lleva una copia.'], ['Genotipo', 'El genotipo son los alelos que lleva un individuo.']]],
    [2, 'La célula sexual: lleva una sola copia de cada gen.', 'Gameto', [['Alelo', 'Un alelo es una versión de un gen, no una célula.'], ['Gen', 'Un gen es un pedazo de ADN, no una célula.'], ['Homocigoto', 'Homocigoto es un individuo con dos copias iguales.']]],
    [2, 'Plantas que, generación tras generación, dan hijas iguales.', 'Línea pura', [['Heterocigotas', 'De una heterocigota pueden salir hijas distintas.'], ['Portadoras', 'Una portadora lleva un alelo que no se le nota.'], ['Dominantes', 'Dominante es un alelo; también hay líneas puras recesivas.']]],
    [3, 'Lo que tienen distinto dos plantas que se ven iguales, una de línea pura y otra que no.', 'El genotipo', [['El fenotipo', 'Se ven iguales: el fenotipo es el mismo.'], ['La especie', 'Son de la misma especie: se distinguen en sus alelos.'], ['Nada: son idénticas', 'Se ven igual, pero una lleva dos alelos iguales y la otra, no.']]],
    [3, 'Lo que comparten un homocigoto dominante y un heterocigoto.', 'El fenotipo', [['El genotipo', 'Sus alelos son distintos: dos mayúsculas contra una de cada una.'], ['El número de recesivos', 'Uno no lleva recesivos y el otro lleva uno.'], ['Los gametos que dan', 'El homocigoto da uno solo; el heterocigoto, dos.']]]
  ];
  function armaPalabra(nivel) {
    var q = azar(PALABRAS.filter(function (x) { return x[0] <= nivel; }));
    return armar('Qué es', q[1], q[2], q[3], [q[2] + ': ' + q[1].charAt(0).toLowerCase() + q[1].slice(1)], 'frase:' + q[2]);
  }
  function armaPalabras(nivel) {
    if (nivel === 1) return azar([armaClasifica, armaBusca, armaPalabra, armaPalabra, armaGenoFeno, armaSeVe])(nivel);
    if (nivel === 2) return azar([armaClasifica, armaPalabra, armaGenoFeno, armaSeVe, armaSeVe, armaPosibles])(nivel);
    return azar([armaPalabra, armaSeVe, armaPosibles, armaPosibles, armaGenoFeno])(nivel);
  }

  /* ================= 2 · Las cruzas de un rasgo ================= */
  var PARES = [['H', 'H'], ['H', 'R'], ['D', 'R'], ['D', 'H']];
  // Por qué alguien contestaría w cuando sale c.
  function errPorcentaje(r, tipo, dom, w) {
    var D = g(gen(r, 'D')), H = g(gen(r, 'H')), R = g(gen(r, 'R')), A = g(may(r)), a = g(min(r)), esto = dom ? r.dom : r.rec, otras = dom ? r.rec : r.dom;
    if (tipo === 'HH') {
      if (w === 50) return 'Ése es el porcentaje de ' + H + '. ' + (dom ? 'Faltan ' + las(r) + ' ' + D + ', que se ven igual.' : 'Y ésas se ven ' + r.dom + '.');
      if (w === 25) return 'Contaste sólo ' + las(r) + ' ' + D + '. ' + mayuscula(las(r)) + ' ' + H + ' también se ven ' + r.dom + '.';
      if (w === 75) return 'Ése es el porcentaje que sale ' + otras + '.';
      return w === 0 ? 'Sí salen: los dos pueden dar la ' + (dom ? A : a) + '.' : 'No ' + tod(r) + ': ' + (dom ? 'con dos ' + a + ' sale ' + r.rec + '.' : 'sólo ' + las(r) + ' que llevan dos ' + a + '.');
    }
    if (tipo === 'HR') {
      if (w === 25 || w === 75) return 'Ese reparto sale de ' + H + ' × ' + H + '. Aquí uno de los dos sólo puede dar ' + a + '.';
      return w === 0 ? 'Sí salen: ' + H + ' puede dar la ' + (dom ? A : a) + '.' : 'No ' + tod(r) + ': ' + H + ' da la ' + A + ' la mitad de las veces y la ' + a + ' la otra mitad.';
    }
    if (tipo === 'DR') {
      if (w === 50) return 'Mitad y mitad sale cuando uno es heterocigoto. Aquí todas las casillas son ' + H + '.';
      if (w === 25 || w === 75) return 'Ese reparto sale de ' + H + ' × ' + H + '. Aquí todas las casillas son ' + H + '.';
      return 'Al revés: ' + tod(r) + ' llevan una ' + A + ', así que se ven ' + r.dom + '.';
    }
    if (w === 50) return 'La mitad son ' + D + ' y la mitad ' + H + ', pero ' + tod(r) + ' se ven ' + r.dom + '.';
    if (w === 25 || w === 75) return 'Para que salga ' + algun(r) + ' ' + r.rec + ', los dos tendrían que dar la ' + a + '.';
    return 'Al revés: ' + tod(r) + ' llevan al menos una ' + A + ', así que se ven ' + r.dom + '.';
  }
  function cierra(r, cs, dom) {
    var D = g(gen(r, 'D')), H = g(gen(r, 'H')), R = g(gen(r, 'R')), n = cuenta(cs, esDom), k = dom ? n : 4 - n, esto = mayuscula(dom ? r.dom : r.rec);
    if (k === 0) return 'Ninguna es ' + R + ': ' + pct(0) + '.';
    if (k === 4) return 'Las cuatro llevan una ' + g(may(r)) + ': ' + pct(100) + '.';
    var quienes = distintos(cs.filter(function (x) { return esDom(x) === dom; })).sort();
    return esto + ' son ' + lee(quienes) + ': ' + k + ' de 4, ' + pct(k * 25) + '.';
  }
  function armaPorcentaje() {
    var r = azar(RASGOS), par = barajar(azar(PARES)), p = gen(r, par[0]), q = gen(r, par[1]), dom = Math.random() < 0.5;
    var cs = casillas(p, q), n = cuenta(cs, esDom), ok = (dom ? n : 4 - n) * 25, tipo = tipoCruza(par[0], par[1]);
    return armar('Qué porcentaje sale ' + (dom ? r.dom : r.rec), regla(r) + ' Cruzas ' + g(p + ' × ' + q) + '.', pct(ok),
      [0, 25, 50, 75, 100].filter(function (w) { return w !== ok; }).map(function (w) { return [pct(w), errPorcentaje(r, tipo, dom, w)]; }),
      pasosCruza(p, q).concat(cierra(r, cs, dom)), 'cruza:' + r.id + ':' + tipo);
  }
  function armaGenotipo() {
    var r = azar(RASGOS), par = barajar(azar([['H', 'H'], ['H', 'H'], ['H', 'R'], ['D', 'H']])), p = gen(r, par[0]), q = gen(r, par[1]), t = azar(['D', 'H', 'R']);
    var cs = casillas(p, q), k = cuenta(cs, function (x) { return x === gen(r, t); }), ok = k * 25, tipo = tipoCruza(par[0], par[1]);
    return armar('Qué porcentaje sale ' + NOMBRE[t].toLowerCase(), 'Cruzas ' + g(p + ' × ' + q) + '.', pct(ok),
      [0, 25, 50, 75, 100].filter(function (w) { return w !== ok; }).map(function (w) {
        var visto = (t === 'D' && w === cuenta(cs, esDom) * 25);
        return [pct(w), visto ? 'Ésas son todas las que se ven con el dominante. Se piden sólo las ' + g(gen(r, t)) + '.' :
          'Cuenta las casillas que son ' + g(gen(r, t)) + ': ' + (k ? k + ' de 4.' : 'ninguna.')];
      }), pasosCruza(p, q).concat([NOMBRE[t] + ' es ' + g(gen(r, t)) + ': ' + k + ' de 4, ' + pct(ok) + '.']), 'cruza:' + r.id + ':' + tipo);
  }
  // La cruza, dicha con palabras.
  function enPalabras(r, tipo) {
    var u = un(r) + ' ' + r.uno;
    if (tipo === 'HH') return 'dos ' + r.par + ' heterocig' + (r.f ? 'otas' : 'otos') + ' ' + r.dom;
    if (tipo === 'HR') return u + ' ' + o(r, 'heterocigot') + ' ' + r.dom + ' con ' + conRec(r);
    if (tipo === 'DR') return u + ' ' + r.dom + ', de línea pura, con ' + conRec(r);
    return u + ' ' + r.dom + ', de línea pura, con ' + otro(r) + ' ' + o(r, 'heterocigot');
  }
  function reparte(r, d) {
    if (d === 100) return todos(r, r.domP);
    if (d === 0) return todos(r, r.recP);
    return pct(d) + ' ' + r.domP + ' y ' + pct(100 - d) + ' ' + r.recP;
  }
  function armaReparto() {
    var r = azar(RASGOS), par = azar(PARES), tipo = tipoCruza(par[0], par[1]), p = gen(r, par[0]), q = gen(r, par[1]);
    var cs = casillas(p, q), d = cuenta(cs, esDom) * 25, H = g(gen(r, 'H')), a = g(min(r));
    var err = {
      100: 'No ' + tod(r) + ': a ' + (tipo === 'HH' ? un(r) + (r.f ? '' : 'o') + ' de cada cuatro' : 'la mitad') + ' le tocan los dos recesivos.',
      75: tipo === 'HR' ? 'Eso sale de dos heterocig' + (r.f ? 'otas' : 'otos') + '. Aquí uno sólo tiene recesivos.' : 'Para eso, los dos tendrían que llevar un recesivo.',
      50: tipo === 'HH' ? 'Mitad y mitad sale si uno de los dos sólo tiene recesivos.' : mayuscula(tod(r)) + ' llevan al menos un dominante: ' + ningun(r) + ' sale ' + r.rec + '.',
      25: 'Está al revés: lo que más sale es el dominante.',
      0: 'El dominante se nota aunque haya una sola copia.'
    };
    return armar('Qué sale de esta cruza', mayuscula(enPalabras(r, tipo)) + '. ' + r.corta, reparte(r, d),
      [100, 75, 50, tipo === 'HH' ? 25 : 0].filter(function (w) { return w !== d; }).map(function (w) { return [reparte(r, w), err[w]]; })
        .concat([[todos(r, r.medio), 'Los rasgos no se mezclan: aquí uno domina.']]),
      ['Con letras: ' + g(p + ' × ' + q) + '.', pasosCruza(p, q)[1], d === 100 ? mayuscula(tod(r)) + ' llevan un dominante.' : 'Con un dominante hay ' + d / 25 + ' de 4.'], 'cruza:' + r.id + ':' + tipo);
  }
  function armaAlReves() {
    var r = azar(RASGOS), D = gen(r, 'D'), H = gen(r, 'H'), R = gen(r, 'R'), caso = azar(['una', 'mitad', 'todas', 'tres', 'pareja']);
    var X = { DD: D + ' × ' + D, DH: D + ' × ' + H, DR: D + ' × ' + R, HH: H + ' × ' + H, HR: H + ' × ' + R, RR: R + ' × ' + R };
    var par = 'Dos ' + r.par + ' ' + r.dom, uno = otro(r), n, enun, ok, por;
    if (caso === 'una') { ok = 'HH'; enun = par + ' tienen ' + un(r) + (r.f ? ' hija ' : ' hijo ') + r.rec + '.'; por = ['Para salir ' + r.rec + ', hacen falta dos recesivos: uno de cada progenitor.', 'Los dos se ven ' + r.dom + ' y llevan un recesivo: ' + g(X.HH) + '.']; }
    if (caso === 'mitad') { ok = 'HR'; enun = 'La mitad de sus hijos sale ' + r.dom + ' y la otra mitad, ' + r.rec + '.'; por = ['Los que salen ' + r.rec + ' recibieron un recesivo de cada progenitor.', 'Mitad y mitad sale de ' + g(X.HR) + '; con ' + g(X.HH) + ' saldría 3 a 1.']; }
    if (caso === 'todas') { ok = 'DR'; enun = 'Uno es ' + r.dom + ' y el otro, ' + r.rec + '. Todos sus hijos, que son muchos, salen ' + r.dom + '.'; por = ['El que es ' + r.rec + ' sólo puede ser ' + g(R) + '.', 'Si el otro llevara un recesivo, saldrían mitad y mitad. Es ' + g(D) + '.']; }
    if (caso === 'tres') { n = azar([[152, 49], [298, 101], [451, 149], [604, 198], [223, 76], [377, 124]]); ok = 'HH'; enun = 'Salen ' + n[0] + ' ' + r.domP + ' y ' + n[1] + ' ' + r.recP + '.'; por = ['Son casi 3 por cada una: 3 a 1.', 'Ese reparto sale de dos heterocigotos: ' + g(X.HH) + '.']; }
    if (caso === 'pareja') { n = azar([[102, 98], [149, 151], [201, 197], [76, 79], [253, 248], [118, 122]]); ok = 'HR'; enun = 'Salen ' + n[0] + ' ' + r.domP + ' y ' + n[1] + ' ' + r.recP + '.'; por = ['Es casi mitad y mitad.', 'Ese reparto sale de ' + g(X.HR) + '.']; }
    var err = {
      DD: 'Ninguno lleva el recesivo: todos saldrían ' + r.dom + '.', DH: 'Un progenitor sólo da el dominante: todos saldrían ' + r.dom + '.',
      DR: caso === 'una' ? 'Los dos se ven ' + r.dom + '; ' + g(R) + ' se vería ' + r.rec + '.' : 'Todos saldrían ' + r.dom + ': ' + g(H) + '.',
      HH: caso === 'todas' ? 'Uno de los dos es ' + r.rec + ': no puede ser ' + g(H) + '.' : 'De ahí sale 3 a 1, no mitad y mitad.',
      HR: caso === 'una' ? 'Los dos se ven ' + r.dom + '; ' + g(R) + ' se vería ' + r.rec + '.' : caso === 'todas' ? 'Saldría la mitad ' + r.rec + '.' : 'De ahí sale mitad y mitad, no 3 a 1.',
      RR: 'Los dos sólo dan recesivos: todos saldrían ' + r.rec + '.'
    };
    return armar('Cómo son los padres', enun + ' ' + r.corta, g(X[ok]), Object.keys(X).filter(function (k) { return k !== ok; }).map(function (k) { return [g(X[k]), err[k]]; }), por, 'reves:' + r.id + ':' + caso);
  }
  function armaEsperados() {
    var r = azar(RASGOS), HH = Math.random() < 0.65, dom = Math.random() < 0.4, p = gen(r, 'H'), q = gen(r, HH ? 'H' : 'R'), N = azar([120, 240, 360, 480, 600, 840, 1200]);
    var cs = casillas(p, q), k = dom ? cuenta(cs, esDom) : 4 - cuenta(cs, esDom), ok = N * k / 4, esto = dom ? r.dom : r.rec;
    var malas = [[N / 3, 'Dividiste entre 3. En 3 a 1 hay 4 partes en total.'], [N, 'Ésa es toda la descendencia: no ' + tod(r) + ' salen ' + esto + '.'],
      [HH ? N / 2 : N / 4, HH ? 'La mitad son ' + g(p) + ', y se ven ' + r.dom + '.' : (r.f ? 'Una' : 'Uno') + ' de cada cuatro sale de ' + g(p + ' × ' + p) + '. Aquí es la mitad.'],
      [HH ? N * (4 - k) / 4 : N * 3 / 4, HH ? 'Ésas son las que salen ' + (dom ? r.rec : r.dom) + '.' : 'Tres de cada cuatro salen de ' + g(p + ' × ' + p) + '. Aquí es la mitad.']];
    return armar((r.f ? 'Cuántas' : 'Cuántos') + ' se esperan ' + esto, regla(r) + ' De ' + g(p + ' × ' + q) + ' nacen ' + miles(N) + ' ' + r.par + '.', miles(ok),
      malas.filter(function (m) { return m[0] !== ok; }).map(function (m) { return [miles(m[0]), m[1]]; }),
      [mayuscula(esto) + (k === 2 ? ' sale la mitad.' : k === 1 ? ' sale 1 de cada 4.' : ' salen 3 de cada 4.'), k === 3 ? miles(N) + ' ÷ 4 = ' + miles(N / 4) + '; por 3, ' + miles(ok) + '.' : miles(N) + ' ÷ ' + 4 / k + ' = ' + miles(ok) + '.'],
      'cruza:' + r.id + ':' + (HH ? 'HH' : 'HR'));
  }
  function armaPrueba() {
    var r = azar(RASGOS), D = g(gen(r, 'D')), H = g(gen(r, 'H')), R = g(gen(r, 'R')), con = 'Con ' + otro(r) + ' ';
    if (Math.random() < 0.5) {
      return armar('Con quién se cruza para saberlo', mayuscula(un(r)) + ' ' + r.uno + ' ' + r.dom + ' puede ser ' + D + ' o ' + H + '.', 'Con ' + (r.unaRec || otro(r) + ' ' + r.rec), [
        [con + r.dom + ', de línea pura', mayuscula(tod(r)) + ' saldrían ' + r.dom + ' en los dos casos: no se sabría.'],
        ['Con nadie: se ve a simple vista', D + ' y ' + H + ' se ven iguales.'],
        ['Con cualquiera: da lo mismo', 'Sólo ' + R + ' deja ver lo que da el otro, porque aporta puros recesivos.']
      ], [mayuscula(otro(r)) + ' ' + r.rec + ' es ' + R + ': sólo aporta recesivos.', 'Si sale ' + algun(r) + ' ' + r.rec + ', era ' + H + '.'], 'frase:prueba:' + r.id);
    }
    return armar('Qué genotipo tenía', mayuscula(un(r)) + ' ' + r.uno + ' ' + r.dom + ', cruzad' + (r.f ? 'a' : 'o') + ' con ' + conRec(r) + ', da hijos ' + r.dom + ' y ' + r.rec + '.', H, [
      [D, 'Si fuera ' + D + ', todos sus hijos saldrían ' + r.dom + '.'], [R, 'Se ve ' + r.dom + ': lleva al menos un dominante.'],
      ['Puede ser ' + D + ' o ' + H, 'Ya se sabe: ' + D + ' nunca daría hijos que salen ' + r.rec + '.']
    ], ['Los que salen ' + r.rec + ' recibieron un recesivo de cada progenitor.', 'Así que llevaba uno escondido: ' + H + '.'], 'frase:prueba2:' + r.id);
  }
  function armaPortadores() {
    var c = azar(['albinismo', 'fibrosis quística']), que = azar(['con', 'port', 'ni']), ok = { con: 25, port: 50, ni: 25 }[que];
    var ask = { con: 'Qué probabilidad hay de que tenga ' + c, port: 'Qué probabilidad hay de que sea portadora', ni: 'Qué probabilidad hay de que no lleve el alelo' }[que];
    return armar(ask, 'Una hija de dos personas portadoras. El alelo ' + (c === 'albinismo' ? 'del albinismo' : 'de la fibrosis quística') + ' es recesivo.', pct(ok), [
      [pct(0), 'Las dos llevan el alelo: sí puede pasar.'], [pct(100), 'Cada una da el alelo sólo la mitad de las veces.'],
      [pct(75), { con: 'Ésa es la probabilidad de que no lo tenga.', port: 'Ahí estás sumando otro caso: portadora es sólo ' + g('Aa') + '.', ni: 'Ésa es la probabilidad de llevar al menos una copia.' }[que]],
      [pct(que === 'port' ? 25 : 50), que === 'port' ? 'Ésa es la de ' + g('AA') + ' o la de ' + g('aa') + ', no la de ' + g('Aa') + '.' : 'Ésa es la probabilidad de que sea portadora, ' + g('Aa') + '.']
    ], ['Es ' + g('Aa × Aa') + ': salen ' + lee(['AA', 'Aa', 'Aa', 'aa']) + '.', { con: 'Lo tiene sólo ' + g('aa') + ': 1 de 4.', port: 'Portadora es ' + g('Aa') + ': 2 de 4.', ni: 'Sin el alelo, sólo ' + g('AA') + ': 1 de 4.' }[que]], 'frase:portadores:' + c + que);
  }
  function armaCruza(nivel) {
    if (nivel === 1) return armaPorcentaje();
    if (nivel === 2) return azar([armaPorcentaje, armaReparto, armaReparto, armaGenotipo])();
    return azar([armaAlReves, armaAlReves, armaEsperados, armaEsperados, armaPrueba, armaReparto, armaPortadores])();
  }

  /* ================= 3 · Los gametos ================= */
  var LETRAS = ['A', 'B', 'D', 'E', 'F', 'G', 'H', 'M', 'N', 'R', 'T'];
  // Un individuo de n pares, con h de ellos heterocigotos, en orden alfabético.
  function individuo(n, h) {
    var ls = barajar(LETRAS).slice(0, n).sort(), het = barajar(ls).slice(0, h);
    return ls.map(function (L) { return het.indexOf(L) >= 0 ? L + L.toLowerCase() : Math.random() < 0.6 ? L + L : (L + L).toLowerCase(); });
  }
  function gametosDe(pares) {
    return pares.reduce(function (gs, par) {
      var ls = distintos(par.split('')), out = [];
      gs.forEach(function (x) { ls.forEach(function (l) { out.push(x + l); }); });
      return out;
    }, ['']);
  }
  function esHet(par) { return par.charAt(0) !== par.charAt(1); }
  function claveGametos(pares) { return 'gametos:' + pares.join(''); }
  function armaQueGametos(nivel) {
    var pares = nivel === 1 ? individuo(2, azar([1, 1, 2])) : nivel === 2 ? individuo(2, azar([1, 2, 2])) : individuo(3, azar([1, 2, 2]));
    var ok = gametosDe(pares), fijo = pares.filter(function (p) { return !esHet(p); })[0];
    var otraLetra = fijo ? (esDom(fijo) ? fijo.charAt(0).toLowerCase() : fijo.charAt(0).toUpperCase()) : '';
    var conInventado = fijo ? gametosDe(pares.map(function (p) { return p === fijo ? p.charAt(0).toUpperCase() + p.charAt(0).toLowerCase() : p; })) : null;
    var malas = [
      [lee(pares), 'Ésos son los pares completos. Cada gameto lleva una letra de cada par.'],
      [lee(distintos(pares.join('').split(''))), 'Son letras sueltas. A cada gameto le toca una de cada par, juntas.'],
      [g(pares.join('')), 'Ése es el individuo completo. Un gameto lleva la mitad: una letra de cada par.']
    ];
    if (ok.length >= 4) malas.push([lee([ok[0], ok[ok.length - 1]]), 'Faltan combinaciones: cada letra de un par va con cada una del otro.']);
    if (conInventado && conInventado.length <= 4) malas.push([lee(conInventado), 'No tiene ninguna ' + g(otraLetra) + ': su par es ' + g(fijo) + '.']);
    var hets = pares.filter(esHet);
    return armar('Qué gametos puede dar', 'Un individuo ' + g(pares.join('')) + '.', lee(ok), malas, [
      'Toma una letra de cada par.',
      mayuscula(pares.map(function (p) { return 'de ' + g(p) + ', ' + daGametos(p); }).join('; ')) + '.',
      'Se combinan: ' + lee(ok) + '.'
    ], claveGametos(pares));
  }
  function armaCuantosGametos(nivel) {
    var pares = nivel === 1 ? individuo(2, azar([0, 1, 2])) : nivel === 2 ? individuo(azar([2, 3]), azar([1, 2])) : individuo(azar([3, 4]), azar([1, 2, 3]));
    var h = pares.filter(esHet).length, ok = Math.pow(2, h), total = pares.length;
    var malas = [1, 2, 3, 4, 6, 8, 16].filter(function (w) { return w !== ok && w <= Math.max(8, ok * 2); }).map(function (w) {
      return [String(w), w === total * 2 ? 'Contaste las letras. Lo que cuenta es cuántos pares son heterocigotos.' :
        w === Math.pow(2, total) ? 'Ésos saldrían si todos los pares fueran heterocigotos.' :
        w === total ? 'Contaste los pares. Un par homocigoto da una sola opción; uno heterocigoto, dos.' :
        w === 2 * h ? 'Los pares no se suman: se multiplican, 2 por cada heterocigoto.' : 'Cuenta 2 por cada par heterocigoto y 1 por cada homocigoto, y multiplica.'];
    });
    return armar('Cuántos gametos distintos puede dar', 'Un individuo ' + g(pares.join('')) + '.', String(ok), malas, [
      pares.map(function (p) { return g(p) + ' da ' + (esHet(p) ? 2 : 1); }).join('; ') + '.',
      pares.map(function (p) { return esHet(p) ? 2 : 1; }).join(' × ') + ' = ' + ok + '.'
    ], claveGametos(pares));
  }
  function armaCualNo(nivel) {
    var pares = nivel === 3 ? individuo(3, 2) : individuo(2, 2), ok, por, todosG = gametosDe(pares);
    if (nivel === 3) {
      var fijo = pares.filter(function (p) { return !esHet(p); })[0], base = azar(todosG), i = pares.indexOf(fijo), c = fijo.charAt(0), otra = c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase();
      ok = base.slice(0, i) + otra + base.slice(i + 1); por = 'Su par es ' + g(fijo) + ': no tiene ninguna ' + g(otra) + '.';
    } else { ok = azar(pares); por = g(ok) + ' son las dos letras del mismo par: a un gameto le toca una sola, y le falta la del otro par.'; }
    return armar('Cuál no puede dar', 'Un individuo ' + g(pares.join('')) + '.', g(ok), barajar(todosG).slice(0, 3).map(function (x) {
      return [g(x), 'Sí puede: lleva una letra de cada par.'];
    }), [por], claveGametos(pares));
  }
  function armaProporcion(nivel) {
    var a = azar([['textura', 'flor'], ['textura', 'tallo'], ['flor', 'tallo']]).map(rasgo), H = gen(a[0], 'H') + gen(a[1], 'H'), e = NB + ':' + NB;
    if (nivel === 3) {
      var c = azar([[true, true, 9], [true, false, 3], [false, true, 3], [false, false, 1]]), N = azar([160, 320, 480, 800, 1600]), ok = N * c[2] / 16;
      var quien = (c[0] ? a[0].dom : a[0].rec) + ' y ' + (c[1] ? a[1].dom : a[1].rec).replace(/^de /, '');
      return armar('Cuántas se esperan ' + quien, 'De ' + g(H + ' × ' + H) + ' nacen ' + miles(N) + ' plantas. Dominan ' + a[0].regla[0].toLowerCase() + ' y ' + a[1].regla[0].toLowerCase() + '.', miles(ok),
        [9, 3, 1, 4, 8].filter(function (w) { return w !== c[2]; }).map(function (w) {
          return [miles(N * w / 16), w === 4 ? 'Es 1 de cada 4 si miras un solo rasgo. Aquí se piden los dos.' : w === 8 ? 'Son 16 partes: 9, 3, 3 y 1.' : 'Ésa es la parte ' + { 9: 'con los dos dominantes: 9 de 16.', 3: 'con un dominante y un recesivo: 3 de 16.', 1: 'con los dos recesivos: 1 de 16.' }[w]];
        }), ['El reparto es ' + ['9', '3', '3', '1'].join(e) + ', en 16 partes.', (c[2] > 1 ? 'Le tocan ' : 'Le toca ') + c[2] + ' de 16: ' + miles(N) + ' ÷ 16 = ' + miles(N / 16) + (c[2] > 1 ? '; por ' + c[2] + ', ' + miles(ok) : '') + '.'], 'dihibrida:' + a[0].id + a[1].id);
    }
    return armar('Qué proporción sale', 'Cruzas ' + g(H + ' × ' + H) + ': dos rasgos a la vez.', ['9', '3', '3', '1'].join(e), [
      ['3' + e + '1', 'Ésa sale con un solo rasgo, de dos heterocigotos.'],
      ['1' + e + '2' + e + '1', 'Ésos son los genotipos de un solo rasgo: ' + lee(['AA', 'Aa', 'aa']) + '.'],
      ['1' + e + '1' + e + '1' + e + '1', 'Ésa sale si el otro progenitor sólo da recesivos: ' + g(H + ' × ' + H.toLowerCase()) + '.']
    ], ['Cada progenitor da 4 gametos: 4 × 4 = 16 casillas.', 'Se reparten 9, 3, 3 y 1.'], 'dihibrida:' + a[0].id + a[1].id);
  }
  function armaGametos(nivel) {
    if (nivel === 1) return azar([armaQueGametos, armaQueGametos, armaCuantosGametos])(nivel);
    if (nivel === 2) return azar([armaQueGametos, armaQueGametos, armaCuantosGametos, armaCualNo, armaProporcion])(nivel);
    return azar([armaQueGametos, armaCuantosGametos, armaCualNo, armaProporcion])(nivel);
  }

  /* ================= 4 · Cuando ninguno domina, y las leyes ================= */
  var MARAVILLA = { RR: 'rojas', RB: 'rosas', BB: 'blancas' }, SOLA = { RR: 'roja', RB: 'rosa', BB: 'blanca' };
  function maravillas(p, q) {
    var c = { RR: 0, RB: 0, BB: 0 };
    p.split('').forEach(function (x) { q.split('').forEach(function (y) { c[x === y ? x + y : 'RB'] += 25; }); });
    return c;
  }
  function deMaravillas(c) {
    var hay = ['RR', 'RB', 'BB'].filter(function (k) { return c[k]; });
    return hay.length === 1 ? 'Todas ' + MARAVILLA[hay[0]] : lista(hay.map(function (k) { return pct(c[k]) + ' ' + MARAVILLA[k]; }));
  }
  var CRUZAS_M = [['RR', 'RB'], ['RB', 'BB'], ['RR', 'BB'], ['RB', 'RB']];
  function armaMaravilla(nivel) {
    var par = barajar(azar(CRUZAS_M.concat([['RR', 'RB'], ['RB', 'BB']]))), c = maravillas(par[0], par[1]), clave = 'maravilla:' + par.slice().sort().join('x');
    var base = 'Una maravilla ' + SOLA[par[0]] + ' con una ' + SOLA[par[1]] + '. Ningún color domina.';
    var letras = 'Con letras: ' + g(par[0] + ' × ' + par[1]) + '.', salen = 'Salen ' + deMaravillas(c).toLowerCase() + '.';
    if (nivel > 1 && Math.random() < 0.6) {
      return armar('Qué sale de esta cruza', base, deMaravillas(c), CRUZAS_M.map(function (x) {
        var d = deMaravillas(maravillas(x[0], x[1]));
        return [d, 'Eso sale de ' + SOLA[x[0]] + ' con ' + SOLA[x[1]] + '.'];
      }).concat([['Todas ' + MARAVILLA[par[0]], 'Tendrían que ser las dos de línea pura y del mismo color.'], ['50' + NB + '% rojas y 50' + NB + '% blancas', 'La rosa lleva los dos alelos: también salen rosas.']]).filter(function (m) { return m[0] !== deMaravillas(c); }), [letras, salen], clave);
    }
    var k = azar(['RR', 'RB', 'BB']);
    return armar('Qué porcentaje sale de flores ' + MARAVILLA[k], base, pct(c[k]), [0, 25, 50, 75, 100].filter(function (w) { return w !== c[k]; }).map(function (w) {
      return [pct(w), w === 75 ? 'El 3 a 1 es de cuando un alelo domina. Aquí ninguno domina.' : c[k] === 0 ? 'Para salir ' + SOLA[k] + ' le falta un alelo ' + (k === 'RB' ? 'de cada color' : k === 'RR' ? 'rojo' : 'blanco') + '.' : 'Cuenta las casillas ' + g(k) + ': ' + c[k] / 25 + ' de 4.'];
    }), [letras, salen], clave);
  }
  // Un caso y su tipo de herencia: C, completa; I, incompleta; K, codominancia.
  var CASOS = [
    [1, 'Un cuyo negro y uno blanco, de línea pura, tienen sólo crías negras.', 'C'], [1, 'Una maravilla roja y una blanca dan flores rosas.', 'I'],
    [1, 'Una persona con sangre AB tiene en sus glóbulos rojos A y B.', 'K'], [1, 'Un heterocigoto que se ve intermedio entre los dos homocigotos.', 'I'],
    [1, 'Un heterocigoto en el que se notan los dos rasgos a la vez, sin mezclarse.', 'K'], [1, 'Un heterocigoto que se ve igual que uno de los homocigotos.', 'C'],
    [2, 'Un gallo negro y una gallina blanca tienen pollos de color gris azulado.', 'I'], [2, 'Un toro rojo y una vaca blanca tienen crías con pelos rojos y pelos blancos.', 'K'],
    [2, 'Una boca de dragón roja y una blanca dan flores rosas.', 'I'], [2, 'Una planta alta y una enana, de línea pura, dan puras plantas altas.', 'C'],
    [2, 'Un chícharo de vaina verde con uno de vaina amarilla dan sólo vainas verdes.', 'C'], [3, 'De dos flores rosas salen rojas, rosas y blancas: 1 : 2 : 1.', 'I'],
    [3, 'De dos plantas iguales salen 3 altas por cada enana.', 'C'], [3, 'Tres fenotipos para tres genotipos, y el del heterocigoto está en medio.', 'I']
  ];
  var TIPO = { C: 'Dominancia completa', I: 'Dominancia incompleta', K: 'Codominancia' };
  var POR = { C: 'Un alelo tapa al otro: el heterocigoto se ve como el dominante.', I: 'El heterocigoto sale intermedio.', K: 'Se notan los dos a la vez, sin mezclarse.' };
  function armaTipo(nivel) {
    var q = azar(CASOS.filter(function (x) { return x[0] <= nivel; })), t = q[2];
    return armar('Qué tipo de herencia es', q[1], TIPO[t], Object.keys(TIPO).filter(function (k) { return k !== t; }).map(function (k) { return [TIPO[k], { C: 'Ahí un alelo taparía al otro por completo.', I: 'Ahí saldría algo intermedio.', K: 'Ahí se notarían los dos, cada uno por su lado.' }[k]]; })
      .concat([['Ligada al sexo', 'Aquí da lo mismo el sexo.']]), [POR[t]], 'frase:tipo:' + CASOS.indexOf(q));
  }
  var LEY = ['La de la uniformidad', 'La de la segregación', 'La de la segregación independiente'];
  var LEYES = [
    [1, 'De dos líneas puras distintas, todos los hijos salen iguales entre sí.', 0], [1, 'Los dos alelos se separan, y a cada gameto le toca uno.', 1],
    [1, 'El reparto de un rasgo no depende del reparto del otro.', 2], [2, 'De un cuyo negro y uno blanco, de línea pura, todas las crías salen negras.', 0],
    [2, 'La mitad de los gametos de una planta Tt lleva T y la otra mitad, t.', 1], [2, 'Una planta alta puede tener la flor morada o la blanca.', 2],
    [2, 'De AaBb salen cuatro gametos distintos, en partes iguales.', 2], [2, 'La planta enana vuelve en los nietos, porque su alelo no se había perdido.', 1],
    [2, 'Una planta Mm puede tener hijas de flor blanca, aunque la suya sea morada.', 1], [3, 'De AABB × aabb, toda la descendencia es AaBb.', 0],
    [3, 'De dos plantas AaBb sale 9 : 3 : 3 : 1.', 2], [3, 'De dos plantas Tt sale una enana por cada tres altas.', 1]
  ];
  var ERR_LEY = ['Ésa habla de los hijos de dos líneas puras.', 'Ésa habla de cómo se separan los dos alelos de un mismo rasgo.', 'Ésa habla de dos rasgos distintos a la vez.'];
  function armaLey(nivel) {
    var q = azar(LEYES.filter(function (x) { return x[0] <= nivel; }));
    var texto = q[1].replace(/\b([A-Z][A-Za-z]{1,3}|[a-z]{4})(?= |,|\.)/g, function (m) { return /^(AaBb|AABB|aabb|Tt|Mm)$/.test(m) ? g(m) : m; }).replace(/ T y /, ' ' + g('T') + ' y ').replace(/, t\./, ', ' + g('t') + '.').replace(/ : /g, NB + ':' + NB);
    return armar('Qué ley de Mendel es', texto, LEY[q[2]], [0, 1, 2].filter(function (k) { return k !== q[2]; }).map(function (k) { return [LEY[k], ERR_LEY[k]]; })
      .concat([['Ninguna: es dominancia incompleta', 'Aquí no sale nada intermedio.']]), [['Primera ley: los hijos de dos líneas puras salen iguales entre sí.', 'Segunda ley: los dos alelos de un rasgo se separan al formar los gametos.', 'Tercera ley: cada rasgo se reparte sin importar el otro.'][q[2]]], 'frase:ley:' + LEYES.indexOf(q));
  }
  function armaLetrasM() {
    var k = azar(['RR', 'RB', 'BB']);
    return armar('Qué genotipo tiene', 'Una maravilla ' + SOLA[k] + '. ' + g('R') + ' es el alelo rojo y ' + g('B') + ', el blanco. Ninguno domina.', g(k), ['RR', 'RB', 'BB'].filter(function (x) { return x !== k; }).map(function (x) { return [g(x), 'Ésa sería ' + SOLA[x] + '.']; })
      .concat([['No se puede saber', 'Aquí sí: cada genotipo se ve distinto.']]), [k === 'RB' ? 'Rosa es el intermedio: un alelo de cada uno.' : 'Sin mezcla: sus dos alelos son iguales.'], 'frase:maravilla:' + k);
  }
  function armaIntermedio(nivel) {
    if (nivel === 1) return azar([armaMaravilla, armaMaravilla, armaTipo, armaLey, armaLetrasM])(nivel);
    return azar([armaMaravilla, armaMaravilla, armaTipo, armaTipo, armaLey, armaLey])(nivel);
  }

  /* ================= 5 · Ligada al sexo ================= */
  var COND = [{ id: 'hemofilia', L: 'H' }, { id: 'daltonismo', L: 'D' }];
  function X(c, sin) { return 'X<sup>' + (sin ? c.L : c.L.toLowerCase()) + '</sup>'; }
  // n: copias del alelo
  function mujer(c, n) { return n === 0 ? X(c, 1) + X(c, 1) : n === 1 ? X(c, 1) + X(c, 0) : X(c, 0) + X(c, 0); }
  function hombre(c, n) { return X(c, !n) + 'Y'; }
  function deElla(c, n) { return n === 0 ? 'Una mujer que no es portadora de ' + c.id : n === 1 ? 'Una mujer portadora de ' + c.id : 'Una mujer con ' + c.id; }
  function deEl(c, n) { return n ? 'un hombre con ' + c.id : 'un hombre sin ' + c.id; }
  function hijosDe(m, p) {     // cada X de la madre, con el X (hijas) o el Y (hijos) del padre
    var xs = m === 0 ? [0, 0] : m === 1 ? [0, 1] : [1, 1];
    return { hijas: xs.map(function (x) { return x + p; }), hijos: xs };
  }
  var PAREJAS = [[0, 1], [1, 0], [1, 1], [2, 0]];
  function armaPorSexo(nivel) {
    var c = azar(COND), par = azar(nivel === 1 ? PAREJAS.slice(0, 2).concat([[1, 0]]) : PAREJAS), m = par[0], p = par[1], h = hijosDe(m, p);
    var que = azar(nivel === 1 ? ['hijos', 'port'] : nivel === 2 ? ['hijos', 'port', 'hijas'] : ['hijos', 'port', 'hijas', 'todos', 'todosport']);
    function parte(xs, f) { return xs.filter(f).length / xs.length * 100; }
    var ok = { hijos: parte(h.hijos, function (x) { return x === 1; }), port: parte(h.hijas, function (x) { return x === 1; }), hijas: parte(h.hijas, function (x) { return x === 2; }),
      todos: parte(h.hijos.map(function (x) { return x === 1; }).concat(h.hijas.map(function (x) { return x === 2; })), function (x) { return x; }),
      todosport: parte(h.hijos.map(function () { return false; }).concat(h.hijas.map(function (x) { return x === 1; })), function (x) { return x; }) }[que];
    var ask = { hijos: 'Qué porcentaje de sus hijos varones tendrá ' + c.id, port: 'Qué porcentaje de sus hijas será portadora', hijas: 'Qué porcentaje de sus hijas tendrá ' + c.id,
      todos: 'Qué porcentaje de toda su descendencia tendrá ' + c.id, todosport: 'Qué porcentaje de toda su descendencia será portadora' }[que];
    var grupo = que.indexOf('todos') === 0;
    function err(w) {
      if (que === 'hijos') {
        if (w === 25) return 'Ésa es la parte de toda la descendencia. Se pregunta sólo por los varones.';
        if (m === 0) return 'El padre les da el Y, no su X. Su X viene de la madre, que no lleva el alelo.';
        if (w === 100) return 'La madre también puede darles su otro X.';
        return w === 0 ? 'Sí puede pasar: su X viene de la madre, y ella lleva el alelo.' : m === 2 ? 'Los dos X de la madre llevan el alelo: a todos les toca.' : 'Cada varón recibe uno de los dos X de su madre: la mitad.';
      }
      if (que === 'port') {
        if (w === 25) return 'Ésa es la parte de toda la descendencia. Se pregunta sólo por las hijas.';
        if (w === 0) return p ? 'Todas reciben el X de su padre, que lleva el alelo.' : 'La madre puede darles su X con el alelo.';
        if (w === 100) return p ? 'Las que también reciben el de su madre tienen ' + c.id + ': ya no son portadoras.' : 'La madre puede darles su otro X, sin el alelo.';
        return ok === 100 ? 'Todas reciben un X con el alelo y otro sin él.' : 'Cada hija recibe uno de los dos X de su madre: la mitad.';
      }
      if (que === 'hijas') {
        if (ok === 0) return 'Una hija necesita los dos X con el alelo. Con uno es portadora.';
        return w === 0 ? 'Sí puede pasar: su padre y su madre llevan el alelo.' : w === 25 ? 'Ésa es la parte de toda la descendencia. Se pregunta sólo por las hijas.' : 'Del padre todas reciben el alelo; de la madre, la mitad.';
      }
      return w === 50 && ok === 25 ? 'Ésa es la parte de un solo sexo. Se pregunta por todos.' : 'Haz las cuatro casillas: dos hijas y dos hijos, y cuenta.';
    }
    var esHijo = que === 'hijos', madre = esHijo && !m ? 'La madre no lleva el alelo' : '';
    var pasos = ['Ella es ' + g(mujer(c, m)) + ' y él, ' + g(hombre(c, p)) + '.'];
    if (grupo) pasos.push('Hijas: ' + lee(h.hijas.map(function (n) { return mujer(c, n); })) + '. Hijos: ' + lee(h.hijos.map(function (n) { return hombre(c, n); })) + '.', (ok / 25) + ' de 4: ' + pct(ok) + '.');
    else if (esHijo) pasos.push('A un varón, el padre le da el Y; su X viene de la madre.', { 0: 'Ella no lleva el alelo: ' + pct(0) + '.', 50: 'La mitad recibe el que lleva el alelo: ' + pct(50) + '.', 100: 'Los dos llevan el alelo: ' + pct(100) + '.' }[ok]);
    else pasos.push('Salen ' + lee(distintos(h.hijas.map(function (n) { return mujer(c, n); }))) + '.', { port: 'Portadora es la que lleva una copia: ' + pct(ok) + '.', hijas: 'Con dos copias: ' + pct(ok) + '.' }[que]);
    return armar(ask, deElla(c, m) + ' y ' + deEl(c, p) + '.', pct(ok), [0, 25, 50, 75, 100].filter(function (w) { return w !== ok && (w !== 75 || nivel === 3); }).map(function (w) { return [pct(w), err(w)]; }), pasos, 'sexo:' + c.id + ':' + m + p);
  }
  function armaEscribe() {
    var c = azar(COND), q = azar([['Una mujer portadora de ' + c.id, mujer(c, 1)], ['Un hombre con ' + c.id, hombre(c, 1)], ['Un hombre sin ' + c.id, hombre(c, 0)], ['Una mujer con ' + c.id, mujer(c, 2)], ['Una mujer que no lleva el alelo del ' + c.id, mujer(c, 0)]]);
    q[0] = q[0].replace('del hemofilia', 'de la hemofilia');
    var de = [[mujer(c, 0), 'Es una mujer que no lleva el alelo.'], [mujer(c, 1), 'Es una mujer portadora.'], [mujer(c, 2), 'Es una mujer con ' + c.id + '.'], [hombre(c, 0), 'Es un hombre sin ' + c.id + '.'], [hombre(c, 1), 'Es un hombre con ' + c.id + '.']];
    return armar('Cómo se escribe', q[0] + '. ' + g(X(c, 0)) + ' lleva el alelo; ' + g(X(c, 1)) + ', no.', g(q[1]), de.filter(function (x) { return x[0] !== q[1]; }).map(function (x) { return [g(x[0]), x[1]]; }),
      ['Mujer: dos X. Hombre: un X y un Y.', { 0: '', 1: '' }[0] + (q[0].indexOf('portadora') > 0 ? 'Portadora: uno de sus dos X lleva el alelo.' : 'Se escribe ' + g(q[1]) + '.')], 'sexo:escribe:' + c.id);
  }
  var SEXO = [
    [1, 'Por qué es más común en hombres', 'El daltonismo se debe a un alelo recesivo del X.', 'Tienen un solo X: con un alelo basta', [['Tienen dos X, y en uno está el alelo', 'Dos X tienen las mujeres. Ellos tienen uno.'], ['El alelo está en el Y', 'Está en el X.'], ['En ellos el alelo es dominante', 'El alelo es el mismo, y es recesivo: no tiene otro X que lo tape.']], ['Una mujer necesita el alelo en sus dos X. Un hombre tiene uno solo.'], 'porque'],
    [1, 'De quién viene el alelo', 'Un niño heredó la hemofilia.', 'De su madre', [['De su padre', 'El padre le dio el Y, y el alelo está en el X.'], ['De los dos', 'Le basta un alelo: el del X que le dio su madre.'], ['De su abuelo, directo', 'Pudo empezar en él, pero le llegó por el X de su madre.']], ['Un varón recibe el Y de su padre y el X de su madre. El alelo está en el X.'], 'dequien'],
    [1, 'Qué es ser portadora', 'Una mujer con el alelo de la hemofilia en uno de sus X.', 'Lo puede heredar, pero no tiene hemofilia', [['Tiene hemofilia, pero más leve', 'Su otro X tapa el alelo: no la tiene.'], ['La va a tener cuando sea grande', 'No depende de la edad: su otro X tapa el alelo.'], ['No la tiene ni la puede heredar', 'Sí la puede heredar: a la mitad de sus hijos les toca ese X.']], ['El alelo es recesivo: con uno no se nota, pero sí pasa a la mitad de los gametos.'], 'portadora'],
    [2, 'Qué le hereda a sus hijos varones', 'Un padre con daltonismo.', 'El Y: no les hereda el daltonismo', [['Su X, con el alelo', 'Su X se lo da a las hijas. A ellos les da el Y.'], ['El daltonismo, a la mitad', 'A ninguno por él: les da el Y.'], ['El daltonismo, a todos', 'A todos les da el Y, y ahí no está el alelo.']], ['A sus hijos varones les da el Y; a sus hijas, su X.'], 'padre'],
    [2, 'Qué reciben todas sus hijas', 'Un padre con hemofilia.', 'Un X con el alelo', [['El Y', 'El Y es para los varones.'], ['Un X sin el alelo', 'Tiene un solo X, y ése lleva el alelo.'], ['A veces su X y a veces el Y', 'A una hija siempre le toca el X.']], ['Tiene un solo X, y a cada hija le da ése. Por eso todas son, al menos, portadoras.'], 'hijas'],
    [3, 'Cómo es su padre', 'Una niña tiene daltonismo.', 'También tiene daltonismo', [['Es portador', 'Un hombre no puede ser portador: con un alelo ya lo presenta.'], ['No lleva el alelo', 'Ella recibió el alelo en sus dos X, y uno viene de él.'], ['No se puede saber', 'Sí se puede: el X que le dio su padre lleva el alelo.']], ['Ella lleva el alelo en sus dos X. Uno se lo dio su padre, que sólo tiene ése.'], 'nina'],
    [3, 'Qué se sabe de su madre', 'Un niño tiene daltonismo; ni su padre ni su madre lo tienen.', 'Es portadora', [['Tiene el alelo en sus dos X', 'Entonces ella también lo tendría.'], ['No lleva el alelo', 'El X del niño viene de ella: sí lo lleva.'], ['Nada: lo heredó de su padre', 'Su padre le dio el Y.']], ['El X del niño viene de su madre. Ella no lo presenta: lleva una sola copia.'], 'madre'],
    [3, 'Puede un hombre ser portador', 'De un alelo recesivo ligado al X, como el de la hemofilia.', 'No: con un alelo ya lo presenta', [['Sí, igual que una mujer', 'Una mujer tiene otro X que lo tape. Él no.'], ['Sí, si el alelo está en el Y', 'El alelo está en el X, no en el Y.'], ['Sólo si su padre lo era', 'De su padre recibe el Y.']], ['Tiene un solo X: no hay otro que tape el alelo.'], 'portador']
  ];
  function armaFraseSexo(nivel) {
    var q = azar(SEXO.filter(function (x) { return x[0] <= nivel; }));
    return armar(q[1], q[2], q[3], q[4], q[5], 'frase:sexo:' + q[6]);
  }
  function armaSexo(nivel) {
    if (nivel === 1) return azar([armaPorSexo, armaPorSexo, armaEscribe, armaEscribe, armaFraseSexo])(nivel);
    if (nivel === 2) return azar([armaPorSexo, armaPorSexo, armaEscribe, armaFraseSexo])(nivel);
    return azar([armaPorSexo, armaPorSexo, armaPorSexo, armaFraseSexo, armaFraseSexo])(nivel);
  }

  M.GENERADORES['mendel-palabras'] = sinRepetir(armaPalabras);
  M.GENERADORES['mendel-cruza'] = sinRepetir(armaCruza);
  M.GENERADORES['mendel-gametos'] = sinRepetir(armaGametos);
  M.GENERADORES['mendel-intermedio'] = sinRepetir(armaIntermedio);
  M.GENERADORES['mendel-sexo'] = sinRepetir(armaSexo);
})();
