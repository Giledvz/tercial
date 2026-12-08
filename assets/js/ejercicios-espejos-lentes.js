/*
 * ejercicios-espejos-lentes.js — Física, semana 20: «Espejos y lentes». Generadores para la práctica sin fin
 * y el reto relámpago.
 *
 * Se carga después de ejercicios-motor.js y ejercicios-fisica.js: usa los ayudantes de M.fisica (armar,
 * azar…). Tres generadores, con tres niveles cada uno. Sale del temario de la UNAM (no hay hoja de Gil para
 * este tema): f = R/2, la ecuación 1/f = 1/d_o + 1/d_i (la misma para espejos y lentes delgadas) y el aumento
 * M = h_i/h_o = −d_i/d_o, con f positiva en los cóncavos y las convergentes y negativa en los convexos y las
 * divergentes; d_o siempre positiva; d_i positiva, imagen real, y negativa, virtual. Sin dioptrías con
 * cuentas, sin la ecuación del fabricante, sin combinaciones de lentes ni instrumentos con cuentas.
 *
 *   el-espejos  f = R/2 y la ecuación en espejos cóncavos y convexos.
 *               1 · f con el radio (o R con f), en faros, telescopios, hornos solares, espejos de maquillaje,
 *                   de tiendas y retrovisores; d_i con un cóncavo e imagen real (una vela, una cuchara); M con
 *                   d_o y d_i
 *               2 · d_i con el espejo de maquillaje (virtual) o con un convexo (f negativa); d_i con el radio
 *                   (dos pasos); M con d_o y d_i en una imagen virtual
 *               3 · d_o con f y d_i; f con d_o y d_i; la altura de la imagen; a qué distancia pones la cara
 *                   para verla del doble o del triple
 *   el-lentes   la ecuación en lentes convergentes y divergentes.
 *               1 · d_i con una convergente e imagen real (una vela, una cámara, un proyector); M con d_o y d_i
 *               2 · d_i con una lupa (virtual) o con una divergente (lentes para miopía); M con f y d_o
 *               3 · d_o con f y d_i (dónde va la diapositiva de un proyector); f con d_o y d_i; la altura de
 *                   la imagen en la pantalla; dónde pones la lupa para ver del doble o del triple
 *   el-imagen   cómo es la imagen: real o virtual, derecha o de cabeza, más grande o más chica.
 *               1 · por dónde está el objeto (con f y 2f); qué espejo o lente usa cada aparato; cuál se proyecta
 *               2 · por el signo de M o de d_i; qué espejo o lente es, por su imagen o por M; con el radio
 *               3 · las trampas (M negativo no es «más chica», d_i negativa no es un error, en el foco no hay
 *                   imagen); dónde va el objeto en un proyector, una lupa, una linterna o una cámara; el ojo
 *
 * Números para hacer de cabeza: f y d_o en cm, enteros, con un común denominador chico (o uno múltiplo del
 * otro), y d_i y M exactos: d_i entera y M con a lo más dos decimales. Las parejas salen de una tabla que se
 * arma al cargar (PARES) y cada aparato toma las suyas: un espejo de maquillaje de f = 15 a 40 cm con la cara
 * dentro del foco, una esfera de Navidad de f = −2 o −3 cm, un retrovisor de f = −60 a −100 cm, una lupa de
 * f = 5 a 30 cm, una cámara con el objeto más allá de 2f… Cada opción falsa es un error real, con su
 * explicación: restar las distancias en lugar de las fracciones, sumar las fracciones, restar al revés,
 * olvidar el signo de f, usar R en lugar de f, el aumento volteado o sin su signo… Si un error no da un
 * número limpio, no se ofrece. Lo que la lección ya resuelve no sale aquí: ver YA_RESUELTOS. M.espejosLentes
 * queda expuesto para las pruebas y para la tarea.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var azar = F.azar;
  var NB = '\u00a0';
  var MENOS = F.MENOS;

  /* ---------- Números y textos ---------- */
  function r6(x) { return Math.round(x * 1e6) / 1e6; }
  // Punto decimal y signo menos tipográfico.
  function fmt(x) { var r = r6(x); if (r === 0) r = 0; return (r < 0 ? MENOS : '') + String(Math.abs(r)); }
  function cm(x) { return fmt(x) + NB + 'cm'; }
  // Un número limpio: finito, con a lo más dos decimales y a lo más tres cifras significativas.
  function limpio(x) {
    if (!isFinite(x)) return false;
    var r = r6(x);
    if (Math.abs(r * 100 - Math.round(r * 100)) > 1e-6) return false;
    return String(Math.abs(r)).replace('.', '').replace(/^0+/, '').replace(/0+$/, '').length <= 3;
  }
  // Una falsa sólo si su número es limpio (y no es cero: «0 cm» no es un error que alguien cometa).
  function si(x, falsa) { return limpio(x) && r6(x) !== 0 ? falsa : null; }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function b(s) { return '<b>' + s + '</b>'; }
  var DO = 'd<sub>o</sub>', DI = 'd<sub>i</sub>', HO = 'h<sub>o</sub>', HI = 'h<sub>i</sub>';
  function gcd(a, c) { a = Math.abs(a); c = Math.abs(c); while (c) { var t = a % c; a = c; c = t; } return a; }
  function lcm(a, c) { return Math.abs(a * c) / gcd(a, c); }
  // 1/x como fracción, con su signo: «1/20», «−1/60».
  function inv(x) { return (x < 0 ? MENOS : '') + fr(1, fmt(Math.abs(x))); }
  // Una fracción con signo: n/d, d positivo.
  function frS(n, d) { return (n < 0 ? MENOS : '') + fr(fmt(Math.abs(n)), fmt(d)); }

  // 1/a + s·1/b, con común denominador, hasta su resultado: devuelve la cadena de igualdades («1/20 − 1/30 =
  // 3/60 − 2/60 = 1/60») y x, el número que se voltea (60). Si la suma da 0, x = Infinity.
  function combina(a, s, c) {
    var L = lcm(a, c), A = L / a, B = s * L / c, N = A + B;
    var t1 = inv(a) + (s < 0 ? ' − ' : ' + ') + (c < 0 ? '(' + inv(c) + ')' : inv(c));
    var cadena = [t1];
    // Con común denominador: los dos numeradores con su signo.
    var t2 = frS(A, L) + (B < 0 ? ' − ' : ' + ') + fr(fmt(Math.abs(B)), fmt(L));
    if (Math.abs(a) !== L || Math.abs(c) !== L || c < 0) cadena.push(t2);
    if (N === 0) { cadena.push('0'); return { cadena: cadena.join(' = '), x: Infinity }; }
    cadena.push(frS(N, L));
    var g = gcd(N, L);
    if (g > 1) cadena.push(frS(N / g, L / g));
    return { cadena: cadena.join(' = '), x: r6(L / N) };
  }

  /* ---------- Las parejas de números amables ----------
     f y d_o en cm, enteros; d_i = f·d_o/(d_o − f) entera, M = −d_i/d_o con a lo más dos decimales; y un común
     denominador de cabeza: uno es múltiplo del otro (hasta 600) o su mínimo común múltiplo no pasa de 120. */
  var F_POS = [2, 3, 4, 5, 6, 8, 10, 12, 15, 16, 18, 20, 24, 25, 30, 36, 40, 45, 50, 60];
  var F_NEG = [-2, -3, -4, -5, -6, -8, -10, -12, -15, -20, -25, -30, -40, -50, -60, -80, -100];
  var PARES = [];
  (function () {
    F_POS.concat(F_NEG).forEach(function (f) {
      for (var o = 2; o <= 600; o++) {
        if (o === f) continue;
        var i = f * o / (o - f);
        if (Math.abs(i - Math.round(i)) > 1e-9) continue;
        i = Math.round(i);
        var m = r6(-i / o);
        if (!limpio(m) || Math.abs(i) > 450) continue;
        var a = Math.abs(f), mayor = Math.max(a, o), menor = Math.min(a, o);
        if (!((mayor % menor === 0 && mayor <= 600) || lcm(a, o) <= 120)) continue;
        PARES.push({ f: f, o: o, i: i, M: m });
      }
    });
  })();
  // Las parejas que cumplen una condición: { fs, o: [min, max], real, m: [min |M|, max |M|], filtro }.
  function pares(c) {
    return PARES.filter(function (p) {
      if (c.fs && c.fs.indexOf(p.f) < 0) return false;
      if (c.o && (p.o < c.o[0] || p.o > c.o[1])) return false;
      if (c.real === true && p.i <= 0) return false;
      if (c.real === false && p.i >= 0) return false;
      if (c.m && (Math.abs(p.M) < c.m[0] || Math.abs(p.M) > c.m[1])) return false;
      if (c.filtro && !c.filtro(p)) return false;
      return true;
    });
  }

  /* ---------- Los aparatos ----------
     Cada uno: el tipo (cc cóncavo, cv convexo, conv convergente, div divergente), sus parejas y cómo se dice. El
     planteo recibe f (o el radio, si «conR») y d_o, ya escritos con su unidad. */
  function A(tipo, cond, planteos) { return { tipo: tipo, lista: pares(cond), planteos: planteos }; }
  var CC_REAL = [
    A('cc', { fs: [5, 6, 8, 10, 12, 15, 16, 18, 20, 24, 25, 30, 36, 40, 45, 50, 60], o: [6, 300], real: true }, [
      function (f, o) { return 'Pones una vela a ' + o + ' de un espejo cóncavo de f = ' + f + '.'; },
      function (f, o) { return 'Un objeto está a ' + o + ' de un espejo cóncavo con f = ' + f + '.'; },
      function (f, o) { return 'Un juguete está a ' + o + ' de un espejo cóncavo de f = ' + f + '.'; }
    ]),
    A('cc', { fs: [3, 4, 5, 6], o: [10, 45], real: true }, [
      function (f, o) { return 'Te ves por dentro de una cuchara, un espejo cóncavo de f = ' + f + ', con la cara a ' + o + '.'; }
    ])
  ];
  var CC_VIRT = [
    A('cc', { fs: [15, 16, 18, 20, 24, 25, 30, 36, 40], o: [5, 39], real: false, m: [1.2, 6] }, [
      function (f, o) { return 'Te ves en un espejo de maquillaje de f = ' + f + ', con la cara a ' + o + '.'; },
      function (f, o) { return 'Un espejo para rasurarse es cóncavo, con f = ' + f + '. Tu cara está a ' + o + '.'; }
    ]),
    A('cc', { fs: [6, 8, 10, 12, 15, 16, 18, 20, 24, 30, 40, 60], o: [2, 59], real: false, m: [1.2, 6] }, [
      function (f, o) { return 'Un objeto está a ' + o + ' de un espejo cóncavo de f = ' + f + '.'; }
    ])
  ];
  var CV = [
    A('cv', { fs: [-30, -40, -50, -60, -80, -100], o: [100, 600] }, [
      function (f, o) { return 'El espejo de seguridad de una tienda es convexo, con f = ' + f + '. Un cliente está a ' + o + '.'; }
    ]),
    A('cv', { fs: [-60, -80, -100], o: [200, 600] }, [
      function (f, o) { return 'El retrovisor del copiloto es convexo, con f = ' + f + '. Una moto está a ' + o + '.'; }
    ]),
    A('cv', { fs: [-2, -3], o: [4, 60] }, [
      function (f, o) { return 'Te ves en una esfera de Navidad, un espejo convexo de f = ' + f + ', a ' + o + ' de ella.'; }
    ]),
    A('cv', { fs: [-2, -3, -4], o: [4, 40] }, [
      function (f, o) { return 'Te ves en el dorso de una cuchara, un espejo convexo de f = ' + f + ', a ' + o + '.'; }
    ]),
    A('cv', { fs: [-5, -6, -8, -10, -12, -15, -20, -25, -30, -40, -60], o: [4, 240] }, [
      function (f, o) { return 'Un objeto está a ' + o + ' de un espejo convexo de f = ' + f + '.'; }
    ])
  ];
  var CONV_REAL = [
    A('conv', { fs: [5, 6, 8, 10, 12, 15, 16, 18, 20, 24, 25, 30, 36, 40, 50, 60], o: [6, 300], real: true }, [
      function (f, o) { return 'Pones una vela a ' + o + ' de una lente convergente de f = ' + f + '.'; },
      function (f, o) { return 'Un objeto está a ' + o + ' de una lente convergente con f = ' + f + '.'; },
      function (f, o) { return 'Un juguete está a ' + o + ' de una lente convergente de f = ' + f + '.'; }
    ]),
    A('conv', { fs: [4, 5, 6, 8, 10], o: [12, 300], real: true, filtro: function (p) { return p.o > 2 * p.f; } }, [
      function (f, o) { return 'Una cámara con una lente de f = ' + f + ' fotografía una flor a ' + o + '.'; }
    ]),
    A('conv', { fs: [5, 6, 8, 10, 12, 15, 16, 18, 20, 24, 25, 30], o: [6, 60], real: true, m: [2, 20] }, [
      function (f, o) { return 'En un proyector, la diapositiva está a ' + o + ' de una lente de f = ' + f + '.'; }
    ])
  ];
  var CONV_VIRT = [
    A('conv', { fs: [5, 6, 8, 10, 12, 15, 16, 18, 20, 24, 25, 30], o: [2, 29], real: false, m: [1.2, 6] }, [
      function (f, o) { return 'Ves una hormiga con una lupa de f = ' + f + ', a ' + o + ' de ella.'; },
      function (f, o) { return 'Lees con una lupa de f = ' + f + ', a ' + o + ' de la página.'; },
      function (f, o) { return 'Una estampilla está a ' + o + ' de una lupa de f = ' + f + '.'; }
    ]),
    A('conv', { fs: [6, 8, 10, 12, 15, 16, 18, 20, 24, 30, 40, 60], o: [2, 59], real: false, m: [1.2, 6] }, [
      function (f, o) { return 'Un objeto está a ' + o + ' de una lente convergente de f = ' + f + '.'; }
    ])
  ];
  var DIV = [
    A('div', { fs: [-20, -25, -40, -50, -100], o: [50, 600] }, [
      function (f, o) { return 'Unos lentes para miopía tienen f = ' + f + '. Ves un letrero a ' + o + ' de ellos.'; }
    ]),
    A('div', { fs: [-5, -6, -8, -10, -12, -15, -20, -25, -30, -40, -60], o: [4, 240] }, [
      function (f, o) { return 'Un objeto está a ' + o + ' de una lente divergente de f = ' + f + '.'; },
      function (f, o) { return 'Pones una vela a ' + o + ' de una lente divergente con f = ' + f + '.'; }
    ])
  ];
  // Un aparato al azar de la lista (pesando por cuántas parejas tiene) y una de sus parejas.
  function toma(lista) {
    var a = azar(lista.filter(function (x) { return x.lista.length; }));
    return { ap: a, p: azar(a.lista), planteo: azar(a.planteos) };
  }
  var ES_ESPEJO = { cc: true, cv: true };
  function nombre(tipo) { return { cc: 'espejo cóncavo', cv: 'espejo convexo', conv: 'lente convergente', div: 'lente divergente' }[tipo]; }
  function delQue(tipo) { return ES_ESPEJO[tipo] ? 'el espejo' : 'la lente'; }

  /* ---------- Lo que ya está resuelto en la lección no sale aquí ----------
     Huella de un ejercicio: sus cantidades, cada una con su papel y en cm (M sin unidades), ordenadas y unidas
     con «|»: «M:-2|R:40|f:20|hi:-8|ho:4|i:60|o:30». Los papeles son f (distancia focal, con su signo), R (radio
     de curvatura, como distancia), o (d_o), i (d_i, con su signo), M (el aumento, con su signo), ho y hi (las
     alturas del objeto y de la imagen). Los números van como en JavaScript: «-0.5», «12», sin unidades. Una
     entrada junta todo lo que se dice de un mismo problema, con sus respuestas (y los «así no» de la lección);
     puede traer de más, nunca de menos. Un ejercicio la repite si todas sus cantidades (datos y respuesta)
     están en ella, o si dos de sus datos que no son alturas están en ella aunque pregunte otra cosa (la misma
     cuenta con otro objeto o al revés). Un radio cuenta también como su f = R/2: un espejo con R = 20 cm y el
     objeto a 30 cm es la cuenta del despeje de la regla. Una pregunta sin cantidades se compara por su texto:
     «texto:<enunciado en minúsculas, sin etiquetas>».
     M.espejosLentes.huella({ f: 20, o: 30, i: 60 }) la arma desde los papeles; M.espejosLentes.huella(
     '<enunciado>') arma la de texto. La tarea escribe así las suyas en EN_LA_TAREA. */
  var YA_RESUELTOS = [
    // La escena de la lente, f = 10 cm y un objeto de 4 cm: d_o = 30, 20, 15, 10 y 5 cm dan d_i = 15, 20, 30,
    // ninguna y −10 cm, con M = −0.5, −1, −2, ninguno y 2 (alturas −2, −4, −8 y 8 cm). El primer paso es
    // también el despeje de la regla (1/10 − 1/30 = 3/30 − 1/30 = 2/30 = 1/15) y el «así no» del Cuidado
    // (10 − 30 = −20 cm).
    'M:-0.5|f:10|hi:-2|ho:4|i:-20|i:15|o:30', 'M:-1|f:10|hi:-4|ho:4|i:20|o:20', 'M:-2|f:10|hi:-8|ho:4|i:30|o:15',
    'f:10|ho:4|o:10', 'M:2|f:10|hi:8|ho:4|i:-10|o:5',
    // Cuidado: un espejo con R = 30 cm tiene f = 15 cm, no 30 cm.
    'R:30|f:15|f:30',
    // Ejemplo 1: una vela de 4 cm a 30 cm de un espejo cóncavo con R = 40 cm: f = 20 cm, d_i = 60 cm, M = −2,
    // h_i = −8 cm.
    'M:-2|R:40|f:20|hi:-8|ho:4|i:60|o:30',
    // Ejemplo 2: una lupa de f = 12 cm a 8 cm de la página: d_i = −24 cm, M = 3.
    'M:3|f:12|i:-24|o:8',
    // El ojo y los lentes: una lente de f = 0.5 m (50 cm) es de 2 dioptrías (aquí no hay ejercicios de dioptrías).
    'f:50'
  ];
  // No hay hoja de Gil para espejos y lentes: sus hojas de física terminan en «Física 11 — Densidad, presión y
  // óptica», y su óptica ya la cubrió La luz. Si un día hay hoja con problemas de este tema, sus huellas van aquí.
  var DE_LA_HOJA = [];
  // La tarea del cuaderno (examenes-pdf/tarea-espejos-lentes.html): las huellas de sus 145 ejercicios.
  var EN_LA_TAREA = [
    'M:-0.25|i:60|o:240', 'M:-0.2|hi:-34|ho:170', 'M:-0.4', 'M:-0.5|i:81|o:162', 'M:-1.2|hi:-18|ho:15', 'M:-1.5',
    'M:-1|R:58|f:29|i:58|o:58', 'M:-2.5|hi:-15|ho:6', 'M:-2|f:28|hi:-12|ho:6|i:84|o:42',
    'M:-2|f:2|hi:-4|ho:2|i:6|o:3', 'M:-3.5|hi:-14|ho:4', 'M:-3|hi:-15|ho:5', 'M:-3|i:66|o:22',
    'M:-7|f:14|hi:-21|ho:3|i:112|o:16', 'M:0.25|R:104|f:-52|hi:45|ho:180|i:-39|o:156',
    'M:0.25|f:-36|hi:15|ho:60|i:-27|o:108', 'M:0.2|f:-90|i:-72|o:360', 'M:0.4|hi:14|ho:35', 'M:0.5|i:-22|o:44',
    'M:0.6|i:-27|o:45', 'M:0.75|hi:12|ho:16', 'M:0.75|i:-21|o:28', 'M:0.9|hi:18|ho:20|i:-9|o:10',
    'M:1.25|hi:10|ho:8|i:-20|o:16', 'M:1.5|hi:9|ho:6|i:-33|o:22', 'M:1.5|i:-21|o:14', 'M:1.75|hi:21|ho:12',
    'M:2.5|i:-35|o:14', 'M:2|f:26|i:-26|o:13', 'M:3|i:-78|o:26', 'M:4|f:32|i:-96|o:24',
    'M:4|f:4|hi:4|ho:1|i:-12|o:3', 'M:7|i:-84|o:12', 'R:112|f:-56|i:-42|o:168', 'R:130|f:-65', 'R:13|f:6.5',
    'R:15|f:-7.5', 'R:190|f:-95', 'R:26|f:13', 'R:38|f:19|o:12', 'R:46|f:23|f:46', 'R:54|f:27|o:54', 'R:62|f:-31',
    'R:66|f:33|o:33', 'R:76|f:38', 'R:78|f:39', 'R:7|f:3.5', 'R:84|f:42|i:63|o:126', 'R:86|f:-43', 'R:90|f:45',
    'R:94|f:-47', 'R:9|f:4.5|o:4.5', 'f:-100|i:-20|o:25', 'f:-11|o:6', 'f:-120|i:-30|o:40', 'f:-16|i:-12|o:48',
    'f:-18|i:-9|o:18', 'f:-24', 'f:-24|i:-6|o:8', 'f:-26|o:40', 'f:-28|i:-14|o:28', 'f:-35', 'f:-36|i:-18|o:36',
    'f:-44|i:-33|o:132', 'f:-45|i:-18|o:30', 'f:-45|i:-36|o:180', 'f:-46|i:-23|o:46', 'f:-48|f:48|i:-12|i:-24|o:16',
    'f:-48|i:-36|o:144', 'f:-55|o:30', 'f:-64|i:-48|o:192', 'f:-72|i:-18|o:24', 'f:-80|i:-16|o:20', 'f:13|o:20',
    'f:14|i:-35|o:10', 'f:14|i:42|o:21', 'f:14|o:50', 'f:17|o:34', 'f:19|o:19', 'f:21|i:42|o:42', 'f:21|i:84|o:28',
    'f:21|o:60', 'f:22|i:-22|o:11', 'f:22|i:-44|i:33|o:66', 'f:22|i:44|o:44', 'f:22|i:66|o:33', 'f:22|o:30', 'f:26',
    'f:26|i:39|o:78', 'f:27|i:-54|o:18', 'f:28|i:-21|o:12', 'f:28|i:35|o:140', 'f:30|i:33|o:330', 'f:32|i:40|o:160',
    'f:32|i:96|o:48', 'f:32|o:100', 'f:34|i:-34|o:17', 'f:34|i:102|i:20.4|o:51', 'f:35|i:70|o:70', 'f:38|i:-38|o:19',
    'f:38|i:57|o:114', 'f:4.5|o:6', 'f:44|i:55|o:220', 'f:45|i:-90|o:30', 'f:46|i:69|o:138', 'f:48|i:-48|o:24',
    'f:48|i:72|o:144', 'f:52|i:-52|o:26', 'f:52|i:156|o:78', 'f:54|i:-108|o:36', 'f:54|i:-54|o:27',
    'f:55|i:66|o:330', 'f:56|i:-56|o:28', 'f:56|i:70|o:280', 'f:56|i:84|o:168', 'f:58|i:87|o:174', 'f:5|o:200',
    'f:62|i:-62|o:31', 'f:62|i:93|o:186', 'f:64|i:80|o:320', 'f:66|i:-132|o:44', 'f:7.5', 'f:72|i:-36|o:24',
    'f:7|i:14|o:14', 'f:7|o:7', 'f:9', 'f:90|i:-18|o:15', 'f:9|i:36|o:12', 'f:9|o:4', 'i:45',
    'texto:a la salida de un estacionamiento ponen un espejo para ver toda la calle, con los coches más chicos. ¿es cóncavo o convexo?',
    'texto:a una lente convergente le llega un rayo paralelo a su eje. ¿por dónde pasa al salir?',
    'texto:al mirar por una lente, ves las letras de un libro derechas y más chicas. ¿puede ser una lupa?',
    'texto:ana lee bien su cuaderno, pero desde el fondo del salón ve borroso el pizarrón. ¿qué lentes necesita?',
    'texto:antes de llegar a una lente convergente, un rayo cruza por el foco que está del lado del objeto. ¿cómo sale?',
    'texto:con una lente juntas la luz del sol en un puntito brillante sobre el piso. ¿es convergente o divergente? ¿qué tan lejos del piso la tienes?',
    'texto:después de un espejo, los rayos se separan y sólo sus prolongaciones se juntan detrás. ¿la imagen es real o virtual?',
    'texto:el espejito del dentista muestra tu muela más grande y derecha. ¿es cóncavo o convexo?',
    'texto:la mirilla de una puerta te deja ver a quien toca, chico y derecho. ¿qué lente lleva?',
    'texto:luis ve bien de lejos, pero de cerca las letras se le ven borrosas. ¿qué lentes le sirven?',
    'texto:un rayo atraviesa una lente convergente delgada justo por su centro. ¿se desvía?',
    'texto:un rayo de una estrella llega a un espejo cóncavo, paralelo al eje. ¿por dónde pasa al rebotar?',
    'texto:un rayo pasa por el centro de curvatura c de un espejo cóncavo y pega en él. ¿hacia dónde rebota?',
    'texto:un rayo sale del foco de un espejo cóncavo. ¿cómo sale después de rebotar?',
    'texto:¿cuántos de los tres rayos necesitas para hallar la punta de la imagen? ¿para qué sirve el que sobra?'
  ];

  function plano(html) {
    return String(html || '').replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<\/?sub>/g, '').replace(/<[^>]+>/g, ' ')
      .replace(/[\u00a0\u202f]/g, ' ').replace(/−/g, '-').replace(/\s+/g, ' ');
  }
  function claveTexto(html) { return 'texto:' + plano(html).toLowerCase().replace(/\s+/g, ' ').trim(); }
  var PAPELES = ['M', 'R', 'f', 'hi', 'ho', 'i', 'o'];
  // Las cantidades de un ejercicio, desde sus papeles: { f: 20, o: 30 } → ['f:20', 'o:30'].
  function cantidades(d) {
    var out = [];
    PAPELES.forEach(function (k) {
      if (d[k] === undefined || d[k] === null) return;
      [].concat(d[k]).forEach(function (v) { out.push(k + ':' + String(r6(v))); });
    });
    return out.sort();
  }
  function huella(d) {
    if (typeof d === 'string') return claveTexto(d);
    var c = cantidades(d);
    return c.length ? c.join('|') : '';
  }
  var LISTAS = YA_RESUELTOS.concat(DE_LA_HOJA, EN_LA_TAREA);
  var RESUELTOS = LISTAS.filter(function (k) { return k.indexOf('texto:') !== 0; }).map(function (k) { return k.split('|'); });
  var TEXTOS = {};
  LISTAS.forEach(function (k) { if (k.indexOf('texto:') === 0) TEXTOS[k] = true; });
  // ¿Están todas las cantidades de «lista» en la entrada (contando las repetidas)?
  function dentro(lista, entrada) {
    var resto = entrada.slice();
    return lista.every(function (c) { var i = resto.indexOf(c); if (i < 0) return false; resto.splice(i, 1); return true; });
  }
  // p = { en, dados: { papel: valor }, pide: { papel: valor } }.
  function repiteCon(dados, pide) {
    var todas = cantidades(dados).concat(cantidades(pide)).sort();
    var datos = cantidades(dados).filter(function (c) { return !/^h[io]:/.test(c); });
    return RESUELTOS.some(function (e) {
      if (todas.length >= 2 && dentro(todas, e)) return true;
      return datos.filter(function (c) { return e.indexOf(c) >= 0; }).length >= 2;
    });
  }
  function repite(p) {
    if (TEXTOS[claveTexto(p.en)]) return true;
    var dados = p.dados || {}, pide = p.pide || {};
    if (repiteCon(dados, pide)) return true;
    // El radio, como su f.
    if (dados.R !== undefined) {
      var otro = Object.assign({}, dados);
      delete otro.R;
      otro.f = dados.R / 2;
      if (repiteCon(otro, pide)) return true;
    }
    return false;
  }

  /* ---------- Armado ----------
     q = { en, ok, falsas: [{ h, err }] (las que no salen limpias van como null), pasos, datos, dados, pide }.
     Hacen falta tres falsas distintas entre sí y de la correcta: si no, se buscan otros datos. En el nivel 2,
     el del reto, la pregunta cabe en 120 caracteres, cada opción en 45 y el «porque» en 170. */
  function limpia(lista) { return lista.filter(function (f) { return f && f.h !== undefined; }); }
  function suficientes(q) {
    var vistas = {}, n = 0;
    vistas[F.juntar(q.ok)] = true;
    limpia(q.falsas).forEach(function (f) {
      var h = F.juntar(f.h);
      if (!vistas[h]) { vistas[h] = true; n++; }
    });
    return n >= 3;
  }
  function cabeEnReto(q) {
    if (plano(q.en).trim().length > 120) return false;
    if (plano(q.ok).trim().length > 45) return false;
    if (limpia(q.falsas).some(function (f) { return plano(f.h).trim().length > 45; })) return false;
    return plano((q.pasos || []).join(' ')).trim().length <= 170;
  }
  // «f = −30 cm» no se parte de renglón: el signo igual va pegado a la letra y al número.
  function pega(html) { return String(html).replace(/ = /g, NB + '=' + NB); }
  function arma(q, tema, ask) {
    var falsas = limpia(q.falsas).map(function (f) { return { h: pega(f.h), err: f.err }; });
    return F.armar(pega(q.en), pega(q.ok), falsas, {
      ask: ask || 'Resuelve', tema: tema, pasos: q.pasos, texto: true,
      datos: Object.assign({}, q.datos, { dados: q.dados, pide: q.pide })
    });
  }
  function intenta(fns, tema, nivel) {
    var p = null, respaldo = null;
    for (var i = 0; i < 2000; i++) {
      var q = azar(fns)();
      if (!q || !suficientes(q)) continue;
      if (nivel === 2 && !cabeEnReto(q)) continue;
      if (!repite(q)) { p = q; break; }
      respaldo = respaldo || q;
    }
    q = p || respaldo;
    return arma(q, tema, q.ask);
  }
  function nivelValido(n) { return n === 2 || n === 3 ? n : 1; }
  // Una pregunta de opciones de texto: la correcta y sus falsas, cada una con su explicación.
  function deTexto(en, ok, falsas, pasos, datos, dados) {
    return {
      en: en, ok: ok, falsas: falsas.map(function (f) { return f ? { h: f[0], err: f[1] } : null; }), pasos: pasos,
      datos: datos || { tipo: 'texto' }, dados: dados || {}, pide: {}, ask: 'Elige la correcta'
    };
  }

  /* ==================================================================
     Las cuentas, iguales para espejos y lentes
     ================================================================== */
  // d_i con f y d_o. «conR»: el planteo da el radio (espejos cóncavos), y f = R/2 es el primer paso.
  function pideDi(t, conR) {
    var p = t.p, f = p.f, o = p.o, i = p.i, R = 2 * f, tipo = t.ap.tipo;
    var dato = conR ? 'R = ' + cm(R) : cm(f);
    var en = t.planteo(conR ? null : cm(f), cm(o));
    if (conR) en = en.replace('de f = null', 'con R = ' + cm(R)).replace('con f = null', 'con R = ' + cm(R)).replace('f = null', 'R = ' + cm(R));
    en += ' ¿Cuánto vale ' + DI + '?';
    var c = combina(f, -1, o);
    var pasos = [];
    if (conR) pasos.push('f = ' + fr('R', '2') + ' = ' + fr(fmt(R), '2') + ' = ' + cm(f) + '.');
    pasos.push(fr(1, DI) + ' = ' + c.cadena + '. Se voltea: ' + b(DI + ' = ' + cm(i)) + '.');
    var falsas = [
      { h: cm(-i), err: i > 0 ? 'Restaste al revés: ' + fr(1, DI) + ' = ' + fr(1, 'f') + ' − ' + fr(1, DO) + '.'
        : f > 0 ? 'Restaste al revés. Y si sale negativa no es error: la imagen es virtual.'
        : 'Con f negativa, ' + DI + ' sale negativa: la imagen es virtual.' },
      azar([{ h: cm(f - o), err: 'Las distancias no se restan: se restan sus fracciones, y al final se voltea.' },
        { h: cm(o - f), err: 'Las distancias no se restan: se restan sus fracciones, y al final se voltea.' }]),
      si(f * o / (f + o), { h: cm(f * o / (f + o)), err: 'Al despejar, ' + fr(1, DO) + ' pasa restando: ' + fr(1, DI) + ' = ' + fr(1, 'f') + ' − ' + fr(1, DO) + '.' }),
      si(f + o, { h: cm(f + o), err: 'Las distancias no se suman: se restan las fracciones ' + fr(1, 'f') + ' − ' + fr(1, DO) + '.' })
    ];
    if (conR && o !== R) falsas.push(si(R * o / (o - R), { h: cm(R * o / (o - R)), err: 'Usaste R como si fuera f: el foco está a la mitad, f = ' + cm(f) + '.' }));
    if (f < 0 && o !== -f) falsas.push(si(-f * o / (o + f), { h: cm(-f * o / (o + f)), err: 'En un ' + nombre(tipo) + ', f es negativa: f = ' + cm(f) + '.' }));
    var dados = conR ? { R: R, o: o } : { f: f, o: o };
    return { en: en, ok: cm(i), falsas: falsas, pasos: pasos, datos: { tipo: 'di', f: f, o: o, R: conR ? R : null }, dados: dados, pide: { i: i } };
  }
  // M con d_o y d_i.
  function pideM(t) {
    var p = t.p, o = p.o, i = p.i, m = p.M, tipo = t.ap.tipo;
    var cosa = ES_ESPEJO[tipo] ? 'Un ' + nombre(tipo) : 'Una ' + nombre(tipo);
    var en = cosa + ' forma una imagen con ' + DO + ' = ' + cm(o) + ' y ' + DI + ' = ' + cm(i) + '. ¿Cuánto vale el aumento M?';
    var falsas = [
      si(-m, { h: fmt(-m), err: m < 0 ? 'Falta el signo menos: M = −' + fr(DI, DO) + '. Aquí sale negativo: de cabeza.'
        : DI + ' es negativa: M = −' + fr('(' + fmt(i) + ')', fmt(o)) + ' sale positivo.' }),
      si(o / i * -1, { h: fmt(-o / i), err: 'Volteaste la fracción: M = −' + fr(DI, DO) + ', la imagen entre el objeto.' }),
      si(o / i, { h: fmt(o / i), err: 'Volteaste la fracción y perdiste el signo: M = −' + fr(DI, DO) + '.' }),
      si(i - o, { h: fmt(i - o), err: 'El aumento se divide: M = −' + fr(DI, DO) + '.' })
    ];
    var pasos = ['M = −' + fr(DI, DO) + ' = −' + fr(i < 0 ? '(' + fmt(i) + ')' : fmt(i), fmt(o)) + ' = ' + b(fmt(m)) + '.'];
    return { en: en, ok: fmt(m), falsas: falsas, pasos: pasos, datos: { tipo: 'M', o: o, i: i }, dados: { o: o, i: i }, pide: { M: m } };
  }
  // M con f y d_o: primero d_i y luego M.
  function pideMconF(t) {
    var p = t.p, f = p.f, o = p.o, i = p.i, m = p.M;
    var en = t.planteo(cm(f), cm(o)) + ' ¿Cuánto vale el aumento M?';
    var c = combina(f, -1, o);
    var mal = f - o;    // la d_i de restar las distancias
    var falsas = [
      si(-m, { h: fmt(-m), err: m < 0 ? 'Falta el signo menos: M = −' + fr(DI, DO) + '.' : DI + ' es negativa, así que M sale positivo.' }),
      si(-o / i, { h: fmt(-o / i), err: 'Volteaste la fracción: M = −' + fr(DI, DO) + '.' }),
      mal !== 0 ? si(-mal / o, { h: fmt(-mal / o), err: 'Esa ' + DI + ' sale de restar las distancias; se restan las fracciones.' }) : null,
      si(o / i, { h: fmt(o / i), err: 'Volteaste la fracción y perdiste el signo: M = −' + fr(DI, DO) + '.' })
    ];
    var pasos = [fr(1, DI) + ' = ' + c.cadena + ', así que ' + DI + ' = ' + cm(i) + '.',
      'M = −' + fr(i < 0 ? '(' + fmt(i) + ')' : fmt(i), fmt(o)) + ' = ' + b(fmt(m)) + '.'];
    return { en: en, ok: fmt(m), falsas: falsas, pasos: pasos, datos: { tipo: 'MconF', f: f, o: o }, dados: { f: f, o: o }, pide: { M: m } };
  }
  // Las dos distancias que se combinan en fracciones: una múltiplo de la otra o con un común denominador ≤ 120.
  function amable(a, c) {
    a = Math.abs(a); c = Math.abs(c);
    return Math.max(a, c) % Math.min(a, c) === 0 || lcm(a, c) <= 120;
  }
  // d_o con f y d_i.
  function pideDo(t, como) {
    var p = t.p, f = p.f, o = p.o, i = p.i, tipo = t.ap.tipo;
    if (!amable(f, i)) return null;
    var cosa = ES_ESPEJO[tipo] ? 'Un ' + nombre(tipo) : 'Una ' + nombre(tipo);
    var donde = i > 0 ? (ES_ESPEJO[tipo] ? 'una imagen real a ' + cm(i) + ' del espejo' : 'una imagen real a ' + cm(i) + ' de la lente')
      : (ES_ESPEJO[tipo] ? 'una imagen virtual, ' + cm(-i) + ' detrás del espejo' : 'una imagen virtual a ' + cm(-i) + ', del lado del objeto');
    var en = como ? como(f, i) : cosa + ' de f = ' + cm(f) + ' forma ' + donde + '. ¿A qué distancia está el objeto?';
    var c = combina(f, -1, i);
    var falsas = [
      si(f * i / (f + i), { h: cm(f * i / (f + i)), err: 'Al despejar, ' + fr(1, DI) + ' pasa restando: ' + fr(1, DO) + ' = ' + fr(1, 'f') + ' − ' + fr(1, DI) + '.' }),
      azar([si(i - f, { h: cm(i - f), err: 'Las distancias no se restan: se restan sus fracciones.' }),
        si(f - i, { h: cm(f - i), err: 'Las distancias no se restan: se restan sus fracciones.' })]),
      { h: cm(-o), err: DO + ' siempre es positiva: restaste al revés.' },
      { h: cm(Math.abs(i)), err: 'Ésa es la distancia de la imagen; te piden la del objeto.' }
    ];
    var pasos = ['Con ' + DI + ' = ' + cm(i) + (i < 0 ? ' (virtual)' : '') + ': ' + fr(1, DO) + ' = ' + c.cadena + '. Se voltea: ' + b(DO + ' = ' + cm(o)) + '.'];
    return { en: en, ok: cm(o), falsas: falsas, pasos: pasos, datos: { tipo: 'do', f: f, i: i }, dados: { f: f, i: i }, pide: { o: o } };
  }
  // f con d_o y d_i.
  function pideF(t) {
    var p = t.p, f = p.f, o = p.o, i = p.i, tipo = t.ap.tipo, espejo = ES_ESPEJO[tipo];
    if (!amable(o, i)) return null;
    var cosa = espejo ? 'Un espejo' : 'Una lente';
    var imagen = i > 0 ? 'una imagen real a ' + cm(i) : (espejo ? 'una imagen virtual, ' + cm(-i) + ' detrás' : 'una imagen virtual a ' + cm(-i) + ', del mismo lado');
    var en = cosa + ' forma de un objeto a ' + cm(o) + ' ' + imagen + '. ¿Cuánto vale f?';
    var c = combina(o, 1, i);
    var falsas = [
      { h: cm(o + i), err: 'Las distancias no se suman: se suman sus fracciones, y al final se voltea.' },
      espejo ? { h: cm(2 * f), err: 'Ése sería R, el doble de f.' } : { h: cm(-f), err: 'Revisa los signos: ' + fr(1, 'f') + ' = ' + fr(1, DO) + ' + ' + fr(1, DI) + '.' },
      o !== i ? si(o * i / (o - i), { h: cm(o * i / (o - i)), err: i < 0 ? 'La imagen virtual lleva ' + DI + ' negativa: ' + DI + ' = ' + cm(i) + '.' : 'Se suman las fracciones: ' + fr(1, 'f') + ' = ' + fr(1, DO) + ' + ' + fr(1, DI) + '.' }) : null,
      si(f / 2, { h: cm(f / 2), err: 'Revisa la cuenta: ' + fr(1, 'f') + ' = ' + c.cadena + '.' })
    ];
    var pasos = [fr(1, 'f') + ' = ' + fr(1, DO) + ' + ' + fr(1, DI) + ' = ' + c.cadena + '. Se voltea: ' + b('f = ' + cm(f)) + '.'];
    return { en: en, ok: cm(f), falsas: falsas, pasos: pasos, datos: { tipo: 'f', o: o, i: i }, dados: { o: o, i: i }, pide: { f: f } };
  }
  // La altura de la imagen: h_i = M × h_o.
  var ALTURAS = [1, 2, 3, 4, 5, 6, 8, 10, 12];
  function pideHi(t) {
    var p = t.p, f = p.f, o = p.o, i = p.i, m = p.M, ho = azar(ALTURAS), hi = r6(m * ho);
    var plan = t.planteo(cm(f), cm(o));
    // Lo que mide es lo que dice el planteo: la vela, el juguete, la diapositiva o el objeto.
    var cosa = /vela/.test(plan) ? 'la vela' : /juguete/.test(plan) ? 'el juguete' : /diapositiva/.test(plan) ? 'la diapositiva' : 'el objeto';
    var en = plan + ' ' + cap(cosa) + ' mide ' + cm(ho) + '. ¿Cuánto mide su imagen, ' + HI + '?';
    var falsas = [
      si(-hi, { h: cm(-hi), err: m < 0 ? 'M es negativo: la imagen está de cabeza y ' + HI + ' lleva signo menos.' : 'M es positivo: la imagen está derecha.' }),
      si(ho / m, { h: cm(ho / m), err: 'Se multiplica: ' + HI + ' = M × ' + HO + '.' }),
      si(-ho * o / i, { h: cm(-ho * o / i), err: 'Volteaste el aumento: M = −' + fr(DI, DO) + '.' }),
      si(ho, { h: cm(ho), err: 'Eso sería M = 1; aquí M = ' + fmt(m) + '.' })
    ];
    var c = combina(f, -1, o);
    var pasos = [fr(1, DI) + ' = ' + c.cadena + ': ' + DI + ' = ' + cm(i) + '.',
      'M = −' + fr(i < 0 ? '(' + fmt(i) + ')' : fmt(i), fmt(o)) + ' = ' + fmt(m) + ', y ' + HI + ' = ' + fmt(m) + ' × ' + fmt(ho) + ' = ' + b(cm(hi)) + '.'];
    return { en: en, ok: cm(hi), falsas: falsas, pasos: pasos, datos: { tipo: 'hi', f: f, o: o, ho: ho }, dados: { f: f, o: o, ho: ho }, pide: { hi: hi } };
  }
  // Dónde va el objeto para ver su imagen derecha y m veces más grande (un espejo de maquillaje, una lupa):
  // d_i = −m·d_o, así que 1/f = 1/d_o − 1/(m·d_o) = (m − 1)/(m·d_o) y d_o = f(m − 1)/m.
  function pideDoConM(lista, quien) {
    var opciones = [];
    lista.forEach(function (f) {
      [1.5, 2, 3, 4, 5, 6].forEach(function (m) {
        var o = f * (m - 1) / m;
        if (Math.abs(o - Math.round(o)) < 1e-9 && o >= 2) opciones.push({ f: f, m: m, o: Math.round(o) });
      });
    });
    return function () {
      var c = azar(opciones), f = c.f, m = c.m, o = c.o, i = -m * o;
      var veces = { 1.5: 'una vez y media', 2: 'del doble', 3: 'del triple', 4: 'cuatro veces más grande', 5: 'cinco veces más grande', 6: 'seis veces más grande' }[m];
      var en = quien(cm(f), veces);
      var falsas = [
        si(f * (m + 1) / m, { h: cm(f * (m + 1) / m), err: 'Así la imagen sale real y de cabeza. Para verla derecha, ' + DI + ' = −' + fmt(m) + ' × ' + DO + ', negativa.' }),
        si(f / m, { h: cm(f / m), err: 'Revisa el despeje: con ' + DI + ' = −' + fmt(m) + DO + ', ' + fr(1, 'f') + ' = ' + fr(fmt(m - 1), fmt(m) + DO) + '.' }),
        si(f * m, { h: cm(f * m), err: 'Más allá del foco la imagen sale real y de cabeza: la cara va dentro del foco.' }),
        si(f * (m - 1), { h: cm(f * (m - 1)), err: 'Falta dividir entre M: ' + DO + ' = ' + fr('f(M − 1)', 'M') + '.' })
      ];
      var pasos = ['Derecha y ' + fmt(m) + ' veces: M = ' + fmt(m) + ', así que ' + DI + ' = −' + fmt(m) + DO + ' y ' + fr(1, 'f') + ' = ' + fr(1, DO) + ' − ' + fr(1, fmt(m) + DO) + ' = ' + fr(fmt(m - 1), fmt(m) + DO) + '.',
        DO + ' = ' + fr(fmt(f) + ' × ' + fmt(m - 1), fmt(m)) + ' = ' + b(cm(o)) + '.'];
      return { en: en, ok: cm(o), falsas: falsas, pasos: pasos, datos: { tipo: 'doM', f: f, m: m }, dados: { f: f, M: m }, pide: { o: o, i: i } };
    };
  }

  /* ==================================================================
     el-espejos · f = R/2 y la ecuación en espejos
     ================================================================== */
  // f = R/2 (o R = 2f), con aparatos de verdad: radios en cm.
  var RADIOS = [
    { tipo: 'cc', r: [4, 5, 6, 8, 10, 12], q: function (R) { return 'El reflector de un faro de coche es un espejo cóncavo con R = ' + R + '.'; }, f: function (f) { return 'El reflector de un faro de coche es un espejo cóncavo con f = ' + f + '.'; } },
    { tipo: 'cc', r: [3, 4, 5, 6], q: function (R) { return 'El espejito de una linterna es cóncavo, con R = ' + R + '.'; }, f: function (f) { return 'El espejito de una linterna es cóncavo, con f = ' + f + '.'; } },
    { tipo: 'cc', r: [160, 180, 200, 240, 280, 300, 320, 360, 400], q: function (R) { return 'El espejo de un telescopio de aficionado es cóncavo, con R = ' + R + '.'; }, f: function (f) { return 'El espejo de un telescopio de aficionado es cóncavo, con f = ' + f + '.'; } },
    { tipo: 'cc', r: [80, 100, 120, 140, 160, 200], q: function (R) { return 'Un horno solar junta la luz con un espejo cóncavo de R = ' + R + '.'; }, f: function (f) { return 'Un horno solar junta la luz con un espejo cóncavo de f = ' + f + '.'; } },
    { tipo: 'cc', r: [30, 36, 40, 48, 50, 60, 70, 80], q: function (R) { return 'Un espejo de maquillaje es cóncavo, con R = ' + R + '.'; }, f: function (f) { return 'Un espejo de maquillaje es cóncavo, con f = ' + f + '.'; } },
    { tipo: 'cv', r: [60, 80, 100, 120, 160, 200], q: function (R) { return 'El espejo de seguridad de una tienda es convexo, con un radio de ' + R + '.'; } },
    { tipo: 'cv', r: [120, 140, 160, 180, 200], q: function (R) { return 'El retrovisor del copiloto es convexo, con un radio de ' + R + '.'; } },
    { tipo: 'cv', r: [3, 4, 5, 6], q: function (R) { return 'Una esfera de Navidad es un espejo convexo con un radio de ' + R + '.'; } }
  ];
  function eRadio() {
    var o = azar(RADIOS), R = azar(o.r), concavo = o.tipo === 'cc';
    var f = concavo ? R / 2 : -R / 2;
    if (concavo && o.f && Math.random() < 0.35 && limpio(R / 4)) {
      // Al revés: R con f.
      var fq = R / 2;
      return {
        en: o.f(cm(fq)) + ' ¿Cuánto vale su radio de curvatura?', ok: cm(R),
        falsas: [
          { h: cm(fq / 2), err: 'Al revés: f es la mitad de R, así que R = 2f.' },
          { h: cm(fq), err: 'R no es f: el radio es el doble, R = 2f.' },
          { h: cm(-R), err: 'El radio se da como distancia, sin signo: R = 2f.' },
          si(4 * fq, { h: cm(4 * fq), err: 'R = 2f: el doble, no el cuádruple.' })
        ],
        pasos: ['f = ' + fr('R', '2') + ', así que R = 2f = 2 × ' + fmt(fq) + ' = ' + b(cm(R)) + '.'],
        datos: { tipo: 'R', f: fq }, dados: { f: fq }, pide: { R: R }
      };
    }
    var falsas = concavo ? [
      { h: cm(R), err: 'El foco está a la mitad del radio: f = R/2.' },
      { h: cm(2 * R), err: 'Se divide entre 2, no se multiplica: f = R/2.' },
      { h: cm(-f), err: 'En un cóncavo el foco está enfrente: f es positiva.' },
      si(R / 4, { h: cm(R / 4), err: 'f = R/2: la mitad, no la cuarta parte.' })
    ] : [
      { h: cm(-f), err: 'En un convexo el foco está detrás: f es negativa.' },
      { h: cm(-R), err: 'El foco está a la mitad del radio: f = −R/2.' },
      { h: cm(-2 * R), err: 'Se divide entre 2, no se multiplica.' },
      { h: cm(R), err: 'f es la mitad del radio, y en un convexo, negativa.' }
    ];
    return {
      en: o.q(cm(R)) + ' ¿Cuánto vale f?', ok: cm(f), falsas: falsas,
      pasos: [(concavo ? 'f = ' + fr('R', '2') + ' = ' + fr(fmt(R), '2') + ' = ' + b(cm(f)) + ', positiva: es cóncavo.'
        : 'El foco está a ' + fr('R', '2') + ' = ' + fr(fmt(R), '2') + ' = ' + cm(R / 2) + ', detrás del espejo: ' + b('f = ' + cm(f)) + '.')],
      datos: { tipo: 'fR', R: R, cc: concavo }, dados: { R: R }, pide: { f: f }
    };
  }
  function eDiReal() { return pideDi(toma(CC_REAL)); }
  function eMReal() { return pideM(toma(CC_REAL.slice(0, 1))); }
  function eDiVirtual() { return pideDi(toma(CC_VIRT)); }
  function eDiConvexo() { return pideDi(toma(CV)); }
  function eDiConR() { return pideDi(toma(CC_REAL.slice(0, 1).concat(CC_VIRT.slice(0, 1))), true); }
  function eMVirtual() { return pideM(toma(Math.random() < 0.5 ? CC_VIRT : CV)); }
  function eDoEspejo() { return pideDo(toma(Math.random() < 0.6 ? CC_REAL.slice(0, 1) : CC_VIRT.slice(1))); }
  function eFEspejo() { return pideF(toma(Math.random() < 0.7 ? CC_REAL.slice(0, 1) : CC_VIRT.slice(1))); }
  function eHiEspejo() { return pideHi(toma(CC_REAL.slice(0, 1).concat(CC_VIRT.slice(1)))); }
  var eCara = pideDoConM([15, 16, 18, 20, 24, 25, 30, 36, 40], function (f, veces) {
    return azar(['¿A qué distancia de un espejo de maquillaje de f = ' + f + ' pones la cara para verla ' + veces + '?',
      'Un espejo para rasurarse tiene f = ' + f + '. ¿A qué distancia pones la cara para verla derecha y ' + veces + '?']);
  });
  function genEspejos(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([eRadio, eRadio, eDiReal, eDiReal, eDiReal, eMReal], 'Espejos', 1);
    if (nivel === 2) return intenta([eDiVirtual, eDiVirtual, eDiConvexo, eDiConvexo, eDiConR, eMVirtual], 'Espejos', 2);
    return intenta([eDoEspejo, eFEspejo, eHiEspejo, eCara, eDiConvexo], 'Espejos', 3);
  }

  /* ==================================================================
     el-lentes · la ecuación en lentes
     ================================================================== */
  function lDiReal() { return pideDi(toma(CONV_REAL)); }
  function lMReal() { return pideM(toma(CONV_REAL.slice(0, 1))); }
  function lDiLupa() { return pideDi(toma(CONV_VIRT)); }
  function lDiDiv() { return pideDi(toma(DIV)); }
  function lMconF() { return pideMconF(toma(azar([CONV_REAL, CONV_VIRT, DIV]))); }
  // Dónde va la diapositiva de un proyector para que la imagen caiga en la pantalla.
  function lDoProyector() {
    var t = toma(CONV_REAL.slice(2));
    return pideDo(t, function (f, i) {
      return 'Un proyector con una lente de f = ' + cm(f) + ' forma la imagen en una pantalla a ' + cm(i) + '. ¿A qué distancia de la lente va la diapositiva?';
    });
  }
  function lDoLente() { return pideDo(toma(Math.random() < 0.6 ? CONV_REAL.slice(0, 1) : CONV_VIRT.slice(1).concat(DIV.slice(1)))); }
  function lFLente() { return pideF(toma(Math.random() < 0.7 ? CONV_REAL.slice(0, 1) : CONV_VIRT.slice(1))); }
  function lHiProyector() { return pideHi(toma(CONV_REAL.slice(2))); }
  function lHiLente() { return pideHi(toma(CONV_REAL.slice(0, 1).concat(DIV.slice(1)))); }
  var lLupaM = pideDoConM([5, 6, 8, 10, 12, 15, 16, 18, 20, 24, 25, 30], function (f, veces) {
    return azar(['¿A qué distancia de una hormiga pones una lupa de f = ' + f + ' para verla ' + veces + '?',
      'Una lupa tiene f = ' + f + '. ¿A qué distancia de la página la pones para ver las letras ' + veces + '?']);
  });
  function genLentes(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([lDiReal, lDiReal, lDiReal, lMReal], 'Lentes', 1);
    if (nivel === 2) return intenta([lDiLupa, lDiLupa, lDiDiv, lDiDiv, lMconF], 'Lentes', 2);
    return intenta([lDoProyector, lDoLente, lFLente, lHiProyector, lHiLente, lLupaM], 'Lentes', 3);
  }

  /* ==================================================================
     el-imagen · cómo es la imagen
     ================================================================== */
  var CAT = {
    lejos: 'Real, de cabeza y más chica',
    dos: 'Real, de cabeza y del mismo tamaño',
    entre: 'Real, de cabeza y más grande',
    foco: 'No se forma: los rayos salen paralelos',
    dentro: 'Virtual, derecha y más grande',
    chica: 'Virtual, derecha y más chica',
    igual: 'Virtual, derecha y del mismo tamaño'
  };
  // Dónde está el objeto en un cóncavo o una convergente: más allá de 2f, en 2f, entre 2f y f, en f o dentro.
  function zona(f, o) { return f < 0 ? 'chica' : o > 2 * f ? 'lejos' : o === 2 * f ? 'dos' : o > f ? 'entre' : o === f ? 'foco' : 'dentro'; }
  // Por qué una categoría no es la que toca, con los números del ejercicio.
  function porQueNo(cat, f, o, quien) {
    var f2 = cm(2 * f), ff = cm(f);
    if (f < 0) return {
      lejos: 'Un ' + quien + ' nunca da imágenes reales: siempre virtual, derecha y más chica.',
      dos: 'Un ' + quien + ' nunca da imágenes reales.', entre: 'Un ' + quien + ' nunca da imágenes reales.',
      foco: 'Un ' + quien + ' siempre forma imagen: virtual, derecha y más chica.',
      dentro: 'Un ' + quien + ' da imágenes virtuales, pero siempre más chicas.',
      igual: 'Del mismo tamaño sólo la da un espejo plano.'
    }[cat];
    return {
      lejos: 'Más chica y de cabeza sale con el objeto más allá de 2f = ' + f2 + '.',
      dos: 'Del mismo tamaño sale sólo con el objeto justo en 2f = ' + f2 + '.',
      entre: 'Más grande y de cabeza sale con el objeto entre 2f = ' + f2 + ' y f = ' + ff + '.',
      foco: 'No hay imagen sólo con el objeto justo en el foco, a ' + ff + '.',
      dentro: 'Virtual y más grande sale con el objeto a menos de f = ' + ff + '.',
      chica: 'Virtual y más chica la dan los convexos y las divergentes, no un ' + quien + '.',
      igual: 'Del mismo tamaño y derecha sólo la da un espejo plano.'
    }[cat];
  }
  function relacion(f, o) {
    var d = cm(o), f2 = cm(2 * f), ff = cm(f);
    return {
      lejos: 'El objeto, a ' + d + ', está más allá de 2f = ' + f2 + '.',
      dos: 'El objeto está justo en 2f = ' + f2 + '.',
      entre: 'El objeto, a ' + d + ', está entre f = ' + ff + ' y 2f = ' + f2 + '.',
      foco: 'El objeto está justo en el foco, a ' + ff + '.',
      dentro: 'El objeto, a ' + d + ', está dentro del foco: f = ' + ff + '.'
    }[zona(f, o)];
  }
  var ORDEN = ['lejos', 'dos', 'entre', 'foco', 'dentro', 'chica'];
  // Cómo es la imagen, por dónde está el objeto. «conR»: un espejo cóncavo con su radio.
  function iZona(conR) {
    var conv = Math.random() < 0.5, f = azar([5, 6, 8, 10, 12, 15, 16, 18, 20, 24, 25, 30, 40, 50]);
    var cual = azar(['lejos', 'lejos', 'dos', 'entre', 'entre', 'foco', 'dentro', 'dentro']), o;
    if (cual === 'lejos') o = 2 * f + azar([1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100]);
    else if (cual === 'dos') o = 2 * f;
    else if (cual === 'entre') { var lo = f + 1, hi = 2 * f - 1; if (hi < lo) return null; o = lo + Math.floor(Math.random() * (hi - lo + 1)); }
    else if (cual === 'foco') o = f;
    else { var lo2 = Math.max(2, Math.ceil(f / 4)); if (f - 1 < lo2) return null; o = lo2 + Math.floor(Math.random() * (f - lo2)); }
    if (o > 300) return null;
    if (conR) conv = false;
    var quien = conv ? 'lente convergente' : 'espejo cóncavo';
    var dato = conR ? 'R = ' + cm(2 * f) : 'f = ' + cm(f);
    var en = azar([
      (conv ? 'Una lente convergente' : 'Un espejo cóncavo') + ' tiene ' + dato + '. Pones una vela a ' + cm(o) + '. ¿Cómo es su imagen?',
      'Un objeto está a ' + cm(o) + ' de ' + (conv ? 'una lente convergente' : 'un espejo cóncavo') + ' con ' + dato + '. ¿Cómo es su imagen?'
    ]);
    var z = zona(f, o);
    var otras = ORDEN.filter(function (k) { return k !== z; });
    var falsas = otras.map(function (k) { return [CAT[k], porQueNo(k, f, o, quien)]; });
    // Las falsas más cercanas primero (las vecinas de la tabla); armar elige tres al azar de las que se ofrezcan.
    falsas = falsas.filter(function (x, k) { return Math.abs(ORDEN.indexOf(otras[k]) - ORDEN.indexOf(z)) <= 2 || Math.random() < 0.4; });
    var pasos = [(conR ? 'f = ' + fr('R', '2') + ' = ' + fr(fmt(2 * f), '2') + ' = ' + cm(f) + '. ' : '') + relacion(f, o) + ' ' + b(CAT[z]) + '.'];
    var dados = conR ? { R: 2 * f, o: o } : { f: f, o: o };
    return deTexto(en, CAT[z], falsas, pasos, { tipo: 'zona', f: f, o: o, R: conR ? 2 * f : null }, dados);
  }
  // Qué espejo o lente usa cada aparato.
  var APARATOS = [
    ['¿Qué espejo usan en las esquinas de las tiendas para ver todo el pasillo?', 'cv'],
    ['¿Qué espejo te deja ver tu cara más grande para maquillarte?', 'cc'],
    ['¿Qué espejo lleva el retrovisor del copiloto, el que dice que los objetos están más cerca de lo que parecen?', 'cv'],
    ['¿Qué espejo lleva el faro de un coche detrás de la lámpara?', 'cc'],
    ['¿Qué espejo usa un horno solar para juntar la luz del Sol?', 'cc'],
    ['¿Qué espejo junta en un punto los rayos que le llegan paralelos a su eje?', 'cc'],
    ['¿Qué espejo separa los rayos que le llegan paralelos a su eje?', 'cv'],
    ['Por dentro, una cuchara es un espejo. ¿De qué clase?', 'cc'],
    ['Por el dorso, una cuchara es un espejo. ¿De qué clase?', 'cv'],
    ['¿Qué espejo usan los telescopios para juntar la luz de las estrellas?', 'cc'],
    ['¿Qué lente es una lupa?', 'conv'],
    ['¿Qué lentes corrigen la miopía?', 'div'],
    ['¿Qué lentes corrigen la hipermetropía?', 'conv'],
    ['¿Qué lente forma la imagen en una cámara?', 'conv'],
    ['¿Qué lente usa un proyector para formar la imagen en la pantalla?', 'conv'],
    ['Una lente es más gruesa en el centro que en la orilla. ¿Cómo es?', 'conv'],
    ['Una lente es más delgada en el centro que en la orilla. ¿Cómo es?', 'div'],
    ['¿Qué lente separa los rayos que le llegan paralelos a su eje?', 'div'],
    ['¿Qué lente junta en el foco los rayos que le llegan paralelos?', 'conv'],
    ['El ojo forma una imagen real en la retina. ¿Qué clase de lente es?', 'conv']
  ];
  var DICE = {
    cc: 'Cóncavo', cv: 'Convexo', conv: 'Convergente', div: 'Divergente'
  };
  var PORQUE = {
    cc: 'El cóncavo junta la luz en su foco y, de cerca, agranda.',
    cv: 'El convexo separa la luz: deja ver más espacio, con todo más chico.',
    conv: 'La convergente, más gruesa en el centro, junta la luz en su foco.',
    div: 'La divergente, más delgada en el centro, separa la luz.'
  };
  function iAparato() {
    var a = azar(APARATOS), ok = a[1], espejo = ES_ESPEJO[ok];
    var otra = espejo ? (ok === 'cc' ? 'cv' : 'cc') : (ok === 'conv' ? 'div' : 'conv');
    var falsas = espejo ? [
      [DICE[otra], PORQUE[ok]],
      ['Plano', 'Un espejo plano no junta ni separa la luz: deja todo del mismo tamaño.'],
      ['Cualquiera de los dos', 'No da igual: ' + PORQUE[ok].charAt(0).toLowerCase() + PORQUE[ok].slice(1)]
    ] : [
      [DICE[otra], PORQUE[ok]],
      ['Un vidrio de caras planas', 'Un vidrio de caras planas no junta ni separa la luz.'],
      ['Cualquiera de las dos', 'No da igual: ' + PORQUE[ok].charAt(0).toLowerCase() + PORQUE[ok].slice(1)]
    ];
    return deTexto(a[0], DICE[ok], falsas, [PORQUE[ok] + ' ' + b(DICE[ok]) + '.'], { tipo: 'aparato', ok: ok });
  }
  var PROYECTA = [
    ['¿Qué imagen se puede proyectar en una pantalla?', 'La real', [['La virtual', 'La virtual no está donde se juntan rayos de verdad: no se proyecta.'], ['Las dos', 'Sólo la real: ahí se juntan los rayos de verdad.'], ['Ninguna', 'La real sí: es la que ves en la pantalla del cine.']], 'En la real se juntan los rayos de verdad.'],
    ['La imagen que ves con una lupa, ¿se puede proyectar en la pared?', 'No: es virtual', [['Sí: es real', 'La de una lupa es virtual: los rayos sólo parecen venir de ella.'], ['Sí, si la lupa es grande', 'El tamaño no importa: la imagen virtual no se proyecta.'], ['Sí: está de cabeza', 'La de una lupa está derecha, y es virtual.']], 'La lupa da una imagen virtual: no se proyecta.'],
    ['La imagen que forma un proyector, ¿es real o virtual?', 'Real: se ve en la pantalla', [['Virtual: se ve en la pantalla', 'Si se ve en una pantalla, es real.'], ['Virtual: está derecha', 'La imagen de un proyector es real; por eso la diapositiva va de cabeza.'], ['No se forma imagen', 'Sí se forma, en la pantalla.']], 'La imagen de un proyector se ve en la pantalla: es real.'],
    ['Tu imagen en un espejo plano, ¿es real o virtual?', 'Virtual: está detrás del espejo', [['Real: la estás viendo', 'Verla no basta: está detrás del espejo, adonde no llega la luz.'], ['Real y de cabeza', 'Está derecha y detrás del espejo: es virtual.'], ['No hay imagen', 'Sí hay: la ves detrás del espejo.']], 'Está detrás del espejo, donde no llega la luz: es virtual.'],
    ['¿Cómo queda la imagen real que forma un solo espejo o una sola lente?', 'De cabeza', [['Derecha', 'Derecha queda la virtual; la real queda de cabeza.'], ['Depende del tamaño', 'Siempre de cabeza, sea más grande o más chica.'], ['Acostada', 'Queda de cabeza.']], 'La imagen real de un solo espejo o una sola lente queda de cabeza.'],
    ['En la retina, la imagen que forma el ojo, ¿cómo queda?', 'Real y de cabeza', [['Virtual y derecha', 'El ojo es una lente convergente: forma una imagen real en la retina.'], ['Real y derecha', 'Una imagen real queda de cabeza.'], ['Virtual y de cabeza', 'Una virtual no se forma en una pantalla, y la retina es una pantalla.']], 'El ojo es una lente convergente: en la retina queda real y de cabeza.']
  ];
  function iProyecta() {
    var p = azar(PROYECTA);
    return deTexto(p[0], p[1], p[2], [p[3] + ' ' + b(p[1]) + '.'], { tipo: 'proyecta' });
  }
  // Cómo es, por el signo de M (y su tamaño).
  function comoPorM(m) {
    var tam = Math.abs(m) > 1 + 1e-9 ? 'más grande' : Math.abs(m) < 1 - 1e-9 ? 'más chica' : 'del mismo tamaño';
    return (m < 0 ? 'Real, de cabeza y ' : 'Virtual, derecha y ') + tam;
  }
  function otrosPorM(m) {
    var tam = Math.abs(m) > 1 + 1e-9 ? 'más grande' : Math.abs(m) < 1 - 1e-9 ? 'más chica' : 'del mismo tamaño';
    var otroTam = tam === 'más grande' ? 'más chica' : 'más grande';
    var signo = m < 0 ? 'M negativo: de cabeza, y real.' : 'M positivo: derecha, y virtual.';
    var tamano = 'Sin el signo, M = ' + fmt(Math.abs(m)) + (tam === 'más grande' ? ' es mayor que 1: más grande.' : tam === 'más chica' ? ' es menor que 1: más chica.' : ': del mismo tamaño.');
    return [
      [(m < 0 ? 'Virtual, derecha y ' : 'Real, de cabeza y ') + tam, signo],
      [(m < 0 ? 'Real, de cabeza y ' : 'Virtual, derecha y ') + otroTam, tamano],
      [(m < 0 ? 'Virtual, derecha y ' : 'Real, de cabeza y ') + otroTam, signo + ' ' + tamano]
    ];
  }
  var M_CONV = [-6, -5, -4, -3, -2.5, -2, -1.5, -1, -0.75, -0.5, -0.4, -0.25, -0.2, -0.1, 1.5, 2, 2.5, 3, 4, 5, 6];
  var M_DIV = [0.1, 0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8];
  function iPorM() {
    var div = Math.random() < 0.3, espejo = Math.random() < 0.5;
    var m = azar(div ? M_DIV : M_CONV);
    var quien = espejo ? (div ? 'Un espejo convexo' : 'Un espejo cóncavo') : (div ? 'Una lente divergente' : 'Una lente convergente');
    var en = quien + ' da una imagen con M = ' + fmt(m) + '. ¿Cómo es la imagen?';
    return deTexto(en, comoPorM(m), otrosPorM(m), ['M = ' + fmt(m) + ': ' + (m < 0 ? 'negativo, de cabeza' : 'positivo, derecha') + '; sin el signo, ' + fmt(Math.abs(m)) + '. ' + b(comoPorM(m)) + '.'],
      { tipo: 'porM', M: m }, { M: m });
  }
  // Cómo es, por d_i y d_o (de la tabla de parejas).
  function iPorDi() {
    var t = toma(azar([CC_REAL, CC_VIRT, CV, CONV_REAL, CONV_VIRT, DIV])), p = t.p, tipo = t.ap.tipo;
    var quien = ES_ESPEJO[tipo] ? 'Un ' + nombre(tipo) : 'Una ' + nombre(tipo);
    var en = quien + ' da ' + DI + ' = ' + cm(p.i) + ' con ' + DO + ' = ' + cm(p.o) + '. ¿Cómo es la imagen?';
    var c = comoPorM(p.M);
    return deTexto(en, c, otrosPorM(p.M), [DI + (p.i > 0 ? ' positiva: real' : ' negativa: virtual') + '; M = ' + fmt(p.M) + '. ' + b(c) + '.'],
      { tipo: 'porDi', o: p.o, i: p.i }, { o: p.o, i: p.i });
  }
  // Qué espejo o qué lente es, por su imagen o por M.
  function iCual() {
    var espejo = Math.random() < 0.55, porM = Math.random() < 0.6, m, ok, desc;
    if (espejo) {
      m = azar([-4, -3, -2, -1.5, -0.5, -0.25, 1.5, 2, 3, 4, 0.2, 0.25, 0.4, 0.5, 0.75, 1]);
      ok = m === 1 ? 'Plano' : m < 0 || m > 1 ? 'Cóncavo' : 'Convexo';
    } else {
      m = azar([-4, -3, -2, -1.5, -0.5, -0.25, 1.5, 2, 3, 4, 0.2, 0.25, 0.4, 0.5, 0.75]);
      ok = m < 0 || m > 1 ? 'Convergente' : 'Divergente';
    }
    desc = comoPorM(m).toLowerCase();
    var en = porM ? (espejo ? 'Un espejo da una imagen con M = ' + fmt(m) + '. ¿Qué espejo es?' : 'Una lente da una imagen con M = ' + fmt(m) + '. ¿Qué lente es?')
      : (espejo ? 'Un espejo da una imagen ' + desc + '. ¿Qué espejo es?' : 'Una lente da una imagen ' + desc + '. ¿Qué lente es?');
    var falsas = espejo ? [
      ['Cóncavo', ok === 'Convexo' ? 'Un cóncavo no da imágenes derechas y más chicas.' : 'Un cóncavo no da imágenes del mismo tamaño y derechas.'],
      ['Convexo', 'Un convexo siempre da una imagen virtual, derecha y más chica.'],
      ['Plano', 'Un espejo plano da una imagen virtual, derecha y del mismo tamaño.'],
      ['Cualquiera de los tres', 'Cada espejo da su clase de imagen: ésta es de un ' + ok.toLowerCase() + '.']
    ] : [
      ['Convergente', 'Una convergente no da imágenes derechas y más chicas.'],
      ['Divergente', 'Una divergente siempre da una imagen virtual, derecha y más chica.'],
      ['Cualquiera de las dos', 'Cada lente da su clase de imagen: ésta es de una ' + ok.toLowerCase() + '.'],
      ['Un vidrio de caras planas', 'Un vidrio plano no junta ni separa la luz.']
    ];
    falsas = falsas.filter(function (x) { return x[0] !== ok; });
    var pasos = [(porM ? 'M = ' + fmt(m) + ': ' + desc + '. ' : '') + (ok === 'Plano' ? 'Derecha y del mismo tamaño: espejo ' : ok === 'Convexo' || ok === 'Divergente' ? 'Derecha y más chica: ' : 'Real o más grande: ') + b(ok) + '.'];
    return deTexto(en, ok, falsas, pasos, { tipo: 'cual', M: m, espejo: espejo, porM: porM }, porM ? { M: m } : {});
  }
  // Las trampas: M negativo no es «más chica»; d_i negativa no es error; en el foco no hay imagen.
  function iTrampaM() {
    var m = azar([-6, -5, -4, -3, -2.5, -2, -1.5]), espejo = Math.random() < 0.5;
    var quien = espejo ? 'Un espejo cóncavo' : 'Una lente convergente';
    var veces = { '-6': 'seis veces más grande', '-5': 'cinco veces más grande', '-4': 'cuatro veces más grande', '-3': 'del triple', '-2.5': '2.5 veces más grande', '-2': 'del doble', '-1.5': '1.5 veces más grande' }[String(m)];
    var en = quien + ' da M = ' + fmt(m) + '. Un compañero dice que la imagen es más chica porque M es negativo. ¿Tiene razón?';
    return deTexto(en, 'No: está de cabeza y es ' + veces, [
      ['Sí: M negativo es más chica', 'El signo dice de cabeza o derecha; el tamaño lo dice M sin su signo.'],
      ['No: está derecha y es ' + veces, 'M negativo: la imagen está de cabeza.'],
      ['Sí: es virtual y más chica', 'M negativo es real y de cabeza; sin el signo, ' + fmt(-m) + ' es más grande.']
    ], ['El signo de M dice de cabeza; sin el signo, ' + fmt(-m) + ' es mayor que 1: ' + b('de cabeza y ' + veces) + '.'], { tipo: 'trampaM', M: m }, { M: m });
  }
  function iTrampaDi() {
    var t = toma(azar([CC_VIRT, CV, CONV_VIRT, DIV])), p = t.p, tipo = t.ap.tipo;
    var quien = ES_ESPEJO[tipo] ? 'un ' + nombre(tipo) : 'una ' + nombre(tipo);
    var en = 'Con ' + quien + ' te sale ' + DI + ' = ' + cm(p.i) + '. ¿Qué quiere decir el signo menos?';
    var lado = ES_ESPEJO[tipo] ? 'detrás del espejo' : 'del mismo lado que el objeto';
    return deTexto(en, 'Que la imagen es virtual', [
      ['Que te equivocaste', 'Una ' + DI + ' negativa no es un error: dice que la imagen es virtual.'],
      ['Que la imagen está de cabeza', 'De cabeza lo dice M negativo; ' + DI + ' negativa dice virtual.'],
      ['Que la imagen es más chica', 'El tamaño lo dice M sin su signo, no el signo de ' + DI + '.']
    ], [DI + ' negativa: la imagen está ' + lado + ', ' + b('virtual') + '.'], { tipo: 'trampaDi', i: p.i }, { i: p.i });
  }
  function iTrampaFoco() {
    var f = azar([5, 6, 8, 10, 12, 15, 16, 18, 20, 24, 25, 30, 40]), conv = Math.random() < 0.5;
    var en = 'Pones un objeto a ' + cm(f) + ' de ' + (conv ? 'una lente convergente' : 'un espejo cóncavo') + ' de f = ' + cm(f) + '. ¿Dónde queda su imagen?';
    return deTexto(en, CAT.foco, [
      ['En el foco, a ' + cm(f), 'El objeto es el que está en el foco: sus rayos salen paralelos.'],
      ['Justo en ' + (conv ? 'la lente' : 'el espejo') + ': ' + DI + ' = 0', fr(1, DI) + ' = 0 no da ' + DI + ' = 0: no hay número que cumpla.'],
      ['En 2f, a ' + cm(2 * f), 'En 2f queda con el objeto en 2f; aquí está en f.']
    ], [fr(1, DI) + ' = ' + fr(1, fmt(f)) + ' − ' + fr(1, fmt(f)) + ' = 0: ' + b('no se forma imagen') + '; los rayos salen paralelos.'], { tipo: 'foco', f: f, o: f }, { f: f, o: f });
  }
  // Dónde va el objeto en un aparato.
  function iDonde() {
    var f = azar([3, 4, 5, 6, 8, 10, 12, 15, 16, 18, 20, 24, 25, 30, 40, 50]), k = azar(['proyector', 'lupa', 'linterna', 'igual', 'camara', 'maquillaje']);
    var en, ok, falsas, pasos;
    var menos = 'A menos de ' + cm(f), en_f = 'Justo a ' + cm(f), entre = 'Entre ' + cm(f) + ' y ' + cm(2 * f), mas = 'A más de ' + cm(2 * f), en2f = 'Justo a ' + cm(2 * f);
    var exp = {};
    exp[menos] = 'Dentro del foco la imagen es virtual y derecha: la de una lupa.';
    exp[en_f] = 'En el foco no se forma imagen: los rayos salen paralelos.';
    exp[entre] = 'Entre f y 2f la imagen es real, de cabeza y más grande: la de un proyector.';
    exp[mas] = 'Más allá de 2f la imagen es real, de cabeza y más chica: la de una cámara.';
    exp[en2f] = 'En 2f la imagen es real, de cabeza y del mismo tamaño.';
    if (k === 'proyector') { if (f < 5) return null; en = 'La lente de un proyector tiene f = ' + cm(f) + '. ¿Dónde va la diapositiva para ver en la pantalla una imagen grande?'; ok = entre; }
    else if (k === 'lupa') { if (f < 5 || f > 30) return null; en = 'Una lupa tiene f = ' + cm(f) + '. ¿A qué distancia va lo que quieres ver más grande?'; ok = menos; }
    else if (k === 'linterna') { if (f > 6) return null; en = 'El espejo cóncavo de una linterna tiene f = ' + cm(f) + '. ¿Dónde va la lámpara para que la luz salga en un haz paralelo?'; ok = en_f; }
    else if (k === 'igual') { en = 'Una lente convergente tiene f = ' + cm(f) + '. ¿Dónde pones un objeto para que su imagen sea real y del mismo tamaño?'; ok = en2f; }
    else if (k === 'camara') { if (f > 10) return null; en = 'La lente de una cámara tiene f = ' + cm(f) + '. Para que la foto quede más chica que la flor, ¿dónde va la flor?'; ok = mas; }
    else { if (f < 15 || f > 40) return null; en = 'Un espejo de maquillaje tiene f = ' + cm(f) + '. ¿A qué distancia pones la cara para verla derecha y más grande?'; ok = menos; }
    falsas = [menos, en_f, entre, mas, en2f].filter(function (x) { return x !== ok; }).map(function (x) { return [x, exp[x]]; });
    pasos = [exp[ok] + ' ' + b(ok) + '.'];
    return deTexto(en, ok, falsas, pasos, { tipo: 'donde', f: f, k: k }, { f: f });
  }
  var OJO = [
    ['Una persona miope ve borroso de lejos. ¿Qué lentes le corrigen la vista?', 'Divergentes', [['Convergentes', 'Las convergentes corrigen la hipermetropía.'], ['Planos', 'Un vidrio plano no cambia nada.'], ['Cualquiera', 'No da igual: la miopía se corrige con divergentes.']], 'La miopía se corrige con lentes divergentes.'],
    ['Una persona con hipermetropía ve borroso de cerca. ¿Qué lentes le corrigen la vista?', 'Convergentes', [['Divergentes', 'Las divergentes corrigen la miopía.'], ['Planos', 'Un vidrio plano no cambia nada.'], ['Cualquiera', 'No da igual: la hipermetropía se corrige con convergentes.']], 'La hipermetropía se corrige con lentes convergentes.'],
    ['¿Qué clase de lente es el ojo?', 'Convergente', [['Divergente', 'El ojo junta la luz en la retina: es convergente.'], ['Ninguna: es un espejo', 'El ojo no refleja la imagen: la forma al refractar la luz.'], ['Plana', 'Una lente plana no formaría imagen.']], 'El ojo es una lente convergente.'],
  ];
  function iOjo() {
    var p = azar(OJO);
    return deTexto(p[0], p[1], p[2], [p[3] + ' ' + b(p[1]) + '.'], { tipo: 'ojo' });
  }
  function genImagen(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([function () { return iZona(false); }, function () { return iZona(false); }, function () { return iZona(false); }, iAparato, iAparato, iProyecta], 'La imagen', 1);
    if (nivel === 2) return intenta([iPorM, iPorM, iPorDi, iPorDi, iCual, iCual, function () { return iZona(true); }], 'La imagen', 2);
    return intenta([iTrampaM, iTrampaDi, iTrampaFoco, iDonde, iDonde, iOjo, iPorDi], 'La imagen', 3);
  }

  M.GENERADORES['el-espejos'] = genEspejos;
  M.GENERADORES['el-lentes'] = genLentes;
  M.GENERADORES['el-imagen'] = genImagen;

  // Para las pruebas y la tarea: los formatos, las parejas y el filtro de lo ya resuelto.
  M.espejosLentes = {
    fmt: fmt, repite: repite, huella: huella, cantidades: cantidades, claveTexto: claveTexto, combina: combina,
    PARES: PARES, CAT: CAT, zona: zona, comoPorM: comoPorM,
    YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA
  };
})();
