/*
 * ejercicios-division-segmento.js — generadores de la semana 35 (Matemáticas): la división de un segmento. El punto
 * que divide un segmento en una razón dada, la razón o un extremo al revés, y los puntos que lo parten en partes
 * iguales, para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cuatro
 * generadores, con tres niveles cada uno. La notación es la de la lección: los extremos A(x₁, y₁) y B(x₂, y₂), el
 * punto P(x, y), la razón r = AP/PB, del primer extremo hacia el segundo, y la fórmula
 * x = (x₁ + r·x₂)/(1 + r), y = (y₁ + r·y₂)/(1 + r); con una razón «m a n», r = m/n y x = (n·x₁ + m·x₂)/(m + n).
 * Todo sale sin calculadora: coordenadas enteras chicas (de −8 a 8 en el nivel 1, de −10 a 10 en el 2 y de −12 a 12
 * en el 3) y razones con números de un dígito; los resultados son enteros (niveles 1 y 2) o fracciones sencillas, de
 * denominador 2, 3, 4 o 5 (nivel 3). Toda la aritmética es exacta: cada número es una fracción n/d simplificada. Las
 * opciones falsas también se hacen de cabeza: ninguna lleva un denominador mayor que 5 ni un número grande.
 *
 *   ds-razon   el punto, con los extremos y la razón: como número (r = 2, r = 1/3) o como «m a n» (2 a 3). Nivel 1:
 *              r = 2, 3, 1/2 o 1/3; nivel 2: también 4, 1/4, 2/3, 3/2, 3/4, 4/3 y «m a n»; nivel 3: también 5,
 *              1/5, 2/5, 5/2, 3/5 y 5/3, con resultados enteros o fracciones sencillas. Los errores: la r en el
 *              extremo equivocado (sale el punto de la razón volteada; con «m a n», cruzar m y n), tomar r como
 *              AP/AB (un pedazo entre el todo), dividir entre 2 en lugar de 1 + r, quedarse con el punto medio,
 *              perder un signo, dividir entre r y, con «m a n», olvidar multiplicar la coordenada de A por n.
 *   ds-reves   al revés: la razón con los tres puntos, r = (x − x₁)/(x₂ − x) (o con las y, si el segmento es
 *              vertical), o el extremo que falta con el punto y la razón (B, y desde el nivel 2 también A). Los
 *              errores de la razón: la razón volteada (PB/AP), AP/AB, PB/AB, restar al revés abajo, restar un
 *              negativo como si fuera positivo, mezclar las x con las y y, en un segmento vertical u horizontal,
 *              rendirse con 0/0. Los del extremo: despejarlo como si P fuera el punto medio, no multiplicar por
 *              1 + r, pasar sumando lo que va restando, poner la r con el extremo equivocado y voltear la razón.
 *   ds-partes  los puntos que parten un segmento en tres o en cuatro partes iguales: uno de ellos (el más cercano a
 *              A, el más cercano a B o, en cuatro, el de en medio), los dos de los tercios o, en el nivel 3, los tres
 *              de los cuartos. Nivel 1: tercios, uno por vez; nivel 2: también los dos y los cuartos; nivel 3:
 *              también los tres y pedazos que avanzan una fracción. Los errores: usar r = 1/3 y 2/3 (o 1/4, 1/2 y
 *              3/4), las fracciones del camino, en lugar de 1/2 y 2 (o 1/3, 1 y 3); dar otro de los puntos; dar
 *              sólo lo que avanzan los pedazos; repartir las coordenadas de B; restar los pedazos; el punto medio.
 *   ds-ideas   de concepto, con pocas versiones (no cuenta para el mínimo de variedad): la razón del punto medio,
 *              qué quiere decir r = 2, 3 o 4, hacia dónde crece la razón, qué pasa al cambiar el orden de los
 *              extremos, qué va abajo en la fórmula, las razones de los tercios y de los cuartos, qué fracción del
 *              segmento es el primer pedazo, dónde va el apoyo de un sube y baja (y, en el nivel 3, a cuántos
 *              metros) y el baricentro (el puente con Las rectas notables del triángulo).
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una correcta,
 * y cada falsa es un error real con su explicación; ninguna falsa vale lo mismo que la correcta. Cada val trae { k, h }:
 * la clave para comparar y lo que se ve. meta.datos guarda los números del ejercicio (para comprobarlo aparte) y sus
 * claves. Ninguno repite un ejemplo de la lección (EN_LA_LECCION) ni un ejercicio de la tarea (EN_LA_TAREA). En el
 * nivel 2, el del reto, cada pregunta cabe en el reto: la pregunta y el enunciado juntos, hasta 120 caracteres; cada
 * opción, hasta 45; y los pasos, el «porque», hasta 170 (contadas las fracciones en línea, con sus paréntesis).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NB = '\u00a0';       // espacio duro: «x = 3», «(3, −1)» y «20 kg» no se parten
  var IGUAL = NB + '=' + NB;
  var TEMA = 'La división de un segmento';

  /* ---------- Fracciones exactas: { n, d }, con d > 0 y simplificadas ---------- */
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function Q(n, d) {
    if (d === undefined) d = 1;
    if (d === 0) throw new Error('división entre 0');
    if (d < 0) { n = -n; d = -d; }
    if (n === 0) return { n: 0, d: 1 };
    var g = mcd(n, d);
    return { n: n / g, d: d / g };
  }
  function claveQ(a) { return a.d === 1 ? String(a.n) : a.n + '/' + a.d; }

  /* ---------- Azar ---------- */
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function azar(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  function coin(p) { return Math.random() < (p === undefined ? 0.5 : p); }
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
  // Un número negativo, entre paréntesis: «(−3)».
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  // Una fracción apilada. ds-p marca lo que en línea va entre paréntesis (el «porque» del reto en la tele).
  function fr(n, d, pn, pd) {
    return '<span class="fr"><span class="fr__n' + (pn ? ' ds-p' : '') + '">' + n + '</span>' +
      '<span class="fr__d' + (pd ? ' ds-p' : '') + '">' + d + '</span></span>';
  }
  // Un número como se escribe en el pizarrón: «−3», o la fracción apilada con el menos adelante.
  function rac(q) { return q.d === 1 ? num(q.n) : (q.n < 0 ? MIN : '') + fr(Math.abs(q.n), q.d); }
  // Una fracción escrita en el renglón, para las explicaciones: «2/3».
  function enLinea(m, n) { return n === 1 ? String(m) : m + '/' + n; }
  // Un punto: nunca se parte entre sus dos coordenadas (ds-pt no se parte: el CSS de la lección).
  function pto(x, y) { return '<span class="ds-pt">(' + rac(x) + ',' + NB + rac(y) + ')</span>'; }
  function ptoE(letra, P) { return '<span class="ds-pt">' + letra + '(' + num(P.x) + ',' + NB + num(P.y) + ')</span>'; }
  function sub(c, i) { return c + '<sub>' + i + '</sub>'; }
  var X1 = sub('x', 1), X2 = sub('x', 2);
  function negritas(s) { return '<b>' + s + '</b>'; }
  // «+3», «−2», «+⅔»: cuánto cambia una coordenada.
  function cambio(q) { return (q.n < 0 ? MIN : '+') + rac(Q(Math.abs(q.n), q.d)); }
  // «5 + 3», «7 − ⅔»; si no cambia, sólo «5».
  function mas(a, q) { return q.n === 0 ? num(a) : num(a) + (q.n < 0 ? ' ' + MIN + ' ' : ' + ') + rac(Q(Math.abs(q.n), q.d)); }
  // «c · v», o sólo v si c = 1 (con paréntesis si es negativo y no va primero).
  function termino(c, v, primero) { return c === 1 ? (primero ? num(v) : par(v)) : c + ' · ' + par(v); }
  // «5 − (−1)»: la resta como se escribe al sustituir.
  function difH(a2, a1) { return num(a2) + ' ' + MIN + ' ' + par(a1); }

  /* ---------- Lo que no se parte ----------
     pega(), como en Los fenómenos de las ondas: en el celular, un «=» no empieza renglón («x = 3», «r = 2»); los
     puntos ya van en ds-pt. Además, Chrome parte el renglón justo antes de una fracción apilada (es una caja en línea)
     aunque la una un espacio duro: el «=» se quedaba solo en la orilla. Cada fracción va en una pieza que no se parte
     (ds-junto, como .alf-junto de El álgebra de funciones) con el «=» de antes, el signo que la sigue y, si sigue
     otro «=», lo que viene después. */
  function pega(h) { return String(h).replace(/ = /g, IGUAL).replace(/(\d) (kg|m)(?=[\s.,;:)]|$)/g, '$1' + NB + '$2'); }
  function cierra(s, j) {
    var nivel = 0, re = /<span\b|<\/span>/g, m;
    re.lastIndex = j;
    while ((m = re.exec(s))) {
      nivel += m[0] === '</span>' ? -1 : 1;
      if (nivel === 0) return m.index + 7;
    }
    return s.length;
  }
  function junta(s) {
    if (s.indexOf('class="fr"') < 0) return s;
    var out = '', i = 0, re = /<span class="(fr|ds-pt|ds-junto)"/g, m;
    while ((m = re.exec(s))) {
      var k = m.index, fin = cierra(s, k);
      if (m[1] !== 'fr') { re.lastIndex = fin; continue; }      // un punto o una pieza: por dentro ya no se parte
      var ini = k;
      if (s.slice(ini - MIN.length, ini) === MIN) ini -= MIN.length;
      if (s.slice(ini - IGUAL.length, ini) === IGUAL) ini -= IGUAL.length;
      if (ini < i) ini = i;
      for (;;) {
        while (fin < s.length && '.,:;)'.indexOf(s.charAt(fin)) >= 0) fin++;
        if (s.slice(fin, fin + IGUAL.length) !== IGUAL) break;
        var j = fin + IGUAL.length, j2 = s.slice(j, j + MIN.length) === MIN ? j + MIN.length : j;
        if (s.indexOf('<span class="fr"', j2) === j2 || s.indexOf('<span class="ds-pt"', j) === j) {
          fin = cierra(s, s.indexOf('<span', j));
          continue;
        }
        var e = j;
        while (e < s.length && s.charAt(e) !== ' ' && s.charAt(e) !== '<') e++;
        if (e === j) break;
        fin = e;
      }
      out += s.slice(i, ini) + '<span class="ds-junto">' + s.slice(ini, fin) + '</span>';
      i = fin;
      re.lastIndex = fin;
    }
    return out + s.slice(i);
  }
  function pegaUno(s) { return junta(pega(s)); }

  /* ---------- Los valores de las opciones ---------- */
  function qp(x, y) { return { x: x, y: y }; }
  function valPunto(P) { return { k: 'p:' + claveQ(P.x) + ',' + claveQ(P.y), h: pto(P.x, P.y) }; }
  function valPuntos(lista) {
    var k = 'pp:' + lista.map(function (p) { return claveQ(p.x) + ',' + claveQ(p.y); }).join(';');
    var hs = lista.map(function (p) { return pto(p.x, p.y); });
    return { k: k, h: hs.length < 3 ? hs.join(' y ') : hs.slice(0, -1).join(', ') + ' y ' + hs[hs.length - 1] };
  }
  function valRazon(q) { return { k: 'r:' + claveQ(q), h: rac(q) }; }
  function vTxt(h, k) { return { k: 't:' + (k || h), h: h }; }

  /* ---------- Las claves: lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve matematicas/division-segmento.html. La primera escena, A(2, 1) y B(14, 13) con
     r = 1/2, 1, 2 y 3 (P(6, 5), P(8, 7), P(10, 9) y P(11, 10)); la segunda, los tercios de A(2, 7) a B(11, 1),
     P(5, 5) y Q(8, 3); la regla de la fórmula, de A(1, −4) a B(9, 8) con r = 3, P(7, 5); los tercios de
     A(−1, −4) a B(5, 5), (1, −1) y (3, 2); los cuartos de A(−2, −6) a B(6, 6), (0, −3), (2, 0) y (4, 3); al revés,
     la razón de P(5, 1) en el segmento de A(−1, −2) a B(9, 3), 3/2; el puente, la mediana de A(−2, −1) al punto
     medio M(4, 5) con r = 2, G(2, 3); la comparación, de A(−5, 1) a B(7, −5), M(1, −2) y, con r = 2, P(3, −3); la
     trampa de los signos, de A(−6, 4) a B(−3, −2) con r = 2, P(−4, 0); el sube y baja, una barra de 3 m con 20 kg y
     40 kg; y los dos ejemplos: de A(−4, 3) a B(6, −2) en razón 2 a 3, P(0, 1), y el extremo B(3, 1) de A(−3, 4)
     con P(1, 2) y r = 2.
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-division-segmento.html). Nace vacía.
     Cómo se arma la clave (las dos listas usan la misma): sale de los dos extremos, en el orden en que se dan, de la
     razón y de lo que se pide; no de la respuesta. Los números van con el guion de teclado como signo menos y sin
     espacios; la razón, como fracción simplificada («1/2», «3/2») o entero («2»).
       'ds:x1,y1;x2,y2;r;pide'   A(x1, y1), B(x2, y2) y la razón r = AP/PB (una «m a n» se escribe m/n
                                 simplificada: «2 a 4» → '1/2'). pide es lo que se busca:
                                 'punto'     el punto P (también cada punto de las partes iguales: el que parte en
                                             tres más cerca de A es el de r = 1/2, y el más cerca de B, el de r = 2;
                                             en cuatro, los de r = 1/3, 1 y 3);
                                 'razon'     la razón, con los tres puntos;
                                 'extremoB'  el extremo B, con A, P y la razón;
                                 'extremoA'  el extremo A, con B, P y la razón.
                                 La clave lleva siempre los dos extremos, aunque uno sea la respuesta.
                                 De A(1, −4) a B(9, 8) con r = 3, el punto → 'ds:1,-4;9,8;3;punto'.
                                 La razón de P(5, 1) entre A(−1, −2) y B(9, 3) → 'ds:-1,-2;9,3;3/2;razon'.
                                 B, con A(−3, 4), P(1, 2) y r = 2 (sale B(3, 1)) → 'ds:-3,4;3,1;2;extremoB'.
                                 Los dos puntos de los tercios, de A(−1, −4) a B(5, 5): sus dos claves,
                                 'ds:-1,-4;5,5;1/2;punto' y 'ds:-1,-4;5,5;2;punto'.
       'apoyo:a,b'              el sube y baja con a kg en una punta y b kg en la otra (dónde va el apoyo).
       'apoyo:L,a,b'            lo mismo, en una barra de L m (a cuántos metros va).
       'texto:idea'             las demás preguntas de concepto de ds-ideas ('texto:medio', 'texto:veces:2',
                                'texto:orden:3', 'texto:abajo', 'texto:tercios', 'texto:fraccion:2', …).
     Para no repetir casi igual un ejercicio resuelto, basta el segmento y la razón: un ejercicio con los mismos dos
     extremos y la misma razón no sale, pida lo que pida (el punto, la razón o un extremo), y tampoco el mismo
     segmento recorrido al revés (de B a A, con la razón volteada), que es la misma cuenta. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la primera escena: el punto que se desliza
    'ds:2,1;14,13;1/2;punto', 'ds:2,1;14,13;1;punto', 'ds:2,1;14,13;2;punto', 'ds:2,1;14,13;3;punto',
    // la segunda: los tercios
    'ds:2,7;11,1;1/2;punto', 'ds:2,7;11,1;2;punto',
    // la regla de la fórmula y su comprobación
    'ds:1,-4;9,8;3;punto',
    // las partes iguales: tercios y cuartos
    'ds:-1,-4;5,5;1/2;punto', 'ds:-1,-4;5,5;2;punto',
    'ds:-2,-6;6,6;1/3;punto', 'ds:-2,-6;6,6;1;punto', 'ds:-2,-6;6,6;3;punto',
    // al revés: la razón con los tres puntos
    'ds:-1,-2;9,3;3/2;razon',
    // el puente: la mediana de A(−2, −1) a M(4, 5) con r = 2
    'ds:-2,-1;4,5;2;punto',
    // la comparación: el punto medio y r = 2
    'ds:-5,1;7,-5;1;punto', 'ds:-5,1;7,-5;2;punto',
    // la trampa de los signos
    'ds:-6,4;-3,-2;2;punto',
    // el sube y baja
    'apoyo:20,40', 'apoyo:40,20', 'apoyo:3,20,40', 'apoyo:3,40,20',
    // ejemplo 1 y ejemplo 2
    'ds:-4,3;6,-2;2/3;punto', 'ds:-3,4;3,1;2;extremoB'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-division-segmento.html): sus claves
    'apoyo:24,40', 'apoyo:36,48', 'apoyo:4,24,40', 'apoyo:4,40,24', 'apoyo:40,24', 'apoyo:48,36',
    'ds:-1,-6;-10,0;1/2;punto', 'ds:-1,-6;-10,0;2;punto', 'ds:-1,-7;-11,-12;1/4;extremoA',
    'ds:-1,10;-6,-10;3/2;razon', 'ds:-10,-10;0,-5;3/2;punto', 'ds:-10,-2;-8,-8;1;punto',
    'ds:-10,-6;-5,9;2/3;extremoB', 'ds:-10,-7;4,0;2/5;punto', 'ds:-10,-8;-7,4;2;punto', 'ds:-10,-9;4,-2;2/5;razon',
    'ds:-10,0;-1,-6;1/2;punto', 'ds:-10,0;-1,-6;2;punto', 'ds:-10,1;5,-4;1/4;razon', 'ds:-10,1;6,9;3/2;punto',
    'ds:-10,2;5,7;3/2;razon', 'ds:-10,4;-3,-10;3/4;punto', 'ds:-10,5;-5,-10;4;razon', 'ds:-10,6;-2,-10;5/3;punto',
    'ds:-10,8;-6,0;1/3;punto', 'ds:-10,8;-6,0;1;punto', 'ds:-10,8;-6,0;3;punto', 'ds:-10,9;10,4;2/3;punto',
    'ds:-11,-12;-1,-7;4;extremoB', 'ds:-11,-2;-3,2;4;punto', 'ds:-11,-5;1,-11;1/2;punto',
    'ds:-11,-6;-3,-10;1/3;punto', 'ds:-11,-6;-3,-10;1;punto', 'ds:-11,-6;-3,-10;3;punto',
    'ds:-12,-10;4,2;1/3;extremoA', 'ds:-12,-3;2,-10;2/5;razon', 'ds:-12,0;-7,10;2/3;punto',
    'ds:-12,1;-9,-11;1/2;punto', 'ds:-12,1;-9,-11;2;punto', 'ds:-12,3;-9,12;1/2;punto', 'ds:-12,3;-9,12;2;punto',
    'ds:-12,3;3,8;2;punto', 'ds:-12,8;0,12;1/3;punto', 'ds:-12,8;0,12;1;punto', 'ds:-12,8;0,12;3;punto',
    'ds:-2,-10;-10,6;3/5;punto', 'ds:-2,-8;-8,-5;1/2;punto', 'ds:-2,-8;-8,-5;2;punto', 'ds:-2,-8;-9,6;2/5;punto',
    'ds:-2,7;8,-8;1/4;punto', 'ds:-3,-10;-10,4;4/3;punto', 'ds:-3,-10;-11,-6;1/3;punto', 'ds:-3,-10;-11,-6;1;punto',
    'ds:-3,-10;-11,-6;3;punto', 'ds:-3,-3;11,4;3/4;punto', 'ds:-3,-3;5,-7;3;razon', 'ds:-3,-4;1,8;3;punto',
    'ds:-3,2;-11,-2;1/4;punto', 'ds:-3,8;5,-4;1/3;extremoA', 'ds:-3,9;11,-12;5/2;razon', 'ds:-4,-6;-9,9;2/3;razon',
    'ds:-4,-8;12,9;3/2;punto', 'ds:-4,12;10,-9;4/3;razon', 'ds:-4,5;8,8;1/2;punto', 'ds:-4,5;8,8;2;punto',
    'ds:-4,8;10,1;4/3;extremoA', 'ds:-4,9;-7,-3;1/2;extremoA', 'ds:-4,9;10,2;2/5;punto', 'ds:-5,-10;-10,5;1/4;razon',
    'ds:-5,-5;2,9;4/3;punto', 'ds:-5,-5;4,-8;2;extremoA', 'ds:-5,7;7,10;2;extremoA', 'ds:-5,9;-10,-6;3/2;extremoA',
    'ds:-6,-10;-1,10;2/3;razon', 'ds:-6,-5;4,-10;3/2;extremoB', 'ds:-6,-9;8,0;1/2;punto', 'ds:-6,-9;8,0;2;punto',
    'ds:-6,0;-10,8;1/3;punto', 'ds:-6,0;-10,8;1;punto', 'ds:-6,0;-10,8;3;punto', 'ds:-6,12;2,8;3;punto',
    'ds:-6,6;6,2;1/3;punto', 'ds:-6,6;6,2;1;punto', 'ds:-6,6;6,2;3;punto', 'ds:-7,-1;9,-9;3;extremoA',
    'ds:-7,-3;-4,9;2;extremoB', 'ds:-7,-3;3,-8;3/2;punto', 'ds:-7,-5;3,0;1/4;punto', 'ds:-7,-6;9,2;1/3;punto',
    'ds:-7,-9;9,-9;1/3;razon', 'ds:-7,0;5,-8;1/3;extremoB', 'ds:-7,10;-12,0;3/2;punto', 'ds:-7,4;-10,-8;1/2;punto',
    'ds:-7,4;7,11;4/3;razon', 'ds:-7,7;8,-3;4;punto', 'ds:-8,-5;-2,-8;1/2;punto', 'ds:-8,-5;-2,-8;2;punto',
    'ds:-8,-6;7,-1;4;extremoB', 'ds:-8,-7;0,9;5/3;punto', 'ds:-8,-8;-10,-2;1;punto', 'ds:-8,4;1,-8;2;razon',
    'ds:-8,6;2,-9;1/4;punto', 'ds:-8,6;8,2;1/3;razon', 'ds:-9,-10;9,-4;1/2;punto', 'ds:-9,-11;-12,1;1/2;punto',
    'ds:-9,-11;-12,1;2;punto', 'ds:-9,-3;-9,7;2/3;razon', 'ds:-9,-9;11,-3;3;punto', 'ds:-9,0;3,-8;3;extremoB',
    'ds:-9,12;-12,3;1/2;punto', 'ds:-9,12;-12,3;2;punto', 'ds:-9,6;-2,-8;5/2;punto', 'ds:-9,7;-9,-3;3/2;razon',
    'ds:-9,7;3,10;2;punto', 'ds:-9,9;-4,-6;3/2;razon', 'ds:0,-11;12,-3;1/3;punto', 'ds:0,-11;12,-3;1;punto',
    'ds:0,-11;12,-3;3;punto', 'ds:0,-5;-10,-10;2/3;punto', 'ds:0,-6;7,8;2/5;extremoB', 'ds:0,-8;6,-8;1/2;punto',
    'ds:0,-8;6,-8;2;punto', 'ds:0,0;6,9;2;punto', 'ds:0,12;-12,8;1/3;punto', 'ds:0,12;-12,8;1;punto',
    'ds:0,12;-12,8;3;punto', 'ds:0,5;10,0;3/2;punto', 'ds:0,8;8,-8;3;punto', 'ds:0,9;-8,-7;3/5;punto',
    'ds:1,-11;-11,-5;2;punto', 'ds:1,-8;-8,4;1/2;razon', 'ds:1,8;-3,-4;1/3;punto', 'ds:1,9;6,-4;1/2;punto',
    'ds:1,9;6,-4;2;punto', 'ds:10,-6;7,6;1/2;punto', 'ds:10,-8;10,4;1/3;punto', 'ds:10,-8;10,4;1;punto',
    'ds:10,-8;10,4;3;punto', 'ds:10,-9;-4,12;3/4;razon', 'ds:10,0;0,5;2/3;punto', 'ds:10,0;7,9;2;extremoB',
    'ds:10,1;-4,8;3/4;extremoB', 'ds:10,2;-4,9;5/2;punto', 'ds:10,4;-10,9;3/2;punto', 'ds:10,4;10,-8;1/3;punto',
    'ds:10,4;10,-8;1;punto', 'ds:10,4;10,-8;3;punto', 'ds:10,5;3,-9;3/4;razon', 'ds:11,-12;-3,9;2/5;razon',
    'ds:11,-3;-9,-9;1/3;punto', 'ds:11,12;6,-8;2/3;extremoB', 'ds:11,4;-3,-3;4/3;punto', 'ds:11,6;2,-6;1/2;punto',
    'ds:12,-3;0,-11;1/3;punto', 'ds:12,-3;0,-11;1;punto', 'ds:12,-3;0,-11;3;punto', 'ds:12,-9;2,8;1/3;punto',
    'ds:12,-9;2,8;1;punto', 'ds:12,-9;2,8;3;punto', 'ds:12,12;4,-12;5/3;razon', 'ds:12,9;-4,-8;2/3;punto',
    'ds:2,-10;-12,-3;5/2;razon', 'ds:2,-6;11,6;2;punto', 'ds:2,-9;-8,6;4;punto', 'ds:2,8;-6,12;1/3;punto',
    'ds:2,8;12,-9;1/3;punto', 'ds:2,8;12,-9;1;punto', 'ds:2,8;12,-9;3;punto', 'ds:2,9;-5,-5;3/4;punto',
    'ds:2,9;8,0;1/2;razon', 'ds:3,-8;-7,-3;2/3;punto', 'ds:3,-8;-9,0;1/3;extremoA', 'ds:3,-9;10,5;4/3;razon',
    'ds:3,0;-7,-5;4;punto', 'ds:3,10;-9,7;1/2;punto', 'ds:3,3;9,0;2;punto', 'ds:3,8;-12,3;1/2;punto',
    'ds:4,-10;-6,-5;2/3;extremoA', 'ds:4,-12;12,12;3/5;razon', 'ds:4,-2;-10,-9;5/2;razon', 'ds:4,-6;6,-10;1;razon',
    'ds:4,-8;-5,-5;1/2;extremoB', 'ds:4,0;-10,-7;5/2;punto', 'ds:4,2;-12,-10;3;extremoB', 'ds:5,-4;-10,1;4;razon',
    'ds:5,-4;-3,8;3;extremoB', 'ds:5,-7;-3,-3;1/3;razon', 'ds:5,-8;-7,0;3;extremoA', 'ds:5,7;-10,2;2/3;razon',
    'ds:6,-10;4,-6;1;razon', 'ds:6,-4;1,9;1/2;punto', 'ds:6,-4;1,9;2;punto', 'ds:6,-8;0,-8;1/2;punto',
    'ds:6,-8;0,-8;2;punto', 'ds:6,-8;11,12;3/2;extremoA', 'ds:6,2;-6,6;1/3;punto', 'ds:6,2;-6,6;1;punto',
    'ds:6,2;-6,6;3;punto', 'ds:6,9;-10,1;2/3;punto', 'ds:6,9;0,0;1/2;punto', 'ds:7,-1;-8,-6;1/4;extremoA',
    'ds:7,10;-5,7;1/2;extremoB', 'ds:7,11;-7,4;3/4;razon', 'ds:7,6;10,-6;2;punto', 'ds:7,8;0,-6;5/2;extremoA',
    'ds:7,9;10,0;1/2;extremoA', 'ds:8,-3;-7,7;1/4;punto', 'ds:8,-8;-2,7;4;punto', 'ds:8,-8;0,8;1/3;punto',
    'ds:8,0;-6,-9;1/2;punto', 'ds:8,0;-6,-9;2;punto', 'ds:8,0;2,9;2;razon', 'ds:8,2;-8,6;3;razon',
    'ds:8,8;-4,5;1/2;punto', 'ds:8,8;-4,5;2;punto', 'ds:9,-4;-9,-10;2;punto', 'ds:9,-4;9,2;1/2;punto',
    'ds:9,-4;9,2;2;punto', 'ds:9,-9;-7,-1;1/3;extremoB', 'ds:9,-9;-7,-9;3;razon', 'ds:9,0;3,3;1/2;punto',
    'ds:9,2;-7,-6;3;punto', 'ds:9,2;9,-4;1/2;punto', 'ds:9,2;9,-4;2;punto'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  // 'ds:x1,y1;x2,y2;r;pide' → 'ds:x1,y1;x2,y2;r': el segmento y la razón, sin lo que se pide.
  function tramo(k) { return k.indexOf('ds:') === 0 ? k.slice(0, k.lastIndexOf(';')) : k; }
  var hechos = { n: -1, set: {} };
  function yaResuelto(k) {
    var ks = Object.keys(EN_LA_LECCION).concat(Object.keys(EN_LA_TAREA));
    if (ks.length !== hechos.n) {
      hechos.set = {};
      ks.forEach(function (c) { hechos.set[tramo(c)] = true; });
      hechos.n = ks.length;
    }
    return !!hechos.set[tramo(k)];
  }
  var VUELTA = { punto: 'punto', razon: 'razon', extremoA: 'extremoB', extremoB: 'extremoA' };
  function clave(A, B, m, n, pide) { return 'ds:' + A.x + ',' + A.y + ';' + B.x + ',' + B.y + ';' + claveQ(Q(m, n)) + ';' + pide; }
  // La clave del ejercicio y la del mismo segmento al revés.
  function claves(A, B, m, n, pide) { return [clave(A, B, m, n, pide), clave(B, A, n, m, VUELTA[pide])]; }
  M.divisionSegmento = {
    EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto,
    // Para escribir claves desde fuera: clave({ x: 1, y: -4 }, { x: 9, y: 8 }, 3, 1, 'punto').
    clave: clave, claves: claves
  };

  /* ---------- Ensamble ---------- */
  // Se hace de cabeza: ningún número pasa del límite de su nivel (los subíndices no cuentan) y ninguna fracción
  // lleva un denominador mayor que 5.
  var LIMITE = { 1: 40, 2: 50, 3: 60 };
  function deCabeza(h, nivel) {
    var s = String(h), re = /class="fr__d[^"]*">(\d+)<\/span>/g, m;
    while ((m = re.exec(s))) if (+m[1] > 5) return false;
    var n = s.replace(/<sub>[^<]*<\/sub>/g, ' ').replace(/<[^>]+>/g, ' ').match(/\d+/g) || [];
    for (var i = 0; i < n.length; i++) if (+n[i] > LIMITE[nivel]) return false;
    return true;
  }
  // La correcta y tres falsas distintas (por clave y por lo que se ve): las «fijas» entran siempre, las «otras» se
  // eligen al azar y las de «respaldo» sólo si todavía faltan. Devuelve null si no se juntan cuatro.
  function armar(enunciado, correcta, grupos, meta, nivel) {
    if (!correcta || !deCabeza(enunciado, nivel) || !deCabeza(correcta.h, nivel)) return null;
    var vistas = {}, vistasH = {}, elegidas = [];
    vistas[correcta.k] = true;
    vistasH[correcta.h] = true;
    function toma(c) {
      if (elegidas.length >= 3 || !c || !c.val || vistas[c.val.k] || vistasH[c.val.h] || !deCabeza(c.val.h, nivel)) return;
      vistas[c.val.k] = true;
      vistasH[c.val.h] = true;
      elegidas.push(c);
    }
    (grupos.fijas || []).forEach(toma);
    barajar(grupos.otras || []).forEach(toma);
    (grupos.respaldo || []).forEach(toma);
    if (elegidas.length < 3) return null;
    var opciones = [{ val: { k: correcta.k, h: pegaUno(correcta.h) }, ok: true }].concat(elegidas.map(function (c) {
      return { val: { k: c.val.k, h: pegaUno(c.val.h) }, ok: false, err: pegaUno(c.err) };
    }));
    meta.tema = TEMA;
    meta.pasos = meta.pasos.filter(Boolean).map(pegaUno);
    return { enunciado: pegaUno(enunciado), correcta: opciones[0].val, opciones: barajar(opciones), meta: meta };
  }
  // Lo que ocupa en el reto: el texto, con cada fracción en línea (su raya y los paréntesis que lleva).
  function largo(h) {
    var s = String(h);
    return s.replace(/<[^>]+>/g, '').length + (s.match(/class="fr"/g) || []).length + 2 * (s.match(/ds-p"/g) || []).length;
  }
  // Cabe en el reto: pregunta y enunciado juntos hasta 120, cada opción hasta 45 y el «porque» hasta 170.
  function cabeEnReto(e) {
    if (largo(e.meta.ask) + 1 + largo(e.enunciado) > 120) return false;
    for (var i = 0; i < e.opciones.length; i++) if (largo(e.opciones[i].val.h) > 45) return false;
    return largo(e.meta.pasos.join(' ')) <= 170;
  }
  // Reintenta hasta tener cuatro opciones, un ejercicio que no esté resuelto en la lección ni en la tarea y, en el
  // nivel 2, que quepa en el reto. Si la lección y la tarea llegaran a tapar todas las versiones (sólo podría pasar
  // con las de concepto), repite una antes que dejar la práctica sin ejercicio: nunca devuelve null.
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
  M.divisionSegmento.cabeEnReto = cabeEnReto;
  M.divisionSegmento.largo = largo;
  // Los pasos dentro de la explicación de un error, sin negritas.
  function cola(pasos) { return ' ' + pasos.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }
  function falsa(lista, val, err) { if (val) lista.push({ val: val, err: err }); }

  /* ---------- Los números de cada nivel ---------- */
  var LIM = { 1: 8, 2: 10, 3: 12 };
  // Las razones m/n de cada nivel, con su peso.
  var RAZONES = {
    1: [[[2, 1], 1], [[3, 1], 1], [[1, 2], 1], [[1, 3], 1]],
    2: [[[2, 1], 1], [[3, 1], 1], [[4, 1], 0.6], [[1, 2], 1], [[1, 3], 1], [[1, 4], 0.6], [[2, 3], 1.1], [[3, 2], 1.1],
      [[3, 4], 0.6], [[4, 3], 0.6]],
    3: [[[2, 1], 0.6], [[3, 1], 0.6], [[4, 1], 0.5], [[5, 1], 0.4], [[1, 2], 0.6], [[1, 3], 0.6], [[1, 4], 0.5],
      [[1, 5], 0.4], [[2, 3], 1], [[3, 2], 1], [[3, 4], 0.8], [[4, 3], 0.8], [[2, 5], 0.8], [[5, 2], 0.8],
      [[3, 5], 0.6], [[5, 3], 0.6]]
  };
  function dentro(P, lim) { return Math.abs(P.x) <= lim && Math.abs(P.y) <= lim; }
  // Lo que avanza cada pedazo, (u, v): los dos distintos de 0, salvo (desde el nivel 2, a veces) un segmento
  // horizontal o vertical.
  function salto(max, rectos) {
    for (;;) {
      var u = rint(-max, max), v = rint(-max, max);
      if (u === 0 && v === 0) continue;
      if ((u === 0 || v === 0) && !(rectos && coin(0.35))) continue;
      return { u: u, v: v };
    }
  }
  // A, B y P con P = A + m·(u, v) y B = A + (m + n)·(u, v): P cae en el segmento, con coordenadas enteras, y
  // AP/PB = m/n.
  function segmentoEntero(nivel, m, n, maxSalto, rectos) {
    var lim = LIM[nivel], k = m + n;
    for (var i = 0; i < 300; i++) {
      var s = salto(maxSalto, rectos);
      var A = { x: rint(-lim, lim), y: rint(-lim, lim) };
      var B = { x: A.x + k * s.u, y: A.y + k * s.v };
      if (!dentro(B, lim)) continue;
      // casi siempre con algún negativo: «con coordenadas negativas, cada signo cuenta»
      if (A.x >= 0 && A.y >= 0 && B.x >= 0 && B.y >= 0 && coin(0.8)) continue;
      return { A: A, B: B, s: s, P: { x: A.x + m * s.u, y: A.y + m * s.v } };
    }
    return null;
  }
  // El punto con AP/PB = m/n: ((n·x₁ + m·x₂)/(m + n), (n·y₁ + m·y₂)/(m + n)).
  function divide(A, B, m, n) { return qp(Q(n * A.x + m * B.x, m + n), Q(n * A.y + m * B.y, m + n)); }
  function entero(P) { return qp(Q(P.x), Q(P.y)); }
  // «2 a 3 es r = ⅔: por 3 arriba y abajo.»
  function pasoRazon(m, n, comoMN) {
    if (n === 1) return comoMN ? m + ' a 1 es r = ' + m + '.' : '';
    return (comoMN ? m + ' a ' + n + ' es r = ' + fr(m, n) : 'r = ' + fr(m, n) + ' es ' + m + ' a ' + n) +
      ': por ' + n + ' arriba y abajo.';
  }

  /* ================= ds-razon: el punto, con los extremos y la razón ================= */
  // La cuenta de una coordenada: con r entera, «(x₁ + r · x₂)/(1 + r)»; con fracción o «m a n»,
  // «(n · x₁ + m · x₂)/(m + n)», hasta su resultado.
  function cuenta(letra, a, b, m, n) {
    var k = m + n, N = n * a + m * b, q = Q(N, k);
    var arriba = termino(n, a, true) + ' + ' + termino(m, b, false);
    var abajo = n === 1 ? '1 + ' + m : m + ' + ' + n;
    return letra + ' = ' + fr(arriba, abajo, true, true) + ' = ' +
      (q.n === N && q.d === k ? rac(q) : fr(num(N), k) + ' = ' + rac(q)) + '.';
  }
  function armaRazon(nivel) {
    var mn = sorteo(RAZONES[nivel]), m = mn[0], n = mn[1], k = m + n;
    // nivel 1: la razón como número; nivel 2: número o «m a n»; nivel 3: casi siempre «m a n»
    var comoMN = nivel === 1 ? false : coin(nivel === 2 ? 0.45 : 0.7);
    var A, B, P;
    if (nivel === 3 && k <= 5 && coin(0.45)) {
      // con resultado de fracción sencilla (denominador 3, 4 o 5)
      var lim = LIM[3], ok = false;
      for (var i = 0; i < 300 && !ok; i++) {
        A = { x: rint(-lim, lim), y: rint(-lim, lim) };
        B = { x: rint(-lim, lim), y: rint(-lim, lim) };
        if (A.x === B.x || A.y === B.y) continue;
        P = divide(A, B, m, n);
        ok = P.x.d > 1 || P.y.d > 1;
      }
      if (!ok) return null;
    } else {
      var seg = segmentoEntero(nivel, m, n, nivel === 1 ? 2 : 3, nivel > 1);
      if (!seg) return null;
      A = seg.A; B = seg.B; P = entero(seg.P);
    }
    var enunciado = 'De ' + ptoE('A', A) + ' a ' + ptoE('B', B) +
      (comoMN ? ', en razón ' + m + ' a ' + n : ', con r = ' + rac(Q(m, n)));
    var pasos = [pasoRazon(m, n, comoMN), cuenta('x', A.x, B.x, m, n), cuenta('y', A.y, B.y, m, n),
      negritas('<span class="ds-pt">P(' + rac(P.x) + ',' + NB + rac(P.y) + ')</span>') + '.'];
    var tail = cola(pasos), rT = enLinea(m, n);
    var fijas = [], otras = [], respaldo = [];
    // la r con el primer extremo: sale el punto de la razón volteada
    falsa(fijas, valPunto(divide(A, B, n, m)), (comoMN
      ? 'Cruzaste los números: en ' + m + ' a ' + n + ', el ' + m + ' multiplica a la coordenada de B y el ' + n + ', a la de A.'
      : 'La r multiplicó a la coordenada de A. Va con la de B, el segundo extremo: x = (' + X1 + ' + r' + X2 + ')/(1 + r).') + tail);
    // AP/AB: un pedazo entre el todo
    falsa(otras, valPunto(qp(Q(n * A.x + m * (B.x - A.x), n), Q(n * A.y + m * (B.y - A.y), n))),
      'Tomaste ' + (comoMN ? m + ' a ' + n : 'r = ' + rT) + ' como AP entre AB, un pedazo entre todo el segmento. La razón es AP entre PB: AP es ' +
      m + '/' + k + ' de AB.' + tail);
    // entre 2, como el punto medio
    falsa(otras, valPunto(comoMN ? qp(Q(n * A.x + m * B.x, 2), Q(n * A.y + m * B.y, 2))
      : qp(Q(n * A.x + m * B.x, 2 * n), Q(n * A.y + m * B.y, 2 * n))),
      'Dividiste entre 2, como en el punto medio. Abajo va ' + (comoMN ? m + ' + ' + n : '1 + r') + ' = ' + (comoMN ? k : enLinea(k, n)) + '.' + tail);
    // el punto medio
    falsa(otras, valPunto(qp(Q(A.x + B.x, 2), Q(A.y + B.y, 2))),
      'Ése es el punto medio, el de r = 1. Con ' + (comoMN ? m + ' a ' + n : 'r = ' + rT) + ', P queda más cerca de ' + (m > n ? 'B' : 'A') + '.' + tail);
    // con «m a n», olvidar multiplicar la de A por n
    if (comoMN && n > 1) falsa(otras, valPunto(qp(Q(A.x + m * B.x, k), Q(A.y + m * B.y, k))),
      'Faltó multiplicar la coordenada de A por ' + n + ': arriba va ' + n + X1 + ' + ' + m + X2 + '.' + tail);
    // un signo perdido
    var negs = [['x', 1, A.x], ['y', 1, A.y], ['x', 2, B.x], ['y', 2, B.y]].filter(function (c) { return c[2] < 0; });
    if (negs.length) {
      var c = azar(negs), A2 = { x: A.x, y: A.y }, B2 = { x: B.x, y: B.y };
      if (c[1] === 1) A2[c[0]] = -c[2]; else B2[c[0]] = -c[2];
      falsa(otras, valPunto(divide(A2, B2, m, n)),
        'Perdiste el signo de ' + sub(c[0], c[1]) + ' = ' + num(c[2]) + ': va entre paréntesis, ' + par(c[2]) + '.' + tail);
    }
    // de respaldo: dividir entre r
    falsa(respaldo, valPunto(qp(Q(n * A.x + m * B.x, m), Q(n * A.y + m * B.y, m))),
      'Dividiste entre ' + (comoMN ? m : 'r') + '. Abajo va ' + (comoMN ? m + ' + ' + n : '1 + r') + '.' + tail);
    return armar(enunciado, valPunto(P), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: 'El punto que divide el segmento', texto: true, pasos: pasos,
      datos: { tipo: comoMN ? 'mn' : 'numero', A: A, B: B, m: m, n: n, P: { x: claveQ(P.x), y: claveQ(P.y) },
        claves: claves(A, B, m, n, 'punto') }
    }, nivel);
  }

  /* ================= ds-reves: la razón con los tres puntos, o el extremo que falta ================= */
  function armaReves(nivel) {
    var tipo = sorteo(nivel === 1 ? [['razon', 1], ['extremoB', 1]] : [['razon', 1.1], ['extremoB', 0.9], ['extremoA', 0.7]]);
    return tipo === 'razon' ? armaRazonDe(nivel) : armaExtremo(nivel, tipo);
  }
  function armaRazonDe(nivel) {
    var mn = sorteo(RAZONES[nivel]), m = mn[0], n = mn[1], k = m + n;
    var seg = segmentoEntero(nivel, m, n, nivel === 1 ? 2 : 3, nivel > 1);
    if (!seg) return null;
    var A = seg.A, B = seg.B, P = seg.P, s = seg.s, r = Q(m, n);
    var conX = s.u !== 0;
    var c1 = conX ? A.x : A.y, c = conX ? P.x : P.y, c2 = conX ? B.x : B.y;
    var arriba = c - c1, abajo = c2 - c, q = Q(arriba, abajo);
    var enunciado = ptoE('P', P) + ' en el segmento de ' + ptoE('A', A) + ' a ' + ptoE('B', B);
    var pasos = [];
    if (!conX) pasos.push('Las x no cambian: se usan las y.');
    pasos.push('r = ' + fr(difH(c, c1), difH(c2, c), true, true) + ' = ' +
      (q.n === arriba && q.d === abajo ? rac(q) : fr(num(arriba), num(abajo)) + ' = ' + rac(q)) + '.');
    if (conX && s.v !== 0) pasos.push('Con las y sale lo mismo: ' + fr(difH(P.y, A.y), difH(B.y, P.y), true, true) + ' = ' + rac(r) + '.');
    var tail = cola(pasos);
    var fijas = [], otras = [], respaldo = [];
    falsa(fijas, valRazon(Q(n, m)), 'Ésa es PB entre AP, la razón volteada. Va AP entre PB: de A a P, entre de P a B.' + tail);
    falsa(otras, valRazon(Q(m, k)), 'Ésa es AP entre AB, un pedazo entre todo el segmento. La razón es AP entre PB.' + tail);
    falsa(otras, valRazon(Q(-m, n)), 'Restaste al revés abajo: de P a B es ' + (conX ? X2 + ' − x' : sub('y', 2) + ' − y') + '.' + tail);
    // un negativo restado como si fuera positivo, arriba o abajo
    var signos = [];
    if (c1 < 0) signos.push([Q(c + c1, abajo), c, c1]);
    if (c < 0 && c2 + c !== 0) signos.push([Q(arriba, c2 + c), c2, c]);
    if (signos.length) {
      var sg = azar(signos);
      falsa(otras, valRazon(sg[0]), 'Restaste ' + num(sg[2]) + ' como si fuera ' + Math.abs(sg[2]) + ': ' + difH(sg[1], sg[2]) + ' = ' +
        num(sg[1] - sg[2]) + '.' + tail);
    }
    // las x arriba y las y abajo
    if (s.u !== 0 && s.v !== 0) falsa(otras, valRazon(Q(m * s.u, n * s.v)),
      'Mezclaste las coordenadas: arriba usaste las x y abajo las y. Arriba y abajo va la misma.' + tail);
    // un segmento vertical u horizontal
    if (s.u === 0) falsa(fijas, vTxt('No se puede: da 0/0', 'nada'), 'Con las x sale 0/0 porque el segmento es vertical: con las y sí sale.' + tail);
    if (s.v === 0) falsa(fijas, vTxt('No se puede: da 0/0', 'nada'), 'Con las y sale 0/0 porque el segmento es horizontal: con las x sí sale.' + tail);
    falsa(respaldo, valRazon(Q(n, k)), 'Ésa es PB entre AB. La razón es AP entre PB.' + tail);
    falsa(respaldo, valRazon(Q(k, n)), 'Ésa es AB entre PB, el todo entre un pedazo. La razón es AP entre PB.' + tail);
    falsa(respaldo, valRazon(Q(k, m)), 'Ésa es AB entre AP, el todo entre un pedazo. La razón es AP entre PB.' + tail);
    return armar(enunciado, valRazon(r), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: 'La razón en que lo divide', texto: true, pasos: pasos,
      datos: { tipo: 'razon', A: A, B: B, P: P, m: m, n: n, r: claveQ(r), claves: claves(A, B, m, n, 'razon') }
    }, nivel);
  }
  // El extremo que falta: con A, P y la razón, B; o con B, P y la razón, A.
  function armaExtremo(nivel, tipo) {
    var mn = sorteo(RAZONES[nivel]), m = mn[0], n = mn[1], k = m + n;
    var seg = segmentoEntero(nivel, m, n, nivel === 1 ? 2 : 3, nivel > 1);
    if (!seg) return null;
    var A = seg.A, B = seg.B, P = seg.P;
    var comoMN = nivel > 1 && n > 1 && coin(0.4);
    var dato = comoMN ? ', en razón ' + m + ' a ' + n : ', con r = ' + rac(Q(m, n));
    var buscaB = tipo === 'extremoB';
    var enunciado = buscaB
      ? 'De ' + ptoE('A', A) + ' a B' + dato + ', el punto es ' + ptoE('P', P)
      : 'De A a ' + ptoE('B', B) + dato + ', el punto es ' + ptoE('P', P);
    // x = (n·x₁ + m·x₂)/(m + n): se multiplica por m + n y se despeja la que falta.
    function paso(letra, p, a, b) {
      var abajo = n === 1 ? '1 + ' + m : m + ' + ' + n, arriba, coef, resta, valor, queda;
      if (buscaB) {
        coef = (m === 1 ? '' : m) + sub(letra, 2);
        arriba = termino(n, a, true) + ' + ' + coef;
        resta = n * a; queda = m * b;
        valor = m === 1 ? '' : ' y ' + sub(letra, 2) + ' = ' + num(b);
      } else {
        coef = (n === 1 ? '' : n) + sub(letra, 1);
        arriba = coef + ' + ' + termino(m, b, false);
        resta = m * b; queda = n * a;
        valor = n === 1 ? '' : ' y ' + sub(letra, 1) + ' = ' + num(a);
      }
      return num(p) + ' = ' + fr(arriba, abajo, true, true) + ', así que ' + coef + ' = ' + num(k * p) + ' ' + MIN + ' ' + par(resta) +
        ' = ' + num(queda) + valor + '.';
    }
    var pasos = [pasoRazon(m, n, comoMN), paso('x', P.x, A.x, B.x), paso('y', P.y, A.y, B.y),
      negritas(ptoE(buscaB ? 'B' : 'A', buscaB ? B : A)) + '.'];
    var tail = cola(pasos), uno = comoMN ? m + ' + ' + n + ' = ' + k : '1 + r = ' + enLinea(k, n);
    var fijas = [], otras = [], respaldo = [];
    if (buscaB) {
      falsa(fijas, valPunto(entero(qp(2 * P.x - A.x, 2 * P.y - A.y))),
        'Lo despejaste como si P fuera el punto medio, con r = 1. Aquí ' + (comoMN ? 'es ' + m + ' a ' + n : 'r = ' + enLinea(m, n)) + '.' + tail);
      falsa(otras, valPunto(qp(Q(P.x - n * A.x, m), Q(P.y - n * A.y, m))),
        'Faltó multiplicar por ' + uno + ' antes de restar.' + tail);
      falsa(otras, valPunto(qp(Q(k * P.x + n * A.x, m), Q(k * P.y + n * A.y, m))),
        'Pasaste lo de A sumando: al otro lado del igual va restando.' + tail);
      falsa(otras, valPunto(qp(Q(k * P.x - m * A.x, n), Q(k * P.y - m * A.y, n))),
        'Pusiste la r con A. En la fórmula, la r multiplica a la coordenada de B.' + tail);
      falsa(otras, valPunto(qp(Q(n * P.x + m * (P.x - A.x), n), Q(n * P.y + m * (P.y - A.y), n))),
        'Volteaste la razón: de P a B hay AP entre r, no r veces AP.' + tail);
      falsa(respaldo, valPunto(entero(qp(P.x - A.x, P.y - A.y))), 'Eso es lo que cambia de A a P, no el extremo.' + tail);
    } else {
      falsa(fijas, valPunto(entero(qp(2 * P.x - B.x, 2 * P.y - B.y))),
        'Lo despejaste como si P fuera el punto medio, con r = 1. Aquí ' + (comoMN ? 'es ' + m + ' a ' + n : 'r = ' + enLinea(m, n)) + '.' + tail);
      falsa(otras, valPunto(qp(Q(k * P.x - n * B.x, m), Q(k * P.y - n * B.y, m))),
        'Pusiste la r con A. En la fórmula, la r multiplica a la coordenada de B.' + tail);
      falsa(otras, valPunto(qp(Q(P.x - m * B.x, n), Q(P.y - m * B.y, n))),
        'Faltó multiplicar por ' + uno + ' antes de restar.' + tail);
      falsa(otras, valPunto(qp(Q(k * P.x + m * B.x, n), Q(k * P.y + m * B.y, n))),
        'Pasaste lo de B sumando: al otro lado del igual va restando.' + tail);
      falsa(otras, valPunto(qp(Q(m * P.x - n * (B.x - P.x), m), Q(m * P.y - n * (B.y - P.y), m))),
        'Volteaste la razón: de A a P hay r veces PB, no PB entre r.' + tail);
      falsa(respaldo, valPunto(entero(qp(B.x - P.x, B.y - P.y))), 'Eso es lo que cambia de P a B, no el extremo.' + tail);
    }
    return armar(enunciado, valPunto(entero(buscaB ? B : A)), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: 'El extremo que falta', texto: true, pasos: pasos,
      datos: { tipo: tipo, A: A, B: B, P: P, m: m, n: n, claves: claves(A, B, m, n, tipo) }
    }, nivel);
  }

  /* ================= ds-partes: los puntos que parten un segmento en partes iguales ================= */
  var CUAL = {
    3: { 1: 'el más cercano a A', 2: 'el más cercano a B' },
    4: { 1: 'el más cercano a A', 2: 'el de en medio', 3: 'el más cercano a B' }
  };
  // La razón AP/PB del punto que está a j pedazos de A: j a (partes − j).
  var RAZON_PARTE = { 3: { 1: [1, 2], 2: [2, 1] }, 4: { 1: [1, 3], 2: [1, 1], 3: [3, 1] } };
  function armaPartes(nivel) {
    var partes = nivel === 1 ? 3 : sorteo([[3, 1.1], [4, 1]]);
    var cual = sorteo(partes === 3
      ? (nivel === 1 ? [[1, 1], [2, 1]] : [[1, 1], [2, 1], ['todos', 0.8]])
      : (nivel === 3 ? [[1, 1], [2, 0.7], [3, 1], ['todos', 0.8]] : [[1, 1], [2, 0.7], [3, 1]]));
    var lim = LIM[nivel], A = null, B = null, i;
    // cada pedazo avanza un entero (niveles 1 y 2) o, a veces en el 3, una fracción
    var conFraccion = nivel === 3 && coin(0.35);
    for (i = 0; i < 300; i++) {
      A = { x: rint(-lim, lim), y: rint(-lim, lim) };
      if (conFraccion) {
        B = { x: rint(-lim, lim), y: rint(-lim, lim) };
        var dx = B.x - A.x, dy = B.y - A.y;
        if (!dx || !dy || (dx % partes === 0 && dy % partes === 0)) continue;
      } else {
        var s = salto(nivel === 1 ? 3 : 4, nivel > 1);
        B = { x: A.x + partes * s.u, y: A.y + partes * s.v };
        if (!dentro(B, lim)) continue;
      }
      if (A.x >= 0 && A.y >= 0 && B.x >= 0 && B.y >= 0 && coin(0.8)) continue;
      break;
    }
    if (i >= 300) return null;
    var dX = B.x - A.x, dY = B.y - A.y;
    // A + (j/partes)·(B − A) y, en general, A + t·(B − A) con t = tn/td
    function enParte(j) { return qp(Q(partes * A.x + j * dX, partes), Q(partes * A.y + j * dY, partes)); }
    function enT(tn, td) { return qp(Q(td * A.x + tn * dX, td), Q(td * A.y + tn * dY, td)); }
    var nombre = partes === 3 ? 'tres' : 'cuatro', parte = partes === 3 ? 'un tercio' : 'un cuarto';
    // lo que cambia cada coordenada (en un segmento horizontal o vertical, una no cambia)
    var pasos = [dX === 0 ? 'De A a B, las x no cambian: ' + cambio(Q(dY)) + ' en y; ' + parte + ': ' + cambio(Q(dY, partes)) + '.'
      : dY === 0 ? 'De A a B, las y no cambian: ' + cambio(Q(dX)) + ' en x; ' + parte + ': ' + cambio(Q(dX, partes)) + '.'
      : 'De A a B: ' + cambio(Q(dX)) + ' en x y ' + cambio(Q(dY)) + ' en y; ' + parte + ': ' +
        cambio(Q(dX, partes)) + ' y ' + cambio(Q(dY, partes)) + '.'];
    function desde(j) {
      var P = enParte(j);
      return '<span class="ds-pt">(' + mas(A.x, Q(j * dX, partes)) + ',' + NB + mas(A.y, Q(j * dY, partes)) + ')</span> = ' + pto(P.x, P.y);
    }
    var enunciado, ask, correcta, js, clavesE = [];
    if (cual === 'todos') {
      js = partes === 3 ? [1, 2] : [1, 2, 3];
      ask = 'Los puntos que lo dividen en partes iguales';
      enunciado = 'De ' + ptoE('A', A) + ' a ' + ptoE('B', B) + ', en ' + nombre + ' partes iguales';
      correcta = valPuntos(js.map(enParte));
      pasos.push((partes === 3 ? 'Con 1 y 2 pedazos desde A: ' + desde(1) + ' y ' + desde(2)
        : 'Con 1, 2 y 3 pedazos desde A: ' + desde(1) + '; ' + desde(2) + '; ' + desde(3)) + '.');
    } else {
      js = [cual];
      ask = 'El punto que lo divide en partes iguales';
      enunciado = 'De ' + ptoE('A', A) + ' a ' + ptoE('B', B) + ', en ' + nombre + ' partes iguales: ' + CUAL[partes][cual];
      correcta = valPunto(enParte(cual));
      pasos.push('Con ' + cual + (cual === 1 ? ' pedazo' : ' pedazos') + ' desde A: ' + desde(cual) + '.');
    }
    js.forEach(function (j) { var rz = RAZON_PARTE[partes][j]; clavesE = clavesE.concat(claves(A, B, rz[0], rz[1], 'punto')); });
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    if (cual === 'todos') {
      // con r = 1/3 y 2/3 (o 1/4, 1/2 y 3/4) en la fórmula, los puntos quedan a t = r/(1 + r) del camino
      var malas = partes === 3 ? [[1, 4], [2, 5]] : [[1, 5], [1, 3], [3, 7]];
      falsa(fijas, valPuntos(malas.map(function (t) { return enT(t[0], t[1]); })),
        'Usaste ' + (partes === 3 ? 'r = 1/3 y 2/3' : 'r = 1/4, 1/2 y 3/4') + ', las fracciones del camino. Las razones son ' +
        (partes === 3 ? '1/2 y 2' : '1/3, 1 y 3') + '.' + tail);
      falsa(otras, valPuntos(js.map(function (j) { return qp(Q(j * dX, partes), Q(j * dY, partes)); })),
        'Eso es lo que avanzan los pedazos desde A; súmaselo a A.' + tail);
      falsa(otras, valPuntos(js.map(function (j) { return qp(Q(partes * A.x - j * dX, partes), Q(partes * A.y - j * dY, partes)); })),
        'Restaste los pedazos: van con su signo, de A hacia B.' + tail);
      if (partes === 4) falsa(otras, valPuntos([enT(1, 3), enT(2, 3)]), 'Ésos parten en tres. En cuatro partes iguales son tres puntos.' + tail);
      falsa(otras, valPuntos(js.map(function (j) { return qp(Q(j * B.x, partes), Q(j * B.y, partes)); })),
        'Repartiste las coordenadas de B. Lo que se reparte es lo que cambia de A a B.' + tail);
    } else {
      var rz = RAZON_PARTE[partes][cual];
      // la fracción del camino, cual/partes, usada como r: el punto queda a t = cual/(cual + partes)
      falsa(fijas, valPunto(enT(cual, cual + partes)),
        'Usaste r = ' + claveQ(Q(cual, partes)) + ', la fracción del camino. Ese punto tiene r = ' + enLinea(rz[0], rz[1]) + '.' + tail);
      for (var j = 1; j < partes; j++) {
        if (j !== cual) falsa(otras, valPunto(enParte(j)), 'Ése es ' + CUAL[partes][j] + '.' + tail);
      }
      falsa(otras, valPunto(qp(Q(cual * dX, partes), Q(cual * dY, partes))),
        'Eso es lo que ' + (cual === 1 ? 'avanza un pedazo' : 'avanzan ' + cual + ' pedazos') + '; súmaselo a A.' + tail);
      falsa(otras, valPunto(qp(Q(cual * B.x, partes), Q(cual * B.y, partes))),
        'Repartiste las coordenadas de B. Lo que se reparte es lo que cambia de A a B.' + tail);
      falsa(respaldo, valPunto(qp(Q(partes * A.x - cual * dX, partes), Q(partes * A.y - cual * dY, partes))),
        'Restaste los pedazos: van con su signo, de A hacia B.' + tail);
      if (!(partes === 4 && cual === 2)) falsa(respaldo, valPunto(qp(Q(A.x + B.x, 2), Q(A.y + B.y, 2))),
        'Ése es el punto medio: parte en dos, no en ' + nombre + '.' + tail);
    }
    return armar(enunciado, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: ask, texto: true, pasos: pasos,
      datos: { tipo: (partes === 3 ? 'tercios' : 'cuartos') + (cual === 'todos' ? '-todos' : '-uno'), partes: partes, cual: cual,
        A: A, B: B, claves: clavesE }
    }, nivel);
  }

  /* ================= ds-ideas: de concepto ================= */
  var VECES = { 2: 'el doble', 3: 'el triple', 4: 'el cuádruple' };
  // Las barras del sube y baja con metros, [L, a, b] con a < b: AP = L·b/(a + b) y PB = L·a/(a + b) salen enteros o
  // con medio metro.
  var BARRAS = [[4, 30, 90], [5, 20, 30], [6, 30, 60], [2, 25, 75], [4, 20, 60], [5, 40, 60], [6, 20, 40], [3, 25, 50],
    [6, 20, 60], [5, 30, 70], [3, 30, 60], [8, 30, 50], [7, 20, 50], [5, 10, 40], [6, 25, 50], [3, 20, 40]];
  function metros(q) {
    var t = q.d === 1 ? String(q.n) : q.d === 2 ? (q.n - 1) / 2 + '.5' : null;
    return t === null ? null : vTxt(t + ' m', 'm:' + claveQ(q));
  }
  var IDEAS = [
    { id: 'medio', nivel: 1, arma: function () {
      return {
        ask: 'Qué razón tiene el punto medio', enun: 'Con r = AP/PB, en el segmento de A a B.',
        bien: valRazon(Q(1)), por: 'En el punto medio, AP y PB miden lo mismo: ' + negritas('r = 1') + '.',
        mal: [[valRazon(Q(1, 2)), 'Ésa sería AP entre AB: un pedazo entre todo el segmento. La razón compara AP con PB.'],
          [valRazon(Q(2)), 'Con r = 2, AP mediría el doble que PB: P no estaría a la mitad.'],
          [valRazon(Q(0)), 'Con r = 0, P estaría en A. En el punto medio, AP y PB son iguales.']]
      };
    } },
    { id: 'veces', nivel: 1, arma: function () {
      var r = azar([2, 3, 4]), v = VECES[r];
      return {
        ask: 'Qué quiere decir', enun: 'Que P divida el segmento de A a B con r = ' + r + '.',
        bien: vTxt('Que AP mide ' + v + ' que PB'), por: 'r = AP/PB = ' + r + ': ' + negritas('AP mide ' + v + ' que PB') + '.',
        mal: [[vTxt('Que PB mide ' + v + ' que AP'), 'Ésa es la razón volteada. La razón va de A a P entre de P a B.'],
          [vTxt('Que AB mide ' + v + ' que AP'), 'La razón compara los dos pedazos, AP con PB, no el todo con un pedazo.'],
          [vTxt('Que P está a ' + r + ' unidades de A'), 'La razón no es una distancia: compara los dos pedazos, midan lo que midan.']],
        claves: ['texto:veces:' + r]
      };
    } },
    { id: 'crece', nivel: 1, arma: function () {
      return {
        ask: 'Qué le pasa a la razón', enun: 'Mientras P va de A hacia B por el segmento.',
        bien: vTxt('Crece: AP se alarga y PB se acorta'), por: 'AP crece y PB se achica, así que AP/PB ' + negritas('crece') + '.',
        mal: [[vTxt('Se achica: AP se alarga'), 'Si AP se alarga y PB se acorta, AP/PB crece.'],
          [vTxt('Se queda igual'), 'Cambian los dos pedazos, y la razón cambia con ellos.'],
          [vTxt('Vale siempre 1'), 'Sólo en el punto medio vale 1.']]
      };
    } },
    { id: 'orden', nivel: 1, arma: function () {
      var mn = azar([[2, 1], [3, 1], [4, 1], [1, 2], [1, 3], [2, 3], [3, 2], [3, 4]]), m = mn[0], n = mn[1];
      return {
        ask: 'Qué razón tiene al revés', enun: 'P divide el segmento de A a B con r = ' + rac(Q(m, n)) + '. Ahora, de B a A.',
        bien: valRazon(Q(n, m)), por: 'De B a A, la razón es BP/PA: ' + negritas('se voltea') + '.',
        mal: [[valRazon(Q(m, n)), 'La razón va del primer extremo al segundo: ahora es de B a P entre de P a A. Se voltea.'],
          [valRazon(Q(-m, n)), 'La razón no cambia de signo: se voltea.'],
          [valRazon(Q(n, m + n)), 'Ésa es BP entre todo el segmento. La razón es BP entre PA.']],
        claves: ['texto:orden:' + claveQ(Q(m, n))]
      };
    } },
    { id: 'abajo', nivel: 1, arma: function () {
      return {
        ask: 'Qué va abajo en la fórmula', enun: 'x = ' + fr(X1 + ' + r' + X2, '?', true) + ', con r = AP/PB',
        bien: vTxt('1 + r'), por: 'x = (' + X1 + ' + r' + X2 + ')/' + negritas('(1 + r)') + '.',
        mal: [[vTxt('2'), 'El 2 es del punto medio, con r = 1: 1 + 1 = 2.'],
          [vTxt('r'), 'Abajo van juntos el 1 de A y la r de B: 1 + r.'],
          [vTxt('1 − r'), 'Abajo se suma: 1 + r.']]
      };
    } },
    { id: 'tercios', nivel: 1, arma: function () {
      return {
        ask: 'Qué razones tienen', enun: 'Los dos puntos que parten un segmento en tres partes iguales.',
        bien: vTxt(rac(Q(1, 2)) + ' y 2', 'r:1/2|2'),
        por: 'El más cercano a A tiene AP la mitad de PB, ' + negritas('r = 1/2') + '; el otro, AP el doble de PB, ' + negritas('r = 2') + '.',
        mal: [[vTxt(rac(Q(1, 3)) + ' y ' + rac(Q(2, 3)), 'r:1/3|2/3'), 'Ésas son las fracciones del camino, AP entre AB. La razón es AP entre PB.'],
          [vTxt(rac(Q(1, 3)) + ' y 3', 'r:1/3|3'), 'Ésas son las de los cuartos, el primero y el último.'],
          [vTxt('1 y 2', 'r:1|2'), 'Con r = 1 es el punto medio: ése parte en dos.']]
      };
    } },
    { id: 'cuartos', nivel: 2, arma: function () {
      return {
        ask: 'Qué razones tienen', enun: 'Los tres puntos que parten un segmento en cuatro partes iguales.',
        bien: vTxt(rac(Q(1, 3)) + ', 1 y 3', 'r:1/3|1|3'),
        por: 'De A a P hay 1, 2 y 3 pedazos, y de P a B, 3, 2 y 1: ' + negritas('r = 1/3, 1 y 3') + '.',
        mal: [[vTxt(rac(Q(1, 4)) + ', ' + rac(Q(1, 2)) + ' y ' + rac(Q(3, 4)), 'r:1/4|1/2|3/4'), 'Ésas son las fracciones del camino, AP entre AB. La razón es AP entre PB.'],
          [vTxt(rac(Q(1, 2)) + ', 1 y 2', 'r:1/2|1|2'), 'Con 1/2 y 2 se parte en tres, no en cuatro.'],
          [vTxt('1, 2 y 3', 'r:1|2|3'), 'Ésos cuentan los pedazos de A a P; falta dividir entre los de P a B: 3, 2 y 1.']]
      };
    } },
    { id: 'fraccion', nivel: 2, arma: function () {
      var mn = azar([[2, 1], [3, 1], [1, 2], [1, 3], [3, 2], [2, 3], [4, 1]]), m = mn[0], n = mn[1];
      return {
        ask: 'Qué fracción de todo el segmento es el primer pedazo', enun: 'P divide el segmento de A a B con r = ' + rac(Q(m, n)) + '.',
        bien: valRazon(Q(m, m + n)),
        por: 'AP mide ' + m + (m === 1 ? ' parte' : ' partes') + ' y PB, ' + n + ': AB tiene ' + (m + n) + ', y AP es ' + negritas(enLinea(m, m + n)) + ' de AB.',
        mal: [[valRazon(Q(m, n)), 'Ésa es AP entre PB, la razón. Entre todo el segmento, AB, es ' + m + '/' + (m + n) + '.'],
          [valRazon(Q(n, m + n)), 'Ése es el otro pedazo, PB.'],
          [valRazon(Q(1, 2)), 'Sólo el punto medio parte a la mitad, con r = 1.']],
        claves: ['texto:fraccion:' + claveQ(Q(m, n))]
      };
    } },
    { id: 'apoyo', nivel: 2, arma: function () {
      var par2 = azar([[20, 40], [30, 60], [25, 50], [30, 45], [40, 60], [20, 30], [30, 40], [40, 50], [20, 60], [30, 90]]);
      if (coin()) par2 = [par2[1], par2[0]];
      var a = par2[0], b = par2[1], mayor = Math.max(a, b), menor = Math.min(a, b);
      return {
        ask: 'Dónde va el apoyo', enun: 'Un sube y baja con ' + a + ' kg en una punta y ' + b + ' kg en la otra, nivelado.',
        bien: vTxt('Más cerca de los ' + mayor + ' kg'),
        por: 'Las torcas se igualan: el lado del más pesado es el más corto. Parte la barra en la razón contraria: ' +
          negritas('más cerca de los ' + mayor + ' kg') + '.',
        mal: [[vTxt('Más cerca de los ' + menor + ' kg'), 'Con el apoyo cerca del más ligero, el más pesado tendría el brazo largo y bajaría.'],
          [vTxt('A la mitad'), 'A la mitad, la torca del más pesado gana y la barra se ladea.'],
          [vTxt('Justo debajo de los ' + mayor + ' kg'), 'Ahí los ' + menor + ' kg no tendrían quién los equilibre: la barra bajaría de su lado.']],
        claves: ['apoyo:' + a + ',' + b]
      };
    } },
    { id: 'baricentro', nivel: 2, arma: function () {
      return {
        ask: 'Qué punto da la fórmula', enun: 'Con r = 2, de un vértice de un triángulo al punto medio del lado de enfrente.',
        bien: vTxt('El baricentro: promedio de los tres vértices'),
        por: 'Con M a la mitad de BC: x = (' + X1 + ' + 2 · (' + X2 + ' + ' + sub('x', 3) + ')/2)/3 = (' + X1 + ' + ' + X2 + ' + ' +
          sub('x', 3) + ')/3: ' + negritas('el baricentro') + '.',
        mal: [[vTxt('El punto medio de la mediana'), 'Ése tiene r = 1. Con r = 2, el punto está a dos tercios del camino.'],
          [vTxt('El promedio de dos vértices'), 'El punto medio del lado ya promedia dos; con el vértice entran los tres.'],
          [vTxt('Un punto a un tercio, cerca del vértice'), 'Ése tiene r = 1/2. Con r = 2, el pedazo largo es el del vértice.']]
      };
    } },
    { id: 'apoyoMetros', nivel: 3, arma: function () {
      var op = azar(BARRAS), L = op[0], a = op[1], b = op[2];
      // a kg en A y b kg en B, con a < b: a·AP = b·PB, AP/PB = b/a y AP = L·b/(a + b)
      var ap = metros(Q(L * b, a + b)), vuelta = metros(Q(L * a, a + b)), mitad = metros(Q(L, 2)), punta = metros(Q(L));
      if (!ap || !vuelta || !mitad) return null;
      return {
        ask: 'A cuántos metros de A va el apoyo', enun: 'Una barra de ' + L + ' m, nivelada, con ' + a + ' kg en A y ' + b + ' kg en B.',
        bien: ap,
        por: a + ' · AP = ' + b + ' · PB, así que AP/PB = ' + enLinea(b / mcd(a, b), a / mcd(a, b)) + ' y AP es ' +
          enLinea(b / mcd(b, a + b), (a + b) / mcd(b, a + b)) + ' de ' + L + ' m: ' + negritas(ap.h) + '.',
        mal: [[vuelta, 'Ésa es la distancia a los ' + b + ' kg. El apoyo queda más cerca del más pesado.'],
          [mitad, 'A la mitad, la torca de los ' + b + ' kg gana y la barra se ladea.'],
          [punta, 'Ahí, justo debajo de los ' + b + ' kg, nada equilibra a los ' + a + ' kg.']],
        claves: ['apoyo:' + L + ',' + a + ',' + b, 'apoyo:' + L + ',' + b + ',' + a]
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
      ask: q.ask, texto: true, pasos: pasos,
      datos: { tipo: 'concepto', id: c.id, claves: q.claves || ['texto:' + c.id] }
    }, nivel);
  }

  M.GENERADORES['ds-razon'] = sinRepetir(armaRazon);
  M.GENERADORES['ds-reves'] = sinRepetir(armaReves);
  M.GENERADORES['ds-partes'] = sinRepetir(armaPartes);
  M.GENERADORES['ds-ideas'] = sinRepetir(armaIdeas);
})();
