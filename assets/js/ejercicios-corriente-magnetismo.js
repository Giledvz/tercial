/*
 * ejercicios-corriente-magnetismo.js — Física, semana 17: «Corriente eléctrica y magnetismo». Generadores
 * para la práctica sin fin y el reto relámpago.
 *
 * Se carga después de ejercicios-motor.js y ejercicios-fisica.js: usa los ayudantes de M.fisica
 * (armar, azar…). Tres generadores, con tres niveles cada uno. Todo sale de la hoja de Gil «Física 10 —
 * Electricidad y magnetismo», de «Corriente eléctrica» al final: V = IR, con V en volts, I en amperes y
 * R en ohms; P = VI, en watts; los cuatro factores de la resistencia; los polos, las líneas de campo,
 * Oersted, el electroimán, Faraday y Gauss magnética. El motor y el generador van bien dichos (la hoja
 * los tenía al revés; se corrigió el 2026-12-10).
 *
 *   corriente-ohm         V = IR, I = V/R y R = V/I.
 *                         1 · V, I o R, con amperes y ohms
 *                         2 · lo mismo, con mA o kΩ que se convierten antes
 *                         3 · la respuesta en mA o en kΩ; con la misma resistencia, otro voltaje
 *   corriente-potencia    P = VI y la ley de Ohm, de dos en dos.
 *                         1 · la potencia de un aparato; la corriente que jala
 *                         2 · primero la corriente y luego la resistencia; la potencia con V y R; el voltaje
 *                         3 · la corriente en mA; la resistencia a 127 V; la potencia con la corriente en mA
 *   corriente-magnetismo  sin cuentas: polos, líneas, brújulas, imanes partidos, los factores de la
 *                         resistencia, Oersted, el electroimán, Faraday, el motor y el generador.
 *                         1 · imanes, brújulas y la resistencia
 *                         2 · Oersted, el electroimán y Faraday (con algo del nivel 1)
 *                         3 · el motor y el generador, quién descubrió qué, y todo lo anterior
 *
 * Números de cabeza: voltajes de pilas y de la casa (1.5, 3, 4.5, 9 y 12 V; 120 y 127 V); corrientes de
 * 2 mA a 15 A; resistencias de 1 Ω a 9 kΩ; potencias de aparatos de verdad (foco LED de 6 a 15 W,
 * incandescente de 60 a 100 W, cargador de 10 a 60 W, licuadora de 400 a 700 W, plancha de 1,000 a 1,500 W,
 * parrilla de 1,200 a 1,500 W). Cada número, con a lo más tres cifras. La resistencia sólo se pide de
 * aparatos que calientan (focos incandescentes, planchas, parrillas): un foco LED, un cargador o una
 * licuadora no siguen la ley de Ohm. Cada opción falsa es un error real, con su explicación: multiplicar
 * en vez de dividir, voltear el despeje, no pasar los mA o los kΩ, el punto decimal, confundir la
 * corriente con la resistencia… Si un error no da un número limpio, no se ofrece.
 * Lo que la lección ya resuelve no sale aquí, ni los problemas de la hoja: ver YA_RESUELTOS.
 * M.corriente queda expuesto para las pruebas.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var azar = F.azar;
  var NB = ' ';
  var OM = 'Ω';
  var KOM = 'k' + OM;

  /* ---------- Números y textos ---------- */
  function r12(x) { return x === 0 ? 0 : Number(x.toPrecision(12)); }
  // Punto decimal, coma de miles, signo menos tipográfico.
  function fmt(x) {
    var r = r12(x);
    if (r === 0) r = 0;
    var s = Math.abs(r).toFixed(9).replace(/\.?0+$/, '');
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (r < 0 ? F.MENOS : '') + p.join('.');
  }
  function cifras(x) { return Math.abs(r12(x)).toExponential(10).split('e')[0].replace('.', '').replace(/0+$/, '').length; }
  function exacto(x, dec) {
    var k = Math.pow(10, dec);
    return isFinite(x) && Math.abs(x * k - Math.round(x * k)) < 1e-6 * Math.max(1, Math.abs(x * k));
  }
  // Un número limpio: finito, distinto de 0, con a lo más tres cifras y sin más de cuatro decimales.
  function limpio(x) { return isFinite(x) && x !== 0 && cifras(x) <= 3 && exacto(x, 4); }
  function si(x, falsa) { return limpio(x) ? falsa : null; }
  // Una cuenta de cabeza (a × b = c o c ÷ b = a): uno de los tres números con una sola cifra, o entre los
  // tres, a lo más seis cifras. 4.5 ÷ 0.3 = 15 sí; 127 ÷ 0.5 = 254 sí; 4.5 ÷ 0.12 = 37.5 no.
  function facil(a, b, c) {
    var s = [a, b, c].map(cifras);
    return Math.min.apply(null, s) === 1 || s[0] + s[1] + s[2] <= 6;
  }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function con(txt, u) { return txt + NB + u; }
  function enV(x) { return con(fmt(x), 'V'); }
  function enA(x) { return con(fmt(x), 'A'); }
  function enMA(a) { return con(fmt(r12(a * 1000)), 'mA'); }        // a, en amperes
  function enO(x) { return con(fmt(x), OM); }
  function enKO(o) { return con(fmt(r12(o / 1000)), KOM); }         // o, en ohms
  function enW(x) { return con(fmt(x), 'W'); }

  // mA → A y kΩ → Ω con un paréntesis, como en Conversiones: la unidad que se cancela va tachada.
  function tacha(u) { return '<span class="conv-u conv-u--tachada">' + u + '</span>'; }
  function par(n, d) { return '<span class="conv-pot"><span class="conv-par">(</span>' + fr(n, d) + '<span class="conv-par">)</span></span>'; }
  function pasaMA(a) { return fmt(r12(a * 1000)) + NB + tacha('mA') + ' ' + par('1' + NB + 'A', '1,000' + NB + tacha('mA')) + ' = ' + enA(a); }
  function pasaKO(o) { return fmt(r12(o / 1000)) + NB + tacha(KOM) + ' ' + par('1,000' + NB + OM, '1' + NB + tacha(KOM)) + ' = ' + enO(o); }
  // Las mismas, sin paréntesis, para los pasos cortos del reto: «300 mA = 0.3 A».
  function cortaMA(a) { return enMA(a) + ' = ' + enA(a); }
  function cortaKO(o) { return enKO(o) + ' = ' + enO(o); }

  /* ---------- Lo que ya está resuelto en la lección (y en la tarea) no sale aquí ----------
     Huella de un ejercicio: las cantidades con unidad de su enunciado y de su respuesta, ordenadas y
     unidas con «|»: «I:3e-1|R:15e0|V:45e-1». Las clases son V voltaje en volts, I corriente en amperes
     (los mA pasan a A), R resistencia en ohms (los kΩ pasan a Ω), P potencia en watts (los kW pasan a W),
     t tiempo en segundos, E energía en joules y q carga en coulombs. Cada número se escribe con un entero
     sin ceros al final y su exponente de 10: 4.5 V → «V:45e-1»; 300 mA → «I:3e-1»; 1,200 W → «P:12e2»;
     120 V → «V:12e1»; 2 kΩ → «R:2e3». Los números sin unidad no cuentan.
     Una entrada junta todo lo que se dice de un mismo problema, con sus respuestas (y los «así no» de
     la lección). Un ejercicio de aquí la repite si todas sus cantidades (datos y respuesta) están en
     ella, o si sus datos (dos o más, de dos clases distintas) están en ella aunque pregunte otra cosa.
     Una pregunta sin cantidades (las de magnetismo) se compara por su texto: «texto:<enunciado en
     minúsculas, sin etiquetas>». M.corriente.huella('<enunciado>', '<respuesta>') la arma; para la
     lección lo hace scratch/semana-17/cm-huellas.mjs. */
  var YA_RESUELTOS = [
    // Idea central: si por un cable pasan 6 C en 3 s, la corriente es de 2 A.
    'I:2e0|q:6e0|t:3e0',
    // Las unidades: una pila de 1.5 V le da 1.5 J a cada coulomb; un ohm deja pasar 1 A con 1 V.
    'E:15e-1|V:15e-1',
    'I:1e0|R:1e0|V:1e0',
    // La escena (y el «Cuidado»): 4 Ω con 4, 8 y 12 V dan 1, 2 y 3 A; con 12 V y 4 Ω, 3 A y no 48 A.
    'I:1e0|I:2e0|I:3e0|I:48e0|R:4e0|V:12e0|V:4e0|V:8e0',
    // Convierte: 250 mA = 0.25 A y 2 kΩ = 2,000 Ω.
    'I:25e-2|R:2e3',
    // Cuidado: 500 mA y 8 Ω dan 4 V, no 4,000 V.
    'I:5e-1|R:8e0|V:4e0|V:4e3',
    // Cuidado: 6 V y 2 kΩ dan 0.003 A = 3 mA, no 3 A.
    'I:3e-3|I:3e0|R:2e3|V:6e0',
    // La potencia: un foco de 100 W encendido 10 s gasta 1,000 J (y no jala 100 A).
    'E:1e3|I:1e2|P:1e2|t:1e1',
    // De dos en dos (y el «Cuidado»): un tostador de 600 W a 120 V jala 5 A y tiene 24 Ω, no 5 Ω.
    'I:5e0|P:6e2|R:24e0|R:5e0|V:12e1',
    // Cuidado: una secadora a 127 V que jala 10 A tiene 1,270 W, no 12.7 W.
    'I:1e1|P:127e-1|P:127e1|V:127e0',
    // Ejemplo 1: una plancha de 1,200 W a 120 V jala 10 A y tiene 12 Ω.
    'I:1e1|P:12e2|R:12e0|V:12e1',
    // Ejemplo 2: un foquito de linterna a 4.5 V con 300 mA tiene 15 Ω.
    'I:3e-1|R:15e0|V:45e-1'
  ];
  // La hoja de Gil «Física 10 — Electricidad y magnetismo» (examenes-pdf/fisica-10.html): sus problemas de
  // la ley de Ohm y de la potencia, con sus respuestas exactas. Tampoco salen aquí: es la hoja que el
  // grupo resuelve a mano.
  var DE_LA_HOJA = [
    // 30 Ω con 90 V: I = 3 A.
    'I:3e0|R:3e1|V:9e1',
    // 6 A con 110 V: R ≈ 18.3 Ω (no sale exacta: van sólo los datos).
    'I:6e0|V:11e1',
    // 10 Ω con 5 A: V = 50 V.
    'I:5e0|R:1e1|V:5e1',
    // La parrilla: 120 V y 6 A, P = 720 W.
    'I:6e0|P:72e1|V:12e1',
    // El foco: 120 V y 0.5 A, P = 60 W y R = 240 Ω.
    'I:5e-1|P:6e1|R:24e1|V:12e1',
    // La plancha: 500 Ω a 120 V, I = 0.24 A y P = 28.8 W.
    'I:24e-2|P:288e-1|R:5e2|V:12e1'
  ];
  // La tarea del cuaderno (examenes-pdf/tarea-corriente-magnetismo.html): 155 huellas, de sus 155
  // ejercicios (scratch/tareas/cuaderno/corriente-magnetismo/excluir-practica.json), armadas igual que las de arriba.
  var EN_LA_TAREA = [
    'E:12e3|P:8e2|P:8e2|t:15e0', 'E:252e2|I:7e0|P:84e1|V:12e1|t:3e1', 'E:288e3|P:16e2|t:18e1', 'E:54e1|P:9e0|t:6e1',
    'E:9e2|P:2e1|t:45e0', 'I:11e0|P:132e1|P:132e1|V:12e1', 'I:125e-1|P:15e2|P:15e2|R:96e-1|V:12e1',
    'I:125e-1|q:15e1|t:12e0', 'I:125e-2|P:15e1|R:96e0|V:12e1', 'I:125e-3|I:375e-3|R:24e0|R:72e0',
    'I:125e-3|R:12e0|V:15e-1', 'I:125e-3|R:24e0|V:3e0', 'I:127e-1|R:1e1|V:127e0', 'I:127e-2|R:1e2|V:127e0',
    'I:127e-4|I:127e-4|R:1e4|V:127e0', 'I:12e-1|I:12e-1|I:12e-1|I:1e0', 'I:13e0|P:156e1|V:12e1',
    'I:15e-1|q:18e1|t:12e1', 'I:15e-2|I:15e-2|I:15e-2|I:1e0', 'I:15e-4|R:3e3|R:3e3|V:45e-1',
    'I:16e-1|P:192e-1|R:75e-1|V:12e0', 'I:16e-1|R:75e0|V:12e1', 'I:16e-2|R:75e1|V:12e1', 'I:16e-3|R:75e1|V:12e0',
    'I:175e-2|P:21e0|V:12e0', 'I:18e-1|I:9e-1|R:25e-1|R:5e0', 'I:18e-1|R:5e0|V:9e0',
    'I:18e-2|P:81e-2|R:25e0|V:45e-1', 'I:18e-2|R:5e1|V:9e0', 'I:18e-3|R:5e-1|R:5e2|V:9e0',
    'I:18e-4|I:18e-4|R:25e2|V:45e-1', 'I:1e0|I:25e-1|I:25e-1|I:25e-1', 'I:1e0|I:35e-2|I:35e-2|I:35e-2',
    'I:1e0|I:45e-3|I:45e-3|I:45e-3', 'I:1e0|I:45e-4|I:45e-4|I:45e-4', 'I:1e0|I:6e-2|I:6e-2|I:6e-2',
    'I:1e0|I:75e-4|I:75e-4|I:75e-4', 'I:1e0|I:8e-1|I:8e-1|I:8e-1', 'I:225e-2|R:2e0|V:45e-1', 'I:225e-2|R:4e0|V:9e0',
    'I:225e-3|I:375e-4|V:15e-1|V:9e0', 'I:225e-3|R:2e1|V:45e-1', 'I:24e-2|R:5e1|V:12e0',
    'I:24e-3|I:9e-3|V:12e0|V:45e-1', 'I:254e-2|R:5e1|V:127e0', 'I:254e-3|R:5e2|V:127e0', 'I:25e-1|q:15e1|t:6e1',
    'I:25e-2|q:2e0|t:8e0', 'I:25e-4|I:25e-4|R:48e2|V:12e0', 'I:25e-4|I:75e-4|V:15e-1|V:45e-1',
    'I:25e-4|R:36e2|V:9e0', 'I:2e0|q:24e1|t:12e1', 'I:35e-2|I:35e-2|P:315e-2|V:9e0',
    'I:35e-2|I:35e-2|P:42e-1|V:12e0', 'I:35e-2|P:42e0|V:12e1', 'I:36e-2|R:25e0|V:9e0', 'I:36e-3|R:25e1|V:9e0',
    'I:375e-2|P:32e0|P:45e1|V:12e1', 'I:375e-2|R:32e0|V:12e1', 'I:375e-3|I:375e-3|R:12e0|V:45e-1',
    'I:375e-3|I:384e0|R:32e0|V:12e0', 'I:375e-3|R:8e0|V:3e0', 'I:375e-4|R:32e2|V:12e1', 'I:3e-1|q:15e-1|t:5e0',
    'I:3e-2|q:12e-2|t:4e0', 'I:3e0|P:381e0|V:127e0', 'I:3e0|q:12e0|t:4e0', 'I:3e0|q:24e0|t:8e0',
    'I:45e-1|P:54e0|V:12e0', 'I:45e-2|P:135e-2|V:3e0', 'I:45e-2|R:1e1|V:45e-1', 'I:45e-2|R:2e1|V:9e0',
    'I:45e-3|I:9e-2|V:45e-1|V:9e0', 'I:45e-3|R:2e2|V:9e0', 'I:48e-1|P:576e-1|R:25e-1|V:12e0',
    'I:48e-1|P:576e0|R:25e0|V:12e1', 'I:48e-2|P:576e-2|R:25e0|V:12e0', 'I:48e-2|R:25e1|V:12e1', 'I:5e-1|q:2e1|t:4e1',
    'I:5e-1|q:3e0|t:6e0', 'I:5e0|q:45e0|t:9e0', 'I:625e-2|P:75e1|R:192e-1|V:12e1',
    'I:625e-3|P:75e0|R:192e0|R:625e-3|V:12e1', 'I:65e-1|P:78e1|V:12e1', 'I:6e0|P:762e0|V:127e0',
    'I:75e-1|P:9e2|R:16e0|V:12e1', 'I:75e-4|R:16e2|V:12e0', 'I:75e-4|R:2e2|V:15e-1', 'I:7e-1|I:7e-1|P:84e0|V:12e1',
    'I:7e-1|P:21e-1|V:3e0', 'I:7e0|P:889e0|V:127e0', 'I:8e-1|P:12e-1|V:15e-1', 'I:96e-1|R:125e-1|V:12e1',
    'I:9e-1|P:27e-1|V:3e0', 'I:9e-1|R:1e1|V:9e0', 'I:9e-1|q:54e0|t:6e1', 'I:9e-2|R:5e1|V:45e-1',
    'P:15e2|P:15e2|P:15e2|P:1e3', 'P:1e3|P:22e2|P:22e2|P:22e2', 'P:1e3|P:9e2|P:9e2|P:9e2', 'R:15e-1|R:6e0',
    'R:18e2|R:18e2|R:18e2|R:1e3', 'R:1e3|R:33e2|R:33e2|R:33e2', 'R:1e3|R:47e1|R:47e1|R:47e1',
    'R:1e3|R:4e3|R:4e3|R:4e3', 'R:1e3|R:5e2|R:5e2|R:5e2', 'R:1e3|R:68e2|R:68e2|R:68e2', 'R:2e0|R:4e0', 'R:3e0|R:9e0',
    'V:2e0', 'V:3e0', 'V:4e0', 'texto:4 m de alambre de hierro o 2 m de cobre.',
    'texto:acercas el norte de un imán al de la aguja.',
    'texto:al pedalear, la rueda de una bici hace girar un dinamo y se prende su faro. ¿qué convierte el dinamo? ¿qué pasa si te detienes?',
    'texto:cables de hierro de 1 mm y de 3 mm de grueso.', 'texto:cortas la corriente del cable de la brújula.',
    'texto:cortas un imán en tres: ¿cuántos nortes hay?', 'texto:dos alambres, uno de hierro y otro de cobre.',
    'texto:dos imanes redondos, sur contra sur.', 'texto:dos imanes se repelen. uno da su norte; ¿y el otro?',
    'texto:el electromagnetismo cabe en cuatro ecuaciones. ¿de quién son?',
    'texto:el imán, quieto; la bobina se le acerca.', 'texto:el mismo alambre a 20 °c y a 80 °c.',
    'texto:el norte de un imán frente al sur de otro.',
    'texto:en una presa, el agua que cae hace girar bobinas entre imanes. ¿qué máquina es? ¿qué ley explica que dé corriente?',
    'texto:junto a la brújula, inviertes la corriente.', 'texto:la aguja de una brújula, ¿cuántos polos tiene?',
    'texto:la planta de luz de una feria, ¿motor o generador?', 'texto:las líneas de un imán salen por su punta a.',
    'texto:metes el imán más rápido en la bobina.',
    'texto:metes y sacas un imán de una bobina con un foquito, primero una vez cada segundo y luego cinco veces. ¿cuándo brilla más? ¿por qué?',
    'texto:partes un imán y juntas las caras del corte.', 'texto:sacas de golpe un imán de una bobina.',
    'texto:se descarga la pila de tu electroimán.', 'texto:un alambre de cobre grueso y otro delgado.',
    'texto:un cable de cobre de 3 m y otro de 9 m.', 'texto:un cable junto a una brújula lleva corriente.',
    'texto:un carrito de control remoto, ¿motor o generador?', 'texto:un imán quieto adentro de una bobina.',
    'texto:una barra corta y gruesa o una larga y delgada.', 'texto:una brújula lejos de cables y de imanes.',
    'texto:una tienda vende imanes «de puro norte».', 'texto:v igual, r → 4r i → □', 'texto:v igual, r → r/2 i → □',
    'texto:v → v/2, r igual i → □', 'texto:volteas uno de dos imanes que se atraían.',
    'texto:«el motor de un ventilador convierte el movimiento en electricidad.»',
    'texto:«para que el cable de la estufa eléctrica tenga menos resistencia, hay que cambiarlo por uno más delgado.»',
    'texto:«partí un imán de barra a la mitad: me quedó un pedazo que es puro norte y otro que es puro sur.»',
    'texto:«si dejas el imán quieto dentro de la bobina, el amperímetro sigue marcando corriente.»',
    'texto:¿cuándo jala el electroimán de un timbre?', 'texto:¿cómo van las líneas de un cable con corriente?',
    'texto:¿por qué una grúa de chatarra usa un electroimán?',
    'texto:¿qué punta de la aguja mira al norte de un imán?'
  ];

  function clave(x) {
    var s = Math.abs(r12(x)).toExponential(10).split('e');
    var dig = s[0].replace('.', '').replace(/0+$/, '') || '0';
    return dig + 'e' + (Number(s[1]) - (dig.length - 1));
  }
  function plano(html) {
    return String(html || '').replace(/<svg[\s\S]*?<\/svg>/g, ' ')
      .replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<\/?sub>/g, '').replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ').replace(/[  ]/g, ' ').replace(/−/g, '-').replace(/\s+/g, ' ');
  }
  var UNIDADES = {
    V: ['V', 1], A: ['I', 1], mA: ['I', 1e-3], 'Ω': ['R', 1], 'Ω': ['R', 1], 'kΩ': ['R', 1e3], 'kΩ': ['R', 1e3],
    W: ['P', 1], kW: ['P', 1e3], s: ['t', 1], J: ['E', 1], C: ['q', 1]
  };
  var RE = /(?<![\d.,^])(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?) ?(mA|k[ΩΩ]|kW|[ΩΩ]|V|A|W|s|J|C)(?![\wÀ-ɏ·\/²^])/g;
  // Las cantidades con unidad de un texto: ['V:12e0', 'R:4e0', …]. Los pasos nunca entran aquí, sólo
  // el enunciado y la respuesta.
  function cantidades(html) {
    var t = plano(html), out = [], m;
    RE.lastIndex = 0;
    while ((m = RE.exec(t))) {
      var d = UNIDADES[m[2]];
      out.push(d[0] + ':' + clave(r12(Number(m[1].replace(/,/g, '')) * d[1])));
    }
    return out;
  }
  function claveTexto(html) { return 'texto:' + plano(html).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function huella(enunciado, respuesta) {
    var c = cantidades(enunciado).concat(cantidades(respuesta || ''));
    return c.length ? c.sort().join('|') : claveTexto(enunciado);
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
  function repite(p) {
    if (TEXTOS[claveTexto(p.en)]) return true;
    var datos = cantidades(p.en), todas = datos.concat(cantidades(p.ok));
    if (todas.length < 2) return false;
    var clases = {};
    datos.forEach(function (c) { clases[c.charAt(0)] = true; });
    var bastan = datos.length >= 2 && Object.keys(clases).length >= 2;
    return RESUELTOS.some(function (e) { return dentro(todas, e) || (bastan && dentro(datos, e)); });
  }

  /* ---------- Armado ----------
     p = { en, ok, falsas: [{ h, err }] (las que no salen limpias van como null), pasos, datos }.
     Hacen falta tres falsas distintas entre sí y de la correcta: si no, se buscan otros datos. */
  function limpia(lista) { return lista.filter(function (f) { return f && f.h !== undefined; }); }
  function suficientes(p) {
    var vistas = {}, n = 0;
    vistas[F.juntar(p.ok)] = true;
    limpia(p.falsas).forEach(function (f) {
      var h = F.juntar(f.h);
      if (!vistas[h]) { vistas[h] = true; n++; }
    });
    return n >= 3;
  }
  // Las cuentas piden «Resuelve»; las preguntas de magnetismo, que no llevan cuenta, «Elige la correcta».
  function arma(p, tema, ask) {
    return F.armar(p.en, p.ok, limpia(p.falsas), {
      ask: ask || 'Resuelve', tema: tema, pasos: p.pasos, texto: true, datos: p.datos
    });
  }
  // De cabeza: cada número del enunciado y de la respuesta, con a lo más tres cifras significativas.
  function deCabeza(q) {
    var t = plano(q.en + ' ' + q.ok);
    var nums = t.match(/\d[\d,]*(?:\.\d+)?/g) || [];
    return nums.every(function (n) {
      var s = n.replace(/,/g, '').replace('.', '').replace(/^0+/, '').replace(/0+$/, '');
      return s.length <= 3;
    });
  }
  function intenta(fn, tema, ask) {
    var p = null, respaldo = null;
    for (var i = 0; i < 800; i++) {
      var q = fn();
      if (!q || !deCabeza(q) || !suficientes(q)) continue;
      if (!repite(q)) { p = q; break; }
      respaldo = respaldo || q;
    }
    return arma(p || respaldo, tema, ask);
  }
  function nivelValido(n) { return n === 2 || n === 3 ? n : 1; }
  // El punto decimal: diez veces más o diez veces menos.
  function deslices(x, txt, bien) {
    return [
      si(x * 10, { h: txt(x * 10), err: 'Revisa el punto decimal: ' + bien + '.' }),
      si(x / 10, { h: txt(x / 10), err: 'Revisa el punto decimal: ' + bien + '.' })
    ];
  }

  /* ==================================================================
     corriente-ohm · V = IR
     ================================================================== */
  var PILAS = [1.5, 3, 4.5, 9, 12];
  var ENCHUFE = [120, 127];
  var VOLTS = PILAS.concat(ENCHUFE);
  // Corrientes en amperes (nivel 1) y en miliamperes (niveles 2 y 3); resistencias en kΩ.
  var CORR = [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 15];
  var MILI = [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 750];
  var KILO = [1, 1.2, 1.5, 2, 2.5, 3, 4, 4.5, 5, 6, 7.5, 9];
  // Quién lleva la corriente, con lo que es creíble para él: v en volts, i en amperes, r en ohms.
  var QUIENES = [
    { x: 'una resistencia', el: 'ella', ok: function () { return true; } },
    { x: 'el foquito de una linterna', el: 'él', ok: function (v, i) { return v <= 4.5 && i >= 0.1 && i <= 0.75; } },
    { x: 'un foco de coche', el: 'él', ok: function (v, i) { return v === 12 && i >= 0.4 && i <= 5; } },
    { x: 'una plancha', el: 'ella', ok: function (v, i) { return v >= 120 && i >= 8 && i <= 12.5; } },
    { x: 'una parrilla eléctrica', el: 'ella', ok: function (v, i) { return v >= 120 && i >= 8 && i <= 12.5; } },
    { x: 'un calentador eléctrico', el: 'él', ok: function (v, i) { return v >= 120 && i >= 5 && i <= 15; } },
    { x: 'el foco de una lámpara', el: 'él', ok: function (v, i) { return v >= 120 && i >= 0.25 && i <= 0.85; } }
  ];
  function quien(v, i) {
    var r = v / i;
    return azar(QUIENES.filter(function (q) { return q.ok(v, i, r); }));
  }
  // ¿Es creíble? Corriente de 2 mA a 15 A; resistencia de 1 Ω a 9 kΩ.
  function creible(v, i) { var r = v / i; return i >= 0.002 && i <= 15 && r >= 1 && r <= 9000; }
  // La terna V, I, R: V de la lista, I de la lista que toque, R = V/I con a lo más tres cifras.
  function terna(enMili) {
    var v = azar(VOLTS), i = enMili ? r12(azar(MILI) / 1000) : azar(CORR);
    var r = r12(v / i);
    if (!creible(v, i) || !limpio(r) || !exacto(r, 1) || !facil(v, i, r)) return null;
    return { v: v, i: i, r: r };
  }
  // Una terna con la resistencia en kΩ (de la lista): I = V/R.
  function ternaKilo() {
    var v = azar(VOLTS), r = r12(azar(KILO) * 1000), i = r12(v / r);
    if (!creible(v, i) || !limpio(i) || !exacto(i * 1000, 1) || !facil(v, i, r)) return null;
    return { v: v, i: i, r: r };
  }
  function datosOhm(tipo, x, extra) { return Object.assign({ tipo: tipo, V: x.v, I: x.i, R: x.r }, extra || {}); }

  // I = V/R. uR: cómo se dice la resistencia ('O' en ohms, 'K' en kΩ); uI: cómo se pide la corriente.
  function ohmI(x, uR, uI) {
    var q = quien(x.v, x.i), R = uR === 'K' ? enKO(x.r) : enO(x.r), V = enV(x.v);
    var pide = uI === 'mA' ? '¿Cuántos mA pasan?' : '¿Qué corriente pasa?';
    var en = azar(q.x === 'una resistencia' ? [
      'Una resistencia de ' + R + ' se conecta a ' + V + '. ' + pide,
      'A una resistencia de ' + R + ' se le aplican ' + V + '. ' + pide,
      'Conectas una resistencia de ' + R + ' a ' + V + '. ' + pide,
      'V = ' + V + ' y R = ' + R + '. ' + (uI === 'mA' ? '¿Cuánto vale I, en mA?' : '¿Cuánto vale I?')
    ] : [
      cap(q.x) + ' tiene una resistencia de ' + R + ' y se conecta a ' + V + '. ' + pide,
      'V = ' + V + ' y R = ' + R + '. ' + (uI === 'mA' ? '¿Cuánto vale I, en mA?' : '¿Cuánto vale I?')
    ]);
    var dice = uI === 'mA' ? enMA : enA;
    var ok = dice(x.i);
    var bien = 'I = ' + fr('V', 'R') + ' = ' + ok;
    var rDicho = uR === 'K' ? r12(x.r / 1000) : x.r;
    var falsas = [
      si(x.v * rDicho, { h: dice(r12(x.v * rDicho)), err: 'Se divide, no se multiplica: I = ' + fr('V', 'R') + '.' }),
      si(rDicho / x.v, { h: dice(r12(rDicho / x.v)), err: 'Volteaste el despeje: el voltaje va arriba, I = ' + fr('V', 'R') + '.' })
    ].concat(deslices(x.i, dice, bien));
    if (uR === 'K') falsas.push(si(x.i * 1000, { h: dice(r12(x.i * 1000)), err: 'Pasa los kΩ a ohms: ' + cortaKO(x.r) + '.' }));
    if (uI === 'mA') falsas.push(si(x.i, { h: con(fmt(x.i), 'mA'), err: 'Eso está en amperes: ' + enA(x.i) + ' = ' + enMA(x.i) + '.' }));
    var pasos = (uR === 'K' ? [pasaKO(x.r) + '.'] : []).concat([
      'I = ' + fr('V', 'R') + ' = ' + fr(fmt(x.v), fmt(x.r)) + ' = ' + (uI === 'mA' ? enA(x.i) + ' = <b>' + ok + '</b>.' : '<b>' + ok + '</b>.')
    ]);
    return { en: en, ok: ok, falsas: falsas, pasos: pasos, datos: datosOhm('I', x, { uI: uI }) };
  }
  // R = V/I. uI: cómo se dice la corriente ('A' o 'mA'); uR: cómo se pide la resistencia.
  function ohmR(x, uI, uR) {
    var q = quien(x.v, x.i), I = uI === 'mA' ? enMA(x.i) : enA(x.i), V = enV(x.v);
    var pide = uR === 'K' ? '¿Cuántos kΩ tiene?' : '¿Cuánto vale su resistencia?';
    var en = azar([
      'Por ' + q.x + ' conectado a '.replace('conectado', q.el === 'ella' ? 'conectada' : 'conectado') + V + ' pasan ' + I + '. ' + pide,
      cap(q.x) + ' deja pasar ' + I + ' cuando se le aplican ' + V + '. ' + pide,
      'V = ' + V + ' e I = ' + I + '. ' + (uR === 'K' ? '¿Cuánto vale R, en kΩ?' : '¿Cuánto vale R?')
    ]);
    var dice = uR === 'K' ? enKO : enO;
    var ok = dice(x.r);
    var bien = 'R = ' + fr('V', 'I') + ' = ' + ok;
    var iDicho = uI === 'mA' ? r12(x.i * 1000) : x.i;
    var falsas = [
      si(x.v * x.i, { h: dice(r12(x.v * x.i)), err: 'Se divide, no se multiplica: R = ' + fr('V', 'I') + '.' }),
      si(x.i / x.v, { h: dice(r12(x.i / x.v)), err: 'Volteaste el despeje: el voltaje va arriba, R = ' + fr('V', 'I') + '.' })
    ].concat(deslices(x.r, dice, bien));
    if (uI === 'mA') falsas.push(si(x.v / iDicho, { h: dice(r12(x.v / iDicho)), err: 'Pasa los mA a amperes: ' + cortaMA(x.i) + '.' }));
    if (uR === 'K') falsas.push(si(x.r, { h: con(fmt(x.r), KOM), err: 'Eso está en ohms: ' + enO(x.r) + ' = ' + enKO(x.r) + '.' }));
    var pasos = (uI === 'mA' ? [pasaMA(x.i) + '.'] : []).concat([
      'R = ' + fr('V', 'I') + ' = ' + fr(fmt(x.v), fmt(x.i)) + ' = ' + (uR === 'K' ? enO(x.r) + ' = <b>' + ok + '</b>.' : '<b>' + ok + '</b>.')
    ]);
    return { en: en, ok: ok, falsas: falsas, pasos: pasos, datos: datosOhm('R', x, { uR: uR }) };
  }
  // V = IR, con la corriente en A o en mA, o la resistencia en kΩ (nunca las dos: mA por kΩ da volts).
  function ohmV(x, uI, uR) {
    var q = quien(x.v, x.i);
    var I = uI === 'mA' ? enMA(x.i) : enA(x.i), R = uR === 'K' ? enKO(x.r) : enO(x.r);
    var en = azar(q.x === 'una resistencia' ? [
      'Por una resistencia de ' + R + ' pasan ' + I + '. ¿Qué voltaje tiene aplicado?',
      '¿Qué voltaje necesita una resistencia de ' + R + ' para que pasen ' + I + '?',
      'I = ' + I + ' y R = ' + R + '. ¿Cuánto vale V?'
    ] : [
      cap(q.x) + ' tiene una resistencia de ' + R + ' y por ' + q.el + ' pasan ' + I + '. ¿A qué voltaje está conectado?'.replace('conectado', q.el === 'ella' ? 'conectada' : 'conectado'),
      'I = ' + I + ' y R = ' + R + '. ¿Cuánto vale V?'
    ]);
    var ok = enV(x.v);
    var iDicho = uI === 'mA' ? r12(x.i * 1000) : x.i, rDicho = uR === 'K' ? r12(x.r / 1000) : x.r;
    var falsas = [
      si(x.i / x.r, { h: enV(r12(x.i / x.r)), err: 'Se multiplica, no se divide: V = IR.' }),
      si(x.r / x.i, { h: enV(r12(x.r / x.i)), err: 'Se multiplica, no se divide: V = IR.' })
    ].concat(deslices(x.v, enV, 'V = IR = ' + ok));
    if (uI === 'mA') falsas.push(si(iDicho * x.r, { h: enV(r12(iDicho * x.r)), err: 'Pasa los mA a amperes: ' + cortaMA(x.i) + '.' }));
    if (uR === 'K') falsas.push(si(x.i * rDicho, { h: enV(r12(x.i * rDicho)), err: 'Pasa los kΩ a ohms: ' + cortaKO(x.r) + '.' }));
    var pasos = (uI === 'mA' ? [pasaMA(x.i) + '.'] : uR === 'K' ? [pasaKO(x.r) + '.'] : []).concat([
      'V = IR = ' + fmt(x.i) + ' × ' + fmt(x.r) + ' = <b>' + ok + '</b>.'
    ]);
    return { en: en, ok: ok, falsas: falsas, pasos: pasos, datos: datosOhm('V', x) };
  }
  // Nivel 3: la misma resistencia con otro voltaje. Con el doble de voltaje, el doble de corriente.
  function ohmOtroV() {
    var v1 = azar(PILAS), v2 = azar(PILAS), i1 = azar(CORR.concat(MILI.map(function (m) { return r12(m / 1000); })));
    if (v1 === v2) return null;
    var r = r12(v1 / i1), i2 = r12(v2 / r);
    if (!creible(v1, i1) || !creible(v2, i2) || !limpio(r) || !limpio(i2) || !exacto(i2 * 1000, 1) || !facil(v1, i1, r) || !facil(v2, i2, r)) return null;
    var mili = i1 < 0.1 && i2 < 0.1;
    var dice = mili ? enMA : enA;
    var en = azar([
      'Con ' + enV(v1) + ', por una resistencia pasan ' + dice(i1) + '. ¿Cuánta corriente pasa con ' + enV(v2) + '?',
      'Una resistencia deja pasar ' + dice(i1) + ' con una pila de ' + enV(v1) + '. Si la cambias por una de ' + enV(v2) + ', ¿cuánta corriente pasa?'
    ]);
    var k = r12(v2 / v1);
    var falsas = [
      { h: dice(i1), err: 'La corriente sí cambia: con la misma resistencia, el doble de voltaje da el doble de corriente.' },
      si(i1 * v1 / v2, { h: dice(r12(i1 * v1 / v2)), err: v2 > v1 ? 'Al revés: con más voltaje, más corriente.' : 'Al revés: con menos voltaje, menos corriente.' }),
      si(i1 * v2, { h: dice(r12(i1 * v2)), err: 'Falta dividir entre el voltaje de antes: la corriente se multiplica por ' + fr(fmt(v2), fmt(v1)) + '.' }),
      si(i2 * 10, { h: dice(r12(i2 * 10)), err: 'Revisa el punto decimal: I = ' + fr(fmt(v2), fmt(r)) + ' = ' + dice(i2) + '.' })
    ];
    var pasos = ['Con la misma resistencia: R = ' + fr(fmt(v1), fmt(i1)) + ' = ' + enO(r) + '.',
      'I = ' + fr(fmt(v2), fmt(r)) + ' = <b>' + dice(i2) + '</b>' + (exacto(k, 0) || exacto(1 / k, 0) ? ': ' + (k > 1 ? 'el voltaje se multiplicó por ' + fmt(k) + ', y la corriente también.' : 'el voltaje bajó a ' + fr('1', fmt(r12(1 / k))) + ', y la corriente también.') : '.')];
    return { en: en, ok: dice(i2), falsas: falsas, pasos: pasos, datos: { tipo: 'I2', V1: v1, I1: i1, V2: v2, mili: mili } };
  }

  function n1() { var x = terna(false); if (!x) return null; return azar([ohmI, ohmR, ohmV])(x, 'O', 'A'); }
  function n2() {
    var tipo = azar(['I', 'R', 'V', 'V']), x;
    if (tipo === 'I') { x = ternaKilo(); return x && ohmI(x, 'K', 'A'); }
    if (tipo === 'R') { x = terna(true); return x && ohmR(x, 'mA', 'O'); }
    if (Math.random() < 0.5) { x = terna(true); return x && ohmV(x, 'mA', 'O'); }
    x = ternaKilo(); return x && ohmV(x, 'A', 'K');
  }
  function n3() {
    var tipo = azar(['I', 'R', 'P', 'P']), x;
    if (tipo === 'I') { x = ternaKilo(); return x && ohmI(x, 'K', 'mA'); }
    if (tipo === 'R') { x = terna(true); return x && x.r >= 1000 ? ohmR(x, 'mA', 'K') : null; }
    return ohmOtroV();
  }
  function genOhm(nivel) {
    nivel = nivelValido(nivel);
    return intenta(nivel === 1 ? n1 : nivel === 2 ? n2 : n3, 'Ley de Ohm');
  }

  /* ==================================================================
     corriente-potencia · P = VI, de dos en dos con la ley de Ohm
     ================================================================== */
  // Los aparatos, con potencias de verdad. calienta: sólo de ellos se pide la resistencia.
  var APARATOS = [
    { x: 'un foco LED', g: 'm', P: [6, 9, 12, 15], calienta: false },
    { x: 'un foco incandescente', g: 'm', P: [60, 72, 75, 90, 100], calienta: true },
    { x: 'un cargador de celular', g: 'm', P: [10, 12, 15, 18, 20, 24, 30], calienta: false },
    { x: 'un cargador de laptop', g: 'm', P: [36, 45, 48, 60], calienta: false },
    { x: 'una licuadora', g: 'f', P: [420, 450, 480, 508, 540, 600, 635, 660], calienta: false },
    { x: 'una tele', g: 'f', P: [60, 72, 90, 120, 150], calienta: false },
    { x: 'un ventilador', g: 'm', P: [48, 60, 72], calienta: false },
    { x: 'una plancha', g: 'f', P: [1080, 1200, 1270, 1320, 1440, 1500], calienta: true },
    { x: 'una parrilla eléctrica', g: 'f', P: [1200, 1270, 1440, 1500], calienta: true },
    { x: 'un hervidor de agua', g: 'm', P: [1080, 1200, 1270, 1440, 1500], calienta: true },
    { x: 'un foco ahorrador', g: 'm', P: [12, 15, 18, 24], calienta: false },
    { x: 'una computadora', g: 'f', P: [120, 180, 240, 300], calienta: false },
    { x: 'un refrigerador', g: 'm', P: [180, 240, 300, 360], calienta: false },
    { x: 'una lavadora', g: 'f', P: [360, 420, 480, 540, 600], calienta: false },
    { x: 'un horno de microondas', g: 'm', P: [960, 1080, 1200, 1440], calienta: false },
    { x: 'una secadora de pelo', g: 'f', P: [1080, 1200, 1270, 1440, 1500], calienta: false },
    { x: 'un tostador', g: 'm', P: [600, 720, 960, 1200], calienta: true },
    { x: 'un calentador eléctrico', g: 'm', P: [960, 1200, 1440, 1500], calienta: true }
  ];
  function conectado(a) { return a.g === 'f' ? 'conectada' : 'conectado'; }
  // Un aparato, su potencia y un voltaje de la casa con los que la corriente sale limpia.
  function aparato(soloCalienta, mili) {
    var a = azar(soloCalienta ? APARATOS.filter(function (x) { return x.calienta; }) : APARATOS);
    var p = azar(a.P), v = azar(ENCHUFE), i = r12(p / v), r = r12(v / i);
    if (!limpio(i) || i > 15 || !facil(p, v, i)) return null;
    if (mili && !(i < 1 && exacto(i * 1000, 1))) return null;
    if (soloCalienta && (!limpio(r) || !exacto(r, 1) || !facil(v, i, r))) return null;
    return { a: a, p: p, v: v, i: i, r: r };
  }
  // P = VI.
  function poP(mili) {
    return function () {
      var x = aparato(false, mili); if (!x) return null;
      var I = mili ? enMA(x.i) : enA(x.i);
      var en = azar([
        cap(x.a.x) + ' ' + conectado(x.a) + ' a ' + enV(x.v) + ' jala ' + I + '. ¿Qué potencia tiene?',
        'Por ' + x.a.x + ' ' + conectado(x.a) + ' a ' + enV(x.v) + ' pasan ' + I + '. ¿Cuántos watts consume?',
        cap(x.a.x) + ' funciona a ' + enV(x.v) + ' y jala ' + I + '. ¿Cuál es su potencia?',
        'Mides la corriente de ' + x.a.x + ' ' + conectado(x.a) + ' a ' + enV(x.v) + ': ' + I + '. ¿Cuántos watts tiene?',
        'V = ' + enV(x.v) + ' e I = ' + I + '. ¿Cuánto vale P?'
      ]);
      var ok = enW(x.p);
      var falsas = [
        si(x.v / x.i, { h: enW(r12(x.v / x.i)), err: 'Se multiplica, no se divide: P = VI.' }),
        si(x.i / x.v, { h: enW(r12(x.i / x.v)), err: 'Se multiplica, no se divide: P = VI.' })
      ].concat(deslices(x.p, enW, 'P = VI = ' + ok));
      if (mili) falsas.push(si(x.p * 1000, { h: enW(r12(x.p * 1000)), err: 'Pasa los mA a amperes: ' + cortaMA(x.i) + '.' }));
      var pasos = (mili ? [pasaMA(x.i) + '.'] : []).concat(['P = VI = ' + fmt(x.v) + ' × ' + fmt(x.i) + ' = <b>' + ok + '</b>.']);
      return { en: en, ok: ok, falsas: falsas, pasos: pasos, datos: { tipo: 'P', V: x.v, I: x.i } };
    };
  }
  // I = P/V, en A o en mA.
  function poI(mili) {
    return function () {
      var x = aparato(false, mili); if (!x) return null;
      var pide = mili ? '¿Cuántos mA jala?' : '¿Qué corriente jala?';
      var en = azar([
        cap(x.a.x) + ' de ' + enW(x.p) + ' se conecta a ' + enV(x.v) + '. ' + pide,
        cap(x.a.x) + ' de ' + enW(x.p) + ' funciona a ' + enV(x.v) + '. ' + pide,
        'Conectas ' + x.a.x + ' de ' + enW(x.p) + ' a ' + enV(x.v) + '. ' + pide,
        'La etiqueta de ' + x.a.x + ' dice ' + enW(x.p) + ' y ' + enV(x.v) + '. ' + pide,
        'P = ' + enW(x.p) + ' y V = ' + enV(x.v) + '. ' + (mili ? '¿Cuánto vale I, en mA?' : '¿Cuánto vale I?')
      ]);
      var dice = mili ? enMA : enA;
      var ok = dice(x.i);
      var falsas = [
        si(x.p * x.v, { h: dice(r12(x.p * x.v)), err: 'Se divide, no se multiplica: I = ' + fr('P', 'V') + '.' }),
        si(x.v / x.p, { h: dice(r12(x.v / x.p)), err: 'Volteaste el despeje: la potencia va arriba, I = ' + fr('P', 'V') + '.' })
      ].concat(deslices(x.i, dice, 'I = ' + fr('P', 'V') + ' = ' + ok));
      if (mili) falsas.push(si(x.i, { h: con(fmt(x.i), 'mA'), err: 'Eso está en amperes: ' + enA(x.i) + ' = ' + enMA(x.i) + '.' }));
      var pasos = ['I = ' + fr('P', 'V') + ' = ' + fr(fmt(x.p), fmt(x.v)) + ' = ' + (mili ? enA(x.i) + ' = <b>' + ok + '</b>.' : '<b>' + ok + '</b>.')];
      return { en: en, ok: ok, falsas: falsas, pasos: pasos, datos: { tipo: 'I', P: x.p, V: x.v } };
    };
  }
  // De dos en dos: con la potencia y el voltaje, la resistencia (primero la corriente).
  function poR() {
    var x = aparato(true, false); if (!x) return null;
    var en = azar([
      cap(x.a.x) + ' de ' + enW(x.p) + ' se conecta a ' + enV(x.v) + '. ¿Cuánto vale su resistencia?',
      cap(x.a.x) + ' de ' + enW(x.p) + ' funciona a ' + enV(x.v) + '. ¿Cuál es su resistencia?',
      'La etiqueta de ' + x.a.x + ' dice ' + enW(x.p) + ' y ' + enV(x.v) + '. ¿Cuánto vale su resistencia?',
      'P = ' + enW(x.p) + ' y V = ' + enV(x.v) + '. ¿Cuánto vale R?'
    ]);
    var ok = enO(x.r);
    var falsas = [
      si(x.i, { h: enO(x.i), err: 'Eso es la corriente, ' + fr(fmt(x.p), fmt(x.v)) + ' = ' + enA(x.i) + '. Falta la resistencia: R = ' + fr('V', 'I') + '.' }),
      si(x.v / x.p, { h: enO(r12(x.v / x.p)), err: 'Primero la corriente, I = ' + fr('P', 'V') + '; luego R = ' + fr('V', 'I') + '.' }),
      si(x.v * x.i, { h: enO(r12(x.v * x.i)), err: 'V por I es la potencia otra vez. La resistencia es R = ' + fr('V', 'I') + '.' }),
      si(x.p / x.i, { h: enO(r12(x.p / x.i)), err: 'P entre I da el voltaje. La resistencia es R = ' + fr('V', 'I') + '.' })
    ].concat(deslices(x.r, enO, 'R = ' + ok));
    var pasos = ['Primero la corriente: I = ' + fr('P', 'V') + ' = ' + fr(fmt(x.p), fmt(x.v)) + ' = ' + enA(x.i) + '.',
      'Luego la resistencia: R = ' + fr('V', 'I') + ' = ' + fr(fmt(x.v), fmt(x.i)) + ' = <b>' + ok + '</b>.'];
    return { en: en, ok: ok, falsas: falsas, pasos: pasos, datos: { tipo: 'R', P: x.p, V: x.v } };
  }
  // De dos en dos: con el voltaje y la resistencia, la potencia (primero la corriente).
  function poPdeR() {
    var x = aparato(true, false); if (!x) return null;
    var en = azar([
      cap(x.a.x) + ' tiene una resistencia de ' + enO(x.r) + ' y se conecta a ' + enV(x.v) + '. ¿Qué potencia tiene?',
      'Conectas ' + x.a.x + ' de ' + enO(x.r) + ' a ' + enV(x.v) + '. ¿Cuántos watts consume?',
      'V = ' + enV(x.v) + ' y R = ' + enO(x.r) + '. ¿Cuánto vale P?'
    ]);
    var ok = enW(x.p);
    var falsas = [
      si(x.v * x.r, { h: enW(r12(x.v * x.r)), err: 'Primero la corriente, I = ' + fr('V', 'R') + '; luego P = VI.' }),
      si(x.i, { h: enW(x.i), err: 'Eso es la corriente, ' + fr(fmt(x.v), fmt(x.r)) + ' = ' + enA(x.i) + '. Falta P = VI.' }),
      si(x.v / x.r / x.r, { h: enW(r12(x.v / x.r / x.r)), err: 'La corriente se multiplica por el voltaje: P = VI.' }),
      si(x.i * x.r, { h: enW(r12(x.i * x.r)), err: 'I por R es el voltaje otra vez. La potencia es P = VI.' })
    ].concat(deslices(x.p, enW, 'P = ' + ok));
    var pasos = ['Primero la corriente: I = ' + fr('V', 'R') + ' = ' + fr(fmt(x.v), fmt(x.r)) + ' = ' + enA(x.i) + '.',
      'Luego la potencia: P = VI = ' + fmt(x.v) + ' × ' + fmt(x.i) + ' = <b>' + ok + '</b>.'];
    return { en: en, ok: ok, falsas: falsas, pasos: pasos, datos: { tipo: 'PdeR', V: x.v, R: x.r } };
  }
  // El voltaje: V = P/I.
  function poV() {
    var x = aparato(false, false); if (!x) return null;
    var en = azar([
      cap(x.a.x) + ' de ' + enW(x.p) + ' jala ' + enA(x.i) + '. ¿A qué voltaje está ' + conectado(x.a) + '?',
      'Por ' + x.a.x + ' de ' + enW(x.p) + ' pasan ' + enA(x.i) + '. ¿Qué voltaje tiene?',
      'P = ' + enW(x.p) + ' e I = ' + enA(x.i) + '. ¿Cuánto vale V?'
    ]);
    var ok = enV(x.v);
    var falsas = [
      si(x.p * x.i, { h: enV(r12(x.p * x.i)), err: 'Se divide: de P = VI, V = ' + fr('P', 'I') + '.' }),
      si(x.i / x.p, { h: enV(r12(x.i / x.p)), err: 'Volteaste el despeje: la potencia va arriba, V = ' + fr('P', 'I') + '.' })
    ].concat(deslices(x.v, enV, 'V = ' + fr('P', 'I') + ' = ' + ok));
    var pasos = ['De P = VI, despeja: V = ' + fr('P', 'I') + ' = ' + fr(fmt(x.p), fmt(x.i)) + ' = <b>' + ok + '</b>.'];
    return { en: en, ok: ok, falsas: falsas, pasos: pasos, datos: { tipo: 'V', P: x.p, I: x.i } };
  }
  function genPotencia(nivel) {
    nivel = nivelValido(nivel);
    var lista = nivel === 1 ? [poP(false), poI(false), poI(false)]
      : nivel === 2 ? [poR, poR, poPdeR, poV, poP(false), poI(false)]
        : [poI(true), poP(true), poR, poPdeR, poV];
    return intenta(function () { return azar(lista)(); }, 'Potencia eléctrica');
  }

  /* ==================================================================
     corriente-magnetismo · sin cuentas
     ================================================================== */
  // Cada familia arma su pregunta con su respuesta; datos dice lo que la decide, para las pruebas.
  function op(h, err) { return { h: h, err: err }; }
  var POLO = { N: 'norte', S: 'sur' };
  var IMANES = ['un imán de barra', 'un imán de herradura', 'un imán redondo', 'la aguja de una brújula'];
  // Polos: iguales se repelen; distintos se atraen.
  function mPolos() {
    var a = azar(['N', 'S']), b = azar(['N', 'S']), obj = azar(['de un imán de barra', 'de un imán de herradura', 'de un imán redondo', 'de la aguja de una brújula']);
    var otro = azar(['de otro imán', 'de un segundo imán', 'de un imán de barra']);
    var en = azar([
      'Acercas el polo ' + POLO[a] + ' ' + obj + ' al polo ' + POLO[b] + ' ' + otro + '. ¿Qué pasa?',
      'Pones frente a frente el polo ' + POLO[a] + ' ' + obj + ' y el polo ' + POLO[b] + ' ' + otro + '. ¿Qué pasa?'
    ]);
    var iguales = a === b;
    var ok = iguales ? 'Se repelen' : 'Se atraen';
    var falsas = [
      op(iguales ? 'Se atraen' : 'Se repelen', iguales ? 'Polos iguales se repelen: dos ' + (a === 'N' ? 'nortes' : 'sures') + ' se empujan.' : 'Polos distintos se atraen: un norte y un sur se jalan.'),
      op('No pasa nada', 'Los imanes sí se empujan o se jalan sin tocarse: su campo magnético llega hasta el otro.'),
      op('Depende de cuál imán es más grande', 'El tamaño cambia la fuerza, no si se atraen o se repelen: eso lo dicen los polos.')
    ];
    return { en: en, ok: ok, falsas: falsas, pasos: [iguales ? 'Polos iguales: <b>se repelen</b>.' : 'Un norte y un sur: <b>se atraen</b>.'], datos: { tipo: 'polos', a: a, b: b } };
  }
  function mQuePolos() {
    var atraen = Math.random() < 0.5, obj = azar(['Dos imanes de barra', 'Dos imanes redondos', 'Dos imanes de herradura', 'Dos agujas de brújula']);
    var en = azar([obj + ' se ' + (atraen ? 'atraen' : 'repelen') + '. ¿Qué polos están frente a frente?',
      'Acercas dos imanes y ' + (atraen ? 'se jalan' : 'se empujan') + '. ¿Qué polos quedaron frente a frente?']);
    var ok = atraen ? 'Un norte y un sur' : 'Dos nortes o dos sures';
    var falsas = [
      op(atraen ? 'Dos nortes o dos sures' : 'Un norte y un sur', atraen ? 'Polos iguales se repelen: si se atraen, son distintos.' : 'Polos distintos se atraen: si se repelen, son iguales.'),
      op(atraen ? 'Sólo dos nortes' : 'Sólo dos sures', atraen ? 'Dos nortes se repelen.' : 'También dos nortes se repelen: basta con que sean iguales.'),
      op('No se puede saber', 'Sí se puede: iguales se repelen y distintos se atraen.')
    ];
    return { en: en, ok: ok, falsas: falsas, pasos: [atraen ? 'Se atraen: polos distintos, <b>un norte y un sur</b>.' : 'Se repelen: polos iguales, <b>dos nortes o dos sures</b>.'], datos: { tipo: 'quePolos', atraen: atraen } };
  }
  // Un imán partido: cada pedazo tiene sus dos polos (no hay imanes de un solo polo).
  var NUM = { 2: 'Dos', 3: 'Tres', 4: 'Cuatro' };
  function mPartido() {
    var n = azar([2, 2, 3, 4]), obj = azar(['un imán de barra', 'un imán de herradura', 'la aguja de una brújula', 'una barra imantada']);
    var corte = { 2: azar(['por la mitad', 'en dos']), 3: 'en tres pedazos', 4: 'en cuatro pedazos' }[n];
    var en = azar(['Partes ' + obj + ' ' + corte + '. ¿Qué te queda?', 'Rompes ' + obj + ' ' + corte + '. ¿Qué tienes ahora?']);
    var ok = NUM[n] + ' imanes, cada uno con norte y sur';
    var falsas = [
      op(n === 2 ? 'Un norte suelto y un sur suelto' : 'Un norte, ' + (n === 3 ? 'un pedazo sin polos' : 'dos pedazos sin polos') + ' y un sur', 'No hay imanes de un solo polo: cada pedazo es un imán completo.'),
      op(NUM[n] + ' pedazos que ya no son imanes', 'Cada pedazo sigue siendo imán, con su norte y su sur.'),
      op('Sólo un pedazo sigue siendo imán', 'Todos los pedazos son imanes: cada uno con su norte y su sur.')
    ];
    return { en: en, ok: ok, falsas: falsas, pasos: ['Cada pedazo es un imán completo: <b>' + ok.toLowerCase() + '</b>. No hay imanes de un solo polo.'], datos: { tipo: 'partido', n: n } };
  }
  function mUnPolo() {
    var en = azar(['¿Se puede tener un imán que sólo tenga polo norte?', '¿Se puede tener un imán que sólo tenga polo sur?',
      '¿Qué dice la ley de Gauss magnética de la hoja?', '¿Existe un imán con un solo polo?']);
    var ok = 'No: todo imán tiene norte y sur';
    var falsas = [
      op('Sí, si partes un imán por la mitad', 'Al partirlo, cada pedazo vuelve a tener norte y sur.'),
      op('Sí: los imanes grandes tienen uno', 'Ningún imán tiene un solo polo, por grande que sea.'),
      op('Sí, la Tierra tiene sólo uno', 'La Tierra también tiene dos polos magnéticos.')
    ];
    return { en: en, ok: ok, falsas: falsas, pasos: ['Es la ley de Gauss magnética: <b>no hay imanes de un solo polo</b>.'], datos: { tipo: 'unPolo' } };
  }
  // Las líneas de campo salen del norte y entran por el sur.
  function mLineas() {
    var salen = Math.random() < 0.5, obj = azar(IMANES);
    var en = azar([(salen ? '¿De qué polo salen' : '¿Por qué polo entran') + ' las líneas del campo magnético de ' + obj + '?',
      'Dibujas las líneas del campo magnético de ' + obj + '. ¿' + (salen ? 'De dónde salen' : 'Por dónde entran') + '?']);
    var ok = salen ? 'Del polo norte' : 'Por el polo sur';
    var falsas = [
      op(salen ? 'Del polo sur' : 'Por el polo norte', 'Las líneas salen del norte y entran por el sur.'),
      op(salen ? 'De los dos polos' : 'Por los dos polos', 'Salen de un polo y entran por el otro: del norte al sur.'),
      op(salen ? 'Del centro del imán' : 'Por el centro del imán', 'Salen del polo norte y entran por el polo sur, no por el centro.')
    ];
    return { en: en, ok: ok, falsas: falsas, pasos: ['Las líneas <b>salen del norte y entran por el sur</b>.'], datos: { tipo: 'lineas', salen: salen } };
  }
  // La brújula se alinea con las líneas: su norte apunta hacia donde van.
  function mBrujula() {
    var polo = azar(['N', 'S']), obj = azar(['un imán de barra', 'un imán de herradura', 'un imán redondo']), lugar = azar(['junto al', 'cerca del', 'frente al']);
    var en = 'Pones una brújula ' + lugar + ' polo ' + POLO[polo] + ' de ' + obj + '. ¿Hacia dónde apunta el norte de su aguja?';
    var ok = polo === 'S' ? 'Hacia el polo sur del imán' : 'Lejos del polo norte del imán';
    var falsas = [
      op(polo === 'S' ? 'Lejos del polo sur del imán' : 'Hacia el polo norte del imán', 'El norte de la aguja y ' + (polo === 'S' ? 'el sur del imán son distintos: se atraen.' : 'el norte del imán son iguales: se repelen.')),
      op('Al norte de la Tierra, como siempre', 'Cerca de un imán, la aguja se alinea con su campo, que es más fuerte que el de la Tierra.'),
      op('Hacia el centro del imán', 'La aguja sigue las líneas del campo: salen del norte y entran por el sur.')
    ];
    return { en: en, ok: ok, falsas: falsas, pasos: [polo === 'S' ? 'Norte y sur se atraen: la aguja apunta <b>hacia el sur del imán</b>, por donde entran las líneas.' : 'Dos nortes se repelen: la aguja apunta <b>lejos del norte del imán</b>, por donde salen las líneas.'], datos: { tipo: 'brujula', polo: polo } };
  }
  function mTierra() {
    var en = azar(['Lejos de imanes y de cables, ¿por qué una brújula apunta al norte?', 'Una brújula en el campo, lejos de todo imán, apunta al norte. ¿Por qué?',
      '¿Por qué la aguja de una brújula siempre termina apuntando al norte?']);
    var ok = 'Porque la Tierra es un imán';
    var falsas = [
      op('Porque el norte es más frío', 'La temperatura no mueve la aguja: la mueve el campo magnético de la Tierra.'),
      op('Porque la aguja tiene carga eléctrica', 'La aguja no tiene carga: es un imán y se alinea con el campo de la Tierra.'),
      op('Porque la jala la gravedad', 'La gravedad jala hacia abajo, no hacia el norte.')
    ];
    return { en: en, ok: ok, falsas: falsas, pasos: ['La aguja es un imán y se alinea con el campo magnético de la Tierra: <b>la Tierra es un imán</b>.'], datos: { tipo: 'tierra' } };
  }
  // Los cuatro factores de la resistencia.
  var CAMBIOS = [
    { d: 'por otro igual, pero el doble de largo', sube: true, por: 'Más largo, más resistencia.' },
    { d: 'por otro igual, pero de la mitad de largo', sube: false, por: 'Más corto, menos resistencia.' },
    { d: 'por otro igual de largo, pero más grueso', sube: false, por: 'Más grueso, menos resistencia: la carga tiene más espacio para pasar.' },
    { d: 'por otro igual de largo, pero más delgado', sube: true, por: 'Más delgado, más resistencia: la carga tiene menos espacio para pasar.' },
    { d: 'por uno de hierro del mismo largo y grosor', sube: true, por: 'El material cuenta: el hierro conduce peor que el cobre y el aluminio.' }
  ];
  function mFactor() {
    var mat = azar(['cobre', 'aluminio']), c = azar(CAMBIOS), cable = azar(['un cable', 'un alambre']);
    var en = azar(['Cambias ' + cable + ' de ' + mat + ' ' + c.d + '. ¿Qué pasa con la resistencia?',
      'Si cambias ' + cable + ' de ' + mat + ' ' + c.d + ', ¿qué pasa con su resistencia?']);
    var ok = c.sube ? 'Aumenta' : 'Disminuye';
    var falsas = [
      op(c.sube ? 'Disminuye' : 'Aumenta', c.por),
      op('No cambia', 'La resistencia depende del material, del largo, del grosor y de la temperatura. ' + c.por),
      op('Depende del voltaje', 'La resistencia es del cable, no del voltaje que le pongas. ' + c.por)
    ];
    return { en: en, ok: ok, falsas: falsas, pasos: [c.por.replace(/\.$/, '') + ': <b>' + ok.toLowerCase() + '</b>.'], datos: { tipo: 'factor', sube: c.sube } };
  }
  function mTemperatura() {
    var calor = Math.random() < 0.5, obj = azar(['un cable de cobre', 'un alambre de aluminio', 'el filamento de un foco', 'el alambre de una parrilla']);
    var en = azar([cap(obj) + ' se ' + (calor ? 'calienta' : 'enfría') + '. ¿Qué le pasa a su resistencia?',
      '¿Qué le pasa a la resistencia de ' + obj + ' si se ' + (calor ? 'calienta' : 'enfría') + '?']);
    var ok = calor ? 'Aumenta' : 'Disminuye';
    var falsas = [
      op(calor ? 'Disminuye' : 'Aumenta', 'En un metal, más caliente, más resistencia.'),
      op('No cambia', 'La temperatura es uno de los cuatro factores: en un metal, más caliente, más resistencia.'),
      op('Se vuelve cero', 'No llega a cero: en un metal, más caliente, más resistencia; más frío, menos.')
    ];
    return { en: en, ok: ok, falsas: falsas, pasos: ['En un metal, más caliente, más resistencia: <b>' + ok.toLowerCase() + '</b>.'], datos: { tipo: 'factor', sube: calor } };
  }
  var LARGOS = [[1, 2], [2, 4], [3, 6], [5, 10], [10, 20], [2, 6], [4, 12]];
  function mCual() {
    var mat = azar(['cobre', 'aluminio']), porLargo = Math.random() < 0.5, l = azar(LARGOS), primeroCorto = Math.random() < 0.5;
    var a = porLargo ? 'uno de ' + l[0] + NB + 'm' : 'uno de 1' + NB + 'mm de grosor', b = porLargo ? 'uno de ' + l[1] + NB + 'm' : 'uno de ' + azar([2, 3, 4]) + NB + 'mm de grosor';
    var en = 'Dos cables de ' + mat + (porLargo ? ', del mismo grosor: ' : ', del mismo largo: ') + (primeroCorto ? a + ' y ' + b : b + ' y ' + a) + '. ¿Cuál tiene más resistencia?';
    // Más largo, más resistencia; más grueso, menos.
    var ok = cap(porLargo ? b : a);
    var falsas = [
      op(cap(porLargo ? a : b), porLargo ? 'Más largo, más resistencia: el de ' + l[1] + NB + 'm.' : 'Más grueso, menos resistencia: el delgado tiene más.'),
      op('Los dos igual', porLargo ? 'El largo cuenta: más largo, más resistencia.' : 'El grosor cuenta: más grueso, menos resistencia.'),
      op('Depende de la corriente', 'La resistencia es del cable, no de la corriente que pase.')
    ];
    return { en: en, ok: ok, falsas: falsas, pasos: [porLargo ? 'Más largo, más resistencia: <b>' + (porLargo ? b : a) + '</b>.' : 'Más delgado, más resistencia: <b>' + a + '</b>.'], datos: { tipo: 'cual', porLargo: porLargo } };
  }
  function mFactores() {
    var en = azar(['¿De qué depende la resistencia de un cable?', 'Según la hoja, ¿de qué factores depende la resistencia de un conductor?', '¿Qué cosas cambian la resistencia de un alambre?']);
    var ok = 'Material, largo, grosor y temperatura';
    var falsas = [
      op('Sólo del material', 'También del largo, del grosor y de la temperatura.'),
      op('Del voltaje y de la corriente', 'La resistencia es del conductor: material, largo, grosor y temperatura.'),
      op('Sólo del largo y del grosor', 'También del material y de la temperatura.')
    ];
    return { en: en, ok: ok, falsas: falsas, pasos: ['Los cuatro factores de la hoja: <b>material, largo, grosor y temperatura</b>.'], datos: { tipo: 'factores' } };
  }
  // Oersted: una corriente crea un campo magnético.
  var CABLES = ['un cable', 'un alambre de cobre', 'un cable largo y recto'];
  function mOersted() {
    var k = azar(['aguja', 'forma', 'invierte', 'apaga', 'quien', 'que']), cable = azar(CABLES);
    var en, ok, falsas, paso;
    if (k === 'aguja') {
      en = azar(['Pones una brújula junto a ' + cable + ' y haces pasar corriente por él. ¿Qué hace la aguja?',
        'Junto a ' + cable + ' hay una brújula. Conectas el cable a una pila. ¿Qué hace la aguja?']);
      ok = 'Gira: la corriente crea un campo magnético';
      falsas = [op('Nada: el cable no es un imán', 'Con corriente, el cable crea un campo magnético: lo descubrió Oersted.'),
        op('Apunta derecho hacia el cable', 'Se acomoda a lo largo de una circunferencia alrededor del cable, no hacia él.'),
        op('Sigue apuntando al norte', 'Con corriente, el campo del cable hace girar la aguja.')];
      paso = 'La corriente crea un campo magnético: la aguja <b>gira</b>. Es lo que descubrió Oersted.';
    } else if (k === 'forma') {
      en = azar(['¿Qué forma tienen las líneas del campo magnético alrededor de ' + cable + ' con corriente?',
        'Varias brújulas rodean ' + cable + ' con corriente. ¿Qué forma tienen las líneas que siguen?']);
      ok = 'Circunferencias con centro en el cable';
      falsas = [op('Rectas que salen del cable', 'Las brújulas no apuntan hacia el cable: giran alrededor de él.'),
        op('Rectas paralelas al cable', 'Rodean al cable: son circunferencias con centro en él.'),
        op('No hay líneas: el cable no es imán', 'Con corriente sí hay campo magnético: lo descubrió Oersted.')];
      paso = 'Alrededor de un cable recto, las líneas son <b>circunferencias con centro en el cable</b>.';
    } else if (k === 'invierte') {
      en = azar(['Una brújula junto a ' + cable + ' con corriente sigue una circunferencia. Si inviertes la corriente, ¿qué hace?',
        'Inviertes la corriente de ' + cable + ' que tiene una brújula al lado. ¿Qué hace la aguja?']);
      ok = 'Gira media vuelta';
      falsas = [op('Nada: el campo sigue igual', 'Si la corriente se invierte, el campo también.'),
        op('Gira un cuarto de vuelta', 'El campo se invierte: la aguja queda al revés, media vuelta.'),
        op('Vuelve a apuntar al norte', 'Eso pasa si apagas la corriente; si la inviertes, gira media vuelta.')];
      paso = 'Si la corriente se invierte, el campo también: la aguja <b>gira media vuelta</b>.';
    } else if (k === 'apaga') {
      en = azar(['Una brújula junto a ' + cable + ' con corriente sigue una circunferencia. Si apagas la corriente, ¿qué hace?',
        'Desconectas ' + cable + ' que tiene una brújula al lado. ¿Hacia dónde apunta la aguja?']);
      ok = 'Vuelve a apuntar al norte';
      falsas = [op('Se queda donde estaba', 'Sin corriente no hay campo del cable: la aguja vuelve a seguir a la Tierra.'),
        op('Gira media vuelta', 'Eso pasa si inviertes la corriente; si la apagas, vuelve al norte.'),
        op('Apunta hacia el cable', 'Sin corriente, el cable no tiene campo: la aguja vuelve al norte.')];
      paso = 'Sin corriente no hay campo del cable: la aguja <b>vuelve al norte</b>, como cualquier brújula.';
    } else if (k === 'quien') {
      en = azar(['¿Quién descubrió que una corriente mueve la aguja de una brújula?', '¿Quién descubrió, en 1820, que un cable con corriente crea un campo magnético?']);
      ok = 'Oersted';
      falsas = [op('Faraday', 'Faraday descubrió lo contrario: un imán que se mueve induce una corriente.'),
        op('Maxwell', 'Maxwell reunió todo en cuatro ecuaciones, después.'),
        op('Coulomb', 'Coulomb estudió la fuerza entre cargas quietas.')];
      paso = 'Fue <b>Oersted</b>, en 1820.';
    } else {
      en = azar(['¿Qué descubrió Oersted en 1820?', 'Oersted vio que una aguja se movía junto a un cable. ¿Qué descubrió?']);
      ok = 'Que una corriente crea un campo magnético';
      falsas = [op('Que un imán quieto induce corriente', 'Un imán quieto no induce corriente; uno que se mueve sí: eso es de Faraday.'),
        op('Que no hay imanes de un solo polo', 'Eso dice la ley de Gauss magnética.'),
        op('Que cargas iguales se repelen', 'Eso es de la ley de Coulomb.')];
      paso = 'Oersted descubrió que <b>una corriente crea un campo magnético</b>.';
    }
    return { en: en, ok: ok, falsas: falsas, pasos: [paso], datos: { tipo: 'oersted', k: k } };
  }
  // El electroimán: una bobina con corriente es un imán que se apaga.
  function mElectroiman() {
    var nucleo = azar([['un clavo', 'El clavo'], ['un tornillo', 'El tornillo'], ['una varilla', 'La varilla']]), pila = azar([1.5, 4.5, 9]);
    var k = azar(['prende', 'prende', 'apaga', 'grua']);
    var en, ok, falsas, paso;
    if (k === 'prende') {
      en = 'Enrollas un alambre forrado en ' + nucleo[0] + ' de hierro y conectas sus puntas a una pila de ' + fmt(pila) + NB + 'V. ¿Qué pasa?';
      ok = nucleo[1] + ' se vuelve un imán';
      falsas = [op(nucleo[1] + ' queda con carga eléctrica', 'No se carga: la corriente pasa por el alambre, y la bobina con corriente lo vuelve imán.'),
        op('Nada: el alambre está forrado', 'El forro sólo evita que la corriente se salga del alambre; su campo magnético sí llega al hierro.'),
        op('La pila se vuelve un imán', 'El imán es la bobina con corriente, con el hierro adentro.')];
      paso = 'Una bobina con corriente es un electroimán: <b>' + ok.toLowerCase() + '</b>.';
    } else if (k === 'apaga') {
      en = 'Un electroimán hecho con ' + nucleo[0] + ' de hierro y una pila de ' + fmt(pila) + NB + 'V levanta clips. Si desconectas la pila, ¿qué pasa?';
      ok = 'Suelta los clips: deja de ser imán';
      falsas = [op('Sigue levantando los clips', 'Sin corriente, el electroimán se apaga.'),
        op('Los levanta con más fuerza', 'Sin corriente no hay campo: deja de ser imán.'),
        op('Los clips quedan con carga eléctrica', 'Los clips no se cargan: sólo dejan de ser atraídos.')];
      paso = 'Sin corriente, el electroimán se apaga: <b>suelta los clips</b>.';
    } else {
      var carga = azar([['chatarra', 'la'], ['autos viejos', 'los'], ['láminas de hierro', 'las'], ['varillas de acero', 'las']]);
      en = 'Una grúa levanta ' + carga[0] + ' con un electroimán. ¿Cómo ' + carga[1] + ' suelta?';
      ok = 'Corta la corriente';
      falsas = [op('Le pone más corriente', 'Más corriente hace más fuerte al electroimán.'),
        op('No puede: un imán no se apaga', 'Un electroimán sí se apaga: sin corriente deja de ser imán.'),
        op('Invierte los polos de la carga', 'Basta con cortar la corriente: el electroimán se apaga.')];
      paso = 'Un electroimán se apaga sin corriente: <b>corta la corriente</b>.';
    }
    return { en: en, ok: ok, falsas: falsas, pasos: [paso], datos: { tipo: 'electroiman', k: k } };
  }
  // Faraday: un imán que se mueve dentro de una bobina induce una corriente.
  function mFaraday() {
    var k = azar(['cuando', 'quieto', 'rapido', 'saca', 'ley', 'quien']), a = azar(['un amperímetro', 'un foquito']), iman = azar(['un imán', 'un imán de barra', 'un imán redondo']);
    var en, ok, falsas, paso;
    var marca = a === 'un foquito' ? 'prende el foquito' : 'marca corriente el amperímetro';
    if (k === 'cuando') {
      en = 'Metes ' + iman + ' en una bobina conectada a ' + a + '. ¿Cuándo ' + marca + '?';
      ok = 'Mientras el imán se mueve';
      falsas = [op('Cuando el imán está quieto adentro', 'Un imán quieto no induce corriente: tiene que moverse.'),
        op('Siempre que el imán esté cerca', 'Cerca y quieto no basta: el campo tiene que cambiar.'),
        op('Nunca: un imán no da corriente', 'Un imán que se mueve sí induce corriente: es la ley de Faraday.')];
      paso = 'Un campo que cambia induce corriente: <b>mientras el imán se mueve</b>.';
    } else if (k === 'quieto') {
      en = 'Dejas ' + iman + ' quieto dentro de una bobina conectada a ' + a + '. ¿Qué pasa?';
      ok = a === 'un foquito' ? 'Nada: el foquito no prende' : 'Nada: el amperímetro marca cero';
      falsas = [op('Pasa una corriente constante', 'Un imán quieto no induce corriente: tiene que moverse.'),
        op('La corriente crece con el tiempo', 'Quieto, el campo no cambia: no hay corriente.'),
        op('Pasa más corriente que al meterlo', 'Sólo hay corriente mientras el imán se mueve.')];
      paso = 'Un imán quieto no induce corriente: <b>no pasa nada</b>.';
    } else if (k === 'rapido') {
      en = 'Mueves ' + iman + ' dentro de una bobina con ' + a + ', cada vez más rápido. ¿Qué pasa con la corriente?';
      ok = 'Aumenta';
      falsas = [op('Disminuye', 'Más rápido cambia el campo, más corriente.'), op('No cambia', 'La corriente depende de qué tan rápido cambia el campo.'),
        op('Desaparece', 'Mientras se mueva, hay corriente; más rápido, más.')];
      paso = 'Mientras más rápido cambia el campo, más corriente: <b>aumenta</b>.';
    } else if (k === 'saca') {
      en = 'Al meter ' + iman + ' en una bobina, el amperímetro marca corriente hacia un lado. ¿Qué marca al sacarlo?';
      ok = 'Corriente hacia el otro lado';
      falsas = [op('Corriente hacia el mismo lado', 'Al sacarlo, el campo cambia al revés: la corriente también.'),
        op('Nada: sólo marca al meterlo', 'Al sacarlo el imán también se mueve: hay corriente.'),
        op('El doble de corriente', 'Lo que cambia es el sentido: va hacia el otro lado.')];
      paso = 'Al sacarlo, el campo cambia al revés: <b>la corriente va hacia el otro lado</b>.';
    } else if (k === 'ley') {
      en = azar(['¿Qué dice la ley de Faraday?', 'La ley de inducción de Faraday dice que…']);
      ok = 'Un campo que cambia induce una corriente';
      falsas = [op('Una corriente crea un campo magnético', 'Eso es lo que descubrió Oersted.'),
        op('No hay imanes de un solo polo', 'Eso dice la ley de Gauss magnética.'), op('Polos iguales se repelen', 'Eso es de los imanes, no de la inducción.')];
      paso = 'La ley de Faraday: <b>un campo magnético que cambia induce una corriente</b>.';
    } else {
      en = azar(['¿Quién descubrió que un imán que se mueve dentro de una bobina induce una corriente?', '¿De quién es la ley de inducción: un campo que cambia induce una corriente?']);
      ok = 'Faraday';
      falsas = [op('Oersted', 'Oersted descubrió lo contrario: una corriente crea un campo magnético.'),
        op('Ohm', 'Ohm relacionó el voltaje, la corriente y la resistencia.'), op('Coulomb', 'Coulomb estudió la fuerza entre cargas.')];
      paso = 'Fue <b>Faraday</b>: es la ley de inducción.';
    }
    return { en: en, ok: ok, falsas: falsas, pasos: [paso], datos: { tipo: 'faraday', k: k, a: a } };
  }
  // El motor y el generador.
  var CON_MOTOR = ['una licuadora', 'un ventilador', 'una lavadora', 'un taladro', 'una batidora', 'una aspiradora', 'un coche eléctrico', 'un elevador'];
  var CON_GENERADOR = ['el dinamo de una bicicleta', 'una planta hidroeléctrica', 'un aerogenerador', 'la planta de luz de un hospital', 'una linterna de manivela'];
  var MOTOR = 'Un motor: electricidad → movimiento';
  var GENERADOR = 'Un generador: movimiento → electricidad';
  function mMaquina() {
    var esMotor = Math.random() < 0.55, cosa = azar(esMotor ? CON_MOTOR : CON_GENERADOR);
    var en = azar(['¿Qué máquina lleva ' + cosa + ', y qué convierte?', '¿Qué trae ' + cosa + ': un motor o un generador?']);
    var ok = esMotor ? MOTOR : GENERADOR;
    var falsas = [
      op(esMotor ? GENERADOR : MOTOR, esMotor ? 'Lo que hace es moverse con la electricidad: eso es un motor.' : 'Lo que hace es dar electricidad con el movimiento: eso es un generador.'),
      op(esMotor ? 'Un motor: movimiento → electricidad' : 'Un generador: electricidad → movimiento', 'El motor convierte la electricidad en movimiento; el generador, el movimiento en electricidad.'),
      op('Una pila: guarda la electricidad', 'Una pila guarda energía; aquí hay algo que gira.')
    ];
    return { en: en, ok: ok, falsas: falsas, pasos: [esMotor ? 'Usa la electricidad para moverse: <b>un motor</b>.' : 'Usa el movimiento para dar electricidad: <b>un generador</b>.'], datos: { tipo: 'maquina', motor: esMotor } };
  }
  function mQueHace() {
    var esMotor = Math.random() < 0.5;
    var en = esMotor ? azar(['¿Qué hace un motor eléctrico?', '¿Qué convierte un motor eléctrico?']) : azar(['¿Qué hace un generador eléctrico?', '¿Qué convierte un generador eléctrico?']);
    var ok = esMotor ? 'Convierte electricidad en movimiento' : 'Convierte movimiento en electricidad';
    var falsas = [
      op(esMotor ? 'Convierte movimiento en electricidad' : 'Convierte electricidad en movimiento', esMotor ? 'Eso hace el generador.' : 'Eso hace el motor.'),
      op('Guarda electricidad, como una pila', 'No la guarda: la convierte.'),
      op('Convierte calor en electricidad', esMotor ? 'Un motor usa la electricidad para moverse.' : 'Un generador usa el movimiento: algo lo hace girar.')
    ];
    return { en: en, ok: ok, falsas: falsas, pasos: [esMotor ? 'El motor <b>convierte la electricidad en movimiento</b>.' : 'El generador <b>convierte el movimiento en electricidad</b>.'], datos: { tipo: 'queHace', motor: esMotor } };
  }
  function mBase() {
    var esMotor = Math.random() < 0.5;
    var en = esMotor ? '¿En qué se basa un motor eléctrico?' : azar(['¿En qué ley se basa un generador eléctrico?', '¿En qué se basa un generador eléctrico?']);
    var ok = esMotor ? 'Una corriente crea un campo magnético' : 'La ley de Faraday';
    var falsas = esMotor ? [op('Un imán quieto induce corriente', 'Un imán quieto no induce corriente.'), op('La ley de Coulomb', 'El motor no usa cargas quietas: usa una bobina con corriente entre imanes.'),
      op('No hay imanes de un solo polo', 'Eso es la ley de Gauss magnética.')]
      : [op('La ley de Ohm', 'La ley de Ohm no dice cómo se produce la corriente.'), op('La ley de Coulomb', 'Coulomb es la fuerza entre cargas quietas.'),
        op('La ley de Gauss magnética', 'Gauss magnética dice que no hay imanes de un solo polo.')];
    return { en: en, ok: ok, falsas: falsas, pasos: [esMotor ? 'La bobina con corriente se vuelve imán y los imanes la hacen girar: <b>una corriente crea un campo magnético</b>.' : 'Una bobina que gira entre imanes: <b>la ley de Faraday</b>.'], datos: { tipo: 'base', motor: esMotor } };
  }
  function mMaxwell() {
    var en = azar(['¿Quién reunió la electricidad y el magnetismo en cuatro ecuaciones?', '¿Quién unió la electricidad y el magnetismo en una sola teoría?']);
    return {
      en: en, ok: 'Maxwell',
      falsas: [op('Oersted', 'Oersted descubrió que una corriente crea un campo magnético.'), op('Faraday', 'Faraday descubrió la inducción.'), op('Ohm', 'Ohm relacionó el voltaje con la corriente.')],
      pasos: ['<b>Maxwell</b> reunió todo en cuatro ecuaciones: el electromagnetismo.'], datos: { tipo: 'maxwell' }
    };
  }
  var MAG = {
    1: [mPolos, mPolos, mQuePolos, mPartido, mUnPolo, mLineas, mBrujula, mBrujula, mTierra, mFactor, mFactor, mTemperatura, mCual, mCual, mFactores],
    2: [mOersted, mOersted, mElectroiman, mElectroiman, mFaraday, mFaraday, mPolos, mPartido, mBrujula, mFactor, mCual],
    3: [mMaquina, mMaquina, mQueHace, mBase, mMaxwell, mOersted, mFaraday, mElectroiman, mPolos, mBrujula, mFactor, mCual, mTemperatura]
  };
  function genMagnetismo(nivel) {
    nivel = nivelValido(nivel);
    return intenta(function () { return azar(MAG[nivel])(); }, 'Magnetismo', 'Elige la correcta');
  }

  M.GENERADORES['corriente-ohm'] = genOhm;
  M.GENERADORES['corriente-potencia'] = genPotencia;
  M.GENERADORES['corriente-magnetismo'] = genMagnetismo;

  // Para las pruebas: los formatos y el filtro de lo ya resuelto.
  M.corriente = {
    fmt: fmt, exacto: exacto, repite: repite, cantidades: cantidades, huella: huella, claveTexto: claveTexto, clave: clave,
    APARATOS: APARATOS, VOLTS: VOLTS,
    YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA
  };
})();
