/*
 * ejercicios-mru.js — Física, semana 9: «Movimiento rectilíneo uniforme», el primer tema de
 * cinemática del temario. Generadores para la práctica sin fin y el reto relámpago.
 *
 * Se carga después de ejercicios-motor.js y ejercicios-fisica.js: usa los ayudantes de
 * M.fisica (armar, azar…). Cuatro generadores, con tres niveles cada uno:
 *
 *   mru-vdt        v = d/t, d = v·t y t = d/v.
 *                  1 · las mismas unidades (m con s, km con h)
 *                  2 · km/h con segundos (dos paréntesis) o minutos con km/h
 *                  3 · ¿a qué hora llega?, el tren que cruza un puente, de m/s a km/h
 *   mru-media      la rapidez media es la distancia total entre el tiempo total.
 *                  1 · dos tramos, cada uno con su distancia y su tiempo
 *                  2 · dos tramos con su rapidez y su tiempo; distancia contra desplazamiento
 *                  3 · ida y vuelta a dos rapideces: la trampa del promedio
 *   mru-encuentro  de frente, las rapideces se suman; en el mismo sentido, se restan.
 *                  1 · ¿cuándo se encuentran de frente?
 *                  2 · ¿cuándo lo alcanza? y ¿dónde se encuentran?
 *                  3 · salidas a horas distintas, y las dos ecuaciones de posición igualadas
 *   mru-grafica    la gráfica x–t: la pendiente que sale de dos lecturas es la velocidad.
 *                  1 · rectas que suben · 2 · también rectas que bajan (velocidad negativa)
 *                  3 · x = x₀ + v·t: la ecuación, dónde estará, cuándo pasa por un lugar
 *
 * Todos los números salen para hacer de cabeza. Cada opción falsa es un error real, con su
 * explicación: voltear la fracción, multiplicar en vez de dividir, no convertir los km/h o los
 * minutos, voltear los paréntesis de km/h ↔ m/s, leer 2.5 h como 2 h 50 min, promediar las
 * rapideces, restar las rapideces de frente o sumarlas en un alcance, olvidar el signo o la
 * posición inicial. Si un error no da un número limpio, no se ofrece: se buscan otros datos.
 * Lo que trae la tarea (examenes-pdf/tarea-mru.html) y los ejemplos resueltos de la lección no
 * salen aquí: ver EN_LA_TAREA. M.mru queda expuesto para las pruebas.
 */
(function () {
  'use strict';

  var M = window.TercialMotor;
  if (!M || !M.fisica) return;
  var F = M.fisica;
  var azar = F.azar, MENOS = F.MENOS;
  var NB = ' ';

  /* ---------- Números y textos ---------- */
  // Punto decimal, coma de miles, signo menos tipográfico y a lo más dos decimales.
  function fmt(x) {
    var r = Math.round(x * 100) / 100;
    if (r === 0) r = 0;
    var s = Math.abs(r).toFixed(2).replace(/\.?0+$/, '');
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (r < 0 ? MENOS : '') + p.join('.');
  }
  // Se escribe exacto con dos decimales o menos (sin «≈») y no es infinito.
  function exacto(x) { return isFinite(x) && Math.abs(x * 100 - Math.round(x * 100)) < 1e-6; }
  function con(x, u) { return fmt(x) + NB + u; }
  // Lo que tiene dirección lleva su signo: +3 m/s, −4 m/s (como en Gráficas I).
  function sig(x) { return (x > 0 ? '+' : '') + fmt(x); }
  function fr(n, d) { return '<span class="fr"><span class="fr__n">' + n + '</span><span class="fr__d">' + d + '</span></span>'; }
  // km/h ↔ m/s con dos paréntesis, como en Conversiones: uno para la distancia y otro para el tiempo.
  function par(html) { return '<span class="conv-pot"><span class="conv-par">(</span>' + html + '<span class="conv-par">)</span></span>'; }
  var KM_A_M = par(fr('1,000' + NB + 'm', '1' + NB + 'km')), H_A_S = par(fr('1' + NB + 'h', '3,600' + NB + 's'));
  var M_A_KM = par(fr('1' + NB + 'km', '1,000' + NB + 'm')), S_A_H = par(fr('3,600' + NB + 's', '1' + NB + 'h'));
  function minus(q) { return q.charAt(0).toLowerCase() + q.slice(1); }
  function entre(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

  // Minutos desde la medianoche → «8:40 a.m.», «12:30 p.m.».
  function reloj(m) {
    m = Math.round(m);
    var h = Math.floor(m / 60) % 24, mm = m % 60;
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + (mm < 10 ? '0' : '') + mm + NB + (h < 12 ? 'a.m.' : 'p.m.');
  }
  // Minutos → «2 h 45 min», «45 min», «3 h».
  function duracion(m) {
    m = Math.round(m);
    var h = Math.floor(m / 60), r = m % 60;
    return (h ? h + NB + 'h' : '') + (h && r ? ' ' : '') + (r ? r + NB + 'min' : '');
  }
  // Una fracción de hora: 20 min → 1/3 h (apilada).
  var FRAC_HORA = { 10: [1, 6], 12: [1, 5], 15: [1, 4], 20: [1, 3], 30: [1, 2], 40: [2, 3], 45: [3, 4] };
  function enHoras(min) { var f = FRAC_HORA[min]; return fr(f[0], f[1]); }

  /* ---------- Lo que ya trae la tarea no sale aquí ----------
     Cada ejercicio se reduce a sus cantidades en m, s y m/s, ordenadas: «L:36|T:4|V:9». Así están
     los 105 de la tarea (examenes-pdf/tarea-mru.html), con su respuesta, y los 5 ejemplos resueltos
     de la lección. Un enunciado de aquí repite uno de ellos si sus datos, sus datos con la respuesta
     o sus datos con el tercero de d, v y t dan la misma lista, aunque pregunte otra letra o use
     otras unidades. Las gráficas no hacen falta: sus rectas nunca son las de la tarea. */
  var EN_LA_TAREA = {};
  [
    'L:36|T:4|V:9', 'L:225000|T:10800|V:125/6', 'L:56|T:7|V:8', 'L:340000|T:14400|V:425/18', 'L:18|T:12|V:3/2',
    'L:405000|T:18000|V:45/2', 'L:147|T:14|V:21/2', 'L:66000|T:14400|V:55/12', 'L:1350|T:90|V:15',
    'L:1760000|T:7200|V:2200/9', 'L:15/2|T:6|V:5/4', 'L:104000|T:5760|V:325/18', 'L:2240|T:160|V:14',
    'L:9600|T:2880|V:10/3', 'L:1100|T:900|V:11/9', 'L:84|T:12|V:7', 'L:320000|T:18000|V:160/9',
    'L:190000|T:7200|V:475/18', 'L:117|T:13|V:9', 'L:54|T:45|V:6/5', 'L:102000|T:21600|V:85/18',
    'L:208|T:16|V:13', 'L:1040|T:65|V:16', 'L:1360|T:4|V:340', 'L:630000|T:25200|V:25', 'L:24|T:32|V:3/4',
    'L:2850|T:380|V:15/2', 'L:2040000|T:8640|V:2125/9', 'L:57000|T:2700|V:190/9', 'L:450|T:36|V:25/2',
    'L:2600|T:1800|V:13/9', 'L:46000|T:1440|V:575/18', 'L:221000|T:11700|V:170/9', 'V:3/2|V:3/2',
    'V:5/2|V:5/2', 'V:15/4|V:15/4', 'V:35/4|V:35/4', 'V:25/2|V:25/2', 'V:55/2|V:55/2', 'V:40|V:40',
    'V:11|V:11', 'V:18|V:18', 'V:22|V:22', 'V:60|V:60', 'V:250|V:250', 'V:200/9|V:23', 'V:25/18|V:7/5',
    'V:26|V:475/18', 'L:360|T:24|V:15', 'L:2100|T:150|V:14', 'L:420|T:300|V:7/5', 'L:3200|T:400|V:8',
    'L:450|T:20|V:45/2', 'L:900|T:240|V:15/4', 'L:1800|T:120|V:15', 'L:3300|T:600|V:11/2', 'L:800|T:50|V:16',
    'L:70000|T:2400|V:175/6', 'L:21000|T:2700|V:70/9', 'L:26000|T:1200|V:65/3', 'L:600|T:480|V:5/4',
    'L:7500|T:1500|V:5', 'L:129600|T:5400|V:24', 'L:15000|T:1200|V:25/2', 'L:6300|T:1800|V:7/2',
    'L:2400|T:180|V:40/3', 'L:90000|L:150000|T:3600|T:7200|V:200/9', 'L:24000|L:30000|T:3600|T:7200|V:5',
    'L:1200|L:1500|T:300|T:600|V:3', 'L:600|L:600|T:1200|V:1', 'L:12|L:30|T:7|V:6', 'V:20/9|V:8/3|V:10/3',
    'V:3/2|V:2|V:3', 'L:120000|L:180000|T:1800|T:5400|T:7200|V:125/6',
    'L:105000|L:225000|T:5400|T:9000|V:275/12', 'V:5/2|V:10/3|V:5', 'L:420|T:150|V:13/10|V:3/2',
    'L:1200|L:3000|T:300|V:4|V:6', 'L:60|T:40|V:9/2|V:6', 'L:300|L:1250|T:50|V:19|V:25',
    'L:12|L:48|L:96|T:12|V:3|V:4', 'L:60|L:96|T:24|V:3/2|V:4', 'L:150000|L:315000|T:5400|V:250/9|V:275/9',
    'L:350000|T:5400|T:12600|V:175/9|V:250/9', 'L:225000|L:360000|T:3600|T:9000|V:25',
    'L:120000|T:2700|V:175/9|V:25', 'L:250|T:50|V:5', 'L:255000|T:10800|V:425/18', 'L:1800|T:20|V:90',
    'V:25|V:25', 'V:50|V:50', 'V:20/3|V:25/3|V:100/9', 'L:405|T:45|V:4|V:5', 'L:15|T:30|V:1/2',
    'L:60|T:24|V:5/2', 'L:1200|T:120|V:10', 'L:18000|T:2400|V:15/2', 'L:4200|T:240|V:35/2',
    'L:297000|T:16200|V:55/3', 'L:220000|T:9000|V:220/9', 'L:21000|T:5400|V:35/9', 'L:30000|T:2700|V:100/9',
    'L:2700|T:1200|V:3/2|V:9/2', 'L:255|T:3/2|V:340', 'L:40000|L:130000|L:190000|V:25', 'L:150|T:10|V:15',
    'L:600|T:30|V:20', 'L:240000|T:10800|V:200/9', 'V:20|V:20', 'L:220000|T:9900|V:200/9'
  ].forEach(function (k) { EN_LA_TAREA[k] = true; });

  var A_SI = { m: [1, 1], km: [1000, 1], s: [1, 1], min: [60, 1], h: [3600, 1], 'm/s': [1, 1], 'km/h': [5, 18] };
  var DIM = { m: 'L', km: 'L', s: 'T', min: 'T', h: 'T', 'm/s': 'V', 'km/h': 'V' };
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var r = a % b; a = b; b = r; } return a || 1; }
  function razon(n, d) { var g = mcd(n, d) * (d < 0 ? -1 : 1); return [n / g, d / g]; }
  // «31.5» → [63, 2]; «1,350» → [1350, 1].
  function decimal(s) {
    var p = s.replace(/,/g, '').split('.');
    return razon(Number(p[0] + (p[1] || '')), p[1] ? Math.pow(10, p[1].length) : 1);
  }
  // Las cantidades con unidad de un enunciado, ya en el SI: [{ d: 'L' | 'T' | 'V', v: [n, d] }].
  function cantidades(html) {
    var t = String(html || '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/[\u00a0\u202f]/g, ' ');
    var re = /(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)\s?(km\/h|m\/s|km|min|m|s|h)(?![A-Za-z\u00c0-\u024f])/g;
    var out = [], m;
    while ((m = re.exec(t))) {
      var n = decimal(m[1]), f = A_SI[m[2]];
      out.push({ d: DIM[m[2]], v: razon(n[0] * f[0], n[1] * f[1]) });
    }
    return out;
  }
  function huella(lista) {
    return lista.slice().sort(function (a, b) {
      return a.d < b.d ? -1 : a.d > b.d ? 1 : a.v[0] * b.v[1] - b.v[0] * a.v[1];
    }).map(function (c) { return c.d + ':' + c.v[0] + (c.v[1] !== 1 ? '/' + c.v[1] : ''); }).join('|');
  }
  // Con dos de d, v y t de un mismo móvil, el tercero.
  function completa(datos) {
    if (datos.length !== 2 || datos[0].d === datos[1].d) return null;
    var x = {};
    datos.forEach(function (c) { x[c.d] = c.v; });
    if (!x.L) x.L = razon(x.V[0] * x.T[0], x.V[1] * x.T[1]);
    else if (!x.T && x.V[0]) x.T = razon(x.L[0] * x.V[1], x.L[1] * x.V[0]);
    else if (!x.V && x.T[0]) x.V = razon(x.L[0] * x.T[1], x.L[1] * x.T[0]);
    else return null;
    return [{ d: 'L', v: x.L }, { d: 'T', v: x.T }, { d: 'V', v: x.V }];
  }
  function repite(p) {
    var datos = cantidades(p.en), c = [];
    if (!datos.length) return false;
    if (datos.length > 1) c.push(huella(datos));
    var t = completa(datos);
    if (t) c.push(huella(t));
    cantidades(p.ok).forEach(function (r) { c.push(huella(datos.concat([r]))); });
    return c.some(function (k) { return EN_LA_TAREA[k]; });
  }

  /* ---------- Armado ----------
     p = { en, ok, falsas: [{ h, err }] (las que no salen limpias van como null), pasos, ask }.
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
      ask: p.ask || 'Resuelve', tema: tema, pasos: p.pasos, texto: p.texto !== false
    });
  }
  function intenta(fn, tema) {
    var p = null;
    for (var i = 0; i < 80; i++) {
      p = fn();
      if (p && suficientes(p) && !repite(p)) break;
    }
    return arma(p, tema);
  }
  function nivelValido(n) { return n === 2 || n === 3 ? n : 1; }

  /* ==================================================================
     mru-vdt · Una fórmula, tres despejes
     ================================================================== */
  // Quién se mueve y a qué velocidades de verdad: en m/s (metros y segundos) y en km/h (km y horas).
  var EN_MS = [
    { q: 'Una corredora', vs: [3, 4, 5, 6] },
    { q: 'Un ciclista', vs: [4, 5, 6, 8, 10] },
    { q: 'Un auto', vs: [10, 15, 20, 25, 30] },
    { q: 'Un tren', vs: [15, 20, 25, 30, 40] }
  ];
  var SEGUNDOS = [4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 60];
  var EN_KMH = [
    { q: 'Un autobús', vs: [60, 70, 80, 90] },
    { q: 'Un auto', vs: [50, 60, 80, 100, 120] },
    { q: 'Un tren', vs: [80, 100, 120, 150] },
    { q: 'Un barco', vs: [20, 25, 30, 40] },
    { q: 'Un avión', vs: [720, 800, 960] }
  ];
  var HORAS = [2, 3, 4, 5];

  function sinUnidad(x, u) {
    return { h: fmt(x), err: 'Falta la unidad: un número solo no dice nada. Es ' + con(x, u) + '.' };
  }

  // Nivel 1: v, d o t con las mismas unidades.
  function vdtUno() {
    var enMs = Math.random() < 0.55;
    var c = azar(enMs ? EN_MS : EN_KMH), v = azar(c.vs), t = azar(enMs ? SEGUNDOS : HORAS), d = v * t;
    var ud = enMs ? 'm' : 'km', ut = enMs ? 's' : 'h', uv = ud + '/' + ut;
    var que = azar(['v', 'd', 't']);
    if (que === 'v') {
      return {
        en: c.q + ' recorre ' + con(d, ud) + ' en ' + con(t, ut) + ' a velocidad constante. ¿Qué velocidad lleva?',
        ok: con(v, uv),
        falsas: [
          { h: con(d * t, uv), err: 'Multiplicaste. La velocidad es la distancia entre el tiempo: v = d/t.' },
          exacto(t / d) ? { h: con(t / d, uv), err: 'Volteaste la fracción: arriba va la distancia y abajo el tiempo, v = d/t.' } : null,
          { h: con(v, ud), err: 'Una velocidad no va en ' + ud + ': ' + ud + ' ÷ ' + ut + ' = ' + uv + '.' },
          sinUnidad(v, uv)
        ],
        pasos: ['Datos: d = ' + con(d, ud) + ' y t = ' + con(t, ut) + '. Buscas v.',
          'v = ' + fr('d', 't') + ' = ' + con(d, ud) + ' ÷ ' + con(t, ut) + ' = <b>' + con(v, uv) + '</b>.']
      };
    }
    if (que === 'd') {
      return {
        en: c.q + ' va a ' + con(v, uv) + ' constantes. ¿Qué distancia recorre en ' + con(t, ut) + '?',
        ok: con(d, ud),
        falsas: [
          exacto(v / t) ? { h: con(v / t, ud), err: 'Dividiste. La distancia es la velocidad por el tiempo: d = v·t.' } : null,
          exacto(t / v) ? { h: con(t / v, ud), err: 'Dividiste el tiempo entre la velocidad. La distancia es la velocidad por el tiempo: d = v·t.' } : null,
          { h: con(d, uv), err: 'Una distancia va en ' + ud + ': (' + uv + ') × ' + ut + ' = ' + ud + '.' },
          sinUnidad(d, ud)
        ],
        pasos: ['Datos: v = ' + con(v, uv) + ' y t = ' + con(t, ut) + '. Buscas d.',
          'd = v·t = ' + con(v, uv) + ' × ' + con(t, ut) + ' = <b>' + con(d, ud) + '</b>.']
      };
    }
    return {
      en: '¿Cuánto tarda ' + minus(c.q) + ' en recorrer ' + con(d, ud) + ' a ' + con(v, uv) + ' constantes?',
      ok: con(t, ut),
      falsas: [
        { h: con(d * v, ut), err: 'Multiplicaste. El tiempo es la distancia entre la velocidad: t = d/v.' },
        exacto(v / d) ? { h: con(v / d, ut), err: 'Volteaste la fracción: arriba va la distancia, t = d/v.' } : null,
        { h: con(t, uv), err: 'Un tiempo va en ' + (ut === 's' ? 'segundos' : 'horas') + ': ' + ud + ' ÷ (' + uv + ') = ' + ut + '.' },
        sinUnidad(t, ut)
      ],
      pasos: ['Datos: d = ' + con(d, ud) + ' y v = ' + con(v, uv) + '. Buscas t.',
        't = ' + fr('d', 'v') + ' = ' + con(d, ud) + ' ÷ ' + con(v, uv) + ' = <b>' + con(t, ut) + '</b>.']
    };
  }

  // De km/h a m/s con dos paréntesis: sólo velocidades que dan m/s enteros.
  var KMH_A_MS = { 36: 10, 54: 15, 72: 20, 90: 25, 108: 30, 126: 35, 144: 40, 180: 50 };
  var EN_KMH_S = [
    { q: 'Un auto', vs: [36, 54, 72, 90, 108] },
    { q: 'Un autobús', vs: [54, 72, 90] },
    { q: 'Un tren', vs: [108, 126, 144, 180] },
    { q: 'Una moto', vs: [54, 72, 90, 108] }
  ];
  // Minutos con km/h.
  var EN_KMH_MIN = [
    { q: 'Un ciclista', vs: [12, 15, 18, 24, 30] },
    { q: 'Un autobús', vs: [48, 60, 72, 90] },
    { q: 'Un auto', vs: [60, 72, 90, 120] },
    { q: 'Un tren', vs: [90, 120, 150, 180] },
    { q: 'Un avión', vs: [720, 960] }
  ];
  function pasaKmh(kmh, v) { return 'Pasa la velocidad a m/s con dos paréntesis: ' + con(kmh, 'km/h') + NB + KM_A_M + H_A_S + ' = ' + con(v, 'm/s') + '.'; }
  function pasaMin(mn) { return 'Pasa el tiempo a horas: ' + con(mn, 'min') + ' = ' + enHoras(mn) + NB + 'h.'; }

  function vdtDos() {
    var tipo = azar(['kmh-d', 'kmh-d', 'kmh-t', 'min-v', 'min-d', 'min-t']);
    var c, kmh, v, t, d, mn, th;
    if (tipo === 'kmh-d') {
      c = azar(EN_KMH_S); kmh = azar(c.vs); v = KMH_A_MS[kmh]; t = azar([4, 5, 6, 8, 10, 12, 15, 20]); d = v * t;
      return {
        en: c.q + ' va a ' + con(kmh, 'km/h') + '. ¿Cuántos metros recorre en ' + con(t, 's') + '?',
        ok: con(d, 'm'),
        falsas: [
          { h: con(kmh * t, 'm'), err: 'Usaste ' + con(kmh, 'km/h') + ' con segundos. ' + pasaKmh(kmh, v) },
          { h: con(v, 'm'), err: con(v, 'm/s') + ' es la velocidad; falta multiplicar por el tiempo: d = v·t.' },
          exacto(kmh * 3.6 * t) ? { h: con(kmh * 3.6 * t, 'm'), err: 'Volteaste los paréntesis: así no se tachan los km ni las horas. El m/s es más grande que el km/h, así que el número baja: ' + con(kmh, 'km/h') + ' = ' + con(v, 'm/s') + '.' } : null,
          exacto(kmh / 60 * t) ? { h: con(kmh / 60 * t, 'm'), err: 'Una hora tiene 3,600 s, no 60: ' + con(kmh, 'km/h') + ' = ' + con(v, 'm/s') + '.' } : null
        ],
        pasos: [pasaKmh(kmh, v), 'd = v·t = ' + con(v, 'm/s') + ' × ' + con(t, 's') + ' = <b>' + con(d, 'm') + '</b>.']
      };
    }
    if (tipo === 'kmh-t') {
      // t múltiplo de 9: así el error de no convertir (d ÷ km/h) también sale limpio.
      c = azar(EN_KMH_S); kmh = azar(c.vs); v = KMH_A_MS[kmh]; t = azar([9, 18, 27, 36]); d = v * t;
      return {
        en: '¿Cuántos segundos tarda ' + minus(c.q) + ' en recorrer ' + con(d, 'm') + ' a ' + con(kmh, 'km/h') + '?',
        ok: con(t, 's'),
        falsas: [
          exacto(d / kmh) ? { h: con(d / kmh, 's'), err: 'Dividiste metros entre km/h. ' + pasaKmh(kmh, v) } : null,
          { h: con(d * v, 's'), err: 'Multiplicaste. El tiempo es la distancia entre la velocidad: t = d/v.' },
          exacto(d / (kmh / 60)) ? { h: con(d / (kmh / 60), 's'), err: 'Una hora tiene 3,600 s, no 60: ' + con(kmh, 'km/h') + ' = ' + con(v, 'm/s') + '.' } : null,
          exacto(v / d) ? { h: con(v / d, 's'), err: 'Volteaste la fracción: arriba va la distancia, t = d/v.' } : null
        ],
        pasos: [pasaKmh(kmh, v), 't = ' + fr('d', 'v') + ' = ' + con(d, 'm') + ' ÷ ' + con(v, 'm/s') + ' = <b>' + con(t, 's') + '</b>.']
      };
    }
    c = azar(EN_KMH_MIN); v = azar(c.vs);
    if (tipo === 'min-v') {
      mn = azar([10, 12, 15, 20, 30]); d = v * mn / 60;
      if (d !== Math.round(d)) return null;
      return {
        en: c.q + ' recorre ' + con(d, 'km') + ' en ' + con(mn, 'min') + ' a velocidad constante. ¿Qué velocidad lleva, en km/h?',
        ok: con(v, 'km/h'),
        falsas: [
          exacto(d / mn) ? { h: con(d / mn, 'km/h'), err: 'Dividiste entre minutos: así sale en kilómetros por minuto. ' + pasaMin(mn) } : null,
          exacto(d * 100 / mn) ? { h: con(d * 100 / mn, 'km/h'), err: con(mn, 'min') + ' no son ' + fmt(mn / 100) + NB + 'h: la hora tiene 60 minutos, no 100. ' + con(mn, 'min') + ' = ' + enHoras(mn) + NB + 'h.' } : null,
          exacto(d * mn / 60) ? { h: con(d * mn / 60, 'km/h'), err: 'Multiplicaste. La velocidad es la distancia entre el tiempo: v = d/t.' } : null,
          { h: con(v, 'km'), err: 'Una velocidad va en km/h: km ÷ h = km/h.' }
        ],
        pasos: [pasaMin(mn), 'v = ' + fr('d', 't') + ' = ' + con(d, 'km') + ' ÷ ' + enHoras(mn) + NB + 'h = ' + d + ' × ' + (60 / mn) + ' = <b>' + con(v, 'km/h') + '</b>.']
      };
    }
    if (tipo === 'min-d') {
      mn = azar([10, 12, 15, 20, 30, 40, 45]); d = v * mn / 60;
      if (d !== Math.round(d)) return null;
      return {
        en: c.q + ' va a ' + con(v, 'km/h') + ' constantes. ¿Cuántos kilómetros recorre en ' + con(mn, 'min') + '?',
        ok: con(d, 'km'),
        falsas: [
          { h: con(v * mn, 'km'), err: 'Multiplicaste km/h por minutos. ' + pasaMin(mn) },
          { h: con(v * mn / 100, 'km'), err: con(mn, 'min') + ' no son ' + fmt(mn / 100) + NB + 'h: la hora tiene 60 minutos, no 100. ' + con(mn, 'min') + ' = ' + enHoras(mn) + NB + 'h.' },
          exacto(v * 60 / mn) ? { h: con(v * 60 / mn, 'km'), err: 'Dividiste. La distancia es la velocidad por el tiempo: d = v·t.' } : null,
          { h: con(v, 'km'), err: 'Eso es lo que recorre en una hora; en ' + con(mn, 'min') + ' recorre menos: ' + enHoras(mn) + ' de eso.' }
        ],
        pasos: [pasaMin(mn), 'd = v·t = ' + con(v, 'km/h') + ' × ' + enHoras(mn) + NB + 'h = <b>' + con(d, 'km') + '</b>.']
      };
    }
    // min-t: el tiempo sale en horas y se pasa a minutos.
    mn = azar([15, 30, 45, 90]); th = mn / 60; d = v * th;
    if (d !== Math.round(d)) return null;
    return {
      en: '¿Cuántos minutos tarda ' + minus(c.q) + ' en recorrer ' + con(d, 'km') + ' a ' + con(v, 'km/h') + ' constantes?',
      ok: con(mn, 'min'),
      falsas: [
        { h: con(th, 'min'), err: d + ' ÷ ' + v + ' = ' + fmt(th) + ' sale en horas, porque la velocidad está en km/h: ' + fmt(th) + NB + 'h = ' + con(mn, 'min') + '.' },
        { h: con(Math.floor(th) * 60 + Math.round((th % 1) * 100), 'min'), err: fmt(th) + NB + 'h no son ' + duracion(Math.floor(th) * 60 + Math.round((th % 1) * 100)) + ': la hora tiene 60 minutos, no 100. ' + fmt(th) + ' × 60 = ' + mn + '.' },
        exacto(60 * v / d) ? { h: con(60 * v / d, 'min'), err: 'Volteaste la fracción: el tiempo es la distancia entre la velocidad, t = d/v.' } : null,
        { h: con(d * v, 'min'), err: 'Multiplicaste. El tiempo es la distancia entre la velocidad: t = d/v.' }
      ],
      pasos: ['t = ' + fr('d', 'v') + ' = ' + con(d, 'km') + ' ÷ ' + con(v, 'km/h') + ' = ' + fmt(th) + NB + 'h.',
        'A minutos, por 60: ' + fmt(th) + ' × 60 = <b>' + con(mn, 'min') + '</b>.']
    };
  }

  // Nivel 3: ¿a qué hora llega?, el tren que cruza un puente, de m/s a km/h.
  var EN_HORA = [
    { q: 'Un autobús', vs: [60, 70, 80, 90] },
    { q: 'Un auto', vs: [50, 60, 80, 100] },
    { q: 'Un tren', vs: [80, 100, 120] }
  ];
  var DURACIONES = [1.25, 1.5, 1.75, 2.25, 2.5, 2.75, 3.5, 4.5];
  function vdtHora() {
    var c = azar(EN_HORA), v = azar(c.vs), dur = azar(DURACIONES), d = v * dur;
    if (d !== Math.round(d)) return null;
    var sale = entre(6, 10) * 60 + azar([0, 10, 15, 20, 30, 40, 45, 50]);
    var min = dur * 60, llega = sale + min;
    var horas = Math.floor(dur), resto = Math.round((dur - horas) * 100);
    var leido = horas * 60 + resto;                      // 2.5 h leído como 2 h 50 min
    var volteado = 60 * v / d;                           // v ÷ d, en horas, a minutos
    var suma = sale % 60 + min % 60;
    return {
      en: c.q + ' sale a las ' + reloj(sale) + ' y recorre ' + con(d, 'km') + ' a ' + con(v, 'km/h') + ' constantes. ¿A qué hora llega?',
      ok: reloj(llega),
      falsas: [
        { h: reloj(sale + leido), err: fmt(dur) + NB + 'h no son ' + horas + NB + 'h ' + resto + NB + 'min: ' + fmt(dur - horas) + NB + 'h son ' + fmt((dur - horas) * 60) + NB + 'min.' },
        volteado === Math.round(volteado) ? { h: reloj(sale + volteado), err: 'Volteaste la fracción: el tiempo es la distancia entre la velocidad, t = d/v.' } : null,
        suma >= 60 ? { h: reloj(llega - 60), err: 'Al sumar los minutos te pasaste de 60: ' + (sale % 60) + ' + ' + (min % 60) + ' = ' + suma + NB + 'min, que es 1' + NB + 'h ' + (suma - 60) + NB + 'min.' } : null,
        { h: duracion(min), err: duracion(min) + ' es lo que tarda. La pregunta es a qué hora llega: súmalo a la hora de salida.' }
      ],
      pasos: ['t = ' + fr('d', 'v') + ' = ' + con(d, 'km') + ' ÷ ' + con(v, 'km/h') + ' = ' + fmt(dur) + NB + 'h = ' + duracion(min) + '.',
        reloj(sale) + ' + ' + duracion(min) + ' = <b>' + reloj(llega) + '</b>.']
    };
  }

  function vdtTren() {
    var L = azar([100, 120, 150, 200, 250]), P = azar([300, 400, 500, 600, 750, 800, 900]), v = azar([10, 15, 20, 25]);
    var t = (L + P) / v;
    if (t !== Math.round(t)) return null;
    var obra = azar(['un puente', 'un túnel']);
    return {
      en: 'Un tren de ' + con(L, 'm') + ' cruza ' + obra + ' de ' + con(P, 'm') + ' a ' + con(v, 'm/s') + '. ¿Cuánto tarda desde que entra la locomotora hasta que sale el último vagón?',
      ok: con(t, 's'),
      falsas: [
        exacto(P / v) ? { h: con(P / v, 's'), err: 'Cuando sale la locomotora, el último vagón todavía va adentro: el tren recorre ' + con(P, 'm') + ' más su largo.' } : null,
        exacto((P - L) / v) ? { h: con((P - L) / v, 's'), err: 'Restaste el largo del tren; se suma: para salir completo, recorre ' + P + ' + ' + L + ' = ' + con(P + L, 'm') + '.' } : null,
        exacto(L / v) ? { h: con(L / v, 's'), err: 'Ése es el tiempo en recorrer su propio largo; también tiene que cruzar ' + obra + '.' } : null
      ],
      pasos: ['Para salir completo, el tren recorre ' + obra + ' más su largo: d = ' + P + ' + ' + L + ' = ' + con(P + L, 'm') + '.',
        't = ' + fr('d', 'v') + ' = ' + con(P + L, 'm') + ' ÷ ' + con(v, 'm/s') + ' = <b>' + con(t, 's') + '</b>.']
    };
  }

  var EN_MS_KMH = [
    { q: 'Una corredora', vs: [5] },
    { q: 'Un ciclista', vs: [5, 10] },
    { q: 'Un auto', vs: [15, 20, 25, 30] },
    { q: 'Un guepardo', vs: [25, 30] }
  ];
  function vdtKmh() {
    var c = azar(EN_MS_KMH), v = azar(c.vs), t = azar([4, 5, 8, 10, 20]), d = v * t;
    return {
      en: c.q + ' recorre ' + con(d, 'm') + ' en ' + con(t, 's') + ' a velocidad constante. ¿A cuántos km/h va?',
      ok: con(v * 3.6, 'km/h'),
      falsas: [
        { h: con(v, 'km/h'), err: d + ' ÷ ' + t + ' = ' + v + ' sale en m/s. Falta pasarlo a km/h con dos paréntesis: ' + con(v, 'm/s') + NB + M_A_KM + S_A_H + '.' },
        { h: con(v * 60, 'km/h'), err: 'Una hora tiene 3,600 s, no 60: 60 son sus minutos.' },
        { h: con(v * 3600, 'km/h'), err: 'Faltó pasar los metros a kilómetros: además de × 3,600, va ÷ 1,000.' },
        exacto(v / 3.6) ? { h: con(v / 3.6, 'km/h'), err: 'Volteaste los paréntesis: así no se tachan los metros ni los segundos. El km/h es más chico que el m/s, así que el número crece.' } : null
      ],
      pasos: ['v = ' + fr('d', 't') + ' = ' + con(d, 'm') + ' ÷ ' + con(t, 's') + ' = ' + con(v, 'm/s') + '.',
        'A km/h, con dos paréntesis: ' + con(v, 'm/s') + NB + M_A_KM + S_A_H + ' = <b>' + con(v * 3.6, 'km/h') + '</b>.']
    };
  }

  function genVdt(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(vdtUno, 'v, d y t');
    if (nivel === 2) return intenta(vdtDos, 'Con conversiones');
    return intenta(azar([vdtHora, vdtHora, vdtTren, vdtKmh]), 'Problemas');
  }

  /* ==================================================================
     mru-media · La rapidez media no es el promedio de las rapideces
     ================================================================== */
  var VIAJEROS_KMH = ['Un autobús', 'Un auto', 'Un tren', 'Un camión'];
  var RAPIDECES = [20, 30, 40, 50, 60, 80, 90, 100];

  // Las confusiones de siempre, con los números del problema.
  function falsasMedia(v1, v2, t1, t2, uv, ut, vm) {
    var D = v1 * t1 + v2 * t2, T = t1 + t2, prom = (v1 + v2) / 2;
    return [
      exacto(prom) && prom !== vm ? { h: con(prom, uv), err: 'Promediaste las rapideces, ' + v1 + ' y ' + v2 + '. Eso sólo sirve si los dos tramos duran lo mismo: divide la distancia total entre el tiempo total.' } : null,
      exacto(D / 2) && D / 2 !== vm ? { h: con(D / 2, uv), err: 'Dividiste entre 2 tramos. Se divide entre el tiempo total: ' + t1 + ' + ' + t2 + ' = ' + con(T, ut) + '.' } : null,
      { h: con(v1 + v2, uv), err: 'Sumaste las rapideces. La rapidez media es la distancia total entre el tiempo total.' },
      { h: con(D, uv.split('/')[0]), err: 'Ésa es la distancia total; falta dividirla entre el tiempo total, ' + con(T, ut) + '.' }
    ];
  }

  // Nivel 1: cada tramo con su distancia y su tiempo.
  function mediaUno() {
    var v1 = azar(RAPIDECES), v2 = azar(RAPIDECES), t1 = azar([1, 2, 3]), t2 = azar([1, 2, 3]);
    if (v1 === v2 || t1 === t2) return null;
    var d1 = v1 * t1, d2 = v2 * t2, D = d1 + d2, T = t1 + t2, vm = D / T;
    if (vm !== Math.round(vm)) return null;
    return {
      en: azar(VIAJEROS_KMH) + ' recorre ' + con(d1, 'km') + ' en ' + con(t1, 'h') + ' y luego ' + con(d2, 'km') + ' en ' + con(t2, 'h') + '. ¿Cuál es su rapidez media en todo el viaje?',
      ok: con(vm, 'km/h'),
      falsas: falsasMedia(v1, v2, t1, t2, 'km/h', 'h', vm),
      pasos: ['Distancia total: ' + d1 + ' + ' + d2 + ' = ' + con(D, 'km') + '. Tiempo total: ' + t1 + ' + ' + t2 + ' = ' + con(T, 'h') + '.',
        'Rapidez media = ' + con(D, 'km') + ' ÷ ' + con(T, 'h') + ' = <b>' + con(vm, 'km/h') + '</b>.']
    };
  }

  // Nivel 2: cada tramo con su rapidez y su tiempo (km/h y h, o m/s y s).
  function mediaDos() {
    var enMs = Math.random() < 0.35, v1, v2, t1, t2, uv, ut, quien;
    if (enMs) {
      v1 = azar([2, 3, 4, 5, 6, 8, 10]); v2 = azar([2, 3, 4, 5, 6, 8, 10]); t1 = azar([10, 20, 30, 40, 60]); t2 = azar([10, 20, 30, 40, 60]);
      uv = 'm/s'; ut = 's'; quien = azar(['Un ciclista', 'Una corredora', 'Un patinador']);
    } else {
      v1 = azar(RAPIDECES); v2 = azar(RAPIDECES); t1 = azar([1, 2, 3]); t2 = azar([1, 2, 3]);
      uv = 'km/h'; ut = 'h'; quien = azar(VIAJEROS_KMH);
    }
    if (v1 === v2 || t1 === t2) return null;
    var d1 = v1 * t1, d2 = v2 * t2, D = d1 + d2, T = t1 + t2, vm = D / T;
    if (!exacto(vm) || vm * 10 !== Math.round(vm * 10)) return null;
    var ud = uv.split('/')[0];
    return {
      en: quien + ' va ' + con(t1, ut) + ' a ' + con(v1, uv) + ' y luego ' + con(t2, ut) + ' a ' + con(v2, uv) + '. ¿Cuál es su rapidez media?',
      ok: con(vm, uv),
      falsas: falsasMedia(v1, v2, t1, t2, uv, ut, vm),
      pasos: ['Distancias: ' + v1 + ' × ' + t1 + ' = ' + con(d1, ud) + ' y ' + v2 + ' × ' + t2 + ' = ' + con(d2, ud) + '.',
        'Rapidez media = ' + con(D, ud) + ' ÷ ' + con(T, ut) + ' = <b>' + con(vm, uv) + '</b>, no el promedio.']
    };
  }

  // Nivel 2: distancia contra desplazamiento, en una alberca.
  function mediaLargos() {
    var largo = azar([25, 50]), n = azar([3, 4, 5, 6, 8]), dist = n * largo, despl = n % 2 ? largo : 0;
    var par = function (a, b) { return con(a, 'm') + ' y ' + con(b, 'm'); };
    return {
      en: 'En una alberca de ' + con(largo, 'm') + ', una nadadora hace ' + n + ' largos seguidos. ¿Qué distancia nada y cuál es su desplazamiento?',
      ok: par(dist, despl),
      falsas: [
        { h: par(despl, dist), err: 'Al revés: la distancia es todo lo que nadó; el desplazamiento dice dónde quedó respecto a donde salió.' },
        { h: par(dist, dist), err: 'El desplazamiento no suma los regresos: cada regreso resta. ' + (despl ? 'Termina en la otra orilla: ' + con(largo, 'm') + '.' : 'Termina donde empezó: 0.') },
        { h: par(largo, despl), err: 'Contaste un solo largo: nadó ' + n + ' largos de ' + con(largo, 'm') + ', ' + con(dist, 'm') + '.' },
        despl ? { h: par(dist, 0), err: 'Con ' + n + ' largos, un número impar, termina en la otra orilla: su desplazamiento es ' + con(largo, 'm') + ', no 0.' }
          : { h: par(dist, largo), err: 'Con ' + n + ' largos, un número par, regresa a donde salió: su desplazamiento es 0.' }
      ],
      pasos: ['Distancia: todo lo que nadó, ' + n + ' × ' + largo + ' = ' + con(dist, 'm') + '.',
        'Desplazamiento: ' + (despl ? 'termina en la otra orilla, a ' + con(largo, 'm') : 'termina donde salió, 0') + '. <b>' + par(dist, despl) + '</b>.'],
      texto: true
    };
  }

  // Nivel 3: ida y vuelta por el mismo camino. Rapideces cuya rapidez media sale exacta; sin la
  // de la lección (60 y 30) ni la de la tarea.
  var IDA_VUELTA = [
    { en: 'Vas en bicicleta a casa de un amigo a {1} y regresas por el mismo camino a {2}.', u: 'km/h', pares: [[15, 10], [10, 15], [12, 6]] },
    { en: 'Un camión va a la ciudad a {1} y regresa por la misma carretera a {2}.', u: 'km/h', pares: [[90, 60], [60, 90], [120, 80], [80, 120], [75, 50], [50, 75], [90, 45], [120, 60], [70, 30]] },
    { en: 'Una lancha cruza el lago a {1} y regresa al mismo muelle a {2}.', u: 'km/h', pares: [[30, 20], [20, 30], [45, 30], [30, 45]] },
    { en: 'Una corredora va hasta el final de la pista a {1} y regresa a {2}.', u: 'm/s', pares: [[6, 4], [4, 6], [3, 2]] }
  ];
  function mcm(a, b) { var x = a, y = b; while (y) { var r = x % y; x = y; y = r; } return a / x * b; }
  function mediaIdaVuelta() {
    var c = azar(IDA_VUELTA), p = azar(c.pares), v1 = p[0], v2 = p[1], u = c.u, ud = u.split('/')[0], ut = u.split('/')[1];
    var d = mcm(v1, v2), t1 = d / v1, t2 = d / v2, vm = 2 * d / (t1 + t2), prom = (v1 + v2) / 2;
    if (!exacto(vm)) return null;
    return {
      en: c.en.replace('{1}', con(v1, u)).replace('{2}', con(v2, u)) + ' ¿Cuál es la rapidez media en el viaje completo?',
      ok: con(vm, u),
      falsas: [
        { h: con(prom, u), err: 'Promediaste las rapideces. A ' + con(Math.min(v1, v2), u) + ' se tarda más, así que ese tramo pesa más: la rapidez media queda más cerca de ' + Math.min(v1, v2) + '.' },
        { h: con(0, u), err: 'Con el desplazamiento saldría 0, porque termina donde empezó. La rapidez media usa la distancia: ida más vuelta.' },
        { h: con(v1 + v2, u), err: 'Sumaste las rapideces. La rapidez media es la distancia total entre el tiempo total.' },
        { h: con(d / (t1 + t2), u), err: 'Contaste la distancia de un solo sentido: de ida y vuelta son ' + d + ' + ' + d + ' = ' + con(2 * d, ud) + '.' }
      ],
      pasos: ['Inventa una distancia que salga fácil: d = ' + con(d, ud) + '. Ida: ' + d + ' ÷ ' + v1 + ' = ' + con(t1, ut) + '. Vuelta: ' + d + ' ÷ ' + v2 + ' = ' + con(t2, ut) + '.',
        'Rapidez media = ' + con(2 * d, ud) + ' ÷ ' + con(t1 + t2, ut) + ' = <b>' + con(vm, u) + '</b>, no ' + fmt(prom) + '.']
    };
  }

  function genMedia(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(mediaUno, 'Rapidez media');
    if (nivel === 2) return intenta(Math.random() < 0.3 ? mediaLargos : mediaDos, 'Rapidez media');
    return intenta(Math.random() < 0.8 ? mediaIdaVuelta : mediaLargos, 'Rapidez media');
  }

  /* ==================================================================
     mru-encuentro · Encuentro y alcance
     ================================================================== */
  var DE_FRENTE = [
    { q: 'Dos ciclistas', uno: 'uno hacia el otro', vs: [4, 5, 6, 8, 10] },
    { q: 'Dos corredoras', uno: 'una hacia la otra', vs: [2, 3, 4, 5, 6] },
    { q: 'Dos patinadores', uno: 'uno hacia el otro', vs: [2, 3, 4, 5] }
  ];
  var SEG_ENCUENTRO = [10, 12, 15, 20, 25, 30, 40, 50, 60];

  function frenteCuando() {
    var c = azar(DE_FRENTE), v1 = azar(c.vs), v2 = azar(c.vs), t = azar(SEG_ENCUENTRO);
    if (v1 === v2) return null;
    var d = (v1 + v2) * t, s = v1 + v2;
    return {
      en: c.q + ' están a ' + con(d, 'm') + ' en una calle recta y avanzan ' + c.uno + ', a ' + con(v1, 'm/s') + ' y a ' + con(v2, 'm/s') + '. ¿En cuánto tiempo se encuentran?',
      ok: con(t, 's'),
      falsas: [
        exacto(d / Math.abs(v1 - v2)) ? { h: con(d / Math.abs(v1 - v2), 's'), err: 'Restaste las rapideces. Van de frente: cada segundo se acercan ' + v1 + ' + ' + v2 + ' = ' + con(s, 'm') + '.' } : null,
        exacto(d / v1) ? { h: con(d / v1, 's'), err: 'Así sería si el de ' + con(v2, 'm/s') + ' estuviera quieto. Los dos avanzan: se acercan ' + con(s, 'm') + ' cada segundo.' } : null,
        exacto(d / v2) ? { h: con(d / v2, 's'), err: 'Así sería si el de ' + con(v1, 'm/s') + ' estuviera quieto. Los dos avanzan: se acercan ' + con(s, 'm') + ' cada segundo.' } : null,
        { h: con(t, 'm'), err: 'Un tiempo va en segundos: m ÷ (m/s) = s.' }
      ],
      pasos: ['De frente, las rapideces se suman: se acercan ' + v1 + ' + ' + v2 + ' = ' + con(s, 'm/s') + '.',
        't = ' + con(d, 'm') + ' ÷ ' + con(s, 'm/s') + ' = <b>' + con(t, 's') + '</b>.']
    };
  }

  var ALCANCES = [
    { q: 'Un auto', otro: 'un camión', v1s: [20, 25, 30], v2s: [10, 15, 20] },
    { q: 'Una ciclista', otro: 'un corredor', v1s: [6, 8, 10], v2s: [2, 3, 4, 5] },
    { q: 'Una moto', otro: 'un autobús', v1s: [20, 25, 30], v2s: [10, 15] }
  ];
  function alcanceCuando() {
    var c = azar(ALCANCES), v1 = azar(c.v1s), v2 = azar(c.v2s), t = azar([10, 15, 20, 25, 30, 40, 50, 60]);
    if (v1 <= v2) return null;
    var r = v1 - v2, d = r * t;
    return {
      en: c.q + ' a ' + con(v1, 'm/s') + ' va ' + con(d, 'm') + ' detrás de ' + c.otro + ' que va a ' + con(v2, 'm/s') + ', en el mismo sentido. ¿En cuánto tiempo lo alcanza?',
      ok: con(t, 's'),
      falsas: [
        exacto(d / (v1 + v2)) ? { h: con(d / (v1 + v2), 's'), err: 'Sumaste las rapideces. Van en el mismo sentido: cada segundo le gana ' + v1 + ' − ' + v2 + ' = ' + con(r, 'm') + '.' } : null,
        exacto(d / v1) ? { h: con(d / v1, 's'), err: 'Así sería si ' + c.otro + ' estuviera quieto. También avanza: la distancia se cierra ' + con(r, 'm') + ' cada segundo.' } : null,
        exacto(d / v2) ? { h: con(d / v2, 's'), err: 'Dividiste entre la rapidez del de adelante. Lo que importa es cuánto le gana cada segundo: ' + con(r, 'm') + '.' } : null,
        { h: con(t, 'm'), err: 'Un tiempo va en segundos: m ÷ (m/s) = s.' }
      ],
      pasos: ['En el mismo sentido, las rapideces se restan: le gana ' + v1 + ' − ' + v2 + ' = ' + con(r, 'm') + ' cada segundo.',
        't = ' + con(d, 'm') + ' ÷ ' + con(r, 'm/s') + ' = <b>' + con(t, 's') + '</b>.']
    };
  }

  var NOMBRES = [['Ana', 'Beto'], ['Luis', 'Sara'], ['Eva', 'Iván'], ['Lía', 'Paco']];
  function frenteDonde() {
    var nn = azar(NOMBRES), A = nn[0], B = nn[1];
    var v1 = azar([2, 3, 4, 5]), v2 = azar([2, 3, 4, 5]), t = azar([10, 12, 15, 20, 25, 30, 40]);
    if (v1 === v2) return null;
    var d = (v1 + v2) * t, x = v1 * t, tMal = d / Math.abs(v1 - v2);
    return {
      en: A + ' y ' + B + ' están a ' + con(d, 'm') + '. Corren uno hacia el otro, ' + A + ' a ' + con(v1, 'm/s') + ' y ' + B + ' a ' + con(v2, 'm/s') + '. ¿Cuánto corre ' + A + ' hasta el encuentro?',
      ok: con(x, 'm'),
      falsas: [
        { h: con(v2 * t, 'm'), err: 'Ésa es la distancia que corre ' + B + '. ' + A + ' corre ' + v1 + ' × ' + t + ' = ' + con(x, 'm') + '.' },
        exacto(d / 2) ? { h: con(d / 2, 'm'), err: 'Sólo se encuentran a la mitad si van igual de rápido. ' + A + ' va más ' + (v1 > v2 ? 'rápido: avanza más.' : 'despacio: avanza menos.') } : null,
        { h: con(t, 's'), err: 'Ése es el tiempo en que se encuentran. Falta cuánto corre ' + A + ': ' + v1 + ' × ' + t + ' = ' + con(x, 'm') + '.' },
        exacto(v1 * tMal) && v1 * tMal !== x ? { h: con(v1 * tMal, 'm'), err: 'Restaste las rapideces al sacar el tiempo. De frente se suman: t = ' + d + ' ÷ ' + (v1 + v2) + ' = ' + con(t, 's') + '.' } : null
      ],
      pasos: ['Se acercan ' + v1 + ' + ' + v2 + ' = ' + con(v1 + v2, 'm/s') + ': t = ' + d + ' ÷ ' + (v1 + v2) + ' = ' + con(t, 's') + '.',
        A + ' corre d = ' + v1 + ' × ' + t + ' = <b>' + con(x, 'm') + '</b>.']
    };
  }

  // Nivel 3: el de atrás sale más tarde, con horas de verdad.
  function alcanceHora() {
    var vb = azar([40, 50, 60, 70]), va = azar([80, 90, 100, 120]), atraso = azar([1, 2]);
    var ventaja = vb * atraso, r = va - vb, tal = ventaja / r;
    if (tal * 4 !== Math.round(tal * 4) || tal > 4) return null;
    var sale = entre(6, 10) * 60 + azar([0, 15, 30, 45]), saleAuto = sale + atraso * 60, alcanza = saleAuto + tal * 60;
    var tSuma = ventaja / (va + vb) * 60, tSinRestar = ventaja / va * 60;
    return {
      en: 'Un autobús sale de una terminal a las ' + reloj(sale) + ' a ' + con(vb, 'km/h') + '. ' + (atraso === 1 ? 'Una hora' : 'Dos horas') + ' después sale un auto de la misma terminal, por la misma carretera, a ' + con(va, 'km/h') + '. ¿A qué hora lo alcanza?',
      ok: reloj(alcanza),
      falsas: [
        { h: reloj(sale + tal * 60), err: 'Contaste ' + duracion(tal * 60) + ' desde que salió el autobús; el auto salió ' + duracion(atraso * 60) + ' después.' },
        tSuma === Math.round(tSuma) ? { h: reloj(saleAuto + tSuma), err: 'Sumaste las rapideces. Van en el mismo sentido: el auto le gana ' + va + ' − ' + vb + ' = ' + con(r, 'km') + ' cada hora.' } : null,
        tSinRestar === Math.round(tSinRestar) ? { h: reloj(saleAuto + tSinRestar), err: 'Dividiste la ventaja entre ' + con(va, 'km/h') + ', como si el autobús se detuviera; el auto sólo le gana ' + con(r, 'km/h') + '.' } : null,
        { h: duracion(tal * 60), err: duracion(tal * 60) + ' es lo que tarda en alcanzarlo. La pregunta es a qué hora: súmalo a la hora en que salió el auto.' }
      ],
      pasos: ['Cuando sale el auto, el autobús lleva ' + vb + ' × ' + atraso + ' = ' + con(ventaja, 'km') + ' de ventaja.',
        'Le gana ' + va + ' − ' + vb + ' = ' + con(r, 'km/h') + ': t = ' + ventaja + ' ÷ ' + r + ' = ' + duracion(tal * 60) + '.',
        reloj(saleAuto) + ' + ' + duracion(tal * 60) + ' = <b>' + reloj(alcanza) + '</b>.']
    };
  }

  // Nivel 3: las dos ecuaciones de posición, igualadas (Ecuaciones y Sistemas).
  function ecuacionesEncuentro() {
    var a = azar([0, 5, 10, 20]), va = azar([2, 3, 4, 5, 6]), vb = azar([1, 2, 3, 4]), t = azar([4, 5, 6, 8, 10, 12]);
    if (va === vb) return null;
    var b = a + (va + vb) * t;
    var termino = function (c) { return (c === 1 ? '' : c) + 't'; };
    var xa = (a ? a + ' + ' : '') + termino(va), xb = b + ' ' + MENOS + ' ' + termino(vb);
    var tResta = (b - a) / (va - vb), tSuma = (a + b) / (va + vb), tUna = (b - a) / va;
    return {
      en: 'Las posiciones de dos corredores, en metros y segundos, son <span class="expresion">x = ' + xa + '</span> y <span class="expresion">x = ' + xb + '</span>. ¿En qué instante se encuentran?',
      ok: con(t, 's'),
      falsas: [
        tResta > 0 && exacto(tResta) ? { h: con(tResta, 's'), err: 'Restaste las rapideces. El segundo lleva ' + MENOS + termino(vb) + ': va hacia atrás, de frente al primero. Al igualar queda ' + (va + vb) + 't = ' + (b - a) + '.' } : null,
        a && exacto(tSuma) ? { h: con(tSuma, 's'), err: 'Al igualar, el ' + a + ' pasa restando al otro lado: ' + (va + vb) + 't = ' + b + ' ' + MENOS + ' ' + a + ' = ' + (b - a) + '.' } : null,
        exacto(tUna) ? { h: con(tUna, 's'), err: 'Faltó juntar las t: ' + termino(va) + ' + ' + termino(vb) + ' = ' + (va + vb) + 't.' } : null,
        { h: con(b - a, 's'), err: (b - a) + ' m es lo que los separa al principio; falta dividir entre lo que se acercan cada segundo, ' + con(va + vb, 'm/s') + '.' }
      ],
      pasos: ['Se encuentran donde las dos x valen lo mismo: ' + xa + ' = ' + xb + '.',
        'Junta las t: ' + (va + vb) + 't = ' + (b - a) + ', así que t = <b>' + con(t, 's') + '</b>.']
    };
  }

  function genEncuentro(nivel) {
    nivel = nivelValido(nivel);
    if (nivel === 1) return intenta(frenteCuando, 'Encuentro');
    if (nivel === 2) return intenta(Math.random() < 0.55 ? alcanceCuando : frenteDonde, 'Encuentro y alcance');
    return intenta(Math.random() < 0.5 ? alcanceHora : ecuacionesEncuentro, 'Encuentro y alcance');
  }

  /* ==================================================================
     mru-grafica · La gráfica x–t: la pendiente es la velocidad
     ================================================================== */
  // viewBox de 296 × 190: la zona de la gráfica va de X0 a X1 y de YT a YB.
  var G = { W: 296, H: 190, X0: 42, X1: 262, YT: 22, YB: 152 };
  function r1(v) { return Math.round(v * 10) / 10; }

  /* g = { tMax, xMax, pasoX, x0, v, lecturas: [t1, t2] }. La recta va de t = 0 hasta tMax o hasta
     que toca el eje del tiempo. Las dos lecturas llevan su punto, sus guías a los ejes y su letrero
     «(t s, x m)», del lado de la recta que queda libre. */
  function grafica(g) {
    var sx = (G.X1 - G.X0) / g.tMax, sy = (G.YB - G.YT) / g.xMax;
    var X = function (t) { return r1(G.X0 + t * sx); }, Y = function (x) { return r1(G.YB - x * sy); };
    var s = [], rej = '', k;
    var cadaT = g.tMax > 10 ? 2 : 1;
    for (k = cadaT; k <= g.tMax; k += cadaT) rej += 'M' + X(k) + ',' + G.YT + 'V' + G.YB;
    for (k = g.pasoX; k <= g.xMax + 1e-9; k += g.pasoX) rej += 'M' + G.X0 + ',' + Y(k) + 'H' + G.X1;
    var xDe = function (t) { return g.x0 + g.v * t; };
    var tFin = g.v < 0 ? Math.min(g.tMax, -g.x0 / g.v) : Math.min(g.tMax, (g.xMax - g.x0) / g.v);
    var lect = g.lecturas.map(function (t) { return [t, xDe(t)]; });
    s.push('<svg class="mru-graf" viewBox="0 0 ' + G.W + ' ' + G.H + '" role="img" aria-label="Gráfica de posición contra tiempo: una recta que ' +
      (g.v > 0 ? 'sube' : 'baja') + ' y pasa por ' + lect.map(function (p) { return p[1] + ' metros en ' + p[0] + ' segundos'; }).join(' y por ') + '.">');
    s.push('<path class="mru-graf__rejilla" d="' + rej + '"/>');
    s.push('<path class="mru-graf__eje" d="M' + G.X0 + ',' + G.YB + 'V' + (G.YT - 8) + 'M' + G.X0 + ',' + G.YB + 'H' + (G.X1 + 8) + '"/>');
    s.push('<path class="mru-graf__punta" d="M' + G.X0 + ',' + (G.YT - 14) + 'L' + (G.X0 - 3.5) + ',' + (G.YT - 6) + 'L' + (G.X0 + 3.5) + ',' + (G.YT - 6) + 'Z' +
      'M' + (G.X1 + 14) + ',' + G.YB + 'L' + (G.X1 + 6) + ',' + (G.YB - 3.5) + 'L' + (G.X1 + 6) + ',' + (G.YB + 3.5) + 'Z"/>');
    for (k = 0; k <= g.tMax; k += cadaT) s.push('<text class="mru-graf__num" x="' + X(k) + '" y="' + (G.YB + 15) + '" text-anchor="middle">' + k + '</text>');
    var cadaX = g.xMax / g.pasoX > 6 ? g.pasoX * 2 : g.pasoX;
    for (k = 0; k <= g.xMax + 1e-9; k += cadaX) s.push('<text class="mru-graf__num" x="' + (G.X0 - 6) + '" y="' + r1(Y(k) + 3.5) + '" text-anchor="end">' + k + '</text>');
    s.push('<text class="mru-graf__titulo" x="' + (G.X0 - 6) + '" y="' + (G.YT - 10) + '" text-anchor="end">x (m)</text>');
    s.push('<text class="mru-graf__titulo" x="' + (G.W - 2) + '" y="' + (G.YB + 29) + '" text-anchor="end">t (s)</text>');
    s.push('<path class="mru-graf__recta" d="M' + X(0) + ',' + Y(g.x0) + 'L' + X(tFin) + ',' + Y(xDe(tFin)) + '"/>');
    var guias = '';
    lect.forEach(function (p) { guias += 'M' + X(p[0]) + ',' + G.YB + 'V' + Y(p[1]) + 'H' + G.X0; });
    s.push('<path class="mru-graf__guia" d="' + guias + '"/>');
    var ocupados = lect.map(function (p) { return [X(p[0]) - 5, Y(p[1]) - 5, X(p[0]) + 5, Y(p[1]) + 5]; });
    var tramo = [X(0), Y(g.x0), X(tFin), Y(xDe(tFin))];
    for (var i = 0; i < lect.length; i++) {
      var p = lect[i];
      s.push('<circle class="mru-graf__punto" cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="3.6"/>');
      var texto = '(' + fmt(p[0]) + NB + 's, ' + fmt(p[1]) + NB + 'm)';
      var l = letrero(X(p[0]), Y(p[1]), texto, ocupados, tramo, g.v > 0 ? i === 0 : i === 1);
      if (!l) return null;
      ocupados.push(l.caja);
      s.push('<text class="mru-graf__lectura" x="' + r1(l.x) + '" y="' + r1(l.y) + '" text-anchor="' + l.ancla + '">' + texto + '</text>');
    }
    s.push('</svg>');
    return s.join('');
  }

  /* El letrero de una lectura va junto a su punto, en el primer lugar libre: dentro de la gráfica
     (sin tocar los números de los ejes), sin cruzar la recta ni encimarse con lo ya puesto. La
     letra es mono de 11.5 px: cada carácter mide 6.9 px. abajo: la primera opción es abajo a la
     derecha (la lectura de la izquierda en una recta que sube); si no, arriba a la izquierda.
     Si no hay lugar, la gráfica no se usa (null) y se buscan otros datos. */
  function letrero(px, py, texto, ocupados, tramo, abajo) {
    var w = texto.length * 6.9 + 2;
    var lugares = abajo
      ? [[7, 16, 'start'], [-7, -8, 'end'], [7, -8, 'start'], [-7, 16, 'end']]
      : [[-7, -8, 'end'], [7, 16, 'start'], [-7, 16, 'end'], [7, -8, 'start']];
    function choca(a, b) { return a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]; }
    function cruzaRecta(c) {
      for (var k = 0; k <= 60; k++) {
        var x = tramo[0] + (tramo[2] - tramo[0]) * k / 60, y = tramo[1] + (tramo[3] - tramo[1]) * k / 60;
        if (x > c[0] - 2 && x < c[2] + 2 && y > c[1] - 2 && y < c[3] + 2) return true;
      }
      return false;
    }
    for (var i = 0; i < lugares.length; i++) {
      var L = lugares[i], x = px + L[0], y = py + L[1];
      var caja = L[2] === 'start' ? [x, y - 10, x + w, y + 2] : [x - w, y - 10, x, y + 2];
      var dentro = caja[0] >= G.X0 + 3 && caja[2] <= G.W - 2 && caja[1] >= G.YT - 6 && caja[3] <= G.YB - 3;
      if (dentro && !cruzaRecta(caja) && !ocupados.some(function (o) { return choca(o, caja); })) {
        return { x: x, y: y, ancla: L[2], caja: caja };
      }
    }
    return null;
  }
  function enunciado(texto, svg) { return '<span class="mru-pregunta">' + texto + '</span>' + svg; }

  // Una recta con sus dos lecturas: todo cae en cruces de la cuadrícula y dentro de la gráfica.
  function recta(nivel) {
    var baja = nivel >= 2 && Math.random() < (nivel === 2 ? 0.55 : 0.4);
    var v = baja ? -azar([1, 2, 3, 4, 5]) : azar([1, 2, 3, 4, 5]);
    var x0 = baja ? azar([12, 16, 18, 20, 24, 30, 36]) : azar([0, 2, 4, 6, 8, 10]);
    var tMax = azar([6, 8, 10]);
    var t1 = entre(nivel === 1 && !baja ? 0 : 1, 3), t2 = t1 + azar([2, 3, 4, 5]);
    if (t2 > tMax - 1) return null;
    var x1 = x0 + v * t1, x2 = x0 + v * t2;
    if (x2 < 0 || x1 < 0) return null;
    var alto = Math.max(x0, x0 + v * tMax);
    var pasoX = alto > 40 ? 10 : alto > 18 ? 5 : 2;
    var xMax = Math.ceil((alto + 1) / pasoX) * pasoX;
    return { tMax: tMax, xMax: xMax, pasoX: pasoX, x0: x0, v: v, lecturas: [t1, t2], x1: x1, x2: x2, t1: t1, t2: t2 };
  }

  function graficaVelocidad(nivel) {
    var g = recta(nivel);
    if (!g) return null;
    var dx = g.x2 - g.x1, dt = g.t2 - g.t1, v = g.v, svg = grafica(g);
    if (!svg) return null;
    return {
      en: enunciado('Gráfica de <b>posición</b> contra tiempo, con dos lecturas marcadas. ¿Qué velocidad lleva?', svg),
      ok: (v > 0 ? '+' : '') + con(v, 'm/s'),
      falsas: [
        g.x0 !== 0 && g.x2 > 0 && exacto(g.x2 / g.t2) && g.x2 / g.t2 !== v ? { h: '+' + con(g.x2 / g.t2, 'm/s'), err: 'Dividiste una sola lectura, ' + g.x2 + ' ÷ ' + g.t2 + '. Eso sólo sirve si la recta sale del origen; la pendiente es lo que cambia: ' + fr('Δx', 'Δt') + '.' } : null,
        exacto(dt / dx) && dt / dx !== v ? { h: (dt / dx > 0 ? '+' : '') + con(dt / dx, 'm/s'), err: 'Volteaste la fracción: arriba va Δx, lo que cambió la posición, y abajo Δt.' } : null,
        dx !== v ? { h: (dx > 0 ? '+' : '') + con(dx, 'm/s'), err: 'Δx = ' + con(dx, 'm') + ' es lo que cambió la posición; falta dividir entre Δt = ' + con(dt, 's') + '.' } : null,
        exacto(dx / g.t2) && dx / g.t2 !== v ? { h: (dx > 0 ? '+' : '') + con(dx / g.t2, 'm/s'), err: 'El tiempo que pasó es Δt = ' + g.t2 + ' ' + MENOS + ' ' + g.t1 + ' = ' + con(dt, 's') + ', no ' + con(g.t2, 's') + '.' } : null,
        v < 0 ? { h: '+' + con(-v, 'm/s'), err: 'La recta baja: x disminuye, así que la velocidad es negativa. Va hacia atrás.' } : null
      ],
      pasos: ['Δx = ' + g.x2 + ' ' + MENOS + ' ' + g.x1 + ' = ' + con(dx, 'm') + ' y Δt = ' + g.t2 + ' ' + MENOS + ' ' + g.t1 + ' = ' + con(dt, 's') + '.',
        'v = ' + fr('Δx', 'Δt') + ' = <b>' + (v > 0 ? '+' : '') + con(v, 'm/s') + '</b>' + (v < 0 ? ': la recta baja, va hacia atrás.' : '.')],
      ask: 'Lee la gráfica'
    };
  }

  function ecuacionDe(x0, v) {
    var t = (Math.abs(v) === 1 ? '' : fmt(Math.abs(v))) + 't';
    if (!x0) return 'x = ' + (v < 0 ? MENOS : '') + t;
    return 'x = ' + fmt(x0) + ' ' + (v < 0 ? MENOS : '+') + ' ' + t;
  }

  // Nivel 3: la ecuación x = x₀ + v·t, dónde estará o cuándo pasa por un lugar.
  function graficaFuncion() {
    var g = recta(3);
    if (!g) return null;
    var v = g.v, x0 = g.x0, tipo = azar(['ecuacion', 'donde', 'donde', 'cuando']);
    var base = ['v = ' + fr('Δx', 'Δt') + ' = ' + fmt(g.x2 - g.x1) + ' ÷ ' + fmt(g.t2 - g.t1) + ' = ' + sig(v) + NB + 'm/s, y en t = 0 está en x₀ = ' + con(x0, 'm') + '.'];
    var svg = grafica(g);
    if (!svg) return null;
    if (tipo === 'ecuacion') {
      var x0mal = g.x1;
      return {
        en: enunciado('Gráfica de <b>posición</b> contra tiempo. ¿Qué ecuación tiene, en metros y segundos?', svg),
        ok: ecuacionDe(x0, v),
        falsas: [
          x0 && Math.abs(v) !== x0 ? { h: 'x = ' + fmt(Math.abs(v)) + ' ' + (v < 0 ? MENOS : '+') + ' ' + (x0 === 1 ? '' : fmt(x0)) + 't', err: 'Al revés: el número solo es x₀, la posición en t = 0; el que multiplica a t es la velocidad.' } : null,
          v < 0 ? { h: ecuacionDe(x0, -v), err: 'La recta baja: x disminuye, la velocidad es negativa, ' + sig(v) + NB + 'm/s.' }
            : { h: ecuacionDe(x0, -v), err: 'La recta sube: x aumenta, la velocidad es positiva, ' + sig(v) + NB + 'm/s.' },
          g.x2 !== x0 ? { h: ecuacionDe(g.x2, v), err: 'x₀ es la posición en t = 0, donde la recta toca el eje vertical; no la de t = ' + con(g.t2, 's') + '.' } : null,
          x0mal !== x0 ? { h: ecuacionDe(x0mal, v), err: 'x₀ es la posición en t = 0, no en t = ' + con(g.t1, 's') + '.' } : null,
          exacto(g.x2 / g.t2) && g.x2 / g.t2 !== v && g.x2 / g.t2 !== Math.abs(v) ? { h: ecuacionDe(x0, g.x2 / g.t2), err: 'La velocidad no es ' + g.x2 + ' ÷ ' + g.t2 + ': es lo que cambia x, Δx ÷ Δt.' } : null
        ],
        pasos: base.concat(['x = x₀ + v·t: <b>' + ecuacionDe(x0, v) + '</b>.']),
        ask: 'Lee la gráfica', texto: false
      };
    }
    if (tipo === 'donde') {
      var T = g.tMax + azar([2, 4, 6, 10]), xT = x0 + v * T;
      if (xT < 0) return null;
      return {
        en: enunciado('Gráfica de <b>posición</b> contra tiempo. Si sigue igual, ¿dónde estará en t = ' + con(T, 's') + '?', svg),
        ok: con(xT, 'm'),
        falsas: [
          x0 && v * T >= 0 ? { h: con(v * T, 'm'), err: 'Te faltó x₀: la recta no sale del origen. x = ' + x0 + ' + (' + sig(v) + ') × ' + T + '.' } : null,
          g.x2 + v * T >= 0 ? { h: con(g.x2 + v * T, 'm'), err: 'Desde la lectura de t = ' + con(g.t2, 's') + ' sólo pasan ' + (T - g.t2) + NB + 's, no ' + T + '. Más fácil: x = x₀ + v·t.' } : null,
          exacto(g.x2 * T / g.t2) && g.x2 * T / g.t2 !== xT ? { h: con(g.x2 * T / g.t2, 'm'), err: 'Una regla de tres sólo sirve si la recta sale del origen; ésta empieza en x₀ = ' + con(x0, 'm') + '.' } : null,
          v < 0 ? { h: con(x0 - v * T, 'm'), err: 'La velocidad es negativa: cada segundo x baja ' + con(-v, 'm') + '. x = ' + x0 + ' ' + MENOS + ' ' + (-v) + ' × ' + T + '.' }
            : { h: con(x0 + v * (T - g.t2), 'm'), err: 'Partiste de x₀ pero contaste el tiempo desde la lectura de t = ' + con(g.t2, 's') + '. Desde x₀ cuenta todo el tiempo: ' + T + NB + 's.' }
        ],
        pasos: base.concat(['x = ' + x0 + ' + (' + sig(v) + ') × ' + T + ' = <b>' + con(xT, 'm') + '</b>.']),
        ask: 'Lee la gráfica'
      };
    }
    // cuando: ¿en qué instante pasa por x = X (o llega al origen, si baja)?
    var tX = v < 0 ? -x0 / v : g.tMax + azar([2, 4, 6]), X = v < 0 ? 0 : x0 + v * tX;
    if (!exacto(tX) || tX !== Math.round(tX)) return null;
    return {
      en: enunciado('Gráfica de <b>posición</b> contra tiempo. Si sigue igual, ¿en qué instante ' + (v < 0 ? 'llega al origen, x = 0' : 'pasa por x = ' + con(X, 'm')) + '?', svg),
      ok: con(tX, 's'),
      falsas: [
        exacto(Math.abs(X / v)) && Math.abs(X / v) !== tX && X ? { h: con(Math.abs(X / v), 's'), err: 'Te faltó x₀: no sale del origen. De ' + x0 + ' a ' + X + ' cambia ' + (X - x0) + NB + 'm.' } : null,
        exacto((X - g.x2) / v) && (X - g.x2) / v > 0 && (X - g.x2) / v !== tX ? { h: con((X - g.x2) / v, 's'), err: 'Ése es el tiempo desde la lectura de t = ' + con(g.t2, 's') + '; súmale esos ' + g.t2 + NB + 's.' } : null,
        exacto(Math.abs((X - x0) * v)) && Math.abs((X - x0) * v) !== tX ? { h: con(Math.abs((X - x0) * v), 's'), err: 'Multiplicaste por la velocidad; el tiempo es lo que cambia x entre la velocidad.' } : null,
        { h: con(Math.abs(X - x0), 's'), err: con(Math.abs(X - x0), 'm') + ' es lo que cambia la posición; falta dividir entre la velocidad, ' + con(Math.abs(v), 'm/s') + '.' }
      ],
      pasos: base.concat([(v < 0 ? '0 = ' : X + ' = ') + ecuacionDe(x0, v).slice(4) + ', así que t = <b>' + con(tX, 's') + '</b>.']),
      ask: 'Lee la gráfica'
    };
  }

  function genGrafica(nivel) {
    nivel = nivelValido(nivel);
    if (nivel < 3) return intenta(function () { return graficaVelocidad(nivel); }, 'La gráfica x–t');
    return intenta(Math.random() < 0.3 ? function () { return graficaVelocidad(3); } : graficaFuncion, 'La gráfica x–t');
  }

  M.GENERADORES['mru-vdt'] = genVdt;
  M.GENERADORES['mru-media'] = genMedia;
  M.GENERADORES['mru-encuentro'] = genEncuentro;
  M.GENERADORES['mru-grafica'] = genGrafica;

  // Para las pruebas: los formatos y el dibujo de la gráfica.
  M.mru = { fmt: fmt, exacto: exacto, reloj: reloj, duracion: duracion, grafica: grafica, G: G, repite: repite, huella: huella, cantidades: cantidades };
})();
