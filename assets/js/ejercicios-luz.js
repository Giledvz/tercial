/*
 * ejercicios-luz.js — Física, semana 19: «La luz». Generadores para la práctica sin fin y el reto
 * relámpago.
 *
 * Se carga después de ejercicios-motor.js y ejercicios-fisica.js: usa los ayudantes de M.fisica (armar,
 * azar…). Cuatro generadores, con tres niveles cada uno. Sale de la hoja de Gil «Física 11» (la luz va en
 * línea recta a 300,000 km/s, las leyes de la reflexión, la refracción, el prisma y el espectro) y de lo que
 * la lección añade: c = 3 × 10⁸ m/s, d = ct, c = λf, el índice n = c/v y el espejo plano. Sin la ley de Snell
 * con cuentas: la refracción se pregunta por su dirección (se acerca o se aleja de la normal) y por la
 * rapidez, v = c/n. Nunca se pide un ángulo de salida a un medio de menos índice que pase de la reflexión
 * total interna: la lección no la ve.
 *
 *   luz-rapidez     t = d/c y d = ct; c = λf.
 *                   1 · cuánto tarda la luz de la Luna o de un planeta, la señal de un satélite o del
 *                       James Webb, la luz de un relámpago, de un faro o de un avión, con d en m; la
 *                       distancia, por el tiempo; λ = c/f y f = c/λ, en Hz y m (radio, TV, 4G y 5G,
 *                       wifi, radares, colores, infrarrojo, ultravioleta, rayos X y gamma)
 *                   2 · con km y c = 300,000 km/s; cuántos km recorre en tanto tiempo; λ con la
 *                       frecuencia en kHz, MHz o GHz; f con λ en cm o en m
 *                   3 · ida y vuelta (el láser a la Luna; el radar a un auto, un avión, un satélite, Venus
 *                       o Marte); con minutos, del Sol o de la Tierra a un planeta; cuántas vueltas le da
 *                       a la Tierra; λ en cm o en nm
 *   luz-reflexion   θr = θi, los dos desde la normal; el espejo plano.
 *                   1 · el ángulo de reflexión; el de incidencia, si te dan el ángulo con el espejo; a qué
 *                       distancia está la imagen en un espejo plano; desde dónde se miden, la normal, la
 *                       reflexión difusa
 *                   2 · el ángulo entre el rayo incidente y el reflejado (y al revés); caminar hacia el
 *                       espejo o alejarse; dónde está el espejo, por la imagen
 *                   3 · con el ángulo con el espejo, el ángulo entre los rayos; el reflejado con el espejo;
 *                       con qué rapidez se acerca tu imagen; los espejos curvos: la parábola y la elipse
 *   luz-refraccion  n = c/v y v = c/n; se acerca o se aleja de la normal; el prisma.
 *                   1 · se acerca, se aleja o no se desvía (aire, agua, vidrio y diamante); en qué
 *                       material va más lenta; v = c/n y n = c/v
 *                   2 · el ángulo adentro es mayor o menor (con su índice); cuánto tarda la luz en una
 *                       fibra óptica; qué color se desvía más en un prisma; v en km/s
 *                   3 · cuánto tarda de más en la fibra; qué distancia recorre adentro de un material; n
 *                       con v en km/s; con qué ángulo sale de un bloque de caras paralelas; en cuál de
 *                       dos materiales va más rápida, y a cuánto; el largo de una fibra
 *   luz-espectro    las regiones del espectro, de menor a mayor λ; todas van a c; f = c/λ.
 *                   1 · en qué región cae una λ; cuál de cuatro tiene mayor o menor λ o f; qué va más
 *                       rápido en el vacío
 *                   2 · la frecuencia de una luz, con λ en nm; en qué región cae una f; si f se duplica,
 *                       qué pasa con λ; cuál de cuatro tiene mayor o menor λ o f
 *                   3 · ordenar tres regiones; λ en nm o en cm; qué pasa con λ y con la rapidez si f
 *                       cambia
 *
 * Números para hacer de cabeza: cada número del enunciado y de la respuesta tiene a lo más tres cifras
 * significativas, y las potencias de 10 se dividen restando exponentes. Distancias y frecuencias de verdad:
 * Marte entre 5.5 × 10¹⁰ m y 4 × 10¹¹ m de la Tierra, la Estación Espacial a 420 km, la radio AM de 600 a
 * 1,500 kHz, el wifi a 5 y 6 GHz, la luz visible de 400 a 750 nm… Cada opción falsa es un error real, con
 * su explicación: multiplicar en vez de dividir, la fracción volteada, el 300,000 de km/s con metros,
 * sumar exponentes al dividir, olvidar el prefijo o la ida y vuelta, medir desde el espejo, v = c · n, la
 * región vecina… Si un error no da un número limpio, no se ofrece.
 * Lo que la lección ya resuelve no sale aquí: ver YA_RESUELTOS. M.luz queda expuesto para las pruebas.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var azar = F.azar;
  var NB = ' ';
  var MENOS = F.MENOS;
  var C = 3e8;      // m/s
  var CKM = 3e5;    // km/s

  /* ---------- Números y textos ---------- */
  function r12(x) { return x === 0 ? 0 : Number(x.toPrecision(12)); }
  // Punto decimal, coma de miles, signo menos tipográfico.
  function fmt(x) {
    var r = r12(x);
    if (r === 0) r = 0;
    var s = Math.abs(r).toFixed(9).replace(/\.?0+$/, '');
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (r < 0 ? MENOS : '') + p.join('.');
  }
  function cifras(x) { return Math.abs(r12(x)).toExponential(10).split('e')[0].replace('.', '').replace(/0+$/, '').length; }
  // Un número limpio: positivo y con a lo más tres cifras significativas.
  function limpio(x) { return isFinite(x) && x > 0 && cifras(x) <= 3; }
  function si(x, falsa) { return limpio(x) ? falsa : null; }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function b(s) { return '<b>' + s + '</b>'; }
  function sub(s) { return '<sub>' + s + '</sub>'; }

  // Las potencias de 10, como en el pizarrón: 3 × 10⁸, 1.5 × 10¹¹, 10⁻⁹. La mantisa va de 1 a 10.
  function partes(x) {
    var r = r12(Math.abs(x)), e = Math.floor(Math.log10(r)), m = r12(r / Math.pow(10, e));
    if (m >= 10) { m = r12(m / 10); e++; }
    if (m < 1) { m = r12(m * 10); e--; }
    return { m: m, e: e };
  }
  function pot(e) { return '10<sup>' + (e < 0 ? MENOS + (-e) : e) + '</sup>'; }
  function sci(x) { var p = partes(x); return p.e === 0 ? fmt(p.m) : (p.m === 1 ? '' : fmt(p.m) + NB + '×' + NB) + pot(p.e); }
  // Un número: con su potencia de 10 si es muy grande (un millón o más) o muy chico (menos de 0.001).
  function num(x) { var a = Math.abs(r12(x)); return a >= 1e-3 && a < 1e6 ? fmt(x) : sci(x); }
  function con(x, u) { return num(x) + NB + u; }
  function conSci(x, u) { return sci(x) + NB + u; }
  function g(x) { return fmt(x) + '°'; }
  var CS = conSci(C, 'm/s');
  var TI = 'θ' + sub('i'), TR = 'θ' + sub('r');
  // Un número con potencia de 10 va entre paréntesis cuando se divide o se multiplica por otro.
  function pp(s) { return /×/.test(s) ? '(' + s + ')' : s; }
  // Para dividir de cabeza: «2.1 ÷ 3 = 0.7 y 10¹¹ ÷ 10⁸ = 10³» (y, si hace falta, «0.5 × 10⁻¹² = 5 × 10⁻¹³»).
  // Sólo cuando los dos traen potencia de 10.
  function deCabezaDiv(x, y) {
    var a = partes(x), c = partes(y), q = r12(a.m / c.m), e = a.e - c.e;
    if (a.e === 0 || c.e === 0) return [];
    var s = fmt(a.m) + ' ÷ ' + fmt(c.m) + ' = ' + fmt(q) + ' y ' + pot(a.e) + ' ÷ ' + pot(c.e) + ' = ' + pot(e);
    if (q < 1 || q >= 10) s += ': ' + fmt(q) + ' × ' + pot(e) + ' = ' + sci(q * Math.pow(10, e));
    return ['De cabeza: ' + s + '.'];
  }

  /* ---------- Lo que ya está resuelto en la lección no sale aquí ----------
     Huella de un ejercicio: las cantidades con unidad de su enunciado y de su respuesta, ordenadas y
     unidas con «|»: «L:9e10|t:3e2». Las clases son L longitud en m (los km, cm, mm y nm pasan a m), t tiempo
     en s (los min, ms y ns pasan a s), v rapidez en m/s (los km/s pasan a m/s), f frecuencia en Hz (los kHz,
     MHz y GHz pasan a Hz), a ángulo en grados y n índice de refracción («n = 1.5»). Cada número se escribe
     con un entero sin ceros al final y su exponente de 10, y las potencias de 10 cuentan: 1.5 × 10¹¹ m →
     «L:15e10»; 300,000 km/s → «v:3e8»; 2.4 GHz → «f:24e8»; 12.5 cm → «L:125e-3»; 65° → «a:65e0»; n = 1.5 →
     «n:15e-1». No cuentan los números sin unidad (las vueltas, las veces). Una entrada junta todo lo que se
     dice de un mismo problema, con sus respuestas (y los «así no» de la lección); puede traer de más, nunca
     de menos. Un ejercicio de aquí la repite si todas sus cantidades (datos y respuesta) están en ella, o si
     sus datos (dos o más, de dos clases distintas) están en ella aunque pregunte otra cosa. Una pregunta sin
     cantidades se compara por su texto: «texto:<enunciado en minúsculas, sin etiquetas>».
     M.luz.huella('<enunciado>', '<respuesta>') la arma; para la lección lo hace
     scratch/semana-19/luz-huellas.mjs. */
  var YA_RESUELTOS = [
    // La idea central y la regla: 300,000 km cada segundo; c = 3 × 10⁸ m/s; 300,000 km/s = 3 × 10⁸ m/s
    // (es multiplicar por 1,000). Cuidado: 3 × 10⁵ km/s, no m/s.
    'L:3e8|v:3e5|v:3e8|v:3e8|v:3e8|v:3e8',
    // El Sol: 1.5 × 10¹¹ m, 500 s. La Luna: 3.84 × 10⁸ m, 1.28 s.
    'L:15e10|t:5e2|v:3e8', 'L:384e6|t:128e-2|v:3e8',
    // La radio FM: 100 MHz = 10⁸ Hz, λ = 3 m. El horno de microondas: 2,450 MHz, λ ≈ 0.12 m, unos 12 cm.
    'L:3e0|f:1e8|f:1e8|v:3e8', 'L:12e-2|L:12e-2|f:245e7|f:245e7|v:3e8',
    // 1 nm = 10⁻⁹ m; la luz visible, de 400 a 750 nm.
    'L:1e-9|L:1e-9', 'L:4e-7|L:75e-8',
    // La escena de la reflexión: llega a 20°, 40° y 60° y sale igual; desde el espejo serían 70°, 50° y 30°.
    'a:2e1|a:2e1|a:3e1|a:4e1|a:4e1|a:5e1|a:6e1|a:6e1|a:7e1',
    // Si forma 25° con el espejo, θi = 90° − 25° = 65° (no 25°), y sale con 65°: en la regla, en el
    // Cuidado y en su pantalla.
    'a:25e0|a:25e0|a:25e0|a:25e0|a:25e0|a:65e0|a:65e0|a:65e0|a:65e0|a:9e1|a:9e1|a:9e1',
    // Cuidado: si llega a 40°, sale a 40°, no a 50° (así no: llega a 40°, sale a 50°).
    'a:4e1|a:4e1|a:4e1|a:4e1|a:4e1|a:5e1|a:5e1',
    // El espejo plano: a 1 m del espejo, la imagen 1 m detrás, a 2 m de ti.
    'L:1e0|L:1e0|L:2e0',
    // La escena de la refracción, con el vidrio de n = 1.5 (c/n = 2 × 10⁸ m/s): de frente, 0°; a 30°,
    // adentro ≈ 19° y sale a 30°; a 50°, adentro ≈ 31° y sale a 50°.
    'a:0e0|n:15e-1|v:2e8|v:3e8', 'a:19e0|a:3e1|a:3e1|n:15e-1|v:2e8|v:3e8', 'a:31e0|a:5e1|a:5e1|n:15e-1|v:2e8|v:3e8',
    // La regla y el Cuidado: n = 1.5, v = 3 × 10⁸ / 1.5 = 2 × 10⁸ m/s; así no: 4.5 × 10⁸ m/s.
    'n:15e-1|v:2e8|v:2e8|v:3e8|v:45e7',
    // La tabla: el agua, n ≈ 1.33 y ≈ 2.26 × 10⁸ m/s; el diamante, n ≈ 2.42 y ≈ 1.24 × 10⁸ m/s.
    'n:133e-2|v:226e6|v:3e8', 'n:242e-2|v:124e6|v:3e8',
    // Ejemplo 1: la fibra del Atlántico, 6,000 km = 6,000,000 m = 6 × 10⁶ m, n = 1.5: v = 2 × 10⁸ m/s,
    // t = 0.03 s (en el vacío, 0.02 s).
    'L:6e6|L:6e6|L:6e6|L:6e6|n:15e-1|t:2e-2|t:3e-2|t:3e-2|v:2e8|v:3e8',
    // Ejemplo 2: el wifi a 2.4 GHz = 2.4 × 10⁹ Hz: λ = 0.125 m = 12.5 cm, microondas.
    'L:125e-3|L:125e-3|f:24e8|f:24e8|v:3e8'
  ];
  // La hoja de Gil «Física 11» (examenes-pdf/fisica-11.html) no trae problemas con números de óptica: sólo
  // la teoría (la rapidez de 300,000 km/s, las dos leyes de la reflexión, la refracción, el prisma y la
  // tabla del espectro). Si un día los trae, sus huellas van aquí.
  var DE_LA_HOJA = [];
  // La tarea del cuaderno (examenes-pdf/tarea-luz.html): las huellas de sus 151 ejercicios.
  var EN_LA_TAREA = [
    'L:125e-4', 'L:125e-8|f:24e13', 'L:125e-9|f:24e14', 'L:125e0|f:24e5', 'L:12e-9|f:25e15', 'L:12e1|f:25e5',
    'L:135e4|t:9e-3', 'L:135e7|t:45e-1', 'L:13e-1|L:26e-1', 'L:155e-8|L:155e-8', 'L:15e-10|f:2e17',
    'L:15e-1|n:12e-1|t:6e-9', 'L:15e-3|f:2e10', 'L:15e2|f:2e5', 'L:1e-12', 'L:1e-5',
    'L:1e-9|L:65e-5|L:65e-5|L:65e-8|L:65e-8|L:65e-8', 'L:1e0|n:24e-1|t:8e-9', 'L:21e4|t:14e-4',
    'L:24e-1|L:3e0|L:9e-1', 'L:24e-7|f:125e12', 'L:25e-12|f:12e18', 'L:25e-13|f:12e19', 'L:25e-2|f:12e8',
    'L:25e-3|f:12e9', 'L:25e-7|f:12e13', 'L:25e1', 'L:27e6|L:27e6', 'L:27e8|t:9e0', 'L:27e9|t:9e1', 'L:2e-11',
    'L:2e-3|f:15e10', 'L:2e-8|f:15e15', 'L:2e0', 'L:33e3|t:22e-5', 'L:33e7|t:11e-1', 'L:357e5|t:238e-3',
    'L:35e-2|L:7e-1', 'L:365e-9', 'L:36e3|n:15e-1|t:18e-5', 'L:375e-2|f:8e7', 'L:39e0|t:26e-8', 'L:42e10|t:14e2',
    'L:42e3|L:84e3|t:28e-5', 'L:45e-8|L:45e-8|L:68e-8', 'L:486e10', 'L:48e10|t:16e2', 'L:48e5|L:48e5',
    'L:4e-11|f:75e17', 'L:4e-2|f:75e8', 'L:4e-3|f:75e9', 'L:4e-8|f:75e14', 'L:4e-9|f:75e15', 'L:52e-8|L:52e-8',
    'L:532e-9', 'L:54e-2|n:15e-1|t:27e-10', 'L:54e0|t:36e-8', 'L:54e4|n:15e-1|t:27e-4|t:9e-4', 'L:54e6|t:18e-2',
    'L:585e4|t:39e-3', 'L:589e-9', 'L:5e-12|f:6e19', 'L:65e4|L:65e4', 'L:666e8|t:222e0', 'L:66e3|t:44e-5',
    'L:66e4|t:22e-4', 'L:69e9|t:23e1', 'L:6e-1|n:125e-2|t:25e-10', 'L:6e-3|n:15e-1|t:3e-11', 'L:6e2|t:2e-6',
    'L:6e9|t:4e1', 'L:72e2|t:24e-3|t:24e-6', 'L:756e9|t:252e1', 'L:75e-11|f:4e17', 'L:75e-3|f:4e9', 'L:75e-8',
    'L:81e11|t:27e3', 'L:857e-9|f:35e13', 'L:85e-2|L:85e-2', 'L:8e-11|L:8e-11', 'L:8e-1|f:375e6',
    'L:8e2|n:15e-1|t:4e-6', 'L:93e6|t:31e-2', 'L:94e-8', 'L:96e4|t:32e-4', 'L:99e10|t:33e2', 'a:122e0|a:29e0|a:61e0',
    'a:124e0|a:62e0', 'a:12e0|a:12e0', 'a:144e0|a:18e0', 'a:14e0|a:76e0', 'a:19e0|a:19e0|a:19e0|a:71e0',
    'a:23e0|a:23e0', 'a:23e0|a:67e0', 'a:26e0|a:52e0', 'a:28e0|a:62e0', 'a:33e0|a:66e0',
    'a:34e0|a:34e0|a:34e0|a:56e0|a:9e1', 'a:37e0|a:37e0', 'a:37e0|a:53e0', 'a:38e0|a:76e0', 'a:41e0|a:49e0',
    'a:45e0|a:9e1', 'a:47e0|a:94e0', 'a:58e0|a:58e0', 'a:71e0|a:71e0', 'a:81e0|a:9e0', 'a:86e0|a:86e0',
    'f:134e4|f:134e4', 'f:58e8|f:58e8', 'f:897e5|f:897e5', 'n:125e-2|v:24e7', 'n:12e-1|v:25e7', 'n:131e-2',
    'n:133e-2|v:225e6', 'n:136e-2', 'n:146e-2|v:205e6', 'n:147e-2', 'n:154e-2|v:195e6', 'n:158e-2|v:19e7',
    'n:162e-2|v:185e6', 'n:167e-2|v:18e7', 'n:177e-2|v:169e6|v:531e6', 'n:22e-1|v:136e6',
    'texto:acomoda de menor a mayor longitud de onda: las microondas del wifi, la luz verde, los rayos x de una radiografía y el infrarrojo de un control remoto.',
    'texto:después de la lluvia aparece un arcoíris. al cruzar las gotas, ¿qué color se desvió más: el rojo o el violeta?',
    'texto:en el cofre de una ambulancia, la palabra ambulancia está escrita al revés. ¿por qué?',
    'texto:en el sol hay explosiones enormes, pero su ruido nunca nos llega. ¿por qué su luz sí?',
    'texto:en un acuario, un láser cruza inclinado del vidrio al agua. ¿se acerca o se aleja de la normal?',
    'texto:en un arcoíris, ¿qué hace el papel del prisma?',
    'texto:en un lago sin viento ves las montañas reflejadas, y con olas ya no. ¿por qué?',
    'texto:escribes tu nombre en una hoja y lo pones frente a un espejo. ¿cómo se ve en la imagen?',
    'texto:la luz que rebota en un pez sale del agua al aire, inclinada. ¿hacia dónde se desvía?',
    'texto:las ondas de radio tienen la menor frecuencia del espectro. ¿tienen también la menor longitud de onda?',
    'texto:metes un lápiz inclinado en un vaso con agua y parece quebrado. ¿qué lo quiebra?',
    'texto:ordena de más a menos, según cuánto los desvía un prisma: el verde, el rojo y el violeta.',
    'texto:te alejas de un espejo plano. ¿tu imagen se hace más chica que tú?',
    'texto:un compañero dice que los rayos x van más lento que las ondas de radio porque vibran más. ¿tiene razón?',
    'texto:un láser llega a un bloque de vidrio de frente, justo por la normal. ¿se desvía?',
    'texto:un rayo de sol pasa inclinado del aire al agua de una alberca. ¿se acerca o se aleja de la normal?',
    'texto:un rayo gamma y una onda de radio salen al mismo tiempo de una estrella lejana. ¿cuál llega primero a la tierra?',
    'texto:un rayo sale inclinado de un diamante al aire. ¿hacia dónde se desvía?',
    'texto:«cuando la luz del sol pasa del aire al agua de un lago, se aleja de la normal.»',
    'texto:«la luz roja sale de un prisma más desviada que la violeta.»',
    'texto:¿cuál vibra más veces por segundo: la luz ultravioleta que te broncea o la luz roja de un semáforo?',
    'texto:¿por qué la pantalla de un cine es rugosa y no un espejo?',
    'texto:¿qué pensaba isaac newton que era la luz? ¿y christian huygens?',
    'texto:¿qué región queda junto al violeta, del lado de menor longitud de onda? ¿y junto al rojo, del otro lado?',
    'v:186e6|v:186e6', 'v:225e6|v:225e6', 'v:24e7|v:24e7'
  ];

  function clave(x) {
    var s = Math.abs(r12(x)).toExponential(10).split('e');
    var dig = s[0].replace('.', '').replace(/0+$/, '') || '0';
    return dig + 'e' + (Number(s[1]) - (dig.length - 1));
  }
  function plano(html) {
    return String(html || '').replace(/<svg[\s\S]*?<\/svg>/g, ' ')
      .replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<\/?sub>/g, '').replace(/<[^>]+>/g, ' ')
      .replace(/[  ]/g, ' ').replace(/−/g, '-').replace(/\s+/g, ' ');
  }
  var UNIDADES = {
    'km/s': ['v', 1000], 'm/s': ['v', 1],
    GHz: ['f', 1e9], MHz: ['f', 1e6], kHz: ['f', 1e3], Hz: ['f', 1],
    km: ['L', 1000], m: ['L', 1], cm: ['L', 0.01], mm: ['L', 1e-3], nm: ['L', 1e-9],
    min: ['t', 60], s: ['t', 1], ms: ['t', 1e-3], ns: ['t', 1e-9]
  };
  var NUM = '(\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)';
  // «3 × 10^8 m/s», «10^8 Hz», «1,500 nm»: el número (con su potencia de 10, si la trae) y su unidad.
  var RE = new RegExp('(?<![\\d.,^])(?:' + NUM + '(?: × 10\\^(-?\\d+))?|10\\^(-?\\d+)) ?' +
    '(km/s|m/s|GHz|MHz|kHz|Hz|km|cm|mm|nm|min|ms|ns|m|s)(?![\\wÀ-ɏ·/²³^])', 'g');
  var RE_GRADOS = /(?<![\d.,])(\d+(?:\.\d+)?)°/g;
  // «n = 1.5», pero no «c/n = 2 × 10⁸» ni una fracción aplanada («c n = 3 × 10⁸»).
  var RE_INDICE = /(?<![\w/])n [=≈] (\d+(?:\.\d+)?)(?!\d|\.\d| ×)/g;
  // Las cantidades con unidad de un texto: ['L:9e10', 't:3e2', 'a:35e0', 'n:15e-1', …]. Los pasos nunca
  // entran aquí, sólo el enunciado y la respuesta.
  function cantidades(html) {
    var t = plano(html), out = [], m;
    RE.lastIndex = 0;
    while ((m = RE.exec(t))) {
      var d = UNIDADES[m[4]];
      var x = m[1] !== undefined ? Number(m[1].replace(/,/g, '')) * (m[2] !== undefined ? Math.pow(10, Number(m[2])) : 1)
        : Math.pow(10, Number(m[3]));
      out.push(d[0] + ':' + clave(r12(x * d[1])));
    }
    RE_GRADOS.lastIndex = 0;
    while ((m = RE_GRADOS.exec(t))) out.push('a:' + clave(Number(m[1])));
    RE_INDICE.lastIndex = 0;
    while ((m = RE_INDICE.exec(t))) out.push('n:' + clave(Number(m[1])));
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
  function arma(p, tema) {
    return F.armar(p.en, p.ok, limpia(p.falsas), {
      ask: 'Resuelve', tema: tema, pasos: p.pasos, texto: true, datos: p.datos
    });
  }
  // De cabeza: cada número del enunciado y de la respuesta, con a lo más tres cifras significativas (los
  // exponentes de las potencias de 10 no cuentan).
  function deCabeza(q) {
    var t = plano(q.en + ' ' + q.ok).replace(/\^-?\d+/g, ' ');
    var nums = t.match(/\d[\d,]*(?:\.\d+)?/g) || [];
    return nums.every(function (n) {
      var s = n.replace(/,/g, '').replace('.', '').replace(/^0+/, '').replace(/0+$/, '');
      return s.length <= 3;
    });
  }
  function intenta(fn, tema) {
    var p = null, respaldo = null;
    for (var i = 0; i < 2000; i++) {
      var q = fn();
      if (!q || !deCabeza(q) || !suficientes(q)) continue;
      if (!repite(q)) { p = q; break; }
      respaldo = respaldo || q;
    }
    return arma(p || respaldo, tema);
  }
  function nivelValido(n) { return n === 2 || n === 3 ? n : 1; }
  // Los errores de potencia de 10: diez veces más o diez veces menos.
  function deslices(x, u, bien) {
    return [
      si(x * 10, { h: con(x * 10, u), err: 'Revisa la cuenta: ' + bien + '.' }),
      si(x / 10, { h: con(x / 10, u), err: 'Revisa la cuenta: ' + bien + '.' })
    ];
  }
  // Una pregunta de opciones de texto: la correcta y sus falsas, cada una con su explicación.
  function deTexto(en, ok, falsas, pasos, datos) {
    return { en: en, ok: ok, falsas: falsas.map(function (f) { return { h: f[0], err: f[1] }; }), pasos: pasos, datos: datos || { tipo: 'texto' } };
  }
  // «los rayos X, la luz visible y las microondas»
  function lista(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1]; }
  function barajar(xs) { return F.barajar(xs); }

  /* ==================================================================
     luz-rapidez · t = d/c, d = ct, c = λf
     ================================================================== */
  // De la Tierra a la Luna y a los planetas: la distancia cambia con las órbitas. Cada tiempo de luz (en s)
  // da una distancia que de veras pasa: la Luna, de 3.63 × 10⁸ m a 4.05 × 10⁸ m (sin 1.28 s: es la de la
  // lección); Mercurio, de 7.7 × 10¹⁰ m a 2.2 × 10¹¹ m; Venus, de 3.8 × 10¹⁰ m a 2.6 × 10¹¹ m; Marte, de
  // 5.5 × 10¹⁰ m a 4 × 10¹¹ m; Júpiter, de 5.9 × 10¹¹ m a 9.7 × 10¹¹ m; Saturno, de 1.2 × 10¹² m a
  // 1.66 × 10¹² m; Urano, de 2.6 × 10¹² m a 3.15 × 10¹² m; Neptuno, de 4.3 × 10¹² m a 4.7 × 10¹² m.
  var PLANETAS = [
    { n: 'la Luna', t: [1.21, 1.23, 1.25, 1.27, 1.3, 1.32, 1.35] },
    { n: 'Mercurio', t: [260, 280, 300, 320, 350, 400, 450, 480, 500, 540, 600, 640, 700] },
    { n: 'Venus', t: [130, 140, 150, 160, 180, 200, 220, 240, 250, 280, 300, 320, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 840] },
    { n: 'Marte', t: [190, 200, 220, 240, 250, 280, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 900, 1000, 1100, 1200, 1250, 1300] },
    { n: 'Júpiter', t: [2000, 2100, 2200, 2400, 2500, 2600, 2700, 2800, 3000, 3100, 3200] },
    { n: 'Saturno', t: [4100, 4200, 4400, 4500, 4800, 5000, 5200, 5400] },
    { n: 'Urano', t: [8800, 9000, 9500, 10000, 10400] },
    { n: 'Neptuno', t: [14400, 14500, 15000, 15500] }
  ];
  // «del wifi», «al telescopio Hubble».
  function delDe(q) { return /^el /.test(q) ? 'del ' + q.slice(3) : 'de ' + q; }
  function alA(q) { return /^el /.test(q) ? 'al ' + q.slice(3) : 'a ' + q; }
  function planeta() { var p = azar(PLANETAS), t = azar(p.t); return { n: p.n, t: t, d: r12(t * C) }; }
  // «Hoy la Luna está…»; «Un robot en Marte…» sólo donde hay robots.
  function robot(n) { return n === 'Marte' || n === 'la Luna'; }
  // Lo que está justo arriba de ti, a tantos km de altura (alturas de verdad, redondeadas para que la
  // cuenta salga limpia): la Estación Espacial, de 405 a 420 km; los de internet, de 540 a 570 km; GPS,
  // 20,100 km; los geoestacionarios, a 35,700 o 36,000 km.
  var SATELITES = [
    ['la Estación Espacial Internacional', [405, 420]], ['la estación espacial china', [390, 450]],
    ['un satélite de internet', [540, 570]], ['el telescopio Hubble', [510, 540]],
    ['un satélite del clima', [810, 840, 870]], ['un satélite de telefonía', [780]],
    ['un satélite de GPS', [20100]], ['un satélite de navegación europeo', [23100]],
    ['un satélite geoestacionario', [35700, 36000]], ['un satélite de comunicaciones', [36000]],
    ['un satélite de televisión', [35700, 36000]]
  ];
  function satelite() { var o = azar(SATELITES); return { q: o[0], km: azar(o[1]) }; }
  // Cerca, en la Tierra: la luz llega casi al instante. Cada uno con su pregunta de tiempo y de distancia.
  var CERCA = [
    { km: [3, 4.5, 6, 7.5, 9, 12, 15],
      t: function (d) { return 'Cae un rayo a ' + d + ' de ti. ¿Cuánto tarda en llegarte la luz del relámpago?'; },
      d: function (t) { return 'La luz de un relámpago tarda ' + t + ' en llegarte. ¿A qué distancia cayó el rayo?'; } },
    { km: [15, 18, 21, 24, 30, 36],
      t: function (d) { return 'Un barco ve un faro a ' + d + '. ¿Cuánto tarda en llegarle su luz?'; },
      d: function (t) { return 'La luz de un faro tarda ' + t + ' en llegar a un barco. ¿A qué distancia está el faro?'; } },
    { km: [30, 45, 60, 90, 120, 150],
      t: function (d) { return 'Una antena de radio está a ' + d + ' de tu casa. ¿Cuánto tarda su señal en llegar?'; },
      d: function (t) { return 'La señal de una antena de radio tarda ' + t + ' en llegar a tu casa. ¿A qué distancia está la antena?'; } },
    { km: [9, 10.5, 12],
      t: function (d) { return 'Un avión vuela a ' + d + ' de altura. ¿Cuánto tarda en llegarte la luz de sus faros?'; },
      d: function (t) { return 'La luz de los faros de un avión que pasa justo arriba tarda ' + t + ' en llegarte. ¿A qué altura vuela?'; } },
    { km: [24, 27, 30, 36],
      t: function (d) { return 'Un globo meteorológico, a ' + d + ' de altura, manda sus datos por radio. ¿Cuánto tardan en llegar?'; },
      d: function (t) { return 'Los datos de un globo meteorológico tardan ' + t + ' en llegar por radio. ¿A qué altura está el globo?'; } }
  ];
  function cerca() { var o = azar(CERCA); return { o: o, km: azar(o.km) }; }
  // El telescopio James Webb, a 1.5 millones de km de la Tierra.
  var WEBB_M = 1.5e9;
  // Del Sol a cada planeta, en km (y en minutos de luz, más abajo).
  var DEL_SOL_KM = [['Mercurio', 57900000], ['Venus', 108000000], ['Marte', 228000000]];

  // Nivel 1: t = d/c, con d en metros.
  function rTiempo() {
    var en, d, t, cual = Math.random();
    if (cual < 0.55) {
      var p = planeta(); d = p.d; t = p.t;
      en = azar([
        'Hoy ' + p.n + ' está a ' + con(d, 'm') + ' de la Tierra. ¿Cuánto tarda su luz en llegar hasta aquí?',
        'Una sonda junto a ' + p.n + ', a ' + con(d, 'm') + ' de la Tierra, manda una señal de radio. ¿Cuánto tarda en llegar?'
      ].concat(robot(p.n) ? ['Un robot en ' + p.n + ', a ' + con(d, 'm') + ' de la Tierra, manda una foto por radio. ¿Cuánto tarda en llegar?'] : []));
    } else if (cual < 0.78) {
      var o = satelite(); d = o.km * 1000; t = r12(d / C);
      en = azar([
        cap(o.q) + ' está a ' + con(d, 'm') + ' de altura. ¿Cuánto tarda su señal en bajar hasta el suelo?',
        'Una antena en el suelo le manda una señal ' + alA(o.q) + ', a ' + con(d, 'm') + ' de altura. ¿Cuánto tarda en llegarle?'
      ]);
    } else if (cual < 0.97) {
      var k = cerca(); d = k.km * 1000; t = r12(d / C);
      en = k.o.t(con(d, 'm'));
    } else {
      d = WEBB_M; t = r12(d / C);
      en = 'El telescopio James Webb está a ' + con(d, 'm') + ' de la Tierra. ¿Cuánto tarda en llegar su señal?';
    }
    var e = partes(d).e;
    var bien = 't = ' + pp(sci(d)) + ' ÷ ' + pp(sci(C)) + ' = ' + con(t, 's');
    return {
      en: en, ok: con(t, 's'),
      falsas: [
        si(d * C, { h: con(d * C, 's'), err: 'Se divide: t = d/c, la distancia entre la rapidez.' }),
        si(C / d, { h: con(C / d, 's'), err: 'Volteaste la fracción: t = d/c, la distancia entre la rapidez.' }),
        si(d / CKM, { h: con(d / CKM, 's'), err: 'El 300,000 está en km/s; con la distancia en metros, c = ' + CS + '.' }),
        si(t * 1e16, { h: con(t * 1e16, 's'), err: 'Al dividir, los exponentes se restan: ' + pot(e) + ' ÷ ' + pot(8) + ' = ' + pot(e - 8) + '.' })
      ].concat(deslices(t, 's', bien)),
      pasos: ['t = ' + fr('d', 'c') + ' = ' + fr(sci(d), sci(C)) + ' = ' + b(con(t, 's')) + '.'].concat(deCabezaDiv(d, C)),
      datos: { tipo: 't', d: d, u: 's' }
    };
  }
  // Nivel 1: d = ct.
  function rDistancia() {
    var en, d, t, cual = Math.random();
    if (cual < 0.6) {
      var p = planeta(); d = p.d; t = p.t;
      en = azar([
        'La luz de ' + p.n + ' tarda ' + con(t, 's') + ' en llegar a la Tierra. ¿A qué distancia está ' + p.n + '?',
        'La señal de radio de una sonda junto a ' + p.n + ' tarda ' + con(t, 's') + ' en llegar a la Tierra. ¿A qué distancia está la sonda?'
      ]);
    } else if (cual < 0.8) {
      var o = satelite(); d = o.km * 1000; t = r12(d / C);
      en = 'La señal ' + delDe(o.q) + ' tarda ' + con(t, 's') + ' en bajar hasta el suelo. ¿A qué altura está?';
    } else {
      var k = cerca(); d = k.km * 1000; t = r12(d / C);
      en = k.o.d(con(t, 's'));
    }
    var bien = 'd = ' + pp(sci(C)) + ' × ' + pp(num(t)) + ' = ' + con(d, 'm');
    return {
      en: en, ok: con(d, 'm'),
      falsas: [
        si(t / C, { h: con(t / C, 'm'), err: 'Se multiplica: d = ct, la rapidez por el tiempo.' }),
        si(C / t, { h: con(C / t, 'm'), err: 'Se multiplica: d = ct; no se divide.' }),
        si(CKM * t, { h: con(CKM * t, 'm'), err: 'Con 300,000 salen km, no metros: en m/s, c = ' + CS + '.' })
      ].concat(deslices(d, 'm', bien)),
      pasos: ['d = ct = ' + pp(sci(C)) + ' × ' + pp(num(t)) + ' = ' + b(con(d, 'm')) + '.'],
      datos: { tipo: 'd', t: t, u: 'm' }
    };
  }
  // Las ondas electromagnéticas de todos los días, con frecuencias de verdad (en Hz) y λ limpia: la radio
  // AM de 600 a 1,500 kHz; la onda corta; la radio de los aviones (118 a 137 MHz); la televisión en VHF
  // (60 a 200 MHz) y en UHF (480 a 750 MHz); el celular 4G (de 750 MHz a 2.5 GHz) y el 5G (3 y 3.75 GHz, y
  // el de alta frecuencia, de 24 a 40 GHz); el wifi de 5 y 6 GHz; los radares. Sin la FM de 100 MHz ni el
  // wifi de 2.4 GHz: son de la lección.
  var ONDAS = [
    { q: 'una estación de radio AM', f: [6e5, 6.25e5, 7.5e5, 8e5, 1e6, 1.2e6, 1.25e6, 1.5e6], u: 'kHz' },
    { q: 'una radio de onda corta', f: [6e6, 7.5e6, 1e7, 1.2e7, 1.5e7], u: 'MHz' },
    { q: 'la radio de los aviones', f: [1.2e8, 1.25e8], u: 'MHz' },
    { q: 'un canal de televisión', f: [6e7, 7.5e7, 2e8, 4.8e8, 5e8, 6e8, 6.25e8, 7.5e8], u: 'MHz' },
    { q: 'un teléfono celular 4G', f: [7.5e8, 8e8], u: 'MHz' },
    { q: 'un teléfono celular 4G', f: [1.5e9, 2e9, 2.5e9], u: 'GHz' },
    { q: 'una antena de 5G', f: [3e9, 3.75e9, 2.4e10, 3e10, 4e10], u: 'GHz' },
    { q: 'el wifi de una escuela', f: [5e9, 6e9], u: 'GHz' },
    { q: 'un radar del clima', f: [3e9], u: 'GHz' },
    { q: 'un radar de barco', f: [1e10], u: 'GHz' },
    { q: 'un radar de tránsito', f: [2.4e10], u: 'GHz' }
  ];
  // La luz y lo que la rodea en el espectro: los colores (de 400 a 750 nm), el infrarrojo, el ultravioleta,
  // los rayos X y los gamma.
  var LUCES = [
    { q: 'una luz roja', f: [4e14, 4.8e14] }, { q: 'una luz naranja', f: [5e14] }, { q: 'una luz verde', f: [6e14] },
    { q: 'una luz azul', f: [6.25e14] }, { q: 'una luz violeta', f: [7.5e14] },
    { q: 'una luz infrarroja', f: [3e13, 6e13, 1e14, 1.5e14, 2e14, 2.5e14, 3e14] },
    { q: 'una luz ultravioleta', f: [8e14, 1e15, 1.2e15, 1.25e15, 1.5e15, 2e15, 2.5e15, 3e15] },
    { q: 'un haz de rayos X', f: [1e17, 3e17, 6e17, 1e18, 1.5e18, 3e18, 6e18] },
    { q: 'un rayo gamma', f: [1e20, 3e20, 6e20, 1.2e21, 1.5e21] }
  ];
  var PREF = { kHz: 1e3, MHz: 1e6, GHz: 1e9 };
  function verbo(q) { return /radar/.test(q) ? ' emite a ' : ' transmite a '; }
  // Nivel 1: λ = c/f, con f en Hz.
  function rLambda() {
    var o = azar(Math.random() < 0.5 ? ONDAS : LUCES), f = azar(o.f), lam = r12(C / f), ef = partes(f).e;
    var en = /^una luz|^un haz|^un rayo/.test(o.q)
      ? cap(o.q) + ' tiene una frecuencia de ' + conSci(f, 'Hz') + '. ¿Cuál es su longitud de onda?'
      : cap(o.q) + verbo(o.q) + conSci(f, 'Hz') + '. ¿Cuál es su longitud de onda?';
    var bien = 'λ = ' + pp(sci(C)) + ' ÷ ' + pp(sci(f)) + ' = ' + con(lam, 'm');
    return {
      en: en, ok: con(lam, 'm'),
      falsas: [
        si(C * f, { h: con(C * f, 'm'), err: 'Se divide: λ = c/f, la rapidez entre la frecuencia.' }),
        si(f / C, { h: con(f / C, 'm'), err: 'Volteaste la fracción: λ = c/f.' }),
        si(lam * Math.pow(10, 2 * ef), { h: con(lam * Math.pow(10, 2 * ef), 'm'), err: 'Al dividir, los exponentes se restan: ' + pot(8) + ' ÷ ' + pot(ef) + ' = ' + pot(8 - ef) + '.' })
      ].concat(deslices(lam, 'm', bien)),
      pasos: ['De c = λf: λ = ' + fr('c', 'f') + ' = ' + fr(sci(C), sci(f)) + ' = ' + b(con(lam, 'm')) + '.'].concat(deCabezaDiv(C, f)),
      datos: { tipo: 'lam', f: f, u: 'm' }
    };
  }
  // «Las ondas de una estación de radio AM tienen» / «Una luz verde tiene».
  function sujetoLambda(q) { return /^una luz|^un haz|^un rayo/.test(q) ? cap(q) + ' tiene' : 'Las ondas ' + delDe(q) + ' tienen'; }
  // Nivel 1: f = c/λ, con λ en metros.
  function rFrecuencia() {
    var o = azar(Math.random() < 0.5 ? ONDAS : LUCES), f = azar(o.f), lam = r12(C / f), el = partes(lam).e;
    var en = sujetoLambda(o.q) + ' λ = ' + con(lam, 'm') + '. ¿Cuál es su frecuencia?';
    var bien = 'f = ' + pp(sci(C)) + ' ÷ ' + pp(num(lam)) + ' = ' + conSci(f, 'Hz');
    var otra = function (x) { return conSci(x, 'Hz'); };
    return {
      en: en, ok: conSci(f, 'Hz'),
      falsas: [
        si(C * lam, { h: otra(C * lam), err: 'Se divide: f = c/λ, la rapidez entre la longitud de onda.' }),
        si(lam / C, { h: otra(lam / C), err: 'Volteaste la fracción: f = c/λ.' }),
        el !== 0 ? si(f * Math.pow(10, 2 * el), { h: otra(f * Math.pow(10, 2 * el)), err: 'Al dividir, los exponentes se restan: ' + pot(8) + ' ÷ ' + pot(el) + ' = ' + pot(8 - el) + '.' }) : null,
        si(f * 10, { h: otra(f * 10), err: 'Revisa la cuenta: ' + bien + '.' }),
        si(f / 10, { h: otra(f / 10), err: 'Revisa la cuenta: ' + bien + '.' })
      ],
      pasos: ['De c = λf: f = ' + fr('c', 'λ') + ' = ' + fr(sci(C), num(lam)) + ' = ' + b(conSci(f, 'Hz')) + '.'].concat(deCabezaDiv(C, lam)),
      datos: { tipo: 'f', lam: lam }
    };
  }

  // Nivel 2: t = d/c con km y c = 300,000 km/s.
  function rKm() {
    var en, dkm, cual = Math.random();
    if (cual < 0.42) {
      var p = planeta(); dkm = r12(p.d / 1000);
      en = azar([
        'Hoy ' + p.n + ' está a ' + con(dkm, 'km') + ' de la Tierra. ¿Cuánto tarda su luz en llegar aquí?',
        'Una sonda junto a ' + p.n + ', a ' + con(dkm, 'km') + ' de la Tierra, manda una señal. ¿Cuánto tarda en llegar?'
      ].concat(robot(p.n) ? ['Un robot en ' + p.n + ', a ' + con(dkm, 'km') + ' de la Tierra, manda una foto. ¿Cuánto tarda en llegar?'] : []));
    } else if (cual < 0.7) {
      var o = satelite(); dkm = o.km;
      en = azar([
        cap(o.q) + ' está a ' + con(dkm, 'km') + ' de altura. ¿Cuánto tarda su señal en llegar al suelo?',
        'Una señal de radio sube del suelo ' + alA(o.q) + ', a ' + con(dkm, 'km') + '. ¿Cuánto tarda?'
      ]);
    } else if (cual < 0.86) {
      var k = cerca(); dkm = k.km;
      en = k.o.t(con(dkm, 'km'));
    } else if (cual < 0.91) {
      var s = azar(DEL_SOL_KM); dkm = s[1];
      en = s[0] + ' está a ' + con(dkm, 'km') + ' del Sol. ¿Cuánto tarda la luz del Sol en llegar a ' + s[0] + '?';
    } else if (cual < 0.96) {
      var l = azar([['En su punto más cercano', 363000], ['En su punto más lejano', 405000]]); dkm = l[1];
      en = l[0] + ', la Luna está a ' + con(dkm, 'km') + '. ¿Cuánto tarda su luz en llegar?';
    } else {
      dkm = WEBB_M / 1000;
      en = 'El telescopio James Webb está a ' + con(dkm, 'km') + ' de la Tierra. ¿Cuánto tarda su señal en llegar?';
    }
    var t = r12(dkm / CKM);
    var bien = 't = ' + num(dkm) + ' ÷ 300,000 = ' + con(t, 's');
    return {
      en: en, ok: con(t, 's'),
      falsas: [
        si(dkm / C, { h: con(dkm / C, 's'), err: 'Con la distancia en km, c = 300,000 km/s.' }),
        si(dkm * CKM, { h: con(dkm * CKM, 's'), err: 'Se divide: t = d/c.' }),
        si(CKM / dkm, { h: con(CKM / dkm, 's'), err: 'Volteaste la fracción: t = d/c.' })
      ].concat(deslices(t, 's', bien)),
      pasos: ['t = ' + fr('d', 'c') + ' = ' + fr(con(dkm, 'km'), '300,000' + NB + 'km/s') + ' = ' + b(con(t, 's')) + '.'],
      datos: { tipo: 't', d: dkm * 1000, u: 's' }
    };
  }
  // Nivel 2: cuántos km recorre la luz en tanto tiempo.
  // Sin 1 s (300,000 km: es la idea central) ni 0.02 s (6,000 km: el ejemplo de la fibra).
  var T_KM = [0.0001, 0.0002, 0.0005, 0.001, 0.002, 0.003, 0.004, 0.005, 0.006, 0.008, 0.01, 0.03, 0.04, 0.05,
    0.06, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8,
    10, 12, 15, 20, 30, 50, 60, 100];
  function rKmRecorre() {
    var t = azar(T_KM), d = r12(CKM * t);
    var en = azar([
      'En el vacío, ¿cuántos km recorre la luz en ' + con(t, 's') + '?',
      'Un pulso de luz viaja ' + con(t, 's') + ' por el espacio. ¿Cuántos km recorre?',
      '¿Qué distancia, en km, recorre la luz en ' + con(t, 's') + '?',
      'Una señal de radio viaja ' + con(t, 's') + ' por el espacio. ¿Cuántos km avanza?'
    ]);
    var bien = 'd = 300,000 × ' + pp(num(t)) + ' = ' + con(d, 'km');
    return {
      en: en, ok: con(d, 'km'),
      falsas: [
        si(C * t, { h: con(C * t, 'km'), err: 'Con ' + sci(C) + ' salen metros; en km, c = 300,000 km/s.' }),
        si(t / CKM, { h: con(t / CKM, 'km'), err: 'Se multiplica: d = ct.' }),
        si(CKM / t, { h: con(CKM / t, 'km'), err: 'Se multiplica: d = ct; no se divide.' })
      ].concat(deslices(d, 'km', bien)),
      pasos: ['d = ct = 300,000' + NB + 'km/s × ' + con(t, 's') + ' = ' + b(con(d, 'km')) + '.'],
      datos: { tipo: 'd', t: t, u: 'km' }
    };
  }
  // Nivel 2: λ = c/f, con la frecuencia en kHz, MHz o GHz.
  function rLambda2() {
    var o = azar(ONDAS), f = azar(o.f), u = o.u, fp = r12(f / PREF[u]), lam = r12(C / f);
    var en = azar([cap(o.q) + verbo(o.q) + con(fp, u) + '. ¿Cuál es su longitud de onda?',
      '¿Qué longitud de onda tienen las ondas ' + delDe(o.q) + ', a ' + con(fp, u) + '?']);
    var otroPref = u === 'kHz' ? 1e6 : 1e3;   // kHz con 10⁶; MHz y GHz con 10³
    var bien = 'λ = ' + pp(sci(C)) + ' ÷ ' + pp(sci(f)) + ' = ' + con(lam, 'm');
    return {
      en: en, ok: con(lam, 'm'),
      falsas: [
        si(C / fp, { h: con(C / fp, 'm'), err: 'Primero pasa a Hz: ' + con(fp, u) + ' = ' + conSci(f, 'Hz') + '.' }),
        si(C / (fp * otroPref), { h: con(C / (fp * otroPref), 'm'), err: 'Un kHz son 10³ Hz; un MHz, 10⁶ Hz; un GHz, 10⁹ Hz.' }),
        si(f / C, { h: con(f / C, 'm'), err: 'Volteaste la fracción: λ = c/f.' })
      ].concat(deslices(lam, 'm', bien)),
      pasos: [con(fp, u) + ' = ' + conSci(f, 'Hz') + '.', 'λ = ' + fr('c', 'f') + ' = ' + fr(sci(C), sci(f)) + ' = ' + b(con(lam, 'm')) + '.'],
      datos: { tipo: 'lam', f: f, u: 'm' }
    };
  }
  // Nivel 2: f = c/λ, con λ en cm (si mide menos de un metro) o en m.
  function rFrec2() {
    var o = azar(ONDAS), f = azar(o.f), lam = r12(C / f), enCm = lam < 1;
    var dato = enCm ? con(r12(lam * 100), 'cm') : con(lam, 'm');
    var en = azar(['Las ondas ' + delDe(o.q) + ' tienen λ = ' + dato + '. ¿Cuál es su frecuencia?',
      '¿Qué frecuencia tienen las ondas ' + delDe(o.q) + ', si miden ' + dato + '?']);
    var bien = 'f = ' + pp(sci(C)) + ' ÷ ' + pp(num(lam)) + ' = ' + conSci(f, 'Hz');
    var hz = function (x) { return conSci(x, 'Hz'); };
    return {
      en: en, ok: hz(f),
      falsas: [
        enCm ? si(f / 100, { h: hz(f / 100), err: 'Primero pasa a metros: ' + dato + ' = ' + con(lam, 'm') + '.' }) : null,
        si(C * lam, { h: hz(C * lam), err: 'Se divide: f = c/λ.' }),
        si(lam / C, { h: hz(lam / C), err: 'Volteaste la fracción: f = c/λ.' }),
        si(f * 10, { h: hz(f * 10), err: 'Revisa la cuenta: ' + bien + '.' }),
        si(f / 10, { h: hz(f / 10), err: 'Revisa la cuenta: ' + bien + '.' })
      ],
      pasos: [(enCm ? dato + ' = ' + con(lam, 'm') + '. ' : '') + 'f = ' + fr('c', 'λ') + ' = ' + fr(sci(C), num(lam)) + ' = ' + b(hz(f)) + '.'],
      datos: { tipo: 'f', lam: lam }
    };
  }

  // Nivel 3: ida y vuelta. El láser a los espejos que dejó el Apolo en la Luna (de 3.6 × 10⁸ m a
  // 4.05 × 10⁸ m; sin 2.56 s, que daría la distancia de la lección), un radar y lo que encuentra (un auto de
  // 30 a 300 m; drones, barcos y helicópteros a unos km; aviones de 15 a 150 km; satélites de 360 a
  // 1,500 km) y los radares que midieron a Venus y a Marte (sin 1,000 s: daría la distancia al Sol).
  var ECOS = [
    { q: 'un auto', t: [2e-7, 3e-7, 4e-7, 6e-7, 8e-7, 1e-6, 1.2e-6, 1.6e-6, 2e-6] },
    { q: 'un dron', t: [2e-6, 4e-6, 6e-6, 8e-6, 2e-5, 4e-5] },
    { q: 'un barco', t: [2e-5, 4e-5, 6e-5, 8e-5, 1e-4, 1.2e-4, 1.6e-4, 2e-4] },
    { q: 'un helicóptero', t: [2e-5, 4e-5, 6e-5, 1e-4, 1.2e-4, 1.5e-4, 2e-4] },
    { q: 'un avión', t: [1e-4, 1.2e-4, 1.5e-4, 1.6e-4, 1.8e-4, 2e-4, 2.4e-4, 2.5e-4, 3e-4, 3.2e-4, 3.6e-4, 4e-4, 4.8e-4, 5e-4, 6e-4, 6.4e-4, 8e-4, 1e-3] },
    { q: 'una nube de tormenta', t: [1.5e-4, 2e-4, 2.4e-4, 3e-4, 4e-4, 5e-4, 6e-4, 8e-4] },
    { q: 'un globo meteorológico', t: [1e-4, 1.2e-4, 1.5e-4, 2e-4, 2.4e-4] },
    { q: 'un satélite', t: [2.4e-3, 2.8e-3, 4e-3, 5e-3, 6e-3, 0.01] }
  ];
  var LUNA_IV = [2.4, 2.42, 2.44, 2.46, 2.48, 2.5, 2.52, 2.54, 2.58, 2.6, 2.62, 2.64, 2.66, 2.68, 2.7];
  var RADAR_PLANETA = [['Venus', [260, 280, 300, 360, 400, 500, 600, 800, 1200, 1500]], ['Marte', [400, 500, 600, 800, 1200, 1600, 2000, 2400]]];
  function rIdaVuelta() {
    var cual = Math.random(), t, d, en, que;
    if (cual < 0.22) {
      t = azar(LUNA_IV); d = r12(C * t / 2); que = 'la Luna';
    } else if (cual < 0.82) {
      var o = azar(ECOS); t = azar(o.t); d = r12(C * t / 2); que = o.q;
    } else {
      var r = azar(RADAR_PLANETA); t = azar(r[1]); d = r12(C * t / 2); que = r[0];
    }
    var alReves = Math.random() < 0.4;
    if (que === 'la Luna') {
      en = alReves ? azar(['La Luna está a ' + con(d, 'm') + '. ¿Cuánto tarda un pulso láser en ir y volver?',
        'Hoy la Luna está a ' + con(d, 'm') + '. ¿En cuánto tiempo regresa un pulso láser que rebota en ella?'])
        : azar(['Un láser apunta a los espejos que dejó el Apolo en la Luna. Su luz regresa ' + con(t, 's') + ' después. ¿A qué distancia está la Luna?',
          'Un pulso láser va a la Luna, rebota y vuelve en ' + con(t, 's') + '. ¿A qué distancia está la Luna?']);
    } else if (que === 'Venus' || que === 'Marte') {
      en = alReves ? azar([que + ' está a ' + con(d, 'm') + ' de la Tierra. ¿Cuánto tarda el eco de un radar en volver?',
        'Un radar apunta a ' + que + ', a ' + con(d, 'm') + ' de la Tierra. ¿En cuánto tiempo vuelve el eco?'])
        : azar(['Un radar manda un pulso a ' + que + ' y el eco vuelve ' + con(t, 's') + ' después. ¿A qué distancia está ' + que + '?',
          'El eco de un radar tarda ' + con(t, 's') + ' en ir a ' + que + ' y volver. ¿A qué distancia está ' + que + '?']);
    } else {
      en = alReves ? azar([cap(que) + ' está a ' + con(d, 'm') + ' de un radar. ¿Cuánto tarda el eco en volver?',
        'Si ' + que + ' está a ' + con(d, 'm') + ' de un radar, ¿cuánto tarda el pulso del radar en ir y volver?'])
        : azar(['Un radar recibe el eco de ' + que + ' ' + con(t, 's') + ' después de mandar su pulso. ¿A qué distancia está?',
          'Un radar manda un pulso a ' + que + ' y el eco vuelve ' + con(t, 's') + ' después. ¿A qué distancia está?']);
    }
    if (alReves) {
      var bienT = 't = 2 × ' + num(d) + ' ÷ ' + pp(sci(C)) + ' = ' + con(t, 's');
      return {
        en: en, ok: con(t, 's'),
        falsas: [
          si(t / 2, { h: con(t / 2, 's'), err: 'Ése es sólo el viaje de ida; con la vuelta, el doble.' }),
          si(t * 2, { h: con(t * 2, 's'), err: 'Ida y vuelta es el doble de la distancia, no el cuádruple: ' + bienT + '.' }),
          si(d * C, { h: con(d * C, 's'), err: 'Se divide: t = d/c.' })
        ].concat(deslices(t, 's', bienT)),
        pasos: ['El pulso va y vuelve: recorre 2d = ' + con(2 * d, 'm') + '.', 't = ' + fr('2d', 'c') + ' = ' + fr(num(2 * d), sci(C)) + ' = ' + b(con(t, 's')) + '.'],
        datos: { tipo: 'tIV', d: d }
      };
    }
    var bien = 'd = ' + pp(sci(C)) + ' × ' + pp(num(t)) + ' ÷ 2 = ' + con(d, 'm');
    return {
      en: en, ok: con(d, 'm'),
      falsas: [
        si(2 * d, { h: con(2 * d, 'm'), err: 'Ése es el camino de ida y vuelta; la distancia es la mitad.' }),
        si(4 * d, { h: con(4 * d, 'm'), err: 'Se divide entre 2, no se multiplica: el pulso va y vuelve.' }),
        si(t / C, { h: con(t / C, 'm'), err: 'Se multiplica: d = ct ÷ 2.' })
      ].concat(deslices(d, 'm', bien)),
      pasos: ['En ' + con(t, 's') + ', la luz recorre ' + pp(sci(C)) + ' × ' + pp(num(t)) + ' = ' + con(2 * d, 'm') + ': ida y vuelta.', 'La distancia es la mitad: ' + b(con(d, 'm')) + '.'],
      datos: { tipo: 'dIV', t: t }
    };
  }
  // Nivel 3: con minutos. Del Sol a cada planeta, en minutos de luz, entre su punto más cercano y el más
  // lejano (Mercurio de 2.6 a 3.6, Venus 6, Marte de 11.5 a 13, Júpiter de 41 a 45, Saturno de 75 a 84,
  // Urano de 155 a 165, Neptuno 250; sin la Tierra: sus 8 minutos son de la lección), y de la Tierra a
  // Venus (de 3 a 14), a Marte (de 4 a 20), a Júpiter (de 35 a 50) y a Saturno (de 70 a 90).
  var MIN_SOL = [['Mercurio', [2.6, 3, 3.2, 3.6]], ['Venus', [6]], ['Marte', [11.5, 12, 12.5, 13]], ['Júpiter', [41, 43, 45]],
    ['Saturno', [75, 80, 84]], ['Urano', [155, 160, 165]], ['Neptuno', [250]]];
  var MIN_TIERRA = [['Venus', [3, 4, 5, 6, 8, 10, 12, 14]], ['Marte', [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20]],
    ['Júpiter', [35, 40, 45, 50]], ['Saturno', [70, 75, 80, 90]]];
  function rMinutos() {
    var solar = Math.random() < 0.45, s = azar(solar ? MIN_SOL : MIN_TIERRA), tmin = azar(s[1]), que = s[0];
    var t = r12(tmin * 60), d = r12(C * t);
    if (Math.random() < 0.5) {
      var en = solar ? azar(['La luz del Sol tarda ' + con(tmin, 'min') + ' en llegar a ' + que + '. ¿A qué distancia del Sol está ' + que + '?',
        'De ' + que + ' al Sol, la luz tarda ' + con(tmin, 'min') + '. ¿Qué distancia los separa?'])
        : azar(['Hoy, la luz de ' + que + ' tarda ' + con(tmin, 'min') + ' en llegar a la Tierra. ¿A qué distancia está?',
          'Una sonda junto a ' + que + ' manda una señal que tarda ' + con(tmin, 'min') + ' en llegar. ¿A qué distancia está ' + que + '?']
          .concat(que === 'Marte' ? ['Un robot en Marte manda una foto; la señal tarda ' + con(tmin, 'min') + ' en llegar. ¿A qué distancia está Marte?'] : []));
      var bien = 'd = ' + pp(sci(C)) + ' × ' + fmt(t) + ' = ' + con(d, 'm');
      return {
        en: en, ok: con(d, 'm'),
        falsas: [
          si(C * tmin, { h: con(C * tmin, 'm'), err: 'Primero pasa los minutos a segundos: ' + fmt(tmin) + ' × 60 = ' + con(t, 's') + '.' }),
          si(C * tmin * 100, { h: con(C * tmin * 100, 'm'), err: 'Un minuto tiene 60 s, no 100.' }),
          si(t / C, { h: con(t / C, 'm'), err: 'Se multiplica: d = ct.' })
        ].concat(deslices(d, 'm', bien)),
        pasos: [con(tmin, 'min') + ' = ' + fmt(tmin) + ' × 60 = ' + con(t, 's') + '.', 'd = ct = ' + pp(sci(C)) + ' × ' + fmt(t) + ' = ' + b(con(d, 'm')) + '.'],
        datos: { tipo: 'd', t: t, u: 'm' }
      };
    }
    var en2 = solar ? azar([que + ' está a ' + con(d, 'm') + ' del Sol. ¿Cuántos minutos tarda la luz del Sol en llegar?',
      'La luz sale del Sol hacia ' + que + ', que está a ' + con(d, 'm') + '. ¿Cuántos minutos tarda en llegar?'])
      : azar(['Hoy ' + que + ' está a ' + con(d, 'm') + ' de la Tierra. ¿Cuántos minutos tarda su luz en llegar?',
        'Una sonda junto a ' + que + ', a ' + con(d, 'm') + ' de la Tierra, manda una señal. ¿Cuántos minutos tarda en llegar?']);
    var bien2 = 't = ' + con(t, 's') + ' ÷ 60 = ' + con(tmin, 'min');
    return {
      en: en2, ok: con(tmin, 'min'),
      falsas: [
        si(t, { h: con(t, 'min'), err: 'Ésos son segundos: para minutos, divide entre 60.' }),
        si(t / 100, { h: con(t / 100, 'min'), err: 'Un minuto tiene 60 s, no 100.' }),
        si(tmin * 60 * 60, { h: con(tmin * 3600, 'min'), err: 'Para pasar de segundos a minutos se divide entre 60, no se multiplica.' })
      ].concat(deslices(tmin, 'min', bien2)),
      pasos: ['t = ' + fr('d', 'c') + ' = ' + fr(sci(d), sci(C)) + ' = ' + con(t, 's') + '.', 'En minutos: ' + fmt(t) + ' ÷ 60 = ' + b(con(tmin, 'min')) + '.'],
      datos: { tipo: 't', d: d, u: 'min' }
    };
  }
  // Nivel 3: qué distancia recorre la luz en unos minutos.
  function rEnMinutos() {
    // Sin 8 min: es lo que tarda la luz del Sol, de la lección.
    var tmin = azar([1, 2, 3, 4, 5, 6, 7, 9, 10, 12, 15, 20, 25, 30, 40, 45, 50, 60, 75, 90, 100, 120, 150, 200, 250]);
    var t = tmin * 60, d = r12(C * t);
    var en = azar([
      '¿Qué distancia recorre la luz en ' + con(tmin, 'min') + '?',
      'Un pulso de luz viaja ' + con(tmin, 'min') + ' por el espacio. ¿Qué distancia recorre?',
      'En el vacío, ¿cuántos metros recorre la luz en ' + con(tmin, 'min') + '?'
    ]);
    var bien = 'd = ' + pp(sci(C)) + ' × ' + fmt(t) + ' = ' + con(d, 'm');
    return {
      en: en, ok: con(d, 'm'),
      falsas: [
        si(C * tmin, { h: con(C * tmin, 'm'), err: 'Primero pasa los minutos a segundos: ' + fmt(tmin) + ' × 60 = ' + con(t, 's') + '.' }),
        si(C * tmin * 100, { h: con(C * tmin * 100, 'm'), err: 'Un minuto tiene 60 s, no 100.' }),
        si(CKM * t, { h: con(CKM * t, 'm'), err: 'Con 300,000 salen km, no metros: en m/s, c = ' + CS + '.' })
      ].concat(deslices(d, 'm', bien)),
      pasos: [con(tmin, 'min') + ' = ' + fmt(tmin) + ' × 60 = ' + con(t, 's') + '.', 'd = ct = ' + pp(sci(C)) + ' × ' + fmt(t) + ' = ' + b(con(d, 'm')) + '.'],
      datos: { tipo: 'd', t: t, u: 'm' }
    };
  }
  // Nivel 3: cuántas vueltas a la Tierra (40,000 km de circunferencia) da la luz en tanto tiempo.
  function rVueltas() {
    var t = azar([0.2, 0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.6, 2, 3, 4, 5, 6, 10]), v = r12(CKM * t / 40000);
    var en = azar([
      'La Tierra mide unos 40,000 km de circunferencia. ¿Cuántas vueltas le daría la luz en ' + con(t, 's') + '?',
      'Si la luz pudiera darle vueltas a la Tierra, de 40,000 km de circunferencia, ¿cuántas daría en ' + con(t, 's') + '?'
    ]);
    var vu = function (x) { return fmt(x) + NB + 'vueltas'; };
    return {
      en: en, ok: vu(v),
      falsas: [
        si(r12(C * t / 40000), { h: vu(C * t / 40000), err: 'Usa la misma unidad: la luz recorre 300,000 km cada segundo, no 3 × 10⁸ km.' }),
        si(r12(40000 / (CKM * t)), { h: vu(40000 / (CKM * t)), err: 'Volteaste la división: lo que recorre entre lo que mide una vuelta.' }),
        si(v * 10, { h: vu(v * 10), err: 'Revisa la cuenta: ' + fmt(CKM * t) + ' ÷ 40,000 = ' + fmt(v) + '.' }),
        si(v / 10, { h: vu(v / 10), err: 'Revisa la cuenta: ' + fmt(CKM * t) + ' ÷ 40,000 = ' + fmt(v) + '.' })
      ],
      pasos: ['En ' + con(t, 's') + ' la luz recorre 300,000 × ' + fmt(t) + ' = ' + con(CKM * t, 'km') + '.', 'Vueltas: ' + fmt(CKM * t) + ' ÷ 40,000 = ' + b(vu(v)) + '.'],
      datos: { tipo: 'vueltas', t: t }
    };
  }
  // Nivel 3: λ en cm (las ondas de radio y del radar) o en nm (la luz).
  function rLambdaU() {
    var radio = Math.random() < 0.45, o, f, lam, u, x;
    if (radio) {
      o = azar(ONDAS.filter(function (w) { return w.u !== 'kHz' && !/onda corta|aviones/.test(w.q); }));
      f = azar(o.f); lam = r12(C / f); u = 'cm'; x = r12(lam * 100);
      if (lam >= 1) return null;
    } else {
      o = azar(LUCES.filter(function (w) { return !/rayo gamma/.test(w.q); }));
      f = azar(o.f); lam = r12(C / f); u = 'nm'; x = r12(lam * 1e9);
    }
    var en = radio ? cap(o.q) + verbo(o.q) + con(f / PREF[o.u], o.u) + '. ¿Cuál es su longitud de onda, en cm?'
      : cap(o.q) + ' tiene una frecuencia de ' + conSci(f, 'Hz') + '. ¿Cuál es su longitud de onda, en nm?';
    var bien = 'λ = ' + con(lam, 'm') + ' = ' + con(x, u);
    return {
      en: en, ok: con(x, u),
      falsas: [
        si(lam, { h: con(lam, u), err: 'Ése es el valor en metros: falta pasarlo a ' + u + '.' }),
        radio ? si(lam * 1000, { h: con(lam * 1000, u), err: 'Un metro tiene 100 cm, no 1,000.' })
          : si(lam * 1e6, { h: con(lam * 1e6, u), err: 'Un metro tiene 10⁹ nm, no 10⁶: 1 nm = 10⁻⁹ m.' }),
        si(f / C * (radio ? 100 : 1e9), { h: con(f / C * (radio ? 100 : 1e9), u), err: 'Volteaste la fracción: λ = c/f.' })
      ].concat(deslices(x, u, bien)),
      pasos: [(radio ? con(f / PREF[o.u], o.u) + ' = ' + conSci(f, 'Hz') + '. ' : '') + 'λ = ' + fr('c', 'f') + ' = ' + fr(sci(C), sci(f)) + ' = ' + con(lam, 'm') + '.',
        'En ' + u + ': ' + b(con(x, u)) + (radio ? ' (1 m = 100 cm).' : ' (1 nm = 10<sup>' + MENOS + '9</sup> m).')],
      datos: { tipo: 'lam', f: f, u: u }
    };
  }

  function genRapidez(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(azar([rTiempo, rTiempo, rDistancia, rLambda, rFrecuencia]), 'La rapidez de la luz');
    if (nivel === 2) return intenta(azar([rKm, rKm, rKmRecorre, rLambda2, rFrec2]), 'La rapidez de la luz');
    return intenta(azar([rIdaVuelta, rIdaVuelta, rMinutos, rMinutos, rEnMinutos, rVueltas, rLambdaU]), 'La rapidez de la luz');
  }

  /* ==================================================================
     luz-reflexion · θr = θi, desde la normal; el espejo plano
     ================================================================== */
  // Sin 45°: ahí el ángulo con el espejo y con la normal son el mismo.
  var ANGULOS = [5, 10, 15, 20, 25, 30, 35, 40, 50, 55, 60, 65, 70, 75, 80, 85];
  var QUIEN = ['Un rayo de luz', 'El rayo de un láser', 'Un rayo de sol', 'La luz de una linterna'];
  function quien() { return azar(QUIEN); }

  // Nivel 1: el ángulo de reflexión es igual al de incidencia.
  function fNormal() {
    var th = azar(ANGULOS);
    var en = azar([
      quien() + ' llega a un espejo plano con un ángulo de incidencia de ' + g(th) + '. ¿Con qué ángulo se refleja?',
      quien() + ' llega a un espejo a ' + g(th) + ' de la normal. ¿Qué ángulo forma el rayo reflejado con la normal?'
    ]);
    return {
      en: en, ok: g(th),
      falsas: [
        { h: g(90 - th), err: 'Ése se mide desde el espejo; los dos ángulos se miden desde la normal: ' + TR + ' = ' + TI + '.' },
        th < 90 ? { h: g(2 * th), err: 'Ése es el ángulo entre los dos rayos; el de reflexión es igual al de incidencia.' } : null,
        { h: g(180 - th), err: 'El reflejado no es el suplemento: sale del otro lado de la normal con el mismo ángulo.' }
      ],
      pasos: ['La ley de la reflexión: ' + TR + ' = ' + TI + ' = ' + b(g(th)) + ', los dos medidos desde la normal.'],
      datos: { tipo: 'refl', th: th }
    };
  }
  // Nivel 1 (y 2): con el ángulo con el espejo, el de incidencia (o el de reflexión) es 90° menos ése.
  var ANG_ESPEJO = [10, 15, 20, 25, 30, 35, 40, 50, 55, 60, 65, 70, 75, 80];
  function fEspejo() {
    var x = azar(ANG_ESPEJO), th = 90 - x, refleja = Math.random() < 0.5;
    var en = quien() + ' forma ' + g(x) + ' con la superficie de un espejo. ' +
      (refleja ? '¿Con qué ángulo se refleja, medido desde la normal?' : '¿Cuál es su ángulo de incidencia?');
    return {
      en: en, ok: g(th),
      falsas: [
        { h: g(x), err: 'Ése se mide desde el espejo; desde la normal es 90° − ' + g(x) + ' = ' + g(th) + '.' },
        { h: g(90 + x), err: 'Se resta de 90°, no se suma: ' + g(th) + '.' },
        { h: g(180 - x), err: 'La normal y el espejo forman 90°, no 180°: 90° − ' + g(x) + ' = ' + g(th) + '.' }
      ],
      pasos: ['La normal es perpendicular al espejo: ' + TI + ' = 90° − ' + g(x) + ' = ' + g(th) + '.'].concat(refleja ? [TR + ' = ' + TI + ' = ' + b(g(th)) + '.'] : []),
      datos: { tipo: 'desdeEsp', x: x }
    };
  }
  // Nivel 1: el espejo plano. La imagen está tan atrás del espejo como el objeto adelante.
  var OBJETOS = [
    { q: 'Estás', de: 'de ti', su: 'tu imagen', m: true }, { q: 'Tu hermana está', de: 'de ella', su: 'su imagen', m: true },
    { q: 'Una vela está', de: 'de la vela', su: 'su imagen' }, { q: 'Un gato está', de: 'del gato', su: 'su imagen' },
    { q: 'Una lámpara está', de: 'de la lámpara', su: 'su imagen' }, { q: 'Un florero está', de: 'del florero', su: 'su imagen' }
  ];
  var D_M = [0.5, 0.8, 1.2, 1.5, 2, 2.5, 3, 4, 5];
  var D_CM = [20, 30, 40, 50, 60, 80];
  function fImagen() {
    var o = azar(OBJETOS), enCm = !o.m && Math.random() < 0.6, d = azar(enCm ? D_CM : D_M), u = enCm ? 'cm' : 'm';
    var delObjeto = Math.random() < 0.6, ok = delObjeto ? 2 * d : d;
    var en = o.q + ' a ' + con(d, u) + ' de un espejo plano. ¿A qué distancia ' + (delObjeto ? o.de : 'del espejo') + ' está ' + o.su + '?';
    var falsas = delObjeto ? [
      { h: con(d, u), err: 'Ésa es la distancia de la imagen al espejo; hay que sumarle la de enfrente: ' + fmt(d) + ' + ' + fmt(d) + ' = ' + con(2 * d, u) + '.' },
      si(d / 2, { h: con(d / 2, u), err: 'La imagen no está a la mitad: está tan atrás del espejo como el objeto adelante.' }),
      si(4 * d, { h: con(4 * d, u), err: 'Sólo se duplica una vez: ' + fmt(d) + ' + ' + fmt(d) + ' = ' + con(2 * d, u) + '.' })
    ] : [
      { h: con(2 * d, u), err: 'Ésa es la distancia del objeto a su imagen; del espejo a la imagen hay ' + con(d, u) + '.' },
      si(d / 2, { h: con(d / 2, u), err: 'La imagen no está a la mitad: está tan atrás del espejo como el objeto adelante.' }),
      { h: 'En la superficie del espejo', err: 'La imagen se ve detrás del espejo, tan lejos como el objeto está enfrente.' }
    ];
    return {
      en: en, ok: con(ok, u), falsas: falsas,
      pasos: ['La imagen está ' + con(d, u) + ' detrás del espejo.'].concat(delObjeto ? ['Del objeto a su imagen: ' + fmt(d) + ' + ' + fmt(d) + ' = ' + b(con(2 * d, u)) + '.'] : ['Del espejo a la imagen: ' + b(con(d, u)) + '.']),
      datos: { tipo: 'imagen', d: d, u: u, del: delObjeto ? 'objeto' : 'espejo' }
    };
  }
  // Nivel 1: lo que hay que saber.
  var LISAS = ['un lago en calma', 'una cuchara pulida', 'el vidrio de una ventana', 'una charola de metal pulido'];
  var RUGOSAS = ['una hoja de papel', 'una pared de ladrillo', 'tu camiseta', 'una banqueta'];
  function fConcepto() {
    var tipo = azar(['desde', 'normal', 'pared', 'frente', 'regular', 'difusa']);
    if (tipo === 'desde') {
      return deTexto('¿Desde dónde se miden el ángulo de incidencia y el de reflexión?', 'Desde la normal', [
        ['Desde el espejo', 'Se miden desde la normal, la perpendicular al espejo en el punto donde llega el rayo.'],
        ['Desde el piso', 'El piso no tiene nada que ver: se miden desde la normal.'],
        ['Desde el rayo reflejado', 'El reflejado es uno de los lados del ángulo; el otro es la normal.']
      ], ['Los dos se miden desde la normal: la perpendicular al espejo donde llega el rayo.']);
    }
    if (tipo === 'normal') {
      return deTexto('En la reflexión, ¿qué es la normal?', 'La perpendicular al espejo donde llega el rayo', [
        ['El rayo que llega al espejo', 'Ése es el rayo incidente.'],
        ['El rayo que sale del espejo', 'Ése es el rayo reflejado.'],
        ['La superficie del espejo', 'La normal es perpendicular a la superficie, no la superficie.']
      ], ['La normal es la perpendicular al espejo en el punto donde llega el rayo.']);
    }
    if (tipo === 'pared') {
      return deTexto('Una pared blanca refleja mucha luz, pero no te ves en ella. ¿Por qué?', 'Es rugosa: refleja la luz en todas direcciones', [
        ['No refleja la luz: la absorbe', 'Si la absorbiera toda se vería negra; la ves blanca porque refleja.'],
        ['La luz la atraviesa', 'Si la atravesara, verías lo que hay detrás.'],
        ['Lo blanco nunca refleja', 'Lo blanco refleja casi toda la luz; lo que pasa es que la pared es rugosa.']
      ], ['Su superficie es rugosa: cada pedacito refleja hacia otro lado. Es la reflexión difusa.']);
    }
    if (tipo === 'frente') {
      return deTexto('Un rayo llega a un espejo justo por la normal, con 0°. ¿Hacia dónde se refleja?', 'Regresa por donde llegó', [
        ['Sigue de frente, a través del espejo', 'El espejo no deja pasar la luz: la refleja.'],
        ['Sale pegado al espejo, a 90°', 'Sale con el mismo ángulo con el que llegó: 0°.'],
        ['Sale a 45° de la normal', 'Sale con el mismo ángulo con el que llegó: 0°, de regreso.']
      ], [TR + ' = ' + TI + ' = 0°: regresa por la normal, por donde llegó.']);
    }
    var regular = tipo === 'regular';
    var bien = azar(regular ? LISAS : RUGOSAS);
    var otras = barajar(regular ? RUGOSAS : LISAS).slice(0, 3);
    return deTexto(regular ? '¿En cuál hay reflexión regular, como en un espejo?' : '¿En cuál hay reflexión difusa?', cap(bien), otras.map(function (o) {
      return [cap(o), regular ? 'Es rugosa: refleja en todas direcciones (difusa).' : 'Es lisa: refleja en una sola dirección, como un espejo.'];
    }), [regular ? 'Una superficie lisa refleja en una sola dirección: ' + bien + '.' : 'Una superficie rugosa refleja en todas direcciones: ' + bien + '.']);
  }

  // Nivel 2: el ángulo entre el rayo incidente y el reflejado es 2θ (y al revés).
  function fEntre() {
    var th = azar(ANGULOS), A = 2 * th;
    if (Math.random() < 0.55) {
      return {
        en: quien() + ' llega a un espejo a ' + g(th) + ' de la normal. ¿Qué ángulo forman el rayo incidente y el reflejado?',
        ok: g(A),
        falsas: [
          { h: g(th), err: 'Ése es cada uno, desde la normal; entre los dos rayos se suman: 2 × ' + g(th) + '.' },
          { h: g(90 - th), err: 'Ése es el ángulo con el espejo.' },
          A < 180 ? { h: g(180 - A), err: 'No se resta de 180°: los dos ángulos están junto a la normal y se suman.' } : null
        ],
        pasos: [TR + ' = ' + TI + ' = ' + g(th) + '; entre los dos rayos: ' + g(th) + ' + ' + g(th) + ' = ' + b(g(A)) + '.'],
        datos: { tipo: 'entre', th: th }
      };
    }
    return {
      en: 'El rayo incidente y el reflejado forman ' + g(A) + '. ¿Cuál es el ángulo de incidencia?',
      ok: g(th),
      falsas: [
        { h: g(A), err: 'Ése es el ángulo entre los dos rayos; la normal lo parte a la mitad.' },
        { h: g(90 - th), err: 'Ése es el ángulo con el espejo; el de incidencia se mide desde la normal.' },
        2 * A < 180 ? { h: g(2 * A), err: 'Se divide entre 2, no se multiplica.' } : null,
        { h: g(180 - A), err: 'No se resta de 180°: la normal parte a la mitad el ángulo entre los rayos.' }
      ],
      pasos: ['La normal parte el ángulo a la mitad: ' + TI + ' = ' + g(A) + ' ÷ 2 = ' + b(g(th)) + '.'],
      datos: { tipo: 'incDeEntre', A: A }
    };
  }
  // Nivel 2 (y 3): caminar hacia el espejo o alejarse.
  function fCamina(enCm) {
    return function () {
      var d = enCm ? azar([60, 80, 100, 120, 150]) : azar([2, 2.5, 3, 4, 5, 6]);
      var p = enCm ? azar([10, 20, 30, 40, 50]) : azar([0.5, 1, 1.5, 2]);
      var u = enCm ? 'cm' : 'm', acerca = Math.random() < 0.6;
      if (acerca && p >= d) return null;
      var nueva = acerca ? d - p : d + p, ok = 2 * nueva;
      var animal = azar(['Un gato', 'Un perro', 'Un niño']);
      var quienCamina = enCm ? animal + ' está a ' + con(d, u) + ' de un espejo y ' + (acerca ? 'avanza ' : 'retrocede ') + con(p, u) + (acerca ? ' hacia él' : '') + '. ¿A qué distancia de su imagen queda?'
        : azar(['Estás a ' + con(d, u) + ' de un espejo y ' + (acerca ? 'caminas ' + con(p, u) + ' hacia él' : 'te alejas ' + con(p, u)) + '. ¿A qué distancia de tu imagen quedas?',
          'Tu hermana está a ' + con(d, u) + ' de un espejo y ' + (acerca ? 'camina ' + con(p, u) + ' hacia él' : 'se aleja ' + con(p, u)) + '. ¿A qué distancia de su imagen queda?']);
      return {
        en: quienCamina, ok: con(ok, u),
        falsas: [
          { h: con(nueva, u), err: 'Ésa es la distancia al espejo; la imagen está igual de lejos del otro lado: el doble.' },
          { h: con(2 * d, u), err: 'Ésa era la distancia antes de moverse.' },
          si(acerca ? 2 * d - p : 2 * d + p, { h: con(acerca ? 2 * d - p : 2 * d + p, u), err: 'La imagen también se mueve: ' + (acerca ? 'se acerca' : 'se aleja') + ' lo mismo.' })
        ],
        pasos: ['Al espejo: ' + fmt(d) + (acerca ? ' − ' : ' + ') + fmt(p) + ' = ' + con(nueva, u) + '; la imagen, otro tanto detrás.', 'A la imagen: 2 × ' + fmt(nueva) + ' = ' + b(con(ok, u)) + '.'],
        datos: { tipo: 'camina', d: d, p: p, s: acerca ? -1 : 1, u: u }
      };
    };
  }
  // Nivel 2: dónde está el espejo, por la distancia a la imagen.
  function fImagenInv() {
    var D = azar([1, 1.6, 2, 2.4, 3, 4, 5, 6, 8]), d = r12(D / 2);
    return {
      en: azar(['Ves tu imagen a ' + con(D, 'm') + ' de ti en un espejo plano. ¿A qué distancia del espejo estás?',
        'En un espejo plano, la imagen de una lámpara está a ' + con(D, 'm') + ' de la lámpara. ¿A qué distancia está la lámpara del espejo?']),
      ok: con(d, 'm'),
      falsas: [
        { h: con(D, 'm'), err: 'Ésa es la distancia a la imagen; el espejo está a la mitad.' },
        { h: con(2 * D, 'm'), err: 'Se divide entre 2, no se multiplica.' },
        si(D / 4, { h: con(D / 4, 'm'), err: 'Sólo se divide una vez entre 2: ' + fmt(D) + ' ÷ 2 = ' + con(d, 'm') + '.' })
      ],
      pasos: ['La imagen está tan atrás del espejo como el objeto adelante: el espejo queda a la mitad.', fmt(D) + ' ÷ 2 = ' + b(con(d, 'm')) + '.'],
      datos: { tipo: 'imagenInv', D: D }
    };
  }

  // Nivel 3: con el ángulo con el espejo, el ángulo entre los rayos.
  function fEntreEspejo() {
    var x = azar(ANG_ESPEJO), th = 90 - x, A = 2 * th;
    return {
      en: quien() + ' forma ' + g(x) + ' con la superficie de un espejo. ¿Qué ángulo forman el rayo incidente y el reflejado?',
      ok: g(A),
      falsas: [
        { h: g(2 * x), err: 'Usaste el ángulo con el espejo; desde la normal es 90° − ' + g(x) + ' = ' + g(th) + ', y entre los rayos, el doble.' },
        { h: g(th), err: 'Ése es cada uno, desde la normal; entre los dos rayos se suman.' },
        { h: g(x), err: 'Ése es el ángulo con el espejo, no entre los rayos.' },
        { h: g(90 + x), err: 'Se resta de 90°, no se suma: ' + TI + ' = ' + g(th) + '.' }
      ],
      pasos: [TI + ' = 90° − ' + g(x) + ' = ' + g(th) + ' y ' + TR + ' = ' + g(th) + '.', 'Entre los dos rayos: 2 × ' + g(th) + ' = ' + b(g(A)) + '.'],
      datos: { tipo: 'entreEsp', x: x }
    };
  }
  // Nivel 3: el ángulo del rayo reflejado con el espejo (y al revés).
  function fReflEspejo() {
    var th = azar(ANGULOS), y = 90 - th;
    if (Math.random() < 0.5) {
      return {
        en: quien() + ' llega a un espejo a ' + g(th) + ' de la normal. ¿Qué ángulo forma el rayo reflejado con el espejo?',
        ok: g(y),
        falsas: [
          { h: g(th), err: 'Ése es con la normal; con el espejo, 90° − ' + g(th) + '.' },
          { h: g(2 * th), err: 'Ése es el ángulo entre los dos rayos.' },
          { h: g(180 - th), err: 'La normal y el espejo forman 90°, no 180°: 90° − ' + g(th) + '.' }
        ],
        pasos: [TR + ' = ' + g(th) + ', desde la normal.', 'Con el espejo: 90° − ' + g(th) + ' = ' + b(g(y)) + '.'],
        datos: { tipo: 'reflEsp', th: th }
      };
    }
    return {
      en: 'El rayo reflejado forma ' + g(y) + ' con la superficie de un espejo. ¿Con qué ángulo llegó, medido desde la normal?',
      ok: g(th),
      falsas: [
        { h: g(y), err: 'Ése es con el espejo; desde la normal, 90° − ' + g(y) + '.' },
        { h: g(90 + y), err: 'Se resta de 90°, no se suma.' },
        { h: g(2 * y), err: 'No se duplica: ' + TR + ' = 90° − ' + g(y) + ' y ' + TI + ' = ' + TR + '.' }
      ],
      pasos: [TR + ' = 90° − ' + g(y) + ' = ' + g(th) + '.', TI + ' = ' + TR + ' = ' + b(g(th)) + '.'],
      datos: { tipo: 'incDeReflEsp', y: y }
    };
  }
  // Nivel 3: el ángulo de cada rayo con el espejo, por el ángulo entre los dos.
  function fEspDeEntre() {
    var th = azar(ANGULOS), A = 2 * th, y = 90 - th;
    return {
      en: azar(['El rayo incidente y el reflejado forman ' + g(A) + '. ¿Qué ángulo forma cada uno con el espejo?',
        'Entre el rayo que llega a un espejo y el que sale hay ' + g(A) + '. ¿Qué ángulo forma el reflejado con el espejo?']),
      ok: g(y),
      falsas: [
        { h: g(th), err: 'Ése es con la normal: la mitad de ' + g(A) + '. Con el espejo, 90° − ' + g(th) + '.' },
        { h: g(A), err: 'Ése es el ángulo entre los dos rayos.' },
        { h: g(90 + th), err: 'Se resta de 90°, no se suma.' }
      ],
      pasos: ['Con la normal, cada uno: ' + g(A) + ' ÷ 2 = ' + g(th) + '.', 'Con el espejo: 90° − ' + g(th) + ' = ' + b(g(y)) + '.'],
      datos: { tipo: 'espDeEntre', A: A }
    };
  }
  // Nivel 3: con qué rapidez se acerca tu imagen.
  function fRapidez() {
    var v = azar([0.5, 0.8, 1, 1.2, 1.5, 2]), ati = Math.random() < 0.6, ok = ati ? 2 * v : v, acerca = Math.random() < 0.6;
    var en = acerca ? 'Caminas hacia un espejo plano a ' + con(v, 'm/s') + '. ¿Con qué rapidez se acerca tu imagen ' + (ati ? 'a ti' : 'al espejo') + '?'
      : 'Te alejas de un espejo plano a ' + con(v, 'm/s') + '. ¿Con qué rapidez se aleja tu imagen ' + (ati ? 'de ti' : 'del espejo') + '?';
    var falsas = ati ? [
      { h: con(v, 'm/s'), err: 'Ésa es la rapidez con que te acercas al espejo; tu imagen también se acerca: el doble.' },
      { h: con(v / 2, 'm/s'), err: 'No es la mitad: cada metro que avanzas, la imagen avanza otro hacia ti.' },
      { h: con(4 * v, 'm/s'), err: 'Sólo se duplica una vez: tú más tu imagen, ' + fmt(v) + ' + ' + fmt(v) + '.' }
    ] : [
      { h: con(2 * v, 'm/s'), err: 'Ésa es la rapidez con que se acerca a ti; al espejo se acerca igual que tú.' },
      { h: con(v / 2, 'm/s'), err: 'La imagen va igual que tú: tan atrás del espejo como tú adelante.' },
      { h: 'No se mueve', err: 'La imagen siempre está tan atrás del espejo como tú adelante: si te mueves, se mueve.' }
    ];
    return {
      en: en, ok: con(ok, 'm/s'), falsas: falsas,
      pasos: ['La imagen se mueve igual que tú, del otro lado del espejo: ' + con(v, 'm/s') + '.'].concat(ati ? ['Entre tú y ella: ' + fmt(v) + ' + ' + fmt(v) + ' = ' + b(con(2 * v, 'm/s')) + '.'] : ['Respecto al espejo: ' + b(con(v, 'm/s')) + '.']),
      datos: { tipo: 'rapImagen', v: v, del: ati ? 'ti' : 'espejo' }
    };
  }
  // Nivel 3: los espejos curvos, el puente con la parábola y la elipse de matemáticas.
  function fFoco() {
    var tipo = azar(['parabola', 'elipse', 'antena', 'faro']);
    if (tipo === 'parabola') {
      return deTexto('A un espejo con forma de parábola llegan rayos paralelos a su eje. ¿A dónde van al reflejarse?', 'Al foco', [
        ['Al vértice', 'El vértice es la punta del espejo; los rayos se juntan en el foco.'],
        ['Salen paralelos otra vez', 'Eso hace un espejo plano; la parábola los junta en el foco.'],
        ['Regresan por donde llegaron', 'Sólo regresa el rayo que llega por el eje; los demás van al foco.']
      ], ['En un espejo parabólico, todo rayo paralelo al eje se refleja hacia el foco.']);
    }
    if (tipo === 'elipse') {
      return deTexto('En un espejo con forma de elipse, la luz sale de un foco. ¿A dónde llega al reflejarse?', 'Al otro foco', [
        ['Al mismo foco', 'Sale de un foco y llega al otro: es la propiedad de la elipse.'],
        ['Al centro de la elipse', 'El centro está entre los focos; la luz llega al otro foco.'],
        ['Sale paralela al eje', 'Eso pasa con la parábola; en la elipse va de un foco al otro.']
      ], ['En un espejo elíptico, lo que sale de un foco se refleja hacia el otro foco. Como en la galería de los susurros.']);
    }
    if (tipo === 'antena') {
      return deTexto('Una antena parabólica de televisión recibe ondas paralelas del satélite. ¿Dónde va su receptor?', 'En el foco', [
        ['En el vértice', 'Las ondas no se juntan en el vértice, sino en el foco.'],
        ['En la orilla del plato', 'Las ondas reflejadas se juntan en el foco, no en la orilla.'],
        ['En cualquier punto del eje', 'Sólo en un punto se juntan todas: el foco.']
      ], ['El plato es una parábola: refleja todo lo paralelo hacia el foco, y ahí va el receptor.']);
    }
    return deTexto('El faro de un coche tiene su foco en el foco de un espejo parabólico. ¿Cómo sale la luz?', 'Paralela al eje', [
      ['Hacia el foco otra vez', 'Al revés: lo que sale del foco se refleja paralelo al eje.'],
      ['En todas direcciones', 'El espejo la ordena: sale paralela, en un haz.'],
      ['Hacia el vértice', 'El vértice está detrás del foco; la luz sale hacia adelante, paralela.']
    ], ['Es el camino al revés: lo paralelo llega al foco, y lo que sale del foco sale paralelo.']);
  }

  function genReflexion(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(azar([fNormal, fNormal, fEspejo, fImagen, fImagen, fConcepto]), 'Reflexión');
    if (nivel === 2) return intenta(azar([fEntre, fEntre, fEspejo, fCamina(false), fCamina(true), fImagenInv]), 'Reflexión');
    return intenta(azar([fEntreEspejo, fReflEspejo, fReflEspejo, fEspDeEntre, fRapidez, fCamina(true), fFoco]), 'Reflexión');
  }

  /* ==================================================================
     luz-refraccion · n = c/v; se acerca o se aleja de la normal
     ================================================================== */
  // Los índices de la tabla de la lección (aire, agua, vidrio y diamante) y otros de todos los días.
  var MEDIOS = {
    vacio: { n: 1, nom: 'el vacío' }, aire: { n: 1, nom: 'el aire' }, hielo: { n: 1.31, nom: 'el hielo' },
    agua: { n: 1.33, nom: 'el agua' }, alcohol: { n: 1.36, nom: 'el alcohol' }, aceite: { n: 1.47, nom: 'el aceite' },
    vidrio: { n: 1.5, nom: 'el vidrio' }, diamante: { n: 2.42, nom: 'el diamante' }
  };
  var TABLA_N = ['aire', 'agua', 'vidrio', 'diamante'];
  var CON_N = ['aire', 'hielo', 'agua', 'alcohol', 'aceite', 'vidrio', 'diamante'];
  function del(k) { return 'del ' + MEDIOS[k].nom.slice(3); }
  function al(k) { return 'al ' + MEDIOS[k].nom.slice(3); }
  function conN(k) { return k === 'aire' ? '' : ' (n = ' + fmt(MEDIOS[k].n) + ')'; }
  // Al salir a un medio de menos índice, el ángulo queda lejos de la reflexión total interna.
  function cruza(n1, n2, th) { return n1 <= n2 || Math.sin(th * Math.PI / 180) < 0.95 * n2 / n1; }
  var ANG_R = [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70];
  var ACERCA = 'Se acerca a la normal', ALEJA = 'Se aleja de la normal', NODESVIA = 'No se desvía: sólo cambia de rapidez',
    REBOTA = 'Rebota hacia atrás, como en un espejo';

  // Nivel 1: se acerca, se aleja o no se desvía.
  function qDireccion() {
    var a = azar(TABLA_N), b2 = azar(TABLA_N);
    if (a === b2) return null;
    var n1 = MEDIOS[a].n, n2 = MEDIOS[b2].n, th = Math.random() < 0.1 ? 0 : azar(ANG_R);
    if (!cruza(n1, n2, th)) return null;
    var en = th === 0
      ? 'Un rayo de luz pasa ' + del(a) + ' ' + al(b2) + ' de frente, por la normal. ¿Qué le pasa al cruzar?'
      : azar(['Un rayo de luz pasa ' + del(a) + ' ' + al(b2) + ' a ' + g(th) + ' de la normal. ¿Qué le pasa al cruzar?',
        'La luz de un láser llega ' + del(a) + ' ' + al(b2) + ' con ' + g(th) + ' desde la normal. ¿Qué hace el rayo al entrar ' + al(b2) + '?']);
    var mas = n2 > n1, ok = th === 0 ? NODESVIA : mas ? ACERCA : ALEJA;
    var porque = mas ? 'Entra a un medio de más índice, más lento: se acerca a la normal.' : 'Sale a un medio de menos índice, más rápido: se aleja de la normal.';
    var falsas = [];
    if (ok !== ACERCA) falsas.push([ACERCA, th === 0 ? 'De frente, por la normal, no se desvía: sólo cambia de rapidez.' : porque]);
    if (ok !== ALEJA) falsas.push([ALEJA, th === 0 ? 'De frente, por la normal, no se desvía: sólo cambia de rapidez.' : porque]);
    if (ok !== NODESVIA) falsas.push([NODESVIA, 'Sólo de frente, por la normal, no se desvía; con ' + g(th) + ' sí se desvía.']);
    falsas.push([REBOTA, 'Rebotar es la reflexión; aquí la luz cruza al otro material y se desvía.']);
    return deTexto(en, ok, falsas, [cap(MEDIOS[a].nom) + ' tiene n ≈ ' + fmt(n1) + ' y ' + MEDIOS[b2].nom + ', n ≈ ' + fmt(n2) + '.',
      th === 0 ? 'Llega de frente: no se desvía, sólo cambia de rapidez.' : porque], { tipo: 'dir', n1: n1, n2: n2, th: th });
  }
  // Nivel 1: en qué material va más lenta (o más rápida) la luz.
  function qLenta() {
    var mats = barajar(['vacio', 'aire', 'agua', 'vidrio', 'diamante']).slice(0, 3);
    if (mats.indexOf('vacio') >= 0 && mats.indexOf('aire') >= 0) return null;
    var lenta = Math.random() < 0.6;
    var orden = mats.slice().sort(function (x, y) { return MEDIOS[x].n - MEDIOS[y].n; });
    var ok = lenta ? orden[2] : orden[0];
    var en = 'La luz cruza ' + lista(mats.map(function (k) { return MEDIOS[k].nom; })) + '. ¿En cuál va más ' + (lenta ? 'lenta' : 'rápida') + '?';
    var falsas = mats.filter(function (k) { return k !== ok; }).map(function (k) {
      return ['En ' + MEDIOS[k].nom, (lenta ? 'Más índice, más lenta: ' : 'Menos índice, más rápida: ') + MEDIOS[ok].nom + ' tiene n ≈ ' + fmt(MEDIOS[ok].n) + ' y ' + MEDIOS[k].nom + ', n ≈ ' + fmt(MEDIOS[k].n) + '.'];
    });
    falsas.push(['Igual en los tres: a c', 'Sólo en el vacío va a c; en un material va a c/n, más lenta.']);
    return deTexto(en, 'En ' + MEDIOS[ok].nom, falsas, ['v = c/n: entre más índice, más lenta.', b('En ' + MEDIOS[ok].nom) + ', con n ≈ ' + fmt(MEDIOS[ok].n) + '.'],
      { tipo: 'lenta', k: mats, cual: lenta ? 'lenta' : 'rapida' });
  }
  // Materiales con índices de verdad y cuentas de cabeza: el vidrio y el acrílico (1.5), un vidrio de alto
  // índice para óptica (2), el diamante (2.4, de 2.42) y el dióxido de titanio (2.5).
  var MATS_N = [
    { q: 'un vidrio', n: 1.5 }, { q: 'un bloque de acrílico', n: 1.5 }, { q: 'un vidrio de alto índice', n: 2 },
    { q: 'un diamante', n: 2.4 }, { q: 'un cristal de dióxido de titanio', n: 2.5 }
  ];
  // Nivel 1 (y 2): v = c/n y n = c/v.
  function qV(enKm) {
    return function () {
      var m = azar(MATS_N), n = m.n, v = r12(C / n);
      if (Math.random() < 0.6) {
        var ok = enKm ? con(CKM / n, 'km/s') : conSci(v, 'm/s');
        var una = function (x) { return enKm ? con(x / 1000, 'km/s') : conSci(x, 'm/s'); };
        var en = enKm ? '¿A qué rapidez, en km/s, va la luz dentro de ' + m.q + ' (n = ' + fmt(n) + ')?'
          : azar(['En ' + m.q + ' (n = ' + fmt(n) + '), ¿a qué rapidez va la luz?', '¿Qué rapidez tiene la luz dentro de ' + m.q + ', con n = ' + fmt(n) + '?']);
        return {
          en: en, ok: ok,
          falsas: [
            si(C * n, { h: una(C * n), err: 'Se divide: v = c/n. Con × iría más rápido que en el vacío, y nada va más rápido que c.' }),
            { h: una(C), err: 'Ésa es en el vacío; adentro va más lenta: v = c/n.' },
            enKm ? si(v, { h: con(v, 'km/s'), err: 'Ésa está en m/s; en km/s, 300,000 ÷ ' + fmt(n) + '.' }) : si(n / C, { h: una(n / C), err: 'Volteaste la fracción: v = c/n.' }),
            si(v * 10, { h: una(v * 10), err: 'Revisa la cuenta: ' + fmt(3) + ' ÷ ' + fmt(n) + ' = ' + fmt(3 / n) + '.' })
          ],
          pasos: ['v = ' + fr('c', 'n') + ' = ' + (enKm ? fr('300,000' + NB + 'km/s', fmt(n)) + ' = ' + b(ok) : fr(sci(C), fmt(n)) + ' = ' + b(ok)) + '.'],
          datos: { tipo: 'v', n: n, u: enKm ? 'km/s' : 'm/s' }
        };
      }
      var dato = enKm ? con(CKM / n, 'km/s') : conSci(v, 'm/s');
      var enN = 'En ' + m.q + ', la luz va a ' + dato + '. ¿Cuál es su índice de refracción?';
      var nn = function (x) { return 'n = ' + num(x); };
      return {
        en: enN, ok: nn(n),
        falsas: [
          si(r12(1 / n), { h: nn(r12(1 / n)), err: 'n nunca es menor que 1: es c/v, no v/c.' }),
          si(n * 10, { h: nn(n * 10), err: 'Revisa la cuenta: ' + fmt(3) + ' ÷ ' + fmt(3 / n) + ' = ' + fmt(n) + '.' }),
          si(n / 10, { h: nn(n / 10), err: 'n nunca es menor que 1: la luz no va más rápido que en el vacío.' }),
          enKm ? si(C / (CKM / n), { h: nn(C / (CKM / n)), err: 'Usa las dos rapideces en las mismas unidades: c = 300,000 km/s.' })
            : si(C * v, { h: nn(C * v), err: 'Se divide: n = c/v.' })
        ],
        pasos: ['n = ' + fr('c', 'v') + ' = ' + (enKm ? fr('300,000', fmt(CKM / n)) : fr(sci(C), sci(v))) + ' = ' + b(fmt(n)) + '. No tiene unidades.'],
        datos: { tipo: 'n', v: v }
      };
    };
  }

  // Nivel 2: el ángulo adentro, mayor o menor.
  function qAngulo() {
    var a = azar(CON_N), b2 = azar(CON_N);
    if (a === b2) return null;
    var n1 = MEDIOS[a].n, n2 = MEDIOS[b2].n, th = azar(ANG_R);
    if (!cruza(n1, n2, th)) return null;
    var en = 'La luz pasa ' + del(a) + conN(a) + ' ' + al(b2) + conN(b2) + ' a ' + g(th) + ' de la normal. En el segundo medio, su ángulo es:';
    var menor = 'Menor que ' + g(th), mayor = 'Mayor que ' + g(th), igual = 'Igual: ' + g(th), cero = '0°: sigue por la normal';
    var mas = n2 > n1;
    return deTexto(en, mas ? menor : mayor, [
      mas ? [mayor, 'Entra a más índice, más lento: se acerca a la normal y el ángulo se achica.']
        : [menor, 'Sale a menos índice, más rápido: se aleja de la normal y el ángulo crece.'],
      [igual, 'Cambia de material y de rapidez: se desvía. Sólo de frente no se desvía.'],
      [cero, mas ? 'Se acerca a la normal, pero no hasta quedar en ella.' : 'Se aleja de la normal: no se pega a ella.']
    ], ['El índice pasa de ' + fmt(n1) + ' a ' + fmt(n2) + ': ' + (mas ? 'entra a más índice y se acerca a la normal' : 'sale a menos índice y se aleja de la normal') + '.',
      'Su ángulo es ' + b((mas ? menor : mayor).toLowerCase()) + '.'],
    { tipo: 'angulo2', n1: n1, n2: n2, th: th });
  }
  // Nivel 2: cuánto tarda la luz en una fibra óptica (n = 1.5).
  var FIBRA_KM = [1, 2, 3, 4, 5, 10, 20, 30, 40, 50, 60, 80, 100, 150, 200, 300, 400, 500, 600, 1000, 1500, 2000, 3000, 4000, 9000];
  function qFibra() {
    var dkm = azar(FIBRA_KM), d = dkm * 1000, n = 1.5, v = C / n, t = r12(d / v);
    var en = azar([
      'Una fibra óptica (n = 1.5) mide ' + con(dkm, 'km') + '. ¿Cuánto tarda la luz en recorrerla?',
      'Un cable de fibra óptica de ' + con(dkm, 'km') + ' tiene n = 1.5. ¿Cuánto tarda la luz en cruzarlo?'
    ]);
    var bien = 't = ' + num(d) + ' ÷ ' + pp(sci(v)) + ' = ' + con(t, 's');
    return {
      en: en, ok: con(t, 's'),
      falsas: [
        si(d / C, { h: con(d / C, 's'), err: 'Ése es el tiempo en el vacío; en la fibra va a c/n = ' + conSci(v, 'm/s') + '.' }),
        si(d / (C * n), { h: con(d / (C * n), 's'), err: 'v = c/n, no c · n: adentro va más lenta.' }),
        si(t / 1000, { h: con(t / 1000, 's'), err: 'Pasa los km a metros: × 1,000.' })
      ].concat(deslices(t, 's', bien)),
      pasos: ['v = ' + fr('c', 'n') + ' = ' + conSci(v, 'm/s') + '; ' + con(dkm, 'km') + ' = ' + con(d, 'm') + '.', 't = ' + fr('d', 'v') + ' = ' + fr(num(d), sci(v)) + ' = ' + b(con(t, 's')) + '.'],
      datos: { tipo: 'tFibra', d: d, n: n }
    };
  }
  // Nivel 2: el prisma. Entre más cerca del violeta, más se desvía.
  var COLORES = ['rojo', 'naranja', 'amarillo', 'verde', 'azul', 'violeta'];
  function qPrisma() {
    var i = Math.floor(Math.random() * 6), j = Math.floor(Math.random() * 6);
    if (i === j || (Math.min(i, j) === 0 && Math.max(i, j) === 5)) return null;   // el rojo y el violeta, en la lección
    var mas = Math.random() < 0.6, ok = mas ? Math.max(i, j) : Math.min(i, j), otro = ok === i ? j : i;
    return deTexto('Al cruzar un prisma, ¿qué color se desvía ' + (mas ? 'más' : 'menos') + ': el ' + COLORES[i] + ' o el ' + COLORES[j] + '?',
      'El ' + COLORES[ok], [
        ['El ' + COLORES[otro], 'Al revés: entre más cerca del violeta, más se desvía; el rojo es el que menos.'],
        ['Los dos igual', 'Cada color tiene su propio índice en el vidrio: se desvían distinto.'],
        ['Depende del tamaño del prisma', 'El orden no cambia con el prisma: el violeta siempre se desvía más que el rojo.']
      ], ['Del rojo al violeta, cada color se desvía más: ' + b('el ' + COLORES[ok]) + ' se desvía ' + (mas ? 'más' : 'menos') + '.'],
      { tipo: 'prisma', i: i, j: j, cual: mas ? 'mas' : 'menos' });
  }

  // Nivel 3: cuánto tarda de más en la fibra.
  function qRetraso() {
    var dkm = azar([150, 300, 450, 600, 900, 1200, 1500, 1800, 2400, 3000, 4500, 9000]), d = dkm * 1000, n = 1.5;
    var tv = r12(d / C), tf = r12(d * n / C), dt = r12(tf - tv);
    var en = azar([
      'La luz cruza ' + con(dkm, 'km') + ' de fibra óptica (n = 1.5). ¿Cuánto tarda de más que si fuera por el vacío?',
      'Una señal recorre ' + con(dkm, 'km') + ' por una fibra óptica de n = 1.5. ¿Cuánto más tarda que por el vacío?'
    ]);
    var bien = num(tf) + ' − ' + num(tv) + ' = ' + con(dt, 's');
    return {
      en: en, ok: con(dt, 's'),
      falsas: [
        si(tf, { h: con(tf, 's'), err: 'Ése es todo el tiempo en la fibra; réstale el del vacío.' }),
        si(tv, { h: con(tv, 's'), err: 'Ése es el tiempo en el vacío.' }),
        si(tf + tv, { h: con(tf + tv, 's'), err: 'Se restan, no se suman: ' + bien + '.' })
      ].concat(deslices(dt, 's', bien)),
      pasos: ['En el vacío: ' + fr(num(d), sci(C)) + ' = ' + con(tv, 's') + '; en la fibra, 1.5 veces más: ' + con(tf, 's') + '.', 'De más: ' + num(tf) + ' − ' + num(tv) + ' = ' + b(con(dt, 's')) + '.'],
      datos: { tipo: 'retraso', d: d, n: n }
    };
  }
  // Nivel 3: qué distancia recorre la luz adentro de un material en tanto tiempo.
  function qDMat() {
    var m = azar(MATS_N), n = m.n, t = azar([1e-9, 2e-9, 3e-9, 4e-9, 5e-9, 6e-9, 1e-8, 2e-8]), d = r12(C * t / n);
    var en = azar(['¿Qué distancia recorre la luz en ' + conSci(t, 's') + ' dentro de ' + m.q + ' (n = ' + fmt(n) + ')?',
      'Un pulso de luz viaja ' + conSci(t, 's') + ' dentro de ' + m.q + ', con n = ' + fmt(n) + '. ¿Qué distancia recorre?']);
    var bien = 'd = ' + pp(sci(C / n)) + ' × ' + pp(sci(t)) + ' = ' + con(d, 'm');
    return {
      en: en, ok: con(d, 'm'),
      falsas: [
        si(C * t, { h: con(C * t, 'm'), err: 'Ésa es en el vacío; adentro va a v = c/n.' }),
        si(C * t * n, { h: con(C * t * n, 'm'), err: 'Se divide entre n: v = c/n; adentro va más lenta.' })
      ].concat(deslices(d, 'm', bien)),
      pasos: ['v = ' + fr('c', 'n') + ' = ' + fr(sci(C), fmt(n)) + ' = ' + conSci(C / n, 'm/s') + '.', 'd = vt = ' + pp(sci(C / n)) + ' × ' + pp(sci(t)) + ' = ' + b(con(d, 'm')) + '.'],
      datos: { tipo: 'dMat', t: t, n: n }
    };
  }
  // Nivel 3: el ángulo con que sale de un bloque de caras paralelas.
  function qSale() {
    var mat = azar(['vidrio', 'acrílico', 'hielo', 'cuarzo', 'plástico transparente', 'vidrio de ventana']), th = azar([10, 15, 20, 25, 35, 40, 45, 55, 60, 65, 70]);
    var en = azar([
      'Un rayo entra a un bloque de ' + mat + ' de caras paralelas a ' + g(th) + ' de la normal. ¿Con qué ángulo sale por la otra cara?',
      'La luz cruza una placa de ' + mat + ' de caras paralelas. Entra a ' + g(th) + ' de la normal. ¿Con qué ángulo sale?'
    ]);
    return {
      en: en, ok: g(th),
      falsas: [
        { h: 'Menor que ' + g(th), err: 'Adentro se acercó a la normal; al salir se aleja otra vez lo mismo y queda como al entrar.' },
        { h: 'Mayor que ' + g(th), err: 'Al salir se aleja de la normal sólo lo que se acercó al entrar: vuelve a ' + g(th) + '.' },
        { h: '0°', err: 'Sólo sigue por la normal si llega de frente.' },
        { h: g(90 - th), err: 'Ése es el ángulo con la cara del bloque, no con la normal.' }
      ],
      pasos: ['Al entrar se acerca a la normal; al salir, a un medio igual al de antes, se aleja lo mismo.', 'Sale paralelo al rayo que entró: ' + b(g(th)) + '.'],
      datos: { tipo: 'sale', th: th }
    };
  }
  // Nivel 3: en cuál de dos materiales va más rápida (o más lenta), y a cuánto.
  var NS = [1.5, 2, 2.4, 2.5];
  function qMasRapido() {
    var i = Math.floor(Math.random() * 4), j = Math.floor(Math.random() * 4);
    if (i === j) return null;
    var nA = NS[i], nB = NS[j], rapida = Math.random() < 0.55;
    var ganaA = rapida ? nA < nB : nA > nB, n = ganaA ? nA : nB, otraN = ganaA ? nB : nA;
    var L = ganaA ? 'A' : 'B', O = ganaA ? 'B' : 'A';
    var op = function (l, x) { return 'En ' + l + ', a ' + conSci(x, 'm/s'); };
    var en = 'El material A tiene n = ' + fmt(nA) + ' y el B, n = ' + fmt(nB) + '. ¿En cuál va más ' + (rapida ? 'rápida' : 'lenta') + ' la luz, y a qué rapidez?';
    return {
      en: en, ok: op(L, C / n),
      falsas: [
        { h: op(O, C / otraN), err: rapida ? 'Ésa es la del otro: más índice, más lenta.' : 'Ésa es la del otro: menos índice, más rápida.' },
        si(C * n, { h: op(L, C * n), err: 'Se divide: v = c/n; nada va más rápido que c.' }),
        si(C * otraN, { h: op(O, C * otraN), err: 'Se divide: v = c/n, y el de más índice va más lento.' })
      ],
      pasos: ['v = c/n: en A, ' + conSci(C / nA, 'm/s') + '; en B, ' + conSci(C / nB, 'm/s') + '.', 'Más ' + (rapida ? 'rápida' : 'lenta') + ': ' + b(op(L, C / n)) + '.'],
      datos: { tipo: 'masRapido', nA: nA, nB: nB, cual: rapida ? 'rapida' : 'lenta' }
    };
  }
  // Nivel 3: el largo de una fibra, por el tiempo.
  function qFibraD() {
    var t = azar([5e-6, 1e-5, 2e-5, 3e-5, 5e-5, 1e-4, 2e-4, 2.5e-4, 4e-4, 5e-4, 1e-3, 2e-3, 3e-3, 5e-3, 0.01, 0.02]), n = 1.5, v = C / n;
    var d = r12(v * t), dkm = r12(d / 1000);
    var en = azar([
      'La luz tarda ' + con(t, 's') + ' en recorrer una fibra óptica (n = 1.5). ¿Cuánto mide la fibra?',
      'Un pulso de luz cruza una fibra óptica de n = 1.5 en ' + con(t, 's') + '. ¿Qué largo tiene la fibra?'
    ]);
    var bien = 'd = ' + pp(sci(v)) + ' × ' + pp(num(t)) + ' = ' + con(d, 'm') + ' = ' + con(dkm, 'km');
    return {
      en: en, ok: con(dkm, 'km'),
      falsas: [
        si(C * t / 1000, { h: con(C * t / 1000, 'km'), err: 'En la fibra va a c/n = ' + conSci(v, 'm/s') + ', no a c.' }),
        si(C * t * n / 1000, { h: con(C * t * n / 1000, 'km'), err: 'v = c/n, no c · n: adentro va más lenta.' }),
        si(d, { h: con(d, 'km'), err: 'Eso está en metros: para km, ÷ 1,000.' })
      ].concat(deslices(dkm, 'km', bien)),
      pasos: ['v = ' + fr('c', 'n') + ' = ' + conSci(v, 'm/s') + '.', 'd = vt = ' + pp(sci(v)) + ' × ' + pp(num(t)) + ' = ' + con(d, 'm') + ' = ' + b(con(dkm, 'km')) + '.'],
      datos: { tipo: 'dFibra', t: t, n: n }
    };
  }

  function genRefraccion(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(azar([qDireccion, qDireccion, qDireccion, qLenta, qV(false), qV(false)]), 'Refracción');
    if (nivel === 2) return intenta(azar([qAngulo, qAngulo, qFibra, qFibra, qPrisma, qV(true)]), 'Refracción');
    return intenta(azar([qRetraso, qDMat, qV(true), qSale, qMasRapido, qFibraD]), 'Refracción');
  }

  /* ==================================================================
     luz-espectro · de los rayos gamma a las ondas de radio; todas van a c
     ================================================================== */
  // La tabla de la lección, de menor a mayor λ (en m). Las fronteras son aproximadas: los ejercicios se
  // quedan lejos de ellas.
  var REG = [
    { n: 'rayos gamma', art: 'los rayos gamma', va: 'son de menos de 0.01 nm', de: 0, a: 1e-11 },
    { n: 'rayos X', art: 'los rayos X', va: 'van de 0.01 nm a 10 nm', de: 1e-11, a: 1e-8 },
    { n: 'ultravioleta', art: 'el ultravioleta', va: 'va de 10 nm a 400 nm', de: 1e-8, a: 4e-7 },
    { n: 'luz visible', art: 'la luz visible', va: 'va de 400 nm a 750 nm', de: 4e-7, a: 7.5e-7 },
    { n: 'infrarrojo', art: 'el infrarrojo', va: 'va de 750 nm a 1 mm', de: 7.5e-7, a: 1e-3 },
    { n: 'microondas', art: 'las microondas', va: 'van de 1 mm a 1 m', de: 1e-3, a: 1 },
    { n: 'ondas de radio', art: 'las ondas de radio', va: 'son de más de 1 m', de: 1, a: Infinity }
  ];
  var ORDEN = 'De menor a mayor λ: rayos gamma, rayos X, ultravioleta, luz visible, infrarrojo, microondas y ondas de radio.';
  var ORDEN_CORTO = 'De menor a mayor λ: gamma, X, ultravioleta, visible, infrarrojo, microondas y radio.';
  // Longitudes de onda de cada región, con su unidad: [valor, unidad].
  var LAMS = [
    [[0.001, 'nm'], [0.002, 'nm'], [0.005, 'nm']],
    [[0.05, 'nm'], [0.1, 'nm'], [0.2, 'nm'], [0.5, 'nm'], [1, 'nm'], [2, 'nm']],
    [[50, 'nm'], [100, 'nm'], [150, 'nm'], [200, 'nm'], [250, 'nm'], [300, 'nm'], [350, 'nm']],
    [[450, 'nm'], [500, 'nm'], [550, 'nm'], [600, 'nm'], [650, 'nm']],
    [[900, 'nm'], [1000, 'nm'], [1500, 'nm'], [3000, 'nm'], [0.01, 'mm'], [0.1, 'mm']],
    [[5, 'mm'], [1, 'cm'], [2, 'cm'], [3, 'cm'], [6, 'cm'], [10, 'cm']],
    [[3, 'm'], [10, 'm'], [30, 'm'], [100, 'm'], [300, 'm'], [1, 'km']]
  ];
  var EN_M = { nm: 1e-9, mm: 1e-3, cm: 0.01, m: 1, km: 1000 };
  function region(lam) { for (var i = 0; i < REG.length; i++) if (lam >= REG[i].de && lam < REG[i].a) return i; return -1; }
  // Las falsas de una pregunta de región: las vecinas y, si se pide, la del otro lado (la de quien invierte
  // el orden de las frecuencias).
  function vecinas(i, dato, espejo) {
    var out = [], usadas = {};
    usadas[i] = true;
    if (espejo && 6 - i !== i) {
      usadas[6 - i] = true;
      out.push([cap(REG[6 - i].n), 'Al revés: a mayor frecuencia, menor longitud de onda. ' + cap(REG[i].art) + ' ' + REG[i].va + '.']);
    }
    [i - 1, i + 1, i - 2, i + 2, i - 3, i + 3].forEach(function (k) {
      if (out.length < 3 && k >= 0 && k < REG.length && !usadas[k]) {
        usadas[k] = true;
        out.push([cap(REG[k].n), cap(REG[k].art) + ' ' + REG[k].va + '; ' + dato + ' cae en ' + REG[i].art + '.']);
      }
    });
    return out;
  }

  // Nivel 1: en qué región cae una λ.
  function eRegion() {
    var i = Math.floor(Math.random() * 7), l = azar(LAMS[i]), lam = r12(l[0] * EN_M[l[1]]), dato = con(l[0], l[1]);
    var en = azar([
      'Una onda electromagnética tiene λ = ' + dato + '. ¿En qué región del espectro cae?',
      'Unas ondas electromagnéticas miden ' + dato + ' de longitud de onda. ¿Qué tipo de onda son?'
    ]);
    return deTexto(en, cap(REG[i].n), vecinas(i, dato, false), [cap(REG[i].art) + ' ' + REG[i].va + ': ' + dato + ' cae en ' + b(REG[i].art) + '.'], { tipo: 'region', lam: lam });
  }
  // Nivel 1 (y 2): de cuatro, cuál tiene mayor o menor λ o f.
  var CRIT = [
    { t: 'mayor longitud de onda', max: true }, { t: 'menor longitud de onda', max: false },
    { t: 'mayor frecuencia', max: false }, { t: 'menor frecuencia', max: true }
  ];
  function eOrden4() {
    var idx = barajar([0, 1, 2, 3, 4, 5, 6]).slice(0, 4), c = azar(CRIT);
    var ok = c.max ? Math.max.apply(null, idx) : Math.min.apply(null, idx);
    var en = ('De ' + lista(idx.map(function (k) { return REG[k].art; }))).replace(/^De el /, 'Del ') + ', ¿cuál tiene ' + c.t + '?';
    var esF = /frecuencia/.test(c.t);
    return deTexto(en, cap(REG[ok].n), idx.filter(function (k) { return k !== ok; }).map(function (k) {
      return [cap(REG[k].n), (esF ? 'A mayor λ, menor frecuencia. ' : '') + ORDEN];
    }), [ORDEN_CORTO, (esF ? 'A mayor λ, menor frecuencia. ' : '') + cap(c.t) + ': ' + b(REG[ok].art) + '.'], { tipo: 'orden4', idx: idx, crit: c.t });
  }
  // Nivel 1: todas van a c en el vacío.
  function eRapidez() {
    var i = Math.floor(Math.random() * 7), j = Math.floor(Math.random() * 7);
    if (i === j || (Math.min(i, j) === 1 && Math.max(i, j) === 6)) return null;   // los rayos X y la radio, en la lección
    return deTexto('En el vacío, ¿qué va más rápido: ' + REG[i].art + ' o ' + REG[j].art + '?', 'Van igual de rápido: a c', [
      [cap(REG[i].n), 'Todas las ondas electromagnéticas van a c en el vacío.'],
      [cap(REG[j].n), 'Todas las ondas electromagnéticas van a c en el vacío.'],
      ['La de mayor frecuencia', 'La frecuencia cambia la λ, no la rapidez: todas van a c.']
    ], ['Todas son ondas electromagnéticas: en el vacío, todas van a ' + b('c = ' + CS) + '.'], { tipo: 'igual' });
  }

  // Nivel 2: la frecuencia de una luz, con λ en nm.
  var LUCES_NM = [
    ['Una luz roja', [750, 625]], ['Una luz naranja', [600]], ['Una luz verde', [500]], ['Una luz azul', [480]],
    ['Una luz violeta', [400]], ['Una lámpara de luz negra (ultravioleta)', [375]], ['Una lámpara germicida (ultravioleta)', [250]],
    ['Una luz ultravioleta', [100, 150, 200, 300]], ['Una luz infrarroja', [1000, 1200, 1500, 3000]], ['Un haz de rayos X', [0.1, 0.2, 0.5, 1]]
  ];
  function eFrec() {
    var o = azar(LUCES_NM), x = azar(o[1]), lam = r12(x * 1e-9), f = r12(C / lam);
    var hz = function (y) { return conSci(y, 'Hz'); };
    var bien = 'f = ' + pp(sci(C)) + ' ÷ ' + pp(sci(lam)) + ' = ' + hz(f);
    return {
      en: o[0] + ' tiene λ = ' + con(x, 'nm') + '. ¿Cuál es su frecuencia?', ok: hz(f),
      falsas: [
        si(f / 1000, { h: hz(f / 1000), err: 'Un nm es 10⁻⁹ m, no 10⁻⁶ m.' }),
        si(C / x, { h: hz(C / x), err: 'Primero pasa los nm a metros: ' + con(x, 'nm') + ' = ' + conSci(lam, 'm') + '.' }),
        si(C * lam, { h: hz(C * lam), err: 'Se divide: f = c/λ.' }),
        si(f * 10, { h: hz(f * 10), err: 'Revisa la cuenta: ' + bien + '.' }),
        si(f / 10, { h: hz(f / 10), err: 'Revisa la cuenta: ' + bien + '.' })
      ],
      pasos: [con(x, 'nm') + ' = ' + conSci(lam, 'm') + '.', 'f = ' + fr('c', 'λ') + ' = ' + fr(sci(C), sci(lam)) + ' = ' + b(hz(f)) + '.'],
      datos: { tipo: 'f', lam: lam }
    };
  }
  // Nivel 2: en qué región cae una frecuencia.
  var FRECS = [1e6, 3e6, 3e7, 1.5e8, 3e9, 1e10, 3e10, 6e10, 3e12, 3e13, 1e14, 2e14, 5e14, 6e14, 1e15, 1.5e15, 3e15, 1e16, 1e17, 3e17, 3e18, 1e20, 3e20, 1e21];
  function eRegionF() {
    var f = azar(FRECS), lam = r12(C / f), i = region(lam);
    var dato = conSci(f, 'Hz');
    var en = azar([
      'Una onda electromagnética tiene f = ' + dato + '. ¿En qué región del espectro cae?',
      '¿Qué tipo de onda electromagnética tiene una frecuencia de ' + dato + '?'
    ]);
    var lamTxt = lam >= 1e-3 && lam < 1 ? con(lam, 'm') + ' = ' + con(r12(lam * (lam >= 0.01 ? 100 : 1000)), lam >= 0.01 ? 'cm' : 'mm')
      : lam < 1e-6 ? con(r12(lam * 1e9), 'nm') : con(lam, 'm');
    return deTexto(en, cap(REG[i].n), vecinas(i, con(lam, 'm'), true),
      ['λ = ' + fr(sci(C), sci(f)) + ' = ' + lamTxt + ': cae en ' + b(REG[i].art) + '.'], { tipo: 'regionF', f: f });
  }
  // Nivel 2: si f cambia, λ cambia al revés; la rapidez no cambia.
  var FACT = [
    { k: 2, mas: 'el doble', menos: 'la mitad' }, { k: 3, mas: 'el triple', menos: 'la tercera parte' },
    { k: 4, mas: 'el cuádruple', menos: 'la cuarta parte' }
  ];
  function eRazon() {
    var fa = azar(FACT), up = Math.random() < 0.5, deF = Math.random() < 0.5, pideV = Math.random() < 0.2;
    var dada = deF ? 'frecuencia' : 'longitud de onda', pedida = deF ? 'longitud de onda' : 'frecuencia';
    var en = 'La onda A tiene ' + (up ? fa.mas : fa.menos) + ' de ' + dada + ' que la B. ¿Cómo es ' + (pideV ? 'la rapidez de A en el vacío' : 'la ' + pedida + ' de A') + '?';
    if (pideV) {
      return deTexto(en, 'Igual: las dos van a c', [
        [cap(up ? fa.mas : fa.menos) + ' que la de B', 'Todas las ondas electromagnéticas van a c en el vacío.'],
        [cap(up ? fa.menos : fa.mas) + ' que la de B', 'Todas las ondas electromagnéticas van a c en el vacío.'],
        ['Depende de su color', 'En el vacío todas van a c, de cualquier color o región.']
      ], ['En el vacío, todas van a ' + b('c') + '.'], { tipo: 'razon', k: fa.k, up: up, pide: 'v' });
    }
    var ok = cap(up ? fa.menos : fa.mas) + ' que la de B';
    return deTexto(en, ok, [
      [cap(up ? fa.mas : fa.menos) + ' que la de B', 'Van al revés: c = λf es fijo, así que si una crece, la otra se achica.'],
      ['Igual a la de B', 'La ' + pedida + ' sí cambia; la que no cambia es la rapidez: c.'],
      ['Depende de su rapidez', 'Todas van a c: ' + (deF ? 'λ = c/f' : 'f = c/λ') + '.']
    ], ['c = λf es fijo: si la ' + dada + ' es ' + (up ? fa.mas : fa.menos) + ', la ' + pedida + ' es ' + b(up ? fa.menos : fa.mas) + '.'],
    { tipo: 'razon', k: fa.k, up: up, pide: deF ? 'lam' : 'f' });
  }

  // Nivel 3: ordenar tres regiones.
  var CORTO = ['rayos gamma', 'rayos X', 'ultravioleta', 'luz visible', 'infrarrojo', 'microondas', 'radio'];
  function eOrdenar() {
    var idx = barajar([0, 1, 2, 3, 4, 5, 6]).slice(0, 3), porF = Math.random() < 0.5, asc = Math.random() < 0.5;
    // De menor a mayor λ es el orden de la tabla; de menor a mayor f, el contrario.
    var crece = (porF ? !asc : asc);
    var bien = idx.slice().sort(function (x, y) { return crece ? x - y : y - x; });
    var txt = function (o) { return cap(o.map(function (k) { return CORTO[k]; }).join(', ')); };
    var perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map(function (p) { return p.map(function (k) { return bien[k]; }); });
    var en = 'Ordena de ' + (asc ? 'menor a mayor' : 'mayor a menor') + ' ' + (porF ? 'frecuencia' : 'longitud de onda') + ': ' +
      lista(idx.map(function (k) { return REG[k].art; })) + '.';
    var falsas = perms.slice(1).map(function (p, k) {
      return [txt(p), k === 4 ? 'Está al revés. ' + (porF ? 'A mayor λ, menor frecuencia. ' : '') + ORDEN : 'Revisa el orden. ' + (porF ? 'A mayor λ, menor frecuencia. ' : '') + ORDEN];
    });
    var reves = falsas.pop();
    falsas = [reves].concat(barajar(falsas).slice(0, 2));
    return deTexto(en, txt(bien), falsas, [ORDEN, (porF ? 'Las frecuencias van al revés. ' : '') + b(txt(bien)) + '.'],
      { tipo: 'ordenar', idx: idx, porF: porF, asc: asc });
  }
  // Nivel 3: λ en nm, con f en Hz.
  function eLamNm() {
    var o = azar(LUCES_NM), x = azar(o[1]), lam = r12(x * 1e-9), f = r12(C / lam);
    var bien = 'λ = ' + conSci(lam, 'm') + ' = ' + con(x, 'nm');
    return {
      en: o[0] + ' tiene una frecuencia de ' + conSci(f, 'Hz') + '. ¿Cuál es su longitud de onda, en nm?', ok: con(x, 'nm'),
      falsas: [
        si(lam, { h: con(lam, 'nm'), err: 'Ése es el valor en metros: falta pasarlo a nm (1 nm = 10⁻⁹ m).' }),
        si(lam * 1e6, { h: con(lam * 1e6, 'nm'), err: 'Un metro tiene 10⁹ nm, no 10⁶.' }),
        si(f / C * 1e9, { h: con(f / C * 1e9, 'nm'), err: 'Volteaste la fracción: λ = c/f.' })
      ].concat(deslices(x, 'nm', bien)),
      pasos: ['λ = ' + fr('c', 'f') + ' = ' + fr(sci(C), sci(f)) + ' = ' + conSci(lam, 'm') + '.', 'En nm: ' + b(con(x, 'nm')) + '.'],
      datos: { tipo: 'lam', f: f, u: 'nm' }
    };
  }
  // Nivel 3: qué pasa con λ y con la rapidez si f cambia (o al revés).
  function eRazon3() {
    var fa = azar(FACT), up = Math.random() < 0.5, deF = Math.random() < 0.5;
    var verbo = up ? { 2: 'se duplica', 3: 'se triplica', 4: 'se cuadruplica' }[fa.k] : { 2: 'baja a la mitad', 3: 'baja a la tercera parte', 4: 'baja a la cuarta parte' }[fa.k];
    var dada = deF ? 'la frecuencia' : 'la longitud de onda', pedida = deF ? 'la longitud de onda' : 'la frecuencia';
    var contrario = up ? { 2: 'baja a la mitad', 3: 'baja a la tercera parte', 4: 'baja a la cuarta parte' }[fa.k] : { 2: 'se duplica', 3: 'se triplica', 4: 'se cuadruplica' }[fa.k];
    var en = 'Si ' + dada + ' de una onda de luz ' + verbo + ', ¿qué pasa con ' + pedida + ' y con su rapidez en el vacío?';
    var ok = cap(pedida) + ' ' + contrario + '; la rapidez no cambia';
    return deTexto(en, ok, [
      [cap(pedida) + ' ' + verbo + '; la rapidez no cambia', 'Van al revés: c = λf es fijo.'],
      [cap(pedida) + ' no cambia; la rapidez ' + verbo, 'La rapidez en el vacío siempre es c; la que cambia es ' + pedida + '.'],
      [cap(pedida) + ' ' + contrario + '; la rapidez ' + verbo, 'La rapidez en el vacío siempre es c.']
    ], ['En el vacío todas van a c, y c = λf: si ' + dada + ' ' + verbo + ', ' + pedida + ' ' + b(contrario) + '.'],
    { tipo: 'razon3', k: fa.k, up: up, pide: deF ? 'lam' : 'f' });
  }

  function genEspectro(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(azar([eRegion, eRegion, eOrden4, eOrden4, eRapidez]), 'Espectro');
    if (nivel === 2) return intenta(azar([eFrec, eFrec, eRegionF, eRegionF, eRazon, eOrden4]), 'Espectro');
    return intenta(azar([eOrdenar, eOrdenar, eLamNm, eRazon3, eRegionF]), 'Espectro');
  }

  M.GENERADORES['luz-rapidez'] = genRapidez;
  M.GENERADORES['luz-reflexion'] = genReflexion;
  M.GENERADORES['luz-refraccion'] = genRefraccion;
  M.GENERADORES['luz-espectro'] = genEspectro;

  // Para las pruebas: los formatos, las tablas y el filtro de lo ya resuelto.
  M.luz = {
    fmt: fmt, sci: sci, num: num, repite: repite, cantidades: cantidades, huella: huella, claveTexto: claveTexto, clave: clave,
    MEDIOS: MEDIOS, REG: REG, YA_RESUELTOS: YA_RESUELTOS, DE_LA_HOJA: DE_LA_HOJA, EN_LA_TAREA: EN_LA_TAREA
  };
})();
