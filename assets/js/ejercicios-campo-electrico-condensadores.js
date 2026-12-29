/* Práctica de «El campo eléctrico y los condensadores» (Física, semana 31). Usa el motor de ejercicios-motor.js y las
 * herramientas de ejercicios-fisica.js (M.fisica: armar, juntar, azar). Cada generador devuelve
 * { enunciado, correcta, opciones: [{ val, ok, err }], meta }, con meta.pasos para enseñar la solución.
 *
 *   cec-campo        el campo eléctrico: E = F/q, F = qE y el campo de una carga, E = KQ/r², con la K de La ley de
 *                    Coulomb, 9 × 10⁹ N·m²/C². Q es la carga que crea el campo; q, la que lo siente.
 *                    1 · E = F/q y F = qE con la carga en C; E = KQ/r² con la carga en C y la distancia en m; el campo
 *                        al doble, al triple, a la mitad o a la tercera parte de la distancia
 *                    2 · E = F/q, F = qE y E = KQ/r² con µC, nC y cm, que se pasan antes; la fuerza y su sentido en un
 *                        campo que apunta a un lado; la fuerza que el campo de la Tierra (de 100 a 150 N/C, hacia abajo)
 *                        le hace a una bolita de unicel cargada; el campo de una esfera donde está una carga de prueba
 *                        (va la carga que lo crea)
 *                    3 · la carga que crea un campo; la distancia a la que su campo vale tanto; la carga de prueba, desde
 *                        F y E; la fuerza sobre una carga puesta cerca de una esfera, con su sentido (primero, el campo)
 *   cec-condensador  un condensador: Q = CV, con C en µF, V en volts y Q en µC.
 *                    1 · Q, C o V
 *                    2 · la carga en coulombs; C en µF desde una carga en coulombs; la carga de más al subir el voltaje
 *                    3 · cuántos electrones de más tiene la placa negativa; C desde lo que suben la carga y el voltaje;
 *                        el voltaje con la carga en coulombs
 *   cec-arreglos     serie y paralelo, al revés que las resistencias: en paralelo, el mismo V, las cargas se suman y
 *                    C_e = C₁ + C₂ + C₃; en serie, la misma Q, los voltajes se suman y 1/C_e = 1/C₁ + 1/C₂.
 *                    1 · C_e de dos o tres en paralelo; C_e de dos en serie (producto entre suma); la carga de uno en
 *                        paralelo
 *                    2 · en serie, la carga y el voltaje de uno; C_e de tres en serie; en paralelo, la carga de todos, el
 *                        voltaje desde la carga de todos y la carga de uno de tres que se reparten una carga (el puente
 *                        con los sistemas 3 × 3)
 *                    3 · uno en serie con dos en paralelo: C_e, la carga, el voltaje del de la serie o del par, la carga
 *                        de uno del par; tres en serie: la carga y el voltaje de uno
 *   cec-ideas        concepto: la unidad del campo, hacia dónde apunta, qué pasa al doble de distancia, las líneas, el
 *                    campo de la Tierra, por qué no pasa carga entre las placas, qué aumenta la capacitancia, qué
 *                    comparten en serie y en paralelo, y otras. Tiene pocas versiones por naturaleza y no cuenta para el
 *                    mínimo de 200 enunciados. Recuerda las que ya salieron en cada nivel para no repetirlas en una tanda.
 *
 * Números para hacer de cabeza (Gil enseña sin calculadora): todas las opciones, la correcta y las falsas, salen
 * exactas con a lo más dos decimales (o tres cifras en notación científica), o con «≈» si se redondean. Las cargas son
 * de 1 a 9 µC o nC; las distancias dejan el cuadrado fácil (1, 2, 3, 5, 6, 10, 15, 20, 30, 50 y 60 cm; 0.1 a 3 m);
 * K × Q es 9 × a, y cada división se comprueba al revés con una multiplicación de cabeza (ver «De cabeza»). Los pares
 * en serie dan producto entre suma exacto (3 y 6 dan 2; 4 y 12, 3) y los tríos, un común denominador chico (2, 3 y 6
 * dan 1). Cada opción falsa es un error real, con su explicación, y sólo se ofrece si se escribe de cabeza.
 * Los datos son de verdad: ningún campo de un problema pasa de 3 × 10⁶ N/C, donde el aire hace chispa (con 1 µC, la
 * distancia va de más de 6 cm; con nC, desde 1 cm); el campo de la Tierra, cerca del suelo, es de 100 a 150 N/C hacia
 * abajo; los condensadores van de 1 a 1,000 µF, con pilas, baterías y fuentes de 1.5, 3, 6, 9, 12 o 24 V; las fuerzas
 * sobre una carga de prueba, de 10⁻⁸ N a 50 N. Una esfera no se toma a menos de 3 cm de su centro.
 * Las letras van en cursiva (<i>) y las unidades, derechas: la F de la fuerza no es el faradio, F, ni la C de la
 * capacitancia es el coulomb, C.
 * Lo que la lección ya resuelve no sale aquí: ver YA_RESUELTOS. M.campoElectricoCondensadores queda expuesto para las
 * pruebas (scratch/semana-31/cec-prueba-generadores.mjs) y para la tarea. */
(function () {
  'use strict';
  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var NB = ' ';
  var MENOS = F.MENOS;
  var MU = 'µ';
  var UC = MU + 'C';
  var UF = MU + 'F';
  var K = 9e9;
  var CARGA_E = 1.6e-19;
  var CHISPA = 3e6;

  /* ---------- Números y textos ---------- */
  function r12(x) { return x === 0 || typeof x !== 'number' || !isFinite(x) ? x : Number(x.toPrecision(12)); }
  function de(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  // Punto decimal, coma de miles, signo menos tipográfico.
  function fmt(x) {
    // Diez cifras bastan para cualquier dato de la lección y quitan la basura del punto flotante (400.000000001).
    var r = typeof x === 'number' && isFinite(x) && x !== 0 ? Number(x.toPrecision(10)) : x;
    if (typeof r !== 'number' || !isFinite(r)) return String(r);
    if (r === 0) r = 0;
    var s = Math.abs(r).toFixed(9).replace(/\.?0+$/, '');
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (r < 0 ? MENOS : '') + p.join('.');
  }
  // x = c × 10^e, con 1 ≤ c < 10.
  function partes(x) {
    var s = Math.abs(r12(x)).toExponential(10).split('e');
    return { c: Number(s[0]), e: Number(s[1]) };
  }
  function cifras(x) { return Math.abs(r12(x)).toExponential(10).split('e')[0].replace('.', '').replace(/0+$/, '').length; }
  function exacto(x, dec) {
    var k = Math.pow(10, dec);
    return isFinite(x) && Math.abs(x * k - Math.round(x * k)) < 1e-6 * Math.max(1, Math.abs(x * k));
  }
  function pot(e) { return '10<sup>' + (e < 0 ? MENOS + (-e) : e) + '</sup>'; }
  // Notación científica: 4 × 10⁻⁹ (el coeficiente, de 1 a menos de 10).
  function sci(x) { var p = partes(x); return (x < 0 ? MENOS : '') + fmt(p.c) + ' × ' + pot(p.e); }
  // Un campo o una fuerza: con decimales de 0.01 a menos de 10,000, con a lo más dos decimales (3,600 N/C, 0.06 N);
  // si no, en notación científica (4 × 10⁵ N/C, 6 × 10⁻⁷ N).
  function corto(x) { var a = Math.abs(x); return a >= 0.01 && a < 10000 && exacto(a, 2); }
  function numTxt(x) { return corto(x) ? fmt(x) : sci(x); }
  // El número y su unidad, con un espacio que no se rompe (F.juntar no une N/C, C, µC, nC, µF ni V).
  function con(t, u) { return t + NB + u; }
  // En la tele, el porqué del reto lleva la fracción en línea: lo de abajo que trae una cuenta (2 × 10⁻⁶, 24 − 9) va
  // entre paréntesis, 0.06/(2 × 10⁻⁶); lo de arriba, sólo si suma o resta. Los pone el CSS de la lección, con estas
  // dos clases; al leer, la fracción va apilada y no los necesita.
  function cuenta(h, conPor) { var t = String(h).replace(/<[^>]+>/g, ''); return / [+\u2212] /.test(t) || (conPor && / × /.test(t)); }
  function fr(n, d) {
    return '<span class="fr"><span class="fr__n' + (cuenta(n, false) ? ' fr__n--par' : '') + '">' + n + '</span>' +
      '<span class="fr__d' + (cuenta(d, true) ? ' fr__d--par' : '') + '">' + d + '</span></span>';
  }
  // Una fracción que es un número, no una división por hacer (los inversos de la serie): la revisión de las cuentas de
  // cabeza no la toma como división.
  function frs(n, d) { return '<span class="fr fr--suma"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }

  // Cómo se escribe cada cantidad y cuándo sale limpia.
  var TIPOS = {
    NC: function (x) { return con(numTxt(x), 'N/C'); },
    N: function (x) { return con(numTxt(x), 'N'); },
    C: function (x) { return con(sci(x), 'C'); },
    Fa: function (x) { return con(sci(x), 'F'); },
    e: function (x) { return con(sci(x), 'electrones'); },
    uC: function (x) { return con(fmt(x), UC); },
    nC: function (x) { return con(fmt(x), 'nC'); },
    uF: function (x) { return con(fmt(x), UF); },
    V: function (x) { return con(fmt(x), 'V'); },
    m: function (x) { return con(fmt(x), 'm'); },
    cm: function (x) { return con(fmt(x), 'cm'); }
  };
  function cientifico(tipo) { return tipo === 'C' || tipo === 'Fa' || tipo === 'e'; }
  function limpio(x, tipo) {
    if (!isFinite(x) || x <= 0) return false;
    if (tipo === 'NC' || tipo === 'N') return corto(x) ? cifras(x) <= 4 : cifras(x) <= 3;
    if (cientifico(tipo)) return cifras(x) <= 3;
    return x >= 0.01 && x < 1e6 && exacto(x, 2) && cifras(x) <= 4;
  }
  function txt(x, tipo) { return TIPOS[tipo](r12(x)); }
  // Una opción falsa que no sale exacta se redondea, con «≈»: dos cifras en notación científica; en decimales, a
  // enteros desde 100, a décimos desde 10 y a centésimos abajo de 10.
  function aprox(x, tipo) {
    if (!isFinite(x) || x <= 0) return null;
    if (limpio(x, tipo)) return txt(x, tipo);
    var y;
    if (cientifico(tipo) || ((tipo === 'NC' || tipo === 'N') && (x < 1 || x >= 10000))) y = Number(x.toPrecision(2));
    else if (x >= 100) y = Math.round(x);
    else if (x >= 10) y = Math.round(x * 10) / 10;
    else y = Math.round(x * 100) / 100;
    if (!(y > 0) || !limpio(y, tipo)) return null;
    return '≈' + NB + txt(y, tipo);
  }
  // Una falsa: exacta, o con «≈» si se pide; si no se puede escribir de cabeza, no se ofrece.
  function fal(x, tipo, err, conAprox) {
    if (!isFinite(x) || x <= 0) return null;
    if (limpio(x, tipo)) return { h: txt(x, tipo), err: err };
    if (!conAprox) return null;
    var h = aprox(x, tipo);
    return h ? { h: h, err: err } : null;
  }
  // Los errores de potencia de 10: diez veces más o diez veces menos.
  function deslices(x, tipo, bien) {
    return [fal(x * 10, tipo, 'Revisa las potencias de 10: ' + bien + '.'), fal(x / 10, tipo, 'Revisa las potencias de 10: ' + bien + '.')];
  }
  // Una opción con su sentido: «0.06 N, hacia la izquierda».
  function conLado(f, lado) { return f ? { h: f.h + ', ' + lado, err: f.err } : null; }

  // Las letras van en cursiva; las unidades, derechas.
  function it(l) { return '<i>' + l + '</i>'; }
  function itSub(l, k) { return it(l) + '<sub>' + k + '</sub>'; }
  var iE = it('E'), iF = it('F'), iq = it('q'), iQ = it('Q'), iC = it('C'), iV = it('V'), ir = it('r'), iK = it('K'), iN = it('n');
  var iCe = itSub('C', 'e'), iC1 = itSub('C', 1), iC2 = itSub('C', 2);
  var iR2 = ir + '<sup>2</sup>';
  var K_TXT = '9 × ' + pot(9);
  // «E =», «C<sub>e</sub> =» y los demás no empiezan renglón: la letra, el «=» y lo que sigue van pegados.
  function pega(en) { return en.replace(/(<\/i>(?:<sub>[^<]*<\/sub>)?) = /g, '$1' + NB + '=' + NB); }

  // µC, nC y cm se pasan con un paréntesis, como en La ley de Coulomb: la unidad que se cancela va tachada.
  function tacha(u) { return '<span class="conv-u conv-u--tachada">' + u + '</span>'; }
  function par(n, d) { return '<span class="conv-pot"><span class="conv-par">(</span>' + fr(n, d) + '<span class="conv-par">)</span></span>'; }
  function expDe(u) { return u === UC || u === UF ? -6 : -9; }
  function pasaQ(c) { return fmt(c.a) + NB + tacha(c.u) + ' ' + par(pot(expDe(c.u)) + NB + 'C', '1' + NB + tacha(c.u)) + ' = ' + txt(c.q, 'C'); }
  function pasaR(cm) { return fmt(cm) + NB + tacha('cm') + ' ' + par('1' + NB + 'm', '100' + NB + tacha('cm')) + ' = ' + txt(cm / 100, 'm'); }
  function pasaUC(x) { return fmt(x) + NB + tacha(UC) + ' ' + par(pot(-6) + NB + 'C', '1' + NB + tacha(UC)) + ' = ' + txt(x * 1e-6, 'C'); }
  // Las mismas, sin paréntesis, para los pasos cortos del reto: «4 µC = 4 × 10⁻⁶ C».
  function cortaQ(c) { return con(fmt(c.a), c.u) + ' = ' + txt(c.q, 'C'); }
  function cortaR(cm) { return txt(cm, 'cm') + ' = ' + txt(cm / 100, 'm'); }

  /* ---------- Lo que ya está resuelto en la lección no sale aquí ----------
     Huella de un ejercicio: sus cantidades, cada una con su papel, ya en C, m, N/C, N, F (faradios) y V, ordenadas y
     unidas con «|». Los papeles:
       Q        la carga que crea el campo (con E = KQ/r²) o, con un condensador o un arreglo, la carga de cada placa
                (la de todo el arreglo, si son varios);
       q        la carga de prueba, la que siente el campo;
       r        la distancia, en m;
       E, F     el campo, en N/C, y la fuerza sobre la carga de prueba, en N;
       C, V     la capacitancia, en F, y el voltaje de un condensador solo;
       V1, V2   el voltaje de antes y el de después, cuando un condensador cambia de pila; dQ, la carga que gana;
       n        los electrones de más de la placa negativa;
       Cs, Cp   la capacitancia de cada condensador que va en serie y de cada uno que va en paralelo, en F;
       Ce       la equivalente; V, el voltaje de la pila; Q, la carga del arreglo;
       Vk, Qk   el voltaje y la carga de un condensador del arreglo, o del par en paralelo.
     Un mismo papel puede salir varias veces (dos distancias, dos campos). Cada dato se anota una sola vez, sin signo y
     ya pasado: 4 nC se anota «Q:4e-9», nunca también 4; 30 cm, «r:0.3»; 3 µF, «Cs:0.000003». Los números van como los
     escribe JavaScript con String(Number(x.toPrecision(6))): «0.000006», «4e-9», «500000», «0.0012». Una entrada junta
     todo lo que se dice de un mismo problema, con sus respuestas; puede traer de más, nunca de menos. Un ejercicio la
     repite si todas sus cantidades (datos y respuesta), con sus papeles, están en ella; o si tiene 4 cantidades o más
     y todos sus números están en ella, aunque con otros papeles. Una pregunta sin cantidades (las de concepto) se
     compara por su texto: «texto:<enunciado en minúsculas, sin etiquetas>». M.campoElectricoCondensadores.huella(datos)
     da la huella de un ejercicio, con datos = { dados: {…}, pide: {…} } en esos papeles, o con el texto del enunciado. */
  var YA_RESUELTOS = [
    // La escena del campo: Q = 4 nC; a 10, 20 y 30 cm, el campo vale 3,600, 900 y 400 N/C (y las razones entre ellos).
    'E:3600|E:400|E:900|Q:4e-9|r:0.1|r:0.2|r:0.3',
    // La escena del condensador: 10 µF con una pila de 6 V guardan 60 µC.
    'C:0.00001|Q:0.00006|V:6',
    // Las reglas: una carga de 4 µC que siente 0.02 N está en un campo de 5,000 N/C.
    'E:5000|F:0.02|q:0.000004',
    // Las reglas: 100 µF con 9 V guardan 900 µC = 9 × 10⁻⁴ C.
    'C:0.0001|Q:0.0009|V:9',
    // Las reglas y Cuidado: 3 µF y 6 µF dan 2 µF en serie y 9 µF en paralelo.
    'Ce:0.000002|Cs:0.000003|Cs:0.000006',
    'Ce:0.000009|Cp:0.000003|Cp:0.000006',
    // El puente: 1, 2 y 3 µF en paralelo se reparten 30 µC: C_e = 6 µF, V = 5 V, y guardan 5, 10 y 15 µC.
    'Ce:0.000006|Cp:0.000001|Cp:0.000002|Cp:0.000003|Q:0.00003|Qk:0.000005|Qk:0.00001|Qk:0.000015|V:5',
    // Cuidado: 2 nC a 10 cm dan 1,800 N/C, y a 20 cm, 450 N/C; 2 µC a 30 cm dan 2 × 10⁵ N/C (y no 2 × 10⁷).
    'E:1800|E:450|Q:2e-9|r:0.1|r:0.2',
    'E:200000|Q:0.000002|r:0.3',
    // El ejemplo 1: 8 µC a 40 cm dan 4.5 × 10⁵ N/C; una carga de −2 µC ahí siente 0.9 N, hacia la esfera.
    'E:450000|F:0.9|Q:0.000008|q:0.000002|r:0.4',
    // El ejemplo 2: 4 µF y 12 µF en serie con 12 V: C_e = 3 µF, Q = 36 µC, 9 V y 3 V.
    'Ce:0.000003|Cs:0.000004|Cs:0.000012|Q:0.000036|V:12|Vk:3|Vk:9',
    // Las cargas de 1 a 5 µC en el campo parejo de 5,000 N/C: cada µC siente 0.005 N.
    'E:5000|F:0.005|F:0.01|F:0.015|F:0.02|F:0.025|q:0.000001|q:0.000002|q:0.000003|q:0.000004|q:0.000005',
    // 2, 3 y 6 µF en paralelo con 6 V: C_e = 11 µF, y guardan 12, 18 y 36 µC, 66 en total.
    'Ce:0.000011|Cp:0.000002|Cp:0.000003|Cp:0.000006|Q:0.000066|Qk:0.000012|Qk:0.000018|Qk:0.000036|V:6',
    // Los mismos en serie con 12 V: C_e = 1 µF, 12 µC cada uno, y 6, 4 y 2 V.
    'Ce:0.000001|Cs:0.000002|Cs:0.000003|Cs:0.000006|Q:0.000012|V:12|Vk:2|Vk:4|Vk:6',
    // 3 y 6 µF con 9 V: en serie, 18 µC, 6 V y 3 V; en paralelo, 27 y 54 µC, 81 en total.
    'Ce:0.000002|Cs:0.000003|Cs:0.000006|Q:0.000018|V:9|Vk:3|Vk:6',
    'Ce:0.000009|Cp:0.000003|Cp:0.000006|Q:0.000081|Qk:0.000027|Qk:0.000054|V:9'
  ];
  // La hoja de Gil «Física 10 — Electricidad y magnetismo» (examenes-pdf/fisica-10.html) es de la ley de Coulomb. Dos
  // de sus problemas caben en cec-campo leídos con el campo, en los dos sentidos (el campo de una carga, en el lugar de
  // la otra, y la fuerza sobre ésa). El 1 (2 C y 4 C a 30 cm) daría 2 × 10¹¹ N/C, muy arriba de la chispa: ningún
  // generador lo da. Los de la ley de Ohm y la potencia no caben aquí.
  var DE_LA_HOJA = [
    // 3 × 10⁻⁶ C y 4 × 10⁻⁶ C a 50 cm: F = 0.432 N. El campo de la de 3 µC, ahí, 108,000 N/C; el de la de 4 µC, 144,000.
    'E:108000|F:0.432|Q:0.000003|q:0.000004|r:0.5',
    'E:144000|F:0.432|Q:0.000004|q:0.000003|r:0.5',
    // 2 × 10⁻⁶ C a 60 cm, se rechazan con 0.3 N: la otra vale 6 × 10⁻⁶ C. El campo de la de 2 µC, 50,000 N/C; el de la
    // de 6 µC, 150,000 N/C.
    'E:50000|F:0.3|Q:0.000002|q:0.000006|r:0.6',
    'E:150000|F:0.3|Q:0.000006|q:0.000002|r:0.6'
  ];
  // La tarea del cuaderno (examenes-pdf/tarea-campo-electrico-condensadores.html): sus 128 huellas, de
  // excluir-practica.json, para que la práctica no repita sus ejercicios.
  var EN_LA_TAREA = [
    "C:0.0000022|Q:0.0000198|V:9", "C:0.0000022|Q:0.0000264|V:12", "C:0.0000047|Q:0.0000282|V:6",
    "C:0.0000068|Q:0.0000102|V:1.5", "C:0.0000068|Q:0.0000816|V:12", "C:0.000007|Q:0.000063|V:9",
    "C:0.000011|Q:0.000264|V:24", "C:0.000016|Q:0.000096|V:6", "C:0.000018|Q:0.000108|V:6",
    "C:0.000033|Q:0.000297|V:9", "C:0.000035|Q:0.00042|V:12", "C:0.000045|Q:0.00108|V:24",
    "C:0.000068|Q:0.000204|V:3", "C:0.00007|Q:0.000105|V:1.5", "C:0.00009|Q:0.00027|V:3", "C:0.00015|Q:0.00045|V:3",
    "C:0.00033|Q:0.00198|V:6", "C:0.00068|Q:0.00102|V:1.5", "C:5e-7|Q:0.0000045|V:9",
    "Ce:0.000004|Cs:0.000008|Cs:0.000016|Cs:0.000016", "Ce:0.000006|Cp:0.000009|Cp:0.000015|Cs:0.000008",
    "Ce:0.000006|Cs:0.000007|Cs:0.000042", "Ce:0.000009|Cp:0.0000022|Cp:0.0000068",
    "Ce:0.000009|Cp:0.000005|Cp:0.000007|Cs:0.000036|Q:0.000216|V:24",
    "Ce:0.000014|Cs:0.000028|Cs:0.000042|Cs:0.000084", "Ce:0.00001|Cp:0.000003|Cp:0.000017|Cs:0.00002",
    "Ce:0.00001|Cs:0.000014|Cs:0.000035", "Ce:0.000021|Ce:0.0001|Cs:0.00003|Cs:0.00007",
    "Ce:0.00002|Cs:0.000025|Cs:0.0001", "Ce:0.00003|Cp:0.0000033|Cp:0.0000047|Cp:0.000022",
    "Ce:0.00003|Cp:0.000018|Cp:0.000072|Cs:0.000045|Q:0.00018|V:6",
    "Ce:0.00005|Ce:0.0004|Cp:0.0001|Cp:0.0001|Cp:0.0001|Cp:0.0001|Cs:0.0001|Cs:0.0001",
    "Ce:0.000075|Cs:0.00015|Cs:0.00015|Q:0.0018|V:24|Vk:12|Vk:12", "Ce:0.00008|Cp:0.000033|Cp:0.000047",
    "Ce:0.0007|Cp:0.00015|Cp:0.00022|Cp:0.00033",
    "Cp:0.0000015|Cp:0.0000045|Q:0.000018|Qk:0.0000045|Qk:0.0000135|V:3",
    "Cp:0.0000018|Cp:0.000004|Cp:0.0000082|Q:0.000126|Qk:0.0000162|Qk:0.000036|Qk:0.0000738|V:9",
    "Cp:0.000002|Cp:0.000007|Cp:0.000009|Q:0.000216|Qk:0.000024|Qk:0.000084|Qk:0.000108|V:12",
    "Cp:0.000004|Cp:0.000014|Cs:0.000009|Q:0.000036|V:6|Vk:2|Vk:4",
    "Cp:0.000004|Cp:0.000026|Cs:0.00006|Q:0.00024|V:12|Vk:4|Vk:8",
    "Cp:0.000006|Cp:0.000013|Q:0.000114|Qk:0.000036|Qk:0.000078|V:6",
    "Cp:0.000007|Cp:0.000008|Cs:0.00003|Qk:0.000014|Qk:0.000016|V:3|Vk:2",
    "Cp:0.000007|Cp:0.000011|Cp:0.000018|Q:0.000324|Qk:0.000063|Qk:0.000099|Qk:0.000162|V:9",
    "Cp:0.000009|Cp:0.000016|Q:0.000225|Qk:0.000081|Qk:0.000144|V:9",
    "Cp:0.000014|Cp:0.000016|Q:0.00018|Qk:0.000084|Qk:0.000096|V:6",
    "Cp:0.000018|Cp:0.000027|Q:0.000135|Qk:0.000054|Qk:0.000081|V:3",
    "Cp:0.00004|Cp:0.00006|Cs:0.000025|Qk:0.000048|Qk:0.000072|V:6|Vk:1.2",
    "Cs:0.000009|Cs:0.000027|Cs:0.000054|Q:0.000054|V:9|Vk:1|Vk:2|Vk:6",
    "Cs:0.000014|Cs:0.000021|Cs:0.000042|Q:0.000084|V:12|Vk:2|Vk:4|Vk:6",
    "Cs:0.00001|Cs:0.00009|Q:0.000081|V:9|Vk:0.9|Vk:8.1", "Cs:0.00002|Cs:0.00008|Q:0.000096|V:6|Vk:1.2|Vk:4.8",
    "Cs:0.00006|Cs:0.000084|Q:0.00021|V:6|Vk:2.5|Vk:3.5", "E:0.25|E:2500|Q:4e-9|r:0.12",
    "E:10000|E:2500|r:0.08|r:0.16", "E:10000|Q:1.6e-8|r:0.12", "E:10000|Q:9e-9|r:0.09", "E:1000|Q:0.000004|r:6",
    "E:1000|Q:0.000009|r:9", "E:100|E:1600|r:12|r:3", "E:100|Q:2.5e-8|r:1.5", "E:100|Q:9e-9|r:0.9",
    "E:1080|E:120|r:12|r:4", "E:110|F:2.2e-7|q:2e-9", "E:12000|Q:0.000003|r:1.5", "E:120|F:1.8e-7|q:1.5e-9",
    "E:1250000|Q:0.000002|r:0.12", "E:12500|Q:0.000002|r:1.2", "E:125|F:0.0000015|q:1.2e-8",
    "E:1400|F:0.0000098|q:7e-9", "E:140|F:4.2e-7|q:3e-9", "E:1500|Q:0.000006|r:6", "E:1600|E:6400|r:0.04|r:0.08",
    "E:1600|F:0.000008|q:5e-9", "E:1600|F:0.000048|q:3e-8", "E:18000|F:0.036|q:0.000002",
    "E:20000|E:320000|r:0.05|r:0.2", "E:20000|F:0.00003|Q:0.000005|q:1.5e-9|r:1.5", "E:20000|Q:1.8e-8|r:0.09",
    "E:2000|E:500|r:1.2|r:2.4", "E:2000|E:8000|r:0.09|r:0.18", "E:2100|E:4200|E:8400|r:1.5|r:3",
    "E:225000|Q:0.000004|r:0.4", "E:22500|Q:0.0000016|r:0.8", "E:2250|Q:0.000004|r:4", "E:225|Q:4e-9|r:0.4",
    "E:24000|Q:0.000006|r:1.5", "E:2500000|E:40000000|Q:0.000004|r:0.03|r:0.12", "E:2500|Q:9e-9|r:0.18",
    "E:2520|Q:0.000007|r:5", "E:25|E:50000|Q:0.000008|q:4e-9|r:1.2", "E:27000|E:3000|r:0.09|r:0.27",
    "E:28000|F:0.000224|q:8e-9", "E:2800|E:700|r:1|r:2", "E:3200|F:0.0000192|q:6e-9", "E:350000|F:2.8|q:0.000008",
    "E:35000|F:0.07|q:0.000002", "E:35000|F:0.21|q:0.000006", "E:360000|E:90000|r:0.12|r:0.24",
    "E:37500|Q:0.000006|r:1.2", "E:3750|Q:6e-9|r:0.12", "E:45000|Q:8e-9|r:0.04", "E:4500|E:500|r:0.07|r:0.21",
    "E:4500|E:500|r:2.5|r:7.5", "E:4500|Q:0.000008|r:4", "E:500|Q:0.000002|r:6", "E:625000|Q:0.000001|r:0.12",
    "E:6250|F:0.0000125|Q:0.000001|q:2e-9|r:1.2", "E:640000|F:5.76|q:0.000009", "E:65000|F:0.00026|q:4e-9",
    "E:70000|F:0.21|q:0.000003", "E:7000|F:0.000063|q:9e-9", "E:72000|F:0.36|q:0.000005",
    "E:7200|E:800|r:0.06|r:0.18", "E:7200|E:800|r:1|r:3", "E:750000|F:0.00225|q:3e-9", "E:840000|F:0.00336|q:4e-9",
    "V1:3|V2:24",
    "texto:abres un condensador viejo y encuentras, entre sus dos placas, una hoja delgada de plástico. ¿para qué está ahí?",
    "texto:al acercar el dedo a una perilla de metal en un día seco, salta una chispa antes de tocarla. ¿qué campo hubo en el aire, por lo menos?",
    "texto:cambias un condensador por otro con placas del doble de área, conectado a la misma pila. ¿guarda más o menos carga?",
    "texto:el campo en un punto apunta hacia el norte. ¿hacia dónde empuja a un protón que pones ahí?",
    "texto:el flash de una cámara tarda unos segundos en estar listo y después destella de golpe. ¿qué pasa en esos segundos?",
    "texto:en algunos teclados, al presionar una tecla se acercan dos placas de metal. ¿qué cambia, la capacitancia o el voltaje de la pila?",
    "texto:entre las placas de un condensador, el campo va de la placa de arriba a la de abajo. ¿cuál placa tiene la carga positiva?",
    "texto:explicó así cómo se carga un condensador: «los electrones brincan por el aire de en medio, de una placa a la otra».",
    "texto:la pantalla de tu celular sabe dónde la tocas aunque no la aprietes. ¿qué cambia cuando acercas el dedo?",
    "texto:mientras se carga un condensador, ¿cruzan electrones el hueco entre sus placas?",
    "texto:un electrón está donde el campo apunta hacia el este. ¿hacia dónde lo empuja la fuerza?"
  ];

  function plano(html) {
    return String(html || '').replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<\/?sub>/g, '').replace(/<[^>]+>/g, ' ')
      .replace(/[  ]/g, ' ').replace(/−/g, '-').replace(/\s+/g, ' ');
  }
  function claveTexto(html) { return 'texto:' + plano(html).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function valor(v) { return typeof v === 'number' ? String(Number(Math.abs(v).toPrecision(6))) : String(v); }
  // Junta los datos y lo que se pide; un mismo papel puede salir en los dos (dos campos, dos voltajes).
  function junta(a, b) {
    var out = {};
    [a, b].forEach(function (o) {
      Object.keys(o || {}).forEach(function (k) {
        if (o[k] === undefined || o[k] === null) return;
        out[k] = (out[k] || []).concat(o[k]);
      });
    });
    return out;
  }
  function cantidades(d) {
    var out = [];
    Object.keys(d || {}).forEach(function (k) {
      if (d[k] === undefined || d[k] === null) return;
      [].concat(d[k]).forEach(function (v) { out.push(k + ':' + valor(v)); });
    });
    return out.sort();
  }
  function huella(d) {
    if (typeof d === 'string') return claveTexto(d);
    return cantidades(d && (d.dados || d.pide) ? junta(d.dados, d.pide) : d).join('|');
  }
  var LISTAS = YA_RESUELTOS.concat(DE_LA_HOJA, EN_LA_TAREA);
  var RESUELTOS = LISTAS.filter(function (k) { return k.indexOf('texto:') !== 0; }).map(function (k) { return k.split('|'); });
  var NUMEROS = RESUELTOS.map(function (e) { return e.map(function (c) { return c.split(':')[1]; }); });
  var TEXTOS = {};
  LISTAS.forEach(function (k) { if (k.indexOf('texto:') === 0) TEXTOS[k] = true; });
  // ¿Están todas las de «lista» en la entrada (contando las repetidas)?
  function dentro(lista, entrada) {
    var resto = entrada.slice();
    return lista.every(function (c) { var i = resto.indexOf(c); if (i < 0) return false; resto.splice(i, 1); return true; });
  }
  function repite(p) {
    if (TEXTOS[claveTexto(p.en)]) return true;
    var todas = cantidades(junta(p.dados, p.pide));
    if (!todas.length) return false;
    var nums = todas.map(function (c) { return c.split(':')[1]; });
    return RESUELTOS.some(function (e, i) {
      if (dentro(todas, e)) return true;
      return nums.length >= 4 && dentro(nums, NUMEROS[i]);
    });
  }

  /* ---------- De cabeza ----------
     Toda cuenta de los pasos sale sin calculadora; si no, el ejercicio se descarta (en intenta). Sin el punto, los ceros
     y la potencia de 10, una multiplicación es de cabeza si un factor es de hasta 5 y el otro de hasta tres cifras
     (5 × 225), o uno es de hasta 12 y el otro de hasta 100 (9 × 47), o los dos son de hasta 20 (16 × 15), o se parte en
     25 × 4 o en 5 × 2 hasta llegar a eso (225 × 16 es 9 × 4 · 100). Una división n/d = c, si d × c es de cabeza y c
     tiene a lo más tres cifras. Se revisan los pasos tal como los verá el alumno: las fracciones con un número arriba y
     uno abajo (también en notación científica), los productos entre paréntesis, (9 × 10⁹)(4 × 10⁻⁹), las cadenas
     a × b × c y los cuadrados. */
  function mantisa(x) {
    if (!isFinite(x) || x === 0) return 0;
    return Number(Math.abs(x).toExponential(10).split('e')[0].replace('.', '').replace(/0+$/, ''));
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
  // n/d = c sale de cabeza.
  function divCabeza(n, d) { var c = r12(n / d); return isFinite(c) && c > 0 && cifras(c) <= 3 && porCabeza(d, c); }
  var NUM = '\\d[\\d,]*(?:\\.\\d+)?(?: × 10<sup>' + MENOS + '?\\d+</sup>)?';
  function valorDe(s) {
    var m = String(s).match(new RegExp('^([\\d,]+(?:\\.\\d+)?)(?: × 10<sup>(' + MENOS + '?)(\\d+)</sup>)?$'));
    if (!m) return NaN;
    var v = Number(m[1].replace(/,/g, ''));
    return m[3] === undefined ? v : r12(v * Math.pow(10, (m[2] ? -1 : 1) * Number(m[3])));
  }
  function deCabeza(q) {
    var ok = true;
    var h = (q.pasos || []).join(' ').replace(/ /g, ' ').replace(/<\/?(?:b|i)>/g, '');
    h.replace(new RegExp('<span class="fr"><span class="fr__n(?: fr__n--par)?">(' + NUM + ')</span><span class="fr__d(?: fr__d--par)?">(' + NUM + ')</span></span>', 'g'), function (t, n, d) {
      var nn = valorDe(n), dd = valorDe(d);
      if (!(nn === 1 || divCabeza(nn, dd))) ok = false;
      return t;
    });
    h.replace(new RegExp('\\((' + NUM + ')\\)\\((' + NUM + ')\\)', 'g'), function (t, a, b) {
      if (!porCabeza(valorDe(a), valorDe(b))) ok = false;
      return t;
    });
    h.replace(new RegExp('\\((' + NUM + ')\\)<sup>2</sup>', 'g'), function (t, a) {
      if (!porCabeza(valorDe(a), valorDe(a))) ok = false;
      return t;
    });
    var t = h.replace(/<(?!\/?sup>)[^>]+>/g, ' ');
    var cadena = new RegExp('(?:^|[^\\d.,])(' + NUM + '(?: × ' + NUM + ')+)', 'g'), m;
    while ((m = cadena.exec(t))) {
      var fs = m[1].split(/ × (?!10<sup>)/).map(valorDe);
      for (var i = 1, acum = fs[0]; i < fs.length; acum = r12(acum * fs[i]), i++) if (!porCabeza(acum, fs[i])) ok = false;
    }
    return ok;
  }

  /* ---------- Armar ---------- */
  function clave(h) { return plano(h).replace(/≈/g, '').replace(/\s+/g, ' ').trim(); }
  // Las falsas que se pueden ofrecer: sin repetirse ni repetir la correcta.
  function unicas(q) {
    var vistas = {}, out = [];
    vistas[clave(q.ok)] = true;
    (q.falsas || []).forEach(function (f) {
      if (!f || f.h === undefined || f.h === null) return;
      var h = clave(f.h);
      if (!vistas[h]) { vistas[h] = true; out.push(f); }
    });
    return out;
  }
  function suficientes(q) { return unicas(q).length >= 3; }
  function cabeEnReto(q) {
    if (plano(q.en).trim().length > 120) return false;
    if (plano(q.ok).trim().length > 45) return false;
    if (unicas(q).some(function (f) { return plano(f.h).trim().length > 45; })) return false;
    return plano((q.pasos || []).join(' ')).trim().length <= 170;
  }
  function arma(q, tema) {
    return F.armar(pega(q.en), q.ok, unicas(q), {
      ask: q.ask || 'Resuelve', tema: tema, pasos: q.pasos || [], texto: true,
      datos: Object.assign({}, q.datos, { dados: q.dados, pide: q.pide })
    });
  }
  // Primero se escoge el tipo y se insiste con él, para que cada tipo salga con la misma frecuencia aunque unos
  // encuentren números de cabeza más rápido que otros; si en 2,000 intentos no da, cualquiera.
  function intenta(fns, tema, nivel) {
    var p = null, respaldo = null, q, fn = de(fns);
    for (var i = 0; i < 4000; i++) {
      q = (i < 2000 ? fn : de(fns))();
      if (!q || !suficientes(q) || !deCabeza(q)) continue;
      if (nivel === 2 && !cabeEnReto(q)) continue;
      if (!repite(q)) { p = q; break; }
      respaldo = respaldo || q;
    }
    return arma(p || respaldo, tema);
  }
  function nivelValido(n) { return n === 2 || n === 3 ? n : 1; }

  /* ==================================================================
     El campo: E = F/q, F = qE y E = KQ/r²
     ================================================================== */
  var CARGAS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  var CM = [1, 2, 3, 5, 6, 10, 15, 20, 30, 50, 60];
  var METROS = [0.1, 0.2, 0.3, 0.5, 0.6, 1, 2, 3];
  var E_MANT = [1, 1.2, 1.5, 2, 2.5, 3, 4, 4.5, 5, 6, 8, 9];
  // Un campo redondo, de 100 N/C a 3 × 10⁶ N/C.
  function unCampo() {
    var e = r12(de(E_MANT) * Math.pow(10, 2 + Math.floor(Math.random() * 5)));
    return e <= CHISPA ? e : null;
  }
  function mkQ(a, u, s) { return { a: a, u: u, s: s || 1, q: r12(a * Math.pow(10, expDe(u))) }; }
  function unaCarga(u) { return mkQ(de(CARGAS), u || (Math.random() < 0.5 ? UC : 'nC')); }
  function conSigno(c) { return mkQ(c.a, c.u, Math.random() < 0.5 ? -1 : 1); }
  function qTxt(c) { return con((c.s < 0 ? MENOS : '') + fmt(c.a), c.u); }
  function enU(c) { return c.u === UC ? 'uC' : 'nC'; }
  function campoDe(q, r) { return r12(K * q / (r * r)); }
  // El campo de q a r, si se hace de cabeza y no hace chispa: K·q es 9 × a, y luego se divide entre r².
  function campoBueno(q, r) {
    var e = campoDe(q, r);
    return e >= 10 && e <= CHISPA && limpio(e, 'NC') && divCabeza(r12(K * q), r12(r * r)) ? e : null;
  }
  // Una fuerza creíble sobre una carga de prueba, que se hace de cabeza.
  function fuerzaBuena(q, e) {
    var f = r12(q * e);
    return f >= 1e-8 && f <= 50 && limpio(f, 'N') && porCabeza(q, e) ? f : null;
  }
  // Los errores del campo de una carga.
  function falsasKQ(c, cm, e, conv, kq) {
    var r = r12(cm / 100), bien = iE + ' = ' + fr(iK + iQ, iR2) + ' = ' + txt(e, 'NC');
    var L = [
      fal(e * r, 'NC', 'Falta elevar la distancia al cuadrado: se divide entre ' + iR2 + ' = ' + fmt(r * r) + ', no entre ' + ir + '.'),
      fal(e * r / 2, 'NC', iR2 + ' es ' + ir + ' × ' + ir + ': (' + fmt(r) + ')<sup>2</sup> = ' + fmt(r * r) + ', no ' + fmt(r) + ' × 2.'),
      fal(e / K, 'NC', 'Falta multiplicar por ' + iK + ' = ' + K_TXT + '.'),
      fal(kq * r * r, 'NC', 'Se divide entre ' + iR2 + ', no se multiplica: ' + bien + '.')
    ].concat(deslices(e, 'NC', bien));
    if (conv) {
      L.push(fal(e / Math.pow(10, expDe(c.u)), 'NC', 'Pasa la carga a coulombs antes de usar ' + iK + ': ' + cortaQ(c) + '.'));
      L.push(fal(e * 1e-4, 'NC', 'Pasa la distancia a metros: ' + cortaR(cm) + ', y ' + iR2 + ' = ' + fmt(r * r) + '.'));
    }
    return L;
  }
  // Nivel 1 (en C) y 2 (en µC o nC) · E = F/q.
  function caEFq(conv) {
    return function () {
      var c = unaCarga(), e = unCampo(); if (!e) return null;
      var f = fuerzaBuena(c.q, e); if (!f) return null;
      var dicho = conv ? qTxt(c) : txt(c.q, 'C');
      var en = de([
        'Una carga de prueba de ' + dicho + ' siente una fuerza de ' + txt(f, 'N') + '. ¿Cuánto vale el campo eléctrico ahí?',
        'En un punto, una carga de ' + dicho + ' siente una fuerza de ' + txt(f, 'N') + '. ¿Cuánto vale el campo en ese punto?',
        iq + ' = ' + dicho + ' y ' + iF + ' = ' + txt(f, 'N') + '. ¿Cuánto vale ' + iE + '?'
      ]);
      var bien = iE + ' = ' + fr(iF, iq) + ' = ' + txt(e, 'NC');
      var falsas = [
        fal(f * c.q, 'NC', 'Se divide la fuerza entre la carga, no se multiplica: ' + bien + '.'),
        fal(c.q / f, 'NC', 'Volteaste la fracción: ' + iE + ' = ' + fr(iF, iq) + ', con la fuerza arriba.')
      ].concat(deslices(e, 'NC', bien));
      if (conv) falsas.push(fal(f / c.a, 'NC', 'Pasa la carga a coulombs: ' + cortaQ(c) + '.'));
      var pasos = (conv ? ['Convierte: ' + cortaQ(c) + '.'] : []).concat([
        iE + ' = ' + fr(iF, iq) + ' = ' + fr(numTxt(f), sci(c.q)) + ' = <b>' + txt(e, 'NC') + '</b>.']);
      return {
        en: en, ok: txt(e, 'NC'), falsas: falsas, pasos: pasos, ask: 'El campo',
        datos: { tipo: conv ? 'E=F/q µ' : 'E=F/q', ley: 'campo', u: 'N/C', resp: e, x: { q: c.q, F: f, E: e } },
        dados: { q: c.q, F: f }, pide: { E: e }
      };
    };
  }
  // F = qE.
  function caFqE(conv) {
    return function () {
      var c = unaCarga(), e = unCampo(); if (!e) return null;
      var f = fuerzaBuena(c.q, e); if (!f) return null;
      var dicho = conv ? qTxt(c) : txt(c.q, 'C');
      var en = de([
        'En un punto, el campo eléctrico vale ' + txt(e, 'NC') + '. ¿Qué fuerza siente una carga de ' + dicho + ' puesta ahí?',
        'Una carga de ' + dicho + ' está en un campo de ' + txt(e, 'NC') + '. ¿Qué fuerza siente?',
        iE + ' = ' + txt(e, 'NC') + ' y ' + iq + ' = ' + dicho + '. ¿Cuánto vale ' + iF + '?'
      ]);
      var bien = iF + ' = ' + iq + iE + ' = ' + txt(f, 'N');
      var falsas = [
        fal(e / c.q, 'N', 'Se multiplica la carga por el campo, no se divide: ' + bien + '.'),
        fal(c.q / e, 'N', 'Se multiplica la carga por el campo: ' + bien + '.')
      ].concat(deslices(f, 'N', bien));
      if (conv) falsas.push(fal(c.a * e, 'N', 'Pasa la carga a coulombs: ' + cortaQ(c) + '.'));
      var pasos = (conv ? ['Convierte: ' + cortaQ(c) + '.'] : []).concat([
        iF + ' = ' + iq + iE + ' = (' + sci(c.q) + ')(' + numTxt(e) + ') = <b>' + txt(f, 'N') + '</b>.']);
      return {
        en: en, ok: txt(f, 'N'), falsas: falsas, pasos: pasos, ask: 'La fuerza',
        datos: { tipo: conv ? 'F=qE µ' : 'F=qE', ley: 'campo', u: 'N', resp: f, x: { q: c.q, F: f, E: e } },
        dados: { q: c.q, E: e }, pide: { F: f }
      };
    };
  }
  // E = KQ/r²: nivel 1, en C y m; nivel 2, en µC o nC y cm.
  function caKQ(conv) {
    return function () {
      var c = unaCarga(), cm, r;
      if (conv) { cm = de(CM); r = r12(cm / 100); } else { r = de(METROS); cm = r12(r * 100); }
      var e = campoBueno(c.q, r); if (!e) return null;
      var Qd = conv ? qTxt(c) : txt(c.q, 'C'), rd = conv ? txt(cm, 'cm') : txt(r, 'm');
      var kq = r12(K * c.q);
      var en = de([
        '¿Cuánto vale el campo eléctrico a ' + rd + ' de una carga de ' + Qd + '?',
        cm >= 3 ? 'Una esfera tiene una carga de ' + Qd + '. ¿Cuánto vale su campo a ' + rd + ' de su centro?'
          : 'Una carga de ' + Qd + ' está en el aire. ¿Cuánto vale su campo a ' + rd + ' de ella?',
        iQ + ' = ' + Qd + ' y ' + ir + ' = ' + rd + '. ¿Cuánto vale ' + iE + '?'
      ]);
      var pasos = conv
        ? ['Convierte: ' + cortaQ(c) + ' y ' + cortaR(cm) + '.',
          iE + ' = ' + fr(iK + iQ, iR2) + ' = ' + fr('(' + K_TXT + ')(' + sci(c.q) + ')', fmt(r * r)) + ' = ' + fr(numTxt(kq), fmt(r * r)) + ' = <b>' + txt(e, 'NC') + '</b>.']
        : [iK + iQ + ' = (' + K_TXT + ')(' + sci(c.q) + ') = ' + numTxt(kq) + '.',
          iR2 + ' = (' + fmt(r) + ')<sup>2</sup> = ' + fmt(r * r) + '.',
          iE + ' = ' + fr(iK + iQ, iR2) + ' = ' + fr(numTxt(kq), fmt(r * r)) + ' = <b>' + txt(e, 'NC') + '</b>.'];
      return {
        en: en, ok: txt(e, 'NC'), falsas: falsasKQ(c, cm, e, conv, kq), pasos: pasos, ask: 'El campo',
        datos: { tipo: conv ? 'E=KQ/r² µ' : 'E=KQ/r²', ley: 'coulomb', u: 'N/C', resp: e, x: { Q: c.q, r: r, E: e } },
        dados: { Q: c.q, r: r }, pide: { E: e }
      };
    };
  }
  // Nivel 1 · al doble, al triple, a la mitad o a la tercera parte de la distancia.
  function caRazon() {
    var c = unaCarga(), cm1 = de(CM), n = de([2, 3, 2, 3, 0.5, 1 / 3]);
    var cm2 = r12(cm1 * n);
    if (!exacto(cm2, 0) || cm2 < 1 || cm2 > 180) return null;
    var e1 = campoBueno(c.q, cm1 / 100), e2 = campoBueno(c.q, cm2 / 100);
    if (!e1 || !e2) return null;
    var lejos = n > 1, m = lejos ? n : Math.round(1 / n), mm = m * m;
    var en = de([
      'A ' + txt(cm1, 'cm') + ' de una carga, su campo vale ' + txt(e1, 'NC') + '. ¿Cuánto vale a ' + txt(cm2, 'cm') + '?',
      'El campo de una carga vale ' + txt(e1, 'NC') + ' a ' + txt(cm1, 'cm') + ' de ella. ¿Cuánto vale a ' + txt(cm2, 'cm') + '?'
    ]);
    var dice = lejos
      ? (m === 2 ? 'Al doble de distancia, ' + iR2 + ' es 4 veces mayor: el campo es la cuarta parte' : 'Al triple de distancia, ' + iR2 + ' es 9 veces mayor: el campo es la novena parte')
      : (m === 2 ? 'A la mitad de la distancia, ' + iR2 + ' es la cuarta parte: el campo es 4 veces mayor' : 'A la tercera parte de la distancia, ' + iR2 + ' es la novena parte: el campo es 9 veces mayor');
    var cuad = 'El campo va con el cuadrado de la distancia: ' + m + ' × ' + m + ' = ' + mm + ', no ' + m + '.';
    var falsas = lejos ? [
      fal(e1 / m, 'NC', cuad),
      fal(e1 * mm, 'NC', 'Al revés: más lejos, el campo es más débil.'),
      fal(e1 * m, 'NC', 'Más lejos, el campo es más débil, y va con el cuadrado: ' + mm + ' veces menos.'),
      fal(e1, 'NC', 'El campo cambia con la distancia.')
    ] : [
      fal(e1 * m, 'NC', cuad),
      fal(e1 / mm, 'NC', 'Al revés: más cerca, el campo es más fuerte.'),
      fal(e1 / m, 'NC', 'Más cerca, el campo es más fuerte, y va con el cuadrado: ' + mm + ' veces más.'),
      fal(e1, 'NC', 'El campo cambia con la distancia.')
    ];
    var pasos = [dice + '.', iE + ' = ' + (lejos ? fr(numTxt(e1), String(mm)) : numTxt(e1) + ' × ' + mm) + ' = <b>' + txt(e2, 'NC') + '</b>.'];
    return {
      en: en, ok: txt(e2, 'NC'), falsas: falsas, pasos: pasos, ask: 'El campo',
      datos: { tipo: 'razón', ley: 'razon', u: 'N/C', resp: e2, x: { Q: c.q, r: [cm1 / 100, cm2 / 100], E: [e1, e2] } },
      dados: { r: [r12(cm1 / 100), r12(cm2 / 100)], E: e1 }, pide: { E: e2 }
    };
  }
  // Nivel 2 · la fuerza y su sentido en un campo que apunta a un lado.
  var LADOS = [['hacia la derecha', 'hacia la izquierda'], ['hacia arriba', 'hacia abajo']];
  function caLado() {
    var c = conSigno(unaCarga()), e = unCampo(); if (!e) return null;
    var f = fuerzaBuena(c.q, e); if (!f) return null;
    var dos = de(LADOS), i = Math.random() < 0.5 ? 0 : 1, ladoE = dos[i], otro = dos[1 - i];
    var lado = c.s > 0 ? ladoE : otro, mal = c.s > 0 ? otro : ladoE;
    var en = 'En un punto, el campo vale ' + txt(e, 'NC') + ', ' + ladoE + '. ¿Qué fuerza siente ahí una carga de ' + qTxt(c) + '?';
    var bien = iF + ' = ' + iq + iE + ' = ' + txt(f, 'N');
    var falsas = [
      { h: txt(f, 'N') + ', ' + mal, err: c.s > 0 ? 'Una carga positiva siente la fuerza hacia donde apunta el campo.' : 'Una carga negativa siente la fuerza al revés del campo.' },
      conLado(fal(e / c.q, 'N', 'Se multiplica la carga por el campo, no se divide: ' + bien + '.'), lado),
      conLado(fal(c.a * e, 'N', 'Pasa la carga a coulombs: ' + cortaQ(c) + '.'), lado)
    ].concat(deslices(f, 'N', bien).map(function (x) { return conLado(x, lado); }));
    var pasos = ['Convierte: ' + cortaQ(c) + '.', iF + ' = ' + iq + iE + ' = (' + sci(c.q) + ')(' + numTxt(e) + ') = ' + txt(f, 'N') + '.',
      (c.s > 0 ? 'Es positiva: va con el campo, <b>' : 'Es negativa: va al revés del campo, <b>') + txt(f, 'N') + ', ' + lado + '</b>.'];
    return {
      en: en, ok: txt(f, 'N') + ', ' + lado, falsas: falsas, pasos: pasos, ask: 'La fuerza y su sentido',
      datos: { tipo: 'sentido', ley: 'campo', u: 'N', resp: f, lado: lado, x: { q: c.q, F: f, E: e } },
      dados: { q: c.q, E: e }, pide: { F: f }
    };
  }
  // Nivel 2 · el campo de la Tierra: de 100 a 150 N/C, hacia abajo.
  var E_TIERRA = [100, 120, 125, 130, 150];
  function caTierra() {
    var c = conSigno(unaCarga('nC')), e = de(E_TIERRA);
    var f = fuerzaBuena(c.q, e); if (!f) return null;
    var lado = c.s > 0 ? 'hacia abajo' : 'hacia arriba', mal = c.s > 0 ? 'hacia arriba' : 'hacia abajo';
    var en = 'Cerca del suelo, el campo de la Tierra es de ' + txt(e, 'NC') + ', hacia abajo. ¿Qué fuerza siente una bolita con ' + qTxt(c) + '?';
    var bien = iF + ' = ' + iq + iE + ' = ' + txt(f, 'N');
    var falsas = [
      { h: txt(f, 'N') + ', ' + mal, err: c.s > 0 ? 'Una carga positiva va hacia donde apunta el campo: hacia abajo.' : 'Una carga negativa va al revés del campo: hacia arriba.' },
      conLado(fal(c.a * e, 'N', 'Pasa la carga a coulombs: ' + cortaQ(c) + '.'), lado),
      conLado(fal(e / c.q, 'N', 'Se multiplica la carga por el campo, no se divide: ' + bien + '.'), lado)
    ].concat(deslices(f, 'N', bien).map(function (x) { return conLado(x, lado); }));
    var pasos = ['Convierte: ' + cortaQ(c) + '.', iF + ' = ' + iq + iE + ' = (' + sci(c.q) + ')(' + fmt(e) + ') = ' + txt(f, 'N') + '.',
      (c.s > 0 ? 'Es positiva: va con el campo, <b>' : 'Es negativa: va al revés del campo, <b>') + lado + '</b>.'];
    return {
      en: en, ok: txt(f, 'N') + ', ' + lado, falsas: falsas, pasos: pasos, ask: 'La fuerza y su sentido',
      datos: { tipo: 'Tierra', ley: 'campo', u: 'N', resp: f, lado: lado, x: { q: c.q, F: f, E: e } },
      dados: { q: c.q, E: e }, pide: { F: f }
    };
  }
  // Nivel 2 · el campo de una esfera donde está una carga de prueba: va la carga que crea el campo.
  function caCual() {
    var Q = unaCarga(), q = unaCarga(), cm = de(CM.filter(function (x) { return x >= 3; })), r = r12(cm / 100);
    if (Q.q === q.q) return null;
    var e = campoBueno(Q.q, r); if (!e) return null;
    var kq = r12(K * Q.q);
    var en = 'Una esfera con ' + qTxt(Q) + ' está a ' + txt(cm, 'cm') + ' de una carga de prueba de ' + qTxt(q) + '. ¿Cuánto vale el campo de la esfera ahí?';
    var falsas = [
      fal(campoDe(q.q, r), 'NC', 'Usaste la carga de prueba. En ' + iE + ' = ' + fr(iK + iQ, iR2) + ' va la que crea el campo: la de la esfera.'),
      fal(r12(e * q.q), 'NC', 'Ésa es la fuerza sobre la carga de prueba, ' + iF + ' = ' + iq + iE + '. El campo no lleva la carga de prueba.')
    ].concat(falsasKQ(Q, cm, e, true, kq));
    var pasos = ['La esfera crea el campo: ' + cortaQ(Q) + ', y ' + cortaR(cm) + '.',
      iE + ' = ' + fr(iK + iQ, iR2) + ' = ' + fr('(' + K_TXT + ')(' + sci(Q.q) + ')', fmt(r * r)) + ' = <b>' + txt(e, 'NC') + '</b>.'];
    return {
      en: en, ok: txt(e, 'NC'), falsas: falsas, pasos: pasos, ask: 'El campo',
      datos: { tipo: 'cuál carga', ley: 'coulomb', u: 'N/C', resp: e, x: { Q: Q.q, r: r, E: e } },
      dados: { Q: Q.q, q: q.q, r: r }, pide: { E: e }
    };
  }
  // Nivel 3 · la carga que crea el campo: Q = Er²/K.
  function caQde() {
    var c = unaCarga(), cm = de(CM.filter(function (x) { return x >= 3; })), r = r12(cm / 100);
    var e = campoBueno(c.q, r); if (!e) return null;
    var er2 = r12(e * r * r);
    if (!porCabeza(e, r * r)) return null;
    var u = c.u, tu = enU(c);
    var en = de([
      'A ' + txt(cm, 'cm') + ' del centro de una esfera cargada, el campo vale ' + txt(e, 'NC') + '. ¿Qué carga tiene la esfera, en ' + u + '?',
      'El campo de una carga vale ' + txt(e, 'NC') + ' a ' + txt(cm, 'cm') + ' de ella. ¿Cuánto vale la carga, en ' + u + '?'
    ]);
    var bienQ = iQ + ' = ' + fr(iE + iR2, iK);
    var falsas = [
      fal(c.a / r, tu, 'Falta elevar la distancia al cuadrado: ' + bienQ + ', con ' + iR2 + ' = ' + fmt(r * r) + '.', true),
      fal(c.a * 1e4, tu, 'Pasa la distancia a metros: ' + cortaR(cm) + '.'),
      { h: con(sci(c.q), u), err: 'Eso está en coulombs: ' + txt(c.q, 'C') + ' = ' + con(fmt(c.a), u) + '.' },
      fal(c.a * 1000, tu, 'Un ' + UC + ' es ' + pot(-6) + NB + 'C y un nC, ' + pot(-9) + NB + 'C: ' + txt(c.q, 'C') + ' = ' + con(fmt(c.a), u) + '.')
    ].concat(deslices(c.a, tu, iQ + ' = ' + con(fmt(c.a), u)));
    var pasos = [bienQ + ', con ' + cortaR(cm) + '.',
      iQ + ' = ' + fr('(' + numTxt(e) + ')(' + fmt(r * r) + ')', K_TXT) + ' = ' + fr(numTxt(er2), K_TXT) + ' = ' + txt(c.q, 'C') + ' = <b>' + con(fmt(c.a), u) + '</b>.'];
    return {
      en: en, ok: con(fmt(c.a), u), falsas: falsas, pasos: pasos, ask: 'La carga',
      datos: { tipo: 'Q', ley: 'coulomb', u: u, resp: c.a, x: { Q: c.q, r: r, E: e } },
      dados: { r: r, E: e }, pide: { Q: c.q }
    };
  }
  // Nivel 3 · la distancia: r² = KQ/E.
  function caRde() {
    var c = unaCarga(), cm = de([3, 5, 6, 10, 15, 20, 30, 50, 60]), r = r12(cm / 100);
    var e = campoBueno(c.q, r); if (!e) return null;
    var kq = r12(K * c.q), r2 = r12(r * r), enMetros = Math.random() < 0.5;
    var tu = enMetros ? 'm' : 'cm', ok = enMetros ? txt(r, 'm') : txt(cm, 'cm');
    var en = '¿A qué distancia, en ' + (enMetros ? 'metros' : 'centímetros') + ', el campo de una carga de ' + qTxt(c) + ' vale ' + txt(e, 'NC') + '?';
    var falsas = enMetros ? [
      fal(r2, 'm', 'Eso es ' + iR2 + '. Falta sacar la raíz: ' + ir + ' = √' + fmt(r2) + ' = ' + txt(r, 'm') + '.'),
      fal(cm, 'm', 'Ésos son centímetros: ' + txt(r, 'm') + ' = ' + txt(cm, 'cm') + '.'),
      fal(r12(1 / r), 'm', 'Volteaste el despeje: ' + iR2 + ' = ' + fr(iK + iQ, iE) + '.', true)
    ].concat(deslices(r, 'm', ir + ' = √' + fmt(r2) + ' = ' + txt(r, 'm'))) : [
      fal(r12(r2 * 100), 'cm', 'Falta sacar la raíz: ' + iR2 + ' = ' + fmt(r2) + ' m², así que ' + ir + ' = √' + fmt(r2) + ' = ' + txt(r, 'm') + '.'),
      fal(r, 'cm', 'Ésos son metros: ' + txt(r, 'm') + ' = ' + txt(cm, 'cm') + '.'),
      fal(r12(100 / r), 'cm', 'Volteaste el despeje: ' + iR2 + ' = ' + fr(iK + iQ, iE) + '.', true)
    ].concat(deslices(cm, 'cm', ir + ' = √' + fmt(r2) + ' = ' + txt(r, 'm') + ' = ' + txt(cm, 'cm')));
    var pasos = ['Convierte: ' + cortaQ(c) + '.',
      iR2 + ' = ' + fr(iK + iQ, iE) + ' = ' + fr(numTxt(kq), numTxt(e)) + ' = ' + fmt(r2) + '.',
      ir + ' = √' + fmt(r2) + ' = ' + (enMetros ? '<b>' + txt(r, 'm') + '</b>.' : txt(r, 'm') + ' = <b>' + txt(cm, 'cm') + '</b>.')];
    return {
      en: en, ok: ok, falsas: falsas, pasos: pasos, ask: 'La distancia',
      datos: { tipo: 'r ' + tu, ley: 'coulomb', u: tu, resp: enMetros ? r : cm, x: { Q: c.q, r: r, E: e } },
      dados: { Q: c.q, E: e }, pide: { r: r }
    };
  }
  // Nivel 3 · la carga de prueba: q = F/E.
  function caqDe() {
    var c = unaCarga(), e = unCampo(); if (!e) return null;
    var f = fuerzaBuena(c.q, e); if (!f) return null;
    if (!divCabeza(f, e)) return null;
    var u = c.u, tu = enU(c);
    var en = de([
      'En un campo de ' + txt(e, 'NC') + ', una carga siente una fuerza de ' + txt(f, 'N') + '. ¿Cuánto vale la carga, en ' + u + '?',
      'Una carga siente ' + txt(f, 'N') + ' donde el campo vale ' + txt(e, 'NC') + '. ¿Cuánto vale, en ' + u + '?'
    ]);
    var falsas = [
      { h: con(sci(c.q), u), err: 'Eso está en coulombs: ' + txt(c.q, 'C') + ' = ' + con(fmt(c.a), u) + '.' },
      fal(c.a * 1000, tu, 'Un ' + UC + ' es ' + pot(-6) + NB + 'C y un nC, ' + pot(-9) + NB + 'C: ' + txt(c.q, 'C') + ' = ' + con(fmt(c.a), u) + '.'),
      fal(c.a / 1000, tu, 'Un ' + UC + ' es ' + pot(-6) + NB + 'C y un nC, ' + pot(-9) + NB + 'C: ' + txt(c.q, 'C') + ' = ' + con(fmt(c.a), u) + '.')
    ].concat(deslices(c.a, tu, iq + ' = ' + fr(iF, iE) + ' = ' + txt(c.q, 'C')));
    var pasos = [iq + ' = ' + fr(iF, iE) + ' = ' + fr(numTxt(f), numTxt(e)) + ' = ' + txt(c.q, 'C') + '.', 'En ' + u + ': <b>' + con(fmt(c.a), u) + '</b>.'];
    return {
      en: en, ok: con(fmt(c.a), u), falsas: falsas, pasos: pasos, ask: 'La carga',
      datos: { tipo: 'q', ley: 'campo', u: u, resp: c.a, x: { q: c.q, F: f, E: e } },
      dados: { F: f, E: e }, pide: { q: c.q }
    };
  }
  // Nivel 3 · la fuerza sobre una carga cerca de una esfera, y hacia dónde: primero el campo de la esfera.
  function caDos() {
    var Q = conSigno(unaCarga()), q = conSigno(unaCarga()), cm = de(CM.filter(function (x) { return x >= 3; })), r = r12(cm / 100);
    var e = campoBueno(Q.q, r); if (!e) return null;
    var f = fuerzaBuena(q.q, e); if (!f) return null;
    var kq = r12(K * Q.q), mismo = Q.s === q.s;
    var lado = mismo ? 'lejos de la esfera' : 'hacia la esfera', mal = mismo ? 'hacia la esfera' : 'lejos de la esfera';
    var en = 'Una esfera tiene ' + qTxt(Q) + '. A ' + txt(cm, 'cm') + ' de su centro pones una carga de ' + qTxt(q) + '. ¿Qué fuerza siente, y hacia dónde?';
    var bien = iF + ' = ' + iq + iE + ' = ' + txt(f, 'N');
    var falsas = [
      { h: txt(f, 'N') + ', ' + mal, err: mismo ? 'Tienen el mismo signo: se repelen.' : 'Tienen signos contrarios: se atraen.' },
      conLado(fal(f * r, 'N', 'Falta elevar la distancia al cuadrado: ' + iR2 + ' = ' + fmt(r * r) + '.'), lado),
      conLado(fal(f * 1e-4, 'N', 'Pasa la distancia a metros: ' + cortaR(cm) + '.'), lado),
      conLado(fal(f / K, 'N', 'Falta multiplicar por ' + iK + ' = ' + K_TXT + '.'), lado)
    ].concat(deslices(f, 'N', bien).map(function (x) { return conLado(x, lado); }));
    var pasos = ['Convierte: ' + pasaQ(Q) + ', ' + pasaQ(q) + ' y ' + pasaR(cm) + '.',
      'El campo de la esfera ahí: ' + iE + ' = ' + fr(iK + iQ, iR2) + ' = ' + fr(numTxt(kq), fmt(r * r)) + ' = ' + txt(e, 'NC') + '.',
      iF + ' = ' + iq + iE + ' = (' + sci(q.q) + ')(' + numTxt(e) + ') = ' + txt(f, 'N') + '.',
      (Q.s > 0 ? 'El campo de la esfera apunta hacia afuera' : 'El campo de la esfera apunta hacia ella') + '; la carga es ' +
        (q.s > 0 ? 'positiva y va con el campo' : 'negativa y va al revés') + ': <b>' + txt(f, 'N') + ', ' + lado + '</b>.'];
    return {
      en: en, ok: txt(f, 'N') + ', ' + lado, falsas: falsas, pasos: pasos, ask: 'La fuerza y su sentido',
      datos: { tipo: 'dos pasos', ley: 'coulomb', u: 'N', resp: f, lado: lado, x: { Q: Q.q, q: q.q, r: r, E: e, F: f } },
      dados: { Q: Q.q, q: q.q, r: r }, pide: { E: e, F: f }
    };
  }
  function genCampo(nivel) {
    nivel = nivelValido(nivel);
    var fns = nivel === 1 ? [caEFq(false), caFqE(false), caKQ(false), caRazon]
      : nivel === 2 ? [caEFq(true), caFqE(true), caKQ(true), caLado, caTierra, caCual]
        : [caQde, caRde, caqDe, caDos];
    return intenta(fns, 'El campo', nivel);
  }

  /* ==================================================================
     Un condensador: Q = CV
     ================================================================== */
  var C_UF = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 22, 25, 30, 40, 47, 50, 60, 100, 220, 470, 1000];
  var PILAS = [1.5, 3, 6, 9, 12, 24];
  function fuente(v) {
    if (v === 1.5) return 'una pila de 1.5' + NB + 'V';
    if (v === 6) return 'una pila de 6' + NB + 'V';
    if (v === 9) return 'una pila de 9' + NB + 'V';
    if (v === 12) return 'una batería de 12' + NB + 'V';
    return 'una fuente de ' + fmt(v) + NB + 'V';
  }
  function uf(x) { return txt(x, 'uF'); }
  function uc(x) { return txt(x, 'uC'); }
  function volt(x) { return txt(x, 'V'); }
  function unCond() {
    var c = de(C_UF), v = de(PILAS), q = r12(c * v);
    if (!porCabeza(c, v) || !limpio(q, 'uC')) return null;
    return { c: c, v: v, q: q };
  }
  function datosCond(x, tipo, u, resp) {
    return { tipo: tipo, ley: 'cond', u: u, resp: resp, x: { C: x.c * 1e-6, V: x.v, Q: x.q * 1e-6 } };
  }
  // Nivel 1 · la carga.
  function cdQ() {
    var x = unCond(); if (!x) return null;
    var en = de([
      'Un condensador de ' + uf(x.c) + ' se conecta a ' + fuente(x.v) + '. ¿Qué carga guarda?',
      'Conectas un condensador de ' + uf(x.c) + ' a ' + fuente(x.v) + '. ¿Cuánta carga guarda?',
      iC + ' = ' + uf(x.c) + ' y ' + iV + ' = ' + volt(x.v) + '. ¿Cuánto vale ' + iQ + '?'
    ]);
    var bien = iQ + ' = ' + iC + iV + ' = ' + fmt(x.c) + ' × ' + fmt(x.v) + ' = ' + uc(x.q);
    var falsas = [
      fal(x.c / x.v, 'uC', 'Se multiplica: ' + bien + '.', true),
      fal(x.v / x.c, 'uC', 'Se multiplica la capacitancia por el voltaje: ' + bien + '.', true),
      fal(2 * x.q, 'uC', iQ + ' es la carga de una placa: una tiene +' + uc(x.q) + ' y la otra ' + MENOS + uc(x.q) + '. No se suman.')
    ].concat(deslices(x.q, 'uC', bien));
    return {
      en: en, ok: uc(x.q), falsas: falsas, ask: 'La carga',
      pasos: [bien.replace(uc(x.q), '<b>' + uc(x.q) + '</b>') + '.', 'Con ' + UF + ' y volts, la carga sale en ' + UC + '.'],
      datos: datosCond(x, 'Q=CV', 'µC', x.q), dados: { C: x.c * 1e-6, V: x.v }, pide: { Q: x.q * 1e-6 }
    };
  }
  // Nivel 1 · la capacitancia.
  function cdC() {
    var x = unCond(); if (!x) return null;
    if (!divCabeza(x.q, x.v)) return null;
    var en = de([
      'Un condensador guarda ' + uc(x.q) + ' conectado a ' + fuente(x.v) + '. ¿Cuánto vale su capacitancia?',
      'Con ' + fuente(x.v) + ', un condensador guarda ' + uc(x.q) + '. ¿Cuánto vale su capacitancia?',
      iQ + ' = ' + uc(x.q) + ' y ' + iV + ' = ' + volt(x.v) + '. ¿Cuánto vale ' + iC + '?'
    ]);
    var bien = iC + ' = ' + fr(iQ, iV) + ' = ' + fr(fmt(x.q), fmt(x.v)) + ' = ' + uf(x.c);
    var falsas = [
      fal(x.q * x.v, 'uF', 'Se divide la carga entre el voltaje: ' + bien + '.'),
      fal(x.v / x.q, 'uF', 'Volteaste la fracción: ' + iC + ' = ' + fr(iQ, iV) + ', con la carga arriba.', true),
      fal(x.c / 2, 'uF', iQ + ' es la carga de cada placa: no se reparte entre las dos.')
    ].concat(deslices(x.c, 'uF', bien));
    return {
      en: en, ok: uf(x.c), falsas: falsas, ask: 'La capacitancia',
      pasos: [iC + ' = ' + fr(iQ, iV) + ' = ' + fr(fmt(x.q), fmt(x.v)) + ' = <b>' + uf(x.c) + '</b>.'],
      datos: datosCond(x, 'C=Q/V', 'µF', x.c), dados: { Q: x.q * 1e-6, V: x.v }, pide: { C: x.c * 1e-6 }
    };
  }
  // Nivel 1 · el voltaje.
  function cdV() {
    var x = unCond(); if (!x) return null;
    if (!divCabeza(x.q, x.c)) return null;
    var en = de([
      'Un condensador de ' + uf(x.c) + ' guarda ' + uc(x.q) + '. ¿Qué voltaje tiene?',
      'Un condensador de ' + uf(x.c) + ' tiene ' + uc(x.q) + ' en cada placa. ¿Qué voltaje tiene entre ellas?',
      iC + ' = ' + uf(x.c) + ' y ' + iQ + ' = ' + uc(x.q) + '. ¿Cuánto vale ' + iV + '?'
    ]);
    var bien = iV + ' = ' + fr(iQ, iC) + ' = ' + fr(fmt(x.q), fmt(x.c)) + ' = ' + volt(x.v);
    var falsas = [
      fal(x.q * x.c, 'V', 'Se divide la carga entre la capacitancia: ' + bien + '.'),
      fal(x.c / x.q, 'V', 'Volteaste la fracción: ' + iV + ' = ' + fr(iQ, iC) + ', con la carga arriba.', true),
      fal(2 * x.v, 'V', 'Cada placa tiene ' + uc(x.q) + ': no se suman las dos.')
    ].concat(deslices(x.v, 'V', bien));
    return {
      en: en, ok: volt(x.v), falsas: falsas, ask: 'El voltaje',
      pasos: [iV + ' = ' + fr(iQ, iC) + ' = ' + fr(fmt(x.q), fmt(x.c)) + ' = <b>' + volt(x.v) + '</b>.'],
      datos: datosCond(x, 'V=Q/C', 'V', x.v), dados: { Q: x.q * 1e-6, C: x.c * 1e-6 }, pide: { V: x.v }
    };
  }
  // Nivel 2 · la carga en coulombs.
  function cdQenC() {
    var x = unCond(); if (!x) return null;
    var qc = r12(x.q * 1e-6);
    var en = 'Un condensador de ' + uf(x.c) + ' se conecta a ' + fuente(x.v) + '. ¿Qué carga guarda, en coulombs?';
    var falsas = [
      { h: con(fmt(x.q), 'C'), err: 'Con ' + UF + ' y volts, la carga sale en ' + UC + ': falta pasarla, ' + uc(x.q) + ' = ' + txt(qc, 'C') + '.' },
      fal(qc / 10, 'C', 'Un ' + UC + ' es ' + pot(-6) + NB + 'C: ' + uc(x.q) + ' = ' + txt(qc, 'C') + '. Revisa el exponente al recorrer el punto.'),
      fal(qc * 10, 'C', 'Un ' + UC + ' es ' + pot(-6) + NB + 'C: ' + uc(x.q) + ' = ' + txt(qc, 'C') + '. Revisa el exponente al recorrer el punto.'),
      fal(qc / 1000, 'C', 'Un ' + UC + ' es ' + pot(-6) + NB + 'C, no ' + pot(-9) + NB + 'C.'),
      fal(qc * 1000, 'C', 'Un ' + UC + ' es ' + pot(-6) + NB + 'C, no ' + pot(-3) + NB + 'C.')
    ];
    return {
      en: en, ok: txt(qc, 'C'), falsas: falsas, ask: 'La carga',
      pasos: [iQ + ' = ' + iC + iV + ' = ' + fmt(x.c) + ' × ' + fmt(x.v) + ' = ' + uc(x.q) + '.', 'En coulombs: <b>' + txt(qc, 'C') + '</b>.'],
      datos: datosCond(x, 'Q en C', 'C', qc), dados: { C: x.c * 1e-6, V: x.v }, pide: { Q: qc }
    };
  }
  // Nivel 2 · la capacitancia, desde una carga en coulombs.
  function cdCdeC() {
    var x = unCond(); if (!x) return null;
    var qc = r12(x.q * 1e-6), cf = r12(x.c * 1e-6);
    if (!divCabeza(qc, x.v)) return null;
    var en = 'Un condensador guarda ' + txt(qc, 'C') + ' con ' + fuente(x.v) + '. ¿Cuánto vale su capacitancia, en ' + UF + '?';
    var falsas = [
      { h: con(sci(cf), UF), err: 'Eso está en faradios: ' + txt(cf, 'Fa') + ' = ' + uf(x.c) + '.' },
      fal(x.c * 1000, 'uF', 'Un ' + UF + ' es ' + pot(-6) + NB + 'F: ' + txt(cf, 'Fa') + ' = ' + uf(x.c) + '.'),
      fal(x.c / 1000, 'uF', 'Un ' + UF + ' es ' + pot(-6) + NB + 'F: ' + txt(cf, 'Fa') + ' = ' + uf(x.c) + '.'),
      fal(x.q * x.v, 'uF', 'Se divide la carga entre el voltaje: ' + iC + ' = ' + fr(iQ, iV) + '.')
    ].concat(deslices(x.c, 'uF', iC + ' = ' + txt(cf, 'Fa') + ' = ' + uf(x.c)));
    return {
      en: en, ok: uf(x.c), falsas: falsas, ask: 'La capacitancia',
      pasos: [iC + ' = ' + fr(iQ, iV) + ' = ' + fr(sci(qc), fmt(x.v)) + ' = ' + txt(cf, 'Fa') + ' = <b>' + uf(x.c) + '</b>.'],
      datos: datosCond(x, 'C de C', 'µF', x.c), dados: { Q: qc, V: x.v }, pide: { C: cf }
    };
  }
  // Nivel 2 · la carga de más, al subir el voltaje.
  function cdMas() {
    var c = de(C_UF), v1 = de(PILAS), v2 = de(PILAS);
    if (v2 <= v1) return null;
    var dv = r12(v2 - v1), dq = r12(c * dv), q2 = r12(c * v2);
    if (!porCabeza(c, dv) || !limpio(dq, 'uC') || !porCabeza(c, v2) || !limpio(q2, 'uC')) return null;
    var en = 'Un condensador de ' + uf(c) + ' pasa de ' + volt(v1) + ' a ' + volt(v2) + '. ¿Cuánta carga más guarda?';
    var falsas = [
      fal(q2, 'uC', 'Ésa es toda su carga con ' + volt(v2) + '. Ya tenía ' + uc(c * v1) + ': la de más es la diferencia.'),
      fal(c * (v1 + v2), 'uC', 'Los voltajes se restan, no se suman: sube ' + volt(dv) + '.'),
      fal(dv / c, 'uC', 'Se multiplica: ' + iQ + ' = ' + iC + iV + '.', true),
      fal(c * v1, 'uC', 'Ésa es la carga que ya tenía con ' + volt(v1) + '.')
    ].concat(deslices(dq, 'uC', iC + ' × ' + volt(dv) + ' = ' + uc(dq)));
    return {
      en: en, ok: uc(dq), falsas: falsas, ask: 'La carga de más',
      pasos: ['El voltaje sube ' + fmt(v2) + ' ' + MENOS + ' ' + fmt(v1) + ' = ' + volt(dv) + '.', 'Carga de más: ' + fmt(c) + ' × ' + fmt(dv) + ' = <b>' + uc(dq) + '</b>.'],
      datos: { tipo: 'ΔQ', ley: 'delta', u: 'µC', resp: dq, x: { C: c * 1e-6, V1: v1, V2: v2, dQ: dq * 1e-6 } },
      dados: { C: c * 1e-6, V1: v1, V2: v2 }, pide: { dQ: dq * 1e-6 }
    };
  }
  // Nivel 3 · los electrones de más de la placa negativa: n = Q/(1.6 × 10⁻¹⁹ C).
  function cdElectrones() {
    var x = unCond(); if (!x) return null;
    var qc = r12(x.q * 1e-6), n = r12(qc / CARGA_E);
    if (!limpio(n, 'e') || !divCabeza(qc, CARGA_E)) return null;
    var en = 'Un condensador de ' + uf(x.c) + ' se conecta a ' + fuente(x.v) + '. ¿Cuántos electrones de más tiene su placa negativa?';
    var bien = iN + ' = ' + fr(iQ, '1.6 × ' + pot(-19) + NB + 'C') + ' = ' + txt(n, 'e');
    var falsas = [
      fal(n * 1e6, 'e', 'Pasa la carga a coulombs: ' + uc(x.q) + ' = ' + txt(qc, 'C') + '.'),
      fal(2 * n, 'e', 'Los que salen de la placa positiva son los mismos que llegan a la negativa: no se cuentan dos veces.'),
      fal(qc * CARGA_E, 'e', 'Se divide entre la carga de un electrón, no se multiplica: ' + bien + '.'),
      fal(r12(1 / n), 'e', 'Volteaste la fracción: ' + bien + '.')
    ].concat(deslices(n, 'e', bien));
    return {
      en: en, ok: txt(n, 'e'), falsas: falsas, ask: 'Los electrones',
      pasos: [iQ + ' = ' + iC + iV + ' = ' + fmt(x.c) + ' × ' + fmt(x.v) + ' = ' + uc(x.q) + ' = ' + txt(qc, 'C') + '.',
        'Cada electrón lleva 1.6 × ' + pot(-19) + NB + 'C: ' + iN + ' = ' + fr(sci(qc), '1.6 × ' + pot(-19)) + ' = <b>' + txt(n, 'e') + '</b>.'],
      datos: { tipo: 'electrones', ley: 'electrones', u: 'electrones', resp: n, x: { C: x.c * 1e-6, V: x.v, Q: qc, n: n } },
      dados: { C: x.c * 1e-6, V: x.v }, pide: { n: n }
    };
  }
  // Nivel 3 · la capacitancia, desde lo que suben la carga y el voltaje.
  function cdDeltas() {
    var c = de(C_UF), v1 = de(PILAS), v2 = de(PILAS);
    if (v2 <= v1) return null;
    var dv = r12(v2 - v1), dq = r12(c * dv);
    if (!porCabeza(c, dv) || !limpio(dq, 'uC') || !divCabeza(dq, dv)) return null;
    var en = 'Al pasar de ' + volt(v1) + ' a ' + volt(v2) + ', la carga de un condensador sube ' + uc(dq) + '. ¿Cuánto vale su capacitancia?';
    var falsas = [
      fal(dq / v2, 'uF', 'Divide entre lo que subió el voltaje, ' + volt(dv) + ', no entre ' + volt(v2) + '.', true),
      fal(dq / v1, 'uF', 'Divide entre lo que subió el voltaje, ' + volt(dv) + ', no entre ' + volt(v1) + '.', true),
      fal(dq / (v1 + v2), 'uF', 'Los voltajes se restan, no se suman: sube ' + volt(dv) + '.', true),
      fal(dq * dv, 'uF', 'Se divide la carga entre el voltaje: ' + iC + ' = ' + fr(iQ, iV) + '.')
    ];
    return {
      en: en, ok: uf(c), falsas: falsas, ask: 'La capacitancia',
      pasos: ['El voltaje sube ' + fmt(v2) + ' ' + MENOS + ' ' + fmt(v1) + ' = ' + volt(dv) + ', y la carga, ' + uc(dq) + '.',
        iC + ' = ' + fr(uc(dq), volt(dv)) + ' = <b>' + uf(c) + '</b>.'],
      datos: { tipo: 'C de ΔQ', ley: 'delta', u: 'µF', resp: c, x: { C: c * 1e-6, V1: v1, V2: v2, dQ: dq * 1e-6 } },
      dados: { V1: v1, V2: v2, dQ: dq * 1e-6 }, pide: { C: c * 1e-6 }
    };
  }
  // Nivel 3 · el voltaje, con la carga en coulombs.
  function cdVdeC() {
    var x = unCond(); if (!x) return null;
    var qc = r12(x.q * 1e-6), cf = r12(x.c * 1e-6);
    if (!divCabeza(x.q, x.c)) return null;
    var en = 'Un condensador de ' + uf(x.c) + ' tiene ' + txt(qc, 'C') + ' en cada placa. ¿Qué voltaje tiene?';
    var bien = iV + ' = ' + fr(iQ, iC) + ' = ' + volt(x.v);
    var falsas = [
      { h: con(sci(x.v * 1e-6), 'V'), err: 'Pasa la capacitancia a faradios: ' + uf(x.c) + ' = ' + txt(cf, 'Fa') + '.' },
      { h: con(sci(x.v * 1e-12), 'V'), err: 'Un ' + UF + ' es ' + pot(-6) + NB + 'F, no ' + pot(6) + NB + 'F.' },
      fal(x.c / x.q, 'V', 'Volteaste la fracción: ' + bien + '.', true),
      fal(2 * x.v, 'V', 'Cada placa tiene esa carga: no se suman las dos.')
    ].concat(deslices(x.v, 'V', bien));
    return {
      en: en, ok: volt(x.v), falsas: falsas, ask: 'El voltaje',
      pasos: ['Convierte: ' + uf(x.c) + ' = ' + txt(cf, 'Fa') + '.',
        iV + ' = ' + fr(iQ, iC) + ' = ' + fr(sci(qc), sci(cf)) + ' = <b>' + volt(x.v) + '</b>.'],
      datos: datosCond(x, 'V de C', 'V', x.v), dados: { Q: qc, C: cf }, pide: { V: x.v }
    };
  }
  function genCondensador(nivel) {
    nivel = nivelValido(nivel);
    var fns = nivel === 1 ? [cdQ, cdC, cdV]
      : nivel === 2 ? [cdQenC, cdCdeC, cdMas]
        : [cdElectrones, cdDeltas, cdVdeC];
    return intenta(fns, 'Un condensador', nivel);
  }

  /* ==================================================================
     Serie y paralelo
     ================================================================== */
  var C_SER = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 60];
  var C_PAR = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 22, 25, 30, 40, 47, 50, 60, 100];
  function mcd(a, b) { return b ? mcd(b, a % b) : a; }
  function mcm(a, b) { return a / mcd(a, b) * b; }
  function suma(xs) { return r12(xs.reduce(function (s, x) { return s + x; }, 0)); }
  function lista(xs) { return xs.length === 2 ? fmt(xs[0]) + ' y ' + uf(xs[1]) : fmt(xs[0]) + ', ' + fmt(xs[1]) + ' y ' + uf(xs[2]); }
  function distintos(xs) { return xs.every(function (x, i) { return xs.indexOf(x) === i; }); }
  // Dos en serie: producto entre suma, de cabeza. La equivalente sale entera, como 3 y 6 µF (2 µF) o 4 y 12 µF (3 µF):
  // así la piden las reglas de la lección para la cuenta mental.
  function serie2(a, b) {
    var p = r12(a * b), s = r12(a + b), ce = r12(p / s);
    if (!porCabeza(a, b) || !exacto(ce, 0) || !divCabeza(p, s)) return null;
    return ce;
  }
  // Tres en serie: con los inversos y un común denominador de hasta 60; la equivalente, entera (2, 3 y 6 µF dan 1 µF).
  function serie3(xs) {
    var L = xs.reduce(mcm, 1);
    if (L > 60) return null;
    var S = suma(xs.map(function (x) { return L / x; })), ce = r12(L / S);
    if (!exacto(ce, 0) || !divCabeza(L, S)) return null;
    return { ce: ce, L: L, S: S };
  }
  function pasosSerie3(xs, s3) {
    return frs('1', iCe) + ' = ' + xs.map(function (x) { return frs('1', fmt(x)); }).join(' + ') + ' = ' +
      xs.map(function (x) { return frs(fmt(s3.L / x), fmt(s3.L)); }).join(' + ') + ' = ' + frs(fmt(s3.S), fmt(s3.L)) + ', así que ' +
      iCe + ' = ' + fr(fmt(s3.L), fmt(s3.S));
  }
  // La suma de los inversos, sin voltearla: el error de quedarse con 1/C_e.
  function inversos(xs) { return suma(xs.map(function (x) { return 1 / x; })); }
  function serieN(xs) { return r12(1 / inversos(xs)); }
  function datosArr(tipo, u, resp, x) { return { tipo: tipo, ley: 'arreglo', u: u, resp: resp, x: x }; }
  function aF(x) { return r12(x * 1e-6); }
  function enF(xs) { return xs.map(aF); }
  // Nivel 1 · C_e en paralelo, de dos o tres.
  function arCeParalelo() {
    var n = Math.random() < 0.6 ? 2 : 3, xs = [];
    for (var i = 0; i < n; i++) xs.push(de(C_PAR));
    var ce = suma(xs);
    var en = de([
      (n === 2 ? 'Un condensador de ' + uf(xs[0]) + ' y otro de ' + uf(xs[1]) : 'Tres condensadores, de ' + lista(xs) + ',') + ' se conectan en paralelo. ¿Cuánto vale la capacitancia equivalente?',
      'En paralelo: ' + xs.map(function (x, k) { return itSub('C', k + 1) + ' = ' + uf(x); }).join(', ') + '. ¿Cuánto vale ' + iCe + '?'
    ]);
    var s = serieN(xs), prod = xs.reduce(function (p, x) { return r12(p * x); }, 1);
    var falsas = [
      fal(s, 'uF', 'Ésa es la fórmula de la serie. En paralelo, las capacitancias se suman: ' + iCe + ' = ' + xs.map(fmt).join(' + ') + '.', true),
      fal(prod, 'uF', 'En paralelo se suman, no se multiplican.'),
      fal(inversos(xs), 'uF', 'En paralelo se suman las capacitancias, no sus inversos.', true),
      fal(r12(ce / n), 'uF', 'En paralelo se suman completas: no es el promedio.', true)
    ];
    return {
      en: en, ok: uf(ce), falsas: falsas, ask: 'La equivalente',
      pasos: ['En paralelo, las capacitancias se suman, al revés que las resistencias: ' + iCe + ' = ' + xs.map(fmt).join(' + ') + ' = <b>' + uf(ce) + '</b>.'],
      datos: datosArr('Ce paralelo', 'µF', ce, { paralelo: enF(xs), Ce: aF(ce) }),
      dados: { Cp: enF(xs) }, pide: { Ce: aF(ce) }
    };
  }
  // Nivel 1 · C_e de dos en serie.
  function arCeSerie2() {
    var a = de(C_SER), b = de(C_SER), ce = serie2(a, b); if (!ce) return null;
    var en = de([
      'Un condensador de ' + uf(a) + ' y otro de ' + uf(b) + ' se conectan en serie. ¿Cuánto vale la capacitancia equivalente?',
      'En serie: ' + iC1 + ' = ' + uf(a) + ' y ' + iC2 + ' = ' + uf(b) + '. ¿Cuánto vale ' + iCe + '?'
    ]);
    var falsas = [
      fal(a + b, 'uF', 'Así se suman las resistencias en serie. Los condensadores en serie, al revés: producto entre suma.'),
      fal(a * b, 'uF', 'Falta dividir entre la suma: ' + iCe + ' = ' + fr(fmt(a) + ' × ' + fmt(b), fmt(a) + ' + ' + fmt(b)) + '.'),
      fal(inversos([a, b]), 'uF', 'Ésa es ' + frs('1', iCe) + ': falta voltearla.', true),
      a !== b ? fal(Math.min(a, b), 'uF', 'En serie, la equivalente es menor que la más chica.') : null
    ];
    return {
      en: en, ok: uf(ce), falsas: falsas, ask: 'La equivalente',
      pasos: ['En serie, como dos resistencias en paralelo: ' + iCe + ' = ' + fr(iC1 + iC2, iC1 + ' + ' + iC2) + ' = ' + fr(fmt(a) + ' × ' + fmt(b), fmt(a) + ' + ' + fmt(b)) +
        ' = ' + fr(fmt(a * b), fmt(a + b)) + ' = <b>' + uf(ce) + '</b>.'],
      datos: datosArr('Ce serie', 'µF', ce, { serie: enF([a, b]), Ce: aF(ce) }),
      dados: { Cs: enF([a, b]) }, pide: { Ce: aF(ce) }
    };
  }
  // Nivel 1 · la carga de uno en paralelo.
  function arQkParalelo() {
    var a = de(C_PAR), b = de(C_PAR), v = de(PILAS); if (a === b) return null;
    var k = Math.random() < 0.5 ? a : b, qk = r12(k * v), ce = r12(a + b), qt = r12(ce * v);
    if (!porCabeza(k, v) || !limpio(qk, 'uC') || !porCabeza(ce, v) || !limpio(qt, 'uC')) return null;
    var en = 'Un condensador de ' + uf(a) + ' y otro de ' + uf(b) + ' están en paralelo con ' + fuente(v) + '. ¿Qué carga guarda el de ' + uf(k) + '?';
    var falsas = [
      fal(qt, 'uC', 'Ésa es la carga de los dos juntos. Cada uno tiene todo el voltaje: ' + iQ + ' = ' + fmt(k) + ' × ' + fmt(v) + '.'),
      fal(qt / 2, 'uC', 'No se reparte a la mitad: cada uno guarda según su capacitancia, con el mismo voltaje.', true),
      fal(k / v, 'uC', 'Se multiplica: ' + iQ + ' = ' + iC + iV + '.', true),
      fal(r12(serie2Libre(a, b) * v), 'uC', 'Ésa sería en serie. En paralelo, cada uno tiene todo el voltaje de la pila.', true)
    ];
    return {
      en: en, ok: uc(qk), falsas: falsas, ask: 'La carga',
      pasos: ['En paralelo, cada uno tiene todo el voltaje, ' + volt(v) + '.', iQ + ' = ' + iC + iV + ' = ' + fmt(k) + ' × ' + fmt(v) + ' = <b>' + uc(qk) + '</b>.'],
      datos: datosArr('Qk paralelo', 'µC', qk, { paralelo: enF([a, b]), V: v, k: aF(k), Qk: aF(qk) }),
      dados: { Cp: enF([a, b]), V: v }, pide: { Qk: aF(qk) }
    };
  }
  function serie2Libre(a, b) { return r12(a * b / (a + b)); }
  // Nivel 2 · en serie, la carga.
  function arQSerie() {
    var a = de(C_SER), b = de(C_SER), v = de(PILAS), ce = serie2(a, b); if (!ce) return null;
    var q = r12(ce * v); if (!porCabeza(ce, v) || !limpio(q, 'uC')) return null;
    var en = 'Un condensador de ' + uf(a) + ' y otro de ' + uf(b) + ' van en serie con ' + fuente(v) + '. ¿Qué carga guarda cada uno?';
    var falsas = [
      fal(r12((a + b) * v), 'uC', 'Sumaste como resistencias en serie. En serie, ' + iCe + ' es producto entre suma: ' + uf(ce) + '.'),
      fal(r12(a * v), 'uC', 'Ésa sería con todo el voltaje en el de ' + uf(a) + '. En serie, el voltaje se reparte.'),
      fal(r12(b * v), 'uC', 'Ésa sería con todo el voltaje en el de ' + uf(b) + '. En serie, el voltaje se reparte.'),
      fal(v / ce, 'uC', 'Se multiplica: ' + iQ + ' = ' + iCe + iV + '.', true)
    ];
    return {
      en: en, ok: uc(q), falsas: falsas, ask: 'La carga',
      pasos: ['En serie, producto entre suma: ' + fr(fmt(a) + ' × ' + fmt(b), fmt(a + b)) + ' = ' + uf(ce) + '.',
        'Todos tienen la misma carga: ' + iQ + ' = ' + fmt(ce) + ' × ' + fmt(v) + ' = <b>' + uc(q) + '</b>.'],
      datos: datosArr('Q serie', 'µC', q, { serie: enF([a, b]), V: v, Ce: aF(ce), Q: aF(q) }),
      dados: { Cs: enF([a, b]), V: v }, pide: { Q: aF(q) }
    };
  }
  // Nivel 2 · en serie, el voltaje de uno.
  function arVkSerie() {
    var a = de(C_SER), b = de(C_SER), v = de(PILAS); if (a === b) return null;
    var ce = serie2(a, b); if (!ce) return null;
    var q = r12(ce * v); if (!porCabeza(ce, v) || !limpio(q, 'uC')) return null;
    var k = Math.random() < 0.5 ? a : b, otro = k === a ? b : a, vk = r12(q / k), vo = r12(q / otro);
    if (!limpio(vk, 'V') || !limpio(vo, 'V') || !divCabeza(q, k)) return null;
    var en = 'Un condensador de ' + uf(a) + ' y otro de ' + uf(b) + ' van en serie con ' + fuente(v) + '. ¿Qué voltaje tiene el de ' + uf(k) + '?';
    var falsas = [
      fal(vo, 'V', 'Ése es el del otro. En serie, el de menor capacitancia se lleva más voltaje.'),
      fal(v / 2, 'V', 'No se reparte a la mitad: con la misma carga, ' + iV + ' = ' + fr(iQ, iC) + '.'),
      fal(v, 'V', 'En serie, los voltajes se suman: cada uno tiene una parte de ' + volt(v) + '.'),
      fal(r12(q * k), 'V', 'Se divide: ' + iV + ' = ' + fr(iQ, iC) + '.')
    ];
    return {
      en: en, ok: volt(vk), falsas: falsas, ask: 'El voltaje',
      pasos: ['En serie, ' + fr(fmt(a) + ' × ' + fmt(b), fmt(a + b)) + ' = ' + uf(ce) + ', y ' + iQ + ' = ' + fmt(ce) + ' × ' + fmt(v) + ' = ' + uc(q) + '.',
        iV + ' = ' + fr(fmt(q), fmt(k)) + ' = <b>' + volt(vk) + '</b>. El otro, ' + volt(vo) + ': suman ' + volt(v) + '.'],
      datos: datosArr('Vk serie', 'V', vk, { serie: enF([a, b]), V: v, Ce: aF(ce), Q: aF(q), k: aF(k), Vk: vk }),
      dados: { Cs: enF([a, b]), V: v }, pide: { Vk: vk }
    };
  }
  // Nivel 2 · C_e de tres en serie.
  function arCeSerie3() {
    var xs = [de(C_SER), de(C_SER), de(C_SER)], s3 = serie3(xs); if (!s3) return null;
    var en = 'Tres condensadores, de ' + lista(xs) + ', se conectan en serie. ¿Cuánto vale la capacitancia equivalente?';
    var falsas = [
      fal(suma(xs), 'uF', 'Así se suman las resistencias en serie. Los condensadores en serie, con los inversos.'),
      fal(inversos(xs), 'uF', 'Ésa es ' + frs('1', iCe) + ': falta voltearla.', true),
      fal(Math.min.apply(null, xs), 'uF', 'En serie, la equivalente es menor que la más chica.'),
      fal(r12(suma(xs) / 3), 'uF', 'No es el promedio: en serie se suman los inversos.', true)
    ];
    return {
      en: en, ok: uf(s3.ce), falsas: falsas, ask: 'La equivalente',
      pasos: [pasosSerie3(xs, s3) + ' = <b>' + uf(s3.ce) + '</b>.'],
      datos: datosArr('Ce serie 3', 'µF', s3.ce, { serie: enF(xs), Ce: aF(s3.ce) }),
      dados: { Cs: enF(xs) }, pide: { Ce: aF(s3.ce) }
    };
  }
  // Nivel 2 · en paralelo, la carga de todos.
  function arQParalelo() {
    var n = Math.random() < 0.6 ? 2 : 3, xs = [], v = de(PILAS);
    for (var i = 0; i < n; i++) xs.push(de(C_PAR));
    var ce = suma(xs), q = r12(ce * v);
    if (!porCabeza(ce, v) || !limpio(q, 'uC')) return null;
    var en = (n === 2 ? 'Un condensador de ' + uf(xs[0]) + ' y otro de ' + uf(xs[1]) : 'Tres condensadores, de ' + lista(xs) + ',') + ' van en paralelo con ' + fuente(v) + '. ¿Cuánta carga guardan entre todos?';
    var falsas = [
      fal(r12(serieN(xs) * v), 'uC', 'Usaste la fórmula de la serie. En paralelo, ' + iCe + ' = ' + xs.map(fmt).join(' + ') + ' = ' + uf(ce) + '.', true),
      fal(r12(xs[0] * v), 'uC', 'Ésa es la del de ' + uf(xs[0]) + ' nada más. Faltan los demás.'),
      fal(v / ce, 'uC', 'Se multiplica: ' + iQ + ' = ' + iCe + iV + '.', true),
      fal(r12(q / n), 'uC', 'Pide la de todos juntos: ' + iQ + ' = ' + iCe + iV + '.', true)
    ];
    return {
      en: en, ok: uc(q), falsas: falsas, ask: 'La carga',
      pasos: ['En paralelo, ' + iCe + ' = ' + xs.map(fmt).join(' + ') + ' = ' + uf(ce) + '.', iQ + ' = ' + iCe + iV + ' = ' + fmt(ce) + ' × ' + fmt(v) + ' = <b>' + uc(q) + '</b>.'],
      datos: datosArr('Q paralelo', 'µC', q, { paralelo: enF(xs), V: v, Ce: aF(ce), Q: aF(q) }),
      dados: { Cp: enF(xs), V: v }, pide: { Q: aF(q) }
    };
  }
  // Nivel 2 · en paralelo, el voltaje desde la carga de todos.
  function arVParalelo() {
    var a = de(C_PAR), b = de(C_PAR), v = de(PILAS), ce = r12(a + b), q = r12(ce * v);
    if (a === b || !porCabeza(ce, v) || !limpio(q, 'uC') || !divCabeza(q, ce)) return null;
    var en = 'Un condensador de ' + uf(a) + ' y otro de ' + uf(b) + ' están en paralelo y guardan, entre los dos, ' + uc(q) + '. ¿Qué voltaje tienen?';
    var falsas = [
      fal(r12(q / serie2Libre(a, b)), 'V', 'Usaste la fórmula de la serie. En paralelo, ' + iCe + ' = ' + fmt(a) + ' + ' + fmt(b) + ' = ' + uf(ce) + '.', true),
      fal(r12(q / a), 'V', 'Dividiste entre uno solo. Esa carga es de los dos: divide entre ' + iCe + ' = ' + uf(ce) + '.', true),
      fal(r12(q / b), 'V', 'Dividiste entre uno solo. Esa carga es de los dos: divide entre ' + iCe + ' = ' + uf(ce) + '.', true),
      fal(r12(q / ce / 2), 'V', 'En paralelo, los dos tienen todo el voltaje: no se reparte.', true)
    ];
    return {
      en: en, ok: volt(v), falsas: falsas, ask: 'El voltaje',
      pasos: ['En paralelo, ' + iCe + ' = ' + fmt(a) + ' + ' + fmt(b) + ' = ' + uf(ce) + '.', iV + ' = ' + fr(iQ, iCe) + ' = ' + fr(fmt(q), fmt(ce)) + ' = <b>' + volt(v) + '</b>.'],
      datos: datosArr('V paralelo', 'V', v, { paralelo: enF([a, b]), V: v, Ce: aF(ce), Q: aF(q) }),
      dados: { Cp: enF([a, b]), Q: aF(q) }, pide: { V: v }
    };
  }
  // Nivel 2 · tres en paralelo se reparten una carga: la de uno. Es el puente con los sistemas 3 × 3.
  function arReparto() {
    var xs = [de(C_PAR), de(C_PAR), de(C_PAR)], v = de(PILAS);
    if (!distintos(xs)) return null;
    var ce = suma(xs), q = r12(ce * v), k = de(xs), qk = r12(k * v);
    if (!porCabeza(ce, v) || !limpio(q, 'uC') || !divCabeza(q, ce) || !porCabeza(k, v) || !limpio(qk, 'uC')) return null;
    var en = 'Tres condensadores de ' + lista(xs) + ', en paralelo, guardan juntos ' + uc(q) + '. ¿Cuánta carga guarda el de ' + uf(k) + '?';
    var falsas = [
      fal(q / 3, 'uC', 'No se reparte en partes iguales: todos tienen el mismo voltaje, y cada uno guarda según su capacitancia.', true),
      fal(r12(q * (1 / k) / inversos(xs)), 'uC', 'Al revés: en paralelo, el de más capacitancia guarda más carga.', true),
      fal(r12(q / k), 'uC', 'Primero el voltaje, ' + iV + ' = ' + fr(iQ, iCe) + '; luego, la carga de uno, ' + iC + iV + '.', true),
      fal(r12(q - qk), 'uC', 'Ésa es la de los otros dos.')
    ];
    return {
      en: en, ok: uc(qk), falsas: falsas, ask: 'La carga de uno',
      pasos: [iCe + ' = ' + xs.map(fmt).join(' + ') + ' = ' + uf(ce) + ', y ' + iV + ' = ' + fr(fmt(q), fmt(ce)) + ' = ' + volt(v) + '.',
        iQ + ' = ' + fmt(k) + ' × ' + fmt(v) + ' = <b>' + uc(qk) + '</b>.'],
      datos: datosArr('reparto', 'µC', qk, { paralelo: enF(xs), V: v, Ce: aF(ce), Q: aF(q), k: aF(k), Qk: aF(qk) }),
      dados: { Cp: enF(xs), Q: aF(q) }, pide: { Qk: aF(qk) }
    };
  }
  // Nivel 3 · uno en serie con dos en paralelo.
  function mixto() {
    var s = de(C_SER), p1 = de(C_PAR), p2 = de(C_PAR), v = de(PILAS);
    if (p1 === p2 || s === p1 || s === p2) return null;
    var cp = r12(p1 + p2), ce = serie2(s, cp); if (!ce) return null;
    var q = r12(ce * v), vs = r12(q / s), vp = r12(q / cp), q1 = r12(p1 * vp), q2 = r12(p2 * vp);
    if (!porCabeza(ce, v) || !limpio(q, 'uC') || !limpio(vs, 'V') || !limpio(vp, 'V') || !limpio(q1, 'uC') || !limpio(q2, 'uC')) return null;
    if (!divCabeza(q, s) || !divCabeza(q, cp) || !porCabeza(p1, vp) || !porCabeza(p2, vp)) return null;
    return { s: s, p1: p1, p2: p2, v: v, cp: cp, ce: ce, q: q, vs: vs, vp: vp, q1: q1, q2: q2 };
  }
  function enMixto(x) {
    return 'Un condensador de ' + uf(x.s) + ' va en serie con dos en paralelo, de ' + fmt(x.p1) + ' y ' + uf(x.p2) + '. Todo se conecta a ' + fuente(x.v) + '. ';
  }
  function pasoPar(x) { return 'El par en paralelo: ' + fmt(x.p1) + ' + ' + fmt(x.p2) + ' = ' + uf(x.cp) + '.'; }
  function pasoCe(x) { return 'En serie con ' + uf(x.s) + ': ' + iCe + ' = ' + fr(fmt(x.s) + ' × ' + fmt(x.cp), fmt(x.s + x.cp)) + ' = ' + uf(x.ce) + '.'; }
  function pasoQ(x) { return iQ + ' = ' + iCe + iV + ' = ' + fmt(x.ce) + ' × ' + fmt(x.v) + ' = ' + uc(x.q) + ': la misma en el de ' + uf(x.s) + ' y en el par.'; }
  function datosMixto(x, tipo, u, resp, extra) {
    return datosArr(tipo, u, resp, Object.assign({ mixto: { s: aF(x.s), p: enF([x.p1, x.p2]) }, V: x.v, Ce: aF(x.ce), Q: aF(x.q), Vs: x.vs, Vp: x.vp }, extra || {}));
  }
  function arMixtoCe() {
    var x = mixto(); if (!x) return null;
    var falsas = [
      fal(r12(x.s + x.cp), 'uF', 'Sumaste los tres. El par va en serie con el de ' + uf(x.s) + ': producto entre suma.'),
      fal(serieN([x.s, x.p1, x.p2]), 'uF', 'Los del par no van en serie: van en paralelo, y se suman.', true),
      fal(r12(x.s + serie2Libre(x.p1, x.p2)), 'uF', 'Al revés: el par en paralelo se suma, y el de ' + uf(x.s) + ' va en serie con él.', true),
      fal(x.cp, 'uF', 'Ése es el par nada más: falta ponerlo en serie con el de ' + uf(x.s) + '.')
    ];
    return {
      en: enMixto(x) + '¿Cuánto vale la capacitancia equivalente?', ok: uf(x.ce), falsas: falsas, ask: 'La equivalente',
      pasos: [pasoPar(x), pasoCe(x).replace(uf(x.ce) + '.', '<b>' + uf(x.ce) + '</b>.')],
      datos: datosMixto(x, 'mixto Ce', 'µF', x.ce), dados: { Cs: aF(x.s), Cp: enF([x.p1, x.p2]) }, pide: { Ce: aF(x.ce) }
    };
  }
  function arMixtoQ() {
    var x = mixto(); if (!x) return null;
    var falsas = [
      fal(r12((x.s + x.cp) * x.v), 'uC', 'Sumaste los tres. El par va en serie con el de ' + uf(x.s) + ': ' + iCe + ' = ' + uf(x.ce) + '.'),
      fal(r12(x.s * x.v), 'uC', 'Ésa sería con todo el voltaje en el de ' + uf(x.s) + '. Va en serie con el par: el voltaje se reparte.'),
      fal(r12(x.cp * x.v), 'uC', 'Ésa sería con todo el voltaje en el par. Va en serie con el de ' + uf(x.s) + ': el voltaje se reparte.'),
      fal(r12(x.v / x.ce), 'uC', 'Se multiplica: ' + iQ + ' = ' + iCe + iV + '.', true)
    ];
    return {
      en: enMixto(x) + '¿Qué carga guarda el de ' + uf(x.s) + '?', ok: uc(x.q), falsas: falsas, ask: 'La carga',
      pasos: [pasoPar(x), pasoCe(x), pasoQ(x).replace(uc(x.q), '<b>' + uc(x.q) + '</b>')],
      datos: datosMixto(x, 'mixto Q', 'µC', x.q), dados: { Cs: aF(x.s), Cp: enF([x.p1, x.p2]), V: x.v }, pide: { Q: aF(x.q) }
    };
  }
  function arMixtoV() {
    var x = mixto(); if (!x) return null;
    var delPar = Math.random() < 0.5, ok = delPar ? x.vp : x.vs, otro = delPar ? x.vs : x.vp;
    var falsas = [
      fal(otro, 'V', 'Ése es el ' + (delPar ? 'del de ' + uf(x.s) : 'del par') + '. Los dos suman ' + volt(x.v) + ': el de menor capacitancia se lleva más.'),
      fal(x.v / 2, 'V', 'No se reparte a la mitad: con la misma carga, ' + iV + ' = ' + fr(iQ, iC) + '.'),
      fal(x.v, 'V', 'Van en serie: cada parte tiene un pedazo de ' + volt(x.v) + '.'),
      fal(r12(x.q * (delPar ? x.cp : x.s)), 'V', 'Se divide: ' + iV + ' = ' + fr(iQ, iC) + '.'),
      delPar ? fal(r12(x.q / x.p1), 'V', 'Divide entre las dos del par juntas, ' + uf(x.cp) + ': las dos tienen el mismo voltaje.', true) : null
    ];
    return {
      en: enMixto(x) + (delPar ? '¿Qué voltaje tiene el par en paralelo?' : '¿Qué voltaje tiene el de ' + uf(x.s) + '?'), ok: volt(ok), falsas: falsas, ask: 'El voltaje',
      pasos: [pasoPar(x), pasoCe(x), pasoQ(x),
        iV + ' = ' + fr(fmt(x.q), fmt(delPar ? x.cp : x.s)) + ' = <b>' + volt(ok) + '</b>. ' + (delPar ? 'Al de ' + uf(x.s) : 'Al par') + ' le quedan ' + volt(otro) + ': suman ' + volt(x.v) + '.'],
      datos: datosMixto(x, delPar ? 'mixto Vpar' : 'mixto Vs', 'V', ok), dados: { Cs: aF(x.s), Cp: enF([x.p1, x.p2]), V: x.v }, pide: { Vk: ok }
    };
  }
  function arMixtoQk() {
    var x = mixto(); if (!x) return null;
    var uno = Math.random() < 0.5, k = uno ? x.p1 : x.p2, qk = uno ? x.q1 : x.q2, qo = uno ? x.q2 : x.q1;
    var falsas = [
      fal(x.q / 2, 'uC', 'No se reparte a la mitad: los dos del par tienen el mismo voltaje, ' + volt(x.vp) + ', y cada uno guarda ' + iC + iV + '.', true),
      fal(x.q, 'uC', 'Ésa es la del par completo: se reparte entre los dos.'),
      fal(r12(k * x.v), 'uC', 'El par no tiene todo el voltaje de la pila: tiene ' + volt(x.vp) + '.'),
      fal(qo, 'uC', 'Ésa es la del otro, el de ' + uf(uno ? x.p2 : x.p1) + '.')
    ];
    return {
      en: enMixto(x) + '¿Qué carga guarda el de ' + uf(k) + '?', ok: uc(qk), falsas: falsas, ask: 'La carga de uno',
      pasos: [pasoPar(x), pasoCe(x), pasoQ(x), 'El par tiene ' + iV + ' = ' + fr(fmt(x.q), fmt(x.cp)) + ' = ' + volt(x.vp) + '.',
        iQ + ' = ' + fmt(k) + ' × ' + fmt(x.vp) + ' = <b>' + uc(qk) + '</b>.'],
      datos: datosMixto(x, 'mixto Qk', 'µC', qk, { k: aF(k), Qk: aF(qk) }), dados: { Cs: aF(x.s), Cp: enF([x.p1, x.p2]), V: x.v }, pide: { Qk: aF(qk) }
    };
  }
  // Nivel 3 · tres en serie: la carga o el voltaje de uno.
  function arSerie3V() {
    var xs = [de(C_SER), de(C_SER), de(C_SER)], v = de(PILAS);
    if (!distintos(xs)) return null;
    var s3 = serie3(xs); if (!s3) return null;
    var q = r12(s3.ce * v); if (!porCabeza(s3.ce, v) || !limpio(q, 'uC')) return null;
    var k = de(xs), vk = r12(q / k);
    if (!limpio(vk, 'V') || !divCabeza(q, k)) return null;
    var pideV = Math.random() < 0.6;
    var en = 'Tres condensadores, de ' + lista(xs) + ', van en serie con ' + fuente(v) + '. ' + (pideV ? '¿Qué voltaje tiene el de ' + uf(k) + '?' : '¿Qué carga guarda cada uno?');
    var falsas = pideV ? [
      fal(v / 3, 'V', 'No se reparte en partes iguales: con la misma carga, ' + iV + ' = ' + fr(iQ, iC) + '.', true),
      fal(v, 'V', 'En serie, los voltajes se suman: cada uno tiene una parte de ' + volt(v) + '.'),
      fal(r12(k * v / suma(xs)), 'V', 'Al revés: en serie, el de menor capacitancia se lleva más voltaje.', true),
      fal(r12(q * k), 'V', 'Se divide: ' + iV + ' = ' + fr(iQ, iC) + '.')
    ] : [
      fal(r12(suma(xs) * v), 'uC', 'Sumaste como resistencias en serie. En serie, los condensadores se suman con los inversos.'),
      fal(r12(k * v), 'uC', 'Ésa sería con todo el voltaje en uno. En serie, el voltaje se reparte.'),
      fal(r12(q / 3), 'uC', 'En serie, todos tienen la misma carga: no se reparte.', true),
      fal(r12(v / s3.ce), 'uC', 'Se multiplica: ' + iQ + ' = ' + iCe + iV + '.', true)
    ];
    var pasos = [pasosSerie3(xs, s3) + ' = ' + uf(s3.ce) + '.', iQ + ' = ' + iCe + iV + ' = ' + fmt(s3.ce) + ' × ' + fmt(v) + ' = ' +
      (pideV ? uc(q) + ', la misma en los tres.' : '<b>' + uc(q) + '</b>, la misma en los tres.')];
    if (pideV) pasos.push(iV + ' = ' + fr(fmt(q), fmt(k)) + ' = <b>' + volt(vk) + '</b>.');
    return {
      en: en, ok: pideV ? volt(vk) : uc(q), falsas: falsas, ask: pideV ? 'El voltaje' : 'La carga',
      pasos: pasos,
      datos: datosArr(pideV ? 'Vk serie 3' : 'Q serie 3', pideV ? 'V' : 'µC', pideV ? vk : q, { serie: enF(xs), V: v, Ce: aF(s3.ce), Q: aF(q), k: aF(k), Vk: vk }),
      dados: { Cs: enF(xs), V: v }, pide: pideV ? { Vk: vk } : { Q: aF(q) }
    };
  }
  function genArreglos(nivel) {
    nivel = nivelValido(nivel);
    var fns = nivel === 1 ? [arCeParalelo, arCeSerie2, arQkParalelo]
      : nivel === 2 ? [arQSerie, arVkSerie, arCeSerie3, arQParalelo, arVParalelo, arReparto]
        : [arMixtoCe, arMixtoQ, arMixtoV, arMixtoQk, arSerie3V];
    return intenta(fns, 'Serie y paralelo', nivel);
  }

  /* ==================================================================
     Concepto
     ================================================================== */
  // [tema, nivel, pregunta, correcta, [[falsa, por qué], …], porque]
  var IDEAS = [
    ['Unidades', 1, '¿En qué unidad se mide el campo eléctrico?',
      'en N/C', [['en N', 'Ésa es la unidad de la fuerza. El campo es la fuerza por cada coulomb.'],
        ['en C', 'Ésa es la unidad de la carga.'],
        ['en N·C', 'Es fuerza entre carga, no fuerza por carga: N/C.']],
      iE + ' = ' + fr(iF, iq) + ': newtons entre coulombs, N/C.'],
    ['Dirección', 1, '¿Hacia dónde apunta el campo eléctrico de una carga positiva?',
      'hacia afuera de la carga', [['hacia la carga', 'Así apunta el de una carga negativa.'],
        ['en círculos alrededor de ella', 'Las líneas de una carga sola son rectas, como rayos.'],
        ['siempre hacia abajo', 'Apunta hacia afuera, en todas direcciones.']],
      'El campo apunta hacia donde empujaría a una carga positiva: lejos de otra positiva.'],
    ['Dirección', 1, 'El campo apunta a la derecha y ahí pones una carga negativa. ¿Hacia dónde la empuja?',
      'a la izquierda', [['a la derecha', 'Así iría una positiva. Una negativa siente la fuerza al revés del campo.'],
        ['no la empuja', 'Toda carga en un campo siente una fuerza: ' + iF + ' = ' + iq + iE + '.'],
        ['hacia arriba', 'La fuerza va en la línea del campo: a favor o en contra.']],
      'Una carga negativa siente la fuerza al revés del campo.'],
    ['Distancia', 1, 'Te alejas de una carga al doble de distancia. ¿Cuánto vale ahí su campo?',
      'la cuarta parte', [['la mitad', 'El campo va con el cuadrado de la distancia: 2 × 2 = 4.'],
        ['el doble', 'Más lejos, el campo es más débil.'],
        ['lo mismo', 'El campo baja con la distancia.']],
      'Con el doble de ' + ir + ', ' + iR2 + ' es 4 veces mayor: el campo es la cuarta parte.'],
    ['Distancia', 2, 'Te alejas de una carga al triple de distancia. ¿Cuánto vale ahí su campo?',
      'la novena parte', [['la tercera parte', 'El campo va con el cuadrado de la distancia: 3 × 3 = 9.'],
        ['la sexta parte', 'Al cuadrado es 3 × 3 = 9, no 3 × 2.'],
        ['el triple', 'Más lejos, el campo es más débil.']],
      'Con el triple de ' + ir + ', ' + iR2 + ' es 9 veces mayor: el campo es la novena parte.'],
    ['Distancia', 2, 'Te acercas a una carga a la mitad de la distancia. ¿Cuánto vale ahí su campo?',
      'el cuádruple', [['el doble', 'Va con el cuadrado: a la mitad, 2 × 2 = 4 veces más.'],
        ['la mitad', 'Más cerca, el campo es más fuerte.'],
        ['la cuarta parte', 'Ésa sería al doble de distancia, no a la mitad.']],
      'A la mitad de ' + ir + ', ' + iR2 + ' es la cuarta parte: el campo es 4 veces mayor.'],
    ['Líneas', 1, '¿Se pueden cruzar dos líneas del campo eléctrico?',
      'no, nunca', [['sí, entre dos cargas', 'Nunca: en cada punto, el campo apunta hacia un solo lado.'],
        ['sí, muy cerca de una carga', 'Nunca: si se cruzaran, el campo apuntaría hacia dos lados a la vez.'],
        ['sólo si las cargas son iguales', 'Nunca, sean como sean las cargas.']],
      'En cada punto, el campo apunta hacia un solo lado: si dos líneas se cruzaran, apuntaría hacia dos.'],
    ['Líneas', 1, '¿De dónde salen y a dónde llegan las líneas del campo eléctrico?',
      'salen de las positivas y entran a las negativas', [['salen de las negativas y entran a las positivas', 'Al revés: apuntan hacia donde iría una carga positiva.'],
        ['salen de las dos y no llegan a ninguna', 'Las de una positiva llegan a las negativas, si hay.'],
        ['dan vueltas sin salir de ninguna', 'Las del campo eléctrico salen de las cargas positivas.']],
      'Las líneas salen de las cargas positivas y entran a las negativas.'],
    ['Líneas', 2, 'En un dibujo de líneas de campo, ¿dónde es más fuerte el campo?',
      'donde las líneas están más juntas', [['donde están más separadas', 'Al revés: más juntas, más fuerte.'],
        ['donde se cruzan', 'Las líneas nunca se cruzan.'],
        ['en todos lados igual', 'Cerca de la carga están más juntas: ahí es más fuerte.']],
      'Donde las líneas están más juntas, el campo es más fuerte: cerca de las cargas.'],
    ['Campo', 2, 'Si quitas la carga de prueba, ¿qué pasa con el campo de la carga que lo crea?',
      'sigue ahí, igual', [['desaparece', 'El campo lo crea la otra carga: existe aunque nadie lo sienta.'],
        ['se hace el doble', 'No depende de la carga de prueba.'],
        ['se hace más débil', 'No depende de la carga de prueba, sólo de ' + iQ + ' y de ' + ir + '.']],
      'El campo existe aunque no haya otra carga para sentirlo: sólo depende de ' + iQ + ' y de ' + ir + '.'],
    ['Vector', 1, '¿Por qué el campo eléctrico es un vector?',
      'tiene tamaño y dirección', [['porque se mide en N/C', 'Las unidades no lo hacen vector: lo hace tener dirección.'],
        ['porque es muy grande', 'Un vector puede ser chico o grande: lo que importa es su dirección.'],
        ['no es un vector', 'Sí lo es: apunta hacia donde empujaría a una carga positiva.']],
      'Tiene tamaño, en N/C, y dirección: hacia donde empujaría a una carga positiva.'],
    ['La Tierra', 2, 'Con buen tiempo, ¿hacia dónde apunta el campo eléctrico cerca del suelo?',
      'hacia abajo', [['hacia arriba', 'Apunta hacia el suelo: la superficie de la Tierra tiene carga negativa.'],
        ['no hay campo', 'Sí hay: de 100 a 150 N/C, más o menos.'],
        ['hacia el norte', 'Hacia el norte apunta una brújula; el campo eléctrico apunta hacia el suelo.']],
      'Cerca del suelo, con buen tiempo, el campo de la Tierra es de 100 a 150 N/C y apunta hacia abajo.'],
    ['Condensador', 1, '¿Por qué no pasa carga de una placa a la otra de un condensador?',
      'entre las placas hay un aislante', [['las placas son de plástico', 'Las placas son de metal; lo aislante es lo de en medio.'],
        ['los electrones no se mueven', 'Sí se mueven: van por los cables y la pila, de una placa a la otra.'],
        ['sí pasa: por eso se carga', 'Pasa por los cables y la pila, nunca por el hueco entre las placas.']],
      'Entre las placas hay aire u otro aislante: los electrones van de una placa a la otra por los cables y la pila.'],
    ['Condensador', 1, 'Un condensador está conectado a una pila. ¿Qué carga tienen sus placas?',
      'una +' + iQ + ' y la otra ' + MENOS + iQ, [['las dos +' + iQ, 'Una pierde electrones y la otra los gana: quedan con signos contrarios.'],
        ['una ' + iQ + ' y la otra nada', 'Los electrones que salen de una placa llegan a la otra.'],
        ['una +' + iQ + ' y la otra ' + MENOS + '2' + iQ, 'Las dos tienen la misma cantidad: los electrones sólo cambian de placa.']],
      'Los electrones que salen de una placa llegan a la otra: una queda con +' + iQ + ' y la otra con ' + MENOS + iQ + '.'],
    ['Capacitancia', 1, 'Conectas un condensador a una pila del doble de voltaje. ¿Qué pasa con su carga?',
      'se duplica', [['no cambia', 'Con más voltaje guarda más carga: ' + iQ + ' = ' + iC + iV + '.'],
        ['se reduce a la mitad', 'Más voltaje, más carga, no menos.'],
        ['se cuadruplica', iQ + ' = ' + iC + iV + ' es directa: el doble, no el cuádruple.']],
      iQ + ' = ' + iC + iV + ': con la misma capacitancia, el doble de voltaje da el doble de carga.'],
    ['Capacitancia', 2, '¿Qué le aumenta la capacitancia a un condensador?',
      'acercar sus placas', [['separar sus placas', 'Al revés: más cerca, más capacitancia.'],
        ['hacer sus placas más chicas', 'Al revés: más área, más capacitancia.'],
        ['quitarle el aislante de en medio', 'Al revés: con un aislante entre las placas, más capacitancia.']],
      'Más área, placas más cerca o un aislante entre ellas: más capacitancia.'],
    ['Unidades', 1, '¿Qué se mide en faradios?',
      'la capacitancia', [['la fuerza', 'La fuerza se mide en newtons. Su letra, ' + iF + ', se parece al símbolo del faradio, F.'],
        ['la carga', 'La carga se mide en coulombs, C.'],
        ['el campo eléctrico', 'El campo se mide en N/C.']],
      'El faradio, F, mide la capacitancia, ' + iC + '. En los circuitos se usa el ' + UF + '.'],
    ['Unidades', 2, 'Con ' + iC + ' en ' + UF + ' y ' + iV + ' en volts, ¿en qué unidad sale ' + iQ + ' = ' + iC + iV + '?',
      'en ' + UC, [['en C', 'Los ' + UF + ' dan ' + UC + ': si la quieres en coulombs, falta pasarla.'],
        ['en ' + UF, 'El ' + UF + ' es de la capacitancia; la carga va en coulombs.'],
        ['en V', 'Los volts son del voltaje.']],
      'Microfaradios por volts dan microcoulombs: 4 ' + UF + ' × 9 V = 36 ' + UC + '.'],
    ['Serie', 1, 'En serie, ¿qué tienen igual todos los condensadores?',
      'la carga', [['el voltaje', 'El mismo voltaje lo tienen en paralelo.'],
        ['la capacitancia', 'Pueden ser distintos.'],
        ['nada', 'La carga: lo que sale de una placa llega a la siguiente.']],
      'En serie, la carga que sale de una placa llega a la siguiente: todos tienen la misma.'],
    ['Paralelo', 1, 'En paralelo, ¿qué tienen igual todos los condensadores?',
      'el voltaje', [['la carga', 'La misma carga la tienen en serie; en paralelo, cada uno guarda según su capacitancia.'],
        ['la capacitancia', 'Pueden ser distintos.'],
        ['nada', 'El voltaje: todos van a los mismos dos puntos.']],
      'En paralelo, todos van a los mismos dos puntos: tienen el mismo voltaje, y sus cargas se suman.'],
    ['Serie', 2, 'Dos condensadores van en serie. ¿Cómo es su equivalente?',
      'menor que el más chico', [['mayor que el más grande', 'Así es en paralelo.'],
        ['la suma de los dos', 'Así se suman las resistencias en serie; los condensadores, al revés.'],
        ['igual al más chico', 'Es todavía menor: en serie, la capacitancia baja.']],
      'En serie se suman los inversos: la equivalente es menor que la más chica.'],
    ['Paralelo', 2, 'Dos condensadores van en paralelo. ¿Cómo es su equivalente?',
      'la suma de los dos', [['menor que el más chico', 'Así es en serie.'],
        ['el producto entre la suma', 'Así se combinan dos en serie.'],
        ['el promedio de los dos', 'En paralelo se suman completas.']],
      'En paralelo, las cargas se suman: ' + iCe + ' = ' + iC1 + ' + ' + iC2 + ', mayor que la más grande.'],
    ['Serie', 3, 'Dos condensadores distintos van en serie con una pila. ¿Cuál tiene más voltaje?',
      'el de menor capacitancia', [['el de mayor capacitancia', 'Al revés: con la misma carga, ' + iV + ' = ' + fr(iQ, iC) + ' es mayor donde la capacitancia es menor.'],
        ['los dos igual', 'Así sería en paralelo, o si fueran iguales.'],
        ['ninguno: no tienen voltaje', 'Cada uno tiene una parte del de la pila.']],
      'En serie tienen la misma carga: ' + iV + ' = ' + fr(iQ, iC) + ' es mayor en el de menor capacitancia.'],
    ['Energía', 2, 'Además de carga, ¿qué guarda un condensador cargado?',
      'energía', [['corriente', 'La corriente pasa por los cables mientras se carga; no se guarda.'],
        ['resistencia', 'No guarda resistencia.'],
        ['masa', 'Su masa no cambia al cargarse: los electrones sólo cambian de placa.']],
      'Guarda energía: la del flash de una cámara, que se suelta de golpe.'],
    ['La carga que crea', 2, 'En el campo de una carga, ' + iE + ' = ' + fr(iK + iQ, iR2) + ', ¿qué carga va?',
      'la que crea el campo', [['la que siente el campo', 'La carga de prueba no cambia el campo de la otra.'],
        ['las dos, multiplicadas', 'Ésa es la fuerza de Coulomb, no el campo.'],
        ['la suma de las dos', 'Sólo va la que crea el campo.']],
      iQ + ' es la que crea el campo. La que lo siente, ' + iq + ', sólo va en ' + iF + ' = ' + iq + iE + '.']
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

  M.GENERADORES['cec-campo'] = genCampo;
  M.GENERADORES['cec-condensador'] = genCondensador;
  M.GENERADORES['cec-arreglos'] = genArreglos;
  M.GENERADORES['cec-ideas'] = genIdeas;
  M.campoElectricoCondensadores = {
    fmt: fmt, repite: repite, huella: huella, cantidades: cantidades, claveTexto: claveTexto, valor: valor, IDEAS: IDEAS,
    YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA, K: K, CHISPA: CHISPA
  };
})();
