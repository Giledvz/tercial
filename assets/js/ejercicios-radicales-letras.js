/*
 * ejercicios-radicales-letras.js — generadores de la semana 36 (Matemáticas): los radicales con letras. Sacar de la
 * raíz, sumar y restar los semejantes, multiplicarlos y racionalizar (con un término abajo y, con el conjugado, con un
 * binomio), para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cinco
 * generadores, con tres niveles cada uno. La notación es la de la lección: las letras valen positivo (√(x²) = x); un
 * resultado se escribe con el coeficiente, las letras de afuera y la raíz con su techo, 3x√(2x); nada que se pueda
 * sacar se queda adentro y ninguna raíz se queda abajo; las fracciones, simplificadas. Todo sale sin calculadora:
 * radicandos de hasta 200 (250 en la cúbica), exponentes de hasta 6 y coeficientes chicos.
 *
 *   rl-sacar         simplificar un radical con números y letras. Nivel 1: raíz cuadrada; nivel 2: también un número
 *                    afuera y la raíz cúbica; nivel 3: más cúbicas y letras afuera. Los errores: sacar el cuadrado (o
 *                    el cubo) sin su raíz, 9x en lugar de 3x, en el número o en las letras; dejar adentro lo que ya
 *                    salió; olvidar lo que no tiene pareja; sacar una letra sin pareja; en la cúbica, sacar de cada
 *                    par; olvidar o sumar el número que ya estaba afuera.
 *   rl-semejantes    sumar y restar radicales que son semejantes o que lo son al sacarlos. Nivel 1: dos términos;
 *                    nivel 2: dos o tres, con letras afuera; nivel 3: tres, con restas, cúbicas y, a veces, uno que no
 *                    es semejante y se queda aparte. Los errores: sumar lo de adentro (√2 + √3 = √5); sumar también
 *                    los radicandos; sacar sin la raíz; perder el menos; olvidar la letra que salió; multiplicar los
 *                    de afuera; juntar el que no es semejante.
 *   rl-productos     un radical por otro, un binomio por un radical, los conjugados y un binomio al cuadrado; en el
 *                    nivel 3, también (2√a ± √(3b))², los conjugados con dos raíces y el producto de dos cúbicas,
 *                    con números afuera o sin ellos. Los
 *                    errores: sumar lo de adentro; sacar sin la raíz; x · x = x; olvidar o sumar los de afuera; no
 *                    elevar el número del binomio (x − 3 en lugar de x − 9) o su coeficiente; (√x)² = x²; el signo del
 *                    último; confundir los conjugados con el binomio al cuadrado; olvidar el doble producto o su 2;
 *                    multiplicar el número sin la raíz; en la cúbica, sacar de cada par.
 *   rl-racionalizar  con un término abajo (por su raíz) y con un binomio abajo (por su conjugado): con letras, con
 *                    números y, en el nivel 3, con una raíz arriba, (2√x + b)/(2√x − b) o 3√(2x)/(√(2x) − b), y dos
 *                    raíces abajo, c/(√(2x) + √(3y)). Los errores:
 *                    multiplicar sólo abajo o sólo arriba; pasar la raíz arriba sin que abajo quede su radicando;
 *                    √a · √a = a²; cancelar lo de adentro de la raíz con lo de afuera; el conjugado con el mismo signo;
 *                    no elevar el número (x − 3 en lugar de x − 9) o el coeficiente; (√x)² = x²; abajo, una suma en
 *                    lugar de la resta; olvidar el doble producto.
 *   rl-ideas         de concepto, con pocas versiones (no cuenta para el mínimo de variedad): cuándo son semejantes dos
 *                    radicales, el conjugado, por qué se multiplica arriba y abajo, cuánto vale la raíz de una suma
 *                    (con números y con una letra), √(x²) con x negativa, qué queda abajo con el conjugado, cuál es
 *                    semejante a otro, qué sale de √(9x²), de cuántos sale uno en la cúbica y para qué sirve el
 *                    conjugado.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una correcta,
 * y cada falsa es un error real con su explicación. Ninguna falsa vale lo mismo que la correcta ni que otra falsa: se
 * comparan con números, con las letras positivas (PRUEBAS). Cada val trae { k, h }: la clave para comparar y lo que se
 * ve. meta.datos guarda el tipo y las claves del ejercicio. Ninguno repite un ejemplo de la lección (EN_LA_LECCION) ni
 * un ejercicio de la tarea (EN_LA_TAREA); por eso, en los cuatro primeros generadores, cada tipo de pregunta tiene
 * más de cien versiones en cada nivel (sin contar el cambio de letra), para que la lección y la tarea no dejen a
 * ninguno sin ejercicios. En el nivel 2, el del reto, cada pregunta cabe en el reto: la pregunta y el
 * enunciado juntos, hasta 120 caracteres; cada opción, hasta 45, y los pasos, el «porque», hasta 170 (contadas las
 * fracciones en línea, con sus paréntesis).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NB = ' ';            // espacio duro: «x = 3» y «√6 · √3» no se parten
  var IGUAL = NB + '=' + NB;
  var POR = NB + '·' + NB;
  var TEMA = 'Los radicales con letras';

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
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }

  /* ---------- Las letras: { x: 3, y: 1 }, cada una con su exponente ---------- */
  function copia(L) { var r = {}; for (var l in L) if (L[l]) r[l] = L[l]; return r; }
  // El producto de dos monomios de letras: se suman los exponentes.
  function junto(A, B) { var r = copia(A); for (var l in B) r[l] = (r[l] || 0) + B[l]; return copia(r); }
  function veces(A, k) { var r = {}; for (var l in A) if (A[l]) r[l] = A[l] * k; return r; }
  function hay(L) { for (var l in L) if (L[l]) return true; return false; }
  function mismas(A, B) {
    var a = copia(A), b = copia(B), l;
    for (l in a) if (a[l] !== b[l]) return false;
    for (l in b) if (a[l] !== b[l]) return false;
    return true;
  }
  function orden(L) { return Object.keys(L).filter(function (l) { return L[l]; }).sort(); }
  function L1(l, e) { var r = {}; if (e) r[l] = e; return r; }
  function x1(l) { return L1(l, 1); }
  // Lo que tienen en común dos monomios de letras, y lo que le queda a uno al quitárselo.
  function comun(A, B) { var r = {}; for (var l in A) if (B[l]) r[l] = Math.min(A[l], B[l]); return copia(r); }
  function quita(A, B) { var r = copia(A); for (var l in B) r[l] = (r[l] || 0) - B[l]; return copia(r); }

  /* ---------- Escritura ---------- */
  function sup(e) { return e > 1 ? '<sup>' + e + '</sup>' : ''; }
  function letrasH(L) { return orden(L).map(function (l) { return l + sup(L[l]); }).join(''); }
  function letrasA(L) { return orden(L).map(function (l) { return l + (L[l] > 1 ? '^' + L[l] : ''); }).join(''); }
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  // Un monomio con su coeficiente: «3x²», «−y», «5»; con 1 o −1 y letras, sin el 1.
  function monoH(c, L) { var lh = letrasH(L || {}), a = Math.abs(c); return (c < 0 ? MIN : '') + (a === 1 && lh ? '' : String(a)) + lh; }
  function monoA(c, L) { var la = letrasA(L || {}), a = Math.abs(c); return (c < 0 ? '-' : '') + (a === 1 && la ? '' : String(a)) + la; }
  var SIGNO = { 2: '√', 3: '∛' };
  // La raíz con su techo (rl-raiz, en el CSS de la lección): lo de afuera va adentro de la pieza, así que nunca se
  // separa de su raíz. Con un exponente adentro, el signo se estira hasta el techo (rl-raiz--alta). La cúbica lleva
  // rl-raiz--cubica: el CSS le dibuja encima el mismo √ de las cuadradas con su índice 3 (el ∛ de la letra de
  // respaldo es más bajito y no llegaba al techo).
  function raizH(pre, n, dentro) {
    return '<span class="rl-raiz' + (/<sup>/.test(dentro) ? ' rl-raiz--alta' : '') + (n === 3 ? ' rl-raiz--cubica' : '') + '">' + pre +
      '<span class="rl-raiz__signo">' + SIGNO[n] + '</span><span class="rl-raiz__dentro">' + dentro + '</span></span>';
  }
  function negritas(s) { return '<b>' + s + '</b>'; }
  // Una fracción apilada. rl-p marca lo que en línea va entre paréntesis (el «porque» del reto en la tele).
  function fr(n, d, pn, pd) {
    return '<span class="fr"><span class="fr__n' + (pn ? ' rl-p' : '') + '">' + n + '</span>' +
      '<span class="fr__d' + (pd ? ' rl-p' : '') + '">' + d + '</span></span>';
  }
  // Un paréntesis que no se parte: «(√x − 3)» nunca deja «(√x» al final de un renglón.
  function parH(h) { return '<span class="rl-par">(' + h + ')</span>'; }

  /* ---------- Los términos: c · (letras de afuera) · ⁿ√(k · letras de adentro) ---------- */
  // Sin nada adentro (k = 1 y sin letras), el término es un monomio.
  function T(c, o, n, k, e) { return { c: c, o: copia(o || {}), n: n || 2, k: k || 1, e: copia(e || {}) }; }
  function conRaiz(t) { return t.k > 1 || hay(t.e); }
  function prefijo(t, f) { return hay(t.o) || Math.abs(t.c) !== 1 ? f(t.c, t.o) : (t.c < 0 ? (f === monoH ? MIN : '-') : ''); }
  function tH(t) { return conRaiz(t) ? raizH(prefijo(t, monoH), t.n, monoH(t.k, t.e)) : monoH(t.c, t.o); }
  function tA(t) { return conRaiz(t) ? prefijo(t, monoA) + SIGNO[t.n] + '(' + monoA(t.k, t.e) + ')' : monoA(t.c, t.o); }
  function pos(t) { return T(Math.abs(t.c), t.o, t.n, t.k, t.e); }
  function neg(t) { return T(-t.c, t.o, t.n, t.k, t.e); }
  function nume(c) { return T(c, {}, 2, 1, {}); }
  function raiz1(l) { return T(1, {}, 2, 1, x1(l)); }
  // Una suma de términos, con el signo de cada uno entre ellos: «x − 6√x + 9».
  function sumaH(ts) { return ts.map(function (t, i) { return i ? (t.c < 0 ? ' ' + MIN + ' ' : ' + ') + tH(pos(t)) : tH(t); }).join(''); }
  function sumaA(ts) { return ts.map(function (t, i) { return i ? (t.c < 0 ? '-' : '+') + tA(pos(t)) : tA(t); }).join(''); }
  // Al cuadrado, entre paréntesis si lleva raíz o letras: (√x)², (2√(3x))², 5².
  function alCuadrado(t) { return (conRaiz(t) || hay(t.o) ? parH(tH(t)) : tH(t)) + '<sup>2</sup>'; }
  // El error de «√x · √x = x²».
  function xPorX(l) { return tH(raiz1(l)) + ' · ' + tH(raiz1(l)) + ' = ' + l + ', no ' + l + '<sup>2</sup>.'; }

  /* ---------- Los valores, con números: así se comparan las opciones ---------- */
  var PRUEBAS = [
    { x: 2.3, y: 3.7, a: 1.9, b: 5.3, m: 2.9, n: 4.1 },
    { x: 5.2, y: 1.6, a: 3.4, b: 2.2, m: 6.1, n: 1.3 },
    { x: 0.7, y: 8.3, a: 7.6, b: 0.9, m: 1.4, n: 2.6 }
  ];
  function pl(L, V) { var r = 1; for (var l in L) r *= Math.pow(V[l], L[l]); return r; }
  function vT(t, V) { var r = t.k * pl(t.e, V); return t.c * pl(t.o, V) * (t.n === 3 ? Math.cbrt(r) : Math.sqrt(r)); }
  function vS(ts, V) { var s = 0; for (var i = 0; i < ts.length; i++) s += vT(ts[i], V); return s; }
  function firma(f) { return PRUEBAS.map(f); }
  function igualV(p, q) {
    for (var i = 0; i < p.length; i++) {
      if (!(Math.abs(p[i] - q[i]) <= 1e-9 * Math.max(1, Math.abs(p[i]), Math.abs(q[i])))) return false;
    }
    return true;
  }

  /* ---------- Sacar de la raíz ---------- */
  // k = sⁿ · r, con r sin ningún factor que sea potencia n (salvo el 1).
  function saca(k, n) {
    var s = 1, r = k;
    for (var p = 2; Math.pow(p, n) <= r; p++) { var q = Math.pow(p, n); while (r % q === 0) { r /= q; s *= p; } }
    return { s: s, r: r };
  }
  function simpl(t) {
    var sr = saca(t.k, t.n), o = copia(t.o), e = {};
    for (var l in t.e) {
      var q = Math.floor(t.e[l] / t.n), r = t.e[l] % t.n;
      if (q) o[l] = (o[l] || 0) + q;
      if (r) e[l] = r;
    }
    return T(t.c * sr.s, o, t.n, sr.r, e);
  }
  function simple(t) { var s = simpl(t); return s.c === t.c && s.k === t.k && mismas(s.e, t.e) && mismas(s.o, t.o); }
  // La raíz partida en lo que sale y lo que se queda: √(18x³) → √(9x² · 2x).
  function partido(t) {
    var sr = saca(t.k, t.n), sale = {}, queda = {};
    for (var l in t.e) {
      var q = Math.floor(t.e[l] / t.n);
      if (q) sale[l] = q * t.n;
      if (t.e[l] % t.n) queda[l] = t.e[l] % t.n;
    }
    var a = monoH(Math.pow(sr.s, t.n), sale), r = sr.r > 1 || hay(queda) ? monoH(sr.r, queda) : '';
    return raizH(prefijo(t, monoH), t.n, r ? a + ' · ' + r : a);
  }
  // Lo que sale de la raíz: 3x.
  function loQueSale(k, n, e) {
    var sr = saca(k, n), q = {};
    for (var l in e) if (Math.floor(e[l] / n)) q[l] = Math.floor(e[l] / n);
    return monoH(sr.s, q);
  }

  /* ---------- Los valores de las opciones ---------- */
  // Una expresión: lo que se ve (h), su clave (a), su valor con números (f) y si en línea va entre paréntesis (p).
  function eT(t) { return { h: tH(t), a: tA(t), f: function (V) { return vT(t, V); }, p: false }; }
  function eS(ts) { return { h: sumaH(ts), a: sumaA(ts), f: function (V) { return vS(ts, V); }, p: ts.length > 1 }; }
  function eM(c, L) {
    return { h: monoH(c, L), a: monoA(c, L), f: function (V) { return c * pl(L, V); },
      p: (Math.abs(c) !== 1 && hay(L)) || orden(L).length > 1 };
  }
  // Un número por un paréntesis: «4(√x − 1)»; con 1, sólo la suma.
  function eKP(c, ts) {
    if (c === 1) return eS(ts);
    var s = eS(ts);
    return { h: num(c) + parH(s.h), a: c + '(' + s.a + ')', f: function (V) { return c * s.f(V); }, p: false };
  }
  function vE(E) { return { k: 's:' + E.a, h: E.h, v: firma(E.f) }; }
  function vTerm(t) { return vE(eT(t)); }
  function vSuma(ts) { return vE(eS(ts)); }
  function vF(N, D) {
    return { k: 'f:' + N.a + '/' + D.a, h: fr(N.h, D.h, N.p, D.p), v: firma(function (V) { return N.f(V) / D.f(V); }) };
  }
  function vTxt(h, k) { return { k: 't:' + (k || h), h: h, v: null }; }
  function vNum(n) { return { k: 'n:' + n, h: num(n), v: firma(function () { return n; }) }; }
  // Una fracción de monomio con raíz arriba (c · letras · √(r · e)) entre un monomio (dc · dl), simplificada; si
  // abajo queda 1, sin fracción.
  function fraccionMono(c, L, n, r, e, dc, dl) {
    var g = mcd(c, dc), cm = comun(L, dl);
    c /= g; dc /= g; L = quita(L, cm); dl = quita(dl, cm);
    if (dc < 0) { c = -c; dc = -dc; }
    var arriba = T(c, L, n, r, e);
    if (dc === 1 && !hay(dl)) return vTerm(arriba);
    return vF(eT(arriba), eM(dc, dl));
  }
  // Un número por un binomio entre un número, simplificado: 3(√5 − 2); si abajo queda 1, sin fracción.
  function fraccionNum(a, ts, D) {
    var g = mcd(a, D);
    return D / g === 1 ? vE(eKP(a / g, ts)) : vF(eKP(a / g, ts), eM(D / g, {}));
  }

  /* ---------- Lo que no se parte ----------
     pega(), como en Los fenómenos de las ondas: en el celular, un «=» no empieza renglón; el «·» tampoco, y una suma
     sólo se parte antes de un signo. Además, Chrome parte el renglón justo antes de una fracción apilada (es una caja
     en línea) aunque la una un espacio duro: el «=» se quedaba solo en la orilla. Cada fracción y cada raíz van en una
     pieza que no se parte (rl-junto, como .alf-junto de El álgebra de funciones) con el «=» o el «·» de antes, el signo
     que la sigue y, si sigue otro «=», lo que viene después. (Antes de cada raíz, el CSS pone un \2060 que la ata al
     espacio duro de antes: .rl-raiz::before.) */
  function pega(h) {
    return String(h).replace(/ = /g, IGUAL).replace(/ · /g, POR).replace(/ ([+−]) /g, ' $1' + NB);
  }
  function cierra(s, j) {
    var nivel = 0, re = /<span\b|<\/span>/g, m;
    re.lastIndex = j;
    while ((m = re.exec(s))) {
      nivel += m[0] === '</span>' ? -1 : 1;
      if (nivel === 0) return m.index + 7;
    }
    return s.length;
  }
  var PIEZA = /^<span class="(fr|rl-raiz|rl-par)\b/;
  function junta(s) {
    if (!/class="(fr|rl-raiz)\b/.test(s)) return s;
    var out = '', i = 0, re = /<span class="(fr|rl-raiz|rl-junto|rl-par)\b[^"]*"/g, m;
    while ((m = re.exec(s))) {
      var k = m.index, fin = cierra(s, k), finPieza = fin;
      if (m[1] === 'rl-junto' || m[1] === 'rl-par') { re.lastIndex = fin; continue; }   // por dentro ya no se parte
      var ini = k;
      // la respuesta en negritas (el último paso): si la pieza va sola en su <b>, el <b> va con ella
      if (s.slice(ini - 3, ini) === '<b>' && s.slice(fin, fin + 4) === '</b>') { ini -= 3; fin += 4; }
      if (s.slice(ini - 3, ini) === IGUAL || s.slice(ini - 3, ini) === POR) ini -= 3;
      if (ini < i) ini = i;
      for (;;) {
        while (fin < s.length && '.,:;)'.indexOf(s.charAt(fin)) >= 0) fin++;
        var sig = s.slice(fin, fin + 3);
        if (sig !== IGUAL && sig !== POR) break;
        var j = fin + 3, j2 = s.charAt(j) === MIN ? j + 1 : j;
        if (PIEZA.test(s.slice(j2))) { fin = cierra(s, j2); continue; }
        if (s.slice(j, j + 3) === '<b>') {
          // después del «=», la respuesta en negritas: entera, si es corta (si no, el «=» se quedaba solo en la orilla)
          var cb = s.indexOf('</b>', j);
          if (cb < 0 || s.slice(j + 3, cb).replace(/<[^>]*>/g, '').length > 28) break;
          fin = cb + 4;
          continue;
        }
        var e = j;
        while (e < s.length && s.charAt(e) !== ' ' && s.charAt(e) !== '<') e++;
        if (e === j) break;
        fin = e;
        break;
      }
      if (ini === k && fin === finPieza) { re.lastIndex = fin; continue; }   // nada que juntar
      out += s.slice(i, ini) + '<span class="rl-junto">' + s.slice(ini, fin) + '</span>';
      i = fin;
      re.lastIndex = fin;
    }
    return out + s.slice(i);
  }
  function pegaUno(s) { return junta(pega(s)); }

  /* ---------- Las claves: lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve matematicas/radicales-letras.html (la idea, las reglas, las dos escenas, Compara,
     Cuidado y los dos ejemplos), y lo que ya trae Razones trigonométricas (1/√2, 1/√3).
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-radicales-letras.html). Nace vacía.
     Cómo se arma la clave (las dos listas usan la misma): 'rl:' + lo que se pide + ':' + la expresión del enunciado,
     escrita en el renglón; no la respuesta.
       lo que se pide   'simplifica'   sacar de la raíz, sumar y restar, o multiplicar (y simplificar);
                        'racionaliza'  quitar la raíz de abajo.
       la expresión     √(…) para la raíz cuadrada y ∛(…) para la cúbica, siempre con su paréntesis: √(18x^3),
                        √(x), √(2); el exponente con ^ (x^3); el coeficiente pegado a su raíz: 3x√(2x); un producto,
                        con sus factores juntos: √(6x)√(3x), (√(x)+3)(√(x)-3), √(x)(√(x)+4); un binomio al
                        cuadrado, (√(x)+3)^2; una fracción con /, y su arriba o su abajo entre paréntesis si es un
                        binomio: 6/√(2x), 6/2√(5a), 4/(√(x)+1), (√(x)+4)/(√(x)-4).
     Al leer las listas, cada clave se normaliza (normaliza()): se quitan los espacios y los «*» o «·»; el signo menos
     puede ser − o -; los exponentes pueden ir con ^3 o ³; √x y √12 valen como √(x) y √(12); los paréntesis que
     sobran se quitan; los términos de cada suma y los factores de cada producto se ponen en un orden fijo, y las
     letras se renombran x, y, z por orden de aparición. Así, √(18a³) y √(18x^3) son la misma clave, y √(18x)+√(8x) es
     la de √(8x)+√(18x).
       √(18x³), para simplificar                   → 'rl:simplifica:√(18x^3)'
       √(8x) + √(18x)                              → 'rl:simplifica:√(8x)+√(18x)'
       (√x + 3)(√x − 3)                            → 'rl:simplifica:(√(x)+3)(√(x)-3)'
       6/√(2x), para racionalizar                  → 'rl:racionaliza:6/√(2x)'
       'texto:…'      las preguntas de concepto de rl-ideas, con lo que cambia en su enunciado
                      ('texto:semejantes', 'texto:conjugado:√(x)-5', 'texto:raizsuma:36,64', …). */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la idea central y Sacar de la raíz
    'rl:simplifica:√(18)', 'rl:simplifica:√(18x^3)', 'rl:simplifica:√(50)', 'rl:simplifica:∛(16a^4)',
    'rl:simplifica:√(x^2)', 'rl:simplifica:√(x^4)', 'rl:simplifica:√(x^6)', 'rl:simplifica:√(x^7)',
    // la primera escena: los pares que salen
    'rl:simplifica:√(12x^5)',
    // Los semejantes y los productos
    'rl:simplifica:3√(2x)+5√(2x)', 'rl:simplifica:√(8x)+√(18x)', 'rl:simplifica:√(2)+√(3)',
    'rl:simplifica:√(6x)√(3x)', 'rl:simplifica:2√(x)3√(5x)', 'rl:simplifica:√(x)(√(x)+4)',
    'rl:simplifica:(√(x)+3)(√(x)-3)', 'rl:simplifica:(√(a)+√(b))^2',
    // la segunda escena: el conjugado borra la raíz
    'rl:simplifica:(√(x)+5)(√(x)-5)', 'rl:racionaliza:3/(√(x)+5)',
    // Racionalizar, su puente y Razones trigonométricas
    'rl:racionaliza:6/√(2x)', 'rl:racionaliza:4/(√(x)+1)', 'rl:simplifica:(√(x)+1)(√(x)-1)', 'rl:racionaliza:2/√(3)',
    'rl:racionaliza:1/√(2)', 'rl:racionaliza:1/√(3)',
    // Compara
    'rl:racionaliza:5/√(x)', 'rl:racionaliza:2/(√(x)-3)',
    // Cuidado
    'rl:simplifica:√(9x^2)', 'rl:simplifica:√(x^3)',
    // ejemplo 1 y ejemplo 2, con las cuentas de sus pasos
    'rl:simplifica:√(75x^3)-x√(48x)+√(27x^3)', 'rl:racionaliza:(√(x)+4)/(√(x)-4)',
    'rl:simplifica:√(75x^3)', 'rl:simplifica:√(48x)', 'rl:simplifica:x√(48x)', 'rl:simplifica:√(27x^3)',
    'rl:simplifica:(√(x)+4)^2', 'rl:simplifica:(√(x)+4)(√(x)-4)',
    // las preguntas de concepto que la lección ya contesta
    'texto:raizsuma:9,16', 'texto:raizsuma:16,9', 'texto:raizsumaletra:4,3', 'texto:xnegativa:3',
    'texto:conjugado:√(x)+3', 'texto:conjugado:√(x)-3', 'texto:conjugado:√(x)+5', 'texto:conjugado:√(x)-5',
    'texto:conjugado:√(x)+1', 'texto:conjugado:√(x)-2', 'texto:conjugado:√(x)+4', 'texto:conjugado:√(x)-4',
    'texto:abajo:√(x)+5', 'texto:abajo:√(x)-3', 'texto:abajo:√(x)+1', 'texto:abajo:√(x)+3', 'texto:abajo:√(x)-4',
    'texto:semejantea:2', 'texto:sale:3', 'texto:arribaabajo:2', 'texto:arribaabajo:3', 'texto:paraque:5'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-radicales-letras.html): sus claves
    'rl:racionaliza:(3+√(m))/(3-√(m))', 'rl:racionaliza:(√(a)-5)/(√(a)+5)', 'rl:racionaliza:(√(x)+2)/(√(x)-2)',
    'rl:racionaliza:1/(√(3a)-√(b))', 'rl:racionaliza:10/(√(6)-√(2))', 'rl:racionaliza:10/√(20y)',
    'rl:racionaliza:10/√(2n)', 'rl:racionaliza:10/√(5x)', 'rl:racionaliza:12/3√(2m)', 'rl:racionaliza:12/√(2y^3)',
    'rl:racionaliza:14/√(7m)', 'rl:racionaliza:15/2√(5x)', 'rl:racionaliza:18/√(3x)', 'rl:racionaliza:2/(√(x)+√(y))',
    'rl:racionaliza:20/√(10x)', 'rl:racionaliza:21/√(7x^3)', 'rl:racionaliza:2x/√(6xy)',
    'rl:racionaliza:2√(y)/(√(y)-6)', 'rl:racionaliza:3/(2√(x)-5)', 'rl:racionaliza:3/√(6y)',
    'rl:racionaliza:3a/√(ab)', 'rl:racionaliza:4/(√(5)-1)', 'rl:racionaliza:4/(√(y)+5)', 'rl:racionaliza:4/√(2x^5)',
    'rl:racionaliza:4/√(y)', 'rl:racionaliza:5/(√(x)-2)', 'rl:racionaliza:5/√(11a)', 'rl:racionaliza:5/√(x^5)',
    'rl:racionaliza:6/(√(2a)+1)', 'rl:racionaliza:6/(√(7)+2)', 'rl:racionaliza:6/(√(x)+2)', 'rl:racionaliza:6a/√(3a)',
    'rl:racionaliza:7/(√(y)+3)', 'rl:racionaliza:8/(3√(x)+1)', 'rl:racionaliza:8/(√(a)-3)', 'rl:racionaliza:8/√(2ab)',
    'rl:racionaliza:8x/√(6x^3)', 'rl:racionaliza:9/√(3a)', 'rl:racionaliza:x/√(2x)', 'rl:racionaliza:√(x)/(√(x)+4)',
    'rl:simplifica:(10-√(m))^2', 'rl:simplifica:(2√(a)+5)(2√(a)-5)', 'rl:simplifica:(2√(m)+3√(n))^2',
    'rl:simplifica:(2√(y)+5)^2', 'rl:simplifica:(3√(2a)-1)^2', 'rl:simplifica:(3√(2y)+1)(3√(2y)-1)',
    'rl:simplifica:(4√(x)-√(y))^2', 'rl:simplifica:(6+√(m))(6-√(m))', 'rl:simplifica:(√(10a)+3)(√(10a)-3)',
    'rl:simplifica:(√(2a)-√(5b))^2', 'rl:simplifica:(√(3x)+√(2y))^2', 'rl:simplifica:(√(3x)-4)(√(3x)+4)',
    'rl:simplifica:(√(5x)-2)^2', 'rl:simplifica:(√(a)+3)^2', 'rl:simplifica:(√(a)+√(b))(√(a)-√(b))',
    'rl:simplifica:(√(a)-9)^2', 'rl:simplifica:(√(m)+8)(√(m)-8)', 'rl:simplifica:(√(x)+11)^2',
    'rl:simplifica:(√(x)+6)^2', 'rl:simplifica:(√(x)+7)(√(x)-7)', 'rl:simplifica:(√(x)+9)(√(x)-9)',
    'rl:simplifica:(√(x)+√(3y))^2', 'rl:simplifica:(√(y)+√(6))(√(y)-√(6))', 'rl:simplifica:(√(y)-11)(√(y)+11)',
    'rl:simplifica:10√(2x)-√(2x)', 'rl:simplifica:2x√(45x^5y^2)', 'rl:simplifica:2x√(5x)-7x√(5x)',
    'rl:simplifica:2√(27y^3)+y√(48y)', 'rl:simplifica:2√(28m)-√(63m)', 'rl:simplifica:2√(28x^3)',
    'rl:simplifica:2√(3a)-√(2a)+√(3a)', 'rl:simplifica:2√(3m)-8√(3m)', 'rl:simplifica:2√(3y)5√(6y)',
    'rl:simplifica:2√(7y)+6√(7y)', 'rl:simplifica:2√(x)(3√(x)-5)', 'rl:simplifica:2∛(32m^4)',
    'rl:simplifica:3a√(8a^4b^3)', 'rl:simplifica:3x∛(54x^5)', 'rl:simplifica:3√(2a)2√(10ab)',
    'rl:simplifica:3√(6a)-5√(6a)+4√(6a)', 'rl:simplifica:3√(8x)+√(98x)', 'rl:simplifica:4a√(2b)+3a√(2b)',
    'rl:simplifica:4√(5x)+3√(5x)', 'rl:simplifica:4√(xy)-√(xy)+2√(x)', 'rl:simplifica:5m√(n)+m√(n)-√(mn)',
    'rl:simplifica:5x√(3)+4x√(3)', 'rl:simplifica:5√(2x)+3∛(2x)-2√(2x)', 'rl:simplifica:6∛(2x)-4∛(2x)',
    'rl:simplifica:7√(5y)-3√(5)-2√(5y)', 'rl:simplifica:8√(x)+3√(y)-5√(x)', 'rl:simplifica:9√(a)-2√(a)',
    'rl:simplifica:√(100y^2)', 'rl:simplifica:√(10x)(√(2x)+√(5x))', 'rl:simplifica:√(10y)√(15y)',
    'rl:simplifica:√(12a^2b)+a√(75b)', 'rl:simplifica:√(12x^2)', 'rl:simplifica:√(12y)+√(27y)',
    'rl:simplifica:√(16x)', 'rl:simplifica:√(18b^5)', 'rl:simplifica:√(18x)+√(12x)+√(50x)', 'rl:simplifica:√(20a^3)',
    'rl:simplifica:√(20x)+3√(5x)', 'rl:simplifica:√(20x)+√(45x)+√(80x)', 'rl:simplifica:√(24x)-√(54x)+√(96x)',
    'rl:simplifica:√(24x^2y^3)', 'rl:simplifica:√(25x^3)-2x√(x)', 'rl:simplifica:√(27y^5)',
    'rl:simplifica:√(2x)(5-√(18x))', 'rl:simplifica:√(2x)+√(7x)', 'rl:simplifica:√(2x)√(14x)',
    'rl:simplifica:√(2y)(√(8y)+3)', 'rl:simplifica:√(2y)√(8y)', 'rl:simplifica:√(32x^3)', 'rl:simplifica:√(3a)√(12a)',
    'rl:simplifica:√(3m)(√(12m)-4)', 'rl:simplifica:√(3y)(4√(3y)-√(6y))', 'rl:simplifica:√(40a)+√(90a)-√(10a)',
    'rl:simplifica:√(45b)+√(80b)-√(125b)', 'rl:simplifica:√(45m^4)', 'rl:simplifica:√(48x)+√(75y)',
    'rl:simplifica:√(48x^2)', 'rl:simplifica:√(49a^4)', 'rl:simplifica:√(49m^3)', 'rl:simplifica:√(50b^6)',
    'rl:simplifica:√(56a)-√(14a)', 'rl:simplifica:√(5x)(√(5x)+2)', 'rl:simplifica:√(5x)√(10x)',
    'rl:simplifica:√(63x^5)', 'rl:simplifica:√(6a)(√(2a)+√(3a))', 'rl:simplifica:√(6m)√(15m)',
    'rl:simplifica:√(6xy)√(10x)', 'rl:simplifica:√(72m^3n^2)', 'rl:simplifica:√(72x^3)-x√(2x)',
    'rl:simplifica:√(75n)-√(12n)', 'rl:simplifica:√(7b)+4√(7b)-2√(7b)', 'rl:simplifica:√(80a^4b^5)',
    'rl:simplifica:√(81a^3)-a√(16a)', 'rl:simplifica:√(98m^3)', 'rl:simplifica:√(a)(√(a)-7)',
    'rl:simplifica:√(a^2b^4)', 'rl:simplifica:√(a^3)√(2a)', 'rl:simplifica:√(a^4b)', 'rl:simplifica:√(m^3n^2)',
    'rl:simplifica:√(x)(√(x)+√(y))', 'rl:simplifica:√(x^5y^3)', 'rl:simplifica:∛(125a^4b^3)',
    'rl:simplifica:∛(16a)+∛(54a)', 'rl:simplifica:∛(16x^2y^6)', 'rl:simplifica:∛(24x^3)',
    'rl:simplifica:∛(24y)-∛(81y)', 'rl:simplifica:∛(25a)∛(5a^2)', 'rl:simplifica:∛(27m^4)',
    'rl:simplifica:∛(40x^4)+x∛(135x)', 'rl:simplifica:∛(4y^2)∛(6y^2)', 'rl:simplifica:∛(54a^3)',
    'rl:simplifica:∛(54a^5)', 'rl:simplifica:∛(56y^4)', 'rl:simplifica:∛(5a^2)+3∛(5a^2)', 'rl:simplifica:∛(64y^6)',
    'rl:simplifica:∛(81x^6)', 'rl:simplifica:∛(a^3b^4)', 'rl:simplifica:∛(x^5)'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });

  var SUPS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
  // Parte en el nivel de afuera (fuera de los paréntesis) con una regla para cada carácter.
  function corta(e, esCorte) {
    var partes = [], d = 0, ini = 0;
    for (var i = 0; i < e.length; i++) {
      var c = e.charAt(i);
      if (c === '(') d++;
      else if (c === ')') d--;
      else if (d === 0 && i > ini && esCorte(c, i)) { partes.push(e.slice(ini, i)); ini = i; }
    }
    partes.push(e.slice(ini));
    return partes;
  }
  function esSuma(e) { return corta(e, function (c) { return c === '+' || c === '-'; }).length > 1; }
  // Si toda la expresión va entre un par de paréntesis, sin ellos.
  function sinParentesis(e) {
    for (;;) {
      if (e.charAt(0) !== '(' || e.charAt(e.length - 1) !== ')') return e;
      var d = 0;
      for (var i = 0; i < e.length; i++) {
        if (e.charAt(i) === '(') d++;
        else if (e.charAt(i) === ')') { d--; if (d === 0 && i < e.length - 1) return e; }
      }
      e = e.slice(1, -1);
    }
  }
  function envuelve(e) { return esSuma(e) ? '(' + e + ')' : e; }
  var tapa = function (s) { return s.replace(/[a-z]/g, '?'); };
  function enOrden(lista) {
    return lista.slice().sort(function (p, q) {
      var A = tapa(p), B = tapa(q);
      return A < B ? -1 : A > B ? 1 : p < q ? -1 : p > q ? 1 : 0;
    });
  }
  // El orden fijo: la fracción, con su arriba y su abajo en orden; la suma, con sus términos en orden; el producto,
  // con sus factores en orden (y lo de adentro de cada paréntesis, también).
  function ordena(e) {
    e = sinParentesis(e);
    var dos = corta(e, function (c) { return c === '/'; });
    if (dos.length === 2) return envuelve(ordena(dos[0])) + '/' + envuelve(ordena(dos[1].slice(1)));
    var sumandos = corta(e, function (c) { return c === '+' || c === '-'; });
    if (sumandos.length > 1) {
      var s = enOrden(sumandos.map(function (t) {
        var sg = /^[+-]/.test(t) ? t.charAt(0) : '+';
        return ordena(/^[+-]/.test(t) ? t.slice(1) : t) + '\u0001' + sg;
      })).map(function (t) { var i = t.indexOf('\u0001'); return t.charAt(i + 1) + t.slice(0, i); }).join('');
      return s.charAt(0) === '+' ? s.slice(1) : s;
    }
    // los factores de un producto: cada uno acaba en un «)» (con su ^2, si lo trae)
    var f = [], d = 0, ini = 0;
    for (var i = 0; i < e.length; i++) {
      var c = e.charAt(i);
      if (c === '(') d++;
      else if (c === ')') {
        d--;
        if (d === 0) {
          var fin = i + 1, m = /^\^\d+/.exec(e.slice(fin));
          if (m) fin += m[0].length;
          if (fin < e.length) { f.push(e.slice(ini, fin)); ini = fin; i = fin - 1; }
        }
      }
    }
    f.push(e.slice(ini));
    f = f.map(function (x) {
      var m2 = /^(.*?)\((.*)\)(\^\d+)?$/.exec(x);
      if (!m2 || /[(]/.test(m2[1])) return x;
      return m2[1] + '(' + ordena(m2[2]) + ')' + (m2[3] || '');
    });
    return f.length > 1 ? enOrden(f).join('') : f[0];
  }
  function normaliza(k) {
    var m = /^rl:([a-z]+):(.*)$/.exec(String(k));
    if (!m) return String(k);
    var e = m[2].replace(/[\s ]/g, '').replace(/[−–]/g, '-').replace(/[·×*]/g, '')
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, function (s) { return '^' + s.split('').map(function (c) { return SUPS[c]; }).join(''); })
      .replace(/\^1(?!\d)/g, '')
      .replace(/([√∛])(\d+|[a-z])(?![\d(])/g, '$1($2)');
    e = ordena(e);
    var mapa = {}, nuevas = ['x', 'y', 'z', 'w', 'u', 'v'], usadas = 0;
    e = e.replace(/[a-z]/g, function (l) { if (!(l in mapa)) mapa[l] = nuevas[usadas++] || l; return mapa[l]; });
    e = e.replace(/(?:[a-z](?:\^\d+)?){2,}/g, function (s) { return s.match(/[a-z](?:\^\d+)?/g).sort().join(''); });
    return 'rl:' + m[1] + ':' + e;
  }
  var hechos = { n: -1, set: {} };
  function yaResuelto(k) {
    var ks = Object.keys(EN_LA_LECCION).concat(Object.keys(EN_LA_TAREA));
    if (ks.length !== hechos.n) {
      hechos.set = {};
      ks.forEach(function (c) { hechos.set[normaliza(c)] = true; });
      hechos.n = ks.length;
    }
    return !!hechos.set[normaliza(k)];
  }
  M.radicalesLetras = { EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto, normaliza: normaliza };

  /* ---------- Ensamble ---------- */
  // Se hace de cabeza: ningún número pasa del límite de su nivel y ningún exponente pasa de 6.
  var LIMITE = { 1: 150, 2: 250, 3: 300 };
  function deCabeza(h, nivel) {
    var s = String(h), m, re = /<sup>(\d+)<\/sup>/g;
    while ((m = re.exec(s))) if (+m[1] > 6) return false;
    var n = s.replace(/<sup>[^<]*<\/sup>/g, ' ').replace(/<[^>]+>/g, ' ').match(/\d+/g) || [];
    for (var i = 0; i < n.length; i++) if (+n[i] > LIMITE[nivel]) return false;
    return true;
  }
  // La correcta y tres falsas distintas (por clave, por lo que se ve y por su valor con números): las «fijas» entran
  // siempre, las «otras» se eligen al azar y las de «respaldo» sólo si todavía faltan. Devuelve null si no se juntan
  // cuatro.
  function armar(enunciado, correcta, grupos, meta, nivel) {
    if (!correcta || !deCabeza(enunciado, nivel) || !deCabeza(correcta.h, nivel)) return null;
    var vistas = [correcta], elegidas = [];
    function nueva(v) {
      return vistas.every(function (w) { return w.k !== v.k && w.h !== v.h && !(w.v && v.v && igualV(w.v, v.v)); });
    }
    function toma(c) {
      if (elegidas.length >= 3 || !c || !c.val || !nueva(c.val) || !deCabeza(c.val.h, nivel)) return;
      vistas.push(c.val);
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
    return s.replace(/<[^>]+>/g, '').replace(/⁠/g, '').length + (s.match(/class="fr"/g) || []).length +
      2 * (s.match(/rl-p\b/g) || []).length;
  }
  // Cabe en el reto: pregunta y enunciado juntos hasta 120, cada opción hasta 45 y el «porque» hasta 170.
  function cabeEnReto(e) {
    if (largo(e.meta.ask) + 1 + largo(e.enunciado) > 120) return false;
    for (var i = 0; i < e.opciones.length; i++) if (largo(e.opciones[i].val.h) > 45) return false;
    return largo(e.meta.pasos.join(' ')) <= 170;
  }
  M.radicalesLetras.cabeEnReto = cabeEnReto;
  M.radicalesLetras.largo = largo;
  // Reintenta hasta tener cuatro opciones, un ejercicio que no esté resuelto en la lección ni en la tarea y, en el
  // nivel 2, que quepa en el reto. Si la lección y la tarea llegaran a tapar todas las versiones (sólo podría pasar
  // con las de concepto), repite una antes que dejar la práctica sin ejercicio: nunca devuelve null.
  function sinRepetir(arma) {
    return function (nivel) {
      nivel = nivel === 2 || nivel === 3 ? nivel : 1;
      var e = null, ultimo = null, cualquiera = null;
      for (var i = 0; i < 2000 && !(cualquiera && i >= 800); i++) {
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
  // Los pasos dentro de la explicación de un error, sin negritas.
  function cola(pasos) { return ' ' + pasos.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }
  function falsa(lista, val, err) { if (val) lista.push({ val: val, err: err }); }
  function clave(pide, a) { return 'rl:' + pide + ':' + a; }
  function grupos() { return { fijas: [], otras: [], respaldo: [] }; }

  /* ---------- Las letras de cada ejercicio ---------- */
  var JUEGOS = [['x', 'y'], ['a', 'b'], ['m', 'n']];
  function juego(nivel) { return nivel === 1 && coin(0.6) ? JUEGOS[0] : azar(JUEGOS); }
  var PAREJA = { 2: 'pareja', 3: 'tercia' };
  var RAIZ_DE = { 2: 'su raíz', 3: 'su raíz cúbica' };

  /* ================= rl-sacar: simplificar un radical ================= */
  var CUAD = { 2: [2, 3, 4, 5, 6, 7, 8, 9, 10], 3: [2, 3, 4, 5] };
  var LIBRE = { 2: [1, 2, 3, 5, 6, 7, 10, 11, 13, 14, 15], 3: [1, 2, 3, 4, 5, 6, 7, 9, 10] };
  function armaSacar(nivel) {
    var n = nivel === 1 ? 2 : coin(nivel === 2 ? 0.3 : 0.45) ? 3 : 2;
    var J = juego(nivel), dos = coin(nivel === 1 ? 0.3 : nivel === 2 ? 0.5 : 0.75);
    var s = coin(0.85) ? azar(CUAD[n]) : 1, r = azar(LIBRE[n]);
    var k = Math.pow(s, n) * r, tope = nivel === 1 ? 150 : n === 2 ? 200 : 250;
    if (k > tope || k === 1) return null;
    var e = {}, maxE = nivel === 1 ? 5 : 6;
    e[J[0]] = rint(1, maxE);
    if (dos) e[J[1]] = rint(1, nivel === 1 ? 4 : maxE);
    var c = 1, o = {};
    if (nivel === 2 && coin(0.3)) c = rint(2, 5);
    if (nivel === 3 && coin(0.55)) { c = rint(2, 5); if (coin(0.4)) o = x1(J[0]); }
    var t = T(c, o, n, k, e), S = simpl(t);
    if (simple(t)) return null;                          // algo tiene que salir
    if (!conRaiz(S) && coin(0.85)) return null;          // casi siempre algo se queda adentro
    var sr = saca(k, n), q = {}, sueltas = {}, l;
    for (l in e) {
      if (Math.floor(e[l] / n)) q[l] = Math.floor(e[l] / n);
      if (e[l] % n) sueltas[l] = e[l] % n;
    }
    var cs = c * sr.s, sale = loQueSale(k, n, e), afuera = c !== 1 || hay(o), sn = Math.pow(sr.s, n);
    var cual = n === 2 ? 'cuadrado' : 'cubo', pasos = [];
    if (conRaiz(S)) {
      pasos.push('Separa el ' + cual + ' más grande: ' + tH(t) + ' = ' + partido(t) + '.');
      pasos.push(afuera ? 'Sale ' + sale + ' y se multiplica por el ' + monoH(c, o) + ' de afuera: ' + negritas(tH(S)) + '.'
        : 'Sale ' + sale + ': ' + negritas(tH(S)) + '.');
    } else {
      var adentro = T(1, {}, n, k, e);
      pasos.push(monoH(k, e) + ' es un ' + cual + ': ' + tH(adentro) + ' = ' + (afuera ? sale : negritas(sale)) + '.');
      if (afuera) pasos.push('Por el ' + monoH(c, o) + ' de afuera: ' + negritas(tH(S)) + '.');
    }
    var tail = cola(pasos), F = grupos();
    // el número sin su raíz
    if (sr.s > 1) falsa(F.otras, vTerm(T(c * sn, S.o, n, S.k, S.e)), 'Del ' + sn + ' sale ' + RAIZ_DE[n] + ', ' + sr.s + ', no el ' + sn + '.' + tail);
    if (hay(q)) {
      var l0 = orden(q)[0];
      // las letras sin su raíz
      falsa(F.otras, vTerm(T(cs, junto(o, veces(q, n)), n, S.k, S.e)),
        'De ' + l0 + sup(q[l0] * n) + ' sale ' + RAIZ_DE[n] + ', ' + l0 + sup(q[l0]) + ', no ' + l0 + sup(q[l0] * n) + '.' + tail);
      // lo que sale se queda también adentro
      falsa(F.otras, vTerm(T(cs, S.o, n, S.k, e)), 'Lo que sale ya no se queda adentro: de ' + l0 + sup(e[l0]) + ', adentro ' +
        (e[l0] % n ? 'sólo queda ' + l0 + sup(e[l0] % n) : 'no queda nada') + '.' + tail);
    }
    if (sr.s > 1) falsa(F.otras, vTerm(T(cs, S.o, n, k, S.e)), 'El ' + sn + ' ya salió como ' + sr.s + ': adentro ' +
      (sr.r > 1 ? 'sólo se queda el ' + sr.r : 'ya no queda número') + '.' + tail);
    // lo que no tiene pareja
    if (hay(sueltas)) {
      var l1 = orden(sueltas)[0];
      if (hay(q)) falsa(F.otras, vTerm(T(cs, S.o, n, S.k, {})), 'Faltó lo que no tiene ' + PAREJA[n] + ': ' + letrasH(sueltas) + ' se queda adentro.' + tail);
      falsa(F.otras, vTerm(T(cs, junto(S.o, x1(l1)), n, S.k, quita(S.e, L1(l1, sueltas[l1])))),
        'Sólo sale lo que tiene ' + PAREJA[n] + ': ' + l1 + sup(sueltas[l1]) + ' se queda adentro.' + tail);
    }
    // en la cúbica, de cada par
    if (n === 3) {
      var P2 = simpl(T(c, o, 2, k, e));
      falsa(F.fijas, vTerm(T(P2.c, P2.o, 3, P2.k, P2.e)), 'En la raíz cúbica sale uno de cada tercia, no de cada par.' + tail);
    }
    // el número que ya estaba afuera
    if (c > 1) {
      falsa(F.otras, vTerm(T(sr.s, S.o, n, S.k, S.e)), 'Faltó multiplicar por el ' + c + ' que ya estaba afuera.' + tail);
      if (sr.s > 1) falsa(F.respaldo, vTerm(T(c + sr.s, S.o, n, S.k, S.e)), 'Lo de afuera se multiplica: ' + c + ' · ' + sr.s + ' = ' + cs + '.' + tail);
    }
    return armar(tH(t), vTerm(S), F, {
      ask: 'Simplifica', pasos: pasos,
      datos: { tipo: n === 2 ? 'sacar-cuadrada' : 'sacar-cubica', claves: [clave('simplifica', tA(t))] }
    }, nivel);
  }

  /* ================= rl-semejantes: sumar y restar ================= */
  var BASE = { 2: [2, 3, 5, 6, 7], 3: [2, 3, 4, 5] };
  function armaSemejantes(nivel) {
    var n = nivel === 3 && coin(0.3) ? 3 : 2;
    var J = juego(nivel), x = J[0];
    var r = azar(BASE[n]);
    var be = nivel === 1 && coin(0.2) ? {} : L1(x, n === 3 && coin(0.35) ? 2 : 1);
    var lo = nivel > 1 && coin(nivel === 2 ? 0.3 : 0.5) ? x1(nivel === 3 && coin(0.3) ? J[1] : x) : {};
    var m = nivel === 1 ? 2 : nivel === 2 ? (coin(0.55) ? 2 : 3) : 3;
    var smax = n === 2 ? (nivel === 3 ? 5 : 4) : 3, tope = n === 2 ? (nivel === 3 ? 200 : 150) : 160;
    var ts = [], i;
    for (i = 0; i < m; i++) {
      var s = nivel === 1 && i === 0 && coin(0.6) ? 1 : rint(1, smax);
      var d = rint(1, nivel === 1 ? 6 : 4) * (i > 0 && coin(nivel === 1 ? 0.3 : 0.4) ? -1 : 1);
      var fuera = hay(lo) && coin(0.5);
      var t = T(d, fuera ? lo : {}, n, Math.pow(s, n) * r, fuera ? be : junto(be, veces(lo, n)));
      if (t.k > tope) return null;
      ts.push(t);
    }
    if (nivel > 1 && ts.every(simple)) return null;
    if (nivel === 1 && ts.every(simple) && coin(0.6)) return null;
    var S = ts.map(simpl), total = 0;
    for (i = 0; i < m; i++) total += S[i].c;
    if (!total || Math.abs(total) > 60) return null;
    // el que no es semejante (nivel 3): otro número adentro
    var otro = null, so = null;
    if (nivel === 3 && n === 2 && coin(0.3)) {
      var r2 = azar(BASE[2].filter(function (v) { return v !== r; })), s3 = rint(1, 4);
      otro = T(rint(1, 4) * (coin(0.4) ? -1 : 1), {}, 2, s3 * s3 * r2, be);
      so = simpl(otro);
    }
    var todos = ts.slice();
    if (otro) todos.splice(rint(1, m), 0, otro);
    var vistos = {};
    for (i = 0; i < todos.length; i++) { if (vistos[tA(pos(todos[i]))]) return null; vistos[tA(pos(todos[i]))] = true; }
    var res = [T(total, lo, n, r, be)].concat(so ? [so] : []);
    var sacados = todos.filter(function (t2) { return !simple(t2); }).map(function (t2) { return tH(t2) + ' = ' + tH(simpl(t2)); });
    var coefs = S.map(function (t2, j) { return j ? (t2.c < 0 ? ' − ' : ' + ') + Math.abs(t2.c) : num(t2.c); }).join('');
    var pasos = [];
    if (sacados.length) pasos.push('Saca: ' + sacados.join(' y ') + '.');
    pasos.push(so ? 'Junta los semejantes, ' + coefs + ' = ' + num(total) + '; ' + tH(pos(so)) + ' se queda aparte: ' + negritas(sumaH(res)) + '.'
      : 'Junta los de afuera, ' + coefs + ' = ' + num(total) + ': ' + negritas(sumaH(res)) + '.');
    var tail = cola(pasos), F = grupos();
    var extra = so ? [so] : [];
    var conExtra = function (t2) { return vSuma([t2].concat(extra)); };
    var base = tH(T(1, {}, n, r, be));
    // sumar lo de adentro, sin sacar (√2 + √3 = √5)
    if (m === 2 && !otro && ts.every(function (t2) { return Math.abs(t2.c) === 1 && !hay(t2.o); }) && mismas(ts[0].e, ts[1].e)) {
      var kk = ts[0].k + (ts[1].c < 0 ? -1 : 1) * ts[1].k;
      if (kk > 1) falsa(F.fijas, vTerm(T(1, {}, n, kk, ts[0].e)), 'Lo de adentro no se suma: ' + tH(pos(ts[0])) + ' ' +
        (ts[1].c < 0 ? MIN : '+') + ' ' + tH(pos(ts[1])) + ' no es ' + tH(T(1, {}, n, kk, ts[0].e)) + '. Primero saca; luego junta.' + tail);
    }
    // sumar también lo de adentro
    if (S.every(function (t2) { return t2.c > 0; })) falsa(F.otras, conExtra(T(total, lo, n, r * m, be)),
      'Sólo se suman los de afuera; lo de adentro se queda igual: ' + base + '.' + tail);
    // sacar sin la raíz
    var sinRaiz = 0, primero = null;
    for (i = 0; i < m; i++) {
      var sr = saca(ts[i].k, n);
      if (sr.s > 1 && !primero) primero = { t: ts[i], s: sr.s };
      sinRaiz += ts[i].c * Math.pow(sr.s, n);
    }
    if (primero && sinRaiz) falsa(F.otras, conExtra(T(sinRaiz, lo, n, r, be)), 'Del ' + Math.pow(primero.s, n) + ' de ' +
      tH(T(1, {}, n, primero.t.k, primero.t.e)) + ' sale ' + RAIZ_DE[n] + ', ' + primero.s + ', no el ' + Math.pow(primero.s, n) + '.' + tail);
    // el signo
    if (S.some(function (t2) { return t2.c < 0; })) {
      var todoMas = S.reduce(function (a, t2) { return a + Math.abs(t2.c); }, 0);
      falsa(F.otras, conExtra(T(todoMas, lo, n, r, be)), 'Se perdió el menos: ese término se resta.' + tail);
    }
    falsa(F.respaldo, conExtra(T(-total, lo, n, r, be)), 'Revisa el signo: ' + coefs + ' = ' + num(total) + '.' + tail);
    // sin la letra de afuera
    if (hay(lo)) falsa(F.otras, conExtra(T(total, {}, n, r, be)), 'Faltó la ' + orden(lo)[0] + ' que sale de la raíz: va afuera.' + tail);
    // multiplicar los de afuera
    if (m === 2) falsa(F.respaldo, conExtra(T(S[0].c * S[1].c, lo, n, r, be)), 'Los de afuera se suman, no se multiplican.' + tail);
    // juntar el que no es semejante
    if (so) falsa(F.fijas, vTerm(T(total + so.c, lo, n, r, be)), tH(pos(so)) + ' no es semejante: tiene otro número adentro y se queda aparte.' + tail);
    return armar(sumaH(todos), vSuma(res), F, {
      ask: 'Simplifica', pasos: pasos,
      datos: { tipo: (otro ? 'con-otro' : m + '-terminos') + (n === 3 ? '-cubica' : ''), claves: [clave('simplifica', sumaA(todos))] }
    }, nivel);
  }

  /* ================= rl-productos: multiplicar ================= */
  // Un radical por otro: √(6x) · √(3x) = √(18x²) = 3x√2.
  function prRadicales(nivel, J) {
    var x = J[0], y = J[1];
    var k1 = azar([1, 2, 3, 5, 6, 7, 10]), k2 = azar([2, 3, 5, 6, 7, 10, 11, 14, 15]);
    var e1 = x1(x), e2 = x1(x);
    if (nivel > 1 && coin(0.3)) e1 = coin() ? junto(e1, x1(y)) : x1(y);
    if (nivel > 1 && coin(0.3)) e2 = junto(e2, x1(y));
    var c1 = nivel === 1 ? azar([1, 1, 1, 2]) : azar([1, 1, 2, 3, 4]), c2 = nivel === 1 ? azar([1, 1, 2, 3]) : azar([1, 2, 3, 4, 5]);
    var A = T(c1, {}, 2, k1, e1), B = T(c2, {}, 2, k2, e2);
    if (tA(pos(A)) === tA(pos(B))) return null;
    var P = T(c1 * c2, {}, 2, k1 * k2, junto(e1, e2)), S = simpl(P);
    if (simple(P) || k1 * k2 > 200) return null;
    var pasos = ['Adentro con adentro y afuera con afuera: ' + tH(A) + ' · ' + tH(B) + ' = ' + tH(P) + '.',
      'Saca: ' + partido(P) + ' = ' + negritas(tH(S)) + '.'];
    var tail = cola(pasos), F = grupos(), sr = saca(k1 * k2, 2);
    if (mismas(e1, e2)) falsa(F.otras, vTerm(simpl(T(c1 * c2, {}, 2, k1 + k2, e1))), 'Lo de adentro se multiplica, no se suma.' + tail);
    if (sr.s > 1) falsa(F.otras, vTerm(T(S.c * sr.s, S.o, 2, S.k, S.e)), 'Del ' + sr.s * sr.s + ' sale su raíz, ' + sr.s + ', no el ' + sr.s * sr.s + '.' + tail);
    if (hay(S.o)) {
      var lq = orden(S.o)[0];
      falsa(F.otras, vTerm(T(S.c, junto(S.o, L1(lq, S.o[lq])), 2, S.k, S.e)), 'De ' + lq + sup(2 * S.o[lq]) + ' sale ' + lq + sup(S.o[lq]) + ', su raíz.' + tail);
    }
    var comunes = comun(e1, e2);
    if (hay(comunes)) {
      var lc = orden(comunes)[0];
      falsa(F.otras, vTerm(simpl(T(c1 * c2, {}, 2, k1 * k2, quita(junto(e1, e2), x1(lc))))), lc + ' · ' + lc + ' = ' + lc + '<sup>2</sup>, no ' + lc + '.' + tail);
    }
    if (c1 * c2 !== 1) {
      falsa(F.otras, vTerm(simpl(T(1, {}, 2, k1 * k2, junto(e1, e2)))), 'Faltó multiplicar los de afuera: ' + c1 + ' · ' + c2 + ' = ' + c1 * c2 + '.' + tail);
      if (c1 + c2 !== c1 * c2) falsa(F.respaldo, vTerm(simpl(T(c1 + c2, {}, 2, k1 * k2, junto(e1, e2)))), 'Los de afuera se multiplican: ' + c1 + ' · ' + c2 + ' = ' + c1 * c2 + '.' + tail);
    }
    return { enun: tH(A) + ' · ' + tH(B), correcta: vTerm(S), F: F, pasos: pasos, tipo: 'radical-por-radical', a: tA(A) + tA(B) };
  }
  // Los conjugados: (√x + 5)(√x − 5) = x − 25.
  function prConjugados(nivel, J) {
    var x = J[0];
    var d = nivel === 1 ? azar([1, 1, 1, 2, 3, 4, 5]) : azar([1, 1, 2, 3, 4]);
    var p = d === 1 && coin(nivel === 1 ? 0.5 : 0.4) ? azar([2, 3, 5, 6, 7]) : 1;
    var a = rint(nivel === 1 ? 1 : 2, 12), X = T(d, {}, 2, p, x1(x)), A = nume(a);
    var reves = nivel > 1 && coin(0.25);
    var f1 = reves ? [A, X] : [X, A], f2 = reves ? [A, neg(X)] : [X, neg(A)];
    var fs = coin() ? [f1, f2] : [f2, f1];
    var cx = d * d * p, a2 = a * a;
    // (lo de x) − a², o a² − (lo de x)
    var dif = function (cA, cX, lx) { return reves ? [nume(cA), T(-cX, lx || x1(x))] : [T(cX, lx || x1(x)), nume(-cA)]; };
    var res = dif(a2, cx);
    var pasos = ['Son conjugados: los de en medio se cancelan.',
      (reves ? alCuadrado(A) + ' − ' + alCuadrado(X) : alCuadrado(X) + ' − ' + alCuadrado(A)) + ' = ' + negritas(sumaH(res)) + '.'];
    var tail = cola(pasos), F = grupos();
    falsa(F.fijas, vSuma(dif(a, cx)), 'El ' + a + ' también se eleva al cuadrado: ' + a + '<sup>2</sup> = ' + a2 + '.' + tail);
    if (d > 1) falsa(F.otras, vSuma(dif(a2, d * p)), 'El ' + d + ' también se eleva: ' + alCuadrado(X) + ' = ' + monoH(cx, x1(x)) + '.' + tail);
    falsa(F.otras, vSuma(dif(a2, cx, L1(x, 2))), xPorX(x) + tail);
    falsa(F.otras, vSuma(reves ? [nume(a2), T(cx, x1(x))] : [T(cx, x1(x)), nume(a2)]), 'Con los conjugados queda una resta: el último va con menos.' + tail);
    var medio = T(-2 * d * a, {}, 2, p, x1(x));
    falsa(F.otras, vSuma(reves ? [nume(a2), medio, T(cx, x1(x))] : [T(cx, x1(x)), medio, nume(a2)]),
      'Ése es el binomio al cuadrado. Con los conjugados, los dos de en medio se cancelan.' + tail);
    return { enun: parH(sumaH(fs[0])) + parH(sumaH(fs[1])), correcta: vSuma(res), F: F, pasos: pasos, tipo: 'conjugados',
      a: '(' + sumaA(fs[0]) + ')(' + sumaA(fs[1]) + ')' };
  }
  // Un binomio por un radical: √(2x)(√(8x) − 3) = 4x − 3√(2x).
  function prBinomio(nivel, J) {
    var x = J[0];
    var p = nivel === 1 ? azar([1, 1, 2, 3]) : azar([1, 2, 3, 5, 6]);
    var w = nivel === 1 ? 1 : azar([1, 1, 2, 3]), q = p * w * w;
    var c = nivel === 1 ? azar([1, 1, 2, 3]) : azar([1, 2, 3, 4]);
    var a = rint(1, 9), sg = coin() ? 1 : -1;
    if (q > 200) return null;
    var R = T(c, {}, 2, p, x1(x)), Q = T(1, {}, 2, q, x1(x));
    var res = [T(c * p * w, x1(x)), T(sg * c * a, {}, 2, p, x1(x))];
    var P = T(c, {}, 2, p * q, L1(x, 2));
    var pasos = ['Reparte: ' + tH(R) + ' · ' + tH(Q) + ' = ' + (p * q > 1 || c > 1 ? tH(P) + ' = ' : '') + monoH(c * p * w, x1(x)) +
      ' y ' + tH(R) + ' · ' + (sg < 0 ? parH(MIN + a) : a) + ' = ' + tH(res[1]) + '.', 'Queda ' + negritas(sumaH(res)) + '.'];
    var tail = cola(pasos), F = grupos();
    falsa(F.fijas, vSuma([res[0], nume(sg * c * a)]), 'El ' + a + ' se multiplica por toda la raíz, ' + tH(R) + '.' + tail);
    falsa(F.otras, vSuma([T(c * p * w, L1(x, 2)), res[1]]), xPorX(x) + tail);
    if (p * w > 1) falsa(F.otras, vSuma([T(c * p * w * p * w, x1(x)), res[1]]), 'De ' + tH(T(1, {}, 2, p * q, L1(x, 2))) + ' sale su raíz, ' + monoH(p * w, x1(x)) + '.' + tail);
    falsa(F.otras, vSuma([res[0], neg(res[1])]), 'Revisa el signo: el ' + (sg < 0 ? MIN : '') + a + ' conserva su signo.' + tail);
    if (q !== p) falsa(F.otras, vSuma([res[0], T(sg * c * a, {}, 2, q, x1(x))]), 'El ' + a + ' se multiplica por la raíz de afuera, ' + tH(R) + '.' + tail);
    return { enun: tH(R) + parH(sumaH([Q, nume(sg * a)])), correcta: vSuma(res), F: F, pasos: pasos, tipo: 'binomio-por-radical',
      a: tA(R) + '(' + sumaA([Q, nume(sg * a)]) + ')' };
  }
  // Un binomio al cuadrado: (√x − 3)² = x − 6√x + 9.
  function prCuadrado(nivel, J) {
    var x = J[0];
    var d = nivel === 1 ? azar([1, 1, 1, 2, 3]) : azar([1, 1, 2, 3]);
    var p = d === 1 ? azar([1, 1, 2, 3, 5, 6, 7]) : nivel === 1 ? 1 : azar(d === 2 ? [1, 1, 2, 3] : [1, 1, 2]);
    var a = rint(1, 9), sg = coin() ? 1 : -1;
    var X = T(d, {}, 2, p, x1(x)), cx = d * d * p;
    var res = [T(cx, x1(x)), T(sg * 2 * d * a, {}, 2, p, x1(x)), nume(a * a)];
    var pasos = ['Al cuadrado: ' + alCuadrado(X) + ' = ' + monoH(cx, x1(x)) + '; el doble producto, 2 · ' + tH(X) + ' · ' +
      (sg < 0 ? parH(MIN + a) : a) + ' = ' + tH(res[1]) + ', y ' + a + '<sup>2</sup> = ' + a * a + '.',
      'Queda ' + negritas(sumaH(res)) + '.'];
    var tail = cola(pasos), F = grupos();
    falsa(F.fijas, vSuma([res[0], nume(sg * a * a)]), 'Falta el doble producto: el cuadrado de un binomio tiene tres términos.' + tail);
    falsa(F.otras, vSuma([res[0], T(sg * d * a, {}, 2, p, x1(x)), res[2]]), 'Al de en medio le falta el 2: es el doble producto.' + tail);
    falsa(F.otras, vSuma([T(cx, L1(x, 2)), res[1], res[2]]), xPorX(x) + tail);
    if (sg < 0) falsa(F.otras, vSuma([res[0], res[1], nume(-a * a)]), 'El último es positivo: ' + parH(MIN + a) + '<sup>2</sup> = ' + a * a + '.' + tail);
    if (d > 1) falsa(F.otras, vSuma([T(d * p, x1(x)), res[1], res[2]]), 'El ' + d + ' también se eleva: ' + alCuadrado(X) + ' = ' + monoH(cx, x1(x)) + '.' + tail);
    if (a > 2) falsa(F.respaldo, vSuma([res[0], res[1], nume(2 * a)]), a + '<sup>2</sup> = ' + a * a + ', no ' + 2 * a + '.' + tail);
    return { enun: parH(sumaH([X, nume(sg * a)])) + '<sup>2</sup>', correcta: vSuma(res), F: F, pasos: pasos, tipo: 'binomio-al-cuadrado',
      a: '(' + sumaA([X, nume(sg * a)]) + ')^2' };
  }
  // Nivel 3: (√x + √(2y))² = x + 2√(2xy) + 2y; también con números afuera, (2√x − 3√y)² = 4x − 12√(xy) + 9y.
  function prCuadradoDos(nivel, J) {
    var x = J[0], y = J[1], p = azar([1, 1, 2, 3, 5, 6, 7]), q = azar([1, 1, 2, 3, 5, 6, 7]), sg = coin() ? 1 : -1;
    var d = azar([1, 1, 1, 2, 3]), e = azar([1, 1, 1, 2, 3]);
    var X = T(d, {}, 2, p, x1(x)), Y = T(e, {}, 2, q, x1(y)), Ys = sg < 0 ? neg(Y) : Y;
    var xy = junto(x1(x), x1(y)), cx = d * d * p, cy = e * e * q;
    var medio = simpl(T(2 * sg * d * e, {}, 2, p * q, xy));
    var res = [T(cx, x1(x)), medio, T(cy, x1(y))];
    var pasos = ['Los cuadrados, ' + alCuadrado(X) + ' = ' + monoH(cx, x1(x)) + ' y ' + alCuadrado(Y) + ' = ' + monoH(cy, x1(y)) +
      '; el doble producto, 2 · ' + tH(X) + ' · ' + (sg < 0 ? parH(tH(Ys)) : tH(Y)) + ' = ' + tH(medio) + '.', 'Queda ' + negritas(sumaH(res)) + '.'];
    var tail = cola(pasos), F = grupos();
    falsa(F.fijas, vSuma([res[0], T(sg * cy, x1(y))]), 'Falta el doble producto: el cuadrado de un binomio tiene tres términos.' + tail);
    falsa(F.otras, vSuma([res[0], simpl(T(sg * d * e, {}, 2, p * q, xy)), res[2]]), 'Al de en medio le falta el 2: es el doble producto.' + tail);
    falsa(F.otras, vSuma([res[0], T(2 * sg * d * e * p * q, xy), res[2]]),
      tH(T(1, {}, 2, p, x1(x))) + ' · ' + tH(T(1, {}, 2, q, x1(y))) + ' = ' + tH(T(1, {}, 2, p * q, xy)) + ', con su raíz.' + tail);
    falsa(F.otras, vSuma([T(cx, L1(x, 2)), medio, T(cy, L1(y, 2))]), xPorX(x) + tail);
    if (d > 1) falsa(F.otras, vSuma([T(d * p, x1(x)), medio, res[2]]), 'El ' + d + ' también se eleva: ' + alCuadrado(X) + ' = ' + monoH(cx, x1(x)) + '.' + tail);
    if (e > 1) falsa(F.otras, vSuma([res[0], medio, T(e * q, x1(y))]), 'El ' + e + ' también se eleva: ' + alCuadrado(Y) + ' = ' + monoH(cy, x1(y)) + '.' + tail);
    return { enun: parH(sumaH([X, Ys])) + '<sup>2</sup>', correcta: vSuma(res), F: F, pasos: pasos, tipo: 'dos-raices-al-cuadrado',
      a: '(' + sumaA([X, Ys]) + ')^2' };
  }
  // Nivel 3: (2√x + √(3y))(2√x − √(3y)) = 4x − 3y.
  function prConjugadosDos(nivel, J) {
    var x = J[0], y = J[1], d = azar([1, 1, 2, 3]), e = azar([1, 1, 2, 3]), p = azar([1, 2, 3, 5, 6, 7]), q = azar([1, 1, 2, 3, 5, 6, 7]);
    var X = T(d, {}, 2, p, x1(x)), Y = T(e, {}, 2, q, x1(y));
    var cx = d * d * p, cy = e * e * q, res = [T(cx, x1(x)), T(-cy, x1(y))];
    var fs = coin() ? [[X, Y], [X, neg(Y)]] : [[X, neg(Y)], [X, Y]];
    var pasos = ['Son conjugados: los de en medio se cancelan.', alCuadrado(X) + ' − ' + alCuadrado(Y) + ' = ' + negritas(sumaH(res)) + '.'];
    var tail = cola(pasos), F = grupos();
    falsa(F.otras, vSuma([T(cx, L1(x, 2)), T(-cy, L1(y, 2))]), xPorX(x) + tail);
    falsa(F.otras, vSuma([T(cx, x1(x)), T(cy, x1(y))]), 'Con los conjugados queda una resta.' + tail);
    if (d > 1) falsa(F.fijas, vSuma([T(d * p, x1(x)), T(-cy, x1(y))]), 'El ' + d + ' también se eleva: ' + alCuadrado(X) + ' = ' + monoH(cx, x1(x)) + '.' + tail);
    if (e > 1) falsa(F.fijas, vSuma([T(cx, x1(x)), T(-e * q, x1(y))]), 'El ' + e + ' también se eleva: ' + alCuadrado(Y) + ' = ' + monoH(cy, x1(y)) + '.' + tail);
    falsa(F.otras, vSuma([T(cx, x1(x)), simpl(T(-2 * d * e, {}, 2, p * q, junto(x1(x), x1(y)))), T(cy, x1(y))]),
      'Ése es el binomio al cuadrado. Con los conjugados, los de en medio se cancelan.' + tail);
    return { enun: parH(sumaH(fs[0])) + parH(sumaH(fs[1])), correcta: vSuma(res), F: F, pasos: pasos, tipo: 'conjugados-dos-raices',
      a: '(' + sumaA(fs[0]) + ')(' + sumaA(fs[1]) + ')' };
  }
  // Nivel 3: dos raíces cúbicas, ∛(4x²) · ∛(2x) = 2x; también con números afuera, 2∛(4x²) · 3∛(2x) = 12x.
  var CUBICAS = [[4, 2], [9, 3], [4, 6], [2, 12], [9, 6], [25, 5], [4, 10], [2, 20], [3, 18], [12, 18], [6, 36], [3, 9],
    [5, 25], [6, 9], [12, 2], [18, 3], [20, 2], [10, 4], [2, 4], [4, 9], [6, 4], [3, 12]];
  function prCubicas(nivel, J) {
    var x = J[0], par = azar(CUBICAS), k1 = par[0], k2 = par[1];
    if (coin()) { k1 = par[1]; k2 = par[0]; }
    var a1 = rint(1, 2), a2 = rint(1, 2), c1 = azar([1, 1, 2, 3]), c2 = azar([1, 1, 2, 3]), c = c1 * c2;
    var A = T(c1, {}, 3, k1, L1(x, a1)), B = T(c2, {}, 3, k2, L1(x, a2));
    if (!simple(A) || !simple(B) || k1 * k2 > 250) return null;
    var P = T(c, {}, 3, k1 * k2, L1(x, a1 + a2)), S = simpl(P), sr = saca(k1 * k2, 3);
    if (simple(P)) return null;
    var pasos = [(c > 1 ? 'Afuera con afuera y adentro con adentro: ' : 'Adentro con adentro: ') + tH(A) + ' · ' + tH(B) + ' = ' + tH(P) + '.',
      'Saca: ' + partido(P) + ' = ' + negritas(tH(S)) + '.'];
    var tail = cola(pasos), F = grupos();
    var P2 = simpl(T(c, {}, 2, k1 * k2, L1(x, a1 + a2)));
    falsa(F.fijas, vTerm(T(P2.c, P2.o, 3, P2.k, P2.e)), 'En la raíz cúbica sale uno de cada tercia, no de cada par.' + tail);
    if (sr.s > 1) falsa(F.otras, vTerm(T(S.c * sr.s * sr.s, S.o, 3, S.k, S.e)), 'Del ' + Math.pow(sr.s, 3) + ' sale su raíz cúbica, ' + sr.s + '.' + tail);
    if (a1 + a2 >= 3) falsa(F.otras, vTerm(T(S.c, junto(S.o, L1(x, 2)), 3, S.k, S.e)), 'De ' + x + '<sup>3</sup> sale ' + x + ', su raíz cúbica.' + tail);
    falsa(F.otras, vTerm(simpl(T(c, {}, 3, k1 + k2, L1(x, a1 + a2)))), 'Lo de adentro se multiplica, no se suma.' + tail);
    if (c > 1) falsa(F.otras, vTerm(simpl(T(1, {}, 3, k1 * k2, L1(x, a1 + a2)))),
      (c1 > 1 && c2 > 1 ? 'Faltó multiplicar los de afuera: ' + c1 + ' · ' + c2 + ' = ' + c + '.' : 'Faltó el ' + c + ' de afuera.') + tail);
    if (a1 + a2 >= 3) falsa(F.respaldo, vTerm(T(S.c, S.o, 3, S.k, L1(x, a1 + a2))), 'Lo que sale ya no se queda adentro.' + tail);
    return { enun: tH(A) + ' · ' + tH(B), correcta: vTerm(S), F: F, pasos: pasos, tipo: 'cubicas', a: tA(A) + tA(B) };
  }
  var PRODUCTOS = {
    1: [[prRadicales, 1], [prConjugados, 1], [prBinomio, 1], [prCuadrado, 1]],
    2: [[prRadicales, 1], [prConjugados, 1], [prBinomio, 1], [prCuadrado, 1]],
    3: [[prRadicales, 0.6], [prConjugados, 0.6], [prBinomio, 0.6], [prCuadrado, 0.6], [prCuadradoDos, 1], [prConjugadosDos, 1], [prCubicas, 1]]
  };
  function armaProductos(nivel) {
    var q = sorteo(PRODUCTOS[nivel])(nivel, juego(nivel));
    if (!q) return null;
    return armar(q.enun, q.correcta, q.F, {
      ask: 'Multiplica y simplifica', pasos: q.pasos, datos: { tipo: q.tipo, claves: [clave('simplifica', q.a)] }
    }, nivel);
  }

  /* ================= rl-racionalizar: quitar la raíz de abajo ================= */
  // Con un término abajo: 6/√(2x) = 3√(2x)/x.
  function raUno(nivel, J) {
    var x = J[0], y = J[1];
    var k = azar(nivel === 1 ? [1, 2, 3, 5, 6, 7] : [1, 2, 3, 5, 6, 7, 10]);
    var e = nivel === 1 ? (coin(0.8) ? x1(x) : {}) : azar([x1(x), x1(x), junto(x1(x), x1(y)), L1(x, 3), {}]);
    if (k === 1 && !hay(e)) return null;
    var c = nivel === 1 ? 1 : azar([1, 1, 2, 3]);
    var a = rint(1, 15), aL = nivel > 1 && coin(0.3) ? x1(x) : {};
    var Dn = T(c, {}, 2, k, e), D = simpl(Dn);
    var abajoC = D.c * D.k, abajoL = junto(D.o, D.e);
    var res = fraccionMono(a, aL, 2, D.k, D.e, abajoC, abajoL);
    var R = T(1, {}, 2, D.k, D.e), Rh = tH(R);
    var pasos = [];
    if (!simple(Dn)) pasos.push('Primero saca: ' + tH(Dn) + ' = ' + tH(D) + '.');
    var antes = fr(tH(T(a, aL, 2, D.k, D.e)), monoH(abajoC, abajoL), false, eM(abajoC, abajoL).p);
    pasos.push('Arriba y abajo por ' + Rh + ': ' + (antes !== res.h ? antes + ' = ' : '') + negritas(res.h) + '.');
    var tail = cola(pasos), F = grupos();
    // sólo abajo
    var g = mcd(a, abajoC), cm = comun(aL, abajoL), nc = a / g, dc = abajoC / g, nl = quita(aL, cm), dl = quita(abajoL, cm);
    falsa(F.fijas, dc === 1 && !hay(dl) ? vTerm(T(nc, nl, 2, 1, {})) : vF(eM(nc, nl), eM(dc, dl)),
      'Multiplicaste sólo abajo: arriba también va ' + Rh + '.' + tail);
    // la raíz arriba, sin su radicando abajo
    falsa(F.otras, fraccionMono(a, aL, 2, D.k, D.e, D.c, D.o), 'Abajo también queda lo de adentro: ' + Rh + ' · ' + Rh + ' = ' + monoH(D.k, D.e) + '.' + tail);
    // √a · √a = a²
    falsa(F.otras, fraccionMono(a, aL, 2, D.k, D.e, abajoC * D.k, junto(abajoL, D.e)), Rh + ' · ' + Rh + ' = ' + monoH(D.k, D.e) + ', no su cuadrado.' + tail);
    // cancelar lo de adentro con lo de afuera
    if (D.k > 1) falsa(F.otras, fraccionMono(a, aL, 2, 1, D.e, D.c, junto(D.o, D.e)), 'Lo de adentro de la raíz no se cancela con lo de abajo: el ' + D.k + ' de ' + Rh + ' se queda.' + tail);
    return { enun: fr(monoH(a, aL), tH(Dn), false, Dn.c !== 1), correcta: res, F: F, pasos: pasos, tipo: 'un-termino',
      a: monoA(a, aL) + '/' + tA(Dn) };
  }
  // Con un binomio abajo, por su conjugado: a/(d√(px) ± b) = a(d√(px) ∓ b)/(d²px − b²).
  function raBinomio(nivel, J) {
    var x = J[0];
    var d = nivel === 1 ? 1 : azar([1, 1, 2, 3]), p = nivel === 1 ? 1 : d === 1 && coin(0.35) ? azar([2, 3, 5]) : 1;
    var bb = rint(1, 9), sg = coin() ? 1 : -1, a = rint(1, nivel === 1 ? 9 : 12);
    var cx = d * d * p;
    if (mcd(cx, bb * bb) !== 1) return null;
    var X = T(d, {}, 2, p, x1(x));
    var den = [X, nume(sg * bb)], conj = [X, nume(-sg * bb)];
    var abajo = [T(cx, x1(x)), nume(-bb * bb)];
    var res = vF(eKP(a, conj), eS(abajo));
    var pasos = ['El conjugado de ' + sumaH(den) + ' es ' + sumaH(conj) + ': arriba y abajo por él.',
      'Abajo, ' + alCuadrado(X) + ' − ' + bb + '<sup>2</sup> = ' + sumaH(abajo) + ': ' + negritas(res.h) + '.'];
    var tail = cola(pasos), F = grupos();
    falsa(F.fijas, vF(eKP(a, den), eS(abajo)), 'El conjugado cambia el signo de en medio: arriba va ' + sumaH(conj) + '.' + tail);
    if (bb > 1) falsa(F.otras, vF(eKP(a, conj), eS([T(cx, x1(x)), nume(-bb)])), 'El ' + bb + ' también se eleva: ' + bb + '<sup>2</sup> = ' + bb * bb + '.' + tail);
    falsa(F.otras, vF(eM(a, {}), eS(abajo)), 'Multiplicaste sólo abajo: arriba también va ' + sumaH(conj) + '.' + tail);
    falsa(F.otras, vF(eKP(a, conj), eS(den)), 'Multiplicaste sólo arriba: abajo también va ' + sumaH(conj) + ', y así se quita la raíz.' + tail);
    falsa(F.otras, vF(eKP(a, conj), eS([T(cx, L1(x, 2)), nume(-bb * bb)])), xPorX(x) + tail);
    falsa(F.otras, vF(eKP(a, conj), eS([T(cx, x1(x)), nume(bb * bb)])), 'Con el conjugado, abajo queda una resta.' + tail);
    if (d > 1) falsa(F.respaldo, vF(eKP(a, conj), eS([T(d * p, x1(x)), nume(-bb * bb)])), 'El ' + d + ' también se eleva: ' + alCuadrado(X) + ' = ' + monoH(cx, x1(x)) + '.' + tail);
    return { enun: fr(String(a), sumaH(den), false, true), correcta: res, F: F, pasos: pasos, tipo: 'binomio-letras',
      a: a + '/(' + sumaA(den) + ')' };
  }
  // Con números: a/(√P ± Q) o a/(√P ± √Q).
  var CON_NUMEROS = [[2, 1], [3, 1], [5, 1], [5, 2], [6, 1], [6, 2], [7, 1], [7, 2], [10, 1], [10, 3], [11, 1], [11, 3], [13, 3],
    [14, 3], [15, 3], [17, 4], [19, 4]];
  var DOS_RAICES = [[3, 2], [5, 2], [5, 3], [6, 5], [7, 2], [7, 3], [7, 5], [10, 7], [11, 7], [6, 2], [10, 6], [11, 5]];
  function raNumeros() {
    var dos = coin(0.4), par = azar(dos ? DOS_RAICES : CON_NUMEROS), P = par[0], Q = par[1], sg = coin() ? 1 : -1;
    var A = T(1, {}, 2, P, {}), B = dos ? T(1, {}, 2, Q, {}) : nume(Q);
    var Q2 = dos ? Q : Q * Q, D = P - Q2, a = rint(1, 12);
    var den = [A, sg < 0 ? neg(B) : B], conj = [A, sg < 0 ? B : neg(B)];
    var res = fraccionNum(a, conj, D);
    var pasos = ['Arriba y abajo por el conjugado, ' + sumaH(conj) + '. Abajo, ' + P + ' − ' + Q2 + ' = ' + D + '.',
      mcd(a, D) > 1 && D > 1 ? 'Simplifica: ' + fr(eKP(a, conj).h, String(D)) + ' = ' + negritas(res.h) + '.' : 'Queda ' + negritas(res.h) + '.'];
    var tail = cola(pasos), F = grupos();
    falsa(F.fijas, fraccionNum(a, den, D), 'El conjugado cambia el signo de en medio: arriba va ' + sumaH(conj) + '.' + tail);
    falsa(F.otras, (function () { var g2 = mcd(a, D); return D / g2 === 1 ? vNum(a / g2) : vF(eM(a / g2, {}), eM(D / g2, {})); })(),
      'Multiplicaste sólo abajo: arriba también va ' + sumaH(conj) + '.' + tail);
    falsa(F.otras, fraccionNum(a, conj, P + Q2), 'Con el conjugado, abajo queda una resta: ' + P + ' − ' + Q2 + ' = ' + D + '.' + tail);
    falsa(F.otras, vF(eKP(a, conj), eS(den)), 'Multiplicaste sólo arriba: abajo también va ' + sumaH(conj) + ', y así se quita la raíz.' + tail);
    if (!dos && Q > 1 && P - Q > 0) falsa(F.otras, fraccionNum(a, conj, P - Q), 'El ' + Q + ' también se eleva: ' + Q + '<sup>2</sup> = ' + Q2 + '.' + tail);
    if (D > 1) falsa(F.respaldo, vE(eKP(a, conj)), 'Falta dividir entre lo de abajo, ' + D + '.' + tail);
    return { enun: fr(String(a), sumaH(den), false, true), correcta: res, F: F, pasos: pasos, tipo: dos ? 'dos-raices-numeros' : 'binomio-numeros',
      a: a + '/(' + sumaA(den) + ')' };
  }
  // Nivel 3: una raíz arriba, (d√(px) + b)/(d√(px) − b) o k√(px)/(√(px) ± b), y dos raíces abajo, c/(√(px) ± √(qy)).
  // Los números se eligen sin factores comunes (d·p con b, p con q) para que la fracción que queda ya no se simplifique.
  function raArriba(nivel, J) {
    var x = J[0], y = J[1], bb = rint(2, 9), sg = coin() ? 1 : -1, tipo = azar(['doble', 'raiz', 'dos']);
    var F = grupos(), pasos, tail, res, enun, a, p, X;
    if (tipo === 'dos') {
      p = azar([1, 1, 2, 3, 5, 6, 7]);
      var q = azar([1, 1, 2, 3, 5, 6, 7]);
      if (mcd(p, q) !== 1) return null;
      X = T(1, {}, 2, p, x1(x));
      var Y = T(1, {}, 2, q, x1(y)), c = rint(1, 9);
      var den = [X, sg < 0 ? neg(Y) : Y], conj = [X, sg < 0 ? Y : neg(Y)], abajo = [T(p, x1(x)), T(-q, x1(y))];
      res = vF(eKP(c, conj), eS(abajo));
      pasos = ['Arriba y abajo por el conjugado, ' + sumaH(conj) + ': abajo, ' + alCuadrado(X) + ' − ' + alCuadrado(Y) + ' = ' + sumaH(abajo) + '.',
        'Queda ' + negritas(res.h) + '.'];
      tail = cola(pasos);
      falsa(F.fijas, vF(eKP(c, den), eS(abajo)), 'El conjugado cambia el signo de en medio: arriba va ' + sumaH(conj) + '.' + tail);
      falsa(F.otras, vF(eM(c, {}), eS(abajo)), 'Multiplicaste sólo abajo: arriba también va ' + sumaH(conj) + '.' + tail);
      falsa(F.otras, vF(eKP(c, conj), eS(den)), 'Multiplicaste sólo arriba: abajo también va ' + sumaH(conj) + ', y así se quita la raíz.' + tail);
      falsa(F.otras, vF(eKP(c, conj), eS([T(p, x1(x)), T(q, x1(y))])), 'Con el conjugado, abajo queda una resta.' + tail);
      falsa(F.otras, vF(eKP(c, conj), eS([T(p, L1(x, 2)), T(-q, L1(y, 2))])), xPorX(x) + tail);
      enun = fr(String(c), sumaH(den), false, true);
      a = c + '/(' + sumaA(den) + ')';
    } else {
      var B = nume(bb), b2 = bb * bb;
      if (tipo === 'doble') {
        // (d√(px) + b)/(d√(px) − b) = (d²px + 2db√(px) + b²)/(d²px − b²)
        var d = azar([1, 1, 1, 2, 3, 4, 5]);
        p = azar(d === 1 ? [1, 1, 2, 3, 5, 6, 7] : d <= 3 ? [1, 1, 2, 3, 5, 7] : [1]);
        if (mcd(d * p, bb) !== 1) return null;
        X = T(d, {}, 2, p, x1(x));
        var cx = d * d * p, abajoX = [T(cx, x1(x)), nume(-b2)];
        var arriba = [X, sg < 0 ? neg(B) : B], abajoO = [X, sg < 0 ? B : neg(B)];
        var top = [T(cx, x1(x)), T(sg * 2 * d * bb, {}, 2, p, x1(x)), nume(b2)];
        res = vF(eS(top), eS(abajoX));
        pasos = ['Arriba y abajo por ' + sumaH(arriba) + ', el conjugado de abajo: arriba, ' + parH(sumaH(arriba)) + '<sup>2</sup> = ' + sumaH(top) +
          ', y abajo, ' + sumaH(abajoX) + '.', 'Queda ' + negritas(res.h) + '.'];
        tail = cola(pasos);
        // sin el doble producto, arriba quedan los dos cuadrados: d²px + b² (con «−», la fracción valdría 1)
        falsa(F.fijas, vF(eS([T(cx, x1(x)), nume(b2)]), eS(abajoX)), 'Arriba falta el doble producto: ' + parH(sumaH(arriba)) + '<sup>2</sup> tiene tres términos.' + tail);
        falsa(F.otras, vF(eS(top), eS([T(cx, x1(x)), nume(-bb)])), 'El ' + bb + ' también se eleva: ' + bb + '<sup>2</sup> = ' + b2 + '.' + tail);
        falsa(F.otras, vF(eS(arriba), eS(abajoX)), 'Multiplicaste sólo abajo: arriba también va ' + sumaH(arriba) + '.' + tail);
        falsa(F.otras, vF(eS(top), eS([T(cx, x1(x)), nume(b2)])), 'Con el conjugado, abajo queda una resta.' + tail);
        if (d > 1) falsa(F.otras, vF(eS([T(d * p, x1(x)), top[1], top[2]]), eS([T(d * p, x1(x)), nume(-b2)])),
          'El ' + d + ' también se eleva: ' + alCuadrado(X) + ' = ' + monoH(cx, x1(x)) + '.' + tail);
        enun = fr(sumaH(arriba), sumaH(abajoO), true, true);
        a = '(' + sumaA(arriba) + ')/(' + sumaA(abajoO) + ')';
      } else {
        // k√(px)/(√(px) ± b) = (kpx ∓ kb√(px))/(px − b²)
        var k = azar([1, 1, 2, 3, 4, 5]);
        p = azar([1, 1, 2, 3, 5, 6, 7]);
        if (mcd(p, bb) !== 1) return null;
        X = T(1, {}, 2, p, x1(x));
        var K = T(k, {}, 2, p, x1(x)), abajoP = [T(p, x1(x)), nume(-b2)];
        var den2 = [X, sg < 0 ? neg(B) : B], conj2 = [X, sg < 0 ? B : neg(B)];
        var top2 = [T(k * p, x1(x)), T(-sg * k * bb, {}, 2, p, x1(x))];
        res = vF(eS(top2), eS(abajoP));
        pasos = ['Arriba y abajo por el conjugado, ' + sumaH(conj2) + ': arriba, ' + tH(K) + parH(sumaH(conj2)) + ' = ' + sumaH(top2) +
          ', y abajo, ' + sumaH(abajoP) + '.', 'Queda ' + negritas(res.h) + '.'];
        tail = cola(pasos);
        falsa(F.fijas, vF(eS([T(k * p, x1(x)), T(sg * k * bb, {}, 2, p, x1(x))]), eS(abajoP)), 'El conjugado cambia el signo de en medio: arriba va ' + sumaH(conj2) + '.' + tail);
        falsa(F.otras, vF(eS(top2), eS([T(p, x1(x)), nume(-bb)])), 'El ' + bb + ' también se eleva: ' + bb + '<sup>2</sup> = ' + b2 + '.' + tail);
        falsa(F.otras, vF(eT(K), eS(abajoP)), 'Multiplicaste sólo abajo: arriba también va ' + sumaH(conj2) + '.' + tail);
        falsa(F.otras, vF(eS(top2), eS(den2)), 'Multiplicaste sólo arriba: abajo también va ' + sumaH(conj2) + ', y así se quita la raíz.' + tail);
        falsa(F.otras, vF(eS(top2), eS([T(p, x1(x)), nume(b2)])), 'Con el conjugado, abajo queda una resta.' + tail);
        enun = fr(tH(K), sumaH(den2), false, true);
        a = tA(K) + '/(' + sumaA(den2) + ')';
      }
    }
    return { enun: enun, correcta: res, F: F, pasos: pasos, tipo: 'arriba-' + tipo, a: a };
  }
  var RACIONALIZAR = {
    1: [[raUno, 1], [raBinomio, 1], [raNumeros, 0.5]],
    2: [[raUno, 1], [raBinomio, 1], [raNumeros, 0.6]],
    3: [[raUno, 0.7], [raBinomio, 0.8], [raNumeros, 0.4], [raArriba, 1.2]]
  };
  function armaRacionalizar(nivel) {
    var q = sorteo(RACIONALIZAR[nivel])(nivel, juego(nivel));
    if (!q) return null;
    return armar(q.enun, q.correcta, q.F, {
      ask: 'Racionaliza', pasos: q.pasos, datos: { tipo: q.tipo, claves: [clave('racionaliza', q.a)] }
    }, nivel);
  }

  /* ================= rl-ideas: de concepto ================= */
  var rx = raiz1('x');
  var PITAGORAS = [[36, 64], [64, 36], [25, 144], [144, 25], [81, 144], [144, 81]];
  var TERNAS = [[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [8, 15], [15, 8]];
  var IDEAS = [
    { id: 'semejantes', nivel: 1, arma: function () {
      var t3 = T(3, {}, 2, 2, x1('x')), t5 = T(5, {}, 2, 2, x1('x'));
      return {
        ask: 'Cuándo son semejantes dos radicales', enun: 'Como ' + tH(t3) + ' y ' + tH(t5) + '.',
        bien: vTxt('Si tienen el mismo índice y lo mismo adentro'),
        por: 'Mismo índice y lo mismo adentro: se suman los de afuera, 3 + 5 = 8.',
        mal: [[vTxt('Si tienen el mismo número afuera'), 'El de afuera puede ser cualquiera: ' + tH(t3) + ' y ' + tH(t5) + ' lo son.'],
          [vTxt('Basta con que tengan las mismas letras'), tH(T(1, {}, 2, 2, x1('x'))) + ' y ' + tH(T(1, {}, 2, 3, x1('x'))) + ' tienen la misma letra y no lo son.'],
          [vTxt('Si los dos son raíces cuadradas'), 'También debe ser igual lo de adentro: ' + tH(T(1, {}, 2, 2, {})) + ' y ' + tH(T(1, {}, 2, 3, {})) + ' no lo son.']],
        claves: ['texto:semejantes']
      };
    } },
    { id: 'conjugado', nivel: 1, arma: function () {
      var a = rint(1, 9), sg = coin() ? 1 : -1, d = azar([1, 1, 1, 2, 3]), X = T(d, {}, 2, 1, x1('x'));
      var b0 = [X, nume(sg * a)], c0 = [X, nume(-sg * a)];
      return {
        ask: 'Cuál es el conjugado', enun: 'De ' + sumaH(b0) + '.',
        bien: vTxt(sumaH(c0), sumaA(c0)), por: 'El conjugado cambia sólo el signo de en medio: ' + negritas(sumaH(c0)) + '.',
        mal: [[vTxt(sumaH(b0), sumaA(b0)), 'Ése es el mismo binomio: hay que cambiar el signo de en medio.'],
          [vTxt(sumaH([neg(X), nume(sg * a)]), sumaA([neg(X), nume(sg * a)])), 'Ése le cambió el signo a la raíz; el conjugado cambia el de en medio.'],
          [vTxt(sumaH([T(d * d, x1('x')), nume(-a * a)]), 'producto'), 'Ése es el producto de los dos; el conjugado es ' + sumaH(c0) + '.']],
        claves: ['texto:conjugado:' + sumaA(b0)]
      };
    } },
    { id: 'arribaAbajo', nivel: 1, arma: function () {
      var k = azar([2, 3, 5, 6, 7]), rk = tH(T(1, {}, 2, k, {}));
      return {
        ask: 'Por qué se multiplica arriba y abajo', enun: 'Al racionalizar ' + fr('1', rk) + '.',
        bien: vTxt('Para multiplicar por 1: el valor no cambia'),
        por: fr(rk, rk) + ' = 1: ' + negritas('el número es el mismo') + ', y abajo ya no hay raíz.',
        mal: [[vTxt('Para que arriba quede una raíz'), 'Lo que importa es abajo: que ya no quede raíz.'],
          [vTxt('Para que abajo quede 1'), 'Abajo queda ' + k + ': ' + rk + ' · ' + rk + ' = ' + k + '.'],
          [vTxt('Para que el resultado sea entero'), fr(rk, String(k)) + ' no es entero: es el mismo número, sin raíz abajo.']],
        claves: ['texto:arribaabajo:' + k]
      };
    } },
    { id: 'raizSuma', nivel: 1, texto: false, arma: function () {
      var p = azar(PITAGORAS), a = Math.sqrt(p[0]), c = Math.sqrt(p[1]), t = Math.sqrt(p[0] + p[1]);
      var r = raizH('', 2, p[0] + ' + ' + p[1]);
      return {
        ask: 'Cuánto vale', enun: r,
        bien: vNum(t), por: r + ' = ' + tH(T(1, {}, 2, p[0] + p[1], {})) + ' = ' + negritas(String(t)) + ': primero se suma adentro.',
        mal: [[vNum(a + c), 'La raíz de una suma no es la suma de las raíces: ' + tH(T(1, {}, 2, p[0], {})) + ' + ' + tH(T(1, {}, 2, p[1], {})) + ' = ' + (a + c) + ' y ' + r + ' = ' + t + '.'],
          [vNum(p[0] + p[1]), 'Ésa es la suma de adentro; falta sacar su raíz.'],
          [vNum(a * c), 'La raíz no se reparte en una suma: primero se suma adentro.']],
        claves: ['texto:raizsuma:' + p[0] + ',' + p[1]]
      };
    } },
    { id: 'xNegativa', nivel: 2, arma: function () {
      var v = rint(2, 9), r = tH(T(1, {}, 2, 1, L1('x', 2)));
      return {
        ask: 'Cuánto vale', enun: r + ' con x = ' + MIN + v + ', si las letras pueden ser negativas.',
        bien: vNum(v), por: r + ' = ' + tH(T(1, {}, 2, v * v, {})) + ' = ' + negritas(String(v)) + ': sin la condición de positivas, es |x|.',
        mal: [[vNum(-v), r + ' = x sólo si x es positiva: aquí sale |x|.'],
          [vNum(v * v), 'Ése es x<sup>2</sup>; falta sacar su raíz.'],
          [vTxt('±' + v, 'pm' + v), 'La raíz cuadrada da un solo número, el positivo.']],
        claves: ['texto:xnegativa:' + v]
      };
    } },
    { id: 'abajoQueda', nivel: 2, arma: function () {
      var a = rint(1, 9), sg = coin() ? 1 : -1, b0 = [rx, nume(sg * a)], abajo = [T(1, x1('x')), nume(-a * a)];
      return {
        ask: 'Qué queda abajo', enun: 'Al racionalizar ' + fr('1', sumaH(b0), false, true) + ' con su conjugado.',
        bien: vSuma(abajo),
        por: parH(sumaH(b0)) + parH(sumaH([rx, nume(-sg * a)])) + ' = ' + negritas(sumaH(abajo)) + '.',
        mal: [[vSuma([T(1, x1('x')), nume(-a)]), 'El ' + a + ' también se eleva: ' + a + '<sup>2</sup> = ' + a * a + '.'],
          [vSuma([T(1, x1('x')), nume(a * a)]), 'Con el conjugado sale una resta.'],
          [vSuma([T(1, L1('x', 2)), nume(-a * a)]), xPorX('x')]],
        claves: ['texto:abajo:' + sumaA(b0)]
      };
    } },
    { id: 'semejanteA', nivel: 2, arma: function () {
      var r = azar([2, 3, 5, 6, 7]), w = azar([2, 3, 4, 5]), otro = azar([2, 3, 5, 6, 7].filter(function (v) { return v !== r; }));
      var base = T(1, {}, 2, r, x1('x')), si = T(1, {}, 2, w * w * r, x1('x'));
      var cuad = T(1, {}, 2, r, L1('x', 2)), ajeno = T(1, {}, 2, otro, x1('x')), fuera = T(r, {}, 2, 1, x1('x'));
      if (w * w * r > 150) return null;
      return {
        ask: 'Cuál es semejante', enun: 'A ' + tH(base) + '.',
        bien: vTerm(si), por: negritas(tH(si)) + ' = ' + tH(simpl(si)) + ': adentro queda ' + monoH(r, x1('x')) + '.',
        mal: [[vTerm(cuad), tH(cuad) + ' = ' + tH(simpl(cuad)) + ': adentro queda ' + r + ', no ' + monoH(r, x1('x')) + '.'],
          [vTerm(ajeno), 'Adentro tiene otro número: ' + otro + ', no ' + r + '.'],
          [vTerm(fuera), 'El ' + r + ' está afuera; adentro debe quedar ' + monoH(r, x1('x')) + '.']],
        claves: ['texto:semejantea:' + r]
      };
    } },
    { id: 'saleRaiz', nivel: 2, arma: function () {
      var k = rint(2, 12), t = T(1, {}, 2, k * k, L1('x', 2));
      return {
        ask: 'Qué sale de la raíz', enun: 'En ' + tH(t) + '.',
        bien: vSuma([T(k, x1('x'))]), por: 'Sale la raíz del ' + k * k + ', ' + k + ', y la de x<sup>2</sup>, x: ' + tH(t) + ' = ' + negritas(monoH(k, x1('x'))) + '.',
        mal: [[vSuma([T(k * k, x1('x'))]), 'Del ' + k * k + ' sale su raíz, ' + k + ', no el ' + k * k + '.'],
          [vSuma([T(k, L1('x', 2))]), 'De x<sup>2</sup> sale x, su raíz.'],
          [vSuma([T(k * k, L1('x', 2))]), 'Ése es lo de adentro: falta sacar su raíz.']],
        claves: ['texto:sale:' + k]
      };
    } },
    { id: 'raizSumaLetra', nivel: 2, arma: function () {
      var tr = azar(TERNAS), a = tr[0], b = tr[1], c = Math.sqrt(a * a + b * b), r = raizH('', 2, 'x<sup>2</sup> + ' + b * b);
      return {
        ask: 'Cuánto vale', enun: r + ' con x = ' + a + '.',
        bien: vNum(c), por: 'Con x = ' + a + ': ' + raizH('', 2, a + '<sup>2</sup> + ' + b * b) + ' = ' + tH(T(1, {}, 2, a * a + b * b, {})) +
          ' = ' + negritas(String(c)) + '.',
        mal: [[vNum(a + b), 'La raíz de una suma no se reparte: ' + r + ' no es x + ' + b + '.'],
          [vNum(a * a + b * b), 'Ésa es la suma de adentro; falta sacar su raíz.'],
          [vNum(a + b * b), 'De x<sup>2</sup> sola sí sale x, pero aquí x<sup>2</sup> va sumada: primero se suma adentro.']],
        claves: ['texto:raizsumaletra:' + a + ',' + b]
      };
    } },
    { id: 'cubica', nivel: 3, arma: function () {
      var t = T(1, {}, 3, 8, L1('x', 3));
      return {
        ask: 'De cada cuántos factores iguales sale uno', enun: 'En una raíz cúbica, como ' + tH(t) + '.',
        bien: vTxt('De cada tres'), por: 'De cada tercia sale uno: ' + tH(t) + ' = ' + negritas('2x') + '.',
        mal: [[vTxt('De cada dos'), 'Ésa es la raíz cuadrada: de cada par sale uno.'],
          [vTxt('De cada uno'), 'Saldría todo: ' + tH(t) + ' sería 8x<sup>3</sup>, y es 2x.'],
          [vTxt('De cada seis'), 'Con seis iguales salen dos: de x<sup>6</sup> sale x<sup>2</sup>.']],
        claves: ['texto:cubica']
      };
    } },
    { id: 'paraQue', nivel: 3, arma: function () {
      var a = rint(2, 9), b0 = [rx, nume(a)], abajo = sumaH([T(1, x1('x')), nume(-a * a)]);
      return {
        ask: 'Para qué se usa el conjugado', enun: 'Al racionalizar ' + fr('1', sumaH(b0), false, true) + '.',
        bien: vTxt('Para que abajo quede ' + abajo + ', sin raíz', 'bien'),
        por: parH(sumaH(b0)) + parH(sumaH([rx, nume(-a)])) + ' = ' + negritas(abajo) + ': los de en medio se cancelan.',
        mal: [[vTxt('Para cambiarle el signo a la fracción'), 'El valor no cambia: se multiplica por 1.'],
          [vTxt('Para que arriba quede sin raíz'), 'Arriba sí queda la raíz: la que se quita es la de abajo.'],
          [vTxt('Para que abajo quede un cuadrado'), parH(sumaH(b0)) + '<sup>2</sup> sigue con raíz: tiene el doble producto.']],
        claves: ['texto:paraque:' + a]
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
      ask: q.ask, texto: c.texto !== false, pasos: pasos,
      datos: { tipo: 'concepto', id: c.id, claves: q.claves }
    }, nivel);
  }

  M.GENERADORES['rl-sacar'] = sinRepetir(armaSacar);
  M.GENERADORES['rl-semejantes'] = sinRepetir(armaSemejantes);
  M.GENERADORES['rl-productos'] = sinRepetir(armaProductos);
  M.GENERADORES['rl-racionalizar'] = sinRepetir(armaRacionalizar);
  M.GENERADORES['rl-ideas'] = sinRepetir(armaIdeas);
})();
