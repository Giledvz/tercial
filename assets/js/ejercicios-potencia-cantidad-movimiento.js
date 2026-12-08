/*
 * ejercicios-potencia-cantidad-movimiento.js — Física, semana 22: «Potencia y cantidad de movimiento».
 * Generadores para la práctica sin fin y el reto relámpago.
 *
 * Se carga después de ejercicios-motor.js y ejercicios-fisica.js: usa los ayudantes de M.fisica (armar,
 * azar…). Sale del temario de la UNAM, tema 3 (3.2, 3.6, 3.7 y 3.8), con las letras de la hoja de Gil
 * (Física 8): P = T/t, P = Fv, 1 hp = 746 W y C = mv. Aquí P es la potencia; el peso es una fuerza, F = mg,
 * con g = 10 m/s². Tres generadores con cuentas, con tres niveles cada uno, y uno de concepto:
 *
 *   pcm-potencia  la potencia, en W y en hp.
 *                 1 · P = T/t y sus despejes (T = Pt, t = T/P); hp → W (por 746); W → hp (entre 746)
 *                 2 · el tiempo en minutos (con un paréntesis); P = Fv y sus despejes; subir algo con
 *                     rapidez constante (F = mg, P = mgv); subirlo a una altura en un tiempo (P = mgh/t)
 *                 3 · un motor en hp: el trabajo o el tiempo; cuántos hp, con «≈», al subir una carga;
 *                     P = Fv con la rapidez en km/h (con dos paréntesis); a qué rapidez o cuánta masa sube un
 *                     motor; bultos; cuánto tarda un elevador
 *   pcm-cantidad  la cantidad de movimiento, C = mv, y el impulso, I = Ft = C_f − C_i.
 *                 1 · C = mv y sus despejes (m = C/v, v = C/m)
 *                 2 · la rapidez en km/h (con dos paréntesis); la masa en g; el peso en N; el signo (a la
 *                     izquierda, negativa) y la suma de dos con sentidos contrarios; el impulso, I = Ft
 *                 3 · la rapidez que da un impulso desde el reposo; la fuerza que frena; el cambio al rebotar
 *                     (con su signo); qué rapidez iguala la cantidad de movimiento de otro; la energía
 *                     cinética de algo con su cantidad de movimiento
 *   pcm-choques   la conservación en una recta: antes = después.
 *                 1 · quedan pegados, con uno quieto; el retroceso desde el reposo (patinadores, lanchas,
 *                     astronautas, carritos con resorte)
 *                 2 · quedan pegados, con los dos en movimiento (mismo sentido o de frente); uno sale con una
 *                     velocidad dada y se busca la del otro; la energía cinética que se pierde al quedar
 *                     pegados
 *                 3 · la energía que se pierde en un choque de frente; el retroceso de un rifle o un cañón (la
 *                     bala en g); el choque elástico con masas iguales; elástico, inelástico o totalmente
 *                     inelástico, con números
 *   pcm-ideas     concepto: qué mide la potencia, el watt y el hp, la palabra «potencia», qué es C, su signo,
 *                 el impulso, las bolsas de aire, qué se conserva, los tipos de choque, el retroceso y a dónde
 *                 va la energía. Tiene pocas versiones por naturaleza y no cuenta para el mínimo de 200
 *                 enunciados. Se registra entero (pcm-ideas) y por tema (pcm-ideas-potencia,
 *                 pcm-ideas-cantidad y pcm-ideas-choques), para que cada modo tenga las suyas.
 *
 * Números para hacer de cabeza (Gil enseña sin calculadora): masas, rapideces y tiempos que dan resultados
 * enteros o con uno o dos decimales, y a lo más cuatro cifras significativas; con hp, por 746 o entre 746
 * exacto, o con «≈». Los km/h se pasan a m/s con dos paréntesis (uno para la distancia y otro para el tiempo),
 * nunca con 3.6; los minutos, con un paréntesis. Cada opción falsa es un error real, con su explicación. En los
 * choques, la cantidad de movimiento total de antes es la de después y la energía cinética nunca sube; un
 * carrito que choca por detrás no queda más rápido que el de adelante. Lo que la lección ya resuelve no sale
 * aquí: ver YA_RESUELTOS. M.potenciaCantidad queda expuesto para las pruebas y para la tarea.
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
  function redondea(x, d) { var k = Math.pow(10, d); return Math.round(x * k) / k; }
  // Punto decimal, coma en los miles (14,920) y signo menos tipográfico.
  function fmt(x) {
    var r = r6(x); if (r === 0) r = 0;
    var p = String(Math.abs(r)).split('.');
    if (p[0].length >= 4) p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (r < 0 ? MENOS : '') + p.join('.');
  }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function b(s) { return '<b>' + s + '</b>'; }
  function con(x, u) { return fmt(x) + NB + u; }
  function aprox(x, u) { return '≈' + NB + con(x, u); }
  function por(a, c) { return fmt(a) + ' × ' + fmt(c); }
  // Entre paréntesis si es negativo: 1 × (−4).
  function pv(x) { return x < 0 ? '(' + fmt(x) + ')' : fmt(x); }
  function entero(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  // Exacto con dos decimales o menos.
  function exacto(x) { return isFinite(x) && Math.abs(r6(x) * 100 - Math.round(r6(x) * 100)) < 1e-6; }
  // Cifras significativas: 14,920 → 4; 0.06 → 1; 1.5 → 2.
  function cifras(x) {
    return Math.abs(Math.round(x * 100) / 100).toFixed(2).replace('.', '').replace(/^0+/, '').replace(/0+$/, '').length;
  }
  // Un número para hacer de cabeza (o un error que engañe): exacto, positivo, de a lo más cuatro cifras
  // significativas y creíble (un error que da cientos de millones no engaña a nadie).
  function limpio(x, tope) { return exacto(x) && x > 0 && cifras(x) <= 4 && x <= (tope || 1000000); }
  function falsa(cond, h, err) { return cond ? { h: h, err: err } : null; }
  // Un error de ceros: por 10 o entre 10, como salga limpio.
  function ceros(x, u, err) {
    var k = azar([10, 0.1]), y = r6(x * k);
    if (!limpio(y, 1e7)) { y = r6(x / k); if (!limpio(y, 1e7)) return null; }
    return { h: con(y, u), err: err };
  }
  function dentroDe(lista, rango) { return lista.filter(function (x) { return x >= rango[0] && x <= rango[1]; }); }
  function plantilla(t, v) { return t.replace(/\{(\w+)\}/g, function (_, k) { return v[k]; }); }

  // Las unidades. kg·m/s y N·s, hp y min llevan su espacio que no se parte (F.juntar no los conoce).
  var KMS = 'kg·m/s', NS = 'N·s', EC = 'E<sub>c</sub>', CI = 'C<sub>i</sub>', CF = 'C<sub>f</sub>';

  // Los g pasan a kg y los km/h a m/s con paréntesis, como en Conversiones: uno para los g, dos para los km/h
  // (uno para la distancia y otro para el tiempo), y uno para los minutos. Nunca «÷ 3.6».
  function par(html) { return '<span class="conv-pot"><span class="conv-par">(</span>' + html + '<span class="conv-par">)</span></span>'; }
  function tacha(u) { return '<span class="conv-u conv-u--tachada">' + u + '</span>'; }
  var KG_DE_G = par(fr('1' + NB + 'kg', '1,000' + NB + tacha('g')));
  var M_DE_KM = par(fr('1,000' + NB + 'm', '1' + NB + tacha('km')));
  var S_DE_H = par(fr('1' + NB + tacha('h'), '3,600' + NB + 's'));
  var S_DE_MIN = par(fr('60' + NB + 's', '1' + NB + tacha('min')));
  function pasaG(g) { return fmt(g) + NB + tacha('g') + NB + KG_DE_G + ' = ' + con(g / 1000, 'kg'); }
  function pasaKmh(k) { return fmt(k) + NB + fr(tacha('km'), tacha('h')) + NB + M_DE_KM + S_DE_H + ' = ' + con(k * 5 / 18, 'm/s'); }
  function pasaMin(k) { return fmt(k) + NB + tacha('min') + NB + S_DE_MIN + ' = ' + con(60 * k, 's'); }

  // Una velocidad con su sentido: «2 m/s a la izquierda».
  function sentido(v) { return con(Math.abs(v), 'm/s') + (v > 0 ? ' a la derecha' : ' a la izquierda'); }

  /* ---------- Lo que ya está resuelto en la lección no sale aquí ----------
     Huella de un ejercicio: sus cantidades, cada una con su papel, ya en kg, m, s, m/s, N, J, W y kg·m/s,
     ordenadas y unidas con «|». Los papeles:
       un cuerpo     m (masa, kg; los g y el peso en N ya pasados a kg), v (rapidez, m/s; los km/h ya pasados
                     a m/s; con signo si va a la izquierda), h (altura, m), t (tiempo, s; los minutos ya
                     pasados a s), F (fuerza o peso, N), T (trabajo, J), P (potencia, W), hp (potencia, hp),
                     C (cantidad de movimiento, kg·m/s), I (impulso, N·s), E (energía cinética, J) y, al rebotar,
                     vr (la rapidez de regreso) y dC (el tamaño del cambio de C);
       un choque     m1 y m2 (las masas), u1 y u2 (las velocidades de antes, con signo: a la derecha +),
                     v1 y v2 (las de después), v (la de los dos juntos, si quedan pegados), C (la total), E0 y E1
                     (la energía cinética total antes y después) y Q (la que se volvió calor y sonido).
     Al subir algo, el ejercicio pone su masa (m), no su peso: el peso sale de la masa y se contaría dos veces.
     En el retroceso, 1 es el que se da y 2 el que se busca. Los números van como en JavaScript («0.5»,
     «-3»), sin unidades ni comas. Una entrada junta todo lo que se dice de un mismo problema, con sus
     respuestas; puede traer de más, nunca de menos. Un ejercicio la repite si todas sus cantidades (datos y
     respuesta) están en ella, o si dos de sus datos están en ella aunque pregunte otra cosa: 500 N y 2 m/s es
     la grúa de la escena, aunque se pida otra cosa. Un dato que vale 0 (un carrito quieto, la suma de antes
     en un retroceso) no cuenta como dato. Una pregunta sin cantidades se compara por su texto:
     «texto:<enunciado en minúsculas, sin etiquetas>». */
  var YA_RESUELTOS = [
    // La escena: dos grúas suben 50 kg a 6 m, en 3 s y en 6 s (F = 500 N; T = 3,000 J; 1,000 W y 500 W).
    'F:500|P:1000|T:3000|h:6|m:50|t:3|v:2',
    'F:500|P:500|T:3000|h:6|m:50|t:6|v:1',
    // La escena: un carrito de 2 kg a 3 m/s y otro de 1 kg quieto quedan pegados (C = 6; 2 m/s; 9 J → 6 J).
    'C:6|E0:9|E1:6|Q:3|m1:2|m2:1|u1:3|u2:0|v:2',
    'C:6|E:9|m:2|v:3', 'C:6|E:6|m:3|v:2',
    // La escena: elástico, dos de 2 kg; el que llega a 3 m/s se detiene y el otro sale a 3 m/s.
    'C:6|E0:9|E1:9|m1:2|m2:2|u1:3|u2:0|v1:0|v2:3',
    // La potencia: 9,000 J en 3 min; 1,492 W son 2 hp; el auto con 1,500 N a 20 m/s; la grúa que sube 400 kg
    // a 0.5 m/s.
    'P:50|T:9000|t:180', 'P:1492|hp:2', 'F:1500|P:30000|v:20', 'F:4000|P:2000|m:400|v:0.5',
    // Cuidado: 3 hp; 80 kg a 2 m/s; los dos carritos con sentidos contrarios; los pegados de 4 kg y 1 kg;
    // 20 N durante 3 s.
    'P:2238|hp:3', 'F:800|P:1600|m:80|v:2',
    'C:2|m1:3|m2:1|u1:2|u2:-4', 'C:2|m:3|m:1|v:2|v:-4',
    'C:20|m1:4|m2:1|u1:5|u2:0|v:4', 'F:20|I:60|t:3',
    // La cantidad de movimiento: la bala de 10 g a 400 m/s, el carrito del súper de 20 kg a 0.2 m/s y la pelota de 0.5 kg
    // a 8 m/s hacia la izquierda.
    'C:4|m:0.01|v:400', 'C:4|m:20|v:0.2', 'C:-4|m:0.5|v:-8',
    // El impulso: 60 kg a 10 m/s que se detienen en 0.01 s y en 0.1 s.
    'C:600|F:60000|dC:600|m:60|t:0.01|v:10', 'C:600|F:6000|dC:600|m:60|t:0.1|v:10',
    // El retroceso: los patinadores (60 kg sale a 2 m/s; 40 kg, a 3 m/s del otro lado) y el rifle de 4 kg con
    // la bala de 10 g a 400 m/s.
    'C:0|m1:60|m2:40|v1:2|v2:-3', 'C:0|m1:40|m2:60|v1:3|v2:-2',
    'C:0|m1:0.01|m2:4|v1:400|v2:-1|v2:1', 'C:0|m1:4|m2:0.01|v1:-1|v1:1|v2:400',
    // El choque de las reglas: 2 kg a 6 m/s con 1 kg quieto (C = 12; 4 m/s; 36 J → 24 J; 12 J).
    'C:12|E0:36|E1:24|Q:12|m1:2|m2:1|u1:6|u2:0|v:4',
    'C:12|E:36|m:2|v:6', 'C:12|E:24|m:3|v:4',
    // Ejemplo 1: una bomba sube 300 kg de agua a 12 m en 2 min (36,000 J; 300 W; ≈ 0.4 hp; comprueba con
    // v = 0.1 m/s).
    'F:3000|P:300|T:36000|h:12|hp:0.4|m:300|t:120|v:0.1',
    // Ejemplo 2: un vagón de 6,000 kg a 4 m/s se engancha con uno de 2,000 kg quieto (3 m/s; 48,000 J →
    // 36,000 J; 12,000 J).
    'C:24000|E0:48000|E1:36000|Q:12000|m1:6000|m2:2000|u1:4|u2:0|v:3',
    'C:24000|E:48000|m:6000|v:4', 'C:24000|E:36000|m:8000|v:3'
  ];
  // Física 8, la hoja de Gil: los problemas de potencia y de cantidad de movimiento, con sus números.
  var DE_LA_HOJA = [
    'P:6.666667|T:400|t:60',                               // 400 J en 1 min
    'P:11190|T:40000|hp:15|t:3.57462',                    // un motor de 15 hp hace 40 kJ
    'F:15000|P:75000|T:150000|h:10|m:1500|t:2',            // 30 bultos de 50 kg a 10 m en 2 s
    'F:10000|P:45000|T:400000|h:40|m:1000|t:8.888889',     // un elevador de 45,000 W sube 1,000 kg a 40 m
    'F:30000|P:37500|T:150000|h:5|m:3000|t:4',             // 60 bultos de 50 kg a 5 m en 4 s
    'C:50|m:10|v:5',                                       // 10 kg a 5 m/s
    'C:66.666667|m:8|v:8.333333',                          // 8 kg a 30 km/h
    'C:76|F:33.043478|m:3.304348|v:23'                     // a 23 m/s con C = 76: su masa y su peso
  ];
  // La tarea del cuaderno (examenes-pdf/tarea-potencia-cantidad-movimiento.html): sus 138 huellas.
  var EN_LA_TAREA = [
    'C:-0.9|C:1.2|F:70|I:-2.1|dC:2.1|m:0.06|t:0.03|v:20|vr:15',
    'C:-0.9|m:0.12|v:-7.5',
    'C:-1.5|C:0|C:1.5|m1:15|m2:0.06|v1:-0.1|v1:0.1|v2:25',
    'C:-1.8|m1:0.8|m2:1.2|u1:1.5|u2:-2.5|v:-0.9',
    'C:-1170|m:65|v:-18',
    'C:-23400|m:2600|v:-9',
    'C:-2700|C:0|C:2700|m1:6|m2:1500|v1:450|v2:-1.8|v2:1.8',
    'C:-2800|m:200|v:-14',
    'C:-3.85|m:0.35|v:-11',
    'C:-4.5|C:0|C:4.5|m1:0.6|m2:50|v1:7.5|v2:-0.09|v2:0.09',
    'C:-4.8|C:3.3|dC:8.1|m:0.6|v:8|vr:5.5',
    'C:-40|C:0|C:40|m1:10|m2:200|v1:4|v2:-0.2|v2:0.2',
    'C:-45|C:0|C:45|m1:25|m2:75|v1:1.8|v2:-0.6|v2:0.6',
    'C:-48|C:0|C:48|m1:80|m2:30|v1:0.6|v2:-1.6',
    'C:-52|m:13|v:-4',
    'C:-57.6|m:72|v:-0.8',
    'C:-63|m:9|v:-7',
    'C:-72|C:0|C:72|m1:48|m2:72|v1:-1.5|v2:1',
    'C:0.3|m:0.02|v:15',
    'C:0|E0:225000|Q:225000|m1:1200|m2:1800|u1:15|u2:-10|v:0',
    'C:1.2|m:0.75|v:1.6',
    'C:1.4|m:0.08|v:17.5',
    'C:1.7|m1:1.4|m2:0.6|u1:2.5|u2:-3|v:0.85',
    'C:1.8|m1:0.9|m2:0.6|u1:2|u2:0|v:1.2',
    'C:10.5|C:7|m1:3.5|m2:0.7|u1:2.5|u2:-2.5',
    'C:12600|m1:900|m2:1200|u1:14|u2:0|v:6',
    'C:1260|m:280|v:4.5',
    'C:12|F:1200|I:12|m:0.4|t:0.01|v:30',
    'C:150|m1:95|m2:105|u1:6|u2:-4|v:0.75',
    'C:170|F:680|m:68|v:2.5',
    'C:18750|m:1250|v:15',
    'C:1|E0:2.5|E1:0.5|Q:2|m1:0.2|m2:0.8|u1:5|u2:0|v:1',
    'C:2.1|m1:0.45|m2:0.15|u1:4|u2:2|v:3.5',
    'C:2.7|m:0.06|v:45',
    'C:2.8|m:0.08|v:35',
    'C:20000|F:5000|I:-20000|dC:20000|m:1250|t:4|v:16',
    'C:22000|m1:12000|m2:8000|u1:1.5|u2:0.5|v:1.1',
    'C:220|F:11000|F:550|dC:220|m:55|t:0.02|t:0.4|v:4',
    'C:270|m:18|v:15',
    'C:2|E0:2.5|E1:0.9|Q:1.6|m1:0.8|m2:1.6|u1:2.5|u2:0|v1:0.5|v2:1',
    'C:30000|m1:1000|m2:1500|u1:18|u2:8|v:12',
    'C:30800|m:1400|v:22',
    'C:30|E0:22.5|E1:22.5|m1:20|m2:20|u1:1.5|u2:0|v1:0|v2:1.5',
    'C:320|m:64|v:5',
    'C:3600|m:360|v:10',
    'C:3|m1:1.2|m2:0.8|u1:2.5|u2:0|v:1.5',
    'C:4.2|E0:6.3|E1:5.25|Q:1.05|m1:1.4|m2:0.4|u1:3|u2:0|v1:2|v2:3.5',
    'C:4.8|E0:9.6|E1:7.2|Q:2.4|m1:1.2|m2:0.4|u1:4|u2:0|v:3',
    'C:42|m:35|v:1.2',
    'C:450000|m:18000|v:25',
    'C:48|F:40|I:48|m:6|t:1.2|v:8',
    'C:5.2|C:5200|m:0.26|v:20',
    'C:5.4|E0:3.24|E1:2.7|Q:0.54|m1:4.5|m2:0.9|u1:1.2|u2:0|v:1',
    'C:5.4|m1:1.8|m2:0.9|u1:3|u2:0|v:2|v:3',
    'C:5.7|F:1.5|m:0.15|v:38',
    'C:5500|m1:1350|m2:1150|u1:16|u2:-14|v:2.2',
    'C:6.3|m1:3.5|m2:1|u1:1.8|u2:0|v:1.4',
    'C:6.3|m:0.45|v:14',
    'C:6.6|m:0.6|v:11',
    'C:700|F:1000|dC:700|m:50|t:0.7|v:14',
    'C:7200|m:480|v:15',
    'C:84|m:14|v:6',
    'C:9.6|m1:2.4|m2:1.6|u1:3|u2:1.5|v:2.4',
    'C:9.6|m:0.32|v:30',
    'C:9000|F:12000|m:1200|v:7.5',
    'C:96|m:6|v:16',
    'F:12000|F:8000|P:2700|P:4500|T:108000|h:13.5|h:9|m:1200|m:800|t:24|t:40',
    'F:1200|P:9600|v:8',
    'F:120|P:900|v:7.5',
    'F:16000|P:2600|T:104000|h:6.5|m:1600|t:40',
    'F:1800|P:39600|v:22',
    'F:18|I:63|t:3.5',
    'F:220|P:6600|v:30',
    'F:225|P:1350|v:6',
    'F:2600|P:130|P:1300|m:260|v:0.5',
    'F:3200|P:1920|hp:2.6|m:320|v:0.6',
    'F:3500|P:5250|T:63000|h:18|m:350|t:12',
    'F:350|P:5600|v:16',
    'F:35|P:175|v:5',
    'F:35|P:315|v:9',
    'F:40|I:120|I:80|t:2',
    'F:40|P:600|v:15',
    'F:4200|P:6300|P:7000|m:420|v:1.5',
    'F:4500|P:1800|m:450|v:0.4',
    'F:450|P:360|m:45|v:0.8',
    'F:450|P:6300|v:14',
    'F:5000|P:1500|P:3600|T:90000|h:18|m:500|t:25|t:60',
    'F:7000|P:8400|m:700|v:1.2',
    'F:700|P:14000|v:20',
    'F:700|P:2100|v:3',
    'F:70|P:840|v:12',
    'F:7200|P:384|T:57600|h:8|hp:0.5|m:720|t:150',
    'F:720|P:18000|hp:24.1|v:25',
    'F:720|P:450|T:10800|h:15|m:72|t:24',
    'F:800|P:20000|v:25',
    'F:8400|P:12600|T:252000|h:30|m:840|t:20',
    'F:90|P:900|v:10',
    'P:0.05|P:26110|hp:35',
    'P:1200|T:180000|t:150',
    'P:130|T:1170|t:9',
    'P:130|T:2860|t:22',
    'P:140|T:252|t:1.8',
    'P:150|P:9000|T:54000|t:360|t:6',
    'P:175|T:4900|t:28',
    'P:186.5|T:89520|hp:0.25|t:480',
    'P:1865|hp:2.5',
    'P:210|T:3780|t:18',
    'P:220|T:1980|t:9',
    'P:22380|hp:30',
    'P:2611|T:26110|hp:3.5|t:10',
    'P:2800|T:7000|t:2.5',
    'P:280|T:3640|t:13',
    'P:2984|T:44760|hp:4|t:15',
    'P:300|T:27000|t:90',
    'P:330|T:11550|t:35',
    'P:350|T:126000|t:360',
    'P:4200|T:37800|t:9',
    'P:420|T:2940|t:7',
    'P:5000|T:80000|t:16',
    'P:5222|hp:7',
    'P:55000|hp:73.7',
    'P:550|T:1925|t:3.5',
    'P:559.5|hp:0.75',
    'P:560|T:20160|t:36',
    'P:6714|hp:9',
    'P:7000|T:98000|t:14',
    'P:700|T:168000|t:240',
    'P:850|T:59500|t:70',
    'P:85|T:935|t:11',
    'P:89520|T:447600|hp:120|t:5',
    'P:900|hp:1.2',
    'P:95|T:6650|t:70',
    't:480|t:720',
    'texto:al atrapar un huevo crudo que te avientan, ¿por qué conviene recibirlo moviendo las manos hacia atrás?',
    'texto:dos bolas de plastilina iguales chocan de frente con la misma rapidez y quedan pegadas y quietas. ¿qué pasó con la cantidad de movimiento? ¿y con la energía cinética?',
    'texto:dos pelotas iguales llegan a una pared con la misma velocidad: una rebota y la otra se queda pegada. ¿cuál recibe más impulso?',
    'texto:¿por qué un choque en el que los autos se abollan no puede ser elástico?',
    'u1:3|v:1.5|v:3'
  ];

  function plano(html) {
    return String(html || '').replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<\/?sub>/g, '').replace(/<[^>]+>/g, ' ')
      .replace(/[\u00a0\u202f]/g, ' ').replace(/−/g, '-').replace(/\s+/g, ' ');
  }
  function claveTexto(html) { return 'texto:' + plano(html).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function valor(v) { return typeof v === 'number' ? String(r6(v)) : String(v); }
  // Las cantidades de un ejercicio, desde sus papeles: { m: 2, v: 3 } → ['m:2', 'v:3'].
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
  function limpia(lista) { return lista.filter(function (f) { return f && f.h !== undefined && f.h !== null; }); }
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
  function arma(q, tema) {
    return F.armar(q.en, q.ok, limpia(q.falsas), {
      ask: q.ask || 'Resuelve', tema: tema, pasos: q.pasos || [], texto: true,
      datos: Object.assign({}, q.datos, { dados: q.dados, pide: q.pide })
    });
  }
  function intenta(fns, tema, nivel) {
    var p = null, respaldo = null, q;
    for (var i = 0; i < 2000; i++) {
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
     pcm-potencia · P = T/t, P = Fv, 1 hp = 746 W
     ================================================================== */
  // Quién hace el trabajo y qué potencias son creíbles para él (W).
  var QUIEN = [
    { dice: 'Un motor eléctrico', P: [20, 5000] },
    { dice: 'Una grúa', P: [1000, 20000] },
    { dice: 'Una persona que sube cajas por la escalera', P: [40, 300] },
    { dice: 'Un ciclista', P: [100, 400] },
    { dice: 'Una bomba de agua', P: [200, 2000] },
    { dice: 'Un montacargas', P: [1000, 10000] }
  ];
  var POTENCIAS = [20, 25, 30, 40, 45, 50, 60, 75, 80, 90, 100, 120, 125, 150, 160, 180, 200, 240, 250, 300, 350, 400,
    450, 500, 600, 750, 800, 900, 1000, 1200, 1500, 1800, 2000, 2400, 2500, 3000, 4000, 4500, 5000, 6000, 7500, 8000,
    10000, 12000, 15000, 20000];
  var TIEMPOS = [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60];
  function quien() { var w = azar(QUIEN); return { w: w, P: azar(dentroDe(POTENCIAS, w.P)) }; }
  var EN_W = 'La potencia se mide en watts: 1 W es 1 J cada segundo. El joule es del trabajo.';
  var EN_J = 'El trabajo se mide en joules; el watt es de la potencia.';
  var EN_S = 'Sale en segundos: joules entre watts da segundos.';
  function fPT(T, t, P) { return 'P = ' + fr('T', 't') + ' = ' + fr(fmt(T), fmt(t)) + ' = ' + b(con(P, 'W')) + '.'; }

  // 1 · P = T/t.
  function pPT() {
    var x = quien(), P = x.P, t = azar(TIEMPOS), T = P * t;
    if (!limpio(T, 500000)) return null;
    var en = azar([x.w.dice + ' hace un trabajo de ' + con(T, 'J') + ' en ' + con(t, 's') + '. ¿Cuál es su potencia?',
      x.w.dice + ' hace ' + con(T, 'J') + ' de trabajo en ' + con(t, 's') + '. ¿Qué potencia desarrolla?']);
    return {
      en: en, ok: con(P, 'W'), falsas: [
        falsa(limpio(T * t, 1e7), con(T * t, 'W'), 'Multiplicaste: la potencia es el trabajo entre el tiempo, P = T/t.'),
        falsa(limpio(t / T), con(t / T, 'W'), 'Volteaste la fracción: arriba va el trabajo y abajo el tiempo.'),
        falsa(true, con(P, 'J'), EN_W),
        falsa(true, con(T, 'W'), 'Ése es el trabajo: falta dividirlo entre el tiempo.'),
        ceros(P, 'W', 'Revisa los ceros: ' + fmt(T) + ' ÷ ' + fmt(t) + ' = ' + fmt(P) + '.')
      ],
      pasos: ['Datos: T = ' + con(T, 'J') + ' y t = ' + con(t, 's') + '.', fPT(T, t, P)],
      datos: { tipo: 'P=T/t', T: T, t: t, resp: P }, dados: { T: T, t: t }, pide: { P: P }
    };
  }
  // 1 · T = Pt.
  function pTrabajo() {
    var x = quien(), P = x.P, t = azar(TIEMPOS), T = P * t;
    if (!limpio(T, 500000)) return null;
    var en = azar([x.w.dice + ' desarrolla una potencia de ' + con(P, 'W') + ' durante ' + con(t, 's') + '. ¿Cuánto trabajo hace?',
      x.w.dice + ' trabaja ' + con(t, 's') + ' con una potencia de ' + con(P, 'W') + '. ¿Qué trabajo hace?']);
    return {
      en: en, ok: con(T, 'J'), falsas: [
        falsa(limpio(P / t), con(P / t, 'J'), 'Dividiste: de P = T/t sale T = Pt, la potencia por el tiempo.'),
        falsa(true, con(P, 'J'), 'Ésa es la potencia: falta multiplicarla por el tiempo, T = Pt.'),
        falsa(true, con(T, 'W'), EN_J),
        ceros(T, 'J', 'Revisa los ceros: ' + por(P, t) + ' = ' + fmt(T) + '.')
      ],
      pasos: ['De P = ' + fr('T', 't') + ' sale T = Pt.', 'T = ' + por(P, t) + ' = ' + b(con(T, 'J')) + '.'],
      datos: { tipo: 'T=Pt', P: P, t: t, resp: T }, dados: { P: P, t: t }, pide: { T: T }
    };
  }
  // 1 · t = T/P.
  function pTiempo() {
    var x = quien(), P = x.P, t = azar(TIEMPOS), T = P * t;
    if (!limpio(T, 500000)) return null;
    var en = azar([x.w.dice + ' tiene una potencia de ' + con(P, 'W') + '. ¿Cuánto tarda en hacer un trabajo de ' + con(T, 'J') + '?',
      x.w.dice + ' de ' + con(P, 'W') + ' hace un trabajo de ' + con(T, 'J') + '. ¿Cuánto tiempo tarda?']);
    return {
      en: en, ok: con(t, 's'), falsas: [
        falsa(limpio(P / T), con(P / T, 's'), 'Volteaste la fracción: de P = T/t sale t = T/P, el trabajo entre la potencia.'),
        falsa(limpio(T * P, 1e7), con(T * P, 's'), 'Multiplicaste: el tiempo es el trabajo entre la potencia, t = T/P.'),
        falsa(true, con(t, 'min'), EN_S),
        ceros(t, 's', 'Revisa los ceros: ' + fmt(T) + ' ÷ ' + fmt(P) + ' = ' + fmt(t) + '.')
      ],
      pasos: ['De P = ' + fr('T', 't') + ' sale t = ' + fr('T', 'P') + '.', 't = ' + fr(fmt(T), fmt(P)) + ' = ' + b(con(t, 's')) + '.'],
      datos: { tipo: 't=T/P', T: T, P: P, resp: t }, dados: { T: T, P: P }, pide: { t: t }
    };
  }
  // Lo que trae un motor en hp, con los hp creíbles para cada uno.
  var CON_HP = [
    { dice: 'Un motor eléctrico es de {n}.', hp: [0.5, 1, 1.5, 2, 3, 4, 5, 10] },
    { dice: 'Una bomba de agua tiene un motor de {n}.', hp: [0.5, 1, 1.5, 2, 3] },
    { dice: 'Una podadora tiene un motor de {n}.', hp: [3, 4, 5, 6] },
    { dice: 'Una lancha tiene un motor de {n}.', hp: [15, 20, 25, 40, 50, 60, 75, 100] },
    { dice: 'Una motocicleta tiene un motor de {n}.', hp: [5, 8, 10, 12, 15, 20] },
    { dice: 'Un tractor tiene un motor de {n}.', hp: [40, 50, 60, 75, 80, 100] },
    { dice: 'Un auto compacto tiene un motor de {n}.', hp: [70, 75, 80, 90, 100] }
  ];
  function conHp(lista) {
    var o = azar(CON_HP), n = azar(lista ? o.hp.filter(function (h) { return lista.indexOf(h) >= 0; }) : o.hp);
    if (n === undefined) return null;
    return { o: o, n: n, dice: plantilla(o.dice, { n: con(n, 'hp') }) };
  }
  // 1 · hp → W.
  function pHpW() {
    var x = conHp(); if (!x) return null;
    var n = x.n, P = 746 * n;
    var en = azar([x.dice + ' ¿Cuál es su potencia en watts?', x.dice + ' ¿Cuántos watts son?']);
    return {
      en: en, ok: con(P, 'W'), falsas: [
        falsa(true, aprox(redondea(n / 746, n / 746 < 0.01 ? 4 : 3), 'W'), 'Dividiste: de hp a W se multiplica por 746.'),
        falsa(true, con(1000 * n, 'W'), '1 hp no son 1,000 W: ése es el kilowatt. 1 hp = 746 W.'),
        falsa(n !== 1, con(746, 'W'), 'Ése es 1 hp; tiene ' + fmt(n) + ': ' + por(n, 746) + '.'),
        falsa(limpio(P / 1000), con(P / 1000, 'W'), 'Dividiste entre 1,000: eso serían kilowatts, y la respuesta va en W.')
      ],
      pasos: ['1 hp = 746 W: de hp a W, por 746.', 'P = ' + por(n, 746) + ' = ' + b(con(P, 'W')) + '.'],
      datos: { tipo: 'hp->W', hp: n, resp: P }, dados: { hp: n }, pide: { P: P }
    };
  }
  // 1 · W → hp.
  function pWHp() {
    var x = conHp(); if (!x) return null;
    var n = x.n, P = 746 * n;
    var dice = x.dice.replace(con(n, 'hp'), con(P, 'W'));
    var en = azar([dice + ' ¿Cuántos caballos de fuerza (hp) son?', dice + ' ¿Cuál es su potencia en hp?']);
    return {
      en: en, ok: con(n, 'hp'), falsas: [
        falsa(P * 746 <= 1e7, con(P * 746, 'hp'), 'Multiplicaste: de W a hp se divide entre 746.'),
        falsa(true, con(P / 1000, 'hp'), 'Dividiste entre 1,000: eso da kilowatts. 1 hp = 746 W.'),
        falsa(limpio(746 / P), con(746 / P, 'hp'), 'Volteaste la división: son ' + fmt(P) + ' entre 746.'),
        ceros(n, 'hp', 'Revisa la división: ' + fmt(P) + ' ÷ 746 = ' + fmt(n) + '.')
      ],
      pasos: ['1 hp = 746 W: de W a hp, entre 746.', fmt(P) + ' ÷ 746 = ' + b(con(n, 'hp')) + '.'],
      datos: { tipo: 'W->hp', P: P, resp: n }, dados: { P: P }, pide: { hp: n }
    };
  }

  // 2 · El tiempo en minutos.
  var MINUTOS = [1, 2, 3, 4, 5, 10];
  function pMinutos() {
    var x = quien(), P = x.P, k = azar(MINUTOS), t = 60 * k, T = P * t;
    if (!limpio(T, 600000)) return null;
    var dados = { t: t }, pasoT = 't = ' + pasaMin(k) + '.';
    if (azar([true, false])) {
      return {
        en: x.w.dice + ' hace un trabajo de ' + con(T, 'J') + ' en ' + con(k, 'min') + '. ¿Cuál es su potencia?',
        ok: con(P, 'W'), falsas: [
          falsa(limpio(T / k), con(T / k, 'W'), 'Faltó pasar los minutos a segundos: ' + con(k, 'min') + ' son ' + con(t, 's') + '.'),
          falsa(limpio(T / (100 * k)), con(T / (100 * k), 'W'), 'Un minuto tiene 60 s, no 100.'),
          falsa(limpio(T / (3600 * k)), con(T / (3600 * k), 'W'), 'Un minuto tiene 60 s; 3,600 son los de una hora.'),
          falsa(true, con(P, 'J'), EN_W)
        ],
        pasos: [pasoT, fPT(T, t, P)],
        datos: { tipo: 'P=T/t', T: T, t: t, min: k, resp: P }, dados: Object.assign(dados, { T: T }), pide: { P: P }
      };
    }
    return {
      en: x.w.dice + ' desarrolla ' + con(P, 'W') + ' durante ' + con(k, 'min') + '. ¿Cuánto trabajo hace?',
      ok: con(T, 'J'), falsas: [
        falsa(limpio(P * k), con(P * k, 'J'), 'Faltó pasar los minutos a segundos: ' + con(k, 'min') + ' son ' + con(t, 's') + '.'),
        falsa(limpio(P * 100 * k), con(P * 100 * k, 'J'), 'Un minuto tiene 60 s, no 100.'),
        falsa(limpio(P / t), con(P / t, 'J'), 'Dividiste: de P = T/t sale T = Pt.'),
        falsa(true, con(T, 'W'), EN_J)
      ],
      pasos: [pasoT, 'T = Pt = ' + por(P, t) + ' = ' + b(con(T, 'J')) + '.'],
      datos: { tipo: 'T=Pt', P: P, t: t, min: k, resp: T }, dados: Object.assign(dados, { P: P }), pide: { T: T }
    };
  }
  // Quién empuja o jala con rapidez constante: { dice, pregunta, F (N), v (m/s) }.
  var EMPUJES = [
    { dice: 'Un auto va por la carretera a {v}, sin acelerar, y su motor lo empuja con {F}.', pide: '¿Qué potencia desarrolla el motor?',
      sinF: 'Un auto va por la carretera a {v}, sin acelerar, y su motor desarrolla {P}. ¿Con qué fuerza lo empuja?',
      sinV: 'El motor de un auto desarrolla {P} y lo empuja con {F}, sin acelerar. ¿A qué rapidez va el auto?',
      F: [400, 500, 600, 800, 1000, 1200, 1500, 2000, 2500, 3000], v: [10, 15, 20, 25, 30] },
    { dice: 'Un caballo jala una carreta con {F} y la mueve a {v}, sin acelerar.', pide: '¿Qué potencia desarrolla el caballo?',
      sinF: 'Un caballo jala una carreta a {v}, sin acelerar, y desarrolla {P}. ¿Con qué fuerza jala?',
      sinV: 'Un caballo desarrolla {P} y jala una carreta con {F}, sin acelerar. ¿A qué rapidez la mueve?',
      F: [200, 250, 300, 400, 500, 600, 800], v: [1, 1.5, 2, 2.5, 3] },
    { dice: 'Un remolcador jala un barco con {F} y lo lleva a {v}, sin acelerar.', pide: '¿Qué potencia desarrolla el remolcador?',
      sinF: 'Un remolcador lleva un barco a {v}, sin acelerar, y desarrolla {P}. ¿Con qué fuerza lo jala?',
      sinV: 'Un remolcador desarrolla {P} y jala un barco con {F}, sin acelerar. ¿A qué rapidez lo lleva?',
      F: [10000, 15000, 20000, 25000, 30000, 40000, 50000], v: [1, 1.5, 2, 2.5, 3, 4] },
    { dice: 'Empujas un carrito con {F} y avanza a {v}, sin acelerar.', pide: '¿Qué potencia desarrollas?',
      sinF: 'Empujas un carrito a {v}, sin acelerar, con una potencia de {P}. ¿Con qué fuerza empujas?',
      sinV: 'Empujas un carrito con {F} y una potencia de {P}, sin acelerar. ¿A qué rapidez avanza?',
      F: [20, 25, 30, 40, 50, 60, 80, 100], v: [0.5, 1, 1.5, 2] },
    { dice: 'Un ciclista avanza a {v}, sin acelerar, empujando con {F}.', pide: '¿Qué potencia desarrolla?',
      sinF: 'Un ciclista avanza a {v}, sin acelerar, y desarrolla {P}. ¿Con qué fuerza empuja?',
      sinV: 'Un ciclista desarrolla {P} y empuja con {F}, sin acelerar. ¿A qué rapidez avanza?',
      F: [15, 20, 25, 30, 40, 50], v: [4, 5, 6, 8, 10] },
    { dice: 'Un tractor jala un arado con {F} a {v}, sin acelerar.', pide: '¿Qué potencia desarrolla el tractor?',
      sinF: 'Un tractor jala un arado a {v}, sin acelerar, y desarrolla {P}. ¿Con qué fuerza lo jala?',
      sinV: 'Un tractor desarrolla {P} y jala un arado con {F}, sin acelerar. ¿A qué rapidez lo jala?',
      F: [2000, 3000, 4000, 5000, 6000, 8000], v: [1, 1.5, 2, 2.5, 3] }
  ];
  function empuje() {
    var o = azar(EMPUJES), Fz = azar(o.F), v = azar(o.v), P = Fz * v, val = { F: con(Fz, 'N'), v: con(v, 'm/s'), P: con(P, 'W') };
    return { o: o, F: Fz, v: v, P: P, dice: plantilla(o.dice, val), sinF: plantilla(o.sinF, val), sinV: plantilla(o.sinV, val) };
  }
  // 2 · P = Fv.
  function pFv() {
    var x = empuje(), P = x.P;
    if (!limpio(P, 500000)) return null;
    return {
      en: x.dice + ' ' + x.o.pide,
      ok: con(P, 'W'), falsas: [
        falsa(limpio(x.F / x.v), con(x.F / x.v, 'W'), 'Dividiste: P = Fv, la fuerza por la rapidez.'),
        falsa(true, con(P, 'J'), EN_W),
        falsa(P >= 1000 && limpio(P / 1000), con(P / 1000, 'W'), 'Dividiste entre 1,000: eso serían kilowatts, y la respuesta va en W.'),
        ceros(P, 'W', 'Revisa los ceros: ' + por(x.F, x.v) + ' = ' + fmt(P) + '.')
      ],
      pasos: ['Con rapidez constante, P = Fv.', 'P = ' + por(x.F, x.v) + ' = ' + b(con(P, 'W')) + '.'],
      datos: { tipo: 'P=Fv', F: x.F, v: x.v, resp: P }, dados: { F: x.F, v: x.v }, pide: { P: P }
    };
  }
  // 2 · F = P/v o v = P/F.
  function pFvDespeje() {
    var x = empuje(), P = x.P;
    if (!limpio(P, 500000)) return null;
    if (azar([true, false])) {
      return {
        en: x.sinF, ok: con(x.F, 'N'), falsas: [
          falsa(limpio(P * x.v, 1e7), con(P * x.v, 'N'), 'Multiplicaste: de P = Fv sale F = P/v.'),
          falsa(limpio(x.v / P), con(x.v / P, 'N'), 'Volteaste la fracción: es la potencia entre la rapidez.'),
          falsa(true, con(x.F, 'W'), 'La fuerza se mide en newtons; el watt es de la potencia.'),
          ceros(x.F, 'N', 'Revisa los ceros: ' + fmt(P) + ' ÷ ' + fmt(x.v) + ' = ' + fmt(x.F) + '.')
        ],
        pasos: ['De P = Fv sale F = ' + fr('P', 'v') + '.', 'F = ' + fr(fmt(P), fmt(x.v)) + ' = ' + b(con(x.F, 'N')) + '.'],
        datos: { tipo: 'F=P/v', P: P, v: x.v, resp: x.F }, dados: { P: P, v: x.v }, pide: { F: x.F }
      };
    }
    return {
      en: x.sinV, ok: con(x.v, 'm/s'), falsas: [
        falsa(limpio(P * x.F, 1e7), con(P * x.F, 'm/s'), 'Multiplicaste: de P = Fv sale v = P/F.'),
        falsa(limpio(x.F / P), con(x.F / P, 'm/s'), 'Volteaste la fracción: es la potencia entre la fuerza.'),
        falsa(true, con(x.v, 'km/h'), 'Sale en m/s: watts entre newtons da m/s.'),
        ceros(x.v, 'm/s', 'Revisa los ceros: ' + fmt(P) + ' ÷ ' + fmt(x.F) + ' = ' + fmt(x.v) + '.')
      ],
      pasos: ['De P = Fv sale v = ' + fr('P', 'F') + '.', 'v = ' + fr(fmt(P), fmt(x.F)) + ' = ' + b(con(x.v, 'm/s')) + '.'],
      datos: { tipo: 'v=P/F', P: P, F: x.F, resp: x.v }, dados: { P: P, F: x.F }, pide: { v: x.v }
    };
  }
  // Lo que sube con rapidez constante: { dice, m (kg), v (m/s) }.
  var SUBEN = [
    { dice: 'Un elevador de {m} sube con rapidez constante de {v}.', m: [400, 500, 600, 800, 1000, 1200, 1500, 2000], v: [0.5, 1, 1.5, 2, 2.5, 3] },
    { dice: 'Una grúa sube una viga de {m} a {v}, sin acelerar.', m: [100, 150, 200, 250, 300, 500, 800, 1000], v: [0.2, 0.25, 0.4, 0.5, 1] },
    { dice: 'Un motor sube una cubeta de {m} con una cuerda a {v}, sin acelerar.', m: [5, 8, 10, 12, 15, 20, 25, 30], v: [0.5, 1, 1.5, 2] },
    { dice: 'Un montacargas sube una tarima de {m} a {v}, sin acelerar.', m: [200, 250, 300, 500, 600, 800], v: [0.1, 0.2, 0.25, 0.5] },
    { dice: 'Una persona de {m} sube una escalera; gana altura a {v}, sin acelerar.', m: [40, 45, 50, 55, 60, 65, 70, 75], v: [0.2, 0.25, 0.4, 0.5], persona: true }
  ];
  var PESO_NO_MASA = 'Usaste la masa: para subirlo, la fuerza es su peso, F = mg.';
  // 2 · Subir con rapidez constante: P = mgv.
  function pSubir() {
    var o = azar(SUBEN), m = azar(o.m), v = azar(o.v), Fz = 10 * m, P = Fz * v;
    if (!limpio(P, 100000)) return null;
    return {
      en: plantilla(o.dice, { m: con(m, 'kg'), v: con(v, 'm/s') }) + (o.persona ? ' ¿Qué potencia desarrolla?' : ' ¿Qué potencia necesita?'),
      ok: con(P, 'W'), falsas: [
        falsa(limpio(m * v), con(m * v, 'W'), PESO_NO_MASA),
        falsa(true, con(Fz, 'W'), 'Ése es su peso, ' + con(Fz, 'N') + ': falta multiplicarlo por la rapidez, P = Fv.'),
        falsa(limpio(Fz / v), con(Fz / v, 'W'), 'Dividiste entre la rapidez: P = Fv.'),
        falsa(true, con(P, 'J'), EN_W)
      ],
      pasos: ['Para subirlo sin acelerar, F = mg = ' + por(m, 10) + ' = ' + con(Fz, 'N') + '.', 'P = Fv = ' + por(Fz, v) + ' = ' + b(con(P, 'W')) + '.'],
      datos: { tipo: 'P=mgv', m: m, v: v, resp: P }, dados: { m: m, v: v }, pide: { P: P }
    };
  }
  // Lo que sube una altura en un tiempo: { dice, m, h, t }.
  var LEVANTA = [
    { dice: 'Una grúa sube {m} de material a {h} de altura en {t}.', m: [100, 150, 200, 250, 300, 400, 500, 600, 800, 1000], h: [5, 6, 8, 10, 12, 15, 20, 24, 30], t: [5, 6, 8, 10, 12, 15, 20, 30, 40, 60] },
    { dice: 'Una persona de {m} sube por la escalera {h} de altura en {t}.', m: [40, 45, 50, 55, 60, 65, 70, 75, 80], h: [3, 4, 5, 6, 8, 9, 10, 12], t: [5, 6, 8, 10, 12, 15, 16, 20, 24, 30], persona: true },
    { dice: 'Un elevador sube {m} a {h} de altura en {t}.', m: [400, 500, 600, 800, 1000, 1200, 1500, 2000], h: [10, 12, 15, 20, 24, 30, 36, 40], t: [10, 12, 15, 20, 24, 30, 40] },
    { dice: 'Una bomba sube {m} de agua a un tinaco, a {h} de altura, en {t}.', m: [50, 100, 150, 200, 250, 400, 500], h: [3, 4, 5, 6, 8, 10, 15], t: [10, 20, 25, 30, 40, 50, 60] }
  ];
  // 2 · Subir a una altura en un tiempo: P = mgh/t.
  function pAltura() {
    var o = azar(LEVANTA), m = azar(o.m), h = azar(o.h), t = azar(o.t), T = 10 * m * h, P = T / t;
    if (!limpio(P, 100000) || !limpio(T, 1e6)) return null;
    return {
      en: plantilla(o.dice, { m: con(m, 'kg'), h: con(h, 'm'), t: con(t, 's') }) + (o.persona ? ' ¿Qué potencia desarrolla?' : ' ¿Qué potencia desarrolla el motor?'),
      ok: con(P, 'W'), falsas: [
        falsa(true, con(T, 'W'), 'Ése es el trabajo, T = mgh: falta dividirlo entre el tiempo.'),
        falsa(limpio(m * h / t), con(m * h / t, 'W'), 'Falta la g: la fuerza para subirlo es el peso, F = mg.'),
        falsa(true, con(P, 'J'), EN_W),
        falsa(limpio(T * t, 1e7), con(T * t, 'W'), 'Multiplicaste por el tiempo: P = T/t.'),
        ceros(P, 'W', 'Revisa los ceros: ' + fmt(T) + ' ÷ ' + fmt(t) + ' = ' + fmt(P) + '.')
      ],
      pasos: ['T = mgh = ' + fmt(m) + ' × 10 × ' + fmt(h) + ' = ' + con(T, 'J') + '.', fPT(T, t, P)],
      datos: { tipo: 'P=mgh/t', m: m, h: h, t: t, resp: P }, dados: { m: m, h: h, t: t }, pide: { P: P }
    };
  }

  // 3 · Un motor en hp: el trabajo que hace en un tiempo.
  var T_HP = [2, 5, 10, 20, 30, 60];
  function pHpTrabajo() {
    var x = conHp(); if (!x) return null;
    var n = x.n, t = azar(T_HP), P = 746 * n, T = P * t;
    if (!limpio(T, 1e6)) return null;
    return {
      en: x.dice + ' Funciona ' + con(t, 's') + ' a toda su potencia. ¿Cuánto trabajo hace?',
      ok: con(T, 'J'), falsas: [
        falsa(limpio(n * t), con(n * t, 'J'), 'Faltó pasar los hp a watts: 1 hp = 746 W.'),
        falsa(true, con(P, 'J'), 'Ésa es la potencia, ' + con(P, 'W') + ': falta multiplicarla por el tiempo.'),
        falsa(limpio(1000 * n * t), con(1000 * n * t, 'J'), '1 hp no son 1,000 W: ése es el kilowatt. 1 hp = 746 W.'),
        falsa(true, con(T, 'W'), EN_J)
      ],
      pasos: ['P = ' + por(n, 746) + ' = ' + con(P, 'W') + '.', 'T = Pt = ' + por(P, t) + ' = ' + b(con(T, 'J')) + '.'],
      datos: { tipo: 'T=Pt', hp: n, P: P, t: t, resp: T }, dados: { hp: n, t: t }, pide: { T: T }
    };
  }
  // 3 · Un motor en hp: cuánto tarda en un trabajo.
  var T_HP2 = [2, 4, 5, 10, 20, 25, 50, 100];
  function pHpTiempo() {
    var x = conHp(); if (!x) return null;
    var n = x.n, t = azar(T_HP2), P = 746 * n, T = P * t;
    if (!limpio(T, 1e6)) return null;
    return {
      en: x.dice + ' ¿Cuánto tarda, a toda su potencia, en hacer un trabajo de ' + con(T, 'J') + '?',
      ok: con(t, 's'), falsas: [
        falsa(limpio(T / n, 1e6), con(T / n, 's'), 'Faltó pasar los hp a watts: 1 hp = 746 W.'),
        falsa(limpio(T / (1000 * n)), con(T / (1000 * n), 's'), '1 hp no son 1,000 W: ése es el kilowatt. 1 hp = 746 W.'),
        falsa(true, con(t, 'min'), EN_S),
        ceros(t, 's', 'Revisa los ceros: ' + fmt(T) + ' ÷ ' + fmt(P) + ' = ' + fmt(t) + '.')
      ],
      pasos: ['P = ' + por(n, 746) + ' = ' + con(P, 'W') + '.', 't = ' + fr('T', 'P') + ' = ' + fr(fmt(T), fmt(P)) + ' = ' + b(con(t, 's')) + '.'],
      datos: { tipo: 't=T/P', hp: n, T: T, P: P, resp: t }, dados: { hp: n, T: T }, pide: { t: t }
    };
  }
  // 3 · Cuántos hp, con «≈», al subir una carga: P = 750k W ≈ k hp.
  var M_SUB = [50, 60, 75, 100, 120, 150, 200, 250, 300, 375, 400, 500, 600, 750, 1000, 1500];
  var H_SUB = [2, 3, 4, 5, 6, 8, 10, 12, 15, 20];
  function pSubirHp() {
    var k = azar([1, 2, 3, 4, 5, 6, 8, 10]), m = azar(M_SUB), h = azar(H_SUB), T = 10 * m * h, P = 750 * k, t = T / P;
    if (!entero(t) || t < 2 || t > 120) return null;
    var o = azar([{ dice: 'Una grúa sube {m} a {h} de altura en {t}.' }, { dice: 'Un montacargas sube {m} a {h} de altura en {t}.' },
      { dice: 'Un motor sube {m} con una polea a {h} de altura en {t}.' }]);
    var hp = Math.round(P / 746), sinG = m * h / t / 746, sinT = T / 746;
    return {
      en: plantilla(o.dice, { m: con(m, 'kg'), h: con(h, 'm'), t: con(t, 's') }) + ' ¿Cuántos hp desarrolla, más o menos?',
      ok: aprox(hp, 'hp'), falsas: [
        falsa(true, con(P, 'hp'), 'Ésos son watts: falta dividirlos entre 746.'),
        falsa(redondea(sinG, 1) > 0, aprox(redondea(sinG, 1), 'hp'), 'Falta la g: la fuerza para subirlo es el peso, F = mg.'),
        falsa(sinT < 1e5, aprox(Math.round(sinT), 'hp'), 'Faltó dividir el trabajo entre el tiempo.'),
        falsa(true, con(P / 1000, 'hp'), 'Dividiste entre 1,000: eso son kilowatts. 1 hp = 746 W.')
      ],
      pasos: ['P = ' + fr('mgh', 't') + ' = ' + fr(fmt(m) + ' × 10 × ' + fmt(h), fmt(t)) + ' = ' + con(P, 'W') + '.',
        'En hp: ' + fmt(P) + ' ÷ 746 ≈ ' + b(con(hp, 'hp')) + '.'],
      datos: { tipo: 'hp~', m: m, h: h, t: t, resp: hp }, dados: { m: m, h: h, t: t }, pide: { hp: hp }
    };
  }
  // 3 · P = Fv con la rapidez en km/h.
  var RAPIDOS = [
    { dice: 'Un auto va a {k}, sin acelerar, y su motor lo empuja con {F}.', F: [400, 500, 600, 800, 1000, 1200, 1500, 2000], k: [36, 54, 72, 90, 108] },
    { dice: 'Un autobús va a {k}, sin acelerar, y su motor lo empuja con {F}.', F: [2000, 2500, 3000, 4000, 5000], k: [18, 36, 54, 72, 90] },
    { dice: 'Un camión va a {k}, sin acelerar, y su motor lo empuja con {F}.', F: [3000, 4000, 5000, 6000, 8000], k: [18, 36, 54, 72, 90] },
    { dice: 'Una lancha va a {k}, sin acelerar, y su motor la empuja con {F}.', F: [500, 600, 800, 1000, 1500, 2000], k: [18, 27, 36, 54] }
  ];
  function pKmh() {
    var o = azar(RAPIDOS), Fz = azar(o.F), k = azar(o.k), v = k * 5 / 18, P = Fz * v;
    if (!limpio(P, 500000)) return null;
    return {
      en: plantilla(o.dice, { k: con(k, 'km/h'), F: con(Fz, 'N') }) + ' ¿Qué potencia desarrolla el motor?',
      ok: con(P, 'W'), falsas: [
        falsa(limpio(Fz * k, 1e7), con(Fz * k, 'W'), 'Faltó pasar los km/h a m/s, con dos paréntesis: ' + con(k, 'km/h') + ' son ' + con(v, 'm/s') + '.'),
        falsa(limpio(Fz / v), con(Fz / v, 'W'), 'Dividiste: P = Fv, la fuerza por la rapidez.'),
        falsa(true, con(P, 'J'), EN_W),
        ceros(P, 'W', 'Revisa los ceros: ' + por(Fz, v) + ' = ' + fmt(P) + '.')
      ],
      pasos: ['v = ' + pasaKmh(k) + '.', 'P = Fv = ' + por(Fz, v) + ' = ' + b(con(P, 'W')) + '.'],
      datos: { tipo: 'P=Fv', F: Fz, v: v, kmh: k, resp: P }, dados: { F: Fz, v: v }, pide: { P: P }
    };
  }
  // 3 · A qué rapidez sube un motor una carga: v = P/(mg).
  function pVelSube() {
    var o = azar(SUBEN), m = azar(o.m), v = azar(o.v), Fz = 10 * m, P = Fz * v;
    if (!limpio(P, 100000) || o.persona) return null;
    return {
      en: 'Un motor de ' + con(P, 'W') + ' sube ' + carga(o, m) + ' sin acelerar. ¿A qué rapidez sube?',
      ok: con(v, 'm/s'), falsas: [
        falsa(limpio(P / m), con(P / m, 'm/s'), PESO_NO_MASA),
        falsa(limpio(Fz / P), con(Fz / P, 'm/s'), 'Volteaste la fracción: v = P/F, la potencia entre el peso.'),
        falsa(limpio(P / 10), con(P / 10, 'm/s'), 'Dividiste entre g, pero faltó la masa: el peso es mg.'),
        ceros(v, 'm/s', 'Revisa los ceros: ' + fmt(P) + ' ÷ ' + fmt(Fz) + ' = ' + fmt(v) + '.')
      ],
      pasos: ['F = mg = ' + por(m, 10) + ' = ' + con(Fz, 'N') + '.', 'v = ' + fr('P', 'F') + ' = ' + fr(fmt(P), fmt(Fz)) + ' = ' + b(con(v, 'm/s')) + '.'],
      datos: { tipo: 'v=P/mg', P: P, m: m, resp: v }, dados: { P: P, m: m }, pide: { v: v }
    };
  }
  function carga(o, m) {
    if (/elevador/.test(o.dice)) return 'un elevador de ' + con(m, 'kg');
    if (/viga/.test(o.dice)) return 'una viga de ' + con(m, 'kg');
    if (/cubeta/.test(o.dice)) return 'una cubeta de ' + con(m, 'kg');
    return 'una tarima de ' + con(m, 'kg');
  }
  // 3 · Cuánta masa sube un motor a una rapidez: m = P/(gv).
  function pMasaSube() {
    var o = azar(SUBEN), m = azar(o.m), v = azar(o.v), Fz = 10 * m, P = Fz * v;
    if (!limpio(P, 100000) || o.persona) return null;
    var cosa = /elevador/.test(o.dice) ? 'un elevador' : /viga/.test(o.dice) ? 'una viga' : /cubeta/.test(o.dice) ? 'una cubeta' : 'una tarima';
    return {
      en: 'Un motor de ' + con(P, 'W') + ' sube ' + cosa + ' a ' + con(v, 'm/s') + ', sin acelerar. ¿Cuál es su masa?',
      ok: con(m, 'kg'), falsas: [
        falsa(limpio(Fz), con(Fz, 'kg'), 'Ése es su peso, en N: la masa es el peso entre 10.'),
        falsa(limpio(P / 10), con(P / 10, 'kg'), 'Faltó dividir entre la rapidez: P = Fv.'),
        falsa(limpio(P * v / 10), con(P * v / 10, 'kg'), 'Multiplicaste por la rapidez: F = P/v.'),
        ceros(m, 'kg', 'Revisa los ceros: ' + fmt(P) + ' ÷ ' + fmt(v) + ' ÷ 10 = ' + fmt(m) + '.')
      ],
      pasos: ['F = ' + fr('P', 'v') + ' = ' + fr(fmt(P), fmt(v)) + ' = ' + con(Fz, 'N') + '.', 'm = ' + fr('F', 'g') + ' = ' + fr(fmt(Fz), '10') + ' = ' + b(con(m, 'kg')) + '.'],
      datos: { tipo: 'm=P/gv', P: P, v: v, resp: m }, dados: { P: P, v: v }, pide: { m: m }
    };
  }
  // 3 · Bultos: n bultos de 50 kg (o de 25 kg) a una altura en un tiempo.
  function pBultos() {
    var n = azar([4, 5, 6, 8, 10, 12, 15, 16, 20, 24, 25, 40, 50, 80]), kb = azar([25, 50]), h = azar([2, 3, 4, 5, 6, 8, 10, 12, 15]),
      t = azar([2, 4, 5, 6, 8, 10, 12, 15, 20, 30, 40, 60]), m = n * kb, T = 10 * m * h, P = T / t;
    if (!limpio(P, 200000) || !limpio(T, 1e6)) return null;
    var que = kb === 50 ? 'bultos de cemento de 50 kg' : 'bultos de cal de 25 kg';
    return {
      en: azar(['Una grúa sube ' + n + ' ' + que + ' a ' + con(h, 'm') + ' de altura en ' + con(t, 's') + '. ¿Qué potencia desarrolla?',
        'Un montacargas sube ' + n + ' ' + que + ' a ' + con(h, 'm') + ' de altura en ' + con(t, 's') + '. ¿Qué potencia desarrolla?']),
      ok: con(P, 'W'), falsas: [
        falsa(limpio(10 * kb * h / t), con(10 * kb * h / t, 'W'), 'Ésa es la de un solo bulto: son ' + n + ', ' + con(m, 'kg') + '.'),
        falsa(limpio(m * h / t), con(m * h / t, 'W'), 'Falta la g: la fuerza para subirlos es el peso, F = mg.'),
        falsa(true, con(T, 'W'), 'Ése es el trabajo: falta dividirlo entre el tiempo.'),
        falsa(true, con(P, 'J'), EN_W)
      ],
      pasos: ['m = ' + n + ' × ' + kb + ' = ' + con(m, 'kg') + '; T = mgh = ' + fmt(m) + ' × 10 × ' + fmt(h) + ' = ' + con(T, 'J') + '.', fPT(T, t, P)],
      datos: { tipo: 'P=mgh/t', m: m, h: h, t: t, resp: P }, dados: { m: m, h: h, t: t }, pide: { P: P }
    };
  }
  // 3 · Cuánto tarda un elevador: t = mgh/P.
  function pElevador() {
    var m = azar([400, 500, 600, 800, 1000, 1200, 1500, 2000]), h = azar([10, 12, 15, 20, 24, 30, 36, 40, 45, 60]),
      P = azar([5000, 6000, 8000, 10000, 12000, 15000, 20000, 24000, 25000, 30000, 40000]), T = 10 * m * h, t = T / P;
    if (!limpio(t) || t < 2 || t > 120) return null;
    return {
      en: 'Un elevador de ' + con(P, 'W') + ' sube ' + con(m, 'kg') + ' a ' + con(h, 'm') + ' de altura. ¿Cuánto tarda?',
      ok: con(t, 's'), falsas: [
        falsa(limpio(m * h / P), con(m * h / P, 's'), 'Falta la g: el trabajo para subirlo es T = mgh.'),
        falsa(limpio(P / T), con(P / T, 's'), 'Volteaste la fracción: t = T/P, el trabajo entre la potencia.'),
        falsa(true, con(t, 'min'), EN_S),
        ceros(t, 's', 'Revisa los ceros: ' + fmt(T) + ' ÷ ' + fmt(P) + ' = ' + fmt(t) + '.')
      ],
      pasos: ['T = mgh = ' + fmt(m) + ' × 10 × ' + fmt(h) + ' = ' + con(T, 'J') + '.', 't = ' + fr('T', 'P') + ' = ' + fr(fmt(T), fmt(P)) + ' = ' + b(con(t, 's')) + '.'],
      datos: { tipo: 't=T/P', T: T, P: P, m: m, h: h, resp: t }, dados: { P: P, m: m, h: h }, pide: { t: t }
    };
  }
  function genPotencia(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([pPT, pPT, pTrabajo, pTiempo, pHpW, pWHp], 'Potencia', 1);
    if (nivel === 2) return intenta([pMinutos, pFv, pFvDespeje, pSubir, pAltura], 'Potencia', 2);
    return intenta([pHpTrabajo, pHpTiempo, pSubirHp, pKmh, pVelSube, pMasaSube, pBultos, pElevador], 'Potencia', 3);
  }

  /* ==================================================================
     pcm-cantidad · C = mv, I = Ft = C_f − C_i
     ================================================================== */
  // { n, cola, va, m (kg), v (m/s) }: lo que se mueve, con masas y rapideces creíbles.
  var OBJETOS = [
    { n: 'una pelota de béisbol', va: 'sale del bat a', m: [0.15], v: [20, 30, 40] },
    { n: 'un balón de futbol', va: 'va a', m: [0.4, 0.5], v: [4, 5, 6, 8, 10, 12, 15, 20, 25, 30] },
    { n: 'una bola de boliche', va: 'rueda a', m: [4, 5, 6, 7], v: [2, 3, 4, 5, 6, 8] },
    { n: 'una corredora', va: 'va a', m: [45, 50, 55, 60, 65, 70], v: [2, 3, 4, 5, 6, 8] },
    { n: 'un ciclista', cola: ', con todo y bicicleta,', va: 'va a', m: [60, 70, 75, 80, 85, 90], v: [4, 5, 6, 8, 10, 12] },
    { n: 'un carrito de supermercado', va: 'avanza a', m: [10, 12, 15, 20, 25, 30], v: [0.5, 1, 1.5, 2, 3] },
    { n: 'un auto', va: 'va a', m: [800, 900, 1000, 1200, 1500, 1800, 2000], v: [5, 10, 15, 20, 25, 30] },
    { n: 'un camión', va: 'va a', m: [4000, 5000, 6000, 8000, 10000, 12000], v: [2, 5, 10, 15, 20, 25] },
    { n: 'una bala', va: 'sale a', m: [0.01, 0.02], v: [300, 400, 500, 600, 700, 800] },
    { n: 'un carrito del laboratorio', va: 'rueda a', m: [0.5, 1, 1.5, 2, 2.5, 3, 4], v: [0.5, 1, 1.5, 2, 3, 4] },
    { n: 'un jugador de futbol americano', va: 'corre a', m: [80, 90, 100, 110, 120], v: [3, 4, 5, 6, 7, 8] },
    { n: 'una lancha', va: 'va a', m: [300, 400, 500, 600, 800], v: [5, 8, 10, 12, 15] },
    { n: 'un elefante', va: 'camina a', m: [3000, 4000, 5000, 6000], v: [1, 1.5, 2] }
  ];
  function conMasa(o, m) { return cap(o.n) + ' de ' + con(m, 'kg') + (o.cola || ''); }
  function sinMasa(o) { return cap(o.n) + (o.cola || ''); }
  var C_ES = 'C = mv, la masa por la velocidad.';
  var EN_KMS = 'La cantidad de movimiento se mide en kg·m/s; el joule es de la energía.';
  function falsasC(m, v, C) {
    return [
      falsa(limpio(m * v * v / 2, 1e7), con(m * v * v / 2, 'J'), 'Ésa es la energía cinética, ' + EC + ' = mv²/2. La cantidad de movimiento es C = mv.'),
      falsa(limpio(m / v), con(m / v, KMS), 'Dividiste: ' + C_ES),
      falsa(limpio(C / 2), con(C / 2, KMS), 'No se divide entre 2 (eso es de la energía cinética): ' + C_ES),
      falsa(true, con(C, 'J'), EN_KMS),
      falsa(limpio(m + v), con(m + v, KMS), 'Se multiplican, no se suman: ' + C_ES)
    ];
  }
  // 1 · C = mv.
  function cC() {
    var o = azar(OBJETOS), m = azar(o.m), v = azar(o.v), C = r6(m * v);
    if (!limpio(C, 1e6)) return null;
    return {
      en: conMasa(o, m) + ' ' + o.va + ' ' + con(v, 'm/s') + '. ' + azar(['¿Cuál es su cantidad de movimiento?', '¿Cuánta cantidad de movimiento lleva?']),
      ok: con(C, KMS), falsas: falsasC(m, v, C),
      pasos: ['C = mv = ' + por(m, v) + ' = ' + b(con(C, KMS)) + '.'],
      datos: { tipo: 'C=mv', m: m, v: v, resp: C }, dados: { m: m, v: v }, pide: { C: C }
    };
  }
  // 1 · m = C/v.
  function cMasa() {
    var o = azar(OBJETOS), m = azar(o.m), v = azar(o.v), C = r6(m * v);
    if (!limpio(C, 1e6)) return null;
    return {
      en: sinMasa(o) + ' ' + o.va + ' ' + con(v, 'm/s') + ' y lleva una cantidad de movimiento de ' + con(C, KMS) + '. ¿Cuál es su masa?',
      ok: con(m, 'kg'), falsas: [
        falsa(limpio(C * v, 1e7), con(C * v, 'kg'), 'Multiplicaste: de C = mv sale m = C/v.'),
        falsa(limpio(v / C), con(v / C, 'kg'), 'Volteaste la fracción: es la cantidad de movimiento entre la rapidez.'),
        falsa(true, con(m, 'N'), 'La masa se mide en kg; el newton es de la fuerza.'),
        ceros(m, 'kg', 'Revisa los ceros: ' + fmt(C) + ' ÷ ' + fmt(v) + ' = ' + fmt(m) + '.')
      ],
      pasos: ['De C = mv sale m = ' + fr('C', 'v') + '.', 'm = ' + fr(fmt(C), fmt(v)) + ' = ' + b(con(m, 'kg')) + '.'],
      datos: { tipo: 'm=C/v', C: C, v: v, resp: m }, dados: { C: C, v: v }, pide: { m: m }
    };
  }
  // 1 · v = C/m.
  function cVel() {
    var o = azar(OBJETOS), m = azar(o.m), v = azar(o.v), C = r6(m * v);
    if (!limpio(C, 1e6)) return null;
    return {
      en: conMasa(o, m) + ' lleva una cantidad de movimiento de ' + con(C, KMS) + '. ¿A qué rapidez va?',
      ok: con(v, 'm/s'), falsas: [
        falsa(limpio(C * m, 1e7), con(C * m, 'm/s'), 'Multiplicaste: de C = mv sale v = C/m.'),
        falsa(limpio(m / C), con(m / C, 'm/s'), 'Volteaste la fracción: es la cantidad de movimiento entre la masa.'),
        falsa(true, con(v, 'km/h'), 'Sale en m/s: kg·m/s entre kg da m/s.'),
        ceros(v, 'm/s', 'Revisa los ceros: ' + fmt(C) + ' ÷ ' + fmt(m) + ' = ' + fmt(v) + '.')
      ],
      pasos: ['De C = mv sale v = ' + fr('C', 'm') + '.', 'v = ' + fr(fmt(C), fmt(m)) + ' = ' + b(con(v, 'm/s')) + '.'],
      datos: { tipo: 'v=C/m', C: C, m: m, resp: v }, dados: { C: C, m: m }, pide: { v: v }
    };
  }

  // 2 · La rapidez en km/h.
  var RODANDO = [
    { n: 'un auto', va: 'va a', m: [800, 900, 1000, 1200, 1500, 1800, 2000], k: [18, 36, 54, 72, 90, 108] },
    { n: 'un camión', va: 'va a', m: [4000, 5000, 6000, 8000, 10000], k: [18, 36, 54, 72, 90] },
    { n: 'un motociclista', cola: ', con todo y moto,', va: 'va a', m: [150, 200, 250, 300], k: [18, 36, 54, 72, 90, 108] },
    { n: 'un ciclista', cola: ', con todo y bicicleta,', va: 'va a', m: [60, 70, 75, 80, 90], k: [18, 27, 36] },
    { n: 'un autobús', va: 'va a', m: [8000, 10000, 12000, 15000], k: [18, 36, 54, 72, 90] },
    { n: 'una corredora', va: 'corre a', m: [50, 55, 60, 65], k: [9, 18, 27] }
  ];
  function cKmh() {
    var o = azar(RODANDO), m = azar(o.m), k = azar(o.k), v = k * 5 / 18, C = r6(m * v);
    if (!limpio(C, 1e6)) return null;
    return {
      en: conMasa(o, m) + ' ' + o.va + ' ' + con(k, 'km/h') + '. ¿Cuál es su cantidad de movimiento?',
      ok: con(C, KMS), falsas: [
        falsa(limpio(m * k, 1e7), con(m * k, KMS), 'Faltó pasar los km/h a m/s, con dos paréntesis: ' + con(k, 'km/h') + ' son ' + con(v, 'm/s') + '.'),
        falsa(limpio(m * v * v / 2, 1e7), con(m * v * v / 2, 'J'), 'Ésa es la energía cinética, ' + EC + ' = mv²/2.'),
        falsa(limpio(m / v), con(m / v, KMS), 'Dividiste: ' + C_ES),
        ceros(C, KMS, 'Revisa los ceros: ' + por(m, v) + ' = ' + fmt(C) + '.')
      ],
      pasos: ['v = ' + pasaKmh(k) + '.', 'C = mv = ' + por(m, v) + ' = ' + b(con(C, KMS)) + '.'],
      datos: { tipo: 'C=mv', m: m, v: v, kmh: k, resp: C }, dados: { m: m, v: v }, pide: { C: C }
    };
  }
  // 2 · La masa en g.
  var CHICOS = [
    { n: 'una pelota de tenis', va: 'va a', g: [50, 60], v: [10, 15, 20, 25, 30, 40, 50] },
    { n: 'una pelota de golf', va: 'sale a', g: [40, 50], v: [20, 30, 40, 50, 60, 70] },
    { n: 'una canica', va: 'rueda a', g: [10, 20, 25], v: [0.5, 1, 2, 3, 4] },
    { n: 'una flecha', va: 'vuela a', g: [20, 25, 30, 40, 50], v: [40, 50, 60, 80] },
    { n: 'un dardo', va: 'vuela a', g: [20, 25, 30], v: [5, 8, 10, 12, 15] },
    { n: 'un carrito de juguete', va: 'rueda a', g: [100, 150, 200, 250, 400, 500], v: [0.5, 1, 1.5, 2, 3, 4] },
    { n: 'una piedra', va: 'vuela a', g: [100, 200, 250, 300, 400, 500], v: [2, 4, 5, 6, 8, 10, 12, 15, 20] }
  ];
  function cGramos() {
    var o = azar(CHICOS), g = azar(o.g), v = azar(o.v), m = g / 1000, C = r6(m * v);
    if (!limpio(C)) return null;
    return {
      en: cap(o.n) + ' de ' + con(g, 'g') + ' ' + o.va + ' ' + con(v, 'm/s') + '. ¿Cuál es su cantidad de movimiento?',
      ok: con(C, KMS), falsas: [
        falsa(limpio(g * v, 1e7), con(g * v, KMS), 'Faltó pasar los gramos a kilogramos: ' + con(g, 'g') + ' son ' + con(m, 'kg') + '.'),
        falsa(limpio(g / 100 * v), con(g / 100 * v, KMS), 'Un kilogramo tiene 1,000 g, no 100.'),
        falsa(limpio(m * v * v / 2), con(m * v * v / 2, 'J'), 'Ésa es la energía cinética, ' + EC + ' = mv²/2.'),
        falsa(limpio(m / v), con(m / v, KMS), 'Dividiste: ' + C_ES)
      ],
      pasos: ['m = ' + pasaG(g) + '.', 'C = mv = ' + por(m, v) + ' = ' + b(con(C, KMS)) + '.'],
      datos: { tipo: 'C=mv', m: m, v: v, g: g, resp: C }, dados: { m: m, v: v }, pide: { C: C }
    };
  }
  // 2 · El peso en N.
  var PESAN = [
    { n: 'un carrito', va: 'avanza a', F: [100, 150, 200, 250, 300, 400, 500], v: [0.5, 1, 1.5, 2, 3, 4] },
    { n: 'una persona', va: 'corre a', F: [400, 450, 500, 550, 600, 700, 800], v: [2, 3, 4, 5, 6] },
    { n: 'una bola de boliche', va: 'rueda a', F: [40, 50, 60, 70], v: [2, 3, 4, 5, 6] },
    { n: 'un auto', va: 'va a', F: [8000, 10000, 12000, 15000, 20000], v: [5, 10, 15, 20, 25] },
    { n: 'un balón', va: 'va a', F: [4, 5], v: [5, 6, 8, 10, 12, 15, 20] }
  ];
  function cPeso() {
    var o = azar(PESAN), Fz = azar(o.F), v = azar(o.v), m = Fz / 10, C = r6(m * v);
    if (!limpio(C, 1e6)) return null;
    return {
      en: cap(o.n) + ' que pesa ' + con(Fz, 'N') + ' ' + o.va + ' ' + con(v, 'm/s') + '. ¿Cuál es su cantidad de movimiento?',
      ok: con(C, KMS), falsas: [
        falsa(limpio(Fz * v, 1e7), con(Fz * v, KMS), 'Usaste el peso: en C = mv va la masa, m = F/g = ' + con(m, 'kg') + '.'),
        falsa(limpio(Fz * 10 * v, 1e7), con(Fz * 10 * v, KMS), 'El peso ya trae la g: para la masa se divide entre 10, no se multiplica.'),
        falsa(limpio(m / v), con(m / v, KMS), 'Dividiste: ' + C_ES),
        falsa(limpio(m * v * v / 2, 1e7), con(m * v * v / 2, 'J'), 'Ésa es la energía cinética, ' + EC + ' = mv²/2.')
      ],
      pasos: ['m = ' + fr('F', 'g') + ' = ' + fr(fmt(Fz), '10') + ' = ' + con(m, 'kg') + '.', 'C = mv = ' + por(m, v) + ' = ' + b(con(C, KMS)) + '.'],
      datos: { tipo: 'C=mv', m: m, v: v, peso: Fz, resp: C }, dados: { m: m, v: v }, pide: { C: C }
    };
  }
  // 2 · El signo: a la izquierda, negativa.
  function cSigno() {
    var o = azar(OBJETOS), m = azar(o.m), v = azar(o.v), C = r6(m * v);
    if (!limpio(C, 1e6)) return null;
    return {
      en: 'Con la derecha positiva, ' + o.n + ' de ' + con(m, 'kg') + (o.cola || '') + ' ' + o.va + ' ' + con(v, 'm/s') + ' hacia la izquierda. ¿Cuál es su cantidad de movimiento?',
      ok: con(-C, KMS), falsas: [
        falsa(true, con(C, KMS), 'Va a la izquierda: su velocidad es negativa, y su cantidad de movimiento también.'),
        falsa(limpio(m / v), con(-m / v, KMS), 'Dividiste: ' + C_ES),
        falsa(limpio(C / 2), con(-C / 2, KMS), 'No se divide entre 2: ' + C_ES),
        falsa(limpio(m * v * v / 2, 1e7), con(-m * v * v / 2, 'J'), 'Ésa sería la energía cinética, y nunca es negativa.')
      ],
      pasos: ['A la izquierda, v = ' + con(-v, 'm/s') + '.', 'C = mv = ' + fmt(m) + ' × ' + pv(-v) + ' = ' + b(con(-C, KMS)) + '.'],
      datos: { tipo: 'C=mv', m: m, v: -v, resp: -C }, dados: { m: m, v: -v }, pide: { C: -C }
    };
  }
  // 2 · La suma de dos, con sentidos contrarios.
  var PARES = [[1, 2], [1, 3], [2, 3], [2, 1], [3, 1], [3, 2], [4, 1], [4, 2], [4, 3], [5, 2], [5, 3], [6, 2], [1, 4], [2, 5], [3, 4]];
  function cSuma() {
    var p = azar(PARES), esc = azar([1, 1, 1, 2, 10, 0.5]), m1 = p[0] * esc, m2 = p[1] * esc, u1 = azar([1, 2, 3, 4, 5, 6]), u2 = -azar([1, 2, 3, 4, 5, 6]);
    var C = r6(m1 * u1 + m2 * u2);
    if (!exacto(C) || C === 0 || !limpio(m1) || !limpio(m2)) return null;
    var sinSigno = r6(m1 * u1 - m2 * u2);
    return {
      en: 'Con la derecha positiva: un carrito de ' + con(m1, 'kg') + ' va a la derecha a ' + con(u1, 'm/s') + ' y otro de ' + con(m2, 'kg') + ' va a la izquierda a ' + con(-u2, 'm/s') + '. ¿Cuál es la cantidad de movimiento total?',
      ok: con(C, KMS), falsas: [
        falsa(true, con(sinSigno, KMS), 'Sumaste como si fueran en el mismo sentido: el de la izquierda va con signo menos.'),
        falsa(true, con(-C, KMS), 'Te salió el signo al revés: ' + por(m1, u1) + ' + ' + fmt(m2) + ' × ' + pv(u2) + ' = ' + fmt(C) + '.'),
        falsa(true, con(-sinSigno, KMS), 'Pusiste negativos los dos: el de la derecha va con signo más.'),
        falsa(true, con(Math.abs(C), 'J'), EN_KMS)
      ],
      pasos: ['C = ' + por(m1, u1) + ' + ' + fmt(m2) + ' × ' + pv(u2) + ' = ' + b(con(C, KMS)) + '.'],
      datos: { tipo: 'suma', m1: m1, u1: u1, m2: m2, u2: u2, resp: C }, dados: { m: [m1, m2], v: [u1, u2] }, pide: { C: C }
    };
  }
  // 2 · El impulso: I = Ft.
  var GOLPES = [
    { dice: 'Un bat golpea una pelota con una fuerza de {F} durante {t}.', F: [500, 800, 1000, 1500, 2000, 2500, 3000, 4000, 5000], t: [0.001, 0.002, 0.004, 0.005, 0.01] },
    { dice: 'Una futbolista patea el balón con una fuerza de {F} durante {t}.', F: [200, 250, 300, 400, 500, 600, 800, 1000], t: [0.01, 0.02, 0.025, 0.04, 0.05] },
    { dice: 'Empujas un carrito con una fuerza de {F} durante {t}.', F: [10, 15, 20, 25, 30, 40, 50, 60, 80, 100], t: [1, 1.5, 2, 3, 4, 5, 6, 8, 10] },
    { dice: 'El motor de una lancha la empuja con {F} durante {t}.', F: [500, 600, 800, 1000, 1200, 1500, 2000], t: [2, 3, 4, 5, 6, 8, 10] },
    { dice: 'Un tenista golpea la pelota con una fuerza de {F} durante {t}.', F: [100, 150, 200, 250, 300, 400, 500], t: [0.004, 0.005, 0.01, 0.02] }
  ];
  function cImpulso() {
    var o = azar(GOLPES), Fz = azar(o.F), t = azar(o.t), I = r6(Fz * t);
    if (!limpio(I, 1e6)) return null;
    return {
      en: plantilla(o.dice, { F: con(Fz, 'N'), t: con(t, 's') }) + ' ¿Qué impulso le da?',
      ok: con(I, NS), falsas: [
        falsa(limpio(Fz / t, 1e7), con(Fz / t, NS), 'Dividiste: el impulso es la fuerza por el tiempo, I = Ft.'),
        falsa(true, con(I, 'J'), 'El impulso se mide en N·s; el joule es del trabajo, fuerza por distancia.'),
        falsa(limpio(t / Fz), con(t / Fz, NS), 'Volteaste: es la fuerza por el tiempo, I = Ft.'),
        ceros(I, NS, 'Revisa los decimales: ' + por(Fz, t) + ' = ' + fmt(I) + '.')
      ],
      pasos: ['I = Ft = ' + por(Fz, t) + ' = ' + b(con(I, NS)) + '.'],
      datos: { tipo: 'I=Ft', F: Fz, t: t, resp: I }, dados: { F: Fz, t: t }, pide: { I: I }
    };
  }

  // 3 · La rapidez que da un impulso desde el reposo: v = Ft/m.
  var EMPUJONES = [
    { dice: 'Un carrito de {m}, quieto sobre un piso sin fricción, recibe un empujón de {F} durante {t}.', m: [2, 4, 5, 8, 10, 12, 15, 20, 25, 30, 40, 50], F: [10, 20, 30, 40, 50, 60, 80, 100], t: [0.5, 1, 2, 3, 4, 5] },
    { dice: 'Un balón de {m}, quieto, recibe una patada de {F} durante {t}.', m: [0.4, 0.5], F: [200, 250, 300, 400, 500, 600, 800], t: [0.01, 0.02, 0.025, 0.04, 0.05] },
    { dice: 'Una lancha de {m}, quieta, recibe de su motor una fuerza de {F} durante {t}. Sin fricción.', m: [200, 250, 300, 400, 500, 600, 800], F: [500, 600, 800, 1000, 1200, 1500, 2000], t: [2, 3, 4, 5, 6, 8, 10] },
    { dice: 'Un disco de hockey de {m}, quieto sobre el hielo, recibe un golpe de {F} durante {t}.', m: [0.16, 0.17], F: [500, 800, 1000, 1200, 1500, 2000], t: [0.001, 0.002, 0.004, 0.005, 0.01] }
  ];
  function cImpVel() {
    var o = azar(EMPUJONES), m = azar(o.m), Fz = azar(o.F), t = azar(o.t), I = r6(Fz * t), v = r6(I / m);
    if (!limpio(v, 200) || !limpio(I, 1e6) || v < 0.1) return null;
    return {
      en: plantilla(o.dice, { m: con(m, 'kg'), F: con(Fz, 'N'), t: con(t, 's') }) + ' ¿Con qué rapidez sale?',
      ok: con(v, 'm/s'), falsas: [
        falsa(true, con(I, 'm/s'), 'Ése es el impulso, ' + con(I, NS) + ': falta dividirlo entre la masa.'),
        falsa(limpio(Fz / m), con(r6(Fz / m), 'm/s'), 'Eso es la aceleración, F/m, en m/s²: falta multiplicar por el tiempo.'),
        falsa(limpio(m / I), con(r6(m / I), 'm/s'), 'Volteaste la fracción: v = Ft/m.'),
        ceros(v, 'm/s', 'Revisa los decimales: ' + fmt(I) + ' ÷ ' + fmt(m) + ' = ' + fmt(v) + '.')
      ],
      pasos: ['Ft = ' + CF + ' − ' + CI + ', con ' + CI + ' = 0: ' + por(Fz, t) + ' = ' + con(I, NS) + '.', 'v = ' + fr('Ft', 'm') + ' = ' + fr(fmt(I), fmt(m)) + ' = ' + b(con(v, 'm/s')) + '.'],
      datos: { tipo: 'v=Ft/m', m: m, F: Fz, t: t, resp: v }, dados: { m: m, F: Fz, t: t }, pide: { v: v }
    };
  }
  // 3 · La fuerza que frena: F = (C_f − C_i)/t, en tamaño.
  var FRENAN = [
    { dice: 'Un auto de {m} va a {v} y frena hasta detenerse en {t}.', m: [800, 1000, 1200, 1500, 2000], v: [5, 10, 15, 20, 25, 30], t: [2, 3, 4, 5, 6, 8, 10] },
    { dice: 'Una portera atrapa un balón de {m} que llega a {v}; lo detiene en {t}.', m: [0.4, 0.5], v: [10, 12, 15, 20, 25, 30], t: [0.05, 0.1, 0.2, 0.25] },
    { dice: 'Un camión de {m} va a {v} y frena hasta detenerse en {t}.', m: [4000, 5000, 6000, 8000, 10000], v: [5, 10, 15, 20], t: [4, 5, 8, 10, 20] },
    { dice: 'Un carrito de {m} llega a {v} a un cojín que lo detiene en {t}.', m: [1, 2, 4, 5, 10], v: [1, 2, 3, 4, 5], t: [0.1, 0.2, 0.25, 0.5] },
    { dice: 'Una patinadora de {m} va a {v} y se detiene en {t}.', m: [40, 45, 50, 55, 60], v: [2, 3, 4, 5, 6], t: [2, 3, 4, 5, 6, 10] }
  ];
  function cFrena() {
    var o = azar(FRENAN), m = azar(o.m), v = azar(o.v), t = azar(o.t), C = r6(m * v), Fz = r6(C / t);
    if (!limpio(Fz, 1e6) || !limpio(C, 1e6)) return null;
    var E = m * v * v / 2;
    return {
      en: plantilla(o.dice, { m: con(m, 'kg'), v: con(v, 'm/s'), t: con(t, 's') }) + ' ¿De qué tamaño es la fuerza promedio que lo frena?',
      ok: con(Fz, 'N'), falsas: [
        falsa(true, con(C, 'N'), 'Ése es el cambio de la cantidad de movimiento: falta dividirlo entre el tiempo.'),
        falsa(limpio(C * t, 1e7), con(r6(C * t), 'N'), 'Multiplicaste por el tiempo: F = (' + CF + ' − ' + CI + ')/t.'),
        falsa(limpio(E / t, 1e7), con(r6(E / t), 'N'), 'Dividiste la energía cinética entre el tiempo: va la cantidad de movimiento.'),
        falsa(limpio(v / t), con(r6(v / t), 'N'), 'Faltó la masa: ' + fmt(v) + ' ÷ ' + fmt(t) + ' es la desaceleración, en m/s².')
      ],
      pasos: [CI + ' = ' + por(m, v) + ' = ' + con(C, KMS) + ' y ' + CF + ' = 0.', 'F = ' + fr(CF + ' − ' + CI, 't') + ': mide ' + fr(fmt(C), fmt(t)) + ' = ' + b(con(Fz, 'N')) + '.'],
      datos: { tipo: 'F=dC/t', m: m, v: v, t: t, resp: Fz }, dados: { m: m, v: v, t: t }, pide: { F: Fz, dC: C }
    };
  }
  // 3 · El cambio al rebotar: con su signo, se suman.
  var REBOTAN = [
    { dice: 'Una pelota de {m} llega de frente a una pared a {v} y rebota a {w}.', m: [0.1, 0.2, 0.25, 0.4, 0.5], v: [4, 5, 6, 8, 10, 12, 15, 20] },
    { dice: 'Un carrito de {m} choca de frente contra un resorte a {v} y regresa a {w}.', m: [0.5, 1, 1.5, 2, 3, 4, 5], v: [1, 2, 3, 4, 5, 6] },
    { dice: 'Un balón de {m} pega de frente en el poste a {v} y regresa a {w}.', m: [0.4, 0.5], v: [5, 10, 12, 15, 20, 25] }
  ];
  function cRebote() {
    var o = azar(REBOTAN), m = azar(o.m), v = azar(o.v), w = azar([v, v, r6(v / 2), r6(v * 3 / 4), r6(v * 4 / 5), r6(v - 1)]);
    if (!limpio(w) || w <= 0) return null;
    var dC = r6(m * (v + w)), mal = r6(m * (v - w));
    if (!limpio(dC)) return null;
    return {
      en: plantilla(o.dice, { m: con(m, 'kg'), v: con(v, 'm/s'), w: con(w, 'm/s') }) + ' ¿De qué tamaño es el cambio de su cantidad de movimiento?',
      ok: con(dC, KMS), falsas: [
        falsa(true, con(mal, KMS), 'Olvidaste el signo: al rebotar, la velocidad cambia de sentido. El cambio es ' + fmt(m) + ' × (' + fmt(v) + ' + ' + fmt(w) + ').'),
        falsa(true, con(r6(m * v), KMS), 'Ésa es la de antes; al regresar, cambia otra vez: ' + CF + ' − ' + CI + '.'),
        falsa(w !== v, con(r6(m * w), KMS), 'Ésa es la de después; el cambio es ' + CF + ' − ' + CI + ', con signos.'),
        falsa(limpio(m * v * v / 2), con(r6(m * v * v / 2), 'J'), EN_KMS)
      ],
      pasos: ['Hacia donde llega, +. ' + CI + ' = ' + por(m, v) + ' = ' + con(r6(m * v), KMS) + '; ' + CF + ' = ' + fmt(m) + ' × ' + pv(-w) + ' = ' + con(r6(-m * w), KMS) + '.',
        CF + ' − ' + CI + ' = ' + con(-dC, KMS) + ': mide ' + b(con(dC, KMS)) + '.'],
      datos: { tipo: 'rebote', m: m, v: v, w: w, resp: dC }, dados: { m: m, v: v, vr: w }, pide: { dC: dC }
    };
  }
  // 3 · Qué rapidez iguala la cantidad de movimiento de otro: m1v1 = m2v2.
  function cIguala() {
    var pares = [['Un camión', 'un auto'], ['Un elefante', 'una lancha'], ['Una bola de boliche', 'un balón de futbol'], ['Un jugador de futbol americano', 'una corredora'], ['Un auto', 'una moto, con todo y piloto,']];
    var masas = { 'Un camión': [4000, 5000, 6000, 8000, 10000], 'un auto': [800, 1000, 1200, 1500, 2000], 'Un elefante': [3000, 4000, 5000, 6000],
      'una lancha': [300, 400, 500, 600, 800], 'Una bola de boliche': [4, 5, 6], 'un balón de futbol': [0.4, 0.5], 'Un jugador de futbol americano': [80, 90, 100, 110, 120],
      'una corredora': [45, 50, 55, 60], 'Un auto': [800, 1000, 1200, 1500, 2000], 'una moto, con todo y piloto,': [200, 250, 300, 400] };
    var rap = { 'Un camión': [2, 3, 4, 5, 10], 'Un elefante': [1, 1.5, 2], 'Una bola de boliche': [2, 3, 4, 5], 'Un jugador de futbol americano': [3, 4, 5, 6], 'Un auto': [2, 3, 4, 5, 6] };
    var p = azar(pares), m1 = azar(masas[p[0]]), v1 = azar(rap[p[0]]), m2 = azar(masas[p[1]]), v2 = r6(m1 * v1 / m2);
    if (!limpio(v2, 100) || v2 <= v1) return null;
    var energia = r6(v1 * Math.sqrt(m1 / m2));
    return {
      en: p[0] + ' de ' + con(m1, 'kg') + ' va a ' + con(v1, 'm/s') + '. ¿A qué rapidez tendría que ir ' + p[1] + ' de ' + con(m2, 'kg') + ' para tener la misma cantidad de movimiento?',
      ok: con(v2, 'm/s'), falsas: [
        falsa(true, con(v1, 'm/s'), 'Con la misma rapidez, el de más masa lleva más cantidad de movimiento.'),
        falsa(limpio(m2 * v1 / m1), con(r6(m2 * v1 / m1), 'm/s'), 'Volteaste la razón de las masas: el más ligero va más rápido.'),
        falsa(limpio(energia) && energia !== v2, con(energia, 'm/s'), 'Ésa es la rapidez con la misma energía cinética, no con la misma cantidad de movimiento.'),
        falsa(limpio(m1 * v1, 1e6), con(r6(m1 * v1), 'm/s'), 'Ésa es la cantidad de movimiento del primero: falta dividirla entre la masa del segundo.')
      ],
      pasos: ['C = ' + por(m1, v1) + ' = ' + con(r6(m1 * v1), KMS) + '.', 'v = ' + fr(fmt(r6(m1 * v1)), fmt(m2)) + ' = ' + b(con(v2, 'm/s')) + '.'],
      datos: { tipo: 'iguala', m1: m1, v1: v1, m2: m2, resp: v2 }, dados: { m: [m1, m2], v: v1 }, pide: { v: v2 }
    };
  }
  // 3 · La energía cinética de algo con su cantidad de movimiento: v = C/m y E_c = mv²/2.
  function cEc() {
    var o = azar(OBJETOS), m = azar(o.m), v = azar(o.v), C = r6(m * v), E = r6(m * v * v / 2);
    if (!limpio(C, 1e6) || !limpio(E, 1e6)) return null;
    return {
      en: conMasa(o, m) + ' lleva una cantidad de movimiento de ' + con(C, KMS) + '. ¿Cuál es su energía cinética?',
      ok: con(E, 'J'), falsas: [
        falsa(limpio(2 * E, 1e7), con(r6(2 * E), 'J'), 'Faltó dividir entre 2: ' + EC + ' = mv²/2.'),
        falsa(limpio(C / 2), con(r6(C / 2), 'J'), 'La cantidad de movimiento no es energía: primero la rapidez, v = C/m.'),
        falsa(limpio(m * C * C / 2, 1e7), con(r6(m * C * C / 2), 'J'), 'Usaste C como si fuera la rapidez: v = C/m = ' + con(v, 'm/s') + '.'),
        falsa(limpio(m * v / 2), con(r6(m * v / 2), 'J'), 'Falta el cuadrado: ' + EC + ' = mv²/2.')
      ],
      pasos: ['v = ' + fr('C', 'm') + ' = ' + fr(fmt(C), fmt(m)) + ' = ' + con(v, 'm/s') + '.', EC + ' = ' + fr('mv²', '2') + ' = ' + fr(fmt(m) + ' × ' + fmt(v) + '²', '2') + ' = ' + b(con(E, 'J')) + '.'],
      datos: { tipo: 'Ec', m: m, C: C, resp: E }, dados: { m: m, C: C }, pide: { E: E, v: v }
    };
  }
  function genCantidad(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([cC, cC, cMasa, cVel], 'Cantidad de movimiento', 1);
    if (nivel === 2) return intenta([cKmh, cGramos, cPeso, cSigno, cSuma, cImpulso, cImpulso], 'Cantidad de movimiento', 2);
    return intenta([cImpVel, cFrena, cRebote, cIguala, cEc], 'Cantidad de movimiento', 3);
  }

  /* ==================================================================
     pcm-choques · antes = después
     ================================================================== */
  function E(m, v) { return m * v * v / 2; }
  // Quedan pegados, con el segundo quieto.
  var PEGAN = [
    { dice: 'Un carrito de {m1} va a {u1} por un riel sin fricción y choca con otro de {m2} que está quieto. Quedan pegados.', m1: [0.5, 1, 1.5, 2, 3, 4, 5, 6], m2: [0.5, 1, 1.5, 2, 3, 4, 5, 6], u: [1, 2, 3, 4, 5, 6, 8] },
    { dice: 'Un vagón de {m1} rueda a {u1} y se engancha con otro de {m2} que estaba quieto.', m1: [2000, 3000, 4000, 5000, 6000, 8000, 10000], m2: [1000, 2000, 3000, 4000, 5000, 6000], u: [1, 2, 3, 4, 5, 6] },
    { dice: 'Un auto de {m1} va a {u1} y choca por detrás con otro de {m2}, parado en un semáforo; quedan enganchados.', m1: [800, 1000, 1200, 1500, 2000], m2: [800, 1000, 1200, 1500, 2000], u: [5, 6, 8, 10, 12, 15] },
    { dice: 'Una bola de plastilina de {m1} va a {u1} y choca con un carrito de {m2}, quieto; se le queda pegada.', m1: [0.1, 0.2, 0.25, 0.5, 1], m2: [0.5, 1, 1.5, 2, 4], u: [2, 3, 4, 5, 6, 8, 10, 12] },
    { dice: 'Un jugador de futbol americano de {m1} corre a {u1} y taclea a otro de {m2}, que estaba quieto; siguen juntos.', m1: [80, 90, 100, 110, 120], m2: [70, 80, 90, 100, 110, 120], u: [2, 3, 4, 5, 6, 8] },
    { dice: 'Una persona de {m1} corre a {u1} y salta a una patineta de {m2} que estaba quieta.', m1: [38, 48, 58, 68, 45, 55], m2: [2, 5], u: [2, 3, 4, 5, 6] }
  ];
  var PEGADOS = 'Pegados, se divide entre la suma de las masas.';
  function anteDespues(m1, u1, m2, u2) { return 'Antes: C = ' + fmt(m1) + ' × ' + pv(u1) + ' + ' + fmt(m2) + ' × ' + pv(u2) + ' = ' + con(r6(m1 * u1 + m2 * u2), KMS) + '.'; }
  // 1 · Pegados, con uno quieto.
  function chPegados() {
    var o = azar(PEGAN), m1 = azar(o.m1), m2 = azar(o.m2), u1 = azar(o.u), C = r6(m1 * u1), M2 = r6(m1 + m2), v = r6(C / M2);
    if (!limpio(v) || !limpio(C, 1e6)) return null;
    return {
      en: plantilla(o.dice, { m1: con(m1, 'kg'), m2: con(m2, 'kg'), u1: con(u1, 'm/s') }) + ' ¿A qué rapidez se mueven juntos?',
      ok: con(v, 'm/s'), falsas: [
        falsa(true, con(u1, 'm/s'), 'Dividiste entre la masa del que llegaba: ' + PEGADOS),
        falsa(limpio(C / m2), con(r6(C / m2), 'm/s'), 'Dividiste entre la masa del que estaba quieto: ' + PEGADOS),
        falsa(m1 !== m2, con(r6(u1 / 2), 'm/s'), 'La mitad de la rapidez sólo sale si las masas son iguales: ' + PEGADOS),
        falsa(true, con(C, 'm/s'), 'Ésa es la cantidad de movimiento: falta dividirla entre la suma de las masas.')
      ],
      pasos: [anteDespues(m1, u1, m2, 0), 'Después: (' + fmt(m1) + ' + ' + fmt(m2) + ')v = ' + fmt(C) + ', v = ' + fr(fmt(C), fmt(M2)) + ' = ' + b(con(v, 'm/s')) + '.'],
      datos: { tipo: 'pegados', m1: m1, u1: u1, m2: m2, u2: 0, v1: v, v2: v, resp: v },
      dados: { m1: m1, u1: u1, m2: m2, u2: 0 }, pide: { v: v }
    };
  }
  // El retroceso desde el reposo: { dice, m1 (el que se da), m2 (el que se busca), v1 }.
  var EMPUJAN = [
    { dice: 'Dos patinadores están quietos sobre el hielo y se empujan. Él, de {m1}, sale a la derecha a {v1}. ¿Con qué velocidad sale ella, de {m2}?', m1: [50, 60, 70, 75, 80, 90], m2: [40, 45, 50, 55, 60], v: [1, 1.5, 2, 2.5, 3] },
    { dice: 'Una persona de {m1} salta a la derecha a {v1} desde una lancha de {m2}, que estaba quieta. ¿Con qué velocidad se va la lancha?', m1: [40, 50, 60, 70, 75, 80], m2: [80, 100, 120, 150, 200, 240, 300], v: [1, 2, 2.5, 3, 4] },
    { dice: 'Un astronauta de {m2}, quieto en el espacio, lanza una herramienta de {m1} a la derecha a {v1}. ¿Con qué velocidad se mueve él?', m1: [1, 2, 3, 4, 5], m2: [80, 100, 120, 150], v: [2, 3, 4, 5, 6, 8, 10] },
    { dice: 'Dos carritos quietos, con un resorte apretado entre ellos, se sueltan. El de {m1} sale a la derecha a {v1}. ¿Con qué velocidad sale el de {m2}?', m1: [0.5, 1, 1.5, 2, 3, 4], m2: [0.5, 1, 1.5, 2, 3, 4, 6], v: [0.5, 1, 1.5, 2, 3, 4] }
  ];
  // 1 · El retroceso: m1v1 + m2v2 = 0.
  function chRetroceso() {
    var o = azar(EMPUJAN), m1 = azar(o.m1), m2 = azar(o.m2), v1 = azar(o.v), v2 = r6(-m1 * v1 / m2);
    if (!limpio(-v2) || m1 === m2 || -v2 < 0.05) return null;
    return {
      en: plantilla(o.dice, { m1: con(m1, 'kg'), m2: con(m2, 'kg'), v1: con(v1, 'm/s') }),
      ok: sentido(v2), falsas: [
        falsa(true, sentido(-v2), 'Salen en sentidos contrarios: antes la suma era 0 y tiene que seguir en 0.'),
        falsa(limpio(m2 * v1 / m1), sentido(r6(-m2 * v1 / m1)), 'Volteaste la razón de las masas: el más ligero sale más rápido.'),
        falsa(true, sentido(-v1), 'No salen igual de rápido: las masas son distintas y el más ligero sale más rápido.'),
        falsa(true, 'Se queda quieto', 'Sí se mueve: para que la suma siga en 0, sale del otro lado.')
      ],
      pasos: ['Antes: C = 0. Después: ' + fmt(m1) + ' × ' + fmt(v1) + ' + ' + fmt(m2) + 'v = 0.', 'v = ' + fr(MENOS + fmt(r6(m1 * v1)), fmt(m2)) + ' = ' + con(v2, 'm/s') + ': ' + b(sentido(v2)) + '.'],
      datos: { tipo: 'retroceso', m1: m1, u1: 0, m2: m2, u2: 0, v1: v1, v2: v2, resp: v2 },
      dados: { m1: m1, v1: v1, m2: m2, C: 0 }, pide: { v2: v2 }
    };
  }
  // Una velocidad de después: «x m/s», «x m/s a la izquierda» o «Se quedan quietos».
  function juntos(v, deFrente) {
    if (Math.abs(v) < 1e-9) return 'Se quedan quietos';
    return deFrente ? sentido(v) : con(v, 'm/s');
  }
  // 2 · Pegados, con los dos en movimiento: mismo sentido o de frente.
  function chPegadosMov() {
    var m1 = azar([0.5, 1, 1.5, 2, 3, 4, 5, 6]), m2 = azar([0.5, 1, 1.5, 2, 3, 4, 5, 6]), u1 = azar([2, 3, 4, 5, 6, 8]), deFrente = azar([true, false]);
    var u2 = deFrente ? -azar([1, 2, 3, 4, 5, 6]) : azar([1, 2, 3, 4, 5].filter(function (x) { return x < u1; }));
    if (u2 === undefined) return null;
    var C = r6(m1 * u1 + m2 * u2), M2 = r6(m1 + m2), v = r6(C / M2);
    if (!exacto(v) || (v !== 0 && !limpio(Math.abs(v)))) return null;
    var sinSigno = r6((m1 * u1 - m2 * u2) / M2), soloUno = r6(C / m1), prom = r6((u1 + u2) / 2);
    var en = deFrente
      ? azar(['Un carrito de ' + con(m1, 'kg') + ' va a la derecha a ' + con(u1, 'm/s') + ' y otro de ' + con(m2, 'kg') + ' va a la izquierda a ' + con(-u2, 'm/s') + '. Chocan de frente y quedan pegados. ¿Cómo se mueven?',
        'Dos carritos chocan de frente y se pegan: ' + con(m1, 'kg') + ' a la derecha a ' + con(u1, 'm/s') + ' y ' + con(m2, 'kg') + ' a la izquierda a ' + con(-u2, 'm/s') + '. ¿Cómo siguen?'])
      : azar(['Un carrito de ' + con(m1, 'kg') + ' va a ' + con(u1, 'm/s') + ' y alcanza a otro de ' + con(m2, 'kg') + ' que va a ' + con(u2, 'm/s') + ' en el mismo sentido. Quedan pegados. ¿A qué rapidez siguen?',
        'Un carrito de ' + con(m1, 'kg') + ' a ' + con(u1, 'm/s') + ' alcanza a otro de ' + con(m2, 'kg') + ' que va a ' + con(u2, 'm/s') + ' y quedan pegados. ¿A qué rapidez siguen?']);
    return {
      en: en, ok: juntos(v, deFrente), falsas: [
        falsa(exacto(sinSigno) && sinSigno > 0, juntos(sinSigno, deFrente), deFrente ? 'Olvidaste el signo: el que va a la izquierda resta.' : 'Van en el mismo sentido: las dos cantidades de movimiento suman.'),
        falsa(deFrente && v !== 0, juntos(-v, true), 'Revisa el signo: la suma ' + fmt(C) + ' dice hacia dónde van.'),
        falsa(exacto(soloUno) && soloUno !== 0, juntos(soloUno, deFrente), 'Dividiste entre una sola masa: ' + PEGADOS),
        falsa(exacto(prom) && m1 !== m2, juntos(prom, deFrente), 'No es el promedio de las velocidades: cuenta cuánta masa lleva cada uno.')
      ],
      pasos: [anteDespues(m1, u1, m2, u2), 'Después: v = ' + fr(fmt(C), fmt(M2)) + ' = ' + (deFrente ? con(v, 'm/s') + ': ' + b(juntos(v, true)) : b(con(v, 'm/s'))) + '.'],
      datos: { tipo: 'pegados', m1: m1, u1: u1, m2: m2, u2: u2, v1: v, v2: v, resp: v },
      dados: { m1: m1, u1: u1, m2: m2, u2: u2 }, pide: { v: v }
    };
  }
  // 2 · Uno sale con una velocidad dada: la del otro.
  function chSale() {
    var mA = azar([0.5, 1, 1.5, 2, 3, 4, 5, 6]), mB = azar([0.5, 1, 1.5, 2, 3, 4, 5, 6]), uA = azar([2, 3, 4, 5, 6, 8]), vB = azar([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]);
    var C = r6(mA * uA), vA = r6((C - mB * vB) / mA);
    if (!exacto(vA)) return null;
    // El de atrás no puede quedar más rápido que el de adelante, ni la energía subir.
    if (vA > vB || E(mA, vA) + E(mB, vB) > E(mA, uA) + 1e-9) return null;
    // Que no sea el choque de los pegados (ése va en chPegados).
    if (Math.abs(vA - vB) < 1e-9) return null;
    var sinMB = r6((C - vB) / mA), sinDiv = r6(C - mB * vB), resta = r6(uA - vB);
    var dice = vA === 0 ? 'Se queda quieto' : vA > 0 ? con(vA, 'm/s') + ' hacia adelante' : con(-vA, 'm/s') + ' de regreso';
    function txt(x) { return Math.abs(x) < 1e-9 ? 'Se queda quieto' : x > 0 ? con(x, 'm/s') + ' hacia adelante' : con(-x, 'm/s') + ' de regreso'; }
    return {
      en: azar(['Un carrito de ' + con(mA, 'kg') + ' va a ' + con(uA, 'm/s') + ' y choca con otro de ' + con(mB, 'kg') + ', quieto. El de ' + con(mB, 'kg') + ' sale hacia adelante a ' + con(vB, 'm/s') + '. ¿Cómo sigue el primero?',
        'Un carrito de ' + con(mA, 'kg') + ' a ' + con(uA, 'm/s') + ' choca con uno de ' + con(mB, 'kg') + ' quieto, que sale a ' + con(vB, 'm/s') + '. ¿Cómo sigue el primero?']),
      ok: dice, falsas: [
        falsa(exacto(sinMB), txt(sinMB), 'Faltó multiplicar por la masa del otro: lleva ' + por(mB, vB) + ' = ' + con(r6(mB * vB), KMS) + '.'),
        falsa(exacto(sinDiv) && sinDiv !== vA, txt(sinDiv), 'Ésa es su cantidad de movimiento: falta dividirla entre su masa.'),
        falsa(exacto(resta), txt(resta), 'No se conservan las rapideces: se conserva la cantidad de movimiento.'),
        falsa(exacto(C / (mA + mB)), txt(r6(C / (mA + mB))), 'Ésa sería si quedaran pegados; aquí el otro sale a ' + con(vB, 'm/s') + '.')
      ],
      pasos: [anteDespues(mA, uA, mB, 0), 'Después: ' + fmt(mA) + 'v + ' + por(mB, vB) + ' = ' + fmt(C) + ', v = ' + fr(fmt(C) + ' − ' + fmt(r6(mB * vB)), fmt(mA)) + ' = ' + con(vA, 'm/s') + ': ' + b(dice.toLowerCase()) + '.'],
      datos: { tipo: 'sale', m1: mA, u1: uA, m2: mB, u2: 0, v1: vA, v2: vB, resp: vA },
      dados: { m1: mA, u1: uA, m2: mB, u2: 0, v2: vB }, pide: { v1: vA }
    };
  }
  // 2 · La energía cinética que se pierde al quedar pegados, con uno quieto.
  function chPierde() {
    var o = azar(PEGAN), m1 = azar(o.m1), m2 = azar(o.m2), u1 = azar(o.u), C = r6(m1 * u1), M2 = r6(m1 + m2), v = r6(C / M2);
    var E0 = r6(E(m1, u1)), E1 = r6(E(M2, v)), Q = r6(E0 - E1);
    // v al cuadrado, de cabeza: entera o con .5.
    if (!limpio(v) || !entero(2 * v) || !limpio(E0, 1e7) || !limpio(E1, 1e7) || !limpio(Q, 1e7)) return null;
    var soloUno = r6(E0 - E(m1, v));
    return {
      en: o !== PEGAN[0] ? plantilla(o.dice, { m1: con(m1, 'kg'), m2: con(m2, 'kg'), u1: con(u1, 'm/s') }) + ' ¿Cuánta energía cinética se volvió calor y sonido?'
        : azar([plantilla(o.dice, { m1: con(m1, 'kg'), m2: con(m2, 'kg'), u1: con(u1, 'm/s') }) + ' ¿Cuánta energía cinética se volvió calor y sonido?',
        'Un carrito de ' + con(m1, 'kg') + ' a ' + con(u1, 'm/s') + ' choca con uno de ' + con(m2, 'kg') + ', quieto, y se pegan. ¿Cuántos joules se vuelven calor y sonido?']),
      ok: con(Q, 'J'), falsas: [
        falsa(true, con(E1, 'J'), 'Ésa es la de después: lo que se volvió calor y sonido es antes − después.'),
        falsa(true, con(E0, 'J'), 'Ésa es la de antes: lo que se volvió calor y sonido es antes − después.'),
        falsa(true, con(0, 'J'), 'Sí se pierde: quedar pegados es un choque inelástico. Se conserva la cantidad de movimiento, no la energía cinética.'),
        falsa(limpio(soloUno, 1e7) && soloUno !== Q, con(soloUno, 'J'), 'Después se mueven los dos: la masa es ' + fmt(m1) + ' + ' + fmt(m2) + ' = ' + con(M2, 'kg') + '.')
      ],
      pasos: ['Pegados: v = ' + fr(fmt(C), fmt(M2)) + ' = ' + con(v, 'm/s') + '. Antes: ' + EC + ' = ' + fr(fmt(m1) + ' × ' + fmt(u1) + '²', '2') + ' = ' + con(E0, 'J') + '.',
        'Después: ' + EC + ' = ' + fr(fmt(M2) + ' × ' + fmt(v) + '²', '2') + ' = ' + con(E1, 'J') + '. ' + fmt(E0) + ' − ' + fmt(E1) + ' = ' + b(con(Q, 'J')) + '.'],
      datos: { tipo: 'pierde', m1: m1, u1: u1, m2: m2, u2: 0, v1: v, v2: v, resp: Q },
      dados: { m1: m1, u1: u1, m2: m2, u2: 0 }, pide: { v: v, E0: E0, E1: E1, Q: Q }
    };
  }

  // 3 · La energía que se pierde en un choque de frente en el que quedan pegados.
  function chPierdeFrente() {
    var m1 = azar([1, 2, 3, 4, 5, 6]), m2 = azar([1, 2, 3, 4, 5, 6]), u1 = azar([2, 3, 4, 5, 6]), u2 = -azar([1, 2, 3, 4, 5, 6]);
    var C = r6(m1 * u1 + m2 * u2), M2 = m1 + m2, v = r6(C / M2);
    if (!exacto(v)) return null;
    var E0 = r6(E(m1, u1) + E(m2, u2)), E1 = r6(E(M2, v)), Q = r6(E0 - E1);
    if (!limpio(E0) || !(E1 === 0 || limpio(E1)) || !limpio(Q)) return null;
    var vMal = r6((m1 * u1 - m2 * u2) / M2), QMal = r6(E0 - E(M2, vMal));
    return {
      en: 'Un carrito de ' + con(m1, 'kg') + ' va a la derecha a ' + con(u1, 'm/s') + ' y otro de ' + con(m2, 'kg') + ' va a la izquierda a ' + con(-u2, 'm/s') + '. Chocan de frente y quedan pegados. ¿Cuánta energía cinética se volvió calor y sonido?',
      ok: con(Q, 'J'), falsas: [
        falsa(true, con(E0, 'J'), 'Ésa es la de antes: lo que se volvió calor y sonido es antes − después.'),
        falsa(E1 > 0, con(E1, 'J'), 'Ésa es la de después: lo que se volvió calor y sonido es antes − después.'),
        falsa(exacto(QMal) && QMal > 0 && QMal !== Q, con(QMal, 'J'), 'La velocidad de después salió sin el signo: el de la izquierda resta.'),
        falsa(true, con(0, 'J'), 'Sí se pierde: se conserva la cantidad de movimiento, no la energía cinética.'),
        falsa(limpio(r6(E(m1, u1) - E(m2, u2))) && r6(E(m1, u1) - E(m2, u2)) !== Q, con(r6(E(m1, u1) - E(m2, u2)), 'J'), 'La energía cinética no lleva signo: las de antes se suman.')
      ],
      pasos: ['v = ' + fr(fmt(m1) + ' × ' + fmt(u1) + ' + ' + fmt(m2) + ' × ' + pv(u2), fmt(M2)) + ' = ' + con(v, 'm/s') + '.',
        'Antes: ' + con(E0, 'J') + '; después: ' + con(E1, 'J') + '. ' + fmt(E0) + ' − ' + fmt(E1) + ' = ' + b(con(Q, 'J')) + '.'],
      datos: { tipo: 'pierde', m1: m1, u1: u1, m2: m2, u2: u2, v1: v, v2: v, resp: Q },
      dados: { m1: m1, u1: u1, m2: m2, u2: u2 }, pide: { v: v, E0: E0, E1: E1, Q: Q }
    };
  }
  // 3 · El retroceso de un rifle o un cañón, con la bala en g (o en kg, el cañón).
  var DISPAROS = [
    { dice: 'Un rifle de {M} dispara una bala de {g} a {v}.', M: [2, 2.5, 3, 4, 5], g: [5, 8, 10, 12, 15, 20], v: [250, 300, 400, 500, 600, 800], cosa: 'el rifle', sale: 'la bala' },
    { dice: 'Una pistola de {M} dispara una bala de {g} a {v}.', M: [0.8, 1, 1.2, 1.5], g: [5, 8, 10, 12], v: [200, 250, 300, 350, 400], cosa: 'la pistola', sale: 'la bala' },
    { dice: 'Un cañón de {M} dispara una bala de {g} a {v}.', M: [500, 600, 800, 1000, 1200, 1500, 2000], kg: [4, 5, 6, 8, 10, 12], v: [100, 150, 200, 250, 300], cosa: 'el cañón', sale: 'la bala' },
    { dice: 'Una resortera de juguete, montada en un carrito de {M} sin fricción, lanza una piedra de {g} a {v}.', M: [1, 1.5, 2, 2.5, 3], g: [20, 25, 40, 50, 100], v: [5, 8, 10, 12, 15, 20], cosa: 'el carrito', sale: 'la piedra' }
  ];
  function chRifle() {
    var o = azar(DISPAROS), M1 = azar(o.M), v = azar(o.v), g = o.kg ? null : azar(o.g), m = o.kg ? azar(o.kg) : g / 1000;
    var vr = r6(m * v / M1);
    if (!limpio(vr) || vr < 0.05) return null;
    var bala = o.kg ? con(m, 'kg') : con(g, 'g');
    return {
      en: plantilla(o.dice, { M: con(M1, 'kg'), g: bala, v: con(v, 'm/s') }) + ' ¿Con qué rapidez retrocede ' + o.cosa + '?',
      ok: con(vr, 'm/s'), falsas: [
        falsa(!o.kg && limpio(g * v / M1, 1e5), con(r6(g * v / M1), 'm/s'), 'Faltó pasar los gramos a kilogramos: ' + con(g, 'g') + ' son ' + con(m, 'kg') + '.'),
        falsa(true, con(v, 'm/s'), 'No retrocede igual de rápido: tiene mucha más masa que ' + o.sale + '.'),
        falsa(limpio(M1 / (m * v)), con(r6(M1 / (m * v)), 'm/s'), 'Volteaste la fracción: v = ' + fr('mv', 'M') + ', la de ' + o.sale.replace(/^la /, 'la ') + ' entre la masa de ' + o.cosa + '.'),
        falsa(limpio(m * v, 1e5), con(r6(m * v), 'm/s'), 'Ésa es la cantidad de movimiento de ' + o.sale + ': falta dividirla entre la masa de ' + o.cosa + '.'),
        ceros(vr, 'm/s', 'Revisa los decimales: ' + fmt(r6(m * v)) + ' ÷ ' + fmt(M1) + ' = ' + fmt(vr) + '.')
      ],
      pasos: [(o.kg ? '' : 'm = ' + pasaG(g) + '. ') + 'Antes: C = 0; ' + o.sale + ' lleva ' + por(m, v) + ' = ' + con(r6(m * v), KMS) + '.',
        'Retrocede con lo mismo: v = ' + fr(fmt(r6(m * v)), fmt(M1)) + ' = ' + b(con(vr, 'm/s')) + '.'],
      datos: { tipo: 'retroceso', m1: m, u1: 0, m2: M1, u2: 0, v1: v, v2: -vr, resp: vr },
      dados: { m1: m, v1: v, m2: M1, C: 0 }, pide: { v2: [-vr, vr] }
    };
  }
  // 3 · Elástico con masas iguales: el que llega se detiene y el otro sale con su velocidad.
  var IGUALES = [
    { dice: 'Dos bolas de billar iguales, de {m} cada una: una va a {u} y choca de frente con la otra, quieta. El choque es elástico.', m: [0.16, 0.17], f: true },
    { dice: 'Dos carritos iguales, de {m} cada uno: uno va a {u} y choca con el otro, quieto. El choque es elástico.', m: [0.5, 1, 1.5, 2, 2.5, 3, 4, 5], f: false },
    { dice: 'En un péndulo de Newton, una bola de {m} llega a {u} y choca con la siguiente, igual y quieta. El choque es elástico.', m: [0.05, 0.1, 0.2], f: true },
    { dice: 'Dos discos de hockey de aire iguales, de {m} cada uno: uno va a {u} y choca de frente con el otro, quieto. El choque es elástico.', m: [0.02, 0.025, 0.03, 0.05], f: false }
  ];
  function chElastico() {
    var o = azar(IGUALES), m = azar(o.m), u = azar([0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8]), cual = azar([2, 2, 1]);
    var en = plantilla(o.dice, { m: con(m, 'kg'), u: con(u, 'm/s') });
    var pasos = ['Masas iguales y elástico: el que llega se detiene y el otro sale con su velocidad.',
      'Antes: C = ' + por(m, u) + ' = ' + con(r6(m * u), KMS) + '. Después: ' + fmt(m) + ' × 0 + ' + por(m, u) + ', igual; y la energía cinética, también.'];
    if (cual === 2) {
      return {
        en: en + (o.f ? ' ¿Con qué rapidez sale la que estaba quieta?' : ' ¿Con qué rapidez sale el que estaba quieto?'), ok: con(u, 'm/s'), falsas: [
          falsa(true, con(r6(u / 2), 'm/s'), 'Ésa sería si quedaran pegados; en uno elástico, rebotan.'),
          falsa(true, con(r6(2 * u), 'm/s'), 'Tendría el doble de cantidad de movimiento que antes: no se conservaría.'),
          falsa(true, con(0, 'm/s'), 'El que se detiene es el que llegó; el otro sale con su velocidad.')
        ],
        pasos: pasos, datos: { tipo: 'elastico', m1: m, u1: u, m2: m, u2: 0, v1: 0, v2: u, resp: u },
        dados: { m1: m, u1: u, m2: m, u2: 0 }, pide: { v1: 0, v2: u }
      };
    }
    return {
      en: en + (o.f ? ' ¿A qué rapidez sigue la que llegó?' : ' ¿A qué rapidez sigue el que llegó?'), ok: con(0, 'm/s'), falsas: [
        falsa(true, con(r6(u / 2), 'm/s'), 'Ésa sería si quedaran pegados; en uno elástico, rebotan.'),
        falsa(true, con(u, 'm/s'), 'Ésa es la del otro: el que llegó le pasa toda su velocidad y se detiene.'),
        falsa(true, con(r6(u / 4), 'm/s'), 'Se detiene: así la cantidad de movimiento y la energía cinética quedan iguales.')
      ],
      pasos: pasos, datos: { tipo: 'elastico', m1: m, u1: u, m2: m, u2: 0, v1: 0, v2: u, resp: 0 },
      dados: { m1: m, u1: u, m2: m, u2: 0 }, pide: { v1: 0, v2: u }
    };
  }
  // 3 · Elástico, inelástico o totalmente inelástico, con números.
  var TIPOS = {
    elastico: 'Elástico: la energía cinética no cambia',
    inelastico: 'Inelástico: baja la energía cinética',
    pegados: 'Totalmente inelástico: quedan pegados',
    imposible: 'Imposible: la energía cinética sube'
  };
  function chEsElastico() {
    var m = azar([0.5, 1, 1.5, 2, 3, 4, 5]), u = azar([2, 3, 4, 5, 6, 8]), tipo = azar(['elastico', 'inelastico', 'inelastico', 'pegados']);
    var v1, v2;
    if (tipo === 'elastico') { v1 = 0; v2 = u; }
    else if (tipo === 'pegados') { v1 = v2 = r6(u / 2); }
    else { v1 = azar([0.5, 1, 1.5]); if (v1 >= u / 2) return null; v2 = r6(u - v1); }
    var E0 = r6(E(m, u)), E1 = r6(E(m, v1) + E(m, v2));
    if (!limpio(E0) || !(E1 > 0 && exacto(E1))) return null;
    var en = 'Dos carritos de ' + con(m, 'kg') + ' cada uno: uno va a ' + con(u, 'm/s') + ' y choca con el otro, quieto. ' +
      (tipo === 'pegados' ? 'Después, los dos siguen juntos a ' + con(v1, 'm/s') + '.' : v1 === 0 ? 'Después, el primero se detiene y el otro sale a ' + con(v2, 'm/s') + '.' : 'Después, el primero sigue a ' + con(v1, 'm/s') + ' y el otro sale a ' + con(v2, 'm/s') + '.') + ' ¿Qué choque es?';
    var falsas = Object.keys(TIPOS).filter(function (k) { return k !== tipo; }).map(function (k) {
      var err = { elastico: 'La energía cinética bajó de ' + con(E0, 'J') + ' a ' + con(E1, 'J') + ': no es elástico.',
        inelastico: tipo === 'elastico' ? 'La energía cinética no bajó: ' + con(E0, 'J') + ' antes y después.' : 'Quedan pegados: es totalmente inelástico.',
        pegados: 'No siguen juntos: salen con velocidades distintas.',
        imposible: 'No sube: ' + con(E0, 'J') + ' antes y ' + con(E1, 'J') + ' después.' }[k];
      return falsa(true, TIPOS[k], err);
    });
    return {
      en: en, ok: TIPOS[tipo], falsas: falsas,
      pasos: ['C: ' + por(m, u) + ' = ' + con(r6(m * u), KMS) + ' antes y después.', EC + ': ' + con(E0, 'J') + ' antes y ' + con(E1, 'J') + ' después. ' + b(TIPOS[tipo]) + '.'],
      datos: { tipo: 'clase', clase: tipo, m1: m, u1: u, m2: m, u2: 0, v1: v1, v2: v2, resp: tipo },
      dados: { m1: m, u1: u, m2: m, u2: 0, v1: v1, v2: v2 }, pide: { E0: E0, E1: E1 }
    };
  }
  function genChoques(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta([chPegados, chPegados, chRetroceso], 'Choques', 1);
    if (nivel === 2) return intenta([chPegadosMov, chSale, chPierde], 'Choques', 2);
    return intenta([chPierdeFrente, chRifle, chElastico, chEsElastico], 'Choques', 3);
  }

  /* ==================================================================
     pcm-ideas · concepto (pocas versiones por naturaleza)
     ================================================================== */
  // [tema, nivel, pregunta, correcta, [[falsa, por qué no]…], porque].
  var IDEAS = [
    ['potencia', 1, 'Dos grúas suben la misma carga a la misma altura; una tarda la mitad que la otra. ¿Cuál hace más trabajo?', 'Las dos hacen el mismo',
      [['La más rápida', 'Hace el mismo trabajo en menos tiempo: tiene más potencia, no más trabajo.'], ['La más lenta', 'El trabajo es fuerza por distancia: no depende del tiempo.'], ['La rápida, el doble', 'El doble es su potencia, no su trabajo.']],
      'Misma carga y misma altura: mismo trabajo. La rápida tiene el doble de potencia.'],
    ['potencia', 1, '¿Qué mide la potencia?', 'Qué tan rápido se hace un trabajo',
      [['Cuánto trabajo se hace', 'Eso lo mide el trabajo, en joules.'], ['Qué tan fuerte se empuja', 'Eso lo mide la fuerza, en newtons.'], ['Qué tan rápido se mueve algo', 'Eso lo mide la rapidez, en m/s.']],
      'La potencia es el trabajo entre el tiempo: P = T/t.'],
    ['potencia', 1, '¿En qué unidad del SI se mide la potencia?', 'En watts (W)',
      [['En joules (J)', 'El joule es del trabajo y la energía.'], ['En newtons (N)', 'El newton es de la fuerza.'], ['En caballos de fuerza (hp)', 'El hp se usa mucho, pero no es del SI.']],
      '1 W = 1 J/s: un joule cada segundo.'],
    ['potencia', 2, '¿A cuántos watts equivale 1 hp?', 'A 746 W',
      [['A 1,000 W', 'Ése es el kilowatt.'], ['A 100 W', 'Es mucho más: 746 W.'], ['A 1 W', 'Un caballo de fuerza es mucho más que un watt: 746 W.']],
      '1 hp = 746 W: de hp a W, por 746; de W a hp, entre 746.'],
    ['potencia', 2, 'Un watt es…', 'Un joule cada segundo',
      [['Un newton cada segundo', 'La potencia es trabajo entre tiempo: J/s.'], ['Un joule por metro', 'La potencia divide entre el tiempo, no entre la distancia.'], ['Mil joules', 'Mil joules son un kilojoule: energía, no potencia.']],
      'P = T/t: joules entre segundos, J/s = W.'],
    ['potencia', 2, 'En matemáticas, 2³ es una potencia. ¿Y en física?', 'La rapidez con que se hace un trabajo',
      [['Un número elevado a otro', 'Eso es en matemáticas.'], ['La fuerza de un motor', 'La fuerza se mide en N; la potencia, en W.'], ['La energía que tiene algo', 'La energía se mide en J; la potencia es energía por segundo.']],
      'La misma palabra, dos ideas: en física es trabajo entre tiempo.'],
    ['potencia', 3, 'Para subir algo con rapidez constante, ¿qué fuerza va en P = Fv?', 'Su peso, mg',
      [['Su masa, m', 'La masa va en kg; la fuerza es el peso, mg, en N.'], ['Cero, porque no acelera', 'No acelera porque la fuerza del motor iguala al peso.'], ['La mitad de su peso', 'Para subir sin acelerar, la fuerza iguala al peso.']],
      'Sin acelerar, el motor jala con una fuerza igual al peso: F = mg.'],
    ['potencia', 3, 'Un motor tiene el doble de potencia que otro. ¿Qué pasa al subir la misma carga a la misma altura?', 'Tarda la mitad',
      [['Tarda el doble', 'Más potencia es menos tiempo para el mismo trabajo.'], ['Hace el doble de trabajo', 'El trabajo es el mismo: misma carga, misma altura.'], ['Tarda lo mismo', 'Con el doble de potencia, el mismo trabajo sale en la mitad del tiempo.']],
      'Mismo trabajo y el doble de potencia: la mitad del tiempo.'],
    ['potencia', 3, 'Si el ritmo del trabajo cambia, ¿con qué idea de matemáticas se calcula la potencia en un instante?', 'Con la derivada',
      [['Con un exponente', 'El exponente es la potencia de las matemáticas: otra idea.'], ['Con una raíz cuadrada', 'Es qué tan rápido cambia el trabajo en un instante: una derivada.'], ['Con un logaritmo', 'Es una razón de cambio en un instante: una derivada.']],
      'Qué tan rápido cambia algo en un instante es una derivada, el tema de mate.'],
    ['cantidad', 1, '¿Qué es la cantidad de movimiento?', 'La masa por la velocidad',
      [['La masa por la aceleración', 'Eso es la fuerza: F = ma.'], ['La masa por la rapidez al cuadrado, entre 2', 'Eso es la energía cinética.'], ['La fuerza por el tiempo', 'Eso es el impulso, que la cambia.']],
      'C = mv, en kg·m/s.'],
    ['cantidad', 1, '¿En qué unidad se mide la cantidad de movimiento?', 'En kg·m/s',
      [['En J', 'El joule es de la energía.'], ['En N', 'El newton es de la fuerza.'], ['En W', 'El watt es de la potencia.']],
      'Masa por velocidad: kg por m/s, kg·m/s.'],
    ['cantidad', 1, 'Un camión lento y una bala rápida, ¿pueden tener la misma cantidad de movimiento?', 'Sí: cuentan la masa y la velocidad',
      [['No: el camión siempre tiene más', 'Si va muy despacio, puede tener la misma.'], ['No: la bala siempre tiene más', 'La bala tiene muy poca masa.'], ['Sólo si van igual de rápido', 'A la misma rapidez, el camión tendría mucha más.']],
      'C = mv: mucha masa con poca velocidad puede igualar a poca masa con mucha.'],
    ['cantidad', 2, '¿Por qué la cantidad de movimiento lleva signo?', 'Porque lleva el sentido de la velocidad',
      [['Porque la masa puede ser negativa', 'La masa nunca es negativa.'], ['Porque se pierde en los choques', 'No se pierde: se conserva.'], ['No lleva signo', 'Sí lleva: en una recta, a la derecha +, a la izquierda −.']],
      'Es vectorial: en una recta, a la derecha +, a la izquierda −.'],
    ['cantidad', 2, '¿Qué es el impulso?', 'La fuerza por el tiempo que actúa',
      [['La fuerza por la distancia', 'Ése es el trabajo.'], ['La masa por la velocidad', 'Ésa es la cantidad de movimiento.'], ['La fuerza entre el tiempo', 'Es por el tiempo: I = Ft.']],
      'I = Ft, en N·s: es lo que cambia la cantidad de movimiento.'],
    ['cantidad', 2, '¿Para qué sirve la bolsa de aire de un auto?', 'Para frenarte en más tiempo, con menos fuerza',
      [['Para que pierdas menos cantidad de movimiento', 'Pierdes la misma: de la que llevabas a 0.'], ['Para frenarte más rápido', 'Al revés: te frena más despacio.'], ['Para quitarte la masa', 'La masa no cambia; cambia el tiempo del frenado.']],
      'El mismo cambio de C en más tiempo da una fuerza más chica.'],
    ['cantidad', 3, '¿Por qué doblas las rodillas al caer de un salto?', 'Para detenerte en más tiempo, con menos fuerza',
      [['Para caer con menos cantidad de movimiento', 'Llegas con la misma; doblarlas alarga el frenado.'], ['Para que el piso empuje más fuerte', 'Al revés: el piso empuja menos, durante más tiempo.'], ['Para no tener peso', 'El peso no cambia.']],
      'Ft = ' + CF + ' − ' + CI + ': el mismo cambio en más tiempo da menos fuerza.'],
    ['cantidad', 3, '¿Qué relación tienen F = ma y Ft = ' + CF + ' − ' + CI + '?', 'Son la misma ley, con otras letras',
      [['Son leyes distintas', 'Con a = (v<sub>f</sub> − v<sub>0</sub>)/t, F = ma se vuelve Ft = mv<sub>f</sub> − mv<sub>0</sub>.'], ['La segunda sólo vale en choques', 'Vale siempre que una fuerza actúe un tiempo.'], ['La primera es la tercera ley', 'F = ma es la segunda ley de Newton.']],
      'Con a = (v<sub>f</sub> − v<sub>0</sub>)/t, F = ma se vuelve Ft = mv<sub>f</sub> − mv<sub>0</sub>.'],
    ['choques', 1, 'En un choque, ¿qué se conserva siempre?', 'La cantidad de movimiento total',
      [['La energía cinética total', 'Sólo en los elásticos.'], ['La rapidez de cada uno', 'Las rapideces cambian.'], ['La cantidad de movimiento de cada uno', 'La de cada uno cambia; la suma no.']],
      'Lo que pierde uno lo gana el otro: la suma no cambia.'],
    ['choques', 1, 'Dos carritos chocan y quedan pegados. ¿Qué choque es?', 'Totalmente inelástico',
      [['Elástico', 'En uno elástico rebotan sin perder energía cinética.'], ['Inelástico, pero no del todo', 'Si quedan pegados, es totalmente inelástico.'], ['Ninguno: no es un choque', 'Sí es un choque: el totalmente inelástico.']],
      'Pegados: totalmente inelástico.'],
    ['choques', 1, 'Dos patinadores quietos se empujan. ¿Qué pasa?', 'Salen en sentidos contrarios',
      [['Salen en el mismo sentido', 'Antes la suma es 0; para que siga en 0, salen en sentidos contrarios.'], ['Sólo se mueve el más ligero', 'Se mueven los dos: las fuerzas son iguales y contrarias.'], ['Siempre salen igual de rápido', 'Sólo si tienen la misma masa; el más ligero sale más rápido.']],
      'Antes la suma es 0; después sigue en 0: salen en sentidos contrarios.'],
    ['choques', 2, 'En un choque elástico, ¿qué se conserva?', 'Cantidad de movimiento y energía cinética',
      [['Sólo la cantidad de movimiento', 'Eso es en los inelásticos.'], ['Sólo la energía cinética', 'La cantidad de movimiento se conserva en todo choque.'], ['Nada', 'La cantidad de movimiento se conserva siempre.']],
      'Elástico: se conservan las dos.'],
    ['choques', 2, 'Una bola de billar choca de frente con otra igual y quieta, en un choque elástico. ¿Qué pasa?', 'La primera se detiene y la otra sale',
      [['Siguen juntas a la mitad', 'Eso pasa si quedan pegadas.'], ['Las dos rebotan hacia atrás', 'La cantidad de movimiento iba hacia adelante: no puede quedar hacia atrás.'], ['Las dos salen hacia adelante', 'Habría más energía cinética que antes.']],
      'La que llega se detiene y la otra sale con su velocidad, como en el péndulo de Newton.'],
    ['choques', 2, 'Al quedar pegados, ¿a dónde va la energía cinética que falta?', 'Se vuelve calor, sonido y deformación',
      [['Desaparece', 'La energía no desaparece: deja de ser mecánica.'], ['Se vuelve cantidad de movimiento', 'Son cantidades distintas; la cantidad de movimiento se conserva aparte.'], ['Se la queda el de adelante', 'Ya se contó: la de después es la de los dos juntos.']],
      'La energía no se pierde: se vuelve calor, sonido y abolladura.'],
    ['choques', 3, '¿Por qué retrocede un rifle al disparar?', 'Antes la suma es 0 y la bala sale hacia adelante',
      [['Porque el aire empuja al rifle', 'No es el aire: es la conservación de la cantidad de movimiento.'], ['Porque la bala pesa más que el rifle', 'Pesa mucho menos: por eso el rifle retrocede despacio.'], ['Porque la bala pierde energía', 'Es por la cantidad de movimiento: antes 0, después 0.']],
      'Antes, C = 0. La bala lleva C hacia adelante; el rifle, la misma hacia atrás.'],
    ['choques', 3, 'En un choque inelástico, ¿qué pasa con la energía cinética?', 'Baja: una parte se vuelve calor y sonido',
      [['Sube', 'En un choque no sube: no hay de dónde salga más.'], ['No cambia', 'Eso es en un elástico.'], ['Siempre se vuelve 0', 'Sólo si los dos quedan quietos.']],
      'Se conserva la cantidad de movimiento; la energía cinética baja.'],
    ['choques', 3, 'Un carrito rápido alcanza a uno lento y quedan pegados. ¿Cómo es su rapidez juntos?', 'Está entre las dos de antes',
      [['Es la suma de las dos', 'Tendrían más cantidad de movimiento que antes.'], ['Es la del rápido', 'Ahora la misma cantidad de movimiento mueve más masa.'], ['Es 0', 'Iban en el mismo sentido: la suma no es 0.']],
      'La suma de antes, entre la masa de los dos: queda entre las dos rapideces.']
  ];
  function ideaQ(it) {
    return {
      en: it[2], ok: it[3], falsas: it[4].map(function (x) { return falsa(true, x[0], x[1]); }), pasos: [it[5]],
      datos: { tipo: 'idea', tema: it[0], nivel: it[1] }, dados: {}, pide: {}, ask: 'Elige la correcta'
    };
  }
  function genIdeas(tema) {
    return function (nivel) {
      nivel = nivelValido(nivel);
      var lista = IDEAS.filter(function (it) { return (!tema || it[0] === tema) && it[1] === nivel; });
      if (!lista.length) lista = IDEAS.filter(function (it) { return !tema || it[0] === tema; });
      return intenta([function () { return ideaQ(azar(lista)); }], 'Ideas', nivel);
    };
  }

  M.GENERADORES['pcm-potencia'] = genPotencia;
  M.GENERADORES['pcm-cantidad'] = genCantidad;
  M.GENERADORES['pcm-choques'] = genChoques;
  M.GENERADORES['pcm-ideas'] = genIdeas(null);
  ['potencia', 'cantidad', 'choques'].forEach(function (t) { M.GENERADORES['pcm-ideas-' + t] = genIdeas(t); });

  // Para las pruebas y la tarea: los formatos y el filtro de lo ya resuelto.
  M.potenciaCantidad = {
    fmt: fmt, repite: repite, huella: huella, cantidades: cantidades, claveTexto: claveTexto, IDEAS: IDEAS,
    YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA
  };
})();
