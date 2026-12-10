/*
 * ejercicios-derivacion-implicita.js — generadores de la semana 28 (Matemáticas): la derivación implícita. Derivar
 * sin despejar, la pendiente en un punto, la recta tangente y, en el nivel 3, dónde la tangente es horizontal o
 * vertical, para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Tres
 * generadores, con tres niveles cada uno. Todo sale sin calculadora: coeficientes enteros chicos y cada curva pasa por
 * un punto con coordenadas enteras (de ahí sale el número del otro lado del igual). Cada y' va simplificada y escrita
 * como en la lección: en términos de x y de y, sin número ni letra en común arriba y abajo, cada lado con su factor
 * común afuera («2(x + 2y)», «y(2x + 3)»), su primer término positivo y el menos adelante de la fracción. El orden de
 * los términos: primero los que llevan x o y, del grado mayor al menor y, en el mismo grado, de la potencia mayor de x
 * a la menor; luego sen y, cos y, eʸ y ln y; el número solo, al final.
 *
 *   di-deriva   y' de una ecuación (nivel 1: potencias de x y de y, como x³ + 2y² − 4y = 7 o y² = x³ − 4x + 1;
 *               nivel 2: con productos como xy, x²y, xy², x²y², x³y y xy³; nivel 3: con sen y, cos y, eʸ o ln y, el
 *               binomio (x + qy)² y dos productos a la vez). Los errores: derivar y² como 2y, sin y' (la cadena);
 *               (xy)' = xy', sin la parte de x (el producto); (xy)' = y', el producto de las derivadas; dejar la
 *               constante del otro lado del igual; el signo al pasar al otro lado; dividir al revés; en el nivel 3,
 *               sen y, cos y, eʸ o ln y sin y'; (cos y)' sin el menos; (ln y)' = y' sin dividir entre y; el binomio
 *               sin la derivada de adentro y (x + qy)² como x² + q²y².
 *   di-punto    en un punto de la curva: la pendiente de la tangente y la recta tangente (Ax + By + C = 0); en el
 *               nivel 3, también en un punto donde y = 0 (con sen y, cos y o eʸ) o y = 1 (con ln y), y dónde es
 *               horizontal o vertical la tangente en una circunferencia, una elipse con centro (h, k) o una elipse
 *               girada, ax² + bxy + cy² = K. Los errores: la pendiente sin el menos, volteada, la de la normal, el
 *               punto al revés y las de derivar mal (el producto, la cadena); en la recta, además, el signo del punto
 *               y olvidar y₁; en las horizontales y verticales, dar las otras, un solo punto, el signo al despejar,
 *               el centro y las coordenadas al revés.
 *   di-ideas    de concepto, con pocas versiones (no cuenta para el mínimo de variedad): cuál es explícita, (cyⁿ)',
 *               por qué va la cadena, la constante del otro lado, la derivada de un producto, cómo queda al
 *               factorizar, cuál punto está en la curva, si la curva es función, la pendiente de xy = k en un punto (el
 *               puente a la física) y, en el nivel 3, dónde es horizontal o vertical la tangente y (c sen y)',
 *               (c cos y)', (c eʸ)' y (c ln y)'.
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
  var NBSP = '\u00A0';     // el signo no se separa de su término
  var IGUAL = NBSP + '=' + NBSP;
  var YP = 'y\'';
  var TEMA = 'La derivación implícita';

  /* ---------- Azar ---------- */
  function rint(a, b) { if (a > b) { var t = a; a = b; b = t; } return a + Math.floor(Math.random() * (b - a + 1)); }
  function nz(a, b) { var x; do { x = rint(a, b); } while (x === 0); return x; }
  function azar(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  function coin(p) { return Math.random() < (p === undefined ? 0.5 : p); }
  function barajar(lista) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function sorteo(pesos) {
    var total = 0, i;
    for (i = 0; i < pesos.length; i++) total += pesos[i][1];
    var r = Math.random() * total;
    for (i = 0; i < pesos.length; i++) { r -= pesos[i][1]; if (r < 0) return pesos[i][0]; }
    return pesos[pesos.length - 1][0];
  }
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }

  /* ---------- Polinomios en x y y ----------
     Un polinomio es un objeto { 'a,b,f': c }: el coeficiente entero c de xᵃyᵇ por f, donde f es '' o las funciones de
     y que multiplican, en orden: 's' sen y, 'c' cos y, 'e' eʸ y 'l' ln y. ln y sólo aparece en la ecuación: su
     derivada, y'/y, se guarda con b = −1, y se quita multiplicando todo por y. */
  var ORDEN_F = 'scel';
  function llave(a, b, f) { return a + ',' + b + ',' + (f || ''); }
  function desarma(k) { var p = k.split(','); return { a: +p[0], b: +p[1], f: p[2] || '' }; }
  function mono(c, a, b, f) { var p = {}; if (c) p[llave(a || 0, b || 0, f)] = c; return p; }
  function suma(p, q, s) {
    var r = {}, k;
    s = s === undefined ? 1 : s;
    for (k in p) r[k] = p[k];
    for (k in q) { r[k] = (r[k] || 0) + s * q[k]; if (!r[k]) delete r[k]; }
    return r;
  }
  function escala(p, s) { var r = {}; for (var k in p) if (p[k] * s) r[k] = p[k] * s; return r; }
  function ordenaF(f) { return f.split('').sort(function (u, v) { return ORDEN_F.indexOf(u) - ORDEN_F.indexOf(v); }).join(''); }
  function multiplica(p, q) {
    var r = {};
    for (var i in p) for (var j in q) {
      var u = desarma(i), v = desarma(j), k = llave(u.a + v.a, u.b + v.b, ordenaF(u.f + v.f));
      r[k] = (r[k] || 0) + p[i] * q[j];
      if (!r[k]) delete r[k];
    }
    return r;
  }
  function esCero(p) { for (var k in p) if (p[k]) return false; return true; }
  function rango(f) { return f.split('').map(function (c) { return ORDEN_F.indexOf(c); }).join(''); }
  function compara(u, v) {
    var nu = !u.a && !u.b && !u.f, nv = !v.a && !v.b && !v.f;
    if (nu !== nv) return nu ? 1 : -1;
    if (!!u.f !== !!v.f) return u.f ? 1 : -1;
    if (u.f !== v.f) return rango(u.f) < rango(v.f) ? -1 : 1;
    if (u.a + u.b !== v.a + v.b) return (v.a + v.b) - (u.a + u.b);
    return v.a - u.a;
  }
  function terminos(p) {
    return Object.keys(p).map(function (k) { var t = desarma(k); t.c = p[k]; return t; }).sort(compara);
  }
  function lider(p) { var t = terminos(p); return t.length ? t[0].c : 0; }
  function conFuncion(p) { for (var k in p) if (desarma(k).f) return true; return false; }
  function conInversa(p) { for (var k in p) if (desarma(k).b < 0) return true; return false; }
  function soloNumero(p) { var ts = terminos(p); return ts.length === 1 && !ts[0].a && !ts[0].b && !ts[0].f; }
  // Divide entre el número g y la letra xᵐᵃyᵐᵇ (que dividen a todos los términos).
  function baja(p, g, ma, mb) {
    var r = {};
    for (var k in p) { var t = desarma(k); r[llave(t.a - ma, t.b - mb, t.f)] = p[k] / g; }
    return r;
  }
  // El valor en un punto. Las funciones, sólo donde salen exactas: sen 0 = 0, cos 0 = 1, e⁰ = 1 y ln 1 = 0; en otro
  // punto, NaN.
  function valF(f, y) {
    var v = 1;
    for (var i = 0; i < f.length; i++) {
      var c = f.charAt(i);
      if (c === 'l') { if (y !== 1) return NaN; v = 0; } else { if (y !== 0) return NaN; if (c === 's') v = 0; }
    }
    return v;
  }
  function evalua(p, x, y) {
    var s = 0;
    for (var k in p) { var t = desarma(k); s += p[k] * Math.pow(x, t.a) * Math.pow(y, t.b) * valF(t.f, y); }
    return s;
  }
  // Con x fija en un número: lo que queda, un polinomio en y.
  function conX(p, x) {
    var r = {};
    for (var k in p) { var t = desarma(k); r = suma(r, mono(p[k] * Math.pow(x, t.a), 0, t.b, t.f)); }
    return r;
  }
  function conY(p, y) {
    var r = {};
    for (var k in p) { var t = desarma(k); r = suma(r, mono(p[k] * Math.pow(y, t.b), t.a, 0, t.f)); }
    return r;
  }

  /* ---------- ¿Factor común? ----------
     N y D no deben compartir un factor con x o con y. Con una función de y no pasa: lo que la multiplica es un número.
     Sin ellas, se fija x (y luego y) en un número r: si ahí los dos polinomios en la otra letra no tienen factor común
     módulo un primo grande, y el término mayor no se perdió, tampoco lo tienen antes. Si no se puede asegurar, se
     toma como que sí lo comparten (y el ejercicio se descarta). */
  var PRIMO = 1000003;
  function modp(a) { a %= PRIMO; return a < 0 ? a + PRIMO : a; }
  function mulmod(a, b) { return (a * b) % PRIMO; }
  function inverso(a) {
    var r = 1, b = modp(a), e = PRIMO - 2;
    while (e > 0) { if (e & 1) r = mulmod(r, b); b = mulmod(b, b); e = Math.floor(e / 2); }
    return r;
  }
  function especializa(p, v, r) {
    var co = [], k, j;
    for (k in p) {
      var t = desarma(k), e = v === 'b' ? t.b : t.a, o = v === 'b' ? t.a : t.b, val = modp(p[k]);
      for (j = 0; j < o; j++) val = mulmod(val, r);
      co[e] = modp((co[e] || 0) + val);
    }
    for (j = 0; j < co.length; j++) co[j] = co[j] || 0;
    while (co.length && !co[co.length - 1]) co.pop();
    return co;
  }
  function gradoV(p, v) { var g = -1; for (var k in p) { var t = desarma(k); g = Math.max(g, v === 'b' ? t.b : t.a); } return g; }
  function gradoMcd(p, q) {
    p = p.slice(); q = q.slice();
    while (q.length) {
      var iq = inverso(q[q.length - 1]);
      while (p.length >= q.length) {
        var f = mulmod(p[p.length - 1], iq), s = p.length - q.length;
        for (var i = 0; i < q.length; i++) p[s + i] = modp(p[s + i] - mulmod(f, q[i]));
        while (p.length && !p[p.length - 1]) p.pop();
      }
      var t = p; p = q; q = t;
    }
    return p.length - 1;
  }
  function libres(n, d, v) {
    var rs = [7, 11, 13, 19, 23];
    for (var i = 0; i < rs.length; i++) {
      var pn = especializa(n, v, rs[i]), pd = especializa(d, v, rs[i]);
      if (gradoV(n, v) !== pn.length - 1 || gradoV(d, v) !== pd.length - 1) continue;
      if (gradoMcd(pn, pd) === 0) return true;
    }
    return false;
  }
  function comparten(n, d) {
    if (conFuncion(n) || conFuncion(d)) return false;
    return !(libres(n, d, 'b') && libres(n, d, 'a'));
  }

  /* ---------- Escritura ---------- */
  function num(n) { return (n < 0 ? MIN : '') + Math.abs(n); }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : String(n); }
  function sup(n) { return n > 1 ? '<sup>' + n + '</sup>' : ''; }
  function negritas(s) { return '<b>' + s + '</b>'; }
  function punto(x, y) { return '(' + num(x) + ',' + NBSP + num(y) + ')'; }
  var FN = { s: 'sen' + NBSP + 'y', c: 'cos' + NBSP + 'y', e: 'e<sup>y</sup>', l: 'ln' + NBSP + 'y' };
  // Un término sin su signo: «3x²y», «xy», «2 cos y», «eʸ», «3 ln y», «7».
  function cuerpo(t) {
    var a = Math.abs(t.c), h = (t.a ? 'x' + sup(t.a) : '') + (t.b ? 'y' + sup(t.b) : '');
    if (!h && !t.f) return String(a);
    if (a !== 1) h = a + h;
    t.f.split('').forEach(function (f) { if (f) h += (f === 'e' || !h ? '' : NBSP) + FN[f]; });
    return h;
  }
  // Pedazos con su signo, { s, h }, en una suma: «2x + y − 3». Sin pedazos, «0».
  function junto(lista) {
    if (!lista.length) return '0';
    return lista.map(function (u, i) {
      return i ? NBSP + (u.s < 0 ? MIN : '+') + ' ' + u.h : (u.s < 0 ? MIN : '') + u.h;
    }).join('');
  }
  function ver(p) { return junto(terminos(p).map(function (t) { return { s: t.c, h: cuerpo(t) }; })); }
  // Un término por y': «2yy'», «3x²y'», «y'», «cos y · y'», «eʸ y'».
  function conYp(t) {
    var h = cuerpo(t);
    if (t.f) return h + NBSP + (t.f === 'e' ? '' : '·' + NBSP) + YP;
    return (h === '1' ? '' : h) + YP;
  }

  /* ---------- Las claves: lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve matematicas/derivacion-implicita.html. La idea, la escena, la regla de la tangente y
     las trampas, x² + y² = 25 (y' = −x/y; en (3, 4), la tangente 3x + 4y − 25 = 0); la regla de implícitas,
     x³ + y³ = 6xy (que no se despeja fácil); la de juntar y factorizar, x² + xy + y² = 7 (y' = −(2x + y)/(x + 2y)); la
     comparación, y² − x² = 9 en (4, 5) (y' = x/y = 4/5); la trampa de juntar, x² + y² + 3y = 10
     (y' = −2x/(2y + 3)); el puente, xy = k (y' = −y/x); las reglas (y²)' = 2yy', (xy)' = y + xy', (x²y)' = 2xy + x²y',
     (sen y)' = cos y · y', (eʸ)' = eʸ y' y (ln y)' = y'/y; y los dos ejemplos: 3x²y + y³ = 14
     (y' = −2xy/(x² + y²)) y x³ + y³ = 9 en (1, 2) (y' = −x²/y², m = −1/4, la tangente x + 4y − 9 = 0).
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-derivacion-implicita.html). Nace vacía.
     Cómo se arma la clave (las dos listas usan la misma). Sale de la ecuación tal como se pregunta, ya ordenada, no de
     su resultado: así, la misma ecuación escrita de otro modo cuenta igual.
       La ecuación ya ordenada: todo pasado a un lado (lo de la derecha, con el signo cambiado) y desarrollado (un
       binomio al cuadrado se desarrolla: (x + y)² → x² + 2xy + y²); los términos en el orden de arriba (primero los que
       llevan x o y, del grado mayor al menor y, en el mismo grado, de la potencia mayor de x a la menor; luego sen y,
       cos y, eʸ y ln y; el número solo, al final); dividida entre el máximo común divisor de sus coeficientes y con el
       primer término positivo. Se escribe sin espacios, con ^ para los exponentes, el guion de teclado como signo
       menos y sen(y), cos(y), e^y y ln(y) para las funciones.
       'i|ecuación'       cualquier pregunta sobre esa ecuación: derivarla, la pendiente, la tangente, dónde es
                          horizontal o vertical. x² + y² = 25 → 'i|x^2+y^2-25'; y² − x² = 9 → 'i|x^2-y^2+9';
                          y² = x³ − 4x → 'i|x^3-y^2-4x'; 2x² + 2y² = 50 → 'i|x^2+y^2-25'; x² + sen y = 4 →
                          'i|x^2+sen(y)-4'; (x + y)² + 3x = 5 → 'i|x^2+2xy+y^2+3x-5'.
       'i|ecuación|x,y'   además, en una pregunta en un punto: x³ + y³ = 9 en (1, 2) → 'i|x^3+y^3-9|1,2'.
       'texto:idea…'      las preguntas de concepto de di-ideas: 'texto:explicita', 'texto:por-que',
                          'texto:horizontal', 'texto:vertical', 'texto:puente' (xy = k, la de la lección),
                          'texto:cadena:c,n' ((cyⁿ)'), 'texto:producto:c,a,b' ((cxᵃyᵇ)') y 'texto:fn:f,c' ((c sen y)'
                          con f = s, (c cos y)' con c, (c eʸ)' con e y (c ln y)' con l). Las demás de concepto van con la
                          clave 'i|' de su ecuación (y su punto, si lo hay).
     Una pregunta en un punto lleva las dos claves, con y sin el punto: basta que una esté en la lista para que no salga.
     Así, poner la ecuación sola quita todas sus preguntas, y ponerla con el punto quita sólo las de ese punto. Para
     armarla desde fuera: M.derivacionImplicita.clave.ecuacion([[1, 2, 0], [1, 0, 2], [-25, 0, 0]]) da 'i|x^2+y^2-25'
     (cada término [c, a, b, f] es c·xᵃ·yᵇ·f, con f '', 's', 'c', 'e' o 'l', todo ya de un lado), y con el punto,
     M.derivacionImplicita.clave.ecuacion([[1, 3, 0], [1, 0, 3], [-9, 0, 0]], 1, 2) da 'i|x^3+y^3-9|1,2'. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la idea, la escena (las dos partes), la regla de la tangente y las trampas
    'i|x^2+y^2-25',
    // la regla de implícitas: la que no se despeja fácil
    'i|x^3+y^3-6xy',
    // la de juntar y factorizar
    'i|x^2+xy+y^2-7',
    // la comparación y la trampa de juntar
    'i|x^2-y^2+9', 'i|x^2+y^2+3y-10',
    // el puente y las reglas de derivar
    'texto:puente', 'texto:cadena:1,2', 'texto:producto:1,1,1', 'texto:producto:1,2,1',
    'texto:fn:s,1', 'texto:fn:e,1', 'texto:fn:l,1',
    // ejemplo 1 y ejemplo 2
    'i|3x^2y+y^3-14', 'i|x^3+y^3-9', 'i|x^3+y^3-9|1,2'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-derivacion-implicita.html): sus 172 claves, tal cual salen de
    // scratch/tareas/cuaderno/derivacion-implicita/excluir-practica.json
    'i|y^2-3x-13', 'i|x^2-4y+12', 'i|4x^2+y^2-52', 'i|x^3-y^2-x+3', 'i|x^2y+2y-12', 'i|y^4-x^2-12', 'i|x^2+y^2+8y-9',
    'i|xy+3y^2-10', 'texto:cadena:1,6', 'texto:cadena:5,3', 'texto:cadena:-2,5', 'texto:cadena:8,1',
    'texto:producto:4,1,1', 'texto:producto:1,3,1', 'texto:producto:1,1,2', 'texto:producto:1,2,3',
    'texto:producto:-3,4,1', 'texto:producto:5,1,4', 'texto:fn:e,6', 'texto:fn:c,3', 'texto:fn:l,2', 'texto:fn:s,-4',
    'texto:fn:c,-1', 'i|x^2+5y^2-21', 'i|4x^2-y^2-12', 'i|y^3-x^2-4', 'i|x^3+y^2-10', 'i|2x^2+3y^2-30',
    'i|x^4-2y^3-7', 'i|x^2-y^2-6y', 'i|x^2+2y^2-4x-12', 'i|y^4-x^3+2x', 'i|x^3-3y^2+2y+5', 'i|x^3+y^3-3x-1',
    'i|y^5-2x^3+y', 'i|x^2+3y^2-8x+6y', 'i|x^4-2y^3-3y^2', 'i|y^3-x^2+4x-3y', 'i|x^5-x^2-4y^2-y',
    'i|2y^4-4x^3+3x^2-y^2', 'i|x^4+y^4-2x^2-8y', 'i|xy+y^2-10', 'i|x^2y-2x-3', 'i|x^2+xy-y^2-5', 'i|y^3-2xy+1',
    'i|x^3y+y^2-6', 'i|xy^2-x^2-4', 'i|x^2y^2-x-3', 'i|3x^2y-2y^2-5x', 'i|x^2+3xy+y^2-11', 'i|x^3-xy^2+y-2',
    'i|y^4-x^2+4xy-1', 'i|x^2y^3-y-6', 'i|x^3y+xy^3-10', 'i|2x^2y-3xy^2-4', 'i|x^2y^2+3x^3-5y-1', 'i|x^4-2x^2y+y^3-9',
    'i|x^3y^2-2xy-3', 'i|2x^3y-xy^2+3y-8', 'i|x^2+2sen(y)-5', 'i|y^2-3x+e^y', 'i|3x^2-4x+cos(y)', 'i|x^3+4ln(y)-2',
    'i|x^2-e^y+7', 'i|x^2-3cos(y)-1', 'i|y^2-2x-sen(y)', 'i|x^3-5x+4e^y', 'i|y^3-x^2+2sen(y)', 'i|x^4-3y+5ln(y)',
    'i|x^3+y^2-2cos(y)', 'i|2x^2-y^2-3ln(y)', 'i|x^3-y-e^y+1', 'i|xy+2cos(y)-4', 'i|x^2y-ln(y)-3', 'i|x^2+2xy+y^2-4x',
    'i|x^2-4xy+4y^2+3y-7', 'i|4x^2+4xy+y^2-6y-1', 'i|2xy+3y^2-3', 'i|x^3+x^2-2xy+y^2-5', 'i|x^2+2xy+2y^2-10',
    'i|9x^2-6xy+y^2-2x-8', 'i|y^3+x^2+4xy+4y^2-12', 'i|x^2-6xy+7y^2-4x', 'i|x^2+2y^2-22', 'i|x^2+2y^2-22|2,3',
    'i|x^3-y^3+7', 'i|x^3-y^3+7|1,2', 'i|x^2-3y^2-6', 'i|x^2-3y^2-6|3,2', 'i|2x^3-y^2-7', 'i|2x^3-y^2-7|2,-3',
    'i|2x^2+y^2-4y-14', 'i|2x^2+y^2-4y-14|-1,6', 'i|x^2y+y^3-16', 'i|x^2y+y^3-16|2,2', 'i|x^3-xy^2+10',
    'i|x^3-xy^2+10|2,3', 'i|x^3+xy-7', 'i|x^3+xy-7|2,1', 'i|x^2+3sen(y)-9', 'i|x^2+3sen(y)-9|3,0', 'i|x^2+e^y-5',
    'i|x^2+e^y-5|2,0', 'i|x^2-3y-cos(y)-3', 'i|x^2-3y-cos(y)-3|2,0', 'i|x^2+4ln(y)-4', 'i|x^2+4ln(y)-4|2,1',
    'i|x^2+3y^2-21', 'i|x^2+3y^2-21|3,-2', 'i|x^3-y^2-2x+5', 'i|x^3-y^2-2x+5|2,3', 'i|y^3-4x^2+8', 'i|y^3-4x^2+8|2,2',
    'i|xy^2+x^2-12', 'i|xy^2+x^2-12|3,1', 'i|x^2y+2y^2-10', 'i|x^2y+2y^2-10|1,2', 'i|3xy+y^2-10', 'i|3xy+y^2-10|1,2',
    'i|x^3+y^3-4xy-1', 'i|x^3+y^3-4xy-1|1,2', 'i|x^2-4xy+4y^2-x-2', 'i|x^2-4xy+4y^2-x-2|2,0', 'i|x^2+2xy+y^2-3x-1',
    'i|x^2+2xy+y^2-3x-1|1,1', 'i|x^3-4sen(y)-8', 'i|x^3-4sen(y)-8|2,0', 'i|x^2+2e^y-11', 'i|x^2+2e^y-11|3,0',
    'i|x^3+6ln(y)-8', 'i|x^3+6ln(y)-8|2,1', 'i|x^2+y^2-10x+4y+13', 'i|x^2+4y^2-2x-35', 'i|x^2+3xy+3y^2-3',
    'i|3x^2+3xy+y^2-3', 'i|4x^2+y^2+16x-6y-11', 'i|x^2+y^2+2x-8y-32', 'i|y^2-4x-1', 'i|y^2-4x-1|2,3', 'i|x^3-y^2+8',
    'i|x^3-y^2+8|2,4', 'i|y^2-6x+2', 'i|y^2-6x+2|3,-4', 'i|x^2+4y^2-52', 'i|x^2+4y^2-52|4,-3', 'i|x^2y+y-10',
    'i|x^2y+y-10|2,2', 'i|xy-3y-8', 'i|xy-3y-8|5,4', 'i|x^2+6y^2-40', 'i|x^2-2y^2-5', 'i|4y^3-x^2+31',
    'i|x^3+4y^2-20', 'i|x^2+3y^2+5y-6', 'i|x^3+2y^2-7', 'i|3x^2+2y^2-35', 'i|3x^2+2y^2-35|3,2', 'i|x^2+y^2-6x-8y',
    'i|x^2+y^2-6x-8y|6,8', 'i|4x^2+9y^2-72', 'i|4x^2+9y^2-72|3,2', 'i|x^2+9y^2-225', 'i|x^2+9y^2-225|9,4',
    'i|y^3+x^2-xy-7', 'i|y^3+x^2-xy-7|1,2', 'i|9x^2+25y^2-18x-216', 'i|y^3+x^2-3xy-8', 'i|y^3+x^2-3xy-8|0,2',
    'i|x^2+4y^2-10x-75', 'i|2x^2+y^2-17', 'i|2x^2+y^2-17|2,3', 'i|2x^2+y^2-17|2,-3'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }
  var FK = { s: 'sen(y)', c: 'cos(y)', e: 'e^y', l: 'ln(y)' };
  function cuerpoK(t) {
    var a = Math.abs(t.c), h = (t.a ? 'x' + (t.a > 1 ? '^' + t.a : '') : '') + (t.b ? 'y' + (t.b > 1 ? '^' + t.b : '') : '') +
      t.f.split('').map(function (f) { return f ? FK[f] : ''; }).join('');
    return h ? (a === 1 ? '' : a) + h : String(a);
  }
  function plano(p) {
    var ts = terminos(p);
    if (!ts.length) return '0';
    return ts.map(function (t, i) { return (t.c < 0 ? '-' : (i ? '+' : '')) + cuerpoK(t); }).join('');
  }
  function ordenada(F) {
    var g = 0, s = lider(F) < 0 ? -1 : 1, r = {}, k;
    for (k in F) g = mcd(g, F[k]);
    for (k in F) r[k] = s * F[k] / g;
    return r;
  }
  function claveEc(F) { return 'i|' + plano(ordenada(F)); }
  function claveEn(F, x, y) { return claveEc(F) + '|' + x + ',' + y; }

  /* ---------- Las ecuaciones ----------
     Una ecuación es { izq: [términos], der: [términos] }; cada término, { c, a, b, f } (c·xᵃ·yᵇ·f) o, para el binomio
     (x + qy)², { bin: q, c: 1 }. Se escriben en el orden en que están. */
  function T(c, a, b, f) { return { c: c, a: a || 0, b: b || 0, f: f || '' }; }
  function polyDe(t) {
    if (t.bin) return suma(suma(mono(1, 2, 0), mono(2 * t.bin, 1, 1)), mono(t.bin * t.bin, 0, 2));
    return mono(t.c, t.a, t.b, t.f);
  }
  function polyLado(lado) { var p = {}; lado.forEach(function (t) { p = suma(p, polyDe(t)); }); return p; }
  function efe(ec) { return suma(polyLado(ec.izq), polyLado(ec.der), -1); }
  function adentro(q) { return 'x' + NBSP + (q < 0 ? MIN : '+') + NBSP + (Math.abs(q) === 1 ? '' : Math.abs(q)) + 'y'; }
  function binH(q) { return '(' + adentro(q) + ')' + sup(2); }
  function verT(t) { return t.bin ? binH(t.bin) : cuerpo(t); }
  function verLado(lado) { return junto(lado.map(function (t) { return { s: t.c, h: verT(t) }; })); }
  function verEc(ec) { return verLado(ec.izq) + IGUAL + verLado(ec.der); }
  function todos(ec) { return ec.izq.concat(ec.der); }
  function primero(ec, f) { var l = todos(ec).filter(f); return l.length ? l[0] : null; }
  function esPotY(t) { return !t.bin && !t.f && !t.a && t.b > 1; }
  function esProducto(t) { return !t.bin && !t.f && t.a > 0 && t.b > 0; }

  // La derivada de un término respecto a x: { sin, con }, lo que no lleva y' y lo que multiplica a y'. err: el error
  // que se comete (sin él, la derivada bien).
  function derivaT(t, err) {
    var c = t.c, a = t.a, b = t.b, f = t.f;
    if (t.bin) {
      var u = suma(mono(2, 1, 0), mono(2 * t.bin, 0, 1));                                  // 2(x + qy)
      if (err === 'bin') return { sin: u, con: {} };                                         // sin la de adentro
      if (err === 'bin2') return { sin: mono(2, 1, 0), con: mono(2 * t.bin * t.bin, 0, 1) };  // como x² + q²y²
      return { sin: u, con: escala(u, t.bin) };
    }
    if (f) {
      var d = f === 's' ? mono(c, 0, 0, 'c') : f === 'c' ? mono(-c, 0, 0, 's') : f === 'e' ? mono(c, 0, 0, 'e') : mono(c, 0, -1);
      if (err === 'funcion') return { sin: d, con: {} };                                     // sin y'
      if (err === 'coseno' && f === 'c') return { sin: {}, con: mono(c, 0, 0, 's') };         // sin el menos
      if (err === 'ln' && f === 'l') return { sin: {}, con: mono(c, 0, 0) };                  // y', sin dividir entre y
      return { sin: {}, con: d };
    }
    var dx = a ? mono(c * a, a - 1, b) : {}, dy = b ? mono(c * b, a, b - 1) : {};
    if (a && b && err === 'producto') return { sin: {}, con: dy };                           // (xy)' = xy'
    if (a && b && err === 'producto2') return { sin: {}, con: mono(c * a * b, a - 1, b - 1) }; // (xy)' = 1 · y'
    if (!a && b > 1 && err === 'cadena') return { sin: dy, con: {} };                        // (y²)' = 2y
    if (!a && !b && err === 'constante') return { sin: mono(c, 0, 0), con: {} };              // la constante se queda
    return { sin: dx, con: dy };
  }
  // y' = N/D (con un error, o bien): N = −Fx y D = Fy, multiplicados por y si hay ln y. null si no queda y'.
  function despeja(ec, err) {
    var Fx = {}, Fy = {};
    [[ec.izq, 1], [ec.der, -1]].forEach(function (l) {
      l[0].forEach(function (t) { var d = derivaT(t, err); Fx = suma(Fx, d.sin, l[1]); Fy = suma(Fy, d.con, l[1]); });
    });
    if (esCero(Fy)) return null;
    var N = escala(Fx, -1), D = Fy;
    if (conInversa(N) || conInversa(D)) { N = multiplica(N, mono(1, 0, 1)); D = multiplica(D, mono(1, 0, 1)); }
    return { N: N, D: D, Fx: Fx, Fy: Fy };
  }
  // y' = N/D simplificada: { s, n, d }, sin número ni letra en común arriba y abajo, cada lado con su primer término
  // positivo y el signo afuera. null si D o N es 0 o si comparten un factor que no es número ni letra.
  function simplifica(N, D) {
    if (esCero(D) || esCero(N)) return null;
    var g = 0, ma = Infinity, mb = Infinity;
    [N, D].forEach(function (p) {
      for (var k in p) { var t = desarma(k); g = mcd(g, p[k]); ma = Math.min(ma, t.a); mb = Math.min(mb, t.b); }
    });
    var n = baja(N, g, ma, mb), d = baja(D, g, ma, mb), s = 1;
    if (lider(d) < 0) { d = escala(d, -1); s = -s; }
    if (lider(n) < 0) { n = escala(n, -1); s = -s; }
    if (comparten(n, d)) return null;
    return { s: s, n: n, d: d, cancelo: g !== 1 || ma > 0 || mb > 0 };
  }
  function fija(y) { return soloNumero(y.n) && soloNumero(y.d); }
  // Sin el número que divide a todos sus términos: «16y + 32» → «y + 2».
  function sinNumero(p) { var g = 0; for (var k in p) g = mcd(g, p[k]); return baja(p, g, 0, 0); }
  // La curva no es un par de rectas disfrazado: lleva su número o tres términos con letras.
  function buenaCurva(F) {
    var ts = terminos(F);
    return ts.length >= 3 || ts.some(function (t) { return !t.a && !t.b && !t.f; });
  }
  // Sin un número que divida a todos los términos (la ecuación ya va dividida entre él).
  function primitiva(F) { var g = 0; for (var k in F) g = mcd(g, F[k]); return g === 1; }

  /* ---------- y' escrita ---------- */
  // Un lado de la fracción, con su factor común afuera: «2(x + 2y)», «y(2x + 3)», «3x²», «x + 2y», «cos y».
  // suelto: en línea lleva paréntesis por ser una suma; partes: cuántas cosas multiplica.
  function ladoFr(p) {
    var ts = terminos(p);
    if (ts.length === 1) {
      var t = ts[0];
      return { h: cuerpo(t), suelto: false, partes: (Math.abs(t.c) !== 1 ? 1 : 0) + (t.a ? 1 : 0) + (t.b ? 1 : 0) + t.f.length };
    }
    var g = 0, ma = Infinity, mb = Infinity;
    ts.forEach(function (u) { g = mcd(g, u.c); ma = Math.min(ma, u.a); mb = Math.min(mb, u.b); });
    if (g === 1 && !ma && !mb) return { h: ver(p), suelto: true, partes: 1 };
    return { h: cuerpo(T(g, ma, mb)) + '(' + ver(baja(p, g, ma, mb)) + ')', suelto: false, partes: 2 };
  }
  // Una fracción apilada. di-p marca lo que en línea va entre paréntesis (el «porque» del reto en la tele).
  function fr(n, d) {
    return '<span class="fr"><span class="fr__n' + (n.suelto ? ' di-p' : '') + '">' + n.h + '</span>' +
      '<span class="fr__d' + (d.suelto || d.partes > 1 ? ' di-p' : '') + '">' + d.h + '</span></span>';
  }
  function chico(h) { return { h: h, suelto: false, partes: 1 }; }
  function esUno(p) { var ts = terminos(p); return ts.length === 1 && ts[0].c === 1 && !ts[0].a && !ts[0].b && !ts[0].f; }
  function verY(y) {
    var n = ladoFr(y.n), s = y.s < 0 ? MIN : '';
    if (esUno(y.d)) return s + (s && n.suelto ? '(' + n.h + ')' : n.h);
    return s + fr(n, ladoFr(y.d));
  }
  function valY(y) { return { k: 'y:' + (y.s < 0 ? '-' : '') + plano(y.n) + '/' + plano(y.d), h: verY(y) }; }
  function valT(h) { return { k: 't:' + String(h).replace(/<[^>]+>/g, '').replace(/[\s ]+/g, ''), h: h }; }
  // Un número como fracción reducida, con el signo arriba: { n, d }.
  function fraccion(n, d) {
    var g = mcd(n, d) || 1;
    n /= g; d /= g;
    if (d < 0) { n = -n; d = -d; }
    return { n: n || 0, d: d };
  }
  function verQ(m) { return m.d === 1 ? num(m.n) : (m.n < 0 ? MIN : '') + fr(chico(String(Math.abs(m.n))), chico(String(m.d))); }
  function valQ(m) { return { k: 'q:' + m.n + '/' + m.d, h: verQ(m) }; }
  // La recta Ax + By + C = 0, con A > 0 (o B > 0 si A = 0) y sin factor común.
  function general(A, B, C) {
    var g = mcd(mcd(A, B), C);
    A /= g; B /= g; C /= g;
    if (A < 0 || (A === 0 && B < 0)) { A = -A; B = -B; C = -C; }
    var pz = [];
    if (A) pz.push({ s: A, h: (Math.abs(A) === 1 ? '' : Math.abs(A)) + 'x' });
    if (B) pz.push({ s: B, h: (Math.abs(B) === 1 ? '' : Math.abs(B)) + 'y' });
    if (C) pz.push({ s: C, h: String(Math.abs(C)) });
    return { k: 'g:' + A + ',' + B + ',' + C, h: junto(pz) + IGUAL + '0' };
  }
  // La recta de pendiente m que pasa por (x, y).
  function recta(m, x, y) { return general(m.n, -m.d, m.d * y - m.n * x); }
  function puntos(lista) {
    var o = lista.slice().sort(function (p, q) { return p[0] - q[0] || p[1] - q[1]; });
    return { k: 'pts:' + o.map(function (p) { return p[0] + ',' + p[1]; }).join(';'), h: o.map(function (p) { return punto(p[0], p[1]); }).join(' y ') };
  }

  /* ---------- Los pasos ---------- */
  // Cómo se deriva un término, en pedazos con su signo: (3x²y)' → «6xy + 3x²y'»; (y²)' → «2yy'»; (sen y)' →
  // «cos y · y'»; (ln y)' → «y'/y»; ((x + 2y)²)' → «2(x + 2y)(1 + 2y')».
  function piezas(t) {
    var c = t.c, a = t.a, b = t.b, out = [];
    if (t.bin) {
      var q = t.bin, m = Math.abs(q) === 1 ? '' : String(Math.abs(q));
      return [{ s: 1, h: '2(' + adentro(q) + ')(1' + NBSP + (q < 0 ? MIN : '+') + NBSP + m + YP + ')' }];
    }
    if (t.f) {
      var k = Math.abs(c), cab = k === 1 ? '' : k + NBSP;
      if (t.f === 's') return [{ s: c, h: cab + FN.c + NBSP + '·' + NBSP + YP }];
      if (t.f === 'c') return [{ s: -c, h: cab + FN.s + NBSP + '·' + NBSP + YP }];
      if (t.f === 'e') return [{ s: c, h: (k === 1 ? '' : k) + FN.e + NBSP + YP }];
      return [{ s: c, h: fr(chico((k === 1 ? '' : k) + YP), chico('y')) }];
    }
    if (a) out.push({ s: c, h: cuerpo(T(c * a, a - 1, b)) });
    if (b) out.push({ s: c, h: conYp(T(c * b, a, b - 1)) });
    return out;
  }
  function derivada(ec) {
    function lado(ts) { var pz = []; ts.forEach(function (t) { pz = pz.concat(piezas(t)); }); return junto(pz); }
    return lado(ec.izq) + IGUAL + lado(ec.der);
  }
  // «(3x²y)' = 6xy + 3x²y'».
  function regla(t) { return '(' + (t.c < 0 ? MIN : '') + verT(t) + ')\'' + IGUAL + junto(piezas(t)); }
  // Los de y' a la izquierda, factorizados, y lo demás a la derecha: «y'(x + 2y) = −(2x + y)», «2yy' = 3x² − 4».
  function derecho(p) {
    var ts = terminos(p);
    if (ts.length > 1 && ts.every(function (t) { return t.c < 0; })) return MIN + '(' + ver(escala(p, -1)) + ')';
    return ver(p);
  }
  function junta(D, N) {
    if (lider(D) < 0) { D = escala(D, -1); N = escala(N, -1); }     // y' con su coeficiente positivo
    var ts = terminos(D);
    return (ts.length === 1 ? (ts[0].c < 0 ? MIN : '') + conYp(ts[0]) : YP + '(' + ver(D) + ')') + IGUAL + derecho(N);
  }
  // Comprobar que el punto está en la curva: «1 + 8 = 9»; con una función, «4 + e⁰ = 4 + 1 = 5».
  function simbolo(t, y) {
    var k = Math.abs(t.c), cab = k === 1 ? '' : String(k);
    if (t.f === 'e') return cab + 'e<sup>' + y + '</sup>';
    return (cab ? cab + NBSP : '') + (t.f === 's' ? 'sen' : t.f === 'c' ? 'cos' : 'ln') + NBSP + y;
  }
  function comprueba(ec, x, y) {
    var nums = junto(ec.izq.map(function (t) { var v = evalua(polyDe(t), x, y); return { s: v || t.c, h: String(Math.abs(v)) }; }));
    var txt = nums;
    if (ec.izq.some(function (t) { return t.f; })) {
      txt = junto(ec.izq.map(function (t) {
        if (t.f) return { s: t.c, h: simbolo(t, y) };
        var v = evalua(polyDe(t), x, y);
        return { s: v || t.c, h: String(Math.abs(v)) };
      })) + IGUAL + nums;
    }
    return txt + IGUAL + verLado(ec.der);
  }
  // Cada término, evaluado en el punto, sale chico: la comprobación se hace de cabeza.
  function chicos(ec, x, y, lim) {
    return todos(ec).every(function (t) { var v = evalua(polyDe(t), x, y); return !isNaN(v) && Math.abs(v) <= lim; });
  }
  function enLaRecta(m, x, y) {
    return 'y' + NBSP + MIN + NBSP + par(y) + IGUAL + verQ(m) + '(x' + NBSP + MIN + NBSP + par(x) + ')';
  }

  /* ---------- Ensamble ---------- */
  // Una opción se lee de cabeza: ningún número pasa del límite de su nivel (los exponentes no cuentan).
  var LIMITE = { 1: 40, 2: 60, 3: 80 };
  function legible(h, nivel) {
    var n = String(h).replace(/<sup>[^<]*<\/sup>/g, ' ').replace(/<[^>]+>/g, ' ').match(/\d+/g) || [];
    for (var i = 0; i < n.length; i++) if (+n[i] > LIMITE[nivel]) return false;
    return true;
  }
  // Lo que ocupa en el reto: el texto, con cada fracción en línea (su raya y los paréntesis que lleva).
  function largo(h) {
    var s = String(h);
    return s.replace(/<[^>]+>/g, '').length + (s.match(/class="fr"/g) || []).length + 2 * (s.match(/di-p/g) || []).length;
  }
  // La correcta y tres falsas distintas (por clave y por lo que se ve): las «fijas» entran siempre, las «otras» se
  // eligen al azar y las de «respaldo» sólo si todavía faltan. Ninguna opción pasa de 60 caracteres. Devuelve null si
  // no se juntan cuatro.
  function armar(enunciado, correcta, grupos, meta, nivel) {
    var vistas = {}, vistasH = {}, elegidas = [];
    if (!correcta || largo(correcta.h) > 60) return null;
    vistas[correcta.k] = true;
    vistasH[correcta.h] = true;
    function toma(c) {
      if (elegidas.length >= 3 || !c || !c.val || vistas[c.val.k] || vistasH[c.val.h] || !legible(c.val.h, nivel) || largo(c.val.h) > 60) return;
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

  /* ================= Las curvas =================
     Cada una pasa por un punto con coordenadas enteras: se eligen los términos y el punto, y el número del otro lado
     del igual es lo que valen ahí. soloIzq: todo lo que tiene letras, del lado izquierdo (para comprobar el punto). */
  function grados(lista, cuantos) { return barajar(lista).slice(0, cuantos).sort(function (a, b) { return b - a; }); }
  function positivo(lista) { if (lista.length && lista[0].c < 0) lista.forEach(function (t) { t.c = -t.c; }); return lista; }
  function cierra(r) {
    var ec = r.ec, k = evalua(polyLado(ec.izq), r.x, r.y) - evalua(polyLado(ec.der), r.x, r.y);
    if (isNaN(k)) return null;
    if (k) ec.der.push(T(k));
    else if (!ec.der.length) return null;
    return r;
  }
  // Nivel 1: potencias de x y de y, sin productos: P(x) + Q(y) = k o Q(y) = P(x) + k.
  function eq1(soloIzq) {
    var gy;
    do { gy = grados([1, 2, 3], coin(0.5) ? 1 : 2); } while (gy[0] < 2);
    var xs = grados([1, 2, 3], coin(0.5) ? 1 : 2).map(function (g, i) { return T(i ? nz(-6, 6) : azar([1, 1, 1, 2, 3, -1, -2]), g, 0); });
    var ys = gy.map(function (g, i) { return T(i ? nz(-6, 6) : azar([1, 1, 1, 2, 3, -1, -2, -3]), 0, g); });
    var ec = soloIzq || coin(0.65) ? { izq: positivo(xs.concat(ys).sort(compara)), der: [] } : { izq: positivo(ys), der: xs };
    return { ec: ec, x: rint(-3, 3), y: rint(-3, 3) };
  }
  // Nivel 2: ax² + bxy + cy² (con un término de primer grado, a veces) o productos (xy, x²y, xy², x²y², x³y, xy³) con
  // potencias. dos: con dos productos (para el nivel 3).
  var PRODUCTOS = [[1, 1], [2, 1], [1, 2], [2, 2], [3, 1], [1, 3]];
  function eq2(soloIzq, dos) {
    var x = nz(-3, 3), y = nz(-3, 3), its = [];
    if (!dos && coin(0.45)) {
      var a = rint(-3, 3), b = nz(-4, 4), c = rint(-3, 3);
      if (!a && !c) return null;
      if (b * b === 4 * a * c) return null;
      if (a) its.push(T(a, 2, 0));
      its.push(T(b, 1, 1));
      if (c) its.push(T(c, 0, 2));
      if (coin(0.35)) its.push(coin() ? T(nz(-6, 6), 1, 0) : T(nz(-6, 6), 0, 1));
      return { ec: { izq: positivo(its.sort(compara)), der: [] }, x: x, y: y };
    }
    var prods = barajar(PRODUCTOS).slice(0, dos || coin(0.3) ? 2 : 1).map(function (p, i) {
      return T(i ? nz(-4, 4) : azar([1, 1, 2, 3, -1, -2]), p[0], p[1]);
    });
    var pots = [], conPx = coin(0.6);
    if (conPx) pots.push(T(azar([1, 1, 2, 3, -1, -2, 4]), rint(1, 3), 0));
    if (!conPx || coin(0.7)) pots.push(T(nz(-5, 5), 0, rint(1, 3)));
    if (soloIzq || coin(0.7)) return { ec: { izq: positivo(prods.concat(pots).sort(compara)), der: [] }, x: x, y: y };
    return { ec: { izq: positivo(pots.sort(compara)), der: prods.sort(compara) }, x: x, y: y };
  }
  // Nivel 3: con sen y, cos y, eʸ o ln y (y el punto en y = 0, o en y = 1 con ln y); con el binomio (x + qy)²; o con
  // dos productos.
  function eq3(soloIzq) {
    var tipo = sorteo([['funcion', 6], ['binomio', 3], ['producto', 1.5]]);
    if (tipo === 'producto') return eq2(soloIzq, true);
    var izqB = soloIzq || coin(0.7);
    if (tipo === 'binomio') {
      var q = azar([1, -1, 2, -2]), otro = azar([T(nz(-6, 6), 1, 0), T(nz(-6, 6), 0, 1), T(azar([1, 2, 3, -1, -2]), 2, 0), T(azar([1, 2, 3, -1, -2]), 0, 2)]);
      var ecb = izqB ? { izq: [{ bin: q, c: 1 }, otro], der: [] } : { izq: [{ bin: q, c: 1 }], der: [otro] };
      return { ec: ecb, x: rint(-3, 3), y: rint(-3, 3) };
    }
    var f = azar(['s', 'c', 'e', 'l']), fun = T(azar([1, 1, 2, 3, -1, -2]), 0, 0, f), cx = [], cy = [];
    var cual = sorteo([['pot', 3], ['xy', 2], ['ambos', 1.5]]);
    if (cual !== 'xy') cx.push(T(azar([1, 1, 2, 3, -1, -2]), rint(1, 3), 0));
    if (cual !== 'pot') cx.push(T(azar([1, 1, 2, 3, -1, -2]), 1, 1));
    if (coin(0.45)) cy.push(T(nz(-5, 5), 0, rint(1, 2)));
    var ec = izqB ? { izq: positivo(cx.concat(cy).concat([fun]).sort(compara)), der: [] }
      : { izq: positivo(cy.concat([fun]).sort(compara)), der: cx.sort(compara) };
    return { ec: ec, x: nz(-3, 3), y: f === 'l' ? 1 : 0 };
  }
  function ecuacion(nivel, soloIzq) {
    for (var i = 0; i < 80; i++) {
      var r = nivel === 1 ? eq1(soloIzq) : nivel === 2 ? eq2(soloIzq) : eq3(soloIzq);
      if (r && cierra(r) && buenaCurva(efe(r.ec)) && primitiva(efe(r.ec))) return r;
    }
    return null;
  }

  /* ================= di-deriva ================= */
  function armaDeriva(nivel) {
    var r = ecuacion(nivel, false);
    if (!r) return null;
    var ec = r.ec, F = efe(ec), bien = despeja(ec, null), y = bien && simplifica(bien.N, bien.D);
    if (!y || fija(y)) return null;
    var hayLn = !!primero(ec, function (t) { return t.f === 'l'; });
    var dh = derivada(ec), jh = junta(bien.D, bien.N), final = negritas(YP + IGUAL + verY(y)) + '.';
    var pasos = ['Derivas cada término: ' + dh + '.',
      hayLn ? (jh.indexOf(YP + IGUAL) === 0 ? 'Multiplicas por y: ' + final
        : 'Multiplicas por y y juntas los términos con y\': ' + jh + (y.cancelo ? '; simplificas: ' : ', así que ') + final)
        : jh === dh ? (y.cancelo ? 'Despejas y simplificas: ' : 'Despejas: ') + final
          : 'Juntas los términos con y\': ' + jh + (y.cancelo ? '; simplificas: ' : ', así que ') + final];
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    function falla(err, texto, grupo) {
      var e = despeja(ec, err), z = e && simplifica(e.N, e.D);
      if (z && !fija(z)) grupo.push({ val: valY(z), err: texto + tail });
    }
    var tq = primero(ec, esProducto), tp = primero(ec, esPotY), tf = primero(ec, function (t) { return !!t.f; }),
      tb = primero(ec, function (t) { return !!t.bin; }), tk = primero({ izq: [], der: ec.der }, function (t) { return !t.bin && !t.a && !t.b && !t.f; });
    if (tq) {
      falla('producto', 'Falta una parte de la regla del producto: ' + regla(tq) + '.', nivel === 2 ? fijas : otras);
      falla('producto2', 'La derivada de un producto no es el producto de las derivadas: ' + regla(tq) + '.', otras);
    }
    if (tp) falla('cadena', 'Falta y\' en ' + regla(tp) + ': y depende de x, así que va la regla de la cadena.', nivel === 1 ? fijas : otras);
    if (tf) {
      falla('funcion', 'Falta y\': ' + regla(tf) + ', por la regla de la cadena.', fijas);
      if (tf.f === 'c') falla('coseno', 'La derivada del coseno lleva menos: ' + regla(tf) + '.', otras);
      if (tf.f === 'l') falla('ln', 'Falta dividir entre y: ' + regla(tf) + '.', otras);
    }
    if (tb) {
      var q2 = tb.bin * tb.bin;
      falla('bin', 'Falta la derivada de lo de adentro: ' + regla(tb) + '.', fijas);
      falla('bin2', binH(tb.bin) + ' no es x<sup>2</sup>' + NBSP + '+ ' + (q2 === 1 ? '' : q2) + 'y<sup>2</sup>: falta el doble producto. Con la cadena, ' + regla(tb) + '.', otras);
    }
    if (tk) falla('constante', num(tk.c) + ' es una constante: deriva en 0, también del otro lado del igual.', otras);
    respaldo.push({ val: valY({ s: -y.s, n: y.n, d: y.d }), err: 'Cuida el signo: lo que no tiene y\' cambia de signo al pasar al otro lado.' + tail });
    var v = simplifica(bien.D, bien.N);
    if (v && !fija(v)) respaldo.push({ val: valY(v), err: 'Se dividió al revés: y\' es lo demás entre lo que multiplica a y\'.' + tail });
    return armar(verEc(ec), valY(y), { fijas: fijas.slice(0, 1), otras: otras.concat(fijas.slice(1)), respaldo: respaldo }, {
      ask: 'La derivada, sin despejar', texto: false, pasos: pasos,
      datos: { subtipo: 'deriva', ecuacion: plano(F), claves: [claveEc(F)] }
    }, nivel);
  }

  /* ================= di-punto ================= */
  function armaPunto(nivel) {
    var que = nivel === 3 ? sorteo([['pendiente', 3], ['tangente', 3], ['horizontal', 1.6], ['vertical', 1.4]]) : (coin() ? 'pendiente' : 'tangente');
    if (que === 'horizontal' || que === 'vertical') return armaHV(nivel, que);
    var r = ecuacion(nivel, true);
    if (!r) return null;
    var ec = r.ec, F = efe(ec), x0 = r.x, y0 = r.y;
    if (!chicos(ec, x0, y0, LIMITE[nivel])) return null;
    var bien = despeja(ec, null), y = bien && simplifica(bien.N, bien.D);
    if (!y || fija(y)) return null;
    var fx = evalua(bien.Fx, x0, y0), fy = evalua(bien.Fy, x0, y0);
    if (!fx || !fy || isNaN(fx) || isNaN(fy)) return null;           // ni horizontal ni vertical: eso es del nivel 3
    var m = fraccion(-fx, fy);
    if (Math.abs(m.n) > 12 || m.d > 12) return null;
    var P = punto(x0, y0), enun = verEc(ec) + ', en ' + P;
    var pasos = ['En ' + P + ': ' + comprueba(ec, x0, y0) + ', así que sí está en la curva.'];
    var fijas = [], otras = [], respaldo = [], correcta, ask, tail;
    // Las pendientes que salen de cada error.
    var malas = [];
    function conError(err, texto) {
      var e = despeja(ec, err);
      if (!e) return;
      var a = evalua(e.N, x0, y0), b = evalua(e.D, x0, y0);
      if (!b || isNaN(a) || isNaN(b)) return;
      malas.push({ m: fraccion(a, b), texto: texto });
    }
    var tq = primero(ec, esProducto), tp = primero(ec, esPotY), tf = primero(ec, function (t) { return !!t.f; }), tb = primero(ec, function (t) { return !!t.bin; });
    if (tq) conError('producto', 'Falta una parte de la regla del producto: ' + regla(tq) + '.');
    if (tp) conError('cadena', 'Falta y\' en ' + regla(tp) + ': y depende de x.');
    if (tf) conError('funcion', 'Falta y\': ' + regla(tf) + '.');
    if (tb) conError('bin', 'Falta la derivada de lo de adentro: ' + regla(tb) + '.');
    var volteada = fraccion(fy, -fx), normal = fraccion(-m.d, m.n), signo = fraccion(-m.n, m.d);
    if (que === 'pendiente') {
      ask = 'La pendiente de la tangente';
      correcta = valQ(m);
      pasos.push(YP + IGUAL + verY(y) + '; en ese punto vale ' + negritas(verQ(m)) + '.');
      tail = cola(pasos);
      // Si y' lleva el menos adelante, el error es olvidarlo; si no lo lleva, es ponerle uno de más.
      fijas.push({ val: valQ(signo), err: (y.s < 0 ? 'Falta el menos' : 'Cuida el signo') + ': y\'' + IGUAL + verY(y) + '.' + tail });
      otras.push({ val: valQ(volteada), err: 'Se dividió al revés: y\' es lo demás entre lo que multiplica a y\'.' + tail });
      if (x0 !== y0) {
        var fx2 = evalua(bien.Fx, y0, x0), fy2 = evalua(bien.Fy, y0, x0);
        if (fy2 && !isNaN(fx2) && !isNaN(fy2)) otras.push({ val: valQ(fraccion(-fx2, fy2)), err: 'El punto va al revés: en ' + P + ', x' + IGUAL + num(x0) + ' y y' + IGUAL + num(y0) + '.' + tail });
      }
      malas.forEach(function (u) { otras.push({ val: valQ(u.m), err: u.texto + tail }); });
      respaldo.push({ val: valQ(normal), err: 'Ésa es la pendiente de la normal, ' + MIN + '1/m. La de la tangente es y\' en el punto.' + tail });
    } else {
      ask = 'La recta tangente';
      correcta = recta(m, x0, y0);
      pasos.push(YP + IGUAL + verY(y) + '; en ese punto, m' + IGUAL + verQ(m) + '.');
      pasos.push(enLaRecta(m, x0, y0) + ', o sea ' + negritas(correcta.h) + '.');
      tail = cola(pasos);
      fijas.push({ val: recta(signo, x0, y0), err: (y.s < 0 ? 'Falta el menos en la pendiente' : 'Cuida el signo de la pendiente') + ': y\'' + IGUAL + verY(y) + '.' + tail });
      otras.push({ val: recta(volteada, x0, y0), err: 'La pendiente va volteada: y\' es lo demás entre lo que multiplica a y\'.' + tail });
      otras.push({ val: recta(normal, x0, y0), err: 'Ésa es la normal: su pendiente es ' + MIN + '1/m. La tangente lleva m.' + tail });
      if (x0 || y0) otras.push({ val: recta(m, -x0, -y0), err: 'Cuida los signos del punto: y ' + MIN + ' y<sub>1</sub>' + IGUAL + 'm(x ' + MIN + ' x<sub>1</sub>).' + tail });
      if (y0) otras.push({ val: recta(m, x0, 0), err: 'Falta el y<sub>1</sub>: la recta pasa por ' + P + '.' + tail });
      malas.forEach(function (u) { otras.push({ val: recta(u.m, x0, y0), err: u.texto + tail }); });
    }
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: ask, texto: false, pasos: pasos,
      datos: { subtipo: que, ecuacion: plano(F), x: x0, y: y0, m: m, claves: [claveEc(F), claveEn(F, x0, y0)] }
    }, nivel);
  }

  /* ---------- Dónde es horizontal o vertical (nivel 3) ----------
     Una circunferencia o una elipse a(x − h)² + c(y − k)² = K con centro y semiejes enteros, desarrollada; o una
     elipse girada y centrada, ax² + bxy + cy² = K, con la recta del numerador (o del denominador) por el origen. */
  function cuadrado(n) { if (n < 0 || n !== Math.floor(n)) return -1; var r = Math.round(Math.sqrt(n)); return r * r === n ? r : -1; }
  function armaHV(nivel, que) {
    var hor = que === 'horizontal', ec, sol, otra = null, signo = null, sinXY = null, centro = null, pasos = [], y, F;
    if (coin(0.6)) {
      var p, q;
      if (coin(0.55)) { p = rint(1, 6); q = p; } else { p = rint(1, 4); do { q = rint(1, 4); } while (q === p); }
      var g = mcd(p * p, q * q), a = q * q / g, c = p * p / g, K = p * p * q * q / g, h = rint(-3, 3), k = rint(-3, 3);
      var its = [T(a, 2, 0), T(c, 0, 2)];
      if (h) its.push(T(-2 * a * h, 1, 0));
      if (k) its.push(T(-2 * c * k, 0, 1));
      var cte = K - a * h * h - c * k * k;
      if (!cte) return null;
      ec = { izq: its.sort(compara), der: [T(cte)] };
      F = efe(ec);
      var bien = despeja(ec, null);
      y = simplifica(bien.N, bien.D);
      if (!y) return null;
      sol = hor ? [[h, k + q], [h, k - q]] : [[h + p, k], [h - p, k]];
      otra = hor ? [[h + p, k], [h - p, k]] : [[h, k + q], [h, k - q]];
      centro = [h, k];
      var w;
      if (hor && h) { w = cuadrado((K - 4 * a * h * h) / c); if (w > 0) signo = [[-h, k + w], [-h, k - w]]; }
      if (!hor && k) { w = cuadrado((K - 4 * c * k * k) / a); if (w > 0) signo = [[h + w, -k], [h - w, -k]]; }
      var resto = hor ? conX(F, h) : conY(F, k);
      var r1 = hor ? k + q : h + p, r2 = hor ? k - q : h - p, letra = hor ? 'y' : 'x', otraL = hor ? 'x' : 'y';
      var cero = ver(sinNumero(hor ? y.n : y.d));
      pasos.push(YP + IGUAL + verY(y) + '. Es ' + que + ' donde ' + (hor ? 'el numerador' : 'el denominador') + ' vale 0: ' +
        cero + IGUAL + '0' + (cero === otraL ? '' : ', ' + otraL + IGUAL + num(hor ? h : k)) + '.');
      pasos.push('Con ' + otraL + IGUAL + num(hor ? h : k) + ' en la ecuación, ' + ver(resto) + IGUAL + '0: ' + letra + IGUAL + num(r1) + ' o ' +
        letra + IGUAL + num(r2) + '. Los puntos: ' + negritas(puntos(sol).h) + '.');
    } else {
      var a2, b2, c2, rr = null, S, t;
      for (var i = 0; i < 40 && rr === null; i++) {
        a2 = rint(1, 3); c2 = rint(1, 3); b2 = azar([1, -1, 2, -2, 4, -4]);
        if (4 * a2 * c2 <= b2 * b2) continue;
        var arriba = hor ? 2 * a2 : 2 * c2;
        if (arriba % b2) continue;
        rr = -arriba / b2;
      }
      if (rr === null) return null;
      S = hor ? a2 + b2 * rr + c2 * rr * rr : a2 * rr * rr + b2 * rr + c2;
      t = rint(1, 2);
      var K2 = S * t * t;
      ec = { izq: [T(a2, 2, 0), T(b2, 1, 1), T(c2, 0, 2)], der: [T(K2)] };
      F = efe(ec);
      if (!primitiva(F)) return null;
      var bien2 = despeja(ec, null);
      y = simplifica(bien2.N, bien2.D);
      if (!y) return null;
      sol = hor ? [[t, rr * t], [-t, -rr * t]] : [[rr * t, t], [-rr * t, -t]];
      // las otras: con la recta del denominador (o del numerador), si salen enteras
      var otroArriba = hor ? 2 * c2 : 2 * a2;
      if (otroArriba % b2 === 0) {
        var ss = -otroArriba / b2, S2 = hor ? a2 * ss * ss + b2 * ss + c2 : a2 + b2 * ss + c2 * ss * ss, u = cuadrado(K2 / S2);
        if (u > 0) otra = hor ? [[ss * u, u], [-ss * u, -u]] : [[u, ss * u], [-u, -ss * u]];
      }
      var S3 = hor ? a2 - b2 * rr + c2 * rr * rr : a2 * rr * rr - b2 * rr + c2, u3 = cuadrado(K2 / S3);
      if (u3 > 0) signo = hor ? [[u3, -rr * u3], [-u3, rr * u3]] : [[-rr * u3, u3], [rr * u3, -u3]];
      // sin el término xy al sustituir
      var S4 = hor ? a2 + c2 * rr * rr : a2 * rr * rr + c2, u4 = cuadrado(K2 / S4);
      if (u4 > 0) sinXY = hor ? [[u4, rr * u4], [-u4, -rr * u4]] : [[rr * u4, u4], [-rr * u4, -u4]];
      var lv = hor ? 'x' : 'y', lo = hor ? 'y' : 'x';
      var rH = (rr === 1 ? '' : rr === -1 ? MIN : num(rr)) + lv;
      var sust = hor ? [{ s: a2, h: cuerpo(T(a2, 2, 0)) }, { s: b2 * rr, h: cuerpo(T(b2 * rr, 2, 0)) }, { s: c2 * rr * rr, h: cuerpo(T(c2 * rr * rr, 2, 0)) }]
        : [{ s: a2 * rr * rr, h: cuerpo(T(a2 * rr * rr, 0, 2)) }, { s: b2 * rr, h: cuerpo(T(b2 * rr, 0, 2)) }, { s: c2, h: cuerpo(T(c2, 0, 2)) }];
      pasos.push(YP + IGUAL + verY(y) + '. Es ' + que + ' donde ' + (hor ? 'el numerador' : 'el denominador') + ' vale 0: ' +
        ver(sinNumero(hor ? y.n : y.d)) + IGUAL + '0, o sea ' + lo + IGUAL + rH + '.');
      pasos.push('Con ' + lo + IGUAL + rH + ' en la ecuación, ' + junto(sust) + IGUAL + K2 + ', ' + cuerpo(hor ? T(S, 2, 0) : T(S, 0, 2)) + IGUAL + K2 +
        ': ' + lv + IGUAL + t + ' o ' + lv + IGUAL + num(-t) + '. Los puntos: ' + negritas(puntos(sol).h) + '.');
    }
    var tail = cola(pasos), fijas = [], otras = [], respaldo = [];
    if (otra) fijas.push({ val: puntos(otra), err: 'Ahí la tangente es ' + (hor ? 'vertical: es donde vale 0 el denominador.' : 'horizontal: es donde vale 0 el numerador.') + tail });
    otras.push({ val: puntos([sol[0]]), err: 'Al despejar salen dos valores: la tangente es ' + que + ' en dos puntos.' + tail });
    if (signo) otras.push({ val: puntos(signo), err: 'Cuida el signo al despejar; esos puntos están en la curva, pero ahí la tangente no es ' + que + '.' + tail });
    if (sinXY) otras.push({ val: puntos(sinXY), err: 'Al sustituir se perdió el término con xy: también cambia.' + tail });
    var swap = sol.map(function (pt) { return [pt[1], pt[0]]; });
    otras.push({ val: puntos(swap), err: 'Las coordenadas van al revés: primero la x y luego la y.' + tail });
    if (centro) respaldo.push({ val: puntos([centro]), err: 'Ése es el centro: no está en la curva, así que ahí no hay tangente.' + tail });
    respaldo.push({ val: puntos([sol[1]]), err: 'Al despejar salen dos valores: la tangente es ' + que + ' en dos puntos.' + tail });
    return armar(verEc(ec), puntos(sol), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: 'Dónde es ' + que + ' la tangente', texto: false, pasos: pasos,
      datos: { subtipo: que, ecuacion: plano(F), puntos: sol, claves: [claveEc(F)] }
    }, nivel);
  }

  /* ================= di-ideas (de concepto) ================= */
  var IDEAS = [
    { id: 'explicita', nivel: 1, arma: function () {
      var a = nz(-4, 4), b = nz(-6, 6), r = azar([4, 9, 16, 36]), k = azar([6, 8, 10, 12]), s = azar([1, 2, 3]), d = nz(-5, 5);
      var bien = 'y' + IGUAL + ver(suma(mono(a, 2, 0), mono(b, 0, 0)));
      return {
        ask: 'Cuál es explícita', enun: 'La que tiene la y despejada.', texto: false,
        bien: valT(bien),
        por: 'En ' + bien + ' la y está sola de un lado: ' + negritas('es explícita') + '. En las otras no está despejada.',
        mal: [
          [valT(ver(suma(mono(1, 2, 0), mono(1, 0, 2))) + IGUAL + r), 'Ésa es implícita: la y no está despejada, y despejarla da dos ramas.'],
          [valT('xy' + IGUAL + k), 'Ahí la y no está sola: falta dividir entre x. Así es implícita.'],
          [valT('y<sup>2</sup>' + IGUAL + ver(suma(mono(s, 1, 0), mono(d, 0, 0)))), 'Ahí está despejada y<sup>2</sup>, no y: es implícita.']],
        claves: ['texto:explicita']
      };
    } },
    { id: 'cadena', nivel: 1, arma: function () {
      var n = rint(2, 5), c = n === 2 ? azar([2, 3, 4, 5]) : azar([1, 1, 2, 3]);
      var t = T(c, 0, n), d = T(c * n, 0, n - 1), enun = '(' + cuerpo(t) + ')\'';
      return {
        ask: 'La derivada, sin despejar', enun: enun, texto: false,
        bien: valT(conYp(d)),
        por: 'y depende de x: con la regla de la cadena, ' + enun + IGUAL + negritas(conYp(d)) + '.',
        mal: [
          [valT(cuerpo(d)), 'Falta y\': y depende de x, así que va la regla de la cadena.'],
          [valT('0'), 'y no es una constante: cambia con x, así que su derivada no es 0.'],
          [valT((c === 1 ? '' : c) + '(' + YP + ')' + sup(n)), 'No se deriva la y dejando la potencia: baja el exponente y se multiplica por y\'.']],
        claves: ['texto:cadena:' + c + ',' + n]
      };
    } },
    { id: 'por-que', nivel: 1, ask: 'Por qué va la regla de la cadena', enun: 'Al derivar y<sup>2</sup> respecto a x.',
      bien: 'Porque y depende de x',
      por: 'y es una función de x aunque no esté despejada: ' + negritas('su derivada es y\'') + ', y la cadena la pone.',
      mal: [
        ['Porque y<sup>2</sup> tiene exponente', 'x<sup>2</sup> también tiene exponente y su derivada no lleva y\'. La lleva y<sup>2</sup> porque y depende de x.'],
        ['Porque y es una constante', 'Si y fuera constante, y<sup>2</sup> derivaría en 0. y cambia con x.'],
        ['Porque antes hay que despejar y', 'Para derivar no hace falta despejar: se deriva todo respecto a x.']] },
    { id: 'constante', nivel: 1, arma: function () {
      var r = ecuacion(1, true);
      if (!r) return null;
      var k = r.ec.der[0].c;
      return {
        ask: 'En qué queda el lado derecho', enun: verEc(r.ec) + ', al derivar.', texto: false,
        bien: valT('0'),
        por: num(k) + ' es una constante: ' + negritas('su derivada es 0') + ', aunque esté del otro lado del igual.',
        mal: [
          [valT(num(k)), num(k) + ' es una constante: deriva en 0, no se queda.'],
          [valT(num(k) + YP), 'Una constante no depende de x: su derivada es 0, sin y\'.'],
          [valT('1'), 'La derivada de un número es 0, no 1.']],
        claves: [claveEc(efe(r.ec))]
      };
    } },
    { id: 'producto', nivel: 2, arma: function () {
      var p = azar([[1, 2], [3, 1], [1, 3], [2, 2], [3, 2], [2, 3]]), c = azar([1, 1, 2, 3]);
      var t = T(c, p[0], p[1]), bien = junto(piezas(t));
      var soloY = conYp(T(c * p[1], p[0], p[1] - 1)), derivadas = conYp(T(c * p[0] * p[1], p[0] - 1, p[1] - 1));
      var sinYp = junto([{ s: 1, h: cuerpo(T(c * p[0], p[0] - 1, p[1])) }, { s: 1, h: cuerpo(T(c * p[1], p[0], p[1] - 1)) }]);
      return {
        ask: 'La derivada de un producto', enun: '(' + cuerpo(t) + ')\'', texto: false,
        bien: valT(bien),
        por: 'Con la regla del producto: la derivada de la primera por la segunda, más la primera por la derivada de la segunda. ' + negritas(bien) + '.',
        mal: [
          [valT(soloY), 'Falta la otra parte del producto: la derivada de la primera por la segunda.'],
          [valT(derivadas), 'La derivada de un producto no es el producto de las derivadas.'],
          [valT(sinYp), 'Falta y\' en la derivada de la parte con y: y depende de x.']],
        claves: ['texto:producto:' + c + ',' + p[0] + ',' + p[1]]
      };
    } },
    { id: 'junta', nivel: 2, arma: function () {
      var a, b, c, i;
      for (i = 0; i < 30; i++) { a = azar([1, 1, 2, 3, -1]); b = nz(-4, 4); c = azar([1, 1, 2, 3, -1]); if (b * b !== 4 * a * c) break; }
      var r = cierra({ ec: { izq: positivo([T(a, 2, 0), T(b, 1, 1), T(c, 0, 2)]), der: [] }, x: nz(-3, 3), y: nz(-3, 3) });
      if (!r || !primitiva(efe(r.ec))) return null;
      var bien = despeja(r.ec, null), mal = despeja(r.ec, 'producto');
      return {
        ask: 'Cómo queda al factorizar', enun: derivada(r.ec), texto: false,
        bien: valT(junta(bien.D, bien.N)),
        por: 'Los términos con y\' a la izquierda, lo demás a la derecha con el signo cambiado, y y\' afuera: ' + negritas(junta(bien.D, bien.N)) + '.',
        mal: [
          [valT(junta(bien.D, escala(bien.N, -1))), 'Lo que pasa al otro lado cambia de signo.'],
          [valT(junta(escala(bien.N, -1), escala(bien.D, -1))), 'Al revés: los que se juntan son los que llevan y\'.'],
          [valT(junta(mal.D, mal.N)), 'Falta un término de la derecha: todos los que no llevan y\' pasan.']],
        claves: [claveEc(efe(r.ec))]
      };
    } },
    { id: 'curva', nivel: 2, arma: function () {
      var r = ecuacion(coin() ? 1 : 2, true);
      if (!r || !chicos(r.ec, r.x, r.y, 40)) return null;
      var F = efe(r.ec), x0 = r.x, y0 = r.y, cand = barajar([[y0, x0], [-x0, y0], [x0, -y0], [x0 + 1, y0], [x0, y0 + 1], [x0 - 1, y0], [-y0, -x0]]);
      var fuera = [], vistos = {};
      cand.forEach(function (pt) {
        var kk = pt[0] + ',' + pt[1];
        if (vistos[kk] || evalua(F, pt[0], pt[1]) === 0 || fuera.length >= 3 || !chicos(r.ec, pt[0], pt[1], 60)) return;
        vistos[kk] = true;
        fuera.push(pt);
      });
      if (fuera.length < 3) return null;
      var k = r.ec.der[0].c;
      return {
        ask: 'Cuál punto está en la curva', enun: verEc(r.ec), texto: false,
        bien: valT(punto(x0, y0)),
        por: 'En ' + punto(x0, y0) + ': ' + comprueba(r.ec, x0, y0) + '. ' + negritas('Ése sí cumple la ecuación') + '.',
        mal: fuera.map(function (pt) {
          var v = evalua(polyLado(r.ec.izq), pt[0], pt[1]);
          return [valT(punto(pt[0], pt[1])), 'En ' + punto(pt[0], pt[1]) + ' el lado izquierdo vale ' + num(v) + ', no ' + num(k) + ': no está en la curva.'];
        }),
        claves: [claveEc(F), claveEn(F, x0, y0)]
      };
    } },
    { id: 'funcion', nivel: 2, arma: function () {
      var a = azar([1, 1, 2, 3, 4]), c = azar([1, 1, 2, 3, 4]), p = rint(1, 3), q = rint(1, 3), k = a * p * p + c * q * q;
      if (k > 60) return null;
      var ec = { izq: [T(a, 2, 0), T(c, 0, 2)], der: [T(k)] };
      if (!primitiva(efe(ec))) return null;
      var dos = 'en x' + IGUAL + p + ', y vale ' + q + ' o ' + num(-q);
      return {
        ask: 'Es una función', enun: verEc(ec), texto: true,
        bien: 'No: ' + dos,
        por: 'Para una misma x hay dos valores de y: ' + dos + '. ' + negritas('No es función') + '; cerca de un punto, una rama sí lo es.',
        mal: [
          ['Sí: para cada x hay una sola y', 'En x = ' + p + ', y vale ' + q + ' o ' + num(-q) + ': dos valores.'],
          ['No: porque no tiene la y despejada', 'Lo que decide es cuántas y hay para cada x, no si está despejada.'],
          ['Sí: es una curva cerrada', 'Que sea cerrada no la hace función: en x = ' + p + ' hay dos valores de y.']],
        claves: [claveEc(efe(ec))]
      };
    } },
    { id: 'hiperbola', nivel: 2, arma: function () {
      var x0 = nz(-6, 6), y0 = nz(-6, 6);
      if (Math.abs(x0) === Math.abs(y0)) return null;
      var k = x0 * y0, ec = { izq: [T(1, 1, 1)], der: [T(k)] }, F = efe(ec), m = fraccion(-y0, x0);
      return {
        ask: 'La pendiente de la tangente', enun: verEc(ec) + ', en ' + punto(x0, y0), texto: false,
        bien: valQ(m),
        por: '(xy)\'' + IGUAL + 'y + xy\'' + IGUAL + '0, así que y\'' + IGUAL + MIN + fr(chico('y'), chico('x')) + '; en ' + punto(x0, y0) + ', ' + negritas(verQ(m)) + '.',
        mal: [
          [valQ(fraccion(y0, x0)), 'Falta el menos: de y + xy\' = 0 sale y\' = ' + MIN + 'y/x.'],
          [valQ(fraccion(-x0, y0)), 'Va volteada: y\' = ' + MIN + 'y/x, con la y arriba.'],
          [valQ(fraccion(0, 1)), '(xy)\' no es xy\': con la regla del producto, y + xy\' = 0.']],
        claves: [claveEc(F), claveEn(F, x0, y0)]
      };
    } },
    { id: 'horizontal', nivel: 3, arma: function () {
      var hor = coin(), que = hor ? 'horizontal' : 'vertical';
      var nume = 'Donde el numerador de y\' vale 0', deno = 'Donde el denominador de y\' vale 0';
      return {
        ask: 'Dónde es ' + que + ' la tangente', enun: 'Con y\' escrita como una fracción.', texto: true,
        bien: hor ? nume : deno,
        por: hor ? 'Horizontal es pendiente 0: ' + negritas('el numerador de y\' vale 0') + ' (y el denominador no).'
          : 'Vertical es donde la pendiente no existe: ' + negritas('el denominador de y\' vale 0') + ' (y el numerador no).',
        mal: [
          [hor ? deno : nume, hor ? 'Ahí y\' no existe: la tangente es vertical.' : 'Ahí y\' vale 0: la tangente es horizontal.'],
          [hor ? 'Donde y\' no existe' : 'Donde y\' vale 0', hor ? 'Si y\' no existe, la tangente es vertical; horizontal es pendiente 0.' : 'Con y\' = 0 la tangente es horizontal; vertical es donde no existe.'],
          ['Donde y\' vale 1', 'Pendiente 1 es una recta inclinada a 45°: ni horizontal ni vertical.']],
        claves: ['texto:' + que]
      };
    } },
    { id: 'fn', nivel: 3, arma: function () {
      var f = azar(['s', 'c', 'e', 'l']), c = azar([1, 2, 3]), k = c === 1 ? '' : String(c), kk = c === 1 ? '' : c + NBSP;
      var t = T(c, 0, 0, f), enun = '(' + cuerpo(t) + ')\'', bien, mal;
      if (f === 's') {
        bien = kk + FN.c + NBSP + '·' + NBSP + YP;
        mal = [[kk + FN.c, 'Falta y\': y depende de x, así que va la regla de la cadena.'],
          [MIN + kk + FN.c + NBSP + '·' + NBSP + YP, 'La derivada del seno no lleva menos: es el coseno.'],
          [kk + FN.s + NBSP + '·' + NBSP + YP, 'El seno no se queda: su derivada es el coseno.']];
      } else if (f === 'c') {
        bien = MIN + kk + FN.s + NBSP + '·' + NBSP + YP;
        mal = [[kk + FN.s + NBSP + '·' + NBSP + YP, 'La derivada del coseno lleva menos: ' + MIN + 'sen y.'],
          [MIN + kk + FN.s, 'Falta y\': y depende de x, así que va la regla de la cadena.'],
          [MIN + kk + FN.c + NBSP + '·' + NBSP + YP, 'El coseno no se queda: su derivada es ' + MIN + 'sen y.']];
      } else if (f === 'e') {
        bien = k + FN.e + NBSP + YP;
        mal = [[k + FN.e, 'Falta y\': y depende de x, así que va la regla de la cadena.'],
          [k + 'ye<sup>y' + NBSP + MIN + NBSP + '1</sup>' + NBSP + YP, 'e<sup>y</sup> no es una potencia de y: su derivada es ella misma, por y\'.'],
          [k + 'e<sup>y\'</sup>', 'y\' no va en el exponente: multiplica a e<sup>y</sup>.']];
      } else {
        bien = fr(chico(k + YP), chico('y'));
        mal = [[fr(chico(k || '1'), chico('y')), 'Falta y\': y depende de x, así que va la regla de la cadena.'],
          [fr(chico(k + 'y'), chico(YP)), 'Va volteada: y\' arriba y y abajo.'],
          [kk + 'ln' + NBSP + 'y' + NBSP + '·' + NBSP + YP, 'ln y no se queda: su derivada es 1/y.']];
      }
      return {
        ask: 'La derivada, sin despejar', enun: enun, texto: false,
        bien: valT(bien),
        por: 'Con la regla de la cadena, por y\': ' + enun + IGUAL + negritas(bien) + '.',
        mal: mal.map(function (m) { return [valT(m[0]), m[1]]; }),
        claves: ['texto:fn:' + f + ',' + c]
      };
    } }
  ];
  function armaIdeas(nivel) {
    var lista = IDEAS.filter(function (c) { return c.nivel <= nivel; });
    var c = azar(lista), q = c.arma ? c.arma() : c;
    if (!q) return null;
    var pasos = [q.por], tail = cola(pasos);
    var aVal = function (v) { return typeof v === 'string' ? valT(v) : v; };
    var otras = q.mal.map(function (m) { return { val: aVal(m[0]), err: m[1] + tail }; });
    return armar(q.enun, aVal(q.bien), { otras: otras }, {
      ask: q.ask, texto: q.texto !== false, pasos: pasos,
      datos: { subtipo: 'concepto', id: c.id, claves: q.claves || ['texto:' + c.id] }
    }, nivel);
  }

  M.derivacionImplicita = {
    EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto,
    clave: {
      ecuacion: function (lista, x, y) {
        var F = {};
        lista.forEach(function (t) { F = suma(F, mono(t[0], t[1], t[2], t[3])); });
        return x === undefined ? claveEc(F) : claveEn(F, x, y);
      }
    }
  };
  M.GENERADORES['di-deriva'] = sinRepetir(armaDeriva);
  M.GENERADORES['di-punto'] = sinRepetir(armaPunto);
  M.GENERADORES['di-ideas'] = sinRepetir(armaIdeas);
})();
