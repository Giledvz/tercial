/*
 * ejercicios-fracciones-algebraicas.js — generadores de la semana 27 (Matemáticas): las fracciones algebraicas.
 * Simplificar (y los valores que se excluyen), multiplicar y dividir, sumar y restar y, en el nivel 3, fracciones
 * dentro de fracciones, para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cuatro
 * generadores, con tres niveles cada uno. Todo sale sin calculadora: coeficientes enteros chicos y factorizaciones de
 * los casos de Factorización (factor común, diferencia de cuadrados, trinomio cuadrado perfecto, x² + bx + c y, en el
 * nivel 3, ax² + bx + c). Cada respuesta va simplificada y factorizada como en Factorización: el número, la x y los
 * binomios (primero el que lleva número junto a la x; luego los de +, luego los de −, del número chico al grande); lo
 * que ya no se factoriza va al final. Un menos va adelante de la fracción.
 *
 *   fa-simplifica  simplificar una fracción (nivel 1: binomios, factor común, diferencias de cuadrados y trinomios;
 *                  nivel 2: también cuadrados perfectos, un número afuera de una diferencia y los opuestos, a − x;
 *                  nivel 3: también una x o un número afuera de un trinomio y ax² + bx + c) y qué valores se
 *                  excluyen. Los errores: tachar términos iguales arriba y abajo; tachar las x al final; factorizar
 *                  un trinomio con los signos al revés; perder el número o la x que se sacó; olvidar el −1 de los
 *                  opuestos; cancelar todo un cuadrado; tomar x² − a² como (x − a)²; cancelar x + a con x − a. En los
 *                  excluidos: buscarlos después de cancelar, en el numerador, con el signo cambiado o en los dos.
 *   fa-multiplica  multiplicar o dividir dos fracciones que se cancelan en cruz. Los errores: multiplicar en cruz;
 *                  al dividir, no voltear, voltear la primera o voltear las dos; y los de factorizar de arriba.
 *   fa-suma        sumar o restar con el mismo denominador; con denominadores sin nada en común; con denominadores
 *                  que se factorizan y comparten un factor (niveles 2 y 3), y, en el nivel 3, fracciones dentro de
 *                  fracciones. Los errores: sumar también los denominadores, sumar de frente, no multiplicar los
 *                  numeradores, multiplicar cada numerador por su propio denominador, olvidar multiplicar uno, que el
 *                  menos alcance sólo al primer término, restar al revés, perder un número y tachar términos; en las
 *                  fracciones dentro de fracciones, tachar los 1, multiplicar en lugar de dividir, voltear la de
 *                  arriba y cancelar el factor que no es.
 *   fa-ideas       de concepto, con pocas versiones (no cuenta para el mínimo de variedad): qué se cancela, cómo se
 *                  divide, hasta dónde llega el menos, cuándo se buscan los excluidos, el mínimo común denominador, una
 *                  que ya no se simplifica, la resta de dos inversos y la suma de tres (el puente a la física) y, en
 *                  el nivel 3, el hoyo de la gráfica.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una correcta,
 * y cada falsa es un error real con su explicación; ninguna falsa vale lo mismo que la correcta. Cada val trae { k, h }:
 * la clave para comparar y lo que se ve. meta.datos guarda las claves del ejercicio. Ninguno repite un ejemplo de la
 * lección (EN_LA_LECCION) ni un ejercicio de la tarea (EN_LA_TAREA). En el nivel 2, el del reto, cada pregunta cabe en
 * el reto: la pregunta y el enunciado juntos, hasta 120 caracteres; cada opción, hasta 45; y los pasos, el «porque»,
 * hasta 170 (contadas las fracciones en línea, con sus paréntesis).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NBSP = ' ';          // el signo no se separa de su término
  var IGUAL = NBSP + '=' + NBSP;
  var TEMA = 'Las fracciones algebraicas';

  /* ---------- Azar ---------- */
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function nz(a, b) { var x; do { x = rint(a, b); } while (x === 0); return x; }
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
  function sorteo(pesos) {
    var total = 0, i;
    for (i = 0; i < pesos.length; i++) total += pesos[i][1];
    var x = Math.random() * total;
    for (i = 0; i < pesos.length; i++) { x -= pesos[i][1]; if (x < 0) return pesos[i][0]; }
    return pesos[pesos.length - 1][0];
  }
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  // Una raíz entera de −m a m (sin 0) que no esté en «evita».
  function raiz(nivel, evita) {
    var m = nivel === 1 ? 6 : 7, r, n = 0;
    do { r = nz(-m, m); } while (evita.indexOf(r) >= 0 && ++n < 60);
    return r;
  }
  function kAl(nivel) { return rint(2, nivel === 1 ? 4 : 5); }

  /* ---------- Polinomios ----------
     Un arreglo de enteros, del número solo al término de mayor grado: [−25, 0, 1] es x² − 25. */
  function recorta(p) {
    var q = p.slice();
    while (q.length > 1 && !q[q.length - 1]) q.pop();
    for (var i = 0; i < q.length; i++) q[i] = q[i] || 0;
    return q;
  }
  function esCero(p) { p = recorta(p); return p.length === 1 && p[0] === 0; }
  function grado(p) { return recorta(p).length - 1; }
  function lider(p) { p = recorta(p); return p[p.length - 1]; }
  function por(a, b) {
    var r = [], i, j;
    for (i = 0; i < a.length + b.length - 1; i++) r.push(0);
    for (i = 0; i < a.length; i++) for (j = 0; j < b.length; j++) r[i + j] += a[i] * b[j];
    return recorta(r);
  }
  function mas(a, b, s) {
    var r = [], n = Math.max(a.length, b.length);
    for (var i = 0; i < n; i++) r.push((a[i] || 0) + (s === undefined ? 1 : s) * (b[i] || 0));
    return recorta(r);
  }
  function escala(p, k) { return recorta(p.map(function (c) { return c * k; })); }
  function terminos(p) { return recorta(p).filter(function (c) { return c; }).length; }
  function desc(p) { return recorta(p).slice().reverse().join(','); }
  function iguales(a, b) { return desc(a) === desc(b); }
  var X = [0, 1];
  function bin(c) { return [c, 1]; }          // x + c

  /* ---------- Factorizar ----------
     La forma factorizada: { s: el signo, k: el número (positivo), x: la potencia de x, lin: los factores ax + b con
     a > 0 (uno por vez, repetidos si van al cuadrado), resto: lo que ya no se factoriza con enteros }. */
  function divisores(n) { n = Math.abs(n); var d = []; for (var i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; }
  // q entre ax + b, si es exacto.
  function entreLineal(q, a, b) {
    var n = q.length - 1, r = [], k;
    for (k = 0; k < n; k++) r.push(0);
    for (k = n; k >= 1; k--) {
      var t = k === n ? q[n] : q[k] - b * r[k];
      if (t % a !== 0) return null;
      r[k - 1] = t / a;
    }
    return q[0] - b * r[0] === 0 ? r : null;
  }
  // El orden de Factorización: (2x + 1)(x + 3), (x + 3)(x − 5), (x − 2)(x − 3).
  function ordenLin(f, g) {
    if (f[0] !== g[0]) return g[0] - f[0];
    if ((f[1] > 0) !== (g[1] > 0)) return f[1] > 0 ? -1 : 1;
    return Math.abs(f[1]) - Math.abs(g[1]);
  }
  function factoriza(p) {
    p = recorta(p);
    var n = p.length - 1, s = p[n] < 0 ? -1 : 1, g = 0, i;
    for (i = 0; i <= n; i++) g = mcd(g, p[i]);
    var q = p.map(function (c) { return s * c / g; }), x = 0, lins = [], hay = true;
    while (q.length > 1 && q[0] === 0) { q.shift(); x++; }
    while (q.length > 1 && hay) {
      hay = false;
      var as = divisores(q[q.length - 1]), bs = divisores(q[0]);
      for (var u = 0; u < as.length && !hay; u++) {
        for (var v = 0; v < bs.length && !hay; v++) {
          for (var w = 0; w < 2 && !hay; w++) {
            var a = as[u], b = w ? -bs[v] : bs[v];
            if (mcd(a, b) !== 1) continue;
            var r = entreLineal(q, a, b);
            if (r) { lins.push([a, b]); q = r; hay = true; }
          }
        }
      }
    }
    return { s: s, k: g, x: x, lin: lins.sort(ordenLin), resto: q.length > 1 ? [q] : [] };
  }
  function expande(f) {
    var p = [f.k], i;
    for (i = 0; i < f.x; i++) p = por(p, X);
    f.lin.forEach(function (l) { p = por(p, [l[1], l[0]]); });
    f.resto.forEach(function (r) { p = por(p, r); });
    return p;
  }
  function claveLin(l) { return l[0] + ',' + l[1]; }
  // Cancela los factores comunes: el número (su máximo común divisor), la x y cada binomio repetido.
  function cancela(fn, fd) {
    var g = mcd(fn.k, fd.k), x = Math.min(fn.x, fd.x), fuera = [];
    var n = { k: fn.k / g, x: fn.x - x, lin: fn.lin.slice(), resto: fn.resto.slice() };
    var d = { k: fd.k / g, x: fd.x - x, lin: fd.lin.slice(), resto: fd.resto.slice() };
    n.lin = n.lin.filter(function (l) {
      for (var i = 0; i < d.lin.length; i++) if (claveLin(d.lin[i]) === claveLin(l)) { d.lin.splice(i, 1); fuera.push(l); return false; }
      return true;
    });
    n.resto = n.resto.filter(function (r) {
      for (var i = 0; i < d.resto.length; i++) if (iguales(d.resto[i], r)) { d.resto.splice(i, 1); return false; }
      return true;
    });
    return { s: fn.s * fd.s, n: n, d: d, fuera: fuera, kFuera: g, xFuera: x };
  }
  // La fracción N/D simplificada; null si N o D valen 0.
  function simple(N, D) { return esCero(N) || esCero(D) ? null : cancela(factoriza(N), factoriza(D)); }
  function esUno(f) { return f.k === 1 && !f.x && !f.lin.length && !f.resto.length; }
  function constante(c) { return !c.n.x && !c.n.lin.length && !c.n.resto.length && esUno(c.d); }
  // Las raíces enteras de una forma factorizada (sólo con binomios x + c); null si tiene otra cosa.
  function raices(f) {
    if (f.resto.length || f.lin.some(function (l) { return l[0] !== 1; })) return null;
    var r = f.x ? [0] : [];
    f.lin.forEach(function (l) { if (r.indexOf(-l[1]) < 0) r.push(-l[1]); });
    return r.sort(function (a, b) { return a - b; });
  }

  /* ---------- Escritura ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  function sup(n) { return n > 1 ? '<sup>' + n + '</sup>' : ''; }
  function negritas(s) { return '<b>' + s + '</b>'; }
  function termino(c, i) { var a = Math.abs(c); return i === 0 ? String(a) : (a === 1 ? '' : a) + 'x' + sup(i); }
  // Un polinomio desarrollado, del mayor grado al número solo: «x² − 25», «2x² + 7x + 3». Uno de dos términos que
  // empieza en negativo y acaba en un número positivo va con el número adelante: «4 − x», «16 − x²», «12 − 3x».
  function pstr(p) {
    p = recorta(p);
    var orden = [], i;
    for (i = p.length - 1; i >= 0; i--) if (p[i]) orden.push(i);
    if (!orden.length) return '0';
    if (orden.length === 2 && p[orden[0]] < 0 && orden[1] === 0 && p[0] > 0) orden.reverse();
    return orden.map(function (e, j) {
      var c = p[e];
      return j ? NBSP + (c < 0 ? MIN : '+') + NBSP + termino(c, e) : (c < 0 ? MIN : '') + termino(c, e);
    }).join('');
  }
  function linStr(l) { return (l[0] === 1 ? '' : l[0]) + 'x' + NBSP + (l[1] < 0 ? MIN : '+') + NBSP + Math.abs(l[1]); }
  function agrupa(lins) {
    var g = [];
    lins.forEach(function (l) {
      var u = g[g.length - 1];
      if (u && claveLin(u.l) === claveLin(l)) u.m++; else g.push({ l: l, m: 1 });
    });
    return g;
  }
  // Un producto factorizado, sin su signo: { h, suelto, partes }. «3x(x + 2)», «(x + 3)²», y un binomio solo sin
  // paréntesis: «x + 5» (suelto: con un menos adelante o en línea, los lleva). partes: cuántas cosas multiplica.
  function prod(f) {
    var cabeza = (f.k !== 1 ? String(f.k) : '') + (f.x ? 'x' + sup(f.x) : '');
    var partes = agrupa(f.lin).map(function (g) { return { h: linStr(g.l), m: g.m }; })
      .concat(f.resto.map(function (r) { return { h: pstr(r), m: 1 }; }));
    if (!cabeza && partes.length === 1 && partes[0].m === 1) return { h: partes[0].h, suelto: true, partes: 1 };
    var h = cabeza + partes.map(function (p) { return '(' + p.h + ')' + sup(p.m); }).join('');
    return { h: h || '1', suelto: false, partes: (f.k !== 1 ? 1 : 0) + (f.x ? 1 : 0) + partes.length };
  }
  // Un lado desarrollado, para el enunciado: «x² − 5x» (suelto), «4x²» (dos partes: en línea, entre paréntesis).
  function lado(p) {
    p = recorta(p);
    var t = terminos(p);
    return { h: pstr(p), suelto: t > 1, partes: t === 1 && p.length > 1 && Math.abs(lider(p)) !== 1 ? 2 : 1 };
  }
  // Una fracción apilada. fa-p marca lo que en línea va entre paréntesis (el «porque» del reto en la tele).
  function fr(n, d) {
    return '<span class="fr"><span class="fr__n' + (n.suelto ? ' fa-p' : '') + '">' + n.h + '</span>' +
      '<span class="fr__d' + (d.suelto || d.partes > 1 ? ' fa-p' : '') + '">' + d.h + '</span></span>';
  }
  function frE(N, D) { return fr(lado(N), lado(D)); }
  function chico(t) { return { h: t, suelto: false, partes: 1 }; }
  // Un polinomio factorizado, con su signo: «(x + 3)(x − 2)», «−(x − 4)», «3(x + 4)».
  function fact(p) {
    var f = factoriza(p), h = prod(f);
    return f.s < 0 ? MIN + (h.suelto ? '(' + h.h + ')' : h.h) : h.h;
  }
  // N/D factorizada, sin cancelar, con el signo adelante (sinSigno: sin él, para juntarlo adelante de un producto).
  function frFact(N, D, sinSigno) {
    var fn = factoriza(N), fd = factoriza(D);
    return (!sinSigno && fn.s * fd.s < 0 ? MIN : '') + (esUno(fd) ? prod(fn).h : fr(prod(fn), prod(fd)));
  }
  function signoDe(P) { return lider(P) < 0 ? -1 : 1; }
  // Dos fracciones factorizadas que se multiplican, con el signo de las dos adelante: «−(…)/(…) · (…)/(…)».
  function productoFact(A, B, C, D) {
    var s = signoDe(A) * signoDe(B) * signoDe(C) * signoDe(D);
    return (s < 0 ? MIN : '') + frFact(A, B, true) + NBSP + '·' + ' ' + frFact(C, D, true);
  }
  // Una fracción ya simplificada: «−», el numerador y el denominador; sin denominador, el producto solo.
  // Un numerador negativo de dos términos que acaba en un número positivo va sin el menos: «(9 − 2x)/…», «3 − x».
  function ver(c) {
    var n = prod(c.n), s = c.s < 0 ? MIN : '';
    if (c.s < 0 && n.suelto) {
      var menos = escala(expande(c.n), -1);
      if (terminos(menos) === 2 && menos[0] > 0) { n = lado(menos); s = ''; }
    }
    if (esUno(c.d)) return s + (s && n.suelto ? '(' + n.h + ')' : n.h);
    return s + fr(n, prod(c.d));
  }
  function claveV(c) { return 'v:' + desc(escala(expande(c.n), c.s)) + '/' + desc(expande(c.d)); }
  function valor(c) { return c ? { k: claveV(c), h: ver(c) } : null; }
  function vale(N, D) { return valor(simple(N, D)); }
  function vTxt(h, k) { return { k: 't:' + (k || h), h: h }; }
  function enLista(cosas) { return cosas.length < 2 ? cosas.join('') : cosas.slice(0, -1).join(', ') + ' y ' + cosas[cosas.length - 1]; }
  // Los valores que se excluyen: «x ≠ −3 y x ≠ 3».
  function excluye(rs) {
    if (!rs.length) return 'Ninguno';
    return enLista(rs.map(function (r) { return 'x' + NBSP + '≠' + NBSP + num(r); }));
  }
  function vExcl(rs) { return vTxt(excluye(rs), 'e:' + rs.join(',')); }
  // Lo que se canceló: «x − 1», «3 y x», «(x + 2)²».
  function cancelado(c) {
    var cosas = [];
    if (c.kFuera > 1) cosas.push(String(c.kFuera));
    if (c.xFuera) cosas.push('x' + sup(c.xFuera));
    agrupa(c.fuera.slice().sort(ordenLin)).forEach(function (g) { cosas.push(g.m > 1 ? '(' + linStr(g.l) + ')' + sup(g.m) : linStr(g.l)); });
    return enLista(cosas);
  }
  // El paso de cancelar: «Cancela x − 1: (x + 3)/(x + 1).» o, si no hay nada que cancelar, «Ya no se simplifica: …».
  function pasoCancela(c) {
    var lista = cancelado(c);
    return (lista ? 'Cancela ' + lista + ': ' : 'Ya no se simplifica: ') + negritas(ver(c)) + '.';
  }

  /* ---------- Las claves: lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve matematicas/fracciones-algebraicas.html. La idea y la trampa de los excluidos,
     (x² − 25)/(x² − 5x) = (x + 5)/x (con x ≠ 0 y x ≠ 5); la regla de simplificar, (2x − 6)/(x² − 9) = 2/(x + 3) (con
     x ≠ −3 y x ≠ 3); la escena, (x² + 2x − 3)/(x² − 1) = (x + 3)/(x + 1); los
     opuestos, (4 − x)/(x² − 16) = −1/(x + 4) y (5 − x)/(x − 5) = −1; la regla de multiplicar,
     2x/(x + 3) · (x² − 9)/(4x²) = (x − 3)/(2x); la de dividir, (x² − 1)/(3x) ÷ (x + 1)/(6x²) = 2x(x − 1); la de sumar,
     (x + 4)/(x + 2) + x/(x + 2) = 2 y 2/x + 3/(x + 1) = (5x + 2)/(x(x + 1)); el común de (x + 1)² y (x + 1)(x − 1);
     la de fracciones dentro de fracciones, (1 − 1/x)/(1 − 1/x²) = x/(x + 1); la comparación,
     1/(x² + 2x) + 1/(x² − 4) = 2(x − 1)/(x(x + 2)(x − 2)); las trampas, (x + 4)/x, (x² + 16)/(x + 4), 1/x + 1/3 y
     (2x + 1)/(x − 2) − (x + 3)/(x − 2) = 1; el puente, 1/a + 1/b = (a + b)/ab; y los dos ejemplos:
     (x² − 4)/(x² + 5x + 6) · (3x + 9)/(x² − 2x) = 3/x y (x + 5)/(x² + x − 2) − 2/(x² − x) = (x + 4)/(x(x + 2)).
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-fracciones-algebraicas.html). Nace vacía.
     Cómo se arma la clave (las dos listas usan la misma). Sale de la expresión tal como se pregunta, ya ordenada, no de
     su resultado: así, la misma fracción escrita de otro modo cuenta igual, y dos fracciones distintas que dan lo mismo
     no se estorban.
       Un polinomio se escribe con sus coeficientes desarrollados, del mayor grado al número solo, separados por comas,
       con 0 en los que faltan, el guion de teclado como signo menos y sin espacios: x² − 5x → 1,-5,0; 4 − x → -1,4;
       4x² → 4,0,0; 3 → 3.
       Una fracción N/D, como «N/D»: el numerador y el denominador desarrollados, y si el de abajo empieza en negativo,
       los dos con el signo cambiado (x − 4)/(16 − x²) → -1,4/1,0,-16, lo mismo que (4 − x)/(x² − 16).
       'f:N/D'          una fracción sola, se pida lo que se pida: simplificarla o sus valores excluidos.
                        (x² − 25)/(x² − 5x) → 'f:1,0,-25/1,-5,0'; (4 − x)/(x² − 16) → 'f:-1,4/1,0,-16'.
       's:A|B'          una suma de dos fracciones, cada una como N/D, ordenadas como texto (A + B cuenta igual que
                        B + A): 2/x + 3/(x + 1) → 's:2/1,0|3/1,1'.
       'r:A|B'          una resta, en el orden en que se escribe: (x + 5)/(x² + x − 2) − 2/(x² − x) →
                        'r:1,5/1,1,-2|2/1,-1,0'.
       'm:A|B'          una multiplicación, ordenadas como texto: 2x/(x + 3) · (x² − 9)/(4x²) → 'm:1,0,-9/4,0,0|2,0/1,3'.
       'd:A|B'          una división, en su orden: (x² − 1)/(3x) ÷ (x + 1)/(6x²) → 'd:1,0,-1/3,0|1,1/6,0,0'.
       'c:A|B'          una fracción dentro de una fracción: lo de arriba y lo de abajo, cada uno hecho una sola
                        fracción y simplificado: (1 − 1/x)/(1 − 1/x²) → (x − 1)/x entre (x² − 1)/x² →
                        'c:1,-1/1,0|1,0,-1/1,0,0'.
       'mcm:A|B'        el mínimo común denominador de dos denominadores, desarrollados y ordenados como texto:
                        (x + 1)² y (x + 1)(x − 1) → 'mcm:1,0,-1|1,2,1'.
       'texto:idea'     las preguntas de concepto de fa-ideas: 'texto:factores' (qué se cancela), 'texto:voltea'
                        (cómo se divide), 'texto:menos' (hasta dónde llega el menos), 'texto:excluidos' (cuándo se buscan),
                        'texto:resta-inversos' (1/a − 1/b), 'texto:tres-inversos' (1/a + 1/b + 1/c) y
                        'texto:inversos' (1/a + 1/b, la de la lección). La que ya no se simplifica y la del hoyo van con
                        la clave 'f:' de su fracción; la del común, con su 'mcm:'.
     Cada ejercicio lleva su clave: basta que esté en una lista para que no salga. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la idea y la trampa de los excluidos, y la regla de simplificar
    'f:1,0,-25/1,-5,0', 'f:2,-6/1,0,-9',
    // la escena: la fracción y la simplificada
    'f:1,2,-3/1,0,-1', 'f:1,3/1,1',
    // los opuestos (la regla y la trampa)
    'f:-1,4/1,0,-16', 'f:-1,5/1,-5',
    // las reglas de multiplicar y de dividir
    'm:1,0,-9/4,0,0|2,0/1,3', 'd:1,0,-1/3,0|1,1/6,0,0',
    // las de sumar: el mismo denominador, denominadores distintos y el común de (x + 1)² y (x + 1)(x − 1)
    's:1,0/1,2|1,4/1,2', 's:2/1,0|3/1,1', 'mcm:1,0,-1|1,2,1',
    // la fracción dentro de una fracción
    'c:1,-1/1,0|1,0,-1/1,0,0',
    // la comparación
    's:1/1,0,-4|1/1,2,0',
    // las trampas: (x + 4)/x, (x² + 16)/(x + 4), 1/x + 1/3 y la resta
    'f:1,4/1,0', 'f:1,0,16/1,4', 's:1/1,0|1/3', 'r:2,1/1,-2|1,3/1,-2',
    // el puente
    'texto:inversos',
    // ejemplo 1 y ejemplo 2
    'm:1,0,-4/1,5,6|3,9/1,-2,0', 'r:1,5/1,1,-2|2/1,-1,0'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-fracciones-algebraicas.html): sus 142 claves, de excluir-practica.json
    'f:7,21/1,3,0', 'f:1,-9,0/4,-36', 'f:12,0,0/3,6,0', 'f:5,-40,0/15,0', 'f:1,0,-49/2,14', 'f:6,-6/1,0,-1',
    'f:1,0,-16/1,4,-32', 'f:1,0,-4/1,-12,20', 'f:1,-6,-27/1,-9,0', 'f:1,7,-18/1,0,-4', 'f:1,0,-25/1,-13,40',
    'f:1,9,8/1,5,-24', 'f:1,-2,1/1,7,-8', 'f:3,6,3/1,1,0', 'f:1,3,-40/1,10,16', 'f:1,-10,16/1,-4,4', 'f:-3,30/1,-10',
    'f:-1,8/1,-6,-16', 'f:-1,3,40/1,-8', 'f:-6,30/1,-5,0', 'f:-1,0,36/1,2,-48', 'f:-1,9/2,-18,0', 'f:2,0,-18/1,-6,9',
    'f:3,0,-3/6,6', 'f:1,0,-16,0/3,-12,0', 'f:1,0,-1,0/1,7,-8', 'f:2,15,-8/1,8,0', 'f:3,-4,-4/1,0,-4,0', 'f:1,1/1,-9',
    'f:5/1,8,0', 'f:1,0/1,0,-49', 'f:1,-3/1,-9,0', 'f:1,10/1,10,0', 'f:1,-8/1,-10,16', 'f:1,0,-1/1,-7,-8',
    'f:3,0/1,-4,-45', 'f:1,6/2,12,0', 'f:1,0,-4/1,0,-9,0', 'f:1,0/1,2,-15,0', 'f:1,-5/1,0,-25,0',
    'm:1,0/1,-6|1,6/1,2,0', 'm:1,-1/1,9|1,3/1,0,-1', 'm:1,-4/3,0|2,0/1,0,-16', 's:1/1,9,0|3/1,0,-9',
    'r:1,4/1,0,-16|2/1,8', 'm:1,-9/6,0,0|3,0/1,-9', 'm:1,0,-4/5,0|10,0,0/1,2', 'm:1,0,-16/1,9,0|1,9/1,-4,0',
    'm:1,-1/1,8,0|1,8/1,0,-1', 'm:1,0,-9/1,9,0|1,9/1,3', 'm:1,-6/1,8|4,32/1,0,-36', 'm:1,-8/10,0|5,0,0/1,-4,-32',
    'm:1,-10,25/1,-8,0|1,-8/1,-5', 'm:1,-7,-8/2,2,0|6,0/1,-8', 'm:1,-2,0/1,-8|1,-5,-24/1,3,0',
    'm:-1,6/1,4|1,0,-16/1,-6,0', 'm:1,2,-48/4,0|2,0,0/1,0,-36', 'm:1,-3/1,1|2,1,-1/1,0,-9',
    'm:1,0,-25,0/1,0,-9|1,3/1,5,0', 'm:1,0,-1/1,3,0|1,6,9/3,-3', 'd:1,9/4,0|1,9/8,0,0', 'd:1,0,-16/6,0|1,-4/3,0',
    'd:7,0/1,8|14,0,0/1,8,0', 'd:1,10,0/1,0,-4|1,10/1,-2', 'd:1,0,-9/1,-9,0|1,-3/1,-9', 'd:1,-8/1,0,-1|1,-8,0/1,1',
    'd:1,-2,-35/3,0|1,-7/9,0,0', 'd:1,8,16/1,0,-9|1,4/1,-3', 'd:-1,5/1,2,0|1,-5/1,2', 'd:2,0,-8/1,10,0|1,2/1,10',
    'd:1,-9,18/1,0,-36|1,-3/1,6', 'd:1,-4,0/1,2,-8|1,0,-16/1,-2', 'd:2,7,-4/1,0,-16|1,0/1,-4',
    'd:1,-6,9/4,0|1,0,-9/8,0,0', 'd:1,0,-9,0/1,7|1,3,0/1,0,-49', 'r:1,0,0/1,7|49/1,7', 'r:1,0,0/1,-6|6,0/1,-6',
    'r:5,0/1,-9|45/1,-9', 'r:1,2,0/1,-5|35/1,-5', 's:1,0,0/1,3|5,6/1,3', 'r:3,8/1,8,0|2,0/1,8,0',
    'r:4,1/1,0,-4|3,-1/1,0,-4', 'r:3,5/1,0,-9|2,2/1,0,-9', 'r:7,-2/1,0,-25|2,-27/1,0,-25', 's:1,-5,0/1,-8|3,-48/1,-8',
    's:1,-2,0/1,0,-1|1,-2/1,0,-1', 'r:1,0,4/1,-2,0|4,0/1,-2,0', 's:1,5,0/1,0,-16|3,16/1,0,-16',
    'r:1,8,0/1,4,0|5,4/1,4,0', 'r:1,6,0/1,0,-49|2,21/1,0,-49', 's:1,-9,0/1,0,-9|1,3,0/1,0,-9',
    'r:3,-1,0/1,2,0|1,-5,0/1,2,0', 'r:2,7,0/1,0,-36|1,0,-6/1,0,-36', 'mcm:4,0|6,0,0', 'mcm:1,3,0|3,9',
    'mcm:1,-8,0|2,-16', 'mcm:1,-2,0|5,0,0', 'mcm:1,0,-9|1,3,0', 'mcm:1,0,-25|3,-15', 'mcm:1,0,-1|1,9,8',
    'mcm:1,-4,4|1,0,-4', 'mcm:1,0,-4,0|1,2,0', 'mcm:1,14,49|1,7,0', 'mcm:1,-1,-12|1,0,-16', 'mcm:1,-6,9|2,0,-18',
    's:2/1,-8|5/1,0', 'r:3/1,9|1/1,0', 's:1/1,0,0|3/2,0', 's:1,0/1,-2|1,0/1,2', 'r:2,0/1,-3|6/1,3',
    'r:1,1/1,-8|1,-1/1,8', 'r:1,0/1,6|1,-6/1,0', 's:1/1,7|2/1,0,-49', 'r:8/1,-8,0|1/1,-8', 'r:6/1,3,0|2/1,0',
    's:1/1,-7,0|3/1,0,-49', 'r:1,0/1,0,-49|1/1,-7', 'r:1,6/1,0,-4|2/1,-2', 'r:5/1,-5,-24|2/1,0,-9',
    'r:1/1,-6,9|1/1,0,-9', 'r:1,2/1,4,0|1,-4/1,0,-16', 's:-1/1,-3|2,0/1,0,-9', 'r:1,1/1,-7,0|16/1,0,-49',
    'c:1,0,-4/1,0|1,2/1', 'c:-1,3/3,0|1,-3/1', 'c:1,0,-4/2,0|1,2/2,0', 'f:1,9/1,3', 's:2/1,0|5/1,9',
    'r:5,2/1,-4|3,-6/1,-4', 'f:1,-8,0/1,-5,-24', 'f:-1,11,-24/1,-8', 'd:1,9/1,0|1,9/1,0,0', 'm:1,-8/5|1,0/1,-8',
    'f:5,-40/1,-7,-8', 'f:1,13,40/1,5', 'f:2,0,-18,0/1,3,0', 'f:1,3,-40/1,8', 'f:1,4,0/1,8,16', 's:24/1,-4|24/1,4',
    'r:12/1,0|12/1,2', 'd:1,9,0/4|1,9/8', 'm:1,8/2|6,0/1,8'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }
  // La parte «N/D» de una clave.
  function fkey(N, D) {
    if (lider(D) < 0) { N = escala(N, -1); D = escala(D, -1); }
    return desc(N) + '/' + desc(D);
  }
  function claveDe(tipo, a, b) {
    if (tipo === 'f') return 'f:' + fkey(a[0], a[1]);
    var x = fkey(a[0], a[1]), y = fkey(b[0], b[1]);
    if (tipo === 's' || tipo === 'm') { var o = [x, y].sort(); x = o[0]; y = o[1]; }
    return tipo + ':' + x + '|' + y;
  }
  // Lo de arriba (o lo de abajo) de una fracción compleja, hecho una fracción y simplificado.
  function reducida(N, D) {
    var c = simple(N, D);
    return [escala(expande(c.n), c.s), expande(c.d)];
  }
  function claveMcm(D1, D2) { return 'mcm:' + [desc(D1), desc(D2)].sort().join('|'); }
  // Para escribir claves desde fuera: los polinomios como arreglos del mayor grado al número solo ([1, -5, 0] es x² − 5x).
  function deArriba(p) { return p.slice().reverse(); }
  M.fraccionesAlgebraicas = {
    EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto,
    clave: {
      fraccion: function (N, D) { return claveDe('f', [deArriba(N), deArriba(D)]); },
      suma: function (a, b) { return claveDe('s', [deArriba(a[0]), deArriba(a[1])], [deArriba(b[0]), deArriba(b[1])]); },
      resta: function (a, b) { return claveDe('r', [deArriba(a[0]), deArriba(a[1])], [deArriba(b[0]), deArriba(b[1])]); },
      producto: function (a, b) { return claveDe('m', [deArriba(a[0]), deArriba(a[1])], [deArriba(b[0]), deArriba(b[1])]); },
      division: function (a, b) { return claveDe('d', [deArriba(a[0]), deArriba(a[1])], [deArriba(b[0]), deArriba(b[1])]); },
      compleja: function (a, b) {
        var x = reducida(deArriba(a[0]), deArriba(a[1])), y = reducida(deArriba(b[0]), deArriba(b[1]));
        return 'c:' + fkey(x[0], x[1]) + '|' + fkey(y[0], y[1]);
      },
      mcm: function (D1, D2) { return claveMcm(deArriba(D1), deArriba(D2)); }
    },
    factoriza: factoriza, simple: simple, ver: ver
  };

  /* ---------- Ensamble ---------- */
  // Una opción se lee de cabeza: ningún número pasa del límite de su nivel (los exponentes no cuentan).
  var LIMITE = { 1: 40, 2: 60, 3: 80 };
  function legible(h, nivel) {
    var n = String(h).replace(/<sup>[^<]*<\/sup>/g, ' ').replace(/<[^>]+>/g, ' ').match(/\d+/g) || [];
    for (var i = 0; i < n.length; i++) if (+n[i] > LIMITE[nivel]) return false;
    return true;
  }
  // La correcta y tres falsas distintas (por clave y por lo que se ve): las «fijas» entran siempre, las «otras» se
  // eligen al azar y las de «respaldo» sólo si todavía faltan. Devuelve null si no se juntan cuatro.
  function armar(enunciado, correcta, grupos, meta, nivel) {
    var vistas = {}, vistasH = {}, elegidas = [];
    if (!correcta) return null;
    vistas[correcta.k] = true;
    vistasH[correcta.h] = true;
    function toma(c) {
      if (elegidas.length >= 3 || !c || !c.val || vistas[c.val.k] || vistasH[c.val.h] || !legible(c.val.h, nivel)) return;
      vistas[c.val.k] = true;
      vistasH[c.val.h] = true;
      elegidas.push(c);
    }
    (grupos.fijas || []).forEach(toma);
    barajar(grupos.otras || []).forEach(toma);
    (grupos.respaldo || []).forEach(toma);
    if (elegidas.length < 3 || !legible(enunciado, nivel) || !legible(correcta.h, nivel)) return null;
    var opciones = [{ val: correcta, ok: true }].concat(elegidas.map(function (c) {
      return { val: c.val, ok: false, err: c.err };
    }));
    meta.tema = TEMA;
    meta.pasos = meta.pasos.filter(Boolean);
    return { enunciado: enunciado, correcta: correcta, opciones: barajar(opciones), meta: meta };
  }
  // Lo que ocupa en el reto: el texto, con cada fracción en línea (su raya y los paréntesis que lleva).
  function largo(h) {
    var s = String(h);
    return s.replace(/<[^>]+>/g, '').length + (s.match(/class="fr"/g) || []).length + 2 * (s.match(/fa-p/g) || []).length;
  }
  function cabe(e) {
    if (largo(e.meta.ask) + 1 + largo(e.enunciado) > 120) return false;
    for (var i = 0; i < e.opciones.length; i++) if (largo(e.opciones[i].val.h) > 45) return false;
    return largo(e.meta.pasos.join(' ')) <= 170;
  }
  // Reintenta hasta tener cuatro opciones, un ejercicio que no esté resuelto en la lección ni en la tarea y, en el
  // nivel 2, que quepa en el reto.
  function sinRepetir(arma) {
    return function (nivel) {
      nivel = nivel || 1;
      var e = null, ultimo = null;
      for (var i = 0; i < 400; i++) {
        e = arma(nivel);
        if (!e || e.meta.datos.claves.some(yaResuelto)) continue;
        ultimo = e;
        if (nivel !== 2 || cabe(e)) return e;
      }
      return ultimo;
    };
  }
  // Los pasos dentro de la explicación de un error, sin negritas.
  function cola(pasos) { return ' ' + pasos.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }
  function falsa(lista, val, err) { if (val) lista.push({ val: val, err: err }); }

  /* ---------- Tachar términos (el error de siempre) ----------
     Tacha los términos que están iguales arriba y abajo: de (x² − 25)/(x² − 5x) quedan −25/(−5x). */
  function tacha(N, D) {
    var n = recorta(N).slice(), d = recorta(D).slice(), q = [];
    for (var i = 0; i < Math.min(n.length, d.length); i++) {
      if (n[i] && n[i] === d[i]) { q.push((n[i] < 0 ? MIN : '') + termino(n[i], i)); n[i] = 0; d[i] = 0; }
    }
    if (!q.length || esCero(n)) return null;
    if (esCero(d)) d = [1];
    return { N: recorta(n), D: recorta(d), q: q };
  }
  function errTacha(t, final) {
    var varios = t.q.length > 1;
    return (final ? 'Al final se ' : 'Se ') + (varios ? 'tacharon ' : 'tachó ') + enLista(t.q) + ' arriba y abajo, pero ' +
      (varios ? 'van sumando: no son factores.' : 'va sumando: no es factor.');
  }
  // Tachar al final: lo mismo, sobre la respuesta ya simplificada.
  function tachaFinal(c) {
    var t = tacha(escala(expande(c.n), c.s), expande(c.d));
    return t ? { val: vale(t.N, t.D), t: t } : null;
  }

  /* ================= Las formas de un lado =================
     Cada lado de una fracción, factorizado: { s, k, x, lin: [[a, b], …] }; c es la raíz del binomio que se cancela. */
  function polyDe(f) {
    var p = [f.s * f.k], i;
    for (i = 0; i < f.x; i++) p = por(p, X);
    f.lin.forEach(function (l) { p = por(p, [l[1], l[0]]); });
    return p;
  }
  function copia(f, cambios) {
    var g = { s: f.s, k: f.k, x: f.x, lin: f.lin.map(function (l) { return l.slice(); }), nombre: f.nombre };
    for (var k in cambios) if (Object.prototype.hasOwnProperty.call(cambios, k)) g[k] = cambios[k];
    return g;
  }
  var FORMAS = {
    bin: function (c) { return { s: 1, k: 1, x: 0, lin: [[1, c]] }; },
    kbin: function (c, nv) { return { s: 1, k: kAl(nv), x: 0, lin: [[1, c]] }; },
    xbin: function (c) { return { s: 1, k: 1, x: 1, lin: [[1, c]] }; },
    dif: function (c) { return { s: 1, k: 1, x: 0, lin: [[1, c], [1, -c]] }; },
    tri: function (c, nv) { return { s: 1, k: 1, x: 0, lin: [[1, c], [1, raiz(nv, [c, -c])]] }; },
    tcp: function (c) { return { s: 1, k: 1, x: 0, lin: [[1, c], [1, c]] }; },
    kdif: function (c, nv) { return { s: 1, k: kAl(nv), x: 0, lin: [[1, c], [1, -c]] }; },
    ktri: function (c, nv) { return { s: 1, k: kAl(nv), x: 0, lin: [[1, c], [1, raiz(nv, [c, -c])]] }; },
    xdif: function (c) { return { s: 1, k: 1, x: 1, lin: [[1, c], [1, -c]] }; },
    xtri: function (c, nv) { return { s: 1, k: 1, x: 1, lin: [[1, c], [1, raiz(nv, [c, -c])]] }; },
    atri: function (c) {
      var a = azar([2, 3]), e;
      do { e = nz(-5, 5); } while (mcd(a, e) !== 1);
      return { s: 1, k: 1, x: 0, lin: [[a, e], [1, c]] };
    },
    // los opuestos: a − x es −(x − a); necesitan c < 0
    opp: function (c) { return c < 0 ? { s: -1, k: 1, x: 0, lin: [[1, c]] } : null; },
    kopp: function (c, nv) { return c < 0 ? { s: -1, k: kAl(nv), x: 0, lin: [[1, c]] } : null; },
    oppdif: function (c) { return { s: -1, k: 1, x: 0, lin: [[1, c], [1, -c]] }; },
    // un monomio: comparte la x con el otro lado
    mono: function () {
      var k = rint(1, 5), x = rint(1, 2);
      return { s: 1, k: k, x: x, lin: [] };
    }
  };
  function forma(nombre, c, nivel) {
    var f = FORMAS[nombre](c, nivel);
    if (f) f.nombre = nombre;
    return f;
  }
  // Las parejas (numerador, denominador) de cada nivel, con su peso.
  var PARES = {
    1: [['bin', 'kbin', 1], ['kbin', 'bin', 0.5], ['bin', 'xbin', 1], ['xbin', 'bin', 0.5], ['bin', 'dif', 1.2],
      ['dif', 'bin', 0.8], ['bin', 'tri', 1.2], ['tri', 'bin', 0.8], ['kbin', 'dif', 1], ['dif', 'kbin', 0.8],
      ['xbin', 'dif', 1], ['dif', 'xbin', 1], ['kbin', 'tri', 1], ['tri', 'kbin', 0.8], ['xbin', 'tri', 1],
      ['tri', 'xbin', 1], ['dif', 'tri', 1.4], ['tri', 'dif', 1.4], ['tri', 'tri', 1.4], ['kbin', 'xbin', 0.8],
      ['xbin', 'kbin', 0.8], ['mono', 'xbin', 0.7], ['xbin', 'mono', 0.5]],
    2: [['bin', 'dif', 0.8], ['bin', 'tri', 0.8], ['kbin', 'dif', 0.8], ['xbin', 'dif', 0.8], ['dif', 'xbin', 0.7],
      ['xbin', 'tri', 0.8], ['tri', 'xbin', 0.7], ['dif', 'tri', 1], ['tri', 'dif', 1], ['tri', 'tri', 1.2],
      ['kbin', 'tri', 0.6], ['mono', 'xbin', 0.4],
      ['tcp', 'bin', 0.6], ['tcp', 'dif', 1], ['dif', 'tcp', 1], ['tcp', 'tri', 0.8], ['tri', 'tcp', 0.8],
      ['bin', 'tcp', 0.5], ['tcp', 'xbin', 0.5], ['kdif', 'kbin', 0.8], ['kbin', 'kdif', 0.8], ['kdif', 'xbin', 0.6],
      ['kdif', 'tri', 0.7], ['tri', 'kdif', 0.6],
      ['opp', 'bin', 0.25], ['opp', 'dif', 1], ['opp', 'tri', 1], ['dif', 'opp', 0.6], ['tri', 'opp', 0.6],
      ['kopp', 'dif', 0.7], ['kopp', 'xbin', 0.5], ['oppdif', 'bin', 0.5], ['oppdif', 'tri', 0.7],
      ['bin', 'oppdif', 0.4], ['xbin', 'oppdif', 0.5]],
    3: [['dif', 'tri', 0.6], ['tri', 'dif', 0.6], ['tri', 'tri', 0.6], ['tcp', 'dif', 0.5], ['dif', 'tcp', 0.5],
      ['tcp', 'tri', 0.5], ['opp', 'tri', 0.5], ['kopp', 'dif', 0.4], ['oppdif', 'tri', 0.5], ['kdif', 'tri', 0.5],
      ['ktri', 'kbin', 1], ['kbin', 'ktri', 0.8], ['ktri', 'dif', 1], ['dif', 'ktri', 0.8], ['ktri', 'xbin', 0.7],
      ['xdif', 'xbin', 1], ['xbin', 'xdif', 0.8], ['xtri', 'xbin', 1], ['xtri', 'dif', 1], ['dif', 'xtri', 0.8],
      ['xdif', 'tri', 1], ['tri', 'xdif', 1], ['xtri', 'tri', 0.8], ['tri', 'xtri', 0.8], ['xdif', 'mono', 0.4],
      ['atri', 'bin', 0.7], ['atri', 'dif', 1.2], ['dif', 'atri', 0.8], ['atri', 'tri', 1], ['tri', 'atri', 0.8],
      ['atri', 'xbin', 0.8], ['kdif', 'ktri', 0.8], ['tcp', 'xdif', 0.6], ['xdif', 'tcp', 0.5], ['oppdif', 'xtri', 0.5]]
  };
  var NEGATIVA = { opp: true, kopp: true };

  /* ---------- Los errores de factorizar un lado ---------- */
  // Signos al revés en un trinomio: (x + 3)(x − 2) como (x − 3)(x + 2).
  function alReves(f) {
    if (f.lin.length < 2) return null;
    var g = copia(f, { lin: f.lin.map(function (l) { return [l[0], -l[1]]; }) });
    return iguales(polyDe(g), polyDe(f)) ? null : g;
  }
  // x² − a² como (x + c)², con c el binomio que se cancela.
  function comoCuadrado(f, c) {
    if (f.lin.length !== 2 || f.lin[0][0] !== 1 || f.lin[1][0] !== 1 || f.lin[0][1] !== -f.lin[1][1]) return null;
    if (Math.abs(f.lin[0][1]) !== Math.abs(c)) return null;
    return copia(f, { lin: [[1, c], [1, c]] });
  }
  function cuantos(f, c) { return f.lin.filter(function (l) { return l[0] === 1 && l[1] === c; }).length; }
  function sinUno(f, c, todos) {
    var quitados = 0;
    return copia(f, { lin: f.lin.filter(function (l) {
      if (l[0] === 1 && l[1] === c && (todos || !quitados)) { quitados++; return false; }
      return true;
    }) });
  }
  // Los errores de factorizar un lado, como falsas: «lista» recibe cada una, «rehace» da el valor con el lado mal.
  function erroresDeLado(f, c, rehace, lista, tail) {
    var p = polyDe(f), g;
    if ((g = alReves(f))) falsa(lista, rehace(g), pstr(p) + ' es ' + fact(p) + ': los signos quedaron al revés.' + tail);
    if (f.k > 1 && (f.lin.length || f.x)) falsa(lista, rehace(copia(f, { k: 1 })), 'Se perdió el ' + f.k + ' que sacaste de ' + pstr(p) + '.' + tail);
    if (f.x && f.lin.length) falsa(lista, rehace(copia(f, { x: 0 })), 'Se perdió la x que sacaste de ' + pstr(p) + '.' + tail);
    if (c !== undefined && (g = comoCuadrado(f, c))) {
      falsa(lista, rehace(g), pstr(p) + ' es ' + fact(p) + ', no (' + linStr([1, c]) + ')' + sup(2) + '.' + tail);
    }
  }
  function opuesta(c) { return c ? { k: claveV({ s: -c.s, n: c.n, d: c.d }), h: ver({ s: -c.s, n: c.n, d: c.d }) } : null; }
  // Cancelar x + a con x − a en la respuesta.
  function cruzados(c) {
    for (var i = 0; i < c.n.lin.length; i++) {
      var l = c.n.lin[i];
      if (l[0] !== 1) continue;
      for (var j = 0; j < c.d.lin.length; j++) {
        var m = c.d.lin[j];
        if (m[0] === 1 && m[1] === -l[1]) {
          var n = { k: c.n.k, x: c.n.x, lin: c.n.lin.filter(function (u, k) { return k !== i; }), resto: c.n.resto };
          var d = { k: c.d.k, x: c.d.x, lin: c.d.lin.filter(function (u, k) { return k !== j; }), resto: c.d.resto };
          return { val: vale(escala(expande(n), c.s), expande(d)), err: linStr(l) + ' y ' + linStr(m) + ' no son el mismo factor: no se cancelan.' };
        }
      }
    }
    return null;
  }

  /* ================= fa-simplifica ================= */
  function armaSimplifica(nivel) {
    var par = sorteo(PARES[nivel].map(function (p) { return [p, p[2]]; }));
    var m = nivel === 1 ? 6 : 7, c0 = NEGATIVA[par[0]] || NEGATIVA[par[1]] ? -rint(1, m) : nz(-m, m);
    var fn = forma(par[0], c0, nivel), fd = forma(par[1], c0, nivel);
    if (!fn || !fd) return null;
    var N = polyDe(fn), D = polyDe(fd);
    var c = simple(N, D);
    if (!c || (constante(c) && (c.n.k === 1 && c.s > 0 || coin(0.6)))) return null;
    var enun = frE(N, D), claves = [claveDe('f', [N, D])];
    var excl = coin(0.3) ? armaExcluidos(nivel, N, D, fn, fd, c, enun, claves) : null;
    if (excl) return excl;
    var pasos = ['Factoriza: ' + frFact(N, D) + '.', pasoCancela(c)];
    var tail = cola(pasos), fijas = [], otras = [], t, g;
    if ((t = tacha(N, D))) falsa(fijas, vale(t.N, t.D), errTacha(t) + tail);
    if (fn.s < 0 || fd.s < 0) {
      var op = fn.s < 0 ? polyDe(fn) : polyDe(fd);
      falsa(fijas, opuesta(c), pstr(op) + ' es ' + fact(op) + ': al cancelar queda un −1.' + tail);
    }
    erroresDeLado(fn, c0, function (h) { return vale(polyDe(h), D); }, otras, tail);
    erroresDeLado(fd, c0, function (h) { return vale(N, polyDe(h)); }, otras, tail);
    // todo un cuadrado se va con uno solo
    if (cuantos(fn, c0) >= 2 && cuantos(fd, c0) >= 1) {
      falsa(otras, vale(polyDe(sinUno(fn, c0, true)), polyDe(sinUno(fd, c0))), '(' + linStr([1, c0]) + ')' + sup(2) + ' son dos factores: se cancela uno y queda el otro.' + tail);
    } else if (cuantos(fd, c0) >= 2 && cuantos(fn, c0) >= 1) {
      falsa(otras, vale(polyDe(sinUno(fn, c0)), polyDe(sinUno(fd, c0, true))), '(' + linStr([1, c0]) + ')' + sup(2) + ' son dos factores: se cancela uno y queda el otro.' + tail);
    }
    if ((g = cruzados(c))) falsa(otras, g.val, g.err + tail);
    if ((t = tachaFinal(c))) falsa(otras, t.val, errTacha(t.t, true) + tail);
    return armar(enun, valor(c), { fijas: fijas, otras: otras }, {
      ask: 'Simplifica', texto: false, pasos: pasos,
      datos: { subtipo: 'simplificar', forma: par[0] + '/' + par[1], claves: claves }
    }, nivel);
  }
  // Qué valores se excluyen: los que hacen 0 el denominador original, antes de cancelar.
  function armaExcluidos(nivel, N, D, fn, fd, c, enun, claves) {
    var rD = raices(factoriza(D)), rN = raices(factoriza(N));
    if (!rD || !rN || rD.length < 2) return null;
    var rS = raices(c.d), neg = rD.map(function (r) { return -r; }).sort(function (a, b) { return a - b; });
    var todos = rD.concat(rN.filter(function (r) { return rD.indexOf(r) < 0; })).sort(function (a, b) { return a - b; });
    var pasos = [
      'Abajo: ' + (iguales(D, expande(factoriza(D))) && factoriza(D).lin.length < 2 && !factoriza(D).x ? pstr(D) : pstr(D) + IGUAL + fact(D)) + '.',
      'Vale 0 en cada raíz de sus factores, aunque luego se cancelen: ' + negritas(excluye(rD)) + '.'
    ];
    var tail = cola(pasos), otras = [];
    if (rS && rS.join() !== rD.join()) {
      otras.push({ val: vExcl(rS), err: 'Ésos quedan después de cancelar ' + cancelado(c) + ', pero la original tampoco existe donde lo cancelado vale 0.' + tail });
    }
    if (rN.length && rN.join() !== rD.join()) otras.push({ val: vExcl(rN), err: 'Ésos hacen 0 el numerador; se excluyen los que hacen 0 el denominador.' + tail });
    if (neg.join() !== rD.join()) otras.push({ val: vExcl(neg), err: 'El signo: x + 3 vale 0 en x = −3, no en x = 3.' + tail });
    if (todos.join() !== rD.join()) otras.push({ val: vExcl(todos), err: 'El numerador sí puede valer 0; sólo cuentan los del denominador.' + tail });
    return armar(enun, vExcl(rD), { otras: otras }, {
      ask: 'Qué valores se excluyen', texto: false, pasos: pasos,
      datos: { subtipo: 'excluidos', claves: claves }
    }, nivel);
  }

  /* ================= fa-multiplica ================= */
  // Un lado con sus raíces comunes ya puestas: [] → un monomio (3, x, 2x²) o un binomio que se queda; [c] → x + c, con
  // un número o una x adelante, o con otro binomio (un trinomio o una diferencia de cuadrados); [c, d] → su trinomio,
  // su diferencia de cuadrados o su cuadrado, a veces con un número o una x afuera.
  function ladoCon(r, nivel, evita) {
    var f = { s: 1, k: 1, x: 0, lin: r.map(function (c) { return [1, c]; }), nombre: '' };
    if (r.length === 2) {
      if (nivel >= 2 && coin(0.3)) f.k = kAl(nivel);
      else if (nivel === 3 && coin(0.3)) f.x = 1;
    } else if (r.length === 1) {
      var t = sorteo([['bin', 0.7], ['kbin', 1], ['xbin', 1], ['dif', evita.indexOf(-r[0]) < 0 ? 0.8 : 0], ['tri', 0.8],
        ['opp', nivel >= 2 && r[0] < 0 ? 0.6 : 0]]);
      if (t === 'kbin') f.k = kAl(nivel);
      if (t === 'xbin') f.x = 1;
      if (t === 'dif') f.lin.push([1, -r[0]]);
      if (t === 'tri') f.lin.push([1, raiz(nivel, evita.concat([r[0], -r[0]]))]);
      if (t === 'opp') f.s = -1;
    } else {
      var u = sorteo([['k', 1], ['x', 1], ['kx', 1.2], ['bin', 0.6]]);
      if (u === 'k') f.k = rint(2, 6);
      if (u === 'x') f.x = rint(1, 2);
      if (u === 'kx') { f.k = rint(2, 6); f.x = rint(1, 2); }
      if (u === 'bin') f.lin.push([1, raiz(nivel, evita)]);
    }
    f.lin.sort(ordenLin);
    return f;
  }
  function armaMultiplica(nivel) {
    var divide = coin(0.5), m = nivel === 1 ? 6 : 7;
    var c1 = nz(-m, m), c2 = raiz(nivel, [c1]), dos = nivel === 1 ? coin(0.6) : coin(0.85);
    var comunes = dos ? [c1, c2] : [c1];
    // A/B · C/D: cada raíz común va arriba en A o en C y abajo en B o en D; al menos una en cruz.
    var lados = { A: [], B: [], C: [], D: [] }, cruz = false;
    comunes.forEach(function (c) {
      var arriba = coin() ? 'A' : 'C', abajo = coin(0.7) ? (arriba === 'A' ? 'D' : 'B') : (arriba === 'A' ? 'B' : 'D');
      if ((arriba === 'A') !== (abajo === 'B')) cruz = true;
      lados[arriba].push(c);
      lados[abajo].push(c);
    });
    if (!cruz) return null;
    var evita = [c1, -c1, c2, -c2];
    var A = ladoCon(lados.A, nivel, evita), B = ladoCon(lados.B, nivel, evita), C = ladoCon(lados.C, nivel, evita), D = ladoCon(lados.D, nivel, evita);
    var pA = polyDe(A), pB = polyDe(B), pC = polyDe(C), pD = polyDe(D);
    if (iguales(pA, pB) || iguales(pC, pD) || iguales(pA, pD) || iguales(pC, pB)) return null;
    if ([pA, pB, pC, pD].some(function (p) { return grado(p) > 3; })) return null;
    if (grado(pA) + grado(pB) + grado(pC) + grado(pD) < 3) return null;
    var c = simple(por(pA, pC), por(pB, pD));
    if (!c || (constante(c) && c.s > 0 && c.n.k === 1)) return null;
    if (c.n.lin.length + c.n.x + c.d.lin.length + c.d.x > 3) return null;
    var enun, claves, pasos;
    var tail, fijas = [], otras = [];
    function rehace(lado) {
      return function (g) {
        var q = { A: pA, B: pB, C: pC, D: pD };
        q[lado] = polyDe(g);
        return vale(por(q.A, q.C), por(q.B, q.D));
      };
    }
    var factorizado = productoFact(pA, pB, pC, pD);
    if (divide) {
      // se escribe A/B ÷ D/C: la segunda volteada es C/D
      enun = frE(pA, pB) + NBSP + '÷' + ' ' + frE(pD, pC);
      claves = [claveDe('d', [pA, pB], [pD, pC])];
      pasos = ['Voltea la segunda y factoriza: ' + factorizado + '.', pasoCancela(c)];
      tail = cola(pasos);
      falsa(fijas, vale(por(pA, pD), por(pB, pC)), 'Al dividir se voltea la segunda; sin voltearla, es una multiplicación.' + tail);
      falsa(otras, vale(por(pB, pD), por(pA, pC)), 'Se voltea la segunda, no la primera.' + tail);
      falsa(otras, vale(por(pB, pC), por(pA, pD)), 'Sólo se voltea la segunda; la primera se queda como está.' + tail);
    } else {
      enun = frE(pA, pB) + NBSP + '·' + ' ' + frE(pC, pD);
      claves = [claveDe('m', [pA, pB], [pC, pD])];
      pasos = ['Factoriza: ' + factorizado + '.', pasoCancela(c)];
      tail = cola(pasos);
      falsa(fijas, vale(por(pA, pD), por(pB, pC)), 'Al multiplicar va arriba por arriba y abajo por abajo; en cruz es al dividir.' + tail);
    }
    [['A', A], ['B', B], ['C', C], ['D', D]].forEach(function (x) {
      var cs = comunes.filter(function (r) { return cuantos(x[1], r); });
      erroresDeLado(x[1], cs.length ? cs[0] : undefined, rehace(x[0]), otras, tail);
    });
    var opp = [A, B, C, D].filter(function (f) { return f.s < 0; })[0];
    if (opp) falsa(fijas, opuesta(c), pstr(polyDe(opp)) + ' es ' + fact(polyDe(opp)) + ': al cancelar queda un −1.' + tail);
    var g, t;
    if ((g = cruzados(c))) falsa(otras, g.val, g.err + tail);
    if ((t = tachaFinal(c))) falsa(otras, t.val, errTacha(t.t, true) + tail);
    return armar(enun, valor(c), { fijas: fijas, otras: otras }, {
      ask: divide ? 'Divide y simplifica' : 'Multiplica y simplifica', texto: false, pasos: pasos,
      datos: { subtipo: divide ? 'dividir' : 'multiplicar', claves: claves }
    }, nivel);
  }

  /* ================= fa-suma ================= */
  function signo(resta) { return resta ? MIN : '+'; }
  function opera(a, resta, b) { return a + NBSP + signo(resta) + ' ' + b; }
  // El producto de dos polinomios, factorizado: «2(x + 1)», «3x», «(x + 1)(x − 2)»; después de un menos, un binomio
  // solo va entre paréntesis: «− (x + 5)».
  function veces(P, Q, trasMenos) {
    var pq = por(P, Q), h = fact(pq);
    return trasMenos && (prod(factoriza(pq)).suelto || h.charAt(0) === MIN) ? '(' + h + ')' : h;
  }
  // El menos que sólo alcanza al primer término de Q: P − Q con los demás términos de Q sumando.
  function menosAlPrimero(P, Q) {
    Q = recorta(Q);
    if (terminos(Q) < 2) return null;
    var g = grado(Q), r = Q.slice();
    for (var i = 0; i < g; i++) r[i] = -r[i];   // −(primero) + (los demás)
    return mas(P, r, -1);
  }
  // «Arriba: 2(x + 1) + 3x = 5x + 2.», con su factorización si saca algo (un número, una x o dos factores).
  function pasoArriba(expr, num) {
    var f = factoriza(num), h = pstr(num), fh = fact(num);
    return 'Arriba: ' + expr + IGUAL + h + (fh !== h && (f.lin.length > 1 || f.x || f.k > 1) ? IGUAL + fh : '') + '.';
  }
  function entreParentesis(p) { return terminos(p) > 1 ? '(' + pstr(p) + ')' : pstr(p); }

  // El mismo denominador.
  function armaIgual(nivel, resta) {
    var c = nz(-6, 6);
    var t = sorteo([['bin', 0.8], ['xbin', 1], ['dif', 1.2], ['tri', 1.2], ['kbin', nivel >= 2 ? 0.6 : 0]]);
    var fD = forma(t, c, nivel), D = polyDe(fD);
    // T: lo que dan los numeradores juntos; casi siempre comparte el factor x + c con D
    var T = coin(0.8) ? escala(bin(c), rint(1, 3)) : [nz(-9, 9), rint(1, 3)];
    var N1 = [nz(-9, 9), rint(1, 2)];
    var N2 = resta ? mas(N1, T, -1) : mas(T, N1, -1);
    if (esCero(N2) || lider(N2) < 0 || esCero(T) || iguales(N1, N2)) return null;
    if (resta && terminos(N2) < 2 && coin(0.7)) return null;
    var cc = simple(T, D);
    if (!cc || (constante(cc) && cc.s > 0 && cc.n.k === 1)) return null;
    var enun = opera(frE(N1, D), resta, frE(N2, D));
    var claves = [resta ? claveDe('r', [N1, D], [N2, D]) : claveDe('s', [N1, D], [N2, D])];
    var pasos = [pasoArriba(opera(entreParentesis(N1), resta, entreParentesis(N2)), T), 'Abajo se queda ' + pstr(D) + IGUAL + fact(D) + '. ' + pasoCancela(cc)];
    if (terminos(D) < 2 || pstr(D) === fact(D)) pasos[1] = 'Abajo se queda ' + pstr(D) + '. ' + pasoCancela(cc);
    var tail = cola(pasos), fijas = [], otras = [], g, x;
    if (!resta) falsa(fijas, vale(T, escala(D, 2)), 'Con el mismo denominador se suman sólo los de arriba; abajo se queda ' + pstr(D) + '.' + tail);
    if (resta && (x = menosAlPrimero(N1, N2))) falsa(fijas, vale(x, D), 'El menos alcanza a todo ' + pstr(N2) + ', no sólo a su primer término.' + tail);
    if (resta) falsa(otras, vale(escala(T, -1), D), 'Se restó al revés: es la primera menos la segunda.' + tail);
    erroresDeLado(fD, c, function (h) { return vale(T, polyDe(h)); }, otras, tail);
    var fT = factoriza(T);
    if (fT.k > 1 && (fT.lin.length || fT.x)) falsa(otras, vale(escala(T, 1 / fT.k), D), 'Se perdió el ' + fT.k + ' que sacaste de ' + pstr(T) + '.' + tail);
    if ((g = tachaFinal(cc))) falsa(otras, g.val, errTacha(g.t, true) + tail);
    if ((g = tacha(T, D))) falsa(otras, vale(g.N, g.D), errTacha(g) + tail);
    return armar(enun, valor(cc), { fijas: fijas, otras: otras }, {
      ask: resta ? 'Resta y simplifica' : 'Suma y simplifica', texto: false, pasos: pasos,
      datos: { subtipo: 'mismo', claves: claves }
    }, nivel);
  }
  // Denominadores sin nada en común: el común es su producto.
  function armaPrimos(nivel, resta) {
    var conX = coin(0.4), c1 = nz(-6, 6), c2 = raiz(nivel, [c1]);
    var D1 = conX ? X : bin(c1), D2 = bin(c2);
    if (coin()) { var t = D1; D1 = D2; D2 = t; }
    var N1 = [rint(1, 6)], N2 = [rint(1, 6)];
    if (nivel >= 2 && coin(0.4)) N1 = coin(0.4) ? X : bin(nz(-5, 5));
    if (nivel === 3 && coin(0.3)) N2 = bin(nz(-5, 5));
    if (iguales(N1, D1) || iguales(N2, D2)) return null;
    var LCD = por(D1, D2), a = por(N1, D2), b = por(N2, D1), num = mas(a, b, resta ? -1 : 1);
    var cc = simple(num, LCD);
    if (!cc) return null;
    var enun = opera(frE(N1, D1), resta, frE(N2, D2));
    var claves = [resta ? claveDe('r', [N1, D1], [N2, D2]) : claveDe('s', [N1, D1], [N2, D2])];
    var pasos = ['Común: ' + fact(LCD) + '.', pasoArriba(opera(veces(N1, D2), resta, veces(N2, D1, resta)), num), pasoCancela(cc)];
    var tail = cola(pasos), fijas = [], otras = [], g, x;
    var frente = mas(D1, D2, resta ? -1 : 1);
    if (!esCero(frente)) falsa(fijas, vale(mas(N1, N2, resta ? -1 : 1), frente), 'No se suma de frente: primero el común denominador, ' + fact(LCD) + '.' + tail);
    falsa(otras, vale(mas(N1, N2, resta ? -1 : 1), LCD), 'Cada numerador se multiplica por lo que le faltó a su denominador.' + tail);
    falsa(otras, vale(mas(por(N1, D1), por(N2, D2), resta ? -1 : 1), LCD), 'A cada numerador le toca el denominador de la otra, no el suyo.' + tail);
    if (resta && (x = menosAlPrimero(a, b))) falsa(otras, vale(x, LCD), 'El menos alcanza a todo ' + pstr(b) + ', no sólo a su primer término.' + tail);
    if ((g = tachaFinal(cc))) falsa(otras, g.val, errTacha(g.t, true) + tail);
    return armar(enun, valor(cc), { fijas: fijas, otras: otras }, {
      ask: resta ? 'Resta y simplifica' : 'Suma y simplifica', texto: false, pasos: pasos,
      datos: { subtipo: 'distinto', claves: claves }
    }, nivel);
  }
  // Denominadores que se factorizan y comparten un factor: el común lleva cada factor una vez.
  function armaFactor(nivel, resta) {
    var rs = [], conX = coin(0.3);
    if (conX) rs.push(0);
    while (rs.length < 3) { var r = nz(-6, 6); if (rs.indexOf(r) < 0) rs.push(r); }
    rs = barajar(rs);
    var pf = function (r) { return r === 0 ? X : bin(r); };
    var f = pf(rs[0]), g = pf(rs[1]), h = coin(0.35) ? null : pf(rs[2]);
    var D1 = por(f, g), D2 = h ? por(f, h) : f;
    if (coin()) { var t = D1; D1 = D2; D2 = t; var u = g; g = h; h = u; }
    // ahora D1 = f·g (o f) y D2 = f·h (o f): a N1 le falta h y a N2 le falta g
    var N1 = [rint(1, 5)], N2 = [rint(1, 5)];
    if (nivel === 3 && coin(0.35)) N1 = coin() ? X : bin(nz(-4, 4));
    if (nivel === 3 && coin(0.25)) N2 = [rint(2, 3), 0];
    var LCD = por(por(f, g || [1]), h || [1]);
    var a = h ? por(N1, h) : N1, b = g ? por(N2, g) : N2, num = mas(a, b, resta ? -1 : 1);
    var cc = simple(num, LCD);
    if (!cc || (constante(cc) && cc.s > 0 && cc.n.k === 1)) return null;
    if (simple(N1, D1).d.lin.length < factoriza(D1).lin.length || simple(N2, D2).d.lin.length < factoriza(D2).lin.length) return null;
    var enun = opera(frE(N1, D1), resta, frE(N2, D2));
    var claves = [resta ? claveDe('r', [N1, D1], [N2, D2]) : claveDe('s', [N1, D1], [N2, D2])];
    var pasos = ['Factoriza: ' + fact(D1) + ' y ' + fact(D2) + '. Común: ' + fact(LCD) + '.',
      pasoArriba(opera(h ? veces(N1, h) : pstr(N1), resta, g ? veces(N2, g, resta) : veces(N2, [1], resta)), num), pasoCancela(cc)];
    var tail = cola(pasos), fijas = [], otras = [], x, y;
    if (h) falsa(fijas, vale(mas(N1, b, resta ? -1 : 1), LCD), 'A ' + pstr(N1) + ' le faltó multiplicarse por ' + pstr(h) + ', lo que le falta a su denominador.' + tail);
    if (g) falsa(otras, vale(mas(a, N2, resta ? -1 : 1), LCD), 'A ' + pstr(N2) + ' le faltó multiplicarse por ' + pstr(g) + ', lo que le falta a su denominador.' + tail);
    var frente = mas(D1, D2, resta ? -1 : 1);
    if (!esCero(frente)) falsa(otras, vale(mas(N1, N2, resta ? -1 : 1), frente), 'No se suma de frente: primero el común denominador, ' + fact(LCD) + '.' + tail);
    if (resta && (x = menosAlPrimero(a, b))) falsa(otras, vale(x, LCD), 'El menos alcanza a todo ' + pstr(b) + ', no sólo a su primer término.' + tail);
    // el común como producto de los dos denominadores, sin simplificar al final: vale lo mismo, no es error; en su
    // lugar, tachar términos al final
    if ((y = tachaFinal(cc))) falsa(otras, y.val, errTacha(y.t, true) + tail);
    return armar(enun, valor(cc), { fijas: fijas, otras: otras }, {
      ask: resta ? 'Resta y simplifica' : 'Suma y simplifica', texto: false, pasos: pasos,
      datos: { subtipo: 'factoriza', claves: claves }
    }, nivel);
  }
  // Fracciones dentro de fracciones (nivel 3).
  function mixto(entero, s, n, d) {
    // «1 + 3/x», «x − 9/x», «1/4 − 4/x»: un entero (o una fracción) más o menos una fracción chica
    return entero + NBSP + (s < 0 ? MIN : '+') + ' ' + fr(chico(String(n)), chico(d));
  }
  function armaCompleja() {
    var t = sorteo([['uno', 1.2], ['dif', 1], ['xdif', 0.8]]);
    var arriba, abajo, tN, tD, bN, bD, enun, fijas = [], otras = [], err = [];
    if (t === 'uno') {
      // (1 + p/x)/(1 + q/x) = (x + p)/(x + q)
      var p = nz(-9, 9), q = nz(-9, 9);
      if (p === q) return null;
      arriba = mixto('1', p, Math.abs(p), 'x');
      abajo = mixto('1', q, Math.abs(q), 'x');
      tN = bin(p); tD = X; bN = bin(q); bD = X;
      err.push(['fijas', [p], [q], 'Los 1 van sumando: no se tachan. Primero haz una fracción arriba y otra abajo.']);
      err.push(['otras', bin(-p), bin(-q), '1 ' + (p < 0 ? MIN : '+') + ' ' + Math.abs(p) + '/x es (' + linStr([1, p]) + ')/x: el signo se queda.']);
    } else {
      // (1 − c²/x²)/(1 + s·c/x) = (x − s·c)/x  y  (x − c²/x)/(1 + s·c/x) = x − s·c
      var c = rint(2, 9), s = coin() ? 1 : -1;
      var conX = t === 'xdif';
      arriba = conX ? mixto('x', -1, c * c, 'x') : mixto('1', -1, c * c, 'x' + sup(2));
      abajo = mixto('1', s, c, 'x');
      tN = [-c * c, 0, 1]; tD = conX ? X : [0, 0, 1]; bN = bin(s * c); bD = X;
      err.push(['otras', bin(s * c), conX ? [1] : X, 'x' + sup(2) + ' ' + MIN + ' ' + c * c + ' es (' + linStr([1, c]) + ')(' + linStr([1, -c]) + '): se cancela el que está abajo, ' + linStr([1, s * c]) + '.']);
      if (!conX) err.push(['fijas', [-s * c], X, 'Los 1 van sumando: no se tachan. Primero haz una fracción arriba y otra abajo.']);
    }
    enun = fr({ h: arriba, suelto: true }, { h: abajo, suelto: true });
    var cc = simple(por(tN, bD), por(tD, bN));
    var arribaR = reducida(tN, tD), abajoR = reducida(bN, bD);
    var claves = ['c:' + fkey(arribaR[0], arribaR[1]) + '|' + fkey(abajoR[0], abajoR[1])];
    var pasos = ['Arriba: ' + arriba + IGUAL + frE(tN, tD) + '.', 'Abajo: ' + abajo + IGUAL + frE(bN, bD) + '.',
      'Por la de abajo volteada: ' + productoFact(tN, tD, bD, bN) + IGUAL + negritas(ver(cc)) + '.'];
    var tail = cola(pasos);
    err.forEach(function (e) { falsa(e[0] === 'fijas' ? fijas : otras, vale(e[1], e[2]), e[3] + tail); });
    falsa(otras, vale(por(tN, bN), por(tD, bD)), 'La raya grande es una división: por la de abajo volteada, no por la de abajo.' + tail);
    falsa(otras, vale(por(tD, bN), por(tN, bD)), 'Se voltea la de abajo, no la de arriba.' + tail);
    return { enun: enun, correcta: valor(cc), grupos: { fijas: fijas, otras: otras }, pasos: pasos, claves: claves };
  }
  function armaSuma(nivel) {
    var tipo = sorteo(nivel === 1 ? [['igual', 1], ['primos', 1.2]]
      : nivel === 2 ? [['igual', 0.7], ['primos', 1], ['factor', 1.3]]
        : [['igual', 0.35], ['primos', 0.7], ['factor', 1.2], ['compleja', 1]]);
    var resta = coin(0.45);
    if (tipo === 'igual') return armaIgual(nivel, resta);
    if (tipo === 'primos') return armaPrimos(nivel, resta);
    if (tipo === 'factor') return armaFactor(nivel, resta);
    var d = armaCompleja();
    if (!d || !d.correcta) return null;
    return armar(d.enun, d.correcta, d.grupos, {
      ask: 'Simplifica', texto: false, pasos: d.pasos, datos: { subtipo: 'compleja', claves: d.claves }
    }, nivel);
  }

  /* ================= fa-ideas: de concepto ================= */
  var IDEAS = [
    { id: 'factores', nivel: 1, ask: 'Qué se puede cancelar', enun: 'Al simplificar una fracción algebraica.',
      bien: 'Un factor que esté arriba y abajo',
      por: 'Sólo se cancela lo que multiplica a todo el numerador y a todo el denominador: ' + negritas('un factor') + '.',
      mal: [
        ['Un término que esté arriba y abajo', 'Un término va sumando: si lo tachas, la fracción cambia de valor.'],
        ['Cualquier x que se repita', 'Una x que va sumando no es factor: no se cancela.'],
        ['Cualquier número que se repita', 'Un número que va sumando no es factor: no se cancela.']] },
    { id: 'voltea', nivel: 1, ask: 'Cómo se divide', enun: 'Una fracción algebraica entre otra.',
      bien: 'Por la segunda volteada',
      por: 'Como con los números: dividir es ' + negritas('multiplicar por la segunda volteada') + '.',
      mal: [
        ['Por la primera volteada', 'Se voltea la que divide, la segunda.'],
        ['Volteando las dos', 'Sólo se voltea la segunda; la primera se queda.'],
        ['Por la segunda, sin voltearla', 'Así se multiplica; para dividir, la segunda se voltea.']] },
    { id: 'menos', nivel: 1, ask: 'Hasta dónde llega el menos', enun: 'Al restar dos fracciones con el mismo denominador.',
      bien: 'A todo el numerador de la segunda',
      por: 'El numerador de la segunda va entre paréntesis: ' + negritas('el menos le cambia el signo a cada término') + '.',
      mal: [
        ['Sólo al primer término de la segunda', 'El menos alcanza a todo el numerador: a cada uno de sus términos.'],
        ['También al denominador', 'El denominador común se queda igual; sólo se restan los numeradores.'],
        ['A todo el numerador de la primera', 'La primera se queda; el menos va con la segunda.']] },
    { id: 'excluidos', nivel: 2, ask: 'Cuándo se buscan', enun: 'Los valores que hacen 0 el denominador.',
      bien: 'Antes de cancelar',
      por: 'Lo que se cancela también hace 0 el denominador de la original: ahí no existe. Por eso, ' + negritas('antes de cancelar') + '.',
      mal: [
        ['Después de cancelar', 'Lo que se cancela también hace 0 el denominador de la original: esos valores se pierden.'],
        ['Sólo en el numerador', 'Un numerador en 0 sí se vale: la fracción vale 0.'],
        ['No hace falta: se cancelan solos', 'Con el denominador en 0 la fracción no existe: esos valores se excluyen.']] },
    { id: 'comun', nivel: 2, arma: function () {
      // De f·g y f², el mínimo común es f²·g.
      var a = nz(-6, 6), conX = coin(0.5), b = conX ? 0 : raiz(2, [a, -a]);
      var ff = { s: 1, k: 1, x: 0, lin: [[1, a]], resto: [] };
      var f1 = conX ? { s: 1, k: 1, x: 1, lin: [[1, a]], resto: [] } : { s: 1, k: 1, x: 0, lin: [[1, a], [1, b]].sort(ordenLin), resto: [] };
      var f2 = { s: 1, k: 1, x: 0, lin: [[1, a], [1, a]], resto: [] };
      var h = function (f) { return prod(f).h; };
      var mul = function (f, g) { return factoriza(por(expande(f), expande(g))); };
      var bien = mul(f1, ff), todo = mul(f1, f2);
      return {
        ask: 'El mínimo común denominador', enun: 'De ' + h(f1) + ' y ' + h(f2) + '.', texto: false,
        bien: { k: 'p:' + h(bien), h: h(bien) },
        por: 'Cada factor una vez, con su mayor exponente: ' + negritas(h(bien)) + '.',
        mal: [
          [{ k: 'p:' + h(todo), h: h(todo) }, 'Multiplicar los dos da un común, pero no el mínimo: ' + linStr([1, a]) + ' va una vez, al cuadrado.'],
          [{ k: 'p:' + h(f1), h: h(f1) }, 'A ' + h(f1) + ' le falta el cuadrado de ' + linStr([1, a]) + ': va con su mayor exponente.'],
          [{ k: 'p:' + h(f2), h: h(f2) }, 'Falta ' + (conX ? 'la x' : linStr([1, b])) + ': cada factor de los dos entra en el común.']],
        claves: [claveMcm(expande(f1), expande(f2))]
      };
    } },
    { id: 'nosimp', nivel: 2, arma: function () {
      var a = rint(2, 9), N = [a * a, 0, 1], D = bin(a);
      return {
        ask: 'Se puede simplificar', enun: frE(N, D), texto: true,
        bien: 'No: ' + pstr(N) + ' no se factoriza',
        por: pstr(N) + ' es una suma de cuadrados: no se factoriza, así que ' + negritas('no hay factor que cancelar') + '.',
        mal: [
          ['Sí, queda ' + linStr([1, a]), pstr(N) + ' no es (' + linStr([1, a]) + ')' + sup(2) + ': ése da ' + pstr(por(D, D)) + '.'],
          ['Sí, queda ' + linStr([1, -a]), pstr(N) + ' no es (' + linStr([1, a]) + ')(' + linStr([1, -a]) + '): ése da ' + pstr([-a * a, 0, 1]) + '.'],
          ['Sí, queda ' + a, 'Se tacharon x' + sup(2) + ' con x, pero van sumando: no son factores.']],
        claves: [claveDe('f', [N, D])]
      };
    } },
    { id: 'resta-inversos', nivel: 2, ask: 'Cuánto da la resta', texto: false,
      enun: fr(chico('1'), chico('a')) + NBSP + MIN + ' ' + fr(chico('1'), chico('b')),
      bien: { k: 'p:b-a/ab', h: fr({ h: 'b' + NBSP + MIN + NBSP + 'a', suelto: true }, chico('ab')) },
      por: 'El común es ab: 1/a = b/ab y 1/b = a/ab, así que la resta da ' + negritas('(b ' + MIN + ' a)/ab') + '.',
      mal: [
        [{ k: 'p:a-b/ab', h: fr({ h: 'a' + NBSP + MIN + NBSP + 'b', suelto: true }, chico('ab')) }, 'A 1/a le toca b y a 1/b le toca a: arriba queda b − a.'],
        [{ k: 'p:0', h: '0' }, 'No se restan de frente: 1 − 1 arriba y a − b abajo no se vale.'],
        [{ k: 'p:1/ab', h: fr(chico('1'), chico('ab')) }, 'Cada 1 se multiplica por la letra que le faltó: b − a, no 1.']] },
    { id: 'tres-inversos', nivel: 2, ask: 'Cuánto da la suma', texto: false,
      enun: fr(chico('1'), chico('a')) + NBSP + '+' + ' ' + fr(chico('1'), chico('b')) + NBSP + '+' + ' ' + fr(chico('1'), chico('c')),
      bien: { k: 'p:ab+ac+bc/abc', h: fr({ h: 'ab' + NBSP + '+' + NBSP + 'ac' + NBSP + '+' + NBSP + 'bc', suelto: true }, chico('abc')) },
      por: 'El común es abc: 1/a = bc/abc, 1/b = ac/abc y 1/c = ab/abc, así que suman ' + negritas('(ab + ac + bc)/abc') + '.',
      mal: [
        [{ k: 'p:3/a+b+c', h: fr(chico('3'), { h: 'a' + NBSP + '+' + NBSP + 'b' + NBSP + '+' + NBSP + 'c', suelto: true }) }, 'No se suman de frente: primero el común denominador, abc.'],
        [{ k: 'p:3/abc', h: fr(chico('3'), chico('abc')) }, 'Cada 1 se multiplica por lo que le faltó a su denominador: bc, ac y ab.'],
        [{ k: 'p:a+b+c/abc', h: fr({ h: 'a' + NBSP + '+' + NBSP + 'b' + NBSP + '+' + NBSP + 'c', suelto: true }, chico('abc')) }, 'A 1/a le faltan b y c, no a: arriba va bc, no a.']] },
    { id: 'hoyo', nivel: 3, arma: function () {
      var a = nz(-6, 6), N = [-a * a, 0, 1], D = bin(-a), en = '(' + num(a) + ', ' + num(2 * a) + ')';
      return {
        ask: 'Qué tiene su gráfica', enun: frE(N, D) + ', en x' + IGUAL + num(a) + '.', texto: true,
        bien: 'Un hoyo en ' + en,
        por: 'Es ' + linStr([1, a]) + ' con ' + linStr([1, -a]) + ' cancelado: en x = ' + num(a) + ' no existe, y ahí ' + linStr([1, a]) + ' valdría ' + num(2 * a) + ': ' + negritas('un hoyo') + '.',
        mal: [
          ['Una asíntota en x' + IGUAL + num(a), linStr([1, -a]) + ' se cancela: no queda abajo, así que no hay asíntota; queda un hoyo.'],
          ['El punto ' + en + ', lleno', 'En x = ' + num(a) + ' el denominador vale 0: ese punto no existe, queda vacío.'],
          ['Un hoyo en (' + num(a) + ', 0)', 'El hoyo está a la altura de lo que vale ' + linStr([1, a]) + ' ahí: ' + num(2 * a) + '.']],
        claves: [claveDe('f', [N, D])]
      };
    } }
  ];
  function armaIdeas(nivel) {
    var lista = IDEAS.filter(function (c) { return c.nivel <= nivel; });
    var c = azar(lista), q = c.arma ? c.arma() : c;
    var pasos = [q.por], tail = cola(pasos);
    var aVal = function (v) { return typeof v === 'string' ? vTxt(v) : v; };
    var otras = q.mal.map(function (m) { return { val: aVal(m[0]), err: m[1] + tail }; });
    return armar(q.enun, aVal(q.bien), { otras: otras }, {
      ask: q.ask, texto: q.texto !== false, pasos: pasos,
      datos: { subtipo: 'concepto', id: c.id, claves: q.claves || ['texto:' + c.id] }
    }, nivel);
  }

  M.GENERADORES['fa-simplifica'] = sinRepetir(armaSimplifica);
  M.GENERADORES['fa-multiplica'] = sinRepetir(armaMultiplica);
  M.GENERADORES['fa-suma'] = sinRepetir(armaSuma);
  M.GENERADORES['fa-ideas'] = sinRepetir(armaIdeas);
})();
