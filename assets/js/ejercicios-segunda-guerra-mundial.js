/*
 * ejercicios-segunda-guerra-mundial.js — Historia universal: La Segunda Guerra Mundial.
 * Se carga después de ejercicios-motor.js y suma cinco generadores con niveles 1 a 3.
 * Sólo usa datos.md; redacción propia, sin reactivos de bancos ni exámenes.
 * sg-causas: crisis, regímenes, antecedentes, hechos y consecuencias.
 * sg-bandos: países y entradas con contexto temporal; pacto no equivale a Eje.
 * sg-quien: personajes, regímenes y sucesión presidencial.
 * sg-orden: primero, último y tres hechos; sólo intervalos sin traslape.
 * sg-consecuencias: genocidio, bombas, instituciones y organización de la posguerra.
 * Cada ejercicio devuelve { enunciado, correcta, opciones: [{ val: { k, h }, ok, err }], meta }.
 * meta.datos identifica contenido y claves para la revisión aparte.
 * EN_LA_LECCION excluye el pacto y los cuatro años de entrada ya resueltos.
 * EN_LA_TAREA nace vacía. Memoria compartida de las últimas 9 preguntas: no se repite
 * en tandas de 10. Nivel 2: pregunta más enunciado 120, opción 45, porque 170 caracteres.
 */
(function () {
  'use strict';
  var M = window.TercialMotor;
  if (!M) return;
  var TEMA = 'La Segunda Guerra Mundial';
  function azar(a) { return a[Math.floor(Math.random() * a.length)]; }
  function barajar(a) { a = a.slice(); for (var i=a.length-1;i>0;i--) { var j=Math.floor(Math.random()*(i+1)), t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
  function sinEtiquetas(s) { return String(s).replace(/<[^>]+>/g, ''); }
  function vTxt(h, k) { return { k: 't:' + (k || h), h: h }; }
  var EN_LA_LECCION = { 'bandos:pacto-1939': true, 'entra:italia': true, 'entra:urss': true, 'entra:eu': true, 'entra:mexico': true };
  var EN_LA_TAREA = {};
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }
  function armar(enunciado, correcta, falsas, meta) {
    var vistas = {}, vistasH = {}, elegidas = [];
    vistas[correcta.k] = true;
    vistasH[correcta.h] = true;
    barajar(falsas).forEach(function (f) {
      if (elegidas.length >= 3 || vistas[f.val.k] || vistasH[f.val.h]) return;
      vistas[f.val.k] = true;
      vistasH[f.val.h] = true;
      elegidas.push(f);
    });
    if (elegidas.length < 3) return null;
    var opciones = [{ val: { k: correcta.k, h: correcta.h }, ok: true }].concat(elegidas.map(function (f) {
      return { val: { k: f.val.k, h: f.val.h }, ok: false, err: f.err };
    }));
    meta.tema = TEMA;
    meta.texto = true;
    return { enunciado: enunciado, correcta: opciones[0].val, opciones: barajar(opciones), meta: meta };
  }
  // Lo que ocupa en el reto: el texto, sin etiquetas.
  function largo(h) { return sinEtiquetas(h).length; }
  // Cabe en el reto: pregunta y enunciado juntos hasta 120, cada opción hasta 45 y el «porque» hasta 170.
  function cabeEnReto(e) {
    if (largo(e.meta.ask) + 1 + largo(e.enunciado) > 120) return false;
    for (var i = 0; i < e.opciones.length; i++) if (largo(e.opciones[i].val.h) > 45) return false;
    return largo(e.meta.pasos.join(' ')) <= 170;
  }
  // Las últimas preguntas que salieron, entre los cinco generadores: su enunciado y su clave. Una tanda de 10 no repite
  // ninguna, ni el mismo hecho con otras palabras.
  var MEMORIA = 9, recientes = [];
  function huella(e) { return e.meta.ask + '|' + e.enunciado; }
  function saleDeNuevo(e) {
    return recientes.some(function (r) { return r.h === huella(e) || r.c === e.meta.datos.claves[0]; });
  }
  function recuerda(e) {
    if (!e) return e;
    recientes.push({ h: huella(e), c: e.meta.datos.claves[0] });
    while (recientes.length > MEMORIA) recientes.shift();
    return e;
  }
  var BANCOS = {
  "causas": [
    {
      "id": "castigo",
      "nivel": 1,
      "ask": "Qué tratado es",
      "enun": "Castiga a Alemania en 1919 y deja resentimiento.",
      "ok": "El Tratado de Versalles",
      "mal": [
        [
          "La Gran Depresión",
          "La Gran Depresión sigue a la crisis de 1929."
        ],
        [
          "El New Deal",
          "El New Deal es la respuesta de Roosevelt a la crisis."
        ],
        [
          "La ONU",
          "La ONU nace en octubre de 1945."
        ]
      ],
      "por": "Versalles castiga a Alemania en 1919."
    },
    {
      "id": "pobreza",
      "nivel": 1,
      "ask": "Qué deja Versalles en Alemania",
      "enun": "Después de la Primera Guerra Mundial.",
      "ok": "Pobreza y resentimiento",
      "por": "El castigo de Versalles deja pobreza y resentimiento en Alemania.",
      "mal": [
        [
          "Prosperidad y apoyo al tratado",
          "Versalles impone un castigo que causa resentimiento."
        ],
        [
          "Un gobierno de Hitler en 1919",
          "Hitler llega al gobierno en 1933."
        ],
        [
          "La división en cuatro zonas",
          "Esa división viene después de la Segunda Guerra."
        ]
      ]
    },
    {
      "id": "depresion",
      "nivel": 1,
      "ask": "Qué alcance tiene esta crisis",
      "enun": "La Gran Depresión, tras la caída de la Bolsa en 1929.",
      "ok": "Se extiende a otros países",
      "mal": [
        [
          "Se limita a Nueva York",
          "La crisis se extiende fuera de Nueva York."
        ],
        [
          "Sólo afecta a Alemania",
          "La crisis empieza en Estados Unidos y llega a otros países."
        ],
        [
          "Sólo afecta a Japón",
          "La crisis tiene alcance internacional."
        ]
      ],
      "por": "La crisis de 1929 se extiende a otros países: es la Gran Depresión."
    },
    {
      "id": "obras",
      "nivel": 1,
      "ask": "Qué programa es",
      "enun": "Intervención estatal con obras públicas y empleo en Estados Unidos.",
      "ok": "El New Deal",
      "mal": [
        [
          "El Tratado de Versalles",
          "Versalles castiga a Alemania en 1919."
        ],
        [
          "La Gran Depresión",
          "La Gran Depresión sigue a la crisis de 1929."
        ],
        [
          "La ONU",
          "La ONU nace en octubre de 1945."
        ]
      ],
      "por": "El New Deal es la respuesta de Roosevelt a la crisis."
    },
    {
      "id": "bancos",
      "nivel": 1,
      "ask": "Por qué el New Deal responde a la crisis",
      "enun": "En Estados Unidos, desde 1933.",
      "ok": "El Estado interviene en la economía",
      "por": "El Estado crea empleo con obras públicas y pone reglas a los bancos.",
      "mal": [
        [
          "El Estado deja de regular los bancos",
          "El New Deal establece reglas para los bancos."
        ],
        [
          "Se suspenden las obras públicas",
          "El programa impulsa obras públicas para crear empleo."
        ],
        [
          "Se deja el empleo sólo al mercado",
          "El Estado interviene para crear empleo."
        ]
      ]
    },
    {
      "id": "fascismo",
      "nivel": 1,
      "ask": "Qué régimen es",
      "enun": "Mussolini impone un gobierno nacionalista y de partido único.",
      "ok": "El fascismo",
      "mal": [
        [
          "El nazismo",
          "El nazismo de Hitler pone en el centro el racismo y el antisemitismo."
        ],
        [
          "El régimen de Stalin",
          "Stalin gobierna un régimen totalitario comunista en la URSS."
        ],
        [
          "El militarismo",
          "Japón tiene un gobierno militarista con Hirohito."
        ]
      ],
      "por": "Mussolini encabeza el fascismo en Italia."
    },
    {
      "id": "nazismo",
      "nivel": 1,
      "ask": "Qué régimen es",
      "enun": "El régimen de Hitler pone el racismo y el antisemitismo en el centro.",
      "ok": "El nazismo",
      "mal": [
        [
          "El fascismo",
          "Mussolini encabeza el fascismo en Italia."
        ],
        [
          "El régimen de Stalin",
          "Stalin gobierna un régimen totalitario comunista en la URSS."
        ],
        [
          "El militarismo",
          "Japón tiene un gobierno militarista con Hirohito."
        ]
      ],
      "por": "El nazismo de Hitler pone en el centro el racismo y el antisemitismo."
    },
    {
      "id": "stalinismo",
      "nivel": 1,
      "ask": "Qué régimen es",
      "enun": "Régimen totalitario comunista de la URSS.",
      "ok": "El régimen de Stalin",
      "mal": [
        [
          "El fascismo",
          "Mussolini encabeza el fascismo en Italia."
        ],
        [
          "El nazismo",
          "El nazismo de Hitler pone en el centro el racismo y el antisemitismo."
        ],
        [
          "El militarismo",
          "Japón tiene un gobierno militarista con Hirohito."
        ]
      ],
      "por": "Stalin gobierna un régimen totalitario comunista en la URSS."
    },
    {
      "id": "japon",
      "nivel": 1,
      "ask": "Qué régimen es",
      "enun": "En Japón, el ejército domina el gobierno durante la expansión en Asia.",
      "ok": "El militarismo",
      "mal": [
        [
          "El fascismo",
          "Mussolini encabeza el fascismo en Italia."
        ],
        [
          "El nazismo",
          "El nazismo de Hitler pone en el centro el racismo y el antisemitismo."
        ],
        [
          "El régimen de Stalin",
          "Stalin gobierna un régimen totalitario comunista en la URSS."
        ]
      ],
      "por": "Japón tiene un gobierno militarista con Hirohito."
    },
    {
      "id": "partido",
      "nivel": 1,
      "ask": "Qué forma de gobierno es",
      "enun": "Un solo partido y un líder con todo el poder.",
      "ok": "El totalitarismo",
      "mal": [
        [
          "El gobierno con varios partidos",
          "El totalitarismo impone un solo partido."
        ],
        [
          "El gobierno con libertad de prensa",
          "El totalitarismo usa propaganda y censura."
        ],
        [
          "El gobierno con libertades políticas",
          "El totalitarismo suprime libertades políticas."
        ]
      ],
      "por": "El totalitarismo concentra el poder y suprime libertades."
    },
    {
      "id": "censura",
      "nivel": 1,
      "ask": "Cuál sí es un rasgo totalitario",
      "enun": "Piensa en cómo se controla la información.",
      "ok": "La propaganda y la censura",
      "por": "Los regímenes totalitarios usan propaganda y censura para controlar la información.",
      "mal": [
        [
          "La libertad de prensa",
          "El totalitarismo suprime libertades."
        ],
        [
          "La crítica libre al gobierno",
          "La censura impide la crítica libre."
        ],
        [
          "La libertad de difundir ideas",
          "El régimen controla las ideas que se difunden."
        ]
      ]
    },
    {
      "id": "comunes",
      "nivel": 1,
      "ask": "Cuál no es un rasgo totalitario",
      "enun": "En los regímenes de Hitler y Stalin.",
      "ok": "La libertad de expresión",
      "por": "El totalitarismo concentra el poder y suprime libertades.",
      "mal": [
        [
          "El partido único",
          "Un solo partido concentra el poder."
        ],
        [
          "La censura",
          "La censura sí es un rasgo totalitario."
        ],
        [
          "Un líder con todo el poder",
          "El poder concentrado en un líder sí es un rasgo totalitario."
        ]
      ]
    },
    {
      "id": "causa-versalles",
      "nivel": 1,
      "ask": "Qué es",
      "enun": "El resentimiento por el castigo de Versalles.",
      "ok": "Una causa de la guerra",
      "mal": [
        [
          "Un hecho de la guerra",
          "Los combates de 1939 a 1945 son hechos de la guerra."
        ],
        [
          "Una consecuencia de la guerra",
          "La ONU y la división de Alemania forman parte de la posguerra."
        ],
        [
          "Una respuesta a la crisis de 1929",
          "El New Deal responde a la crisis económica."
        ]
      ],
      "por": "El castigo de Versalles deja resentimiento antes de la guerra."
    },
    {
      "id": "polonia",
      "nivel": 1,
      "ask": "Qué es",
      "enun": "Alemania invade Polonia en septiembre de 1939.",
      "ok": "Un hecho de la guerra",
      "mal": [
        [
          "Una causa de la guerra",
          "El castigo de Versalles deja resentimiento antes de la guerra."
        ],
        [
          "Una consecuencia de la guerra",
          "La ONU y la división de Alemania forman parte de la posguerra."
        ],
        [
          "Una respuesta a la crisis de 1929",
          "El New Deal responde a la crisis económica."
        ]
      ],
      "por": "Los combates de 1939 a 1945 son hechos de la guerra."
    },
    {
      "id": "midway",
      "nivel": 1,
      "ask": "Qué es",
      "enun": "Estados Unidos detiene a Japón en Midway.",
      "ok": "Un hecho de la guerra",
      "mal": [
        [
          "Una causa de la guerra",
          "El castigo de Versalles deja resentimiento antes de la guerra."
        ],
        [
          "Una consecuencia de la guerra",
          "La ONU y la división de Alemania forman parte de la posguerra."
        ],
        [
          "Una respuesta a la crisis de 1929",
          "El New Deal responde a la crisis económica."
        ]
      ],
      "por": "Los combates de 1939 a 1945 son hechos de la guerra."
    },
    {
      "id": "normandia",
      "nivel": 1,
      "ask": "Qué es",
      "enun": "Los Aliados desembarcan en Normandía en 1944.",
      "ok": "Un hecho de la guerra",
      "mal": [
        [
          "Una causa de la guerra",
          "El castigo de Versalles deja resentimiento antes de la guerra."
        ],
        [
          "Una consecuencia de la guerra",
          "La ONU y la división de Alemania forman parte de la posguerra."
        ],
        [
          "Una respuesta a la crisis de 1929",
          "El New Deal responde a la crisis económica."
        ]
      ],
      "por": "Los combates de 1939 a 1945 son hechos de la guerra."
    },
    {
      "id": "onu",
      "nivel": 1,
      "ask": "Qué es",
      "enun": "Nace la ONU en octubre de 1945.",
      "ok": "Una consecuencia de la guerra",
      "mal": [
        [
          "Una causa de la guerra",
          "El castigo de Versalles deja resentimiento antes de la guerra."
        ],
        [
          "Un hecho de la guerra",
          "Los combates de 1939 a 1945 son hechos de la guerra."
        ],
        [
          "Una respuesta a la crisis de 1929",
          "El New Deal responde a la crisis económica."
        ]
      ],
      "por": "La ONU y la división de Alemania forman parte de la posguerra."
    },
    {
      "id": "zonas",
      "nivel": 1,
      "ask": "Qué es",
      "enun": "Alemania queda dividida en cuatro zonas de ocupación.",
      "ok": "Una consecuencia de la guerra",
      "mal": [
        [
          "Una causa de la guerra",
          "El castigo de Versalles deja resentimiento antes de la guerra."
        ],
        [
          "Un hecho de la guerra",
          "Los combates de 1939 a 1945 son hechos de la guerra."
        ],
        [
          "Una respuesta a la crisis de 1929",
          "El New Deal responde a la crisis económica."
        ]
      ],
      "por": "La ONU y la división de Alemania forman parte de la posguerra."
    },
    {
      "id": "respuesta",
      "nivel": 1,
      "ask": "Qué es",
      "enun": "Roosevelt impulsa el New Deal ante la Gran Depresión.",
      "ok": "Una respuesta a la crisis de 1929",
      "mal": [
        [
          "Una causa de la guerra",
          "El castigo de Versalles deja resentimiento antes de la guerra."
        ],
        [
          "Un hecho de la guerra",
          "Los combates de 1939 a 1945 son hechos de la guerra."
        ],
        [
          "Una consecuencia de la guerra",
          "La ONU y la división de Alemania forman parte de la posguerra."
        ]
      ],
      "por": "El New Deal responde a la crisis económica."
    },
    {
      "id": "bolsa",
      "nivel": 1,
      "ask": "Qué favorece la crisis de 1929",
      "enun": "Antes de la caída de la Bolsa de Nueva York.",
      "ok": "Sobreproducción y especulación",
      "por": "La sobreproducción, la especulación y el crédito excesivo causan la crisis de 1929.",
      "mal": [
        [
          "Reglas bancarias del New Deal",
          "Esas reglas son una respuesta de 1933."
        ],
        [
          "Empleo mediante obras públicas",
          "El empleo público responde a la crisis."
        ],
        [
          "Menos crédito y menos producción",
          "Los datos señalan crédito excesivo y sobreproducción."
        ]
      ]
    },
    {
      "id": "credito",
      "nivel": 1,
      "ask": "Qué provocan",
      "enun": "Crédito excesivo, sobreproducción y especulación.",
      "ok": "La crisis de 1929",
      "mal": [
        [
          "El fin de la crisis económica",
          "Esos factores provocan la crisis; no la resuelven."
        ],
        [
          "El éxito de las reglas bancarias",
          "Las reglas del New Deal responden a la crisis."
        ],
        [
          "La recuperación por obras públicas",
          "Las obras públicas son una respuesta posterior a la crisis."
        ]
      ],
      "por": "Esas son causas de la caída de la Bolsa en 1929."
    },
    {
      "id": "apaciguamiento",
      "nivel": 1,
      "ask": "Qué buscan",
      "enun": "Inglaterra y Francia ceden ante Alemania en 1938.",
      "ok": "Evitar la guerra",
      "mal": [
        [
          "Abrir un frente en el oeste",
          "Ese es el objetivo del desembarco de Normandía de 1944."
        ],
        [
          "Dividir Alemania en zonas",
          "La división de Alemania se acuerda en Yalta en 1945."
        ],
        [
          "Regular los bancos de Estados Unidos",
          "Eso forma parte del New Deal."
        ]
      ],
      "por": "Ceden ante la expansión alemana para evitar la guerra."
    },
    {
      "id": "sudetes",
      "nivel": 1,
      "ask": "Qué región ocupa",
      "enun": "Alemania, en Checoslovaquia, en 1938.",
      "ok": "Los Sudetes",
      "mal": [
        [
          "Manchuria",
          "Japón invade Manchuria en 1931."
        ],
        [
          "Filipinas",
          "El Escuadrón 201 combate en Filipinas en 1945."
        ],
        [
          "Normandía",
          "Los Aliados desembarcan en Normandía en 1944."
        ]
      ],
      "por": "Alemania se queda con los Sudetes y Austria en 1938."
    },
    {
      "id": "franco",
      "nivel": 1,
      "ask": "Quién gana la guerra civil",
      "enun": "En España, de 1936 a 1939, con ayuda de Alemania e Italia.",
      "ok": "Francisco Franco",
      "mal": [
        [
          "Benito Mussolini",
          "Mussolini toma el gobierno de Italia en 1922."
        ],
        [
          "Adolf Hitler",
          "Hitler llega al gobierno alemán en 1933."
        ],
        [
          "José Stalin",
          "Stalin gobierna la URSS después de Lenin."
        ]
      ],
      "por": "Franco gana la guerra civil española de 1936 a 1939."
    },
    {
      "id": "social",
      "nivel": 1,
      "ask": "Qué consecuencias sociales tiene",
      "enun": "La crisis de 1929.",
      "ok": "Desempleo y pobreza",
      "por": "La quiebra de bancos y el desempleo agravan la pobreza.",
      "mal": [
        [
          "Pleno empleo y prosperidad",
          "La crisis aumenta el desempleo."
        ],
        [
          "Más empleo por la especulación",
          "La especulación contribuye a la crisis."
        ],
        [
          "Bienestar por la quiebra de bancos",
          "La quiebra de bancos agrava la crisis."
        ]
      ]
    },
    {
      "id": "quiebras",
      "nivel": 1,
      "ask": "Qué pasa con los bancos",
      "enun": "Después de la caída de la Bolsa en 1929.",
      "ok": "Muchos quiebran",
      "por": "La crisis provoca quiebras de bancos y desempleo.",
      "mal": [
        [
          "Todos quedan a salvo de la crisis",
          "La crisis alcanza a los bancos."
        ],
        [
          "Crean el New Deal en 1929",
          "El New Deal es un programa de Roosevelt de 1933."
        ],
        [
          "Evitan que la crisis salga de Nueva York",
          "La crisis se extiende a otros países."
        ]
      ]
    },
    {
      "id": "empleo",
      "nivel": 1,
      "ask": "Para qué sirven las obras públicas",
      "enun": "En el New Deal de Roosevelt.",
      "ok": "Para crear empleo",
      "por": "El New Deal combate la crisis mediante empleo y obras públicas.",
      "mal": [
        [
          "Para reducir la intervención estatal",
          "Las obras públicas son intervención del Estado."
        ],
        [
          "Para eliminar las reglas bancarias",
          "El New Deal también regula los bancos."
        ],
        [
          "Para expandir la especulación",
          "La especulación es una causa de la crisis."
        ]
      ]
    },
    {
      "id": "austria",
      "nivel": 1,
      "ask": "Qué país ocupa Alemania en 1938",
      "enun": "Además de los Sudetes.",
      "ok": "Austria",
      "por": "Alemania se queda con Austria y los Sudetes en 1938.",
      "mal": [
        [
          "Polonia",
          "Alemania invade Polonia en 1939."
        ],
        [
          "Francia",
          "Francia cae en 1940."
        ],
        [
          "La URSS",
          "La invasión alemana de la URSS es de 1941."
        ]
      ]
    },
    {
      "id": "apoyo",
      "nivel": 1,
      "ask": "Qué favorece la llegada de Hitler",
      "enun": "Al gobierno alemán en 1933.",
      "ok": "La crisis y el resentimiento",
      "por": "Hitler llega al gobierno apoyado en la crisis y el resentimiento.",
      "mal": [
        [
          "La creación de la ONU",
          "La ONU nace en 1945."
        ],
        [
          "La rendición de Alemania",
          "Alemania se rinde en 1945."
        ],
        [
          "Los acuerdos de Yalta",
          "Yalta ocurre en febrero de 1945."
        ]
      ]
    },
    {
      "id": "poder",
      "nivel": 1,
      "ask": "Cómo se reparte el poder",
      "enun": "En un régimen totalitario.",
      "ok": "Un líder concentra todo el poder",
      "por": "Un solo partido y un líder con todo el poder son rasgos totalitarios.",
      "mal": [
        [
          "Entre partidos que compiten libremente",
          "El totalitarismo impone un solo partido."
        ],
        [
          "Entre ciudadanos con plena libertad",
          "El totalitarismo suprime libertades."
        ],
        [
          "Entre medios que critican sin censura",
          "El régimen usa propaganda y censura."
        ]
      ]
    },
    {
      "id": "manchuria",
      "nivel": 1,
      "ask": "Qué invade Japón en 1931",
      "enun": "Durante su expansión en Asia.",
      "ok": "Manchuria",
      "por": "Japón invade Manchuria en 1931 y China en 1937.",
      "mal": [
        [
          "China",
          "La invasión de China es de 1937."
        ],
        [
          "Polonia",
          "Alemania invade Polonia en 1939."
        ],
        [
          "La URSS",
          "Alemania invade la URSS en 1941."
        ]
      ]
    },
    {
      "id": "china",
      "nivel": 1,
      "ask": "Cuándo invade Japón China",
      "enun": "Después de ocupar Manchuria en 1931.",
      "ok": "En 1937",
      "por": "La invasión japonesa de China es de 1937.",
      "mal": [
        [
          "En 1931",
          "Ese año Japón invade Manchuria."
        ],
        [
          "En 1939",
          "Ese año Alemania invade Polonia."
        ],
        [
          "En 1941",
          "Ese año Japón ataca Pearl Harbor."
        ]
      ]
    }
  ],
  "bandos": [
    {
      "id": "invade",
      "nivel": 1,
      "ask": "Qué país es",
      "enun": "Invade Polonia el 1 de septiembre de 1939.",
      "ok": "Alemania",
      "mal": [
        [
          "Japón",
          "Japón firma el Eje y ataca Pearl Harbor."
        ],
        [
          "Estados Unidos",
          "Estados Unidos combate con los Aliados tras Pearl Harbor."
        ],
        [
          "La URSS",
          "La URSS pasa a los Aliados al ser invadida por Alemania."
        ]
      ],
      "por": "Alemania invade Polonia y forma parte del Eje."
    },
    {
      "id": "pearl-autor",
      "nivel": 1,
      "ask": "Qué país es",
      "enun": "Ataca Pearl Harbor el 7 de diciembre de 1941.",
      "ok": "Japón",
      "mal": [
        [
          "Alemania",
          "Alemania invade Polonia y forma parte del Eje."
        ],
        [
          "Italia",
          "Italia pertenece al Eje, pero Japón ataca Pearl Harbor."
        ],
        [
          "La URSS",
          "La URSS pasa a los Aliados al ser invadida por Alemania."
        ]
      ],
      "por": "Japón firma el Eje y ataca Pearl Harbor."
    },
    {
      "id": "midway",
      "nivel": 1,
      "ask": "Qué país es",
      "enun": "Detiene a Japón en Midway en junio de 1942.",
      "ok": "Estados Unidos",
      "mal": [
        [
          "Alemania",
          "Alemania invade Polonia y forma parte del Eje."
        ],
        [
          "El Reino Unido",
          "Estados Unidos detiene a Japón en Midway."
        ],
        [
          "La URSS",
          "La URSS pasa a los Aliados al ser invadida por Alemania."
        ]
      ],
      "por": "Estados Unidos combate con los Aliados tras Pearl Harbor."
    },
    {
      "id": "stalingrado",
      "nivel": 1,
      "ask": "Qué país es",
      "enun": "Detiene a Alemania en Stalingrado entre 1942 y 1943.",
      "ok": "La URSS",
      "mal": [
        [
          "El Reino Unido",
          "La URSS detiene a Alemania en Stalingrado."
        ],
        [
          "Japón",
          "Japón firma el Eje y ataca Pearl Harbor."
        ],
        [
          "Estados Unidos",
          "Estados Unidos combate con los Aliados tras Pearl Harbor."
        ]
      ],
      "por": "La URSS pasa a los Aliados al ser invadida por Alemania."
    },
    {
      "id": "alemania",
      "nivel": 1,
      "ask": "De qué lado pelea",
      "enun": "Alemania, en 1940.",
      "ok": "Con el Eje",
      "por": "Alemania forma el Eje con Italia y Japón.",
      "mal": [
        [
          "Con los Aliados",
          "Son bandos contrarios. Alemania forma el Eje con Italia y Japón."
        ],
        [
          "Con los dos: cambia a media guerra",
          "No cambia de bando en ese momento. Alemania forma el Eje con Italia y Japón."
        ],
        [
          "Con ninguno: no entra",
          "Sí participa en la guerra. Alemania forma el Eje con Italia y Japón."
        ]
      ]
    },
    {
      "id": "italia",
      "nivel": 1,
      "ask": "De qué lado pelea",
      "enun": "Italia, al entrar en junio de 1940.",
      "ok": "Con el Eje",
      "por": "Italia entra con Alemania en 1940; se rinde en 1943.",
      "mal": [
        [
          "Con los Aliados",
          "Son bandos contrarios. Italia entra con Alemania en 1940; se rinde en 1943."
        ],
        [
          "Con los dos: cambia a media guerra",
          "No cambia de bando en ese momento. Italia entra con Alemania en 1940; se rinde en 1943."
        ],
        [
          "Con ninguno: no entra",
          "Sí participa en la guerra. Italia entra con Alemania en 1940; se rinde en 1943."
        ]
      ]
    },
    {
      "id": "japon",
      "nivel": 1,
      "ask": "De qué lado pelea",
      "enun": "Japón, en 1941.",
      "ok": "Con el Eje",
      "por": "Japón forma parte del Eje con Alemania e Italia.",
      "mal": [
        [
          "Con los Aliados",
          "Son bandos contrarios. Japón forma parte del Eje con Alemania e Italia."
        ],
        [
          "Con los dos: cambia a media guerra",
          "No cambia de bando en ese momento. Japón forma parte del Eje con Alemania e Italia."
        ],
        [
          "Con ninguno: no entra",
          "Sí participa en la guerra. Japón forma parte del Eje con Alemania e Italia."
        ]
      ]
    },
    {
      "id": "reino",
      "nivel": 1,
      "ask": "De qué lado pelea",
      "enun": "El Reino Unido, desde septiembre de 1939.",
      "ok": "Con los Aliados",
      "por": "El Reino Unido declara la guerra a Alemania y pelea con los Aliados.",
      "mal": [
        [
          "Con el Eje",
          "Son bandos contrarios. El Reino Unido declara la guerra a Alemania y pelea con los Aliados."
        ],
        [
          "Con los dos: cambia a media guerra",
          "No cambia de bando en ese momento. El Reino Unido declara la guerra a Alemania y pelea con los Aliados."
        ],
        [
          "Con ninguno: no entra",
          "Sí participa en la guerra. El Reino Unido declara la guerra a Alemania y pelea con los Aliados."
        ]
      ]
    },
    {
      "id": "francia",
      "nivel": 1,
      "ask": "De qué lado pelea",
      "enun": "Francia, al entrar en septiembre de 1939.",
      "ok": "Con los Aliados",
      "por": "Francia entra con los Aliados; cae ante Alemania en junio de 1940.",
      "mal": [
        [
          "Con el Eje",
          "Son bandos contrarios. Francia entra con los Aliados; cae ante Alemania en junio de 1940."
        ],
        [
          "Con los dos: cambia a media guerra",
          "No cambia de bando en ese momento. Francia entra con los Aliados; cae ante Alemania en junio de 1940."
        ],
        [
          "Con ninguno: no entra",
          "Sí participa en la guerra. Francia entra con los Aliados; cae ante Alemania en junio de 1940."
        ]
      ]
    },
    {
      "id": "urss-1941",
      "nivel": 1,
      "ask": "De qué lado pelea",
      "enun": "La URSS, desde junio de 1941.",
      "ok": "Con los Aliados",
      "por": "La URSS pasa a los Aliados cuando Alemania la invade en 1941.",
      "mal": [
        [
          "Con el Eje",
          "Son bandos contrarios. La URSS pasa a los Aliados cuando Alemania la invade en 1941."
        ],
        [
          "Con los dos: cambia a media guerra",
          "No cambia de bando en ese momento. La URSS pasa a los Aliados cuando Alemania la invade en 1941."
        ],
        [
          "Con ninguno: no entra",
          "Sí participa en la guerra. La URSS pasa a los Aliados cuando Alemania la invade en 1941."
        ]
      ]
    },
    {
      "id": "eu",
      "nivel": 1,
      "ask": "De qué lado pelea",
      "enun": "Estados Unidos, desde diciembre de 1941.",
      "ok": "Con los Aliados",
      "por": "Estados Unidos entra con los Aliados después de Pearl Harbor.",
      "mal": [
        [
          "Con el Eje",
          "Son bandos contrarios. Estados Unidos entra con los Aliados después de Pearl Harbor."
        ],
        [
          "Con los dos: cambia a media guerra",
          "No cambia de bando en ese momento. Estados Unidos entra con los Aliados después de Pearl Harbor."
        ],
        [
          "Con ninguno: no entra",
          "Sí participa en la guerra. Estados Unidos entra con los Aliados después de Pearl Harbor."
        ]
      ]
    },
    {
      "id": "mexico",
      "nivel": 1,
      "ask": "De qué lado pelea",
      "enun": "México, desde mayo de 1942.",
      "ok": "Con los Aliados",
      "por": "México declara la guerra al Eje y queda con los Aliados.",
      "mal": [
        [
          "Con el Eje",
          "Son bandos contrarios. México declara la guerra al Eje y queda con los Aliados."
        ],
        [
          "Con los dos: cambia a media guerra",
          "No cambia de bando en ese momento. México declara la guerra al Eje y queda con los Aliados."
        ],
        [
          "Con ninguno: no entra",
          "Sí participa en la guerra. México declara la guerra al Eje y queda con los Aliados."
        ]
      ]
    },
    {
      "id": "china",
      "nivel": 1,
      "ask": "De qué lado pelea",
      "enun": "China, durante la Segunda Guerra Mundial.",
      "ok": "Con los Aliados",
      "por": "China pelea con los Aliados contra el Eje.",
      "mal": [
        [
          "Con el Eje",
          "Son bandos contrarios. China pelea con los Aliados contra el Eje."
        ],
        [
          "Con los dos: cambia a media guerra",
          "No cambia de bando en ese momento. China pelea con los Aliados contra el Eje."
        ],
        [
          "Con ninguno: no entra",
          "Sí participa en la guerra. China pelea con los Aliados contra el Eje."
        ]
      ]
    },
    {
      "id": "entra-urss",
      "nivel": 1,
      "ask": "Qué hecho lo provoca",
      "enun": "La URSS pasa a los Aliados en junio de 1941.",
      "ok": "La invasión alemana de la URSS",
      "mal": [
        [
          "El ataque japonés a Pearl Harbor",
          "El ataque a Pearl Harbor provoca la entrada de Estados Unidos."
        ],
        [
          "El hundimiento de petroleros mexicanos",
          "Los hundimientos del Potrero del Llano y el Faja de Oro llevan a México a declarar la guerra."
        ],
        [
          "La invasión alemana de Polonia",
          "Reino Unido y Francia declaran la guerra tras la invasión de Polonia."
        ]
      ],
      "por": "Alemania invade la URSS en la Operación Barbarroja."
    },
    {
      "id": "entra-eu",
      "nivel": 1,
      "ask": "Qué hecho lo provoca",
      "enun": "Estados Unidos entra a la guerra en diciembre de 1941.",
      "ok": "El ataque japonés a Pearl Harbor",
      "mal": [
        [
          "La invasión alemana de la URSS",
          "Alemania invade la URSS en la Operación Barbarroja."
        ],
        [
          "El hundimiento de petroleros mexicanos",
          "Los hundimientos del Potrero del Llano y el Faja de Oro llevan a México a declarar la guerra."
        ],
        [
          "La invasión alemana de Polonia",
          "Reino Unido y Francia declaran la guerra tras la invasión de Polonia."
        ]
      ],
      "por": "El ataque a Pearl Harbor provoca la entrada de Estados Unidos."
    },
    {
      "id": "entra-mexico",
      "nivel": 1,
      "ask": "Qué hecho lo provoca",
      "enun": "México declara la guerra al Eje en mayo de 1942.",
      "ok": "El hundimiento de petroleros mexicanos",
      "mal": [
        [
          "La invasión alemana de la URSS",
          "Alemania invade la URSS en la Operación Barbarroja."
        ],
        [
          "El ataque japonés a Pearl Harbor",
          "El ataque a Pearl Harbor provoca la entrada de Estados Unidos."
        ],
        [
          "La invasión alemana de Polonia",
          "Reino Unido y Francia declaran la guerra tras la invasión de Polonia."
        ]
      ],
      "por": "Los hundimientos del Potrero del Llano y el Faja de Oro llevan a México a declarar la guerra."
    },
    {
      "id": "entra-reino",
      "nivel": 1,
      "ask": "Qué hecho lo provoca",
      "enun": "Reino Unido declara la guerra el 3 de septiembre de 1939.",
      "ok": "La invasión alemana de Polonia",
      "mal": [
        [
          "La invasión alemana de la URSS",
          "Alemania invade la URSS en la Operación Barbarroja."
        ],
        [
          "El ataque japonés a Pearl Harbor",
          "El ataque a Pearl Harbor provoca la entrada de Estados Unidos."
        ],
        [
          "El hundimiento de petroleros mexicanos",
          "Los hundimientos del Potrero del Llano y el Faja de Oro llevan a México a declarar la guerra."
        ]
      ],
      "por": "Reino Unido y Francia declaran la guerra tras la invasión de Polonia."
    },
    {
      "id": "entra-francia",
      "nivel": 1,
      "ask": "Qué hecho lo provoca",
      "enun": "Francia declara la guerra el 3 de septiembre de 1939.",
      "ok": "La invasión alemana de Polonia",
      "mal": [
        [
          "La invasión alemana de la URSS",
          "Alemania invade la URSS en la Operación Barbarroja."
        ],
        [
          "El ataque japonés a Pearl Harbor",
          "El ataque a Pearl Harbor provoca la entrada de Estados Unidos."
        ],
        [
          "El hundimiento de petroleros mexicanos",
          "Los hundimientos del Potrero del Llano y el Faja de Oro llevan a México a declarar la guerra."
        ]
      ],
      "por": "Reino Unido y Francia declaran la guerra tras la invasión de Polonia."
    },
    {
      "id": "escuadron",
      "nivel": 1,
      "ask": "Dónde combate",
      "enun": "El Escuadrón 201 de México combate en 1945.",
      "ok": "En Filipinas",
      "mal": [
        [
          "En Normandía",
          "Normandía es el desembarco aliado de junio de 1944."
        ],
        [
          "En Stalingrado",
          "En Stalingrado la URSS detiene a Alemania."
        ],
        [
          "En Pearl Harbor",
          "Pearl Harbor es el lugar del ataque japonés de diciembre de 1941."
        ]
      ],
      "por": "El Escuadrón 201 combate en Filipinas en 1945."
    },
    {
      "id": "petroleros",
      "nivel": 1,
      "ask": "Quién los hunde",
      "enun": "El Potrero del Llano y el Faja de Oro, en mayo de 1942.",
      "ok": "Submarinos alemanes",
      "mal": [
        [
          "La aviación japonesa",
          "La aviación japonesa ataca Pearl Harbor."
        ],
        [
          "El Escuadrón 201",
          "El Escuadrón 201 combate en Filipinas en 1945."
        ],
        [
          "Las fuerzas soviéticas",
          "La URSS combate contra Alemania en Stalingrado."
        ]
      ],
      "por": "Submarinos alemanes hunden los dos petroleros mexicanos."
    },
    {
      "id": "urss-1939",
      "nivel": 1,
      "ask": "Qué significa el pacto para la URSS",
      "enun": "Alemania y la URSS lo firman en agosto de 1939.",
      "ok": "No la vuelve parte del Eje",
      "mal": [
        [
          "Ya combate con los Aliados",
          "Pasa a los Aliados cuando Alemania la invade en 1941."
        ],
        [
          "Firma el Eje con Japón e Italia",
          "El Eje lo firman Alemania, Italia y Japón."
        ],
        [
          "Entra por el ataque a Pearl Harbor",
          "Pearl Harbor provoca la entrada de Estados Unidos."
        ]
      ],
      "por": "La URSS tiene un pacto de no agresión y pasa a los Aliados en 1941."
    },
    {
      "id": "italia-rendicion",
      "nivel": 1,
      "ask": "Qué le pasa a Italia",
      "enun": "En septiembre de 1943, después de la caída de Mussolini.",
      "ok": "Italia se rinde",
      "mal": [
        [
          "Italia entra con Alemania",
          "Italia entra con Alemania en junio de 1940."
        ],
        [
          "Italia firma el Eje por primera vez",
          "El Eje se firma en septiembre de 1940."
        ],
        [
          "Mussolini toma el gobierno",
          "Mussolini toma el gobierno en 1922."
        ]
      ],
      "por": "Italia se rinde en septiembre de 1943."
    },
    {
      "id": "francia-caida",
      "nivel": 1,
      "ask": "Qué le pasa a Francia",
      "enun": "En junio de 1940, con la guerra relámpago.",
      "ok": "Francia cae ante Alemania",
      "mal": [
        [
          "París es liberado",
          "París es liberado en agosto de 1944."
        ],
        [
          "Francia declara la guerra",
          "Francia declara la guerra en septiembre de 1939."
        ],
        [
          "Alemania se rinde",
          "Alemania se rinde en mayo de 1945."
        ]
      ],
      "por": "Francia cae ante la guerra relámpago alemana en junio de 1940."
    },
    {
      "id": "esc-identidad",
      "nivel": 1,
      "ask": "Qué hace el Escuadrón 201",
      "enun": "Durante la participación de México en la guerra.",
      "ok": "Combate en Filipinas en 1945",
      "por": "El Escuadrón 201 pelea en Filipinas en 1945.",
      "mal": [
        [
          "Desembarca en Normandía en 1944",
          "Normandía es un desembarco aliado; el escuadrón combate en Filipinas."
        ],
        [
          "Detiene a Alemania en Stalingrado",
          "Ahí la URSS detiene a Alemania."
        ],
        [
          "Defiende Pearl Harbor en 1941",
          "México entra a la guerra en 1942."
        ]
      ]
    },
    {
      "id": "eje",
      "nivel": 1,
      "ask": "Qué países forman el Eje",
      "enun": "La alianza de septiembre de 1940.",
      "ok": "Alemania, Italia y Japón",
      "por": "El Eje Roma-Berlín-Tokio reúne a Alemania, Italia y Japón.",
      "mal": [
        [
          "Alemania, Italia y la URSS",
          "El pacto soviético con Alemania no es la alianza del Eje."
        ],
        [
          "Reino Unido, Francia y Estados Unidos",
          "Esos países pelean con los Aliados."
        ],
        [
          "Alemania, Japón y China",
          "China pelea con los Aliados."
        ]
      ]
    },
    {
      "id": "normandia-importa",
      "nivel": 1,
      "ask": "Por qué importa Normandía",
      "enun": "El desembarco aliado de junio de 1944.",
      "ok": "Abre un frente en el oeste",
      "por": "Los Aliados abren un frente en el oeste con el desembarco de Normandía.",
      "mal": [
        [
          "Inicia la invasión de la URSS",
          "Barbarroja inicia esa invasión en 1941."
        ],
        [
          "Provoca la entrada de Estados Unidos",
          "Estados Unidos entra después de Pearl Harbor."
        ],
        [
          "Termina la guerra contra Japón",
          "La guerra termina con la rendición japonesa en 1945."
        ]
      ]
    },
    {
      "id": "stalingrado-importa",
      "nivel": 1,
      "ask": "Por qué importa Stalingrado",
      "enun": "La URSS detiene el avance alemán en 1942–1943.",
      "ok": "La guerra cambia de rumbo",
      "por": "Al detener a Alemania en Stalingrado, la URSS cambia el rumbo de la guerra.",
      "mal": [
        [
          "Alemania logra rendir a la URSS",
          "La URSS detiene a Alemania."
        ],
        [
          "Japón se rinde de inmediato",
          "Japón se rinde en septiembre de 1945."
        ],
        [
          "Se abre el frente del oeste",
          "El frente del oeste se abre con Normandía en 1944."
        ]
      ]
    },
    {
      "id": "barbarroja",
      "nivel": 1,
      "ask": "Qué operación rompe el pacto de 1939",
      "enun": "Alemania invade la URSS en junio de 1941.",
      "ok": "La Operación Barbarroja",
      "por": "Barbarroja es la invasión alemana de la URSS del 22 de junio de 1941.",
      "mal": [
        [
          "El desembarco de Normandía",
          "Normandía es un desembarco aliado de 1944."
        ],
        [
          "El ataque a Pearl Harbor",
          "Japón ataca Pearl Harbor en diciembre de 1941."
        ],
        [
          "La batalla de Inglaterra",
          "El Reino Unido resiste los bombardeos en 1940."
        ]
      ]
    },
    {
      "id": "inglaterra",
      "nivel": 1,
      "ask": "Qué país resiste los bombardeos alemanes",
      "enun": "Durante la batalla de Inglaterra en 1940.",
      "ok": "El Reino Unido",
      "por": "El Reino Unido resiste los bombardeos alemanes en 1940.",
      "mal": [
        [
          "Francia",
          "Francia cae en junio de 1940."
        ],
        [
          "La URSS",
          "Alemania invade la URSS en 1941."
        ],
        [
          "Estados Unidos",
          "Estados Unidos entra en diciembre de 1941."
        ]
      ]
    },
    {
      "id": "paris",
      "nivel": 1,
      "ask": "Qué ciudad liberan los Aliados",
      "enun": "En agosto de 1944, después de Normandía.",
      "ok": "París",
      "por": "Los Aliados liberan París en agosto de 1944.",
      "mal": [
        [
          "Stalingrado",
          "Ahí la URSS detiene a Alemania entre 1942 y 1943."
        ],
        [
          "Hiroshima",
          "Ahí cae una bomba atómica en agosto de 1945."
        ],
        [
          "Nagasaki",
          "Ahí cae una bomba atómica en agosto de 1945."
        ]
      ]
    },
    {
      "id": "petroleros-nombres",
      "nivel": 1,
      "ask": "Qué barcos hunden los submarinos alemanes",
      "enun": "Antes de la declaración de guerra de México en 1942.",
      "ok": "Potrero del Llano y Faja de Oro",
      "por": "El hundimiento de esos dos petroleros lleva a México a declarar la guerra al Eje.",
      "mal": [
        [
          "Sólo el Potrero del Llano",
          "También hunden el Faja de Oro."
        ],
        [
          "Sólo el Faja de Oro",
          "También hunden el Potrero del Llano."
        ],
        [
          "Ningún petrolero mexicano",
          "Los submarinos alemanes hunden dos petroleros mexicanos."
        ]
      ]
    },
    {
      "id": "neutralidad",
      "nivel": 1,
      "ask": "Qué cambia para la URSS en 1941",
      "enun": "Después de tener un pacto con Alemania desde 1939.",
      "ok": "Pasa a combatir con los Aliados",
      "por": "Alemania invade la URSS y ésta pasa a los Aliados.",
      "mal": [
        [
          "Entra en el Eje",
          "La invasión alemana la lleva a combatir con los Aliados."
        ],
        [
          "Se retira de toda la guerra",
          "La URSS combate después de ser invadida."
        ],
        [
          "Firma la alianza con Italia y Japón",
          "La alianza del Eje la firma Alemania, no la URSS."
        ]
      ]
    }
  ],
  "quien": [
    {
      "id": "italia",
      "nivel": 1,
      "ask": "Quién llega al poder en Italia",
      "enun": "En 1922.",
      "ok": "Benito Mussolini",
      "mal": [
        [
          "Adolf Hitler",
          "Hitler encabeza el nazismo alemán."
        ],
        [
          "José Stalin",
          "Stalin gobierna la URSS."
        ],
        [
          "Franklin D. Roosevelt",
          "Roosevelt impulsa el New Deal y preside Estados Unidos."
        ]
      ],
      "por": "Mussolini toma el gobierno de Italia en 1922."
    },
    {
      "id": "fascismo",
      "nivel": 1,
      "ask": "Quién encabeza el fascismo",
      "enun": "En Italia.",
      "ok": "Benito Mussolini",
      "mal": [
        [
          "Adolf Hitler",
          "Hitler encabeza el nazismo alemán."
        ],
        [
          "José Stalin",
          "Stalin gobierna la URSS."
        ],
        [
          "Franklin D. Roosevelt",
          "Roosevelt impulsa el New Deal y preside Estados Unidos."
        ]
      ],
      "por": "Mussolini encabeza el fascismo italiano."
    },
    {
      "id": "cae",
      "nivel": 1,
      "ask": "Quién pierde el poder en Italia",
      "enun": "En julio de 1943.",
      "ok": "Benito Mussolini",
      "mal": [
        [
          "Adolf Hitler",
          "Hitler encabeza el nazismo alemán."
        ],
        [
          "José Stalin",
          "Stalin gobierna la URSS."
        ],
        [
          "Franklin D. Roosevelt",
          "Roosevelt impulsa el New Deal y preside Estados Unidos."
        ]
      ],
      "por": "Mussolini cae del poder en julio de 1943."
    },
    {
      "id": "alemania",
      "nivel": 1,
      "ask": "Quién llega al gobierno alemán",
      "enun": "En enero de 1933.",
      "ok": "Adolf Hitler",
      "mal": [
        [
          "Benito Mussolini",
          "Mussolini encabeza el fascismo italiano."
        ],
        [
          "José Stalin",
          "Stalin gobierna la URSS."
        ],
        [
          "Franklin D. Roosevelt",
          "Roosevelt impulsa el New Deal y preside Estados Unidos."
        ]
      ],
      "por": "Hitler llega al gobierno alemán en enero de 1933."
    },
    {
      "id": "nazismo",
      "nivel": 1,
      "ask": "Quién encabeza el nazismo",
      "enun": "El régimen racista y antisemita de Alemania.",
      "ok": "Adolf Hitler",
      "mal": [
        [
          "Benito Mussolini",
          "Mussolini encabeza el fascismo italiano."
        ],
        [
          "José Stalin",
          "Stalin gobierna la URSS."
        ],
        [
          "Franklin D. Roosevelt",
          "Roosevelt impulsa el New Deal y preside Estados Unidos."
        ]
      ],
      "por": "Hitler encabeza el nazismo alemán."
    },
    {
      "id": "suicidio",
      "nivel": 1,
      "ask": "Quién se suicida al final de la guerra",
      "enun": "El 30 de abril de 1945.",
      "ok": "Adolf Hitler",
      "mal": [
        [
          "Benito Mussolini",
          "Mussolini encabeza el fascismo italiano."
        ],
        [
          "José Stalin",
          "Stalin gobierna la URSS."
        ],
        [
          "Franklin D. Roosevelt",
          "Roosevelt impulsa el New Deal y preside Estados Unidos."
        ]
      ],
      "por": "Hitler se suicida el 30 de abril de 1945."
    },
    {
      "id": "urss",
      "nivel": 1,
      "ask": "Quién sucede a Lenin",
      "enun": "En el gobierno de la URSS.",
      "ok": "José Stalin",
      "mal": [
        [
          "Benito Mussolini",
          "Mussolini encabeza el fascismo italiano."
        ],
        [
          "Adolf Hitler",
          "Hitler encabeza el nazismo alemán."
        ],
        [
          "Franklin D. Roosevelt",
          "Roosevelt impulsa el New Deal y preside Estados Unidos."
        ]
      ],
      "por": "Stalin gobierna la URSS después de Lenin."
    },
    {
      "id": "comunista",
      "nivel": 1,
      "ask": "Quién dirige la URSS",
      "enun": "Bajo un régimen totalitario comunista.",
      "ok": "José Stalin",
      "mal": [
        [
          "Benito Mussolini",
          "Mussolini encabeza el fascismo italiano."
        ],
        [
          "Adolf Hitler",
          "Hitler encabeza el nazismo alemán."
        ],
        [
          "Franklin D. Roosevelt",
          "Roosevelt impulsa el New Deal y preside Estados Unidos."
        ]
      ],
      "por": "Stalin dirige el régimen totalitario comunista de la URSS."
    },
    {
      "id": "newdeal",
      "nivel": 1,
      "ask": "Quién impulsa el New Deal",
      "enun": "En Estados Unidos, desde 1933.",
      "ok": "Franklin D. Roosevelt",
      "mal": [
        [
          "Benito Mussolini",
          "Mussolini encabeza el fascismo italiano."
        ],
        [
          "Adolf Hitler",
          "Hitler encabeza el nazismo alemán."
        ],
        [
          "José Stalin",
          "Stalin gobierna la URSS."
        ]
      ],
      "por": "Roosevelt impulsa el New Deal en Estados Unidos en 1933."
    },
    {
      "id": "muere",
      "nivel": 1,
      "ask": "A quién sucede Truman",
      "enun": "En abril de 1945, tras la muerte del presidente.",
      "ok": "Franklin D. Roosevelt",
      "mal": [
        [
          "Benito Mussolini",
          "Mussolini encabeza el fascismo italiano."
        ],
        [
          "Adolf Hitler",
          "Hitler encabeza el nazismo alemán."
        ],
        [
          "José Stalin",
          "Stalin gobierna la URSS."
        ]
      ],
      "por": "Roosevelt muere en abril de 1945 y Truman lo sucede."
    },
    {
      "id": "reino",
      "nivel": 1,
      "ask": "Quién gobierna el Reino Unido",
      "enun": "Desde mayo de 1940.",
      "ok": "Winston Churchill",
      "mal": [
        [
          "Harry S. Truman",
          "Truman sucede a Roosevelt en abril de 1945."
        ],
        [
          "Hirohito",
          "Hirohito es el emperador de Japón."
        ],
        [
          "Francisco Franco",
          "Franco gana la guerra civil española con ayuda alemana e italiana."
        ]
      ],
      "por": "Churchill gobierna el Reino Unido desde mayo de 1940."
    },
    {
      "id": "yalta-britanico",
      "nivel": 1,
      "ask": "Quién representa al Reino Unido",
      "enun": "En Yalta, en febrero de 1945.",
      "ok": "Winston Churchill",
      "mal": [
        [
          "Harry S. Truman",
          "Truman sucede a Roosevelt en abril de 1945."
        ],
        [
          "Hirohito",
          "Hirohito es el emperador de Japón."
        ],
        [
          "Francisco Franco",
          "Franco gana la guerra civil española con ayuda alemana e italiana."
        ]
      ],
      "por": "Churchill representa al Reino Unido en Yalta, en febrero de 1945."
    },
    {
      "id": "sucesor",
      "nivel": 1,
      "ask": "Quién lo sucede",
      "enun": "Roosevelt muere en abril de 1945.",
      "ok": "Harry S. Truman",
      "mal": [
        [
          "Winston Churchill",
          "Churchill gobierna el Reino Unido desde mayo de 1940."
        ],
        [
          "Hirohito",
          "Hirohito es el emperador de Japón."
        ],
        [
          "Francisco Franco",
          "Franco gana la guerra civil española con ayuda alemana e italiana."
        ]
      ],
      "por": "Truman sucede a Roosevelt en abril de 1945."
    },
    {
      "id": "emperador",
      "nivel": 1,
      "ask": "Quién es el emperador de Japón",
      "enun": "Durante la Segunda Guerra Mundial.",
      "ok": "Hirohito",
      "mal": [
        [
          "Winston Churchill",
          "Churchill gobierna el Reino Unido desde mayo de 1940."
        ],
        [
          "Harry S. Truman",
          "Truman sucede a Roosevelt en abril de 1945."
        ],
        [
          "Francisco Franco",
          "Franco gana la guerra civil española con ayuda alemana e italiana."
        ]
      ],
      "por": "Hirohito es el emperador de Japón."
    },
    {
      "id": "militarista",
      "nivel": 1,
      "ask": "Qué cargo tiene Hirohito",
      "enun": "En Japón, durante la guerra.",
      "ok": "Emperador",
      "por": "Hirohito es el emperador de Japón.",
      "mal": [
        [
          "Primer ministro británico",
          "Ese cargo corresponde a Churchill."
        ],
        [
          "Presidente de Estados Unidos",
          "Roosevelt y luego Truman presiden Estados Unidos."
        ],
        [
          "Dirigente de la URSS",
          "Stalin dirige la URSS."
        ]
      ]
    },
    {
      "id": "espana",
      "nivel": 1,
      "ask": "Quién gana la guerra civil española",
      "enun": "La que va de 1936 a 1939.",
      "ok": "Francisco Franco",
      "mal": [
        [
          "Winston Churchill",
          "Churchill gobierna el Reino Unido desde mayo de 1940."
        ],
        [
          "Harry S. Truman",
          "Truman sucede a Roosevelt en abril de 1945."
        ],
        [
          "Hirohito",
          "Hirohito es el emperador de Japón."
        ]
      ],
      "por": "Franco gana la guerra civil española con ayuda alemana e italiana."
    },
    {
      "id": "victoria",
      "nivel": 1,
      "ask": "Qué guerra gana Franco",
      "enun": "Con ayuda de Alemania e Italia.",
      "ok": "La guerra civil española",
      "por": "Franco gana la guerra civil española de 1936 a 1939.",
      "mal": [
        [
          "La Segunda Guerra Mundial",
          "Franco gana la guerra civil española."
        ],
        [
          "La batalla de Inglaterra",
          "El Reino Unido resiste los bombardeos alemanes."
        ],
        [
          "La batalla de Stalingrado",
          "La URSS detiene a Alemania en Stalingrado."
        ]
      ]
    },
    {
      "id": "yalta-sovietico",
      "nivel": 1,
      "ask": "Quién representa a la URSS",
      "enun": "En la conferencia de Yalta, antes de la rendición alemana.",
      "ok": "José Stalin",
      "mal": [
        [
          "Benito Mussolini",
          "Mussolini encabeza el fascismo italiano."
        ],
        [
          "Adolf Hitler",
          "Hitler encabeza el nazismo alemán."
        ],
        [
          "Franklin D. Roosevelt",
          "Roosevelt impulsa el New Deal y preside Estados Unidos."
        ]
      ],
      "por": "Stalin representa a la URSS en Yalta, en febrero de 1945."
    },
    {
      "id": "yalta-eu",
      "nivel": 1,
      "ask": "Quién representa a Estados Unidos",
      "enun": "En la conferencia que acuerda dividir Alemania en febrero de 1945.",
      "ok": "Franklin D. Roosevelt",
      "mal": [
        [
          "Benito Mussolini",
          "Mussolini encabeza el fascismo italiano."
        ],
        [
          "Adolf Hitler",
          "Hitler encabeza el nazismo alemán."
        ],
        [
          "José Stalin",
          "Stalin gobierna la URSS."
        ]
      ],
      "por": "Roosevelt representa a Estados Unidos en Yalta, en febrero de 1945."
    },
    {
      "id": "lenin",
      "nivel": 1,
      "ask": "Quién muere en 1924",
      "enun": "Después de él, Stalin gobierna la URSS.",
      "ok": "Lenin",
      "mal": [
        [
          "Franklin D. Roosevelt",
          "Roosevelt muere en abril de 1945."
        ],
        [
          "Adolf Hitler",
          "Hitler llega al gobierno alemán en 1933."
        ],
        [
          "Benito Mussolini",
          "Mussolini toma el gobierno italiano en 1922."
        ]
      ],
      "por": "Lenin muere en 1924 y Stalin gobierna después."
    },
    {
      "id": "contraste",
      "nivel": 1,
      "ask": "Qué programa impulsa Roosevelt",
      "enun": "Para responder a la crisis de 1929.",
      "ok": "El New Deal",
      "por": "Roosevelt impulsa el New Deal desde 1933.",
      "mal": [
        [
          "La guerra relámpago",
          "Es la forma de avance militar de Alemania en 1940."
        ],
        [
          "La Operación Barbarroja",
          "Es la invasión alemana de la URSS."
        ],
        [
          "El Eje Roma-Berlín-Tokio",
          "Es la alianza de Alemania, Italia y Japón."
        ]
      ]
    },
    {
      "id": "mussolini-regimen",
      "nivel": 1,
      "ask": "Qué encabeza Mussolini",
      "enun": "En Italia, desde 1922.",
      "ok": "El fascismo",
      "por": "Mussolini encabeza el fascismo italiano.",
      "mal": [
        [
          "El nazismo",
          "Hitler encabeza el nazismo."
        ],
        [
          "El militarismo",
          "El militarismo corresponde al gobierno japonés."
        ],
        [
          "El régimen comunista soviético",
          "Stalin dirige el régimen soviético."
        ]
      ]
    },
    {
      "id": "hitler-regimen",
      "nivel": 1,
      "ask": "Qué encabeza Hitler",
      "enun": "En Alemania, desde 1933.",
      "ok": "El nazismo",
      "por": "Hitler encabeza el nazismo, racista y antisemita.",
      "mal": [
        [
          "El fascismo",
          "Mussolini encabeza el fascismo en Italia."
        ],
        [
          "El militarismo",
          "El militarismo corresponde al gobierno japonés."
        ],
        [
          "El régimen comunista soviético",
          "Stalin dirige el régimen soviético."
        ]
      ]
    },
    {
      "id": "churchill-cargo",
      "nivel": 1,
      "ask": "Qué país gobierna Churchill",
      "enun": "Durante la batalla de Inglaterra, en 1940.",
      "ok": "El Reino Unido",
      "por": "Churchill gobierna el Reino Unido desde mayo de 1940.",
      "mal": [
        [
          "Estados Unidos",
          "Roosevelt preside Estados Unidos en 1940."
        ],
        [
          "La URSS",
          "Stalin gobierna la URSS."
        ],
        [
          "Italia",
          "Mussolini gobierna Italia en 1940."
        ]
      ]
    },
    {
      "id": "stalin-cargo",
      "nivel": 1,
      "ask": "Qué país gobierna Stalin",
      "enun": "Después de Lenin.",
      "ok": "La URSS",
      "por": "Stalin gobierna la URSS después de Lenin.",
      "mal": [
        [
          "Alemania",
          "Hitler llega al gobierno alemán en 1933."
        ],
        [
          "Italia",
          "Mussolini toma el gobierno italiano en 1922."
        ],
        [
          "Japón",
          "Hirohito es el emperador japonés."
        ]
      ]
    },
    {
      "id": "truman-cargo",
      "nivel": 1,
      "ask": "Qué cargo ocupa Truman desde abril de 1945",
      "enun": "Después de la muerte de Roosevelt.",
      "ok": "Presidente de Estados Unidos",
      "por": "Truman sucede a Roosevelt como presidente de Estados Unidos.",
      "mal": [
        [
          "Primer ministro del Reino Unido",
          "Churchill gobierna el Reino Unido."
        ],
        [
          "Emperador de Japón",
          "Hirohito es el emperador de Japón."
        ],
        [
          "Dirigente de la URSS",
          "Stalin dirige la URSS."
        ]
      ]
    },
    {
      "id": "yalta-trio",
      "nivel": 1,
      "ask": "Quiénes participan en Yalta",
      "enun": "En febrero de 1945.",
      "ok": "Churchill, Roosevelt y Stalin",
      "por": "Churchill, Roosevelt y Stalin acuerdan desmilitarizar y dividir Alemania en Yalta.",
      "mal": [
        [
          "Churchill, Truman y Stalin",
          "Truman sucede a Roosevelt en abril, después de Yalta."
        ],
        [
          "Hitler, Mussolini y Hirohito",
          "Son los dirigentes de los países del Eje."
        ],
        [
          "Franco, Roosevelt y Stalin",
          "El representante británico es Churchill, no Franco."
        ]
      ]
    },
    {
      "id": "hitler-final",
      "nivel": 1,
      "ask": "Qué le pasa a Hitler en abril de 1945",
      "enun": "Cuando la guerra en Europa llega a su fin.",
      "ok": "Se suicida el día 30",
      "por": "Hitler se suicida el 30 de abril de 1945.",
      "mal": [
        [
          "Es juzgado en Núremberg",
          "Los juicios comienzan después de su muerte."
        ],
        [
          "Muere después de la rendición alemana",
          "Se suicida el 30 de abril; Alemania se rinde el 8 de mayo."
        ],
        [
          "Conserva el poder después de la guerra",
          "El régimen nazi termina con la derrota alemana."
        ]
      ]
    },
    {
      "id": "mussolini-final",
      "nivel": 1,
      "ask": "Qué le pasa a Mussolini en julio de 1943",
      "enun": "Antes de la rendición italiana.",
      "ok": "Cae del poder",
      "por": "Mussolini cae en julio; Italia se rinde en septiembre de 1943.",
      "mal": [
        [
          "Toma por primera vez el gobierno",
          "Toma el gobierno en 1922."
        ],
        [
          "Funda la alianza del Eje",
          "La alianza del Eje se firma en 1940."
        ],
        [
          "Sucede a Lenin",
          "Stalin gobierna después de Lenin."
        ]
      ]
    },
    {
      "id": "roosevelt-cargo",
      "nivel": 1,
      "ask": "Qué país preside Roosevelt",
      "enun": "Cuando impulsa su programa económico en 1933.",
      "ok": "Estados Unidos",
      "por": "Roosevelt impulsa el New Deal en Estados Unidos.",
      "mal": [
        [
          "El Reino Unido",
          "Churchill gobierna el Reino Unido desde 1940."
        ],
        [
          "La URSS",
          "Stalin dirige la URSS."
        ],
        [
          "Alemania",
          "Hitler llega al gobierno alemán en 1933."
        ]
      ]
    }
  ],
  "consecuencias": [
    {
      "id": "holocausto",
      "nivel": 1,
      "ask": "Cómo se llama este genocidio",
      "enun": "Asesinato planeado de unos 6 millones de judíos por el régimen nazi.",
      "ok": "El Holocausto",
      "mal": [
        [
          "Los juicios de Núremberg",
          "Núremberg juzga a los líderes nazis en 1945–1946."
        ],
        [
          "La conferencia de Yalta",
          "Yalta acuerda desmilitarizar y dividir Alemania en febrero de 1945."
        ],
        [
          "La Guerra Fría",
          "La Guerra Fría enfrenta a las superpotencias Estados Unidos y la URSS."
        ]
      ],
      "por": "El Holocausto es el asesinato planeado de unos 6 millones de judíos por el régimen nazi."
    },
    {
      "id": "genocidio",
      "nivel": 1,
      "ask": "Quién lleva a cabo el Holocausto",
      "enun": "El asesinato planeado de unos 6 millones de judíos.",
      "ok": "El régimen nazi",
      "por": "El régimen nazi planea y ejecuta el asesinato de unos 6 millones de judíos.",
      "mal": [
        [
          "El gobierno británico",
          "El responsable de este genocidio es el régimen nazi."
        ],
        [
          "El gobierno estadounidense",
          "El responsable de este genocidio es el régimen nazi."
        ],
        [
          "El gobierno soviético",
          "El responsable de este genocidio es el régimen nazi."
        ]
      ]
    },
    {
      "id": "nuremberg",
      "nivel": 1,
      "ask": "Qué juicios son",
      "enun": "Juzgan a los líderes nazis en 1945 y 1946.",
      "ok": "Los juicios de Núremberg",
      "mal": [
        [
          "El Holocausto",
          "El Holocausto es el asesinato planeado de unos 6 millones de judíos por el régimen nazi."
        ],
        [
          "La conferencia de Yalta",
          "Yalta acuerda desmilitarizar y dividir Alemania en febrero de 1945."
        ],
        [
          "La Guerra Fría",
          "La Guerra Fría enfrenta a las superpotencias Estados Unidos y la URSS."
        ]
      ],
      "por": "Núremberg juzga a los líderes nazis en 1945–1946."
    },
    {
      "id": "juicios",
      "nivel": 1,
      "ask": "A quiénes juzgan en Núremberg",
      "enun": "En 1945 y 1946.",
      "ok": "A los líderes nazis",
      "por": "Los juicios de Núremberg juzgan a los líderes nazis.",
      "mal": [
        [
          "A los dirigentes aliados",
          "Los procesos se dirigen contra líderes nazis."
        ],
        [
          "A los representantes de Yalta",
          "Yalta es una conferencia aliada sobre Alemania."
        ],
        [
          "A las víctimas del Holocausto",
          "Las víctimas no son los acusados; se juzga a líderes nazis."
        ]
      ]
    },
    {
      "id": "yalta",
      "nivel": 1,
      "ask": "En qué conferencia lo acuerdan",
      "enun": "Churchill, Roosevelt y Stalin acuerdan dividir Alemania.",
      "ok": "La conferencia de Yalta",
      "mal": [
        [
          "El Holocausto",
          "El Holocausto es el asesinato planeado de unos 6 millones de judíos por el régimen nazi."
        ],
        [
          "Los juicios de Núremberg",
          "Núremberg juzga a los líderes nazis en 1945–1946."
        ],
        [
          "La Guerra Fría",
          "La Guerra Fría enfrenta a las superpotencias Estados Unidos y la URSS."
        ]
      ],
      "por": "Yalta acuerda desmilitarizar y dividir Alemania en febrero de 1945."
    },
    {
      "id": "desmilitarizar",
      "nivel": 1,
      "ask": "Qué acuerdan en Yalta",
      "enun": "Sobre Alemania, en febrero de 1945.",
      "ok": "Desmilitarizarla y dividirla",
      "por": "En Yalta acuerdan desmilitarizar y dividir Alemania.",
      "mal": [
        [
          "Dejar intacto su ejército",
          "Acuerdan desmilitarizar Alemania."
        ],
        [
          "Dejarla unida bajo el gobierno nazi",
          "Acuerdan dividirla y desmilitarizarla."
        ],
        [
          "Incorporarla al Eje",
          "El Eje ya existe desde 1940; Yalta es una conferencia aliada."
        ]
      ]
    },
    {
      "id": "fria",
      "nivel": 1,
      "ask": "Qué conflicto empieza",
      "enun": "Entre Estados Unidos y la URSS, las superpotencias de la posguerra.",
      "ok": "La Guerra Fría",
      "mal": [
        [
          "El Holocausto",
          "El Holocausto es el asesinato planeado de unos 6 millones de judíos por el régimen nazi."
        ],
        [
          "Los juicios de Núremberg",
          "Núremberg juzga a los líderes nazis en 1945–1946."
        ],
        [
          "La conferencia de Yalta",
          "Yalta acuerda desmilitarizar y dividir Alemania en febrero de 1945."
        ]
      ],
      "por": "La Guerra Fría enfrenta a las superpotencias Estados Unidos y la URSS."
    },
    {
      "id": "superpotencias",
      "nivel": 1,
      "ask": "Qué dos bloques quedan tras la guerra",
      "enun": "Según el sistema de las dos superpotencias.",
      "ok": "Capitalista y socialista",
      "por": "Estados Unidos encabeza el bloque capitalista y la URSS, el socialista.",
      "mal": [
        [
          "Fascista y nazi",
          "Los regímenes del Eje son derrotados."
        ],
        [
          "Capitalista y fascista",
          "El otro bloque es socialista, encabezado por la URSS."
        ],
        [
          "Socialista y nazi",
          "El otro bloque es capitalista, encabezado por Estados Unidos."
        ]
      ]
    },
    {
      "id": "onu",
      "nivel": 1,
      "ask": "Qué organismo nace",
      "enun": "En octubre de 1945, después de la Segunda Guerra.",
      "ok": "La ONU",
      "mal": [
        [
          "La Sociedad de Naciones",
          "La Sociedad de Naciones nace en 1920, después de la Primera Guerra."
        ],
        [
          "El Eje",
          "El Eje es una alianza militar de 1940."
        ],
        [
          "Los Aliados",
          "Los Aliados son un bando de la guerra."
        ]
      ],
      "por": "La ONU nace en octubre de 1945 y sustituye a la Sociedad de Naciones."
    },
    {
      "id": "sustituye",
      "nivel": 1,
      "ask": "Qué organismo sustituye a la Sociedad de Naciones",
      "enun": "Después de la Segunda Guerra Mundial.",
      "ok": "La ONU",
      "mal": [
        [
          "El gobierno de la URSS",
          "Es un gobierno nacional, no el organismo internacional que sustituye a la Sociedad."
        ],
        [
          "El Eje",
          "El Eje es una alianza militar de 1940."
        ],
        [
          "Los Aliados",
          "Los Aliados son un bando de la guerra."
        ]
      ],
      "por": "La ONU nace en octubre de 1945 y sustituye a la Sociedad de Naciones."
    },
    {
      "id": "sociedad",
      "nivel": 1,
      "ask": "Qué organismo es",
      "enun": "Nace en 1920, después de la Primera Guerra Mundial.",
      "ok": "La Sociedad de Naciones",
      "mal": [
        [
          "La ONU",
          "La ONU nace en 1945, después de la Segunda Guerra."
        ],
        [
          "El Eje",
          "El Eje es una alianza militar de 1940."
        ],
        [
          "Los Aliados",
          "Los Aliados son un bando de la guerra."
        ]
      ],
      "por": "La Sociedad de Naciones es de 1920, tras la Primera Guerra."
    },
    {
      "id": "derechos",
      "nivel": 1,
      "ask": "Qué documento se aprueba",
      "enun": "En 1948, después de la Segunda Guerra Mundial.",
      "ok": "La Declaración de Derechos Humanos",
      "mal": [
        [
          "El Tratado de Versalles",
          "Versalles es el tratado que castiga a Alemania en 1919."
        ],
        [
          "El pacto de no agresión",
          "Alemania y la URSS lo firman en agosto de 1939."
        ],
        [
          "El acuerdo de Yalta",
          "En Yalta se acuerda dividir y desmilitarizar Alemania en 1945."
        ]
      ],
      "por": "La Declaración Universal de los Derechos Humanos es de 1948."
    },
    {
      "id": "bombas",
      "nivel": 1,
      "ask": "Sobre qué ciudades caen",
      "enun": "Las bombas atómicas de agosto de 1945.",
      "ok": "Hiroshima y Nagasaki",
      "mal": [
        [
          "Normandía y París",
          "Los Aliados desembarcan en Normandía y liberan París en 1944."
        ],
        [
          "Manchuria y China",
          "Japón invade Manchuria en 1931 y China en 1937."
        ],
        [
          "Austria y los Sudetes",
          "Alemania se queda con Austria y los Sudetes en 1938."
        ]
      ],
      "por": "Estados Unidos lanza bombas atómicas sobre Hiroshima y Nagasaki en agosto de 1945."
    },
    {
      "id": "bombas-fechas",
      "nivel": 1,
      "ask": "Qué días se lanzan",
      "enun": "Las bombas atómicas sobre Hiroshima y Nagasaki.",
      "ok": "6 y 9 de agosto de 1945",
      "mal": [
        [
          "6 de junio de 1944",
          "Ese día es el desembarco de Normandía."
        ],
        [
          "8 de mayo de 1945",
          "Ese día se rinde Alemania."
        ],
        [
          "2 de septiembre de 1945",
          "Ese día firma la rendición Japón."
        ]
      ],
      "por": "Las bombas atómicas se lanzan el 6 y el 9 de agosto de 1945."
    },
    {
      "id": "alemania",
      "nivel": 1,
      "ask": "En cuántas zonas queda dividida",
      "enun": "Alemania después de la guerra.",
      "ok": "Cuatro",
      "mal": [
        [
          "Dos",
          "Dos son las superpotencias; las zonas alemanas son cuatro."
        ],
        [
          "Tres",
          "Tres son los participantes citados en Yalta; las zonas son cuatro."
        ],
        [
          "Una",
          "Alemania queda dividida en cuatro zonas."
        ]
      ],
      "por": "Alemania queda dividida en zonas estadounidense, británica, francesa y soviética."
    },
    {
      "id": "zonas",
      "nivel": 1,
      "ask": "Qué países las administran",
      "enun": "Las cuatro zonas de ocupación de Alemania.",
      "ok": "Estados Unidos, Reino Unido, Francia y URSS",
      "mal": [
        [
          "Alemania, Italia, Japón y URSS",
          "Alemania, Italia y Japón forman el Eje, no las potencias ocupantes."
        ],
        [
          "México, China, Estados Unidos y URSS",
          "México y China no figuran entre las cuatro zonas alemanas."
        ],
        [
          "Reino Unido, Francia, Italia y Japón",
          "Italia y Japón no administran zonas de Alemania."
        ]
      ],
      "por": "Las cuatro zonas son estadounidense, británica, francesa y soviética."
    },
    {
      "id": "potencias",
      "nivel": 1,
      "ask": "Qué países quedan como superpotencias",
      "enun": "Después de la derrota del Eje.",
      "ok": "Estados Unidos y la URSS",
      "mal": [
        [
          "Alemania e Italia",
          "Alemania e Italia son países derrotados del Eje."
        ],
        [
          "Reino Unido y Francia",
          "Las dos superpotencias señaladas son Estados Unidos y la URSS."
        ],
        [
          "Japón y México",
          "Japón y México no son las dos superpotencias de la posguerra."
        ]
      ],
      "por": "Estados Unidos y la URSS son las dos superpotencias de la posguerra."
    },
    {
      "id": "victimas",
      "nivel": 1,
      "ask": "Qué población sufre más muertes",
      "enun": "Entre los más de 50 millones de muertos de la Segunda Guerra Mundial.",
      "ok": "Civiles",
      "mal": [
        [
          "Militares",
          "La mayoría de las víctimas son civiles, no militares."
        ],
        [
          "Dirigentes políticos",
          "La mayoría de las víctimas son civiles, no dirigentes políticos."
        ],
        [
          "Prisioneros",
          "Los prisioneros no abarcan a la mayoría civil señalada."
        ]
      ],
      "por": "La mayoría de quienes mueren son civiles."
    },
    {
      "id": "descolonizacion",
      "nivel": 1,
      "ask": "Qué proceso se acelera",
      "enun": "En África y Asia, después de la guerra.",
      "ok": "La descolonización",
      "mal": [
        [
          "El New Deal",
          "El New Deal es la respuesta estadounidense a la crisis de 1929."
        ],
        [
          "El nazismo",
          "El nazismo gobierna Alemania antes y durante la guerra."
        ],
        [
          "La guerra relámpago",
          "La guerra relámpago es la ofensiva alemana de 1940."
        ]
      ],
      "por": "La descolonización de África y Asia se acelera tras la guerra."
    },
    {
      "id": "india",
      "nivel": 1,
      "ask": "Qué país se independiza",
      "enun": "En 1947, en la descolonización que sigue a la guerra.",
      "ok": "La India",
      "mal": [
        [
          "Alemania",
          "Alemania queda dividida en cuatro zonas."
        ],
        [
          "Japón",
          "Japón firma su rendición en 1945."
        ],
        [
          "Italia",
          "Italia se rinde en 1943."
        ]
      ],
      "por": "La India se independiza en 1947."
    },
    {
      "id": "auschwitz",
      "nivel": 1,
      "ask": "Qué campo es",
      "enun": "Campo de exterminio nazi en la Polonia ocupada.",
      "ok": "Auschwitz",
      "mal": [
        [
          "Núremberg",
          "Núremberg es sede de los juicios a líderes nazis."
        ],
        [
          "Yalta",
          "Yalta es la conferencia sobre Alemania de febrero de 1945."
        ],
        [
          "Hiroshima",
          "Hiroshima es una de las ciudades atacadas con bombas atómicas."
        ]
      ],
      "por": "Auschwitz es un campo de exterminio en la Polonia ocupada."
    },
    {
      "id": "rendicion",
      "nivel": 1,
      "ask": "Con qué hecho termina la guerra",
      "enun": "El 2 de septiembre de 1945.",
      "ok": "La firma de la rendición de Japón",
      "mal": [
        [
          "La rendición de Alemania",
          "Alemania se rinde el 8 de mayo de 1945."
        ],
        [
          "La conferencia de Yalta",
          "Yalta ocurre en febrero de 1945."
        ],
        [
          "El nacimiento de la ONU",
          "La ONU nace en octubre de 1945."
        ]
      ],
      "por": "Japón firma la rendición el 2 de septiembre de 1945."
    },
    {
      "id": "auschwitz-lugar",
      "nivel": 1,
      "ask": "Dónde se encuentra",
      "enun": "Auschwitz, campo de exterminio nazi durante el Holocausto.",
      "ok": "En la Polonia ocupada",
      "mal": [
        [
          "En Alemania",
          "Alemania es el país del régimen nazi; Auschwitz está en la Polonia ocupada."
        ],
        [
          "En Italia",
          "Italia es el país del fascismo de Mussolini; Auschwitz está en la Polonia ocupada."
        ],
        [
          "En Japón",
          "Japón tiene un gobierno militarista; Auschwitz está en la Polonia ocupada."
        ]
      ],
      "por": "Auschwitz está en la Polonia ocupada; el régimen nazi también persiguió a gitanos, personas con discapacidad y opositores."
    },
    {
      "id": "sistemas",
      "nivel": 1,
      "ask": "Qué sistemas tienen, en ese orden",
      "enun": "Estados Unidos y la URSS al empezar la Guerra Fría.",
      "ok": "Capitalista y socialista",
      "mal": [
        [
          "Socialista y capitalista",
          "Ese orden invierte los sistemas de las dos superpotencias."
        ],
        [
          "Fascista y nazi",
          "Esos regímenes corresponden a Mussolini y Hitler."
        ],
        [
          "Nazi y fascista",
          "Esos regímenes corresponden a Hitler y Mussolini."
        ]
      ],
      "por": "Estados Unidos es capitalista y la URSS socialista."
    },
    {
      "id": "nuremberg-fecha",
      "nivel": 1,
      "ask": "Cuándo son los juicios de Núremberg",
      "enun": "Después de la derrota alemana.",
      "ok": "En 1945–1946",
      "por": "Los juicios de Núremberg son de 1945 a 1946.",
      "mal": [
        [
          "En 1919–1920",
          "Ese periodo corresponde a la paz posterior a la Primera Guerra."
        ],
        [
          "En 1929–1930",
          "La crisis económica empieza en 1929."
        ],
        [
          "En 1936–1939",
          "Es el periodo de la guerra civil española."
        ]
      ]
    },
    {
      "id": "onu-fecha",
      "nivel": 1,
      "ask": "Cuándo nace la ONU",
      "enun": "Después de la Segunda Guerra Mundial.",
      "ok": "En octubre de 1945",
      "por": "La ONU nace en octubre de 1945.",
      "mal": [
        [
          "En 1920",
          "En 1920 empieza la Sociedad de Naciones."
        ],
        [
          "En 1939",
          "En 1939 empieza la Segunda Guerra."
        ],
        [
          "En 1948",
          "La Declaración Universal de los Derechos Humanos es de 1948."
        ]
      ]
    },
    {
      "id": "japon-fecha",
      "nivel": 1,
      "ask": "Cuándo firma Japón la rendición",
      "enun": "Con ella termina la Segunda Guerra Mundial.",
      "ok": "El 2 de septiembre de 1945",
      "por": "Japón firma la rendición el 2 de septiembre de 1945.",
      "mal": [
        [
          "El 8 de mayo de 1945",
          "Ese día se rinde Alemania."
        ],
        [
          "El 6 de agosto de 1945",
          "Ese día cae la bomba sobre Hiroshima."
        ],
        [
          "El 9 de agosto de 1945",
          "Ese día cae la bomba sobre Nagasaki."
        ]
      ]
    },
    {
      "id": "alemania-fecha",
      "nivel": 1,
      "ask": "Cuándo se rinde Alemania",
      "enun": "Al final de la guerra en Europa.",
      "ok": "El 8 de mayo de 1945",
      "por": "Alemania se rinde el 8 de mayo de 1945.",
      "mal": [
        [
          "El 2 de septiembre de 1945",
          "Ese día Japón firma la rendición."
        ],
        [
          "El 6 de junio de 1944",
          "Ese día es el desembarco de Normandía."
        ],
        [
          "El 30 de abril de 1945",
          "Ese día Hitler se suicida."
        ]
      ]
    },
    {
      "id": "bombas-autor",
      "nivel": 1,
      "ask": "Qué país lanza las bombas atómicas",
      "enun": "Sobre Hiroshima y Nagasaki en agosto de 1945.",
      "ok": "Estados Unidos",
      "por": "Estados Unidos lanza las bombas atómicas sobre Hiroshima y Nagasaki en agosto de 1945.",
      "mal": [
        [
          "La URSS",
          "Estados Unidos lanza las bombas atómicas."
        ],
        [
          "El Reino Unido",
          "Estados Unidos lanza las bombas atómicas."
        ],
        [
          "Alemania",
          "Alemania se rinde en mayo de 1945."
        ]
      ]
    },
    {
      "id": "descolonizacion-significado",
      "nivel": 1,
      "ask": "Qué cambia en África y Asia",
      "enun": "Con la descolonización, que se acelera tras la guerra.",
      "ok": "Más pueblos se independizan",
      "por": "La descolonización se acelera; la India se independiza en 1947.",
      "mal": [
        [
          "Se refuerza el dominio colonial",
          "La descolonización implica independizarse de ese dominio."
        ],
        [
          "Se unifican todas las colonias",
          "La descolonización da lugar a independencias."
        ],
        [
          "Se convierten en zonas de Alemania",
          "Las cuatro zonas de ocupación están en Alemania."
        ]
      ]
    },
    {
      "id": "india-fecha",
      "nivel": 1,
      "ask": "Cuándo se independiza la India",
      "enun": "Durante la descolonización posterior a la guerra.",
      "ok": "En 1947",
      "por": "La India se independiza en 1947.",
      "mal": [
        [
          "En 1939",
          "Ese año empieza la Segunda Guerra Mundial."
        ],
        [
          "En 1941",
          "Ese año entran la URSS y Estados Unidos a la guerra."
        ],
        [
          "En 1945",
          "La independencia de la India es dos años después."
        ]
      ]
    }
  ]
};
  function deFila(q, tipo) {
    return armar(q.enun, vTxt(q.ok), q.mal.map(function (m) { return { val: vTxt(m[0]), err: m[1] }; }),
      { ask: q.ask, pasos: [q.por], datos: { tipo: tipo, id: q.id, claves: [q.clave || tipo + ':' + q.id] } });
  }
  // AAAAMMDD, con intervalos cerrados si datos.md sólo precisa año o mes.
  var HECHOS = [
    ['versalles','Tratado de Versalles',19190101,19191231],
    ['mussolini','Mussolini al poder',19220101,19221231],
    ['bolsa','Crisis de 1929',19291001,19291031],
    ['manchuria','Invasión de Manchuria',19310101,19311231],
    ['hitler','Hitler al poder',19330101,19330131],
    ['china','Invasión de China',19370101,19371231],
    ['polonia','Invasión de Polonia',19390901,19390901],
    ['francia','Caída de Francia',19400601,19400630],
    ['barbarroja','Barbarroja',19410622,19410622],
    ['pearl','Pearl Harbor',19411207,19411207],
    ['midway','Midway',19420601,19420630],
    ['italia','Rendición italiana',19430901,19430930],
    ['normandia','Normandía',19440606,19440606],
    ['yalta','Yalta',19450201,19450228],
    ['alemania','Rendición alemana',19450508,19450508],
    ['hiroshima','Bomba en Hiroshima',19450806,19450806],
    ['nagasaki','Bomba en Nagasaki',19450809,19450809],
    ['japon','Rendición japonesa',19450902,19450902],
    ['onu','Creación de la ONU',19451001,19451031],
    ['derechos','Declaración de 1948',19480101,19481231]
  ];
  // n se usa en las frases; o, en las opciones; c, en las cadenas cortas.
  var NOMBRES = [
    'el Tratado de Versalles', 'la llegada de Mussolini al poder', 'la crisis de 1929',
    'la invasión de Manchuria', 'la llegada de Hitler al poder', 'la invasión de China',
    'la invasión de Polonia', 'la caída de Francia', 'la Operación Barbarroja',
    'el ataque a Pearl Harbor', 'la batalla de Midway', 'la rendición de Italia',
    'el desembarco de Normandía', 'la conferencia de Yalta', 'la rendición de Alemania',
    'la bomba sobre Hiroshima', 'la bomba sobre Nagasaki', 'la rendición de Japón',
    'la creación de la ONU', 'la Declaración de Derechos Humanos'
  ];
  HECHOS.forEach(function (h,i) { h.n = NOMBRES[i]; h.o = mayuscula(h.n); h.c = h[1]; });
  function mayuscula(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  var FLECHA = '\u00a0→ ';
  var MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  function fechaHecho(h) {
    var x = String(h[2]), mes = +x.slice(4,6), anio = x.slice(0,4);
    if (h[2] === h[3]) return +x.slice(6,8) + ' de ' + MESES[mes-1] + ' de ' + anio;
    if (Math.floor(h[2]/100) === Math.floor(h[3]/100)) return MESES[mes-1] + ' de ' + anio;
    return anio;
  }
  function cadena(a) { return a.map(function (h) { return h.c; }).join(FLECHA); }
  function deFecha(h) { return (h[2] === h[3] ? 'del ' : 'de ') + fechaHecho(h); }
  function comparaFechas(h,bien) {
    return mayuscula(h.n) + ' es ' + deFecha(h) + '; ' + bien.n + ', ' + deFecha(bien) + '.';
  }
  function cronologia(a, tipo) {
    var ids = a.map(function (h) { return h[0]; });
    var meta = { ask: tipo === 'tres' ? 'En qué orden pasaron' : tipo === 'primero' ? 'Qué pasó primero' : 'Qué pasó al último',
      pasos: [], datos: { tipo: tipo, hechos: ids, claves: ['orden:' + tipo + ':' + ids.slice().sort().join('|')] } };
    if (tipo === 'tres') {
      meta.pasos = ['En orden: ' + a.map(function (h) { return h.c + ' (' + fechaHecho(h) + ')'; }).join(', ').replace(/, ([^,]+)$/, ' y $1') + '.'];
      // La frase siempre empieza con el segundo hecho: nunca revela el orden correcto.
      var lista = [a[1],a[2],a[0]];
      return armar(mayuscula(lista[0].n) + ', ' + lista[1].n + ' y ' + lista[2].n + '.',
        vTxt(cadena(a), ids.join('>')), [[a[1],a[0],a[2]],[a[0],a[2],a[1]],[a[2],a[1],a[0]]].map(function (p) {
          var i = p[0] === a[0] ? 1 : 0;
          return { val: vTxt(cadena(p), p.map(function (h) { return h[0]; }).join('>')), err: comparaFechas(a[i],p[i]) };
        }), meta);
    }
    var bien = a[tipo === 'primero' ? 0 : 3];
    meta.datos.bien = bien[0];
    meta.pasos = [(tipo === 'primero' ? 'Primero va ' : 'Al último va ') + bien.n + ', ' +
      (bien[2] === bien[3] ? 'el ' : 'en ') + fechaHecho(bien) + '.'];
    return armar('Cuatro hechos de ' + Math.floor(a[0][2]/10000) + ' a ' + Math.floor(a[3][3]/10000) + '.', vTxt(bien.o,bien[0]),
      a.filter(function (h) { return h !== bien; }).map(function (h) {
        return { val: vTxt(h.o,h[0]), err: comparaFechas(h,bien) };
      }), meta);
  }
  // Se enumeran sólo combinaciones con orden inequívoco. El primer nivel compara años;
  // el segundo también ordena tres hechos; el tercero permite fechas del mismo año.
  var ORDEN = { 1: [], 2: [], 3: [] };
  function combina(inicio, a, k, nivel, tipo) {
    if (a.length === k) {
      var e = cronologia(a, tipo);
      if (nivel !== 2 || cabeEnReto(e)) ORDEN[nivel].push(e);
      return;
    }
    for (var i=inicio;i<HECHOS.length;i++) {
      var h = HECHOS[i], previo = a[a.length-1];
      if (previo && (previo[3] >= h[2] || (nivel < 3 && Math.floor(previo[2]/10000) === Math.floor(h[2]/10000)))) continue;
      combina(i+1,a.concat([h]),k,nivel,tipo);
    }
  }
  [1,2,3].forEach(function (n) {
    combina(0,[],4,n,'primero'); combina(0,[],4,n,'ultimo');
    if (n > 1) combina(0,[],3,n,'tres');
  });
  var CATALOGOS = {};
  Object.keys(BANCOS).forEach(function (tipo) {
    CATALOGOS['sg-'+tipo] = {};
    [1,2,3].forEach(function (n) {
      CATALOGOS['sg-'+tipo][n] = BANCOS[tipo].filter(function (q) { return q.nivel <= n; }).map(function (q) { return deFila(q,tipo); }).filter(function (e) { return n !== 2 || cabeEnReto(e); });
    });
  });
  CATALOGOS['sg-orden'] = ORDEN;
  function permitido(e,n) { return !e.meta.datos.claves.some(yaResuelto) && (n !== 2 || cabeEnReto(e)); }
  function copia(e) {
    // Evita que el motor o un consumidor modifiquen el catálogo de futuras preguntas.
    var r = JSON.parse(JSON.stringify(e)); r.opciones = barajar(r.opciones); return r;
  }
  function sinRepetir(id) {
    return function (nivel) {
      nivel = nivel === 2 || nivel === 3 ? nivel : 1;
      var lista = CATALOGOS[id][nivel], e;
      if (id === 'sg-orden') {
        var tipos = nivel === 1 ? ['primero','ultimo'] : ['primero','ultimo','tres'];
        var tipo = azar(tipos);
        lista = lista.filter(function (e) { return e.meta.datos.tipo === tipo; });
      }
      for (var i=0;i<100;i++) {
        e = azar(lista);
        if (permitido(e,nivel) && !saleDeNuevo(e)) return recuerda(copia(e));
      }
      // Respaldo exhaustivo: jamás salta exclusiones, límites o memoria.
      for (var j=0;j<lista.length;j++) if (permitido(lista[j],nivel) && !saleDeNuevo(lista[j])) return recuerda(copia(lista[j]));
      throw new Error('No quedan preguntas permitidas para ' + id);
    };
  }
  M.segundaGuerra = { EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto,
    BANCOS: BANCOS, HECHOS: HECHOS, CATALOGOS: CATALOGOS, cabeEnReto: cabeEnReto, largo: largo, huella: huella,
    olvida: function () { recientes.length = 0; } };
  Object.keys(CATALOGOS).forEach(function (id) { M.GENERADORES[id] = sinRepetir(id); });
})();
