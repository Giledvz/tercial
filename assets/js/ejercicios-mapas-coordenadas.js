/*
 * ejercicios-mapas-coordenadas.js — generadores de Geografía, lección 1: Mapas y coordenadas. Mover un punto por la
 * cuadrícula, las coordenadas de una ciudad, los hemisferios y las líneas imaginarias, la escala de un mapa y las
 * ideas de la lección, para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cinco
 * generadores, con tres niveles cada uno. La notación es la de la lección: primero la latitud y luego la longitud, en
 * grados enteros, con N o S y con E u O («19° N, 99° O»); el 0° no lleva letra. En las cuentas, N y E van con más y
 * S y O con menos, y el signo menos es el de la lección (−). Todo sale sin calculadora: grados de hasta tres cifras,
 * escalas redondas y distancias con dos decimales a lo más (ningún número de un enunciado o de una opción lleva más
 * de tres cifras significativas).
 *
 *   mc-mover        mover un punto: sale de unas coordenadas y avanza tantos grados al norte o al sur y al este o al
 *                   oeste; ¿dónde queda? Nivel 1: una sola dirección; nivel 2: las dos, casi siempre cruzando el
 *                   ecuador o Greenwich; nivel 3: saltos más largos y, a veces, al revés: cuántos grados avanzó y
 *                   hacia dónde. La latitud nunca pasa de 80° y la longitud de 175°: nada cruza el antimeridiano de
 *                   180°. Los errores: no cambiar de hemisferio al cruzar el ecuador o Greenwich, sumar al revés en el
 *                   sur o en el oeste (ahí, ir al norte o al este acerca a la línea y el número baja), mover la
 *                   latitud con lo que toca a la longitud (y al revés) e ir en la dirección contraria; en el nivel 3,
 *                   restar los números cuando cruzó (o sumarlos cuando no) y equivocar la dirección.
 *   mc-ciudad       84 ciudades de los cuatro hemisferios, con sus coordenadas redondeadas a grados enteros: cada una
 *                   cae dentro de su país en Natural Earth, también ya redondeada. Qué coordenadas tiene una ciudad
 *                   (errores: N por S, E por O, la latitud por la longitud, las dos letras); qué ciudad está en unas
 *                   coordenadas (las falsas son las ciudades que caen donde caería el error: la del otro lado del
 *                   ecuador o de Greenwich); cuál de cuatro está más al norte, más al sur, más cerca del ecuador o más
 *                   cerca de Greenwich (la trampa: el número más grande del otro hemisferio, o confundir la latitud
 *                   con la longitud); y relacionar tres ciudades (cuatro en el nivel 3) con sus coordenadas, como en
 *                   el examen (las falsas cruzan dos ciudades).
 *   mc-hemisferios  en qué hemisferios está un punto (norte o sur, oriental u occidental); cuál de cuatro puntos está
 *                   en tales hemisferios; qué paralelo con nombre tiene más cerca (el ecuador, los trópicos de 23° 26′,
 *                   los círculos polares de 66° 34′; la trampa es el del otro hemisferio); entre qué líneas está; y qué
 *                   tienen en común dos lugares con la misma latitud o la misma longitud.
 *   mc-escala       la distancia real con la escala numérica (se multiplica y se pasa de cm a km con un paréntesis
 *                   por factor, como lo da Gil), la distancia en el mapa, la escala con las dos distancias, la escala
 *                   gráfica y cuál de cuatro escalas enseña más detalle (la grande es la de denominador chico). Los
 *                   errores: pasar los cm sólo a metros y llamarlos km, dividir los cm entre 1000 en lugar de 100 000,
 *                   equivocarse en un cero, dividir en lugar de multiplicar (y al revés), olvidar pasar los metros a
 *                   centímetros, no dividir entre los cm del mapa y, en la escala gráfica, sumar.
 *   mc-ideas        de concepto, con pocas versiones (no cuenta para el mínimo de variedad): la Geografía como ciencia
 *                   mixta y su objeto de estudio, la relación sociedad–naturaleza (el río entubado, la corriente de
 *                   Humboldt), los cinco componentes y el «Cuidado» de lo cultural dentro de lo social, las categorías
 *                   de análisis, las líneas imaginarias, los topes de la latitud y la longitud, las proyecciones,
 *                   Mercator y Groenlandia, los elementos del mapa, el GPS, los SIG y las imágenes de satélite. Están
 *                   escritas para esta lección: ninguna copia un reactivo del banco.
 *
 * Dos opciones con coordenadas nunca difieren en sólo un grado (Caracas está a 10.48° N y hay quien la redondea a 11°):
 * entre cada par, al menos una coordenada cambia de letra (N por S, E por O) o se aleja 5° o más; un cambio de latitud
 * por longitud con números parecidos tampoco pasa. Lo mismo vale para las ciudades de las opciones.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una correcta, y
 * cada falsa es un error real con su explicación; ninguna falsa vale lo mismo que la correcta. Cada val trae { k, h }:
 * la clave para comparar y lo que se ve. meta.datos guarda los números del ejercicio (para comprobarlo aparte) y sus
 * claves. Ninguno repite un ejemplo de la lección (EN_LA_LECCION) ni un ejercicio de la tarea (EN_LA_TAREA). En el
 * nivel 2, el del reto, cada pregunta cabe en el reto: la pregunta y el enunciado juntos, hasta 120 caracteres; cada
 * opción, hasta 45; y los pasos, el «porque», hasta 170 (contadas las fracciones en línea).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NB = ' ';       // espacio duro: «19° N», «50 000» y «3 cm» no se parten
  var IGUAL = NB + '=' + NB;
  var TEMA = 'Mapas y coordenadas';

  /* ---------- Azar ---------- */
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function azar(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  function coin(p) { return Math.random() < (p === undefined ? 0.5 : p); }
  function signo() { return coin() ? 1 : -1; }
  function barajar(lista) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  // Uno al azar, con pesos: [[valor, peso], …].
  function sorteo(pesos) {
    var total = 0, i;
    for (i = 0; i < pesos.length; i++) total += pesos[i][1];
    var x = Math.random() * total;
    for (i = 0; i < pesos.length; i++) { x -= pesos[i][1]; if (x < 0) return pesos[i][0]; }
    return pesos[pesos.length - 1][0];
  }

  /* ---------- Escritura ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  // Un negativo que no va primero, entre paréntesis: «8 − (−12)».
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function negritas(s) { return '<b>' + s + '</b>'; }
  function gLat(v) { return v === 0 ? '0°' : Math.abs(v) + '°' + NB + (v > 0 ? 'N' : 'S'); }
  function gLon(v) { return v === 0 ? '0°' : Math.abs(v) + '°' + NB + (v > 0 ? 'E' : 'O'); }
  function coord(P) { return gLat(P.lat) + ', ' + gLon(P.lon); }
  function nsTxt(v) { return v > 0 ? 'norte' : 'sur'; }
  function eoTxt(v) { return v > 0 ? 'este' : 'oeste'; }
  function sgn(v) { return v > 0 ? 1 : v < 0 ? -1 : 0; }
  // Grados y minutos: 3.4333… → «3° 26′».
  function gm(x) {
    var m = Math.round(Math.abs(x) * 60), g = Math.floor(m / 60);
    m -= g * 60;
    return m ? g + '°' + NB + m + '′' : g + '°';
  }
  // n / 10^pot, exacto (sin la coma flotante): decimal(15, 1) = '1.5'.
  function decimal(n, pot) {
    var s = String(Math.abs(n));
    if (pot > 0) {
      while (s.length <= pot) s = '0' + s;
      var ent = s.slice(0, s.length - pot), dec = s.slice(s.length - pot).replace(/0+$/, '');
      s = dec ? ent + '.' + dec : ent;
    }
    return (n < 0 ? '-' : '') + s;
  }
  // Los miles, con espacio duro desde 10 000 («50 000», «1 500 000»); los de cuatro cifras van juntos («1000»), como en
  // la lección.
  function miles(s) {
    s = String(s);
    var neg = s.charAt(0) === '-';
    if (neg) s = s.slice(1);
    var p = s.split('.'), e = p[0];
    if (e.length > 4) e = e.replace(/\B(?=(\d{3})+(?!\d))/g, NB);
    return (neg ? MIN : '') + e + (p.length > 1 ? '.' + p[1] : '');
  }
  function escala(den) { return '1:' + miles(den); }
  // Una fracción apilada; en el «porque» del reto, en la tele, va en línea (el CSS de la lección).
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  // Un factor entre paréntesis altos, como en Conversiones de unidades.
  function factor(n, d) { return '<span class="mc-pot"><span class="mc-par">(</span>' + fr(n, d) + '<span class="mc-par">)</span></span>'; }
  // Lo que no se parte: el número con su unidad y su primer paréntesis, y el último paréntesis con su «= …».
  function nw(s) { return '<span class="mc-nw">' + s + '</span>'; }
  function u(n, unidad) { return n + NB + unidad; }
  function pega(h) { return String(h).replace(/ = /g, IGUAL); }
  function cola(pasos) { return ' ' + pasos.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }
  function falsa(lista, val, err) { if (val) lista.push({ val: val, err: err }); }
  function mayuscula(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ---------- Los valores de las opciones ---------- */
  // c guarda el punto con signo (N y E con más) para revisar que dos opciones no queden a un grado.
  function valCoord(P) { return { k: 'c:' + P.lat + ',' + P.lon, h: coord(P), c: P }; }
  function vTxt(h, k) { return { k: 't:' + (k || h), h: h }; }

  /* ---------- Las coordenadas válidas y bien separadas ---------- */
  function valida(P) {
    return !!P && P.lat % 1 === 0 && P.lon % 1 === 0 && Math.abs(P.lat) <= 90 && Math.abs(P.lon) <= 180;
  }
  // En un eje: letras contrarias (las dos distintas de 0) o 5° o más de distancia.
  function ejeLejos(x, y) { return (x > 0 && y < 0) || (x < 0 && y > 0) || Math.abs(x - y) >= 5; }
  function distinguibles(A, B) { return ejeLejos(A.lat, B.lat) || ejeLejos(A.lon, B.lon); }

  /* ---------- Las ciudades ----------
     [nombre, país, latitud, longitud, región], con la latitud y la longitud ya redondeadas a grados enteros (N y E con
     más). Las comprobó mc-mapas.py contra los países de Natural Earth 10m: cada ciudad cae dentro del suyo con sus
     coordenadas exactas y también con las redondeadas. Quedaron fuera las que el redondeo saca de su país (Montevideo,
     Barcelona, Casablanca, Estocolmo, Estambul, Río de Janeiro, Kinshasa, Luanda, Ciudad del Cabo, Yakarta y
     Melbourne) y las que, aun exactas, caen fuera del trazo de la costa (Maputo y Darwin). */
  var CIUDADES = [
    ["Ciudad de México", "México", 19, -99, "Norteamérica"], ["Monterrey", "México", 26, -100, "Norteamérica"],
    ["Guadalajara", "México", 21, -103, "Norteamérica"], ["Mérida", "México", 21, -90, "Norteamérica"],
    ["Cancún", "México", 21, -87, "Norteamérica"], ["Oaxaca", "México", 17, -97, "Norteamérica"],
    ["Chihuahua", "México", 29, -106, "Norteamérica"], ["Hermosillo", "México", 29, -111, "Norteamérica"],
    ["La Habana", "Cuba", 23, -82, "Centroamérica y el Caribe"],
    ["Kingston", "Jamaica", 18, -77, "Centroamérica y el Caribe"],
    ["Ciudad de Guatemala", "Guatemala", 15, -91, "Centroamérica y el Caribe"],
    ["San Salvador", "El Salvador", 14, -89, "Centroamérica y el Caribe"],
    ["Tegucigalpa", "Honduras", 14, -87, "Centroamérica y el Caribe"],
    ["Managua", "Nicaragua", 12, -86, "Centroamérica y el Caribe"],
    ["San José", "Costa Rica", 10, -84, "Centroamérica y el Caribe"],
    ["Ciudad de Panamá", "Panamá", 9, -80, "Centroamérica y el Caribe"],
    ["Bogotá", "Colombia", 5, -74, "Sudamérica"], ["Medellín", "Colombia", 6, -76, "Sudamérica"],
    ["Caracas", "Venezuela", 10, -67, "Sudamérica"], ["Nueva York", "Estados Unidos", 41, -74, "Norteamérica"],
    ["Los Ángeles", "Estados Unidos", 34, -118, "Norteamérica"],
    ["Chicago", "Estados Unidos", 42, -88, "Norteamérica"], ["Toronto", "Canadá", 44, -79, "Norteamérica"],
    ["Ottawa", "Canadá", 45, -76, "Norteamérica"], ["Londres", "Reino Unido", 52, 0, "Europa"],
    ["Madrid", "España", 40, -4, "Europa"], ["Lisboa", "Portugal", 39, -9, "Europa"],
    ["Dakar", "Senegal", 15, -17, "África"], ["Reikiavik", "Islandia", 64, -22, "Europa"],
    ["Accra", "Ghana", 6, 0, "África"], ["París", "Francia", 49, 2, "Europa"], ["Roma", "Italia", 42, 12, "Europa"],
    ["Berlín", "Alemania", 53, 13, "Europa"], ["Viena", "Austria", 48, 16, "Europa"],
    ["Varsovia", "Polonia", 52, 21, "Europa"], ["Oslo", "Noruega", 60, 11, "Europa"],
    ["Atenas", "Grecia", 38, 24, "Europa"], ["El Cairo", "Egipto", 30, 31, "África"],
    ["Moscú", "Rusia", 56, 38, "Europa"], ["Bagdad", "Irak", 33, 44, "Asia"],
    ["Riad", "Arabia Saudita", 25, 47, "Asia"], ["Teherán", "Irán", 36, 51, "Asia"],
    ["Karachi", "Pakistán", 25, 67, "Asia"], ["Nueva Delhi", "India", 29, 77, "Asia"],
    ["Daca", "Bangladés", 24, 90, "Asia"], ["Bangkok", "Tailandia", 14, 101, "Asia"],
    ["Hanói", "Vietnam", 21, 106, "Asia"], ["Pekín", "China", 40, 116, "Asia"],
    ["Shanghái", "China", 31, 121, "Asia"], ["Ulán Bator", "Mongolia", 48, 107, "Asia"],
    ["Seúl", "Corea del Sur", 38, 127, "Asia"], ["Tokio", "Japón", 36, 140, "Asia"],
    ["Manila", "Filipinas", 15, 121, "Asia"], ["Lagos", "Nigeria", 7, 3, "África"],
    ["Adís Abeba", "Etiopía", 9, 39, "África"], ["Mogadiscio", "Somalia", 2, 45, "África"],
    ["Kampala", "Uganda", 0, 33, "África"], ["Lima", "Perú", -12, -77, "Sudamérica"],
    ["Quito", "Ecuador", 0, -78, "Sudamérica"], ["Guayaquil", "Ecuador", -2, -80, "Sudamérica"],
    ["Santiago de Chile", "Chile", -33, -71, "Sudamérica"], ["Buenos Aires", "Argentina", -35, -58, "Sudamérica"],
    ["Córdoba", "Argentina", -31, -64, "Sudamérica"], ["Mendoza", "Argentina", -33, -69, "Sudamérica"],
    ["Asunción", "Paraguay", -25, -58, "Sudamérica"], ["La Paz", "Bolivia", -16, -68, "Sudamérica"],
    ["Santa Cruz de la Sierra", "Bolivia", -18, -63, "Sudamérica"], ["Brasilia", "Brasil", -16, -48, "Sudamérica"],
    ["São Paulo", "Brasil", -24, -47, "Sudamérica"], ["Recife", "Brasil", -8, -35, "Sudamérica"],
    ["Manaos", "Brasil", -3, -60, "Sudamérica"], ["Nairobi", "Kenia", -1, 37, "África"],
    ["Dar es-Salam", "Tanzania", -7, 39, "África"], ["Lusaka", "Zambia", -15, 28, "África"],
    ["Harare", "Zimbabue", -18, 31, "África"], ["Windhoek", "Namibia", -23, 17, "África"],
    ["Johannesburgo", "Sudáfrica", -26, 28, "África"], ["Antananarivo", "Madagascar", -19, 48, "África"],
    ["Sídney", "Australia", -34, 151, "Oceanía"], ["Brisbane", "Australia", -27, 153, "Oceanía"],
    ["Perth", "Australia", -32, 116, "Oceanía"], ["Adelaida", "Australia", -35, 139, "Oceanía"],
    ["Auckland", "Nueva Zelanda", -37, 175, "Oceanía"], ["Wellington", "Nueva Zelanda", -41, 175, "Oceanía"]
  ].map(function (c) { return { n: c[0], pais: c[1], lat: c[2], lon: c[3], region: c[4] }; });
  var EN_EL = { 'Reino Unido': 'el Reino Unido' };
  function enPais(c) { return c.n.indexOf(c.pais) >= 0 ? '' : ', en ' + (EN_EL[c.pais] || c.pais); }
  function puntoDe(c) { return { lat: c.lat, lon: c.lon }; }
  function valCiudad(c) { return { k: 'ciudad:' + c.n, h: c.n, c: puntoDe(c) }; }
  // «al sur del ecuador y al oeste de Greenwich» (o «sobre el ecuador», si está en 0°).
  function dondeEsta(P) {
    return (P.lat === 0 ? 'sobre el ecuador' : 'al ' + nsTxt(P.lat) + ' del ecuador') + ' y ' +
      (P.lon === 0 ? 'sobre Greenwich' : 'al ' + eoTxt(P.lon) + ' de Greenwich');
  }
  function corto(P) { return 'al ' + nsTxt(P.lat) + ' y al ' + eoTxt(P.lon); }

  /* ---------- Las claves: lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve ecoems/geografia/mapas-coordenadas.html. La escena: un punto sale de la Ciudad de
     México (19° N, 99° O), baja 39° por su meridiano hasta 20° S y avanza 129° al este por su paralelo hasta 30° E,
     en el sur de África. Las reglas: la Ciudad de México en 19° N, 99° O (al norte del ecuador, un poco al sur del
     trópico de Cáncer); la escala, 1:50 000 con 3 cm (son 1.5 km) y la escala gráfica, 2 cm por cada km (1:50 000).
     Los dos ejemplos: de 3° N, 6° O, 8° al sur y 12° al este (queda en 5° S, 6° E), y 1:250 000 con 8 cm (son 20 km).
     EN_LA_TAREA: las claves de la tarea en PDF (output/pdf/tarea-mapas-coordenadas.pdf). Nace vacía.
     Cómo se arma la clave (las dos listas usan la misma). Los números van con el guion de teclado como signo menos (N y
     E con más) y sin espacios:
       'mover:lat,lon;dlat,dlon'   mc-mover: de dónde sale el punto y cuánto se mueve en cada coordenada, con signo
                                   (al norte y al este, con más). Lo mismo si se pide dónde queda o cuánto avanzó.
                                   El generador revisa también el viaje de regreso, que es la misma cuenta.
                                   De 3° N, 6° O, 8° al sur y 12° al este → 'mover:3,-6;-8,12'.
       'ciudad:Nombre'             mc-ciudad, las preguntas de una ciudad: qué coordenadas tiene o qué ciudad está en
                                   sus coordenadas → 'ciudad:Ciudad de México'.
       'extremo:A|B|C|D:tipo'      mc-ciudad, cuál de cuatro ciudades (en orden alfabético) está más al norte, más al
                                   sur, más cerca del ecuador o de Greenwich (tipo: norte, sur, ecuador, greenwich).
       'relaciona:A|B|C'           mc-ciudad, relacionar ciudades (en orden alfabético) con sus coordenadas.
       'hemisferios:lat,lon'       mc-hemisferios, en qué hemisferios está el punto → 'hemisferios:19,-99'.
       'cual:lat,lon'              mc-hemisferios, cuál de cuatro puntos (con esos números) está en tales hemisferios.
       'paralelo:lat'              mc-hemisferios, qué paralelo con nombre está más cerca (sólo importa la latitud).
       'zona:lat'                  mc-hemisferios, entre qué líneas está (sólo importa la latitud).
       'comun:lat,lon;lat,lon'     mc-hemisferios, qué tienen en común dos lugares (en el orden en que se dan).
       'escala:den;mm'             mc-escala: el denominador de la escala y la distancia en el mapa en milímetros (3 cm
                                   → 30), pida lo que pida (la distancia real, la del mapa o la escala); la escala
                                   gráfica, con su escala numérica (1 cm son 5 km → 500000). 1:50 000 y 3 cm →
                                   'escala:50000;30'.
       'compara:den,den,den,den:pide'  mc-escala, cuál de cuatro escalas enseña más detalle, abarca más territorio o es
                                   la más grande o la más pequeña.
       'texto:idea'                las preguntas de concepto de mc-ideas ('texto:mixta', 'texto:componente:social',
                                   'texto:categoria:region', …). */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la escena: la Ciudad de México baja por su meridiano, avanza por su paralelo, y el viaje completo
    'mover:19,-99;-39,0', 'mover:-20,-99;0,129', 'mover:19,-99;-39,129',
    // el ejemplo 1: de 3° N, 6° O, 8° al sur y 12° al este
    'mover:3,-6;-8,12',
    // la Ciudad de México de las reglas y de la escena: sus coordenadas, sus hemisferios y el trópico de Cáncer
    'ciudad:Ciudad de México', 'hemisferios:19,-99', 'paralelo:19', 'zona:19',
    // dónde termina la escena (20° S, 30° E) y dónde sale y llega el ejemplo 1
    'hemisferios:-20,30', 'hemisferios:3,-6', 'hemisferios:-5,6',
    // la escala: la regla (1:50 000 y 3 cm), la escala gráfica (2 cm a 1:50 000) y el ejemplo 2 (1:250 000 y 8 cm)
    'escala:50000;30', 'escala:50000;20', 'escala:250000;80'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea en PDF: sus claves
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }
  function claveMover(P, dLa, dLo) { return 'mover:' + P.lat + ',' + P.lon + ';' + dLa + ',' + dLo; }
  // La clave del viaje y la del regreso.
  function clavesMover(P, dLa, dLo) {
    return [claveMover(P, dLa, dLo), claveMover({ lat: P.lat + dLa, lon: P.lon + dLo }, -dLa, -dLo)];
  }
  function nombres(lista) { return lista.map(function (c) { return c.n; }).sort().join('|'); }
  M.mapasCoordenadas = {
    EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto,
    claveMover: claveMover, clavesMover: clavesMover, CIUDADES: CIUDADES, distinguibles: distinguibles
  };

  /* ---------- Ensamble ---------- */
  // Se hace de cabeza: ningún número lleva más de tres cifras significativas ni más de dos decimales («1 500 000» y
  // «1.75» sí; «1 875 000» no).
  var NUM = /\d+(?: \d{3})*(?:\.\d+)?/g;
  function deCabeza(h) {
    var s = String(h).replace(/<[^>]+>/g, ' '), m;
    NUM.lastIndex = 0;
    while ((m = NUM.exec(s))) {
      var t = m[0].replace(/ /g, ''), dec = (t.split('.')[1] || '').length;
      var sig = t.replace('.', '').replace(/^0+/, '').replace(/0+$/, '').length;
      if (dec > 2 || sig > 3) return false;
    }
    return true;
  }
  // La correcta y tres falsas distintas (por clave y por lo que se ve, y con coordenadas bien separadas): las «fijas»
  // entran siempre, las «otras» se eligen al azar y las de «respaldo» sólo si todavía faltan. Devuelve null si no se
  // juntan cuatro.
  function armar(enunciado, correcta, grupos, meta, nivel) {
    if (!correcta || (correcta.c && !valida(correcta.c)) || !deCabeza(enunciado) || !deCabeza(correcta.h)) return null;
    var vistas = {}, vistasH = {}, elegidas = [], puntos = [];
    vistas[correcta.k] = true;
    vistasH[correcta.h] = true;
    if (correcta.c) puntos.push(correcta.c);
    function toma(c) {
      if (elegidas.length >= 3 || !c || !c.val || vistas[c.val.k] || vistasH[c.val.h] || !deCabeza(c.val.h)) return;
      if (c.val.c) {
        if (!valida(c.val.c)) return;
        for (var i = 0; i < puntos.length; i++) if (!distinguibles(puntos[i], c.val.c)) return;
      }
      vistas[c.val.k] = true;
      vistasH[c.val.h] = true;
      if (c.val.c) puntos.push(c.val.c);
      elegidas.push(c);
    }
    (grupos.fijas || []).forEach(toma);
    barajar(grupos.otras || []).forEach(toma);
    (grupos.respaldo || []).forEach(toma);
    if (elegidas.length < 3) return null;
    var opciones = [{ val: { k: correcta.k, h: pega(correcta.h) }, ok: true }].concat(elegidas.map(function (c) {
      return { val: { k: c.val.k, h: pega(c.val.h) }, ok: false, err: pega(c.err) };
    }));
    meta.tema = TEMA;
    meta.texto = true;
    meta.pasos = meta.pasos.filter(Boolean).map(pega);
    return { enunciado: pega(enunciado), correcta: opciones[0].val, opciones: barajar(opciones), meta: meta };
  }
  // Lo que ocupa en el reto: el texto, con cada fracción en línea (su raya).
  function largo(h) {
    var s = String(h);
    return s.replace(/<[^>]+>/g, '').length + (s.match(/class="fr"/g) || []).length;
  }
  // Cabe en el reto: pregunta y enunciado juntos hasta 120, cada opción hasta 45 y el «porque» hasta 170.
  function cabeEnReto(e) {
    if (largo(e.meta.ask) + 1 + largo(e.enunciado) > 120) return false;
    for (var i = 0; i < e.opciones.length; i++) if (largo(e.opciones[i].val.h) > 45) return false;
    return largo(e.meta.pasos.join(' ')) <= 170;
  }
  // Reintenta hasta tener cuatro opciones, un ejercicio que no esté resuelto en la lección ni en la tarea y, en el
  // nivel 2, que quepa en el reto. Si la lección y la tarea llegaran a tapar todas las versiones (sólo podría pasar con
  // las de concepto), repite una antes que dejar la práctica sin ejercicio: nunca devuelve null.
  function sinRepetir(arma) {
    return function (nivel) {
      nivel = nivel === 2 || nivel === 3 ? nivel : 1;
      var e = null, ultimo = null, cualquiera = null;
      for (var i = 0; i < 800; i++) {
        e = arma(nivel);
        if (!e) continue;
        if (!cualquiera || nivel !== 2 || cabeEnReto(e)) cualquiera = e;
        if (e.meta.datos.claves.some(yaResuelto)) continue;
        if (nivel !== 2 || cabeEnReto(e)) return e;
        ultimo = ultimo || e;
      }
      return ultimo || cualquiera;
    };
  }
  M.mapasCoordenadas.cabeEnReto = cabeEnReto;
  M.mapasCoordenadas.largo = largo;
  M.mapasCoordenadas.deCabeza = deCabeza;

  /* ================= mc-mover: mover un punto ================= */
  var SUJETOS = [['Un punto', 'se mueve'], ['Un avión', 'vuela'], ['Un globo', 'avanza']];
  var RANGO = {
    1: { la0: 60, lo0: 170, dLa: [5, 40], dLo: [5, 60] },
    2: { la0: 60, lo0: 170, dLa: [5, 40], dLo: [5, 60] },
    3: { la0: 70, lo0: 170, dLa: [5, 60], dLo: [10, 120] }
  };
  function hacia(d, eje) { return Math.abs(d) + '°' + NB + 'al ' + (eje === 'lat' ? nsTxt(d) : eoTxt(d)); }
  function cruzo(v0, v1) { return v0 !== 0 && v1 !== 0 && (v0 > 0) !== (v1 > 0); }
  // Cuánto se mueve (con signo) desde v0: cruzando la línea de 0° o sin cruzarla, sin llegar justo a 0° y sin pasar
  // del tope (80° de latitud, 175° de longitud: nunca llega al antimeridiano).
  function mueve(v0, cruza, min, max, tope) {
    for (var i = 0; i < 30; i++) {
      var m = rint(min, max), d;
      if (cruza) {
        if (m <= Math.abs(v0)) continue;
        d = v0 > 0 ? -m : m;
      } else d = coin() ? m : -m;
      var v1 = v0 + d;
      if (v1 === 0 || Math.abs(v1) > tope) continue;
      if (!cruza && cruzo(v0, v1)) continue;
      return d;
    }
    return null;
  }
  // «Latitud: 3 − 8 = −5; cruzó el ecuador: 5° S.»
  function pasoEje(eje, v0, d) {
    var g = eje === 'lat' ? gLat : gLon, v1 = v0 + d, nombre = eje === 'lat' ? 'latitud' : 'longitud';
    if (!d) return 'La ' + nombre + ' no cambia: ' + g(v0) + '.';
    var cuenta = num(v0) + (d > 0 ? ' + ' : ' ' + MIN + ' ') + Math.abs(d) + ' = ' + num(v1);
    return mayuscula(nombre) + ': ' + cuenta + (cruzo(v0, v1) ? '; cruzó ' + (eje === 'lat' ? 'el ecuador' : 'Greenwich') + ': '
      : ', o sea ') + g(v1) + '.';
  }
  // Sumar al revés en el sur o en el oeste: el número se trata como si estuviera en el norte o en el este.
  function alReves(v0, d) {
    if (v0 >= 0 || !d) return null;
    var mag = Math.abs(v0) + d;
    return mag > 0 ? -mag : null;
  }
  function revesTxt(eje, d) {
    var lado = eje === 'lat' ? 'el sur' : 'el oeste', hacia2 = eje === 'lat' ? 'al norte' : 'al este';
    var lejos = eje === 'lat' ? 'más al sur' : 'más al oeste', nombre = eje === 'lat' ? 'la latitud' : 'la longitud';
    return d > 0 ? 'Sumaste los ' + d + '°: en ' + lado + ', ir ' + hacia2 + ' acerca ' + (eje === 'lat' ? 'al ecuador' : 'a Greenwich') +
      ' y ' + nombre + ' baja.'
      : 'Restaste los ' + (-d) + '°: en ' + lado + ', ir ' + lejos + ' aleja ' + (eje === 'lat' ? 'del ecuador' : 'de Greenwich') +
      ' y ' + nombre + ' sube.';
  }
  function armaMover(nivel) {
    if (nivel === 3 && coin(0.3)) return armaCuanto();
    var R = RANGO[nivel], pCruce = nivel === 1 ? 0.55 : 0.6;
    var P0 = { lat: signo() * rint(1, R.la0), lon: signo() * rint(1, R.lo0) };
    var ejes = nivel === 1 ? [coin() ? 'lat' : 'lon'] : ['lat', 'lon'];
    var dLa = 0, dLo = 0;
    if (ejes.indexOf('lat') >= 0) { dLa = mueve(P0.lat, coin(pCruce), R.dLa[0], R.dLa[1], 80); if (dLa === null) return null; }
    if (ejes.indexOf('lon') >= 0) { dLo = mueve(P0.lon, coin(pCruce), R.dLo[0], R.dLo[1], 175); if (dLo === null) return null; }
    var P1 = { lat: P0.lat + dLa, lon: P0.lon + dLo };
    var cLa = cruzo(P0.lat, P1.lat), cLo = cruzo(P0.lon, P1.lon);
    // con las dos coordenadas, casi siempre cruza el ecuador o Greenwich
    if (nivel > 1 && !cLa && !cLo && coin(0.75)) return null;
    var s = azar(SUJETOS);
    var enunciado = s[0] + ' sale de ' + coord(P0) + ' y ' + s[1] + ' ' +
      [dLa ? hacia(dLa, 'lat') : null, dLo ? hacia(dLo, 'lon') : null].filter(Boolean).join(' y ') + '.';
    var pasos = [pasoEje('lat', P0.lat, dLa), pasoEje('lon', P0.lon, dLo), negritas(coord(P1)) + '.'];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    // no cambiar de hemisferio al cruzar
    if (cLa) falsa(fijas, valCoord({ lat: -P1.lat, lon: P1.lon }), 'Cruzó el ecuador: al pasar de 0°, la latitud cambia de ' +
      (P0.lat > 0 ? 'N a S' : 'S a N') + '.' + tail);
    if (cLo) falsa(cLa ? otras : fijas, valCoord({ lat: P1.lat, lon: -P1.lon }), 'Cruzó Greenwich: al pasar de 0°, la longitud cambia de ' +
      (P0.lon > 0 ? 'E a O' : 'O a E') + '.' + tail);
    if (cLa && cLo) falsa(respaldo, valCoord({ lat: -P1.lat, lon: -P1.lon }), 'Cruzó el ecuador y Greenwich: cambian las dos letras.' + tail);
    // sumar al revés en el sur o en el oeste
    var rLa = alReves(P0.lat, dLa), rLo = alReves(P0.lon, dLo);
    if (rLa !== null) falsa(otras, valCoord({ lat: rLa, lon: P1.lon }), revesTxt('lat', dLa) + tail);
    if (rLo !== null) falsa(otras, valCoord({ lat: P1.lat, lon: rLo }), revesTxt('lon', dLo) + tail);
    if (rLa !== null && rLo !== null) falsa(respaldo, valCoord({ lat: rLa, lon: rLo }), revesTxt('lat', dLa) + ' Y lo mismo con la longitud.' + tail);
    // confundir la latitud con la longitud: cada movimiento, en la otra coordenada
    falsa(otras, valCoord({ lat: P0.lat + dLo, lon: P0.lon + dLa }),
      'Cambiaste las coordenadas: al norte o al sur cambia la latitud; al este o al oeste, la longitud.' + tail);
    // la dirección contraria
    if (dLa) falsa(otras, valCoord({ lat: P0.lat - dLa, lon: P1.lon }), 'Fuiste al ' + nsTxt(-dLa) + ' en lugar de al ' + nsTxt(dLa) + '.' + tail);
    if (dLo) falsa(otras, valCoord({ lat: P1.lat, lon: P0.lon - dLo }), 'Fuiste al ' + eoTxt(-dLo) + ' en lugar de al ' + eoTxt(dLo) + '.' + tail);
    // de respaldo: no cruzar y sumar al revés a la vez
    if (cLa && rLa !== null) falsa(respaldo, valCoord({ lat: -rLa, lon: P1.lon }), revesTxt('lat', dLa) + tail);
    return armar(enunciado, valCoord(P1), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: 'En qué coordenadas queda', pasos: pasos,
      datos: { tipo: 'final', P0: P0, d: { lat: dLa, lon: dLo }, P1: P1, claves: clavesMover(P0, dLa, dLo) }
    }, nivel);
  }
  // Nivel 3, al revés: cuántos grados avanzó por un meridiano o por un paralelo, y hacia dónde.
  function armaCuanto() {
    var eje = coin() ? 'lat' : 'lon', v0, d;
    if (eje === 'lat') { v0 = signo() * rint(3, 60); d = mueve(v0, coin(0.65), 6, 60, 80); }
    else { v0 = signo() * rint(3, 150); d = mueve(v0, coin(0.65), 10, 120, 175); }
    if (d === null) return null;
    var v1 = v0 + d, otro = eje === 'lat' ? signo() * rint(5, 170) : signo() * rint(5, 70);
    var A = eje === 'lat' ? { lat: v0, lon: otro } : { lat: otro, lon: v0 };
    var B = eje === 'lat' ? { lat: v1, lon: otro } : { lat: otro, lon: v1 };
    var dir = eje === 'lat' ? nsTxt : eoTxt, linea = eje === 'lat' ? 'el ecuador' : 'Greenwich';
    function valD(x) { return vTxt(Math.abs(x) + '°' + NB + 'al ' + dir(x), 'g:' + eje + ':' + x); }
    var cruza = cruzo(v0, v1), resta = Math.abs(Math.abs(v1) - Math.abs(v0)), suma = Math.abs(v0) + Math.abs(v1);
    var s = azar(SUJETOS.slice(1));
    var enunciado = s[0] + ' va de ' + coord(A) + ' a ' + coord(B) + '.';
    var pasos = [(eje === 'lat' ? 'Latitud' : 'Longitud') + ': ' + num(v1) + ' ' + MIN + ' ' + par(v0) + ' = ' + num(d) + '.',
      cruza ? 'Cruzó ' + linea + ': ' + Math.abs(v0) + ' + ' + Math.abs(v1) + ' = ' + Math.abs(d) + '.' : null,
      negritas(valD(d).h) + '.'];
    var tail = cola(pasos), fijas = [], otras = [];
    if (cruza && resta) falsa(fijas, valD(sgn(d) * resta), 'Restaste ' + Math.max(Math.abs(v0), Math.abs(v1)) + ' ' + MIN + ' ' +
      Math.min(Math.abs(v0), Math.abs(v1)) + ', pero cruzó ' + linea + ': hasta 0° y luego más allá, se suman.' + tail);
    if (!cruza && suma <= 180) falsa(fijas, valD(sgn(d) * suma), 'Sumaste, pero no cruzó ' + linea + ': las dos están del mismo lado, se restan.' + tail);
    falsa(otras, valD(-d), 'Fue hacia el ' + dir(d) + ': ' + (eje === 'lat' ? 'la latitud' : 'la longitud') + ' pasó de ' +
      (eje === 'lat' ? gLat(v0) : gLon(v0)) + ' a ' + (eje === 'lat' ? gLat(v1) : gLon(v1)) + '.' + tail);
    if (cruza && resta) falsa(otras, valD(-sgn(d) * resta), 'Restaste y cambiaste la dirección: cruzó ' + linea + ' hacia el ' + dir(d) + '.' + tail);
    if (!cruza && suma <= 180) falsa(otras, valD(-sgn(d) * suma), 'Sumaste y cambiaste la dirección: fue hacia el ' + dir(d) + ' sin cruzar ' + linea + '.' + tail);
    return armar(enunciado, valD(d), { fijas: fijas, otras: otras }, {
      ask: 'Cuántos grados avanzó y hacia dónde', pasos: pasos,
      datos: { tipo: 'cuanto', eje: eje, A: A, B: B, d: d,
        claves: clavesMover(A, eje === 'lat' ? d : 0, eje === 'lon' ? d : 0) }
    }, 3);
  }

  /* ================= mc-ciudad: las coordenadas de una ciudad ================= */
  // La ciudad más cercana a P (a lo más 15° en cada coordenada), sin repetir las que ya se usaron.
  function cerca(P, usadas, condicion) {
    var mejor = null, dm = 1e9;
    CIUDADES.forEach(function (c) {
      if (usadas.indexOf(c) >= 0 || (condicion && !condicion(c))) return;
      var d = Math.max(Math.abs(c.lat - P.lat), Math.abs(c.lon - P.lon));
      if (d <= 15 && d < dm) { dm = d; mejor = c; }
    });
    return mejor;
  }
  function armaCoordsDe(nivel) {
    var c = azar(CIUDADES), P = puntoDe(c);
    var pasos = [c.n + ' está ' + dondeEsta(P) + '.', negritas(coord(P)) + '.'];
    var tail = cola(pasos), otras = [], respaldo = [];
    if (c.lat) falsa(otras, valCoord({ lat: -c.lat, lon: c.lon }), c.n + ' está al ' + nsTxt(c.lat) + ' del ecuador: su latitud lleva ' +
      (c.lat > 0 ? 'N' : 'S') + '.' + tail);
    if (c.lon) falsa(otras, valCoord({ lat: c.lat, lon: -c.lon }), c.n + ' está al ' + eoTxt(c.lon) + ' de Greenwich: su longitud lleva ' +
      (c.lon > 0 ? 'E' : 'O') + '.' + tail);
    if (c.lat && c.lon && Math.abs(c.lon) <= 90) falsa(otras, valCoord({ lat: sgn(c.lat) * Math.abs(c.lon), lon: sgn(c.lon) * Math.abs(c.lat) }),
      'Cambiaste la latitud por la longitud: primero va la latitud, ' + gLat(c.lat) + ', y luego la longitud, ' + gLon(c.lon) + '.' + tail);
    if (c.lat && c.lon) falsa(respaldo, valCoord({ lat: -c.lat, lon: -c.lon }), 'Cambiaste las dos letras: ' + c.n + ' está ' + dondeEsta(P) + '.' + tail);
    return armar(c.n + enPais(c) + '.', valCoord(P), { otras: otras, respaldo: respaldo }, {
      ask: 'Qué coordenadas tiene', pasos: pasos,
      datos: { tipo: 'coordenadas', ciudad: c.n, P: P, claves: ['ciudad:' + c.n] }
    }, nivel);
  }
  function armaCiudadEn(nivel) {
    var c = azar(CIUDADES), P = puntoDe(c);
    var pasos = [mayuscula(dondeEsta(P)) + ', en ' + c.region + ': ' + negritas(c.n) + '.'];
    var tail = cola(pasos), fijas = [], otras = [], usadas = [c];
    function vecina(Q, condicion, porque) {
      var x = cerca(Q, usadas, condicion);
      if (!x) return;
      usadas.push(x);
      falsa(fijas, valCiudad(x), x.n + ' está en ' + coord(puntoDe(x)) + ': ' + porque + tail);
    }
    // las ciudades donde caería el error: del otro lado del ecuador, de Greenwich o de los dos
    if (c.lat) vecina({ lat: -c.lat, lon: c.lon }, function (x) { return sgn(x.lat) === -sgn(c.lat); },
      'al ' + nsTxt(-c.lat) + ' del ecuador. ' + gLat(c.lat) + ' es al ' + nsTxt(c.lat) + '.');
    if (c.lon) vecina({ lat: c.lat, lon: -c.lon }, function (x) { return sgn(x.lon) === -sgn(c.lon); },
      'al ' + eoTxt(-c.lon) + ' de Greenwich. ' + gLon(c.lon) + ' es al ' + eoTxt(c.lon) + '.');
    if (c.lat && c.lon) vecina({ lat: -c.lat, lon: -c.lon }, function (x) { return sgn(x.lat) === -sgn(c.lat) && sgn(x.lon) === -sgn(c.lon); },
      'tiene las dos letras al revés.');
    // de relleno: otras ciudades, cada una con sus coordenadas
    barajar(CIUDADES).slice(0, 14).forEach(function (x) {
      if (usadas.indexOf(x) < 0) falsa(otras, valCiudad(x), x.n + ' está en ' + coord(puntoDe(x)) + '.' + tail);
    });
    return armar(coord(P) + '.', valCiudad(c), { fijas: fijas, otras: otras }, {
      ask: 'Qué ciudad está en estas coordenadas', pasos: pasos,
      datos: { tipo: 'ciudad', ciudad: c.n, P: P, claves: ['ciudad:' + c.n] }
    }, nivel);
  }
  // Cuál de cuatro: la medida más grande gana, y con 5° de ventaja (el redondeo no la puede voltear).
  var EXTREMOS = [
    { id: 'norte', nivel: 1, ask: 'Cuál está más al norte', medida: function (c) { return c.lat; } },
    { id: 'sur', nivel: 1, ask: 'Cuál está más al sur', medida: function (c) { return -c.lat; } },
    { id: 'ecuador', nivel: 2, ask: 'Cuál está más cerca del ecuador', medida: function (c) { return -Math.abs(c.lat); } },
    { id: 'greenwich', nivel: 2, ask: 'Cuál está más cerca de Greenwich', medida: function (c) { return -Math.abs(c.lon); } }
  ];
  function aGrados(v) { return v === 0 ? 'sobre él' : 'a ' + Math.abs(v) + '°'; }
  function armaExtremo(nivel) {
    var x = azar(EXTREMOS.filter(function (e) { return e.nivel <= nivel; }));
    var cs = barajar(CIUDADES).slice(0, 4);
    var orden = cs.slice().sort(function (a, b) { return x.medida(b) - x.medida(a); });
    var c = orden[0];
    if (x.medida(c) - x.medida(orden[1]) < 5) return null;
    var otrasC = orden.slice(1), trampa = null;
    if (x.id === 'norte') trampa = otrasC.filter(function (o) { return o.lat < 0 && -o.lat > c.lat; })
      .sort(function (a, b) { return a.lat - b.lat; })[0];
    if (x.id === 'sur') trampa = otrasC.filter(function (o) { return o.lat > 0 && o.lat > -c.lat; })
      .sort(function (a, b) { return b.lat - a.lat; })[0];
    // la de la longitud chica (o la latitud chica): con la confusión, ganaría
    if (x.id === 'ecuador') trampa = otrasC.filter(function (o) { return Math.abs(o.lon) < Math.abs(c.lat); })
      .sort(function (a, b) { return Math.abs(a.lon) - Math.abs(b.lon); })[0];
    if (x.id === 'greenwich') trampa = otrasC.filter(function (o) { return Math.abs(o.lat) < Math.abs(c.lon); })
      .sort(function (a, b) { return Math.abs(a.lat) - Math.abs(b.lat); })[0];
    // la trampa da sentido a la pregunta: siempre en las de la latitud contra la longitud; en las demás, casi siempre
    // desde el nivel 2
    if (!trampa && (x.nivel === 2 || (nivel > 1 && coin(0.7)))) return null;
    var porque = {
      norte: c.lat > 0 ? 'La más al norte es la que tiene más grados N: ' + c.n + ', en ' + gLat(c.lat) + '.'
        : c.lat === 0 ? 'Las demás están en el sur, y ' + c.n + ' está en el ecuador, en 0°.'
        : 'Todas están en el sur: la más al norte es la de menos grados S, ' + c.n + ', en ' + gLat(c.lat) + '.',
      sur: c.lat < 0 ? 'La más al sur es la que tiene más grados S: ' + c.n + ', en ' + gLat(c.lat) + '.'
        : c.lat === 0 ? 'Las demás están en el norte, y ' + c.n + ' está en el ecuador, en 0°.'
        : 'Todas están en el norte: la más al sur es la de menos grados N, ' + c.n + ', en ' + gLat(c.lat) + '.',
      ecuador: 'La latitud dice qué tan lejos está del ecuador: ' + c.n + ' está ' + aGrados(c.lat) + '.',
      greenwich: 'La longitud dice qué tan lejos está de Greenwich: ' + c.n + ' está ' + aGrados(c.lon) + '.'
    }[x.id];
    var pasos = [porque, negritas(c.n) + '.'];
    var tail = cola(pasos), fijas = [], otras = [];
    otrasC.forEach(function (o) {
      var err;
      if (o === trampa) {
        err = {
          norte: o.n + ' tiene el número más grande, ' + Math.abs(o.lat) + '°, pero está en el sur: ' + gLat(o.lat) + '.',
          sur: o.n + ' tiene el número más grande, ' + o.lat + '°, pero está en el norte: ' + gLat(o.lat) + '.',
          ecuador: o.n + ' está cerca de Greenwich, ' + aGrados(o.lon) + '; del ecuador está a ' + Math.abs(o.lat) + '°.',
          greenwich: o.n + ' está cerca del ecuador, ' + aGrados(o.lat) + '; de Greenwich está a ' + Math.abs(o.lon) + '°.'
        }[x.id];
      } else {
        err = {
          norte: o.n + ' está en ' + gLat(o.lat) + ': más al sur que ' + c.n + ', en ' + gLat(c.lat) + '.',
          sur: o.n + ' está en ' + gLat(o.lat) + ': más al norte que ' + c.n + ', en ' + gLat(c.lat) + '.',
          ecuador: o.n + ' está a ' + Math.abs(o.lat) + '° del ecuador; ' + c.n + ', ' + aGrados(c.lat) + '.',
          greenwich: o.n + ' está a ' + Math.abs(o.lon) + '° de Greenwich; ' + c.n + ', ' + aGrados(c.lon) + '.'
        }[x.id];
      }
      falsa(o === trampa ? fijas : otras, valCiudad(o), err + tail);
    });
    var lista = cs.map(function (o) { return o.n + ' (' + coord(puntoDe(o)) + ')'; });
    var enunciado = lista.slice(0, 3).join(', ') + ' y ' + lista[3] + '.';
    return armar(enunciado, valCiudad(c), { fijas: fijas, otras: otras }, {
      ask: x.ask, pasos: pasos,
      datos: { tipo: 'extremo', pide: x.id, ciudades: cs.map(function (o) { return o.n; }), ciudad: c.n,
        claves: ['extremo:' + nombres(cs) + ':' + x.id] }
    }, nivel);
  }
  // Relacionar: tres ciudades (cuatro en el nivel 3), cada una en otro cuadrante (N u S con E u O).
  function cuadrante(c) { return (c.lat > 0 ? 'N' : 'S') + (c.lon > 0 ? 'E' : 'O'); }
  function armaRelaciona(nivel) {
    var k = nivel === 3 ? 4 : 3, pool = barajar(CIUDADES), cs = [], vistos = {};
    for (var i = 0; i < pool.length && cs.length < k; i++) {
      if (!pool[i].lat || !pool[i].lon) continue;
      var q = cuadrante(pool[i]);
      if (!vistos[q]) { vistos[q] = true; cs.push(pool[i]); }
    }
    if (cs.length < k) return null;
    var letras = 'abcd'.slice(0, k).split(''), orden = barajar(cs.map(function (c, j) { return j; })), letraDe = [];
    orden.forEach(function (ic, j) { letraDe[ic] = letras[j]; });
    function texto(asig) { return asig.map(function (l, j) { return (j + 1) + l; }).join(', '); }
    var enunciado = cs.map(function (c, j) { return (j + 1) + '. ' + c.n; }).join('; ') + '. ' +
      orden.map(function (ic, j) { return letras[j] + ') ' + coord(puntoDe(cs[ic])); }).join('; ') + '.';
    var bien = vTxt(texto(letraDe), 'rel:' + letraDe.join(''));
    var pasos = cs.map(function (c, j) { return c.n + ', ' + corto(c) + ': ' + letraDe[j] + '.'; }).concat([negritas(bien.h) + '.']);
    var tail = cola(pasos), otras = [];
    for (var a = 0; a < k; a++) for (var b = a + 1; b < k; b++) {
      var asig = letraDe.slice(), t = asig[a];
      asig[a] = asig[b];
      asig[b] = t;
      falsa(otras, vTxt(texto(asig), 'rel:' + asig.join('')), 'Cruzaste ' + cs[a].n + ' y ' + cs[b].n + ': ' + cs[a].n + ' está ' +
        corto(cs[a]) + ' (' + letraDe[a] + '), y ' + cs[b].n + ', ' + corto(cs[b]) + ' (' + letraDe[b] + ').' + tail);
    }
    return armar(enunciado, bien, { otras: otras }, {
      ask: 'Relaciona ciudad y coordenadas', pasos: pasos,
      datos: { tipo: 'relaciona', ciudades: cs.map(function (c) { return c.n; }), letras: letraDe, claves: ['relaciona:' + nombres(cs)] }
    }, nivel);
  }
  var TIPOS_CIUDAD = {
    1: [[armaCoordsDe, 0.3], [armaCiudadEn, 0.3], [armaExtremo, 0.25], [armaRelaciona, 0.15]],
    2: [[armaCoordsDe, 0.2], [armaCiudadEn, 0.2], [armaExtremo, 0.3], [armaRelaciona, 0.3]],
    3: [[armaCoordsDe, 0.1], [armaCiudadEn, 0.15], [armaExtremo, 0.4], [armaRelaciona, 0.35]]
  };
  function armaCiudad(nivel) { return sorteo(TIPOS_CIUDAD[nivel])(nivel); }

  /* ================= mc-hemisferios: hemisferios y líneas imaginarias ================= */
  var TROPICO = 23 + 26 / 60, POLAR = 66 + 34 / 60;
  function hemisTxt(P) { return (P.lat > 0 ? 'Norte' : 'Sur') + ' y ' + (P.lon > 0 ? 'oriental' : 'occidental'); }
  function valHemis(P) { return vTxt(hemisTxt(P), 'h:' + sgn(P.lat) + ',' + sgn(P.lon)); }
  function conCiudad(nivel, p) {
    return nivel > 1 && coin(p) ? azar(CIUDADES.filter(function (c) { return c.lat && c.lon; })) : null;
  }
  function armaHemis(nivel) {
    var c = conCiudad(nivel, 0.4);
    var P = c ? puntoDe(c) : { lat: signo() * rint(5, 80), lon: signo() * rint(5, 175) };
    var enunciado = (c ? c.n + ', en ' : 'Un punto en ') + coord(P) + '.';
    var bien = valHemis(P);
    var pasos = [gLat(P.lat) + ': al ' + nsTxt(P.lat) + ' del ecuador, hemisferio ' + nsTxt(P.lat) + '.',
      gLon(P.lon) + ': al ' + eoTxt(P.lon) + ' de Greenwich, hemisferio ' + (P.lon > 0 ? 'oriental' : 'occidental') + '.',
      negritas(bien.h) + '.'];
    var tail = cola(pasos), otras = [];
    falsa(otras, valHemis({ lat: -P.lat, lon: P.lon }), (P.lat > 0 ? 'N es norte' : 'S es sur') + ': ' + gLat(P.lat) + ' está al ' +
      nsTxt(P.lat) + ' del ecuador.' + tail);
    falsa(otras, valHemis({ lat: P.lat, lon: -P.lon }), 'El oriental es el del este y el occidental, el del oeste: ' + gLon(P.lon) +
      ' está al ' + eoTxt(P.lon) + '.' + tail);
    falsa(otras, valHemis({ lat: -P.lat, lon: -P.lon }), 'Cambiaste los dos: ' + coord(P) + ' está ' + dondeEsta(P) + '.' + tail);
    return armar(enunciado, bien, { otras: otras }, {
      ask: 'En qué hemisferios está', pasos: pasos,
      datos: { tipo: 'hemisferios', P: P, claves: ['hemisferios:' + P.lat + ',' + P.lon] }
    }, nivel);
  }
  // Nivel 1: cuál de cuatro puntos, con los mismos números y las cuatro combinaciones de letras.
  function armaCual(nivel) {
    var la = rint(5, 70), lo = rint(5, 175), P = { lat: signo() * la, lon: signo() * lo };
    var ask = 'Cuál está en el hemisferio ' + nsTxt(P.lat) + ' y en el ' + (P.lon > 0 ? 'oriental' : 'occidental');
    var enunciado = 'O sea, al ' + nsTxt(P.lat) + ' del ecuador y al ' + eoTxt(P.lon) + ' de Greenwich.';
    var pasos = [(P.lat > 0 ? 'Norte' : 'Sur') + ' lleva ' + (P.lat > 0 ? 'N' : 'S') + ', y ' + (P.lon > 0 ? 'oriental, E' : 'occidental, O') + '.',
      negritas(coord(P)) + '.'];
    var tail = cola(pasos), otras = [];
    falsa(otras, valCoord({ lat: -P.lat, lon: P.lon }), gLat(-P.lat) + ' está al ' + nsTxt(-P.lat) + ' del ecuador.' + tail);
    falsa(otras, valCoord({ lat: P.lat, lon: -P.lon }), gLon(-P.lon) + ' está al ' + eoTxt(-P.lon) + ' de Greenwich: hemisferio ' +
      (P.lon > 0 ? 'occidental' : 'oriental') + '.' + tail);
    falsa(otras, valCoord({ lat: -P.lat, lon: -P.lon }), 'Las dos letras van al revés.' + tail);
    return armar(enunciado, valCoord(P), { otras: otras }, {
      ask: ask, pasos: pasos,
      datos: { tipo: 'cual', P: P, claves: ['cual:' + P.lat + ',' + P.lon] }
    }, nivel);
  }
  var PARALELOS = [
    { id: 'ecuador', h: 'El ecuador', lat: 0, en: '0°' },
    { id: 'cancer', h: 'El trópico de Cáncer', lat: TROPICO, en: '23°' + NB + '26′' + NB + 'N' },
    { id: 'capricornio', h: 'El trópico de Capricornio', lat: -TROPICO, en: '23°' + NB + '26′' + NB + 'S' },
    { id: 'artico', h: 'El círculo polar ártico', lat: POLAR, en: '66°' + NB + '34′' + NB + 'N' },
    { id: 'antartico', h: 'El círculo polar antártico', lat: -POLAR, en: '66°' + NB + '34′' + NB + 'S' }
  ];
  var ESPEJO = { cancer: 'capricornio', capricornio: 'cancer', artico: 'antartico', antartico: 'artico' };
  function armaParalelo(nivel) {
    var c = conCiudad(nivel, 0.35);
    var P = c ? puntoDe(c) : { lat: signo() * rint(1, 85), lon: signo() * rint(5, 175) };
    if (!P.lat) return null;
    var ds = PARALELOS.map(function (p) { return { p: p, d: Math.abs(P.lat - p.lat) }; })
      .sort(function (a, b) { return a.d - b.d; });
    if (ds[1].d - ds[0].d < (nivel === 3 ? 3 : 5)) return null;
    var bien = ds[0].p;
    var enunciado = (c ? c.n + ', en ' : 'Un punto en ') + coord(P) + '.';
    var pasos = [bien.h + ' está en ' + bien.en + ': a ' + gm(ds[0].d) + ' de ' + gLat(P.lat) + '.',
      ds[1].p.h + ', a ' + gm(ds[1].d) + '.', negritas(bien.h) + '.'];
    var tail = cola(pasos), fijas = [], otras = [];
    ds.slice(1).forEach(function (o) {
      if (ESPEJO[bien.id] === o.p.id) falsa(fijas, vTxt(o.p.h), 'Ése es el del hemisferio ' + nsTxt(o.p.lat) + ', en ' + o.p.en + '; ' +
        gLat(P.lat) + ' está al ' + nsTxt(P.lat) + ' del ecuador.' + tail);
      else falsa(otras, vTxt(o.p.h), o.p.h + ' está en ' + o.p.en + ': a ' + gm(o.d) + '. ' + bien.h + ' queda a ' + gm(ds[0].d) + '.' + tail);
    });
    return armar(enunciado, vTxt(bien.h), { fijas: fijas, otras: otras }, {
      ask: 'Qué paralelo con nombre está más cerca', pasos: pasos,
      datos: { tipo: 'paralelo', P: P, paralelo: bien.id, claves: ['paralelo:' + P.lat] }
    }, nivel);
  }
  var ZONAS = [
    { id: 'n1', h: 'El ecuador y Cáncer', de: 0, a: TROPICO, largo: 'el ecuador (0°) y el trópico de Cáncer (23° 26′ N)' },
    { id: 'n2', h: 'Cáncer y el círculo polar ártico', de: TROPICO, a: POLAR, largo: 'el trópico de Cáncer (23° 26′ N) y el círculo polar ártico (66° 34′ N)' },
    { id: 'n3', h: 'El círculo polar ártico y el Polo Norte', de: POLAR, a: 90, largo: 'el círculo polar ártico (66° 34′ N) y el Polo Norte (90° N)' },
    { id: 's1', h: 'El ecuador y Capricornio', de: -TROPICO, a: 0, largo: 'el ecuador (0°) y el trópico de Capricornio (23° 26′ S)' },
    { id: 's2', h: 'Capricornio y el círculo polar antártico', de: -POLAR, a: -TROPICO, largo: 'el trópico de Capricornio (23° 26′ S) y el círculo polar antártico (66° 34′ S)' },
    { id: 's3', h: 'El círculo polar antártico y el Polo Sur', de: -90, a: -POLAR, largo: 'el círculo polar antártico (66° 34′ S) y el Polo Sur (90° S)' }
  ];
  // Los grados con sus minutos y su letra no se parten: «23° 26′ N».
  function duro(s) { return s.replace(/° (\d)/g, '°' + NB + '$1').replace(/([°′]) ([NS])/g, '$1' + NB + '$2'); }
  var ESPEJO_ZONA = { n1: 's1', n2: 's2', n3: 's3', s1: 'n1', s2: 'n2', s3: 'n3' };
  function armaZona(nivel) {
    var c = conCiudad(nivel, 0.35);
    var P = c ? puntoDe(c) : { lat: signo() * rint(2, 88), lon: signo() * rint(5, 175) };
    var lat = P.lat;
    // a 2° o más de cada línea: el redondeo no cambia la respuesta
    if (!lat || [0, TROPICO, -TROPICO, POLAR, -POLAR].some(function (l) { return Math.abs(lat - l) < 2; })) return null;
    var bien = ZONAS.filter(function (z) { return lat > z.de && lat < z.a; })[0];
    var enunciado = (c ? c.n + ', en ' : 'Un punto en ') + coord(P) + '.';
    var pasos = [gLat(lat) + ' queda entre ' + duro(bien.largo) + '.',
      negritas(bien.h) + '.'];
    var tail = cola(pasos), fijas = [], otras = [];
    ZONAS.forEach(function (z) {
      if (z === bien) return;
      if (ESPEJO_ZONA[bien.id] === z.id) falsa(fijas, vTxt(z.h), 'Ésas son las del hemisferio ' + (z.id.charAt(0) === 'n' ? 'norte' : 'sur') +
        '; ' + gLat(lat) + ' está al ' + nsTxt(lat) + ' del ecuador.' + tail);
      else falsa(otras, vTxt(z.h), gLat(lat) + ' no queda ahí: los trópicos están en 23°' + NB + '26′ y los círculos polares en 66°' + NB + '34′.' + tail);
    });
    return armar(enunciado, vTxt(bien.h), { fijas: fijas, otras: otras }, {
      ask: 'Entre qué líneas está', pasos: pasos,
      datos: { tipo: 'zona', P: P, zona: bien.id, claves: ['zona:' + lat] }
    }, nivel);
  }
  // Qué tienen en común dos lugares con la misma latitud (o con la misma longitud).
  function armaComun(nivel) {
    var misma = coin() ? 'lat' : 'lon', A, B;
    if (misma === 'lat') {
      var la = signo() * rint(5, 70);
      A = { lat: la, lon: signo() * rint(5, 175) };
      B = { lat: la, lon: signo() * rint(5, 175) };
      if (Math.abs(A.lon - B.lon) < 20 || Math.abs(A.lon) === Math.abs(B.lon)) return null;
    } else {
      var lo = signo() * rint(5, 175);
      A = { lat: signo() * rint(5, 70), lon: lo };
      B = { lat: signo() * rint(5, 70), lon: lo };
      if (Math.abs(A.lat - B.lat) < 20 || Math.abs(A.lat) === Math.abs(B.lat)) return null;
    }
    var enunciado = 'Dos lugares: ' + coord(A) + ' y ' + coord(B) + '.';
    var bien, pasos, otras = [];
    if (misma === 'lat') {
      bien = vTxt('Están en el mismo paralelo');
      pasos = ['Tienen la misma latitud, ' + gLat(A.lat) + ', y el paralelo lo da la latitud: ' + negritas('están en el mismo paralelo') + ', a la misma distancia del ecuador.'];
      var t1 = cola(pasos);
      falsa(otras, vTxt('Están en el mismo meridiano'), 'El meridiano lo da la longitud, y la tienen distinta: ' + gLon(A.lon) + ' y ' + gLon(B.lon) + '.' + t1);
      falsa(otras, vTxt('Tienen la misma hora'), 'La hora depende de la longitud, y la tienen distinta.' + t1);
      falsa(otras, vTxt('Están a la misma distancia de Greenwich'), 'Para eso tendrían el mismo número de longitud: ' + gLon(A.lon) + ' y ' + gLon(B.lon) + '.' + t1);
    } else {
      bien = vTxt('Están en el mismo meridiano');
      pasos = ['Tienen la misma longitud, ' + gLon(A.lon) + ', y el meridiano lo da la longitud: ' + negritas('están en el mismo meridiano') + '.'];
      var t2 = cola(pasos);
      falsa(otras, vTxt('Están en el mismo paralelo'), 'El paralelo lo da la latitud, y la tienen distinta: ' + gLat(A.lat) + ' y ' + gLat(B.lat) + '.' + t2);
      falsa(otras, vTxt('Están a la misma distancia del ecuador'), 'Para eso tendrían el mismo número de latitud: ' + gLat(A.lat) + ' y ' + gLat(B.lat) + '.' + t2);
      falsa(otras, vTxt('Tienen el mismo clima'), 'Con latitudes tan distintas, el clima cambia mucho de uno a otro.' + t2);
    }
    return armar(enunciado, bien, { otras: otras }, {
      ask: 'Qué tienen en común', pasos: pasos,
      datos: { tipo: 'comun', misma: misma, A: A, B: B, claves: ['comun:' + A.lat + ',' + A.lon + ';' + B.lat + ',' + B.lon] }
    }, nivel);
  }
  var TIPOS_HEMIS = {
    1: [[armaHemis, 0.55], [armaCual, 0.2], [armaComun, 0.25]],
    2: [[armaHemis, 0.25], [armaParalelo, 0.25], [armaZona, 0.25], [armaComun, 0.25]],
    3: [[armaHemis, 0.1], [armaParalelo, 0.3], [armaZona, 0.35], [armaComun, 0.25]]
  };
  function armaHemisferios(nivel) { return sorteo(TIPOS_HEMIS[nivel])(nivel); }

  /* ================= mc-escala: la escala de un mapa ================= */
  // Las distancias van en micrómetros (enteros): así toda la aritmética es exacta. 1 mm = 1000 µm; 1 cm = 10^4;
  // 1 m = 10^6; 1 km = 10^9.
  var POT = { km: 9, m: 6, cm: 4 };
  function medida(um, unidad) { return miles(decimal(um, POT[unidad])) + NB + unidad; }
  function limpia(um, unidad, dec) { return um % Math.pow(10, POT[unidad] - dec) === 0; }
  function valLargo(um, unidad) { return um > 0 && um % 1 === 0 ? { k: 'd:' + um, h: medida(um, unidad) } : null; }
  var CONTEXTOS = ['dos pueblos', 'dos cerros', 'la escuela y el mercado', 'dos presas', 'el puerto y el faro',
    'dos estaciones del tren', 'la plaza y el panteón', 'dos ranchos'];
  var DENS = {
    1: [10000, 20000, 25000, 50000, 100000, 200000, 250000, 500000, 1000000],
    2: [10000, 20000, 25000, 40000, 50000, 75000, 100000, 200000, 250000, 400000, 500000, 1000000, 2000000],
    3: [5000, 10000, 15000, 20000, 25000, 40000, 50000, 75000, 100000, 125000, 150000, 200000, 250000, 400000, 500000,
      1000000, 2000000, 4000000, 5000000]
  };
  // «150 000 cm (1 m/100 cm)(1 km/1000 m) = 1.5 km»: un paréntesis por factor.
  function aKm(um, unidad) {
    var cm = u(miles(decimal(um, 4)), 'cm'), m100 = factor(u(1, 'm'), u(100, 'cm'));
    if (unidad === 'm') return nw(cm + m100 + ' = ' + medida(um, 'm'));
    return nw(cm + m100) + nw(factor(u(1, 'km'), u(1000, 'm')) + ' = ' + medida(um, 'km'));
  }
  // «10 km (1000 m/1 km)(100 cm/1 m) = 1 000 000 cm».
  function aCm(um, unidad) {
    var cm = u(miles(decimal(um, 4)), 'cm'), c100 = factor(u(100, 'cm'), u(1, 'm'));
    if (unidad === 'm') return nw(medida(um, 'm') + c100 + ' = ' + cm);
    return nw(medida(um, 'km') + factor(u(1000, 'm'), u(1, 'km'))) + nw(c100 + ' = ' + cm);
  }
  function unidadDe(um) { return um >= 1e9 ? 'km' : 'm'; }
  function clavesEscala(den, mm) { return ['escala:' + den + ';' + mm]; }
  // La distancia real, con la escala numérica.
  function armaReal(nivel) {
    var den = azar(DENS[nivel]), mm = nivel === 1 ? 10 * rint(1, 12) : 5 * rint(1, nivel === 2 ? 30 : 40);
    var um = mm * 1000 * den, unidad = unidadDe(um);
    if (nivel === 1 && (unidad !== 'km' || !limpia(um, 'km', 1))) return null;
    if (nivel === 2 && !limpia(um, unidad, unidad === 'km' ? 1 : 0)) return null;
    if (!limpia(um, unidad, unidad === 'km' ? 2 : 0)) return null;
    var cm = decimal(mm, 1);
    var enunciado = 'En un mapa a ' + escala(den) + ', ' + azar(CONTEXTOS) + ' están a ' + u(cm, 'cm') + '.';
    var pasos = [cm + ' × ' + miles(den) + ' = ' + u(miles(decimal(um, 4)), 'cm') + '.', aKm(um, unidad) + '.',
      negritas(medida(um, unidad)) + '.'];
    var tail = cola(pasos), otras = [];
    if (unidad === 'km') {
      falsa(otras, valLargo(um * 1000, 'km'), 'Pasaste los cm a m, entre 100, pero faltó pasar los m a km, entre 1000.' + tail);
      falsa(otras, valLargo(um * 100, 'km'), 'Dividiste los cm sólo entre 1000. De cm a km se divide entre 100 y luego entre 1000: un paréntesis por paso.' + tail);
    } else {
      falsa(otras, valLargo(um * 100, 'm'), 'Faltó pasar los cm a m: entre 100.' + tail);
    }
    falsa(otras, valLargo(um * 10, unidad), 'Se te fue un cero: revisa ' + cm + ' × ' + miles(den) + ' y el paso a ' + unidad + '.' + tail);
    falsa(otras, valLargo(um / 10, unidad), 'Se te fue un cero: revisa ' + cm + ' × ' + miles(den) + ' y el paso a ' + unidad + '.' + tail);
    if ((den * 1e5) % mm === 0) falsa(otras, valLargo(den * 1e5 / mm, unidad), 'Dividiste la escala entre los cm. Se multiplica: cada cm del mapa son ' +
      u(miles(den), 'cm') + ' reales.' + tail);
    return armar(enunciado, valLargo(um, unidad), { otras: otras }, {
      ask: 'Cuál es la distancia real', pasos: pasos,
      datos: { tipo: 'real', den: den, mm: mm, um: um, claves: clavesEscala(den, mm) }
    }, nivel);
  }
  // La distancia en el mapa.
  function armaMapa(nivel) {
    var den = azar(DENS[nivel].filter(function (d) { return d >= 20000; })), mm = 5 * rint(2, nivel === 2 ? 30 : 40);
    var um = mm * 1000 * den, unidad = unidadDe(um);
    if (!limpia(um, unidad, unidad === 'km' ? 1 : 0)) return null;
    var mapa = mm * 1000;
    var enunciado = 'Un mapa a ' + escala(den) + '. Entre ' + azar(CONTEXTOS) + ' hay ' + medida(um, unidad) + '.';
    var pasos = [aCm(um, unidad) + '.', miles(decimal(um, 4)) + ' ÷ ' + miles(den) + ' = ' + u(decimal(mm, 1), 'cm') + '.',
      negritas(medida(mapa, 'cm')) + '.'];
    var tail = cola(pasos), otras = [];
    falsa(otras, valLargo(mapa / 100, 'cm'), 'Faltó pasar los metros a centímetros: 1 m = 100 cm.' + tail);
    falsa(otras, valLargo(mapa * 10, 'cm'), 'Se te fue un cero en la división.' + tail);
    falsa(otras, valLargo(mapa / 10, 'cm'), 'Se te fue un cero en la división.' + tail);
    if (um * den <= 1e15) falsa(otras, valLargo(um * den, 'cm'), 'Multiplicaste por la escala. De la realidad al mapa se divide: el mapa es más chico.' + tail);
    return armar(enunciado, valLargo(mapa, 'cm'), { otras: otras }, {
      ask: 'Cuánto mide en el mapa', pasos: pasos,
      datos: { tipo: 'mapa', den: den, mm: mm, um: um, claves: clavesEscala(den, mm) }
    }, nivel);
  }
  // La escala, con la distancia en el mapa y la real.
  function armaEscala(nivel) {
    var den = azar(DENS[nivel]), mm = nivel === 1 ? 10 * rint(1, 2) : 5 * rint(2, 20);
    var um = mm * 1000 * den, unidad = unidadDe(um);
    if (!limpia(um, unidad, unidad === 'km' ? 1 : 0)) return null;
    var cm = decimal(mm, 1), realCm = decimal(um, 4);
    var enunciado = 'En el mapa, ' + azar(CONTEXTOS) + ' están a ' + u(cm, 'cm') + '; en la realidad, a ' + medida(um, unidad) + '.';
    var pasos = [aCm(um, unidad) + '.', miles(realCm) + ' ÷ ' + cm + ' = ' + miles(den) + ': 1 cm del mapa son ' + u(miles(den), 'cm') + '.',
      negritas(escala(den)) + '.'];
    var tail = cola(pasos), otras = [];
    function valEsc(d) { return d >= 1 && d % 1 === 0 ? { k: 'e:' + d, h: escala(d) } : null; }
    if (mm !== 10) falsa(otras, valEsc(um / 1e4), 'Ése es el real de los ' + u(cm, 'cm') + ' juntos. La escala dice cuánto vale 1 cm: divide entre ' + cm + '.' + tail);
    falsa(otras, valEsc(den * 10), 'Se te fue un cero.' + tail);
    falsa(otras, valEsc(den / 10), 'Se te fue un cero.' + tail);
    falsa(otras, valEsc(um * 10 / (mm * 1e6)), 'Lo dejaste en metros. La escala compara cm con cm: falta pasar los metros a centímetros.' + tail);
    return armar(enunciado, valEsc(den), { otras: otras }, {
      ask: 'Cuál es la escala del mapa', pasos: pasos,
      datos: { tipo: 'escala', den: den, mm: mm, um: um, claves: clavesEscala(den, mm) }
    }, nivel);
  }
  // La escala gráfica: cada centímetro vale tanto.
  var BARRAS = [[5e8, 'km'], [1e9, 'km'], [2e9, 'km'], [5e9, 'km'], [1e10, 'km'], [2e10, 'km'], [2.5e10, 'km'], [5e10, 'km'],
    [1e8, 'm'], [2e8, 'm'], [2.5e8, 'm'], [5e8, 'm']];
  function armaBarra(nivel) {
    var b = azar(BARRAS), vale = b[0], unidad = b[1], mm = 5 * rint(2, nivel === 2 ? 20 : 30);
    var um = mm * vale / 10;
    if (!limpia(um, unidad, unidad === 'km' ? 2 : 0)) return null;
    var cm = decimal(mm, 1), V = decimal(vale, POT[unidad]);
    var enunciado = 'En la escala gráfica, cada centímetro son ' + medida(vale, unidad) + '. En el mapa, ' + azar(CONTEXTOS) + ' están a ' + u(cm, 'cm') + '.';
    var pasos = [cm + ' × ' + V + ' = ' + medida(um, unidad) + '.', negritas(medida(um, unidad)) + '.'];
    var tail = cola(pasos), otras = [];
    var unidadUm = Math.pow(10, POT[unidad]);
    // en la unidad de la barra, con dos decimales a lo más: (cm + V) y cm/V, contados en centésimos
    var cent = Math.round((mm / 10 + vale / unidadUm) * 100);
    falsa(otras, valLargo(cent * unidadUm / 100, unidad), 'Sumaste. Cada centímetro vale ' + medida(vale, unidad) + ': se multiplica, ' + cm + ' × ' + V + '.' + tail);
    var div = (mm / 10) / (vale / unidadUm);
    if (Math.abs(div * 100 - Math.round(div * 100)) < 1e-9) falsa(otras, valLargo(Math.round(div * 100) * unidadUm / 100, unidad),
      'Dividiste. Cada centímetro vale ' + medida(vale, unidad) + ': se multiplica, ' + cm + ' × ' + V + '.' + tail);
    falsa(otras, valLargo(um * 10, unidad), 'Se te fue un cero en ' + cm + ' × ' + V + '.' + tail);
    falsa(otras, valLargo(um / 10, unidad), 'Se te fue un cero en ' + cm + ' × ' + V + '.' + tail);
    return armar(enunciado, valLargo(um, unidad), { otras: otras }, {
      ask: 'Qué distancia hay en la realidad', pasos: pasos,
      datos: { tipo: 'barra', vale: vale, unidad: unidad, mm: mm, um: um, den: vale / 1e4, claves: clavesEscala(vale / 1e4, mm) }
    }, nivel);
  }
  // Cuál de cuatro escalas: la grande es la de denominador chico, con más detalle; la pequeña abarca más territorio.
  var COMPARA = [
    { id: 'detalle', ask: 'Cuál enseña más detalle', chico: true },
    { id: 'territorio', ask: 'Cuál abarca más territorio', chico: false },
    { id: 'grande', ask: 'Cuál es la escala más grande', chico: true },
    { id: 'pequena', ask: 'Cuál es la escala más pequeña', chico: false }
  ];
  var DENS_COMPARA = [5000, 10000, 20000, 50000, 100000, 250000, 500000, 1000000, 4000000, 10000000];
  function unCm(den) { return medida(den * 1e4, den >= 100000 ? 'km' : 'm'); }
  function armaCompara(nivel) {
    var q = azar(COMPARA), ds = barajar(DENS_COMPARA).slice(0, 4).sort(function (a, b) { return a - b; });
    var bien = q.chico ? ds[0] : ds[3], otro = q.chico ? ds[3] : ds[0];
    var regla = {
      detalle: 'Más detalle tiene la de número de abajo más chico: ' + escala(bien) + ', donde 1 cm son ' + unCm(bien) + '.',
      territorio: 'Más territorio abarca la de número de abajo más grande: ' + escala(bien) + ', donde 1 cm son ' + unCm(bien) + '.',
      grande: 'La escala más grande es la de número de abajo más chico: ' + escala(bien) + '.',
      pequena: 'La escala más pequeña es la de número de abajo más grande: ' + escala(bien) + '.'
    }[q.id];
    var pasos = [regla, negritas(escala(bien)) + '.'];
    var tail = cola(pasos), fijas = [], otras = [];
    falsa(fijas, { k: 'e:' + otro, h: escala(otro) }, (q.chico
      ? 'Ésa tiene el número de abajo más grande: es la escala más pequeña, con menos detalle.'
      : 'Ésa tiene el número de abajo más chico: es la escala más grande, con más detalle y menos territorio.') + tail);
    ds.forEach(function (d) {
      if (d === bien || d === otro) return;
      falsa(otras, { k: 'e:' + d, h: escala(d) }, 'En ' + escala(d) + ', 1 cm son ' + unCm(d) + '; en ' + escala(bien) + ', ' + unCm(bien) + '.' + tail);
    });
    return armar('Cuatro mapas del mismo tamaño, cada uno con su escala.', { k: 'e:' + bien, h: escala(bien) }, { fijas: fijas, otras: otras }, {
      ask: q.ask, pasos: pasos,
      datos: { tipo: 'compara', pide: q.id, dens: ds, den: bien, claves: ['compara:' + ds.join(',') + ':' + q.id] }
    }, nivel);
  }
  var TIPOS_ESCALA = {
    1: [[armaReal, 0.5], [armaEscala, 0.25], [armaCompara, 0.25]],
    2: [[armaReal, 0.3], [armaMapa, 0.2], [armaEscala, 0.2], [armaBarra, 0.15], [armaCompara, 0.15]],
    3: [[armaReal, 0.3], [armaMapa, 0.25], [armaEscala, 0.2], [armaBarra, 0.15], [armaCompara, 0.1]]
  };
  function armaEscalaMapa(nivel) { return sorteo(TIPOS_ESCALA[nivel])(nivel); }

  /* ================= mc-ideas: de concepto ================= */
  var COMPONENTES = {
    natural: { h: 'Al natural', def: 'El natural es lo que no hizo la sociedad: el relieve, el clima, el agua y los seres vivos.',
      enun: 'El relieve, los ríos, el clima y la vegetación.', por: 'Nada de eso lo hizo la sociedad: componente ' },
    economico: { h: 'Al económico', def: 'El económico es lo que la sociedad produce, vende y transporta.',
      enun: 'La agricultura, las fábricas, el comercio y las carreteras.', por: 'Es lo que se produce, se vende y se transporta: componente ' },
    social: { h: 'Al social', def: 'El social es la población: cuánta es, dónde vive, cómo se educa y se cuida.',
      enun: 'Cuánta gente vive en un lugar, sus escuelas y sus hospitales.', por: 'Es la población y cómo vive: componente ' },
    cultural: { h: 'Al cultural', def: 'El cultural son las tradiciones, las creencias, las fiestas y el arte.',
      enun: 'Las tradiciones, las fiestas, la religión y las lenguas.', por: 'Es lo que la gente cree, celebra y comparte: componente ' },
    politico: { h: 'Al político', def: 'El político es el gobierno, las leyes y los límites del territorio.',
      enun: 'El gobierno, las leyes y las fronteras entre países.', por: 'Es cómo se gobierna y se reparte el territorio: componente ' }
  };
  var NOMBRE_COMPONENTE = { natural: 'natural', economico: 'económico', social: 'social', cultural: 'cultural', politico: 'político' };
  var CATEGORIAS = {
    lugar: { h: 'Lugar', def: 'El lugar es el ámbito local donde convives con lo que te rodea.',
      enun: 'El espacio cercano donde convives todos los días, como tu colonia.' },
    medio: { h: 'Medio', def: 'El medio es el resultado de la relación entre la naturaleza y la sociedad.',
      enun: 'Lo que resulta de la relación entre la naturaleza y la sociedad.' },
    paisaje: { h: 'Paisaje', def: 'El paisaje es la imagen que distingue e identifica un espacio.',
      enun: 'La imagen que distingue a un espacio y lo hace reconocible.' },
    region: { h: 'Región', def: 'La región es un espacio homogéneo, con identidad y rasgos propios.',
      enun: 'Un espacio homogéneo, con identidad y rasgos que comparte.' },
    territorio: { h: 'Territorio', def: 'El territorio es un espacio delimitado política y administrativamente.',
      enun: 'Un espacio delimitado por la política y la administración, como un municipio.' }
  };
  var NINGUNA = ['Una que no deforme nada', 'Toda proyección deforma algo: una esfera no se aplana sin estirarse.'];
  var ELEMENTOS = {
    escala: ['La escala', 'La escala dice cuántas veces se achicó la realidad.'],
    orientacion: ['La orientación', 'La orientación, con la rosa de los vientos, marca el norte.'],
    simbologia: ['La simbología', 'La simbología explica qué quiere decir cada símbolo y cada color.'],
    proyeccion: ['La proyección', 'La proyección es cómo se aplanó la Tierra para dibujarla.']
  };
  function elemento(id, enun, por) {
    return function () {
      return {
        ask: 'Qué elemento del mapa es', enun: enun, bien: vTxt(ELEMENTOS[id][0]), por: por,
        mal: Object.keys(ELEMENTOS).filter(function (k) { return k !== id; }).map(function (k) { return [vTxt(ELEMENTOS[k][0]), ELEMENTOS[k][1]]; }),
        claves: ['texto:elemento:' + id]
      };
    };
  }
  function txt(lista) { return lista.map(function (m) { return [vTxt(m[0]), m[1]]; }); }
  var IDEAS = [
    { id: 'mixta', nivel: 1, arma: function () {
      return {
        ask: 'Por qué es una ciencia mixta', enun: 'La Geografía estudia el clima y el relieve, y también la población y la economía.',
        bien: vTxt('Junta ciencias naturales y sociales'),
        por: 'Usa lo que saben las ciencias naturales (el relieve, el clima) y las sociales (la población, la economía): ' + negritas('es mixta') + '.',
        mal: txt([['Sólo estudia la naturaleza', 'También estudia a la sociedad: la población, la economía y el gobierno.'],
          ['Sólo estudia a la sociedad', 'También estudia la naturaleza: el relieve, el clima y el agua.'],
          ['Mezcla la Historia y las Matemáticas', 'Usa fechas y números, pero lo mixto es juntar lo natural con lo social.']])
      };
    } },
    { id: 'objeto', nivel: 1, arma: function () {
      return {
        ask: 'Qué estudia la Geografía', enun: 'Su objeto de estudio, en pocas palabras.',
        bien: vTxt('La relación sociedad–naturaleza'),
        por: 'Estudia cómo se relacionan ' + negritas('la sociedad y la naturaleza') + ' y cómo se organiza el espacio.',
        mal: txt([['Sólo los mapas y las capitales', 'Los mapas son su herramienta; lo que estudia es la relación entre la sociedad y la naturaleza.'],
          ['Lo que pasó en cada país', 'Eso lo estudia la Historia.'],
          ['Las rocas y los minerales', 'Eso lo estudia la Geología.']])
      };
    } },
    { id: 'espacio', nivel: 1, arma: function () {
      return {
        ask: 'Qué es el espacio geográfico', enun: 'Lo que estudia la Geografía, con sus cinco componentes.',
        bien: vTxt('Donde se juntan naturaleza y sociedad'),
        por: 'El espacio geográfico es ' + negritas('donde se juntan la naturaleza y la sociedad') + '.',
        mal: txt([['Sólo el relieve y el clima', 'Eso es nada más lo natural; también cuenta lo que hace la sociedad.'],
          ['El espacio exterior', 'Ése lo estudia la Astronomía.'],
          ['Sólo las ciudades', 'También el campo, el mar y los bosques: todo donde se juntan naturaleza y sociedad.']])
      };
    } },
    { id: 'rio', nivel: 1, arma: function () {
      return {
        ask: 'Qué relación muestra', enun: 'Una ciudad entuba un río y le cambia el cauce para hacer avenidas.',
        bien: vTxt('La sociedad transforma la naturaleza'),
        por: 'La gente cambió el río: ' + negritas('la sociedad transforma la naturaleza') + '.',
        mal: txt([['La naturaleza cambia a la sociedad', 'Es al revés: aquí la ciudad cambió el río.'],
          ['Un cambio sólo natural', 'El río no se movió solo: lo cambió la ciudad.'],
          ['Que no se relacionan', 'Sí se relacionan: la ciudad le cambió el cauce al río.']])
      };
    } },
    { id: 'humboldt', nivel: 1, arma: function () {
      return {
        ask: 'Qué relación muestra', enun: 'Frente a Perú corre una corriente marina fría con muchos peces, y ahí se pesca muchísimo.',
        bien: vTxt('La naturaleza influye en la sociedad'),
        por: 'La corriente de Humboldt trae los peces, y por eso Perú pesca tanto: ' + negritas('la naturaleza influye en la sociedad') + '.',
        mal: txt([['La sociedad transforma el mar', 'Es al revés: la corriente marca lo que hace la gente.'],
          ['Un hecho sólo natural', 'La pesca es una actividad de la sociedad: hay relación entre las dos.'],
          ['Que no se relacionan', 'Sí se relacionan: por la corriente, Perú es de los países que más pescan.']])
      };
    } },
    { id: 'componente', nivel: 1, arma: function () {
      var id = azar(Object.keys(COMPONENTES)), c = COMPONENTES[id];
      var otros = barajar(Object.keys(COMPONENTES).filter(function (k) { return k !== id; })).slice(0, 3);
      return {
        ask: 'A qué componente pertenecen', enun: c.enun, bien: vTxt(c.h),
        por: c.por + negritas(NOMBRE_COMPONENTE[id]) + '.',
        mal: otros.map(function (k) {
          var err = id === 'cultural' && k === 'social'
            ? 'Lo cultural también es parte de lo social, pero aquí «cultural» está entre las opciones: es la más precisa.'
            : COMPONENTES[k].def;
          return [vTxt(COMPONENTES[k].h), err];
        }),
        claves: ['texto:componente:' + id]
      };
    } },
    { id: 'cuidado', nivel: 1, arma: function () {
      return {
        ask: 'A qué componente pertenecen', enun: 'El arte, la religión y la recreación, si «cultural» no está entre las opciones.',
        bien: vTxt('Al social'),
        por: 'Lo cultural es parte de lo social: si «cultural» no está, se escoge ' + negritas('el social') + '.',
        mal: ['natural', 'economico', 'politico'].map(function (k) { return [vTxt(COMPONENTES[k].h), COMPONENTES[k].def]; })
      };
    } },
    { id: 'fisico', nivel: 1, arma: function () {
      return {
        ask: 'Qué otro nombre tiene', enun: 'El componente natural del espacio geográfico.',
        bien: vTxt('Físico'), por: 'Al componente natural también se le dice ' + negritas('físico') + ': el relieve, el clima y el agua.',
        mal: txt([['Social', COMPONENTES.social.def], ['Cultural', COMPONENTES.cultural.def], ['Económico', COMPONENTES.economico.def]])
      };
    } },
    { id: 'categoria', nivel: 1, arma: function () {
      var id = azar(Object.keys(CATEGORIAS)), c = CATEGORIAS[id];
      var otros = barajar(Object.keys(CATEGORIAS).filter(function (k) { return k !== id; })).slice(0, 3);
      return {
        ask: 'Qué categoría de análisis es', enun: c.enun, bien: vTxt(c.h),
        por: c.def.replace(c.h.toLowerCase(), negritas(c.h.toLowerCase())),
        mal: otros.map(function (k) { return [vTxt(CATEGORIAS[k].h), CATEGORIAS[k].def]; }),
        claves: ['texto:categoria:' + id]
      };
    } },
    { id: 'ecuador', nivel: 1, arma: function () {
      return {
        ask: 'Qué línea imaginaria es', enun: 'Parte la Tierra en el hemisferio norte y el sur.',
        bien: vTxt('El ecuador'), por: negritas('El ecuador') + ', a 0° de latitud, parte la Tierra en norte y sur.',
        mal: txt([['El meridiano de Greenwich', 'Greenwich la parte en este y oeste.'],
          ['El trópico de Cáncer', 'El trópico de Cáncer está a 23°' + NB + '26′ al norte del ecuador.'],
          ['El círculo polar ártico', 'El círculo polar ártico está a 66°' + NB + '34′ al norte del ecuador.']])
      };
    } },
    { id: 'greenwich', nivel: 1, arma: function () {
      return {
        ask: 'Desde dónde se mide la longitud', enun: 'La que dice qué tan al este o al oeste está un lugar.',
        bien: vTxt('Desde el meridiano de Greenwich'),
        por: 'La longitud se mide ' + negritas('desde el meridiano de Greenwich') + ', 0°, hasta 180° al este o al oeste.',
        mal: txt([['Desde el ecuador', 'Desde el ecuador se mide la latitud.'],
          ['Desde el Polo Norte', 'Los polos están a 90° de latitud; la longitud parte de Greenwich.'],
          ['Desde el trópico de Cáncer', 'El trópico es un paralelo: sirve para la latitud.']])
      };
    } },
    { id: 'latitud90', nivel: 1, arma: function () {
      return {
        ask: 'Hasta cuántos grados llega', enun: 'La latitud, al norte o al sur del ecuador.',
        bien: vTxt('90°, en los polos'), por: 'La latitud va de 0° en el ecuador a ' + negritas('90° en los polos') + '.',
        mal: txt([['180°', 'Ése es el tope de la longitud.'], ['360°', 'Eso es una vuelta entera; la latitud va del ecuador a un polo.'],
          ['66°' + NB + '34′', 'Ahí están los círculos polares; los polos están en 90°.']])
      };
    } },
    { id: 'longitud180', nivel: 1, arma: function () {
      return {
        ask: 'Hasta cuántos grados llega', enun: 'La longitud, al este o al oeste de Greenwich.',
        bien: vTxt('180°, del otro lado del mundo'), por: 'La longitud va de 0° en Greenwich a ' + negritas('180°') + ', al este o al oeste.',
        mal: txt([['90°', 'Ése es el tope de la latitud.'], ['360°', 'Eso es una vuelta entera; al este y al oeste se llega a 180°.'],
          ['23°' + NB + '26′', 'Ahí están los trópicos.']])
      };
    } },
    { id: 'mismaLatitud', nivel: 1, arma: function () {
      return {
        ask: 'Qué tienen en común', enun: 'Dos ciudades con la misma latitud.',
        bien: vTxt('La misma distancia al ecuador'),
        por: 'Con la misma latitud están en el mismo paralelo: ' + negritas('a la misma distancia del ecuador') + '.',
        mal: txt([['La misma hora', 'La hora depende de la longitud.'], ['El mismo meridiano', 'El meridiano lo da la longitud.'],
          ['La misma distancia a Greenwich', 'Eso lo da la longitud.']])
      };
    } },
    { id: 'tropicos', nivel: 2, arma: function () {
      return {
        ask: 'En qué latitud están', enun: 'Los trópicos de Cáncer y de Capricornio.',
        bien: vTxt('23°' + NB + '26′, al norte y al sur'), por: 'Los trópicos están en ' + negritas('23°' + NB + '26′') + ': Cáncer al norte y Capricornio al sur.',
        mal: txt([['66°' + NB + '34′, al norte y al sur', 'Ahí están los círculos polares.'], ['0°', 'Ése es el ecuador.'],
          ['45°, al norte y al sur', 'Ésa es la mitad entre el ecuador y los polos.']])
      };
    } },
    { id: 'polares', nivel: 2, arma: function () {
      return {
        ask: 'En qué latitud están', enun: 'Los círculos polares ártico y antártico.',
        bien: vTxt('66°' + NB + '34′, al norte y al sur'), por: 'Los círculos polares están en ' + negritas('66°' + NB + '34′') + ': el ártico al norte y el antártico al sur.',
        mal: txt([['23°' + NB + '26′, al norte y al sur', 'Ahí están los trópicos.'], ['90°, al norte y al sur', 'Ahí están los polos.'],
          ['45°, al norte y al sur', 'Ésa es la mitad entre el ecuador y los polos.']])
      };
    } },
    { id: 'meridianos', nivel: 2, arma: function () {
      return {
        ask: 'Qué son los meridianos', enun: 'Unas líneas imaginarias de la Tierra.',
        bien: vTxt('Medios círculos de polo a polo'), por: 'Los meridianos son ' + negritas('medios círculos de un polo al otro') + '; el de Greenwich es el de 0°.',
        mal: txt([['Círculos paralelos al ecuador', 'Ésos son los paralelos.'],
          ['Las fronteras entre países', 'Las fronteras son límites políticos, no líneas imaginarias.'],
          ['Los trópicos y los círculos polares', 'Ésos son paralelos con nombre.']])
      };
    } },
    { id: 'proyMundo', nivel: 1, arma: function () {
      return {
        ask: 'Qué proyección se usa más', enun: 'Para un mapa del mundo entero.',
        bien: vTxt('La cilíndrica'), por: 'Para el mundo entero, ' + negritas('la cilíndrica') + ', como la de Mercator.',
        mal: txt([['La cónica', 'La cónica sirve para una franja de latitudes medias, como México.'],
          ['La azimutal', 'La azimutal sirve para las regiones polares.'], NINGUNA])
      };
    } },
    { id: 'proyMexico', nivel: 1, arma: function () {
      return {
        ask: 'Qué proyección se usa', enun: 'Para el mapa de México del INEGI.',
        bien: vTxt('La cónica'), por: 'El INEGI usa ' + negritas('la cónica conforme de Lambert') + ': deforma poco una franja como la de México.',
        mal: txt([['La azimutal polar', 'Sirve para los polos; México está en latitudes medias.'],
          ['La cilíndrica de Mercator', 'Sirve para el mundo y agranda lo del norte; para México deforma menos la cónica.'], NINGUNA])
      };
    } },
    { id: 'proyPolos', nivel: 1, arma: function () {
      return {
        ask: 'Qué proyección se usa', enun: 'Para un mapa de la Antártida o del océano Ártico.',
        bien: vTxt('La azimutal'), por: 'Para los polos, ' + negritas('la azimutal') + ': un plano que toca la Tierra en el polo.',
        mal: txt([['La cilíndrica', 'Cerca de los polos agranda muchísimo.'], ['La cónica', 'La cónica sirve para latitudes medias.'], NINGUNA])
      };
    } },
    { id: 'mercator', nivel: 2, arma: function () {
      return {
        ask: 'Qué deforma Mercator', enun: 'La proyección cilíndrica más conocida.',
        bien: vTxt('Agranda lo que está cerca de los polos'),
        por: 'Mercator conserva las formas, pero ' + negritas('agranda lo que está cerca de los polos') + '.',
        mal: txt([['Achica lo que está cerca de los polos', 'Al revés: por eso Groenlandia se ve enorme.'],
          ['Agranda lo que está cerca del ecuador', 'Cerca del ecuador casi no deforma.'],
          ['Cambia la forma de los continentes', 'Mercator conserva las formas; lo que agranda es el tamaño cerca de los polos.']])
      };
    } },
    { id: 'groenlandia', nivel: 2, arma: function () {
      return {
        ask: 'Cuántas veces es más grande África', enun: 'Que Groenlandia. En Mercator se ven casi del mismo tamaño.',
        bien: vTxt('Unas 14 veces'),
        por: 'África tiene unos 30 millones de km² y Groenlandia, unos 2.2: ' + negritas('unas 14 veces') + '.',
        mal: txt([['Son del mismo tamaño', 'Así se ven en Mercator, que agranda Groenlandia.'],
          ['Unas 2 veces', 'Mucho más: África tiene unos 30 millones de km² y Groenlandia, unos 2.2.'],
          ['Groenlandia es más grande', 'Es al revés: Mercator agranda Groenlandia, que está cerca del polo.']])
      };
    } },
    { id: 'simbologia', nivel: 1, arma: elemento('simbologia', 'El cuadro que explica qué quiere decir cada símbolo y cada color.',
      negritas('La simbología') + ' (o leyenda) explica los símbolos y los colores.') },
    { id: 'orientacion', nivel: 1, arma: elemento('orientacion', 'La rosa de los vientos o la flecha que marca el norte.',
      negritas('La orientación') + ' dice hacia dónde queda el norte.') },
    { id: 'elementos', nivel: 2, arma: function () {
      return {
        ask: 'Qué lleva un mapa para leerse', enun: 'Lo que hace que un dibujo de la Tierra sea un mapa.',
        bien: vTxt('Escala, proyección, simbología, orientación'),
        por: 'Un mapa lleva ' + negritas('escala, proyección, simbología y orientación') + ' para poder leerse.',
        mal: txt([['Sólo colores y nombres', 'Sin escala ni simbología no se puede interpretar.'],
          ['Fotos tomadas desde satélites', 'Eso es una imagen de satélite, no un mapa.'],
          ['Relieve en tres dimensiones', 'Eso es una maqueta o un globo terráqueo.']])
      };
    } },
    { id: 'mapa', nivel: 2, arma: function () {
      return {
        ask: 'Qué es un mapa', enun: 'Lo que usas para ubicar un lugar, en papel o en pantalla.',
        bien: vTxt('Una representación plana y a escala'),
        por: 'Un mapa es ' + negritas('una representación plana de la Tierra, a escala') + ', con proyección, simbología y orientación.',
        mal: txt([['Una foto desde el espacio', 'Ésa es una imagen de satélite.'], ['Un modelo esférico de la Tierra', 'Ése es el globo terráqueo.'],
          ['Un dibujo sin escala', 'Un croquis no lleva escala; un mapa sí.']])
      };
    } },
    { id: 'croquis', nivel: 1, arma: function () {
      return {
        ask: 'Qué es', enun: 'El dibujo en una servilleta con el que alguien te explica cómo llegar.',
        bien: vTxt('Un croquis'), por: negritas('Un croquis') + ' es un dibujo sencillo, con lo más importante y sin escala.',
        mal: txt([['Un mapa', 'Un mapa lleva escala y coordenadas; el dibujo de la servilleta, no.'], ['Una proyección', 'Una proyección es la manera de aplanar la Tierra.'],
          ['Una imagen de satélite', 'Ésa es una foto tomada desde el espacio.']])
      };
    } },
    { id: 'curvas', nivel: 2, arma: function () {
      return {
        ask: 'Qué une cada una', enun: 'Las curvas de nivel que rodean un volcán en el mapa.',
        bien: vTxt('Puntos con la misma altitud'), por: 'Cada curva de nivel une los puntos que están ' + negritas('a la misma altitud') + '.',
        mal: txt([['Puntos con la misma latitud', 'Ésos los une un paralelo.'], ['Puntos con la misma longitud', 'Ésos los une un meridiano.'],
          ['Lugares con el mismo clima', 'Una curva de nivel habla de la altura, no del clima.']])
      };
    } },
    { id: 'gps', nivel: 1, arma: function () {
      return {
        ask: 'Cómo te ubica el GPS', enun: 'El GPS de un celular da tu posición exacta.',
        bien: vTxt('Con señales de varios satélites'), por: 'El GPS calcula tu posición ' + negritas('con las señales de varios satélites') + '.',
        mal: txt([['Con la brújula del celular', 'La brújula sólo marca el norte.'],
          ['Midiendo la altura del Sol', 'Así se calculaba la latitud en los barcos; el GPS usa satélites.'],
          ['Con un mapa guardado', 'Un mapa no sabe dónde estás.']])
      };
    } },
    { id: 'sig', nivel: 2, arma: function () {
      return {
        ask: 'Qué es un SIG', enun: 'Un sistema de información geográfica.',
        bien: vTxt('Mapas por capas en la computadora'),
        por: 'Un SIG junta en la computadora ' + negritas('mapas por capas') + ' (calles, ríos, población) para analizarlos.',
        mal: txt([['Un satélite que toma fotos', 'Eso da imágenes de satélite.'], ['Un aparato que da tu ubicación', 'Ése es el GPS.'],
          ['Un tipo de proyección', 'Las proyecciones son la cilíndrica, la cónica y la azimutal.']])
      };
    } },
    { id: 'satelite', nivel: 2, arma: function () {
      return {
        ask: 'Para qué sirve', enun: 'Una imagen de satélite: la Tierra fotografiada desde el espacio.',
        bien: vTxt('Ver cómo cambia un lugar'),
        por: 'Con imágenes de satélite se ve ' + negritas('cómo cambia un lugar') + ': un incendio, una ciudad que crece.',
        mal: txt([['Saber tu ubicación exacta', 'Eso lo hace el GPS.'], ['Juntar mapas por capas', 'Eso lo hace un SIG.'],
          ['Aplanar la Tierra en un mapa', 'Eso lo hace una proyección; la imagen es una foto.']])
      };
    } }
  ];
  function armaIdeas(nivel) {
    var lista = IDEAS.filter(function (c) { return c.nivel <= nivel; });
    var c = azar(lista), q = c.arma();
    if (!q) return null;
    var pasos = [q.por], tail = cola(pasos);
    var otras = q.mal.map(function (m) { return { val: m[0], err: m[1] + tail }; });
    return armar(q.enun, q.bien, { otras: otras }, {
      ask: q.ask, pasos: pasos,
      datos: { tipo: 'concepto', id: c.id, claves: q.claves || ['texto:' + c.id] }
    }, nivel);
  }

  M.GENERADORES['mc-mover'] = sinRepetir(armaMover);
  M.GENERADORES['mc-ciudad'] = sinRepetir(armaCiudad);
  M.GENERADORES['mc-hemisferios'] = sinRepetir(armaHemisferios);
  M.GENERADORES['mc-escala'] = sinRepetir(armaEscalaMapa);
  M.GENERADORES['mc-ideas'] = sinRepetir(armaIdeas);
})();
