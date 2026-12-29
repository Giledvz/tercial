/* Práctica de «Los fenómenos de las ondas» (Física, semana 30). Usa el motor de ejercicios-motor.js y las herramientas
 * de ejercicios-fisica.js (M.fisica: armar, juntar, azar). Cada generador devuelve
 * { enunciado, correcta, opciones: [{ val, ok, err }], meta }, con meta.pasos para enseñar la solución.
 *
 *   fo-medio          el cambio de medio: la frecuencia se queda; la rapidez y la longitud de onda cambian.
 *                     1 · λ en el otro medio, con f y las dos rapideces: un sonido que pasa del aire al agua o a una
 *                         barra de aluminio (o al revés), dos cuerdas atadas, unas olas que llegan a la playa
 *                     2 · λ en el otro medio a partir de λ en el primero (primero f = v/λ), con el sonido, las cuerdas
 *                         y las olas; la rapidez en el otro medio a partir de las dos λ
 *                     3 · con cm, kHz y cm/s, que se pasan a m, Hz y m/s
 *   fo-interferencia  dos fuentes iguales que van al mismo ritmo: ¿ahí se suman o se cancelan?
 *                     1 · dos bocinas con λ y la distancia entre ellas; dos puntas que golpean el agua, con λ en cm
 *                     2 · dos bocinas con f (λ = 340/f); el agua, con λ en cm
 *                     3 · la frecuencia más baja con la que un punto se queda casi en silencio o se oye más fuerte;
 *                         la cubeta de ondas con f y v en cm/s; dos bocinas con f en kHz
 *   fo-difraccion     ¿se abre mucho al pasar?, y qué sonidos rodean un obstáculo o pasan bien por una abertura.
 *                     1 · el sonido o unas olas, con λ y el ancho
 *                     2 · el sonido con f (λ = 340/f) o unas olas con f y v; los sonidos que rodean bien un poste o
 *                         pasan bien por una ventana: «hasta 680 Hz»
 *                     3 · de los que oímos (de 20 a 20,000 Hz), cuáles rodean bien; las rendijas en cm, con kHz;
 *                         bajo el agua, a ≈ 1,500 m/s
 *   fo-energia        la energía que rebota y la que pasa, E_i = E_r + E_t; la amplitud al cuadrado en un mismo medio.
 *                     1 · en joules y en porcentaje, en la unión de dos cuerdas o de dos resortes
 *                     2 · la regla del cuadrado: otra amplitud en la misma cuerda; lo que rebota, que va por la misma
 *                         cuerda, con la mitad o la tercera parte de la altura
 *                     3 · lo que pasa, que va por otra cuerda: lo que no rebota, sin la regla del cuadrado; en %; la
 *                         altura del que rebota a partir de su porcentaje de la energía
 *   fo-ideas          concepto: qué no cambia al cambiar de medio, por qué se oye detrás de una puerta, qué fenómeno es
 *                     el eco, los audífonos que cancelan el ruido, cómo regresa un pulso de un extremo fijo y otras.
 *                     Tiene pocas versiones por naturaleza y no cuenta para el mínimo de 200 enunciados. Recuerda las
 *                     que ya salieron en cada nivel para no repetirlas en una tanda.
 *
 * Números para hacer de cabeza (Gil enseña sin calculadora): todas las opciones, la correcta y las falsas, salen
 * exactas con a lo más dos decimales, o con «≈» si se redondean. Los valores son los de Las ondas y el sonido y de la
 * hoja Física 9: el sonido va a 340 m/s en el aire, a ≈ 1,500 m/s en el agua (todo lo que sale de esa rapidez lleva
 * «≈») y a 5,100 m/s en el aluminio (la tabla de la hoja; 15 veces la del aire); oímos de 20 a 20,000 Hz. Las
 * frecuencias del aire dan λ = 340/f exacta (170 Hz → 2 m); las del agua, 1,500/f (300 Hz → 5 m).
 * Los datos son de verdad: dos cuerdas con la misma tensión, la gruesa de 1.5 a 16 veces más pesada por metro (va de
 * 1.25 a 4 veces más lento); las olas del mar, de 0.1 a 0.25 Hz (una cada 4 a 10 s), mar adentro sin pasar la rapidez
 * de aguas hondas (≈ 1.56/f m/s) y cerca de la playa de 2 a 5 m/s; una cubeta de ondas con el agua de unos 6 mm, a
 * 24 cm/s; las puertas, de 0.8 a 1 m (la de 0.85 m es la de la lección); un pulso en una cuerda, de 2 a 50 J, y lo
 * que rebota en la unión, de 1 % a 60 % de la energía. Las bocinas están en un patio, conectadas al mismo aparato, y
 * la diferencia de caminos nunca pasa de la distancia entre ellas. Cada opción falsa es un error real, con su
 * explicación, y sólo se ofrece si se escribe de cabeza. Toda cuenta de los pasos sale de cabeza (ver «De cabeza»).
 * Lo que la lección ya resuelve y los problemas de la hoja no salen aquí: ver YA_RESUELTOS y DE_LA_HOJA.
 * M.fenomenosOndas queda expuesto para las pruebas (scratch/semana-30/fo-prueba-generadores.mjs) y para la tarea. */
(function () {
  'use strict';
  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var azar = F.azar;
  var NB = ' ';
  var V_AIRE = 340, V_AGUA = 1500, V_ALUMINIO = 5100;

  /* ---------- Números y textos ---------- */
  function r12(x) { return x === 0 || typeof x !== 'number' || !isFinite(x) ? x : Number(x.toPrecision(12)); }
  // Punto decimal, coma de miles, signo menos tipográfico.
  function fmt(x) {
    var r = r12(x);
    if (typeof r !== 'number' || !isFinite(r)) return String(r);
    if (r === 0) r = 0;
    var s = Math.abs(r).toFixed(9).replace(/\.?0+$/, '');
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (r < 0 ? F.MENOS : '') + p.join('.');
  }
  function exacto(x, dec) {
    var k = Math.pow(10, dec);
    return isFinite(x) && Math.abs(x * k - Math.round(x * k)) < 1e-9 * Math.max(1, Math.abs(x * k));
  }
  // Una cantidad que se escribe de cabeza: finita, mayor que 0 y con a lo más dos decimales.
  function limpio(x, dec) { return isFinite(x) && x > 0 && exacto(x, dec === undefined ? 2 : dec); }
  function de(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  // El número y su unidad, con un espacio que no se rompe (F.juntar no une m/s después de todo ni el %).
  function con(x, u) { return fmt(x) + NB + u; }
  function ms(x) { return con(x, 'm/s'); }
  function cms(x) { return con(x, 'cm/s'); }
  function hz(x) { return con(x, 'Hz'); }
  function khz(x) { return con(x, 'kHz'); }
  function mt(x) { return con(x, 'm'); }
  function cm(x) { return con(x, 'cm'); }
  function jl(x) { return con(x, 'J'); }
  function pc(x) { return con(x, '%'); }
  // Una opción falsa que no sale exacta se redondea, con «≈».
  function aprox(x, u) {
    if (limpio(x)) return con(x, u);
    if (x < 0.1) return '≈' + NB + con(Number(x.toPrecision(1)), u);
    var d = x >= 100 ? 0 : x >= 10 ? 1 : 2, k = Math.pow(10, d);
    return '≈' + NB + con(Math.round(x * k) / k, u);
  }
  // Lo que sale de la rapidez del sonido en el agua, ≈ 1,500 m/s, lleva «≈» aunque la división sea exacta.
  function cerca(x, u) { return limpio(x) ? '≈' + NB + con(x, u) : aprox(x, u); }
  function segun(agua, x, u) { return agua ? cerca(x, u) : aprox(x, u); }
  function falsa(cond, h, err) { return cond ? { h: h, err: err } : null; }
  function sub(l, k) { return l + '<sub>' + k + '</sub>'; }
  var L1 = sub('λ', 1), L2 = sub('λ', 2), VA = sub('v', 1), VB = sub('v', 2);
  var DD = 'Δd';
  function lista(desde, hasta, paso) {
    var out = [];
    for (var x = desde; x <= hasta + 1e-9; x = r12(x + paso)) out.push(r12(x));
    return out;
  }
  function esEntero(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function esMedio(x) { return esEntero(2 * x) && !esEntero(x); }
  // «2.5 λ», y «λ» sola cuando es una.
  function veces(k) { return k === 1 ? 'λ' : fmt(k) + NB + 'λ'; }
  // «la mitad», «la tercera parte»…: la altura de un pulso comparada con la del que llega.
  var PARTES = { 2: 'la mitad', 3: 'la tercera parte', 4: 'la cuarta parte', 5: 'la quinta parte' };

  /* ---------- Lo que ya está resuelto en la lección no sale aquí ----------
     Huella de un ejercicio: sus cantidades, cada una con su papel, ya en Hz, m/s, m y J, ordenadas y unidas con «|».
     Los papeles:
       f            la frecuencia, en Hz (en kHz se anota en Hz: 2.5 kHz es f:2500);
       v, v1, v2    la rapidez, en m/s: v cuando hay un solo medio (la interferencia, la difracción); v1 en el medio de
                    donde viene la onda y v2 en el medio al que pasa (el cambio de medio);
       l, l1, l2    la longitud de onda, en m, con los mismos números que v (17 cm es l1:0.17);
       d1, d2       las distancias de un punto a las dos fuentes, en m; s, la distancia entre las fuentes;
       n            la diferencia de caminos en longitudes de onda, Δd/λ (2.5 si se cancelan con 2.5 λ);
       ab           el ancho de la abertura o del obstáculo, en m;
       Ei, Er, Et   la energía que llega, la que rebota y la que pasa, en J;
       pr, pt       la parte de la energía que rebota y la que pasa, de 0 a 1 (25 % es pr:0.25);
       ar           la altura del pulso que rebota entre la del que llega (la mitad es ar:0.5);
       E1, E2, A1, A2, k   dos ondas en un mismo medio: sus energías en J, sus amplitudes en m y cuántas veces es una
                    amplitud la otra (k:2 si es el doble; si el enunciado da las dos amplitudes, va A1 y A2, sin k).
     Cada dato se anota una sola vez y en una sola unidad, ya pasada: 17 cm es l1:0.17, nunca también 17; 2.5 kHz,
     f:2500. Lo que se deduce del enunciado y no se pide no se anota (en la interferencia, Δd no lleva papel: sale de
     d1 y d2). Los números van como en JavaScript, con seis cifras: «0.772727», «1500», sin unidades ni comas. Una
     entrada junta todo lo que se dice de un mismo problema, con sus respuestas; puede traer de más, nunca de menos.
     Un ejercicio la repite si todas sus cantidades (datos y respuesta) están en ella, con sus papeles o con 1 y 2
     intercambiados (v1 ↔ v2, l1 ↔ l2, d1 ↔ d2, A1 ↔ A2, E1 ↔ E2: ir del aire al agua y pedir λ en el agua es el mismo
     problema que ir del agua al aire y pedir λ en el agua; pedir λ en el aire, no); o si tiene 4 cantidades o más y
     todos sus números están en ella, aunque con otros papeles. Una pregunta sin cantidades (las de concepto) se
     compara por su texto: «texto:<enunciado en minúsculas, sin etiquetas>». M.fenomenosOndas.huella(datos) da la
     huella de un ejercicio, con 1 y 2 en el orden que da la menor en orden alfabético. */
  var YA_RESUELTOS = [
    // La escena de la cuerda: de 10 m/s a 5 m/s; rebota con 1/3 de la altura y 1/9 de la energía; pasa 8/9.
    'ar:0.333333|pr:0.111111|pt:0.888889|v1:10|v2:5',
    // La escena de las dos fuentes: 4 Hz, λ = 10 cm, 40 cm/s, a 20 cm una de otra; P a 30 cm y 35 cm, quieto.
    'd1:0.3|d2:0.35|f:4|l:0.1|n:0.5|s:0.2|v:0.4',
    // La misma f en dos medios: 4 Hz; a 40 cm/s, λ = 10 cm, y a 20 cm/s, λ = 5 cm.
    'f:4|l1:0.1|l2:0.05|v1:0.4|v2:0.2',
    // El puente: una puerta de 0.85 m; λ al menos 0.85 m: hasta 400 Hz.
    'ab:0.85|f:400|l:0.85|v:340',
    // La energía que se reparte: un pulso de 9 J; rebota 1 J (1/3 de la altura) y pasan 8 J.
    'Ei:9|Er:1|Et:8|ar:0.333333|pr:0.111111|pt:0.888889',
    // Las bocinas de Cuidado: a 2 m una de otra; tú, a 5 m y a 6 m: Δd = 1 m.
    'd1:5|d2:6|s:2',
    // El vidrio, ≈ 4 % por cara, y el sonido del aire al agua, ≈ 0.1 %.
    'pr:0.04|pt:0.96', 'pr:0.999|pt:0.001',
    // La difracción de la regla: una puerta de 0.85 m; un sonido de 340 Hz (λ = 1 m) la rodea, y uno de 3,400 Hz
    // (λ = 0.1 m), mucho menos.
    'ab:0.85|f:340|l:1|v:340', 'ab:0.85|f:3400|l:0.1|v:340',
    // El ejemplo 1: una bocina de 250 Hz junto a una alberca: 1.36 m en el aire y ≈ 6 m en el agua.
    'f:250|l1:1.36|l2:6|v1:340|v2:1500',
    // El ejemplo 2: dos bocinas de 425 Hz (λ = 0.8 m); a 4 m y a 5.2 m: Δd = 1.2 m = 1.5 λ, se cancelan.
    'd1:4|d2:5.2|f:425|l:0.8|n:1.5|v:340'
  ];
  // La hoja de Gil, Física 9: la nota la (440 Hz) en el aire (340 m/s) y en el agua (la hoja usa 1,400 m/s; aquí,
  // también con ≈ 1,500), la cuerda de guitarra (140 m/s y λ = 0.3 m) y la cuerda tensa (200 Hz y 130 m/s). Con un
  // solo medio, sus datos van en el medio 1. Ninguna sale en los generadores (440 Hz no da λ de cabeza, y las cuerdas
  // de aquí van de 2 a 24 m/s), pero se anotan para que nunca salgan.
  var DE_LA_HOJA = [
    'f:440|l1:0.772727|l2:3.18182|v1:340|v2:1400',
    'f:440|l1:0.772727|l2:3.40909|v1:340|v2:1500',
    'f:466.667|l1:0.3|v1:140',
    'f:200|l1:0.65|v1:130'
  ];
  // La tarea del cuaderno (examenes-pdf/tarea-fenomenos-ondas.html): sus 112 huellas, de
  // excluir-practica.json, para que la práctica no repita sus ejercicios.
  var EN_LA_TAREA = [
    "A1:0.03|A2:0.09|E1:2|E2:18", "A1:0.04|A2:0.16|E1:2|E2:32", "A1:0.06|A2:0.09|E1:12|E2:27",
    "A1:0.07|A2:0.14|E1:5|E2:20", "A1:0.25|A2:0.5|E1:0.3|E2:1.2", "A1:0.5|A2:1.5", "E1:0.02|E2:2|k:10",
    "E1:15|E2:60|k:0.5", "E1:180|E1:90|E2:45|k:2", "E1:18|E2:8|k:1.5", "E1:2|E2:50|k:5", "E1:3|E2:75|k:5",
    "E1:54|E2:6|k:0.333333", "Ei:0.8|Er:0.2|Et:0.6", "Ei:1.5|Er:0.3|Et:1.2|pt:0.8", "Ei:120|Er:72|Et:48|pt:0.4",
    "Ei:2.4|Er:0.6|Et:1.8|pt:0.75", "Ei:3.2|Er:0.16|Et:3.04|pr:0.05", "Ei:40|Er:30|Et:10|pt:0.25",
    "Ei:60|Er:15|Et:45", "Ei:64|Er:16|Et:48|pr:0.25", "Ei:70|Er:14|Et:56", "Ei:80|Er:20|Et:60|pr:0.25",
    "Ei:90|Er:85.5|Et:4.5|pr:0.95", "ab:0.0007|l:7e-7", "ab:0.08|f:4250|v:340", "ab:0.12|f:2000|l:0.17|v:340",
    "ab:0.16|f:2125|v:340", "ab:0.3|f:136|l:2.5|v:340", "ab:0.7|f:170|l:2|v:340", "ab:0.8|f:1875|v:1500",
    "ab:0.95|f:100|f:8500|l:0.04|l:3.4|v:340", "ab:1.1|f:5000|l:0.068|v:340", "ab:1.8|f:375|l:4|v:1500",
    "ab:2.4|f:6800|l:0.05|v:340", "ab:2.5|l:3.5", "ab:2.6|f:68|l:5|v:340", "ab:2.72|f:125|v:340", "ab:2|ab:45|l:3",
    "ab:3.5|f:7500|l:0.2|v:1500", "ab:30|f:680|l:0.5|v:340", "ab:35|f:0.1|l:80|v:8", "ab:4.25|f:80|v:340",
    "ab:70|f:0.1|v:7", "ab:90|l:8", "d1:0.124|d2:0.1|l:0.016|n:1.5", "d1:0.15|d2:0.175|f:24|n:2.5|v:0.24",
    "d1:0.15|d2:0.186|l:0.012|n:3", "d1:0.196|d2:0.1|f:5|n:2|v:0.24", "d1:0.21|d2:0.28|l:0.035|n:2",
    "d1:0.25|d2:0.425|l:0.07|n:2.5", "d1:0.3225|d2:0.3|l:0.045|n:0.5", "d1:0.3|d2:0.57|l:0.09|n:3",
    "d1:0.4|d2:0.76|l:0.12|n:3", "d1:1.2|d2:1.56|f:2.5|n:1.5|v:0.6", "d1:10|d2:15|f:750|n:2.5|v:1500",
    "d1:12|d2:32|f:300|n:4|v:1500", "d1:13|d2:5|f:85|n:2|v:340", "d1:2.2|d2:5.35|l:0.9|n:3.5",
    "d1:2.6|d2:3.4|l:0.4|n:2", "d1:3.5|d2:4.86|f:500|n:2|v:340", "d1:3.75|d2:3|l:0.25|n:3", "d1:3|d2:4.5|l:0.6|n:2.5",
    "d1:3|d2:5.55|f:200|n:1.5|v:340", "d1:4|d2:7|l:1.5|n:2", "d1:6.85|d2:6|f:1000|n:2.5|v:340",
    "d1:6|d2:8.8|l:1.4|n:2|n:2.5|s:3.5", "d1:8|d2:9.25|l:2.5|n:0.5", "f:0.08|l1:200|l2:50|v1:16|v2:4",
    "f:0.3|l1:12|l2:6|v1:3.6|v2:1.8", "f:1000|l1:1.5|l2:5.1|v1:1500|v2:5100", "f:100|n:0.5|v:340",
    "f:10|l1:0.8|l2:2|v1:8|v2:20", "f:12|l1:1.25|l2:2.5|v1:15|v2:30", "f:1500|l1:1|l2:3.4|v1:1500|v2:5100",
    "f:15|l1:0.8|l2:1.2|v1:12|v2:18", "f:1700|n:0.5|v:340", "f:2000|l1:0.75|l2:2.55|v1:1500|v2:5100",
    "f:200|l1:25.5|l2:7.5|v1:5100|v2:1500", "f:2500", "f:3000|l1:0.5|l2:1.7|v1:1500|v2:5100", "f:330",
    "f:3|l1:0.2|l2:0.6|v1:0.6|v2:1.8", "f:500|l1:10.2|l2:3|v1:5100|v2:1500", "f:5|l1:1.4|l2:2.8|v1:7|v2:14",
    "f:600|n:0.5|v:1500", "f:750|l1:2|l2:6.8|v1:1500|v2:5100", "f:850|l:0.4|l:2.5|v:340", "k:3", "pr:0.7|pt:0.3",
    "pr:0.85|pt:0.15",
    "texto:das un tirón al cable de un tendedero amarrado a dos postes. ¿cómo regresa el pulso desde el otro poste?",
    "texto:dos goteras en un charco dejan líneas quietas.", "texto:el aceite sobre un charco se ve de colores.",
    "texto:el golpe de un tambor pasa del aire a una pared de ladrillo, donde va más rápido. ¿qué cambia y qué no?",
    "texto:el sonido de una campana rebota en la pared de una iglesia. ¿cambian su frecuencia, su rapidez o su λ?",
    "texto:el ultrasonido muestra a un bebé en el vientre.", "texto:en el baño, los azulejos te regresan la voz.",
    "texto:gritas dentro de un pozo y tu voz regresa. tu primo dice: «es refracción: el sonido se desvió en el agua del fondo».",
    "texto:la radio am se oye detrás de un cerro.", "texto:las olas de dos lanchas se cruzan y suben más.",
    "texto:mandas un pulso por una cuerda de saltar; tu amiga sostiene la otra punta sin moverla. ¿cómo regresa?",
    "texto:un barco pesquero busca un banco de sardinas con su sonar: el eco regresa 0.08 s después. con el sonido a ≈ 1,500 m/s en el mar, ¿a qué profundidad están?",
    "texto:un delfín ubica un pez con sus chasquidos.",
    "texto:un murciélago chilla y oye el eco de una polilla 0.02 s después. ¿a qué distancia está la polilla?",
    "texto:un resorte pasa sus ondas a otro resorte, donde van al triple de rápido. ¿qué le pasa a su λ?",
    "texto:un sonido entra a una pared y va más rápido.",
    "texto:una cadena cuelga de un gancho con la punta de abajo suelta. mandas un pulso desde arriba. ¿cómo regresa?",
    "texto:una ola llega a la pared de una alberca y rebota. ¿la ola que regresa tiene otra λ?",
    "texto:una ola se frena al llegar a un bajo de arena.", "texto:unas ondas pasan entre dos piedras y se abren.",
    "texto:«en una sala de conciertos hay un asiento donde una nota casi no se oye. ahí la energía del sonido desaparece.»"
  ];

  function plano(html) {
    return String(html || '').replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<\/?sub>/g, '').replace(/<[^>]+>/g, ' ')
      .replace(/[  ]/g, ' ').replace(/−/g, '-').replace(/\s+/g, ' ');
  }
  function claveTexto(html) { return 'texto:' + plano(html).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function valor(v) { return typeof v === 'number' ? String(Number(v.toPrecision(6))) : String(v); }
  function cantidades(d) {
    var out = [];
    Object.keys(d || {}).forEach(function (k) {
      if (d[k] === undefined || d[k] === null) return;
      [].concat(d[k]).forEach(function (v) { out.push(k + ':' + valor(v)); });
    });
    return out.sort();
  }
  // El 1 por el 2: v1 ↔ v2, l1 ↔ l2, d1 ↔ d2, A1 ↔ A2, E1 ↔ E2.
  function intercambia(c) { return c.replace(/^([vldAE])([12]):/, function (_, l, k) { return l + (k === '1' ? '2' : '1') + ':'; }); }
  function huella(d) {
    if (typeof d === 'string') return claveTexto(d);
    var todas = cantidades(d && (d.dados || d.pide) ? Object.assign({}, d.dados, d.pide) : d);
    var a = todas.join('|'), b = todas.map(intercambia).sort().join('|');
    return a <= b ? a : b;
  }
  var LISTAS = YA_RESUELTOS.concat(DE_LA_HOJA, EN_LA_TAREA);
  var RESUELTOS = LISTAS.filter(function (k) { return k.indexOf('texto:') !== 0; }).map(function (k) { return k.split('|'); });
  var NUMEROS = RESUELTOS.map(function (e) { return e.map(function (c) { return c.split(':')[1]; }); });
  var TEXTOS = {};
  LISTAS.forEach(function (k) { if (k.indexOf('texto:') === 0) TEXTOS[k] = true; });
  function dentro(lista, entrada) {
    var resto = entrada.slice();
    return lista.every(function (c) { var i = resto.indexOf(c); if (i < 0) return false; resto.splice(i, 1); return true; });
  }
  function repite(p) {
    if (TEXTOS[claveTexto(p.en)]) return true;
    var todas = cantidades(Object.assign({}, p.dados, p.pide));
    if (!todas.length) return false;
    var otra = todas.map(intercambia).sort();
    var nums = todas.map(function (c) { return c.split(':')[1]; });
    return RESUELTOS.some(function (e, i) {
      if (dentro(todas, e) || dentro(otra, e)) return true;
      return nums.length >= 4 && dentro(nums, NUMEROS[i]);
    });
  }

  /* ---------- Armar ---------- */
  function limpiaFalsas(lista) { return lista.filter(function (f) { return f && f.h !== undefined && f.h !== null; }); }
  function suficientes(q) {
    var vistas = {}, n = 0;
    vistas[F.juntar(q.ok)] = true;
    limpiaFalsas(q.falsas).forEach(function (f) { var h = F.juntar(f.h); if (!vistas[h]) { vistas[h] = true; n++; } });
    return n >= 3;
  }
  function cabeEnReto(q) {
    if (plano(q.en).trim().length > 120) return false;
    if (plano(q.ok).trim().length > 45) return false;
    if (limpiaFalsas(q.falsas).some(function (f) { return plano(f.h).trim().length > 45; })) return false;
    return plano((q.pasos || []).join(' ')).trim().length <= 170;
  }
  /* ---------- De cabeza ----------
     Toda cuenta de los pasos sale sin calculadora; si no, el ejercicio se descarta (en intenta). Es la regla de Los
     gases ideales: sin el punto y sin los ceros del final, una multiplicación es de cabeza si un factor es de hasta 5
     y el otro de hasta tres cifras, o uno es de hasta 12 y el otro de hasta 100, o los dos son de hasta 20, o se
     parte en 25 × 4 o en 5 × 2 hasta llegar a eso. Una división n/d = q, si d × q es de cabeza. Se revisan los pasos
     tal como los verá el alumno: las fracciones con números y las cadenas a × b × c. */
  function mantisa(x) {
    var s = String(r12(Math.abs(x)));
    if (s.indexOf('e') >= 0) return Infinity;
    s = s.replace('.', '').replace(/^0+/, '').replace(/0+$/, '');
    return s ? Number(s) : 0;
  }
  function facilProd(A, B) {
    if (A > B) { var t = A; A = B; B = t; }
    if (A <= 1 || (A <= 5 && B <= 999) || (A <= 12 && B <= 100) || (A <= 20 && B <= 20)) return true;
    if (A % 25 === 0 && B % 4 === 0 && facilProd(A / 25, B / 4)) return true;
    if (B % 25 === 0 && A % 4 === 0 && facilProd(A / 4, B / 25)) return true;
    if (A % 5 === 0 && B % 2 === 0 && facilProd(A / 5, B / 2)) return true;
    if (B % 5 === 0 && A % 2 === 0 && facilProd(A / 2, B / 5)) return true;
    return false;
  }
  function porCabeza(a, b) { return facilProd(mantisa(a), mantisa(b)); }
  function numero(s) { return Number(s.replace(/,/g, '').replace(/−/g, '-')); }
  function deCabeza(q) {
    var ok = true, h = (q.pasos || []).join(' ').replace(/&nbsp;| /g, ' ');
    h = h.replace(/<span class="fr"><span class="fr__n">([^<]*)<\/span><span class="fr__d">([^<]*)<\/span><\/span>/g, function (todo, n, d) {
      var mn = n.trim().match(/^([\d,]+(?:\.\d+)?)$/), md = d.trim().match(/^([\d,]+(?:\.\d+)?)$/);
      if (mn && md) {
        var nn = numero(mn[1]), dd = numero(md[1]), c = r12(nn / dd);
        if (nn !== 1 && exacto(c, 4) && !porCabeza(dd, c)) ok = false;
        if (!exacto(c, 4)) ok = false;
      }
      return ' ' + n + ' ⁄ ' + d + ' ';
    });
    var t = h.replace(/<[^>]+>/g, ' '), m;
    var cadena = /\d[\d,]*(?:\.\d+)?(?:\s*×\s*\d[\d,]*(?:\.\d+)?)+/g;
    while ((m = cadena.exec(t))) {
      var fs = m[0].split('×').map(function (x) { return numero(x.trim()); });
      for (var i = 1, acum = fs[0]; i < fs.length; acum = r12(acum * fs[i]), i++) if (!porCabeza(acum, fs[i])) ok = false;
    }
    return ok;
  }
  // En el enunciado, «λ = 40 cm» no se parte: en un celular, el «=» no empieza renglón.
  function pega(en) { return en.replace(/(λ|Δd) = /g, '$1' + NB + '=' + NB); }
  function arma(q, tema) {
    return F.armar(pega(q.en), q.ok, limpiaFalsas(q.falsas), {
      ask: q.ask || 'Resuelve', tema: tema, pasos: q.pasos || [], texto: true,
      datos: Object.assign({}, q.datos, { dados: q.dados, pide: q.pide })
    });
  }
  // Primero se escoge el tipo y se insiste con él, para que cada tipo salga con la misma frecuencia aunque unos
  // encuentren números de cabeza más rápido que otros; si en 2,000 intentos no da, cualquiera.
  function intenta(fns, tema, nivel) {
    var p = null, respaldo = null, q, fn = azar(fns);
    for (var i = 0; i < 4000; i++) {
      q = (i < 2000 ? fn : azar(fns))();
      if (!q || !suficientes(q) || !deCabeza(q)) continue;
      if (nivel === 2 && !cabeEnReto(q)) continue;
      if (!repite(q)) { p = q; break; }
      respaldo = respaldo || q;
    }
    q = p || respaldo;
    return arma(q, tema);
  }
  function nivelValido(n) { return n === 2 || n === 3 ? n : 1; }

  /* ==================================================================
     Cambio de medio: la frecuencia se queda; v y λ cambian
     ================================================================== */
  // Frecuencias con λ de cabeza: 340/f en el aire, 1,500/f en el agua y 5,100/f en el aluminio (15 veces la del aire).
  var F_AIRE = [20, 25, 34, 40, 50, 68, 80, 85, 100, 125, 136, 170, 200, 250, 272, 340, 400, 425, 500, 680, 850, 1000, 1360,
    1700, 2000, 3400, 6800, 8500, 17000];
  var F_AGUA = [20, 25, 30, 40, 50, 60, 75, 100, 120, 125, 150, 200, 250, 300, 375, 400, 500, 600, 750, 1000, 1200, 1250,
    1500, 2000, 2500, 3000, 3750, 5000, 6000, 7500, 10000, 15000];
  var F_ALUMINIO = F_AIRE.concat([30, 60, 75, 102, 150, 204, 255, 300, 510, 1020, 1275, 2550, 5100]);
  var MEDIO = {
    aire: { v: V_AIRE, el: 'el aire', en: 'en el aire', fs: F_AIRE },
    agua: { v: V_AGUA, el: 'el agua', en: 'en el agua', fs: F_AGUA, aprox: true },
    aluminio: { v: V_ALUMINIO, el: 'el aluminio', en: 'en el aluminio', fs: F_ALUMINIO }
  };
  // Las rapideces, como se dicen: «En el aire va a 340 m/s, y en el agua, a ≈ 1,500 m/s.»
  function rapidezDicha(m) { return (MEDIO[m].aprox ? '≈' + NB : '') + ms(MEDIO[m].v); }
  // De dónde sale y a dónde pasa el sonido, con las frecuencias que tienen sentido para cada fuente.
  var SONIDOS = [
    { de: 'aire', a: 'agua', min: 20, max: 17000, txt: function (f) { return 'Una bocina junto a una alberca da un tono de ' + hz(f) + ', y parte del sonido pasa al agua.'; } },
    { de: 'aire', a: 'agua', min: 1000, max: 4000, txt: function (f) { return 'Un silbato suena a ' + hz(f) + ' junto a un lago, y parte del sonido entra al agua.'; } },
    { de: 'agua', a: 'aire', min: 20, max: 17000, txt: function (f) { return 'Una bocina bajo el agua de una alberca da un tono de ' + hz(f) + ', y parte del sonido sale al aire.'; } },
    { de: 'agua', a: 'aire', min: 100, max: 4000, txt: function (f) { return 'Una ballena canta a ' + hz(f) + ' cerca de la superficie, y parte del sonido sale al aire.'; } },
    { de: 'aire', a: 'aluminio', min: 20, max: 17000, txt: function (f) { return 'Un sonido de ' + hz(f) + ' llega por el aire a una barra larga de aluminio, y parte de él entra en ella.'; } },
    { de: 'aluminio', a: 'aire', min: 200, max: 5100, txt: function (f) { return 'Golpeas la punta de una barra de aluminio: un sonido de ' + hz(f) + ' la recorre y sale al aire.'; } }
  ];
  function lam(v, f) { return r12(v / f); }
  var PASO_F = 'La frecuencia no cambia: la pone la fuente.';

  // 1 · El sonido: f y las dos rapideces; λ en el medio al que pasa.
  function m1Sonido() {
    var c = de(SONIDOS), o = MEDIO[c.de], d = MEDIO[c.a], f = de(d.fs);
    if (f < c.min || f > c.max) return null;
    var l2 = lam(d.v, f), l1 = lam(o.v, f), agua = !!(o.aprox || d.aprox);
    var otro = r12(f / d.v), por = r12(d.v * f), periodo = r12(1 / f);
    if (!limpio(l2)) return null;
    return {
      en: c.txt(f) + ' ' + (o.en.charAt(0).toUpperCase() + o.en.slice(1)) + ' va a ' + rapidezDicha(c.de) + ', y ' + d.en + ', a ' +
        rapidezDicha(c.a) + '. ¿Qué longitud de onda tiene ' + d.en + '?',
      ok: segun(d.aprox, l2, 'm'),
      falsas: [
        falsa(true, segun(o.aprox, l1, 'm'), 'Ésa es la de ' + o.el + ': ' + d.en + ' el sonido va a ' + rapidezDicha(c.a) + '.'),
        falsa(true, segun(d.aprox, otro, 'm'), 'Volteaste la fracción: λ = v/f, la rapidez entre la frecuencia.'),
        falsa(por <= 100000, segun(d.aprox, por, 'm'), 'Multiplicaste: de v = λf sale λ = v/f.'),
        falsa(true, aprox(periodo, 'm'), 'Ése es el periodo, 1/f, en segundos. La longitud de onda es λ = v/f.')
      ],
      pasos: [PASO_F + ' ' + d.en.charAt(0).toUpperCase() + d.en.slice(1) + ' también es de ' + hz(f) + '.',
        L2 + ' = ' + fr(VB, 'f') + (d.aprox ? ' ≈ ' : ' = ') + fr(fmt(d.v), fmt(f)) + ' = <b>' + mt(l2) + '</b>.'],
      ask: 'La longitud de onda',
      datos: { tipo: 'medio-sonido', u: 'm', resp: l2, agua: agua, f: f, v1: o.v, v2: d.v, l2: l2 },
      dados: { f: f, v1: o.v, v2: d.v }, pide: { l2: l2 }
    };
  }

  // Dos cuerdas atadas con la misma tensión: la gruesa es la lenta.
  var V_CUERDA = [2, 2.5, 3, 4, 5, 6, 7.5, 8, 9, 10, 12, 15, 16, 18, 20, 24];
  var F_CUERDA = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5];
  function cuerdas() {
    var va = de(V_CUERDA), vb = de(V_CUERDA), razon = Math.max(va, vb) / Math.min(va, vb);
    if (razon < 1.25 || razon > 4) return null;
    var delgadaPrimero = va > vb;
    return { va: va, vb: vb, A: delgadaPrimero ? 'delgada' : 'gruesa', B: delgadaPrimero ? 'gruesa' : 'delgada' };
  }
  function m1Cuerda() {
    var c = cuerdas(); if (!c) return null;
    var f = de(F_CUERDA), l1 = lam(c.va, f), l2 = lam(c.vb, f);
    if (!limpio(l1) || !limpio(l2) || Math.max(l1, l2) > 8 || Math.min(l1, l2) < 0.25) return null;
    var otro = r12(f / c.vb), por = r12(c.vb * f), alReves = r12(l1 * c.va / c.vb);
    return {
      en: 'Una cuerda ' + c.A + ' está atada a una ' + c.B + ', las dos con la misma tensión. Mueves la punta de la ' + c.A +
        ' a ' + hz(f) + ': la onda va a ' + ms(c.va) + ' en la ' + c.A + ' y a ' + ms(c.vb) + ' en la ' + c.B +
        '. ¿Qué longitud de onda tiene en la ' + c.B + '?',
      ok: mt(l2),
      falsas: [
        falsa(true, mt(l1), 'Ésa es la de la cuerda ' + c.A + ': en la ' + c.B + ' va a ' + ms(c.vb) + '.'),
        falsa(true, aprox(otro, 'm'), 'Volteaste la fracción: λ = v/f.'),
        falsa(true, aprox(por, 'm'), 'Multiplicaste: de v = λf sale λ = v/f.'),
        falsa(limpio(alReves), mt(alReves), 'Al revés: en la cuerda más ' + (c.vb < c.va ? 'lenta, λ es más corta.' : 'rápida, λ es más larga.'))
      ],
      pasos: [PASO_F + ' En la ' + c.B + ' también es de ' + hz(f) + '.',
        L2 + ' = ' + fr(VB, 'f') + ' = ' + fr(fmt(c.vb), fmt(f)) + ' = <b>' + mt(l2) + '</b>.'],
      ask: 'La longitud de onda',
      datos: { tipo: 'medio-cuerda', u: 'm', resp: l2, f: f, v1: c.va, v2: c.vb, l2: l2 },
      dados: { f: f, v1: c.va, v2: c.vb }, pide: { l2: l2 }
    };
  }

  // Las olas: de 0.1 a 0.25 Hz. Mar adentro no pasan de la rapidez de aguas hondas, ≈ 1.56/f; cerca de la playa, de 2 a 5 m/s.
  var OLAS = [{ f: 0.1, cada: 10 }, { f: 0.125, cada: 8 }, { f: 0.2, cada: 5 }, { f: 0.25, cada: 4 }];
  var V_PLAYA = [2, 2.5, 3, 3.5, 4, 4.5, 5];
  function olas() {
    var o = de(OLAS), v2 = de(V_PLAYA), v1 = de(lista(4, Math.floor(2 * 1.56 / o.f) / 2, 0.5));
    if (v1 < v2 + 1.5) return null;
    return { f: o.f, cada: o.cada, v1: v1, v2: v2, l1: lam(v1, o.f), l2: lam(v2, o.f) };
  }
  function m1Olas() {
    var o = olas(); if (!o) return null;
    if (!limpio(o.l1) || !limpio(o.l2)) return null;
    var otro = r12(o.f / o.v2), por = r12(o.v2 * o.f);
    return {
      en: 'Mar adentro, unas olas de ' + hz(o.f) + ' (una cada ' + o.cada + ' s) van a ' + ms(o.v1) +
        '. Cerca de la playa, donde el agua es baja, van a ' + ms(o.v2) + '. ¿Qué longitud de onda tienen cerca de la playa?',
      ok: mt(o.l2),
      falsas: [
        falsa(true, mt(o.l1), 'Ésa es la de mar adentro: cerca de la playa van más lento.'),
        falsa(true, aprox(otro, 'm'), 'Volteaste la fracción: λ = v/f.'),
        falsa(true, aprox(por, 'm'), 'Multiplicaste: de v = λf sale λ = v/f.'),
        falsa(true, mt(o.cada), 'Ése es el tiempo entre una ola y otra, ' + o.cada + ' s. La longitud de onda es λ = v/f.')
      ],
      pasos: [PASO_F + ' Cerca de la playa también es de ' + hz(o.f) + '.',
        L2 + ' = ' + fr(VB, 'f') + ' = ' + fr(fmt(o.v2), fmt(o.f)) + ' = <b>' + mt(o.l2) + '</b>.'],
      ask: 'La longitud de onda',
      datos: { tipo: 'medio-olas', u: 'm', resp: o.l2, f: o.f, v1: o.v1, v2: o.v2, l2: o.l2 },
      dados: { f: o.f, v1: o.v1, v2: o.v2 }, pide: { l2: o.l2 }
    };
  }

  // 2 · λ en el otro medio a partir de λ en el primero: primero f = v₁/λ₁, que no cambia; luego λ₂ = v₂/f.
  function deLambda(o) {
    var f = r12(o.v1 / o.l1), l2 = r12(o.v2 / f);
    var alReves = r12(o.l1 * o.v1 / o.v2), porLambda = r12(o.v2 * o.l1), entreLambda = r12(o.v2 / o.l1);
    return {
      en: o.en, ok: segun(o.agua, l2, 'm'),
      falsas: [
        falsa(true, mt(o.l1), 'La frecuencia se queda, pero la rapidez cambia, y λ con ella.'),
        falsa(true, segun(o.agua, alReves, 'm'), 'Al revés: ' + (o.v2 > o.v1 ? 'más rápido, λ más larga.' : 'más lento, λ más corta.')),
        falsa(true, segun(o.agua, porLambda, 'm'), 'Multiplicaste la rapidez por λ. Primero, f = v/λ.'),
        falsa(true, segun(o.agua, entreLambda, 'm'), 'Dividiste entre λ; se divide entre f = ' + hz(f) + '.')
      ],
      pasos: ['f = ' + fr(fmt(o.v1), fmt(o.l1)) + ' = ' + hz(f) + ', ' + o.igual + '.',
        L2 + (o.agua ? ' ≈ ' : ' = ') + fr(fmt(o.v2), fmt(f)) + ' = <b>' + mt(l2) + '</b>.'],
      ask: 'La longitud de onda',
      datos: { tipo: o.tipo, u: 'm', resp: l2, f: f, v1: o.v1, v2: o.v2, l1: o.l1, l2: l2 },
      dados: { v1: o.v1, v2: o.v2, l1: o.l1 }, pide: { l2: l2 }
    };
  }
  function m2Sonido() {
    var par = de([['aire', 'agua'], ['aire', 'aluminio'], ['aluminio', 'aire']]), o = MEDIO[par[0]], d = MEDIO[par[1]];
    var f = de(F_AIRE);
    if (f > 17000 || (par[0] === 'aluminio' && f < 200)) return null;
    var l1 = lam(o.v, f), l2 = lam(d.v, f);
    if (!limpio(l1) || !limpio(l2)) return null;
    return deLambda({
      en: de(['Un sonido', 'Un tono', 'Una nota']) + ' tiene λ = ' + mt(l1) + ' ' + o.en + ', a ' + ms(o.v) + '. Pasa al ' + par[1] +
        ', donde va a ' + rapidezDicha(par[1]) + '. ¿Qué λ tiene ahí?',
      v1: o.v, v2: d.v, l1: l1, agua: !!d.aprox, igual: 'la misma ' + d.en, tipo: 'medio-sonido-l'
    });
  }
  function m2Cuerda() {
    var c = cuerdas(); if (!c) return null;
    var f = de(F_CUERDA), l1 = lam(c.va, f), l2 = lam(c.vb, f);
    if (!limpio(l1) || !limpio(l2) || Math.max(l1, l2) > 8 || Math.min(l1, l2) < 0.25) return null;
    return deLambda({
      en: 'En una cuerda ' + c.A + ', una onda va a ' + ms(c.va) + ' con λ = ' + mt(l1) + '. Pasa a una ' + c.B + ', donde va a ' +
        ms(c.vb) + '. ¿Qué λ tiene ahí?',
      v1: c.va, v2: c.vb, l1: l1, agua: false, igual: 'la misma en la ' + c.B, tipo: 'medio-cuerda-l'
    });
  }
  function m2Olas() {
    var o = olas(); if (!o) return null;
    if (!limpio(o.l1) || !limpio(o.l2)) return null;
    return deLambda({
      en: 'Mar adentro, unas olas van a ' + ms(o.v1) + ' con λ = ' + mt(o.l1) + '. Cerca de la playa van a ' + ms(o.v2) + '. ¿Qué λ tienen ahí?',
      v1: o.v1, v2: o.v2, l1: o.l1, agua: false, igual: 'la misma en la playa', tipo: 'medio-olas-l'
    });
  }
  // La rapidez en el otro medio, con las dos λ: f = v₁/λ₁ y v₂ = λ₂f.
  function m2Rapidez() {
    var o, en;
    if (Math.random() < 0.5) {
      var c = cuerdas(); if (!c) return null;
      var fc = de(F_CUERDA);
      o = { v1: c.va, v2: c.vb, f: fc, l1: lam(c.va, fc), l2: lam(c.vb, fc) };
      if (Math.max(o.l1, o.l2) > 8 || Math.min(o.l1, o.l2) < 0.25) return null;
      en = 'En una cuerda ' + c.A + ', una onda va a ' + ms(c.va) + ' con λ = ' + mt(o.l1) + '. Al pasar a una ' + c.B + ', su λ es de ' +
        mt(o.l2) + '. ¿Qué rapidez lleva?';
    } else {
      o = olas(); if (!o) return null;
      en = 'Mar adentro, unas olas van a ' + ms(o.v1) + ' con λ = ' + mt(o.l1) + '. Cerca de la playa, su λ es de ' + mt(o.l2) + '. ¿Qué rapidez llevan ahí?';
    }
    if (!limpio(o.l1) || !limpio(o.l2)) return null;
    var alReves = r12(o.v1 * o.l1 / o.l2), entre = r12(o.l2 / o.f), lambda1 = r12(o.v1 * o.l2);
    return {
      en: en, ok: ms(o.v2),
      falsas: [
        falsa(true, ms(o.v1), 'La rapidez sí cambia: es la frecuencia la que se queda.'),
        falsa(true, aprox(alReves, 'm/s'), 'Al revés: con λ ' + (o.l2 < o.l1 ? 'más corta, va más lento.' : 'más larga, va más rápido.')),
        falsa(true, aprox(entre, 'm/s'), 'Dividiste λ entre f; se multiplica: v = λf.'),
        falsa(true, aprox(lambda1, 'm/s'), 'Multiplicaste la rapidez de antes por la λ nueva. Primero, f = v/λ.')
      ],
      pasos: ['f = ' + fr(fmt(o.v1), fmt(o.l1)) + ' = ' + hz(o.f) + ', que no cambia.',
        VB + ' = ' + L2 + 'f = ' + fmt(o.l2) + ' × ' + fmt(o.f) + ' = <b>' + ms(o.v2) + '</b>.'],
      ask: 'La rapidez',
      datos: { tipo: 'medio-rapidez', u: 'm/s', resp: o.v2, f: o.f, v1: o.v1, v2: o.v2, l1: o.l1, l2: o.l2 },
      dados: { v1: o.v1, l1: o.l1, l2: o.l2 }, pide: { v2: o.v2 }
    };
  }

  // 3 · Con cm y kHz. λ dada en cm (si es de menos de 1 m) o pedida en cm; f en kHz.
  function m3Cm() {
    var par = de([['aire', 'agua'], ['aire', 'aluminio'], ['aluminio', 'aire']]), o = MEDIO[par[0]], d = MEDIO[par[1]];
    var f = de(F_AIRE);
    if (f > 17000 || (par[0] === 'aluminio' && f < 200)) return null;
    var l1 = lam(o.v, f), l2 = lam(d.v, f), agua = !!d.aprox;
    if (!limpio(l1) || !limpio(l2)) return null;
    var daCm = l1 < 1, pideCm = l2 < 1 && (!daCm || Math.random() < 0.5);
    if (!daCm && !pideCm) return null;
    var l1cm = r12(l1 * 100), l2cm = r12(l2 * 100);
    if ((daCm && !limpio(l1cm)) || (pideCm && !limpio(l2cm))) return null;
    var u = pideCm ? 'cm' : 'm', resp = pideCm ? l2cm : l2, k = pideCm ? 100 : 1;
    var dice = function (x) { return segun(agua, x, u); };
    var cambia = 'Al revés: ' + (d.v > o.v ? 'más rápido, λ más larga.' : 'más lento, λ más corta.');
    var falsas = [
      falsa(true, dice(r12(l1 * k)), 'Ésa es λ ' + o.en + ': ' + d.en + ' cambia.'),
      falsa(true, dice(r12(l1 * o.v / d.v * k)), cambia),
      falsa(d.v * l1 * k <= 100000, dice(r12(d.v * l1 * k)), 'Multiplicaste la rapidez por λ. Primero, f = v/λ.'),
      // Sin pasar los cm, f sale 100 veces más chica y λ₂, 100 veces más grande (si se pide en m; en cm, la proporción da bien).
      falsa(daCm && !pideCm, dice(r12(l2 * 100)), 'Pasa los cm a m antes de dividir: ' + cm(l1cm) + ' = ' + mt(l1) + '.'),
      falsa(pideCm, dice(l2), 'Así sale en metros: pásala a cm, × 100.')
    ];
    return {
      en: de(['Un sonido', 'Un tono', 'Una nota']) + ' tiene λ = ' + (daCm ? cm(l1cm) : mt(l1)) + ' ' + o.en + ', a ' + ms(o.v) + '. Pasa al ' + par[1] +
        ', donde va a ' + rapidezDicha(par[1]) + '. ¿Qué λ tiene ahí, en ' + (pideCm ? 'centímetros' : 'metros') + '?',
      ok: dice(resp), falsas: falsas,
      pasos: [(daCm ? L1 + ' = ' + cm(l1cm) + ' = ' + mt(l1) + '. ' : '') + 'f = ' + fr(fmt(o.v), fmt(l1)) + ' = ' + hz(f) + ', que no cambia.',
        L2 + (agua ? ' ≈ ' : ' = ') + fr(fmt(d.v), fmt(f)) + ' = ' + (pideCm ? mt(l2) + ' = <b>' + cm(l2cm) + '</b>.' : '<b>' + mt(l2) + '</b>.')],
      ask: 'La longitud de onda',
      datos: { tipo: 'medio-cm', u: u, resp: resp, agua: agua, f: f, v1: o.v, v2: d.v, l1: l1, l2: l2 },
      dados: { v1: o.v, v2: d.v, l1: l1 }, pide: { l2: l2 }
    };
  }
  var KHZ = [
    { de: 'aire', a: 'agua', min: 1, max: 15, txt: function (k) { return 'Una bocina junto a una alberca da un tono de ' + khz(k) + ', y parte del sonido pasa al agua.'; } },
    { de: 'aire', a: 'agua', min: 1, max: 4, txt: function (k) { return 'Un silbato suena a ' + khz(k) + ' junto a un lago, y parte del sonido entra al agua.'; } },
    { de: 'agua', a: 'aire', min: 1, max: 15, txt: function (k) { return 'Una bocina bajo el agua de una alberca da un tono de ' + khz(k) + ', y parte del sonido sale al aire.'; } },
    { de: 'agua', a: 'aire', min: 1, max: 4, txt: function (k) { return 'Una ballena canta a ' + khz(k) + ' cerca de la superficie, y parte del sonido sale al aire.'; } },
    { de: 'agua', a: 'aire', min: 2, max: 15, txt: function (k) { return 'Un delfín silba a ' + khz(k) + ' cerca de la superficie, y parte del sonido sale al aire.'; } },
    { de: 'aire', a: 'aluminio', min: 1, max: 15, txt: function (k) { return 'Un sonido de ' + khz(k) + ' llega por el aire a una barra larga de aluminio, y parte de él entra en ella.'; } },
    { de: 'aluminio', a: 'aire', min: 1, max: 5.1, txt: function (k) { return 'Golpeas la punta de una barra de aluminio: un sonido de ' + khz(k) + ' la recorre y sale al aire.'; } }
  ];
  function m3kHz() {
    var c = de(KHZ), o = MEDIO[c.de], d = MEDIO[c.a], f = de(d.fs), k = r12(f / 1000);
    if (k < c.min || k > c.max) return null;
    var l2 = lam(d.v, f), agua = !!d.aprox, enM = l2 >= 1, x = enM ? 1 : 100, u = enM ? 'm' : 'cm', resp = r12(l2 * x);
    if (!limpio(resp)) return null;
    var dice = function (y) { return segun(agua, y, u); };
    return {
      en: c.txt(k) + ' ' + (o.en.charAt(0).toUpperCase() + o.en.slice(1)) + ' va a ' + rapidezDicha(c.de) + ', y ' + d.en + ', a ' +
        rapidezDicha(c.a) + '. ¿Qué longitud de onda tiene ' + d.en + ', en ' + (enM ? 'metros' : 'centímetros') + '?',
      ok: dice(resp),
      falsas: [
        falsa(true, dice(r12(d.v / k * x)), 'Pasa los kHz a Hz: ' + khz(k) + ' = ' + hz(f) + '.'),
        falsa(!enM, dice(l2), 'Así sale en metros: pásala a cm, × 100.'),
        falsa(true, segun(o.aprox, r12(o.v / f * x), u), 'Ésa es la de ' + o.el + ': ' + d.en + ' va a ' + rapidezDicha(c.a) + '.'),
        falsa(true, dice(r12(f / d.v * x)), 'Volteaste la fracción: λ = v/f.')
      ],
      pasos: [khz(k) + ' = ' + hz(f) + ', ' + d.en + ' también.',
        L2 + (agua ? ' ≈ ' : ' = ') + fr(fmt(d.v), fmt(f)) + ' = ' + (enM ? '<b>' + mt(l2) + '</b>.' : mt(l2) + ' = <b>' + cm(resp) + '</b>.')],
      ask: 'La longitud de onda',
      datos: { tipo: 'medio-khz', u: u, resp: resp, agua: agua, f: f, v1: o.v, v2: d.v, l2: l2 },
      dados: { f: f, v1: o.v, v2: d.v }, pide: { l2: l2 }
    };
  }
  // Dos resortes largos unidos: en el ligero, más rápido. λ en cm y la rapidez que se pide, en cm/s.
  var V_RESORTE = [0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.5, 1.6, 2, 2.4, 2.5, 3];
  var F_RESORTE = [0.5, 1, 1.5, 2, 2.5, 4, 5];
  function m3Resorte() {
    var va = de(V_RESORTE), vb = de(V_RESORTE), f = de(F_RESORTE), razon = Math.max(va, vb) / Math.min(va, vb);
    if (razon < 1.25 || razon > 4) return null;
    var A = va > vb ? 'ligero' : 'pesado', B = va > vb ? 'pesado' : 'ligero';
    var l1 = lam(va, f), l2 = lam(vb, f), l1cm = r12(l1 * 100), l2cm = r12(l2 * 100), vbcm = r12(vb * 100);
    if (!limpio(l1cm) || !limpio(l2cm) || !limpio(vbcm) || l1cm < 10 || l2cm < 10 || Math.max(l1, l2) > 3) return null;
    var sinPasar = r12(l2cm * (va / l1cm)), alReves = r12(va * l1 / l2 * 100);
    return {
      en: 'Dos resortes largos están unidos, uno ligero y uno pesado. En el ' + A + ', una onda va a ' + ms(va) + ' con λ = ' + cm(l1cm) +
        '. En el ' + B + ', su λ es de ' + cm(l2cm) + '. ¿Qué rapidez lleva en el ' + B + ', en cm/s?',
      ok: cms(vbcm),
      falsas: [
        falsa(true, aprox(sinPasar, 'cm/s'), 'Pasa los cm a m antes de dividir: ' + cm(l1cm) + ' = ' + mt(l1) + '.'),
        falsa(true, cms(r12(va * 100)), 'La rapidez sí cambia: es la frecuencia la que se queda.'),
        falsa(true, aprox(alReves, 'cm/s'), 'Al revés: con λ ' + (l2 < l1 ? 'más corta, va más lento.' : 'más larga, va más rápido.')),
        falsa(true, aprox(vb, 'cm/s'), 'Así sale en m/s: pásala a cm/s, × 100.')
      ],
      pasos: [L1 + ' = ' + cm(l1cm) + ' = ' + mt(l1) + ', y f = ' + fr(fmt(va), fmt(l1)) + ' = ' + hz(f) + ', que no cambia.',
        L2 + ' = ' + cm(l2cm) + ' = ' + mt(l2) + ', y ' + VB + ' = ' + L2 + 'f = ' + fmt(l2) + ' × ' + fmt(f) + ' = ' + ms(vb) +
        ' = <b>' + cms(vbcm) + '</b>.'],
      ask: 'La rapidez',
      datos: { tipo: 'medio-resorte', u: 'cm/s', resp: vbcm, f: f, v1: va, v2: vb, l1: l1, l2: l2 },
      dados: { v1: va, l1: l1, l2: l2 }, pide: { v2: vb }
    };
  }
  function genMedio(nivel) {
    nivel = nivelValido(nivel);
    var fns = nivel === 1 ? [m1Sonido, m1Cuerda, m1Olas]
      : nivel === 2 ? [m2Sonido, m2Cuerda, m2Olas, m2Rapidez]
        : [m3Cm, m3kHz, m3Resorte];
    return intenta(fns, 'Cambio de medio', nivel);
  }

  /* ==================================================================
     Interferencia: Δd = nλ se suman; Δd = (n + ½)λ se cancelan
     ================================================================== */
  function veredicto(k) { return esEntero(k) ? 'se suman' : 'se cancelan'; }
  function opcionI(k) { return DD + ' = ' + veces(k) + ': ' + veredicto(k); }
  function opcionMal(k) { return DD + ' = ' + veces(k) + ': ' + (esEntero(k) ? 'se cancelan' : 'se suman'); }
  function porque(k) {
    return esEntero(k) ? 'Un número entero de λ: llega cresta con cresta, se suman.'
      : 'Un número entero de λ y media: llega cresta con valle, se cancelan.';
  }
  var K_I = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4];
  // Un punto a d1 y d2 de las dos fuentes, con Δd = kλ; d1 es un número de medias λ, así que todo cociente es entero o
  // entero y medio.
  function punto(l, dmin, dmax, kmax) {
    var k = de(K_I.filter(function (x) { return x <= (kmax || 4); }));
    var medias = Math.round(dmin / (l / 2)) + Math.floor(Math.random() * Math.max(1, Math.round((dmax - dmin) / (l / 2))));
    var d1 = r12(medias * l / 2), d2 = r12(d1 + k * l);
    if (d1 < dmin || d2 > dmax || !limpio(d1) || !limpio(d2)) return null;
    if (Math.random() < 0.5) return { k: k, cerca: d1, lejos: d2, dd: r12(d2 - d1), primero: d1, segundo: d2 };
    return { k: k, cerca: d1, lejos: d2, dd: r12(d2 - d1), primero: d2, segundo: d1 };
  }
  // Las falsas que comparten todos: el veredicto al revés, una sola distancia, la suma y, si se dice, la separación.
  function falsasI(p, l, unidad, s) {
    var lista = [falsa(true, opcionMal(p.k), porque(p.k))];
    var una = r12(p.lejos / l), suma = r12((p.cerca + p.lejos) / l);
    lista.push(falsa(esEntero(2 * una) && una !== p.k, opcionI(una), DD + ' es la diferencia de los caminos: ' + fmt(p.lejos) + ' − ' + fmt(p.cerca) + ' = ' + con(p.dd, unidad) + '.'));
    lista.push(falsa(esEntero(2 * suma), opcionI(suma), 'Se restan las distancias, no se suman: ' + DD + ' = ' + con(p.dd, unidad) + '.'));
    if (s !== undefined) {
      var sep = r12(s / l);
      lista.push(falsa(esEntero(2 * sep) && sep !== p.k, opcionI(sep), DD + ' no es la distancia entre las fuentes: es la diferencia de los caminos.'));
    }
    return lista;
  }
  function pasosI(p, l, unidad, antes) {
    return (antes || []).concat([DD + ' = ' + fmt(p.lejos) + ' − ' + fmt(p.cerca) + ' = ' + con(p.dd, unidad) + '.',
      fr(DD, 'λ') + ' = ' + fr(fmt(p.dd), fmt(l)) + ' = ' + fmt(p.k) + ': <b>' + veredicto(p.k) + '</b>.']);
  }
  // λ del sonido en el aire con f de cabeza: 340/f.
  var L_SONIDO = [0.2, 0.25, 0.4, 0.5, 0.8, 1, 1.25, 1.7, 2, 2.5, 3.4, 4];
  var SEPARACION = [1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6];
  function i1Bocinas() {
    var l = de(L_SONIDO), p = punto(l, 1.5, 12); if (!p) return null;
    var s = de(SEPARACION);
    // La diferencia de caminos no pasa de la distancia entre las bocinas, y el punto puede estar ahí.
    if (s < p.dd || s > p.cerca + p.lejos) return null;
    return {
      en: 'En un patio, dos bocinas iguales, conectadas al mismo aparato y a ' + mt(s) + ' una de otra, dan un sonido con λ = ' + mt(l) +
        '. Estás a ' + mt(p.primero) + ' de una y a ' + mt(p.segundo) + ' de la otra. ¿Ahí el sonido se suma o se cancela?',
      ok: opcionI(p.k), falsas: falsasI(p, l, 'm', s), pasos: pasosI(p, l, 'm'),
      ask: '¿Se suman o se cancelan?',
      datos: { tipo: 'interf-bocinas', k: p.k, l: l, d1: p.cerca, d2: p.lejos, s: s },
      dados: { l: l, d1: p.cerca, d2: p.lejos, s: s }, pide: { n: p.k }
    };
  }
  var L_AGUA_CM = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  function i1Agua() {
    var l = de(L_AGUA_CM), p = punto(l, 3, 60); if (!p) return null;
    return {
      en: 'Dos puntas golpean el agua de un estanque al mismo ritmo y hacen ondas con λ = ' + cm(l) + '. Un punto está a ' + cm(p.primero) +
        ' de una y a ' + cm(p.segundo) + ' de la otra. ¿Ahí las ondas se suman o se cancelan?',
      ok: opcionI(p.k), falsas: falsasI(p, l, 'cm'), pasos: pasosI(p, l, 'cm'),
      ask: '¿Se suman o se cancelan?',
      datos: { tipo: 'interf-agua', k: p.k, l: l / 100, d1: p.cerca / 100, d2: p.lejos / 100 },
      dados: { l: r12(l / 100), d1: r12(p.cerca / 100), d2: r12(p.lejos / 100) }, pide: { n: p.k }
    };
  }
  // 2 · Con f: λ = 340/f. La falsa de más: la fracción volteada, f/340.
  function i2Bocinas() {
    var l = de(L_SONIDO), f = r12(V_AIRE / l), p = punto(l, 1.5, 12, 3); if (!p) return null;
    var lista = falsasI(p, l, 'm'), lMal = r12(f / V_AIRE), kMal = r12(p.dd / lMal);
    lista.push(falsa(esEntero(2 * kMal) && kMal !== p.k, opcionI(kMal), 'λ = v/f = ' + fr('340', fmt(f)) + ' = ' + mt(l) + ': volteaste la fracción.'));
    return {
      en: 'Dos bocinas iguales dan ' + hz(f) + ' al mismo ritmo. El sonido va a ' + ms(V_AIRE) + '. Estás a ' + mt(p.primero) +
        ' de una y a ' + mt(p.segundo) + ' de la otra.',
      ok: opcionI(p.k), falsas: lista, pasos: pasosI(p, l, 'm', ['λ = ' + fr('340', fmt(f)) + ' = ' + mt(l) + '.']),
      ask: '¿Se suman o se cancelan?',
      datos: { tipo: 'interf-frecuencia', k: p.k, l: l, f: f, v: V_AIRE, d1: p.cerca, d2: p.lejos },
      dados: { f: f, v: V_AIRE, d1: p.cerca, d2: p.lejos }, pide: { n: p.k }
    };
  }
  function i2Agua() {
    var l = de([2, 3, 4, 5, 6, 8, 10]), p = punto(l, 3, 40, 3); if (!p) return null;
    return {
      en: 'Dos puntas golpean el agua al mismo ritmo: λ = ' + cm(l) + '. Un punto está a ' + cm(p.primero) + ' de una y a ' + cm(p.segundo) +
        ' de la otra. ¿Qué pasa ahí?',
      ok: opcionI(p.k), falsas: falsasI(p, l, 'cm'), pasos: pasosI(p, l, 'cm'),
      ask: '¿Se suman o se cancelan?',
      datos: { tipo: 'interf-agua', k: p.k, l: l / 100, d1: p.cerca / 100, d2: p.lejos / 100 },
      dados: { l: r12(l / 100), d1: r12(p.cerca / 100), d2: r12(p.lejos / 100) }, pide: { n: p.k }
    };
  }
  // 3 · La frecuencia más baja con la que un punto se queda casi en silencio (Δd = λ/2) o se oye más fuerte (Δd = λ).
  var DD_MIN = [0.1, 0.17, 0.2, 0.25, 0.34, 0.4, 0.5, 0.68, 0.8, 0.85, 1, 1.25, 1.7, 2, 2.5, 3.4, 4];
  function i3Minima() {
    var dd = de(DD_MIN), d1 = de(lista(2, 10, 0.5)), d2 = r12(d1 + dd), cancela = Math.random() < 0.6;
    var l = cancela ? r12(2 * dd) : dd, f = r12(V_AIRE / l);
    if (!limpio(f) || f < 20 || f > 20000) return null;
    var fOtra = cancela ? r12(V_AIRE / dd) : r12(V_AIRE / (2 * dd)), fUna = r12(V_AIRE / (cancela ? 2 * d1 : d1)), fMitad = r12(2 * V_AIRE / dd);
    var primero = Math.random() < 0.5;
    return {
      en: 'Dos bocinas iguales, conectadas al mismo aparato, dan el mismo tono. Estás a ' + mt(primero ? d1 : d2) + ' de una y a ' +
        mt(primero ? d2 : d1) + ' de la otra. El sonido va a ' + ms(V_AIRE) + '. ¿Con qué frecuencia, la más baja, ' + (cancela ? 'ahí casi no se oye nada?' : 'ahí se oye más fuerte?'),
      ok: aprox(f, 'Hz'),
      falsas: [
        falsa(true, aprox(fOtra, 'Hz'), cancela ? 'Con ésa, ' + DD + ' = λ: se suman. Para cancelarse, ' + DD + ' = λ/2.'
          : 'Con ésa, ' + DD + ' = λ/2: se cancelan. Para sumarse, ' + DD + ' = λ.'),
        falsa(true, aprox(fUna, 'Hz'), DD + ' es la diferencia de los caminos: ' + fmt(d2) + ' − ' + fmt(d1) + ' = ' + mt(dd) + '.'),
        falsa(true, aprox(fMitad, 'Hz'), cancela ? 'Si ' + DD + ' = λ/2, entonces λ = 2' + DD + ', no ' + DD + '/2.'
          : 'Con ésa también se suman (' + DD + ' = 2λ), pero no es la más baja.'),
        falsa(true, aprox(r12(V_AIRE * l), 'Hz'), 'Multiplicaste: f = v/λ.')
      ],
      pasos: [DD + ' = ' + fmt(d2) + ' − ' + fmt(d1) + ' = ' + mt(dd) + (cancela ? ' = λ/2, así que λ = ' + mt(l) + '.' : ' = λ.'),
        'f = ' + fr('340', fmt(l)) + ' = <b>' + hz(f) + '</b>.'],
      ask: 'La frecuencia más baja',
      datos: { tipo: 'interf-minima', u: 'Hz', resp: f, k: cancela ? 0.5 : 1, l: l, f: f, v: V_AIRE, d1: d1, d2: d2 },
      dados: { v: V_AIRE, d1: d1, d2: d2 }, pide: { f: f, n: cancela ? 0.5 : 1 }
    };
  }
  // La cubeta de ondas: el agua de ≈ 6 mm, a 24 cm/s; f de 6 a 20 Hz.
  var CUBETA = [{ f: 6, l: 4 }, { f: 8, l: 3 }, { f: 10, l: 2.4 }, { f: 12, l: 2 }, { f: 15, l: 1.6 }, { f: 16, l: 1.5 }, { f: 20, l: 1.2 }];
  function i3Cubeta() {
    var c = de(CUBETA), p = punto(c.l, 3, 30); if (!p) return null;
    var lista = falsasI(p, c.l, 'cm'), lMal = r12(c.f / 24), kMal = r12(p.dd / lMal);
    lista.push(falsa(esEntero(2 * kMal) && kMal !== p.k, opcionI(kMal), 'λ = v/f = ' + fr('24', fmt(c.f)) + ' = ' + cm(c.l) + ': volteaste la fracción.'));
    return {
      en: 'En una cubeta de ondas, dos puntas golpean el agua a ' + hz(c.f) + ', y las ondas van a ' + cms(24) + '. Un punto está a ' +
        cm(p.primero) + ' de una y a ' + cm(p.segundo) + ' de la otra. ¿Ahí las ondas se suman o se cancelan?',
      ok: opcionI(p.k), falsas: lista, pasos: pasosI(p, c.l, 'cm', ['λ = ' + fr('24', fmt(c.f)) + ' = ' + cm(c.l) + '.']),
      ask: '¿Se suman o se cancelan?',
      datos: { tipo: 'interf-cubeta', k: p.k, l: c.l / 100, f: c.f, v: 0.24, d1: p.cerca / 100, d2: p.lejos / 100 },
      dados: { f: c.f, v: 0.24, d1: r12(p.cerca / 100), d2: r12(p.lejos / 100) }, pide: { n: p.k }
    };
  }
  // f en kHz: λ = 340/f con f en Hz. Sin pasar los kHz, λ sale de cientos de metros y no da un veredicto: no se ofrece.
  function i3kHz() {
    var l = de([0.1, 0.17, 0.2, 0.25, 0.4, 0.5]), f = r12(V_AIRE / l), k = r12(f / 1000), p = punto(l, 1, 8); if (!p) return null;
    return {
      en: 'En un patio, dos bocinas iguales, conectadas al mismo aparato, dan un tono de ' + khz(k) + '. Estás a ' + mt(p.primero) +
        ' de una y a ' + mt(p.segundo) + ' de la otra. El sonido va a ' + ms(V_AIRE) + '. ¿Ahí se suma o se cancela?',
      ok: opcionI(p.k), falsas: falsasI(p, l, 'm'),
      pasos: pasosI(p, l, 'm', [khz(k) + ' = ' + hz(f) + ', y λ = ' + fr('340', fmt(f)) + ' = ' + mt(l) + '.']),
      ask: '¿Se suman o se cancelan?',
      datos: { tipo: 'interf-khz', k: p.k, l: l, f: f, v: V_AIRE, d1: p.cerca, d2: p.lejos },
      dados: { f: f, v: V_AIRE, d1: p.cerca, d2: p.lejos }, pide: { n: p.k }
    };
  }
  function genInterferencia(nivel) {
    nivel = nivelValido(nivel);
    var fns = nivel === 1 ? [i1Bocinas, i1Agua]
      : nivel === 2 ? [i2Bocinas, i2Agua]
        : [i3Minima, i3Cubeta, i3kHz];
    return intenta(fns, 'Interferencia', nivel);
  }

  /* ==================================================================
     Difracción: se abre mucho si la abertura es parecida a λ o más chica
     ================================================================== */
  // Sólo casos claros: λ de al menos 1.2 veces el ancho (se abre mucho) o el ancho de al menos 10 veces λ (casi no).
  function claro(l, ab) { return l >= 1.2 * ab - 1e-12 ? 'si' : ab >= 10 * l - 1e-12 ? 'no' : null; }
  function opcionD(l, ab) {
    var c = claro(l, ab), dice = limpio(l) ? 'λ = ' + mt(l) : 'λ ' + aprox(l, 'm');
    if (c === 'si' || l > ab) return 'sí: ' + dice + ', mayor que el ancho';
    if (c === 'no') return 'casi no: ' + dice + ', mucho menor';
    return 'no: ' + dice + ', menor que el ancho';
  }
  var ABRE = [
    { n: 'una puerta abierta', a: [0.8, 0.9, 1] },
    { n: 'una ventana', a: [0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5] },
    { n: 'un portón', a: [2, 2.5, 3, 4, 5] },
    { n: 'un pasillo', a: [1, 1.2, 1.5, 2] }
  ];
  // 1 · Con λ: el sonido, o las olas en la entrada de un puerto.
  function d1Sonido() {
    var o = de(ABRE), ab = de(o.a), l = de([0.02, 0.025, 0.04, 0.05, 0.08, 0.1, 0.2, 0.25, 0.4, 0.5, 0.8, 1, 1.25, 1.7, 2, 2.5, 3.4, 4, 5, 6.8]);
    return abreSinCuenta('Un sonido con λ = ' + mt(l) + ' pasa por ' + o.n + ' de ' + mt(ab) + ' de ancho. ¿Se abre mucho al pasar?', l, ab, 'sonido');
  }
  function d1Olas() {
    var ab = de([10, 15, 20, 25, 30, 40, 50, 60, 80, 100, 150, 200, 250, 300]), l = de([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 120]);
    return abreSinCuenta('Unas olas con λ = ' + mt(l) + ' llegan a la entrada de un puerto, de ' + mt(ab) + ' de ancho. ¿Se abren mucho al pasar?', l, ab, 'olas');
  }
  function abreSinCuenta(en, l, ab, quien) {
    var c = claro(l, ab); if (!c) return null;
    var se = quien === 'olas' ? 'se abren' : 'se abre';
    return {
      en: en,
      ok: c === 'si' ? 'sí: λ es mayor que el ancho' : 'casi no: λ es mucho menor que el ancho',
      falsas: c === 'si' ? [
        falsa(true, 'no: λ es mayor que el ancho', 'Al revés: con λ parecida a la abertura o mayor, ' + se + ' mucho.'),
        falsa(true, 'no: la abertura es muy angosta', 'Al revés: entre más angosta, comparada con λ, más ' + se + '.'),
        falsa(true, 'no: al pasar sólo siguen derecho', 'Siguen casi derecho sólo si la abertura es mucho mayor que λ.')
      ] : [
        falsa(true, 'sí: λ es mucho menor que el ancho', 'Al revés: con una abertura mucho mayor que λ, casi no ' + se + '.'),
        falsa(true, 'sí: toda onda se abre igual', 'No: ' + se + ' mucho sólo si λ es parecida a la abertura o mayor.'),
        falsa(true, 'sí: la abertura es muy ancha', 'Al revés: entre más ancha, comparada con λ, menos ' + se + '.')
      ],
      pasos: ['λ = ' + mt(l) + ' y la abertura, ' + mt(ab) + ': ' + (c === 'si' ? 'λ es mayor, así que <b>' + se + ' mucho</b>.'
        : 'λ es mucho menor, así que <b>casi no ' + se + '</b>.')],
      ask: '¿Se abre mucho?',
      datos: { tipo: 'difr-' + quien, abre: c, l: l, ab: ab },
      dados: { l: l, ab: ab }, pide: {}
    };
  }
  // 2 · Con f: λ = 340/f, o, en las olas, λ = v/f.
  function d2Sonido() {
    var o = de(ABRE), ab = de(o.a), f = de(F_AIRE), l = lam(V_AIRE, f);
    if (!claro(l, ab) || f > 17000) return null;
    return abreConCuenta('Un sonido de ' + hz(f) + ', a ' + ms(V_AIRE) + ', pasa por ' + o.n + ' de ' + mt(ab) + '. ¿Se abre mucho al pasar?', f, V_AIRE, ab, 'sonido');
  }
  function d2Olas() {
    var o = de(OLAS), v = de(lista(4, Math.floor(2 * 1.56 / o.f) / 2, 0.5)), ab = de([10, 15, 20, 25, 30, 40, 50, 60, 80, 100, 150, 200, 300, 400, 500]);
    if (!claro(lam(v, o.f), ab)) return null;
    return abreConCuenta('Unas olas de ' + hz(o.f) + ' van a ' + ms(v) + ' hacia la entrada de un puerto, de ' + mt(ab) + '. ¿Se abren mucho al pasar?', o.f, v, ab, 'olas');
  }
  function abreConCuenta(en, f, v, ab, quien) {
    var l = lam(v, f), lMal = r12(f / v), lPor = r12(v * f);
    if (!limpio(l)) return null;
    var c = claro(l, ab), ok = opcionD(l, ab), se = quien === 'olas' ? 'se abren' : 'se abre';
    var malV = c === 'si' ? 'no: λ = ' + mt(l) + ', mayor que el ancho' : 'sí: λ = ' + mt(l) + ', mucho menor';
    return {
      en: en, ok: ok,
      falsas: [
        falsa(true, malV, c === 'si' ? 'Al revés: con λ mayor que la abertura, la onda se abre mucho.' : 'Al revés: con una abertura mucho mayor que λ, casi no se abre.'),
        falsa(opcionD(lMal, ab) !== ok, opcionD(lMal, ab), 'λ = v/f = ' + fr(fmt(v), fmt(f)) + ' = ' + mt(l) + ': volteaste la fracción.'),
        falsa(opcionD(lPor, ab) !== ok && lPor <= 100000, opcionD(lPor, ab), 'Multiplicaste: λ = v/f, no v × f.'),
        falsa(true, c === 'si' ? 'no: una onda no se abre' : 'sí: toda onda se abre igual', c === 'si' ? 'Toda onda se abre al pasar por una abertura parecida a su λ.'
          : 'Se abre mucho sólo si λ es parecida a la abertura o mayor.')
      ],
      pasos: ['λ = ' + fr(fmt(v), fmt(f)) + ' = ' + mt(l) + ', y la abertura, ' + mt(ab) + '.',
        c === 'si' ? 'λ es mayor: <b>' + se + ' mucho</b>.' : 'λ es mucho menor: <b>casi no ' + se + '</b>.'],
      ask: '¿Se abre mucho?',
      datos: { tipo: 'difr-' + quien + '-f', abre: c, l: l, ab: ab, f: f, v: v },
      dados: { f: f, v: v, ab: ab }, pide: { l: l }
    };
  }
  // Los sonidos que rodean bien un obstáculo o pasan bien por una abertura: λ al menos el ancho, 340/f ≥ ancho, f ≤ 340/ancho.
  // Anchos de verdad, con 340/ancho de cabeza.
  var RODEA = [
    { n: 'un poste', a: [0.17, 0.2, 0.25, 0.34, 0.4], rodea: true, lo: 'lo' },
    { n: 'una columna', a: [0.4, 0.5, 0.68, 0.8, 1, 1.25], rodea: true, lo: 'la' },
    { n: 'el tronco de un árbol', a: [0.25, 0.34, 0.4, 0.5, 0.68, 0.8, 1], rodea: true, lo: 'lo' },
    { n: 'a una persona parada', a: [0.4, 0.5], rodea: true, lo: 'la' },
    { n: 'un librero', a: [0.8, 1, 1.25, 1.6, 1.7], rodea: true, lo: 'lo' },
    { n: 'un coche estacionado', a: [1.6, 1.7, 2], rodea: true, lo: 'lo' },
    { n: 'un camión', a: [2.5], rodea: true, lo: 'lo' },
    { n: 'un muro', a: [1.7, 2, 2.5, 3.2, 3.4, 4, 5], rodea: true, lo: 'lo' },
    { n: 'un edificio', a: [6.8, 8, 8.5, 10, 12.5, 13.6], rodea: true, lo: 'lo' },
    { n: 'una puerta', a: [0.8, 1], rodea: false },
    { n: 'una ventana', a: [0.4, 0.5, 0.68, 0.8, 1, 1.25, 1.36, 1.6, 1.7], rodea: false },
    { n: 'la ventanilla de un coche', a: [0.4, 0.5], rodea: false },
    { n: 'un pasillo', a: [1, 1.25, 1.6, 1.7, 2], rodea: false },
    { n: 'un portón', a: [2, 2.5, 3.2, 3.4, 4, 5], rodea: false }
  ];
  function d2Rodea() {
    var o = de(RODEA), ab = de(o.a), f = r12(V_AIRE / ab), mult = r12(V_AIRE * ab), noRodea = Math.random() < 0.35;
    if (!limpio(f)) return null;
    var verbo = o.rodea ? 'rodea bien ' + o.n : 'pasa bien por ' + o.n, verbos = o.rodea ? 'rodean bien' : 'pasan bien por ella';
    var en = 'Un sonido, a ' + ms(V_AIRE) + ', ' + verbo + ' de ' + mt(ab) + ' si su λ es de ' + mt(ab) + ' o más. ' +
      (noRodea ? (o.rodea ? '¿Qué sonidos casi no ' + o.lo + ' rodean?' : '¿Cuáles no pasan bien?') : (o.rodea ? '¿Qué sonidos ' + o.lo + ' rodean bien?' : '¿Qué sonidos pasan bien?'));
    var ok = noRodea ? 'más de ' + hz(f) : 'hasta ' + hz(f);
    return {
      en: en, ok: ok,
      falsas: [
        falsa(true, noRodea ? 'hasta ' + hz(f) : 'desde ' + hz(f), 'Al revés: más frecuencia, menos λ. Los graves, de f chica, ' + verbos + '.'),
        falsa(true, (noRodea ? 'más de ' : 'hasta ') + aprox(mult, 'Hz'), 'f = ' + fr('340', fmt(ab)) + ', no 340 × ' + fmt(ab) + '.'),
        falsa(true, noRodea ? 'ninguno' : 'de 20 a 20,000 Hz', noRodea ? 'Los agudos, de λ chica, casi no: los de más de ' + hz(f) + '.'
          : 'Ésos son todos los que oímos; sólo los graves ' + verbos + '.')
      ],
      pasos: ['λ ≥ ' + mt(ab) + ' pide ' + fr('340', 'f') + ' ≥ ' + fmt(ab) + ', o sea, f ≤ ' + fr('340', fmt(ab)) + ' = ' + hz(f) + '.',
        'Los de <b>' + (noRodea ? 'más de ' : 'hasta ') + hz(f) + '</b>' + (noRodea ? ' casi no.' : '.')],
      ask: 'Las frecuencias',
      datos: { tipo: 'difr-rodea', u: 'Hz', resp: f, menor: !noRodea, ab: ab, v: V_AIRE },
      dados: { ab: ab, v: V_AIRE }, pide: { f: f }
    };
  }
  // 3 · De los que oímos, de 20 a 20,000 Hz, cuáles rodean bien (o cuáles casi no): una desigualdad doble.
  function d3Audible() {
    var o = de(RODEA), ab = de(o.a), f = r12(V_AIRE / ab), mult = r12(V_AIRE * ab), noRodea = Math.random() < 0.4;
    if (!limpio(f) || f <= 20 || f >= 20000) return null;
    var verbos = o.rodea ? (noRodea ? 'casi no rodean ' : 'rodean bien ') + o.n : (noRodea ? 'no pasan bien por ' : 'pasan bien por ') + o.n;
    var arriba = function (x) { return 'más de ' + hz(x) + ', hasta 20,000 Hz'; };
    return {
      en: 'El sonido va a ' + ms(V_AIRE) + ' y oímos de 20 a 20,000 Hz. ¿Cuáles de los sonidos que oímos ' + verbos + ' de ' + mt(ab) + '? Rodea bien el que tiene λ de ' + mt(ab) + ' o más.',
      ok: noRodea ? arriba(f) : 'de 20 a ' + hz(f),
      falsas: noRodea ? [
        falsa(true, 'de 20 a ' + hz(f), 'Al revés: ésos son los graves, de λ grande, que sí ' + (o.rodea ? 'rodean.' : 'pasan bien.')),
        falsa(mult > 20 && mult < 20000, arriba(mult), 'f = ' + fr('340', fmt(ab)) + ', no 340 × ' + fmt(ab) + '.'),
        falsa(true, 'de 20 a 20,000 Hz', 'Ésos son todos los que oímos; los graves sí ' + (o.rodea ? 'rodean.' : 'pasan bien.')),
        falsa(true, 'más de ' + hz(f), 'De ésos, oímos sólo hasta 20,000 Hz: los dos extremos cuentan.')
      ] : [
        falsa(true, 'de ' + fmt(f) + ' a 20,000 Hz', 'Al revés: más frecuencia, menos λ. Son los graves.'),
        falsa(mult > 20, 'de 20 a ' + aprox(mult, 'Hz'), 'f = ' + fr('340', fmt(ab)) + ', no 340 × ' + fmt(ab) + '.'),
        falsa(true, 'de 20 a 20,000 Hz', 'Ésos son todos los que oímos; los agudos tienen λ chica.'),
        falsa(true, 'de 0 a ' + hz(f), 'De ésos, oímos sólo desde 20 Hz: los dos extremos cuentan.')
      ],
      pasos: [fr('340', 'f') + ' ≥ ' + fmt(ab) + ', o sea, f ≤ ' + fr('340', fmt(ab)) + ' = ' + hz(f) + '.',
        noRodea ? 'Casi no: los de <b>más de ' + hz(f) + ' y hasta 20,000 Hz</b>.' : 'Con lo que oímos: <b>de 20 a ' + hz(f) + '</b>.'],
      ask: 'Las frecuencias',
      datos: { tipo: 'difr-audible', u: 'Hz', resp: f, menor: !noRodea, ab: ab, v: V_AIRE },
      dados: { ab: ab, v: V_AIRE }, pide: { f: f }
    };
  }
  // Una rendija o un hueco, en cm; la respuesta, en kHz (o en Hz, si es menos de 1,000 Hz).
  var RENDIJA = [
    { n: 'la rendija de una ventana entreabierta', a: [2, 2.5, 3.4, 4, 5, 6.8, 8.5, 10, 12.5, 13.6, 17, 20] },
    { n: 'el hueco bajo una puerta', a: [1.7, 2, 2.5, 3.4, 4, 5] },
    { n: 'una puerta entreabierta', a: [10, 12.5, 13.6, 17, 20, 25, 34, 40, 50] },
    { n: 'la ventanilla de un coche, abierta un poco', a: [2.5, 3.4, 4, 5, 6.8, 8.5, 10] },
    { n: 'la rendija de un buzón', a: [2.5, 3.4, 4] }
  ];
  function d3Cm() {
    var o = de(RENDIJA), acm = de(o.a), ab = r12(acm / 100), f = r12(V_AIRE / ab), k = r12(f / 1000), noPasa = Math.random() < 0.35;
    if (!limpio(f) || f > 20000) return null;
    var enK = f >= 1000 && limpio(k), dice = function (x) { return enK ? khz(r12(x / 1000)) : hz(x); };
    var pre = noPasa ? 'más de ' : 'hasta ';
    return {
      en: 'Un sonido, a ' + ms(V_AIRE) + ', pasa bien por ' + o.n + ', de ' + cm(acm) + ', si su λ es de ' + cm(acm) + ' o más. ' + (noPasa ? '¿Qué sonidos no pasan bien?' : '¿Qué sonidos pasan bien?'),
      ok: pre + dice(f),
      falsas: [
        falsa(true, pre + aprox(r12(V_AIRE / acm), 'Hz'), 'Pasa los cm a m: ' + cm(acm) + ' = ' + mt(ab) + '.'),
        falsa(true, (noPasa ? 'hasta ' : 'desde ') + dice(f), 'Al revés: más frecuencia, menos λ. Pasan bien los graves.'),
        falsa(true, pre + aprox(r12(V_AIRE * ab), 'Hz'), 'f = ' + fr('340', fmt(ab)) + ', no 340 × ' + fmt(ab) + '.'),
        falsa(enK, pre + khz(f), 'Son ' + hz(f) + ', que son ' + khz(k) + '.')
      ],
      pasos: [cm(acm) + ' = ' + mt(ab) + ', y f ≤ ' + fr('340', fmt(ab)) + ' = ' + hz(f) + (enK ? ' = ' + khz(k) : '') + '.',
        (noPasa ? 'No pasan bien los de <b>más de ' : 'Pasan bien los de <b>hasta ') + dice(f) + '</b>.'],
      ask: 'Las frecuencias',
      datos: { tipo: 'difr-cm', u: enK ? 'kHz' : 'Hz', resp: enK ? k : f, menor: !noPasa, ab: ab, v: V_AIRE },
      dados: { ab: ab, v: V_AIRE }, pide: { f: f }
    };
  }
  // Bajo el agua, a ≈ 1,500 m/s: λ más larga, y rodean más.
  var BAJO_EL_AGUA = [
    ['una roca', [1, 1.2, 1.25, 1.5, 2, 2.4, 2.5, 3, 4, 5, 6], 'la'], ['un pilar de un muelle', [0.3, 0.4, 0.5, 0.6, 0.75, 1, 1.2, 1.5], 'lo'],
    ['el casco de una lancha', [1.5, 2, 2.4, 2.5, 3], 'lo'], ['un tronco hundido', [0.3, 0.4, 0.5, 0.6, 0.75], 'lo'],
    ['el casco de un barco', [5, 6, 7.5, 10, 12, 15], 'lo']
  ];
  function d3Agua() {
    var n = de(BAJO_EL_AGUA), ab = de(n[1]), f = r12(V_AGUA / ab), fAire = r12(V_AIRE / ab), casiNo = Math.random() < 0.35;
    if (!limpio(f)) return null;
    var pre = casiNo ? 'más de ≈' + NB : 'hasta ≈' + NB;
    return {
      en: 'Bajo el agua, el sonido va a ≈' + NB + ms(1500) + '. Rodea bien ' + n[0] + ' de ' + mt(ab) + ' si su λ es de ' + mt(ab) + ' o más. ¿Qué sonidos ' +
        (casiNo ? 'casi no ' + n[2] + ' rodean?' : n[2] + ' rodean bien?'),
      ok: pre + hz(f),
      falsas: [
        falsa(true, (casiNo ? 'más de ' : 'hasta ') + aprox(fAire, 'Hz'), 'Ésa es la del aire, con 340 m/s; bajo el agua va a ≈ 1,500 m/s.'),
        falsa(true, (casiNo ? 'hasta ≈' : 'desde ≈') + NB + hz(f), 'Al revés: más frecuencia, menos λ. Rodean los graves.'),
        falsa(true, pre + hz(r12(V_AGUA * ab)), 'f = ' + fr('1,500', fmt(ab)) + ', no 1,500 × ' + fmt(ab) + '.'),
        falsa(!casiNo, 'de 20 a 20,000 Hz', 'Ésos son todos los que oímos; sólo los graves ' + n[2] + ' rodean bien.')
      ],
      pasos: ['f ≤ ' + fr('1,500', fmt(ab)) + ' = ' + hz(f) + ', con «≈» porque la rapidez es aproximada.',
        (casiNo ? 'Casi no, los de <b>más de ≈' : 'Los de <b>hasta ≈') + NB + hz(f) + '</b>.'],
      ask: 'Las frecuencias',
      datos: { tipo: 'difr-agua', u: 'Hz', resp: f, menor: !casiNo, ab: ab, v: V_AGUA },
      dados: { ab: ab, v: V_AGUA }, pide: { f: f }
    };
  }
  // Las olas largas en agua baja van a la misma rapidez, sea cual sea su frecuencia (√(g × hondura)): de 2 m/s a 6 m/s,
  // con 0.4 m a 3.7 m de agua. Se abren mucho al pasar la entrada de un puerto si λ = v/f es al menos su ancho.
  function d3Olas() {
    var v = de([2, 2.5, 3, 3.5, 4, 4.5, 5, 6]), ab = de([8, 10, 12, 12.5, 15, 16, 20, 24, 25, 30, 35, 40, 50, 60]), f = r12(v / ab), casiNo = Math.random() < 0.35;
    if (!limpio(f) || f < 0.05 || f > 0.4) return null;
    var pre = casiNo ? 'más de ' : 'hasta ';
    return {
      en: 'Cerca de la costa, donde el agua es baja, las olas van a ' + ms(v) + ', sea cual sea su frecuencia. Se abren mucho al pasar la entrada de ' +
        mt(ab) + ' de un puerto si su λ es de ' + mt(ab) + ' o más. ¿Cuáles ' + (casiNo ? 'casi no se abren?' : 'se abren mucho?'),
      ok: 'las de ' + pre + hz(f),
      falsas: [
        falsa(true, 'las de ' + (casiNo ? 'hasta ' : 'más de ') + hz(f), 'Al revés: más frecuencia, menos λ. Se abren mucho las de f chica.'),
        falsa(true, 'las de ' + pre + aprox(r12(v * ab), 'Hz'), 'f = ' + fr(fmt(v), fmt(ab)) + ', no ' + fmt(v) + ' × ' + fmt(ab) + '.'),
        falsa(true, 'las de ' + pre + aprox(r12(ab / v), 'Hz'), 'Volteaste la fracción: f = v/λ.'),
        falsa(!casiNo, 'todas', 'Sólo las de λ larga, de ' + mt(ab) + ' o más: las de f chica.')
      ],
      pasos: ['λ ≥ ' + mt(ab) + ' pide ' + fr(fmt(v), 'f') + ' ≥ ' + fmt(ab) + ', o sea, f ≤ ' + fr(fmt(v), fmt(ab)) + ' = ' + hz(f) + '.',
        (casiNo ? 'Casi no se abren las de <b>más de ' : 'Se abren mucho las de <b>hasta ') + hz(f) + '</b>.'],
      ask: 'Las frecuencias',
      datos: { tipo: 'difr-olas-rodea', u: 'Hz', resp: f, menor: !casiNo, ab: ab, v: v },
      dados: { ab: ab, v: v }, pide: { f: f }
    };
  }
  function genDifraccion(nivel) {
    nivel = nivelValido(nivel);
    var fns = nivel === 1 ? [d1Sonido, d1Olas]
      : nivel === 2 ? [d2Sonido, d2Olas, d2Rodea]
        : [d3Audible, d3Cm, d3Agua, d3Olas];
    return intenta(fns, 'Difracción', nivel);
  }

  /* ==================================================================
     La energía: E_i = E_r + E_t; en un mismo medio, la energía va con A²
     ================================================================== */
  var UNION = [
    { txt: 'la unión de una cuerda delgada con una gruesa', al: 'a la gruesa', rebota: 'volteado', corta: 'a una cuerda más gruesa', delgada: true },
    { txt: 'la unión de una cuerda gruesa con una delgada', al: 'a la delgada', rebota: 'derecho', corta: 'a una cuerda más delgada' },
    { txt: 'la unión de un resorte ligero con uno pesado', al: 'al pesado', rebota: 'volteado', corta: 'a un resorte más pesado', delgada: true },
    { txt: 'la unión de un resorte pesado con uno ligero', al: 'al ligero', rebota: 'derecho', corta: 'a un resorte más ligero' }
  ];
  var E_PULSO = lista(2, 50, 0.5);
  // La altura del pulso que rebota, comparada con la del que llega: en palabras (la mitad…) o en % (de 10 % a 70 %).
  // En la unión de dos cuerdas de verdad: con la misma tensión, la otra va de 1.5 a 32 veces más pesada (o ligera) por metro.
  function alturaRebota() {
    if (Math.random() < 0.45) {
      var q = de([2, 3, 4, 5]);
      return { a: r12(1 / q), q: q, dicha: PARTES[q], cuadrado: '(' + fr('1', String(q)) + ')<sup>2</sup> = ' + fr('1', String(q * q)), deE: function (e) { return fr(fmt(e), String(q * q)); }, a2: r12(1 / (q * q)) };
    }
    var p = de([10, 20, 30, 40, 50, 60, 70]), a = r12(p / 100), a2 = r12(a * a);
    return { a: a, p: p, dicha: 'el ' + pc(p), cuadrado: fmt(a) + '<sup>2</sup> = ' + fmt(a2), deE: function (e) { return fmt(a2) + ' × ' + fmt(e); }, a2: a2 };
  }
  // 1 · En joules: lo que llega, lo que rebota y lo que pasa.
  function e1Joules() {
    var u = de(UNION), ei = de(E_PULSO), er = de(E_PULSO), et = r12(ei - er), pide = de(['Et', 'Er', 'Ei']);
    if (er >= ei || er / ei < 0.01 || er / ei > 0.6) return null;
    var falsas, en, ok, pasos;
    if (pide === 'Et') {
      en = 'Un pulso con ' + jl(ei) + ' llega a ' + u.txt + '. Rebotan ' + jl(er) + '. ¿Cuánta energía pasa ' + u.al + '?';
      ok = jl(et);
      falsas = [falsa(true, jl(r12(ei + er)), 'Lo que llega es lo que rebota más lo que pasa: se resta.'),
        falsa(true, jl(er), 'Ésa es la que rebota.'), falsa(true, jl(ei), 'No pasa toda: ' + jl(er) + ' rebotan.'),
        falsa(limpio(r12(ei / er)), aprox(r12(ei / er), 'J'), 'Se resta, no se divide.')];
      pasos = ['E<sub>t</sub> = E<sub>i</sub> − E<sub>r</sub> = ' + fmt(ei) + ' − ' + fmt(er) + ' = <b>' + jl(et) + '</b>.'];
    } else if (pide === 'Er') {
      en = 'Un pulso con ' + jl(ei) + ' llega a ' + u.txt + ', y pasan ' + jl(et) + ' ' + u.al + '. ¿Cuánta energía rebota?';
      ok = jl(er);
      falsas = [falsa(true, jl(r12(ei + et)), 'Lo que llega es lo que rebota más lo que pasa: se resta.'),
        falsa(true, jl(et), 'Ésa es la que pasa.'), falsa(true, '0' + NB + 'J', 'Algo rebota: de ' + jl(ei) + ' sólo pasan ' + jl(et) + '.'),
        falsa(limpio(r12(ei / et)), aprox(r12(ei / et), 'J'), 'Se resta, no se divide.')];
      pasos = ['E<sub>r</sub> = E<sub>i</sub> − E<sub>t</sub> = ' + fmt(ei) + ' − ' + fmt(et) + ' = <b>' + jl(er) + '</b>.'];
    } else {
      en = 'Un pulso llega a ' + u.txt + '. Rebota ' + u.rebota + ' con ' + jl(er) + ', y pasan ' + jl(et) + ' ' + u.al + '. ¿Cuánta energía llevaba?';
      ok = jl(ei);
      falsas = [falsa(true, jl(r12(Math.abs(et - er))), 'Lo que llega se reparte: es la suma, no la resta.'),
        falsa(true, jl(et), 'Ésa es sólo la que pasa; también cuenta la que rebota.'),
        falsa(true, jl(er), 'Ésa es sólo la que rebota; también cuenta la que pasa.'),
        falsa(limpio(r12(et * er)), aprox(r12(et * er), 'J'), 'Se suman, no se multiplican.')];
      pasos = ['E<sub>i</sub> = E<sub>r</sub> + E<sub>t</sub> = ' + fmt(er) + ' + ' + fmt(et) + ' = <b>' + jl(ei) + '</b>.'];
    }
    return {
      en: en, ok: ok, falsas: falsas, pasos: pasos, ask: 'La energía',
      datos: { tipo: 'energia-j-' + pide, u: 'J', resp: { Et: et, Er: er, Ei: ei }[pide], Ei: ei, Er: er, Et: et },
      dados: pide === 'Et' ? { Ei: ei, Er: er } : pide === 'Er' ? { Ei: ei, Et: et } : { Er: er, Et: et },
      pide: pide === 'Et' ? { Et: et } : pide === 'Er' ? { Er: er } : { Ei: ei }
    };
  }
  function e1Porcentaje() {
    var u = de(UNION), pr = de(lista(1, 60, 1)), pt = 100 - pr, pidePasa = Math.random() < 0.6;
    var dado = pidePasa ? pr : pt, pedido = pidePasa ? pt : pr;
    return {
      en: 'En ' + u.txt + ', ' + (pidePasa ? 'rebota el ' + pc(pr) + ' de la energía del pulso. ¿Qué porcentaje pasa ' + u.al + '?'
        : 'pasa ' + u.al + ' el ' + pc(pt) + ' de la energía del pulso. ¿Qué porcentaje rebota?'),
      ok: pc(pedido),
      falsas: [
        falsa(true, pc(dado), pidePasa ? 'Ése es el que rebota.' : 'Ése es el que pasa.'),
        falsa(true, pc(100 + dado), 'Lo que rebota y lo que pasa suman el 100' + NB + '%: se resta.'),
        falsa(true, pc(100), pidePasa ? 'No pasa toda: el ' + pc(pr) + ' rebota.' : 'No rebota toda: el ' + pc(pt) + ' pasa.')
      ],
      pasos: [(pidePasa ? 'Pasa' : 'Rebota') + ' lo que no ' + (pidePasa ? 'rebota' : 'pasa') + ': 100 − ' + fmt(dado) + ' = <b>' + pc(pedido) + '</b>.'],
      ask: 'El porcentaje',
      datos: { tipo: 'energia-pc', u: '%', resp: pedido, pr: pr / 100, pt: pt / 100 },
      dados: pidePasa ? { pr: r12(pr / 100) } : { pt: r12(pt / 100) }, pide: pidePasa ? { pt: r12(pt / 100) } : { pr: r12(pr / 100) }
    };
  }
  // 2 · La regla del cuadrado, en una misma cuerda y con la misma frecuencia.
  var A_CM = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20];
  function e2Amplitud() {
    var a1 = de(A_CM), a2 = de(A_CM), e1 = de(lista(0.5, 20, 0.5));
    if (a1 === a2) return null;
    var k = r12(a2 / a1), e2 = r12(e1 * k * k);
    if (!limpio(k) || !limpio(r12(k * k))) return null;
    if (!limpio(e2) || e2 > 100 || e2 < 0.1) return null;
    var sinCuadrado = r12(e1 * k), alReves = r12(e1 / (k * k));
    var razon = '(' + fr(fmt(a2), fmt(a1)) + ')<sup>2</sup>';
    return {
      en: 'En una misma cuerda y con la misma frecuencia, una onda de ' + cm(a1) + ' de amplitud lleva ' + jl(e1) + '. ¿Cuánta lleva una de ' + cm(a2) + '?',
      ok: jl(e2),
      falsas: [
        falsa(true, aprox(sinCuadrado, 'J'), 'La energía va con el cuadrado de la amplitud: ' + razon + ', no ' + fr(fmt(a2), fmt(a1)) + '.'),
        falsa(true, aprox(alReves, 'J'), 'Al revés: ' + (a2 > a1 ? 'más amplitud, más energía.' : 'menos amplitud, menos energía.')),
        falsa(true, jl(e1), 'Con otra amplitud, la energía cambia.'),
        falsa(true, aprox(r12(e1 * a2 * a2), 'J'), 'Se compara con la primera: ' + razon + ', no sólo ' + fmt(a2) + '<sup>2</sup>.')
      ],
      pasos: ['En el mismo medio, la energía va con A<sup>2</sup>: ' + razon + ' = ' + fmt(r12(k * k)) + '.',
        'E<sub>2</sub> = ' + fmt(e1) + ' × ' + fmt(r12(k * k)) + ' = <b>' + jl(e2) + '</b>.'],
      ask: 'La energía',
      datos: { tipo: 'energia-a2', u: 'J', resp: e2, A1: a1 / 100, A2: a2 / 100, E1: e1, E2: e2 },
      dados: { A1: r12(a1 / 100), A2: r12(a2 / 100), E1: e1 }, pide: { E2: e2 }
    };
  }
  var VECES = [{ k: 2, txt: 'el doble' }, { k: 3, txt: 'el triple' }, { k: 4, txt: 'el cuádruple' }, { k: 0.5, txt: 'la mitad' },
    { k: 1 / 3, txt: 'la tercera parte' }, { k: 0.25, txt: 'la cuarta parte' }];
  function e2Veces() {
    var v = de(VECES), e1 = de(lista(0.5, 40, 0.5)), k2 = r12(v.k * v.k), e2 = r12(e1 * k2);
    if (!limpio(e2) || e2 > 200 || e2 < 0.1) return null;
    var sin = r12(e1 * v.k), alReves = r12(e1 / k2);
    return {
      en: 'En una cuerda, una onda lleva ' + jl(e1) + '. Otra, con la misma frecuencia y ' + v.txt + ' de amplitud, ¿cuánta energía lleva?',
      ok: jl(e2),
      falsas: [
        falsa(limpio(sin), jl(sin), 'La energía va con el cuadrado de la amplitud: ' + v.txt + ' de amplitud, ' + (k2 >= 1 ? fmt(k2) + ' veces la energía.' : fr('1', fmt(r12(1 / k2))) + ' de la energía.')),
        falsa(limpio(alReves), jl(alReves), 'Al revés: ' + (v.k > 1 ? 'más amplitud, más energía.' : 'menos amplitud, menos energía.')),
        falsa(true, jl(e1), 'Con otra amplitud, la energía cambia.'),
        falsa(v.k > 1 && limpio(r12(e1 + k2)), jl(r12(e1 + k2)), 'Se multiplica por ' + fmt(k2) + ', no se suma.')
      ],
      pasos: ['La energía va con A<sup>2</sup>: ' + (v.k >= 1 ? fmt(v.k) + '<sup>2</sup> = ' + fmt(k2) + ' veces.'
        : '(' + fr('1', fmt(r12(1 / v.k))) + ')<sup>2</sup> = ' + fr('1', fmt(r12(1 / k2))) + '.'),
        'E<sub>2</sub> = ' + (v.k >= 1 ? fmt(e1) + ' × ' + fmt(k2) : fr(fmt(e1), fmt(r12(1 / k2)))) + ' = <b>' + jl(e2) + '</b>.'],
      ask: 'La energía',
      datos: { tipo: 'energia-veces', u: 'J', resp: e2, k: v.k, E1: e1, E2: e2 },
      dados: { E1: e1, k: r12(v.k) }, pide: { E2: e2 }
    };
  }
  // Lo que rebota va por la misma cuerda: su energía, con el cuadrado de su altura.
  function e2Rebota() {
    var u = de(UNION), h = alturaRebota(), ei = h.q ? de(lista(h.q * h.q, 60, h.q * h.q)) : de(lista(2, 60, 1)), er = r12(ei * h.a2);
    if (!limpio(er)) return null;
    var sin = r12(ei * h.a);
    return {
      en: 'Un pulso de ' + jl(ei) + ' llega ' + u.corta + ' y rebota con ' + h.dicha + ' de su altura. ¿Cuánta energía rebota?',
      ok: jl(er),
      falsas: [
        falsa(true, aprox(sin, 'J'), 'Falta el cuadrado: con ' + h.dicha + ' de la altura, ' + h.cuadrado + ' de la energía.'),
        falsa(true, jl(r12(ei - er)), 'Ésa es la que pasa: ' + fmt(ei) + ' − ' + fmt(er) + '.'),
        falsa(true, aprox(r12(ei / h.a2), 'J'), 'Al revés: rebota menos de lo que llega.')
      ],
      pasos: ['El que rebota va por la misma cuerda: ' + h.cuadrado + '.',
        'E<sub>r</sub> = ' + h.deE(ei) + ' = <b>' + jl(er) + '</b>.'],
      ask: 'La energía que rebota',
      datos: { tipo: 'energia-rebota', u: 'J', resp: er, ar: h.a, Ei: ei, Er: er },
      dados: { Ei: ei, ar: h.a }, pide: { Er: er }
    };
  }
  // 3 · Lo que pasa va por otra cuerda: no se usa el cuadrado de su altura. Pasa lo que no rebota.
  function e3Pasa() {
    var u = de(UNION), h = alturaRebota(), ei = h.q ? de(lista(h.q * h.q, 75, h.q * h.q)) : de(lista(2, 75, 1));
    var er = r12(ei * h.a2), et = r12(ei - er);
    if (!limpio(er)) return null;
    // Hacia una cuerda más pesada, el que pasa lleva 1 − a de la altura; hacia una más ligera, 1 + a.
    var tau = u.delgada ? r12(1 - h.a) : r12(1 + h.a), dicho = Math.random() < 0.5;
    var tauDicha = h.q ? (u.delgada ? fmt(h.q - 1) + '/' + h.q : fmt(h.q + 1) + '/' + h.q) : 'el ' + pc(r12(tau * 100));
    var malTau = r12(ei * tau * tau);
    return {
      en: 'Un pulso con ' + jl(ei) + ' llega a ' + u.txt + '. Rebota con ' + h.dicha + ' de su altura' +
        (dicho ? ', y el que pasa lleva ' + tauDicha + ' de la altura' : '') + '. ¿Cuánta energía pasa ' + u.al + '?',
      ok: jl(et),
      falsas: [
        falsa(dicho && malTau < ei, aprox(malTau, 'J'), 'El que pasa va por otra cuerda: ahí no sirve la regla del cuadrado. Pasa lo que no rebota.'),
        falsa(true, aprox(r12(ei - ei * h.a), 'J'), 'Falta el cuadrado en lo que rebota: ' + h.cuadrado + '.'),
        falsa(true, jl(er), 'Ésa es la que rebota.'),
        falsa(true, jl(ei), 'No pasa toda: ' + jl(er) + ' rebotan.')
      ],
      pasos: ['Rebota ' + h.cuadrado + ': E<sub>r</sub> = ' + h.deE(ei) + ' = ' + jl(er) + '.',
        'E<sub>t</sub> = ' + fmt(ei) + ' − ' + fmt(er) + ' = <b>' + jl(et) + '</b>.'],
      ask: 'La energía que pasa',
      datos: { tipo: 'energia-pasa', u: 'J', resp: et, ar: h.a, Ei: ei, Er: er, Et: et },
      dados: { Ei: ei, ar: h.a }, pide: { Et: et }
    };
  }
  // Las alturas en %, con su cuadrado de cabeza: de 10 % a 70 %, de 5 en 5.
  var ALTURA_PC = [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70];
  function e3Porcentaje() {
    var u = de(UNION), a = de(ALTURA_PC), pr = r12(a * a / 100), pt = r12(100 - pr), pidePasa = Math.random() < 0.6;
    var resp = pidePasa ? pt : pr, tau = u.delgada ? 100 - a : 100 + a;
    return {
      en: 'En ' + u.txt + ', el pulso que rebota tiene el ' + pc(a) + ' de la altura del que llega. ¿Qué porcentaje de la energía ' +
        (pidePasa ? 'pasa ' + u.al + '?' : 'rebota?'),
      ok: pc(resp),
      falsas: [
        falsa(true, pc(pidePasa ? r12(100 - a) : a), 'Falta el cuadrado: rebota ' + fmt(r12(a / 100)) + '<sup>2</sup> = ' + fmt(r12(pr / 100)) + ' de la energía.'),
        falsa(true, pc(pidePasa ? pr : pt), pidePasa ? 'Ése es el que rebota.' : 'Ése es el que pasa.'),
        falsa(pidePasa && u.delgada, aprox(r12(tau * tau / 100), '%'), 'El que pasa va por otra cuerda: ahí no sirve la regla del cuadrado.'),
        falsa(true, pc(100), 'No ' + (pidePasa ? 'pasa' : 'rebota') + ' toda.')
      ],
      pasos: ['Rebota ' + fmt(r12(a / 100)) + '<sup>2</sup> = ' + fmt(r12(pr / 100)) + ' de la energía: el ' + pc(pr) + '.',
        pidePasa ? 'Pasa lo demás: 100 − ' + fmt(pr) + ' = <b>' + pc(pt) + '</b>.' : 'Rebota el <b>' + pc(pr) + '</b>.'],
      ask: 'El porcentaje',
      datos: { tipo: 'energia-pc-altura', u: '%', resp: resp, ar: a / 100, pr: pr / 100, pt: pt / 100 },
      dados: { ar: r12(a / 100) }, pide: pidePasa ? { pt: r12(pt / 100) } : { pr: r12(pr / 100) }
    };
  }
  // Del porcentaje (o de los joules) de lo que rebota a la altura del pulso que rebota, que va por la misma cuerda.
  function e3Altura() {
    var u = de(UNION), a = de(ALTURA_PC), pr = r12(a * a / 100), conJ = Math.random() < 0.5, ei, er;
    if (conJ) {
      ei = de(lista(4, 75, 1)); er = r12(ei * pr / 100);
      if (!limpio(er)) return null;
    }
    return {
      en: 'En ' + u.txt + ', ' + (conJ ? 'llega un pulso con ' + jl(ei) + ' y rebotan ' + jl(er) : 'rebota el ' + pc(pr) + ' de la energía del pulso') +
        '. ¿Qué altura tiene el pulso que rebota, comparada con la del que llega?',
      ok: 'el ' + pc(a) + ' de la altura',
      falsas: [
        falsa(true, 'el ' + pc(pr) + ' de la altura', 'La energía va con el cuadrado de la altura: la altura es la raíz, √' + fmt(r12(pr / 100)) + ' = ' + fmt(r12(a / 100)) + '.'),
        falsa(true, 'el ' + pc(r12(100 - pr)) + ' de la altura', 'Ése es el porcentaje de la energía que pasa.'),
        falsa(limpio(r12(pr / 2)) && r12(pr / 2) !== a, 'el ' + pc(r12(pr / 2)) + ' de la altura', 'La raíz no es la mitad: √' + fmt(r12(pr / 100)) + ' = ' + fmt(r12(a / 100)) + '.'),
        falsa(true, 'el ' + aprox(r12(pr * pr / 100), '%') + ' de la altura', 'Elevaste al cuadrado; se saca la raíz: √' + fmt(r12(pr / 100)) + ' = ' + fmt(r12(a / 100)) + '.')
      ],
      pasos: [(conJ ? 'Rebota ' + fr(fmt(er), fmt(ei)) + ' = ' + fmt(r12(pr / 100)) + ' de la energía. ' : '') +
        'En la misma cuerda, la energía va con la altura al cuadrado: ' + fmt(r12(a / 100)) + '<sup>2</sup> = ' + fmt(r12(pr / 100)) + '.',
        'Rebota con el <b>' + pc(a) + ' de la altura</b>.'],
      ask: 'La altura',
      datos: { tipo: 'energia-altura', u: '%', resp: a, pr: pr / 100, ar: a / 100, Ei: ei, Er: er },
      dados: conJ ? { Ei: ei, Er: er } : { pr: r12(pr / 100) }, pide: { ar: r12(a / 100) }
    };
  }
  function genEnergia(nivel) {
    nivel = nivelValido(nivel);
    var fns = nivel === 1 ? [e1Joules, e1Porcentaje]
      : nivel === 2 ? [e2Amplitud, e2Veces, e2Rebota]
        : [e3Pasa, e3Porcentaje, e3Altura];
    return intenta(fns, 'Energía', nivel);
  }

  /* ==================================================================
     Concepto
     ================================================================== */
  // [tema, nivel, pregunta, correcta, [[falsa, por qué], …], porque]
  var IDEAS = [
    ['Cambio de medio', 1, 'Un sonido pasa del aire al agua. ¿Qué no cambia?', 'la frecuencia',
      [['la rapidez', 'Cambia: en el aire va a 340 m/s, y en el agua, a ≈ 1,500 m/s.'],
        ['la longitud de onda', 'Cambia con la rapidez: λ = v/f.'],
        ['nada: todo sigue igual', 'Cambian la rapidez y la longitud de onda; la frecuencia, no.']],
      'La frecuencia la pone la fuente: no cambia. La rapidez y λ cambian con el medio.'],
    ['Difracción', 1, '¿Por qué oyes a alguien que habla al otro lado de una puerta abierta, aunque no lo veas?', 'el sonido rodea la puerta',
      [['el sonido va más rápido que la luz', 'Al revés: la luz va muchísimo más rápido.'],
        ['la luz no pasa por las puertas', 'Sí pasa, pero sigue casi derecho: su λ es muy chica.'],
        ['el sonido sólo viaja en línea recta', 'Si sólo fuera en línea recta, no lo oirías: el sonido rodea la puerta.']],
      'La voz tiene λ de centímetros a metros, parecida al ancho de la puerta: se abre al pasar. La de la luz es de menos de una milésima de milímetro: casi no.'],
    ['Reflexión', 1, 'Gritas frente a un cerro y, un momento después, oyes tu voz otra vez. ¿Qué fenómeno es?', 'la reflexión',
      [['la refracción', 'En la refracción, la onda pasa a otro medio; en el eco, rebota.'],
        ['la difracción', 'En la difracción, la onda rodea un obstáculo; en el eco, rebota.'],
        ['la interferencia', 'La interferencia es la suma de dos ondas en un mismo lugar.']],
      'El eco es el sonido que rebota en el cerro y regresa: reflexión.'],
    ['Interferencia', 1, '¿Cómo cancelan el ruido unos audífonos?', 'mandan la misma onda, pero volteada',
      [['lo tapan con música más fuerte', 'Eso no lo cancela, sólo lo tapa.'],
        ['lo rebotan hacia afuera', 'No lo rebotan: le suman una onda volteada.'],
        ['hacen que el ruido vaya más lento', 'La rapidez del sonido la pone el aire, no los audífonos.']],
      'Un micrófono capta el ruido y la bocina manda la misma onda volteada: cresta con valle, se cancelan.'],
    ['Reflexión', 1, 'Un pulso llega al extremo de una cuerda amarrada a la pared. ¿Cómo regresa?', 'volteado',
      [['derecho', 'Así regresa de un extremo libre; del fijo, volteado.'],
        ['no regresa', 'Sí regresa: la pared lo rebota.'],
        ['al doble de altura', 'No crece: si la cuerda no pierde energía, regresa con la misma altura.']],
      'En un extremo fijo, el pulso rebota volteado.'],
    ['Refracción', 1, '¿Por qué las olas llegan casi derechas a la playa, aunque vengan inclinadas?', 'en lo bajo van más lento y se desvían',
      [['el viento las endereza', 'No es el viento: es la profundidad, que cambia su rapidez.'],
        ['rebotan en la arena', 'Rebotar es reflexión; aquí se desvían al cambiar de rapidez.'],
        ['en lo bajo van más rápido', 'Al revés: donde el agua es baja, van más lento.']],
      'Donde el agua es baja, las olas van más lento. La parte que llega primero a lo bajo se frena, y la ola gira hasta quedar casi derecha.'],
    ['Energía', 1, 'Una onda llega a otro medio. ¿Qué pasa con su energía?', 'se reparte entre la que rebota y la que pasa',
      [['toda pasa al otro medio', 'No toda: una parte rebota.'],
        ['toda rebota', 'No toda: una parte pasa.'],
        ['una parte se destruye', 'La energía no se destruye: se reparte.']],
      'La energía que llega es la que rebota más la que pasa: E<sub>i</sub> = E<sub>r</sub> + E<sub>t</sub>.'],
    ['Difracción', 1, '¿Por qué la luz casi no rodea una puerta abierta, y el sonido sí?', 'la λ de la luz es muchísimo más chica',
      [['la luz siempre va en línea recta', 'También se abre, pero con aberturas parecidas a su λ, que es muy chica.'],
        ['la luz es más rápida', 'La rapidez no decide: decide λ comparada con la puerta.'],
        ['el sonido atraviesa la madera', 'Aquí la puerta está abierta: el sonido la rodea.']],
      'La luz tiene λ de menos de una milésima de milímetro; el sonido, de centímetros a metros, como la puerta.'],
    ['Reflexión', 2, 'El extremo de una cuerda está atado a un anillo que sube y baja libre por un poste. ¿Cómo regresa un pulso?', 'derecho',
      [['volteado', 'Así regresa de un extremo fijo; de uno libre, derecho.'],
        ['no regresa', 'Sí regresa: al llegar al extremo, rebota.'],
        ['al doble de altura', 'La punta sube al doble un instante, pero el pulso que regresa tiene la misma altura.']],
      'En un extremo libre, el pulso rebota derecho.'],
    ['Interferencia', 2, 'Dos ondas iguales se encuentran cresta con valle. ¿A dónde se va su energía?', 'a donde se suman',
      [['desaparece', 'La energía no se pierde: lo que falta aquí sobra donde se suman.'],
        ['se queda ahí, quieta', 'Ahí casi no hay movimiento: la energía está en otra parte.'],
        ['rebota hacia las fuentes', 'No rebota: se reparte, más donde se suman y menos donde se cancelan.']],
      'Donde se cancelan casi no hay movimiento; esa energía sobra donde se suman. En total, no se pierde nada.'],
    ['Interferencia', 2, 'Dos bocinas iguales, conectadas al mismo aparato. ¿Dónde se oye más fuerte?', 'donde Δd es un número entero de λ',
      [['donde Δd es medio λ', 'Con medio λ de diferencia (o 1.5 λ, 2.5 λ…) llega cresta con valle: se cancelan.'],
        ['sólo junto a las bocinas', 'Se oye fuerte en muchas partes: donde Δd = nλ.'],
        ['en todas partes igual', 'No: hay lugares donde se suman y otros donde se cancelan.']],
      'Con Δd = nλ, llega cresta con cresta: se suman.'],
    ['Interferencia', 2, '¿Por qué una pompa de jabón se ve de colores?', 'interfiere la luz que rebota en sus dos caras',
      [['el jabón tiene colorante', 'Con jabón sin colorante también se ven.'],
        ['refleja los colores del cielo', 'No es un reflejo de afuera: los colores salen de la luz que interfiere.'],
        ['la luz rodea la pompa', 'Rodear es difracción; aquí la luz rebota en sus dos caras y se suma.']],
      'La luz rebota en la cara de afuera y en la de adentro. Según el grosor, unos colores se suman y otros se cancelan.'],
    ['Difracción', 2, 'Una banda toca en la calle y tú estás detrás de un edificio. ¿Qué se oye mejor?', 'los graves, como el bajo',
      [['los agudos, como los platillos', 'Al revés: los agudos tienen λ chica y casi no rodean.'],
        ['todo igual', 'Los graves, de λ grande, rodean mucho más.'],
        ['nada: el edificio lo tapa todo', 'Algo se oye: los graves rodean el edificio.']],
      'Los graves tienen λ de metros y rodean el edificio; los agudos, de centímetros, casi no.'],
    ['Cambio de medio', 2, 'Un sonido pasa del aire al agua. ¿Qué le pasa a su longitud de onda?', 'se alarga, porque va más rápido',
      [['se acorta', 'Al revés: en el agua va más rápido, y λ crece con v.'],
        ['no cambia', 'Cambia con la rapidez: λ = v/f.'],
        ['se alarga, porque sube la frecuencia', 'La frecuencia no cambia; λ crece porque v crece.']],
      'f no cambia; v sube de 340 m/s a ≈ 1,500 m/s, y λ = v/f sube con ella.'],
    ['Energía', 2, 'En una misma cuerda y con la misma frecuencia, una onda tiene el doble de amplitud que otra. ¿Cuánta energía lleva?', 'el cuádruple',
      [['el doble', 'La energía va con el cuadrado de la amplitud: 2<sup>2</sup> = 4.'],
        ['la misma', 'Más amplitud, más energía.'],
        ['la mitad', 'Al revés: más amplitud, más energía.']],
      'En el mismo medio, la energía va con A<sup>2</sup>: el doble de amplitud, 2<sup>2</sup> = 4 veces la energía.'],
    ['Reflexión', 2, 'Te sumerges en una alberca y alguien grita afuera. ¿Por qué casi no lo oyes?', 'casi todo el sonido rebota en el agua',
      [['el agua no deja pasar el sonido', 'Sí lo deja pasar, y ahí va más rápido; pero casi todo rebota.'],
        ['el sonido va más lento en el agua', 'Al revés: en el agua va más rápido.'],
        ['el agua cambia su frecuencia', 'La frecuencia no cambia al pasar a otro medio.']],
      'Del aire al agua rebota ≈ 99.9 % de la energía del sonido, y pasa ≈ 0.1 %.'],
    ['Difracción', 2, '¿Cuándo se abre mucho una onda al pasar por una abertura?', 'si la abertura es parecida a λ o menor',
      [['si la abertura es mucho mayor que λ', 'Al revés: con una abertura mucho mayor que λ, casi no se abre.'],
        ['siempre igual, sea como sea', 'Depende del ancho de la abertura comparado con λ.'],
        ['sólo si la onda es luz', 'Toda onda se abre: el sonido, las olas y la luz.']],
      'Se abre mucho si la abertura es parecida a λ o más chica; con una mucho mayor, casi no.'],
    ['Reflexión', 3, 'La luz llega de frente al vidrio de una ventana. ¿Cuánta de su energía rebota en la primera cara?', '≈ 4 %',
      [['nada', 'Algo rebota: por eso ves tu reflejo en una ventana.'],
        ['la mitad', 'Mucho menos: ≈ 4 % en cada cara.'],
        ['≈ 96 %', 'Ésa es la que pasa.']],
      'En el vidrio rebota ≈ 4 % de la luz en cada cara, y pasa casi todo.'],
    ['Interferencia', 3, 'Dos fuentes iguales van al mismo ritmo. En un punto, la diferencia de caminos es justo λ. ¿Qué pasa ahí?', 'se suman: cresta con cresta',
      [['se cancelan: cresta con valle', 'Eso pasa con medio λ de diferencia, no con λ entera.'],
        ['no pasa nada especial', 'Con Δd = λ llegan crestas con crestas: se suman.'],
        ['se cancelan, porque son iguales', 'Ser iguales no las cancela; las cancela llegar cresta con valle.']],
      'Con Δd = λ, una onda va una vuelta completa atrás de la otra: cresta con cresta, se suman.'],
    ['Reflexión', 3, 'Un pulso pasa de una cuerda delgada a una mucho más pesada. ¿Cómo es el pulso que rebota?', 'volteado',
      [['derecho', 'Así rebota al pasar a una cuerda más ligera.'],
        ['no rebota nada', 'Una parte siempre rebota al cambiar de cuerda.'],
        ['más alto que el que llega', 'El que rebota es más bajo: una parte de la energía pasa.']],
      'Hacia una cuerda más pesada, la unión casi no se mueve, como un extremo fijo: rebota volteado.'],
    ['Refracción', 3, 'Una onda pasa a un medio donde va a la mitad de rapidez. ¿Qué le pasa a su longitud de onda?', 'queda a la mitad',
      [['se duplica', 'Al revés: más lento, λ más corta.'],
        ['no cambia', 'f no cambia, pero v sí: λ = v/f.'],
        ['queda a la cuarta parte', 'λ va con v, no con v<sup>2</sup>: a la mitad.']],
      'f no cambia: λ = v/f. A la mitad de v, la mitad de λ.']
  ];
  var YA_SALIERON = { 1: [], 2: [], 3: [] };
  function ideaQ(it) {
    return {
      en: it[2], ok: it[3],
      falsas: it[4].map(function (f) { return { h: f[0], err: f[1] }; }),
      pasos: [it[5]], ask: 'Elige la correcta',
      datos: { tipo: 'idea', tema: it[0], nivel: it[1] }, dados: {}, pide: {}
    };
  }
  function genIdeas(nivel) {
    nivel = nivelValido(nivel);
    var todas = IDEAS.filter(function (it) { return it[1] <= nivel; }).map(ideaQ).filter(function (q) {
      return !repite(q) && (nivel !== 2 || cabeEnReto(q));
    });
    var quedan = todas.filter(function (q) { return YA_SALIERON[nivel].indexOf(q.en) < 0; });
    if (!quedan.length) { YA_SALIERON[nivel] = []; quedan = todas; }
    var q = de(quedan);
    YA_SALIERON[nivel].push(q.en);
    return arma(q, 'Concepto');
  }

  M.GENERADORES['fo-medio'] = genMedio;
  M.GENERADORES['fo-interferencia'] = genInterferencia;
  M.GENERADORES['fo-difraccion'] = genDifraccion;
  M.GENERADORES['fo-energia'] = genEnergia;
  M.GENERADORES['fo-ideas'] = genIdeas;
  M.fenomenosOndas = {
    fmt: fmt, repite: repite, huella: huella, cantidades: cantidades, claveTexto: claveTexto, IDEAS: IDEAS,
    YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA
  };
})();
