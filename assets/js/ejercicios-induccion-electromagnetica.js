/*
 * ejercicios-induccion-electromagnetica.js — Física, semana 26: «La inducción electromagnética».
 * Generadores para la práctica sin fin y el reto relámpago.
 *
 * Se carga después de ejercicios-motor.js y ejercicios-fisica.js: usa los ayudantes de M.fisica (armar,
 * azar…). Sale del temario de la UNAM, tema 6 (6.6 Inducción electromagnética, 6.7 a 6.11: los campos que se
 * crean uno al otro y las ondas). Las letras, como en la lección: B el campo (T), A el área (m²; los cm² se pasan
 * con un paréntesis al cuadrado), Φ = BA el flujo (Wb = T·m²), N las vueltas, ε = NΔΦ/Δt el voltaje inducido (V;
 * Lenz da el signo, aquí se pide su tamaño) y, en el transformador, Vs/Vp = Ns/Np y Vp Ip = Vs Is. Tres
 * generadores con cuentas, con tres niveles cada uno, y uno de concepto:
 *
 *   ie-flujo          el flujo magnético.
 *                     1 · Φ = BA de frente; despeja B o A; de canto, 0; si el campo o el área cambian k veces
 *                     2 · el área en cm² (Φ, B o el área en cm²); el campo de la Tierra; el radio al doble (el área,
 *                         al cuádruple); el campo y el área cambian a la vez
 *                     3 · Φ = BA cos θ con 60° (contra la perpendicular o 30° contra el plano), 0° y 90° dichos con
 *                         «perpendicular» y «paralelo» al plano; despeja B con 60°; la espira gira a 60° o de canto
 *   ie-faraday        la ley de Faraday, ε = NΔΦ/Δt.
 *                     1 · el voltaje desde ΔΦ y Δt; desde el flujo de antes y el de después; más vueltas o menos
 *                         tiempo (proporciones)
 *                     2 · el campo sube, baja o se apaga (con el área en m²); el área cambia; despeja Δt, N o ΔΦ;
 *                         el imán quieto (0 V); dos cambios a la vez
 *                     3 · el campo cambia con el área en cm²; la bobina gira de frente a de canto (o a 60°); da
 *                         media vuelta o el campo se invierte (2BA); despeja B cuando el electroimán se apaga; Δt en ms
 *   ie-transformador  el transformador, Vs/Vp = Ns/Np y Vp Ip = Vs Is, con aparatos de verdad.
 *                     1 · Vs; Ns; cuántas veces lo sube o lo baja
 *                     2 · Np; Vp; la corriente del primario o la del secundario
 *                     3 · la corriente del primario desde las vueltas; la potencia; la corriente de una línea,
 *                         I = P/V; qué le pasa a la corriente si el voltaje sube o baja k veces
 *   ie-ideas          concepto: el imán quieto, la pila y el transformador, Lenz, el generador y el motor, 60 Hz, la
 *                     transmisión, los campos que se crean uno al otro y la luz. Tiene pocas versiones por naturaleza
 *                     y no cuenta para el mínimo de 200 enunciados. Recuerda las que ya salieron en cada nivel para
 *                     no repetirlas en una tanda.
 *
 * Números para hacer de cabeza (Gil enseña sin calculadora): todas las opciones, la correcta y las falsas, salen
 * exactas con a lo más dos decimales (en notación científica, el coeficiente) o con «≈». En el nivel 1, todas en
 * decimal. NΔΦ sale de dos cifras y Δt divide fácil; en el transformador, la razón de voltajes o las vueltas por volt
 * salen enteras o con un decimal. Cada opción falsa es un error real, con su explicación, y sólo se ofrece si se
 * escribe de cabeza. Los datos son de verdad: el enchufe da 120 V (127 V sólo cuando las vueltas lo dejan de
 * cabeza) a 60 Hz; los eliminadores dan de 3 a 12 V; el transformador del poste baja 13,200 V; las plantas suben a
 * 69,000, 115,000, 230,000 o 400,000 V; el campo de la Tierra en México, unos 4 × 10⁻⁵ T; un resonador, 1.5 o 3 T.
 * Lo que la lección ya resuelve no sale aquí: ver YA_RESUELTOS. M.induccionElectromagnetica queda expuesto para las
 * pruebas y para la tarea.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var azar = F.azar;
  var NB = ' ';
  var MENOS = F.MENOS;

  /* ---------- Números y textos ---------- */
  function r6(x) { return Math.round(x * 1e6) / 1e6; }
  // Quita el ruido de los flotantes: 0.3 × 0.2 = 0.06000000000000001 → 0.06.
  function limpia(x) { return Number(Number(x).toPrecision(10)); }
  // Punto decimal, coma en los miles (13,200) y signo menos tipográfico.
  function fmt(x) {
    var r = r6(x); if (r === 0) r = 0;
    var p = String(Math.abs(r)).split('.');
    if (p[0].length >= 4) p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (r < 0 ? MENOS : '') + p.join('.');
  }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function b(s) { return '<b>' + s + '</b>'; }
  function sub(x, i) { return x + '<sub>' + i + '</sub>'; }
  // Exacto con dos decimales o menos.
  function exacto(x) { return isFinite(x) && Math.abs(r6(x) * 100 - Math.round(r6(x) * 100)) < 1e-6; }
  // Cifras significativas: 13,200 → 3; 0.06 → 1; 1.5 → 2.
  function cifras(x) {
    return Math.abs(Math.round(x * 100) / 100).toFixed(2).replace('.', '').replace(/^0+/, '').replace(/0+$/, '').length;
  }
  function falsa(cond, h, err) { return cond ? { h: h, err: err } : null; }
  function entero(x) { return isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9; }

  // Notación científica: x = c × 10^e, con 1 ≤ c < 10.
  function partes(x) {
    var s = Math.abs(limpia(x)).toExponential(9).split('e');
    return { c: Number(Number(s[0]).toPrecision(9)), e: Number(s[1]) };
  }
  function pot(e) { return '10<sup>' + (e < 0 ? MENOS + (-e) : e) + '</sup>'; }
  function sci(x) { var p = partes(x); return fmt(p.c) + NB + '×' + NB + pot(p.e); }
  // En decimal si es corto (de 0.01 a menos de 100,000, con a lo más dos decimales); si no, en notación científica.
  function corto(x) { var a = Math.abs(x); return a >= 0.01 && a < 100000 && exacto(a); }
  function num(x) { return x === 0 ? '0' : corto(x) ? fmt(x) : sci(x); }
  // Volts, vueltas y watts van en decimal hasta 10 millones (400,000 V, como en la lección).
  function numD(x) { var a = Math.abs(x); return x === 0 ? '0' : exacto(a) && a >= 0.01 && a < 1e7 ? fmt(x) : sci(x); }
  // El número y su unidad, con un espacio que no se parte: F.juntar no une T, Wb, V, «vueltas» ni una potencia de 10.
  function con(x, u) { return num(x) + NB + u; }
  function conD(x, u) { return numD(x) + NB + u; }
  function volts(x) { return conD(x, 'V'); }
  function vueltas(x) { return conD(x, 'vueltas'); }
  // ¿Se escribe de cabeza? En decimal, exacto, de 0.01 en adelante y con a lo más cuatro cifras; en notación
  // científica, con un coeficiente de a lo más tres cifras y dos decimales. d: en decimal hasta 10 millones.
  function sciOK(x) { var p = partes(x); return exacto(p.c) && cifras(p.c) <= 3; }
  function escribe(x, d) {
    if (!isFinite(x) || x <= 0) return false;
    x = limpia(x);
    if (exacto(x) && x >= 0.01 && x < (d ? 1e7 : 1e5)) return cifras(x) <= 4;
    return sciOK(x);
  }
  // En el nivel 1, todo en decimal: exacto, de 0.01 en adelante, con a lo más cuatro cifras.
  function decimal(x, tope) { return isFinite(x) && x >= 0.01 && x <= (tope || 1e6) && exacto(x) && cifras(x) <= 4; }
  // Una falsa con «≈» (quien usa cos 30° ≈ 0.87 en vez de cos 60°): redondeada a dos decimales, si pasa de 0.1.
  function casi(x) { var v = Math.round(x * 100) / 100; return x >= 0.1 && Math.abs(v - x) > 1e-9 ? v : null; }

  var PHI = 'Φ', EPS = 'ε';
  var VP = sub('V', 'p'), VS = sub('V', 's'), NP = sub('N', 'p'), NS = sub('N', 's'), IP = sub('I', 'p'), IS = sub('I', 's');
  var MEDIO = fr('1', '2');
  // El paso de cm² a m², con el paréntesis al cuadrado, como en Conversiones: 200 cm² (1 m/100 cm)² = 0.02 m².
  function aM2(cm2) { return limpia(cm2 / 10000); }
  // Los cm² se pasan con un paréntesis al cuadrado, como en Conversiones y en Fluidos en movimiento: el cm que se
  // cancela lleva su raya, y el cuadrado va arriba, a la derecha del paréntesis (los estilos, en el CSS de la lección).
  function tacha(u) { return '<span class="conv-u conv-u--tachada">' + u + '</span>'; }
  var M_DE_CM = '<span class="conv-pot"><span class="conv-par">(</span>' + fr('1' + NB + 'm', '100' + NB + tacha('cm')) +
    '<span class="conv-par">)</span><span class="conv-exp">2</span></span>';
  function pasaCm(cm2) {
    return fmt(cm2) + NB + tacha('cm') + '²' + NB + M_DE_CM + ' = ' + fmt(aM2(cm2)) + NB + 'm²';
  }

  /* ---------- Lo que ya está resuelto en la lección no sale aquí ----------
     Huella de un ejercicio: sus cantidades, cada una con su papel, ya en las unidades de la lista, ordenadas y
     unidas con «|». Cada dato se anota una sola vez, en una sola unidad (el área siempre en m², ya pasada de cm²;
     el tiempo en s, ya pasado de ms). Nunca se anota lo que se calcula en medio (ΔΦ, si se dan B y A). Los papeles:
       el flujo        B (el campo, T), A (el área, m²), Phi (el flujo que se da o se pide, Wb), th (el ángulo entre
                       el campo y la perpendicular a la espira, en grados; sólo si no es 0: de canto es th:90),
                       Phi0 (el flujo de antes, Wb), kB y kA (por cuánto se multiplica el campo o el área: 2 = al
                       doble, 0.5 = a la mitad), kr (por cuánto se multiplica el radio);
       Faraday         N (las vueltas; una espira es N:1, salvo la espira elástica, que no la anota), dPhi (el
                       cambio del flujo en cada vuelta, Wb, cuando se da), Phi0 y Phif (el flujo de antes y el de
                       después, cuando se dan los dos), Phi (el flujo que no cambia, con el imán quieto), B0 y Bf (el
                       campo de antes y el de después, T; al apagarse, Bf:0), B (el campo que no cambia, o el que se
                       pide), A, A0 y Af (el área, la de antes y la de después, m²), th (el ángulo al que llega la
                       bobina que gira: 90 de canto, 60, o 180 si da media vuelta o el campo se invierte), dt (el
                       tiempo, s), eps (el voltaje, V), eps0 (el voltaje de antes), kN (por cuánto se multiplican las
                       vueltas), kt (por cuánto se multiplica el tiempo: 0.5 = en la mitad del tiempo);
       el transformador  Vp y Vs (los voltajes del primario y del secundario, V; en una línea, el de la línea es Vs),
                       Np y Ns (sus vueltas), Ip e Is (sus corrientes, A; la de una línea es Is), P (la potencia, W),
                       kV (por cuánto se multiplica el voltaje: 0.1 = lo baja 10 veces) y kI (por cuánto se
                       multiplica la corriente).
     Los números van como en JavaScript, con seis cifras: «0.006», «4e-5», «400000», «0.333333», sin unidades ni
     comas. Una entrada junta todo lo que se dice de un mismo problema, con sus respuestas; puede traer de más, nunca
     de menos. Un ejercicio la repite si todas sus cantidades (datos y respuesta) están en ella, o si dos de sus datos
     están en ella aunque pregunte otra cosa: 120 V y 12 V son los del ejemplo de la lámpara, aunque las vueltas sean
     otras. Un dato que vale 0 no cuenta como dato. Una pregunta sin cantidades (las de concepto) se compara por su
     texto: «texto:<enunciado en minúsculas, sin etiquetas>». */
  var YA_RESUELTOS = [
    // El flujo: una espira de 0.2 m² en un campo de 0.5 T; de frente, 0.1 Wb; a 60°, 0.05 Wb; de canto, 0.
    'A:0.2|B:0.5|Phi:0.1',
    'A:0.2|B:0.5|Phi:0.05|th:60',
    'A:0.2|B:0.5|Phi:0|th:90',
    // Los cm²: 200 cm² = 0.02 m²; en 0.3 T, 6 × 10⁻³ Wb (también en Cuidado).
    'A:0.02|B:0.3|Phi:0.006',
    // Faraday: 100 vueltas, 0.03 Wb en 0.5 s, 6 V; el doble de vueltas o la mitad del tiempo, 12 V; las dos cosas,
    // 24 V.
    'N:100|dPhi:0.03|dt:0.5|eps:6',
    'N:200|dPhi:0.03|dt:0.5|eps:12',
    'N:100|dPhi:0.03|dt:0.25|eps:12',
    'eps0:6|eps:12|kN:2',
    'eps0:6|eps:12|kt:0.5',
    'eps0:6|eps:24|kN:2|kt:0.5',
    // El transformador del cargador: de 120 V a 5 V, 1,200 vueltas y 50; si da 2.4 A, el primario toma 0.1 A.
    'Np:1200|Ns:50|Vp:120|Vs:5',
    'Ip:0.1|Is:2.4|Vp:120|Vs:5',
    // La planta: de 20,000 V a 400,000 V, 20 veces el voltaje y 20 veces menos corriente.
    'Vp:20000|Vs:400000',
    'kI:0.05|kV:20',
    // Cuidado: 1,000 y 50 vueltas con 120 V dan 6 V (no 2,400 V); 10 veces el voltaje, 10 veces menos corriente.
    'Np:1000|Ns:50|Vp:120|Vs:6',
    'kI:0.1|kV:10',
    // Ejemplo 1: 200 vueltas de 50 cm², el campo sube de 0.1 T a 0.5 T en 0.2 s: 2 V; en 0.1 s, 4 V.
    'A:0.005|B0:0.1|Bf:0.5|N:200|dt:0.2|eps:2',
    'A:0.005|B0:0.1|Bf:0.5|N:200|dt:0.1|eps:4',
    // Ejemplo 2: la lámpara de halógeno, de 120 V a 12 V; 1,500 vueltas y 150; el foco toma 4 A y el primario, 0.4 A.
    'Ip:0.4|Is:4|Np:1500|Ns:150|Vp:120|Vs:12'
  ];
  // La hoja de Gil (Física 10) cuenta la ley de Faraday con palabras, sin problemas con números: la lista queda vacía.
  var DE_LA_HOJA = [];
  // La tarea del cuaderno (examenes-pdf/tarea-induccion-electromagnetica.html): sus 120 huellas, de
  // excluir-practica.json, para que la práctica no repita sus ejercicios.
  var EN_LA_TAREA = [
    "A0:0.03|Af:0.09|B:0.4|dPhi:0.024|dt:0.15|eps:0.16", "A0:0.16|Af:0.07|B:0.7|dPhi:0.063|dt:0.3|eps:0.21",
    "A:0.0004|B0:0|Bf:0.35|N:750|dPhi:0.00014|dt:0.05|eps:2.1",
    "A:0.0006|B0:0.05|Bf:0.35|N:2000|dPhi:0.00018|dt:0.03|eps:12",
    "A:0.0018|B0:1.8|Bf:1.3|N:900|dPhi:0.0009|dt:0.09|eps:9",
    "A:0.0028|B0:0|Bf:0.75|N:320|dPhi:0.0021|dt:0.07|eps:9.6", "A:0.0035|B:0.2|Phi:0.0007",
    "A:0.003|B:0.005|Phi:0.000015", "A:0.0045|B0:1.4|Bf:0|N:150|dPhi:0.0063|dt:0.07|eps:13.5",
    "A:0.0072|B0:0.7|Bf:0.2|N:160|dPhi:0.0036|dt:0.18|eps:3.2", "A:0.009|B:0.5|Phi:0.0045",
    "A:0.014|B0:0.15|Bf:0.65|N:350|dPhi:0.007|dt:0.35|eps:7", "A:0.016|B:0.25|Phi:0.004",
    "A:0.016|B:0.55|N:1250|dPhi:0.0044|dt:0.11|eps:50|th:60", "A:0.018|B:0.4|Phi:0.0072", "A:0.024|B:0.5|Phi:0.012",
    "A:0.045|B:0.2|Phi:0.009", "A:0.05|B:1.6|Phi:0.08", "A:0.07|B:0.3|Phi:0.021", "A:0.07|B:1.4|Phi:0.049|th:60",
    "A:0.08|A:8|B:0.45|Phi:0.036|Phi:3.6", "A:0.09|B:0.08|N:125|dPhi:0.0072|dt:0.12|eps:7.5|th:90",
    "A:0.14|B:0.6|Phi:0.084", "A:0.18|B:0.7|Phi:0.063|th:60", "A:0.22|B:0.5|Phi:0.11",
    "A:0.24|B:0.35|Phi:0.042|th:60", "A:0.25|B:0.12|Phi:0.03", "A:0.25|B:0.24|Phi:0.06", "A:0.2|B:0.35|Phi:0.07",
    "A:0.35|B:0.00004|Phi:0.000014", "A:0.36|B:0.25|Phi:0.09", "A:0.36|B:0.45|Phi:0.081|th:60",
    "A:0.36|B:0.85|Phi:0|th:90", "A:0.3|B:0.7|Phi:0.21", "A:0.4|B:0.55|Phi:0.22", "A:0.5|B:0.08|Phi:0.04",
    "A:0.5|B:0.14|Phi:0.07", "A:0.6|B:0.45|Phi:0.27", "A:0.6|B:0.65|Phi:0.39", "A:0.75|B:0.4|Phi:0.3",
    "A:9|B:0.00004|N:75|Phi0:0.00036|dPhi:0.00036|dt:0.45|eps:0.06|th:90",
    "Ip:0.12|Is:0.9|Np:1050|Ns:140|P:14.4|Vp:120|Vs:16", "Ip:0.35|Is:1.4|P:42|Vp:120|Vs:30",
    "Ip:0.44|Is:1.65|P:52.8|Vp:120|Vs:32", "Ip:0.45|Is:1.35|P:54|Vp:120|Vs:40", "Ip:0.55|Is:4.4|P:66|Vp:120|Vs:15",
    "Ip:0.7|Is:1.75|P:84|Vp:120|Vs:48", "Ip:1.75|Is:35|P:840|Vp:480|Vs:24", "Ip:10|Is:400|P:2400|Vp:240|Vs:6",
    "Is:160|P:18400000|Vs:115000", "Is:180|Is:90|P:36000000|Vs:200000|Vs:400000",
    "Is:2.1|Np:3810|Ns:150|P:10.5|Vp:127|Vs:5", "Is:70|P:28000000|Vs:400000", "N:1200|dPhi:0.002|dt:0.15|eps:16",
    "N:140|dPhi:0.006|dt:0.04|eps:21", "N:140|dPhi:0.009|dt:0.3|eps:4.2",
    "N:1500|Phi0:0.002|Phif:0.009|dPhi:0.007|dt:0.15|eps:70", "N:240|dPhi:0.005|dt:0.06|eps:20",
    "N:30|Phi0:0.11|Phif:0.25|dPhi:0.14|dt:0.75|eps:10|eps:5.6", "N:350|dPhi:0.002|dt:0.05|eps:14",
    "N:35|dPhi:0.004|dt:0.05|eps:2.8", "N:450|dPhi:0.004|dt:0.015|eps:120", "N:540|dPhi:0.0005|dt:0.06|eps:4.5",
    "N:55|dPhi:0.012|dt:0.04|eps:0.3|eps:16.5", "N:60|Phi0:0.42|Phif:0.07|dPhi:0.35|dt:0.35|eps:60",
    "N:60|dPhi:0.035|dt:0.3|eps:7", "N:700|dPhi:0.003|dt:0.2|eps:10.5", "N:70|dPhi:0.004|dt:0.5|eps:0.56",
    "N:70|dPhi:0.04|dt:0.08|eps:35", "N:75|dPhi:0.032|dt:0.03|eps:80", "N:900|dPhi:0.0004|dt:0.04|eps:9",
    "N:90|Phi0:0.13|Phif:0.27|dPhi:0.14|dt:0.7|eps:18", "Np:1120|Ns:70|kV:0.0625",
    "Np:112|Ns:7000|Vp:120|Vs:7500|kV:62.5", "Np:1270|Ns:160|Vp:127|Vs:16", "Np:1400|Ns:105|Vp:240|Vs:18",
    "Np:140|Ns:4900|kV:35", "Np:160|Ns:2800|Vp:120|Vs:2100", "Np:180|Ns:54|Vp:120|Vs:36",
    "Np:2000|Ns:500|Vp:480|Vs:120", "Np:320|Ns:32|Vp:240|Vs:24", "Np:630|Ns:105|Vp:120|Vs:20|Vs:720",
    "Np:780|Ns:65|Vp:120|Vs:10", "Np:840|Ns:126|Vp:120|Vs:18", "Np:880|Ns:44|Vp:240|Vs:12",
    "Np:900|Ns:15|Vp:13200|Vs:220", "Phi0:0.008|Phi:0.072|kA:9|kr:3", "Phi0:0.035|Phi:0.14|kA:4|kr:2",
    "Phi0:0.07|Phi:0.35|kB:5", "Phi0:0.27|Phi:0.36|kA:0.333333|kB:4", "Phi0:0.34|Phi:0|th:90",
    "Phi0:0.46|Phi:0.23|th:60", "Phi0:0.48|Phi:0.12|kA:0.25", "Vp:9|Vs:0|Vs:90|kV:10", "eps0:1.2|eps:12|kN:5|kt:0.5",
    "eps0:14|eps:28|kt:0.5", "eps0:4.5|eps:9|kN:6|kt:3", "eps0:7|eps:21|kN:3", "kI:0.166667|kV:6",
    "kI:15|kV:0.0666667",
    "texto:ahora alejas ese mismo polo sur. ¿qué polo aparece del lado del imán? ¿lo empuja o lo jala?",
    "texto:al meter un imán, la aguja del medidor se va a la derecha. ¿hacia dónde se va cuando lo sacas?",
    "texto:después apagas el electroimán. mientras su campo baja, ¿qué le pasa a la bobina?",
    "texto:el imán se queda quieto y tú mueves la bobina hacia su polo norte. ¿sientes un empujón o un jalón?",
    "texto:en la entrada de un museo, un arco detecta la hebilla de tu cinturón. ¿cómo lo hace?",
    "texto:en los contactos de tu casa, los volts no se quedan fijos como en una pila. ¿qué hacen, y por qué?",
    "texto:giras más rápido el imán frente a la bobina de un generador. ¿cuesta más girarlo o menos? ¿por qué?",
    "texto:junto a una bobina conectada a un foco, enciendes un electroimán. mientras su campo sube, ¿la bobina es empujada o jalada?",
    "texto:la bobina tiene los extremos sueltos, sin foco. ¿cuesta trabajo meterle el imán?",
    "texto:la luz de una bici con dinamo brilla más cuando pedaleas rápido. ¿por qué?",
    "texto:metes rápido el sur de un imán en una bobina que tiene un foco conectado. del lado del imán, ¿se forma un norte o un sur?",
    "texto:metes y sacas un imán de una bobina y el foco prende. ¿de dónde sale esa energía?",
    "texto:repites lo mismo, pero metes el imán por el polo contrario. ¿hacia dónde se va ahora la aguja al meterlo?",
    "texto:tu celular manda la voz con una onda electromagnética. ¿qué campos se crean uno al otro en ella? ¿qué tan rápido viaja?",
    "texto:un aro de plástico rodea un electroimán que se enciende. como el plástico no conduce, ¿se induce algo?",
    "texto:un cargador baja el voltaje del enchufe para el celular. ¿qué bobina tiene más vueltas, la del enchufe o la del celular?",
    "texto:un coche eléctrico frena usando su motor como generador. ¿qué gana con eso? ¿por qué frena?",
    "texto:una estufa de inducción calienta una olla de hierro, pero la cubierta de vidrio casi no se calienta. ¿qué hace la bobina de abajo?",
    "texto:una hidroeléctrica aprovecha el agua de un río. ¿qué hace el agua, y en qué parte de la planta aparece el voltaje?",
    "texto:una licuadora y la dinamo de una bici tienen imanes y bobinas. ¿en qué se distinguen?"
  ];

  function plano(html) {
    return String(html || '').replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<\/?sub>/g, '').replace(/<[^>]+>/g, ' ')
      .replace(/[  ]/g, ' ').replace(/−/g, '-').replace(/\s+/g, ' ');
  }
  function claveTexto(html) { return 'texto:' + plano(html).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function valor(v) { return typeof v === 'number' ? String(Number(v.toPrecision(6))) : String(v); }
  // Las cantidades de un ejercicio, desde sus papeles: { B: 0.5, A: 0.2 } → ['A:0.2', 'B:0.5'].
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
    return cantidades(d).join('|');
  }
  var LISTAS = YA_RESUELTOS.concat(DE_LA_HOJA, EN_LA_TAREA);
  var RESUELTOS = LISTAS.filter(function (k) { return k.indexOf('texto:') !== 0; }).map(function (k) { return k.split('|'); });
  var TEXTOS = {};
  LISTAS.forEach(function (k) { if (k.indexOf('texto:') === 0) TEXTOS[k] = true; });
  function dentro(lista, entrada) {
    var resto = entrada.slice();
    return lista.every(function (c) { var i = resto.indexOf(c); if (i < 0) return false; resto.splice(i, 1); return true; });
  }
  // p = { en, dados: { papel: valor }, pide: { papel: valor } }.
  function repite(p) {
    if (TEXTOS[claveTexto(p.en)]) return true;
    var todas = cantidades(p.dados).concat(cantidades(p.pide)).sort();
    var datos = cantidades(p.dados).filter(function (c) { return c.split(':')[1] !== '0'; });
    return RESUELTOS.some(function (e) {
      if (todas.length >= 2 && dentro(todas, e)) return true;
      return datos.filter(function (c) { return e.indexOf(c) >= 0; }).length >= 2;
    });
  }

  /* ---------- Armado ----------
     q = { en, ok, falsas: [{ h, err }] (las que no salen van como null), pasos, datos, dados, pide, ask }.
     Hacen falta tres falsas distintas entre sí y de la correcta: si no, se buscan otros datos. En el nivel 2,
     el del reto, la pregunta cabe en 120 caracteres, cada opción en 45 y el «porque» en 170. */
  function limpiaFalsas(lista) { return lista.filter(function (f) { return f && f.h !== undefined && f.h !== null; }); }
  // Si la correcta va en decimal, una falsa en notación científica la delataría: sólo van las decimales (y si no
  // alcanzan tres, se buscan otros datos).
  function falsasDe(q) {
    var todas = limpiaFalsas(q.falsas);
    if (/10<sup>/.test(q.ok)) return todas;
    return todas.filter(function (f) { return !/10<sup>/.test(f.h); });
  }
  function suficientes(q) {
    var vistas = {}, n = 0;
    vistas[F.juntar(q.ok)] = true;
    falsasDe(q).forEach(function (f) {
      var h = F.juntar(f.h);
      if (!vistas[h]) { vistas[h] = true; n++; }
    });
    return n >= 3;
  }
  function cabeEnReto(q) {
    if (plano(q.en).trim().length > 120) return false;
    if (plano(q.ok).trim().length > 45) return false;
    if (falsasDe(q).some(function (f) { return plano(f.h).trim().length > 45; })) return false;
    return plano((q.pasos || []).join(' ')).trim().length <= 170;
  }
  function arma(q, tema) {
    return F.armar(q.en, q.ok, falsasDe(q), {
      ask: q.ask || 'Resuelve', tema: tema, pasos: q.pasos || [], texto: true,
      datos: Object.assign({}, q.datos, { dados: q.dados, pide: q.pide })
    });
  }
  function intenta(fns, tema, nivel) {
    var p = null, respaldo = null, q;
    for (var i = 0; i < 4000; i++) {
      q = azar(fns)();
      if (!q || !suficientes(q)) continue;
      if (nivel === 2 && !cabeEnReto(q)) continue;
      if (!repite(q)) { p = q; break; }
      respaldo = respaldo || q;
    }
    q = p || respaldo;
    return arma(q, tema);
  }
  function nivelValido(n) { return n === 2 || n === 3 ? n : 1; }

  /* ==================================================================
     ie-flujo · Φ = BA (y Φ = BA cos θ)
     ================================================================== */
  var B1 = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8, 0.9, 1, 1.2, 1.5, 2];
  var A1 = [0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3, 0.4, 0.45, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
  // Arriba de 1 T (un electroimán de laboratorio) la espira es chica: a lo más 0.12 m².
  function creible(B, A) { return B <= 1 || A <= 0.12; }
  var FRENTE = [
    { en: 'Una espira de {A} está de frente a un campo magnético de {B}. ¿Cuánto flujo la atraviesa?' },
    { en: 'Un campo magnético de {B} atraviesa de frente una espira de {A}. ¿Cuánto vale el flujo?' },
    { en: 'Cada vuelta de una bobina encierra {A} y está de frente a un campo de {B}. ¿Cuánto flujo pasa por cada vuelta?' },
    { en: 'Entre los polos de un electroimán el campo es de {B}. ¿Cuánto flujo pasa por una espira de {A} puesta de frente?', amax: 0.12 }
  ];
  function llena(t, v) { return t.replace(/\{(\w+)\}/g, function (_, k) { return v[k]; }); }

  // 1 · Φ = BA, de frente.
  function fFrente() {
    var B = azar(B1), A = azar(A1), Phi = limpia(B * A), t = azar(FRENTE);
    if (!creible(B, A) || !decimal(Phi) || (t.amax && A > t.amax)) return null;
    var cuenta = fmt(B) + ' × ' + fmt(A);
    return {
      en: llena(t.en, { A: con(A, 'm²'), B: con(B, 'T') }), ok: con(Phi, 'Wb'), falsas: [
        falsa(decimal(limpia(B / A)), con(limpia(B / A), 'Wb'), 'El flujo multiplica: Φ = BA, no el campo entre el área.'),
        falsa(decimal(limpia(A / B)), con(limpia(A / B), 'Wb'), 'El flujo multiplica: Φ = BA, no el área entre el campo.'),
        falsa(true, con(Phi, 'T'), 'El flujo va en webers (1' + NB + 'Wb = 1' + NB + 'T·m²); en teslas va el campo.'),
        falsa(decimal(limpia(10 * Phi)), con(limpia(10 * Phi), 'Wb'), 'Revisa el punto decimal: ' + cuenta + ' = ' + fmt(Phi) + '.')
      ],
      pasos: [PHI + ' = BA = ' + cuenta + ' = ' + b(con(Phi, 'Wb')) + '.'], ask: 'Calcula el flujo',
      datos: { tipo: 'Phi', B: B, A: A }, dados: { A: A, B: B }, pide: { Phi: Phi }
    };
  }
  // 1 · B = Φ/A.
  function fCampo() {
    var B = azar(B1), A = azar(A1), Phi = limpia(B * A);
    if (!creible(B, A) || !decimal(Phi)) return null;
    var en = azar([
      'Por una espira de {A}, de frente al campo, pasa un flujo de {Phi}. ¿Cuánto mide el campo?',
      'Un flujo de {Phi} atraviesa de frente una espira de {A}. ¿De cuántos teslas es el campo?'
    ]);
    var cuenta = fmt(Phi) + ' ÷ ' + fmt(A) + ' = ' + fmt(B);
    return {
      en: llena(en, { A: con(A, 'm²'), Phi: con(Phi, 'Wb') }), ok: con(B, 'T'), falsas: [
        falsa(decimal(limpia(Phi * A)), con(limpia(Phi * A), 'T'), 'Para despejar B se divide: B = Φ/A.'),
        falsa(decimal(limpia(A / Phi)), con(limpia(A / Phi), 'T'), 'Al revés: B = Φ/A, con el flujo arriba.'),
        falsa(true, con(B, 'Wb'), 'El campo va en teslas; en webers va el flujo.'),
        falsa(decimal(limpia(10 * B)), con(limpia(10 * B), 'T'), 'Revisa el punto decimal: ' + cuenta + '.'),
        falsa(decimal(limpia(B / 10)), con(limpia(B / 10), 'T'), 'Revisa el punto decimal: ' + cuenta + '.')
      ],
      pasos: ['B = ' + fr(PHI, 'A') + ' = ' + fr(fmt(Phi), fmt(A)) + ' = ' + b(con(B, 'T')) + '.'], ask: 'Calcula el campo',
      datos: { tipo: 'B', Phi: Phi, A: A }, dados: { A: A, Phi: Phi }, pide: { B: B }
    };
  }
  // 1 · A = Φ/B.
  function fArea() {
    var B = azar(B1), A = azar(A1), Phi = limpia(B * A);
    if (!creible(B, A) || !decimal(Phi)) return null;
    var en = azar([
      'Un campo de {B} da un flujo de {Phi} a través de una espira puesta de frente. ¿Qué área tiene la espira?',
      'Por una espira de frente a un campo de {B} pasan {Phi}. ¿Cuánto mide su área?'
    ]);
    var cuenta = fmt(Phi) + ' ÷ ' + fmt(B) + ' = ' + fmt(A);
    return {
      en: llena(en, { B: con(B, 'T'), Phi: con(Phi, 'Wb') }), ok: con(A, 'm²'), falsas: [
        falsa(decimal(limpia(Phi * B)), con(limpia(Phi * B), 'm²'), 'Para despejar A se divide: A = Φ/B.'),
        falsa(decimal(limpia(B / Phi)), con(limpia(B / Phi), 'm²'), 'Al revés: A = Φ/B, con el flujo arriba.'),
        falsa(decimal(limpia(10 * A)), con(limpia(10 * A), 'm²'), 'Revisa el punto decimal: ' + cuenta + '.'),
        falsa(decimal(limpia(A / 10)), con(limpia(A / 10), 'm²'), 'Revisa el punto decimal: ' + cuenta + '.')
      ],
      pasos: ['A = ' + fr(PHI, 'B') + ' = ' + fr(fmt(Phi), fmt(B)) + ' = ' + b(con(A, 'm²')) + '.'], ask: 'Calcula el área',
      datos: { tipo: 'A', Phi: Phi, B: B }, dados: { B: B, Phi: Phi }, pide: { A: A }
    };
  }
  // 1 · De canto: 0.
  function fCanto() {
    var B = azar(B1), A = azar(A1), BA = limpia(B * A);
    if (!creible(B, A) || !decimal(BA)) return null;
    var en = azar([
      'Una espira de {A} está de canto en un campo de {B}: el campo corre a lo largo de su plano. ¿Cuánto flujo la atraviesa?',
      'Una espira de {A} se pone de canto en un campo de {B}. ¿Cuánto flujo pasa por ella?'
    ]);
    return {
      en: llena(en, { A: con(A, 'm²'), B: con(B, 'T') }), ok: '0' + NB + 'Wb', falsas: [
        falsa(true, con(BA, 'Wb'), 'Eso pasaría de frente; de canto, el campo no cruza la espira.'),
        falsa(decimal(limpia(BA / 2)), con(limpia(BA / 2), 'Wb'), 'Inclinada pasa una parte; de canto no pasa nada.'),
        falsa(true, con(B, 'Wb'), 'El campo sigue ahí, pero no atraviesa la espira: Φ = 0.'),
        falsa(decimal(limpia(B / A)), con(limpia(B / A), 'Wb'), 'De canto ninguna línea del campo cruza la espira: Φ = 0.')
      ],
      pasos: ['De canto, ninguna línea del campo cruza la espira: ' + b(PHI + ' = 0') + '.'], ask: 'Calcula el flujo',
      datos: { tipo: 'canto', B: B, A: A }, dados: { A: A, B: B, th: 90 }, pide: { Phi: 0 }
    };
  }
  // 1 · Si el campo o el área cambian k veces, el flujo también.
  var PHI0 = [0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08, 0.09, 0.1, 0.12, 0.14, 0.15, 0.16, 0.18, 0.2, 0.24, 0.25, 0.3, 0.32, 0.36, 0.4,
    0.45, 0.5, 0.6, 0.64, 0.7, 0.8, 0.9, 1, 1.2, 1.5, 1.6, 1.8, 2];
  var VECES = [
    { k: 2, campo: 'sube al doble', area: 'el doble de área' },
    { k: 3, campo: 'sube al triple', area: 'el triple de área' },
    { k: 4, campo: 'sube a cuatro veces', area: 'cuatro veces el área' },
    { k: 0.5, campo: 'baja a la mitad', area: 'la mitad del área' },
    { k: 1 / 3, campo: 'baja a la tercera parte', area: 'la tercera parte del área' },
    { k: 0.25, campo: 'baja a la cuarta parte', area: 'la cuarta parte del área' }
  ];
  function fVeces1() {
    var Phi0 = azar(PHI0), c = azar(VECES), k = c.k, Phi = limpia(Phi0 * k), campo = Math.random() < 0.5;
    if (!decimal(Phi)) return null;
    var en = campo
      ? 'Por una espira de frente al campo pasan ' + con(Phi0, 'Wb') + '. Si el campo ' + c.campo + ', ¿cuánto flujo pasa?'
      : 'Por una espira de frente al campo pasan ' + con(Phi0, 'Wb') + '. ¿Cuánto pasa por otra con ' + c.area + ', en el mismo campo?';
    var dados = { Phi0: Phi0 };
    dados[campo ? 'kB' : 'kA'] = k;
    var que = campo ? 'el campo' : 'el área';
    return {
      en: en, ok: con(Phi, 'Wb'), falsas: [
        falsa(true, con(Phi0, 'Wb'), 'Φ = BA: si ' + que + ' cambia, el flujo cambia igual.'),
        falsa(decimal(limpia(Phi0 * k * k)), con(limpia(Phi0 * k * k), 'Wb'), 'Φ = BA no lleva cuadrados: el flujo cambia igual que ' + que + '.'),
        falsa(decimal(limpia(Phi0 / k)), con(limpia(Phi0 / k), 'Wb'), 'Al revés: Φ = BA cambia en el mismo sentido que ' + que + '.')
      ],
      pasos: [PHI + ' = BA: el flujo cambia igual que ' + que + '. ' + fmt(Phi0) + ' × ' + (k === 1 / 3 ? fr('1', '3') : fmt(k)) + ' = ' + b(con(Phi, 'Wb')) + '.'],
      ask: 'Calcula el flujo', datos: { tipo: 'propPhi', Phi0: Phi0, k: k }, dados: dados, pide: { Phi: Phi }
    };
  }

  // 2 · Con el área en cm².
  var ACM = [5, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 800];
  var B2 = [0.02, 0.04, 0.05, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5];
  var RESONADOR = [1.5, 3];
  function datoCm(conResonador) {
    var cm2 = azar(ACM), resonador = conResonador && Math.random() < 0.3;
    var B = resonador ? azar(RESONADOR) : azar(B2);
    if (resonador && cm2 < 100) return null;
    return { cm2: cm2, A: aM2(cm2), B: B, resonador: resonador };
  }
  function fFrenteCm() {
    var d = datoCm(true); if (!d) return null;
    var cm2 = d.cm2, A = d.A, B = d.B, Phi = limpia(B * A);
    if (!escribe(Phi)) return null;
    var en = d.resonador
      ? 'En un resonador de hospital el campo es de ' + con(B, 'T') + '. ¿Cuánto flujo pasa por una espira de ' + con(cm2, 'cm²') + ' puesta de frente?'
      : azar(['Una espira de {A} está de frente a un campo de {B}. ¿Cuánto flujo la atraviesa?',
        'Un campo de {B} atraviesa de frente una espira de {A}. ¿Cuánto vale el flujo?']).replace('{A}', con(cm2, 'cm²')).replace('{B}', con(B, 'T'));
    return {
      en: en, ok: con(Phi, 'Wb'), falsas: [
        falsa(escribe(limpia(B * cm2)), con(limpia(B * cm2), 'Wb'), 'Faltó pasar los cm² a m²: 1' + NB + 'm² = 10,000' + NB + 'cm².'),
        falsa(escribe(limpia(B * cm2 / 100)), con(limpia(B * cm2 / 100), 'Wb'), 'El paréntesis va al cuadrado: 1' + NB + 'm² = 10,000' + NB + 'cm², no 100.'),
        falsa(true, con(Phi, 'T'), 'El flujo va en webers; en teslas va el campo.'),
        falsa(escribe(limpia(10 * Phi)), con(limpia(10 * Phi), 'Wb'), 'Revisa el punto decimal: ' + fmt(B) + ' × ' + fmt(A) + ' = ' + fmt(Phi) + '.')
      ],
      pasos: ['A = ' + pasaCm(cm2) + '. ' + PHI + ' = BA = ' + fmt(B) + ' × ' + fmt(A) + ' = ' + b(con(Phi, 'Wb')) + '.'],
      ask: 'Calcula el flujo', datos: { tipo: 'Phi', B: B, A: A }, dados: { A: A, B: B }, pide: { Phi: Phi }
    };
  }
  function fCampoCm() {
    var d = datoCm(false); if (!d) return null;
    var cm2 = d.cm2, A = d.A, B = d.B, Phi = limpia(B * A);
    if (!escribe(Phi)) return null;
    return {
      en: 'Por una espira de ' + con(cm2, 'cm²') + ', de frente al campo, pasa un flujo de ' + con(Phi, 'Wb') + '. ¿Cuánto mide el campo?',
      ok: con(B, 'T'), falsas: [
        falsa(escribe(limpia(Phi / cm2)), con(limpia(Phi / cm2), 'T'), 'Faltó pasar los cm² a m²: 1' + NB + 'm² = 10,000' + NB + 'cm².'),
        falsa(escribe(limpia(100 * Phi / cm2)), con(limpia(100 * Phi / cm2), 'T'), 'El paréntesis va al cuadrado: 1' + NB + 'm² = 10,000' + NB + 'cm², no 100.'),
        falsa(escribe(limpia(Phi * A)), con(limpia(Phi * A), 'T'), 'Para despejar B se divide: B = Φ/A.'),
        falsa(true, con(B, 'Wb'), 'El campo va en teslas; en webers va el flujo.'),
        falsa(escribe(limpia(10 * B)), con(limpia(10 * B), 'T'), 'Revisa el punto decimal: ' + num(Phi) + ' ÷ ' + fmt(A) + ' = ' + fmt(B) + '.'),
        falsa(escribe(limpia(B / 10)), con(limpia(B / 10), 'T'), 'Revisa el punto decimal: ' + num(Phi) + ' ÷ ' + fmt(A) + ' = ' + fmt(B) + '.')
      ],
      pasos: ['A = ' + pasaCm(cm2) + '. B = ' + fr(PHI, 'A') + ' = ' + fr(num(Phi), fmt(A)) + ' = ' + b(con(B, 'T')) + '.'],
      ask: 'Calcula el campo', datos: { tipo: 'B', Phi: Phi, A: A }, dados: { A: A, Phi: Phi }, pide: { B: B }
    };
  }
  // 2 · El área, en cm².
  function fAreaCm() {
    var d = datoCm(false); if (!d) return null;
    var cm2 = d.cm2, A = d.A, B = d.B, Phi = limpia(B * A);
    if (!escribe(Phi)) return null;
    return {
      en: 'Un campo de ' + con(B, 'T') + ' da un flujo de ' + con(Phi, 'Wb') + ' en una espira de frente. ¿Qué área tiene, en cm²?',
      ok: con(cm2, 'cm²'), falsas: [
        falsa(escribe(A), con(A, 'cm²'), 'Eso son m²: falta multiplicar por 10,000 para tenerlos en cm².'),
        falsa(escribe(limpia(A * 100)), con(limpia(A * 100), 'cm²'), 'El paréntesis va al cuadrado: 1' + NB + 'm² = 10,000' + NB + 'cm², no 100.'),
        falsa(escribe(limpia(Phi * B * 10000)), con(limpia(Phi * B * 10000), 'cm²'), 'Para despejar A se divide: A = Φ/B.')
      ],
      pasos: ['A = ' + fr(PHI, 'B') + ' = ' + fr(num(Phi), fmt(B)) + ' = ' + fmt(A) + NB + 'm² = ' + fmt(A) + ' × 10,000 = ' + b(con(cm2, 'cm²')) + '.'],
      ask: 'Calcula el área', datos: { tipo: 'Acm', Phi: Phi, B: B }, dados: { B: B, Phi: Phi }, pide: { A: A }
    };
  }
  // 2 · El campo de la Tierra, unos 4 × 10⁻⁵ T en México.
  var A_TIERRA = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 10, 20];
  function fTierra() {
    var A = azar(A_TIERRA), B = 4e-5, Phi = limpia(B * A);
    return {
      en: 'El campo de la Tierra en México mide unos ' + con(B, 'T') + '. ¿Cuánto flujo pasa por una espira de ' + con(A, 'm²') + ' de frente a él?',
      ok: con(Phi, 'Wb'), falsas: [
        falsa(escribe(limpia(10 * Phi)), con(limpia(10 * Phi), 'Wb'), 'Revisa la potencia de 10: sólo se multiplica el 4 por ' + fmt(A) + '.'),
        falsa(escribe(limpia(Phi / 10)), con(limpia(Phi / 10), 'Wb'), 'Revisa la potencia de 10: sólo se multiplica el 4 por ' + fmt(A) + '.'),
        falsa(A !== 1 && escribe(limpia(B / A)), con(limpia(B / A), 'Wb'), 'El flujo multiplica: Φ = BA.'),
        falsa(true, con(Phi, 'T'), 'El flujo va en webers; en teslas va el campo.')
      ],
      pasos: [PHI + ' = BA = 4 × ' + pot(-5) + ' × ' + fmt(A) + ' = ' + b(con(Phi, 'Wb')) + '.'],
      ask: 'Calcula el flujo', datos: { tipo: 'Phi', B: B, A: A }, dados: { A: A, B: B }, pide: { Phi: Phi }
    };
  }
  // 2 · El radio cambia (el área va con el radio al cuadrado), o el campo y el área cambian a la vez.
  var RADIO = [{ k: 2, txt: 'el doble de radio' }, { k: 3, txt: 'el triple de radio' }, { k: 0.5, txt: 'la mitad del radio' }];
  var CAMPO2 = [{ k: 2, txt: 'el campo sube al doble' }, { k: 3, txt: 'el campo sube al triple' }, { k: 0.5, txt: 'el campo baja a la mitad' },
    { k: 4, txt: 'el campo sube a cuatro veces' }];
  var AREA2 = [{ k: 2, txt: 'el área al doble' }, { k: 3, txt: 'el área al triple' }, { k: 0.5, txt: 'el área a la mitad' },
    { k: 0.25, txt: 'el área a la cuarta parte' }];
  function fVeces2() {
    var Phi0 = azar(PHI0), Phi, dados = { Phi0: Phi0 }, en, falsas, paso;
    if (Math.random() < 0.5) {
      var r = azar(RADIO), k2 = r.k * r.k;
      Phi = limpia(Phi0 * k2);
      if (!decimal(Phi)) return null;
      dados.kr = r.k;
      en = 'Por una espira circular pasan ' + con(Phi0, 'Wb') + '. ¿Cuánto flujo pasa por otra con ' + r.txt + ', en el mismo campo?';
      falsas = [
        falsa(escribe(limpia(Phi0 * r.k)), con(limpia(Phi0 * r.k), 'Wb'), 'El área va con el radio al cuadrado (A = πr²): ' + fmt(r.k) + '² = ' + fmt(k2) + '.'),
        falsa(true, con(Phi0, 'Wb'), 'Con otro radio cambia el área, y con ella el flujo.'),
        falsa(escribe(limpia(Phi0 / k2)), con(limpia(Phi0 / k2), 'Wb'), 'Al revés: con más radio, más área y más flujo.'),
        falsa(escribe(limpia(Phi0 / r.k)), con(limpia(Phi0 / r.k), 'Wb'), 'Al revés, y sin el cuadrado: A = πr².')
      ];
      paso = 'A = πr²: con ' + r.txt + ', el área por ' + fmt(k2) + '. ' + fmt(Phi0) + ' × ' + fmt(k2) + ' = ' + b(con(Phi, 'Wb')) + '.';
    } else {
      var c = azar(CAMPO2), a = azar(AREA2), k = limpia(c.k * a.k);
      if (c.k === a.k || k === 1) return null;
      Phi = limpia(Phi0 * k);
      if (!decimal(Phi)) return null;
      dados.kB = c.k; dados.kA = a.k;
      en = 'Por una espira de frente al campo pasan ' + con(Phi0, 'Wb') + '. Si ' + c.txt + ' y ' + a.txt + ', ¿cuánto flujo pasa?';
      falsas = [
        falsa(escribe(limpia(Phi0 * (c.k + a.k))), con(limpia(Phi0 * (c.k + a.k)), 'Wb'), 'Los dos cambios se multiplican, no se suman: Φ = BA.'),
        falsa(escribe(limpia(Phi0 * c.k)), con(limpia(Phi0 * c.k), 'Wb'), 'Faltó el cambio del área: Φ = BA.'),
        falsa(escribe(limpia(Phi0 * a.k)), con(limpia(Phi0 * a.k), 'Wb'), 'Faltó el cambio del campo: Φ = BA.'),
        falsa(escribe(limpia(Phi0 * c.k / a.k)), con(limpia(Phi0 * c.k / a.k), 'Wb'), 'El área multiplica: Φ = BA, no B entre A.')
      ];
      paso = PHI + ' = BA: ' + fmt(Phi0) + ' × ' + fmt(c.k) + ' × ' + fmt(a.k) + ' = ' + b(con(Phi, 'Wb')) + '.';
    }
    return {
      en: en, ok: con(Phi, 'Wb'), falsas: falsas, pasos: [paso], ask: 'Calcula el flujo',
      datos: { tipo: 'propPhi', Phi0: Phi0, k: Phi / Phi0 }, dados: dados, pide: { Phi: Phi }
    };
  }

  // 3 · Φ = BA cos θ. modo: 60 (contra la perpendicular), 30 (30° contra el plano: θ = 60°), 0 (el campo
  // perpendicular al plano: de frente) o 90 (el campo paralelo al plano: de canto). cm: el área en cm².
  function fAngulo(cm) {
    return function () {
      var modo = azar([60, 60, 30, 0, 90]), B, A, cm2 = null;
      if (cm) { var d = datoCm(false); if (!d) return null; cm2 = d.cm2; A = d.A; B = d.B; } else { B = azar(B1); A = azar(A1); }
      if (!creible(B, A)) return null;
      var BA = limpia(B * A), th = modo === 30 ? 60 : modo, Phi = th === 60 ? limpia(BA / 2) : th === 90 ? 0 : BA;
      if (!escribe(BA) || (th === 60 && !escribe(Phi))) return null;
      var area = cm ? con(cm2, 'cm²') : con(A, 'm²'), campo = con(B, 'T');
      var en = {
        60: 'Una espira de ' + area + ' está en un campo de ' + campo + ', con su perpendicular a 60° del campo. ¿Cuánto flujo la atraviesa?',
        30: 'Un campo de ' + campo + ' forma 30° con el plano de una espira de ' + area + '. ¿Cuánto flujo la atraviesa?',
        0: 'Un campo de ' + campo + ' es perpendicular al plano de una espira de ' + area + '. ¿Cuánto flujo la atraviesa?',
        90: 'Un campo de ' + campo + ' es paralelo al plano de una espira de ' + area + '. ¿Cuánto flujo la atraviesa?'
      }[modo];
      var conv = cm ? 'A = ' + pasaCm(cm2) + '. ' : '';
      var falsas, paso;
      if (th === 60) {
        var c87 = casi(BA * Math.sqrt(3) / 2);
        falsas = [
          falsa(true, con(BA, 'Wb'), 'Inclinada pasa menos: falta multiplicar por cos 60° = 1/2.'),
          falsa(escribe(limpia(2 * BA)), con(limpia(2 * BA), 'Wb'), 'cos 60° = 1/2 multiplica: el flujo baja a la mitad, no sube al doble.'),
          falsa(true, '0' + NB + 'Wb', 'Sólo de canto, a 90°, el flujo es 0.'),
          falsa(modo === 30 && c87 !== null, '≈' + NB + con(c87, 'Wb'), 'El ángulo de la fórmula es con la perpendicular: 90° − 30° = 60°, no 30°.')
        ];
        paso = conv + (modo === 30 ? 'Con la perpendicular: θ = 90° − 30° = 60°. ' : '') + PHI + ' = BA cos 60° = ' + fmt(B) + ' × ' + fmt(A) + ' × ' + MEDIO + ' = ' + b(con(Phi, 'Wb')) + '.';
      } else if (th === 0) {
        falsas = [
          falsa(true, '0' + NB + 'Wb', 'Perpendicular al plano es de frente: pasa todo el flujo, no nada.'),
          falsa(escribe(limpia(BA / 2)), con(limpia(BA / 2), 'Wb'), 'De frente, θ = 0° y cos 0° = 1: pasa todo, BA.'),
          falsa(escribe(limpia(B / A)), con(limpia(B / A), 'Wb'), 'El flujo multiplica: Φ = BA.')
        ];
        paso = conv + 'Perpendicular al plano es de frente: θ = 0° y cos 0° = 1. ' + PHI + ' = BA = ' + fmt(B) + ' × ' + fmt(A) + ' = ' + b(con(Phi, 'Wb')) + '.';
      } else {
        falsas = [
          falsa(true, con(BA, 'Wb'), 'Paralelo al plano es de canto: el campo no cruza la espira.'),
          falsa(escribe(limpia(BA / 2)), con(limpia(BA / 2), 'Wb'), 'De canto, θ = 90° y cos 90° = 0: no pasa nada.'),
          falsa(true, con(B, 'Wb'), 'El campo sigue ahí, pero no atraviesa la espira: Φ = 0.')
        ];
        paso = conv + 'Paralelo al plano es de canto: θ = 90° y cos 90° = 0, así que ' + b(PHI + ' = 0') + '.';
      }
      var dados = { A: A, B: B };
      if (th) dados.th = th;
      return {
        en: en, ok: con(Phi, 'Wb'), falsas: falsas, pasos: [paso], ask: 'Calcula el flujo',
        datos: { tipo: 'PhiAng', B: B, A: A, th: th }, dados: dados, pide: { Phi: Phi }
      };
    };
  }
  // 3 · B = Φ/(A cos 60°).
  function fCampoAng() {
    var B = azar(B1), A = azar(A1), Phi = limpia(B * A / 2);
    if (!creible(B, A) || !escribe(Phi)) return null;
    return {
      en: 'Por una espira de ' + con(A, 'm²') + ', con su perpendicular a 60° del campo, pasa un flujo de ' + con(Phi, 'Wb') + '. ¿Cuánto mide el campo?',
      ok: con(B, 'T'), falsas: [
        falsa(escribe(limpia(Phi / A)), con(limpia(Phi / A), 'T'), 'Falta el cos 60°: B = Φ/(A cos 60°).'),
        falsa(escribe(limpia(Phi / (2 * A))), con(limpia(Phi / (2 * A)), 'T'), 'Dividir entre cos 60° = 1/2 es multiplicar por 2, no dividir.'),
        falsa(escribe(limpia(2 * Phi * A)), con(limpia(2 * Phi * A), 'T'), 'Para despejar B se divide entre A cos 60°.'),
        falsa(true, con(B, 'Wb'), 'El campo va en teslas; en webers va el flujo.')
      ],
      pasos: [PHI + ' = BA cos 60°, así que B = ' + fr(PHI, 'A cos 60°') + ' = ' + fr(num(Phi), fmt(A) + ' × 0.5') + ' = ' + b(con(B, 'T')) + '.'],
      ask: 'Calcula el campo', datos: { tipo: 'BAng', Phi: Phi, A: A, th: 60 }, dados: { A: A, Phi: Phi, th: 60 }, pide: { B: B }
    };
  }
  // 3 · La espira gira: de frente a 60° (la mitad) o de canto (0).
  function fGira() {
    var Phi0 = azar(PHI0), th = azar([60, 60, 90]), Phi = th === 60 ? limpia(Phi0 / 2) : 0;
    if (th === 60 && !decimal(Phi)) return null;
    var c87 = casi(Phi0 * Math.sqrt(3) / 2);
    var en = 'Una espira de frente al campo tiene un flujo de ' + con(Phi0, 'Wb') + '. Gira hasta ' +
      (th === 60 ? 'que su perpendicular forma 60° con el campo' : 'quedar de canto') + '. ¿Cuánto flujo pasa ahora?';
    var falsas = th === 60 ? [
      falsa(true, con(Phi0, 'Wb'), 'Al girar pasa menos flujo: Φ = BA cos θ.'),
      falsa(true, con(limpia(2 * Phi0), 'Wb'), 'cos 60° = 1/2 multiplica: baja a la mitad.'),
      falsa(true, '0' + NB + 'Wb', 'Sólo de canto, a 90°, el flujo es 0.'),
      falsa(c87 !== null, '≈' + NB + con(c87, 'Wb'), 'cos 60° = 1/2; 0.87 es el seno de 60°.')
    ] : [
      falsa(true, con(Phi0, 'Wb'), 'De canto el campo ya no cruza la espira: Φ = 0.'),
      falsa(true, con(limpia(Phi0 / 2), 'Wb'), 'La mitad queda a 60°; de canto, θ = 90° y cos 90° = 0.'),
      falsa(true, con(limpia(2 * Phi0), 'Wb'), 'Al girar pasa menos flujo, no más.')
    ];
    var paso = th === 60
      ? PHI + ' = BA cos 60° y BA = ' + fmt(Phi0) + NB + 'Wb: ' + fmt(Phi0) + ' × ' + MEDIO + ' = ' + b(con(Phi, 'Wb')) + '.'
      : 'De canto, θ = 90° y cos 90° = 0: ' + b(PHI + ' = 0') + '.';
    return {
      en: en, ok: con(Phi, 'Wb'), falsas: falsas, pasos: [paso], ask: 'Calcula el flujo',
      datos: { tipo: 'propGira', Phi0: Phi0, th: th }, dados: { Phi0: Phi0, th: th }, pide: { Phi: Phi }
    };
  }

  function genFlujo(nivel) {
    nivel = nivelValido(nivel);
    var tema = 'El flujo magnético';
    if (nivel === 1) return intenta([fFrente, fFrente, fCampo, fArea, fCanto, fVeces1], tema, 1);
    if (nivel === 2) return intenta([fFrenteCm, fFrenteCm, fCampoCm, fAreaCm, fTierra, fVeces2], tema, 2);
    return intenta([fAngulo(false), fAngulo(false), fAngulo(true), fCampoAng, fGira], tema, 3);
  }

  /* ==================================================================
     ie-faraday · ε = NΔΦ/Δt
     ================================================================== */
  var N1 = [2, 4, 5, 10, 20, 25, 40, 50, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 800, 1000];
  var DPHI = [0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5];
  var DT = [0.01, 0.02, 0.05, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.5, 2, 3, 4, 5];
  // Dividir entre éstos es de cabeza; entre los demás (0.3, 0.6, 0.8, 1.5, 3), sólo si el voltaje sale de dos cifras.
  var FACIL = [0.01, 0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 4, 5];
  // Un voltaje creíble y de cabeza: de 0.05 V a 500 V, exacto, con a lo más tres cifras.
  function voltaje(x) { return exacto(x) && x >= 0.05 && x <= 500 && cifras(x) <= 3; }
  // NΔΦ, de dos cifras y a lo más 60 Wb (una bobina grande de generador); el voltaje, de una división fácil.
  function deCabeza(NdPhi, dt, eps) { return cifras(NdPhi) <= 2 && NdPhi <= 60 && (FACIL.indexOf(dt) >= 0 || cifras(eps) <= 2); }
  // Las falsas en volts: en el nivel 1, en decimal; después, también en notación científica.
  function okV(x, nivel) { return nivel === 1 ? decimal(x, 1e6) : escribe(x, true) && x < 1e7; }
  function bob(N) { return 'una bobina de ' + vueltas(N); }
  function fraccion(N, dPhi, dt) { return fr((N === 1 ? '' : fmt(N) + ' × ') + num(dPhi), fmt(dt)); }
  function regla(N) { return EPS + ' = ' + fr(N === 1 ? 'ΔΦ' : 'NΔΦ', 'Δt'); }
  // Las falsas de siempre: sin las vueltas, sin dividir entre el tiempo, multiplicando por él, al revés.
  function falsasFaraday(N, dPhi, dt, eps, nivel) {
    var NdPhi = limpia(N * dPhi);
    return [
      falsa(N > 1 && okV(limpia(dPhi / dt), nivel), volts(limpia(dPhi / dt)), 'Faltó multiplicar por las ' + fmt(N) + ' vueltas: cada vuelta suma su voltaje.'),
      falsa(dt !== 1 && okV(NdPhi, nivel), volts(NdPhi), 'Faltó dividir entre el tiempo: lo que cuenta es la rapidez del cambio.'),
      falsa(dt !== 1 && okV(limpia(NdPhi * dt), nivel), volts(limpia(NdPhi * dt)), 'El tiempo va abajo: ε = NΔΦ/Δt; mientras más rápido, más voltaje.'),
      falsa(okV(limpia(N * dt / dPhi), nivel), volts(limpia(N * dt / dPhi)), 'Al revés: el cambio del flujo va arriba y el tiempo, abajo.'),
      falsa(okV(limpia(10 * eps), nivel), volts(limpia(10 * eps)), 'Revisa el punto decimal: ' + fmt(NdPhi) + ' ÷ ' + fmt(dt) + ' = ' + fmt(eps) + '.')
    ];
  }

  // 1 · ε = NΔΦ/Δt, con ΔΦ dado.
  function eDirecto() {
    var N = Math.random() < 0.1 ? 1 : azar(N1), dPhi = azar(DPHI), dt = azar(DT);
    var NdPhi = limpia(N * dPhi), eps = limpia(NdPhi / dt);
    if (!voltaje(eps) || !deCabeza(NdPhi, dt, eps)) return null;
    var en = N === 1
      ? 'El flujo que atraviesa una espira cambia ' + con(dPhi, 'Wb') + ' en ' + con(dt, 's') + '. ¿Qué voltaje se induce?'
      : azar([
        'El flujo en cada vuelta de {bob} cambia {dPhi} en {dt}. ¿Qué voltaje se induce?',
        'Al acercar un imán, el flujo en cada vuelta de {bob} cambia {dPhi} en {dt}. ¿Cuánto voltaje se induce?',
        'En {dt}, el flujo que cruza cada vuelta de {bob} cambia {dPhi}. ¿De cuántos volts es el voltaje inducido?'
      ]).replace('{bob}', bob(N)).replace('{dPhi}', con(dPhi, 'Wb')).replace('{dt}', con(dt, 's'));
    return {
      en: en, ok: volts(eps), falsas: falsasFaraday(N, dPhi, dt, eps, 1),
      pasos: [regla(N) + ' = ' + fraccion(N, dPhi, dt) + ' = ' + b(volts(eps)) + '.'], ask: 'Calcula el voltaje',
      datos: { tipo: 'eps-dPhi', N: N, dPhi: dPhi, dt: dt }, dados: { N: N, dPhi: dPhi, dt: dt }, pide: { eps: eps }
    };
  }
  // 1 · Del flujo de antes al de después.
  var PHIS = [0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.6];
  function eDeA() {
    var N = azar(N1), a = azar(PHIS), c = azar(PHIS);
    if (a === c) return null;
    var sube = Math.random() < 0.5, Phi0 = sube ? Math.min(a, c) : Math.max(a, c), Phif = sube ? Math.max(a, c) : Math.min(a, c);
    var mayor = Math.max(a, c), menor = Math.min(a, c);
    var dPhi = limpia(mayor - menor), dt = azar(DT), NdPhi = limpia(N * dPhi), eps = limpia(NdPhi / dt);
    if (cifras(dPhi) > 2 || !voltaje(eps) || !deCabeza(NdPhi, dt, eps)) return null;
    var resta = fmt(mayor) + ' − ' + fmt(menor) + ' = ' + fmt(dPhi) + NB + 'Wb';
    return {
      en: 'El flujo en cada vuelta de ' + bob(N) + (sube ? ' sube' : ' baja') + ' de ' + con(Phi0, 'Wb') + ' a ' + con(Phif, 'Wb') +
        ' en ' + con(dt, 's') + '. ¿Qué voltaje se induce?',
      ok: volts(eps), falsas: [
        falsa(decimal(limpia(N * Phif / dt)), volts(limpia(N * Phif / dt)), 'Cuenta el cambio del flujo, ' + resta + ', no el flujo final.'),
        falsa(decimal(limpia(N * (a + c) / dt)), volts(limpia(N * (a + c) / dt)), 'El cambio es una resta: ' + resta + '.'),
        falsa(decimal(limpia(dPhi / dt)), volts(limpia(dPhi / dt)), 'Faltó multiplicar por las ' + fmt(N) + ' vueltas.'),
        falsa(dt !== 1 && decimal(limpia(NdPhi * dt)), volts(limpia(NdPhi * dt)), 'El tiempo va abajo: ε = NΔΦ/Δt.')
      ],
      pasos: ['ΔΦ = ' + resta + '. ' + regla(N) + ' = ' + fraccion(N, dPhi, dt) + ' = ' + b(volts(eps)) + '.'], ask: 'Calcula el voltaje',
      datos: { tipo: 'eps-dPhi', N: N, dPhi: dPhi, dt: dt }, dados: { N: N, Phi0: Phi0, Phif: Phif, dt: dt }, pide: { eps: eps }
    };
  }
  // Proporciones: más vueltas, más voltaje; menos tiempo, más voltaje.
  var EPS0 = [1.5, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 30, 36, 40, 45, 60];
  var KN = [{ k: 2, txt: 'el doble de vueltas' }, { k: 3, txt: 'el triple de vueltas' }, { k: 4, txt: 'cuatro veces las vueltas' },
    { k: 0.5, txt: 'la mitad de vueltas' }, { k: 1 / 3, txt: 'un tercio de las vueltas' }];
  var KT = [{ k: 0.5, txt: 'en la mitad del tiempo' }, { k: 1 / 3, txt: 'en un tercio del tiempo' },
    { k: 0.25, txt: 'en un cuarto del tiempo' }, { k: 2, txt: 'en el doble de tiempo' }, { k: 3, txt: 'en el triple de tiempo' }];
  function kTxt(k) { return k === 1 / 3 ? fr('1', '3') : fmt(k); }
  // 1 · Un solo cambio.
  function eVeces1() {
    var eps0 = azar(EPS0), vueltasCambian = Math.random() < 0.5, c = azar(vueltasCambian ? KN : KT);
    var eps = limpia(vueltasCambian ? eps0 * c.k : eps0 / c.k);
    if (!decimal(eps) || eps > 500) return null;
    var en = 'Al meter un imán en una bobina se inducen ' + volts(eps0) + '. ' + (vueltasCambian
      ? '¿Cuántos volts da otra con ' + c.txt + ', si el imán entra igual?'
      : '¿Cuántos volts se inducen si el imán entra ' + c.txt + '?');
    var falsas = vueltasCambian ? [
      falsa(decimal(limpia(eps0 / c.k)), volts(limpia(eps0 / c.k)), 'Al revés: más vueltas, más voltaje (ε = NΔΦ/Δt).'),
      falsa(true, volts(eps0), 'Cada vuelta suma su voltaje: con otras vueltas, cambia.'),
      falsa(decimal(limpia(eps0 * c.k * c.k)), volts(limpia(eps0 * c.k * c.k)), 'El voltaje es proporcional a N, sin cuadrado.')
    ] : [
      falsa(decimal(limpia(eps0 * c.k)), volts(limpia(eps0 * c.k)), 'Al revés: menos tiempo, más voltaje (el tiempo va abajo).'),
      falsa(true, volts(eps0), 'El mismo cambio en otro tiempo da otro voltaje: cuenta la rapidez.'),
      falsa(decimal(limpia(eps0 / (c.k * c.k))), volts(limpia(eps0 / (c.k * c.k))), 'Δt va abajo, sin cuadrado.')
    ];
    var dados = { eps0: eps0 };
    dados[vueltasCambian ? 'kN' : 'kt'] = c.k;
    return {
      en: en, ok: volts(eps), falsas: falsas,
      pasos: [(vueltasCambian ? 'ε es proporcional a N: ' + fmt(eps0) + ' × ' + kTxt(c.k) : 'Δt va abajo: ' + fmt(eps0) + ' ÷ ' + kTxt(c.k)) + ' = ' + b(volts(eps)) + '.'],
      ask: 'Calcula el voltaje', datos: { tipo: 'propEps', eps0: eps0, kN: vueltasCambian ? c.k : 1, kt: vueltasCambian ? 1 : c.k },
      dados: dados, pide: { eps: eps }
    };
  }
  // 2 · Los dos cambios a la vez.
  function eVeces2() {
    var eps0 = azar(EPS0), n = azar(KN), t = azar(KT), eps = limpia(eps0 * n.k / t.k);
    if (!escribe(eps) || eps > 500 || limpia(n.k / t.k) === 1) return null;
    return {
      en: 'Un imán que entra en una bobina induce ' + volts(eps0) + '. ¿Cuánto induce con ' + n.txt + ', entrando ' + t.txt + '?',
      ok: volts(eps), falsas: [
        falsa(escribe(limpia(eps0 * n.k * t.k)), volts(limpia(eps0 * n.k * t.k)), 'El tiempo va abajo: menos tiempo da más voltaje.'),
        falsa(escribe(limpia(eps0 * n.k)), volts(limpia(eps0 * n.k)), 'Faltó el cambio del tiempo.'),
        falsa(escribe(limpia(eps0 / t.k)), volts(limpia(eps0 / t.k)), 'Faltó el cambio de las vueltas.'),
        falsa(escribe(limpia(eps0 * (n.k + 1 / t.k))), volts(limpia(eps0 * (n.k + 1 / t.k))), 'Los dos cambios se multiplican, no se suman.')
      ],
      pasos: ['ε = NΔΦ/Δt: N por ' + kTxt(n.k) + ' y Δt por ' + kTxt(t.k) + '. ' + fmt(eps0) + ' × ' + kTxt(n.k) + ' ÷ ' + kTxt(t.k) + ' = ' + b(volts(eps)) + '.'],
      ask: 'Calcula el voltaje', datos: { tipo: 'propEps', eps0: eps0, kN: n.k, kt: t.k }, dados: { eps0: eps0, kN: n.k, kt: t.k }, pide: { eps: eps }
    };
  }

  // 2 y 3 · El campo cambia (sube, baja o se apaga). cm: el área en cm² (nivel 3).
  var A2 = [0.01, 0.02, 0.04, 0.05, 0.1, 0.2, 0.25, 0.5];
  var ACM3 = [10, 20, 25, 40, 50, 80, 100, 200, 250, 400, 500];
  var BB = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5];
  function eCampo(cm) {
    return function () {
      var N = azar(N1), cm2 = cm ? azar(ACM3) : null, A = cm ? aM2(cm2) : azar(A2), dt = azar(DT);
      var apaga = Math.random() < 0.3, B0, Bf;
      if (apaga) { B0 = azar(BB); Bf = 0; } else {
        var x = azar(BB), y = azar(BB);
        if (x === y) return null;
        var sube = Math.random() < 0.5;
        B0 = sube ? Math.min(x, y) : Math.max(x, y); Bf = sube ? Math.max(x, y) : Math.min(x, y);
      }
      var dB = limpia(Math.abs(Bf - B0)), dPhi = limpia(A * dB), NdPhi = limpia(N * dPhi), eps = limpia(NdPhi / dt);
      if (cifras(dPhi) > 2 || !voltaje(eps) || !deCabeza(NdPhi, dt, eps)) return null;
      var area = cm ? con(cm2, 'cm²') : con(A, 'm²');
      var en = apaga
        ? 'Un electroimán de ' + con(B0, 'T') + ', de frente a ' + bob(N) + ' y ' + area + ', se apaga en ' + con(dt, 's') + '. ¿Qué voltaje se induce?'
        : 'Un campo de frente a ' + bob(N) + ' y ' + area + (Bf > B0 ? ' sube' : ' baja') + ' de ' + con(B0, 'T') + ' a ' + con(Bf, 'T') +
          ' en ' + con(dt, 's') + '. ¿Qué voltaje se induce?';
      var nivel = cm ? 3 : 2, cambio = apaga ? fmt(B0) + NB + 'T' : fmt(Math.max(B0, Bf)) + ' − ' + fmt(Math.min(B0, Bf)) + ' = ' + fmt(dB) + NB + 'T';
      var falsas = [
        apaga ? falsa(true, '0' + NB + 'V', 'Al apagarse, el flujo baja de BA a 0: sí cambia, y sí hay voltaje.')
          : falsa(okV(limpia(N * A * Bf / dt), nivel), volts(limpia(N * A * Bf / dt)), 'Cuenta el cambio del campo, ' + cambio + ', no el campo final.'),
        falsa(okV(limpia(N * dB / dt), nivel), volts(limpia(N * dB / dt)), 'Faltó el área: ΔΦ = AΔB.'),
        falsa(okV(limpia(dPhi / dt), nivel), volts(limpia(dPhi / dt)), 'Faltó multiplicar por las ' + fmt(N) + ' vueltas.'),
        falsa(dt !== 1 && okV(limpia(NdPhi * dt), nivel), volts(limpia(NdPhi * dt)), 'El tiempo va abajo: ε = NΔΦ/Δt.')
      ];
      if (cm) {
        falsas.push(falsa(okV(limpia(N * cm2 * dB / dt), 3), volts(limpia(N * cm2 * dB / dt)), 'Faltó pasar los cm² a m²: 1' + NB + 'm² = 10,000' + NB + 'cm².'));
        falsas.push(falsa(okV(limpia(N * cm2 / 100 * dB / dt), 3), volts(limpia(N * cm2 / 100 * dB / dt)), 'El paréntesis va al cuadrado: 1' + NB + 'm² = 10,000' + NB + 'cm², no 100.'));
      }
      return {
        en: en, ok: volts(eps), falsas: falsas,
        pasos: [(cm ? 'A = ' + pasaCm(cm2) + '. ' : '') + 'ΔB = ' + cambio + '; ΔΦ = AΔB = ' + fmt(A) + ' × ' + fmt(dB) + ' = ' + num(dPhi) + NB + 'Wb. ' +
          regla(N) + ' = ' + fraccion(N, dPhi, dt) + ' = ' + b(volts(eps)) + '.'],
        ask: 'Calcula el voltaje', datos: { tipo: 'eps-B', N: N, A: A, B0: B0, Bf: Bf, dt: dt },
        dados: { N: N, A: A, B0: B0, Bf: Bf, dt: dt }, pide: { eps: eps }
      };
    };
  }
  // 2 · El área cambia: una espira elástica que se estira o se aplasta.
  var AE = [0.01, 0.02, 0.04, 0.05, 0.06, 0.08, 0.1, 0.12, 0.15, 0.2];
  var BE = [0.2, 0.25, 0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5];
  var DTE = [0.01, 0.02, 0.05, 0.1, 0.2, 0.25, 0.4, 0.5];
  function eArea() {
    var x = azar(AE), y = azar(AE), B = azar(BE), dt = azar(DTE);
    if (x === y) return null;
    var estira = Math.random() < 0.5, A0 = estira ? Math.min(x, y) : Math.max(x, y), Af = estira ? Math.max(x, y) : Math.min(x, y);
    var dA = limpia(Math.abs(Af - A0)), dPhi = limpia(B * dA), eps = limpia(dPhi / dt);
    if (cifras(dPhi) > 2 || !voltaje(eps) || !(FACIL.indexOf(dt) >= 0 || cifras(eps) <= 2)) return null;
    var resta = fmt(Math.max(x, y)) + ' − ' + fmt(Math.min(x, y)) + ' = ' + fmt(dA) + NB + 'm²';
    return {
      en: 'De frente a un campo de ' + con(B, 'T') + ', una espira elástica se ' + (estira ? 'estira' : 'aplasta') + ' de ' + con(A0, 'm²') +
        ' a ' + con(Af, 'm²') + ' en ' + con(dt, 's') + '. ¿Qué voltaje se induce?',
      ok: volts(eps), falsas: [
        falsa(escribe(limpia(B * Af / dt), true), volts(limpia(B * Af / dt)), 'Cuenta el cambio del área, ' + resta + ', no el área final.'),
        falsa(escribe(limpia(B * (x + y) / dt), true), volts(limpia(B * (x + y) / dt)), 'El cambio es una resta: ' + resta + '.'),
        falsa(true, '0' + NB + 'V', 'El campo no cambia, pero el área sí: el flujo cambia.'),
        falsa(escribe(limpia(dPhi * dt), true), volts(limpia(dPhi * dt)), 'El tiempo va abajo: ε = ΔΦ/Δt.')
      ],
      pasos: ['ΔΦ = BΔA = ' + fmt(B) + ' × (' + resta + ') = ' + num(dPhi) + NB + 'Wb. ε = ' + fr('ΔΦ', 'Δt') + ' = ' + fr(num(dPhi), fmt(dt)) + ' = ' + b(volts(eps)) + '.'],
      ask: 'Calcula el voltaje', datos: { tipo: 'eps-A', B: B, A0: A0, Af: Af, dt: dt }, dados: { A0: A0, Af: Af, B: B, dt: dt }, pide: { eps: eps }
    };
  }
  // Un trío N, ΔΦ, Δt con su voltaje, para los despejes.
  function trio() {
    var N = azar(N1), dPhi = azar(DPHI), dt = azar(DT), NdPhi = limpia(N * dPhi), eps = limpia(NdPhi / dt);
    if (!voltaje(eps) || !deCabeza(NdPhi, dt, eps)) return null;
    return { N: N, dPhi: dPhi, dt: dt, NdPhi: NdPhi, eps: eps };
  }
  // 2 · Δt = NΔΦ/ε.
  function eTiempo() {
    var t = trio(); if (!t) return null;
    var N = t.N, dPhi = t.dPhi, dt = t.dt, eps = t.eps;
    var okS = function (x) { return escribe(x) && x <= 100; };
    return {
      en: bob(N).replace(/^u/, 'U') + ' tiene que dar ' + volts(eps) + '. ¿En cuánto tiempo debe cambiar ' + con(dPhi, 'Wb') + ' el flujo en cada vuelta?',
      ok: con(dt, 's'), falsas: [
        falsa(okS(limpia(eps / t.NdPhi)), con(limpia(eps / t.NdPhi), 's'), 'Al revés: Δt = NΔΦ/ε.'),
        falsa(okS(limpia(dPhi / eps)), con(limpia(dPhi / eps), 's'), 'Faltaron las vueltas: Δt = NΔΦ/ε.'),
        falsa(okS(limpia(t.NdPhi * eps)), con(limpia(t.NdPhi * eps), 's'), 'Para despejar Δt se divide entre ε.'),
        falsa(okS(limpia(10 * dt)), con(limpia(10 * dt), 's'), 'Revisa el punto decimal: ' + fmt(t.NdPhi) + ' ÷ ' + fmt(eps) + ' = ' + fmt(dt) + '.')
      ],
      pasos: ['Δt = ' + fr('NΔΦ', EPS) + ' = ' + fr(fmt(N) + ' × ' + fmt(dPhi), fmt(eps)) + ' = ' + b(con(dt, 's')) + '.'],
      ask: 'Calcula el tiempo', datos: { tipo: 'dt', N: N, dPhi: dPhi, eps: eps }, dados: { N: N, dPhi: dPhi, eps: eps }, pide: { dt: dt }
    };
  }
  // 2 · N = εΔt/ΔΦ.
  function eVueltas() {
    var t = trio(); if (!t) return null;
    var N = t.N, dPhi = t.dPhi, dt = t.dt, eps = t.eps;
    var okN = function (x) { return entero(x) && x >= 1 && x <= 1e6; };
    return {
      en: 'El flujo en cada vuelta de una bobina cambia ' + con(dPhi, 'Wb') + ' en ' + con(dt, 's') + ', y se inducen ' + volts(eps) + '. ¿Cuántas vueltas tiene?',
      ok: vueltas(N), falsas: [
        falsa(dt !== 1 && okN(limpia(eps / dPhi)), vueltas(limpia(eps / dPhi)), 'Faltó multiplicar por el tiempo: N = εΔt/ΔΦ.'),
        falsa(dt !== 1 && okN(limpia(eps / (dPhi * dt))), vueltas(limpia(eps / (dPhi * dt))), 'El tiempo va arriba: N = εΔt/ΔΦ.'),
        falsa(okN(limpia(eps * dt)), vueltas(limpia(eps * dt)), 'Faltó dividir entre ΔΦ: N = εΔt/ΔΦ.'),
        falsa(okN(limpia(10 * N)), vueltas(limpia(10 * N)), 'Revisa el punto decimal: ' + fmt(limpia(eps * dt)) + ' ÷ ' + fmt(dPhi) + ' = ' + fmt(N) + '.')
      ],
      pasos: ['N = ' + fr(EPS + 'Δt', 'ΔΦ') + ' = ' + fr(fmt(eps) + ' × ' + fmt(dt), fmt(dPhi)) + ' = ' + b(vueltas(N)) + '.'],
      ask: 'Calcula las vueltas', datos: { tipo: 'N', eps: eps, dPhi: dPhi, dt: dt }, dados: { dPhi: dPhi, dt: dt, eps: eps }, pide: { N: N }
    };
  }
  // 2 · ΔΦ = εΔt/N.
  function eCambio() {
    var t = trio(); if (!t) return null;
    var N = t.N, dPhi = t.dPhi, dt = t.dt, eps = t.eps;
    return {
      en: '¿Cuánto debe cambiar el flujo en cada vuelta de ' + bob(N) + ' para inducir ' + volts(eps) + ' en ' + con(dt, 's') + '?',
      ok: con(dPhi, 'Wb'), falsas: [
        falsa(escribe(limpia(eps * dt)), con(limpia(eps * dt), 'Wb'), 'Faltó dividir entre las ' + fmt(N) + ' vueltas.'),
        falsa(dt !== 1 && escribe(limpia(eps / (N * dt))), con(limpia(eps / (N * dt)), 'Wb'), 'El tiempo multiplica: ΔΦ = εΔt/N.'),
        falsa(escribe(limpia(eps * dt * N)), con(limpia(eps * dt * N), 'Wb'), 'Las vueltas dividen: ΔΦ = εΔt/N.'),
        falsa(escribe(limpia(10 * dPhi)), con(limpia(10 * dPhi), 'Wb'), 'Revisa el punto decimal: ' + fmt(limpia(eps * dt)) + ' ÷ ' + fmt(N) + ' = ' + fmt(dPhi) + '.')
      ],
      pasos: ['ΔΦ = ' + fr(EPS + 'Δt', 'N') + ' = ' + fr(fmt(eps) + ' × ' + fmt(dt), fmt(N)) + ' = ' + b(con(dPhi, 'Wb')) + '.'],
      ask: 'Calcula el cambio del flujo', datos: { tipo: 'dPhi', eps: eps, N: N, dt: dt }, dados: { N: N, dt: dt, eps: eps }, pide: { dPhi: dPhi }
    };
  }
  // 2 · El imán quieto: el flujo no cambia y no hay voltaje.
  function eQuieto() {
    var N = azar(N1), Phi = azar(DPHI), dt = azar([1, 2, 3, 5, 10, 20, 30, 60]);
    var NPhi = limpia(N * Phi);
    if (cifras(NPhi) > 2) return null;
    return {
      en: 'Un imán está quieto dentro de ' + bob(N) + '; por cada vuelta pasan ' + con(Phi, 'Wb') + '. ¿Qué voltaje se induce en ' + con(dt, 's') + '?',
      ok: '0' + NB + 'V', falsas: [
        falsa(escribe(limpia(NPhi / dt), true), volts(limpia(NPhi / dt)), 'Hay flujo, pero no cambia: sin cambio no hay voltaje.'),
        falsa(escribe(limpia(Phi / dt), true), volts(limpia(Phi / dt)), 'Con el imán quieto el flujo no cambia: ε = 0.'),
        falsa(escribe(NPhi, true), volts(NPhi), 'Lo que induce es el cambio del flujo, no el flujo: ε = 0.')
      ],
      pasos: ['El imán quieto no cambia el flujo: ΔΦ = 0, así que ' + b(EPS + ' = 0') + '.'], ask: 'Calcula el voltaje',
      datos: { tipo: 'quieto' }, dados: { N: N, Phi: Phi, dt: dt }, pide: { eps: 0 }
    };
  }
  // 3 · La bobina gira: de frente a de canto (ΔΦ = BA) o a 60° (ΔΦ = BA/2); o da media vuelta (ΔΦ = 2BA).
  function eGira(modo) {
    return function () {
      var N = azar(N1), A = azar(A2), B = azar(BB), dt = azar(DT), BA = limpia(B * A);
      var th = modo === 'media' ? 180 : azar([90, 90, 60]), invierte = modo === 'media' && Math.random() < 0.5;
      var dPhi = th === 180 ? limpia(2 * BA) : th === 90 ? BA : limpia(BA / 2);
      var NdPhi = limpia(N * dPhi), eps = limpia(NdPhi / dt);
      if (cifras(BA) > 2 || !voltaje(eps) || !deCabeza(NdPhi, dt, eps)) return null;
      var en;
      if (th === 180 && invierte) {
        en = 'Un campo de ' + con(B, 'T') + ' atraviesa de frente ' + bob(N) + ' y ' + con(A, 'm²') + '. En ' + con(dt, 's') +
          ' se invierte: queda igual de fuerte, pero al revés. ¿Qué voltaje se induce?';
      } else {
        en = bob(N).replace(/^u/, 'U') + ' y ' + con(A, 'm²') + ' está de frente a un campo de ' + con(B, 'T') + '. En ' + con(dt, 's') + ' ' +
          (th === 180 ? 'da media vuelta' : th === 90 ? 'gira hasta quedar de canto' : 'gira hasta que su perpendicular forma 60° con el campo') +
          '. ¿Qué voltaje promedio se induce?';
      }
      var falsas = [
        falsa(true, '0' + NB + 'V', th === 180 ? 'El flujo termina igual de grande, pero al revés: cambia 2BA.' : 'El campo no cambia, pero la bobina gira: el flujo sí cambia.'),
        falsa(okV(limpia(dPhi / dt), 3), volts(limpia(dPhi / dt)), 'Faltó multiplicar por las ' + fmt(N) + ' vueltas.'),
        falsa(dt !== 1 && okV(limpia(NdPhi * dt), 3), volts(limpia(NdPhi * dt)), 'El tiempo va abajo: ε = NΔΦ/Δt.')
      ];
      if (th === 180) falsas.push(falsa(okV(limpia(N * BA / dt), 3), volts(limpia(N * BA / dt)), 'El flujo pasa de BA a −BA: cambia 2BA, no BA.'));
      if (th === 90) falsas.push(falsa(okV(limpia(N * BA / 2 / dt), 3), volts(limpia(N * BA / 2 / dt)), 'De frente a de canto el flujo cambia todo: de BA a 0.'));
      if (th === 60) falsas.push(falsa(okV(limpia(N * BA / dt), 3), volts(limpia(N * BA / dt)), 'A 60° todavía pasa la mitad: ΔΦ = BA − BA/2.'));
      var cambio = th === 180 ? 'ΔΦ = BA − (−BA) = 2BA = 2 × ' + fmt(B) + ' × ' + fmt(A) + ' = ' + num(dPhi) + NB + 'Wb'
        : th === 90 ? 'ΔΦ = BA − 0 = ' + fmt(B) + ' × ' + fmt(A) + ' = ' + num(dPhi) + NB + 'Wb'
          : 'ΔΦ = BA − BA cos 60° = ' + num(BA) + ' × ' + MEDIO + ' = ' + num(dPhi) + NB + 'Wb';
      return {
        en: en, ok: volts(eps), falsas: falsas,
        pasos: [cambio + '. ' + regla(N) + ' = ' + fraccion(N, dPhi, dt) + ' = ' + b(volts(eps)) + '.'], ask: 'Calcula el voltaje',
        datos: { tipo: 'eps-gira', N: N, A: A, B: B, th: th, dt: dt }, dados: { N: N, A: A, B: B, th: th, dt: dt }, pide: { eps: eps }
      };
    };
  }
  // 3 · Al apagar un electroimán: ¿qué campo había? B = εΔt/(NA), con el área en m² o en cm².
  function eApaga() {
    var N = azar(N1), cm = Math.random() < 0.6, cm2 = cm ? azar(ACM3) : null, A = cm ? aM2(cm2) : azar(A2), B = azar(BB), dt = azar(DT);
    var dPhi = limpia(B * A), NdPhi = limpia(N * dPhi), eps = limpia(NdPhi / dt);
    if (cifras(dPhi) > 2 || !voltaje(eps) || !deCabeza(NdPhi, dt, eps)) return null;
    var okT = function (x) { return escribe(x) && x < 1e5; };
    var falsas = [
      falsa(okT(limpia(eps * dt / N)), con(limpia(eps * dt / N), 'T'), 'Eso es ΔΦ, en webers: falta dividir entre el área.'),
      falsa(dt !== 1 && okT(limpia(eps / (N * A * dt))), con(limpia(eps / (N * A * dt)), 'T'), 'El tiempo va arriba: B = εΔt/(NA).'),
      falsa(okT(limpia(10 * B)), con(limpia(10 * B), 'T'), 'Revisa el punto decimal: ' + num(dPhi) + ' ÷ ' + fmt(A) + ' = ' + fmt(B) + '.'),
      falsa(okT(limpia(B / 10)), con(limpia(B / 10), 'T'), 'Revisa el punto decimal: ' + num(dPhi) + ' ÷ ' + fmt(A) + ' = ' + fmt(B) + '.')
    ];
    if (cm) falsas.push(falsa(okT(limpia(eps * dt / (N * cm2))), con(limpia(eps * dt / (N * cm2)), 'T'), 'Faltó pasar los cm² a m²: 1' + NB + 'm² = 10,000' + NB + 'cm².'));
    return {
      en: 'Al apagar un electroimán, su campo baja a 0 en ' + con(dt, 's') + '. ' + bob(N).replace(/^u/, 'U') + ' y ' + (cm ? con(cm2, 'cm²') : con(A, 'm²')) +
        ', de frente al campo, da ' + volts(eps) + '. ¿Qué campo había?',
      ok: con(B, 'T'), falsas: falsas,
      pasos: [(cm ? 'A = ' + pasaCm(cm2) + '. ' : '') + 'ΔΦ = ' + fr(EPS + 'Δt', 'N') + ' = ' + fr(fmt(eps) + ' × ' + fmt(dt), fmt(N)) + ' = ' + num(dPhi) + NB + 'Wb. B = ' +
        fr('ΔΦ', 'A') + ' = ' + fr(num(dPhi), fmt(A)) + ' = ' + b(con(B, 'T')) + '.'],
      ask: 'Calcula el campo', datos: { tipo: 'B-apaga', N: N, A: A, dt: dt, eps: eps }, dados: { N: N, A: A, dt: dt, eps: eps }, pide: { B: B }
    };
  }
  // 3 · El tiempo en milisegundos.
  var MS = [5, 10, 20, 25, 40, 50, 100, 200, 250, 500];
  function eMs() {
    var N = azar(N1), dPhi = azar(DPHI), ms = azar(MS), dt = limpia(ms / 1000), NdPhi = limpia(N * dPhi), eps = limpia(NdPhi / dt);
    if (!voltaje(eps) || !deCabeza(NdPhi, dt, eps)) return null;
    return {
      en: 'El flujo en cada vuelta de ' + bob(N) + ' cambia ' + con(dPhi, 'Wb') + ' en ' + con(ms, 'ms') + '. ¿Qué voltaje se induce?',
      ok: volts(eps), falsas: [
        falsa(okV(limpia(NdPhi / ms), 3), volts(limpia(NdPhi / ms)), 'Faltó pasar los ms a segundos: 1' + NB + 's = 1,000' + NB + 'ms.'),
        falsa(okV(limpia(NdPhi / (ms / 100)), 3), volts(limpia(NdPhi / (ms / 100))), '1' + NB + 's = 1,000' + NB + 'ms, no 100.'),
        falsa(okV(limpia(dPhi / dt), 3), volts(limpia(dPhi / dt)), 'Faltó multiplicar por las ' + fmt(N) + ' vueltas.'),
        falsa(okV(limpia(NdPhi * dt), 3), volts(limpia(NdPhi * dt)), 'El tiempo va abajo: ε = NΔΦ/Δt.')
      ],
      pasos: [fmt(ms) + NB + 'ms = ' + fmt(dt) + NB + 's. ' + regla(N) + ' = ' + fraccion(N, dPhi, dt) + ' = ' + b(volts(eps)) + '.'],
      ask: 'Calcula el voltaje', datos: { tipo: 'eps-dPhi', N: N, dPhi: dPhi, dt: dt }, dados: { N: N, dPhi: dPhi, dt: dt }, pide: { eps: eps }
    };
  }

  function genFaraday(nivel) {
    nivel = nivelValido(nivel);
    var tema = 'La ley de Faraday';
    if (nivel === 1) return intenta([eDirecto, eDirecto, eDeA, eVeces1], tema, 1);
    if (nivel === 2) return intenta([eCampo(false), eCampo(false), eArea, eTiempo, eVueltas, eCambio, eQuieto, eVeces2], tema, 2);
    return intenta([eCampo(true), eGira('gira'), eGira('gira'), eGira('media'), eApaga, eMs], tema, 3);
  }

  /* ==================================================================
     ie-transformador · Vs/Vp = Ns/Np y Vp Ip = Vs Is
     ================================================================== */
  // Transformadores de verdad: lo que dicen, los voltajes que reciben y los que dan, las vueltas del primario y las
  // corrientes del secundario (A). sube: el secundario tiene más vueltas. enchufe: lo que recibe es el enchufe.
  var NP_CHICO = [120, 150, 200, 240, 300, 360, 400, 480, 500, 600, 720, 800, 960, 1000, 1200, 1440, 1500, 1600, 1800, 2000, 2400,
    3000, 3600];
  var APARATOS = [
    { dice: 'Un eliminador', Vp: [120, 127], Vs: [1.5, 3, 4.5, 6, 7.5, 9, 12], np: NP_CHICO.concat([1270, 2540, 3810]),
      Is: [0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.5, 2, 2.5, 3], enchufe: true },
    { dice: 'Un transformador de timbre', Vp: [120], Vs: [12, 24], np: NP_CHICO, Is: [0.25, 0.5, 0.75, 1, 1.5, 2], enchufe: true },
    { dice: 'Un transformador de riego', Vp: [120], Vs: [24], np: NP_CHICO, Is: [0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4], enchufe: true },
    { dice: 'Un transformador de halógeno', Vp: [120], Vs: [12], np: NP_CHICO, Is: [1.5, 2, 2.5, 3, 4, 5, 6], enchufe: true },
    { dice: 'Un convertidor de viaje', Vp: [120], Vs: [220, 230, 240], np: NP_CHICO, Is: [0.5, 1, 1.5, 2, 2.5, 3, 4, 5], enchufe: true },
    { dice: 'Un transformador de microondas', Vp: [120], Vs: [2000, 2400], np: [100, 120, 150, 200, 240, 250, 300], Is: [0.3, 0.4, 0.5], enchufe: true },
    { dice: 'Un transformador de neón', Vp: [120], Vs: [3000, 6000, 9000, 12000, 15000], np: [100, 120, 150, 200, 240, 300, 400],
      Is: [0.02, 0.03, 0.06], enchufe: true },
    { dice: 'El transformador de un poste', Vp: [13200], Vs: [120, 240], np: [1100, 1320, 2200, 2640, 3300, 4400, 5500, 6600],
      Is: [55, 110, 165, 220, 275, 330, 440, 550] },
    { dice: 'Un transformador de subestación', Vp: [69000, 115000, 230000], Vs: [13800, 23000, 115000],
      np: [500, 1000, 1500, 2000, 2500, 3000, 4000, 5000], Is: [100, 150, 200, 250, 300, 400, 500, 600, 800, 1000] },
    { dice: 'Un transformador de planta eléctrica', Vp: [13800, 16000, 20000, 23000], Vs: [69000, 115000, 138000, 230000, 400000],
      np: [100, 150, 200, 250, 300, 400, 500], Is: [50, 80, 100, 150, 200, 250, 300, 400, 500, 600, 800, 1000] }
  ];
  // Con nombre de enchufe o de primario.
  function recibe(a) { return a.enchufe ? 'toma del enchufe' : 'entra por el primario'; }
  // ¿De cabeza? La razón de voltajes sale entera (o con un decimal y dos cifras: 2.5), o las vueltas por volt (o los
  // volts por vuelta) son redondas: 1,200 vueltas para 120 V son 10 por volt.
  function amable(x) { return isFinite(x) && x > 0 && Math.abs(x * 10 - Math.round(x * 10)) < 1e-6 && cifras(x) <= 3; }
  var REDONDOS = [0.01, 0.02, 0.025, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 4, 5, 10, 20, 25, 40, 50, 100];
  function redondo(x) { return REDONDOS.indexOf(limpia(x)) >= 0; }
  function transformador() {
    var a = azar(APARATOS), Vp = azar(a.Vp), Vs = azar(a.Vs), Np = azar(a.np), Ns = limpia(Np * Vs / Vp);
    if (!entero(Ns) || Ns < 2 || Ns > 60000 || Np === Ns) return null;
    var k = limpia(Vp > Vs ? Vp / Vs : Vs / Vp);
    if (!(entero(k) || (amable(k) && cifras(k) <= 2) || redondo(Np / Vp) || redondo(Vp / Np))) return null;
    return { a: a, Vp: Vp, Vs: Vs, Np: Np, Ns: Ns, baja: Vs < Vp, k: k };
  }
  function okVT(x, nivel) { return nivel === 1 ? decimal(x, 2e6) : escribe(x, true) && x <= 2e6; }
  function okNT(x) { return entero(x) && x >= 1 && x <= 1e6; }
  function cuantas(t) { return t.baja ? 'Lo baja ' + fmt(t.k) + ' veces' : 'Lo sube ' + fmt(t.k) + ' veces'; }

  // 1 · Vs = Vp Ns/Np.
  function tVs() {
    var t = transformador(); if (!t) return null;
    return {
      en: t.a.dice + ' tiene ' + vueltas(t.Np) + ' en el primario y ' + fmt(t.Ns) + ' en el secundario. Si recibe ' + volts(t.Vp) + ', ¿qué voltaje da?',
      ok: volts(t.Vs), falsas: [
        falsa(okVT(limpia(t.Vp * t.Np / t.Ns), 1), volts(limpia(t.Vp * t.Np / t.Ns)), 'Las razones no se cruzan: Vs/Vp = Ns/Np, volts con volts y vueltas con vueltas.'),
        falsa(okVT(limpia(t.Np / t.Ns), 1), volts(limpia(t.Np / t.Ns)), 'Eso es Np/Ns, cuántas vueltas del primario hay por cada una del secundario; falta multiplicar.'),
        falsa(true, volts(t.Vp), 'Con distintas vueltas, el voltaje cambia.'),
        falsa(okVT(limpia(10 * t.Vs), 1), volts(limpia(10 * t.Vs)), 'Revisa los ceros: ' + fmt(t.Vp) + ' × ' + fmt(t.Ns) + ' ÷ ' + fmt(t.Np) + ' = ' + fmt(t.Vs) + '.')
      ],
      pasos: [VS + ' = ' + VP + ' × ' + fr(NS, NP) + ' = ' + fmt(t.Vp) + ' × ' + fr(fmt(t.Ns), fmt(t.Np)) + ' = ' + b(volts(t.Vs)) + '.'],
      ask: 'Calcula el voltaje', datos: { tipo: 'Vs', Vp: t.Vp, Np: t.Np, Ns: t.Ns }, dados: { Np: t.Np, Ns: t.Ns, Vp: t.Vp }, pide: { Vs: t.Vs }
    };
  }
  // 1 · Ns = Np Vs/Vp.
  function tNs() {
    var t = transformador(); if (!t) return null;
    return {
      en: t.a.dice + (t.baja ? ' baja ' : ' sube ') + volts(t.Vp) + ' a ' + volts(t.Vs) + '. Si su primario tiene ' + vueltas(t.Np) + ', ¿cuántas tiene el secundario?',
      ok: vueltas(t.Ns), falsas: [
        falsa(okNT(limpia(t.Np * t.Vp / t.Vs)), vueltas(limpia(t.Np * t.Vp / t.Vs)), 'Las razones no se cruzan: Ns/Np = Vs/Vp.'),
        falsa(okNT(limpia(t.Np * t.Vs)), vueltas(limpia(t.Np * t.Vs)), 'Faltó dividir entre los ' + fmt(t.Vp) + NB + 'V del primario.'),
        falsa(okNT(t.k), vueltas(t.k), 'Ésas son las veces que ' + (t.baja ? 'baja' : 'sube') + ' el voltaje, no las vueltas.'),
        falsa(okNT(limpia(t.Np - (t.Vp - t.Vs))) && t.baja, vueltas(limpia(t.Np - (t.Vp - t.Vs))), 'La proporción no se resta: Ns/Np = Vs/Vp.')
      ],
      pasos: [NS + ' = ' + NP + ' × ' + fr(VS, VP) + ' = ' + fmt(t.Np) + ' × ' + fr(fmt(t.Vs), fmt(t.Vp)) + ' = ' + b(vueltas(t.Ns)) + '.'],
      ask: 'Calcula las vueltas', datos: { tipo: 'Ns', Vp: t.Vp, Vs: t.Vs, Np: t.Np }, dados: { Np: t.Np, Vp: t.Vp, Vs: t.Vs }, pide: { Ns: t.Ns }
    };
  }
  // 1 · Cuántas veces lo sube o lo baja.
  function tVeces() {
    var t = transformador(); if (!t) return null;
    var k = limpia(t.baja ? t.Np / t.Ns : t.Ns / t.Np), dif = limpia(Math.abs(t.Np - t.Ns));
    if (!amable(k)) return null;
    var lo = t.baja ? 'Lo baja ' : 'Lo sube ', otro = t.baja ? 'Lo sube ' : 'Lo baja ';
    return {
      en: t.a.dice + ' tiene ' + vueltas(t.Np) + ' en el primario y ' + fmt(t.Ns) + ' en el secundario. ¿Qué hace con el voltaje?',
      ok: lo + fmt(k) + ' veces', falsas: [
        falsa(true, otro + fmt(k) + ' veces', t.baja ? 'El secundario tiene menos vueltas: lo baja.' : 'El secundario tiene más vueltas: lo sube.'),
        falsa(dif !== k, lo + fmt(dif) + ' veces', 'Las veces salen de dividir las vueltas, no de restarlas.'),
        falsa(dif !== k, otro + fmt(dif) + ' veces', 'Las veces salen de dividir, y ' + (t.baja ? 'lo baja' : 'lo sube') + '.'),
        falsa(true, 'No lo cambia', 'Con distintas vueltas, el voltaje cambia.')
      ],
      pasos: [(t.baja ? fr(NP, NS) + ' = ' + fr(fmt(t.Np), fmt(t.Ns)) : fr(NS, NP) + ' = ' + fr(fmt(t.Ns), fmt(t.Np))) + ' = ' + fmt(k) + ': ' + b(lo.toLowerCase() + fmt(k) + ' veces') + '.'],
      ask: 'Elige lo que hace', datos: { tipo: 'veces', Np: t.Np, Ns: t.Ns, k: k, baja: t.baja },
      dados: { Np: t.Np, Ns: t.Ns }, pide: { kV: limpia(t.Ns / t.Np) }
    };
  }
  // 2 · Np = Ns Vp/Vs.
  function tNp() {
    var t = transformador(); if (!t) return null;
    return {
      en: t.a.dice + (t.baja ? ' baja ' : ' sube ') + volts(t.Vp) + ' a ' + volts(t.Vs) + ', con ' + vueltas(t.Ns) + ' en el secundario. ¿Cuántas tiene el primario?',
      ok: vueltas(t.Np), falsas: [
        falsa(okNT(limpia(t.Ns * t.Vs / t.Vp)), vueltas(limpia(t.Ns * t.Vs / t.Vp)), 'Las razones no se cruzan: Np/Ns = Vp/Vs.'),
        falsa(okNT(limpia(t.Ns * t.Vp)), vueltas(limpia(t.Ns * t.Vp)), 'Faltó dividir entre los ' + fmt(t.Vs) + NB + 'V del secundario.'),
        falsa(okNT(t.k), vueltas(t.k), 'Ésas son las veces que ' + (t.baja ? 'baja' : 'sube') + ' el voltaje, no las vueltas.'),
        falsa(okNT(limpia(10 * t.Np)), vueltas(limpia(10 * t.Np)), 'Revisa los ceros: ' + fmt(t.Ns) + ' × ' + fmt(t.Vp) + ' ÷ ' + fmt(t.Vs) + ' = ' + fmt(t.Np) + '.')
      ],
      pasos: [NP + ' = ' + NS + ' × ' + fr(VP, VS) + ' = ' + fmt(t.Ns) + ' × ' + fr(fmt(t.Vp), fmt(t.Vs)) + ' = ' + b(vueltas(t.Np)) + '.'],
      ask: 'Calcula las vueltas', datos: { tipo: 'Np', Vp: t.Vp, Vs: t.Vs, Ns: t.Ns }, dados: { Ns: t.Ns, Vp: t.Vp, Vs: t.Vs }, pide: { Np: t.Np }
    };
  }
  // 2 · Vp = Vs Np/Ns.
  function tVp() {
    var t = transformador(); if (!t) return null;
    return {
      en: t.a.dice + ' tiene ' + vueltas(t.Np) + ' en el primario y ' + fmt(t.Ns) + ' en el secundario, y da ' + volts(t.Vs) + '. ¿Qué voltaje recibe?',
      ok: volts(t.Vp), falsas: [
        falsa(okVT(limpia(t.Vs * t.Ns / t.Np), 2), volts(limpia(t.Vs * t.Ns / t.Np)), 'Las razones no se cruzan: Vp/Vs = Np/Ns.'),
        falsa(true, volts(t.Vs), 'Con distintas vueltas, el voltaje cambia.'),
        falsa(okVT(t.k, 2), volts(t.k), 'Ésas son las veces que cambia el voltaje; falta multiplicar.'),
        falsa(okVT(limpia(10 * t.Vp), 2), volts(limpia(10 * t.Vp)), 'Revisa los ceros: ' + fmt(t.Vs) + ' × ' + fmt(t.Np) + ' ÷ ' + fmt(t.Ns) + ' = ' + fmt(t.Vp) + '.')
      ],
      pasos: [VP + ' = ' + VS + ' × ' + fr(NP, NS) + ' = ' + fmt(t.Vs) + ' × ' + fr(fmt(t.Np), fmt(t.Ns)) + ' = ' + b(volts(t.Vp)) + '.'],
      ask: 'Calcula el voltaje', datos: { tipo: 'Vp', Vs: t.Vs, Np: t.Np, Ns: t.Ns }, dados: { Np: t.Np, Ns: t.Ns, Vs: t.Vs }, pide: { Vp: t.Vp }
    };
  }
  // Las corrientes: { Is, Ip } de cabeza, en decimal. Si la razón de voltajes es entera, Ip = Is ÷ k (o × k); si no,
  // la potencia Vs Is sale de dos cifras.
  function corrientes(t) {
    var Is = azar(t.a.Is), Ip = limpia(t.Vs * Is / t.Vp), P = limpia(t.Vs * Is);
    if (!decimal(Ip) || cifras(Ip) > 3 || !(entero(t.k) || cifras(P) <= 2)) return null;
    return { Is: Is, Ip: Ip };
  }
  function okA(x) { return escribe(x) && x < 1e5; }
  // 2 · Ip = Vs Is/Vp.
  function tIp() {
    var t = transformador(); if (!t) return null;
    var c = corrientes(t); if (!c) return null;
    var lado = t.a.enchufe ? 'el aparato toma ' : 'el secundario da ';
    return {
      en: t.a.dice + (t.baja ? ' baja ' : ' sube ') + volts(t.Vp) + ' a ' + volts(t.Vs) + '. Si ' + lado + con(c.Is, 'A') + ', ¿qué corriente ' + recibe(t.a) + '?',
      ok: con(c.Ip, 'A'), falsas: [
        falsa(okA(limpia(c.Is * t.Vp / t.Vs)), con(limpia(c.Is * t.Vp / t.Vs), 'A'), 'Al revés: la corriente cambia al revés que el voltaje. Vp Ip = Vs Is.'),
        falsa(true, con(c.Is, 'A'), 'La corriente no se queda igual: Vp Ip = Vs Is.'),
        falsa(okA(limpia(t.Vs * c.Is)), con(limpia(t.Vs * c.Is), 'A'), 'Eso es la potencia, en watts: falta dividir entre ' + volts(t.Vp) + '.'),
        falsa(okA(limpia(10 * c.Ip)), con(limpia(10 * c.Ip), 'A'), 'Revisa el punto decimal: ' + fmt(limpia(t.Vs * c.Is)) + ' ÷ ' + fmt(t.Vp) + ' = ' + num(c.Ip) + '.')
      ],
      pasos: [VP + IP + ' = ' + VS + IS + ', así que ' + IP + ' = ' + fr(VS + IS, VP) + ' = ' + fr(fmt(t.Vs) + ' × ' + fmt(c.Is), fmt(t.Vp)) + ' = ' + b(con(c.Ip, 'A')) + '.'],
      ask: 'Calcula la corriente', datos: { tipo: 'Ip', Vp: t.Vp, Vs: t.Vs, Is: c.Is }, dados: { Is: c.Is, Vp: t.Vp, Vs: t.Vs }, pide: { Ip: c.Ip }
    };
  }
  // 2 · Is = Vp Ip/Vs.
  function tIs() {
    var t = transformador(); if (!t) return null;
    var c = corrientes(t); if (!c) return null;
    return {
      en: t.a.dice + ' recibe ' + con(c.Ip, 'A') + ' a ' + volts(t.Vp) + ' y da ' + volts(t.Vs) + '. ¿Qué corriente da?',
      ok: con(c.Is, 'A'), falsas: [
        falsa(okA(limpia(c.Ip * t.Vs / t.Vp)), con(limpia(c.Ip * t.Vs / t.Vp), 'A'), 'Al revés: si el voltaje ' + (t.baja ? 'baja, la corriente sube' : 'sube, la corriente baja') + '. Vp Ip = Vs Is.'),
        falsa(true, con(c.Ip, 'A'), 'La corriente no se queda igual: Vp Ip = Vs Is.'),
        falsa(okA(limpia(t.Vp * c.Ip)), con(limpia(t.Vp * c.Ip), 'A'), 'Eso es la potencia, en watts: falta dividir entre ' + volts(t.Vs) + '.'),
        falsa(okA(limpia(10 * c.Is)), con(limpia(10 * c.Is), 'A'), 'Revisa el punto decimal: ' + fmt(limpia(t.Vp * c.Ip)) + ' ÷ ' + fmt(t.Vs) + ' = ' + num(c.Is) + '.')
      ],
      pasos: [VP + IP + ' = ' + VS + IS + ', así que ' + IS + ' = ' + fr(VP + IP, VS) + ' = ' + fr(fmt(t.Vp) + ' × ' + num(c.Ip), fmt(t.Vs)) + ' = ' + b(con(c.Is, 'A')) + '.'],
      ask: 'Calcula la corriente', datos: { tipo: 'Is', Vp: t.Vp, Vs: t.Vs, Ip: c.Ip }, dados: { Ip: c.Ip, Vp: t.Vp, Vs: t.Vs }, pide: { Is: c.Is }
    };
  }
  // 3 · Ip desde las vueltas: Ip = Is Ns/Np.
  function tIpN() {
    var t = transformador(); if (!t) return null;
    var c = corrientes(t); if (!c) return null;
    var lado = t.a.enchufe ? 'el aparato toma ' : 'el secundario da ';
    return {
      en: t.a.dice + ' tiene ' + vueltas(t.Np) + ' en el primario y ' + fmt(t.Ns) + ' en el secundario. Si ' + lado + con(c.Is, 'A') +
        ', ¿qué corriente pasa por el primario?',
      ok: con(c.Ip, 'A'), falsas: [
        falsa(okA(limpia(c.Is * t.Np / t.Ns)), con(limpia(c.Is * t.Np / t.Ns), 'A'), 'Al revés: la corriente cambia al revés que las vueltas. Ip/Is = Ns/Np.'),
        falsa(true, con(c.Is, 'A'), 'La corriente no se queda igual: Vp Ip = Vs Is.'),
        falsa(okA(limpia(t.Ns / t.Np)), con(limpia(t.Ns / t.Np), 'A'), 'Eso es Ns/Np: falta multiplicar por la corriente del secundario.'),
        falsa(okA(limpia(10 * c.Ip)), con(limpia(10 * c.Ip), 'A'), 'Revisa el punto decimal: ' + fmt(c.Is) + ' × ' + fmt(t.Ns) + ' ÷ ' + fmt(t.Np) + ' = ' + num(c.Ip) + '.')
      ],
      pasos: ['Vp Ip = Vs Is y ' + fr(VS, VP) + ' = ' + fr(NS, NP) + ', así que ' + IP + ' = ' + IS + ' × ' + fr(NS, NP) + ' = ' + fmt(c.Is) + ' × ' + fr(fmt(t.Ns), fmt(t.Np)) +
        ' = ' + b(con(c.Ip, 'A')) + '.'],
      ask: 'Calcula la corriente', datos: { tipo: 'IpN', Np: t.Np, Ns: t.Ns, Is: c.Is }, dados: { Is: c.Is, Np: t.Np, Ns: t.Ns }, pide: { Ip: c.Ip }
    };
  }
  // 3 · La potencia que entrega: Vs = Vp Ns/Np y P = Vs Is.
  function tPotencia() {
    var t = transformador(); if (!t || !t.a.enchufe) return null;
    var c = corrientes(t); if (!c) return null;
    var P = limpia(t.Vs * c.Is);
    if (!escribe(P, true)) return null;
    var okW = function (x) { return escribe(x, true) && x < 1e7; };
    return {
      en: t.a.dice + ' recibe ' + volts(t.Vp) + ' y tiene ' + vueltas(t.Np) + ' en el primario y ' + fmt(t.Ns) + ' en el secundario. Si da ' + con(c.Is, 'A') +
        ', ¿qué potencia entrega?',
      ok: conD(P, 'W'), falsas: [
        falsa(okW(limpia(t.Vp * c.Is)), conD(limpia(t.Vp * c.Is), 'W'), 'El aparato recibe ' + volts(t.Vs) + ', no los ' + volts(t.Vp) + ' del enchufe.'),
        falsa(okW(t.Vs), conD(t.Vs, 'W'), 'Faltó multiplicar por la corriente: P = VI.'),
        falsa(okW(limpia(t.Vs / c.Is)), conD(limpia(t.Vs / c.Is), 'W'), 'La potencia multiplica: P = VI.'),
        falsa(okW(limpia(10 * P)), conD(limpia(10 * P), 'W'), 'Revisa el punto decimal: ' + fmt(t.Vs) + ' × ' + fmt(c.Is) + ' = ' + fmt(P) + '.')
      ],
      pasos: [VS + ' = ' + fmt(t.Vp) + ' × ' + fr(fmt(t.Ns), fmt(t.Np)) + ' = ' + volts(t.Vs) + '. P = ' + VS + IS + ' = ' + fmt(t.Vs) + ' × ' + fmt(c.Is) + ' = ' + b(conD(P, 'W')) + '.'],
      ask: 'Calcula la potencia', datos: { tipo: 'P', Vp: t.Vp, Np: t.Np, Ns: t.Ns, Is: c.Is }, dados: { Is: c.Is, Np: t.Np, Ns: t.Ns, Vp: t.Vp }, pide: { P: P }
    };
  }
  // 3 · La corriente de una línea: I = P/V.
  var LINEAS = [69000, 85000, 115000, 138000, 230000, 400000];
  var I_LINEA = [40, 50, 60, 75, 80, 100, 120, 125, 150, 200, 240, 250, 300, 400, 450, 500, 600, 750, 800, 900, 1000, 1200, 1500];
  function tLinea() {
    var V = azar(LINEAS), I = azar(I_LINEA), P = limpia(V * I);
    if (!sciOK(P)) return null;
    var okI = function (x) { return escribe(x) && x < 1e7; };
    var pP = partes(P), pV = partes(V), alReves = limpia(pV.c / pP.c * Math.pow(10, pP.e - pV.e));
    return {
      en: 'Una planta manda ' + con(P, 'W') + ' por una línea de ' + volts(V) + '. ¿Qué corriente lleva la línea?',
      ok: con(I, 'A'), falsas: [
        falsa(okI(limpia(10 * I)), con(limpia(10 * I), 'A'), 'Revisa las potencias de 10: ' + pot(pP.e) + ' ÷ ' + pot(pV.e) + ' = ' + pot(pP.e - pV.e) + '.'),
        falsa(okI(limpia(I / 10)), con(limpia(I / 10), 'A'), 'Revisa las potencias de 10: ' + pot(pP.e) + ' ÷ ' + pot(pV.e) + ' = ' + pot(pP.e - pV.e) + '.'),
        falsa(okI(limpia(100 * I)), con(limpia(100 * I), 'A'), 'Los exponentes se restan al dividir: ' + pot(pP.e) + ' ÷ ' + pot(pV.e) + ' = ' + pot(pP.e - pV.e) + '.'),
        falsa(pP.c !== pV.c && okI(alReves), con(alReves, 'A'), 'Al revés: es ' + fmt(pP.c) + ' ÷ ' + fmt(pV.c) + ', la potencia entre el voltaje.'),
        falsa(escribe(limpia(V / P)), con(limpia(V / P), 'A'), 'Al revés: I = P/V, con la potencia arriba.'),
        falsa(escribe(limpia(P * V)), con(limpia(P * V), 'A'), 'La corriente sale dividiendo: I = P/V.')
      ],
      pasos: ['P = VI, así que I = ' + fr('P', 'V') + ' = ' + fr(sci(P), sci(V)) + ' = ' + b(con(I, 'A')) + '.'],
      ask: 'Calcula la corriente', datos: { tipo: 'Ilinea', P: P, V: V }, dados: { P: P, Vs: V }, pide: { Is: I }
    };
  }
  // 3 · Qué le pasa a la corriente si el voltaje cambia k veces (la potencia es la misma). Sin 10 ni 20 veces: son los
  // de la lección.
  var PLANTAS = [[13800, 69000], [23000, 69000], [23000, 115000], [16000, 400000]];
  var KV = [2, 3, 4, 5, 8, 25, 40, 50, 100];
  function tCorriente() {
    var k, sube, en, dados, r = Math.random();
    if (r < 0.3) {
      var p = azar(PLANTAS);
      k = limpia(p[1] / p[0]); sube = true;
      en = 'Una planta sube su voltaje de ' + volts(p[0]) + ' a ' + volts(p[1]) + ' para mandarlo por la línea. ¿Qué le pasa a la corriente?';
      dados = { Vp: p[0], Vs: p[1] };
    } else if (r < 0.65) {
      var t = transformador(); if (!t || !entero(t.k)) return null;
      k = t.k; sube = !t.baja;
      en = t.a.dice + (t.baja ? ' baja ' : ' sube ') + volts(t.Vp) + ' a ' + volts(t.Vs) + '. ¿Qué le pasa a la corriente?';
      dados = { Vp: t.Vp, Vs: t.Vs };
    } else {
      k = azar(KV); sube = Math.random() < 0.6;
      en = 'Un transformador ' + (sube ? 'sube' : 'baja') + ' el voltaje ' + fmt(k) + ' veces. ¿Qué le pasa a la corriente?';
      dados = { kV: sube ? k : limpia(1 / k) };
    }
    if (k === 10 || k === 20) return null;
    var lo = sube ? 'Baja ' : 'Sube ', otro = sube ? 'Sube ' : 'Baja ';
    return {
      en: en, ok: lo + fmt(k) + ' veces', falsas: [
        falsa(true, otro + fmt(k) + ' veces', 'La potencia es la misma: si el voltaje ' + (sube ? 'sube, la corriente baja' : 'baja, la corriente sube') + '.'),
        falsa(k * k <= 1e6, lo + fmt(limpia(k * k)) + ' veces', 'No va al cuadrado: Vp Ip = Vs Is.'),
        falsa(true, 'No cambia', 'Vp Ip = Vs Is: si cambia el voltaje, la corriente cambia al revés.')
      ],
      pasos: ['Vp Ip = Vs Is: con la misma potencia, si el voltaje ' + (sube ? 'sube' : 'baja') + ' ' + fmt(k) + ' veces, la corriente ' + b(lo.toLowerCase() + fmt(k) + ' veces') + '.'],
      ask: 'Elige lo que pasa', datos: { tipo: 'kI', k: k, sube: sube }, dados: dados, pide: { kI: limpia(sube ? 1 / k : k) }
    };
  }

  function genTransformador(nivel) {
    nivel = nivelValido(nivel);
    var tema = 'El transformador';
    if (nivel === 1) return intenta([tVs, tVs, tNs, tNs, tVeces], tema, 1);
    if (nivel === 2) return intenta([tNp, tVp, tIp, tIp, tIs], tema, 2);
    return intenta([tIpN, tIpN, tPotencia, tLinea, tCorriente], tema, 3);
  }

  /* ==================================================================
     ie-ideas · concepto
     [tema, nivel, pregunta, correcta, [[falsa, por qué] × 3], porque]
     ================================================================== */
  var IDEAS = [
    ['faraday', 1, 'Un imán está quieto dentro de una bobina. ¿Qué voltaje se induce?', 'Ninguno',
      [['Mucho, porque el imán está adentro', 'Lo que induce es el cambio del flujo, no el flujo.'],
        ['El mismo que al meterlo', 'Al meterlo el flujo cambia; quieto, no.'],
        ['Uno pequeño, que no se acaba', 'Sin cambio del flujo no hay voltaje.']],
      'Sólo hay voltaje mientras el flujo cambia. Con el imán quieto, ΔΦ = 0 y ε = 0.'],
    ['transformador', 1, '¿Por qué un transformador no funciona con una pila?', 'La corriente de una pila no cambia',
      [['La pila tiene muy poco voltaje', 'Aunque tuviera mucho, su corriente no cambia.'],
        ['La pila no tiene campo magnético', 'Su corriente sí hace un campo, pero quieto.'],
        ['Sí funciona, pero más lento', 'Con corriente que no cambia, no induce nada.']],
      'El campo del primario tiene que cambiar para inducir voltaje en el secundario; con una pila, no cambia.'],
    ['generador', 1, '¿Qué hace un generador?', 'Convierte movimiento en electricidad',
      [['Convierte electricidad en movimiento', 'Ése es el motor.'],
        ['Crea energía de la nada', 'La energía sale del movimiento que lo hace girar.'],
        ['Guarda electricidad para después', 'Eso lo hace una batería.']],
      'Una bobina gira entre imanes; el flujo cambia y se induce voltaje. El movimiento viene del agua, del vapor o del viento.'],
    ['flujo', 1, '¿En qué unidad se mide el flujo magnético?', 'En webers',
      [['En teslas', 'En teslas va el campo B.'],
        ['En volts', 'En volts va el voltaje.'],
        ['En newtons', 'En newtons van las fuerzas.']],
      'Φ = BA: teslas por metros cuadrados. 1' + NB + 'Wb = 1' + NB + 'T·m².'],
    ['generador', 1, '¿Cuántos ciclos por segundo da la corriente del enchufe en México?', '60',
      [['127', 'Ésos son los volts, no los ciclos.'],
        ['50', 'Así es en Europa; en México, 60.'],
        ['1', 'Cambia de sentido muchísimas veces por segundo.']],
      'La corriente alterna de México va y viene a 60' + NB + 'Hz: 60 ciclos por segundo.'],
    ['flujo', 1, '¿Cuándo pasa más flujo por una espira?', 'Cuando está de frente al campo',
      [['Cuando está de canto', 'De canto no pasa nada.'],
        ['Siempre pasa lo mismo', 'Depende de cómo esté puesta.'],
        ['Cuando está inclinada', 'Inclinada pasa menos que de frente.']],
      'De frente, todas las líneas del campo la cruzan: Φ = BA. De canto, ninguna.'],
    ['lenz', 1, 'Acercas el polo norte de un imán a una bobina. ¿Qué polo le pone enfrente la bobina?', 'Un norte, que lo empuja',
      [['Un sur, que lo jala', 'Eso pasa al alejarlo.'],
        ['Ninguno', 'La corriente inducida hace de la bobina un imán.'],
        ['Un norte, que lo jala', 'Norte con norte se empujan.']],
      'Ley de Lenz: la bobina se opone al cambio. Si el imán se acerca, lo empuja.'],
    ['faraday', 1, '¿Quién descubrió la inducción electromagnética en 1831?', 'Michael Faraday',
      [['Isaac Newton', 'Newton murió en 1727.'],
        ['James Clerk Maxwell', 'Maxwell la escribió en ecuaciones unos 30 años después.'],
        ['Nikola Tesla', 'Tesla nació en 1856.']],
      'Faraday, en Inglaterra, en 1831; Joseph Henry, casi al mismo tiempo, en Estados Unidos.'],
    ['lenz', 2, '¿Por qué cuesta trabajo meter un imán en una bobina conectada?', 'La corriente inducida lo empuja',
      [['El imán pesa más cerca de la bobina', 'El peso no cambia: la bobina lo empuja.'],
        ['El aire de la bobina lo frena', 'No es el aire: es la corriente inducida.'],
        ['No cuesta nada', 'Sí cuesta: ese trabajo se vuelve electricidad.']],
      'Ley de Lenz: la bobina se opone al cambio. El trabajo de empujar el imán es la energía eléctrica.'],
    ['onda', 2, '¿Qué es la luz, según Maxwell?', 'Una onda electromagnética',
      [['Un chorro de electrones', 'Son campos eléctricos y magnéticos, no partículas con carga.'],
        ['Una onda de sonido muy rápida', 'El sonido necesita aire; la luz no.'],
        ['Un campo magnético quieto', 'Son campos que cambian y avanzan.']],
      'Campos eléctricos y magnéticos que se crean uno al otro y avanzan a 3 × ' + pot(8) + NB + 'm/s.'],
    ['transformador', 2, '¿Por qué la electricidad viaja por las líneas a voltajes altísimos?', 'Lleva menos corriente y se calienta menos',
      [['Porque así llega más energía gratis', 'El transformador no regala energía.'],
        ['Porque el alto voltaje viaja más rápido', 'No es por rapidez: es por el calentamiento.'],
        ['Porque las casas usan alto voltaje', 'En casa se usan 120' + NB + 'V: se baja antes de llegar.']],
      'Misma potencia, P = VI: a más voltaje, menos corriente, y los cables pierden menos energía en calor.'],
    ['generador', 2, '¿En qué se parecen un generador y un motor?', 'Son la misma máquina usada al revés',
      [['En nada: funcionan distinto', 'Los dos son bobinas e imanes.'],
        ['Los dos crean energía', 'Ninguno la crea: la convierten.'],
        ['Los dos necesitan una pila', 'El generador da la electricidad.']],
      'El generador convierte movimiento en electricidad; el motor, electricidad en movimiento.'],
    ['faraday', 2, '¿Qué hace que una bobina con un imán dé más voltaje?', 'Más vueltas o mover el imán más rápido',
      [['Un imán más grande, pero quieto', 'Quieto no induce nada.'],
        ['Menos vueltas', 'Más vueltas, más voltaje.'],
        ['Mover el imán más despacio', 'Más rápido, más voltaje.']],
      'ε = NΔΦ/Δt: más vueltas, o el mismo cambio en menos tiempo, dan más voltaje.'],
    ['campos', 2, 'Según Faraday, ¿qué produce un campo magnético que cambia?', 'Un campo eléctrico',
      [['Un campo magnético quieto', 'Produce un campo eléctrico.'],
        ['Nada, si no hay alambre', 'Aun sin alambre, aparece un campo eléctrico.'],
        ['Una carga eléctrica', 'No crea cargas: crea un campo eléctrico.']],
      'El campo eléctrico empuja las cargas del alambre: por eso aparece la corriente inducida.'],
    ['campos', 2, 'Según Maxwell, además de una corriente, ¿qué produce un campo magnético?', 'Un campo eléctrico que cambia',
      [['Un campo eléctrico quieto', 'Tiene que cambiar.'],
        ['Un imán quieto, nada más', 'También lo hace un campo eléctrico que cambia.'],
        ['El sonido', 'El sonido es una onda en el aire.']],
      'Faraday: un campo magnético que cambia crea uno eléctrico; Maxwell: uno eléctrico que cambia crea uno magnético.'],
    ['generador', 2, 'En un generador, ¿cuándo da más voltaje la espira que gira?', 'Cuando está de canto',
      [['Cuando está de frente', 'De frente pasa más flujo, pero ahí casi no cambia.'],
        ['Siempre da el mismo', 'Sube y baja: es corriente alterna.'],
        ['Cuando está quieta', 'Quieta no induce nada.']],
      'De canto el flujo vale 0, pero ahí cambia más rápido: el voltaje es el mayor.'],
    ['lenz', 3, 'Un imán cae por un tubo de cobre y baja muy despacio. ¿Por qué?', 'Induce corrientes que lo frenan',
      [['El cobre lo atrae como al hierro', 'El cobre no es magnético.'],
        ['El aire del tubo lo frena', 'En un tubo de plástico cae normal.'],
        ['El tubo le quita masa', 'Su masa no cambia.']],
      'Al caer, el flujo en el cobre cambia; las corrientes inducidas se oponen al cambio (Lenz) y lo frenan.'],
    ['generador', 3, 'Si un generador gira al doble de rapidez, ¿qué le pasa al voltaje mayor que da?', 'Sube al doble',
      [['No cambia', 'El mismo cambio en la mitad del tiempo da el doble de voltaje.'],
        ['Sube a cuatro veces', 'No va al cuadrado: el doble.'],
        ['Baja a la mitad', 'Más rápido, más voltaje.']],
      'ε = NΔΦ/Δt: el mismo cambio del flujo en la mitad del tiempo. También la frecuencia sube al doble.'],
    ['lenz', 3, '¿Por qué cuesta más pedalear una bicicleta con dinamo cuando el foco está prendido?', 'La corriente inducida frena la rueda',
      [['El foco pesa', 'El foco no cambia el peso.'],
        ['El dínamo roza más la llanta', 'Roza igual: lo que frena es la corriente.'],
        ['No cuesta más', 'Sí cuesta: esa energía es la luz del foco.']],
      'Con el foco prendido hay corriente; se opone al giro (Lenz) y la energía de tus piernas se vuelve luz.'],
    ['transformador', 3, 'Un transformador sube el voltaje. ¿Entrega más energía de la que recibe?', 'No: la corriente baja en la misma proporción',
      [['Sí, tantas veces como sube el voltaje', 'Eso sería crear energía de la nada.'],
        ['Sí, porque tiene más vueltas', 'Más vueltas, más voltaje, pero menos corriente.'],
        ['No: entrega exactamente cero', 'Entrega la energía que recibe, casi toda.']],
      'Vp Ip = Vs Is: la potencia es la misma. Uno de verdad pierde un poco en calor.'],
    ['onda', 3, '¿Cómo llega la luz del Sol si entre el Sol y la Tierra casi no hay materia?', 'Sus campos se crean uno al otro',
      [['La lleva el aire del espacio', 'En el espacio casi no hay aire.'],
        ['Rebota en los planetas', 'Viaja directo por el vacío.'],
        ['No llega: lo que vemos es calor', 'La luz sí llega, en unos 8 minutos.']],
      'Un campo eléctrico que cambia crea uno magnético y al revés: la onda avanza sola, sin medio, a 3 × ' + pot(8) + NB + 'm/s.'],
    ['flujo', 3, 'Una espira de frente al campo gira hasta que su perpendicular forma 60° con el campo. ¿Qué parte del flujo le queda?', 'La mitad',
      [['Nada', 'Eso es de canto, a 90°.'],
        ['Todo', 'Al girar pasa menos.'],
        ['La tercera parte', 'cos 60° = 1/2.']],
      'Φ = BA cos 60° y cos 60° = 1/2: le queda la mitad.'],
    ['campos', 3, 'En una antena, los electrones van y vienen muy rápido. ¿Qué sale de ella?', 'Una onda electromagnética',
      [['Una onda de sonido', 'El sonido es aire que vibra; de la antena salen campos.'],
        ['Electrones que vuelan', 'Los electrones se quedan en la antena.'],
        ['Nada, si no hay otra antena', 'La onda sale aunque nadie la reciba.']],
      'Las cargas que van y vienen hacen campos que cambian; se crean uno al otro y viajan: así funciona la radio.']
  ];
  function ideaQ(it) {
    return {
      en: it[2], ok: it[3], falsas: it[4].map(function (x) { return falsa(true, x[0], x[1]); }), pasos: [it[5]],
      datos: { tipo: 'idea', tema: it[0], nivel: it[1] }, dados: {}, pide: {}, ask: 'Elige la correcta'
    };
  }
  // La práctica sin fin no evita repetir: cada nivel recuerda lo que ya salió y no lo repite hasta acabar la lista.
  var YA_SALIERON = { 1: [], 2: [], 3: [] };
  function genIdeas(nivel) {
    nivel = nivelValido(nivel);
    var lista = IDEAS.filter(function (it) { return it[1] === nivel && (nivel !== 2 || cabeEnReto(ideaQ(it))); });
    var vistas = YA_SALIERON[nivel];
    var nuevas = lista.filter(function (it) { return vistas.indexOf(it[2]) < 0; });
    if (!nuevas.length) {
      var ultima = vistas[vistas.length - 1];
      vistas.length = 0;
      nuevas = lista.filter(function (it) { return it[2] !== ultima; });
    }
    var it = azar(nuevas);
    vistas.push(it[2]);
    return intenta([function () { return ideaQ(it); }], 'Ideas', nivel);
  }

  M.GENERADORES['ie-flujo'] = genFlujo;
  M.GENERADORES['ie-faraday'] = genFaraday;
  M.GENERADORES['ie-transformador'] = genTransformador;
  M.GENERADORES['ie-ideas'] = genIdeas;

  // Para las pruebas y la tarea: los formatos y el filtro de lo ya resuelto.
  M.induccionElectromagnetica = {
    fmt: fmt, sci: sci, num: num, numD: numD, repite: repite, huella: huella, cantidades: cantidades,
    claveTexto: claveTexto, IDEAS: IDEAS, YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA
  };
})();
