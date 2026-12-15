/*
 * ejercicios-leyes-senos-cosenos.js — generadores de la semana 12 (Matemáticas): los ángulos de 90° a
 * 180°, la ley de senos y la ley de cosenos, para la práctica sin fin y el reto.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después
 * de él. Cuatro generadores, con tres niveles cada uno:
 *
 *   lsc-angulos  el seno y el coseno de 90°, 120°, 135° y 150°. Nivel 1: el valor (cos 120°) y un múltiplo
 *                (8 cos 120°); nivel 2: también el término de la ley de cosenos, −2 · a · b · cos C con
 *                60°, 90° o 120°, y el ángulo entre 0° y 180° que tiene un coseno dado; nivel 3: el término
 *                con 30°, 45°, 135° y 150° (con √2 y √3) y el ángulo obtuso que tiene un seno dado. Los
 *                errores: quitarle el signo al coseno, ponérselo al seno, tomar la otra razón, confundir
 *                120° con 150°, olvidar el 2 de abajo, dividir en vez de multiplicar, el menos por menos,
 *                olvidar el 2 del término, cos 90° = 1 y quedarse con el ángulo agudo.
 *   lsc-senos    dos ángulos y un lado. Nivel 1: lo que vale a/sen A, y un lado cuando el ángulo de
 *                enfrente ya se conoce (con resultados enteros o con √2 y √3); nivel 2: los resultados
 *                pueden quedar con fracción (racionalizados); nivel 3: el ángulo de enfrente del lado que
 *                buscas o del que conoces falta y sale con 180°. Los errores: voltear la proporción, creer
 *                que los lados son proporcionales a los ángulos, multiplicar los senos, sen 120° = ½, olvidar
 *                el 2 y restar sólo un ángulo de 180°.
 *   lsc-cosenos  el tercer lado con dos lados y el ángulo entre ellos (60° o 120°: ternas como 3-5-7 y 5-7-8,
 *                multiplicadas, y los isósceles de 120°, que dan k√3), y un ángulo con los tres lados.
 *                Nivel 1: el tercer lado; nivel 2: también el ángulo de 60° o 120°; nivel 3: también un
 *                ángulo que no está en la tabla, que se deja como cos⁻¹(p/q). Los errores: usar Pitágoras,
 *                el signo del término, no sacar la raíz, olvidar el 2, sumar los lados, restar mal arriba,
 *                olvidar el 2 de abajo, tomar el ángulo de otro lado y confundir el coseno con el seno.
 *   lsc-cual     ¿cuál ley? Con los datos de un triángulo (dos ángulos y un lado, dos lados y el ángulo
 *                entre ellos, o los tres lados), qué sirve para lo que se pide. Niveles 1 y 2: la ley de
 *                senos, la de cosenos, Pitágoras o las razones (CO/H); nivel 3: la fórmula, con sus letras.
 *                Nunca da dos lados y un ángulo que no esté entre ellos (el caso ambiguo).
 *
 * Cada generador devuelve { enunciado, correcta, opciones: [{ val, ok, err }], meta }: cuatro
 * opciones, una correcta, y cada falsa es un error real con su explicación. meta.datos guarda los
 * números del ejercicio para comprobarlo con un script aparte. Toda la aritmética es exacta: cada
 * número es (n/d)·√r, ya racionalizado, y los números se hacen de cabeza. Ninguno repite un ejemplo
 * resuelto de la lección (EN_LA_LECCION) ni un ejercicio de la tarea (EN_LA_TAREA, que se llena cuando
 * la tarea exista). Todos los triángulos existen, ninguno es rectángulo y ninguno es el caso ambiguo.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var MIN = '−';
  var GRADO = Math.PI / 180;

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
  function por(a, b) { return ex(a.n * b.n, a.d * b.d, a.r * b.r); }
  // a entre b, ya racionalizado: 1 ÷ ((n/d)√r) = d√r ÷ (n·r).
  function entre(a, b) { return por(a, { n: b.d, d: b.n * b.r, r: b.r }); }
  function cuad(a) { return por(a, a); }
  function neg(a) { return ex(-a.n, a.d, a.r); }
  // Suma: sólo si llevan la misma raíz (si no, no es un número de la forma (n/d)·√r).
  function suma(a, b) { return a.r === b.r ? ex(a.n * b.d + b.n * a.d, a.d * b.d, a.r) : null; }
  // √q de un racional q > 0.
  function raiz(q) { return !q || q.r !== 1 || q.n <= 0 ? null : ex(1, q.d, q.n * q.d); }
  function num(x) { return x.n / x.d * Math.sqrt(x.r); }
  function clave(x) { return x.n + '/' + x.d + 'r' + x.r; }
  // Un lado, para las claves: 5, 4r3 (4√3), r2 (√2), 5r2/2 (5√2/2).
  function lado(x) { return (x.r > 1 && Math.abs(x.n) === 1 ? (x.n < 0 ? '-' : '') : String(x.n)) + (x.r > 1 ? 'r' + x.r : '') + (x.d > 1 ? '/' + x.d : ''); }
  // Un número que se puede escribir y creer como resultado: coeficientes chicos.
  function creible(x, tope) { return !!x && x.n > 0 && x.d <= 12 && x.n <= (tope || 240) && x.r <= 400; }
  function esCero(x) { return !!x && x.n === 0; }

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
  // Un tipo al azar, con pesos: [['valor', 3], ['multiplo', 7]].
  function sorteo(pesos) {
    var total = 0, i;
    for (i = 0; i < pesos.length; i++) total += pesos[i][1];
    var x = Math.random() * total;
    for (i = 0; i < pesos.length; i++) { x -= pesos[i][1]; if (x < 0) return pesos[i][0]; }
    return pesos[pesos.length - 1][0];
  }

  /* ---------- Escritura ---------- */
  function apilada(arriba, abajo) {
    return '<span class="fr"><span class="fr__n">' + arriba + '</span><span class="fr__d">' + abajo + '</span></span>';
  }
  // El número arriba, sin el denominador: «4√3», «√2», «5».
  function arriba(x) { var a = Math.abs(x.n); return x.r === 1 ? String(a) : (a === 1 ? '' : a) + '√' + x.r; }
  // (n/d)·√r como se escribe en el pizarrón: «4√3», «√3» sobre «2», «−½».
  function exacto(x) { return (x.n < 0 ? MIN : '') + (x.d === 1 ? arriba(x) : apilada(arriba(x), x.d)); }
  // Un factor negativo va entre paréntesis: «8 · (−½)».
  function par(x) { return x.n < 0 ? '(' + exacto(x) + ')' : exacto(x); }
  function inv(fn) { return fn + '<sup>' + MIN + '1</sup>'; }
  // El último resultado de una cuenta, en negritas: «… = <b>7</b>».
  function resalta(s) { var i = s.lastIndexOf(' = '); return i < 0 ? s : s.slice(0, i + 3) + '<b>' + s.slice(i + 3) + '</b>'; }
  function limpia(s) { return s.replace(/<\/?b>/g, ''); }

  /* ---------- Respuestas: { k: clave para comparar, h: lo que se ve } ---------- */
  function valor(x) { return { k: 'x:' + clave(x), h: exacto(x) }; }
  // Los ángulos se comparan por lo que miden: cos⁻¹(−½) y 120° son el mismo.
  function claveGrados(g) { return 'g:' + Math.round(g * 1e4) / 1e4; }
  function notable(g) { return { k: claveGrados(g), h: g + '°' }; }

  /* ---------- Los valores exactos de 30° a 150° ---------- */
  var SEN = { 30: ex(1, 2), 45: ex(1, 2, 2), 60: ex(1, 2, 3), 90: ex(1), 120: ex(1, 2, 3), 135: ex(1, 2, 2), 150: ex(1, 2) };
  var COS = { 30: ex(1, 2, 3), 45: ex(1, 2, 2), 60: ex(1, 2), 90: ex(0), 120: ex(-1, 2), 135: ex(-1, 2, 2), 150: ex(-1, 2, 3) };
  var VAL = { sen: SEN, cos: COS };
  var TABLA = [30, 45, 60, 90, 120, 135, 150];
  // El ángulo que tiene un coseno dado: de la tabla si está; si no, cos⁻¹(p/q). null si no existe.
  function angDe(v) {
    for (var i = 0; i < TABLA.length; i++) if (clave(COS[TABLA[i]]) === clave(v)) return notable(TABLA[i]);
    var c = num(v);
    if (!(c > -1 && c < 1)) return null;
    return { k: claveGrados(Math.acos(c) / GRADO), h: inv('cos') + '(' + exacto(v) + ')' };
  }
  // «cos 120° = −cos 60° = −½», «sen 150° = sen 30° = ½»: de dónde sale el valor.
  function deDonde(f, g) {
    var v = VAL[f][g];
    if (g === 90) return f + ' 90° = ' + exacto(v) + ': en el semicírculo, el punto de 90° está hasta arriba, en x = 0 y y = 1';
    if (g < 90) return f + ' ' + g + '° = ' + exacto(v);
    return f + ' ' + g + '° = ' + (f === 'cos' ? MIN : '') + f + ' ' + (180 - g) + '° = ' + exacto(v);
  }
  function esa(f) { return f === 'sen' ? 'el seno' : 'el coseno'; }

  /* ---------- Lo que ya está resuelto no se repite ----------
     EN_LA_LECCION: los ejemplos resueltos de matematicas/leyes-senos-cosenos.html: la escena (a = 5 y b = 8,
     con C de 30° a 150°), las reglas, las trampas y los dos ejemplos. No entra la tabla de 90°, 120°, 135° y
     150° (sen 120° = √3/2, …): es la referencia que la práctica repasa, no un ejercicio resuelto.
     EN_LA_TAREA: las claves de la tarea del cuaderno (examenes-pdf/tarea-leyes-senos-cosenos.html),
     sacadas de sus datos; se llena cuando la tarea exista.
     Cómo se arma cada clave (las dos listas usan las mismas; un lado se escribe 6, 6r2 (6√2), r3 (√3) o
     5r2/2 (5√2/2)):
       'cos:p,q,X'     el tercer lado con los lados p y q (el menor primero) y el ángulo X entre ellos, como
                       a = 5, b = 8 y C = 60° → 'cos:5,8,60'. La usan lsc-cosenos (el tercer lado) y lsc-cual.
       'ang:p,q,x'     el ángulo de enfrente del lado x, con los tres lados (p y q, el menor primero), como
                       el ángulo C con a = 7, b = 8 y c = 13 → 'ang:7,8,13'. La usan lsc-cosenos (el ángulo) y
                       lsc-cual. Un triángulo resuelto en la lección entra con sus dos claves: la del lado y la
                       del ángulo.
       'sen:P,Q,x'     la ley de senos: el lado x conocido, su ángulo de enfrente P y el ángulo Q de enfrente
                       del lado que se busca, como b = 6, B = 30° y C = 45° (se busca c) → 'sen:30,45,6'. Un
                       ejemplo resuelto entra en los dos sentidos: también 'sen:45,30,6r2'. La usan lsc-senos
                       y lsc-cual (con ángulos de la tabla).
       'razon:x,P'     lo que vale x/sen P, como 6/sen 30° → 'razon:6,30'. La usa lsc-senos.
       'mul:a,f,g'     a · f(g°) en lsc-angulos, como «24 sen 120°» → 'mul:24,sen,120'.
       'term:p,q,X'    el término −2 · p · q · cos X (p y q, el menor primero), como −2 · 7 · 8 · cos 120° →
                       'term:7,8,120'. La usa lsc-angulos.
       'arc:f,v'       el ángulo con f(θ) = v en lsc-angulos, con v como la clave de un número (n/d r r):
                       cos θ = −½ → 'arc:cos,-1/2r1'. */
  var EN_LA_LECCION = {}, EN_LA_TAREA = {};
  [
    // la escena: a = 5 y b = 8, con C = 30°, 60°, 90°, 120° y 150° (c = 7 con 60°)
    'cos:5,8,30', 'cos:5,8,60', 'cos:5,8,90', 'cos:5,8,120', 'cos:5,8,150', 'ang:5,8,7',
    'term:5,8,30', 'term:5,8,60', 'term:5,8,90', 'term:5,8,120', 'term:5,8,150',
    // la ley de senos: b = 6, B = 30° y C = 45° → b/sen B = 12, c = 12 · sen 45° = 6√2
    'sen:30,45,6', 'sen:45,30,6r2', 'razon:6,30', 'mul:12,sen,45',
    // la ley de cosenos: a = 8, b = 15 y C = 60° → c = 13 (y «no es Pitágoras»: 17)
    'cos:8,15,60', 'ang:8,15,13', 'term:8,15,60',
    // la ley de cosenos, el ángulo: 7, 8 y 13 → C = 120° (y «menos por menos»: −2 · 7 · 8 · cos 120° = 56)
    'cos:7,8,120', 'ang:7,8,13', 'term:7,8,120',
    // un ángulo que no está en la tabla: 4, 5 y 6 → cos C = 1/8
    'ang:4,5,6',
    // ejemplo 1: el lago, 3 km y 5 km con 120° → 7 km
    'cos:3,5,120', 'ang:3,5,7', 'term:3,5,120',
    // ejemplo 2: las torres a 12 km, con 30° y 120° → 12√3 km (24 · sen 120°), y 12 km de B
    'sen:30,120,12', 'sen:120,30,12r3', 'sen:30,30,12', 'razon:12,30', 'mul:24,sen,120'
  ].forEach(function (k) { EN_LA_LECCION[k] = true; });
  [
    // la tarea del cuaderno (examenes-pdf/tarea-leyes-senos-cosenos.html): 154 claves, de sus 106 ejercicios
    // (scratch/tareas/cuaderno/leyes-senos-cosenos/excluir-practica.json)
    'ang:10,12,14', 'ang:10,14,18', 'ang:10,42,38', 'ang:11,24,31', 'ang:11,35,31', 'ang:110,240,310',
    'ang:12,14,16', 'ang:12,20,28', 'ang:12,32,28', 'ang:12r2,17,13', 'ang:13,35,43', 'ang:14,16,26',
    'ang:14,30,26', 'ang:15,40,35', 'ang:16,16,16r3', 'ang:16,39,49', 'ang:17,17,17r3', 'ang:17,24,27',
    'ang:18,18,18r3', 'ang:18,30,42', 'ang:18,48,42', 'ang:2,3r3,7', 'ang:2,5r3,7', 'ang:20,30,40',
    'ang:21,35,49', 'ang:21,45,39', 'ang:22,48,62', 'ang:24,35,31', 'ang:24,45,39', 'ang:26,37,29',
    'ang:28,32,52', 'ang:28,34,45', 'ang:3,8,7', 'ang:30,80,70', 'ang:32,42,38', 'ang:32,45,67',
    'ang:33,40,37', 'ang:33,47,61', 'ang:35,48,43', 'ang:3r2,7,5', 'ang:4,6r3,14', 'ang:4r2,7,5',
    'ang:5,21,19', 'ang:5r3,13,7', 'ang:5r3,16r3,19r3', 'ang:6,10,14', 'ang:7,33,37', 'ang:7,40,37',
    'ang:7,5r2,13', 'ang:7,8r2,17', 'ang:700,1500,1300', 'ang:8,10,14', 'cos:10,42,60', 'cos:11,24,120',
    'cos:110,240,120', 'cos:12,32,60', 'cos:12r2,17,45', 'cos:13,35,120', 'cos:14,16,120', 'cos:14,30,60',
    'cos:15,40,60', 'cos:16,16,120', 'cos:16,39,120', 'cos:17,17,120', 'cos:18,18,120', 'cos:18,30,120',
    'cos:18,48,60', 'cos:2,3r3,150', 'cos:2,5r3,30', 'cos:21,35,120', 'cos:21,45,60', 'cos:22,48,120',
    'cos:24,35,60', 'cos:24,45,60', 'cos:28,32,120', 'cos:3,8,60', 'cos:30,80,60', 'cos:31,52,70',
    'cos:32,42,60', 'cos:32,45,120', 'cos:33,40,60', 'cos:35,48,25', 'cos:35,48,60', 'cos:3r2,7,45',
    'cos:4,6r3,150', 'cos:44,52,140', 'cos:4r2,7,45', 'cos:5,21,60', 'cos:5r3,13,30', 'cos:5r3,16r3,120',
    'cos:6,10,120', 'cos:7,33,120', 'cos:7,40,60', 'cos:7,5r2,135', 'cos:7,8r2,135', 'cos:700,1500,60',
    'mul:-8,cos,135', 'mul:10r3,cos,150', 'mul:12r2,sen,135', 'mul:18,sen,150', 'mul:44,sen,120',
    'mul:46,cos,120', 'razon:26,150', 'razon:27r3,60', 'razon:30r3,120', 'razon:34,45', 'sen:120,30,15r3',
    'sen:120,30,22r3', 'sen:120,30,27', 'sen:120,30,5r3', 'sen:120,30,8r3', 'sen:135,30,24', 'sen:135,30,26',
    'sen:135,30,32', 'sen:30,120,15', 'sen:30,120,22', 'sen:30,120,5', 'sen:30,120,8', 'sen:30,120,9r3',
    'sen:30,135,12r2', 'sen:30,135,13r2', 'sen:30,135,16r2', 'sen:30,45,10', 'sen:30,45,11r2', 'sen:30,45,12',
    'sen:30,45,14', 'sen:30,45,17r2', 'sen:30,45,20', 'sen:30,45,21', 'sen:30,45,25', 'sen:30,45,400',
    'sen:30,45,9r2', 'sen:45,30,10r2', 'sen:45,30,12r2', 'sen:45,30,14r2', 'sen:45,30,18', 'sen:45,30,20r2',
    'sen:45,30,21r2', 'sen:45,30,22', 'sen:45,30,25r2', 'sen:45,30,34', 'sen:45,30,400r2', 'sen:45,60,10r2',
    'sen:45,60,12r2', 'sen:45,60,14r2', 'sen:60,45,10r3', 'sen:60,45,12r3', 'sen:60,45,14r3', 'term:13,20,60',
    'term:15,22,90', 'term:3r2,8,135', 'term:5,4r3,150', 'term:7,30,120', 'term:9,14,120'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });
  function yaResuelto(k) { return !!(EN_LA_LECCION[k] || EN_LA_TAREA[k]); }
  M.leyesSenosCosenos = { EN_LA_LECCION: EN_LA_LECCION, EN_LA_TAREA: EN_LA_TAREA, yaResuelto: yaResuelto };

  /* ---------- Ensamble ---------- */
  // La correcta y tres falsas distintas: las «fijas» entran siempre, las «otras» se eligen al azar
  // y las de «respaldo» sólo si todavía faltan. Devuelve null si no se juntan cuatro opciones.
  function armar(enunciado, correcta, grupos, meta) {
    var vistas = {}, elegidas = [];
    vistas[correcta.k] = true;
    function toma(c) {
      if (elegidas.length < 3 && c && c.val && !vistas[c.val.k]) { vistas[c.val.k] = true; elegidas.push(c); }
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

  /* ================= lsc-angulos ================= */
  var OBTUSOS = [90, 120, 135, 150];
  var GEMELO = { 120: 150, 150: 120, 135: 120, 60: 30, 30: 60, 45: 60, 90: 120 };

  function armaAngulos(nivel) {
    var tipo = sorteo(nivel === 1 ? [['valor', 3], ['multiplo', 7]]
      : nivel === 2 ? [['valor', 1], ['multiplo', 3], ['termino', 4], ['arco', 2]]
      : [['multiplo', 2], ['termino', 5], ['arco', 3]]);
    if (tipo === 'valor') return armaValor();
    if (tipo === 'multiplo') return armaMultiplo(nivel);
    if (tipo === 'termino') return armaTermino(nivel);
    return armaArco(nivel);
  }

  // sen o cos de 90°, 120°, 135° o 150°.
  function armaValor() {
    var f = azar(['sen', 'cos']), g = azar(OBTUSOS), v = VAL[f][g], otraF = f === 'sen' ? 'cos' : 'sen';
    var cuenta = deDonde(f, g) + '.';
    var fijas = [], otras = [], respaldo = [];
    if (g === 90) {
      fijas.push({ val: valor(VAL[otraF][90]), err: 'Ése es ' + otraF + ' 90°. ' + cuenta });
      otras.push({ val: valor(ex(-1)), err: (f === 'cos' ? 'Ése es cos 180°: el punto de 180° está en x = −1. ' : 'El seno no es negativo entre 0° y 180°: el punto está arriba. ') + cuenta });
      otras.push({ val: valor(ex(1, 2)), err: 'Ése es ' + f + ' ' + (f === 'sen' ? '30°' : '60°') + '. ' + cuenta });
      otras.push({ val: valor(ex(1, 2, 2)), err: 'Ése es ' + f + ' 45°. ' + cuenta });
    } else {
      if (f === 'cos') fijas.push({ val: valor(neg(v)), err: 'Falta el signo: después de 90°, el punto pasa a la izquierda y el coseno es negativo. ' + cuenta });
      else fijas.push({ val: valor(neg(v)), err: 'El seno no cambia de signo antes de 180°: el punto sigue arriba. ' + cuenta });
      otras.push({ val: valor(VAL[otraF][g]), err: 'Ése es ' + otraF + ' ' + g + '°. ' + cuenta });
      otras.push({ val: valor(VAL[f][GEMELO[g]]), err: 'Ése es ' + f + ' ' + GEMELO[g] + '°. ' + cuenta });
      OBTUSOS.forEach(function (g2) {
        if (g2 !== g) respaldo.push({ val: valor(VAL[f][g2]), err: 'Ése es ' + f + ' ' + g2 + '°. ' + cuenta });
      });
    }
    return armar(f + ' ' + g + '°', valor(v), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Ángulos mayores que 90°', ask: 'Calcula',
      pasos: [g === 90 ? null : (f === 'sen' ? 'sen(180° − θ) = sen θ' : 'cos(180° − θ) = −cos θ') + ', con θ = ' + (180 - g) + '°.', resalta(deDonde(f, g)) + '.'],
      datos: { tipo: 'angulos', subtipo: 'valor', f: f, g: g, correcta: valor(v).k, claves: ['val:' + f + ',' + g] }
    });
  }

  // a · f(g), con g de 120° a 150°.
  function armaMultiplo(nivel) {
    var f = azar(['sen', 'cos']), g = azar(nivel === 1 ? [120, 150, 120, 150, 135] : [120, 135, 150]);
    var a = rint(2, 40), A = ex(a), v = VAL[f][g], res = por(A, v), otraF = f === 'sen' ? 'cos' : 'sen';
    var cuentaV = deDonde(f, g) + '.';
    var cuentaR = a + ' · ' + par(v) + ' = ' + exacto(res);
    var fijas = [], otras = [], respaldo = [];
    fijas.push({ val: valor(neg(res)), err: (f === 'cos' ? 'Falta el signo: cos ' + g + '° es negativo. ' : 'sen ' + g + '° es positivo: el seno no cambia de signo antes de 180°. ') + cuentaV + ' ' + cuentaR + '.' });
    otras.push({ val: valor(por(A, VAL[otraF][g])), err: 'Usaste ' + otraF + ' ' + g + '° = ' + exacto(VAL[otraF][g]) + '. ' + cuentaV + ' ' + cuentaR + '.' });
    otras.push({ val: valor(por(A, VAL[f][GEMELO[g]])), err: 'Usaste ' + f + ' ' + GEMELO[g] + '° = ' + exacto(VAL[f][GEMELO[g]]) + '. ' + cuentaV + ' ' + cuentaR + '.' });
    if (v.r > 1) otras.push({ val: valor(por(A, ex(v.n, 1, v.r))), err: 'Falta el 2 de abajo: ' + cuentaV + ' ' + cuentaR + '.' });
    var div = entre(A, v);
    if (creible(div) || creible(neg(div))) respaldo.push({ val: valor(div), err: 'Dividiste en lugar de multiplicar: ' + a + ' ' + f + ' ' + g + '° es ' + a + ' por ' + f + ' ' + g + '°. ' + cuentaR + '.' });
    respaldo.push({ val: valor(por(A, neg(VAL[otraF][g]))), err: 'Usaste ' + otraF + ' ' + g + '° con el signo cambiado. ' + cuentaV + ' ' + cuentaR + '.' });
    return armar(a + ' ' + f + ' ' + g + '°', valor(res), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Ángulos mayores que 90°', ask: 'Calcula',
      pasos: [cuentaV, resalta(cuentaR) + '.'],
      datos: { tipo: 'angulos', subtipo: 'multiplo', f: f, g: g, a: a, correcta: valor(res).k, claves: ['mul:' + a + ',' + f + ',' + g] }
    });
  }

  // El término de la ley de cosenos: −2 · p · q · cos X.
  function armaTermino(nivel) {
    var X = azar(nivel === 2 ? [60, 90, 120, 120, 120] : [30, 45, 60, 90, 120, 135, 135, 150, 150]);
    var p = rint(2, 12), q = rint(2, 12);
    var dos = 2 * p * q, res = por(ex(-dos), COS[X]);
    var enun = MIN + '2 · ' + p + ' · ' + q + ' · cos ' + X + '°';
    var cuentaC = deDonde('cos', X) + '.';
    var cuentaR = MIN + '2 · ' + p + ' · ' + q + ' = ' + MIN + dos + ', y ' + MIN + dos + ' · ' + par(COS[X]) + ' = ' + exacto(res);
    var fijas = [], otras = [], respaldo = [];
    if (X === 90) {
      fijas.push({ val: valor(ex(-dos)), err: 'cos 90° vale 0, no 1: ' + MIN + dos + ' · 0 = 0. Con 90°, la ley de cosenos es Pitágoras.' });
      otras.push({ val: valor(ex(dos)), err: 'cos 90° vale 0: todo el término vale 0. ' + cuentaR + '.' });
      otras.push({ val: valor(ex(-p * q)), err: 'cos 90° vale 0, no ½: ' + cuentaR + '.' });
      otras.push({ val: valor(ex(p * q)), err: 'cos 90° vale 0, no −½: ' + cuentaR + '.' });
    } else {
      fijas.push({ val: valor(neg(res)), err: (X > 90 ? 'cos ' + X + '° es negativo: menos por menos da más. ' : 'cos ' + X + '° es positivo: el término queda negativo. ') + cuentaR + '.' });
      otras.push({ val: valor(por(ex(-p * q), COS[X])), err: 'Falta el 2: el término es −2 · ' + p + ' · ' + q + ' · cos ' + X + '°. ' + cuentaR + '.' });
      otras.push({ val: valor(por(ex(-dos), SEN[X])), err: 'Usaste sen ' + X + '° = ' + exacto(SEN[X]) + '. El término lleva el coseno: ' + cuentaC + ' ' + cuentaR + '.' });
      if (COS[X].r > 1) otras.push({ val: valor(por(ex(-dos), ex(COS[X].n, 2))), err: 'cos ' + X + '° = ' + exacto(COS[X]) + ', no ' + exacto(ex(COS[X].n, 2)) + '. ' + cuentaR + '.' });
      respaldo.push({ val: valor(por(ex(-dos), COS[GEMELO[X]])), err: 'Usaste cos ' + GEMELO[X] + '° = ' + exacto(COS[GEMELO[X]]) + '. ' + cuentaC + ' ' + cuentaR + '.' });
      respaldo.push({ val: valor(ex(-dos)), err: 'Falta multiplicar por cos ' + X + '° = ' + exacto(COS[X]) + ': ' + cuentaR + '.' });
    }
    var claveT = 'term:' + Math.min(p, q) + ',' + Math.max(p, q) + ',' + X;
    return armar(enun, valor(res), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Ángulos mayores que 90°', ask: 'Calcula el término',
      pasos: [cuentaC, resalta(cuentaR) + '.' + (X > 90 ? ' Menos por menos da más: el término suma.' : X === 90 ? ' Con 90°, el término desaparece.' : '')],
      datos: { tipo: 'angulos', subtipo: 'termino', p: p, q: q, X: X, correcta: valor(res).k, claves: [claveT] }
    });
  }

  // El ángulo de 0° a 180° que tiene un coseno dado, o el obtuso que tiene un seno dado.
  function armaArco(nivel) {
    var f = nivel === 3 && coin(0.45) ? 'sen' : 'cos';
    var g = f === 'sen' ? azar([120, 135, 150]) : azar([120, 135, 150, 120, 135, 150, 90, 60, 45]);
    var v = VAL[f][g];
    var enun = f === 'cos'
      ? 'cos θ = ' + exacto(v) + ', con θ entre 0° y 180°. ¿Cuánto mide θ?'
      : 'sen θ = ' + exacto(v) + ' y θ es obtuso, entre 90° y 180°. ¿Cuánto mide θ?';
    var fijas = [], otras = [], respaldo = [];
    var porque = deDonde(f, g).replace(/: en el semicírculo.*$/, '') + '.';
    if (f === 'cos') {
      if (g !== 90) fijas.push({ val: notable(180 - g), err: 'cos ' + (180 - g) + '° = ' + exacto(COS[180 - g]) + '. ' + (g > 90 ? 'Con coseno negativo, θ pasa de 90°: el punto está a la izquierda. ' : 'Ése tiene el coseno negativo. ') + porque });
      else { fijas.push({ val: notable(0), err: 'cos 0° = 1. ' + porque }); otras.push({ val: notable(180), err: 'cos 180° = −1. ' + porque }); }
      otras.push({ val: notable(GEMELO[g]), err: 'cos ' + GEMELO[g] + '° = ' + exacto(COS[GEMELO[g]]) + '. ' + porque });
      var agudoSen = null;
      [30, 45, 60].forEach(function (a) { if (clave(SEN[a]) === clave(ex(Math.abs(v.n), v.d, v.r))) agudoSen = a; });
      if (agudoSen && agudoSen !== 180 - g && agudoSen !== g) otras.push({ val: notable(agudoSen), err: 'sen ' + agudoSen + '° = ' + exacto(SEN[agudoSen]) + ': ése es el seno, no el coseno. ' + porque });
      if (g !== 90) respaldo.push({ val: notable(90), err: 'cos 90° = 0. ' + porque });
      [30, 45, 60, 120, 135, 150].forEach(function (g2) { if (g2 !== g) respaldo.push({ val: notable(g2), err: 'cos ' + g2 + '° = ' + exacto(COS[g2]) + '. ' + porque }); });
    } else {
      fijas.push({ val: notable(180 - g), err: 'sen ' + (180 - g) + '° también vale ' + exacto(v) + ', pero ' + (180 - g) + '° no es obtuso. ' + porque });
      otras.push({ val: notable(GEMELO[g]), err: 'sen ' + GEMELO[g] + '° = ' + exacto(SEN[GEMELO[g]]) + '. ' + porque });
      otras.push({ val: notable(90), err: 'sen 90° = 1. ' + porque });
      var conCos = null;
      [120, 135, 150].forEach(function (a) { if (clave(COS[a]) === clave(neg(v))) conCos = a; });
      if (conCos && conCos !== g) otras.push({ val: notable(conCos), err: 'cos ' + conCos + '° = ' + exacto(COS[conCos]) + ': ése es el coseno, no el seno. ' + porque });
    }
    return armar(enun, notable(g), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Ángulos mayores que 90°', ask: 'Encuentra el ángulo', texto: true,
      pasos: [f === 'cos' ? (v.n < 0 ? 'El coseno es negativo: θ pasa de 90°.' : v.n === 0 ? 'El coseno vale 0 en 90°.' : 'El coseno es positivo: θ es agudo.') : 'Hay dos ángulos con ese seno, uno agudo y uno obtuso: sen(180° − θ) = sen θ.',
        porque.replace(/\.$/, '') + ', así que θ = <b>' + g + '°</b>.'],
      datos: { tipo: 'angulos', subtipo: 'arco', f: f, g: g, v: num(v), correcta: notable(g).k, claves: ['arc:' + f + ',' + clave(v)] }
    });
  }

  /* ================= lsc-senos ================= */
  // [ángulo de enfrente del lado que conoces, ángulo de enfrente del que buscas]: los dos de la tabla y el
  // tercero, 180° menos los dos, mayor que 0° y distinto de 90° (ningún triángulo es rectángulo).
  var PARES = [[30, 45], [30, 120], [30, 135], [45, 30], [45, 60], [45, 120], [60, 45], [120, 30], [120, 45], [135, 30]];
  var LETRAS = ['A', 'B', 'C'];
  function min(L) { return L.toLowerCase(); }
  // x ÷ v, como en el pizarrón: «6 ÷ ½ = 6 · 2 = 12»; «8 ÷ √2/2 = 16/√2 = 16√2/2 = 8√2».
  function division(x, v) {
    var res = entre(x, v);
    if (v.r === 1) return exacto(x) + ' ÷ ' + exacto(v) + ' = ' + exacto(x) + ' · ' + exacto(ex(v.d, v.n)) + ' = ' + exacto(res);
    var arribaX = por(x, ex(v.d)), abajo = ex(v.n, 1, v.r);
    if (arribaX.d !== 1) return exacto(x) + ' ÷ ' + exacto(v) + ' = ' + exacto(res);
    var paso = apilada(arriba(arribaX), arriba(abajo));
    var racional = por(arribaX, ex(1, 1, v.r));
    var paso2 = racional.d === 1 ? apilada(arriba(racional), v.n * v.r) : '';
    return exacto(x) + ' ÷ ' + exacto(v) + ' = ' + paso + (paso2 && paso2 !== exacto(res) ? ' = ' + paso2 : '') + ' = ' + exacto(res);
  }
  function datosAngulo(L, g) { return L + ' = ' + g + '°'; }

  function armaSenos(nivel) {
    var tipo = sorteo(nivel === 1 ? [['razon', 4], ['lado', 6]] : nivel === 2 ? [['razon', 2], ['lado', 8]] : [['razon', 1], ['lado', 3], ['tercero', 6]]);
    if (tipo === 'razon') return armaRazon(nivel);
    return armaLado(nivel, tipo === 'tercero');
  }

  // Lo que vale x / sen P.
  function armaRazon(nivel) {
    var P = azar([30, 45, 60, 120, 135, 150]), m = azar([1, 1, 1, 2, 3]), k = rint(2, nivel === 1 ? 15 : 24);
    var x = ex(k, 1, m), v = SEN[P], res = entre(x, v);
    if (res.r > 3 || !creible(res) || (nivel === 1 ? res.d !== 1 : res.d > 3)) return null;
    var Lt = azar(LETRAS), lt = min(Lt);
    var enun = 'En un triángulo, ' + lt + ' = ' + exacto(x) + ' y ' + Lt + ' = ' + P + '°. ¿Cuánto vale ' + apilada(lt, 'sen ' + Lt) + '?';
    var cuentaR = division(x, v);
    var otras = [], respaldo = [];
    otras.push({ val: valor(por(x, v)), err: 'Multiplicaste: ' + apilada(lt, 'sen ' + Lt) + ' es ' + lt + ' entre sen ' + Lt + '. ' + cuentaR + '.' });
    otras.push({ val: valor(entre(v, x)), err: 'Está volteada: arriba va el lado y abajo el seno. ' + cuentaR + '.' });
    if (P < 90) otras.push({ val: valor(entre(x, COS[P])), err: 'Usaste cos ' + P + '°. La ley de senos usa el seno: sen ' + P + '° = ' + exacto(v) + '. ' + cuentaR + '.' });
    else otras.push({ val: valor(entre(x, SEN[GEMELO[P]])), err: 'sen ' + P + '° no vale ' + exacto(SEN[GEMELO[P]]) + ': ' + deDonde('sen', P) + '. ' + cuentaR + '.' });
    if (v.r > 1) otras.push({ val: valor(entre(x, ex(v.n, 1, v.r))), err: 'Falta el 2 de abajo: sen ' + P + '° = ' + exacto(v) + '. ' + cuentaR + '.' });
    respaldo.push({ val: valor(ex(k * 2, 1, m)), err: 'Ése sería ' + lt + ' ÷ ½. ' + 'sen ' + P + '° = ' + exacto(v) + ': ' + cuentaR + '.' });
    respaldo.push({ val: valor(por(x, ex(2))), err: 'sen ' + P + '° = ' + exacto(v) + ': ' + cuentaR + '.' });
    return armar(enun, valor(res), { otras: otras, respaldo: respaldo }, {
      tema: 'Ley de senos', ask: 'Calcula', texto: true,
      pasos: [(P > 90 ? deDonde('sen', P) : 'sen ' + P + '° = ' + exacto(v)) + '.', 'Dividir entre una fracción es multiplicar por ella volteada' + (v.r > 1 ? '; si abajo queda una raíz, se racionaliza' : '') + ': ' + resalta(cuentaR) + '.'],
      datos: { tipo: 'senos', subtipo: 'razon', P: P, x: num(x), dados: [exacto(x)], correcta: valor(res).k, claves: ['razon:' + lado(x) + ',' + P] }
    });
  }

  // Un lado con la ley de senos. Con «tercero», falta uno de los dos ángulos que se usan.
  function armaLado(nivel, tercero) {
    var par2 = azar(PARES), P = par2[0], Q = par2[1], R = 180 - P - Q;
    var m = azar([1, 1, 2, 3]), k = rint(2, nivel === 1 ? 12 : 20);
    var x = ex(k, 1, m), sP = SEN[P], sQ = SEN[Q];
    var razon = entre(x, sP), y = por(razon, sQ);
    if (y.r > 3 || razon.r > 3 || !creible(y) || !creible(razon) || (nivel === 1 ? y.d !== 1 : y.d > 3) || razon.d > 3) return null;
    var orden = barajar(LETRAS), LP = orden[0], LQ = orden[1], LR = orden[2], lp = min(LP), lq = min(LQ);
    // Con «tercero», se da R y falta P o Q.
    var falta = tercero ? azar(['P', 'Q']) : null;
    var angulos = falta === 'P' ? [[LQ, Q], [LR, R]] : falta === 'Q' ? [[LP, P], [LR, R]] : [[LP, P], [LQ, Q]];
    angulos.sort(function (u, w) { return u[0] < w[0] ? -1 : 1; });
    var enun = 'En el triángulo ABC, ' + datosAngulo(angulos[0][0], angulos[0][1]) + ', ' + datosAngulo(angulos[1][0], angulos[1][1]) +
      ' y ' + lp + ' = ' + exacto(x) + '. ¿Cuánto mide ' + lq + '?';
    var paso0 = falta ? 'Primero el ángulo que falta: ' + (falta === 'P' ? LP : LQ) + ' = 180° − ' + angulos[0][1] + '° − ' + angulos[1][1] + '° = ' + (falta === 'P' ? P : Q) + '°.' : null;
    var paso1 = 'El lado que conoces con su ángulo de enfrente: ' + apilada(lp, 'sen ' + LP) + ' = ' + division(x, sP) + '.';
    var cuentaY = lq + ' = ' + exacto(razon) + ' · sen ' + Q + '° = ' + exacto(razon) + ' · ' + exacto(sQ) + ' = ' + exacto(y);
    var todo = (paso0 ? paso0 + ' ' : '') + limpia(paso1) + ' ' + cuentaY + '.';
    var fijas = [], otras = [], respaldo = [];
    otras.push({ val: valor(por(entre(x, sQ), sP)), err: 'Volteaste la proporción: cada lado va arriba, con el seno de su ángulo de enfrente abajo. ' + todo });
    var prop = por(x, ex(Q, P));
    if (creible(prop)) otras.push({ val: valor(prop), err: 'Los lados no son proporcionales a los ángulos, sino a sus senos. ' + todo });
    otras.push({ val: valor(por(por(x, sP), sQ)), err: 'Multiplicaste por los dos senos: el lado que conoces se divide entre el seno de su ángulo. ' + todo });
    if (Q > 90) otras.push({ val: valor(por(razon, SEN[GEMELO[Q]])), err: 'sen ' + Q + '° no vale ' + exacto(SEN[GEMELO[Q]]) + ': ' + deDonde('sen', Q) + '. ' + todo });
    if (P > 90) otras.push({ val: valor(por(entre(x, SEN[GEMELO[P]]), sQ)), err: 'sen ' + P + '° no vale ' + exacto(SEN[GEMELO[P]]) + ': ' + deDonde('sen', P) + '. ' + todo });
    if (falta) {
      // Restar de 180° sólo uno de los ángulos: el que falta saldría como 180° menos el otro, que tiene el
      // mismo seno, y el lado buscado saldría igual al que conoces.
      fijas.push({ val: valor(x), err: 'El ángulo que falta es 180° menos los dos que conoces, no menos uno. ' + todo });
      // Usar el ángulo que se da (R) en lugar del que falta, si R está en la tabla.
      if (SEN[R]) otras.push({ val: valor(falta === 'Q' ? por(razon, SEN[R]) : por(entre(x, SEN[R]), sQ)),
        err: 'Usaste ' + LR + ' = ' + R + '°, pero ' + (falta === 'Q' ? lq + ' está enfrente de ' + LQ : lp + ' está enfrente de ' + LP) + '. ' + todo });
    }
    respaldo.push({ val: valor(por(y, ex(2))), err: 'Falta el 2 de abajo de un seno. ' + todo });
    respaldo.push({ val: valor(por(y, ex(1, 2))), err: 'Sobra un 2: ' + todo });
    var claves = ['sen:' + P + ',' + Q + ',' + lado(x), 'sen:' + Q + ',' + P + ',' + lado(y)];
    return armar(enun, valor(y), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Ley de senos', ask: 'Calcula', texto: true,
      pasos: [paso0, paso1, resalta(cuentaY) + '.'],
      datos: { tipo: 'senos', subtipo: falta ? 'tercero' : 'lado', P: P, Q: Q, R: R, x: num(x), y: num(y), dados: [exacto(x)],
        angulosDados: angulos.map(function (u) { return u[1]; }), correcta: valor(y).k, claves: claves }
    });
  }

  /* ================= lsc-cosenos ================= */
  // Las ternas con un ángulo de 60° o de 120° (enteras, sin factor común, con lados de hasta 21), y sus
  // múltiplos hasta 40: [p, q, x, X], con X entre p y q y x enfrente de X.
  var TERNAS = [];
  (function () {
    for (var p = 1; p <= 21; p++) for (var q = p + 1; q <= 21; q++) {
      [60, 120].forEach(function (X) {
        var x2 = p * p + q * q + (X === 60 ? -p * q : p * q), x = Math.round(Math.sqrt(x2));
        if (x * x === x2 && x <= 21 && gcd(gcd(p, q), x) === 1) {
          for (var k = 1; k * Math.max(q, x) <= 40; k++) TERNAS.push([p * k, q * k, x * k, X]);
        }
      });
    }
  })();
  // ¿Algún ángulo recto? (lados con raíz: se comparan sus cuadrados)
  function rectangulo(a2, b2, c2) { return a2 + b2 === c2 || a2 + c2 === b2 || b2 + c2 === a2; }

  function armaCosenos(nivel) {
    var tipo = sorteo(nivel === 1 ? [['lado', 1]] : nivel === 2 ? [['lado', 5], ['angulo', 5]] : [['lado', 3], ['angulo', 3], ['raro', 4]]);
    if (tipo === 'lado') return armaTercerLado(nivel);
    return armaAnguloCosenos(nivel, tipo === 'raro');
  }

  // Los nombres: el lado que se busca (o el ángulo) y los otros dos, con sus letras.
  function letras() {
    var orden = barajar(LETRAS), X = orden[0], otros = [orden[1], orden[2]].sort();
    return { X: X, Y: otros[0], Z: otros[1], x: min(X), y: min(otros[0]), z: min(otros[1]) };
  }

  function armaTercerLado(nivel) {
    var p, q, x, X;
    var tipo = sorteo(nivel === 1 ? [['terna', 5], ['isosceles', 2], ['chico', 3]]
      : nivel === 2 ? [['terna', 5], ['isosceles', 1], ['chico', 4]]
      : [['terna', 4], ['isosceles', 2], ['chico', 2], ['raiz3', 2]]);
    if (tipo === 'isosceles') {                   // isósceles con 120°: el tercer lado es k√3
      var k = rint(2, 15); p = ex(k); q = ex(k); X = 120; x = ex(k, 1, 3);
    } else if (tipo === 'raiz3') {                // una terna con √3 en los tres lados
      var t3 = azar(TERNAS.filter(function (t) { return Math.max(t[1], t[2]) <= 13; }));
      p = ex(t3[0], 1, 3); q = ex(t3[1], 1, 3); x = ex(t3[2], 1, 3); X = t3[3];
    } else if (tipo === 'chico') {                // lados chicos: el tercero queda con raíz, exacto (√7, 2√13)
      var a = rint(2, nivel === 1 ? 9 : 12), b = rint(2, nivel === 1 ? 9 : 12);
      X = azar([60, 120]);
      if (a === b && X === 60) return null;       // equilátero
      p = ex(a); q = ex(b);
      x = raiz(ex(a * a + b * b + (X === 60 ? -a * b : a * b)));
      if (!x || x.r === 1 || x.n > 12 || rectangulo(a * a, b * b, num(cuad(x)))) return null;   // sin las ternas, que ya salen
    } else {
      var t = azar(nivel === 1 ? TERNAS.filter(function (u) { return Math.max(u[1], u[2]) <= 24; }) : TERNAS);
      p = ex(t[0]); q = ex(t[1]); x = ex(t[2]); X = t[3];
    }
    if (coin()) { var tmp = p; p = q; q = tmp; }
    var N = letras();
    var p2 = cuad(p), q2 = cuad(q), x2 = cuad(x), pq2 = por(ex(2), por(p, q));
    var termino = por(neg(pq2), COS[X]);           // −2pq cos X
    var enun = 'En el triángulo ABC, ' + N.y + ' = ' + exacto(p) + ', ' + N.z + ' = ' + exacto(q) + ' y ' + N.X + ' = ' + X + '°. ¿Cuánto mide ' + N.x + '?';
    var formula = N.x + '² = ' + N.y + '² + ' + N.z + '² − 2' + N.y + N.z + ' cos ' + N.X;
    var signo = termino.n > 0 ? ' + ' : ' − ';
    var cuenta2 = N.x + '² = ' + exacto(p2) + ' + ' + exacto(q2) + ' − 2 · ' + exacto(p) + ' · ' + exacto(q) + ' · ' + par(COS[X]) +
      ' = ' + exacto(p2) + ' + ' + exacto(q2) + signo + exacto(ex(Math.abs(termino.n), termino.d, termino.r)) + ' = ' + exacto(x2);
    var cuentaX = N.x + ' = √' + exacto(x2) + ('√' + exacto(x2) === exacto(x) ? '' : ' = ' + exacto(x));
    var todo = formula + '. ' + cuenta2 + ', así que ' + cuentaX + '.';
    var fijas = [], otras = [], respaldo = [];
    var pit = raiz(suma(p2, q2));
    fijas.push({ val: valor(pit), err: 'Eso es Pitágoras, y sólo vale con 90°. Con ' + X + '° falta el término −2' + N.y + N.z + ' cos ' + N.X + '. ' + todo });
    var otroSigno = raiz(suma(suma(p2, q2), neg(termino)));
    otras.push({ val: valor(otroSigno), err: (X > 90 ? 'cos 120° es negativo: −2 · ' + exacto(p) + ' · ' + exacto(q) + ' · (−½) suma. ' : 'cos 60° es positivo: el término resta. ') + todo });
    if (creible(x2, 2000)) otras.push({ val: valor(x2), err: 'Ése es ' + N.x + '²: falta sacar la raíz. ' + todo });
    var sin2 = raiz(suma(suma(p2, q2), por(termino, ex(1, 2))));
    if (sin2 && sin2.d === 1) otras.push({ val: valor(sin2), err: 'Falta el 2 del término: es −2' + N.y + N.z + ' cos ' + N.X + '. ' + todo });
    respaldo.push({ val: valor(suma(p, q)), err: 'Los lados no se suman: ' + N.x + ' es más corto que ' + N.y + ' + ' + N.z + '. ' + todo });
    if (sin2) respaldo.push({ val: valor(sin2), err: 'Falta el 2 del término: es −2' + N.y + N.z + ' cos ' + N.X + '. ' + todo });
    var claves = ['cos:' + [lado(p), lado(q)].sort(cmpLado).join(',') + ',' + X, 'ang:' + [lado(p), lado(q)].sort(cmpLado).join(',') + ',' + lado(x)];
    return armar(enun, valor(x), { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Ley de cosenos', ask: 'Calcula', texto: true,
      pasos: [N.X + ' está entre ' + N.y + ' y ' + N.z + ': ' + formula + '.', cuenta2 + '.', resalta(cuentaX) + '.'],
      datos: { tipo: 'cosenos', subtipo: 'lado', p: num(p), q: num(q), X: X, x: num(x), dados: [exacto(p), exacto(q)], correcta: valor(x).k, claves: claves }
    });
  }
  // Ordena los lados por lo que miden (5 antes de 13; 3r3 antes de 5r3).
  function cmpLado(u, w) {
    function v(s) { var m = s.match(/^(-?\d*)(?:r(\d+))?(?:\/(\d+))?$/); return (m[1] === '' ? 1 : Number(m[1])) * Math.sqrt(m[2] ? Number(m[2]) : 1) / (m[3] ? Number(m[3]) : 1); }
    return v(u) - v(w);
  }

  // Un ángulo con los tres lados. «raro»: un triángulo chico cuyo ángulo no está en la tabla.
  function armaAnguloCosenos(nivel, raro) {
    var p, q, x;
    if (raro) {
      var s = [rint(2, 9), rint(2, 9), rint(2, 9)];
      if (s[0] + s[1] <= s[2] || s[0] + s[2] <= s[1] || s[1] + s[2] <= s[0]) return null;
      if (s[0] === s[1] && s[1] === s[2]) return null;
      if (rectangulo(s[0] * s[0], s[1] * s[1], s[2] * s[2])) return null;
      p = s[0]; q = s[1]; x = s[2];
    } else {
      var t = azar(TERNAS.filter(function (u) { return Math.max(u[1], u[2]) <= (nivel === 2 ? 24 : 40); }));
      // El ángulo de la tabla casi siempre; a veces otro de la terna, que no está en la tabla.
      var cual = coin(0.75) ? 2 : azar([0, 1]);
      var lados = [t[0], t[1], t[2]];
      x = lados[cual]; var resto = lados.filter(function (_, i) { return i !== cual; }); p = resto[0]; q = resto[1];
    }
    if (coin()) { var tmp = p; p = q; q = tmp; }
    var N = letras();
    var arribaN = p * p + q * q - x * x, abajoN = 2 * p * q, v = ex(arribaN, abajoN);
    var correcta = angDe(v);
    if (!correcta || esCero(v)) return null;
    var enTabla = correcta.h.indexOf('<sup>') < 0;
    if (raro && enTabla) return null;               // «raro»: el ángulo no está en la tabla
    var enun = 'En el triángulo ABC, ' + N.x + ' = ' + x + ', ' + N.y + ' = ' + p + ' y ' + N.z + ' = ' + q + '. ¿Cuánto mide ' + N.X + '?';
    var formula = 'cos ' + N.X + ' = ' + apilada(N.y + '² + ' + N.z + '² − ' + N.x + '²', '2' + N.y + N.z);
    var cuenta = 'cos ' + N.X + ' = ' + apilada(p * p + ' + ' + q * q + ' − ' + x * x, '2 · ' + p + ' · ' + q) + ' = ' + apilada((arribaN < 0 ? MIN : '') + Math.abs(arribaN), abajoN) +
      (v.d === abajoN && Math.abs(v.n) === Math.abs(arribaN) ? '' : ' = ' + exacto(v));
    var fin = (enTabla ? '' : 'No está en la tabla: ') + N.X + ' = ' + correcta.h;
    var finB = (enTabla ? '' : 'No está en la tabla: ') + N.X + ' = <b>' + correcta.h + '</b>';
    var todo = formula + '. ' + cuenta + '. ' + fin + '.';
    var fijas = [], otras = [], respaldo = [];
    var signo = angDe(neg(v));
    if (signo) fijas.push({ val: signo, err: 'Arriba se resta el lado de enfrente del ángulo: ' + N.y + '² + ' + N.z + '² − ' + N.x + '². ' + todo });
    var sin2 = Math.abs(2 * num(v)) < 1 ? angDe(por(v, ex(2))) : null;
    if (sin2) otras.push({ val: sin2, err: 'Abajo va 2' + N.y + N.z + ', no ' + N.y + N.z + '. ' + todo });
    // El ángulo de enfrente de otro lado.
    [[N.Y, p, q, x], [N.Z, q, p, x]].forEach(function (o) {
      var vo = ex(o[2] * o[2] + o[3] * o[3] - o[1] * o[1], 2 * o[2] * o[3]), ao = angDe(vo);
      if (ao) otras.push({ val: ao, err: 'Ése es el ángulo ' + o[0] + ', el de enfrente de ' + min(o[0]) + '. ' + todo });
    });
    if (correcta.h === '60°' || correcta.h === '120°') {
      var gem = correcta.h === '60°' ? 30 : 150;
      otras.push({ val: notable(gem), err: 'cos ' + gem + '° = ' + exacto(COS[gem]) + ', no ' + exacto(v) + '. ' + todo });
    }
    var claves = ['ang:' + [p, q].sort(function (u, w) { return u - w; }).join(',') + ',' + x];
    return armar(enun, correcta, { fijas: fijas, otras: otras, respaldo: respaldo }, {
      tema: 'Ley de cosenos', ask: 'Calcula el ángulo', texto: true,
      pasos: [N.X + ' está enfrente de ' + N.x + ': ' + formula + '.', cuenta + '.', finB + '.'],
      datos: { tipo: 'cosenos', subtipo: raro ? 'raro' : 'angulo', p: p, q: q, x: x, cos: num(v), correcta: correcta.k, claves: claves }
    });
  }

  /* ================= lsc-cual ================= */
  var LEY_SENOS = { k: 'senos', h: 'La ley de senos' };
  var LEY_COSENOS = { k: 'cosenos', h: 'La ley de cosenos' };
  var PITAGORAS = { k: 'pitagoras', h: 'Pitágoras' };
  var RAZONES = { k: 'razones', h: 'Las razones: sen θ = ' + apilada('CO', 'H') };
  // Los ángulos de los datos: múltiplos de 5, ninguno de 90°.
  function anguloDato(lo, hi) { var g; do { g = 5 * rint(lo / 5, hi / 5); } while (g === 90); return g; }

  function armaCual(nivel) {
    var caso = azar(['senos', 'senos', 'cos-lado', 'cos-angulo']);
    var N = letras(), enun, correcta, otras = [], porque, claves, datos = { tipo: 'cual', caso: caso };
    var formulas = nivel === 3;
    if (caso === 'senos') {
      // Dos ángulos y un lado; se pide otro lado (a veces el de enfrente del ángulo que falta).
      var P = anguloDato(20, 140), Q = anguloDato(20, 150);
      var R = 180 - P - Q;
      // Sin ángulos iguales: con dos iguales, el lado saldría sin ley (el triángulo es isósceles).
      if (R < 15 || R === 90 || P === Q || P === R || Q === R) return null;
      var x = rint(3, 40), pideTercero = coin(0.35);
      // N.X: el ángulo con su lado; N.Y: el otro ángulo que se da; N.Z: el que falta.
      var pide = pideTercero ? N.z : N.y;
      enun = 'En el triángulo ABC conoces ' + N.X + ' = ' + P + '°, ' + N.Y + ' = ' + Q + '° y ' + N.x + ' = ' + x + '. ¿Qué usas para encontrar ' + pide + '?';
      porque = 'Conoces un lado con su ángulo de enfrente (' + N.x + ' y ' + N.X + ') y ' + (pideTercero ? 'el ángulo que falta sale con 180°: ' + N.Z + ' = ' + R + '°.' : 'el ángulo de enfrente de ' + pide + '.') + ' Eso es la ley de senos.';
      if (!formulas) {
        correcta = LEY_SENOS;
        otras.push({ val: LEY_COSENOS, err: 'La ley de cosenos necesita dos lados, y aquí conoces uno. ' + porque });
      } else {
        var PZ = pideTercero ? N.Z : N.Y;
        correcta = { k: 'f-senos', h: apilada(pide, 'sen ' + PZ) + ' = ' + apilada(N.x, 'sen ' + N.X) };
        otras.push({ val: { k: 'f-senos-volteada', h: apilada(pide, 'sen ' + N.X) + ' = ' + apilada(N.x, 'sen ' + PZ) }, err: 'Cada lado va con el seno de su ángulo de enfrente. ' + porque });
        var otroL = pideTercero ? N.y : N.z;
        otras.push({ val: { k: 'f-cosenos', h: pide + '² = ' + N.x + '² + ' + otroL + '² − 2' + [N.x, otroL].sort().join('') + ' cos ' + PZ }, err: 'No conoces ' + otroL + ': la ley de cosenos necesita dos lados. ' + porque });
        otras.push({ val: { k: 'f-pitagoras', h: pide + '² = ' + N.x + '² + ' + otroL + '²' }, err: 'Pitágoras sólo vale con un ángulo de 90°, y aquí ninguno mide 90°. ' + porque });
        otras.push({ val: { k: 'f-razones', h: 'sen ' + N.X + ' = ' + apilada(N.x, pide) }, err: 'Sin ángulo recto no hay hipotenusa: CO/H no sirve. ' + porque });
      }
      // Las claves de la ley de senos, si sus ángulos son de la tabla.
      var Qp = pideTercero ? R : Q;
      claves = SEN[P] && SEN[Qp] ? ['sen:' + P + ',' + Qp + ',' + x] : [];
      datos.P = P; datos.Q = Q; datos.R = R; datos.x = x; datos.angulos = [P, Q, R];
    } else if (caso === 'cos-lado') {
      var y = rint(3, 30), z = rint(3, 30), X = anguloDato(20, 160);
      if (y === z) return null;
      var x2c = y * y + z * z - 2 * y * z * Math.cos(X * GRADO);   // ¿queda un ángulo recto en otro vértice?
      if (Math.abs(y * y + x2c - z * z) < 1e-6 || Math.abs(z * z + x2c - y * y) < 1e-6) return null;
      enun = 'En el triángulo ABC conoces ' + N.y + ' = ' + y + ', ' + N.z + ' = ' + z + ' y ' + N.X + ' = ' + X + '°. ¿Qué usas para encontrar ' + N.x + '?';
      porque = N.X + ' está entre ' + N.y + ' y ' + N.z + ': con dos lados y el ángulo entre ellos, el tercer lado sale con la ley de cosenos.';
      if (!formulas) {
        correcta = LEY_COSENOS;
        otras.push({ val: LEY_SENOS, err: 'La ley de senos necesita un lado con su ángulo de enfrente; no conoces ' + N.Y + ' ni ' + N.Z + '. ' + porque });
      } else {
        correcta = { k: 'f-cosenos', h: N.x + '² = ' + N.y + '² + ' + N.z + '² − 2' + N.y + N.z + ' cos ' + N.X };
        otras.push({ val: { k: 'f-cosenos-otro', h: N.x + '² = ' + N.y + '² + ' + N.z + '² − 2' + N.y + N.z + ' cos ' + N.Y }, err: 'El ángulo de la fórmula es el que está entre ' + N.y + ' y ' + N.z + ': ' + N.X + '. ' + porque });
        otras.push({ val: { k: 'f-senos', h: apilada(N.x, 'sen ' + N.X) + ' = ' + apilada(N.y, 'sen ' + N.Y) }, err: 'No conoces ' + N.Y + ': la ley de senos necesita un lado con su ángulo de enfrente. ' + porque });
        otras.push({ val: { k: 'f-pitagoras', h: N.x + '² = ' + N.y + '² + ' + N.z + '²' }, err: 'Pitágoras sólo vale con 90°, y ' + N.X + ' = ' + X + '°. ' + porque });
        otras.push({ val: { k: 'f-signo', h: N.x + '² = ' + N.y + '² + ' + N.z + '² + 2' + N.y + N.z + ' cos ' + N.X }, err: 'El término va con menos. Si el ángulo pasa de 90°, el coseno ya trae su signo. ' + porque });
      }
      claves = ['cos:' + Math.min(y, z) + ',' + Math.max(y, z) + ',' + X];
      datos.y = y; datos.z = z; datos.X = X;
    } else {
      var s = [rint(3, 25), rint(3, 25), rint(3, 25)];
      if (s[0] + s[1] <= s[2] || s[0] + s[2] <= s[1] || s[1] + s[2] <= s[0]) return null;
      if (rectangulo(s[0] * s[0], s[1] * s[1], s[2] * s[2])) return null;
      if (s[0] === s[1] && s[1] === s[2]) return null;
      if (formulas && s[0] === s[2]) return null; // con dos lados iguales, la fórmula del otro ángulo daría lo mismo
      enun = 'En el triángulo ABC conoces ' + N.x + ' = ' + s[0] + ', ' + N.y + ' = ' + s[1] + ' y ' + N.z + ' = ' + s[2] + '. ¿Qué usas para encontrar ' + N.X + '?';
      porque = 'Con los tres lados, cualquier ángulo sale despejando la ley de cosenos.';
      if (!formulas) {
        correcta = LEY_COSENOS;
        otras.push({ val: LEY_SENOS, err: 'No conoces ningún ángulo, y la ley de senos necesita un lado con su ángulo de enfrente. ' + porque });
      } else {
        correcta = { k: 'f-cos-angulo', h: 'cos ' + N.X + ' = ' + apilada(N.y + '² + ' + N.z + '² − ' + N.x + '²', '2' + N.y + N.z) };
        otras.push({ val: { k: 'f-cos-otro', h: 'cos ' + N.X + ' = ' + apilada(N.x + '² + ' + N.y + '² − ' + N.z + '²', '2' + N.x + N.y) }, err: 'Ésa da el ángulo ' + N.Z + ': arriba se resta el lado de enfrente del ángulo que buscas, ' + N.x + '. ' + porque });
        otras.push({ val: { k: 'f-cos-sin2', h: 'cos ' + N.X + ' = ' + apilada(N.y + '² + ' + N.z + '² − ' + N.x + '²', N.y + N.z) }, err: 'Falta el 2 de abajo: 2' + N.y + N.z + '. ' + porque });
        otras.push({ val: { k: 'f-cos-signo', h: 'cos ' + N.X + ' = ' + apilada(N.x + '² − ' + N.y + '² − ' + N.z + '²', '2' + N.y + N.z) }, err: 'Al despejar, el lado de enfrente queda restando: ' + N.y + '² + ' + N.z + '² − ' + N.x + '². ' + porque });
        otras.push({ val: { k: 'f-razones', h: 'sen ' + N.X + ' = ' + apilada(N.x, N.y) }, err: 'Sin ángulo recto no hay hipotenusa: CO/H no sirve. ' + porque });
      }
      claves = ['ang:' + Math.min(s[1], s[2]) + ',' + Math.max(s[1], s[2]) + ',' + s[0]];
      datos.lados = s;
    }
    if (!formulas) {
      otras.push({ val: PITAGORAS, err: 'Pitágoras sólo vale si hay un ángulo de 90°, y este triángulo no lo tiene. ' + porque });
      otras.push({ val: RAZONES, err: 'Las razones CO/H necesitan un ángulo recto: sin él no hay hipotenusa. ' + porque });
    }
    datos.correcta = correcta.k; datos.claves = claves;
    return armar(enun, correcta, { otras: otras }, {
      tema: '¿Cuál ley?', ask: 'Elige', texto: true,
      pasos: [porque.replace(/(ley de (?:senos|cosenos))\.?$/, '<b>$1</b>.')],
      datos: datos
    });
  }

  M.GENERADORES['lsc-angulos'] = sinRepetir(armaAngulos);
  M.GENERADORES['lsc-senos'] = sinRepetir(armaSenos);
  M.GENERADORES['lsc-cosenos'] = sinRepetir(armaCosenos);
  M.GENERADORES['lsc-cual'] = sinRepetir(armaCual);
})();
