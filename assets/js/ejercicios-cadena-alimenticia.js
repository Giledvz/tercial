/*
 * ejercicios-cadena-alimenticia.js — generadores de Biología, «La cadena alimenticia», para la práctica sin fin y el reto de la tele.
 *
 * Se suman al registro de window.TercialMotor (ejercicios-motor.js), así que se cargan después de él. La pregunta (meta.ask) va
 * sin signos: la práctica le pone los dos puntos. Cuatro generadores, con tres niveles cada uno:
 *
 *   cad-niveles        quién es quién en once cadenas de verdad (nueve de México): productor, consumidores, de quién saca la energía.
 *   cad-energia        la regla del 10 %, hacia arriba y hacia abajo, y cuánto se queda en el camino. Las cuentas se calculan aquí.
 *   cad-equilibrio     qué pasa si falta un eslabón, la energía que se va y los nutrientes que regresan, los descomponedores.
 *   cad-organizacion   individuo, población, comunidad, ecosistema y biosfera; lo biótico y lo abiótico.
 *
 * En una tanda no se repite un enunciado (memoria de nueve). En el nivel 2, que usa el reto, la pregunta y el enunciado juntos
 * no pasan de 120 caracteres; una opción, de 45, y los pasos juntos, de 170.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M) return;
  var TEMA = 'La cadena alimenticia';

  /* ---------- Azar y armado (como en ejercicios-mitosis.js) ---------- */
  function azar(l) { return l[Math.floor(Math.random() * l.length)]; }
  function barajar(l) { var a = l.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function largo(h) { return String(h).replace(/<[^>]+>/g, '').length; }
  function may(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function armar(ask, enunciado, correcta, falsas, pasos, clave) {
    var vistas = {}, malas = [];
    vistas[correcta] = true;
    barajar(falsas).forEach(function (f) { if (malas.length === 3 || vistas[f[0]]) return; vistas[f[0]] = true; malas.push(f); });
    function val(h) { return { k: 't:' + h, h: h }; }
    return {
      enunciado: enunciado, correcta: val(correcta),
      opciones: barajar([{ val: val(correcta), ok: true }].concat(malas.map(function (f) { return { val: val(f[0]), ok: false, err: f[1] }; }))),
      meta: { tema: TEMA, texto: true, ask: ask, pasos: pasos, datos: { claves: [clave] } }
    };
  }
  function cabeEnReto(e) {
    return largo(e.meta.ask) + largo(e.enunciado) <= 120 && largo(e.meta.pasos.join(' ')) <= 170 && e.opciones.every(function (o) { return largo(o.val.h) <= 45; });
  }
  var recientes = [];
  function sinRepetir(arma) {
    return function (nivel) {
      var e, k = 0;
      do { e = arma(nivel); k++; } while (k < 80 && (e.opciones.length !== 4 || recientes.indexOf(e.meta.ask + '|' + e.enunciado) >= 0 || (nivel === 2 && !cabeEnReto(e))));
      recientes.push(e.meta.ask + '|' + e.enunciado);
      if (recientes.length > 9) recientes.shift();
      return e;
    };
  }
  function pesos(pares) { var s = 0, r = Math.random() * pares.reduce(function (a, p) { return a + p[0]; }, 0); for (var i = 0; i < pares.length; i++) { s += pares[i][0]; if (r < s) return pares[i][1]; } return pares[0][1]; }
  // Preguntas sueltas: [pregunta, enunciado, correcta, [[falsa, error] × 3 o más], porqué]
  function suelta(lista, prefijo) { var i = Math.floor(Math.random() * lista.length), x = lista[i]; return armar(x[0], x[1], x[2], x[3], [x[4]], prefijo + ':' + i); }

  /* =====================================================================
     Las cadenas. De cada quien: el nombre en la cadena, con artículo, en plural con artículo, y cómo se dice cuando es la comida
     ===================================================================== */
  var CADENAS = [
    { donde: 'En una milpa', s: [['maíz', 'el maíz', 'el maíz', 'maíz'], ['ratón', 'el ratón', 'los ratones', 'ratones'], ['víbora', 'la víbora', 'las víboras', 'víboras'], ['gavilán', 'el gavilán', 'los gavilanes']] },
    { donde: 'En un lago', s: [['algas', 'las algas', 'las algas', 'algas'], ['pulga de agua', 'la pulga de agua', 'las pulgas de agua', 'pulgas de agua'], ['charal', 'el charal', 'los charales', 'charales'], ['garza', 'la garza', 'las garzas']] },
    { donde: 'En el golfo de California', s: [['fitoplancton', 'el fitoplancton', 'el fitoplancton', 'fitoplancton'], ['camaroncillo', 'el camaroncillo', 'los camaroncillos', 'camaroncillos'], ['sardina', 'la sardina', 'las sardinas', 'sardinas'], ['lobo marino', 'el lobo marino', 'los lobos marinos']] },
    { donde: 'En un arrecife', s: [['algas', 'las algas', 'las algas', 'algas'], ['pez loro', 'el pez loro', 'los peces loro', 'peces loro'], ['barracuda', 'la barracuda', 'las barracudas', 'barracudas'], ['tiburón', 'el tiburón', 'los tiburones']] },
    { donde: 'En un bosque de encinos', s: [['encino', 'el encino', 'los encinos', 'hojas de encino'], ['oruga', 'la oruga', 'las orugas', 'orugas'], ['pájaro', 'el pájaro', 'los pájaros', 'pájaros'], ['gavilán', 'el gavilán', 'los gavilanes']] },
    { donde: 'En un río', s: [['algas', 'las algas', 'las algas', 'algas'], ['renacuajo', 'el renacuajo', 'los renacuajos', 'renacuajos'], ['trucha', 'la trucha', 'las truchas', 'truchas'], ['nutria', 'la nutria', 'las nutrias']] },
    { donde: 'En una huerta', s: [['lechuga', 'la lechuga', 'las lechugas', 'lechuga'], ['caracol', 'el caracol', 'los caracoles', 'caracoles'], ['sapo', 'el sapo', 'los sapos', 'sapos'], ['culebra', 'la culebra', 'las culebras']] },
    { donde: 'En un jardín', s: [['rosal', 'el rosal', 'los rosales', 'savia de rosal'], ['pulgón', 'el pulgón', 'los pulgones', 'pulgones'], ['catarina', 'la catarina', 'las catarinas', 'catarinas'], ['araña', 'la araña', 'las arañas']] },
    { donde: 'En un pastizal', s: [['pasto', 'el pasto', 'el pasto', 'pasto'], ['grillo', 'el grillo', 'los grillos', 'grillos'], ['rana', 'la rana', 'las ranas', 'ranas'], ['culebra', 'la culebra', 'las culebras']] },
    { donde: 'En la selva', s: [['hierbas', 'las hierbas', 'las hierbas', 'hierbas'], ['venado', 'el venado', 'los venados', 'venados'], ['jaguar', 'el jaguar', 'los jaguares']] },
    { donde: 'En el desierto', s: [['nopal', 'el nopal', 'los nopales', 'nopal'], ['liebre', 'la liebre', 'las liebres', 'liebres'], ['coyote', 'el coyote', 'los coyotes']] }
  ];
  var ROL = ['Productor', 'Consumidor primario', 'Consumidor secundario', 'Consumidor terciario'];
  function rol(k) { return ROL[k].toLowerCase(); }
  function flechas(c) { return c.s.map(function (x) { return x[0]; }).join(' → '); }
  function plur(x) { return /^(las|los) /.test(x[1]); }                          // «las algas», «las hierbas»
  function de(x) { return ('de ' + x).replace(/^de el /, 'del '); }
  function hace(c, k) { return k === 0 ? (plur(c.s[0]) ? 'fabrican' : 'fabrica') + ' su alimento con la luz del Sol' : 'come ' + c.s[k - 1][3]; }   // lo que hace cada quien en su cadena
  function dice(c) { return c.donde + ': ' + flechas(c) + '.'; }

  /* ---------- Quién es quién ---------- */
  function queNivel() {
    var c = azar(CADENAS), k = Math.floor(Math.random() * c.s.length), x = c.s[k];
    return armar('Qué nivel ocupa' + (plur(x) ? 'n ' : ' ') + x[1], dice(c), ROL[k], ROL.concat(['Descomponedor']).filter(function (_, i) { return i !== k; }).map(function (r) {
      var i = ROL.indexOf(r);
      if (i < 0) return [r, 'Los descomponedores son los hongos y las bacterias, que deshacen los restos de todos.'];
      if (i >= c.s.length) return [r, 'Esta cadena no llega a ese nivel: tiene ' + c.s.length + ' eslabones.'];
      return [r, 'El ' + rol(i) + (plur(c.s[i]) ? ' son ' : ' es ') + c.s[i][1] + ': ' + hace(c, i) + '.'];
    }), [may(x[1]) + ' ' + hace(c, k) + (k === 0 ? '.' : ', y ' + c.s[k - 1][1] + (plur(c.s[k - 1]) ? ' son' : ' es') + (k === 1 ? ' el productor.' : ' consumidor ' + ['', 'primario', 'secundario'][k - 1] + '.'))], 'nivel:' + c.donde + ':' + k);
  }
  function quienEs() {
    var c = azar(CADENAS.filter(function (x) { return x.s.length === 4; })), k = Math.floor(Math.random() * 4), otra = k === 1 && Math.random() < 0.5 ? 'herbívoro' : k === 0 && Math.random() < 0.4 ? 'autótrofo' : '';
    return armar('Quién es el ' + (otra || rol(k)), dice(c), may(c.s[k][1]), c.s.map(function (x, i) { return [x, i]; }).filter(function (p) { return p[1] !== k; }).map(function (p) {
      return [may(p[0][1]), may(p[0][1]) + (plur(p[0]) ? ' son el ' : ' es el ') + rol(p[1]) + ': ' + hace(c, p[1]) + '.'];
    }), [may(c.s[k][1]) + ' ' + hace(c, k) + (otra ? ': ' + (plur(c.s[k]) ? 'son autótrofas' : 'es ' + otra) : '') + '.'], 'quien:' + c.donde + ':' + k + otra);
  }
  function deQuien() {
    var c = azar(CADENAS.filter(function (x) { return x.s.length === 4; })), k = 1 + Math.floor(Math.random() * 3), x = c.s[k], f = c.s[k - 1];
    return armar('De quién toma' + (plur(x) ? 'n' : '') + ' su energía ' + x[1], dice(c), may(de(f[1])), c.s.map(function (y, i) { return [y, i]; }).filter(function (p) { return p[1] !== k && p[1] !== k - 1; }).map(function (p) {
      return [may(de(p[0][1])), p[1] > k ? 'Es al revés: ' + p[0][1] + ' ' + (p[1] === k + 1 ? hace(c, p[1]) : 'está más adelante en la cadena') + '.' : 'De ahí viene, pero no directo: antes pasó por ' + f[1] + '.'];
    }).concat([['Directo del Sol', 'Sólo los productores atrapan la luz del Sol.']]), ['La flecha va del que es comido al que come: ' + f[0] + ' → ' + x[0] + '.'], 'dequien:' + c.donde + ':' + k);
  }
  function cadenaBien() {
    var c = azar(CADENAS.filter(function (x) { return x.s.length === 4; })), n = c.s.map(function (x) { return x[0]; }), va = function (o) { return o.map(function (i) { return n[i]; }).join(' → '); };
    return armar('Cuál cadena está bien escrita', c.donde + ', ' + c.s[1][1] + ' ' + hace(c, 1) + ', ' + c.s[2][1] + ' ' + hace(c, 2) + ' y ' + c.s[3][1] + ' ' + hace(c, 3) + '.', va([0, 1, 2, 3]), [
      [va([3, 2, 1, 0]), 'Las flechas van al revés: deben ir del que es comido al que come.'],
      [va([1, 0, 2, 3]), 'Empieza el productor, y aquí ' + (plur(c.s[0]) ? 'son ' : 'es ') + c.s[0][1] + '.'],
      [va([0, 2, 1, 3]), may(c.s[2][1]) + ' no come ' + c.s[0][3] + ': ' + hace(c, 2) + '.'],
      [va([0, 1, 3, 2]), 'Los dos últimos están cambiados: ' + c.s[3][1] + ' ' + hace(c, 3) + '.']], ['Primero el productor, y cada flecha apunta al que come.'], 'bien:' + c.donde);
  }
  var IDEAS_NIVELES = [
    ['Con quién empieza', 'Toda cadena alimenticia.', 'Con un productor', [['Con un herbívoro', 'El herbívoro come algo: antes de él va una planta o un alga.'], ['Con un carnívoro', 'El carnívoro va después: come a otro animal.'], ['Con un descomponedor', 'Los descomponedores actúan sobre los restos de todos.']], 'El productor es el único que fabrica su alimento.'],
    ['Qué indica la flecha', 'En «maíz → ratón».', 'Que la energía pasa del maíz al ratón', [['Que el maíz se come al ratón', 'Es al revés: el ratón se come el maíz.'], ['Que el ratón camina hacia el maíz', 'La flecha no es un camino: sigue a la energía.'], ['Que el maíz es más grande', 'La flecha no habla de tamaños.']], 'La flecha va del que es comido al que come.'],
    ['Por qué las plantas son productores', 'Hacen fotosíntesis.', 'Porque fabrican su propio alimento', [['Porque producen carne para otros', 'Producen azúcares, con luz, agua y dióxido de carbono.'], ['Porque deshacen los restos del suelo', 'Eso lo hacen los hongos y las bacterias.'], ['Porque comen luz y animales', 'La luz no se come: la planta la usa para fabricar su alimento.']], 'Con luz, agua y dióxido de carbono fabrican azúcares.'],
    ['Cómo se les llama', 'Animales que sólo comen plantas.', 'Herbívoros', [['Carnívoros', 'Los carnívoros comen animales.'], ['Productores', 'Los productores fabrican su alimento.'], ['Descomponedores', 'Los descomponedores deshacen restos.']], 'Son los consumidores primarios de la cadena.'],
    ['Cómo se les llama', 'Seres vivos que fabrican su propio alimento.', 'Autótrofos', [['Heterótrofos', 'Los heterótrofos se alimentan de otros seres vivos.'], ['Carnívoros', 'Los carnívoros comen animales.'], ['Descomponedores', 'Los descomponedores se alimentan de restos.']], 'Autótrofo quiere decir que se alimenta a sí mismo: plantas y algas.'],
    ['Cómo se les llama', 'Seres vivos que se alimentan de otros.', 'Heterótrofos', [['Autótrofos', 'Los autótrofos fabrican su alimento.'], ['Productores', 'Los productores fabrican su alimento.'], ['Abióticos', 'Abiótico es lo que no tiene vida: agua, luz, aire.']], 'Todos los animales y los hongos son heterótrofos.'],
    ['Quiénes son los descomponedores', 'En un bosque.', 'Los hongos y las bacterias', [['Los pinos y los encinos', 'Son productores.'], ['Los venados y las ardillas', 'Son consumidores primarios.'], ['El agua y el suelo', 'No son seres vivos.']], 'Deshacen hojas secas, animales muertos y excremento.'],
    ['Qué energía atrapa una planta', 'Para hacer la fotosíntesis.', 'La luz del Sol', [['El calor del suelo', 'La planta usa la luz, no el calor del suelo.'], ['La de los nutrientes', 'Los nutrientes son materiales, no energía.'], ['La del viento', 'El viento no le da energía a la planta.']], 'Convierte la luz en energía química, guardada en sus azúcares.'],
    ['En qué se convierte', 'La luz que atrapa el zacate, al guardarse en su alimento.', 'En energía química', [['En energía eléctrica', 'La planta no la guarda como electricidad, sino en sus azúcares.'], ['En energía nuclear', 'La nuclear es la del interior del Sol.'], ['En sonido', 'La planta guarda la energía en sus azúcares.']], 'De luz a energía química: eso hace la fotosíntesis.']
  ];
  M.GENERADORES['cad-niveles'] = sinRepetir(function (nivel) {
    if (nivel === 1) return pesos([[4, queNivel], [3, quienEs], [3, function () { return suelta(IDEAS_NIVELES.slice(0, 4).concat(IDEAS_NIVELES.slice(6, 8)), 'idea1'); }]])();
    if (nivel === 2) return pesos([[3, queNivel], [3, quienEs], [2, deQuien], [3, function () { return suelta(IDEAS_NIVELES, 'idea'); }]])();
    return pesos([[3, deQuien], [3, cadenaBien], [2, quienEs], [3, function () { return suelta(IDEAS_NIVELES, 'idea'); }]])();
  });

  /* =====================================================================
     La energía: ÷ 10 al subir, × 10 al bajar
     ===================================================================== */
  function kj(v) { var p = String(Math.round(v * 1000) / 1000).split('.'); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (p[1] ? '.' + p[1] : '') + ' kJ'; }
  function veces(p) { return p === 1 ? 'una vez' : p === 2 ? 'dos veces' : 'tres veces'; }
  function pasosTxt(p) { return p === 1 ? 'Es un solo paso' : 'Son ' + (p === 2 ? 'dos' : 'tres') + ' pasos'; }
  function errSube(v, r, base, p) {
    if (v === base) return 'Ése es el dato: falta hacer la cuenta.';
    if (v > base) return 'Multiplicaste. Al siguiente le llega menos: se divide entre 10.';
    if (Math.abs(v - r * 9) < 1e-9) return p === 1 ? 'Ésa es la parte que se queda en el camino. Pasa una décima.' : 'De cada diez partes pasa una, no nueve.';
    return pasosTxt(p) + ': se divide entre 10 ' + veces(p) + '.';
  }
  function errBaja(v, r, dato, p) {
    if (v === dato) return 'Ése es el dato: falta hacer la cuenta.';
    if (v < dato) return 'Dividiste. Antes de llegar ahí había más energía: se multiplica por 10.';
    return pasosTxt(p) + ': se multiplica por 10 ' + veces(p) + '.';
  }
  function sube(nivel) {
    var c = azar(CADENAS), n = c.s.length, i = nivel === 1 ? Math.floor(Math.random() * (n - 1)) : nivel === 2 ? 0 : Math.floor(Math.random() * 2), j = nivel === 1 ? i + 1 : i + 1 + Math.floor(Math.random() * (n - 1 - i)), p = j - i;
    if (nivel > 1 && p < 2 && Math.random() < 0.7) return sube(nivel);
    var base = azar([1, 2, 3, 4, 5, 6, 8, 9]) * Math.pow(10, p + (nivel === 3 ? azar([0, 1]) : azar([1, 2]))), r = base / Math.pow(10, p), A = c.s[i], B = c.s[j];
    var lista = []; for (var k = i; k <= j; k++) lista.push(kj(base / Math.pow(10, k - i)));
    return armar('Cuánta energía llega ' + ('a ' + B[2]).replace(/^a el /, 'al '), dice(c) + ' ' + may(A[2]) + ' ' + (/^(las|los) /.test(A[2]) ? 'guardan' : 'guarda') + ' ' + kj(base) + '.', kj(r),
      [r * 10, r / 10, r * 9, base, base * 10].map(function (v) { return [kj(v), errSube(v, r, base, p)]; }), ['Se divide entre 10 en cada paso: ' + lista.join(' → ') + '.'], 'sube:' + c.donde + ':' + i + j);
  }
  function baja(nivel) {
    var c = azar(CADENAS), n = c.s.length, j = nivel === 1 ? 1 + Math.floor(Math.random() * (n - 1)) : n - 1, i = nivel === 1 ? j - 1 : nivel === 2 ? Math.max(0, j - 2) : 0, p = j - i, r0 = azar([2, 3, 4, 5, 6, 7, 8, 9, 12, 15, 20, 40]), r = r0 * Math.pow(10, p), A = c.s[i], B = c.s[j];
    var lista = []; for (var k = j; k >= i; k--) lista.push(kj(r0 * Math.pow(10, j - k)));
    return armar('Cuánta energía guardaba' + (/^(las|los) /.test(A[2]) ? 'n ' : ' ') + A[2], dice(c) + ' ' + may(('a ' + B[2]).replace(/^a el /, 'al ')) + ' le' + (/^(las|los) /.test(B[2]) ? 's' : '') + ' llegaron ' + kj(r0) + '.', kj(r),
      [r * 10, r / 10, r0, r0 / 10, r * 100].map(function (v) { return [kj(v), errBaja(v, r, r0, p)]; }), ['Hacia el productor se multiplica por 10 en cada paso: ' + lista.join(' → ') + '.'], 'baja:' + c.donde + ':' + i + j);
  }
  function seQueda() {
    var c = azar(CADENAS), i = Math.floor(Math.random() * (c.s.length - 1)), base = azar([1, 2, 3, 4, 5, 6, 8]) * azar([100, 1000]), A = c.s[i], B = c.s[i + 1];
    return armar('Cuánta energía no pasa', 'De los ' + kj(base) + ' que guarda' + (/^(las|los) /.test(A[2]) ? 'n ' : ' ') + A[2] + ', una parte llega ' + ('a ' + B[2]).replace(/^a el /, 'al ') + ' y el resto no.', kj(base * 0.9),
      [[kj(base * 0.1), 'Ésa es la que sí pasa: el 10 %.'], [kj(base), 'Algo sí pasa: el 10 %.'], [kj(base * 0.5), 'No es la mitad: se queda en el camino cerca del 90 %.'], [kj(base * 0.99), 'Pasa el 10 %, no el 1 %.']], ['Pasa el 10 %, ' + kj(base * 0.1) + '; el resto es ' + kj(base) + ' − ' + kj(base * 0.1) + ' = ' + kj(base * 0.9) + '.'], 'queda:' + c.donde + i + base);
  }
  function cuantosPasos() {
    var c = azar(CADENAS.filter(function (x) { return x.s.length === 4; })), j = 1 + Math.floor(Math.random() * 3), base = azar([1, 2, 3, 4, 5, 6, 7, 8, 9]) * 10000, r = base / Math.pow(10, j);
    return armar('A quién le llegan ' + kj(r), dice(c) + ' ' + may(c.s[0][2]) + ' ' + (/^(las|los) /.test(c.s[0][2]) ? 'guardan' : 'guarda') + ' ' + kj(base) + '.', may(('a ' + c.s[j][2]).replace(/^a el /, 'al ')), c.s.map(function (x, i) { return [x, i]; }).filter(function (p) { return p[1] > 0 && p[1] !== j; }).map(function (p) {
      return [may(('a ' + p[0][2]).replace(/^a el /, 'al ')), may(('a ' + p[0][2]).replace(/^a el /, 'al ')) + ' le' + (/^(las|los) /.test(p[0][2]) ? 's' : '') + ' llegan ' + kj(base / Math.pow(10, p[1])) + '.'];
    }).concat([['A los descomponedores', 'Ellos toman la energía de los restos de todos los niveles, no de un paso de la cadena.']]), ['De ' + kj(base) + ' a ' + kj(r) + ' se dividió entre 10 ' + (j === 1 ? 'una vez: un paso' : ['', '', 'dos veces: dos pasos', 'tres veces: tres pasos'][j]) + '.'], 'aquien:' + c.donde + j);
  }
  var IDEAS_ENERGIA = [
    ['Adónde se va la mayor parte', 'La energía que un ser vivo toma de su alimento.', 'Se gasta en vivir y sale como calor', [['Pasa completa a quien se lo come', 'Sólo pasa cerca del 10 %.'], ['Regresa al Sol', 'La energía no regresa: va en una sola dirección.'], ['Se queda guardada para siempre', 'Se gasta: moverse, respirar y crecer usan energía.']], 'Por eso al siguiente le llega cerca del 10 %.'],
    ['Por qué hay pocos jaguares', 'Comparados con los venados que cazan.', 'Porque arriba llega poca energía', [['Porque cazan de noche', 'La hora en que cazan no cambia cuánta energía les llega.'], ['Porque comen hierbas', 'Los jaguares son carnívoros.'], ['Porque fabrican su alimento', 'Los que fabrican su alimento son los productores.']], 'En cada paso se pierde cerca del 90 %: arriba alcanza para pocos.'],
    ['Dónde hay más energía', 'En una cadena de cuatro eslabones.', 'En los productores', [['En el último consumidor', 'Ahí llega la menor parte.'], ['En todos hay la misma', 'En cada paso queda cerca del 10 %.'], ['En los consumidores primarios', 'A ellos les llega una décima parte de la de los productores.']], 'Cada paso hacia arriba la divide entre 10.'],
    ['Qué porcentaje pasa', 'De un nivel al siguiente, más o menos.', '10 %', [['90 %', 'Ésa es la parte que se queda en el camino.'], ['50 %', 'Es mucho menos que la mitad.'], ['100 %', 'Si pasara completa, arriba habría tantos animales como abajo.']], 'Una de cada diez partes.'],
    ['Por qué las cadenas son cortas', 'Casi nunca pasan de cuatro o cinco eslabones.', 'Porque la energía se acaba en el camino', [['Porque de noche no hay luz', 'De noche falta luz, pero eso no acorta la cadena.'], ['Porque no hay más especies', 'Especies hay muchas: lo que falta es energía.'], ['Porque los descomponedores se la comen', 'Ellos toman la de los restos; lo que la acaba es que cada quien gasta el 90 %.']], 'Después de cuatro pasos queda la diezmilésima parte.']
  ];
  M.GENERADORES['cad-energia'] = sinRepetir(function (nivel) {
    var ideas = function () { return suelta(nivel === 1 ? IDEAS_ENERGIA.slice(0, 4) : IDEAS_ENERGIA, 'e'); };
    if (nivel === 1) return pesos([[5, sube], [2, baja], [2, ideas]])(1);
    if (nivel === 2) return pesos([[4, sube], [2, baja], [2, seQueda], [2.5, ideas]])(2);
    return pesos([[3, sube], [3, baja], [2, seQueda], [2.5, cuantosPasos], [1, ideas]])(3);
  });

  /* =====================================================================
     El equilibrio: qué pasa si falta uno, y qué se va y qué regresa
     ===================================================================== */
  function siFalta(nivel) {
    var c = azar(CADENAS.filter(function (x) { return x.s.length === 4; })), k = nivel === 1 ? 2 : 1 + Math.floor(Math.random() * 3), F = c.s[k][2], arriba = k < 3 && Math.random() < 0.45, j = arriba ? k + 1 : k - 1, X = c.s[j][2], pl = function (z) { return /^(las|los) /.test(z); };
    var sube_ = 'Aumenta' + (pl(X) ? 'n' : ''), baja_ = 'Disminuye' + (pl(X) ? 'n' : ''), igual = 'Sigue' + (pl(X) ? 'n' : '') + ' igual', otro = pl(X) ? 'Se vuelven descomponedores' : 'Se vuelve descomponedor';
    return armar('Qué pasa primero con ' + X, dice(c) + ' Desaparecen ' + F + '.', arriba ? baja_ : sube_,
      [[arriba ? sube_ : baja_, arriba ? may(X) + ' se quedaron sin comida: no pueden aumentar.' : 'Es al revés: ya casi nadie se ' + (pl(X) ? (/^las/.test(X) ? 'las' : 'los') : 'lo') + ' come.'], [igual, 'En una cadena, lo que le pasa a uno les pasa a los demás.'], [otro, 'Nadie cambia de papel: los descomponedores son hongos y bacterias.']],
      [arriba ? may(X) + ' comían ' + c.s[k][3] + ': se quedan sin comida.' : may(F) + ' comían ' + c.s[j][3] + ': ya casi nadie se ' + (pl(X) ? (/^las/.test(X) ? 'las' : 'los') : 'lo') + ' come.'], 'falta:' + c.donde + k + arriba);
  }
  var IDEAS_EQ = [
    ['Cómo pasa la energía', 'Por un ecosistema.', 'En una sola dirección', [['En círculo', 'En círculo van los nutrientes; la energía se va como calor.'], ['De los carnívoros a las plantas', 'Es al revés: de las plantas a los animales.'], ['No pasa: se queda en cada quien', 'Pasa de uno a otro, al comer.']], 'Llega del Sol, pasa de uno a otro y sale como calor.'],
    ['Cómo pasan los nutrientes', 'Por un ecosistema.', 'En círculo: se reciclan', [['En una sola dirección', 'Ésa es la energía. Los nutrientes regresan al suelo.'], ['Llegan del Sol todos los días', 'Del Sol llega luz, no materiales.'], ['Se van como calor', 'Lo que sale como calor es la energía.']], 'Los descomponedores los regresan al suelo y las plantas los vuelven a usar.'],
    ['Qué regresa al suelo', 'Cuando los hongos deshacen un tronco.', 'Los nutrientes', [['La energía del Sol', 'La energía no regresa: sale como calor.'], ['La luz', 'La luz llega del Sol; no sale del tronco.'], ['El tronco entero', 'Lo deshacen: queda en materiales pequeños.']], 'Las plantas los toman con sus raíces.'],
    ['Qué pasaría', 'Desaparecen los hongos y las bacterias de un bosque.', 'Los restos se amontonarían', [['Habría más nutrientes en el suelo', 'Habría menos: ellos son quienes los regresan.'], ['Las plantas crecerían más', 'Se quedarían sin nutrientes.'], ['Nada, porque no son parte del ecosistema', 'Son parte: deshacen los restos de todos.']], 'Y el suelo se quedaría sin nutrientes para las plantas.'],
    ['Qué quiere decir equilibrio dinámico', 'En un ecosistema.', 'Las poblaciones cambian, pero se mantienen', [['Las poblaciones nunca cambian', 'Dinámico quiere decir que sí cambian, poco a poco.'], ['Todas las especies son iguales en número', 'Siempre hay más productores que carnívoros.'], ['Nadie se come a nadie', 'Se comen: así pasa la energía.']], 'Suben y bajan un poco, y ninguna se acaba.'],
    ['Por qué bajan los coyotes', 'En el desierto hubo una sequía y casi no quedaron nopales ni liebres.', 'Porque hay menos comida para ellos', [['Porque los coyotes comen nopales nada más', 'Comen liebres, y las liebres comen nopales.'], ['Porque los nopales se los comen', 'Los nopales son productores: no cazan.'], ['Porque hay más energía arriba', 'Hay menos: la cadena se quedó sin base.']], 'Menos nopales, menos liebres; menos liebres, menos coyotes.'],
    ['Quién sufre primero', 'En un lago mueren las algas.', 'Las pulgas de agua, que comen algas', [['Las garzas, que comen peces', 'También les llega, pero al final.'], ['Los charales, que comen pulgas de agua', 'También les llega, pero después.'], ['Nadie, porque las algas no son animales', 'Son la base: de ellas depende toda la cadena.']], 'El efecto sube por la cadena, eslabón por eslabón.'],
    ['Qué efecto tiene', 'Se cazan todas las víboras de una milpa.', 'Hay más ratones y menos maíz', [['Hay menos ratones y más maíz', 'Las víboras se comían a los ratones: sin ellas hay más.'], ['Hay más ratones y más maíz', 'Más ratones se comen más maíz.'], ['Hay más gavilanes', 'Los gavilanes comían víboras: pierden comida.']], 'Sin víboras, los ratones se multiplican y acaban con el maíz.'],
    ['Quién necesita Sol todos los días', 'Para que la cadena siga.', 'El ecosistema entero', [['Sólo los animales que se asolean', 'Toda la energía de la cadena llegó del Sol.'], ['Sólo los descomponedores', 'Ellos toman energía de los restos, que también vino del Sol.'], ['Nadie: la energía se recicla', 'La energía no se recicla; se reciclan los nutrientes.']], 'La energía se va como calor, así que tiene que llegar más.'],
    ['Qué se recicla y qué no', 'En un ecosistema.', 'Los nutrientes sí; la energía no', [['La energía sí; los nutrientes no', 'Es al revés: la energía sale como calor y los nutrientes regresan al suelo.'], ['Las dos cosas', 'La energía se va como calor y no regresa.'], ['Ninguna de las dos', 'Los nutrientes regresan al suelo con los descomponedores.']], 'La energía va en una sola dirección; los nutrientes dan la vuelta.']
  ];
  M.GENERADORES['cad-equilibrio'] = sinRepetir(function (nivel) {
    if (nivel === 1) return pesos([[4, siFalta], [5, function () { return suelta(IDEAS_EQ.slice(0, 5), 'eq1'); }]])(1);
    return pesos([[4, siFalta], [6, function () { return suelta(IDEAS_EQ, 'eq'); }]])(nivel);
  });

  /* =====================================================================
     Del individuo a la biosfera
     ===================================================================== */
  var NIVELES = ['Individuo', 'Población', 'Comunidad', 'Ecosistema', 'Biosfera'];
  var UN = ['Un individuo', 'Una población', 'Una comunidad', 'Un ecosistema', 'La biosfera'], LA = ['el individuo', 'la población', 'la comunidad', 'el ecosistema', 'la biosfera'];
  var ES = ['un solo ser vivo', 'el conjunto de individuos de una misma especie en un lugar', 'el conjunto de todas las poblaciones de un lugar', 'la comunidad más lo que no tiene vida: agua, luz, aire y suelo', 'el conjunto de todos los ecosistemas de la Tierra'];
  var EJEMPLOS = [
    ['Un ajolote.', 'El árbol del Tule, en Oaxaca.', 'Una mariposa monarca parada en una flor.', 'Una tortuga que sale a desovar.', 'El perro de tu vecina.', 'Un saguaro solo en el desierto.'],
    ['Todos los ajolotes de Xochimilco.', 'Las mariposas monarca que pasan el invierno en un bosque de Michoacán.', 'Los 200 venados de una sierra.', 'Todos los oyameles de un bosque.', 'Las vaquitas marinas que quedan en el golfo de California.', 'Todas las ranas de una misma especie que viven en un charco.', 'Los flamencos de una laguna de Yucatán.'],
    ['Los pinos, las ardillas, los hongos y los gavilanes de un bosque.', 'Todos los seres vivos de una laguna.', 'Los corales, los peces y las algas de un arrecife.', 'Todas las plantas y los animales de una sierra.', 'Los ajolotes, los charales, las garzas y los ahuejotes de Xochimilco.', 'Los cactus, las liebres y los coyotes de un desierto.'],
    ['Una laguna, con sus peces, sus plantas, su agua y su lodo.', 'Un arrecife: corales, peces, agua salada, luz y arena.', 'Una selva, con sus seres vivos, su suelo, su lluvia y su luz.', 'Un desierto: cactus, liebres, arena, sol y poca agua.', 'Un manglar, con sus aves, sus raíces, su lodo y su agua.', 'Una pecera con peces, plantas, agua, piedras y luz.'],
    ['Todas las selvas, los mares, los desiertos y los bosques del planeta.', 'La parte de la Tierra donde hay vida.', 'Todos los lugares del planeta donde viven seres vivos.']
  ];
  function queNivelEs(nivel) {
    var k = nivel === 1 ? azar([0, 1, 2, 3, 4, 1, 2, 3]) : azar([1, 2, 3, 1, 2, 3, 0, 4]);
    return armar('Qué nivel de organización es', azar(EJEMPLOS[k]), NIVELES[k], NIVELES.map(function (n, i) { return [n, i]; }).filter(function (p) { return p[1] !== k; }).map(function (p) { return [p[0], UN[p[1]] + ' es ' + ES[p[1]] + '.']; }), [UN[k] + ' es ' + ES[k] + '.'], 'org:' + k);
  }
  function ordenNiveles() {
    var tres = Math.random() < 0.55, ks = tres ? barajar([0, 1, 2, 3, 4]).slice(0, 3).sort() : [1, 2, 3, 4], alReves = Math.random() < 0.35, ord = alReves ? ks.slice().reverse() : ks, va = function (l) { return l.map(function (i, j) { return j ? NIVELES[i].toLowerCase() : NIVELES[i]; }).join(', '); };
    var falsas = [], k = 0; while (falsas.length < 3 && k++ < 60) { var b = barajar(ord), t = va(b); if (t !== va(ord) && falsas.every(function (f) { return f[0] !== t; })) falsas.push([t, (function () { for (var i = 0; i < b.length - 1; i++) if (alReves ? b[i] < b[i + 1] : b[i] > b[i + 1]) return may(LA[alReves ? b[i + 1] : b[i]]) + ' incluye ' + LA[alReves ? b[i] : b[i + 1]].replace(/^el /, 'al ').replace(/^la /, 'a la ') + ': va ' + (alReves ? 'antes.' : 'después.'); return ''; })()]); }
    return armar('Cuál es el orden correcto', alReves ? 'Del más grande al más pequeño.' : 'Del más pequeño al más grande.', va(ord), falsas, ['Individuo, población, comunidad, ecosistema y biosfera: cada nivel incluye al anterior.'], 'orden:' + ord.join(''));
  }
  var LUGARES = [
    { donde: 'En un bosque.', bio: ['un hongo', 'un pino', 'un musgo', 'una lombriz', 'una bacteria del suelo'], abio: ['la luz', 'el agua', 'el aire', 'la temperatura', 'las rocas', 'el viento'] },
    { donde: 'En una costa.', bio: ['un alga', 'un cangrejo', 'un mangle', 'un coral', 'una gaviota'], abio: ['la luz', 'la sal del mar', 'la arena', 'la temperatura', 'el viento', 'el agua'] },
    { donde: 'En un desierto.', bio: ['un nopal', 'un alacrán', 'una liebre', 'una bacteria del suelo', 'un saguaro'], abio: ['la luz', 'la arena', 'el aire', 'la temperatura', 'las rocas', 'el agua'] },
    { donde: 'En una laguna.', bio: ['un alga', 'un ajolote', 'un lirio', 'una rana', 'un hongo'], abio: ['la luz', 'el agua', 'el lodo', 'la temperatura', 'las rocas', 'el aire'] }
  ];
  function factores() {
    var L = azar(LUGARES), bio = Math.random() < 0.5, r = azar(bio ? L.bio : L.abio), otros = barajar(bio ? L.abio : L.bio).slice(0, 3);
    return armar('Cuál es un factor ' + (bio ? 'biótico' : 'abiótico'), L.donde, may(r), otros.map(function (o) { return [may(o), bio ? 'No tiene vida: es un factor abiótico.' : 'Es un ser vivo: es un factor biótico.']; }), [bio ? 'Biótico es lo que tiene vida.' : 'Abiótico es lo que no tiene vida, y los seres vivos lo necesitan.'], 'factor:' + r);
  }
  var IDEAS_ORG = [
    ['Qué le falta', 'Para que la comunidad de una laguna sea un ecosistema.', 'Lo abiótico: agua, luz, lodo y aire', [['Más peces de la misma especie', 'Con eso sólo crece una población.'], ['Todas las lagunas del mundo', 'Eso ya es parte de la biosfera.'], ['Los descomponedores', 'Los descomponedores son seres vivos: ya son parte de la comunidad.']], 'Ecosistema = comunidad + lo que no tiene vida.'],
    ['Cuándo son una población', 'Dos animales del mismo lugar.', 'Cuando son de la misma especie', [['Cuando uno se come al otro', 'Entonces son de especies distintas: eso es parte de una comunidad.'], ['Cuando son del mismo tamaño', 'El tamaño no importa: importa la especie.'], ['Cuando los dos son herbívoros', 'Una liebre y un venado son herbívoros, y son dos poblaciones.']], 'Misma especie, mismo lugar, y se reproducen entre sí.'],
    ['Cuántas poblaciones hay', 'En un terreno viven 30 conejos, 4 coyotes y 200 nopales.', '3', [['234', 'Ésos son los individuos: 30 + 4 + 200.'], ['1', 'Son tres especies distintas.'], ['2', 'También los nopales son una población.']], 'Una por cada especie: conejos, coyotes y nopales.'],
    ['Cuántas poblaciones hay', 'En una laguna viven 50 charales, 12 garzas, 8 ranas y 300 lirios.', '4', [['370', 'Ésos son los individuos.'], ['3', 'También las plantas forman poblaciones.'], ['1', 'Son especies distintas: juntas forman una comunidad.']], 'Una por cada especie: charales, garzas, ranas y lirios.'],
    ['Qué forman todas juntas', 'Las poblaciones de un mismo bosque.', 'Una comunidad', [['Una población', 'Una población es de una sola especie.'], ['Una biosfera', 'La biosfera son todos los ecosistemas de la Tierra.'], ['Un individuo', 'Un individuo es un solo ser vivo.']], 'Comunidad: todas las especies de un lugar.'],
    ['En qué se distinguen', 'Una comunidad y un ecosistema.', 'El ecosistema incluye lo que no tiene vida', [['La comunidad incluye el agua y el suelo', 'Es al revés: eso lo incluye el ecosistema.'], ['La comunidad es de una sola especie', 'Eso es una población.'], ['El ecosistema es siempre más chico', 'El ecosistema contiene a la comunidad.']], 'Ecosistema = seres vivos + luz, agua, aire y suelo.'],
    ['Cuál es la población', 'En un manglar hay cangrejos, garzas, mangles y lodo.', 'Todas las garzas de la misma especie', [['Las garzas y los cangrejos', 'Son dos especies: dos poblaciones.'], ['El lodo y el agua', 'No tienen vida: son abióticos.'], ['Un solo cangrejo', 'Es un individuo.']], 'Una población es de una sola especie.']
  ];
  M.GENERADORES['cad-organizacion'] = sinRepetir(function (nivel) {
    var ideas = function () { return suelta(IDEAS_ORG, 'o'); };
    if (nivel === 1) return pesos([[6, queNivelEs], [3, factores], [2, ordenNiveles]])(1);
    if (nivel === 2) return pesos([[4, queNivelEs], [2, factores], [2, ordenNiveles], [3, ideas]])(2);
    return pesos([[3, queNivelEs], [1.5, factores], [2, ordenNiveles], [5, ideas]])(3);
  });
})();
