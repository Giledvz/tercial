/*
 * ejercicios-planes.js — Historia de México: Los planes, de 1871 a 1920.
 * Se carga después de ejercicios-motor.js y suma cuatro generadores con niveles 1 a 3.
 * pl-quien: quién encabeza cada plan y a quién desconoce.
 * pl-pide: qué pide cada plan y por qué se levanta quien lo encabeza.
 * pl-paso: cómo acaba cada plan, y cómo llega y cómo deja el poder cada gobernante.
 * pl-orden: años, sucesión y orden de los planes, los gobiernos y los hechos.
 * Los datos son los de la lección (ecoems/historia/planes.html); redacción propia, sin reactivos de exámenes.
 * Cada opción falsa explica su propio error. Se dejaron fuera las que un historiador podría defender:
 * Zapata también pelea contra Huerta y contra Carranza, el Plan de San Luis también habla de tierras
 * y el de la Noria también invoca la Constitución de 1857.
 * Las últimas 9 preguntas se recuerdan por su dato (meta.datos.claves): una tanda de 10 no repite ninguno.
 * Nivel 2 es el del reto en la tele: pregunta y enunciado hasta 120 caracteres, opción 45, «porque» 170.
 * Las caras: a quien se nombra lo acompaña su retrato, el de la lección (estilos en ecoems/historia/planes.css). El texto solo
 * va aparte, en meta.dicho y en val.t, para lo que se lee sin dibujo.
 */
(function () {
  'use strict';
  var M = window.TercialMotor;
  if (!M) return;
  var TEMA = 'Los planes';
  function azar(a) { return a[Math.floor(Math.random() * a.length)]; }
  function barajar(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mayuscula(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function lista(a) { return a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1]; }

  /* ================= Los datos ================= */
  var PLANES = {
    noria: { n: 'Plan de la Noria', s: 'La Noria', f: 'la Noria', de: 'de la Noria', anio: 1871, quien: 'diaz', contra: 'juarez' },
    tuxtepec: { n: 'Plan de Tuxtepec', s: 'Tuxtepec', de: 'de Tuxtepec', anio: 1876, quien: 'diaz', contra: 'lerdo' },
    sanluis: { n: 'Plan de San Luis', s: 'San Luis', de: 'de San Luis', anio: 1910, quien: 'madero', contra: 'diaz' },
    ayala: { n: 'Plan de Ayala', s: 'Ayala', de: 'de Ayala', anio: 1911, quien: 'zapata', contra: 'madero' },
    guadalupe: { n: 'Plan de Guadalupe', s: 'Guadalupe', de: 'de Guadalupe', anio: 1913, quien: 'carranza', contra: 'huerta' },
    aguaprieta: { n: 'Plan de Agua Prieta', s: 'Agua Prieta', de: 'de Agua Prieta', anio: 1920, quien: 'obregon', contra: 'carranza' }
  };
  var FILA = ['noria', 'tuxtepec', 'sanluis', 'ayala', 'guadalupe', 'aguaprieta'];
  var GENTE = {
    juarez: { n: 'Benito Juárez', a: 'Juárez', desde: 1858, sale: 1872 },
    lerdo: { n: 'Sebastián Lerdo de Tejada', a: 'Lerdo', desde: 1872, sale: 1876 },
    diaz: { n: 'Porfirio Díaz', a: 'Díaz', desde: 1876, sale: 1911 },
    madero: { n: 'Francisco I. Madero', a: 'Madero', desde: 1911, sale: 1913 },
    huerta: { n: 'Victoriano Huerta', a: 'Huerta', desde: 1913, sale: 1914 },
    carranza: { n: 'Venustiano Carranza', a: 'Carranza', desde: 1914, sale: 1920 },
    obregon: { n: 'Álvaro Obregón', a: 'Obregón', desde: 1920, sale: 1924 },
    zapata: { n: 'Emiliano Zapata', a: 'Zapata' }
  };
  var GOBIERNOS = ['juarez', 'lerdo', 'diaz', 'madero', 'huerta', 'carranza', 'obregon'];
  function enFrase(k) { return PLANES[k].f || PLANES[k].s; }
  function N(k) { return GENTE[k].n; }
  function A(k) { return GENTE[k].a; }

  /* ---- Lo que se le explica a quien elige una falsa ---- */
  var ENCABEZA = {
    juarez: 'Juárez no encabeza un plan: en 1871, Díaz lo desconoce a él.',
    lerdo: 'Lerdo no encabeza un plan: en 1876, Díaz lo desconoce a él.',
    diaz: 'Díaz encabeza el de la Noria y el de Tuxtepec.',
    madero: 'Madero encabeza el de San Luis, contra Díaz.',
    zapata: 'Zapata encabeza el de Ayala, contra Madero.',
    huerta: 'Huerta no encabeza un plan: llega con un golpe de Estado.',
    carranza: 'Carranza encabeza el de Guadalupe, contra Huerta.',
    obregon: 'Obregón encabeza el de Agua Prieta, contra Carranza.'
  };
  var LO_DESCONOCE = {
    juarez: 'A Juárez lo desconoce el de la Noria, en 1871.',
    lerdo: 'A Lerdo lo desconoce el de Tuxtepec, en 1876.',
    diaz: 'A Díaz lo desconoce el de San Luis, en 1910.',
    madero: 'A Madero lo desconoce el de Ayala, en 1911.',
    huerta: 'A Huerta lo desconoce el de Guadalupe, en 1913.',
    carranza: 'A Carranza lo desconoce el de Agua Prieta, en 1920.'
  };
  var PIDE = {
    noria: 'El de la Noria pide que nadie se perpetúe en el poder.',
    tuxtepec: 'El de Tuxtepec pide la no reelección.',
    sanluis: 'El de San Luis pide sufragio efectivo y no reelección.',
    ayala: 'El de Ayala pide devolver las tierras a los pueblos.',
    guadalupe: 'El de Guadalupe pide volver al orden constitucional.',
    aguaprieta: 'El de Agua Prieta pide que Carranza deje el poder.'
  };
  // El porqué de lo que pide: la situación en que se lanza.
  var LO_LANZA = {
    noria: 'Lo lanza Díaz cuando Juárez se reelige otra vez, en 1871.',
    tuxtepec: 'Lo lanza Díaz cuando Lerdo busca reelegirse, en 1876.',
    sanluis: 'Lo lanza Madero cuando Díaz se reelige otra vez, en 1910.',
    ayala: 'Lo lanza Zapata, en 1911, porque Madero no devuelve las tierras.',
    guadalupe: 'Lo lanza Carranza, en 1913, contra el golpe de Estado de Huerta.',
    aguaprieta: 'Lo lanza Obregón, en 1920, porque Carranza quiere imponer a Bonillas.'
  };
  var TRIUNFA = {
    tuxtepec: 'El de Tuxtepec triunfa: Díaz gana en Tecoac y llega al poder.',
    sanluis: 'El de San Luis triunfa: Díaz renuncia y llega Madero.',
    guadalupe: 'El de Guadalupe triunfa: Huerta renuncia y llega Carranza.',
    aguaprieta: 'El de Agua Prieta triunfa: cae Carranza y llega Obregón.'
  };
  function fichaDe(k) { var p = PLANES[k]; return 'El ' + p.de + ' es de ' + A(p.quien) + ' contra ' + A(p.contra) + ', en ' + p.anio + '.'; }
  function resumenDe(k) { var p = PLANES[k]; return 'En ' + p.anio + ', ' + A(p.quien) + ' se levanta contra ' + A(p.contra) + ' con el ' + p.n + '.'; }
  function gobiernaDe(k) { var g = GENTE[k]; return A(k) + ' gobierna de ' + g.desde + ' a ' + g.sale + '.'; }

  /* ================= Las preguntas =================
     [clave, qué se pregunta, enunciado, correcta, porqué, falsas]; una falsa es [texto, explicación, siempre sale]. */
  function q(clave, ask, enun, ok, por, mal) { return { clave: clave, ask: ask, enun: enun, ok: ok, por: por, mal: mal }; }
  function otros(base, menos) { return base.filter(function (k) { return menos.indexOf(k) < 0; }); }
  // Los demás planes como opciones falsas; «siempre», el que más se confunde.
  function planesFalsos(k, dice, siempre) {
    return otros(FILA, [k]).map(function (o) { return [PLANES[o].n, dice(o), o === siempre]; });
  }
  function genteFalsa(claves, dice) { return claves.map(function (k) { return [N(k), dice[k]]; }); }
  // Todas las maneras de acomodar tres cosas.
  var VUELTAS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  function ternas(a) {
    var r = [];
    for (var i = 0; i < a.length; i++) for (var j = i + 1; j < a.length; j++) for (var k = j + 1; k < a.length; k++) r.push([a[i], a[j], a[k]]);
    return r;
  }
  function cuartetos(a) {
    var r = [];
    ternas(a).forEach(function (t) { a.slice(a.indexOf(t[2]) + 1).forEach(function (x) { r.push(t.concat([x])); }); });
    return r;
  }

  /* ---------------- pl-quien ---------------- */
  var encabeza = FILA.map(function (k) {
    var p = PLANES[k];
    return q('encabeza:' + k, 'Quién lo encabeza', 'El ' + p.n + ', de ' + p.anio + '.', N(p.quien), resumenDe(k),
      [[N(p.contra), A(p.contra) + ' es el presidente al que desconoce.', true]].concat(genteFalsa(otros(Object.keys(GENTE), [p.quien, p.contra]), ENCABEZA)));
  });
  var desconoce = FILA.map(function (k) {
    var p = PLANES[k];
    return q('contra:' + k, 'A quién desconoce', 'El ' + p.n + ', de ' + p.anio + '.', N(p.contra), resumenDe(k),
      [[N(p.quien), A(p.quien) + ' es quien se levanta.', true]].concat(genteFalsa(otros(Object.keys(LO_DESCONOCE), [p.quien, p.contra]), LO_DESCONOCE)));
  });
  function hermano(k) { return k === 'noria' ? 'tuxtepec' : k === 'tuxtepec' ? 'noria' : ''; }   // los dos son de Díaz
  function quePlanEncabeza(clave, conAnio) {
    return FILA.map(function (k) {
      var p = PLANES[k];
      return q(clave + k, 'Qué plan encabeza', N(p.quien) + (conAnio ? ', en ' + p.anio : ', contra ' + A(p.contra)) + '.', p.n, resumenDe(k), planesFalsos(k, fichaDe, hermano(k)));
    });
  }
  function conQuePlan(clave, conAnio) {
    return FILA.map(function (k) {
      var p = PLANES[k];
      return q(clave + k, 'Con qué plan lo desconocen', 'A ' + N(p.contra) + (conAnio ? ', en ' + p.anio : '') + '.', p.n, resumenDe(k), planesFalsos(k, fichaDe, hermano(k)));
    });
  }
  function duelo(k) { return A(PLANES[k].quien) + ' contra ' + A(PLANES[k].contra); }
  var quienContraQuien = FILA.map(function (k) {
    var p = PLANES[k];
    return q('par:' + k, 'Quién contra quién', 'En el ' + p.n + '.', duelo(k), resumenDe(k),
      [[A(p.contra) + ' contra ' + A(p.quien), 'Al revés: ' + A(p.contra) + ' es el que gobierna.', true]].concat(otros(FILA, [k]).map(function (o) {
        return [duelo(o), 'Ése es el ' + PLANES[o].n + ', de ' + PLANES[o].anio + '.'];
      })));
  });
  var quePlanEs = FILA.map(function (k) { return q('par:' + k, 'Qué plan es', duelo(k) + '.', PLANES[k].n, resumenDe(k), planesFalsos(k, fichaDe, hermano(k))); });
  var quienEs = [
    q('persona:juarez', 'Quién es', 'Se reelige en 1871 y muere al año siguiente.', N('juarez'), 'Juárez se reelige en 1871 y muere en julio de 1872.',
      [[N('lerdo'), 'Lerdo lo sucede, en 1872.'], [N('diaz'), 'Díaz se levanta contra esa reelección.'], [N('madero'), 'Madero gobierna de 1911 a 1913.'], [N('carranza'), 'Carranza muere en 1920.']]),
    q('persona:lerdo', 'Quién es', 'Preside la Suprema Corte y queda en el poder al morir Juárez.', N('lerdo'), 'Lerdo sucede a Juárez en 1872, porque presidía la Suprema Corte.',
      [[N('diaz'), 'Díaz llega con el Plan de Tuxtepec, en 1876.'], [N('madero'), 'Madero llega con el Plan de San Luis, en 1911.'], [N('huerta'), 'Huerta llega con un golpe de Estado, en 1913.']]),
    q('persona:diaz', 'Quién es', 'Se levanta dos veces: contra Juárez y contra Lerdo.', N('diaz'), 'Díaz se levanta con el Plan de la Noria y con el de Tuxtepec.',
      [[N('madero'), 'Madero se levanta contra Díaz.'], [N('zapata'), 'Zapata se levanta contra Madero.'], [N('carranza'), 'Carranza se levanta contra Huerta.'], [N('obregon'), 'Obregón se levanta contra Carranza.']]),
    q('persona:madero', 'Quién es', 'Derroca a Díaz; a los 22 días de ser presidente, Zapata lo desconoce.', N('madero'), 'Madero es presidente el 6 de noviembre de 1911; el 28, Zapata lo desconoce.',
      [[N('lerdo'), 'A Lerdo lo desconoce Díaz, en 1876.'], [N('huerta'), 'Huerta llega con un golpe de Estado, en 1913.'], [N('carranza'), 'Carranza se levanta contra Huerta, en 1913.'], [N('obregon'), 'Obregón llega en 1920, después de Carranza.']]),
    q('persona:zapata', 'Quién es', 'Pide tierras para los pueblos y nunca llega a presidente.', N('zapata'), 'Zapata encabeza el Plan de Ayala, contra Madero.',
      [[N('madero'), 'Madero sí es presidente, de 1911 a 1913.'], [N('carranza'), 'Carranza sí gobierna, de 1914 a 1920.'], [N('obregon'), 'Obregón sí es presidente, de 1920 a 1924.'], [N('diaz'), 'Díaz gobierna más de 30 años.']]),
    q('persona:huerta', 'Quién es', 'Llega con un golpe de Estado y renuncia en 1914.', N('huerta'), 'Huerta derroca a Madero en 1913 y renuncia en julio de 1914.',
      [[N('madero'), 'A Madero lo derroca ese golpe.'], [N('carranza'), 'Carranza se levanta contra ese golpe.'], [N('diaz'), 'Díaz renuncia en 1911.'], [N('lerdo'), 'Lerdo llega al morir Juárez, en 1872.']]),
    q('persona:carranza', 'Quién es', 'Se levanta contra el golpe de Huerta; siete años después lo desconocen a él.', N('carranza'), 'Carranza lanza el Plan de Guadalupe en 1913; en 1920, el de Agua Prieta lo desconoce.',
      [[N('madero'), 'A Madero lo derroca ese golpe.'], [N('zapata'), 'Zapata nunca llega a gobernar el país.'], [N('obregon'), 'Obregón es quien lo desconoce, en 1920.'], [N('diaz'), 'Díaz dejó el poder en 1911.']]),
    q('persona:obregon', 'Quién es', 'Se levanta contra Carranza, junto con Plutarco Elías Calles.', N('obregon'), 'Obregón, Calles y Adolfo de la Huerta lanzan el Plan de Agua Prieta, en 1920.',
      [[N('madero'), 'A Madero lo matan en 1913.'], [N('zapata'), 'A Zapata lo matan en 1919, un año antes.'], [N('diaz'), 'Díaz dejó el poder en 1911.'], [N('huerta'), 'Victoriano Huerta dejó el poder en 1914.']])
  ];
  // Tres planes y tres nombres, cada quien con el suyo.
  function cadaUno(clave, ask, dato, pre, explica, base) {
    return ternas(FILA).filter(function (t) { return dato(t[0]) !== dato(t[1]) && dato(t[1]) !== dato(t[2]) && dato(t[0]) !== dato(t[2]); })
      .filter(base || function () { return true; }).map(function (t) {
        return function () {
          var o = barajar(t), d = o.map(dato);
          function dice(v) { return mayuscula(lista(v.map(function (i) { return pre + d[i]; }))); }
          return q(clave + t.join('|'), ask, mayuscula(lista(o.map(enFrase))) + ', en ese orden.', dice([0, 1, 2]),
            o.map(function (k) { return explica(k); }).join(' '),
            VUELTAS.slice(1).map(function (v) { var i = v[0] === 0 ? 1 : 0; return [dice(v), explica(o[i])]; }));
        };
      });
  }
  var quienCadaUno = cadaUno('cada:', 'Quién encabeza cada uno', function (k) { return A(PLANES[k].quien); }, '', function (k) { return 'El ' + PLANES[k].de + ' lo encabeza ' + A(PLANES[k].quien) + '.'; });
  var contraCadaUno = cadaUno('contracada:', 'A quién desconoce cada uno', function (k) { return A(PLANES[k].contra); }, 'a ', function (k) { return 'El ' + PLANES[k].de + ' desconoce a ' + A(PLANES[k].contra) + '.'; });
  var contraEl = [
    q('contrael:lerdo', 'Quién se levanta contra él', 'El que llegó al poder al morir Juárez.', N('diaz'), 'Al morir Juárez llega Lerdo, y Díaz lo desconoce en 1876.',
      [[N('madero'), 'Madero se levanta contra Díaz.'], [N('zapata'), 'Zapata se levanta contra Madero.'], [N('carranza'), 'Carranza se levanta contra Huerta.']]),
    q('contrael:diaz', 'Quién se levanta contra él', 'El que llegó al poder con el Plan de Tuxtepec.', N('madero'), 'Con Tuxtepec llega Díaz, y Madero lo desconoce en 1910.',
      [[N('lerdo'), 'A Lerdo lo derroca ese plan.'], [N('carranza'), 'Carranza se levanta contra Huerta.'], [N('juarez'), 'Juárez muere en 1872.']]),
    q('contrael:madero', 'Quién se levanta contra él', 'El que llegó al poder con el Plan de San Luis.', N('zapata'), 'Con San Luis llega Madero, y Zapata lo desconoce en 1911.',
      [[N('diaz'), 'A Díaz lo derroca ese plan.'], [N('carranza'), 'Carranza se levanta contra Huerta.'], [N('obregon'), 'Obregón se levanta contra Carranza.']]),
    q('contrael:huerta', 'Quién se levanta contra él', 'El que llegó al poder con un golpe de Estado.', N('carranza'), 'Con el golpe llega Huerta, y Carranza lo desconoce en 1913.',
      [[N('madero'), 'A Madero lo derroca ese golpe.'], [N('diaz'), 'Díaz dejó el poder en 1911.'], [N('lerdo'), 'Lerdo gobierna de 1872 a 1876.']]),
    q('contrael:carranza', 'Quién se levanta contra él', 'El que llegó al poder con el Plan de Guadalupe.', N('obregon'), 'Con Guadalupe llega Carranza, y Obregón lo desconoce en 1920.',
      [[N('huerta'), 'A Huerta lo derroca ese plan.'], [N('madero'), 'A Madero lo matan en 1913.'], [N('diaz'), 'Díaz dejó el poder en 1911.']])
  ];
  var dosPlanes = [q('dosplanes', 'Qué dos planes encabeza', 'Porfirio Díaz, contra Juárez y contra Lerdo.', 'El de la Noria y el de Tuxtepec', 'Díaz lanza el de la Noria en 1871 y el de Tuxtepec en 1876.',
    [['El de Tuxtepec y el de San Luis', 'El de San Luis es de Madero, contra Díaz.'], ['El de la Noria y el de Ayala', 'El de Ayala es de Zapata, contra Madero.'], ['El de San Luis y el de Guadalupe', 'Son de Madero y de Carranza.']])];
  var aguaPrieta = [
    q('trio', 'Quiénes lo encabezan', 'El Plan de Agua Prieta, de 1920.', 'Obregón, Calles y Adolfo de la Huerta', 'Los tres son de Sonora y desconocen a Carranza.',
      [['Carranza, Obregón y Calles', 'Carranza es a quien desconocen.'], ['Madero, Zapata y Villa', 'Madero muere en 1913 y Zapata, en 1919.'], ['Juárez, Lerdo y Díaz', 'Ellos son de medio siglo antes.']]),
    q('tercero', 'Quién falta', 'Encabeza el Plan de Agua Prieta con Obregón y Calles.', 'Adolfo de la Huerta', 'Obregón, Calles y Adolfo de la Huerta desconocen a Carranza en 1920.',
      [[N('huerta'), 'Victoriano Huerta dejó el poder en 1914: sólo se parecen en el apellido.'], ['Ignacio Bonillas', 'A Bonillas lo quería dejar Carranza en su lugar.'], [N('zapata'), 'A Zapata lo matan en 1919, un año antes.']]),
    q('comun:diaz', 'En qué se parecen', 'El Plan de la Noria y el de Tuxtepec.', 'Díaz encabeza los dos', 'Díaz se levanta contra Juárez en 1871 y contra Lerdo en 1876.',
      [['Los dos triunfan', 'El de la Noria fracasa.'], ['Los dos son contra Juárez', 'El de Tuxtepec es contra Lerdo.'], ['Los dos piden tierras', 'Los dos piden que nadie se reelija.']])
  ];

  /* ---------------- pl-pide ---------------- */
  var DE_OTRO_TIEMPO = [['Separar la Iglesia y el Estado', 'Eso lo hacen las Leyes de Reforma, con Juárez.'], ['Expropiar el petróleo', 'Eso lo hace Lázaro Cárdenas, en 1938.'], ['Traer a un emperador de Europa', 'Eso lo buscan los conservadores, con Maximiliano.']];
  var TIERRAS = ['Devolver las tierras a los pueblos', 'Eso lo pide Zapata, en 1911.'], ORDEN = ['Volver al orden constitucional', 'Eso lo pide Carranza, contra Huerta.'], LEMA = ['Sufragio efectivo, no reelección', 'Ése es el lema de Madero, en 1910.'];
  var quePide = [
    ['noria', 'Que nadie se perpetúe en el poder', [TIERRAS]],
    ['tuxtepec', 'No reelección', [TIERRAS]],
    ['sanluis', LEMA[0], [TIERRAS, ORDEN]],
    ['ayala', TIERRAS[0], [LEMA, ORDEN]],
    ['guadalupe', ORDEN[0], [LEMA, TIERRAS]],
    ['aguaprieta', 'Que Carranza deje el poder', [TIERRAS]]
  ].map(function (f) {
    var p = PLANES[f[0]];
    return q('pide:' + f[0], 'Qué pide', 'El ' + p.n + ', de ' + N(p.quien) + '.', f[1], LO_LANZA[f[0]], f[2].map(function (m) { return m.concat([true]); }).concat(DE_OTRO_TIEMPO));
  });
  var LA_TIERRA = 'La tierra es la causa de Zapata, en 1911.', EL_GOLPE = 'El golpe de Estado es el de Huerta, en 1913.', EL_SUCESOR = 'Eso se lo reclaman a Carranza, en 1920.';
  var RAZONES = {
    noria: ['Juárez se reelige otra vez', 'Juárez se reelige en 1871, y Díaz lo desconoce.',
      [['Juárez no devuelve las tierras', LA_TIERRA], ['Juárez dio un golpe de Estado', EL_GOLPE], ['Juárez quiere imponer a su sucesor', 'Juárez no deja a otro: se reelige él.']]],
    tuxtepec: ['Lerdo busca reelegirse', 'Lerdo busca reelegirse en 1876, y Díaz lo desconoce.',
      [['Lerdo no devuelve las tierras', LA_TIERRA], ['Lerdo dio un golpe de Estado', 'Lerdo llegó porque presidía la Suprema Corte.'], ['Lerdo quiere imponer a su sucesor', 'Lerdo no deja a otro: quiere seguir él.']]],
    sanluis: ['Díaz se reelige otra vez', 'Díaz se reelige otra vez en 1910, y Madero lo desconoce.',
      [['Díaz quita la Constitución', 'No la quita: la cambia para poder reelegirse.'], ['Díaz dio un golpe de Estado', EL_GOLPE], ['Díaz quiere imponer a su sucesor', 'Díaz no deja a otro: se reelige él.']]],
    ayala: ['Madero no devuelve las tierras', 'Madero prometió revisar los despojos, pero la tierra no llega.',
      [['Madero se reelige', 'Madero lleva apenas 22 días de presidente.'], ['Madero dio un golpe de Estado', 'Madero ganó las elecciones de 1911.'], ['Madero quiere imponer a su sucesor', EL_SUCESOR]]],
    guadalupe: ['Huerta dio un golpe de Estado', 'Huerta derroca a Madero en febrero de 1913; en marzo, Carranza lo desconoce.',
      [['Huerta se reelige otra vez', 'Huerta llega por la fuerza, un mes antes.'], ['Huerta no devuelve las tierras', LA_TIERRA], ['Huerta quiere imponer a su sucesor', EL_SUCESOR]]],
    aguaprieta: ['Carranza quiere imponer a su sucesor', 'Carranza quiere dejar a Ignacio Bonillas, y Obregón lo desconoce.',
      [['Carranza se reelige otra vez', 'Carranza no se lanza: quiere dejar a Bonillas.'], ['Carranza dio un golpe de Estado', EL_GOLPE], ['Carranza no devuelve las tierras', LA_TIERRA]]]
  };
  function porQue(conPlan) {
    return FILA.map(function (k) {
      var p = PLANES[k], r = RAZONES[k];
      return q('razon:' + k, 'Por qué se levanta', conPlan ? A(p.quien) + ', con el ' + p.n + '.' : A(p.quien) + ' contra ' + A(p.contra) + ', en ' + p.anio + '.', r[0], r[1], r[2]);
    });
  }
  var conceptos = [
    q('desconocer', 'Qué quiere decir', 'Que un plan «desconoce» al presidente.', 'Que ya no lo acepta como presidente', 'Desconocer a un gobierno es dejar de reconocerlo.',
      [['Que no sabe quién es', 'Aquí no es no conocerlo: es ya no reconocerlo.'], ['Que lo apoya para otro periodo', 'Es lo contrario: lo rechaza.'], ['Que le pide un cargo', 'No le pide nada: ya no lo reconoce.']]),
    q('plan', 'Qué es', 'Un plan, como el de San Luis o el de Ayala.', 'Un llamado a levantarse contra el gobierno', 'Un plan desconoce al que gobierna, dice quién encabeza y qué pide.',
      [['Un programa de obras públicas', 'No es un programa: es un levantamiento.'], ['Un tratado entre dos países', 'Un tratado lo firman dos gobiernos; un plan va contra uno.'], ['Una ley que aprueba el Congreso', 'Un plan lo lanza quien se levanta, no el Congreso.']])
  ];
  var lemas = [
    q('sufragio', 'Qué quiere decir', '«Sufragio efectivo».', 'Que los votos cuenten de verdad', 'Sufragio es el voto; efectivo, que se respete.',
      [['Que sólo vote el Congreso', 'Sufragio es el voto de los ciudadanos.'], ['Que el presidente siga en el cargo', 'Eso es la reelección, y Madero la rechaza.'], ['Que ya no haya elecciones', 'Pide elecciones, pero limpias.']]),
    q('noreeleccion', 'Qué quiere decir', '«No reelección».', 'Que el presidente no repita en el cargo', 'Quien ya gobernó no vuelve a lanzarse.',
      [['Que ya no haya elecciones', 'Sí las hay: el que gobierna ya no se lanza.'], ['Que no haya presidente', 'Sí hay presidente, pero no el mismo otra vez.'], ['Que sólo vote el Congreso', 'Habla de quién gobierna, no de quién vota.']]),
    q('lema', 'De qué plan es este lema', '«Sufragio efectivo, no reelección».', PLANES.sanluis.n, 'Es el lema de Madero contra Díaz, en 1910.',
      [[PLANES.ayala.n, PIDE.ayala], [PLANES.guadalupe.n, PIDE.guadalupe], [PLANES.tuxtepec.n, 'También pide la no reelección, pero el lema es de Madero.']])
  ];
  function pidePlan(k, enun, siempre, menos) {
    return q('pide:' + k, 'Qué plan pide esto', enun, PLANES[k].n, LO_LANZA[k], otros(FILA, [k].concat(menos || [])).map(function (o) { return [PLANES[o].n, siempre && siempre[0] === o ? siempre[1] : PIDE[o], !!siempre && siempre[0] === o]; }));
  }
  var quePlanPide = [
    pidePlan('noria', 'Que nadie se perpetúe en el poder, contra Juárez.', ['tuxtepec', 'El de Tuxtepec es contra Lerdo.']),
    pidePlan('tuxtepec', 'No reelección del presidente ni de los gobernadores, contra Lerdo.', ['noria', 'El de la Noria es contra Juárez.']),
    pidePlan('sanluis', 'Anular las elecciones de 1910 y levantarse el 20 de noviembre.', null),
    pidePlan('ayala', 'Que los pueblos recuperen las tierras que les quitaron las haciendas.', null, ['sanluis']),
    pidePlan('guadalupe', 'Volver al orden constitucional, después de un golpe de Estado.', null),
    pidePlan('aguaprieta', 'Quitar al presidente que quiere dejar a Bonillas en su lugar.', ['guadalupe', 'El de Guadalupe lo encabeza Carranza.'])
  ];
  var otraCosa = ['ayala', 'guadalupe'].map(function (k) {
    return q('otra:' + k, 'Cuál pide otra cosa', 'Tres de estos cuatro planes piden que nadie se reelija.', PLANES[k].n, PIDE[k],
      [[PLANES.noria.n, 'También pide que nadie se reelija, contra Juárez.'], [PLANES.tuxtepec.n, 'También pide que nadie se reelija, contra Lerdo.'], [PLANES.sanluis.n, 'También pide que nadie se reelija, contra Díaz.']]);
  });
  var detalles = [
    q('constitucion', 'Qué Constitución quiere restablecer', 'El Plan de Guadalupe, en 1913.', 'La de 1857', 'Huerta rompió el orden de la Constitución de 1857, que era la vigente.',
      [['La de 1917', 'Ésa se promulga cuatro años después.'], ['La de 1824', 'Ésa es la primera de la República federal.'], ['La de Apatzingán, de 1814', 'Ésa es de la Independencia, con Morelos.']]),
    q('armas', 'Cuándo llama a levantarse en armas', 'El Plan de San Luis, de Madero.', 'El 20 de noviembre de 1910', 'El plan es del 5 de octubre y pone la fecha: 20 de noviembre.',
      [['El 5 de octubre de 1910', 'Ésa es la fecha del plan, no la del levantamiento.'], ['El 25 de mayo de 1911', 'Ese día renuncia Díaz.'], ['El 28 de noviembre de 1911', 'Ésa es la fecha del Plan de Ayala.']])
  ];
  var detalles3 = [
    q('bandera', 'Qué bandera olvida', 'Porfirio Díaz, ya en la presidencia.', 'La no reelección', 'Se levanta contra la reelección en 1871 y 1876, y luego gobierna más de 30 años.',
      [['La devolución de tierras', 'Esa bandera es de Zapata.'], ['La vuelta al orden constitucional', 'Esa bandera es de Carranza, contra Huerta.'], ['La separación de la Iglesia y el Estado', 'Esa bandera es de la Reforma, con Juárez.']]),
    q('comun:noreeleccion', 'En qué se parecen', 'El Plan de Tuxtepec y el de San Luis.', 'Los dos piden la no reelección', 'Díaz la pide contra Lerdo; 34 años después, Madero la pide contra Díaz.',
      [['Los dos son contra Díaz', 'El de Tuxtepec lo encabeza Díaz.'], ['Los dos fracasan', 'Los dos triunfan.'], ['Los dos son de la Revolución', 'El de Tuxtepec es de 1876; la Revolución empieza en 1910.']])
  ];
  var LO_QUE_PIDE = { noria: 'no reelección', tuxtepec: 'no reelección', sanluis: 'no reelección', ayala: 'tierras', guadalupe: 'orden constitucional', aguaprieta: '' };
  var pideCadaUno = cadaUno('pidecada:', 'Qué pide cada uno', function (k) { return LO_QUE_PIDE[k]; }, '', function (k) { return PIDE[k]; }, function (t) { return t.indexOf('aguaprieta') < 0; });

  /* ---------------- pl-paso ---------------- */
  var ASI_LERDO = 'Así llega Lerdo, en 1872.', ASI_HUERTA = 'Así llega Huerta, en 1913.';
  var comoLlega = [
    ['lerdo', 'Al morir Juárez', 'Lerdo sucede a Juárez porque presidía la Suprema Corte.',
      [['Con un golpe de Estado', ASI_HUERTA], ['Con el Plan de la Noria', 'Ese plan es de Díaz, y fracasa.'], ['Con el Plan de Tuxtepec', 'Ese plan es de Díaz, contra Lerdo.']]],
    ['diaz', 'Con el Plan de Tuxtepec', 'Díaz gana la batalla de Tecoac, en noviembre de 1876.',
      [['Con el Plan de la Noria', 'El de la Noria fracasa: sigue Lerdo.'], ['Al morir Juárez', ASI_LERDO], ['Con un golpe de Estado', ASI_HUERTA]]],
    ['madero', 'Con el Plan de San Luis', 'Díaz renuncia en mayo de 1911; Madero gana las elecciones y llega en noviembre.',
      [['Con el Plan de Ayala', 'El de Ayala lo desconoce a él.'], ['Con un golpe de Estado', 'Con un golpe lo derrocan, en 1913.'], ['Al morir Díaz', 'Díaz no muere: renuncia, en 1911.']]],
    ['huerta', 'Con un golpe de Estado', 'Huerta derroca a Madero en la Decena Trágica, en febrero de 1913.',
      [['Con el Plan de Guadalupe', 'El de Guadalupe es contra él.'], ['Con el Plan de Ayala', 'El de Ayala lo encabeza Zapata.'], ['Al ganar las elecciones', 'Nadie lo elige: derroca a Madero.']]],
    ['carranza', 'Con el Plan de Guadalupe', 'Huerta renuncia en julio de 1914 y Carranza queda al frente.',
      [['Con un golpe de Estado', ASI_HUERTA], ['Con el Plan de San Luis', 'Con ése llega Madero, en 1911.'], ['Con el Plan de Agua Prieta', 'Ése lo desconoce a él, en 1920.']]],
    ['obregon', 'Con el Plan de Agua Prieta', 'Cae Carranza, y Obregón es presidente desde diciembre de 1920.',
      [['Con el Plan de Guadalupe', 'Con ése llega Carranza, en 1914.'], ['Con un golpe de Estado', ASI_HUERTA], ['Con el Plan de Ayala', 'Ése es de Zapata, contra Madero.']]]
  ].map(function (f) { return q('llega:' + f[0], 'Cómo llega al poder', N(f[0]) + ', en ' + GENTE[f[0]].desde + '.', f[1], f[2], f[3]); });
  function queda(clave, enun, k, por, mal) { return q('queda:' + clave, 'Quién queda en el poder', enun, N(k), por, mal.map(function (m) { return [N(m[0]), m[1]]; })); }
  var quienQueda = [
    queda('noria', 'En 1872, después del Plan de la Noria.', 'lerdo', 'El plan fracasa: Juárez muere y lo sucede Lerdo.',
      [['diaz', 'Con ese plan, Díaz fracasa; llega en 1876.'], ['juarez', 'Juárez muere en julio de 1872.'], ['madero', 'Madero llega en 1911.']]),
    queda('tuxtepec', 'En 1876, después del Plan de Tuxtepec.', 'diaz', 'Díaz gana la batalla de Tecoac y llega al poder.',
      [['lerdo', 'A Lerdo lo derroca ese plan.'], ['juarez', 'Juárez muere en 1872.'], ['madero', 'Madero llega en 1911.']]),
    queda('sanluis', 'En 1911, después del Plan de San Luis.', 'madero', 'Díaz renuncia en mayo, y Madero gana las elecciones.',
      [['diaz', 'Díaz renuncia en mayo de 1911.'], ['zapata', 'Zapata nunca llega a presidente.'], ['huerta', 'Huerta llega en 1913.']]),
    queda('ayala', 'En 1913, después de la Decena Trágica.', 'huerta', 'Huerta derroca a Madero con un golpe de Estado.',
      [['madero', 'A Madero lo derroca ese golpe.'], ['zapata', 'Zapata nunca llega a presidente.'], ['carranza', 'Carranza llega en 1914.']]),
    queda('guadalupe', 'En 1914, después del Plan de Guadalupe.', 'carranza', 'Huerta renuncia en julio de 1914, y Carranza queda al frente.',
      [['huerta', 'Huerta renuncia en julio de 1914.'], ['obregon', 'Obregón llega en 1920.'], ['madero', 'A Madero lo matan en 1913.']]),
    queda('aguaprieta', 'En diciembre de 1920, después del Plan de Agua Prieta.', 'obregon', 'Carranza muere en mayo; Obregón es presidente desde diciembre.',
      [['carranza', 'Carranza muere en mayo de 1920.'], ['huerta', 'Huerta renunció en 1914.'], ['zapata', 'A Zapata lo matan en 1919.']])
  ];
  var GANADORES = Object.keys(TRIUNFA).map(function (k) { return [PLANES[k].n, TRIUNFA[k]]; });
  var cualNo = [
    q('fracasa', 'Cuál fracasa', 'De estos cuatro planes.', PLANES.noria.n, 'Juárez muere, lo sucede Lerdo, y Díaz se queda fuera.', GANADORES),
    q('noderroca', 'Cuál no derroca al presidente', 'De estos cuatro planes.', PLANES.ayala.n, 'A Madero lo derroca Huerta, no Zapata.', GANADORES)
  ];
  var FINALES = {
    juarez: ['Muere en el cargo', 'Así acaba Juárez, en 1872.'],
    lerdo: ['Pierde la batalla de Tecoac', 'Así acaba Lerdo, en 1876.'],
    renuncia: ['Renuncia', 'Renuncian Díaz, en 1911, y Huerta, en 1914.'],
    madero: ['Lo derroca un golpe de Estado', 'Así acaba Madero, en 1913.'],
    carranza: ['Huye y lo matan en el camino', 'Así acaba Carranza, en 1920.'],
    elecciones: ['Pierde las elecciones', 'Ninguno de estos gobiernos acaba en una elección perdida.']
  };
  var comoDeja = [
    ['juarez', 'juarez', 'Juárez muere en julio de 1872 y lo sucede Lerdo.', ['lerdo', 'renuncia', 'madero', 'carranza']],
    ['lerdo', 'lerdo', 'Díaz gana en Tecoac, el 16 de noviembre de 1876.', ['juarez', 'madero', 'carranza', 'elecciones']],
    ['diaz', 'renuncia', 'Díaz renuncia el 25 de mayo de 1911.', ['juarez', 'lerdo', 'madero', 'carranza']],
    ['madero', 'madero', 'Huerta lo derroca en la Decena Trágica, en febrero de 1913.', ['lerdo', 'carranza', 'elecciones']],
    ['huerta', 'renuncia', 'Huerta renuncia el 15 de julio de 1914.', ['juarez', 'lerdo', 'madero', 'carranza']],
    ['carranza', 'carranza', 'Carranza huye de la capital y muere en Tlaxcalantongo, en mayo de 1920.', ['lerdo', 'renuncia', 'elecciones']]
  ].map(function (f) {
    return q('deja:' + f[0], 'Cómo deja el poder', N(f[0]) + ', en ' + GENTE[f[0]].sale + '.', FINALES[f[1]][0], f[2], f[3].map(function (m) { return FINALES[m]; }));
  });
  var LLEGAN = [[N('diaz'), 'Díaz llega con el de Tuxtepec.'], [N('madero'), 'Madero llega con el de San Luis.'], [N('carranza'), 'Carranza llega con el de Guadalupe.'], [N('obregon'), 'Obregón llega con el de Agua Prieta.']];
  var sinPlan = [
    q('sinplan:huerta', 'Quién no llega con un plan', 'De estos cuatro gobernantes.', N('huerta'), 'Huerta llega con un golpe de Estado, en 1913.', LLEGAN),
    q('sinplan:lerdo', 'Quién no llega con un plan', 'De estos cuatro gobernantes.', N('lerdo'), 'Lerdo llega al morir Juárez, en 1872.', LLEGAN)
  ];
  var pasos2 = [
    q('tecoac', 'Con qué batalla triunfa', 'El Plan de Tuxtepec, en noviembre de 1876.', 'La de Tecoac', 'Díaz vence en Tecoac a las tropas de Lerdo.',
      [['La de Puebla', 'Es de 1862, contra los franceses.'], ['La de Zacatecas', 'Es de 1914, contra Huerta.'], ['La de Celaya', 'Es de 1915: Obregón contra Villa.']]),
    q('porfiriato', 'Con qué plan empieza el Porfiriato', 'La época en que gobierna Porfirio Díaz.', PLANES.tuxtepec.n, 'Con Tuxtepec, Díaz llega al poder en 1876.',
      [[PLANES.noria.n, 'Es de Díaz, pero fracasa.', true], [PLANES.sanluis.n, 'Con ése acaba el Porfiriato.', true], [PLANES.ayala.n, 'Es de 1911, contra Madero.'], [PLANES.guadalupe.n, 'Es de 1913, contra Huerta.']]),
    q('revolucion', 'Con qué plan empieza la Revolución', 'La que estalla el 20 de noviembre de 1910.', PLANES.sanluis.n, 'Madero llama a levantarse ese día contra Díaz.',
      [[PLANES.ayala.n, 'Es de 1911, cuando ya gobierna Madero.', true], [PLANES.guadalupe.n, 'Es de 1913, contra Huerta.'], [PLANES.tuxtepec.n, 'Es de 1876: con él empieza el Porfiriato.'], [PLANES.aguaprieta.n, 'Es de 1920, contra Carranza.']]),
    q('corte', 'Por qué sigue Lerdo', 'Al morir Juárez, en 1872.', 'Presidía la Suprema Corte', 'La ley lo ponía en el lugar del presidente.',
      [['Ganó la batalla de Tecoac', 'En Tecoac gana Díaz, contra Lerdo.'], ['Encabezó el Plan de la Noria', 'Ese plan es de Díaz.'], ['Dio un golpe de Estado', EL_GOLPE]]),
    q('amnistia', 'Qué hace Lerdo con Díaz', 'Cuando fracasa el Plan de la Noria.', 'Le da amnistía', 'Lo perdona; cuatro años después, Díaz se levanta contra él.',
      [['Lo manda fusilar', 'Díaz vive: se levanta otra vez en 1876.'], ['Le entrega la presidencia', 'Díaz llega en 1876, y por las armas.'], ['Lo nombra su sucesor', 'Lerdo quiere seguir él: busca reelegirse.']]),
    q('decena', 'Qué acaba con el gobierno de Madero', 'En febrero de 1913.', 'La Decena Trágica', 'Son diez días de combates que acaban con el golpe de Huerta.',
      [['El Plan de Ayala', 'Lo desconoce, pero no lo derroca.', true], ['El Plan de Guadalupe', 'Es contra Huerta, un mes después.'], ['La batalla de Tecoac', 'Es de 1876, contra Lerdo.']])
  ];
  var pasos3 = [
    q('bonillas', 'A quién quiere dejar en su lugar', 'Venustiano Carranza, en 1920.', 'A Ignacio Bonillas', 'Por eso Obregón, Calles y De la Huerta lo desconocen.',
      [['A Álvaro Obregón', 'Obregón se levanta contra él.'], ['A Plutarco Elías Calles', 'Calles se levanta contra él, con Obregón.'], ['A Adolfo de la Huerta', 'De la Huerta se levanta contra él, con Obregón.']]),
    q('dondemuere', 'Dónde muere Carranza', 'En mayo de 1920, mientras huye.', 'En Tlaxcalantongo, Puebla', 'Lo matan en la madrugada del 21 de mayo de 1920.',
      [['En Chinameca, Morelos', 'Ahí matan a Zapata, en 1919.'], ['En Parral, Chihuahua', 'Ahí matan a Villa, en 1923.'], ['En la Ciudad de México', 'Ahí matan a Madero, en 1913.']]),
    q('gonzalez', 'Quién es presidente', 'De 1880 a 1884, entre dos gobiernos de Díaz.', 'Manuel González', 'Díaz le deja la presidencia y vuelve en 1884.',
      [[N('lerdo'), 'Lerdo gobierna de 1872 a 1876.'], [N('juarez'), 'Juárez muere en 1872.'], [N('madero'), 'Madero llega en 1911.']]),
    q('cuantos', 'Cuántos empiezan con un plan', 'De los seis cambios de gobierno, de Juárez a Obregón.', 'Cuatro', 'Díaz, Madero, Carranza y Obregón llegan con un plan; Lerdo y Huerta, no.',
      [['Los seis', 'Lerdo y Huerta llegan sin plan.'], ['Cinco', 'Son dos los que llegan sin plan: Lerdo y Huerta.'], ['Dos', 'Dos son los que llegan sin plan: Lerdo y Huerta.']]),
    q('en1923', 'Qué le pasa a Obregón', 'En 1923, cuando ya es presidente.', 'Se levanta contra él Adolfo de la Huerta', 'La cadena sigue: ahora se levanta su aliado de Agua Prieta.',
      [['Lo desconoce Zapata', 'A Zapata lo matan en 1919.'], ['Lo derroca Victoriano Huerta', 'Huerta dejó el poder en 1914.'], ['Muere en Tlaxcalantongo', 'Así acaba Carranza, en 1920.']]),
    q('en1917', 'Qué se promulga en 1917', 'Con Carranza al frente del gobierno.', 'Una nueva Constitución', 'Es la que sustituye a la de 1857.',
      [['El Plan de Ayala', 'Es de 1911, contra Madero.'], ['El Plan de Agua Prieta', 'Es de 1920, contra Carranza.'], ['Las Leyes de Reforma', 'Son de Juárez, medio siglo antes.']]),
    q('comun:nocaen', 'En qué se parecen', 'El Plan de la Noria y el de Ayala.', 'Ninguno derroca al presidente', 'Juárez muere en el cargo; a Madero lo derroca Huerta.',
      [['Díaz encabeza los dos', 'El de Ayala lo encabeza Zapata.'], ['Los dos piden tierras', 'Sólo el de Ayala.'], ['Los dos son contra Madero', 'El de la Noria es contra Juárez.']])
  ];

  /* ---------------- pl-orden ---------------- */
  var deQueAnio = FILA.map(function (k) {
    var p = PLANES[k];
    return q('anio:' + k, 'De qué año es', 'El ' + p.n + ', de ' + A(p.quien) + '.', String(p.anio), resumenDe(k), otros(FILA, [k]).map(function (o) { return [String(PLANES[o].anio), 'En ' + PLANES[o].anio + ' es el ' + PLANES[o].n + '.', o === hermano(k)]; }));
  });
  var CUANDO = { noria: 'Juárez se acaba de reelegir', tuxtepec: 'Lerdo busca reelegirse', sanluis: 'Díaz se reelige por última vez', ayala: 'Madero acaba de llegar', guadalupe: 'Huerta acaba de dar un golpe', aguaprieta: 'Carranza quiere dejar a Bonillas' };
  var elDeEseAnio = FILA.map(function (k) {
    return q('anio:' + k, 'Qué plan es', 'El de ' + PLANES[k].anio + ', cuando ' + CUANDO[k] + '.', PLANES[k].n, resumenDe(k), planesFalsos(k, fichaDe, hermano(k)));
  });
  function extremo(cual) {
    return cuartetos(FILA).map(function (c) {
      var k = c[cual === 'primero' ? 0 : 3], p = PLANES[k];
      return q(cual + ':' + k, cual === 'primero' ? 'Qué plan va primero' : 'Qué plan va al último', 'De estos cuatro.', p.n, resumenDe(k),
        otros(c, [k]).map(function (o) { return [PLANES[o].n, 'El ' + PLANES[o].de + ' es de ' + PLANES[o].anio + '; el ' + p.de + ', de ' + p.anio + '.']; }));
    });
  }
  var elQueSigue = FILA.slice(0, -1).map(function (k, i) {
    var s = FILA[i + 1], p = PLANES[k], b = PLANES[s];
    return q('junto:' + k, 'Qué plan sigue', 'Después del ' + p.n + '.', b.n, 'Al ' + p.de + ' (' + p.anio + ') le sigue el ' + b.de + ' (' + b.anio + ').', otros(FILA, [k, s]).map(function (o) {
      var x = PLANES[o];
      return [x.n, x.anio < p.anio ? 'El ' + x.de + ' es de ' + x.anio + ': va antes.' : 'El ' + x.de + ' es de ' + x.anio + '; el ' + b.de + ' va antes, en ' + b.anio + '.'];
    }));
  });
  var elDeAntes = FILA.slice(1).map(function (k, i) {
    var a = FILA[i], p = PLANES[k], b = PLANES[a];
    return q('junto:' + a, 'Qué plan va justo antes', 'Del ' + p.n + '.', b.n, 'Antes del ' + p.de + ' (' + p.anio + ') va el ' + b.de + ' (' + b.anio + ').', otros(FILA, [k, a]).map(function (o) {
      var x = PLANES[o];
      return [x.n, x.anio > p.anio ? 'El ' + x.de + ' es de ' + x.anio + ': va después.' : 'El ' + x.de + ' es de ' + x.anio + '; más cerca va el ' + b.de + ', de ' + b.anio + '.'];
    }));
  });
  var FLECHA = '\u00a0→ ';
  // Tres cosas en su orden: en el enunciado nunca salen acomodadas, y cada falsa dice qué par está al revés.
  function enOrden(clave, ask, ts, corto, frase, fecha, compara) {
    function cadena(v) { return v.map(function (x) { return corto(x).replace(/ /g, '\u00a0'); }).join(FLECHA); }   // un nombre no se parte en dos renglones
    return ts.map(function (t) {
      return q(clave + t.map(String).join('|'), ask, mayuscula(lista([t[1], t[2], t[0]].map(frase))) + '.', cadena(t),
        'En orden: ' + lista(t.map(function (x) { return frase(x) + ' (' + fecha(x) + ')'; })) + '.',
        VUELTAS.slice(1).map(function (v) {
          var i = v[0] > v[1] ? 0 : 1;
          return [cadena(v.map(function (j) { return t[j]; })), compara(t[v[i]], t[v[i + 1]])];
        }));
    });
  }
  var ordenPlanes = enOrden('orden:', 'En qué orden van', ternas(FILA), function (k) { return PLANES[k].s; }, enFrase, function (k) { return PLANES[k].anio; },
    function (a, b) { return 'El ' + PLANES[a].de + ' es de ' + PLANES[a].anio + '; el ' + PLANES[b].de + ', de ' + PLANES[b].anio + '.'; });
  var ordenGobiernos = enOrden('gobiernan:', 'En qué orden gobiernan', ternas(GOBIERNOS), A, A, function (k) { return GENTE[k].desde + '–' + GENTE[k].sale; },
    function (a, b) { return A(a) + ' gobierna de ' + GENTE[a].desde + ' a ' + GENTE[a].sale + '; ' + A(b) + ', de ' + GENTE[b].desde + ' a ' + GENTE[b].sale + '.'; });
  var quienGobierna = [['juarez', 'En 1870.'], ['lerdo', 'En 1874.'], ['diaz', 'En 1890.'], ['diaz', 'En 1900.'], ['madero', 'En 1912.'], ['huerta', 'A fines de 1913.'], ['carranza', 'En 1916.'], ['carranza', 'En 1918.'], ['obregon', 'En 1922.']].map(function (f) {
    return q('gobierna:' + f[0], 'Quién gobierna México', f[1], N(f[0]), gobiernaDe(f[0]), otros(GOBIERNOS, [f[0]]).map(function (k) { return [N(k), gobiernaDe(k)]; }));
  });
  var HECHOS = [
    ['el Plan de la Noria', 'noviembre de 1871'], ['la muerte de Juárez', 'julio de 1872'], ['el Plan de Tuxtepec', 'enero de 1876'], ['la batalla de Tecoac', 'noviembre de 1876'],
    ['el Plan de San Luis', 'octubre de 1910'], ['la renuncia de Díaz', 'mayo de 1911'], ['el Plan de Ayala', 'noviembre de 1911'], ['la Decena Trágica', 'febrero de 1913'],
    ['el Plan de Guadalupe', 'marzo de 1913'], ['la renuncia de Huerta', 'julio de 1914'], ['la nueva Constitución', 'febrero de 1917'], ['el Plan de Agua Prieta', 'abril de 1920'], ['la muerte de Carranza', 'mayo de 1920']
  ];
  HECHOS.forEach(function (h, i) { h.i = i; h.toString = function () { return 'h' + i; }; });
  function sinArticulo(h) { return mayuscula(h[0].replace(/^(el|la) /, '')); }
  var ordenHechos = enOrden('hechos:', 'En qué orden pasan', ternas(HECHOS).filter(function (t) { return t[2].i - t[0].i <= 5; }), sinArticulo, function (h) { return h[0]; }, function (h) { return h[1]; },
    function (a, b) { return mayuscula(a[0]) + ' es de ' + a[1] + '; ' + b[0] + ', de ' + b[1] + '.'; });
  var entreDos = [];
  HECHOS.forEach(function (a, i) {
    [2, 3].forEach(function (salto) {
      var b = HECHOS[i + salto];
      if (!b) return;
      for (var m = i + 1; m < i + salto; m++) entreDos.push(q('entre:' + i + '|' + (i + salto), 'Qué pasa entre los dos', mayuscula(a[0]) + ' y ' + b[0] + '.', mayuscula(HECHOS[m][0]), mayuscula(HECHOS[m][0]) + ' es de ' + HECHOS[m][1] + '.',
        HECHOS.filter(function (h) { return (h.i < i || h.i > i + salto) && Math.abs(h.i - m) <= 6; }).map(function (h) { return [mayuscula(h[0]), mayuscula(h[0]) + ' es de ' + h[1] + ': va ' + (h.i < i ? 'antes' : 'después') + '.']; })));
    });
  });

  /* ================= Qué sale en cada nivel =================
     Primero se sortea el grupo y luego la pregunta: así los grupos con muchas combinaciones no se comen a los demás. */
  var CATALOGO = {
    'pl-quien': {
      1: [encabeza, desconoce, quePlanEncabeza('encabeza:', true), conQuePlan('contra:', true)],
      2: [quienContraQuien, quePlanEs, quePlanEncabeza('par:', false), conQuePlan('par:', false), quienEs, quienEs, quienCadaUno, dosPlanes],
      3: [quienContraQuien, quienEs, quienCadaUno, contraCadaUno, contraEl, contraEl, aguaPrieta]
    },
    'pl-pide': {
      1: [quePide, quePide, porQue(false), porQue(false), conceptos, lemas],
      2: [quePlanPide, quePlanPide, porQue(true), porQue(true), lemas, otraCosa, detalles],
      3: [quePlanPide, porQue(true), otraCosa, detalles, detalles3, pideCadaUno]
    },
    'pl-paso': {
      1: [comoLlega, comoLlega, quienQueda, quienQueda, cualNo],
      2: [comoLlega, comoDeja, comoDeja, cualNo, sinPlan, pasos2, pasos2],
      3: [comoDeja, sinPlan, pasos2, pasos3, pasos3]
    },
    'pl-orden': {
      1: [deQueAnio, deQueAnio, elDeEseAnio, extremo('primero'), extremo('ultimo')],
      2: [elDeEseAnio, elQueSigue, elDeAntes, ordenPlanes, ordenGobiernos, quienGobierna],
      3: [ordenPlanes, ordenGobiernos, ordenHechos, ordenHechos, entreDos, entreDos, quienGobierna]
    }
  };

  /* ================= Las caras =================
     Igual que en la lección: quien gobierna va a la izquierda y quien se levanta, a la derecha, con la flecha «lo desconoce».
     Sólo sale la cara de alguien que la pregunta ya nombra; ponerle la suya a cada plan sería dar la respuesta. */
  var RETRATO = { juarez: 'juarez-1867', lerdo: 'lerdo-1874', joven: 'diaz-1876', diaz: 'diaz-1910', madero: 'madero-1910', zapata: 'zapata-1911', huerta: 'huerta-1913', carranza: 'carranza-1913', obregon: 'obregon-1920' };
  var DE_NOMBRE = {}, DE_APELLIDO = {};
  Object.keys(GENTE).forEach(function (k) { DE_NOMBRE[N(k)] = k; DE_APELLIDO[A(k)] = k; });
  function img(k) {
    var f = '/tercial/ecoems/historia/img/retrato-' + RETRATO[k], tele = document.documentElement.hasAttribute('data-proyeccion');
    return '<img class="pl-cara" src="' + f + '.webp" srcset="' + f + '.webp 360w, ' + f + '-tele.webp 720w" sizes="' + (tele ? '19vw' : '104px') + '" alt="" width="360" height="540" decoding="sync"' +
      (document.readyState === 'complete' ? '' : ' loading="lazy"') + '>';   // las de la primera pregunta no estorban al abrir la página
  }
  function conNombre(k, joven) { return '<span class="pl-quien">' + img(k === 'diaz' && joven ? 'joven' : k) + '<span class="pl-nombre">' + A(k) + '</span></span>'; }
  var DESCONOCE = '<span class="pl-flecha"><span>lo desconoce</span></span>';
  // Díaz sale joven cuando se levanta (1871 y 1876), y ya mayor cuando gobierna.
  function esJoven(t) { return /Noria|Tuxtepec|187\d|contra Juárez|contra Lerdo|Quién lo encabeza|Quién se levanta/.test(t); }
  // Los que se nombran, en el orden en que se leen. Adolfo de la Huerta no es Victoriano.
  function nombrados(t) {
    var r = [];
    t.replace(/Adolfo de la Huerta|De la Huerta/g, '').replace(/Juárez|Lerdo|Díaz|Madero|Zapata|Huerta|Carranza|Obregón/g, function (a) { var k = DE_APELLIDO[a]; if (r.indexOf(k) < 0) r.push(k); return a; });
    return r;
  }
  // Cómo se dibuja cada opción, si las cuatro son personas o parejas; si no, null.
  function carasEnOpciones(ops, t) {
    var joven = esJoven(t);
    if (ops.every(function (o) { return DE_NOMBRE[o]; })) return function (o) {
      return '<span class="pl-persona">' + img(o === N('diaz') && joven ? 'joven' : DE_NOMBRE[o]) + '<span class="pl-nombre">' + o + '</span></span>';
    };
    function par(o) { var m = /^(\S+) contra (\S+)$/.exec(o); return m && DE_APELLIDO[m[1]] && DE_APELLIDO[m[2]] ? [DE_APELLIDO[m[2]], DE_APELLIDO[m[1]]] : null; }
    if (ops.every(par)) return function (o) {
      var d = par(o), antes = d.indexOf('juarez') >= 0 || d.indexOf('lerdo') >= 0;
      return '<span class="pl-duelo"><span class="pl-oculto">' + o + '</span><span class="pl-escena" aria-hidden="true">' + conNombre(d[0], antes) + '<span class="pl-flecha"></span>' + conNombre(d[1], antes) + '</span></span>';
    };
    return null;
  }
  // En las dos primeras se nombran hechos; en las otras, la respuesta es alguien más y la cara confundiría.
  var SIN_CARAS = ['En qué orden pasan', 'Qué pasa entre los dos', 'Quién falta', 'Quién es presidente'];
  function carasEnPregunta(p) {
    var t = p.ask + ': ' + p.enun, joven = esJoven(t), quien = nombrados(t);
    if (SIN_CARAS.indexOf(p.ask) >= 0 || !quien.length) return '';
    if (p.ask === 'Cuántos empiezan con un plan') quien = GOBIERNOS;
    if (p.ask === 'Por qué sigue Lerdo') quien = ['juarez', 'lerdo'];
    if (quien.length === 1) return img(quien[0] === 'diaz' && joven ? 'joven' : quien[0]);
    if (/ contra /.test(p.enun)) return quien.slice(1).map(function (k) { return conNombre(k, joven); }).join('') + DESCONOCE + conNombre(quien[0], joven);
    return quien.map(function (k) { return conNombre(k, joven); }).join('');
  }

  function hacer(p) {
    if (typeof p === 'function') p = p();
    var vistas = {}, malas = [];
    vistas[p.ok] = true;
    p.mal.filter(function (m) { return m[2]; }).concat(barajar(p.mal.filter(function (m) { return !m[2]; }))).forEach(function (m) {
      if (malas.length === 3 || vistas[m[0]]) return;
      vistas[m[0]] = true;
      malas.push({ val: { k: 't:' + m[0], h: m[0] }, ok: false, err: m[1] });
    });
    var opciones = barajar([{ val: { k: 't:' + p.ok, h: p.ok }, ok: true }].concat(malas));
    var viste = carasEnOpciones(opciones.map(function (o) { return o.val.h; }), p.ask + ': ' + p.enun), caras = viste ? '' : carasEnPregunta(p);
    opciones.forEach(function (o) { o.val.t = o.val.h; if (viste) o.val.h = viste(o.val.t); });
    return {
      enunciado: caras ? '<span class="pl-caras" aria-hidden="true">' + caras + '</span><span class="pl-dicho">' + p.enun + '</span>' :
        viste && p.enun.length > 48 ? '<span class="pl-largo">' + p.enun + '</span>' : p.enun,   // en la tele, dos renglones y cuatro retratos: más chicos los dos
      correcta: { k: 't:' + p.ok, h: p.ok, t: p.ok }, opciones: opciones,
      meta: { ask: p.ask, dicho: p.enun, pasos: [p.por], texto: true, tema: TEMA, datos: { claves: [p.clave] } }
    };
  }
  function cabeEnReto(e) {
    return e.meta.ask.length + 1 + e.meta.dicho.length <= 120 && e.meta.pasos[0].length <= 170 && e.opciones.every(function (o) { return o.val.t.length <= 45; });
  }
  var MEMORIA = 9, recientes = [];
  function recuerda(e) {
    recientes.push(e.meta.datos.claves[0]);
    while (recientes.length > MEMORIA) recientes.shift();
    return e;
  }
  Object.keys(CATALOGO).forEach(function (id) {
    M.GENERADORES[id] = function (nivel) {
      nivel = nivel === 2 || nivel === 3 ? nivel : 1;
      var grupos = CATALOGO[id][nivel], e;
      for (var i = 0; i < 200; i++) {
        e = hacer(azar(azar(grupos)));
        if (recientes.indexOf(e.meta.datos.claves[0]) < 0 && (nivel !== 2 || cabeEnReto(e))) return recuerda(e);
      }
      return recuerda(e);
    };
  });
  M.planes = { CATALOGO: CATALOGO, hacer: hacer, cabeEnReto: cabeEnReto, olvida: function () { recientes.length = 0; } };
})();
