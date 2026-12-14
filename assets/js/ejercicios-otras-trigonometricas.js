/*
 * ejercicios-otras-trigonometricas.js — generadores de la semana 36 (Matemáticas): las otras funciones
 * trigonométricas. La tangente, la cotangente, la secante y la cosecante como funciones (sus valores exactos, sus
 * gráficas, sus asíntotas y sus periodos) y el desfase del seno y el coseno, para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. Cuatro
 * generadores, con tres niveles cada uno. La notación es la de la lección: sen, cos, tan, cot, sec y csc; los ángulos
 * en grados («tan 210°») o en radianes con π («tan 7π/6», con la fracción apilada), entre paréntesis si son negativos
 * («tan(−π/4)»), como en Funciones trigonométricas; el argumento entre paréntesis si no es una sola letra
 * («y = tan(2x)»); la onda, y = A sen(Bx + C) + D con B positivo. Todo sale sin calculadora: ángulos notables
 * (múltiplos de 30° y de 45°) y B y C escogidos para que todo salga en múltiplos sencillos de π. Toda la aritmética es
 * exacta: cada valor es (n/d)·√r, simplificado y con la raíz arriba (2√3/3, nunca 2/√3); cada ángulo, una fracción
 * de π. Ninguna opción lleva un denominador mayor que 12 ni un número mayor que 1080.
 *
 *   ot-valores   el valor exacto de tan, cot, sec o csc en un ángulo notable o en uno de sus parientes de los cuatro
 *                cuadrantes, en grados o en radianes (nivel 1: grados de −360° a 720° y radianes de 0 a 4π; nivel 2:
 *                los dos de −2π a 4π; nivel 3: de −4π a 6π), con «no existe» donde hay asíntota. Los
 *                errores: la secante con el seno (sec ↔ csc), la tangente volteada (cot en lugar de tan), el signo
 *                del cuadrante, el ángulo de referencia medido hasta el eje vertical, el coseno (o el seno) sin
 *                voltear, «0» o «∞» donde no existe y «no existe» donde sí existe.
 *   ot-graficas  de y = tan(Bx), y = cot(Bx), y = sec(Bx) o y = csc(Bx): el periodo, la primera asíntota a la
 *                derecha del origen, el primer cero, el rango, dónde vale 1 o −1 por primera vez, o su valor exacto en
 *                un punto (B entero de 1 a 6 en el nivel 1; también 1/2, 1/3 y 1/4 en el 2; y 8, 2/3, 3/2, 3/4 y 4/3
 *                en el 3). Los errores: el periodo 2π para la tangente (o π para la secante), multiplicar por B en
 *                lugar de dividir, olvidar B, confundir una asíntota con un cero (o con donde vale 1 o −1), un cero
 *                para la secante, el rango del seno o el de la otra pareja y, en el valor, los de ot-valores y olvidar
 *                multiplicar por B.
 *   ot-desfase   de y = A sen(Bx + C) + D o del coseno: la amplitud, el periodo, el desfase con su dirección o el
 *                rango. Los errores: el desfase con el signo al revés, sin dividir entre B (o dividido entre A, o
 *                multiplicado por B), la amplitud con su signo, la altura completa (2|A|) o D como amplitud, el
 *                periodo con π o multiplicado por B, el desfase como periodo, y el rango sin D, con D al revés, sin A
 *                o con 2|A|.
 *   ot-ideas     de concepto, con pocas versiones (no cuenta para el mínimo de variedad): qué función tiene periodo
 *                π, cuál nunca vale entre −1 y 1, cuál nunca vale 0, por qué tan 90° no existe, dónde se tocan el
 *                coseno y la secante, qué es sec x y qué es tan x, dónde tiene sus asíntotas la cotangente, cómo es
 *                cada rama de la tangente, qué cambia el desfase, qué hace un número sumado afuera y cuál onda es la
 *                del coseno.
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro opciones, una correcta,
 * y cada falsa es un error real con su explicación. Cada val trae { k, h }: la clave para comparar y lo que se ve. La
 * clave dice el valor: dos opciones con claves distintas valen distinto (√3/3 y 1/√3 no pueden salir juntas: sólo
 * existe la primera). meta.datos guarda lo que se pide y sus claves. Ninguno repite un ejercicio de la lección
 * (EN_LA_LECCION) ni uno de la tarea (EN_LA_TAREA). En el nivel 2, el del reto, cada pregunta cabe en el reto: la
 * pregunta y el enunciado juntos, hasta 120 caracteres; cada opción, hasta 45; y los pasos, el «porque», hasta 170
 * (contadas las fracciones en línea, con sus paréntesis).
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var NB = '\u00a0';  // espacio duro: «tan 210°» y «x = 3» no se parten
  var IGUAL = NB + '=' + NB;
  var TEMA = 'Las otras funciones trigonométricas';

  /* ---------- Aritmética exacta: (n/d)·√r, con r sin cuadrados y la fracción reducida ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function ex(n, d, r) {
    if (d === undefined) d = 1;
    if (r === undefined) r = 1;
    if (n === 0) return { n: 0, d: 1, r: 1 };
    for (var s = 2; s * s <= r; s++) while (r % (s * s) === 0) { r /= s * s; n *= s; }
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d) || 1;
    return { n: n / g, d: d / g, r: r };
  }
  function neg(a) { return ex(-a.n, a.d, a.r); }
  function conSigno(a, s) { return ex(s * Math.abs(a.n), a.d, a.r); }
  // a / b (b distinto de 0): la raíz de abajo sube, (√r1/√r2 = √(r1·r2)/r2).
  function divEx(a, b) { return ex(a.n * b.d, a.d * b.n * b.r, a.r * b.r); }
  function claveX(x) { return x.n + '/' + x.d + 'r' + x.r; }
  function mod360(g) { return ((g % 360) + 360) % 360; }
  // Una fracción de π: [n, d], con d > 0 y reducida.
  function fq(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d) || 1; return [n / g, d / g]; }
  function qTxt(q) { return q[1] === 1 ? String(q[0]) : q[0] + '/' + q[1]; }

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
  // Una fracción apilada. ot-p marca lo que en línea va entre paréntesis (el «porque» del reto en la tele).
  function fr(n, d, pn, pd) {
    return '<span class="fr"><span class="fr__n' + (pn ? ' ot-p' : '') + '">' + n + '</span>' +
      '<span class="fr__d' + (pd ? ' ot-p' : '') + '">' + d + '</span></span>';
  }
  // La raíz con su coeficiente y su techo, en una pieza que no se parte: «2√3» (la pieza de Las rectas notables).
  function raiz(a, r) {
    return '<span class="ot-raiz">' + (a === 1 ? '' : a) + '<span class="ot-raiz__signo">√</span>' +
      '<span class="ot-raiz__dentro">' + r + '</span></span>';
  }
  function arriba(x) { var a = Math.abs(x.n); return x.r === 1 ? String(a) : raiz(a, x.r); }
  // (n/d)·√r como se escribe en el pizarrón: «2√3» sobre «3», «−√2», «1».
  function exacto(x) { return (x.n < 0 ? MIN : '') + (x.d === 1 ? arriba(x) : fr(arriba(x), x.d)); }
  function grados(g) { return num(g) + '°'; }
  // Una fracción de π: «2π» sobre «3», «π», «−π» sobre «6», «0».
  function piQ(q) {
    var n = q[0], d = q[1];
    if (n === 0) return '0';
    var a = Math.abs(n), s = (a === 1 ? '' : a) + 'π';
    return (n < 0 ? MIN : '') + (d === 1 ? s : fr(s, d));
  }
  function piFrac(n, d) { return piQ(fq(n, d)); }
  function pto(a, b) { return '<span class="ot-pt">(' + a + ',' + NB + b + ')</span>'; }
  // «tan 210°», «tan(−π/4)»; con una fracción, en una pieza que no se parte.
  function conArg(f, ang) {
    var h = ang.charAt(0) === MIN ? f + '(' + ang + ')' : f + NB + ang;
    return ang.indexOf('class="fr"') >= 0 ? '<span class="ot-junto">' + h + '</span>' : h;
  }
  // Una función entera, que no se parte: «y = 2 cos(3x + π) − 1».
  function ecu(h) { return '<span class="ot-ecu">' + h + '</span>'; }

  /* ---------- Lo que no se parte ----------
     pega(), como en Los fenómenos de las ondas: en el celular, un «=» no empieza renglón. Además, Chrome parte el
     renglón justo antes de una fracción apilada (es una caja en línea) aunque la una un espacio duro: cada fracción
     suelta va en una pieza que no se parte (ot-junto, como .rn-junto de Las rectas notables) con el «=» de antes, el
     signo que la sigue y, si sigue otro «=», lo que viene después. */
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
    var out = '', i = 0, re = /<span class="(fr|ot-pt|ot-junto|ot-ecu)"/g, m;
    while ((m = re.exec(s))) {
      var k = m.index, fin = cierra(s, k);
      if (m[1] !== 'fr') { re.lastIndex = fin; continue; }      // un punto, una función o una pieza: no se parten
      var ini = k;
      if (s.slice(ini - MIN.length, ini) === MIN) ini -= MIN.length;
      if (s.slice(ini - IGUAL.length, ini) === IGUAL) ini -= IGUAL.length;
      if (ini < i) ini = i;
      for (;;) {
        while (fin < s.length && '.,:;)'.indexOf(s.charAt(fin)) >= 0) fin++;
        if (s.slice(fin, fin + IGUAL.length) !== IGUAL) break;
        var j = fin + IGUAL.length, j2 = s.slice(j, j + MIN.length) === MIN ? j + MIN.length : j;
        if (s.indexOf('<span class="fr"', j2) === j2 || s.indexOf('<span class="ot-pt"', j) === j) {
          fin = cierra(s, s.indexOf('<span', j));
          continue;
        }
        var e = j;
        while (e < s.length && s.charAt(e) !== ' ' && s.charAt(e) !== '<') e++;
        if (e === j) break;
        fin = e;
      }
      out += s.slice(i, ini) + '<span class="ot-junto">' + s.slice(ini, fin) + '</span>';
      i = fin;
      re.lastIndex = fin;
    }
    return out + s.slice(i);
  }
  function pegaUno(s) { return junta(pega(s)); }

  /* ---------- Las claves: lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: lo que resuelve matematicas/otras-trigonometricas.html. La escena de la tangente (tan 0° = 0,
     tan 45° = 1, tan 90°, tan 135° = −1, tan 180° = 0, tan 225° = 1, tan 270° y tan 360° = 0); los valores de las
     reglas (sec 60° = 2, sec 120° = −2, csc 45° = √2, tan 90° no existe y el puente, cot 60° = 1/tan 60° = √3/3), de
     la trampa del periodo (sec 0° = 1 y sec 180° = −1) y de la del cuadrante (csc 210° = −2); la tangente con un
     número adentro, y = tan(2x), de las reglas; el ejemplo 1, y = sec(3x) (su periodo, sus asíntotas, dónde toca 1
     y −1 y su valor en x = π/4, sec(3π/4) = −√2); el desfase de las reglas, y = sen(x + π/6) y
     y = cos(2x + π/2); el coseno como seno recorrido, y = sen(x + π/2) (también es el final de la escena del
     desfase); las trampas, y = sen(x − π/3) y y = sen(2x − π); la escena del desfase, y = sen(x − c) con c = π/4,
     π/2 y π; y el ejemplo 2, y = 2 cos(3x + π) − 1.
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-otras-trigonometricas.html). Nace vacía.
     Cómo se arma la clave (las dos listas usan la misma): sale de la función, del ángulo o de los números de la onda;
     no de la respuesta. Los números van con el guion de teclado como signo menos y sin espacios; una fracción, «n/d».
       'val:f,g'            ot-valores: f es tan, cot, sec o csc, y g, el ángulo en grados tal como se pide (uno en
                            radianes, convertido: tan 7π/6 → 'val:tan,210'; tan(−π/4) → 'val:tan,-45').
       'gr:f,B,pide'        ot-graficas: y = f(Bx), con B como '3' o '1/2', y lo que se pide: 'periodo',
                            'asintota', 'cero', 'rango', 'toca1' o 'toca-1' (dónde vale 1 o −1 por primera vez), o
                            'valor:p/q' (su valor en x = pπ/q): y = sec(3x) en x = π/4 → 'gr:sec,3,valor:1/4'.
                            Si la función está en la lección (y = tan(2x) o y = sec(3x)), no vuelve a salir en la
                            práctica, pregunte lo que pregunte; si está en la tarea, sólo no vuelve lo mismo (la
                            función y lo que se pide): con B de 1 a 6, el nivel 1 sólo tiene 24 funciones.
       'df:f,A,B,C,D'       ot-desfase: y = A f(Bx + C) + D, con f sen o cos, B como '3' o '1/2' y C como fracción
                            de π ('1' es π; '-1/3', −π/3): y = 2 cos(3x + π) − 1 → 'df:cos,2,3,1,-1'. Una onda de la
                            lección o de la tarea no vuelve a salir, pregunte lo que pregunte.
       'texto:idea'         las preguntas de concepto de ot-ideas ('texto:periodo-pi', 'texto:tan90', …). */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la escena de la tangente
    'val:tan,0', 'val:tan,45', 'val:tan,90', 'val:tan,135', 'val:tan,180', 'val:tan,225', 'val:tan,270', 'val:tan,360',
    // los valores exactos de las reglas (tan 60° en el puente, sec 60° = 2 en la secante, sec 0° y sec 180° en la
    // trampa del periodo), el puente y la trampa del cuadrante; sec 135° es el valor del ejemplo 1, sec(3π/4)
    'val:sec,120', 'val:csc,45', 'val:cot,60', 'val:tan,60', 'val:sec,60', 'val:sec,0', 'val:sec,180', 'val:csc,210',
    'val:sec,135',
    // la tangente con un número adentro: y = tan(2x)
    'gr:tan,2,periodo', 'gr:tan,2,asintota',
    // ejemplo 1: y = sec(3x)
    'gr:sec,3,periodo', 'gr:sec,3,asintota', 'gr:sec,3,toca1', 'gr:sec,3,toca-1', 'gr:sec,3,valor:1/4',
    // el desfase de las reglas, el coseno como seno recorrido y las trampas
    'df:sen,1,1,1/6,0', 'df:cos,1,2,1/2,0', 'df:sen,1,1,1/2,0', 'df:sen,1,1,-1/3,0', 'df:sen,1,2,-1,0',
    // la escena del desfase: y = sen(x − c)
    'df:sen,1,1,-1/4,0', 'df:sen,1,1,-1/2,0', 'df:sen,1,1,-1,0',
    // ejemplo 2: y = 2 cos(3x + π) − 1
    'df:cos,2,3,1,-1'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-otras-trigonometricas.html): sus claves
    'val:tan,150', 'val:cot,135', 'val:tan,240', 'val:cot,210', 'val:cot,270', 'val:cot,300', 'val:cot,180',
    'val:cot,240', 'val:tan,330', 'val:cot,225', 'val:cot,150', 'val:cot,360', 'val:cot,315', 'val:tan,-60',
    'val:tan,390', 'val:cot,-330', 'val:tan,480', 'val:cot,-240', 'val:tan,-270', 'val:cot,405', 'val:sec,150',
    'val:csc,120', 'val:sec,225', 'val:csc,135', 'val:sec,90', 'val:csc,270', 'val:sec,240', 'val:csc,300',
    'val:csc,180', 'val:sec,330', 'val:sec,300', 'val:csc,225', 'val:sec,210', 'val:csc,330', 'val:sec,270',
    'val:csc,450', 'val:sec,-45', 'val:csc,600', 'val:sec,-315', 'val:csc,-210', 'val:sec,315', 'val:tan,300',
    'val:csc,-60', 'gr:tan,10,periodo', 'gr:tan,10,asintota', 'gr:cot,10,periodo', 'gr:cot,10,asintota',
    'gr:sec,12,periodo', 'gr:sec,12,asintota', 'gr:csc,12,periodo', 'gr:csc,12,asintota', 'gr:tan,9,periodo',
    'gr:tan,9,asintota', 'gr:sec,9,periodo', 'gr:sec,9,asintota', 'gr:cot,7,periodo', 'gr:cot,7,asintota',
    'gr:csc,7,periodo', 'gr:csc,7,asintota', 'gr:tan,5/3,periodo', 'gr:tan,5/3,asintota', 'gr:cot,5/3,periodo',
    'gr:cot,5/3,asintota', 'gr:sec,3/5,periodo', 'gr:sec,3/5,asintota', 'gr:csc,3/5,periodo', 'gr:csc,3/5,asintota',
    'gr:tan,5/4,periodo', 'gr:tan,5/4,asintota', 'gr:cot,4/5,periodo', 'gr:cot,4/5,asintota', 'gr:sec,5/4,periodo',
    'gr:sec,5/4,asintota', 'gr:csc,4/5,periodo', 'gr:csc,4/5,asintota', 'gr:tan,7/2,periodo', 'gr:tan,7/2,asintota',
    'gr:sec,7/2,periodo', 'gr:sec,7/2,asintota', 'gr:csc,10,valor:1/12', 'gr:sec,10,valor:1/4',
    'gr:cot,12,valor:1/18', 'gr:tan,12,valor:5/18', 'gr:cot,9,valor:7/18', 'gr:tan,6/5,valor:5/2',
    'gr:sec,6/5,valor:5/3', 'gr:csc,6/5,valor:5', 'gr:cot,5/6,valor:4', 'gr:csc,5/6,valor:8/5', 'gr:sec,5/6,valor:6',
    'gr:tan,15,valor:7/60', 'gr:tan,1/6,periodo', 'gr:tan,1/6,asintota', 'gr:tan,1/6,toca1', 'gr:tan,1/6,toca-1',
    'gr:tan,1/6,cero', 'gr:cot,1/5,periodo', 'gr:cot,1/5,asintota', 'gr:cot,1/5,toca1', 'gr:cot,1/5,toca-1',
    'gr:cot,1/5,cero', 'gr:sec,1/6,periodo', 'gr:sec,1/6,asintota', 'gr:sec,1/6,toca1', 'gr:sec,1/6,toca-1',
    'gr:csc,1/5,periodo', 'gr:csc,1/5,asintota', 'gr:csc,1/5,toca1', 'gr:csc,1/5,toca-1', 'gr:tan,5/2,periodo',
    'gr:tan,5/2,asintota', 'gr:tan,5/2,toca1', 'gr:tan,5/2,toca-1', 'gr:tan,5/2,cero', 'gr:cot,2/5,periodo',
    'gr:cot,2/5,asintota', 'gr:cot,2/5,toca1', 'gr:cot,2/5,toca-1', 'gr:cot,2/5,cero', 'gr:sec,2/5,periodo',
    'gr:sec,2/5,asintota', 'gr:sec,2/5,toca1', 'gr:sec,2/5,toca-1', 'gr:csc,5/2,periodo', 'gr:csc,5/2,asintota',
    'gr:csc,5/2,toca1', 'gr:csc,5/2,toca-1', 'gr:tan,2/5,periodo', 'gr:cot,1/6,periodo', 'gr:sec,5/2,periodo',
    'gr:csc,2/5,periodo', 'gr:cot,5/2,periodo', 'gr:sec,1/5,periodo', 'df:sen,1,1,1/4,0', 'df:cos,1,1,-1/6,0',
    'df:sen,2,1,2/3,0', 'df:cos,1,1,1/3,0', 'df:sen,2,1,-3/4,0', 'df:sen,1,2,-1/3,0', 'df:cos,1,2,1/4,0',
    'df:cos,3,3,-1/2,1', 'df:sen,1,3,1/4,0', 'df:cos,1,4,2/3,-2', 'df:sen,1,1/2,-1/6,0', 'df:cos,1,1/2,1/4,0',
    'df:sen,2,1/3,1/6,0', 'df:sen,1,2/3,-1/2,0', 'df:cos,1,3/2,1/2,0', 'df:sen,1,4,-1/3,1', 'df:cos,-2,2,5/6,0',
    'df:sen,3,1/4,-1/4,-1', 'df:sen,2,1,-2/3,1', 'df:cos,3,2,1/3,-1', 'df:sen,1,4,1/2,2', 'df:cos,4,1/2,-1/3,0',
    'df:sen,-2,3,-1/4,3', 'df:sen,5,2,-5/6,0', 'df:cos,1,1/3,1/2,4', 'df:cos,-3,4,-1/6,0', 'df:sen,6,1/4,1/3,-5',
    'df:cos,2,2/3,1/6,2', 'df:sen,1,3/4,-1/2,-3', 'df:cos,4,6,3/4,1', 'df:sen,2,3,-3/4,1', 'df:cos,3,2,2/3,2',
    'df:sen,1,1/2,-1/4,0', 'df:cos,5,1,5/6,-3', 'df:sen,4,4,1/3,-1', 'df:cos,2,1/3,-1/3,4', 'df:sen,3,2/3,1/2,-2',
    'df:cos,1,6,-1/3,1', 'df:sen,6,1/4,-1/2,3', 'gr:tan,7,periodo', 'gr:cot,11,asintota', 'df:sen,1,1,-5/6,0',
    'df:sen,1,4,1/6,0', 'df:sen,-2,3,1/3,1', 'df:cos,1,2,-2/3,0'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  // 'gr:f,B,pide' → 'gr:f,B': la función, sin lo que se pide. Las demás claves ya son la función o el ángulo.
  function baseDe(k) { return k.indexOf('gr:') === 0 ? k.split(',').slice(0, 2).join(',') : k; }
  var deLaLeccion = {};
  Object.keys(EN_LA_LECCION).forEach(function (c) { deLaLeccion[baseDe(c)] = true; });
  function yaResuelto(k) { return !!(deLaLeccion[baseDe(k)] || EN_LA_TAREA[k]); }
  M.otrasTrigonometricas = { EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto };

  /* ---------- Ensamble ---------- */
  // Se hace de cabeza: ningún número pasa de 1080 y ninguna fracción lleva un denominador mayor que 12.
  function deCabeza(h) {
    var s = String(h), re = /class="fr__d[^"]*">([^<]*)<\/span>/g, m;
    while ((m = re.exec(s))) { var d = m[1].match(/\d+/); if (d && +d[0] > 12) return false; }
    var n = s.replace(/<[^>]+>/g, ' ').match(/\d+/g) || [];
    for (var i = 0; i < n.length; i++) if (+n[i] > 1080) return false;
    return true;
  }
  // La correcta y tres falsas distintas (por clave y por lo que se ve): las «fijas» entran siempre, las «otras» se
  // eligen al azar y las de «respaldo» sólo si todavía faltan. Devuelve null si no se juntan cuatro.
  function armar(enunciado, correcta, grupos, meta) {
    if (!correcta || !deCabeza(enunciado) || !deCabeza(correcta.h)) return null;
    var vistas = {}, vistasH = {}, elegidas = [];
    vistas[correcta.k] = true;
    vistasH[correcta.h] = true;
    function toma(c) {
      if (elegidas.length >= 3 || !c || !c.val || vistas[c.val.k] || vistasH[c.val.h] || !deCabeza(c.val.h)) return;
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
    return s.replace(/<[^>]+>/g, '').length + (s.match(/class="fr"/g) || []).length + 2 * (s.match(/ot-p"/g) || []).length;
  }
  // Cabe en el reto: pregunta y enunciado juntos hasta 120, cada opción hasta 45 y el «porque» hasta 170.
  function cabeEnReto(e) {
    if (largo(e.meta.ask) + 1 + largo(e.enunciado) > 120) return false;
    for (var i = 0; i < e.opciones.length; i++) if (largo(e.opciones[i].val.h) > 45) return false;
    return largo(e.meta.pasos.join(' ')) <= 170;
  }
  // Reintenta hasta tener cuatro opciones, algo que no esté en la lección ni en la tarea y, en el nivel 2, que quepa
  // en el reto. Si la lección y la tarea llegaran a tapar todas las versiones (sólo podría pasar con las de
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
  M.otrasTrigonometricas.cabeEnReto = cabeEnReto;
  M.otrasTrigonometricas.largo = largo;
  // Los pasos dentro de la explicación de un error, sin negritas.
  function cola(pasos) { return ' ' + pasos.filter(Boolean).join(' ').replace(/<\/?b>/g, ''); }
  function vTxt(h, k) { return { k: 't:' + (k || h), h: h }; }

  /* ---------- El círculo: el seno y el coseno de un notable, y de ahí las otras cuatro ---------- */
  var FUNS = ['tan', 'cot', 'sec', 'csc'];
  var PAREJA = { tan: 'cot', cot: 'tan', sec: 'csc', csc: 'sec' };
  var NOMBRE = { tan: 'la tangente', cot: 'la cotangente', sec: 'la secante', csc: 'la cosecante' };
  var MAYUS = { tan: 'La tangente', cot: 'La cotangente', sec: 'La secante', csc: 'La cosecante' };
  // Lo de arriba y lo de abajo de cada una: tan = sen/cos, cot = cos/sen, sec = 1/cos, csc = 1/sen.
  var ARRIBA = { tan: 'sen', cot: 'cos', sec: '1', csc: '1' };
  var ABAJO = { tan: 'cos', cot: 'sen', sec: 'cos', csc: 'sen' };
  var DEF = {
    tan: 'la tangente es el seno entre el coseno, no al revés.',
    cot: 'la cotangente es el coseno entre el seno, no al revés.',
    sec: 'la secante es uno entre el coseno, no entre el seno.',
    csc: 'la cosecante es uno entre el seno, no entre el coseno.'
  };
  var SEN_REF = { 0: ex(0), 30: ex(1, 2), 45: ex(1, 2, 2), 60: ex(1, 2, 3), 90: ex(1) };
  var EJES = { 0: { sen: 0, cos: 1 }, 90: { sen: 1, cos: 0 }, 180: { sen: 0, cos: -1 }, 270: { sen: -1, cos: 0 } };
  var PUNTO = { 0: pto('1', '0'), 90: pto('0', '1'), 180: pto(MIN + '1', '0'), 270: pto('0', MIN + '1') };
  var ROMANO = ['', 'I', 'II', 'III', 'IV'];
  function cuadrante(n) { return n < 90 ? 1 : n < 180 ? 2 : n < 270 ? 3 : 4; }
  function referencia(n) { var q = cuadrante(n); return q === 1 ? n : q === 2 ? 180 - n : q === 3 ? n - 180 : 360 - n; }
  function senCos(f, g) {
    var n = mod360(g);
    if (n % 90 === 0) return ex(EJES[n][f]);
    var q = cuadrante(n), r = referencia(n);
    var s = f === 'sen' ? (q <= 2 ? 1 : -1) : (q === 1 || q === 4 ? 1 : -1);
    return conSigno(f === 'sen' ? SEN_REF[r] : SEN_REF[90 - r], s);
  }
  // tan, cot, sec o csc de g grados: el valor exacto, o null si no existe (lo de abajo vale 0).
  function valorDe(f, g) {
    var abajo = senCos(ABAJO[f], g);
    if (abajo.n === 0) return null;
    return divEx(ARRIBA[f] === '1' ? ex(1) : senCos(ARRIBA[f], g), abajo);
  }
  // El signo en cada cuadrante: tan y cot, + en el I y el III; sec, el del coseno; csc, el del seno.
  function signoDe(f, q) {
    if (f === 'tan' || f === 'cot') return q === 1 || q === 3 ? 1 : -1;
    if (f === 'sec') return q === 1 || q === 4 ? 1 : -1;
    return q <= 2 ? 1 : -1;
  }
  var NE = { k: 'ne', h: 'no existe' }, INF = { k: 'inf', h: '∞' };
  function valor(x) { return x === null ? NE : { k: 'x:' + claveX(x), h: exacto(x) }; }

  // De un ángulo cualquiera a uno de 0° a 360°: «570° − 360° = 210°.», «−30° + 360° = 330°.»
  function cuentaVuelta(g) {
    var n = mod360(g);
    if (g >= 0 && g < 360) return null;
    var k = (g - n) / 360;
    return g > 0 ? grados(g) + ' ' + MIN + ' ' + (k === 1 ? '' : k + ' · ') + '360° = ' + grados(n) + '.'
      : grados(g) + ' + ' + (k === -1 ? '' : -k + ' · ') + '360° = ' + grados(n) + '.';
  }
  // Sobre un eje: «En 90°, el punto es (0, 1) y cos 90° = 0: tan 90° no existe.»
  function cuentaEje(f, n) {
    var ab = ABAJO[f], vAb = EJES[n][ab], arr = ARRIBA[f] === '1' ? 1 : EJES[n][ARRIBA[f]];
    var base = 'En ' + grados(n) + ', el punto es ' + PUNTO[n];
    if (vAb === 0) return base + ' y ' + ab + NB + grados(n) + ' = 0: ' + f + NB + grados(n) + ' <b>no existe</b>.';
    return base + ': ' + f + NB + grados(n) + ' = ' + fr(num(arr), num(vAb), false, vAb < 0) + ' = <b>' + num(arr / vAb + 0) + '</b>.';
  }
  // «210° está en el III; su referencia es 210° − 180° = 30°.» (corto: «…; su referencia es 30°.»)
  function cuentaReferencia(n, corto) {
    var q = cuadrante(n), r = referencia(n);
    if (q === 1) return null;
    if (corto) return grados(n) + ' está en el ' + ROMANO[q] + '; su referencia es ' + grados(r) + '.';
    var c = q === 2 ? '180° ' + MIN + ' ' + grados(n) : q === 3 ? grados(n) + ' ' + MIN + ' 180°' : '360° ' + MIN + ' ' + grados(n);
    return grados(n) + ' está en el ' + ROMANO[q] + '; su referencia es ' + c + ' = ' + grados(r) + '.';
  }
  // «En el III, la secante es negativa, como el coseno: sec 210° = −sec 30° = −2√3/3.»
  function cuentaSigno(f, n, corto) {
    var q = cuadrante(n), r = referencia(n), s = signoDe(f, q), v = valorDe(f, n);
    if (q === 1) return 'En el I, todas son positivas: ' + f + NB + grados(n) + ' = <b>' + exacto(v) + '</b>.';
    var como = corto ? '' : f === 'sec' ? ', como el coseno' : f === 'csc' ? ', como el seno' : '';
    return 'En el ' + ROMANO[q] + ', ' + NOMBRE[f] + ' es ' + (s < 0 ? 'negativa' : 'positiva') + como + ': ' +
      f + NB + grados(n) + ' = ' + (s < 0 ? MIN : '') + f + NB + grados(r) + ' = <b>' + exacto(v) + '</b>.';
  }
  // Los pasos del valor de f en n grados (de 0 a 359).
  function cuentaValor(f, n, corto) {
    return n % 90 === 0 ? [cuentaEje(f, n)] : [cuentaReferencia(n, corto), cuentaSigno(f, n, corto)];
  }
  // Las opciones falsas del valor de f en n grados (de 0 a 359). tail: los pasos, para cada explicación.
  function falsasValor(f, n, tail) {
    var fijas = [], otras = [], respaldo = [];
    var v = valorDe(f, n), p = PAREJA[f], vp = valorDe(p, n), ang = grados(n);
    var pareja = { val: valor(vp), err: 'Ése es ' + p + NB + ang + ': ' + DEF[f] + tail };
    if (n % 90 === 0) {
      var ab = ABAJO[f], vAb = EJES[n][ab];
      if (v === null) {
        fijas.push({ val: valor(ex(0)), err: 'Donde hay asíntota, la función no existe: no vale 0.' + tail });
        otras.push({ val: INF, err: '∞ no es un número: cerca de ' + ang + ' la gráfica se dispara, pero ahí no tiene valor.' + tail });
        otras.push(pareja);
        respaldo.push({ val: valor(ex(1)), err: 'Ahí ' + ab + NB + ang + ' = 0, y no se puede dividir entre 0.' + tail });
        respaldo.push({ val: valor(ex(-1)), err: 'Ahí ' + ab + NB + ang + ' = 0, y no se puede dividir entre 0.' + tail });
      } else {
        fijas.push({ val: NE, err: 'Sí existe: ' + ab + NB + ang + ' = ' + num(vAb) + ', no 0.' + tail });
        if (v.n !== 0) otras.push({ val: valor(neg(v)), err: 'El signo lo pone el punto: ' + ab + NB + ang + ' = ' + num(vAb) + '.' + tail });
        if (v.n !== 0) otras.push({ val: valor(ex(0)), err: MAYUS[f] + ' es uno entre algo: nunca vale 0.' + tail });
        otras.push(pareja);
        respaldo.push({ val: INF, err: '∞ no es un número, y ahí ' + ab + NB + ang + ' = ' + num(vAb) + ': sí existe.' + tail });
        respaldo.push({ val: valor(ex(1)), err: 'Fíjate en el punto del eje.' + tail });
        respaldo.push({ val: valor(ex(-1)), err: 'Fíjate en el punto del eje.' + tail });
      }
    } else {
      var q = cuadrante(n), r = referencia(n), s = signoDe(f, q);
      fijas.push({ val: valor(neg(v)), err: 'El signo lo pone el cuadrante.' + tail });
      otras.push(pareja);
      otras.push({ val: valor(conSigno(valorDe(f, 90 - r), s)), err: 'El ángulo de referencia se mide hasta el eje horizontal, no hasta el vertical.' + tail });
      if (f === 'sec' || f === 'csc') {
        otras.push({ val: valor(senCos(ABAJO[f], n)), err: 'Ése es ' + ABAJO[f] + NB + ang + '; ' + NOMBRE[f] + ' es uno entre él.' + tail });
      }
      respaldo.push({ val: valor(neg(vp)), err: 'Ése es ' + p + NB + ang + ' con el signo cambiado: ' + DEF[f] + tail });
      [30, 45, 60].forEach(function (w) {
        if (w !== r) respaldo.push({ val: valor(conSigno(valorDe(f, w), s)), err: 'Ése es el valor de ' + w + '°; la referencia es ' + r + '°.' + tail });
      });
    }
    return { fijas: fijas, otras: otras, respaldo: respaldo };
  }

  /* ---------- ot-valores ---------- */
  var NOT = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
  function angulos(desde, hasta) {
    var out = [];
    for (var v = Math.floor(desde / 360) * 360; v <= hasta; v += 360) {
      NOT.forEach(function (n) { var g = v + n; if (g >= desde && g <= hasta) out.push(g); });
    }
    return out;
  }
  var ANGULOS = {
    1: { gr: angulos(-360, 720), rad: angulos(0, 720) },
    2: { gr: angulos(-360, 720), rad: angulos(-360, 720) },
    3: { gr: angulos(-720, 1080), rad: angulos(-720, 1080) }
  };
  function armaValor(nivel) {
    var enRad = coin(nivel === 1 ? 0.35 : 0.5);
    var g = azar(enRad ? ANGULOS[nivel].rad : ANGULOS[nivel].gr);
    var f = azar(FUNS), n = mod360(g), corto = nivel === 2;
    var ang = enRad ? piFrac(g, 180) : grados(g);
    var pasos = [];
    if (enRad && g !== 0) pasos.push(ang + ' = ' + grados(g) + '.');
    pasos.push(cuentaVuelta(g));
    pasos = pasos.concat(cuentaValor(f, n, corto)).filter(Boolean);
    return armar(conArg(f, ang), valor(valorDe(f, n)), falsasValor(f, n, cola(pasos)), {
      ask: 'Calcula', pasos: pasos,
      datos: { tipo: 'valor', f: f, g: g, enRad: enRad, claves: ['val:' + f + ',' + g] }
    });
  }

  /* ---------- ot-graficas: y = f(Bx) ---------- */
  var B_GRAF = {
    1: [[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1]],
    2: [[2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [1, 2], [1, 3], [1, 4]],
    3: [[2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [8, 1], [1, 2], [1, 3], [1, 4], [2, 3], [3, 2], [3, 4], [4, 3]]
  };
  function bClave(B) { return B[1] === 1 ? String(B[0]) : B[0] + '/' + B[1]; }
  function bVal(B) { return B[1] === 1 ? String(B[0]) : fr(B[0], B[1]); }
  function esUno(B) { return B[0] === 1 && B[1] === 1; }
  // Bx como se escribe: «3x», «x», «x» sobre «2», «2x» sobre «3».
  function bx(B) { var a = (B[0] === 1 ? '' : B[0]) + 'x'; return B[1] === 1 ? a : fr(a, B[1]); }
  // «tan x», «tan(3x)».
  function fx(f, B) { return esUno(B) ? f + NB + 'x' : f + '(' + bx(B) + ')'; }
  function funB(f, B) { return ecu('y = ' + fx(f, B)); }
  // Una fracción de π dividida entre B (o multiplicada por B).
  function entreB(q, B) { return fq(q[0] * B[1], q[1] * B[0]); }
  function porB(q, B) { return fq(q[0] * B[0], q[1] * B[1]); }
  function xPi(q) { return { k: 'xp:' + qTxt(q), h: 'x = ' + piQ(q) }; }
  function pPi(q) { return { k: 'p:' + qTxt(q), h: piQ(q) }; }
  var T0 = { tan: [1, 1], cot: [1, 1], sec: [2, 1], csc: [2, 1] };     // el periodo, en π
  var ASI = { tan: [1, 2], cot: [1, 1], sec: [1, 2], csc: [1, 1] };     // la primera asíntota a la derecha del 0
  var CERO = { tan: [1, 1], cot: [1, 2] };                              // el primer cero a la derecha del 0
  var TOCA = { tan: { '1': [1, 4], '-1': [3, 4] }, cot: { '1': [1, 4], '-1': [3, 4] },
    sec: { '1': [2, 1], '-1': [1, 1] }, csc: { '1': [1, 2], '-1': [3, 2] } };
  var RANGOS = {
    todos: vTxt('todos los reales', 'rg:todos'),
    fuera: vTxt('y ≤ ' + MIN + '1 o y ≥ 1', 'rg:fuera'),
    dentro: vTxt('[' + MIN + '1, 1]', 'rg:dentro'),
    arriba: vTxt('y ≥ 1', 'rg:arriba')
  };
  // «3x = π/2, o sea, x = π/6» (con B = 1, sólo «x = π/2»).
  function despeja(B, q) {
    var x = entreB(q, B);
    return esUno(B) ? 'x = <b>' + piQ(x) + '</b>' : bx(B) + ' = ' + piQ(q) + ', o sea, x = <b>' + piQ(x) + '</b>';
  }

  function armaGraficas(nivel) {
    var f = azar(FUNS), B = azar(B_GRAF[nivel]);
    var pide = sorteo([['periodo', 2], ['asintota', 2], ['cero', 1.2], ['toca', 1.6], ['rango', 0.5], ['valor', 2.2]]);
    if (pide === 'rango' && esUno(B)) pide = 'periodo';
    var enun = funB(f, B), conSen = ABAJO[f] === 'sen', tan = f === 'tan' || f === 'cot';
    var pasos = [], correcta, fijas = [], otras = [], respaldo = [], ask, clave = 'gr:' + f + ',' + bClave(B) + ',';
    var nombreB = esUno(B) ? '' : '; con B = ' + bVal(B) + ', se divide entre ' + bVal(B);
    var ignora = esUno(B) ? null : 'Ése es el de y = ' + f + NB + 'x; con ' + bx(B) + ' adentro, se divide entre ' + bVal(B) + '.';
    var multiplica = esUno(B) ? null : 'Multiplicaste por ' + bVal(B) + '; se divide entre ' + bVal(B) + '.';
    var tail;
    if (pide === 'periodo') {
      var T = entreB(T0[f], B);
      ask = 'Su periodo';
      pasos.push('El periodo de ' + NOMBRE[f] + ' es ' + piQ(T0[f]) + nombreB + ': <b>' + piQ(T) + '</b>.');
      tail = cola(pasos);
      correcta = pPi(T);
      fijas.push(tan ? { val: pPi(entreB([2, 1], B)), err: 'Ése sería con 2π, como el seno; ' + NOMBRE[f] + ' se repite cada π.' + tail }
        : { val: pPi(entreB([1, 1], B)), err: 'Ése sería con π, como la tangente; ' + NOMBRE[f] + ' se repite cada 2π, como ' + (conSen ? 'el seno' : 'el coseno') + '.' + tail });
      if (multiplica) otras.push({ val: pPi(porB(T0[f], B)), err: multiplica + tail });
      if (ignora) otras.push({ val: pPi(T0[f]), err: ignora + tail });
      otras.push({ val: pPi(entreB(fq(T0[f][0], 2 * T0[f][1]), B)), err: 'Ése es medio periodo: de una asíntota a la siguiente hay ' + piQ(T) + '.' + tail });
      respaldo.push({ val: pPi(porB(tan ? [2, 1] : [1, 1], B)), err: 'El periodo de ' + NOMBRE[f] + ' es ' + piQ(T0[f]) + ', y se divide entre B.' + tail });
      respaldo.push({ val: pPi(entreB(fq(T0[f][0], 4 * T0[f][1]), B)), err: 'El periodo de ' + NOMBRE[f] + ' es ' + piQ(T0[f]) + ', y se divide entre B.' + tail });
      respaldo.push({ val: vTxt('no tiene', 'sin-periodo'), err: 'Sí tiene: aunque tenga asíntotas, sus ramas se repiten cada ' + piQ(T) + '.' + tail });
    } else if (pide === 'asintota') {
      var a = entreB(ASI[f], B);
      ask = 'Su primera asíntota a la derecha del origen';
      pasos.push(MAYUS[f] + ' no existe donde ' + (conSen ? 'el seno' : 'el coseno') + ' vale 0: ' + despeja(B, ASI[f]) + '.');
      tail = cola(pasos);
      correcta = xPi(a);
      var otro = conSen ? [1, 2] : [1, 1];      // donde lo de abajo no vale 0, pero lo de arriba sí (o donde vale ±1)
      fijas.push({ val: xPi(entreB(otro, B)), err: (tan ? 'Ahí ' + NOMBRE[f] + ' vale 0: lo que vale 0 es lo de arriba, no lo de abajo.'
        : 'Ahí ' + (conSen ? 'el seno vale 1 y ' + NOMBRE[f] + ' vale 1' : 'el coseno vale ' + MIN + '1 y ' + NOMBRE[f] + ' vale ' + MIN + '1') + ': sí existe.') + tail });
      if (ignora) otras.push({ val: xPi(ASI[f]), err: ignora + tail });
      if (multiplica) otras.push({ val: xPi(porB(ASI[f], B)), err: multiplica + tail });
      otras.push({ val: xPi(entreB([1, 4], B)), err: 'Ahí ' + (tan ? NOMBRE[f] + ' vale 1' : (conSen ? 'el seno' : 'el coseno') + ' vale ' + fr(raiz(1, 2), 2)) + ': sí existe.' + tail });
      respaldo.push({ val: xPi(entreB([3, 4], B)), err: 'Ahí sí existe.' + tail });
    } else if (pide === 'cero') {
      ask = 'Su primer cero a la derecha del origen';
      if (tan) {
        var c0 = entreB(CERO[f], B);
        pasos.push(MAYUS[f] + ' vale 0 donde ' + (f === 'tan' ? 'el seno' : 'el coseno') + ' vale 0: ' + despeja(B, CERO[f]) + '.');
        tail = cola(pasos);
        correcta = xPi(c0);
        fijas.push({ val: xPi(entreB(ASI[f], B)), err: 'Ahí está una asíntota: lo de abajo vale 0 y ' + NOMBRE[f] + ' no existe.' + tail });
        if (ignora) otras.push({ val: xPi(CERO[f]), err: ignora + tail });
        if (multiplica) otras.push({ val: xPi(porB(CERO[f], B)), err: multiplica + tail });
        otras.push({ val: xPi(entreB([1, 4], B)), err: 'Ahí ' + NOMBRE[f] + ' vale 1, no 0.' + tail });
        respaldo.push({ val: xPi(entreB([3, 4], B)), err: 'Ahí ' + NOMBRE[f] + ' vale ' + MIN + '1, no 0.' + tail });
      } else {
        pasos.push(MAYUS[f] + ' es uno entre ' + (conSen ? 'el seno' : 'el coseno') + ': uno entre algo <b>nunca vale 0</b>.');
        tail = cola(pasos);
        correcta = vTxt('nunca vale 0', 'nunca');
        fijas.push({ val: xPi(entreB(ASI[f], B)), err: 'Ahí ' + (conSen ? 'el seno' : 'el coseno') + ' vale 0: ' + NOMBRE[f] + ' no existe; ahí está una asíntota.' + tail });
        otras.push({ val: xPi(entreB(TOCA[f]['-1'], B)), err: 'Ahí ' + NOMBRE[f] + ' vale ' + MIN + '1, no 0.' + tail });
        otras.push({ val: xPi(entreB(TOCA[f]['1'], B)), err: 'Ahí ' + NOMBRE[f] + ' vale 1, no 0.' + tail });
        respaldo.push({ val: xPi(entreB([1, 4], B)), err: 'Ahí vale ' + raiz(1, 2) + ', no 0.' + tail });
      }
    } else if (pide === 'toca') {
      var w = coin() ? '1' : '-1', t = entreB(TOCA[f][w], B), ow = w === '1' ? '-1' : '1';
      ask = 'Dónde vale ' + num(+w) + ' por primera vez a la derecha del origen';
      pide = 'toca' + w;
      var lado = tan ? '' : fx(ABAJO[f], B) + ' = ' + num(+w) + ': ';
      pasos.push(fx(f, B) + ' = ' + num(+w) + ' donde ' + lado + (esUno(B) ? 'x = <b>' + piQ(t) + '</b>.'
        : bx(B) + ' = ' + piQ(TOCA[f][w]) + ', o sea, x = <b>' + piQ(t) + '</b>.'));
      if (f === 'sec' && w === '1') pasos.push('En x = 0 también vale 1, pero no está a la derecha del origen.');
      tail = cola(pasos);
      correcta = xPi(t);
      fijas.push({ val: xPi(entreB(TOCA[f][ow], B)), err: 'Ahí vale ' + num(+ow) + ', no ' + num(+w) + '.' + tail });
      if (ignora) otras.push({ val: xPi(TOCA[f][w]), err: ignora + tail });
      if (multiplica) otras.push({ val: xPi(porB(TOCA[f][w], B)), err: multiplica + tail });
      otras.push({ val: xPi(entreB(ASI[f], B)), err: 'Ahí está una asíntota: ' + NOMBRE[f] + ' no existe.' + tail });
      if (tan) respaldo.push({ val: xPi(entreB(CERO[f], B)), err: 'Ahí ' + NOMBRE[f] + ' vale 0.' + tail });
      respaldo.push({ val: xPi(entreB(fq(TOCA[f][w][0], 2 * TOCA[f][w][1]), B)), err: 'Ahí no vale ' + num(+w) + '.' + tail });
    } else if (pide === 'rango') {
      ask = 'Su rango';
      if (tan) {
        pasos.push('Cada rama de ' + NOMBRE[f] + ' toma todos los valores: su rango son <b>todos los reales</b>. B no lo cambia.');
        tail = cola(pasos);
        correcta = RANGOS.todos;
        fijas.push({ val: RANGOS.dentro, err: 'Ése es el del seno y el coseno; cada rama de ' + NOMBRE[f] + ' va sin fin hacia arriba y hacia abajo.' + tail });
        otras.push({ val: RANGOS.fuera, err: 'Ése es el de la secante y la cosecante.' + tail });
        if (B[1] === 1) otras.push({ val: vTxt('[' + MIN + B[0] + ', ' + B[0] + ']', 'rg:B' + B[0]), err: 'B cambia el periodo, no el rango.' + tail });
        respaldo.push({ val: RANGOS.arriba, err: 'Toma todos los valores, también los negativos.' + tail });
      } else {
        pasos.push(MAYUS[f] + ' nunca vale entre ' + MIN + '1 y 1: su rango es <b>y ≤ ' + MIN + '1 o y ≥ 1</b>. B no lo cambia.');
        tail = cola(pasos);
        correcta = RANGOS.fuera;
        fijas.push({ val: RANGOS.dentro, err: 'Ése es el ' + (conSen ? 'del seno' : 'del coseno') + '; ' + NOMBRE[f] + ' toma justo lo que él no toma, más el 1 y el ' + MIN + '1.' + tail });
        otras.push({ val: RANGOS.todos, err: 'Ése es el de la tangente y la cotangente.' + tail });
        otras.push({ val: RANGOS.arriba, err: 'Las ramas que van hacia abajo también cuentan.' + tail });
        if (B[1] === 1) respaldo.push({ val: vTxt('[' + MIN + B[0] + ', ' + B[0] + ']', 'rg:B' + B[0]), err: 'B cambia el periodo, no el rango.' + tail });
      }
    } else {
      // su valor en un punto: Bx cae en un notable
      var th = azar(NOT.slice(1)), x0 = fq(th * B[1], 180 * B[0]);
      ask = 'Su valor exacto';
      // en el celular puede bajar de renglón después de la coma, nunca a media ecuación
      enun = ecu('y = ' + fx(f, B)) + ', en' + NB + ecu('x = ' + piQ(x0));
      pide = 'valor:' + qTxt(x0);
      pasos.push(esUno(B) ? piQ(x0) + ' = ' + grados(th) + '.' : 'En x = ' + piQ(x0) + ', ' + bx(B) + ' = ' + piFrac(th, 180) + ' = ' + grados(th) + '.');
      pasos = pasos.concat(cuentaValor(f, th, nivel === 2));
      tail = cola(pasos);
      correcta = valor(valorDe(f, th));
      var gr = falsasValor(f, th, tail);
      fijas = gr.fijas; otras = gr.otras; respaldo = gr.respaldo;
      // Sin multiplicar por B: el valor en x, si x es un notable.
      var x0g = th / (B[0] / B[1]);
      if (!esUno(B) && x0g === Math.round(x0g) && (x0g % 30 === 0 || x0g % 45 === 0)) {
        otras.push({ val: valor(valorDe(f, mod360(x0g))), err: 'Te faltó multiplicar por ' + bVal(B) + ': en x = ' + piQ(x0) + ', ' + bx(B) + ' = ' + piFrac(th, 180) + '.' + tail });
      }
    }
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: ask, pasos: pasos,
      datos: { tipo: 'grafica', f: f, B: B, pide: pide, claves: [clave + pide] }
    });
  }

  /* ---------- ot-desfase: y = A sen(Bx + C) + D ---------- */
  var B_DES = { 1: [[1, 1], [2, 1], [3, 1]], 2: [[1, 1], [2, 1], [3, 1], [4, 1]],
    3: [[1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [1, 3], [2, 3], [3, 2]] };
  var C_DES = { 1: [[1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [1, 1]],
    2: [[1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [5, 6], [1, 1]],
    3: [[1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [5, 6], [1, 1], [4, 3], [3, 2]] };
  function coefA(A) { return A === 1 ? '' : A === -1 ? MIN : num(A) + NB; }
  // «3x + π», «x − π/3»
  function adentro(B, C) { return bx(B) + (C[0] < 0 ? ' ' + MIN + ' ' : ' + ') + piQ([Math.abs(C[0]), C[1]]); }
  function funDes(f, A, B, C, D) {
    return ecu('y = ' + coefA(A) + f + '(' + adentro(B, C) + ')' + (D ? (D < 0 ? ' ' + MIN + ' ' : ' + ') + Math.abs(D) : ''));
  }
  function dirTxt(q) { return piQ([Math.abs(q[0]), q[1]]) + ' a la ' + (q[0] > 0 ? 'derecha' : 'izquierda'); }
  function desfase(q) { return { k: 'd:' + qTxt(q), h: dirTxt(q) }; }
  function entero(v) { return { k: 'n:' + v, h: num(v) }; }
  function rango(lo, hi) { return { k: 'rg:' + lo + ',' + hi, h: '[' + num(lo) + ', ' + num(hi) + ']' }; }

  function armaDesfase(nivel) {
    var f = azar(['sen', 'cos']);
    var pide = sorteo([['amplitud', 1], ['periodo', 1], ['desfase', 2.2], ['rango', 1.5]]);
    var A = rint(1, nivel === 3 ? 6 : 5) * (nivel > 1 && coin(0.35) ? -1 : 1);
    var B = azar(B_DES[nivel]), c = azar(C_DES[nivel]), C = [c[0] * (coin() ? 1 : -1), c[1]];
    var D = nivel === 1 ? (coin(0.3) ? azar([-3, -2, -1, 1, 2, 3]) : 0) : rint(nivel === 2 ? -4 : -5, nivel === 2 ? 4 : 5);
    if (pide === 'rango' && D === 0 && coin(0.6)) D = azar([-3, -2, -1, 1, 2, 3]);
    // El desfase sin B (B = 1) y sin A (|A| = 1) sólo tendría el signo al revés como error: A crece.
    if (pide === 'desfase' && esUno(B) && Math.abs(A) === 1) A = A * rint(2, 5);
    var a = Math.abs(A), d = fq(-C[0] * B[1], C[1] * B[0]);
    var enun = funDes(f, A, B, C, D);
    var pasos = [], correcta, fijas = [], otras = [], respaldo = [], ask, tail;
    var periodo = entreB([2, 1], B);
    if (pide === 'amplitud') {
      ask = 'Su amplitud';
      pasos.push('La amplitud es |A| = ' + (A < 0 ? '|' + num(A) + '| = ' : '') + '<b>' + a + '</b>. C y D no la cambian.');
      tail = cola(pasos);
      correcta = entero(a);
      if (A < 0) fijas.push({ val: entero(A), err: 'El signo de A voltea la onda, pero la amplitud es su altura: |A|.' + tail });
      otras.push({ val: entero(2 * a), err: 'Ésa es la altura de la cresta al valle; la amplitud es la mitad.' + tail });
      if (D) otras.push({ val: entero(D), err: 'D sube o baja la onda; no cambia su altura.' + tail });
      if (D) otras.push({ val: entero(D + a), err: 'Ése es el valor más alto, D + |A|; la amplitud se mide desde el centro.' + tail });
      if (B[1] === 1 && !esUno(B)) otras.push({ val: entero(B[0]), err: 'B cambia el periodo, no la altura.' + tail });
      respaldo.push({ val: entero(1), err: 'Ésa es la de y = ' + f + NB + 'x; A la cambia.' + tail });
      respaldo.push({ val: entero(a + 1), err: 'La amplitud es |A|.' + tail });
      respaldo.push({ val: entero(a + 2), err: 'La amplitud es |A|.' + tail });
    } else if (pide === 'periodo') {
      ask = 'Su periodo';
      var cuentaT = esUno(B) ? '' : (B[1] === 1 ? fr('2π', B[0]) : '2π ÷ ' + bVal(B)) + ' = ';
      if (B[1] === 1 && piQ(periodo) === fr('2π', B[0])) cuentaT = '';
      pasos.push('El periodo es ' + fr('2π', 'B') + ' = ' + cuentaT + '<b>' + piQ(periodo) + '</b>. C y D no lo cambian.');
      tail = cola(pasos);
      correcta = pPi(periodo);
      fijas.push({ val: pPi(entreB([1, 1], B)), err: 'Ése sería con π, como la tangente; el seno y el coseno se repiten cada 2π.' + tail });
      if (!esUno(B)) otras.push({ val: pPi(porB([2, 1], B)), err: 'Multiplicaste por B; se divide entre B.' + tail });
      if (!esUno(B)) otras.push({ val: pPi([2, 1]), err: 'Ése es el de y = ' + f + NB + 'x; B lo cambia.' + tail });
      otras.push({ val: pPi([Math.abs(d[0]), d[1]]), err: 'Ése es el desfase: dice dónde empieza la onda, no cuánto mide.' + tail });
      respaldo.push({ val: pPi(entreB([4, 1], B)), err: 'El periodo es 2π entre B.' + tail });
      respaldo.push({ val: pPi(entreB([1, 2], B)), err: 'El periodo es 2π entre B.' + tail });
    } else if (pide === 'desfase') {
      ask = 'Su desfase';
      var negC = [-C[0], C[1]];
      pasos.push('Lo de adentro vale 0: ' + adentro(B, C) + ' = 0, así que ' + (esUno(B) ? '' : bx(B) + ' = ' + piQ(negC) + ' y ') + 'x = ' + piQ(d) + '.');
      pasos.push('Sale ' + (d[0] > 0 ? 'positivo' : 'negativo') + ': la onda se recorre <b>' + dirTxt(d) + '</b>.');
      tail = cola(pasos);
      correcta = desfase(d);
      fijas.push({ val: desfase([-d[0], d[1]]), err: 'El signo se voltea: el desfase es donde lo de adentro vale 0.' + tail });
      if (!esUno(B)) {
        otras.push({ val: desfase(fq(negC[0], negC[1])), err: 'No dividiste entre B.' + tail });
        otras.push({ val: desfase(fq(C[0], C[1])), err: 'No dividiste entre B, y el signo se voltea.' + tail });
        otras.push({ val: desfase(fq(negC[0] * B[0], negC[1] * B[1])), err: 'Multiplicaste por B; se divide entre B.' + tail });
      }
      if (a !== 1 && !(B[1] === 1 && B[0] === a)) {
        otras.push({ val: desfase(fq(negC[0], negC[1] * a)), err: 'Dividiste entre A; se divide entre B, el que multiplica a x.' + tail });
        respaldo.push({ val: desfase(fq(C[0], C[1] * a)), err: 'Dividiste entre A, y el signo se voltea.' + tail });
      }
    } else {
      ask = 'Su rango';
      var lo = D - a, hi = D + a;
      pasos.push('El centro está en y = ' + num(D) + ' y la amplitud es ' + a + (D ? ': de ' + num(D) + ' ' + MIN + ' ' + a + ' = ' + num(lo) + ' a ' + num(D) + ' + ' + a + ' = ' + num(hi) + '.' : ': de ' + num(lo) + ' a ' + num(hi) + '.'));
      pasos.push('Su rango es <b>[' + num(lo) + ', ' + num(hi) + ']</b>.');
      tail = cola(pasos);
      correcta = rango(lo, hi);
      if (D) {
        fijas.push({ val: rango(-a, a), err: 'Te faltó D: sube (o baja) toda la onda.' + tail });
        otras.push({ val: rango(-D - a, -D + a), err: 'El centro está en y = D, con su signo: ' + num(D) + '.' + tail });
      } else {
        otras.push({ val: rango(0, a), err: 'La onda también baja: va de ' + num(-a) + ' a ' + a + '.' + tail });
      }
      if (a !== 1) otras.push({ val: rango(D - 1, D + 1), err: 'Te faltó A: la onda sube ' + a + ' sobre su centro y baja ' + a + ' bajo él.' + tail });
      otras.push({ val: rango(D - 2 * a, D + 2 * a), err: 'La amplitud es ' + a + ': la onda sube ' + a + ' sobre su centro, no ' + 2 * a + '.' + tail });
      respaldo.push({ val: rango(D - a + 1, D + a + 1), err: 'El centro está en y = ' + num(D) + '.' + tail });
      respaldo.push({ val: rango(D - a - 1, D + a - 1), err: 'El centro está en y = ' + num(D) + '.' + tail });
    }
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      ask: ask, pasos: pasos,
      datos: { tipo: 'desfase', f: f, A: A, B: B, C: C, D: D, pide: pide,
        claves: ['df:' + f + ',' + A + ',' + bClave(B) + ',' + qTxt(C) + ',' + D] }
    });
  }

  /* ---------- ot-ideas: de concepto ---------- */
  var IDEAS = [
    { id: 'periodo-pi', niveles: [1, 2, 3], ask: 'Cuál es', enun: 'Tiene periodo π: sus ramas se repiten cada media vuelta.',
      bien: 'La tangente', mal: [
        ['La secante', 'La secante se repite cuando el coseno se repite: su periodo es 2π.'],
        ['El seno', 'El seno da una onda completa en 2π.'],
        ['La cosecante', 'La cosecante se repite cuando el seno se repite: su periodo es 2π.']],
      paso: 'La tangente y la cotangente tienen periodo π; el seno, el coseno, la secante y la cosecante, 2π.' },
    { id: 'nunca-entre', niveles: [1, 2, 3], ask: 'Cuál es', enun: 'Nunca vale entre ' + MIN + '1 y 1.',
      bien: 'La secante', mal: [
        ['La tangente', 'La tangente toma todos los valores: tan 0 = 0.'],
        ['El coseno', 'El coseno siempre está entre ' + MIN + '1 y 1.'],
        ['La cotangente', 'La cotangente toma todos los valores: cot 90° = 0.']],
      paso: 'La secante es uno entre el coseno, que está entre ' + MIN + '1 y 1: vale ' + MIN + '1 o menos, o 1 o más.' },
    { id: 'nunca-cero', niveles: [2, 3], ask: 'Cuál es', enun: 'Nunca vale 0.',
      bien: 'La cosecante', mal: [
        ['La cotangente', 'La cotangente vale 0 donde el coseno vale 0: cot 90° = 0.'],
        ['El seno', 'El seno vale 0 en 0, π, 2π, …'],
        ['La tangente', 'La tangente vale 0 donde el seno vale 0: tan 0 = 0.']],
      paso: 'La cosecante es uno entre el seno: uno entre algo nunca da 0.' },
    { id: 'tan90', niveles: [1, 2, 3], ask: 'Por qué', enun: 'tan 90° no existe',
      bien: 'Porque cos 90° = 0', mal: [
        ['Porque sen 90° = 0', 'sen 90° = 1. La tangente es el seno entre el coseno: lo de abajo es el coseno.'],
        ['Porque tan 90° = ∞', '∞ no es un número: cerca de 90° la tangente se dispara, pero en 90° no tiene valor.'],
        ['Porque tan 90° = 0', 'Si valiera 0, existiría.']],
      paso: 'tan 90° = ' + fr('sen 90°', 'cos 90°', true, true) + ' = ' + fr(1, 0) + ': no se puede dividir entre 0.' },
    { id: 'se-tocan', niveles: [1, 2, 3], ask: 'Dónde se tocan', enun: 'Las gráficas del coseno y de la secante.',
      bien: 'Donde el coseno vale 1 o ' + MIN + '1', mal: [
        ['Donde el coseno vale 0', 'Ahí la secante no existe: tiene una asíntota.'],
        ['En ningún lado', 'Sí se tocan: cos 0 = 1 y sec 0 = 1.'],
        ['Donde el coseno vale ' + fr(1, 2), 'Ahí la secante vale 2: uno entre un medio.']],
      paso: 'Uno entre 1 es 1, y uno entre ' + MIN + '1 es ' + MIN + '1: ahí la secante vale lo mismo que el coseno.' },
    { id: 'que-es-sec', niveles: [1, 2, 3], ask: 'Qué es', enun: 'sec x',
      bien: 'Uno entre el coseno de x', mal: [
        ['Uno entre el seno de x', 'Ésa es la cosecante, csc x.'],
        ['El arco coseno de x', 'El arco coseno es otra función: da el ángulo que tiene ese coseno.'],
        ['El coseno de uno entre x', 'La secante es uno entre el coseno, no el coseno de uno entre x.']],
      paso: 'sec x = ' + fr(1, 'cos x', false, true) + '.' },
    { id: 'que-es-tan', niveles: [1, 2, 3], ask: 'Qué es', enun: 'tan x',
      bien: 'El seno de x entre el coseno de x', mal: [
        ['El coseno de x entre el seno de x', 'Ésa es la cotangente, cot x.'],
        ['Uno entre el coseno de x', 'Ésa es la secante, sec x.'],
        ['El seno de x por el coseno de x', 'Es un cociente, no un producto.']],
      paso: 'tan x = ' + fr('sen x', 'cos x', true, true) + '.' },
    { id: 'asintotas-cot', niveles: [2, 3], ask: 'Dónde tiene sus asíntotas', enun: 'La cotangente.',
      bien: 'Donde el seno vale 0', mal: [
        ['Donde el coseno vale 0', 'Ésas son las de la tangente; ahí la cotangente vale 0.'],
        ['Donde la cotangente vale 0', 'Donde vale 0, existe; las asíntotas están donde no existe.'],
        ['No tiene', 'Sí tiene: donde el seno vale 0, no existe.']],
      paso: 'cot x = ' + fr('cos x', 'sen x', true, true) + ': donde el seno vale 0 (en 0, π, 2π, …) no existe.' },
    { id: 'rama-tan', niveles: [1, 2, 3], ask: 'Cómo es cada rama', enun: 'La gráfica de la tangente, entre dos asíntotas.',
      bien: 'Sube siempre', mal: [
        ['Baja siempre', 'Así son las de la cotangente.'],
        ['Tiene forma de U', 'Así son las de la secante y la cosecante.'],
        ['Sube y baja como una onda', 'Así son el seno y el coseno.']],
      paso: 'Cada rama de la tangente viene desde abajo, pasa por 0 y sube sin fin junto a la asíntota.' },
    { id: 'desfase-cambia', niveles: [1, 2, 3], ask: 'Qué cambia', enun: 'De y = sen x a y = sen(x ' + MIN + ' ' + fr('π', 4) + ').',
      bien: 'Dónde empieza la onda', mal: [
        ['Su amplitud', 'El desfase sólo recorre la onda: sigue subiendo hasta 1.'],
        ['Su periodo', 'El desfase sólo recorre la onda: sigue midiendo 2π.'],
        ['La altura de su centro', 'Eso lo cambia un número sumado afuera, no uno adentro.']],
      paso: 'Lo de adentro vale 0 en x = ' + fr('π', 4) + ': la onda empieza ahí, ' + fr('π', 4) + ' a la derecha. La amplitud y el periodo no cambian.' },
    { id: 'numero-afuera', niveles: [2, 3], ask: 'Qué hace el 3', enun: 'En y = sen x + 3.',
      bien: 'Sube la onda 3 unidades', mal: [
        ['La recorre 3 a la derecha', 'Eso lo hace un número adentro: y = sen(x ' + MIN + ' 3).'],
        ['Cambia su amplitud a 3', 'Eso lo hace un número que multiplica: y = 3 sen x.'],
        ['Cambia su periodo', 'El periodo sólo lo cambia el número que multiplica a x.']],
      paso: 'Un número sumado afuera sube la onda: su centro queda en y = 3 y su rango es [2, 4].' },
    { id: 'cos-desfase', niveles: [2, 3], ask: 'Cuál es la misma onda', enun: 'y = cos x',
      bien: 'y = sen(x + ' + fr('π', 2) + ')', mal: [
        ['y = sen(x ' + MIN + ' ' + fr('π', 2) + ')', 'Ésa va ' + fr('π', 2) + ' a la derecha: es la del coseno, volteada.'],
        ['y = sen x + ' + fr('π', 2), 'Ésa sube la onda; no la recorre.'],
        ['y = sen(2x)', 'Ésa tiene periodo π.']],
      paso: 'x + ' + fr('π', 2) + ' = 0 da x = ' + MIN + fr('π', 2) + ': el coseno es el seno recorrido ' + fr('π', 2) + ' a la izquierda.' }
  ];
  function armaIdeas(nivel) {
    var lista = IDEAS.filter(function (d) { return d.niveles.indexOf(nivel) >= 0; });
    var d = azar(lista), paso = [d.paso], tail = cola(paso);
    return armar(d.enun, vTxt(d.bien, d.id + ':bien'), {
      fijas: d.mal.map(function (x, i) { return { val: vTxt(x[0], d.id + ':' + i), err: x[1] + tail }; })
    }, {
      ask: d.ask, texto: true, pasos: paso,
      datos: { tipo: 'idea', id: d.id, claves: ['texto:' + d.id] }
    });
  }

  M.GENERADORES['ot-valores'] = sinRepetir(armaValor);
  M.GENERADORES['ot-graficas'] = sinRepetir(armaGraficas);
  M.GENERADORES['ot-desfase'] = sinRepetir(armaDesfase);
  M.GENERADORES['ot-ideas'] = sinRepetir(armaIdeas);
})();
