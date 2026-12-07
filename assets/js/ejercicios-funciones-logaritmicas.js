/*
 * ejercicios-funciones-logaritmicas.js — generadores de la semana 15 (Matemáticas): evaluar logaritmos exactos y
 * cambiar entre la forma exponencial y la logarítmica, usar las propiedades (desarrollar, juntar, calcular sin
 * calculadora y el cambio de base), resolver ecuaciones exponenciales y logarítmicas con su comprobación, y leer
 * la gráfica de y = logₐ x, para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después
 * de él. Cuatro generadores, con tres niveles cada uno:
 *
 *   flg-evalua       logₐ x exactos, log 1 y logₐ a, y el cambio de forma (de potencia a logaritmo y al revés).
 *                    Bases 2, 3, 4, 5, 8, 9, 10, 16, 25, 27, 32, 81, ½ y ⅓. Nivel 1: bases enteras y resultados
 *                    enteros (negativos sólo −1 y −2); nivel 2: también las bases ½ y ⅓, resultados como 3/2 o
 *                    2/3 y los decimales de base 10 (log 0.001); nivel 3: cualquier cociente de exponentes
 *                    (log₃₂ 8 = 3/5), las raíces (log₄ √8 = 3/4) y el cambio de forma con fracciones. Los errores:
 *                    dividir el número entre la base (log₂ 8 = 4), voltear, el signo, contar los factores de 2
 *                    con base 4, uno de más o de menos, contar los ceros después del punto o las cifras, creer
 *                    que logₐ 1 = 1 o que «no existe», dar la base en lugar del exponente, olvidar la raíz, y en
 *                    el cambio de forma cambiar la base, el número y el exponente entre sí o escribir xʸ = a.
 *   flg-propiedades  desarrollar (log₂ (x³y) = 3 log₂ x + log₂ y), juntar en un solo logaritmo, calcular con las
 *                    propiedades (log₂ (16 · 64), log₅ 25⁴), calcular sin calculadora (log 4 + log 25 = 2,
 *                    2 log 5 + log 4 = 2) y el cambio de base (log₈ 16, log 32 entre log 2). Nivel 1:
 *                    productos, cocientes y potencias exactos, y desarrollar o juntar dos factores; nivel 2:
 *                    también tres factores, sin calculadora (sumas y restas) y el cambio de base; nivel 3: también
 *                    raíces y coeficientes. Los errores: multiplicar o dividir los logaritmos, el logaritmo de la
 *                    suma, (log x)³ en lugar de 3 log x, dejar el exponente adentro (log 3x), el signo del
 *                    cociente, olvidar el logaritmo (dar 100 en lugar de 2), el coeficiente que no sube como
 *                    exponente, dividir adentro (log 16 en lugar de log 32 entre log 2) y voltear el cambio de base.
 *   flg-ecuaciones   logₐ x = n, logₐ (kx + c) = n, log_x N = n (la base es positiva), aˣ = N con bases que no se
 *                    pueden igualar (x = log₂ 5, y se deja así), a^(x + c) = N, C · aˣ = N, a^(kx) = N,
 *                    logₐ x + logₐ (x ± c) = n (una solución se descarta por el dominio) y logₐ (x + c) − logₐ x = n.
 *                    Nivel 1: las sencillas, logₐ (x + c) = n y aˣ = N; nivel 2: también kx + c, la base
 *                    desconocida, a^(x + c) y la suma con su comprobación; nivel 3: también C · aˣ, a^(kx), la resta y
 *                    las bases con exponente negativo o ½. Los errores: multiplicar la base por el exponente, cambiar
 *                    base y exponente, el signo de c, olvidar quitar el logaritmo, no comprobar el dominio,
 *                    el logaritmo de la suma (2x + c = aⁿ), quedarse con la base negativa, dividir en lugar de sacar
 *                    el logaritmo, la raíz en lugar del logaritmo, y C · aˣ tomado como (Ca)ˣ.
 *   flg-grafica      la gráfica de y = logₐ x: su corte con el eje x, su dominio (también de logₐ (x + c) y,
 *                    en el nivel 3, de logₐ (kx + c) y logₐ (c − x)), su rango, si crece o decrece, su inversa, el
 *                    reflejo de un punto en y = x y, en los niveles 2 y 3, la base por la que pasa. Los errores:
 *                    (0, 1), que es el de aˣ, (a, 0), el origen, el dominio de aˣ, incluir el 0, el signo de c,
 *                    olvidar dividir entre k, y > 0 como rango, crecer cada vez más rápido, la potencia xᵃ, el
 *                    reflejo en un eje en lugar de en y = x, y la base dividida, elevada o negativa.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una
 * correcta, y cada falsa es un error real con su explicación. Cada val trae { k, h, v }: la clave para comparar,
 * lo que se ve y, si es un número, su valor (para que ninguna falsa valga lo mismo que la correcta). meta.datos
 * guarda los números del ejercicio para comprobarlo con un script aparte. Toda la aritmética de los resultados
 * es exacta: cada valor es una fracción n/d simplificada, o un logaritmo que se deja indicado (x = log₂ 5).
 * Ninguno repite un ejemplo resuelto de la lección (EN_LA_LECCION) ni un ejercicio de la tarea (EN_LA_TAREA,
 * con las claves de sus 160 ejercicios).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';

  /* ---------- Fracciones exactas: { n, d }, con d > 0 y simplificadas ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function Q(n, d) {
    if (d === undefined) d = 1;
    if (d < 0) { n = -n; d = -d; }
    if (n === 0) return { n: 0, d: 1 };
    var g = gcd(n, d) || 1;
    return { n: n / g, d: d / g };
  }
  function mul(a, b) { return Q(a.n * b.n, a.d * b.d); }
  function div(a, b) { return Q(a.n * b.d, a.d * b.n); }
  function suma(a, b) { return Q(a.n * b.d + b.n * a.d, a.d * b.d); }
  function neg(a) { return Q(-a.n, a.d); }
  function inv(a) { return Q(a.d, a.n); }
  function igual(a, b) { return a.n === b.n && a.d === b.d; }
  function claveQ(a) { return a.d === 1 ? String(a.n) : a.n + '/' + a.d; }
  function tamano(a) { return Math.max(Math.abs(a.n), a.d); }
  function real(a) { return a.n / a.d; }
  // p^j como fracción exacta (j entero, positivo o negativo).
  function pq(p, j) { return j >= 0 ? Q(Math.pow(p, j)) : Q(1, Math.pow(p, -j)); }
  // ¿n es una potencia entera de b (1, b, b², …)?
  function esPotencia(n, b) { if (n < 1 || n !== Math.floor(n)) return false; while (n % b === 0) n /= b; return n === 1; }
  function logb(b, x) { return Math.log(x) / Math.log(b); }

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
  function sorteo(pesos) {
    var total = 0, i;
    for (i = 0; i < pesos.length; i++) total += pesos[i][1];
    var x = Math.random() * total;
    for (i = 0; i < pesos.length; i++) { x -= pesos[i][1]; if (x < 0) return pesos[i][0]; }
    return pesos[pesos.length - 1][0];
  }

  /* ---------- Escritura ---------- */
  // 4800 → «4,800»; los miles con coma, como en México.
  function miles(v) { return String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function apilada(arriba, abajo) {
    return '<span class="fr"><span class="fr__n">' + arriba + '</span><span class="fr__d">' + abajo + '</span></span>';
  }
  // Un número como se escribe en el pizarrón: «48», «−3», «⅛» apilada.
  function rac(x) { return (x.n < 0 ? MIN : '') + (x.d === 1 ? miles(x.n) : apilada(miles(x.n), miles(x.d))); }
  // La base con su paréntesis si es fracción o negativa: «2», «(½)».
  function base(a) { return a.d === 1 && a.n > 0 ? miles(a.n) : '(' + rac(a) + ')'; }
  // El exponente, en línea: «3», «−3», «3/2».
  function expo(e) { return (e.n < 0 ? MIN : '') + Math.abs(e.n) + (e.d === 1 ? '' : '/' + e.d); }
  function pot(a, eh) { return base(a) + '<sup>' + eh + '</sup>'; }
  function num(n) { return (n < 0 ? MIN : '') + miles(n); }
  // La base de un logaritmo, en el subíndice: «2», «1/2».
  function subQ(x) { return (x.n < 0 ? MIN : '') + Math.abs(x.n) + (x.d === 1 ? '' : '/' + x.d); }
  function esDiez(B) { return B.n === 10 && B.d === 1; }
  // «log 5», «log₂ 8», «log_{1/2} x»: el logaritmo con su base (la 10 no se escribe).
  function lg(B, arg) { return (esDiez(B) ? 'log' : 'log<sub>' + subQ(B) + '</sub>') + ' ' + arg; }
  // Lo mismo, con la base escrita siempre (para las bases que no son la del ejercicio).
  function lgSub(B, arg) { return 'log<sub>' + subQ(B) + '</sub> ' + arg; }
  // La base en una clave: «log», «log2», «log1/2».
  function lgA(B) { return 'log' + (esDiez(B) ? '' : claveQ(B)); }
  // kx + c, con el signo menos de verdad: «x», «2x − 1», «x + 3».
  function lineal(k, c) {
    var s = k === 1 ? 'x' : num(k) + 'x';
    if (c === 0) return s;
    return s + (c > 0 ? ' + ' : ' ' + MIN + ' ') + Math.abs(c);
  }
  function linealA(k, c) { var s = k === 1 ? 'x' : k + 'x'; return c === 0 ? s : s + (c > 0 ? '+' : '') + c; }
  function negritas(s) { return '<b>' + s + '</b>'; }
  // «(16, 2)», con fracciones apiladas.
  function punto(a, b) { return '(' + rac(a) + ', ' + rac(b) + ')'; }

  /* ---------- Respuestas: { k: clave para comparar, h: lo que se ve, v: su valor si es un número } ---------- */
  function valor(x) { return { k: 'q:' + claveQ(x), h: rac(x), v: real(x) }; }
  function valorX(x) { return { k: 'q:' + claveQ(x), h: 'x = ' + rac(x), v: real(x) }; }
  function txt(k, h, v) { return { k: 's:' + k, h: h, v: v }; }

  /* ---------- Lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: los ejemplos resueltos de matematicas/funciones-logaritmicas.html: log₂ 8 = 3 (la idea y la
     trampa de 8 ÷ 2), el cambio de forma 5³ = 125, los valores log₃ ⅑ = −2 y log₄ 2 = ½, log 1,000 = 3,
     log 1,000,000 = 6 (el puente con física), las tres propiedades con números (log₃ (9 · 27) = 5,
     log₂ (64/4) = 4 y log₅ 25³ = 6), log 5 + log 2 = 1, log₂ (x³y), el cambio de base log₈ 32 = 5/3, las
     gráficas de log₂ x y log_{1/2} x, las tres ecuaciones de las reglas (2ˣ = 5, log₂ (x + 1) = 3 y
     log x + log (x − 3) = 1) y los dos ejemplos (log₃ x + log₃ (x + 6) = 3; el pH de un café con
     [H⁺] = 0.00001 y el de un limón, pH 2). No entran la tabla de log₂ x de la idea ni los puntos de la
     escena: son la referencia que la práctica repasa.
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-funciones-logaritmicas.html), sacadas
     de sus datos: 203 claves de sus 160 ejercicios.
     Cómo se arma cada clave (las dos listas usan las mismas; una fracción va como n/d y el signo menos, como el
     guion de teclado; sin espacios):
       'lg:A,X'      el hecho log_A X, sea como cuenta (log₂ 64), como cambio de forma (2⁶ = 64 ↔ log₂ 64 = 6),
                     con el cambio de base (log₈ 16, o log 16 entre log 8), como la ecuación log_A x = n cuya
                     solución es X, o como la base de una gráfica que pasa por (X, n). A es la base y X el número
                     (entero o fracción): log₂ 64 → 'lg:2,64'; log₃ ⅑ → 'lg:3,1/9'; log 0.001 → 'lg:10,1/1000';
                     log_{1/2} 8 → 'lg:1/2,8'; log₄ √8 → 'lg:4,r8' (la raíz con r). Lo usan los cuatro.
       'pr:B,…'      una propiedad en base B: el argumento tal cual, con * para el producto, / para el cociente,
                     ^ para la potencia y r() para la raíz; desarrollar y juntar la misma expresión es la misma
                     clave. log₂ (x³y) o 3 log₂ x + log₂ y → 'pr:2,x^3*y'; log (x²/y) → 'pr:10,x^2/y';
                     log₃ (x√y) → 'pr:3,x*r(y)'; log₂ (16 · 64) → 'pr:2,16*64'; log₃ (729/9) → 'pr:3,729/9';
                     log₅ 25⁴ → 'pr:5,25^4'; log 4 + log 25 → 'pr:10,4+25'; log₂ 24 − log₂ 3 → 'pr:2,24-3';
                     2 log 5 + log 4 → 'pr:10,2*5+4'. La usa flg-propiedades.
       'ec:…'        la ecuación tal cual, con la base del logaritmo pegada (log2, log1/2; la 10 sin número),
                     sus argumentos entre paréntesis y ^ para la potencia: log₂ x = −3 → 'ec:log2(x)=-3';
                     log₂ (x + 1) = 3 → 'ec:log2(x+1)=3'; log_x 49 = 2 → 'ec:logx(49)=2'; 2ˣ = 5 → 'ec:2^x=5';
                     2^(x + 1) = 5 → 'ec:2^(x+1)=5'; 3 · 2ˣ = 15 → 'ec:3*2^x=15'; 2^(3x) = 5 → 'ec:2^(3x)=5';
                     log x + log (x − 3) = 1 → 'ec:log(x)+log(x-3)=1'; log₂ (x + 6) − log₂ x = 2 →
                     'ec:log2(x+6)-log2(x)=2'. La usa flg-ecuaciones.
       'gr:A'        cualquier pregunta de la gráfica de y = log_A x (el corte, el dominio, el rango, si crece, su
                     inversa o el reflejo de sus puntos): y = log₃ x → 'gr:3'. La usa flg-grafica.
       'do:A,…'      el dominio de log_A de una expresión: log₄ (x − 3) → 'do:4,x-3'; log (2x + 6) →
                     'do:10,2x+6'; log₂ (5 − x) → 'do:2,5-x'. La usa flg-grafica. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la idea y la trampa de 8 ÷ 2: log₂ 8 = 3
    'lg:2,8',
    // evaluar y cambiar de forma: 5³ = 125, log₃ ⅑ = −2, log₄ 2 = ½, log 1,000 = 3 y el puente, log 1,000,000 = 6
    'lg:5,125', 'lg:3,1/9', 'lg:4,2', 'lg:10,1000', 'lg:10,1000000',
    // las propiedades: log₃ (9 · 27), log₂ (64/4), log₅ 25³, log 5 + log 2, log₂ (x³y) y el cambio de base log₈ 32
    'pr:3,9*27', 'pr:2,64/4', 'pr:5,25^3', 'pr:10,5+2', 'pr:2,x^3*y', 'lg:8,32',
    // la gráfica: y = log₂ x y y = log_{1/2} x
    'gr:2', 'gr:1/2',
    // las ecuaciones de las reglas: 2ˣ = 5, log₂ (x + 1) = 3 y log x + log (x − 3) = 1
    'ec:2^x=5', 'ec:log2(x+1)=3', 'ec:log(x)+log(x-3)=1',
    // ejemplo 1: log₃ x + log₃ (x + 6) = 3
    'ec:log3(x)+log3(x+6)=3',
    // ejemplo 2: el pH del café ([H⁺] = 0.00001, pH 5) y el del limón (pH 2, [H⁺] = 0.01)
    'lg:10,1/100000', 'lg:10,1/100'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno: 203 claves de sus 160 ejercicios
    // (scratch/tareas/cuaderno/funciones-logaritmicas/excluir-practica.json)
    'do:1/2,18-3x', 'do:10,2x+9&x+1', 'do:10,5x', 'do:2,x&x-10', 'do:2,x-12', 'do:3,2x-5', 'do:3,x+4&6-x',
    'do:5,14-x', 'do:5,x-3&9-2x', 'do:9,1-4x', 'ec:2^x-3=8', 'ec:2^x=10', 'ec:2^x=45', 'ec:2log(x)=log(x+6)',
    'ec:2log3(x)=log3(25)', 'ec:3*4^x=21', 'ec:4^x=10', 'ec:4^x=32', 'ec:8^x=5', 'ec:9^x=2', 'ec:log(3x-20)=1',
    'ec:log(x)=9', 'ec:log(x+2)+log(x-1)=1', 'ec:log1/4(x)=-2', 'ec:log2(x)+log2(x+8)=7', 'ec:log2(x)=11',
    'ec:log2(x+1)+log2(x+3)=3', 'ec:log2(x+20)=5', 'ec:log2(x+9)-log2(x-5)=3', 'ec:log2(x-1)=3-log2(x+1)',
    'ec:log3(2x+15)=3', 'ec:log3(x-2)+log3(x+4)=3', 'ec:log3(x^2-8x)=2', 'ec:log4(x)+log4(x+15)=2',
    'ec:log4(x)+log4(x-6)=2', 'ec:log5(x+16)=0', 'ec:log8(x-13)=2/3', 'ec:log9(x)=-3/2', 'ec:logx(1/125)=-3',
    'ec:logx(25)=2/3', 'ec:logx(6561)=4', 'ec:logx(8)=3/4', 'gr:1/10', 'gr:1/16', 'gr:1/25', 'gr:1/27', 'gr:1/32',
    'gr:1/4', 'gr:1/5', 'gr:1/8', 'gr:1/81', 'gr:1/9', 'gr:100', 'gr:1000', 'gr:125', 'gr:243', 'gr:4', 'gr:5',
    'gr:625', 'gr:64', 'gr:729', 'lg:1/10,100', 'lg:1/10,100000', 'lg:1/16,1/8', 'lg:1/16,2', 'lg:1/2,128',
    'lg:1/2,32', 'lg:1/25,125', 'lg:1/27,1/3', 'lg:1/27,81', 'lg:1/3,1/243', 'lg:1/32,1/8', 'lg:1/4,1',
    'lg:1/4,16', 'lg:1/5,25', 'lg:1/5,5', 'lg:1/8,32', 'lg:1/8,4', 'lg:1/8,64', 'lg:1/81,27', 'lg:1/9,1/27',
    'lg:1/9,1/729', 'lg:10,1/10', 'lg:10,1/10000', 'lg:10,1/1000000', 'lg:10,1/10000000', 'lg:10,1/100000000',
    'lg:10,10000000', 'lg:10,100000000', 'lg:10,1000000000', 'lg:100,1/10', 'lg:100,1/100', 'lg:100,1000',
    'lg:100,10000', 'lg:100,1000000', 'lg:1000,1/10', 'lg:1000,10', 'lg:1000,100', 'lg:10000,1000', 'lg:125,1',
    'lg:125,25', 'lg:125,5', 'lg:125,625', 'lg:128,16', 'lg:128,32', 'lg:16,1/2', 'lg:16,8', 'lg:2,1/16',
    'lg:2,1/r2', 'lg:2,1024', 'lg:2,128', 'lg:2,2048', 'lg:2,256', 'lg:2,512', 'lg:243,27', 'lg:243,3', 'lg:243,9',
    'lg:25,1/125', 'lg:25,5', 'lg:27,27', 'lg:27,81', 'lg:3,2187', 'lg:3,81', 'lg:3,r27', 'lg:4,1/64', 'lg:4,1024',
    'lg:4,32', 'lg:4,8', 'lg:5,1/125', 'lg:5,3125', 'lg:5,r5', 'lg:625,125', 'lg:64,1', 'lg:64,1/16', 'lg:64,1/64',
    'lg:64,128', 'lg:64,32', 'lg:64,4096', 'lg:64,8', 'lg:729,1/27', 'lg:8,2', 'lg:81,27', 'lg:9,1/27', 'lg:9,27',
    'lg:9,6561', 'lg:9,r3', 'pr:10,0.001*100000', 'pr:10,100*x^3', 'pr:10,100000*0.001', 'pr:10,2*50-25',
    'pr:10,2000-2', 'pr:10,2500+4', 'pr:10,4+2500', 'pr:10,4+5+50', 'pr:10,r(x)*y', 'pr:10,x*y/z^4',
    'pr:10,x^3*100', 'pr:10,x^4/y^2', 'pr:10,y*r(x)', 'pr:10,y*x/z^4', 'pr:2,(1/4)^5', 'pr:2,128/8',
    'pr:2,3*6-3*3', 'pr:2,32*4*8', 'pr:2,32*8*4', 'pr:2,4*32*8', 'pr:2,4*8*32', 'pr:2,4/3+6', 'pr:2,448-7',
    'pr:2,5*x', 'pr:2,6+4/3', 'pr:2,8*32*4', 'pr:2,8*4*32', 'pr:2,8*r(2)', 'pr:2,8*x', 'pr:2,r(2)*8',
    'pr:2,r(x)/4*y', 'pr:2,x*5', 'pr:2,x*8', 'pr:2,x/8', 'pr:2,x^5/y', 'pr:3,18+2-4', 'pr:3,27*81/9',
    'pr:3,81*27/9', 'pr:3,9*r(y)*x^2', 'pr:3,9*x', 'pr:3,9*x^2*r(y)', 'pr:3,r(y)*9*x^2', 'pr:3,r(y)*x^2*9',
    'pr:3,x*9', 'pr:3,x/27', 'pr:3,x^2*9*r(y)', 'pr:3,x^2*r(y)*9', 'pr:4,64^5', 'pr:5,375-3', 'pr:5,r(5)/25',
    'pr:5,x*y/z^5', 'pr:5,x^2*y^4', 'pr:5,x^3/25*r(z)', 'pr:5,y*x/z^5', 'pr:5,y^4*x^2', 'pr:8,r(2)', 'pr:9,27^2'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }
  M.funcionesLogaritmicas = { EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto };

  /* ---------- Ensamble ---------- */
  // La correcta y tres falsas distintas (por clave, por lo que se ve y por su valor): las «fijas» entran siempre,
  // las «otras» se eligen al azar y las de «respaldo» sólo si todavía faltan. Devuelve null si no se juntan cuatro.
  function armar(enunciado, correcta, grupos, meta) {
    var vistas = {}, vistasH = {}, elegidas = [];
    vistas[correcta.k] = true;
    vistasH[correcta.h] = true;
    function toma(c) {
      if (elegidas.length >= 3 || !c || !c.val || vistas[c.val.k] || vistasH[c.val.h]) return;
      if (typeof c.val.v === 'number' && typeof correcta.v === 'number' && Math.abs(c.val.v - correcta.v) < 1e-9) return;
      vistas[c.val.k] = true;
      vistasH[c.val.h] = true;
      elegidas.push(c);
    }
    (grupos.fijas || []).forEach(toma);
    barajar(grupos.otras || []).forEach(toma);
    (grupos.respaldo || []).forEach(toma);
    if (elegidas.length < 3) return null;
    var opciones = [{ val: correcta, ok: true }].concat(elegidas.map(function (c) {
      return { val: c.val, ok: false, err: c.err };
    }));
    meta.pasos = meta.pasos.filter(Boolean);
    return { enunciado: enunciado, correcta: correcta, opciones: barajar(opciones), meta: meta };
  }

  // Reintenta hasta tener cuatro opciones y un ejercicio que no esté resuelto en la lección ni en la tarea.
  function sinRepetir(arma) {
    return function (nivel) {
      nivel = nivel || 1;
      var e = null;
      for (var i = 0; i < 400; i++) {
        e = arma(nivel);
        if (e && !e.meta.datos.claves.some(yaResuelto)) return e;
      }
      return e;
    };
  }
  // Una opción numérica falsa, si existe y no es demasiado grande para leerse.
  function falsa(x, err, tope) {
    if (!x || !isFinite(x.n) || !isFinite(x.d) || tamano(x) > (tope || 1e6)) return null;
    return { val: valor(x), err: err };
  }
  function falsaX(x, err, tope) {
    if (!x || !isFinite(x.n) || !isFinite(x.d) || tamano(x) > (tope || 1e6)) return null;
    return { val: valorX(x), err: err };
  }

  /* ================= Las bases ================= */
  // Cada base es una potencia de 2, 3, 5 o 10: q = p^i. Así logₐ de p^j es exacto: j/i.
  var FAM = { 2: [-6, 10], 3: [-4, 6], 5: [-3, 4], 10: [-4, 6] };   // los exponentes de p que salen
  var BASES = [[2, 1], [2, 2], [2, 3], [2, 4], [2, 5], [2, -1], [3, 1], [3, 2], [3, 3], [3, 4], [3, -1], [5, 1], [5, 2], [10, 1]]
    .map(function (b) { return { p: b[0], i: b[1], q: pq(b[0], b[1]) }; });
  var BASES_ENTERAS = BASES.filter(function (b) { return b.i > 0; });
  // 0.001 con el número de lugares de 10⁻ʲ.
  function decimal(j) { return '0.' + new Array(-j).join('0') + '1'; }
  // p^j como se escribe: «64», «⅛» apilada o, en base 10 con decimales, «0.001».
  function xTxt(p, j, dec) {
    if (j >= 0) return miles(Math.pow(p, j));
    return p === 10 && dec ? decimal(j) : apilada('1', miles(Math.pow(p, -j)));
  }
  function iy(i) { return i === 1 ? 'y' : i === -1 ? MIN + 'y' : num(i) + 'y'; }

  /* ================= flg-evalua ================= */
  // La cuenta que comprueba logₐ x = r, o sea aʳ = x: «2⁶ = 64», «3⁻² = 1/3² = ⅑», «(½)⁻³ = 2³ = 8»,
  // «4 = 2², así que 4^(3/2) = 2³ = 8», «10⁻³ = 1/10³ = 1/1,000 = 0.001».
  function cuentaLog(B, j, xh, dec) {
    var r = Q(j, B.i);
    if (r.d === 1 && B.i > 0) {
      if (r.n >= 0) return pot(B.q, String(r.n)) + ' = ' + xh;
      if (r.n === -1 && !dec) return pot(B.q, expo(r)) + ' = ' + xh;
      return pot(B.q, expo(r)) + ' = ' + apilada('1', pot(B.q, String(-r.n))) +
        (dec ? ' = ' + apilada('1', miles(Math.pow(B.q.n, -r.n))) : '') + ' = ' + xh;
    }
    if (B.i === -1) return pot(B.q, expo(r)) + ' = ' + pot(Q(B.p), expo(Q(j))) + ' = ' + xh;
    return miles(B.q.n) + ' = ' + pot(Q(B.p), String(B.i)) + ', así que ' + pot(B.q, expo(r)) + ' = ' +
      pot(Q(B.p), expo(Q(j))) + ' = ' + xh;
  }

  function armaEvalua(nivel) {
    var tipo = sorteo(nivel === 1 ? [['valor', 4], ['forma-log', 2], ['forma-exp', 2], ['uno', 1], ['deshace', 1.2]]
      : nivel === 2 ? [['valor', 5], ['forma-log', 1.5], ['forma-exp', 1.5], ['uno', 0.5], ['deshace', 0.6], ['potlog', 0.8]]
      : [['valor', 4], ['raiz', 2], ['forma-log', 1], ['forma-exp', 1], ['uno', 0.3], ['potlog', 0.6]]);
    if (tipo === 'uno') return armaUno(nivel);
    if (tipo === 'deshace' || tipo === 'potlog') return armaDeshace(nivel, tipo === 'potlog');
    if (tipo === 'forma-log') return armaForma(nivel, true);
    if (tipo === 'forma-exp') return armaForma(nivel, false);
    var raiz = tipo === 'raiz', B, j, r, dec = false, intento;
    for (intento = 0; intento < 200; intento++) {
      if (raiz) {
        B = azar(BASES_ENTERAS.filter(function (b) { return b.i <= 2; }));
        j = azar([1, 3, 5]);
        if (Math.pow(B.p, j) > 1000) continue;
        r = Q(j, 2 * B.i);
        break;
      }
      B = azar(nivel === 1 ? BASES_ENTERAS : BASES);
      j = rint(FAM[B.p][0], FAM[B.p][1]);
      r = Q(j, B.i);
      if (j === 0 || igual(r, Q(1))) continue;          // logₐ 1 y logₐ a van aparte
      if (nivel === 1 && (r.d !== 1 || r.n < -2)) continue;
      if (nivel === 2 && r.d > 3) continue;
      break;
    }
    if (!raiz && B.p === 10 && j < 0) dec = nivel >= 2 && coin(0.7);
    var X = raiz ? null : pq(B.p, j);
    var xh = raiz ? '√' + miles(Math.pow(B.p, j)) : xTxt(B.p, j, dec);
    var Lh = lg(B.q, xh), bh = rac(B.q);
    var pj = raiz ? Q(j, 2) : Q(j);   // x = p^pj
    var cuenta = raiz
      ? xh + ' = ' + pot(Q(B.p), expo(pj)) + (B.i !== 1 ? ' y ' + miles(B.q.n) + ' = ' + pot(Q(B.p), String(B.i)) +
        ', así que ' + pot(B.q, expo(r)) + ' = ' + xh : '')
      : cuentaLog(B, j, xh, dec);
    var tail = ' ' + cuenta + '.';
    var pasos;
    if (!raiz && (r.d === 1 || B.i === -1)) {
      pasos = ['¿A qué exponente hay que elevar ' + bh + ' para que dé ' + xh + '?',
        cuenta + ', así que ' + Lh + ' = ' + negritas(rac(r)) + '.'];
    } else {
      var pp = Q(B.p);
      pasos = [(B.i === 1 ? 'Escribe ' + xh + ' como potencia de ' + B.p + ': ' : 'Escribe los dos como potencias de ' + B.p + ': ' +
          miles(B.q.n) + ' = ' + pot(pp, String(B.i)) + ' y ') + xh + ' = ' + pot(pp, expo(pj)) + '.',
        (B.i === 1 ? pot(pp, 'y') : '(' + pot(pp, String(B.i)) + ')<sup>y</sup>') + ' = ' + pot(pp, expo(pj)) + ': ' + iy(B.i) +
          ' = ' + expo(pj) + ', así que ' + Lh + ' = ' + negritas(rac(r)) + '.'];
    }

    var fijas = [], otras = [], respaldo = [];
    if (X && j > 0 && B.i > 0) fijas.push(falsa(div(X, B.q), 'Dividiste ' + xh + ' entre ' + bh + '. El logaritmo es el exponente:' + tail));
    if (r.n !== 0 && Math.abs(r.n) !== r.d) {
      otras.push(falsa(inv(r), X ? 'Volteaste: ése es ' + lgSub(X, bh) + '.' + tail : 'Volteaste la división de los exponentes.' + tail));
    }
    otras.push(falsa(neg(r), r.n > 0 ? 'El exponente es positivo:' + tail : 'Falta el signo: el exponente es negativo.' + tail));
    if (Math.abs(B.i) >= 2) {
      otras.push(falsa(pj, 'Ése es el exponente de ' + B.p + ', pero la base es ' + miles(B.q.n) + ' = ' + pot(Q(B.p), String(B.i)) +
        ': falta dividir entre ' + B.i + '.' + tail));
    }
    if (raiz) {
      fijas.push(falsa(mul(r, Q(2)), 'Olvidaste la raíz: la raíz cuadrada es la potencia ½.' + tail));
      otras.push(falsa(mul(r, Q(4)), 'La raíz cuadrada es la potencia ½, no el cuadrado.' + tail));
    }
    if (r.d === 1) {
      if (B.p === 10 && dec && j < 0) fijas.push(falsa(Q(r.n + 1), 'Contaste los ceros después del punto; cuenta los lugares:' + tail));
      if (B.p === 10 && j >= 2) otras.push(falsa(Q(r.n + 1), 'Contaste las cifras; cuenta los ceros:' + tail));
      otras.push(falsa(Q(r.n - 1), 'Cuenta otra vez los factores:' + tail));
      otras.push(falsa(Q(r.n + 1), 'Cuenta otra vez los factores:' + tail));
      respaldo.push(falsa(Q(r.n + 2), 'Cuenta otra vez los factores:' + tail));
      respaldo.push(falsa(Q(r.n - 2), 'Cuenta otra vez los factores:' + tail));
    } else {
      otras.push(falsa(suma(r, Q(1)), 'Revisa la división de los exponentes:' + tail));
      respaldo.push(falsa(suma(r, Q(-1)), 'Revisa la división de los exponentes:' + tail));
    }
    var clave = 'lg:' + claveQ(B.q) + ',' + (raiz ? 'r' + Math.pow(B.p, j) : claveQ(X));
    return armar(Lh, valor(r), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Evalúa', ask: 'Calcula', pasos: pasos,
      datos: { tipo: 'evalua', subtipo: tipo, B: claveQ(B.q), X: raiz ? 'r' + Math.pow(B.p, j) : claveQ(X), r: claveQ(r), correcta: 'q:' + claveQ(r), claves: [clave] }
    });
  }

  // El logaritmo y la potencia se deshacen: logₐ aⁿ = n y a^(logₐ x) = x.
  function armaDeshace(nivel, alReves) {
    var B = azar(nivel === 1 ? BASES_ENTERAS : BASES), Bq = B.q, bh = rac(Bq), fijas = [], otras = [], respaldo = [];
    var enun, correcta, pasos, X, clave;
    if (!alReves) {
      var n = rint(2, 12);
      enun = lg(Bq, pot(Bq, String(n)));
      X = Bq.d === 1 ? Q(Math.pow(Bq.n, n)) : Q(1, Math.pow(Bq.d, n));
      correcta = valor(Q(n));
      pasos = ['El logaritmo deshace la potencia de su misma base: ' + lg(Bq, pot(Bq, 'n')) + ' = n.', enun + ' = ' + negritas(String(n)) + '.'];
      var t = ' ' + enun + ' = ' + n + ': el logaritmo es el exponente.';
      if (Bq.d === 1) fijas.push(falsa(Q(Bq.n * n), 'Multiplicaste la base por el exponente.' + t));
      otras.push(falsa(Bq, 'Ésa es la base.' + t));
      otras.push(falsa(Q(1), 'Sólo ' + lg(Bq, bh) + ' vale 1.' + t));
      otras.push(falsa(Q(n + 1), 'Cuenta otra vez.' + t));
      respaldo.push(falsa(Q(n - 1), 'Cuenta otra vez.' + t));
      clave = 'lg:' + claveQ(Bq) + ',' + claveQ(X);
    } else {
      var x;
      do { x = rint(2, 30); } while (esPotencia(x, Bq.d === 1 ? Bq.n : Bq.d));
      X = Q(x);
      enun = pot(Bq, lg(Bq, miles(x)));
      correcta = valor(X);
      pasos = ['La potencia deshace el logaritmo de su misma base: ' + pot(Bq, lg(Bq, 'x')) + ' = x.', enun + ' = ' + negritas(miles(x)) + '.'];
      var t2 = ' ' + lg(Bq, miles(x)) + ' es el exponente que lleva ' + bh + ' a ' + x + ': ' + enun + ' = ' + x + '.';
      fijas.push(falsa(Q(Bq.d === 1 ? Bq.n * x : x), 'Multiplicaste la base por ' + x + '.' + t2));
      otras.push(falsa(Bq, 'Ésa es la base.' + t2));
      otras.push(falsa(Q(1), 'No se cancela todo: queda el número.' + t2));
      otras.push(falsa(Q(x + 1), t2.slice(1)));
      respaldo.push(falsa(Q(x - 1), t2.slice(1)));
      clave = 'lg:' + claveQ(Bq) + ',' + x;
    }
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Evalúa', ask: 'Calcula', pasos: pasos,
      datos: { tipo: 'evalua', subtipo: alReves ? 'potlog' : 'deshace', B: claveQ(Bq), X: claveQ(X), r: alReves ? String(X.n) : correcta.k.slice(2), correcta: correcta.k, claves: [clave] }
    });
  }

  // logₐ 1 = 0 y logₐ a = 1.
  function armaUno(nivel) {
    var B = azar(nivel === 1 ? BASES_ENTERAS : BASES), Bq = B.q, deUno = coin();
    var bh = rac(Bq), Lh = lg(Bq, deUno ? '1' : bh), noExiste = txt('noexiste', 'No existe', NaN);
    var fijas = [], otras = [], respaldo = [], correcta, pasos;
    if (deUno) {
      correcta = valor(Q(0));
      pasos = ['Todo número distinto de 0 elevado a la 0 vale 1: ' + pot(Bq, '0') + ' = 1.', Lh + ' = ' + negritas('0') + '.'];
      fijas.push(falsa(Q(1), pot(Bq, '1') + ' = ' + bh + ', no 1: el exponente que da 1 es el 0. ' + pot(Bq, '0') + ' = 1.'));
      otras.push(falsa(Bq, 'El logaritmo es el exponente, no la base: ' + pot(Bq, '0') + ' = 1.'));
      otras.push({ val: noExiste, err: 'Sí existe: ' + pot(Bq, '0') + ' = 1. Lo que no existe es el logaritmo de 0.' });
      respaldo.push(falsa(Q(-1), pot(Bq, MIN + '1') + ' = ' + rac(inv(Bq)) + ', no 1. ' + pot(Bq, '0') + ' = 1.'));
    } else {
      correcta = valor(Q(1));
      pasos = ['Toda base elevada a la 1 se queda igual: ' + pot(Bq, '1') + ' = ' + bh + '.', Lh + ' = ' + negritas('1') + '.'];
      fijas.push(falsa(Q(0), 'Ése es ' + lg(Bq, '1') + ': ' + pot(Bq, '0') + ' = 1. Aquí, ' + pot(Bq, '1') + ' = ' + bh + '.'));
      otras.push(falsa(Bq, 'El logaritmo es el exponente, no la base: ' + pot(Bq, '1') + ' = ' + bh + '.'));
      otras.push({ val: noExiste, err: 'Sí existe: ' + pot(Bq, '1') + ' = ' + bh + '.' });
      respaldo.push(falsa(Q(2), pot(Bq, '2') + ' = ' + rac(mul(Bq, Bq)) + ', no ' + bh + '. ' + pot(Bq, '1') + ' = ' + bh + '.'));
    }
    var X = deUno ? Q(1) : Bq;
    return armar(Lh, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Evalúa', ask: 'Calcula', pasos: pasos,
      datos: { tipo: 'evalua', subtipo: 'uno', B: claveQ(Bq), X: claveQ(X), r: deUno ? '0' : '1', correcta: correcta.k, claves: ['lg:' + claveQ(Bq) + ',' + claveQ(X)] }
    });
  }

  // De potencia a logaritmo (haciaLog) y al revés.
  function armaForma(nivel, haciaLog) {
    var B, j, r;
    for (var intento = 0; intento < 200; intento++) {
      B = azar(nivel === 1 ? BASES_ENTERAS : BASES);
      j = rint(FAM[B.p][0], FAM[B.p][1]);
      r = Q(j, B.i);
      if (j === 0 || igual(r, Q(1)) || r.d > 3) continue;
      if (r.d !== 1 && nivel < 3) continue;
      if (nivel === 1 && r.n < 0) continue;
      break;
    }
    var Bq = B.q, X = pq(B.p, j), xh = rac(X), bh = rac(Bq), rh = rac(r);
    var formaLog = lg(Bq, xh) + ' = ' + rh, formaPot = pot(Bq, expo(r)) + ' = ' + xh;
    var fijas = [], otras = [], respaldo = [], correcta, enun, pasos;
    var rEntero = r.d === 1 && r.n >= 2 && Bq.d === 1 && r.n !== Bq.n && Math.pow(r.n, Bq.n) !== X.n;
    // a^e = x, ¿es cierta? Una opción falsa no puede serlo (con base 4, «2⁴ = 16» también es cierta).
    function cierta(a, e, x) { return Math.abs(Math.pow(a, e) - x) < 1e-9 * Math.max(1, x); }
    var xr = real(X), br = real(Bq), rr = real(r);
    if (haciaLog) {
      enun = formaPot;
      correcta = txt('L', formaLog);
      pasos = ['En ' + formaPot + ', la base es ' + bh + ' y el exponente, ' + rh + '.',
        'El logaritmo vale el exponente: ' + negritas(formaLog) + '.'];
      if (rEntero) fijas.push({ val: txt('be', lgSub(Q(r.n), xh) + ' = ' + bh), err: 'Cambiaste la base y el exponente: la base de la potencia, ' + bh + ', es la del logaritmo.' });
      if (r.n > 0 && !cierta(br, xr, rr)) otras.push({ val: txt('ne', lg(Bq, rh) + ' = ' + xh), err: 'Cambiaste el número y el exponente: el logaritmo vale el exponente, ' + rh + '.' });
      if (!cierta(xr, rr, br)) otras.push({ val: txt('bn', lgSub(X, bh) + ' = ' + rh), err: 'Cambiaste la base y el número: la base del logaritmo es la de la potencia, ' + bh + '.' });
      respaldo.push({ val: txt('sg', lg(Bq, xh) + ' = ' + rac(neg(r))), err: 'El signo: el exponente es ' + rh + '.' });
    } else {
      enun = formaLog;
      correcta = txt('P', formaPot);
      pasos = ['El logaritmo es el exponente: ' + lg(Bq, 'x') + ' = y quiere decir ' + pot(Bq, 'y') + ' = x.',
        'Aquí, ' + negritas(formaPot) + '.'];
      if (!cierta(xr, rr, br)) fijas.push({ val: txt('xy', pot(X, expo(r)) + ' = ' + bh), err: 'La base es la que se eleva: ' + lg(Bq, 'x') + ' = y es ' + pot(Bq, 'y') + ' = x, no x<sup>y</sup> = ' + bh + '.' });
      if (rEntero) otras.push({ val: txt('be', pot(Q(r.n), expo(Bq)) + ' = ' + xh), err: 'Cambiaste la base y el exponente: la base es ' + bh + '.' });
      if (X.d === 1 && !cierta(br, xr, rr)) otras.push({ val: txt('ne', pot(Bq, miles(X.n)) + ' = ' + rh), err: 'Cambiaste el número y el exponente: el exponente es lo que vale el logaritmo, ' + rh + '.' });
      respaldo.push({ val: txt('sg', pot(Bq, expo(neg(r))) + ' = ' + xh), err: 'El signo: el exponente es ' + rh + '.' });
      if (!cierta(br, xr, rr)) respaldo.push({ val: txt('ne2', pot(Bq, expo(X)) + ' = ' + rh), err: 'Cambiaste el número y el exponente: el exponente es ' + rh + '.' });
    }
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Evalúa', ask: haciaLog ? 'Escríbelo como logaritmo' : 'Escríbelo como potencia', pasos: pasos,
      datos: { tipo: 'evalua', subtipo: haciaLog ? 'forma-log' : 'forma-exp', B: claveQ(Bq), X: claveQ(X), r: claveQ(r), correcta: correcta.k, claves: ['lg:' + claveQ(Bq) + ',' + claveQ(X)] }
    });
  }

  /* ================= flg-propiedades ================= */
  var PB = [10, 2, 3, 5];
  var MUESTRA = { x: 2.7, y: 3.3, z: 1.7 };   // para comparar expresiones con letras por su valor
  // Un factor { v, e }: «x³», «y», «√z».
  function ft(f) { return f.e.d === 2 ? '√' + f.v : f.v + (f.e.n === 1 ? '' : '<sup>' + f.e.n + '</sup>'); }
  function fa(f) { return f.e.d === 2 ? 'r(' + f.v + ')' : f.v + (f.e.n === 1 ? '' : '^' + f.e.n); }
  // El coeficiente de un término: «», «3 », «½ ».
  function co(e) { return e.d !== 1 ? apilada(String(e.n), String(e.d)) + ' ' : e.n === 1 ? '' : e.n + ' '; }
  // El coeficiente pegado a la letra, para el error de dejarlo adentro: «3x», «½y».
  function coPegado(f) { return (f.e.d !== 1 ? apilada(String(f.e.n), String(f.e.d)) : f.e.n === 1 ? '' : String(f.e.n)) + f.v; }
  function factores(lista) { return lista.map(ft).join(''); }
  function argumento(num, den) {
    var a = factores(num);
    if (den.length) return apilada(a, factores(den));
    return num.length > 1 ? '(' + a + ')' : a;
  }
  // Une términos con su signo: [{ h, s }] → «2 log x + log y − 3 log z».
  function une(t) {
    return t.map(function (x, k) { return (k === 0 ? (x.s < 0 ? MIN + ' ' : '') : x.s < 0 ? ' ' + MIN + ' ' : ' + ') + x.h; }).join('');
  }

  // Desarrollar (junta = false) o juntar en un solo logaritmo (junta = true).
  function armaDesarrolla(nivel, junta) {
    var b = azar(PB), B = Q(b), num, den = [];
    var forma = sorteo(nivel === 1 ? [['prod', 1], ['coc', 1]]
      : nivel === 2 ? [['prod', 1], ['coc', 1], ['tres', 1.4], ['tres2', 0.6]]
      : [['tres', 1], ['tres2', 0.5], ['raiz', 1.2], ['raizc', 0.8], ['coc', 0.5]]);
    function F(v, e) { return { v: v, e: e }; }
    function E(a, c) { return Q(rint(a, c)); }
    for (var intento = 0; intento < 50; intento++) {
      den = [];
      if (forma === 'prod') num = [F('x', E(1, 4)), F('y', E(1, 3))];
      else if (forma === 'coc') { num = [F('x', E(1, 3))]; den = [F('y', E(1, 3))]; }
      else if (forma === 'tres') { num = [F('x', E(1, 3)), F('y', E(1, 2))]; den = [F('z', E(1, 3))]; }
      else if (forma === 'tres2') { num = [F('x', E(1, 3))]; den = [F('y', E(1, 2)), F('z', E(1, 3))]; }
      else if (forma === 'raiz') num = [F('x', E(1, 3)), F('y', Q(1, 2))];
      else { num = [F('x', Q(1, 2))]; den = [F('y', E(1, 3))]; }
      var conExp = num.concat(den).some(function (f) { return f.e.d === 1 && f.e.n >= 2; });
      if ((forma === 'prod' || forma === 'tres' || forma === 'tres2') && !conExp) continue;
      break;
    }
    var T = num.map(function (f) { return { f: f, s: 1 }; }).concat(den.map(function (f) { return { f: f, s: -1 }; }));
    function lv(v) { return logb(b, MUESTRA[v]); }
    function valorDe(fn) { var s = 0; T.forEach(function (t) { s += t.s * fn(t); }); return s; }
    var vCorrecta = valorDe(function (t) { return real(t.f.e) * lv(t.f.v); });
    var expH = une(T.map(function (t) { return { h: co(t.f.e) + lg(B, t.f.v), s: t.s }; }));
    var argH = argumento(num, den), logArg = lg(B, argH);
    var todosUno = T.every(function (t) { return t.f.e.n === 1 && t.f.e.d === 1; });
    var conPot = T.filter(function (t) { return t.f.e.d === 1 && t.f.e.n >= 2; });
    var tf = conPot[0];
    var hayDen = den.length > 0;
    var variantes = [];
    function V(k, h, v, err) { variantes.push({ k: k, val: { k: 's:' + k, h: h, v: v }, err: err }); }
    var queda = ' Queda ' + (junta ? logArg : expH) + '.';

    if (!junta) {
      if (hayDen) V('signo', une(T.map(function (t) { return { h: co(t.f.e) + lg(B, t.f.v), s: 1 }; })),
        T.reduce(function (s, t) { return s + real(t.f.e) * lv(t.f.v); }, 0), 'Lo de abajo se resta: el logaritmo de un cociente es la resta.' + queda);
      if (tf) {
        V('potencia', une(T.map(function (t) { return { h: t.f.e.d === 1 && t.f.e.n >= 2 ? '(' + lg(B, t.f.v) + ')<sup>' + t.f.e.n + '</sup>' : co(t.f.e) + lg(B, t.f.v), s: t.s }; })),
          valorDe(function (t) { return t.f.e.d === 1 && t.f.e.n >= 2 ? Math.pow(lv(t.f.v), t.f.e.n) : real(t.f.e) * lv(t.f.v); }),
          'El exponente baja multiplicando: ' + lg(B, ft(tf.f)) + ' = ' + co(tf.f.e) + lg(B, tf.f.v) + ', no (' + lg(B, tf.f.v) + ')<sup>' + tf.f.e.n + '</sup>.' + queda);
        V('adentro', une(T.map(function (t) { return { h: t.f.e.d === 1 && t.f.e.n >= 2 ? lg(B, t.f.e.n + t.f.v) : co(t.f.e) + lg(B, t.f.v), s: t.s }; })),
          valorDe(function (t) { return t.f.e.d === 1 && t.f.e.n >= 2 ? logb(b, t.f.e.n * MUESTRA[t.f.v]) : real(t.f.e) * lv(t.f.v); }),
          'El exponente no se queda adentro multiplicando: ' + lg(B, ft(tf.f)) + ' = ' + co(tf.f.e) + lg(B, tf.f.v) + '.' + queda);
      }
      if (!todosUno) V('sinexp', une(T.map(function (t) { return { h: lg(B, t.f.v), s: t.s }; })), valorDe(function (t) { return lv(t.f.v); }),
        'Faltan los exponentes: cada uno baja multiplicando a su logaritmo.' + queda);
      if (num.length === 2 && !hayDen) {
        V('producto', co(num[0].e) + lg(B, num[0].v) + ' · ' + co(num[1].e) + lg(B, num[1].v),
          real(num[0].e) * lv(num[0].v) * real(num[1].e) * lv(num[1].v), 'El logaritmo de un producto es la suma de los logaritmos, no su producto.' + queda);
        var e0 = num[0].e;
        if (e0.d === 1 && e0.n >= 2 && !igual(e0, num[1].e)) {
          V('todo', e0.n + ' (' + lg(B, num[0].v) + ' + ' + lg(B, num[1].v) + ')', e0.n * (lv(num[0].v) + lv(num[1].v)),
            'El ' + e0.n + ' sólo es exponente de ' + num[0].v + ': no multiplica a ' + lg(B, num[1].v) + '.' + queda);
        }
      }
      if (num.length === 1 && den.length === 1) {
        V('cociente', apilada(co(num[0].e) + lg(B, num[0].v), co(den[0].e) + lg(B, den[0].v)),
          real(num[0].e) * lv(num[0].v) / (real(den[0].e) * lv(den[0].v)), 'El logaritmo de un cociente es la resta de los logaritmos, no su cociente.' + queda);
      }
      if (hayDen && todosUno) V('orden', une(T.map(function (t) { return { h: lg(B, t.f.v), s: -t.s }; })), -vCorrecta, 'Lo de arriba va con +; lo de abajo se resta.' + queda);
      T.forEach(function (t) {
        if (t.f.e.d === 2) V('raiz2', une(T.map(function (u) { return { h: u === t ? '2 ' + lg(B, u.f.v) : co(u.f.e) + lg(B, u.f.v), s: u.s }; })),
          valorDe(function (u) { return (u === t ? 2 : real(u.f.e)) * lv(u.f.v); }), 'La raíz cuadrada es la potencia ½: √' + t.f.v + ' = ' + t.f.v + '<sup>1/2</sup>, no ' + t.f.v + '<sup>2</sup>.' + queda);
      });
    } else {
      var sumaIn = une(T.map(function (t) { return { h: coPegado(t.f), s: t.s }; }));
      var vSumaIn = T.reduce(function (s, t) { return s + t.s * real(t.f.e) * MUESTRA[t.f.v]; }, 0);
      V('sumaadentro', lg(B, '(' + sumaIn + ')'), vSumaIn > 0 ? logb(b, vSumaIn) : NaN,
        (hayDen ? 'La suma de logaritmos es el del producto y la resta, el del cociente' : 'La suma de logaritmos es el logaritmo del producto, no de la suma') +
        (todosUno ? '.' : '; cada coeficiente sube como exponente.') + queda);
      var sumaPot = une(T.map(function (t) { return { h: ft(t.f), s: t.s }; }));
      var vSumaPot = T.reduce(function (s, t) { return s + t.s * Math.pow(MUESTRA[t.f.v], real(t.f.e)); }, 0);
      V('sumapot', lg(B, '(' + sumaPot + ')'), vSumaPot > 0 ? logb(b, vSumaPot) : NaN,
        'Los exponentes van bien, pero ' + (hayDen ? 'la suma se vuelve producto y la resta, cociente.' : 'la suma de logaritmos es el logaritmo del producto.') + queda);
      if (!todosUno) {
        var pegN = num.map(coPegado).join(' · '), pegD = den.map(coPegado).join(' · ');
        var vPeg = T.reduce(function (s, t) { return s + t.s * logb(b, real(t.f.e) * MUESTRA[t.f.v]); }, 0);
        var tc = T.filter(function (t) { return !(t.f.e.n === 1 && t.f.e.d === 1); })[0];
        V('coefadentro', lg(B, hayDen ? apilada(pegN, pegD) : '(' + pegN + ')'), vPeg,
          'El coeficiente sube como exponente, no se queda multiplicando: ' + co(tc.f.e) + lg(B, tc.f.v) + ' = ' + lg(B, ft(tc.f)) + '.' + queda);
      }
      var e1 = num[0].e;
      if (T.length >= 2 && e1.d === 1 && e1.n >= 2 && !T.every(function (t) { return igual(t.f.e, e1); })) {
        var plano = argumento(num.map(function (f) { return F(f.v, Q(1)); }), den.map(function (f) { return F(f.v, Q(1)); }));
        V('fuera', e1.n + ' ' + lg(B, plano), e1.n * T.reduce(function (s, t) { return s + t.s * lv(t.f.v); }, 0),
          'El ' + e1.n + ' sólo es exponente de ' + num[0].v + '.' + queda);
      }
      if (hayDen) {
        V('coclogs', apilada(lg(B, num.length > 1 ? '(' + factores(num) + ')' : factores(num)), lg(B, den.length > 1 ? '(' + factores(den) + ')' : factores(den))),
          num.reduce(function (s, f) { return s + real(f.e) * lv(f.v); }, 0) / den.reduce(function (s, f) { return s + real(f.e) * lv(f.v); }, 0),
          'La resta de logaritmos es el logaritmo del cociente, no un cociente de logaritmos.' + queda);
        if (todosUno) V('orden', lg(B, apilada(factores(den), factores(num))), -vCorrecta, 'Lo que se resta va abajo.' + queda);
      }
    }
    var pasos = junta
      ? ['Cada coeficiente sube como exponente; ' + (hayDen ? 'la suma se vuelve producto y la resta, cociente.' : 'la suma se vuelve producto.'),
        expH + ' = ' + negritas(logArg) + '.']
      : [(hayDen ? 'El producto se vuelve suma, el cociente resta' : 'El producto se vuelve suma') +
          (T.some(function (t) { return t.f.e.d === 2; }) ? ', la raíz es la potencia ½' : '') + ' y cada exponente baja multiplicando.',
        logArg + ' = ' + negritas(expH) + '.'];
    var clave = 'pr:' + b + ',' + num.map(fa).join('*') + (hayDen ? '/' + den.map(fa).join('*') : '');
    var correcta = junta ? txt('j', logArg, vCorrecta) : txt('d', expH, vCorrecta);
    return armar(junta ? expH : logArg, correcta, { otras: variantes }, {
      tema: 'Propiedades', ask: junta ? 'Escríbelo como un solo logaritmo' : 'Desarrolla', pasos: pasos,
      datos: { tipo: 'propiedades', subtipo: junta ? 'junta' : 'desarrolla', b: b, num: num.map(fa), den: den.map(fa), correcta: correcta.k, claves: [clave] }
    });
  }

  // Producto, cociente o potencia de potencias de la base: log₂ (16 · 64), log₃ (729/9), log₅ 25⁴.
  var PP = { 2: 9, 3: 6, 5: 4, 10: 5 };
  function armaPotencias(nivel) {
    var b = azar(PB), B = Q(b), op = sorteo([['prod', 2], ['coc', 1.5], ['pot', 1.5]]);
    var m, n, k, enun, correcta, pasos, fijas = [], otras = [], respaldo = [], clave;
    if (op === 'prod') {
      m = rint(1, PP[b]); n = rint(1, PP[b]);
      if (nivel === 1) { m = Math.min(m, 6); n = Math.min(n, 6); }
      var Mh = miles(Math.pow(b, m)), Nh = miles(Math.pow(b, n));
      enun = lg(B, '(' + Mh + ' · ' + Nh + ')');
      correcta = valor(Q(m + n));
      pasos = ['El logaritmo de un producto es la suma: ' + lg(B, Mh) + ' + ' + lg(B, Nh) + '.', m + ' + ' + n + ' = ' + negritas(String(m + n)) + '.'];
      var t1 = ' ' + lg(B, Mh) + ' + ' + lg(B, Nh) + ' = ' + m + ' + ' + n + ' = ' + (m + n) + '.';
      fijas.push(falsa(Q(m * n), 'Multiplicaste los logaritmos: el de un producto es la suma.' + t1));
      fijas.push(falsa(Q(Math.pow(b, m + n)), 'Ése es el producto: falta su logaritmo.' + t1, 1e7));
      var sm = Math.pow(b, m) + Math.pow(b, n);
      otras.push({ val: txt('sumaadentro', lg(B, miles(sm)), logb(b, sm)), err: 'Sumaste adentro: el logaritmo de un producto es la suma de los logaritmos.' + t1 });
      otras.push(falsa(Q(m + n + 1), 'Cuenta otra vez los factores.' + t1));
      respaldo.push(falsa(Q(m + n - 1), 'Cuenta otra vez los factores.' + t1));
      clave = 'pr:' + b + ',' + Math.pow(b, m) + '*' + Math.pow(b, n);
    } else if (op === 'coc') {
      n = rint(1, PP[b] - 1); m = rint(n + 1, PP[b]);
      var Mc = miles(Math.pow(b, m)), Nc = miles(Math.pow(b, n));
      enun = lg(B, apilada(Mc, Nc));
      correcta = valor(Q(m - n));
      pasos = ['El logaritmo de un cociente es la resta: ' + lg(B, Mc) + ' ' + MIN + ' ' + lg(B, Nc) + '.', m + ' ' + MIN + ' ' + n + ' = ' + negritas(String(m - n)) + '.'];
      var t2 = ' ' + lg(B, Mc) + ' ' + MIN + ' ' + lg(B, Nc) + ' = ' + m + ' ' + MIN + ' ' + n + ' = ' + (m - n) + '.';
      fijas.push(falsa(Q(m, n), 'Dividiste los logaritmos: el de un cociente es la resta.' + t2));
      otras.push(falsa(Q(Math.pow(b, m - n)), 'Ése es el cociente: falta su logaritmo.' + t2, 1e7));
      otras.push(falsa(Q(m + n), 'Sumaste: el logaritmo de un cociente es la resta.' + t2));
      otras.push(falsa(Q(m - n + 1), 'Cuenta otra vez los factores.' + t2));
      respaldo.push(falsa(Q(m - n - 1), 'Cuenta otra vez los factores.' + t2));
      respaldo.push(falsa(Q(m - n + 2), 'Cuenta otra vez los factores.' + t2));
      clave = 'pr:' + b + ',' + Math.pow(b, m) + '/' + Math.pow(b, n);
    } else {
      m = rint(2, b === 10 ? 3 : b === 2 ? 5 : b === 3 ? 4 : 3);
      k = rint(2, nivel === 1 ? 4 : 5);
      var Mp = miles(Math.pow(b, m));
      enun = lg(B, pot(Q(Math.pow(b, m)), String(k)));
      correcta = valor(Q(k * m));
      pasos = ['El exponente baja multiplicando: ' + k + ' ' + lg(B, Mp) + '.', k + ' · ' + m + ' = ' + negritas(String(k * m)) + '.'];
      var t3 = ' ' + enun + ' = ' + k + ' ' + lg(B, Mp) + ' = ' + k + ' · ' + m + ' = ' + (k * m) + '.';
      fijas.push(falsa(Q(Math.pow(m, k)), 'Elevaste el logaritmo: (' + lg(B, Mp) + ')<sup>' + k + '</sup> no es ' + enun + '.' + t3));
      otras.push(falsa(Q(m + k), 'Sumaste: el exponente multiplica al logaritmo.' + t3));
      otras.push(falsa(Q(k), 'Falta multiplicar por ' + lg(B, Mp) + ' = ' + m + '.' + t3));
      otras.push(falsa(Q(k * m + 1), 'Revisa la multiplicación.' + t3));
      respaldo.push(falsa(Q(k * m - 1), 'Revisa la multiplicación.' + t3));
      clave = 'pr:' + b + ',' + Math.pow(b, m) + '^' + k;
    }
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Propiedades', ask: 'Calcula con las propiedades', pasos: pasos,
      datos: { tipo: 'propiedades', subtipo: 'potencias', op: op, b: b, m: m, n: n, k: k, correcta: correcta.k, claves: [clave] }
    });
  }

  // Sin calculadora: log 4 + log 25, log₂ 24 − log₂ 3, 2 log 5 + log 4. Cada logaritmo suelto no es exacto; junto, sí.
  var SINCALC = (function () {
    var lista = [], k, m, P;
    // Sumas en base 10: M · N = 10ᵏ.
    for (k = 1; k <= 4; k++) {
      P = Math.pow(10, k);
      for (m = 2; m * m < P; m++) {
        if (P % m) continue;
        var n2 = P / m;
        if (!esPotencia(m, 10) && !esPotencia(n2, 10) && n2 <= 1000) lista.push({ b: 10, op: '+', c1: 1, M: m, c2: 1, N: n2, k: k, nivel: 2 });
      }
    }
    // Restas: M ÷ N = bᵏ.
    [2, 3, 5, 10].forEach(function (b) {
      for (var N = 2; N <= 15; N++) {
        if (esPotencia(N, b)) continue;
        for (var kk = 1; kk <= 6; kk++) {
          var Mv = N * Math.pow(b, kk);
          if (Mv > (b === 10 ? 1000 : 300)) break;
          lista.push({ b: b, op: '−', c1: 1, M: Mv, c2: 1, N: N, k: kk, nivel: 2 });
        }
      }
    });
    // Con coeficientes (nivel 3): M^c1 · N^c2 = bᵏ o M^c1 ÷ N^c2 = bᵏ.
    [10, 2, 3, 5].forEach(function (b) {
      for (var M1 = 2; M1 <= 40; M1++) for (var N1 = 2; N1 <= 40; N1++) {
        if (M1 === N1 || esPotencia(M1, b) || esPotencia(N1, b)) continue;
        for (var c1 = 1; c1 <= 3; c1++) for (var c2 = 1; c2 <= 3; c2++) {
          if (c1 === 1 && c2 === 1) continue;
          var A = Math.pow(M1, c1), C = Math.pow(N1, c2);
          if (A > 10000 || C > 10000) continue;
          for (var k3 = 1; k3 <= 4; k3++) {
            var Pk = Math.pow(b, k3);
            if (A * C === Pk) lista.push({ b: b, op: '+', c1: c1, M: M1, c2: c2, N: N1, k: k3, nivel: 3 });
            if (A === Pk * C) lista.push({ b: b, op: '−', c1: c1, M: M1, c2: c2, N: N1, k: k3, nivel: 3 });
          }
        }
      }
    });
    return lista;
  })();

  function armaSinCalc(nivel) {
    var opciones = SINCALC.filter(function (s) { return s.nivel <= nivel; });
    var s = azar(opciones), b = s.b, B = Q(b), P = Math.pow(b, s.k);
    var term = function (c, x) { return (c === 1 ? '' : c + ' ') + lg(B, miles(x)); };
    var enun = term(s.c1, s.M) + (s.op === '+' ? ' + ' : ' ' + MIN + ' ') + term(s.c2, s.N);
    var Ap = s.c1 === 1 ? miles(s.M) : pot(Q(s.M), String(s.c1)), Cp = s.c2 === 1 ? miles(s.N) : pot(Q(s.N), String(s.c2));
    var junto = lg(B, s.op === '+' ? '(' + Ap + ' · ' + Cp + ')' : apilada(Ap, Cp));
    var Ph = miles(P);
    var correcta = valor(Q(s.k));
    var frase = (s.c1 > 1 || s.c2 > 1 ? 'Los coeficientes suben como exponentes y ' : '') + (s.op === '+' ? 'la suma se vuelve producto: ' : 'la resta se vuelve cociente: ');
    var pasos = [frase.charAt(0).toUpperCase() + frase.slice(1) + enun + ' = ' + junto + ' = ' + lg(B, Ph) + '.', lg(B, Ph) + ' = ' + negritas(String(s.k)) + ', porque ' + pot(B, String(s.k)) + ' = ' + Ph + '.'];
    var t = ' ' + enun + ' = ' + lg(B, Ph) + ' = ' + s.k + '.';
    var fijas = [], otras = [], respaldo = [];
    fijas.push(falsa(Q(P), 'Ése es ' + (s.op === '+' ? 'el producto' : 'el cociente') + ': falta su logaritmo.' + t, 1e7));
    var adentro = s.op === '+' ? s.c1 * s.M + s.c2 * s.N : s.c1 * s.M - s.c2 * s.N;
    if (adentro > 0 && !esPotencia(adentro, b)) {
      fijas.push({ val: txt('adentro', lg(B, miles(adentro)), logb(b, adentro)),
        err: (s.op === '+' ? 'Sumaste adentro: la suma de logaritmos es el logaritmo del producto' : 'Restaste adentro: la resta de logaritmos es el logaritmo del cociente') +
          (s.c1 > 1 || s.c2 > 1 ? ', y el coeficiente sube como exponente.' : '.') + t });
    }
    if (s.c1 > 1 || s.c2 > 1) {
      var sinCoef = s.op === '+' ? s.M * s.N : s.M / s.N;
      if (sinCoef === Math.floor(sinCoef) && !esPotencia(sinCoef, b)) {
        otras.push({ val: txt('sincoef', lg(B, miles(sinCoef)), logb(b, sinCoef)), err: 'Olvidaste los coeficientes: cada uno sube como exponente.' + t });
      }
    }
    otras.push(falsa(Q(s.k + 1), 'Cuenta otra vez: ' + pot(B, String(s.k)) + ' = ' + Ph + '.' + t));
    otras.push(falsa(Q(s.k - 1), 'Cuenta otra vez: ' + pot(B, String(s.k)) + ' = ' + Ph + '.' + t));
    respaldo.push(falsa(Q(s.k + 2), 'Cuenta otra vez: ' + pot(B, String(s.k)) + ' = ' + Ph + '.' + t));
    var clave = 'pr:' + b + ',' + (s.c1 > 1 ? s.c1 + '*' : '') + s.M + (s.op === '+' ? '+' : '-') + (s.c2 > 1 ? s.c2 + '*' : '') + s.N;
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Propiedades', ask: 'Calcula sin calculadora', pasos: pasos,
      datos: { tipo: 'propiedades', subtipo: 'sincalc', b: b, op: s.op === '+' ? '+' : '-', c1: s.c1, M: s.M, c2: s.c2, N: s.N, k: s.k, correcta: correcta.k, claves: [clave] }
    });
  }

  // El cambio de base: log₈ 16 = log₂ 16 entre log₂ 8, y al revés, log 32 entre log 2 = log₂ 32.
  function armaCambio(nivel) {
    var alReves = coin(0.45), B, j, r, intento;
    var fijas = [], otras = [], respaldo = [], enun, pasos, X, A;
    for (intento = 0; intento < 200; intento++) {
      if (alReves) {
        var p = azar([2, 3, 5]), i = rint(1, p === 2 ? 4 : 2);
        j = rint(1, p === 2 ? 9 : p === 3 ? 6 : 4);
        if (j === i) continue;
        B = { p: p, i: i, q: Q(Math.pow(p, i)) };
      } else {
        B = azar(BASES.filter(function (b) { return Math.abs(b.i) >= 2; }));
        j = rint(1, FAM[B.p][1]);
      }
      r = Q(j, B.i);
      if (j === B.i || (nivel === 2 && r.d > 3)) continue;
      break;
    }
    X = pq(B.p, j); A = B.q;
    var xh = miles(X.n), ah = miles(A.n), pp = Q(B.p);
    var t;
    if (alReves) {
      enun = apilada('log ' + xh, 'log ' + ah);
      pasos = ['Es el cambio de base al revés: ' + enun + ' = ' + lg(A, xh) + '.', pot(A, expo(r)) + ' = ' + xh + ', así que vale ' + negritas(rac(r)) + '.'];
      t = ' ' + enun + ' = ' + lg(A, xh) + ' = ' + rac(r) + '.';
      if (X.n % A.n === 0) {
        var cociente = X.n / A.n;
        fijas.push({ val: txt('dividioadentro', 'log ' + miles(cociente), logb(10, cociente)), err: 'Dividiste adentro: un cociente de logaritmos no es el logaritmo del cociente.' + t });
        otras.push(falsa(Q(cociente), 'Dividiste los números; el cambio de base divide los logaritmos.' + t));
      }
      otras.push(falsa(inv(r), 'Volteaste: arriba va el logaritmo de ' + xh + '.' + t));
      otras.push(falsa(Q(j - B.i), 'Restaste; aquí se dividen los logaritmos.' + t));
      respaldo.push(falsa(Q(j), 'Ése es ' + lg(pp, xh) + '; la base es ' + ah + '.' + t));
      respaldo.push(falsa(suma(r, Q(1)), t.slice(1)));
    } else {
      enun = lg(A, xh);
      var arriba = lg(pp, xh), abajo = lg(pp, ah);
      pasos = ['Cambia a base ' + B.p + ': ' + enun + ' = ' + apilada(arriba, abajo) + '.', apilada(String(j), String(B.i)) + ' = ' + negritas(rac(r)) + '.'];
      t = ' ' + enun + ' = ' + apilada(arriba, abajo) + ' = ' + rac(r) + '.';
      if (X.n % A.n === 0) fijas.push(falsa(Q(X.n / A.n), 'Dividiste los números; el cambio de base divide los logaritmos.' + t));
      otras.push(falsa(inv(r), 'Volteaste: arriba va ' + arriba + '.' + t));
      otras.push(falsa(Q(j), 'Ése es ' + arriba + ': falta dividir entre ' + abajo + ' = ' + B.i + '.' + t));
      otras.push(falsa(Q(j - B.i), 'Restaste los logaritmos; se dividen.' + t));
      respaldo.push(falsa(Q(j * B.i), 'Multiplicaste los logaritmos; se dividen.' + t));
      respaldo.push(falsa(suma(r, Q(1)), t.slice(1)));
    }
    return armar(enun, valor(r), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Propiedades', ask: alReves ? 'Calcula' : 'Calcula con el cambio de base', pasos: pasos,
      datos: { tipo: 'propiedades', subtipo: alReves ? 'cambio-reves' : 'cambio', B: claveQ(A), X: claveQ(X), r: claveQ(r), correcta: 'q:' + claveQ(r), claves: ['lg:' + claveQ(A) + ',' + claveQ(X)] }
    });
  }

  function armaPropiedades(nivel) {
    var tipo = sorteo(nivel === 1 ? [['potencias', 3], ['desarrolla', 2], ['junta', 2]]
      : nivel === 2 ? [['potencias', 2], ['desarrolla', 2], ['junta', 2], ['sincalc', 2.5], ['cambio', 1]]
      : [['potencias', 1], ['desarrolla', 2], ['junta', 2], ['sincalc', 3], ['cambio', 2]]);
    if (tipo === 'potencias') return armaPotencias(nivel);
    if (tipo === 'desarrolla') return armaDesarrolla(nivel, false);
    if (tipo === 'junta') return armaDesarrolla(nivel, true);
    if (tipo === 'sincalc') return armaSinCalc(nivel);
    return armaCambio(nivel);
  }

  /* ================= flg-ecuaciones ================= */
  // logₐ x = n → x = aⁿ.
  function ecSimple(nivel) {
    var Bo, n, X, j;
    for (var intento = 0; intento < 200; intento++) {
      Bo = azar(nivel === 1 ? BASES_ENTERAS.filter(function (b) { return b.q.n <= 10; }) : BASES);
      n = rint(nivel === 1 ? -2 : -3, 5);
      if (n === 0 && nivel === 1) continue;
      j = Bo.i * n;
      if (j < FAM[Bo.p][0] || j > FAM[Bo.p][1]) continue;
      X = pq(Bo.p, j);
      break;
    }
    var B = Bo.q, nh = num(n), enun = lg(B, 'x') + ' = ' + nh;
    var pn = pot(B, expo(Q(n)));
    var cuenta = 'x = ' + pn + ' = ' + rac(X);
    var pasos = ['Cambia de forma: x = ' + pn + '.', 'x = ' + pn + ' = ' + negritas(rac(X)) + '. Comprueba: ' + lg(B, rac(X)) + ' = ' + nh + ', sí.'];
    var fijas = [], otras = [], respaldo = [];
    if (B.d === 1) fijas.push(falsaX(Q(B.n * n), 'Multiplicaste la base por el exponente. ' + cuenta + '.'));
    if (B.d === 1 && n >= 2 && Math.pow(n, B.n) <= 1e6) otras.push(falsaX(Q(Math.pow(n, B.n)), 'Cambiaste la base y el exponente: ése es ' + pot(Q(n), String(B.n)) + '. ' + cuenta + '.'));
    if (n < 0) {
      fijas.push(falsaX(neg(inv(X)), 'El exponente negativo no hace negativo a x: manda la potencia abajo. ' + cuenta + '.'));
      otras.push(falsaX(inv(X), 'Falta el signo del exponente. ' + cuenta + '.'));
    }
    otras.push(falsaX(div(X, B), 'Te faltó un factor. ' + cuenta + '.'));
    otras.push(falsaX(mul(X, B), 'Te sobró un factor. ' + cuenta + '.'));
    respaldo.push(falsaX(Q(n), 'El ' + nh + ' es el exponente; x es la potencia. ' + cuenta + '.'));
    return armar(enun, valorX(X), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Ecuaciones', ask: 'Resuelve', pasos: pasos,
      datos: { tipo: 'ecuaciones', subtipo: 'simple', B: claveQ(B), n: n, x: claveQ(X), correcta: 'q:' + claveQ(X),
        claves: ['ec:' + lgA(B) + '(x)=' + n, 'lg:' + claveQ(B) + ',' + claveQ(X)] }
    });
  }

  // logₐ (kx + c) = n → kx + c = aⁿ.
  function ecLineal(nivel) {
    var b, n, P, k, c, xq;
    for (var intento = 0; intento < 300; intento++) {
      b = azar([2, 3, 4, 5, 10]);
      n = rint(nivel === 1 ? 1 : 0, b === 10 ? 3 : b === 2 ? 6 : b === 3 ? 5 : 3);
      if (n === 0 && coin(0.7)) continue;
      P = Math.pow(b, n);
      if (P > 1000) continue;
      k = nivel === 1 ? 1 : coin(0.6) ? rint(2, 5) : 1;
      c = rint(1, 12) * (coin() ? 1 : -1);
      xq = Q(P - c, k);
      if (xq.n === 0) continue;
      if (xq.d !== 1 && (nivel < 3 || xq.d > 5)) continue;
      break;
    }
    var B = Q(b), arg = lineal(k, c), enun = lg(B, '(' + arg + ')') + ' = ' + n, Pn = pot(B, String(n));
    var cuenta = arg + ' = ' + Pn + ' = ' + miles(P) + ', así que x = ' + rac(xq);
    var despeje = k === 1 ? 'x = ' + miles(P) + (c > 0 ? ' ' + MIN + ' ' : ' + ') + Math.abs(c) + ' = ' + negritas(rac(xq))
      : k + 'x = ' + num(P - c) + ', así que x = ' + negritas(rac(xq));
    var pasos = ['Cambia de forma: ' + arg + ' = ' + Pn + ' = ' + miles(P) + '.', despeje + '.',
      'Comprueba: ' + arg + ' vale ' + miles(P) + ', que es positivo: sí.'];
    var fijas = [], otras = [], respaldo = [];
    fijas.push(falsaX(Q(P + c, k), 'Pasaste el ' + Math.abs(c) + ' con el mismo signo. ' + cuenta + '.'));
    if (b * n !== P) otras.push(falsaX(Q(b * n - c, k), Pn + ' no es ' + b + ' · ' + n + '. ' + cuenta + '.'));
    otras.push(falsaX(Q(n - c, k), 'Olvidaste quitar el logaritmo: ' + arg + ' = ' + Pn + ', no ' + n + '. ' + cuenta + '.'));
    if (k > 1) otras.push(falsaX(suma(Q(P, k), Q(-c)), 'Primero se pasa el ' + Math.abs(c) + ' y luego se divide entre ' + k + '. ' + cuenta + '.'));
    respaldo.push(falsaX(suma(xq, Q(1)), cuenta + '.'));
    respaldo.push(falsaX(suma(xq, Q(-1)), cuenta + '.'));
    return armar(enun, valorX(xq), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Ecuaciones', ask: 'Resuelve', pasos: pasos,
      datos: { tipo: 'ecuaciones', subtipo: 'lineal', b: b, n: n, k: k, c: c, x: claveQ(xq), correcta: 'q:' + claveQ(xq),
        claves: ['ec:' + lgA(B) + '(' + linealA(k, c) + ')=' + n] }
    });
  }

  // log_x N = n: la base es la incógnita, y es positiva.
  function ecBase(nivel) {
    var forma = nivel === 3 ? sorteo([['pos', 2], ['neg', 1], ['mitad', 1]]) : 'pos';
    var r, n, N, sol, intento;
    for (intento = 0; intento < 200; intento++) {
      if (forma === 'mitad') { N = Q(rint(2, 30)); n = Q(1, 2); sol = mul(N, N); break; }
      r = rint(2, 10);
      n = forma === 'neg' ? Q(-rint(1, 2)) : Q(rint(2, 3));
      var e = Math.abs(n.n);
      if (Math.pow(r, e) > 1000) continue;
      N = forma === 'neg' ? Q(1, Math.pow(r, e)) : Q(Math.pow(r, e));
      sol = Q(r);
      break;
    }
    var enun = 'log<sub>x</sub> ' + rac(N) + ' = ' + rac(n);
    var forma2 = 'x<sup>' + expo(n) + '</sup> = ' + rac(N);
    var fijas = [], otras = [], respaldo = [], pasos;
    var par = n.d === 1 && n.n % 2 === 0;
    var t = ' ' + forma2 + ', así que x = ' + rac(sol) + '.';
    if (forma === 'mitad') {
      pasos = ['Cambia de forma: ' + forma2 + ', o sea √x = ' + rac(N) + '.', 'Eleva al cuadrado: x = ' + pot(N, '2') + ' = ' + negritas(rac(sol)) + '.'];
      fijas.push({ val: txt('raiz', 'x = √' + miles(N.n), Math.sqrt(N.n)), err: 'El exponente ½ es una raíz: se deshace elevando al cuadrado.' + t });
      otras.push(falsaX(Q(2 * N.n), 'Multiplicaste por 2: el exponente ½ se deshace elevando al cuadrado.' + t));
      otras.push(falsaX(N, 'Falta deshacer el exponente ½.' + t));
      respaldo.push(falsaX(Q(N.n, 2), 'El exponente ½ no es dividir entre 2.' + t));
    } else {
      pasos = ['Cambia de forma: ' + forma2 + '.', 'x = ' + negritas(rac(sol)) + ', porque ' + pot(sol, expo(n)) + ' = ' + rac(N) + '.' +
        (par ? ' La base es positiva: x = ' + MIN + rac(sol) + ' no sirve.' : '')];
      if (par) {
        fijas.push({ val: txt('dos', 'x = ' + rac(sol) + ' o x = ' + MIN + rac(sol), null), err: 'La base de un logaritmo es positiva: x = ' + MIN + rac(sol) + ' se descarta.' + t });
        otras.push(falsaX(neg(sol), 'La base de un logaritmo es positiva.' + t));
      }
      if (forma === 'pos') {
        if (n.n === 2) otras.push(falsaX(mul(N, N), 'Elevaste al cuadrado; x<sup>2</sup> = ' + rac(N) + ' se deshace con la raíz.' + t));
        otras.push(falsaX(div(N, n), 'Dividiste ' + rac(N) + ' entre ' + rac(n) + '; x es la base: ' + forma2 + '.' + t));
        var rc = Math.round(Math.sqrt(N.n));
        if (n.n === 3) fijas.push(rc * rc === N.n ? falsaX(Q(rc), 'Sacaste raíz cuadrada; el exponente es 3: es raíz cúbica.' + t)
          : { val: txt('raiz2', 'x = √' + miles(N.n), Math.sqrt(N.n)), err: 'Sacaste raíz cuadrada; el exponente es 3: es raíz cúbica.' + t });
      } else {
        fijas.push(falsaX(inv(sol), 'El signo: ' + forma2 + ' quiere decir ' + 'x<sup>' + Math.abs(n.n) + '</sup> = ' + rac(inv(N)) + '.' + t));
        otras.push(falsaX(inv(N), 'Falta la raíz: x<sup>' + Math.abs(n.n) + '</sup> = ' + rac(inv(N)) + '.' + t));
      }
      respaldo.push(falsaX(n, 'Ése es el exponente; x es la base.' + t));
      respaldo.push(falsaX(suma(sol, Q(1)), t.slice(1)));
    }
    return armar(enun, valorX(sol), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Ecuaciones', ask: 'Resuelve', pasos: pasos,
      datos: { tipo: 'ecuaciones', subtipo: 'base', forma: forma, N: claveQ(N), n: claveQ(n), x: claveQ(sol), correcta: 'q:' + claveQ(sol),
        claves: ['ec:logx(' + claveQ(N) + ')=' + claveQ(n), 'lg:' + claveQ(sol) + ',' + claveQ(N)] }
    });
  }

  // aˣ = N con bases que no se pueden igualar: x = logₐ N, y se deja así. También a^(x + c), C · aˣ y a^(kx).
  function ecExp(nivel) {
    var forma = nivel === 1 ? 'x' : nivel === 2 ? sorteo([['x', 1], ['c', 1.2]]) : sorteo([['x', 0.5], ['c', 1], ['coef', 1.2], ['k', 1]]);
    var b = azar([2, 3, 5, 10]), B = Q(b), N, c = 0, C = 1, k = 1, m;
    do { N = rint(2, b === 10 ? 99 : 40); } while (esPotencia(N, b));
    if (forma === 'c') c = rint(1, 5) * (coin() ? 1 : -1);
    if (forma === 'coef') { C = rint(2, 9); do { m = rint(2, 20); } while (esPotencia(m, b) || C * m > 200); N = C * m; }
    if (forma === 'k') k = rint(2, 4);
    var Lh = lg(B, miles(N)), corrH, v, enun, pasos, fijas = [], otras = [], respaldo = [];
    function X(h, vv, k2) { return { k: 's:' + k2, h: 'x = ' + h, v: vv }; }
    var vN = logb(b, N);
    if (forma === 'x') {
      enun = pot(B, 'x') + ' = ' + miles(N);
      corrH = Lh; v = vN;
      pasos = [miles(N) + ' no es potencia de ' + b + ': no se pueden igualar las bases.', 'Cambia de forma: ' + negritas('x = ' + Lh) + '. Se deja así.'];
      fijas.push({ val: X(lgSub(Q(N), String(b)), logb(N, b), 'cambio'), err: 'Cambiaste la base y el número: la base de la potencia, ' + b + ', es la del logaritmo. x = ' + Lh + '.' });
      otras.push({ val: X(rac(Q(N, b)), N / b, 'div'), err: 'Dividiste: la x está en el exponente; se saca el logaritmo. x = ' + Lh + '.' });
      otras.push({ val: X(pot(B, miles(N)), Math.pow(b, N), 'eleva'), err: 'Elevaste: ' + b + ' ya está elevado a la x; se saca el logaritmo. x = ' + Lh + '.' });
      if (b === 2) otras.push({ val: X('√' + miles(N), Math.sqrt(N), 'raiz'), err: 'Ése resuelve x<sup>2</sup> = ' + miles(N) + '; aquí la x está en el exponente. x = ' + Lh + '.' });
      if (b === 3) otras.push({ val: X('∛' + miles(N), Math.cbrt(N), 'raiz'), err: 'Ése resuelve x<sup>3</sup> = ' + miles(N) + '; aquí la x está en el exponente. x = ' + Lh + '.' });
    } else if (forma === 'c') {
      enun = pot(B, lineal(1, c)) + ' = ' + miles(N);
      corrH = Lh + (c > 0 ? ' ' + MIN + ' ' : ' + ') + Math.abs(c); v = vN - c;
      pasos = ['Cambia de forma: ' + lineal(1, c) + ' = ' + Lh + '.', 'Despeja: ' + negritas('x = ' + corrH) + '.'];
      var t = ' x = ' + corrH + '.';
      fijas.push({ val: X(Lh + (c > 0 ? ' + ' : ' ' + MIN + ' ') + Math.abs(c), vN + c, 'signo'), err: 'El ' + Math.abs(c) + ' pasa con el signo contrario.' + t });
      if (N - c > 0 && !esPotencia(N - c, b)) otras.push({ val: X(lg(B, miles(N - c)), logb(b, N - c), 'adentro'), err: 'El ' + Math.abs(c) + ' está en el exponente: se pasa después de sacar el logaritmo.' + t });
      otras.push({ val: X(Lh, vN, 'sinc'), err: 'Falta pasar el ' + Math.abs(c) + '.' + t });
      respaldo.push({ val: X(lgSub(Q(N), String(b)) + (c > 0 ? ' ' + MIN + ' ' : ' + ') + Math.abs(c), logb(N, b) - c, 'cambio'), err: 'La base del logaritmo es ' + b + '.' + t });
    } else if (forma === 'coef') {
      var Lm = lg(B, miles(m));
      enun = C + ' · ' + pot(B, 'x') + ' = ' + miles(N);
      corrH = Lm; v = logb(b, m);
      pasos = ['Primero divide entre ' + C + ': ' + pot(B, 'x') + ' = ' + miles(m) + '.', 'Cambia de forma: ' + negritas('x = ' + Lm) + '.'];
      var t2 = ' x = ' + Lm + '.';
      fijas.push({ val: X(lgSub(Q(C * b), miles(N)), logb(C * b, N), 'base'), err: C + ' · ' + pot(B, 'x') + ' no es ' + pot(Q(C * b), 'x') + ': primero se divide entre ' + C + '.' + t2 });
      if (N - C > 0) otras.push({ val: X(lg(B, miles(N - C)), logb(b, N - C), 'resta'), err: 'El ' + C + ' multiplica: se divide, no se resta.' + t2 });
      otras.push({ val: X(apilada(Lh, String(C)), vN / C, 'divlog'), err: 'Primero se divide ' + miles(N) + ' entre ' + C + ', y luego se saca el logaritmo.' + t2 });
      respaldo.push({ val: X(Lh, vN, 'sinc'), err: 'Falta dividir entre ' + C + '.' + t2 });
    } else {
      enun = pot(B, k + 'x') + ' = ' + miles(N);
      corrH = apilada(Lh, String(k)); v = vN / k;
      pasos = ['Cambia de forma: ' + k + 'x = ' + Lh + '.', 'Divide entre ' + k + ': ' + negritas('x = ' + corrH) + '.'];
      var t3 = ' x = ' + corrH + '.';
      fijas.push({ val: X(k + ' ' + Lh, k * vN, 'mul'), err: 'Multiplicaste por ' + k + '; hay que dividir.' + t3 });
      otras.push({ val: X(lg(B, apilada(miles(N), String(k))), logb(b, N / k), 'adentro'), err: 'El ' + k + ' está afuera del logaritmo: ' + k + 'x = ' + Lh + '.' + t3 });
      otras.push({ val: X(Lh + ' ' + MIN + ' ' + k, vN - k, 'resta'), err: 'El ' + k + ' multiplica a la x: se divide, no se resta.' + t3 });
      respaldo.push({ val: X(Lh, vN, 'sink'), err: 'Falta dividir entre ' + k + '.' + t3 });
    }
    var claveEc = forma === 'x' ? b + '^x=' + N : forma === 'c' ? b + '^(' + linealA(1, c) + ')=' + N
      : forma === 'coef' ? C + '*' + b + '^x=' + N : b + '^(' + k + 'x)=' + N;
    return armar(enun, { k: 's:correcta', h: 'x = ' + corrH, v: v }, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Ecuaciones', ask: 'Resuelve', pasos: pasos,
      datos: { tipo: 'ecuaciones', subtipo: 'exp', forma: forma, b: b, N: N, c: c, C: C, k: k, correcta: 's:correcta', claves: ['ec:' + claveEc] }
    });
  }

  // logₐ x + logₐ (x ± c) = n: x(x ± c) = aⁿ; la raíz negativa se descarta.
  var SUMAS_LOG = (function () {
    var l = [];
    [[2, 2], [2, 3], [2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [3, 4], [5, 2], [10, 1], [10, 2]].forEach(function (bn) {
      var P = Math.pow(bn[0], bn[1]);
      for (var r = 1; r * r < P; r++) if (P % r === 0) l.push({ b: bn[0], n: bn[1], P: P, r: r, s: P / r });
    });
    return l;
  })();
  function ecSuma() {
    var e = azar(SUMAS_LOG), mas = coin(), b = e.b, B = Q(b), cc = e.s - e.r;
    var c = mas ? cc : -cc, sol = mas ? e.r : e.s, mala = mas ? -e.s : -e.r;
    var arg2 = lineal(1, c), enun = lg(B, 'x') + ' + ' + lg(B, '(' + arg2 + ')') + ' = ' + e.n;
    var cuad = 'x<sup>2</sup> ' + (c > 0 ? '+ ' : MIN + ' ') + (cc === 1 ? '' : cc) + 'x ' + MIN + ' ' + e.P + ' = 0';
    var pasos = ['Junta: x(' + arg2 + ') = ' + pot(B, String(e.n)) + ' = ' + e.P + '.',
      cuad + ': (x ' + MIN + ' ' + sol + ')(x + ' + Math.abs(mala) + ') = 0, x = ' + sol + ' o x = ' + num(mala) + '.',
      'Comprueba: ' + lg(B, '(' + num(mala) + ')') + ' no existe. Queda ' + negritas('x = ' + sol) + '.'];
    var t = ' x(' + arg2 + ') = ' + e.P + ' da x = ' + sol + ' o x = ' + num(mala) + ', y ' + lg(B, '(' + num(mala) + ')') + ' no existe: x = ' + sol + '.';
    var fijas = [], otras = [], respaldo = [];
    fijas.push({ val: txt('dos', 'x = ' + sol + ' o x = ' + num(mala), null), err: 'Falta comprobar el dominio.' + t });
    otras.push(falsaX(Q(mala), 'Ésa no sirve: no hay logaritmo de un negativo.' + t));
    var mal2 = Q(e.P - c, 2);
    if (real(mal2) > 0) otras.push(falsaX(mal2, 'La suma de logaritmos es el logaritmo del producto, no de la suma: x(' + arg2 + '), no 2x ' + (c > 0 ? '+ ' : MIN + ' ') + cc + '.' + t));
    otras.push({ val: txt('nada', 'No tiene solución', null), err: 'Sí tiene: x = ' + sol + ' cumple.' + t });
    respaldo.push(falsaX(Q(sol + 1), t.slice(1)));
    return armar(enun, valorX(Q(sol)), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Ecuaciones', ask: 'Resuelve y comprueba', pasos: pasos,
      datos: { tipo: 'ecuaciones', subtipo: 'suma', b: b, n: e.n, c: c, x: String(sol), mala: mala, correcta: 'q:' + sol,
        claves: ['ec:' + lgA(B) + '(x)+' + lgA(B) + '(' + linealA(1, c) + ')=' + e.n] }
    });
  }

  // logₐ (x + c) − logₐ x = n: (x + c)/x = aⁿ.
  var RESTAS_LOG = (function () {
    var l = [];
    [[2, 1], [2, 2], [2, 3], [2, 4], [3, 1], [3, 2], [3, 3], [5, 1], [5, 2], [10, 1], [4, 1], [9, 1]].forEach(function (bn) {
      var P = Math.pow(bn[0], bn[1]);
      for (var x0 = 1; x0 <= 5; x0++) { var c = (P - 1) * x0; if (c <= 60) l.push({ b: bn[0], n: bn[1], P: P, x0: x0, c: c }); }
    });
    return l;
  })();
  function ecResta() {
    var e = azar(RESTAS_LOG), B = Q(e.b), c = e.c, P = e.P;
    var enun = lg(B, '(x + ' + c + ')') + ' ' + MIN + ' ' + lg(B, 'x') + ' = ' + e.n;
    var coefX = P - 1 === 1 ? 'x' : (P - 1) + 'x';
    var pasos = ['Junta: ' + apilada('x + ' + c, 'x') + ' = ' + pot(B, String(e.n)) + ' = ' + P + '.',
      'x + ' + c + ' = ' + P + 'x, así que ' + c + ' = ' + coefX + ': ' + negritas('x = ' + e.x0) + '.',
      'Comprueba: x y x + ' + c + ' son positivos: sí.'];
    var t = ' ' + apilada('x + ' + c, 'x') + ' = ' + P + ' da x = ' + e.x0 + '.';
    var fijas = [], otras = [], respaldo = [];
    fijas.push(falsaX(Q(P - c), 'Olvidaste el ' + lg(B, 'x') + ': la resta es el logaritmo del cociente.' + t));
    otras.push(falsaX(Q(c, P + 1), 'Al pasar ' + P + 'x cambia de signo: ' + c + ' = ' + coefX + '.' + t));
    otras.push(falsaX(Q(c, P), 'Falta pasar la x: x + ' + c + ' = ' + P + 'x.' + t));
    if (e.n >= 2) otras.push(falsaX(Q(c, e.n - 1), 'Igualaste el cociente a ' + e.n + '; el logaritmo se quita con la potencia: ' + pot(B, String(e.n)) + ' = ' + P + '.' + t));
    respaldo.push(falsaX(Q(c), t.slice(1)));
    return armar(enun, valorX(Q(e.x0)), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Ecuaciones', ask: 'Resuelve y comprueba', pasos: pasos,
      datos: { tipo: 'ecuaciones', subtipo: 'resta', b: e.b, n: e.n, c: c, x: String(e.x0), correcta: 'q:' + e.x0,
        claves: ['ec:' + lgA(B) + '(x+' + c + ')-' + lgA(B) + '(x)=' + e.n] }
    });
  }

  function armaEcuaciones(nivel) {
    var tipo = sorteo(nivel === 1 ? [['simple', 3], ['lineal', 3], ['exp', 2]]
      : nivel === 2 ? [['simple', 1], ['lineal', 2.5], ['base', 1.5], ['exp', 2], ['suma', 2]]
      : [['lineal', 1.5], ['base', 1], ['exp', 2.5], ['suma', 3], ['resta', 1.5]]);
    if (tipo === 'simple') return ecSimple(nivel);
    if (tipo === 'lineal') return ecLineal(nivel);
    if (tipo === 'base') return ecBase(nivel);
    if (tipo === 'exp') return ecExp(nivel);
    if (tipo === 'suma') return ecSuma(nivel);
    return ecResta(nivel);
  }

  /* ================= flg-grafica ================= */
  function armaGrafica(nivel) {
    var tipo = sorteo(nivel === 1 ? [['corte', 1], ['dominio', 2], ['rango', 1], ['sentido', 1], ['inversa', 1.5], ['reflejo', 2]]
      : nivel === 2 ? [['corte', 0.7], ['dominio', 2], ['rango', 0.7], ['sentido', 1], ['inversa', 1.2], ['reflejo', 2], ['base', 1]]
      : [['corte', 0.4], ['dominio', 2.5], ['rango', 0.4], ['sentido', 0.8], ['inversa', 1], ['reflejo', 2], ['base', 2]]);
    var Bo = azar(BASES);
    var B = Bo.q, bh = rac(B), fx = 'y = ' + lg(B, 'x'), ex = 'y = ' + pot(B, 'x');
    var fijas = [], otras = [], respaldo = [], correcta, ask, enun = fx, pasos, texto = false;
    var claves = ['gr:' + claveQ(B)], datos = { tipo: 'grafica', subtipo: tipo, B: claveQ(B) };
    var crece = real(B) > 1;
    function P(a, b2) { return txt('p:' + claveQ(a) + ',' + claveQ(b2), punto(a, b2)); }

    if (tipo === 'corte') {
      ask = 'Su corte con el eje x';
      correcta = P(Q(1), Q(0));
      pasos = [pot(B, '0') + ' = 1, así que ' + lg(B, '1') + ' = 0.', 'La gráfica corta al eje x en ' + negritas('(1, 0)') + '.'];
      fijas.push({ val: P(Q(0), Q(1)), err: 'Ése es el corte de ' + ex + ' con el eje y. El logaritmo intercambia las coordenadas: (1, 0).' });
      otras.push({ val: P(B, Q(0)), err: lg(B, bh) + ' = 1, no 0. ' + lg(B, '1') + ' = 0: corta en (1, 0).' });
      otras.push({ val: P(Q(0), Q(0)), err: 'No hay logaritmo de 0: la gráfica no toca el eje y. ' + lg(B, '1') + ' = 0: corta en (1, 0).' });
      respaldo.push({ val: txt('nolo', 'No lo corta'), err: 'Sí lo corta, en (1, 0): ' + lg(B, '1') + ' = 0. Al que no toca es al eje y.' });
    } else if (tipo === 'dominio') {
      ask = 'Su dominio';
      var desplazado = nivel === 1 ? coin(0.5) : coin(0.75);
      if (!desplazado) {
        correcta = txt('d:>0', 'x &gt; 0');
        pasos = ['Sólo hay logaritmo de números positivos.', 'Dominio: ' + negritas('x &gt; 0') + '.'];
        fijas.push({ val: txt('d:R', 'Todos los reales'), err: 'Ése es el dominio de ' + ex + '. No hay logaritmo de 0 ni de un negativo: x &gt; 0.' });
        otras.push({ val: txt('d:>=0', 'x ≥ 0'), err: 'No hay logaritmo de 0: x &gt; 0.' });
        otras.push({ val: txt('d:>1', 'x &gt; 1'), err: 'Entre 0 y 1 también existe: ' + lg(B, rac(crece ? inv(B) : B)) + ' = ' + (crece ? MIN + '1' : '1') + '. Dominio: x &gt; 0.' });
        respaldo.push({ val: txt('d:y>0', 'y &gt; 0'), err: 'Ése es el rango de ' + ex + '; el dominio habla de x: x &gt; 0.' });
      } else {
        var k = 1, c, menor = false, cota;
        if (nivel === 3 && coin(0.55)) {
          if (coin(0.35)) { menor = true; c = rint(1, 9); }
          else { k = rint(2, 5); c = k * rint(1, 5) * (coin() ? 1 : -1); }
        } else c = rint(1, 9) * (coin() ? 1 : -1);
        var arg = menor ? c + ' ' + MIN + ' x' : lineal(k, c);
        enun = 'f(x) = ' + lg(B, '(' + arg + ')');
        cota = menor ? c : -c / k;
        var bien = menor ? 'x &lt; ' + num(cota) : 'x &gt; ' + num(cota);
        correcta = txt('d:' + (menor ? '<' : '>') + cota, bien);
        pasos = ['Sólo hay logaritmo de números positivos: ' + arg + ' &gt; 0.', 'Despeja: ' + negritas(bien) + '.'];
        var t = ' ' + arg + ' &gt; 0 da ' + bien + '.';
        if (menor) {
          fijas.push({ val: txt('d:>' + cota, 'x &gt; ' + num(cota)), err: 'Al pasar la x, el sentido se voltea.' + t });
          otras.push({ val: txt('d:<=' + cota, 'x ≤ ' + num(cota)), err: 'En x = ' + num(cota) + ' queda ' + lg(B, '0') + ', que no existe.' + t });
          otras.push({ val: txt('d:>0', 'x &gt; 0'), err: 'Lo que tiene que ser positivo es ' + arg + ', no x.' + t });
          respaldo.push({ val: txt('d:<' + (-cota), 'x &lt; ' + num(-cota)), err: 'El signo.' + t });
        } else {
          fijas.push({ val: txt('d:>' + (-cota), 'x &gt; ' + num(-cota)), err: 'El signo: ' + (c > 0 ? 'el ' + Math.abs(c) + ' pasa restando.' : 'el ' + Math.abs(c) + ' pasa sumando.') + t });
          otras.push({ val: txt('d:>=' + cota, 'x ≥ ' + num(cota)), err: 'En x = ' + num(cota) + ' queda ' + lg(B, '0') + ', que no existe.' + t });
          otras.push({ val: txt('d:>0', 'x &gt; 0'), err: 'Lo que tiene que ser positivo es ' + arg + ', no x.' + t });
          if (k > 1) fijas.push({ val: txt('d:>' + (-c), 'x &gt; ' + num(-c)), err: 'Falta dividir entre ' + k + '.' + t });
          respaldo.push({ val: txt('d:R', 'Todos los reales'), err: 'No hay logaritmo de 0 ni de un negativo.' + t });
        }
        claves = ['do:' + claveQ(B) + ',' + (menor ? c + '-x' : linealA(k, c))];
        datos.k = k; datos.c = c; datos.menor = menor; datos.cota = cota;
      }
    } else if (tipo === 'rango') {
      ask = 'Su rango';
      correcta = txt('r:R', 'Todos los reales');
      pasos = ['Es el reflejo de ' + ex + ': lo que era su dominio, todos los reales, ahora es el rango.', 'Rango: ' + negritas('todos los reales') + '.'];
      fijas.push({ val: txt('r:y>0', 'y &gt; 0'), err: 'Ése es el rango de ' + ex + '. El logaritmo también es negativo: ' + lg(B, rac(inv(B))) + ' = ' + MIN + '1.' });
      otras.push({ val: txt('r:x>0', 'x &gt; 0'), err: 'Ése es el dominio. El rango habla de y: todos los reales.' });
      otras.push({ val: txt('r:y>=0', 'y ≥ 0'), err: 'También es negativo: ' + lg(B, rac(inv(B))) + ' = ' + MIN + '1. El rango son todos los reales.' });
      respaldo.push({ val: txt('r:y>1', 'y &gt; 1'), err: 'Toma cualquier valor: el rango son todos los reales.' });
    } else if (tipo === 'sentido') {
      ask = 'Hacia la derecha, la gráfica…';
      texto = true;
      var lento = txt('s:lento', 'Crece, cada vez más despacio'), rapido = txt('s:rapido', 'Crece, cada vez más rápido'),
        baja = txt('s:baja', 'Decrece'), igualS = txt('s:igual', 'Se queda igual');
      var porque = crece ? 'La base, ' + bh + ', es mayor que 1: para que y suba 1, x se multiplica por ' + bh + '.'
        : 'La base, ' + bh + ', está entre 0 y 1: ' + lg(B, '1') + ' = 0 y ' + lg(B, rac(inv(B))) + ' = ' + MIN + '1.';
      if (crece) {
        correcta = lento;
        fijas.push({ val: baja, err: 'Decrece si la base está entre 0 y 1. ' + porque });
        otras.push({ val: rapido, err: 'Ésa es ' + ex + '. ' + porque });
      } else {
        correcta = baja;
        fijas.push({ val: lento, err: 'Crece si la base es mayor que 1. ' + porque });
        otras.push({ val: rapido, err: 'La base es menor que 1: baja. ' + porque });
      }
      otras.push({ val: igualS, err: 'Sólo con base 1 se quedaría igual, y la base no puede ser 1. ' + porque });
      pasos = [porque, 'Hacia la derecha: ' + negritas(crece ? 'crece, cada vez más despacio' : 'decrece') + '.'];
    } else if (tipo === 'inversa') {
      var haciaLog = coin();
      if (haciaLog) {
        ask = 'Su inversa';
        enun = ex;
        correcta = txt('f:log', fx);
        fijas.push({ val: txt('f:logx', 'y = log<sub>x</sub> ' + bh), err: 'La base no cambia: la inversa de ' + ex + ' es ' + fx + '.' });
        otras.push({ val: txt('f:pot', 'y = x<sup>' + expo(B) + '</sup>'), err: 'Ésa es una potencia de x. La inversa de ' + ex + ' es ' + fx + '.' });
        otras.push({ val: txt('f:refl', 'y = ' + pot(inv(B), 'x')), err: 'Ése es su reflejo en el eje y. La inversa es su reflejo en y = x: ' + fx + '.' });
        if (!esDiez(B)) respaldo.push({ val: txt('f:log10', 'y = log x'), err: 'Sin base escrita, la base es 10. La inversa de ' + ex + ' es ' + fx + '.' });
        pasos = ['El logaritmo deshace la potencia: ' + lg(B, pot(B, 'x')) + ' = x.', 'La inversa es ' + negritas(fx) + ': su reflejo en y = x.'];
      } else {
        ask = 'Es la inversa de';
        correcta = txt('f:exp', ex);
        fijas.push({ val: txt('f:pot', 'y = x<sup>' + expo(B) + '</sup>'), err: 'Ésa es una potencia de x. La inversa de ' + fx + ' es ' + ex + '.' });
        otras.push({ val: txt('f:refl', 'y = ' + pot(inv(B), 'x')), err: 'Ése es el reflejo de ' + ex + ' en el eje y. La inversa de ' + fx + ' es ' + ex + '.' });
        otras.push({ val: txt('f:logi', 'y = ' + lg(inv(B), 'x')), err: 'Ése es su reflejo en el eje x. La inversa es el reflejo en y = x: ' + ex + '.' });
        if (!esDiez(B)) respaldo.push({ val: txt('f:diez', 'y = 10<sup>x</sup>'), err: 'La base es ' + bh + ', no 10. La inversa es ' + ex + '.' });
        pasos = ['La potencia deshace el logaritmo: ' + pot(B, lg(B, 'x')) + ' = x.', 'La inversa es ' + negritas(ex) + ': su reflejo en y = x.'];
      }
    } else if (tipo === 'reflejo') {
      var kk, Y, intento;
      for (intento = 0; intento < 100; intento++) {
        kk = rint(-3, 4);
        var jj = Bo.i * kk;
        if (kk === 0 || jj < FAM[Bo.p][0] || jj > FAM[Bo.p][1]) continue;
        Y = pq(Bo.p, jj);
        if (tamano(Y) > 1000) continue;
        break;
      }
      var K = Q(kk), deExp = coin();
      var a1 = deExp ? K : Y, b1 = deExp ? Y : K;   // el punto que se da
      ask = 'Refléjalo en y = x';
      texto = true;
      enun = punto(a1, b1) + ', de ' + (deExp ? ex : fx);
      correcta = P(b1, a1);
      var tR = ' Reflejar en y = x intercambia las coordenadas: ' + punto(b1, a1) + '.';
      fijas.push({ val: P(a1, b1), err: 'Es el mismo punto.' + tR });
      otras.push({ val: P(neg(a1), b1), err: 'Ése es el reflejo en el eje y.' + tR });
      otras.push({ val: P(a1, neg(b1)), err: 'Ése es el reflejo en el eje x.' + tR });
      respaldo.push({ val: P(neg(a1), neg(b1)), err: 'Ése es el reflejo en el origen.' + tR });
      pasos = ['Reflejar en y = x intercambia las coordenadas: (a, b) pasa a (b, a).',
        'Queda ' + negritas(punto(b1, a1)) + ': ' + lg(B, rac(Y)) + ' = ' + num(kk) + ' porque ' + pot(B, expo(K)) + ' = ' + rac(Y) + '.'];
      claves.push('lg:' + claveQ(B) + ',' + claveQ(Y));
      datos.k = kk; datos.Y = claveQ(Y); datos.deExp = deExp;
    } else {
      // La base de y = logₐ x que pasa por (X, n).
      var Bb, n, Xb;
      for (var i2 = 0; i2 < 200; i2++) {
        Bb = azar(BASES_ENTERAS);
        n = nivel === 3 ? azar([2, 3, -1, -2]) : azar([2, 3]);
        var j2 = Bb.i * n;
        if (j2 < FAM[Bb.p][0] || j2 > FAM[Bb.p][1]) continue;
        Xb = pq(Bb.p, j2);
        if (tamano(Xb) > 1000) continue;
        break;
      }
      var A = Bb.q, ah = rac(A), N = Q(n);
      ask = 'Su base';
      texto = true;
      enun = 'y = log<sub>a</sub> x pasa por ' + punto(Xb, N);
      correcta = txt('a:' + claveQ(A), 'a = ' + ah);
      var tB = ' ' + 'a<sup>' + expo(N) + '</sup> = ' + rac(Xb) + ', así que a = ' + ah + '.';
      pasos = ['Pasa por ' + punto(Xb, N) + ': log<sub>a</sub> ' + rac(Xb) + ' = ' + num(n) + ', o sea a<sup>' + expo(N) + '</sup> = ' + rac(Xb) + '.',
        negritas('a = ' + ah) + (n % 2 === 0 ? ': la base es positiva.' : '.')];
      fijas.push({ val: txt('a:' + claveQ(div(Xb, N)), 'a = ' + rac(div(Xb, N))), err: 'Dividiste; el ' + num(n) + ' es un exponente.' + tB });
      var elev = Math.pow(real(Xb), n);
      var elevQ = n > 0 ? Q(Math.pow(Xb.n, n), Math.pow(Xb.d, n)) : Q(Math.pow(Xb.d, -n), Math.pow(Xb.n, -n));
      if (isFinite(elev) && tamano(elevQ) <= 1e6) otras.push({ val: txt('a:' + claveQ(elevQ), 'a = ' + rac(elevQ)), err: 'Elevaste ' + rac(Xb) + '; la base es la que se eleva.' + tB });
      if (n % 2 === 0) otras.push({ val: txt('a:' + claveQ(neg(A)), 'a = ' + rac(neg(A))), err: 'La base de un logaritmo es positiva.' + tB });
      if (n < 0) fijas.push({ val: txt('a:' + claveQ(inv(A)), 'a = ' + rac(inv(A))), err: 'El signo del exponente voltea la fracción.' + tB });
      respaldo.push({ val: txt('a:' + claveQ(mul(Xb, N)), 'a = ' + rac(mul(Xb, N))), err: 'Multiplicaste; el ' + num(n) + ' es un exponente.' + tB });
      respaldo.push({ val: txt('a:' + claveQ(suma(A, Q(1))), 'a = ' + rac(suma(A, Q(1)))), err: tB.slice(1) });
      claves = ['gr:' + claveQ(A), 'lg:' + claveQ(A) + ',' + claveQ(Xb)];
      datos.B = claveQ(A); datos.X = claveQ(Xb); datos.n = n;
    }
    datos.correcta = correcta.k;
    datos.claves = claves;
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'La gráfica', ask: ask, pasos: pasos, texto: texto, datos: datos
    });
  }

  M.GENERADORES['flg-evalua'] = sinRepetir(armaEvalua);
  M.GENERADORES['flg-propiedades'] = sinRepetir(armaPropiedades);
  M.GENERADORES['flg-ecuaciones'] = sinRepetir(armaEcuaciones);
  M.GENERADORES['flg-grafica'] = sinRepetir(armaGrafica);
})();
