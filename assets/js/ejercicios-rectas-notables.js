/*
 * ejercicios-rectas-notables.js — generadores de la semana 35 (Matemáticas): las rectas notables del triángulo. La
 * ecuación de una mediana, de una mediatriz o de una altura, y los tres puntos donde se cruzan (el baricentro, el
 * circuncentro y el ortocentro), para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cinco
 * generadores, con tres niveles cada uno. La notación es la de la lección: los vértices A(x₁, y₁), B(x₂, y₂) y
 * C(x₃, y₃); M, el punto medio de un lado; G, el baricentro; O, el circuncentro, y H, el ortocentro. Una recta va en
 * la forma general, con enteros sin factor común y la x con signo positivo, como en La recta («x + 2y − 5 = 0»); una
 * horizontal o una vertical, como «y = 3» o «x = −2»; y en la forma y = mx + b sólo si el enunciado la pide.
 * Todo sale sin calculadora: vértices enteros chicos (de −6 a 6 en el nivel 1, de −7 a 7 en el 2 y de −8 a 8 en el
 * 3), pendientes sencillas (en el nivel 1, con numerador de hasta 4 y denominador de hasta 3; en el 2, 5 y 4; en el 3,
 * 6 y 5), rectas con coeficientes chicos y centros enteros (niveles 1 y 2) o con fracciones sencillas (nivel 3). Toda
 * la aritmética es exacta: cada número es una fracción n/d simplificada. Las opciones falsas también se hacen de
 * cabeza: ninguna lleva un número grande ni un denominador mayor que 6.
 *
 *   rn-mediana    la mediana que sale de un vértice: su ecuación, su pendiente o el punto medio al que llega. Los
 *                 errores: la mediatriz del lado de enfrente (pasa por el punto medio, pero es perpendicular), la
 *                 altura desde el vértice (perpendicular, pero no llega al punto medio), la recta del lado de
 *                 enfrente, la mediana de otro vértice, el punto medio con resta, un signo perdido al sustituir y
 *                 la pendiente volteada; en el punto medio, el de otro lado, el baricentro y no dividir entre 2.
 *   rn-mediatriz  la mediatriz de un lado: su ecuación o su pendiente (a veces, con un lado horizontal o vertical:
 *                 «x = …» o «y = …»). Los errores: la pendiente con sólo el signo cambiado (−m) o sólo volteada
 *                 (1/m), la mediatriz por el vértice de enfrente (que es la altura), la mediana, la recta del lado,
 *                 un signo perdido y, con un lado horizontal o vertical, la recta del lado o no dividir entre 2.
 *   rn-altura     la altura desde un vértice: su ecuación, su pendiente o su pie (donde toca la recta del lado de
 *                 enfrente). Los errores: la altura por el punto medio (que es la mediatriz), −m, 1/m, la paralela
 *                 al lado, la mediana, la altura de otro vértice y un signo perdido; en el pie, el punto medio, el
 *                 ortocentro y el cruce con una pendiente mal sacada.
 *   rn-centros    el baricentro (el promedio, o con la razón 2 en una mediana, contada desde el vértice), el
 *                 circuncentro (con dos mediatrices o, en un triángulo rectángulo, el punto medio de la hipotenusa),
 *                 el ortocentro (con dos alturas o, en un rectángulo, el vértice del ángulo recto) y, en el nivel 3,
 *                 la circunferencia que pasa por los tres vértices. Los errores: el promedio de dos vértices,
 *                 dividir entre 2, no dividir, un signo perdido, la razón 2 contada desde el punto medio, la mitad
 *                 de la mediana, confundir los centros, el punto medio de un lado o de un cateto, el pie de una
 *                 altura, el cruce con −m en lugar de −1/m y, en la circunferencia, los signos del centro, r en
 *                 lugar de r² y el radio hasta un punto medio.
 *   rn-ideas      de concepto, con pocas versiones (no cuenta para el mínimo de variedad): qué recta pasa por el
 *                 punto medio y es perpendicular, cuál sale del vértice, en qué centro se cruzan, cuál está a la
 *                 misma distancia de los vértices, cuál queda siempre adentro, dónde quedan en un rectángulo y en un
 *                 obtusángulo, en qué razón parte el baricentro a cada mediana, cuántas rectas hacen falta, qué
 *                 cumplen los puntos de una mediatriz y la pendiente perpendicular a la de un lado.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una correcta,
 * y cada falsa es un error real con su explicación; ninguna falsa vale lo mismo que la correcta. Cada val trae { k, h }:
 * la clave para comparar y lo que se ve. Una opción que es una ecuación va en rn-ecu: en el reto de la tele
 * (rectas-notables.css), las ecuaciones van en una sola columna. meta.datos guarda los vértices, lo que se pide y sus
 * claves. Ninguno repite un triángulo de la lección (EN_LA_LECCION) ni uno de la tarea (EN_LA_TAREA). En el nivel 2, el
 * del reto, cada pregunta cabe en el reto: la pregunta y el enunciado juntos, hasta 120 caracteres; cada opción, hasta
 * 45; y los pasos, el «porque», hasta 170 (contadas las fracciones en línea, con sus paréntesis).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NB = ' ';       // espacio duro: «x = 3» y «(3, −1)» no se parten
  var IGUAL = NB + '=' + NB;
  var TEMA = 'Las rectas notables del triángulo';
  var LETRAS = ['A', 'B', 'C'];

  /* ---------- Fracciones exactas: { n, d }, con d > 0 y simplificadas ---------- */
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function mcm(a, b) { return a / mcd(a, b) * b; }
  function Q(n, d) {
    if (d === undefined) d = 1;
    if (d === 0) throw new Error('división entre 0');
    if (d < 0) { n = -n; d = -d; }
    if (n === 0) return { n: 0, d: 1 };
    var g = mcd(n, d);
    return { n: n / g, d: d / g };
  }
  function suma(a, b) { return Q(a.n * b.d + b.n * a.d, a.d * b.d); }
  function resta(a, b) { return Q(a.n * b.d - b.n * a.d, a.d * b.d); }
  function mul(a, b) { return Q(a.n * b.n, a.d * b.d); }
  function div(a, b) { return Q(a.n * b.d, a.d * b.n); }
  function neg(a) { return Q(-a.n, a.d); }
  function inv(a) { return Q(a.d, a.n); }
  function igual(a, b) { return a.n === b.n && a.d === b.d; }
  function claveQ(a) { return a.d === 1 ? String(a.n) : a.n + '/' + a.d; }
  function qp(x, y) { return { x: typeof x === 'number' ? Q(x) : x, y: typeof y === 'number' ? Q(y) : y }; }
  function qv(v) { return qp(v.x, v.y); }
  function mismoPunto(P, R) { return igual(P.x, R.x) && igual(P.y, R.y); }
  function esEnteroP(P) { return P.x.d === 1 && P.y.d === 1; }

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
  // Una fracción apilada. rn-p marca lo que en línea va entre paréntesis (el «porque» del reto en la tele).
  function fr(n, d, pn, pd) {
    return '<span class="fr"><span class="fr__n' + (pn ? ' rn-p' : '') + '">' + n + '</span>' +
      '<span class="fr__d' + (pd ? ' rn-p' : '') + '">' + d + '</span></span>';
  }
  // Un número como se escribe en el pizarrón: «−3», o la fracción apilada con el menos adelante.
  function rac(q) { return q.d === 1 ? num(q.n) : (q.n < 0 ? MIN : '') + fr(Math.abs(q.n), q.d); }
  // Un negativo, entre paréntesis: «(−3)».
  function parQ(q) { return q.n < 0 ? '(' + rac(q) + ')' : rac(q); }
  // Un punto: nunca se parte entre sus dos coordenadas (rn-pt no se parte: el CSS de la lección).
  function pto(P) { return '<span class="rn-pt">(' + rac(P.x) + ',' + NB + rac(P.y) + ')</span>'; }
  function ptoL(letra, P) { return '<span class="rn-pt">' + letra + '(' + rac(P.x) + ',' + NB + rac(P.y) + ')</span>'; }
  function sub(c, i) { return c + '<sub>' + i + '</sub>'; }
  function negritas(s) { return '<b>' + s + '</b>'; }
  // Una ecuación: no se parte, y en el reto de la tele marca que las opciones van en una columna.
  function ecu(s) { return '<span class="rn-ecu">' + s + '</span>'; }
  // «5 − (−3)»: la resta como se escribe al sustituir.
  function difQ(a, b) { return rac(a) + ' ' + MIN + ' ' + parQ(b); }
  // mx con la pendiente al frente: «3x», «−x», «⅔x».
  function termX(m) {
    if (m.n === 0) return '';
    var a = Math.abs(m.n), s = m.n < 0 ? MIN : '';
    if (m.d === 1) return s + (a === 1 ? '' : a) + 'x';
    return s + fr(a, m.d) + 'x';
  }
  // Un término con su signo, para seguir una suma: « + 3», « − ½».
  function sigue(q) { return q.n === 0 ? '' : (q.n < 0 ? ' ' + MIN + ' ' : ' + ') + rac(Q(Math.abs(q.n), q.d)); }
  // El coeficiente de un paréntesis: «3(…)», «−(…)», «⅔(…)».
  function coefPar(m) { return m.n === 1 && m.d === 1 ? '' : m.n === -1 && m.d === 1 ? MIN : rac(m); }
  var X1 = sub('x', 1), Y1 = sub('y', 1);

  /* ---------- Rectas: a·x + b·y + c = 0, enteros sin factor común, con a > 0 (o a = 0 y b > 0) ---------- */
  function recta(a, b, c) {
    var L = mcm(mcm(a.d, b.d), c.d);
    var A = a.n * (L / a.d), B = b.n * (L / b.d), C = c.n * (L / c.d);
    var g = mcd(mcd(A, B), C) || 1;
    A /= g; B /= g; C /= g;
    if (A < 0 || (A === 0 && B < 0)) { A = -A; B = -B; C = -C; }
    return { a: A + 0, b: B + 0, c: C + 0 };
  }
  // Por P, perpendicular al vector (nx, ny): nx·(x − px) + ny·(y − py) = 0.
  function porNormal(P, nx, ny) { return recta(nx, ny, neg(suma(mul(nx, P.x), mul(ny, P.y)))); }
  // Por P y R.
  function porDos(P, R) { return porNormal(P, resta(R.y, P.y), resta(P.x, R.x)); }
  // Por P con pendiente m (null: vertical).
  function porPendiente(P, m) { return m === null ? recta(Q(1), Q(0), neg(P.x)) : porNormal(P, m, Q(-1)); }
  function pendiente(P, R) { var dx = resta(R.x, P.x); return dx.n === 0 ? null : div(resta(R.y, P.y), dx); }
  // La perpendicular: −1/m; la de una horizontal es vertical (null) y la de una vertical, horizontal (0).
  function perpendicular(m) { return m === null ? Q(0) : m.n === 0 ? null : neg(inv(m)); }
  function cruce(L1, L2) {
    var det = L1.a * L2.b - L2.a * L1.b;
    if (!det) return null;
    return qp(Q(L1.b * L2.c - L2.b * L1.c, det), Q(L2.a * L1.c - L1.a * L2.c, det));
  }
  function valeEn(L, P) { return suma(suma(mul(Q(L.a), P.x), mul(Q(L.b), P.y)), Q(L.c)); }
  function claveR(L) { return L.a + ',' + L.b + ',' + L.c; }
  function generalH(L) {
    if (L.a === 0) return 'y = ' + rac(Q(-L.c, L.b));
    if (L.b === 0) return 'x = ' + rac(Q(-L.c, L.a));
    var s = (L.a === 1 ? '' : String(L.a)) + 'x';
    s += (L.b > 0 ? ' + ' : ' ' + MIN + ' ') + (Math.abs(L.b) === 1 ? '' : Math.abs(L.b)) + 'y';
    if (L.c !== 0) s += (L.c > 0 ? ' + ' : ' ' + MIN + ' ') + Math.abs(L.c);
    return s + ' = 0';
  }
  function pendienteH(L) {
    if (L.a === 0 || L.b === 0) return generalH(L);
    return 'y = ' + termX(Q(-L.a, L.b)) + sigue(Q(-L.c, L.b));
  }
  function verRecta(L, forma) { return ecu(forma === 'ymxb' ? pendienteH(L) : generalH(L)); }
  // Punto y pendiente, ya sustituida: «y − (−2) = 3(x − 4)», «y = ½(x − 3)», «y − 2 = −x».
  function puntoPendiente(P, m) {
    var iz = P.y.n === 0 ? 'y' : 'y ' + MIN + ' ' + parQ(P.y);
    var de = P.x.n === 0 ? coefPar(m) + 'x' : coefPar(m) + '(x ' + MIN + ' ' + parQ(P.x) + ')';
    return iz + ' = ' + de;
  }
  // El paso de la ecuación: con punto y pendiente, hasta la forma que se pide.
  // «por» es el punto por donde pasa, para empezar la frase («Por M», «Por A»).
  function pasoRecta(P, m, L, forma, por) {
    if (m === null || m.n === 0) {
      var cual = m === null ? 'vertical' : 'horizontal';
      return (por ? por + ', ' + cual : 'Es ' + cual) + ': ' + negritas(verRecta(L, forma)) + '.';
    }
    return (por ? por + ': ' : '') + ecu(puntoPendiente(P, m)) + (forma === 'ymxb' ? '; al despejar, ' : '; o sea, ') +
      negritas(verRecta(L, forma)) + '.';
  }
  // Un punto de una cuenta mal hecha, si se lee de cabeza (denominador de hasta 3 y numeradores de hasta 20).
  function limpio(P) {
    return P && P.x.d <= 3 && P.y.d <= 3 && Math.abs(P.x.n) <= 20 && Math.abs(P.y.n) <= 20 ? P : null;
  }
  // «m = (1 − 4)/(3 − (−3)) = −3/6 = −½»: la pendiente de P a R, hasta su resultado.
  function cuentaPendiente(P, R, fuerte, corta) {
    var dy = resta(R.y, P.y), dx = resta(R.x, P.x), m = div(dy, dx);
    var s = 'm = ' + fr(difQ(R.y, P.y), difQ(R.x, P.x), true, true) + ' = ';
    if (!corta && dy.d === 1 && dx.d === 1 && !(m.n === dy.n && m.d === dx.n) && !(m.n === -dy.n && m.d === -dx.n)) {
      s += (dy.n * dx.n < 0 ? MIN : '') + fr(Math.abs(dy.n), Math.abs(dx.n)) + ' = ';
    }
    return s + (fuerte ? negritas(rac(m)) : rac(m));
  }

  /* ---------- Los valores de las opciones ---------- */
  function valRecta(L, forma) { return { k: 'g:' + claveR(L), h: verRecta(L, forma) }; }
  function valPunto(P) { return P ? { k: 'p:' + claveQ(P.x) + ',' + claveQ(P.y), h: pto(P) } : null; }
  function valQ(q) { return q ? { k: 'q:' + claveQ(q), h: rac(q) } : null; }
  function vTxt(h, k) { return { k: 't:' + (k || h), h: h }; }
  // La circunferencia: «(x − 1)² + (y + 1)² = 50».
  function cuadH(letra, c) {
    if (c.n === 0) return letra + '<sup>2</sup>';
    return '(' + letra + (c.n > 0 ? ' ' + MIN + ' ' : ' + ') + rac(Q(Math.abs(c.n), c.d)) + ')<sup>2</sup>';
  }
  function circH(O, r2) { return cuadH('x', O.x) + ' + ' + cuadH('y', O.y) + ' = ' + rac(r2); }
  function valCirc(O, r2) { return { k: 'c:' + claveQ(O.x) + ',' + claveQ(O.y) + ',' + claveQ(r2), h: ecu(circH(O, r2)) }; }

  /* ---------- Lo que no se parte ----------
     pega(), como en Los fenómenos de las ondas: en el celular, un «=» no empieza renglón («x = 3», «m = 2»); los
     puntos ya van en rn-pt y las ecuaciones, en rn-ecu. Además, Chrome parte el renglón justo antes de una fracción
     apilada (es una caja en línea) aunque la una un espacio duro: el «=» se quedaba solo en la orilla. Cada fracción
     suelta va en una pieza que no se parte (rn-junto, como .alf-junto de El álgebra de funciones) con el «=» de antes,
     el signo que la sigue y, si sigue otro «=», lo que viene después. */
  function pega(h) { return String(h).replace(/ = /g, IGUAL); }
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
    var out = '', i = 0, re = /<span class="(fr|rn-pt|rn-junto|rn-ecu)"/g, m;
    while ((m = re.exec(s))) {
      var k = m.index, fin = cierra(s, k);
      if (m[1] !== 'fr') { re.lastIndex = fin; continue; }      // un punto, una ecuación o una pieza: no se parten
      var ini = k;
      if (s.slice(ini - MIN.length, ini) === MIN) ini -= MIN.length;
      if (s.slice(ini - IGUAL.length, ini) === IGUAL) ini -= IGUAL.length;
      if (ini < i) ini = i;
      for (;;) {
        while (fin < s.length && '.,:;)'.indexOf(s.charAt(fin)) >= 0) fin++;
        if (s.slice(fin, fin + IGUAL.length) !== IGUAL) break;
        var j = fin + IGUAL.length, j2 = s.slice(j, j + MIN.length) === MIN ? j + MIN.length : j;
        if (s.indexOf('<span class="fr"', j2) === j2 || s.indexOf('<span class="rn-pt"', j) === j) {
          fin = cierra(s, s.indexOf('<span', j));
          continue;
        }
        var e = j;
        while (e < s.length && s.charAt(e) !== ' ' && s.charAt(e) !== '<') e++;
        if (e === j) break;
        fin = e;
      }
      out += s.slice(i, ini) + '<span class="rn-junto">' + s.slice(ini, fin) + '</span>';
      i = fin;
      re.lastIndex = fin;
    }
    return out + s.slice(i);
  }
  function pegaUno(s) { return junta(pega(s)); }

  /* ---------- Las claves: lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: los triángulos de matematicas/rectas-notables.html. La primera escena, A(−3, −2), B(1, 6) y C(6, 1)
     (G(4/3, 5/3), O(1, 1) con radio 5 y H(2, 3); también lo usan las reglas: la mediatriz de AB, x + 2y − 3 = 0, la
     altura desde C, x + 2y − 8 = 0, y desde B, 3x + y − 9 = 0); la segunda, A(−4, 0), B(4, 0) y C(p, 4) en sus tres
     paradas, p = 3, 4 y 6; el puente con La división de un segmento, A(5, 1), B(2, 6) y C(−4, 2) (M(−1, 4) y G(1, 3));
     el rectángulo de «Dónde quedan», A(−2, 1), B(2, 3) y C(4, −1) (O(1, 0) y H en B); y los dos ejemplos:
     A(−3, 4), B(1, 5) y C(5, −3) (la mediana desde A, x + 2y − 5 = 0, y G(1, 2)), y A(−6, −2), B(0, 6) y C(6, −6)
     (O(1, −1) y (x − 1)² + (y + 1)² = 50). También, las pendientes perpendiculares que resuelven la regla y la
     trampa (la de 2 y la de 2/3). La perpendicular por el punto medio de A(2, 2) y B(10, 8), de la escena de La recta,
     no puede salir: sus números pasan de los límites de la práctica.
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-rectas-notables.html). Nace vacía.
     Cómo se arma la clave (las dos listas usan la misma): sale de los tres vértices, de la recta o el centro y de lo
     que se pide; no de la respuesta. Los números van con el guion de teclado como signo menos y sin espacios. Los
     vértices van en un orden fijo, ordenados por x y, si empatan, por y, para que el mismo triángulo dé la misma
     clave aunque cambien sus letras:
       'rn:x,y;x,y;x,y;que;pide'
         que   'mediana@x,y'          la mediana que sale del vértice (x, y);
               'mediatriz@x,y|x,y'    la mediatriz del lado con esos extremos (ordenados igual que los vértices);
               'altura@x,y'           la altura que sale del vértice (x, y);
               'baricentro', 'circuncentro', 'ortocentro' o 'circunferencia' (la que pasa por los tres vértices).
         pide  'general' (la ecuación en la forma general, o «x = …» y «y = …»), 'ymxb' (en la forma y = mx + b),
               'pendiente', 'medio' (el punto medio al que llega la mediana), 'pie' (el pie de la altura), 'punto'
               (el centro), 'razon' (el baricentro con la razón 2 en una mediana) o 'ecuacion' (la circunferencia).
       Con A(−3, 4), B(1, 5) y C(5, −3), la mediana desde A → 'rn:-3,4;1,5;5,-3;mediana@-3,4;general', y su
       baricentro → 'rn:-3,4;1,5;5,-3;baricentro;punto'. Con A(−6, −2), B(0, 6) y C(6, −6), la mediatriz de BC →
       'rn:-6,-2;0,6;6,-6;mediatriz@0,6|6,-6;general'.
       'texto:idea'   las preguntas de concepto de rn-ideas ('texto:recta-mediatriz', 'texto:equidista', …); la de la
                      pendiente perpendicular lleva la del lado: 'texto:perp:2/3', 'texto:perp:-2'.
     Para no repetir casi igual un ejercicio resuelto, basta el triángulo: un triángulo de la lección o de la tarea no
     vuelve a salir en la práctica, pregunte lo que pregunte. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la primera escena y las reglas: A(−3, −2), B(1, 6), C(6, 1)
    'rn:-3,-2;1,6;6,1;baricentro;punto', 'rn:-3,-2;1,6;6,1;circuncentro;punto', 'rn:-3,-2;1,6;6,1;ortocentro;punto',
    'rn:-3,-2;1,6;6,1;mediatriz@-3,-2|1,6;general', 'rn:-3,-2;1,6;6,1;altura@6,1;general',
    'rn:-3,-2;1,6;6,1;altura@1,6;general', 'rn:-3,-2;1,6;6,1;circunferencia;ecuacion',
    // la segunda escena: A(−4, 0), B(4, 0) y C(3, 4), C(4, 4), C(6, 4)
    'rn:-4,0;3,4;4,0;ortocentro;punto', 'rn:-4,0;4,0;4,4;ortocentro;punto', 'rn:-4,0;4,0;6,4;ortocentro;punto',
    // el puente: A(5, 1), B(2, 6), C(−4, 2)
    'rn:-4,2;2,6;5,1;baricentro;razon',
    // el rectángulo de «Dónde quedan»: A(−2, 1), B(2, 3), C(4, −1)
    'rn:-2,1;2,3;4,-1;circuncentro;punto', 'rn:-2,1;2,3;4,-1;ortocentro;punto',
    // ejemplo 1: A(−3, 4), B(1, 5), C(5, −3)
    'rn:-3,4;1,5;5,-3;mediana@-3,4;general', 'rn:-3,4;1,5;5,-3;baricentro;punto',
    // ejemplo 2: A(−6, −2), B(0, 6), C(6, −6)
    'rn:-6,-2;0,6;6,-6;circuncentro;punto', 'rn:-6,-2;0,6;6,-6;circunferencia;ecuacion',
    // las pendientes perpendiculares de la regla (2 → −½ y −⅓ → 3) y de la trampa (⅔ → −3/2)
    'texto:perp:2', 'texto:perp:-1/3', 'texto:perp:2/3'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-rectas-notables.html): sus claves
    'rn:-1,-8;1,-4;4,-6;mediatriz@-1,-8|1,-4;general', 'rn:-1,3;1,7;7,-1;circuncentro;punto',
    'rn:-1,3;1,7;7,-1;ortocentro;punto', 'rn:-1,7;4,6;6,2;mediana@-1,7;general',
    'rn:-10,9;-8,-1;2,9;circuncentro;punto', 'rn:-10,9;-8,-1;2,9;circunferencia;ecuacion',
    'rn:-2,-4;7,5;8,-4;altura@8,-4;pie', 'rn:-2,-4;8,-8;8,6;circuncentro;punto',
    'rn:-2,-4;8,-8;8,6;circunferencia;ecuacion', 'rn:-2,-7;0,-5;3,-7;mediana@3,-7;general',
    'rn:-2,-8;-1,7;8,2;altura@-1,7;general', 'rn:-3,-8;-3,-3;1,-7;mediana@-3,-8;general',
    'rn:-3,-8;8,-8;8,2;altura@8,2;general', 'rn:-3,5;4,-2;7,3;altura@7,3;pie', 'rn:-3,8;1,-4;4,7;altura@4,7;pie',
    'rn:-3,8;4,-8;7,3;altura@4,-8;pie', 'rn:-4,-2;-1,7;4,2;ortocentro;punto',
    'rn:-4,-6;2,-2;5,-4;mediana@5,-4;general', 'rn:-4,-6;2,-6;4,2;circuncentro;punto',
    'rn:-4,-6;2,-6;4,2;circunferencia;ecuacion', 'rn:-4,-7;0,5;8,-1;circuncentro;punto',
    'rn:-4,-7;0,5;8,-1;circunferencia;ecuacion', 'rn:-4,-8;-1,-5;2,-6;ortocentro;punto',
    'rn:-4,-8;-4,-2;6,2;circuncentro;punto', 'rn:-4,-8;-4,-2;6,2;circunferencia;ecuacion',
    'rn:-4,7;3,-7;6,2;altura@-4,7;general', 'rn:-5,-4;-3,-8;-1,-5;altura@-5,-4;general',
    'rn:-5,-5;-3,5;6,6;baricentro;punto', 'rn:-5,-5;4,-2;6,8;altura@6,8;general',
    'rn:-5,4;-3,-8;4,-8;altura@-3,-8;general', 'rn:-5,4;2,-2;8,6;mediatriz@2,-2|8,6;general',
    'rn:-5,5;-1,-5;7,-1;mediatriz@-1,-5|7,-1;general', 'rn:-5,5;0,-6;8,-8;altura@0,-6;pie',
    'rn:-5,7;3,3;5,7;circuncentro;punto', 'rn:-5,7;3,3;5,7;ortocentro;punto',
    'rn:-5,7;6,8;7,3;mediatriz@-5,7|7,3;general', 'rn:-6,-5;-2,7;8,2;ortocentro;punto',
    'rn:-6,-6;0,0;4,-6;circuncentro;punto', 'rn:-6,-6;0,0;4,-6;circunferencia;ecuacion',
    'rn:-6,0;2,-2;8,2;altura@-6,0;general', 'rn:-6,3;-1,8;8,-4;ortocentro;punto',
    'rn:-6,3;-2,7;4,3;circuncentro;punto', 'rn:-6,3;-2,7;4,3;circunferencia;ecuacion',
    'rn:-6,3;-4,-2;2,-2;mediatriz@-4,-2|2,-2;general', 'rn:-6,3;-4,-8;0,8;altura@-6,3;general',
    'rn:-6,3;-4,-8;0,8;altura@-6,3;pendiente', 'rn:-6,6;2,-10;8,8;circuncentro;punto',
    'rn:-7,-3;-2,7;8,-3;mediatriz@-2,7|8,-3;general', 'rn:-7,-3;-7,7;-3,5;circuncentro;punto',
    'rn:-7,-3;1,-7;6,5;mediatriz@-7,-3|1,-7;general', 'rn:-7,-5;-1,7;5,-1;circuncentro;punto',
    'rn:-7,-5;-1,7;5,-1;circunferencia;ecuacion', 'rn:-7,-5;3,-7;6,8;altura@3,-7;general',
    'rn:-7,-5;3,-7;6,8;altura@3,-7;pie', 'rn:-7,-6;-5,2;-2,-4;mediatriz@-7,-6|-5,2;general',
    'rn:-7,-6;-7,4;1,-8;baricentro;punto', 'rn:-7,-6;-7,8;8,8;altura@8,8;general',
    'rn:-7,-7;-1,-7;0,0;circunferencia;ecuacion', 'rn:-7,-7;-3,5;5,-1;circuncentro;punto',
    'rn:-7,-7;-3,5;5,-1;circunferencia;ecuacion', 'rn:-7,-7;4,-6;8,6;mediatriz@4,-6|8,6;general',
    'rn:-7,-8;-3,-3;-2,-7;baricentro;punto', 'rn:-7,-8;-4,-2;-1,-8;altura@-4,-2;general',
    'rn:-7,-8;-4,-2;-1,-8;mediana@-4,-2;general', 'rn:-7,-8;-4,-2;-1,-8;mediatriz@-7,-8|-1,-8;general',
    'rn:-7,-8;-5,-4;-2,-4;mediana@-2,-4;general', 'rn:-7,-8;-5,2;8,2;altura@-5,2;pie',
    'rn:-7,-8;2,8;6,-4;mediatriz@2,8|6,-4;general', 'rn:-7,0;-1,-7;7,-5;mediana@-7,0;general',
    'rn:-7,0;3,-8;8,3;baricentro;punto', 'rn:-7,2;-1,-8;1,8;mediatriz@-7,2|1,8;general',
    'rn:-7,2;-5,7;-1,-4;altura@-5,7;general', 'rn:-7,2;-7,7;-5,5;mediana@-7,2;general',
    'rn:-7,2;0,-5;2,8;altura@0,-5;general', 'rn:-7,4;-7,8;-4,7;ortocentro;punto', 'rn:-7,7;0,5;4,-6;baricentro;punto',
    'rn:-7,8;0,-6;5,-1;ortocentro;punto', 'rn:-8,-1;-1,-8;4,2;ortocentro;punto', 'rn:-8,-1;2,-6;6,6;ortocentro;punto',
    'rn:-8,-2;-2,-8;4,-2;baricentro;punto', 'rn:-8,-5;-5,7;5,-8;altura@-8,-5;general',
    'rn:-8,-5;-6,3;-1,-7;mediana@-1,-7;general', 'rn:-8,-6;-4,-2;0,-6;circuncentro;punto',
    'rn:-8,-6;-4,-2;0,-6;ortocentro;punto', 'rn:-8,-6;-5,-5;-4,-8;circuncentro;punto',
    'rn:-8,-6;-5,-5;-4,-8;ortocentro;punto', 'rn:-8,-6;-6,0;-4,-4;circuncentro;punto',
    'rn:-8,-6;-6,0;-4,-4;ortocentro;punto', 'rn:-8,-6;-8,7;4,3;altura@-8,-6;general',
    'rn:-8,-6;4,2;8,-4;circuncentro;punto', 'rn:-8,-6;4,2;8,-4;ortocentro;punto',
    'rn:-8,-6;7,-7;7,5;baricentro;punto', 'rn:-8,-8;-7,-2;-3,-8;altura@-7,-2;pie',
    'rn:-8,0;-8,5;4,7;baricentro;punto', 'rn:-8,0;1,-7;7,-3;altura@-8,0;pie', 'rn:-8,3;-4,8;3,7;baricentro;punto',
    'rn:-8,3;0,-5;4,3;circuncentro;punto', 'rn:-8,3;0,-5;4,3;circunferencia;ecuacion',
    'rn:-8,3;6,6;8,-5;altura@6,6;general', 'rn:-8,4;-4,-8;4,-2;circuncentro;punto',
    'rn:-8,4;-4,-8;4,-2;circunferencia;ecuacion', 'rn:-8,6;-4,-4;6,6;circuncentro;punto',
    'rn:-8,6;-7,-3;0,8;altura@-7,-3;general', 'rn:-8,7;0,-5;7,1;mediatriz@-8,7|0,-5;general',
    'rn:-9,-2;-5,-10;-5,2;circuncentro;punto', 'rn:0,-6;4,2;6,-4;circuncentro;punto',
    'rn:0,-6;4,2;6,-4;ortocentro;punto', 'rn:0,-6;8,-5;8,2;mediana@8,-5;general', 'rn:0,-8;2,-2;8,0;ortocentro;punto',
    'rn:0,0;0,7;6,5;baricentro;punto', 'rn:0,0;2,-6;8,-4;mediatriz@2,-6|8,-4;general',
    'rn:0,0;2,-8;7,-3;altura@0,0;pie', 'rn:0,0;6,-8;8,6;circuncentro;punto', 'rn:0,0;6,-8;8,6;ortocentro;punto',
    'rn:0,8;6,-7;6,5;baricentro;punto', 'rn:1,-4;5,-8;5,-4;circuncentro;punto', 'rn:1,-4;5,-8;5,-4;ortocentro;punto',
    'rn:1,8;7,6;8,-1;altura@8,-1;pie', 'rn:2,-2;6,2;8,-8;circuncentro;punto', 'rn:2,-2;6,2;8,-8;ortocentro;punto',
    'rn:2,-2;8,-4;8,8;mediana@2,-2;general', 'rn:2,-6;5,-7;8,-3;ortocentro;punto',
    'rn:2,8;4,-6;8,0;mediatriz@2,8|8,0;general', 'rn:2,8;6,-8;8,8;altura@8,8;general',
    'rn:3,3;3,7;6,6;ortocentro;punto', 'rn:4,-2;7,-7;7,1;mediatriz@7,-7|7,1;general',
    'rn:4,2;8,-5;8,8;mediana@8,-5;general'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  // 'rn:x,y;x,y;x,y;que;pide' → 'rn:x,y;x,y;x,y': el triángulo, sin lo que se pide.
  function triDe(k) { return k.indexOf('rn:') === 0 ? k.split(';').slice(0, 3).join(';') : k; }
  var hechos = { n: -1, set: {} };
  function yaResuelto(k) {
    var ks = Object.keys(EN_LA_LECCION).concat(Object.keys(EN_LA_TAREA));
    if (ks.length !== hechos.n) {
      hechos.set = {};
      ks.forEach(function (c) { hechos.set[triDe(c)] = true; });
      hechos.n = ks.length;
    }
    return !!hechos.set[triDe(k)];
  }
  function ordenados(V) {
    return V.map(function (v) { return [v.x, v.y]; }).sort(function (p, q) { return p[0] - q[0] || p[1] - q[1]; });
  }
  function clave(V, que, pide) {
    return 'rn:' + ordenados(V).map(function (p) { return p[0] + ',' + p[1]; }).join(';') + ';' + que + (pide ? ';' + pide : '');
  }
  function queVertice(tipo, v) { return tipo + '@' + v.x + ',' + v.y; }
  function queLado(P, R) { return 'mediatriz@' + ordenados([P, R]).map(function (p) { return p[0] + ',' + p[1]; }).join('|'); }
  M.rectasNotables = {
    EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto,
    // Para escribir claves desde fuera: clave([{ x: -3, y: 4 }, { x: 1, y: 5 }, { x: 5, y: -3 }], 'baricentro', 'punto').
    clave: clave
  };

  /* ---------- Ensamble ---------- */
  // Se hace de cabeza: ningún número pasa del límite de su nivel (los subíndices y los exponentes no cuentan) y
  // ninguna fracción lleva un denominador mayor que 6.
  var LIMITE = { 1: 40, 2: 50, 3: 60 };
  function deCabeza(h, nivel) {
    var s = String(h), re = /class="fr__d[^"]*">(\d+)<\/span>/g, m;
    while ((m = re.exec(s))) if (+m[1] > 6) return false;
    var n = s.replace(/<(sub|sup)>[^<]*<\/(sub|sup)>/g, ' ').replace(/<[^>]+>/g, ' ').match(/\d+/g) || [];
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
    return s.replace(/<[^>]+>/g, '').length + (s.match(/class="fr"/g) || []).length + 2 * (s.match(/rn-p"/g) || []).length;
  }
  // Cabe en el reto: pregunta y enunciado juntos hasta 120, cada opción hasta 45 y el «porque» hasta 170.
  function cabeEnReto(e) {
    if (largo(e.meta.ask) + 1 + largo(e.enunciado) > 120) return false;
    for (var i = 0; i < e.opciones.length; i++) if (largo(e.opciones[i].val.h) > 45) return false;
    return largo(e.meta.pasos.join(' ')) <= 170;
  }
  // Reintenta hasta tener cuatro opciones, un triángulo que no esté en la lección ni en la tarea y, en el nivel 2, que
  // quepa en el reto. Si la lección y la tarea llegaran a tapar todas las versiones (sólo podría pasar con las de
  // concepto), repite una antes que dejar la práctica sin ejercicio: nunca devuelve null.
  function sinRepetir(arma) {
    return function (nivel) {
      nivel = nivel === 2 || nivel === 3 ? nivel : 1;
      var e = null, ultimo = null, cualquiera = null;
      for (var i = 0; i < 1500; i++) {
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
  M.rectasNotables.cabeEnReto = cabeEnReto;
  M.rectasNotables.largo = largo;
  // Los pasos dentro de la explicación de un error, sin negritas.
  function cola(pasos) { return ' ' + pasos.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }
  function falsa(lista, val, err) { if (val) lista.push({ val: val, err: err }); }

  /* ---------- Los triángulos de cada nivel ---------- */
  var LIM = { 1: 6, 2: 7, 3: 8 };
  var NUM = { 1: 4, 2: 5, 3: 6 }, DEN = { 1: 3, 2: 4, 3: 5 };
  var COEF = { 1: 6, 2: 8, 3: 10 }, CTE = { 1: 30, 2: 40, 3: 50 };
  // Una pendiente que se lee de cabeza (null: vertical).
  function sencilla(m, nivel) { return m === null || m.n === 0 || (Math.abs(m.n) <= NUM[nivel] && m.d <= DEN[nivel]); }
  // Una recta con coeficientes chicos.
  function chica(L, nivel) { return Math.abs(L.a) <= COEF[nivel] && Math.abs(L.b) <= COEF[nivel] && Math.abs(L.c) <= CTE[nivel]; }
  function dist2(P, R) { return (P.x - R.x) * (P.x - R.x) + (P.y - R.y) * (P.y - R.y); }
  function cruz(P, R, S) { return (R.x - P.x) * (S.y - P.y) - (R.y - P.y) * (S.x - P.x); }
  // Un triángulo de verdad: con área (no muy flaco), ángulos de 20° o más y, casi siempre, algún negativo.
  function buenTriangulo(V, nivel) {
    var lim = LIM[nivel];
    for (var i = 0; i < 3; i++) if (Math.abs(V[i].x) > lim || Math.abs(V[i].y) > lim) return false;
    if (Math.abs(cruz(V[0], V[1], V[2])) < 8) return false;
    for (i = 0; i < 3; i++) {
      var P = V[i], R = V[(i + 1) % 3], S = V[(i + 2) % 3];
      var ux = R.x - P.x, uy = R.y - P.y, vx = S.x - P.x, vy = S.y - P.y;
      if ((ux * vx + uy * vy) / Math.sqrt((ux * ux + uy * uy) * (vx * vx + vy * vy)) > 0.9397) return false;   // < 20°
    }
    if (V.every(function (v) { return v.x >= 0 && v.y >= 0; }) && coin(0.85)) return false;
    return true;
  }
  function triangulo(nivel) {
    var lim = LIM[nivel];
    for (var n = 0; n < 60; n++) {
      var V = [0, 1, 2].map(function () { return { x: rint(-lim, lim), y: rint(-lim, lim) }; });
      if (buenTriangulo(V, nivel)) return V;
    }
    return null;
  }
  // Con el lado de i a j horizontal o vertical (el caso de «x = …» y «y = …»).
  function trianguloConLadoRecto(nivel, i, j) {
    var lim = LIM[nivel];
    for (var n = 0; n < 60; n++) {
      var V = [0, 1, 2].map(function () { return { x: rint(-lim, lim), y: rint(-lim, lim) }; });
      if (coin()) V[j].y = V[i].y; else V[j].x = V[i].x;
      if (buenTriangulo(V, nivel)) return V;
    }
    return null;
  }
  function medioDe(P, R) { return qp(Q(P.x + R.x, 2), Q(P.y + R.y, 2)); }
  function enunciadoDe(V) { return ptoL('A', qv(V[0])) + ', ' + ptoL('B', qv(V[1])) + ' y ' + ptoL('C', qv(V[2])); }
  function nombreLado(i, j) { return i < j ? LETRAS[i] + LETRAS[j] : LETRAS[j] + LETRAS[i]; }
  // Un signo perdido al sustituir: el punto con sus coordenadas negativas en positivo (null si no tiene negativas).
  function sinSignos(P) {
    if (P.x.n >= 0 && P.y.n >= 0) return null;
    return qp(Q(Math.abs(P.x.n), P.x.d), Q(Math.abs(P.y.n), P.y.d));
  }
  var ERR_SIGNO = 'Perdiste un signo al sustituir: en y ' + MIN + ' ' + Y1 + ' = m(x ' + MIN + ' ' + X1 + '), una coordenada ' +
    'negativa va entre paréntesis, y menos por menos da más.';
  // El punto medio, con su cuenta en el nivel 1: «((1 + 5)/2, (5 + (−3))/2) = M(3, 1)».
  function pasoMedio(V, i, j, Mq, conCuenta) {
    var lado = nombreLado(i, j);
    if (!conCuenta) return 'El punto medio de ' + lado + ' es ' + ptoL('M', Mq) + '.';
    var P = qv(V[i]), R = qv(V[j]);
    return 'El punto medio de ' + lado + ': <span class="rn-pt">(' + fr(rac(P.x) + ' + ' + parQ(R.x), 2, true) + ',' + NB +
      fr(rac(P.y) + ' + ' + parQ(R.y), 2, true) + ')</span> = ' + ptoL('M', Mq) + '.';
  }
  // «AC: m = (…)/(…) = −⅓; la perpendicular, 3.»
  function pasoPerpendicular(V, i, j, nivel) {
    var P = qv(V[i]), R = qv(V[j]), m = pendiente(P, R), lado = nombreLado(i, j);
    if (m === null) return lado + ' es vertical: su perpendicular es horizontal.';
    if (m.n === 0) return lado + ' es horizontal: su perpendicular es vertical.';
    return 'La pendiente de ' + lado + ': ' + cuentaPendiente(P, R, false, nivel === 2) + '; la perpendicular, ' + rac(perpendicular(m)) + '.';
  }

  /* ================= rn-mediana: la mediana que sale de un vértice ================= */
  function armaMediana(nivel) {
    var pide = sorteo(nivel === 1 ? [['general', 2], ['medio', 0.8], ['pendiente', 1]]
      : nivel === 2 ? [['general', 2.2], ['pendiente', 0.9], ['medio', 0.4]]
      : [['general', 1.5], ['ymxb', 1.2], ['pendiente', 0.5]]);
    var V = null, w, i, j, Mq, m, L;
    for (var n = 0; n < 40 && !V; n++) {
      var T = triangulo(nivel);
      if (!T) continue;
      w = rint(0, 2); i = (w + 1) % 3; j = (w + 2) % 3;
      if (i > j) { var t = i; i = j; j = t; }
      // la mediana, la mediatriz y la altura del vértice, distintas: no está a la misma distancia de los otros dos
      if (dist2(T[w], T[i]) === dist2(T[w], T[j])) continue;
      Mq = medioDe(T[i], T[j]);
      if (!esEnteroP(Mq)) continue;
      m = pendiente(qv(T[w]), Mq);
      if (!sencilla(m, nivel) || (pide !== 'general' && (m === null || m.n === 0))) continue;
      L = porDos(qv(T[w]), Mq);
      if (!chica(L, nivel)) continue;
      V = T;
    }
    if (!V) return null;
    var W = qv(V[w]), U = qv(V[i]), X = qv(V[j]), nW = LETRAS[w], lado = nombreLado(i, j);
    var forma = pide === 'ymxb' ? 'ymxb' : 'general';
    var pasos = [pasoMedio(V, i, j, Mq, nivel === 1 && pide !== 'medio')];
    var ask, correcta, fijas = [], otras = [], respaldo = [], tail;
    var nx = resta(X.x, U.x), ny = resta(X.y, U.y), mLado = pendiente(U, X);
    if (pide === 'medio') {
      ask = 'El punto al que llega la mediana que sale de ' + nW;
      pasos = ['La mediana de ' + nW + ' llega a la mitad de ' + lado + '.', pasoMedio(V, i, j, Mq, true)];
      pasos[1] = pasos[1].replace(ptoL('M', Mq), negritas(ptoL('M', Mq)));
      tail = cola(pasos);
      correcta = valPunto(Mq);
      [[w, i], [w, j]].forEach(function (par) {
        falsa(otras, valPunto(medioDe(V[par[0]], V[par[1]])), 'Ése es el punto medio de ' + nombreLado(par[0], par[1]) +
          '. La mediana de ' + nW + ' llega al lado de enfrente, ' + lado + '.' + tail);
      });
      falsa(fijas, valPunto(qp(Q(V[i].x - V[j].x, 2), Q(V[i].y - V[j].y, 2))),
        'Para el punto medio se suman las coordenadas y se divide entre 2; restaste.' + tail);
      falsa(otras, valPunto(qp(V[i].x + V[j].x, V[i].y + V[j].y)), 'Falta dividir entre 2.' + tail);
      var G = qp(Q(V[0].x + V[1].x + V[2].x, 3), Q(V[0].y + V[1].y + V[2].y, 3));
      falsa(respaldo, valPunto(G), 'Ése es el baricentro, el promedio de los tres vértices. El punto medio de ' + lado +
        ' promedia sólo ' + LETRAS[i] + ' y ' + LETRAS[j] + '.' + tail);
    } else if (pide === 'pendiente') {
      ask = 'La pendiente de la mediana que sale de ' + nW;
      pasos.push('De ' + nW + ' a M: ' + cuentaPendiente(W, Mq, true) + '.');
      tail = cola(pasos);
      correcta = valQ(m);
      var mp = perpendicular(mLado);
      if (mp && mp.n !== 0) falsa(fijas, valQ(mp), 'Ésa es la pendiente perpendicular a ' + lado +
        ', la de la mediatriz y la altura. La mediana no tiene por qué ser perpendicular: va de ' + nW + ' a M.' + tail);
      if (mLado && mLado.n !== 0) falsa(otras, valQ(mLado), 'Ésa es la pendiente del lado ' + lado + '. La mediana va de ' +
        nW + ' a su punto medio.' + tail);
      falsa(otras, valQ(inv(m)), 'La volteaste: la pendiente es lo que cambia y entre lo que cambia x.' + tail);
      falsa(otras, valQ(neg(m)), 'Revisa los signos de las restas: arriba y abajo se resta en el mismo orden.' + tail);
    } else {
      ask = 'La ecuación de la mediana que sale de ' + nW;
      pasos.push(m === null || m.n === 0 ? 'De ' + nW + ' a M, ' + (m === null ? 'la x' : 'la y') + ' no cambia.'
        : 'De ' + nW + ' a M: ' + cuentaPendiente(W, Mq, false, nivel === 2) + '.');
      pasos.push(pasoRecta(W, m, L, forma));
      tail = cola(pasos);
      correcta = valRecta(L, forma);
      falsa(fijas, valRecta(porNormal(Mq, nx, ny), forma), 'Ésa es la mediatriz de ' + lado + ': pasa por M, pero es ' +
        'perpendicular a ' + lado + ' y no pasa por ' + nW + '. La mediana va de ' + nW + ' a M.' + tail);
      falsa(otras, valRecta(porNormal(W, nx, ny), forma), 'Ésa es la altura desde ' + nW + ': sale de ' + nW +
        ' perpendicular a ' + lado + ', pero no llega a M. La mediana no tiene por qué ser perpendicular.' + tail);
      falsa(otras, valRecta(porDos(U, X), forma), 'Ésa es la recta del lado ' + lado + '. La mediana sale de ' + nW +
        ' y llega a la mitad de ese lado.' + tail);
      falsa(otras, valRecta(porDos(U, medioDe(V[w], V[j])), forma), 'Ésa es la mediana que sale de ' + LETRAS[i] +
        '. La que se pide sale de ' + nW + '.' + tail);
      var Mmal = qp(Q(V[i].x - V[j].x, 2), Q(V[i].y - V[j].y, 2));
      if (!mismoPunto(Mmal, W)) falsa(otras, valRecta(porDos(W, Mmal), forma), 'Para el punto medio se suman las ' +
        'coordenadas y se divide entre 2; restaste.' + tail);
      var W2 = sinSignos(W);
      if (W2) falsa(otras, valRecta(porPendiente(W2, m), forma), ERR_SIGNO + tail);
      if (m !== null && m.n !== 0) falsa(respaldo, valRecta(porPendiente(W, inv(m)), forma), 'La pendiente salió ' +
        'volteada: es lo que cambia y entre lo que cambia x.' + tail);
    }
    return armar(enunciadoDe(V) + (forma === 'ymxb' ? ', en la forma y = mx + b' : ''), correcta,
      { fijas: fijas, otras: otras, respaldo: respaldo }, {
        ask: ask, texto: false, pasos: pasos,
        datos: { tipo: 'mediana', pide: pide, V: V, w: w, M: [claveQ(Mq.x), claveQ(Mq.y)], recta: L,
          claves: [clave(V, queVertice('mediana', V[w]), pide)] }
      }, nivel);
  }

  /* ================= rn-mediatriz: la mediatriz de un lado ================= */
  function armaMediatriz(nivel) {
    var pide = sorteo(nivel === 1 ? [['general', 2], ['pendiente', 1]]
      : nivel === 2 ? [['general', 2.2], ['pendiente', 0.8]]
      : [['general', 1.5], ['ymxb', 1.1], ['pendiente', 0.4]]);
    var recto = pide === 'general' && coin(nivel === 3 ? 0.12 : 0.2);
    var V = null, i, j, w, Mq, mLado, mp, L;
    for (var n = 0; n < 40 && !V; n++) {
      i = rint(0, 2); j = (i + rint(1, 2)) % 3;
      if (i > j) { var t = i; i = j; j = t; }
      w = 3 - i - j;
      var T = recto ? trianguloConLadoRecto(nivel, i, j) : triangulo(nivel);
      if (!T || dist2(T[w], T[i]) === dist2(T[w], T[j])) continue;
      Mq = medioDe(T[i], T[j]);
      if (nivel < 3 && !esEnteroP(Mq)) continue;
      mLado = pendiente(qv(T[i]), qv(T[j]));
      var esRecto = mLado === null || mLado.n === 0;
      if (esRecto !== recto) continue;
      mp = perpendicular(mLado);
      if (!sencilla(mLado, nivel) || !sencilla(mp, nivel)) continue;
      L = porPendiente(Mq, mp);
      if (!chica(L, nivel)) continue;
      V = T;
    }
    if (!V) return null;
    var W = qv(V[w]), U = qv(V[i]), X = qv(V[j]), nW = LETRAS[w], lado = nombreLado(i, j);
    var forma = pide === 'ymxb' ? 'ymxb' : 'general';
    var nx = resta(X.x, U.x), ny = resta(X.y, U.y);
    var ask, correcta, pasos, fijas = [], otras = [], respaldo = [], tail;
    if (pide === 'pendiente') {
      ask = 'La pendiente de la mediatriz de ' + lado;
      pasos = ['La pendiente de ' + lado + ': ' + cuentaPendiente(U, X, false, nivel === 2) + '.',
        'La perpendicular: la inversa, con el signo cambiado, ' + negritas(rac(mp)) + '.'];
      tail = cola(pasos);
      correcta = valQ(mp);
      falsa(fijas, valQ(neg(mLado)), 'Sólo le cambiaste el signo; también se voltea.' + tail);
      falsa(otras, valQ(inv(mLado)), 'Sólo la volteaste; también cambia de signo.' + tail);
      falsa(otras, valQ(mLado), 'Ésa es la pendiente del lado: la mediatriz es perpendicular a él.' + tail);
      falsa(respaldo, valQ(pendiente(W, Mq)), 'Ésa es la pendiente de la mediana desde ' + nW + ': une ' + nW +
        ' con el punto medio, pero no es perpendicular.' + tail);
    } else if (recto) {
      ask = 'La ecuación de la mediatriz de ' + lado;
      var horizontal = mLado !== null && mLado.n === 0;
      pasos = [pasoMedio(V, i, j, Mq, nivel === 1),
        lado + (horizontal ? ' es horizontal: su mediatriz es vertical y pasa por M, ' : ' es vertical: su mediatriz es horizontal y pasa por M, ') +
        negritas(verRecta(L, forma)) + '.'];
      tail = cola(pasos);
      correcta = valRecta(L, forma);
      falsa(fijas, valRecta(porDos(U, X), forma), 'Ésa es la recta del lado ' + lado + ', que es ' + (horizontal ? 'horizontal' : 'vertical') +
        '. La mediatriz es perpendicular a ella: ' + (horizontal ? 'vertical.' : 'horizontal.') + tail);
      falsa(otras, valRecta(porPendiente(W, mp), forma), 'Ésa pasa por ' + nW + ', el vértice de enfrente: es la altura desde ' +
        nW + '. La mediatriz pasa por el punto medio de ' + lado + '.' + tail);
      falsa(otras, valRecta(porDos(W, Mq), forma), 'Ésa es la mediana desde ' + nW + ': llega a M, pero no es perpendicular a ' + lado + '.' + tail);
      var suma2 = horizontal ? qp(V[i].x + V[j].x, 0) : qp(0, V[i].y + V[j].y);
      falsa(otras, valRecta(porPendiente(suma2, mp), forma), 'Falta dividir entre 2: el punto medio es el promedio.' + tail);
      var resta2 = horizontal ? qp(Q(V[j].x - V[i].x, 2), Q(0)) : qp(Q(0), Q(V[j].y - V[i].y, 2));
      falsa(otras, valRecta(porPendiente(resta2, mp), forma), 'Para el punto medio se suman las coordenadas; restaste.' + tail);
      falsa(respaldo, valRecta(horizontal ? recta(Q(0), Q(1), neg(Mq.x)) : recta(Q(1), Q(0), neg(Mq.y)), forma),
        'Cambiaste de eje: la mediatriz de un lado ' + (horizontal ? 'horizontal es vertical, x = …' : 'vertical es horizontal, y = …') + '.' + tail);
    } else {
      ask = 'La ecuación de la mediatriz de ' + lado;
      pasos = [pasoMedio(V, i, j, Mq, nivel === 1), pasoPerpendicular(V, i, j, nivel), pasoRecta(Mq, mp, L, forma, 'Por M')];
      tail = cola(pasos);
      correcta = valRecta(L, forma);
      falsa(fijas, valRecta(porPendiente(Mq, neg(mLado)), forma), 'Sólo le cambiaste el signo a la pendiente; también se voltea: ' +
        'la perpendicular de m es ' + MIN + '1/m.' + tail);
      falsa(otras, valRecta(porPendiente(Mq, inv(mLado)), forma), 'Sólo volteaste la pendiente; también cambia de signo.' + tail);
      falsa(otras, valRecta(porPendiente(W, mp), forma), 'Ésa pasa por ' + nW + ', el vértice de enfrente: es la altura desde ' +
        nW + '. La mediatriz pasa por el punto medio de ' + lado + '.' + tail);
      falsa(otras, valRecta(porDos(W, Mq), forma), 'Ésa es la mediana desde ' + nW + ': llega a M, pero no es perpendicular a ' + lado + '.' + tail);
      falsa(otras, valRecta(porDos(U, X), forma), 'Ésa es la recta del lado ' + lado + ': tiene su misma pendiente. La mediatriz es perpendicular.' + tail);
      var M2 = sinSignos(Mq);
      if (M2) falsa(otras, valRecta(porPendiente(M2, mp), forma), ERR_SIGNO + tail);
      var Mo = medioDe(V[w], V[i]);
      falsa(respaldo, valRecta(porNormal(Mo, resta(U.x, W.x), resta(U.y, W.y)), forma), 'Ésa es la mediatriz de ' +
        nombreLado(w, i) + '. La que se pide es la de ' + lado + '.' + tail);
    }
    return armar(enunciadoDe(V) + (forma === 'ymxb' ? ', en la forma y = mx + b' : ''), correcta,
      { fijas: fijas, otras: otras, respaldo: respaldo }, {
        ask: ask, texto: false, pasos: pasos,
        datos: { tipo: 'mediatriz', pide: pide, V: V, i: i, j: j, recto: recto, recta: L,
          claves: [clave(V, queLado(V[i], V[j]), pide)] }
      }, nivel);
  }

  /* ================= rn-altura: la altura que sale de un vértice ================= */
  function armaAltura(nivel) {
    var pide = sorteo(nivel === 1 ? [['general', 2], ['pendiente', 1]]
      : nivel === 2 ? [['general', 2.2], ['pendiente', 0.7], ['pie', 0.6]]
      : [['general', 1.4], ['ymxb', 1], ['pie', 0.9]]);
    var recto = pide === 'general' && coin(nivel === 3 ? 0.12 : 0.18);
    var V = null, w, i, j, Mq, mLado, mp, L, Llado, pie;
    for (var n = 0; n < 40 && !V; n++) {
      w = rint(0, 2); i = (w + 1) % 3; j = (w + 2) % 3;
      if (i > j) { var t = i; i = j; j = t; }
      var T = recto ? trianguloConLadoRecto(nivel, i, j) : triangulo(nivel);
      if (!T || dist2(T[w], T[i]) === dist2(T[w], T[j])) continue;
      mLado = pendiente(qv(T[i]), qv(T[j]));
      var esRecto = mLado === null || mLado.n === 0;
      if (esRecto !== recto) continue;
      mp = perpendicular(mLado);
      if (!sencilla(mLado, nivel) || !sencilla(mp, nivel)) continue;
      if (pide === 'pendiente' && (mp === null || mp.n === 0)) continue;
      L = porPendiente(qv(T[w]), mp);
      if (!chica(L, nivel)) continue;
      Llado = porDos(qv(T[i]), qv(T[j]));
      Mq = medioDe(T[i], T[j]);
      if (pide === 'pie') {
        pie = cruce(L, Llado);
        if (!pie || (nivel === 2 ? !esEnteroP(pie) : pie.x.d > 2 || pie.y.d > 2) || !chica(Llado, nivel)) continue;
        if (mismoPunto(pie, Mq)) continue;
      }
      V = T;
    }
    if (!V) return null;
    var W = qv(V[w]), U = qv(V[i]), X = qv(V[j]), nW = LETRAS[w], lado = nombreLado(i, j);
    var forma = pide === 'ymxb' ? 'ymxb' : 'general';
    var ask, correcta, pasos, fijas = [], otras = [], respaldo = [], tail;
    var otro = azar([i, j]), resto = 3 - w - otro;
    if (pide === 'pendiente') {
      ask = 'La pendiente de la altura que sale de ' + nW;
      pasos = ['La pendiente de ' + lado + ': ' + cuentaPendiente(U, X, false, nivel === 2) + '.',
        'La altura es perpendicular a ' + lado + ': ' + negritas(rac(mp)) + '.'];
      tail = cola(pasos);
      correcta = valQ(mp);
      falsa(fijas, valQ(neg(mLado)), 'Sólo le cambiaste el signo; también se voltea.' + tail);
      falsa(otras, valQ(inv(mLado)), 'Sólo la volteaste; también cambia de signo.' + tail);
      falsa(otras, valQ(mLado), 'Ésa es la pendiente del lado ' + lado + ': la altura es perpendicular a él.' + tail);
      var mMed = pendiente(W, Mq);
      if (mMed) falsa(respaldo, valQ(mMed), 'Ésa es la pendiente de la mediana desde ' + nW + ': va al punto medio, pero no es perpendicular.' + tail);
    } else if (pide === 'pie') {
      ask = 'El pie de la altura que sale de ' + nW;
      pasos = ['La altura desde ' + nW + ': ' + ecu(generalH(L)) + '.', 'La recta de ' + lado + ': ' + ecu(generalH(Llado)) + '.',
        'Se cruzan en ' + negritas(pto(pie)) + '.'];
      tail = cola(pasos);
      correcta = valPunto(pie);
      falsa(fijas, valPunto(Mq), 'Ése es el punto medio de ' + lado + '. La altura llega a ' + lado + ' en perpendicular, no a la mitad.' + tail);
      var H = cruce(L, porPendiente(qv(V[otro]), perpendicular(pendiente(qv(V[w]), qv(V[resto])))));
      if (H && !mismoPunto(H, pie)) falsa(otras, valPunto(H), 'Ése es el ortocentro, donde se cruzan dos alturas. El pie es donde la altura ' +
        'toca la recta de ' + lado + '.' + tail);
      if (mLado && mLado.n !== 0) {
        falsa(otras, valPunto(limpio(cruce(porPendiente(W, neg(mLado)), Llado))), 'La pendiente de la altura salió con sólo el signo cambiado; ' +
          'también se voltea.' + tail);
        falsa(otras, valPunto(limpio(cruce(porPendiente(W, inv(mLado)), Llado))), 'La pendiente de la altura salió sólo volteada; también ' +
          'cambia de signo.' + tail);
      }
      falsa(respaldo, valPunto(qp(pie.y, pie.x)), 'Revisa el sistema: ese punto no cumple las dos ecuaciones.' + tail);
      falsa(respaldo, valPunto(qp(neg(pie.x), pie.y)), 'Revisa los signos al despejar: ese punto no cumple las dos ecuaciones.' + tail);
    } else {
      ask = 'La ecuación de la altura que sale de ' + nW;
      pasos = [pasoPerpendicular(V, i, j, nivel), pasoRecta(W, mp, L, forma, 'Por ' + nW)];
      tail = cola(pasos);
      correcta = valRecta(L, forma);
      falsa(fijas, valRecta(porPendiente(Mq, mp), forma), 'Ésa pasa por el punto medio de ' + lado + ': es la mediatriz. La altura sale del ' +
        'vértice ' + nW + '.' + tail);
      if (!recto) {
        falsa(otras, valRecta(porPendiente(W, neg(mLado)), forma), 'Sólo le cambiaste el signo a la pendiente; también se voltea: la ' +
          'perpendicular de m es ' + MIN + '1/m.' + tail);
        falsa(otras, valRecta(porPendiente(W, inv(mLado)), forma), 'Sólo volteaste la pendiente; también cambia de signo.' + tail);
      }
      falsa(otras, valRecta(porPendiente(W, mLado), forma), 'Ésa es paralela a ' + lado + ', con su misma pendiente. La altura es ' +
        'perpendicular a ' + lado + '.' + tail);
      falsa(otras, valRecta(porDos(W, Mq), forma), 'Ésa es la mediana desde ' + nW + ': va al punto medio, pero no es perpendicular a ' +
        lado + '.' + tail);
      var Vo = qv(V[otro]), Vr = qv(V[resto]);
      falsa(otras, valRecta(porNormal(Vo, resta(Vr.x, W.x), resta(Vr.y, W.y)), forma), 'Ésa es la altura desde ' + LETRAS[otro] +
        '. La que se pide sale de ' + nW + '.' + tail);
      var W2 = sinSignos(W);
      if (W2) falsa(respaldo, valRecta(porPendiente(W2, mp), forma), ERR_SIGNO + tail);
    }
    return armar(enunciadoDe(V) + (forma === 'ymxb' ? ', en la forma y = mx + b' : ''), correcta,
      { fijas: fijas, otras: otras, respaldo: respaldo }, {
        ask: ask, texto: false, pasos: pasos,
        datos: { tipo: 'altura', pide: pide, V: V, w: w, recto: recto, recta: L,
          pie: pie && pide === 'pie' ? [claveQ(pie.x), claveQ(pie.y)] : null,
          claves: [clave(V, queVertice('altura', V[w]), pide)] }
      }, nivel);
  }

  /* ================= rn-centros: el baricentro, el circuncentro, el ortocentro y la circunferencia ================= */
  function baricentro(V) { return qp(Q(V[0].x + V[1].x + V[2].x, 3), Q(V[0].y + V[1].y + V[2].y, 3)); }
  // Las alturas (o las mediatrices) de un triángulo: la de cada vértice (o la del lado de enfrente).
  function alturaDe(V, k) {
    var a = (k + 1) % 3, b = (k + 2) % 3;
    return porNormal(qv(V[k]), Q(V[b].x - V[a].x), Q(V[b].y - V[a].y));
  }
  function mediatrizDe(V, k) {
    var a = (k + 1) % 3, b = (k + 2) % 3;
    return porNormal(medioDe(V[a], V[b]), Q(V[b].x - V[a].x), Q(V[b].y - V[a].y));
  }
  function ortocentro(V) { return cruce(alturaDe(V, 0), alturaDe(V, 1)); }
  function circuncentro(V) { return cruce(mediatrizDe(V, 0), mediatrizDe(V, 1)); }
  // Se lee de cabeza: coordenadas enteras (o con denominador de hasta 2, si se permite) y chicas.
  function centroLimpio(P, medios) {
    if (!P) return false;
    if (P.x.d > (medios ? 2 : 1) || P.y.d > (medios ? 2 : 1)) return false;
    return Math.abs(P.x.n / P.x.d) <= 12 && Math.abs(P.y.n / P.y.d) <= 12;
  }
  function anguloRecto(V) {
    for (var k = 0; k < 3; k++) {
      var a = (k + 1) % 3, b = (k + 2) % 3;
      if ((V[a].x - V[k].x) * (V[b].x - V[k].x) + (V[a].y - V[k].y) * (V[b].y - V[k].y) === 0) return k;
    }
    return -1;
  }
  // Los pasos de una cuenta del baricentro: «x = (−3 + 1 + 5)/3 = 1».
  function cuentaPromedio(letra, a, b, c) {
    var s = a + b + c, q = Q(s, 3);
    return letra + ' = ' + fr(num(a) + ' + ' + (b < 0 ? '(' + num(b) + ')' : num(b)) + ' + ' + (c < 0 ? '(' + num(c) + ')' : num(c)), 3, true) +
      ' = ' + (q.d === 3 && q.n === s ? rac(q) : (s % 3 === 0 && s !== 0 && Math.abs(s) !== 3 ? fr(num(s), 3) + ' = ' : '') + rac(q));
  }
  function armaCentros(nivel) {
    var tipo = sorteo(nivel === 1 ? [['baricentro', 1.6], ['rectoO', 1], ['rectoH', 1]]
      : nivel === 2 ? [['baricentro', 1], ['razon', 0.8], ['circun', 1.2], ['orto', 1.2], ['rectoO', 0.35], ['rectoH', 0.35]]
      : [['baricentro', 0.7], ['razon', 0.5], ['circun', 1], ['orto', 1], ['circunferencia', 1.2]]);
    if (tipo === 'baricentro' || tipo === 'razon') return armaBaricentro(nivel, tipo === 'razon');
    if (tipo === 'rectoO' || tipo === 'rectoH') return armaRecto(nivel, tipo === 'rectoO');
    if (tipo === 'orto') return armaOrto(nivel);
    return armaCircun(nivel, tipo === 'circunferencia');
  }

  function armaBaricentro(nivel, conRazon) {
    var V = null, G, w, i, j, Mq;
    for (var n = 0; n < 40 && !V; n++) {
      var T = triangulo(nivel);
      if (!T) continue;
      G = baricentro(T);
      if (nivel < 3 && !esEnteroP(G)) continue;
      if (nivel === 3 && esEnteroP(G) && coin(0.7)) continue;      // en el 3, casi siempre con tercios
      if (conRazon) {
        w = rint(0, 2); i = (w + 1) % 3; j = (w + 2) % 3;
        if (i > j) { var t = i; i = j; j = t; }
        Mq = medioDe(T[i], T[j]);
        if (!esEnteroP(Mq) || mismoPunto(Mq, qv(T[w]))) continue;
      }
      V = T;
    }
    if (!V) return null;
    var ask, pasos, fijas = [], otras = [], respaldo = [], tail, nW, lado;
    if (conRazon) {
      nW = LETRAS[w]; lado = nombreLado(i, j);
      var W = qv(V[w]);
      ask = 'El baricentro, con la razón 2 en la mediana que sale de ' + nW;
      var cuenta = function (letra, a, b) {
        var s = a.n + 2 * b.n;
        return letra + ' = ' + fr(num(a.n) + ' + 2 · ' + parQ(b), '1 + 2', true, true) + ' = ' + (Q(s, 3).d === 1 && s !== 0 && Math.abs(s) !== 3 ? fr(num(s), 3) + ' = ' : '') + rac(Q(s, 3));
      };
      pasos = [pasoMedio(V, i, j, Mq, false), 'De ' + nW + ' a M, con r = 2: ' + cuenta('x', W.x, Mq.x) + '; ' + cuenta('y', W.y, Mq.y) + '.',
        'El baricentro es ' + negritas(ptoL('G', G)) + '.'];
      tail = cola(pasos);
      falsa(fijas, valPunto(qp(Q(2 * W.x.n + Mq.x.n, 3), Q(2 * W.y.n + Mq.y.n, 3))), 'Contaste la razón 2 desde el punto medio: se ' +
        'cuenta desde el vértice ' + nW + '. G queda más cerca de M.' + tail);
      falsa(otras, valPunto(qp(Q(W.x.n + Mq.x.n, 2), Q(W.y.n + Mq.y.n, 2))), 'Ése es el punto medio de la mediana. G no está a la mitad: ' +
        'está a dos tercios, desde ' + nW + '.' + tail);
      falsa(otras, valPunto(Mq), 'Ése es M, el punto medio de ' + lado + ', donde acaba la mediana.' + tail);
      falsa(otras, valPunto(qp(Q(W.x.n + 2 * Mq.x.n, 2), Q(W.y.n + 2 * Mq.y.n, 2))), 'Abajo va 1 + r = 3, no 2.' + tail);
    } else {
      ask = 'El baricentro';
      pasos = [cuentaPromedio('x', V[0].x, V[1].x, V[2].x) + '.', cuentaPromedio('y', V[0].y, V[1].y, V[2].y) + '.',
        'El baricentro es ' + negritas(ptoL('G', G)) + '.'];
      tail = cola(pasos);
      var par = azar([[0, 1], [0, 2], [1, 2]]);
      falsa(fijas, valPunto(medioDe(V[par[0]], V[par[1]])), 'Promediaste sólo dos vértices: ése es el punto medio de ' +
        nombreLado(par[0], par[1]) + '. El baricentro promedia los tres.' + tail);
      var sx = V[0].x + V[1].x + V[2].x, sy = V[0].y + V[1].y + V[2].y;
      falsa(otras, valPunto(qp(Q(sx, 2), Q(sy, 2))), 'Son tres vértices: se divide entre 3, no entre 2.' + tail);
      falsa(otras, valPunto(qp(sx, sy)), 'Falta dividir entre 3: el baricentro es el promedio.' + tail);
      var negs = [];
      V.forEach(function (v, k) { if (v.x < 0) negs.push([k, 'x']); if (v.y < 0) negs.push([k, 'y']); });
      if (negs.length) {
        var c = azar(negs), V2 = V.map(function (v) { return { x: v.x, y: v.y }; });
        V2[c[0]][c[1]] = -V2[c[0]][c[1]];
        falsa(otras, valPunto(baricentro(V2)), 'Perdiste el signo de ' + sub(c[1], c[0] + 1) + IGUAL + num(V[c[0]][c[1]]) + ': ' +
          'en la suma va con su menos.' + tail);
      }
      var O = circuncentro(V), H = ortocentro(V);
      if (centroLimpio(O, nivel === 3) && !mismoPunto(O, G)) falsa(respaldo, valPunto(O), 'Ése es el circuncentro, el cruce de las ' +
        'mediatrices. El baricentro es el promedio de los vértices.' + tail);
      if (centroLimpio(H, nivel === 3) && !mismoPunto(H, G)) falsa(respaldo, valPunto(H), 'Ése es el ortocentro, el cruce de las ' +
        'alturas. El baricentro es el promedio de los vértices.' + tail);
    }
    return armar(enunciadoDe(V), valPunto(G), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: ask, texto: false, pasos: pasos,
      datos: { tipo: conRazon ? 'razon' : 'baricentro', V: V, w: conRazon ? w : null, G: [claveQ(G.x), claveQ(G.y)],
        claves: [clave(V, 'baricentro', conRazon ? 'razon' : 'punto')] }
    }, nivel);
  }

  // Un triángulo rectángulo con el punto medio de la hipotenusa entero: catetos u y v con u · v = 0.
  function trianguloRecto(nivel) {
    var lim = LIM[nivel];
    for (var n = 0; n < 80; n++) {
      var a = rint(-4, 4), b = rint(-4, 4);
      if (!a && !b) continue;
      var g = mcd(a, b), s = azar([1, 1, 2, -1, -1, -2, 3, -3]);
      var u = [a, b], v = [-b / g * s, a / g * s];
      var R = { x: rint(-lim + 1, lim - 1), y: rint(-lim + 1, lim - 1) };
      var P = { x: R.x + u[0], y: R.y + u[1] }, S = { x: R.x + v[0], y: R.y + v[1] };
      if ((P.x + S.x) % 2 !== 0 || (P.y + S.y) % 2 !== 0) continue;
      // el ángulo recto, en un vértice al azar
      var k = rint(0, 2), V = [];
      V[k] = R; V[(k + 1) % 3] = P; V[(k + 2) % 3] = S;
      if (buenTriangulo(V, nivel)) return { V: V, k: k };
    }
    return null;
  }
  function armaRecto(nivel, pideO) {
    var r = trianguloRecto(nivel);
    if (!r) return null;
    var V = r.V, k = r.k, a = (k + 1) % 3, b = (k + 2) % 3, nR = LETRAS[k];
    var hip = nombreLado(a, b), c1 = nombreLado(k, a), c2 = nombreLado(k, b);
    var O = medioDe(V[a], V[b]), H = qv(V[k]), G = baricentro(V);
    var m1 = pendiente(H, qv(V[a])), m2 = pendiente(H, qv(V[b]));
    var porque;
    if (m1 === null || m2 === null || m1.n === 0 || m2.n === 0) porque = c1 + ' y ' + c2 + ' son una horizontal y una vertical: el ángulo recto está en ' + nR + '.';
    else porque = c1 + ' tiene m = ' + rac(m1) + ' y ' + c2 + ', m = ' + rac(m2) + ': su producto es ' + MIN + '1, y el ángulo recto está en ' + nR + '.';
    var pasos, fijas = [], otras = [], respaldo = [], tail, correcta, ask;
    if (pideO) {
      ask = 'El circuncentro';
      pasos = [porque, 'El circuncentro es el punto medio de la hipotenusa, ' + hip + ': ' + negritas(ptoL('O', O)) + '.'];
      tail = cola(pasos);
      correcta = valPunto(O);
      falsa(fijas, valPunto(H), 'Ése es el ortocentro: el vértice del ángulo recto. El circuncentro es el punto medio de la hipotenusa.' + tail);
      falsa(otras, valPunto(medioDe(V[k], V[a])), 'Ése es el punto medio del cateto ' + c1 + '. El circuncentro es el de la hipotenusa, ' + hip + '.' + tail);
      falsa(otras, valPunto(medioDe(V[k], V[b])), 'Ése es el punto medio del cateto ' + c2 + '. El circuncentro es el de la hipotenusa, ' + hip + '.' + tail);
      falsa(otras, valPunto(G), 'Ése es el baricentro, el promedio de los tres vértices.' + tail);
    } else {
      ask = 'El ortocentro';
      pasos = [porque, 'Los catetos ' + c1 + ' y ' + c2 + ' son dos de las alturas, y se cruzan en ' + nR + ': ' + negritas(ptoL('H', H)) + '.'];
      tail = cola(pasos);
      correcta = valPunto(H);
      falsa(fijas, valPunto(O), 'Ése es el circuncentro, el punto medio de la hipotenusa. El ortocentro es el vértice del ángulo recto.' + tail);
      falsa(otras, valPunto(qv(V[a])), 'En ' + LETRAS[a] + ' el ángulo no es recto. Las alturas se cruzan en el vértice del ángulo recto, ' + nR + '.' + tail);
      falsa(otras, valPunto(qv(V[b])), 'En ' + LETRAS[b] + ' el ángulo no es recto. Las alturas se cruzan en el vértice del ángulo recto, ' + nR + '.' + tail);
      falsa(otras, valPunto(G), 'Ése es el baricentro, el promedio de los tres vértices.' + tail);
      falsa(respaldo, valPunto(medioDe(V[k], V[a])), 'Ése es el punto medio del cateto ' + c1 + '.' + tail);
    }
    return armar(enunciadoDe(V), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: ask, texto: false, pasos: pasos,
      datos: { tipo: pideO ? 'rectoO' : 'rectoH', V: V, recto: k, claves: [clave(V, pideO ? 'circuncentro' : 'ortocentro', 'punto')] }
    }, nivel);
  }

  // Dos rectas que se leen de cabeza (y la tercera, para comprobar): las alturas o las mediatrices que sirven.
  function rectasUtiles(V, nivel, deMediatriz) {
    var lista = [];
    for (var k = 0; k < 3; k++) {
      var a = (k + 1) % 3, b = (k + 2) % 3;
      var m = pendiente(qv(V[a]), qv(V[b])), mp = perpendicular(m);
      if (!sencilla(m, nivel) || !sencilla(mp, nivel)) continue;
      if (deMediatriz && nivel < 3 && !esEnteroP(medioDe(V[a], V[b]))) continue;
      var L = deMediatriz ? mediatrizDe(V, k) : alturaDe(V, k);
      if (chica(L, nivel)) lista.push({ k: k, L: L });
    }
    return lista;
  }
  // Las dos ecuaciones, su cruce y, en los niveles 1 y 3, la comprobación en la tercera.
  function pasosCruce(nombre, dos, tercera, P, letra, nivel) {
    var pasos = dos.map(function (r) { return nombre(r.k) + ': ' + ecu(generalH(r.L)) + '.'; });
    pasos.push('Se cruzan en ' + negritas(ptoL(letra, P)) + '.');
    if (nivel !== 2 && tercera) {
      var L = tercera.L, n3 = nombre(tercera.k);
      pasos.push('Comprueba en la ' + n3.charAt(0).toLowerCase() + n3.slice(1) + ', ' + ecu(generalH(L)) + ': ' +
        (L.a === 0 || L.b === 0 ? 'también pasa por ' + ptoL(letra, P) + '.' : ecu(sustituye(L, P)) + '.'));
    }
    return pasos;
  }
  // «1 − 2 · (−1) − 3 = 0»: la recta con el punto sustituido.
  function sustituye(L, P) {
    var s = '';
    [[L.a, P.x], [L.b, P.y]].forEach(function (t) {
      if (!t[0]) return;
      var a = Math.abs(t[0]), v = (a === 1 ? '' : a + ' · ') + parQ(t[1]);
      s += s ? (t[0] < 0 ? ' ' + MIN + ' ' : ' + ') + v : (t[0] < 0 ? MIN : '') + v;
    });
    if (L.c) s += (L.c < 0 ? ' ' + MIN + ' ' : ' + ') + Math.abs(L.c);
    return s + ' = 0';
  }
  var R2S = { 2: [5, 10, 13, 17, 20, 25], 3: [10, 13, 17, 20, 25, 26, 29] };
  var EN_CIRCULO = {};
  function enCirculo(r2) {
    if (!EN_CIRCULO[r2]) {
      var l = [], r = Math.floor(Math.sqrt(r2));
      for (var a = -r; a <= r; a++) for (var b = -r; b <= r; b++) if (a * a + b * b === r2) l.push([a, b]);
      EN_CIRCULO[r2] = l;
    }
    return EN_CIRCULO[r2];
  }
  function armaCircun(nivel, pideCirc) {
    var V = null, O, r2, dos, tercera;
    for (var n = 0; n < 60 && !V; n++) {
      O = { x: rint(-3, 3), y: rint(-3, 3) };
      r2 = azar(R2S[nivel]);
      var T = barajar(enCirculo(r2)).slice(0, 3).map(function (o) { return { x: O.x + o[0], y: O.y + o[1] }; });
      if (!buenTriangulo(T, nivel) || anguloRecto(T) >= 0) continue;
      var utiles = barajar(rectasUtiles(T, nivel, true));
      if (utiles.length < 2) continue;
      dos = utiles.slice(0, 2);
      var k3 = 3 - dos[0].k - dos[1].k;
      tercera = { k: k3, L: mediatrizDe(T, k3) };
      V = T;
    }
    if (!V) return null;
    var Oq = qv(O), nombre = function (k) { return 'Mediatriz de ' + nombreLado((k + 1) % 3, (k + 2) % 3); };
    var pasos = pasosCruce(nombre, dos, tercera, Oq, 'O', nivel), fijas = [], otras = [], respaldo = [], tail, correcta, ask;
    var G = baricentro(V), H = ortocentro(V);
    if (pideCirc) {
      ask = 'La circunferencia que pasa por los tres vértices';
      var dx = V[0].x - O.x, dy = V[0].y - O.y;
      pasos = pasos.slice(0, 3);
      pasos.push('El radio, de O a A: ' + 'r<sup>2</sup> = ' + (dx < 0 ? '(' + num(dx) + ')' : num(dx)) + '<sup>2</sup> + ' +
        (dy < 0 ? '(' + num(dy) + ')' : num(dy)) + '<sup>2</sup> = ' + r2 + '.');
      pasos.push('La circunferencia: ' + negritas(ecu(circH(Oq, Q(r2)))) + '.');
      tail = cola(pasos);
      correcta = valCirc(Oq, Q(r2));
      if (O.x !== 0 || O.y !== 0) falsa(fijas, valCirc(qp(-O.x, -O.y), Q(r2)), 'En (x ' + MIN + ' h)<sup>2</sup> + (y ' + MIN + ' k)<sup>2</sup>, ' +
        'el centro va con el signo cambiado: con O' + pto(Oq) + ' quedan ' + cuadH('x', Oq.x) + ' y ' + cuadH('y', Oq.y) + '.' + tail);
      if (O.x !== 0 && O.y !== 0) falsa(otras, valCirc(qp(O.x, -O.y), Q(r2)), 'Se perdió un signo del centro: con k' + IGUAL + num(O.y) +
        ' queda ' + cuadH('y', Oq.y) + '.' + tail);
      var r = Math.round(Math.sqrt(r2));
      if (r * r === r2) falsa(otras, valCirc(Oq, Q(r)), 'A la derecha va el radio al cuadrado: r<sup>2</sup>' + IGUAL + r2 + ', no ' + r + '.' + tail);
      var gr2 = suma(mul(resta(Q(V[0].x), G.x), resta(Q(V[0].x), G.x)), mul(resta(Q(V[0].y), G.y), resta(Q(V[0].y), G.y)));
      if (!mismoPunto(G, Oq)) falsa(otras, valCirc(G, gr2), 'Ése es un círculo con centro en el baricentro. El centro es el ' +
        'circuncentro, el cruce de las mediatrices.' + tail);
      var Mm = medioDe(V[0], V[1]);
      var mr2 = suma(mul(resta(Mm.x, Oq.x), resta(Mm.x, Oq.x)), mul(resta(Mm.y, Oq.y), resta(Mm.y, Oq.y)));
      if (mr2.n !== 0) falsa(otras, valCirc(Oq, mr2), 'El radio llega a un vértice, no al punto medio de un lado.' + tail);
      if (centroLimpio(H, true) && !mismoPunto(H, Oq)) {
        var hr2 = suma(mul(resta(Q(V[0].x), H.x), resta(Q(V[0].x), H.x)), mul(resta(Q(V[0].y), H.y), resta(Q(V[0].y), H.y)));
        falsa(respaldo, valCirc(H, hr2), 'Ése es un círculo con centro en el ortocentro. El centro es el circuncentro.' + tail);
      }
    } else {
      ask = 'El circuncentro';
      tail = cola(pasos);
      correcta = valPunto(Oq);
      if (centroLimpio(H, nivel === 3) && !mismoPunto(H, Oq)) falsa(fijas, valPunto(H), 'Ése es el ortocentro, el cruce de las alturas. ' +
        'El circuncentro es el cruce de las mediatrices.' + tail);
      if (centroLimpio(G, nivel === 3) && !mismoPunto(G, Oq)) falsa(otras, valPunto(G), 'Ése es el baricentro, el cruce de las medianas.' + tail);
      var malas = dos.map(function (r) {
        var a = (r.k + 1) % 3, b = (r.k + 2) % 3, m = pendiente(qv(V[a]), qv(V[b]));
        return m === null || m.n === 0 ? null : porPendiente(medioDe(V[a], V[b]), neg(m));
      });
      if (malas[0] && malas[1]) falsa(otras, valPunto(limpio(cruce(malas[0], malas[1]))), 'Las mediatrices salieron con la pendiente con sólo el ' +
        'signo cambiado; la perpendicular de m es ' + MIN + '1/m.' + tail);
      var lados = [0, 1, 2].map(function (k) { return medioDe(V[(k + 1) % 3], V[(k + 2) % 3]); });
      var Mx = azar(lados.filter(function (P) { return esEnteroP(P); }) || []) || null;
      if (Mx) falsa(otras, valPunto(Mx), 'Ése es el punto medio de un lado: por ahí pasa una mediatriz, pero el circuncentro es el cruce de dos.' + tail);
      falsa(respaldo, valPunto(qp(Oq.y, Oq.x)), 'Revisa el sistema: ese punto no cumple las dos ecuaciones.' + tail);
      falsa(respaldo, valPunto(qp(neg(Oq.x), Oq.y)), 'Revisa los signos al despejar: ese punto no cumple las dos ecuaciones.' + tail);
    }
    return armar(enunciadoDe(V), correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: ask, texto: false, pasos: pasos,
      datos: { tipo: pideCirc ? 'circunferencia' : 'circun', V: V, O: [O.x, O.y], r2: r2, usadas: dos.map(function (r) { return r.k; }),
        claves: [clave(V, pideCirc ? 'circunferencia' : 'circuncentro', pideCirc ? 'ecuacion' : 'punto')] }
    }, nivel);
  }
  function armaOrto(nivel) {
    var V = null, H, dos, tercera;
    for (var n = 0; n < 120 && !V; n++) {
      var T = triangulo(nivel);
      if (!T || anguloRecto(T) >= 0) continue;
      H = ortocentro(T);
      if (!centroLimpio(H, nivel === 3)) continue;
      if (nivel === 3 && esEnteroP(H) && coin(0.4)) continue;
      var utiles = barajar(rectasUtiles(T, nivel, false));
      if (utiles.length < 2) continue;
      dos = utiles.slice(0, 2);
      var k3 = 3 - dos[0].k - dos[1].k;
      tercera = { k: k3, L: alturaDe(T, k3) };
      V = T;
    }
    if (!V) return null;
    var nombre = function (k) { return 'Altura desde ' + LETRAS[k]; };
    var pasos = pasosCruce(nombre, dos, tercera, H, 'H', nivel), fijas = [], otras = [], respaldo = [];
    var tail = cola(pasos), O = circuncentro(V), G = baricentro(V);
    if (centroLimpio(O, nivel === 3) && !mismoPunto(O, H)) falsa(fijas, valPunto(O), 'Ése es el circuncentro, el cruce de las mediatrices. ' +
      'El ortocentro es el cruce de las alturas.' + tail);
    if (centroLimpio(G, nivel === 3) && !mismoPunto(G, H)) falsa(otras, valPunto(G), 'Ése es el baricentro, el cruce de las medianas.' + tail);
    var malas = dos.map(function (r) {
      var a = (r.k + 1) % 3, b = (r.k + 2) % 3, m = pendiente(qv(V[a]), qv(V[b]));
      return m === null || m.n === 0 ? null : porPendiente(qv(V[r.k]), neg(m));
    });
    if (malas[0] && malas[1]) falsa(otras, valPunto(limpio(cruce(malas[0], malas[1]))), 'Las alturas salieron con la pendiente con sólo el signo ' +
      'cambiado; la perpendicular de m es ' + MIN + '1/m.' + tail);
    var r0 = dos[0], a0 = (r0.k + 1) % 3, b0 = (r0.k + 2) % 3;
    var pie = cruce(r0.L, porDos(qv(V[a0]), qv(V[b0])));
    if (limpio(pie) && !mismoPunto(pie, H)) falsa(otras, valPunto(pie), 'Ése es el pie de la altura desde ' + LETRAS[r0.k] + ', donde toca el lado ' +
      'de enfrente. El ortocentro es donde se cruzan dos alturas.' + tail);
    falsa(respaldo, valPunto(qp(H.y, H.x)), 'Revisa el sistema: ese punto no cumple las dos ecuaciones.' + tail);
    falsa(respaldo, valPunto(qp(neg(H.x), H.y)), 'Revisa los signos al despejar: ese punto no cumple las dos ecuaciones.' + tail);
    return armar(enunciadoDe(V), valPunto(H), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: 'El ortocentro', texto: false, pasos: pasos,
      datos: { tipo: 'orto', V: V, H: [claveQ(H.x), claveQ(H.y)], usadas: dos.map(function (r) { return r.k; }),
        claves: [clave(V, 'ortocentro', 'punto')] }
    }, nivel);
  }

  /* ================= rn-ideas: de concepto ================= */
  // Cada idea: en qué niveles sale, la pregunta, el enunciado, la buena, las falsas con su porqué y el paso.
  var G_FORMULA = 'G' + IGUAL + '<span class="rn-pt">(' + fr(X1 + ' + ' + sub('x', 2) + ' + ' + sub('x', 3), 3, true) + ',' + NB +
    fr(Y1 + ' + ' + sub('y', 2) + ' + ' + sub('y', 3), 3, true) + ')</span>';
  var IDEAS = [
    { id: 'recta-mediatriz', niveles: [1, 3], ask: 'Qué recta es', enun: 'Pasa por el punto medio de un lado y es perpendicular a él.',
      bien: 'La mediatriz', mal: [
        ['La mediana', 'La mediana también llega al punto medio, pero sale del vértice de enfrente y en general no es perpendicular.'],
        ['La altura', 'La altura es perpendicular al lado, pero sale del vértice de enfrente, no del punto medio.'],
        ['La recta del lado', 'La recta del lado pasa por su punto medio, pero no es perpendicular a sí misma.']],
      paso: 'La mediatriz de un lado pasa por su punto medio y es perpendicular a él.' },
    { id: 'recta-mediana', niveles: [1, 3], ask: 'Qué recta es', enun: 'Sale de un vértice y llega al punto medio del lado de enfrente.',
      bien: 'La mediana', mal: [
        ['La mediatriz', 'La mediatriz pasa por el punto medio, pero no sale del vértice: es perpendicular al lado.'],
        ['La altura', 'La altura sale del vértice, pero llega en perpendicular al lado, no a su punto medio.'],
        ['La recta de un lado', 'Un lado une dos vértices; esta recta une un vértice con el punto medio de enfrente.']],
      paso: 'La mediana va de un vértice al punto medio del lado de enfrente.' },
    { id: 'recta-altura', niveles: [1, 3], ask: 'Qué recta es', enun: 'Sale de un vértice y es perpendicular al lado de enfrente.',
      bien: 'La altura', mal: [
        ['La mediana', 'La mediana sale del vértice, pero va al punto medio y en general no es perpendicular.'],
        ['La mediatriz', 'La mediatriz es perpendicular, pero pasa por el punto medio del lado, no por el vértice.'],
        ['La recta de un lado', 'Un lado une dos vértices; la altura sale de uno y llega en perpendicular al lado de enfrente.']],
      paso: 'La altura sale de un vértice y es perpendicular al lado de enfrente.' },
    { id: 'cruce-medianas', niveles: [1], ask: 'Qué centro es', enun: 'El punto donde se cruzan las tres medianas.',
      bien: 'El baricentro', mal: [
        ['El circuncentro', 'El circuncentro es el cruce de las mediatrices.'],
        ['El ortocentro', 'El ortocentro es el cruce de las alturas.'],
        ['El punto medio de un lado', 'Cada mediana llega a un punto medio, pero las tres se cruzan adentro, en el baricentro.']],
      paso: 'Las tres medianas se cruzan en el baricentro, G.' },
    { id: 'cruce-mediatrices', niveles: [1], ask: 'Qué centro es', enun: 'El punto donde se cruzan las tres mediatrices.',
      bien: 'El circuncentro', mal: [
        ['El baricentro', 'El baricentro es el cruce de las medianas.'],
        ['El ortocentro', 'El ortocentro es el cruce de las alturas.'],
        ['El punto medio de un lado', 'Cada mediatriz pasa por un punto medio, pero las tres se cruzan en el circuncentro.']],
      paso: 'Las tres mediatrices se cruzan en el circuncentro, O.' },
    { id: 'cruce-alturas', niveles: [1], ask: 'Qué centro es', enun: 'El punto donde se cruzan las tres alturas.',
      bien: 'El ortocentro', mal: [
        ['El baricentro', 'El baricentro es el cruce de las medianas.'],
        ['El circuncentro', 'El circuncentro es el cruce de las mediatrices.'],
        ['Un vértice', 'Las alturas se cruzan en un vértice sólo en un triángulo rectángulo.']],
      paso: 'Las tres alturas se cruzan en el ortocentro, H.' },
    { id: 'equidista', niveles: [1, 2], ask: 'Qué centro es', enun: 'Está a la misma distancia de los tres vértices.',
      bien: 'El circuncentro', mal: [
        ['El baricentro', 'El baricentro es el promedio de los vértices; en general no está a la misma distancia de los tres.'],
        ['El ortocentro', 'El ortocentro es el cruce de las alturas; en general no está a la misma distancia de los tres.'],
        ['El punto medio de un lado', 'El punto medio está a la misma distancia de dos vértices, no de los tres.']],
      paso: 'Cada mediatriz está a la misma distancia de dos vértices; su cruce, el circuncentro, de los tres.' },
    { id: 'adentro', niveles: [1, 2], ask: 'Qué centro es', enun: 'Siempre queda adentro del triángulo, sea como sea el triángulo.',
      bien: 'El baricentro', mal: [
        ['El circuncentro', 'En un obtusángulo, el circuncentro queda afuera.'],
        ['El ortocentro', 'En un obtusángulo, el ortocentro queda afuera.'],
        ['Ninguno: depende del triángulo', 'El baricentro siempre queda adentro: las medianas van por dentro del triángulo.']],
      paso: 'Las medianas van por dentro del triángulo, así que el baricentro siempre queda adentro.' },
    { id: 'promedio', niveles: [1, 2], ask: 'Qué es el baricentro', enun: 'Con las coordenadas de los tres vértices.',
      bien: 'El promedio de los tres vértices', mal: [
        ['El promedio de dos vértices', 'El promedio de dos vértices es el punto medio de un lado.'],
        ['La suma de los tres vértices', 'Falta dividir entre 3.'],
        ['La suma de los tres, entre 2', 'Son tres vértices: se divide entre 3, no entre 2.']],
      paso: G_FORMULA + ': el promedio de los tres vértices.' },
    { id: 'circunferencia', niveles: [2, 3], ask: 'Qué centro es', enun: 'El centro de la circunferencia que pasa por los tres vértices.',
      bien: 'El circuncentro', mal: [
        ['El baricentro', 'El baricentro casi nunca está a la misma distancia de los tres vértices.'],
        ['El ortocentro', 'El ortocentro casi nunca está a la misma distancia de los tres vértices.'],
        ['El punto medio del lado más largo', 'Sólo en un triángulo rectángulo: ahí el circuncentro es el punto medio de la hipotenusa.']],
      paso: 'El circuncentro está a la misma distancia de los tres vértices: es el centro de esa circunferencia.' },
    { id: 'lapiz', niveles: [2, 3], ask: 'Dónde se equilibra', enun: 'Un triángulo de cartón, sobre la punta de un lápiz.',
      bien: 'En el baricentro', mal: [
        ['En el circuncentro', 'El circuncentro es el centro de la circunferencia por los vértices, no el punto de equilibrio.'],
        ['En el ortocentro', 'El ortocentro es el cruce de las alturas, no el punto de equilibrio.'],
        ['En el punto medio de un lado', 'Apoyado en un lado, el triángulo se cae: se equilibra en el baricentro, adentro.']],
      paso: 'Un triángulo recortado se equilibra en su baricentro, el promedio de sus tres vértices.' },
    { id: 'recto-orto', niveles: [2, 3], ask: 'Dónde queda el ortocentro', enun: 'En un triángulo rectángulo.',
      bien: 'En el vértice del ángulo recto', mal: [
        ['A la mitad de la hipotenusa', 'Ahí queda el circuncentro de un triángulo rectángulo.'],
        ['Afuera del triángulo', 'Afuera queda en un obtusángulo.'],
        ['A la mitad de un cateto', 'Los catetos son dos de las alturas: se cruzan en su vértice común, el del ángulo recto.']],
      paso: 'Los dos catetos son alturas y se cruzan en el vértice del ángulo recto: ahí está el ortocentro.' },
    { id: 'recto-circun', niveles: [2, 3], ask: 'Dónde queda el circuncentro', enun: 'En un triángulo rectángulo.',
      bien: 'A la mitad de la hipotenusa', mal: [
        ['En el vértice del ángulo recto', 'Ahí queda el ortocentro de un triángulo rectángulo.'],
        ['Afuera del triángulo', 'Afuera queda en un obtusángulo.'],
        ['A la mitad de un cateto', 'El punto medio de un cateto no está a la misma distancia de los tres vértices.']],
      paso: 'En un triángulo rectángulo, el circuncentro es el punto medio de la hipotenusa.' },
    { id: 'obtuso', niveles: [2, 3], ask: 'Dónde quedan', enun: 'El circuncentro y el ortocentro de un triángulo obtusángulo.',
      bien: 'Afuera del triángulo', mal: [
        ['Adentro del triángulo', 'Adentro quedan en un acutángulo.'],
        ['Sobre el lado más largo', 'Sobre el lado más largo queda el circuncentro de un rectángulo, no de un obtusángulo.'],
        ['En el vértice del ángulo obtuso', 'En un vértice queda el ortocentro de un rectángulo, en el del ángulo recto.']],
      paso: 'En un obtusángulo, el circuncentro y el ortocentro quedan afuera. No es un error de cuentas.' },
    { id: 'razon', niveles: [2, 3], ask: 'En qué razón parte el baricentro cada mediana', enun: 'Contada desde el vértice.',
      bien: '2 a 1', mal: [
        ['1 a 2', 'Ésa es contada desde el punto medio: del vértice al baricentro hay el doble.'],
        ['1 a 1', 'El baricentro no está a la mitad de la mediana: está a dos tercios desde el vértice.'],
        ['3 a 1', 'Del vértice al baricentro hay dos tercios de la mediana, y de ahí al punto medio, un tercio: 2 a 1.']],
      paso: 'El baricentro queda a dos tercios de cada mediana, desde el vértice: la parte en razón 2, o 2 a 1.' },
    { id: 'cuantas', niveles: [2, 3], ask: 'Cuántas rectas hacen falta', enun: 'Para encontrar con ecuaciones el cruce de las tres alturas.',
      bien: 'Dos; la tercera sirve para comprobar', mal: [
        ['Las tres, siempre', 'Con dos ya sale el punto: es un sistema de dos ecuaciones. La tercera comprueba.'],
        ['Una sola', 'Con una sola recta no hay cruce: hace falta otra.'],
        ['Ninguna: se mide en la figura', 'En la figura sólo se ve aproximado; el cruce exacto sale del sistema.']],
      paso: 'Bastan dos: su sistema da el cruce. La tercera pasa por el mismo punto y sirve para comprobar.' },
    { id: 'mediatriz-equidista', niveles: [2, 3], ask: 'Qué cumplen sus puntos', enun: 'Los puntos de la mediatriz de un lado.',
      bien: 'Están a la misma distancia de sus extremos', mal: [
        ['Están a la misma distancia de los vértices', 'Sólo el circuncentro, el cruce de las tres mediatrices, está a la misma distancia de los tres.'],
        ['Tienen la misma pendiente que el lado', 'La mediatriz es perpendicular al lado.'],
        ['Están todos a la mitad del lado', 'Sólo uno está a la mitad del lado: el punto medio.']],
      paso: 'Cada punto de la mediatriz de un lado está a la misma distancia de sus dos extremos.' }
  ];
  // La pendiente perpendicular a la de un lado: la de su mediatriz o la de la altura que le llega.
  var PENDIENTES = [[2, 1], [3, 1], [4, 1], [5, 1], [-2, 1], [-3, 1], [-4, 1], [-5, 1], [1, 2], [1, 3], [1, 4], [1, 5], [-1, 2],
    [-1, 3], [-1, 4], [-1, 5], [2, 3], [3, 2], [-2, 3], [-3, 2], [3, 4], [4, 3], [-3, 4], [-4, 3], [2, 5], [5, 2], [-2, 5], [-5, 2],
    [3, 5], [5, 3], [-3, 5], [-5, 3], [4, 5], [5, 4], [-4, 5], [-5, 4]];
  function armaIdeas(nivel) {
    var lista = IDEAS.filter(function (d) { return d.niveles.indexOf(nivel) >= 0; });
    if (nivel > 1 && coin(0.3)) {
      var p = azar(PENDIENTES), m = Q(p[0], p[1]), mp = neg(inv(m)), deMediatriz = coin();
      var pasos = ['La perpendicular de ' + rac(m) + ' es la inversa con el signo cambiado: ' + negritas(rac(mp)) + '.',
        'Comprueba: ' + rac(m) + ' · ' + parQ(mp) + ' = ' + MIN + '1.'];
      var tail = cola(pasos);
      return armar(deMediatriz ? 'Un lado con pendiente ' + rac(m) + '.' : 'El lado de enfrente tiene pendiente ' + rac(m) + '.', valQ(mp), {
        fijas: [{ val: valQ(neg(m)), err: 'Sólo le cambiaste el signo; también se voltea.' + tail },
          { val: valQ(inv(m)), err: 'Sólo la volteaste; también cambia de signo.' + tail },
          { val: valQ(m), err: 'Ésa es la pendiente del lado; ' + (deMediatriz ? 'la mediatriz' : 'la altura') + ' es perpendicular a él.' + tail }]
      }, {
        ask: deMediatriz ? 'La pendiente de su mediatriz' : 'La pendiente de la altura que le llega', texto: false, pasos: pasos,
        datos: { tipo: 'perp', m: claveQ(m), claves: ['texto:perp:' + claveQ(m)] }
      }, nivel);
    }
    var d = azar(lista);
    var paso = [d.paso];
    var cola2 = cola(paso);
    return armar(d.enun, vTxt(d.bien), {
      fijas: d.mal.map(function (x) { return { val: vTxt(x[0]), err: x[1] + cola2 }; })
    }, {
      ask: d.ask, texto: true, pasos: paso,
      datos: { tipo: 'idea', id: d.id, claves: ['texto:' + d.id] }
    }, nivel);
  }

  M.GENERADORES['rn-mediana'] = sinRepetir(armaMediana);
  M.GENERADORES['rn-mediatriz'] = sinRepetir(armaMediatriz);
  M.GENERADORES['rn-altura'] = sinRepetir(armaAltura);
  M.GENERADORES['rn-centros'] = sinRepetir(armaCentros);
  M.GENERADORES['rn-ideas'] = sinRepetir(armaIdeas);
})();
