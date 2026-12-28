/* piezas-potencia-cantidad-movimiento.js — los dibujos de «Potencia y cantidad de movimiento» (Física, semana 22). El motor es
   assets/js/piezas.js.

   Una sola idea manda: la misma barra, repartida. El trabajo se reparte entre los segundos, y cada pedazo es la potencia; la
   cantidad de movimiento se reparte entre los kilos, y cada pedazo es la velocidad. La barra no cambia de largo: cambia en cuántos
   se parte. Nada va a ojo:
     gruas        la misma carga a la misma altura, en 3 y en 6 segundos: las dos barras miden lo mismo;
     motores      50 kg a 6 m: 3,000 J; el motor 1 sube a v, tarda 6/v y cada segundo pone 500 v joules;
     watt         una manzana de 100 g, un metro en un segundo: 1 J cada segundo;
     carretera    1,500 N por 20 m; la barra mide F de alto y d de largo: su área es el trabajo, y la rapidez lo reparte;
     tarima       400 kg a 0.5 m/s: la fuerza y el peso miden lo mismo;
     kilos        cada kilo lleva su velocidad: puestas una tras otra, son la cantidad de movimiento;
     cantidad     C = mv con signo, de −16 a 16 kg·m/s;
     iguales      la bala y el carrito, con la misma barra;
     impulso      10 N sobre un carrito de 20 kg: cada segundo suma 10 kg·m/s;
     bolsa        600 kg·m/s que se van en 0.01 s o en 0.1 s: las flechas de fuerza están a escala, 10 a 1;
     area         el rectángulo F por t siempre vale 600: su esquina recorre F = 600/t;
     contacto     un resorte entre 2 kg y 1 kg: en cada instante las dos fuerzas miden lo mismo y la suma vale 6;
     patinadores  60 kg a 2 m/s y 40 kg a −3 m/s: dos barras iguales, una para cada lado;
     choca        los choques en el riel; la suma es la misma en cada cuadro, también durante el contacto;
     compara      el mismo golpe con resorte y con plastilina: la energía cinética regresa, o no;
     signos       3 kg a 2 m/s contra 1 kg a −4 m/s: 6 − 4 = 2;
     caballos     3 hp son tres veces 746 W;
     tinaco       300 kg de agua a 12 m, con el edificio y el tinaco a la misma escala;
     vagones      6,000 kg a 4 m/s que se enganchan con 2,000 kg quietos. */
import { arranca, camino, clamp, crea, escribe, imana, num, piezas, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { cota, flecha, grupo, linea, lleva, mezcla, miles, r1, r2, recta, traza, ver } from './trazos.js?v=20261224-celular';
import { IL, ilustra, unico } from './ilustra.js?v=20261226-crv';
import { YA, barra, blando, claro, con, cortinas, cuelgaDe, der, entre, escena, izq, lejosDeLaOrilla, seVe, sinMovimiento, sobre, tintaDe, va, veces, veloz, vuelve } from './escena.js?v=20261228';
import { cocheLado } from './coche.js?v=20261226-coche';
import { RAD, cuelga, hombroDe, marcha, postura } from './cuerpo.js?v=20261226';
import { repartidor } from './repartidor.js?v=20261226';

// Las ilustraciones de esta lección: cuánto mide cada una y, en sus propios puntos, lo que hace falta ubicar.
Object.assign(IL, {
  'potencia-grua': { de: [760, 1009], pluma: [521.2, 172.0] },
  'potencia-tabiques': { de: [560, 595], argolla: [278.2, 50.0] },
  'potencia-carrito-super': { de: [480, 426] },
  'potencia-bala': { de: [640, 208] },
  'potencia-choque-asiento': { de: [566, 597], cadera: [197.4, 363.6] },
  'potencia-choque-maniqui': { de: [206, 418], cadera: [48.3, 384.0] },
  'potencia-choque-tablero': { de: [387, 187], volante: [23.8, 86.4], arriba: [40.8, 1.2], abajo: [6.9, 171.6] },
  'potencia-choque-bolsa': { de: [242, 279], sale: [240.6, 141.0] },
  'potencia-patinador': { de: [284, 581], palmas: [260.9, 145.0] },
  'potencia-patinadora': { de: [314, 549], palmas: [22.3, 113.1] },
  'potencia-carrito-riel': { de: [380, 105] },
  'potencia-pesa-riel': { de: [200, 85] },
  'potencia-vagon': { de: [700, 233], izquierda: [1.0, 160.1], derecha: [699.0, 160.3] },
  'potencia-bomba-agua': { de: [380, 233], salida: [85.0, 2.3] },
  'potencia-polipasto': { de: [420, 259], boquilla: [209.4, 247.9] },
  'potencia-gancho': { de: [260, 524], cable: [129.7, 11.3], curva: [131.1, 465.6] },
  'potencia-manzana': { de: [220, 240], rabito: [111.8, 2.2] },
  'potencia-edificio': { de: [560, 850], azotea: [1.2, 1.2], piso: [557.7, 847.9] },
  'potencia-caballo': { de: [720, 394], argolla: [16.5, 174.8], piso: [326.6, 388.5] }
});

/* ---------- Dos grúas: el mismo trabajo, en 3 y en 6 segundos ---------- */
const GA = { W: 264, Y: 356, H: 214, XG: [2, 292], XC: 190, CARGA: 38, BX: 26, BL: 228, YB: 374, T: [3, 6], EMPIEZA: .9, DURA: 11 };
const gruas = con({ t: YA }, { t: 8 }, {
  caja: () => [0, 0, 560, 428],
  arma: (capa, e0, modo) => {
    const { W, Y, H, XG, XC, CARGA, BX, BL, YB, T, EMPIEZA, DURA } = GA, k = W / IL['potencia-grua'].de[0], pluma = Y - (IL['potencia-grua'].de[1] - IL['potencia-grua'].pluma[1]) * k;
    linea(capa, 0, Y, 560, Y, 'fg-eje'); linea(capa, 0, Y - H, 560, Y - H, 'fg-linea fg-linea--punteada');
    const L = XG.map((x, i) => {
      ilustra(capa, 'potencia-grua', x, Y - IL['potencia-grua'].de[1] * k, W); recta(capa, x + XC - 9, pluma - 1, 18, 5, 'pc-carrito-grua', { rx: 1.5 });
      const m = grupo(capa), c1 = linea(m, 0, 0, 0, 0, 'pc-cable'), c2 = linea(m, 0, 0, 0, 0, 'pc-cable'), q = grupo(m), gan = cuelgaDe(q, 'potencia-gancho', 11, 'cable'), t = cuelgaDe(q, 'potencia-tabiques', CARGA, 'argolla'), baja = (IL['potencia-gancho'].curva[1] - IL['potencia-gancho'].cable[1]) * gan.k;
      lleva(t.g, 0, baja - 1.5); rotulo(capa, x + 10, YB + 21, 'T', 'fg-t--eje');
      const n = T[i], b = barra(capa, n, 28), hueco = recta(capa, x + BX, YB, BL, 28, 'ba-h'); capa.insertBefore(hueco, b.g);
      for (let s = 1; s <= n; s++) if (modo !== 'cel' || s % 2 === n % 2) rotulo(capa, x + BX + BL * s / n - (s === n ? 6 : 0), YB + 48, s === n ? `${s} s` : String(s), 'fg-t--num');
      return v => {
        const y = Y - H * v - t.abajo - baja + 1.5, x0 = x + XC; lleva(q, x0, y); for (const [c, d] of [[c1, -2.2], [c2, 2.2]]) pon(c, { x1: x0 + d, x2: x0 + d, y1: pluma + 3, y2: r2(y + 1) });
        b(x + BX, YB, veces(n, 0).map((_, s) => [BL / n * clamp(v * n - s, 0, 1), 'a']));
        return m;
      };
    });
    return {
      pinta: ({ t }) => { const o = seVe(t, DURA); L.forEach((f, i) => claro(f(entre(t, EMPIEZA, EMPIEZA + T[i])), o)); },
      corre: vuelve(DURA)
    };
  }
});

/* ---------- Dos motores: jala el primer pedazo ---------- */
const MO = { S: 28, Y: 290, XM: [196, 416], VIGA: 20, CAJA: 28, X0: 30, L: 478, Y1: 318, Y2: 366, H: 30, T: 3000, F: 500, D: 6 };
const RAPIDEZ = [.5, 1, 1.5, 2, 2.5, 3], tarda = v => MO.D / v, enX = v => MO.X0 + MO.L * MO.F * v / MO.T;
const pedazos = (v, t) => { const n = Math.ceil(tarda(v) - 1e-9), hecho = clamp(t / tarda(v), 0, 1), J = MO.F * v; return Array.from({ length: n }, (_, s) => { const lleva1 = clamp(hecho * MO.T - J * s, 0, Math.min(J, MO.T - J * s)); return [MO.L * lleva1 / MO.T, 'a', lleva1 >= J - .5 ? `${miles(J)} J` : '']; }); };
const motores = con({ v: 2, t: -1.2 }, { t: 30 }, {
  caja: (modo, e) => e.solo ? [0, MO.Y1 - 8, 560, MO.Y2 + MO.H - MO.Y1 + 16] : [0, 0, 560, 404],
  arma: (capa, e0) => {
    const { S, Y, XM, VIGA, CAJA, X0, L, Y1, Y2, H, D } = MO, filas = [Y1, Y2].map((y, i) => { recta(capa, X0, y, L, H, 'ba-h'); rotulo(capa, 11, y + 22, String(i + 1), 'fg-t--eje'); return { b: barra(capa, 12, H, i ? 19 : 20), s: rotulo(capa, X0 + L + 8, y + 22, '', '', der) }; });
    let M = null;
    if (!e0.solo) {
      recta(capa, 56, 2, 504, VIGA - 2, 'pc-viga'); linea(capa, 56, 6, 560, 6, 'pc-viga__filo'); linea(capa, 56, VIGA - 4, 560, VIGA - 4, 'pc-viga__filo'); linea(capa, 56, Y, 560, Y, 'fg-eje');
      let d = ''; for (let m = 0; m <= D; m++) { d += `M52 ${Y - m * S}h${m % 2 ? 7 : 11}`; if (m % 2 === 0) rotulo(capa, 45, Y - m * S + 6, m === D ? '6 m' : String(m), 'fg-t--num', izq); } traza(capa, `M52 ${Y}V${Y - D * S}${d}`, 'tz-cota');
      M = XM.map((x, i) => {
        const w = 62, q = IL['potencia-polipasto'], k = w / q.de[0], sale = VIGA + q.boquilla[1] * k; ilustra(capa, 'potencia-polipasto', x - q.boquilla[0] * k, VIGA - 1, w);
        const c = linea(capa, x, sale - 2, x, sale, 'pc-cable pc-cable--uno'), g = grupo(capa), caja = grupo(g), gan = cuelgaDe(g, 'potencia-gancho', 12, 'cable'), hb = (IL['potencia-gancho'].curva[1] - IL['potencia-gancho'].cable[1]) * gan.k; traza(caja, `M0 ${r2(-CAJA - 11)}L${-CAJA / 2 + 2} ${-CAJA}M0 ${r2(-CAJA - 11)}L${CAJA / 2 - 2} ${-CAJA}`, 'pc-cable pc-cable--uno'); ilustra(caja, 'trabajo-caja', -CAJA / 2, -CAJA, CAJA);
        lleva(gan.g, 0, -CAJA - 10 - hb); rotulo(capa, x + 38, VIGA + 26, `motor ${i + 1}`, 'tz-t', der);
        return h => { lleva(g, x, Y - h * S); pon(c, { y2: r2(Y - h * S - CAJA - 9 - hb) }); };
      });
    }
    return {
      pinta: ({ v, t }) => { [v, 1].forEach((q, i) => { const h = clamp(q * t, 0, D); if (M) M[i](h); filas[i].b(X0, [Y1, Y2][i], pedazos(q, t)); const ya = t >= tarda(q); escribe(filas[i].s, ya ? `${num(tarda(q))} s` : ''); }); },
      corre: ({ v, t }, seg) => t < Math.max(6, tarda(v)) + .1 ? { t: t + seg } : null,
      asas: e0.solo ? [] : [{ nombre: 'Lo que hace el motor 1 cada segundo', en: ({ v }) => [enX(v), Y1 + H / 2], r: 10, dicho: ({ v }) => `${miles(MO.F * v)} joules cada segundo, ${num(tarda(v))} segundos`, mueve: (e, x) => { const v = RAPIDEZ.reduce((a, b) => Math.abs(enX(b) - x) < Math.abs(enX(a) - x) ? b : a); return { v, t: 30 }; }, pasa: (e, d) => ({ v: clamp(e.v + d / 2, .5, 3), t: 0 }), suelta: () => ({ t: 0 }) }]
    };
  },
  dice: ({ v }) => ({ uno: `${miles(MO.T)} ÷ ${num(tarda(v))} = ${miles(MO.F * v)}&nbsp;W`, v: num(v) }),
  todos: () => [{ v: 2.5 }]
});

/* ---------- Un watt: una manzana, un metro, un segundo ---------- */
const WA = { S: 330, X: 176, Y: 384, CM: 6.2, XB: 272, AB: 56, DURA: 4.6, EMPIEZA: 1.2 };
const watt = con({ t: YA }, { t: 2.8 }, {
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { S, X, Y, CM, XB, AB, DURA, EMPIEZA } = WA, m = IL['potencia-manzana'], A = CM * S / 100, k = A / m.de[0], alto = m.de[1] * k, xr = X - 66, n = 17;
    recta(capa, xr, Y - S, 28, S, 'pc-metro', { rx: 2 }); let d = ''; for (let c = 2; c < 100; c += 2) d += `M${xr + 28} ${r1(Y - c * S / 100)}h${c % 10 ? -6 : c % 50 ? -11 : -17}`; traza(capa, d, 'pc-metro__raya'); recta(capa, 60, Y, 280, 8, 'pc-mesa', { rx: 1.5 }); rotulo(capa, xr + 14, Y - S - 12, '1 m', 'fg-t');
    linea(capa, xr + 28, Y - S, XB, Y - S, 'fg-linea fg-linea--punteada'); recta(capa, XB, Y - S, AB, S, 'ba-h'); const b = recta(capa, XB + 1, Y, AB - 2, 0, 'ba-a'), n1 = rotulo(capa, XB + AB / 2, Y - S / 2 + 8, '1 J', 'ba-en-a'), s1 = rotulo(capa, XB + AB / 2, Y - S - 12, '1 s', 'fg-t--acento');
    const hilo = linea(capa, X, -14, X, 0, 'pc-cable'), g = grupo(capa); ilustra(g, 'potencia-manzana', -m.rabito[0] * k, -alto, A); rotulo(g, n, -4, '100 g', 'tz-t', der);
    return {
      pinta: ({ t }) => { const h = entre(t, EMPIEZA, EMPIEZA + 1), o = seVe(t, DURA, .4), ya = entre(t, EMPIEZA + 1, EMPIEZA + 1.2) * tintaDe(o), L = h * S; lleva(g, X, Y - h * S); claro(g, o); claro(hilo, o); pon(hilo, { y2: r2(Y - h * S - alto + m.rabito[1] * k + 1) }); ver(b, L > 1); pon(b, { y: r2(Y - L + 1), height: r2(Math.max(0, L - 2)) }); claro(b, L > 1 ? o : 0); claro(n1, ya); claro(s1, ya); },
      corre: vuelve(DURA)
    };
  }
});

/* ---------- En la carretera: la fuerza por lo que avanza cada segundo ----------
   Siempre los mismos 20 m y el mismo trabajo, 30,000 J: la rapidez cambia en cuántos segundos se reparte. */
const CR = { S: 22, X0: 106, Y: 142, YB: 236, ALTO: 72, F: 1500, FIN: 20, LENTO: .34 };
const carretera = con({ v: 20, t: 0 }, { t: 1 }, {
  caja: () => [0, 24, 560, 332],
  arma: capa => {
    const { S, X0, Y, YB, ALTO, F, FIN } = CR, X = d => X0 + d * S, esc = escena(capa, 560, 0, Y + 14);
    recta(esc, 0, Y, 560, 13, 'pc-asfalto'); let d = ''; for (let x = -10; x < 560; x += 44) d += `M${x} ${Y + 6.5}h22`; traza(esc, d, 'pc-asfalto__raya');
    for (let m = 0; m <= FIN; m += 5) { linea(capa, X(m), Y + 13, X(m), Y + 21, 'fg-eje'); rotulo(capa, X(m), Y + 41, m === FIN ? '20 m' : String(m), 'fg-t--num'); }
    const rastro = [0, 1, 2].map(() => { const g = grupo(esc), c = cocheLado(g, S); pon(g, { opacity: .22 }); return { g, c }; }), c = cocheLado(esc, S), f = flecha(capa, 'tz-flecha', 15), nf = rotulo(capa, 0, 0, 'F = 1,500 N', 'fg-t--acento', der);
    rotulo(capa, X0, YB - 13, 'T = Fd', 'tz-t', der); recta(capa, X0, YB, FIN * S, ALTO, 'ba-h'); const b = barra(capa, 4, ALTO), seg = [0, 1, 2, 3].map(() => rotulo(capa, 0, YB + ALTO + 26, '', 'fg-t--num')), mide = cota(capa, { lado: -1, dx: 9, letra: 'fg-t--eje' }); mide(X0 - 13, YB, X0 - 13, YB + ALTO, 'F');
    const largo = 4.6 * S / 2;   // su defensa de adelante es la que marca los metros
    return {
      pinta: ({ v: q, t }) => {
        const metros = q * t, lleva1 = clamp(metros, 0, FIN), x = X(metros); c.pon(x - largo, Y + 3, metros); f(x + 4, Y - 20, x + 62, Y - 20); pon(nf, { x: r1(x + 6), y: Y - 36 }); claro(f.g, entre(x, 30, 60) * (1 - entre(x, 480, 498))); claro(nf, entre(x, 30, 60) * (1 - entre(x, 425, 448)));
        rastro.forEach(({ g, c: r }, i) => { const s = i + 1, si = q * s < FIN - .01 && t > s; ver(g, si); if (si) r.pon(X(q * s) - largo, Y + 3, q * s); });
        b(X0, YB, [0, 1, 2, 3].map(i => { const w = clamp(lleva1 - q * i, 0, q); return [w * S, 'a', w > q - .02 ? `${miles(F * q)} J` : '']; }));
        seg.forEach((n, i) => { const s = i + 1, si = q * s <= FIN + .01 && t >= s - 1e-6; ver(n, si); if (si) { escribe(n, `${s} s`); pon(n, { x: r1(X(q * s) - (q * s > FIN - 1 ? 8 : 0)) }); } });
      },
      // Pasa los 20 m, espera y vuelve a empezar.
      corre: ({ v: q, t }, dt) => q * t < FIN ? { t: Math.min(FIN / q, t + dt * CR.LENTO) } : t < FIN / q + 2.2 * CR.LENTO ? { t: t + dt * CR.LENTO } : { t: -.5 },
      asas: [{ nombre: 'Lo que avanza en un segundo', en: ({ v: q }) => [X(q), YB + ALTO / 2], r: 11, dicho: ({ v: q }) => `${q} metros por segundo: ${miles(F * q)} watts`, mueve: (e, x) => ({ v: clamp(Math.round((x - X0) / S / 5) * 5, 5, 20), t: 4 }), pasa: (e, d1) => ({ v: clamp(e.v + 5 * d1, 5, 20), t: -.5 }), suelta: () => ({ t: -.5 }) }]
    };
  },
  dice: ({ v }) => ({ p: `1,500 × ${v} = ${miles(CR.F * v)}&nbsp;W`, v: `${v}&nbsp;m/s` }),
  todos: () => [{ v: 20 }]
});

/* ---------- Para subir algo: la fuerza mide lo que el peso ---------- */
const TA = { X: 216, Y: 112, W: 178, S: 150, V: .5, F: 84, DURA: 13 };
const tarima = con({ t: YA }, { t: 3 }, {
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { X, Y, W, S, V, F, DURA } = TA, R = []; linea(capa, 46, 0, 46, 412, 'tz-cota');
    for (let i = -4; i <= 20; i++) R.push({ i, l: linea(capa, 46, 0, 46 + (i % 2 ? 7 : 13), 0, 'tz-cota'), n: i % 2 === 0 && i >= 0 ? rotulo(capa, 38, 0, `${i / 2} m`, 'fg-t--num', izq) : null });
    linea(capa, X - 3, -20, X - 3, 62, 'pc-cable pc-cable--grueso'); linea(capa, X + 3, -20, X + 3, 62, 'pc-cable pc-cable--grueso');
    const gan = IL['potencia-gancho'], wg = 40, kg = wg / gan.de[0], t = cuelgaDe(capa, 'potencia-tabiques', W, 'argolla'), hb = (gan.curva[1] - gan.cable[1]) * kg; lleva(t.g, X, Y); const h = cuelgaDe(capa, 'potencia-gancho', wg, 'cable'); lleva(h.g, X, Y + 1 - hb);
    const abajo = Y + t.abajo, up = flecha(capa), down = flecha(capa, 'tz-flecha tz-flecha--neutra'); up(X + 62, Y + 6, X + 62, Y + 6 - F); down(X, abajo + 3, X, abajo + 3 + F);
    rotulo(capa, X + 74, Y - F / 2 + 8, 'F = 4,000 N', 'fg-t--acento', der); rotulo(capa, X + 14, abajo + F - 8, 'mg = 4,000 N', 'tz-t', der); const vv = flecha(capa, 'tz-flecha tz-flecha--neutra tz-flecha--fina', 12); vv(X + 108, abajo - 44, X + 108, abajo - 84); rotulo(capa, X + 118, abajo - 56, '0.5 m/s', 'tz-t', der);
    // La regla pasa junto a la carga: cada marca aparece y se va cerca de las orillas.
    return { pinta: ({ t: s }) => { const o = seVe(s, DURA); for (const { i, l, n } of R) { const y = abajo + (s * V - i / 2) * S, q = o * entre(y, 12, 32) * (1 - entre(y, 382, 402)); pon(l, { y1: r2(y), y2: r2(y) }); claro(l, q); if (n) { pon(n, { y: r2(y + 6) }); claro(n, q); } } }, corre: vuelve(DURA) };
  }
});

/* ---------- El carrito del riel ----------
   Una pesa por cada kilo, encima de su plataforma; el piso del carrito va en y = 0 y su centro en x = 0. */
const PILA = [[], [[0, 0]], [[-.5, 0], [.5, 0]], [[-.5, 0], [.5, 0], [0, 1]], [[-.5, 0], [.5, 0], [-.5, 1], [.5, 1]]];
function carrito(p, w, kilos) {
  const g = grupo(p), h = w * 105 / 380, bw = w * .46, bh = bw * .425; ilustra(g, 'potencia-carrito-riel', -w / 2, -h, w);
  const B = [0, 1, 2, 3].map(() => ilustra(g, 'potencia-pesa-riel', 0, 0, bw).i), pone = n => B.forEach((b, i) => { const q = PILA[n][i]; ver(b, !!q); if (q) pon(b, { x: r2(q[0] * bw - bw / 2), y: r2(-h - (q[1] + 1) * bh + 1) }); });
  pone(kilos); return { g, w, h, bh, pone, alto: n => h + Math.ceil(n / 2) * bh, en: x => lleva(g, x[0], x[1]) };
}
function riel(p, W, y) { recta(p, -20, y, W + 40, 9, 'pc-riel'); linea(p, -20, y + 1.2, W + 20, y + 1.2, 'pc-riel__filo'); }

/* ---------- Cada kilo lleva su velocidad ---------- */
const KI = { X: 200, Y: 176, W: 168, K: 24, V: 3, S: 34, XB: 50, L: 50, YB: 262, H: 44, DURA: 9.5 };
const kilos = con({ t: YA }, { t: 5 }, {
  caja: () => [0, 0, 400, 372],
  arma: capa => {
    const { X, Y, W, K, V, S, XB, L, YB, H, DURA } = KI, m = escena(capa, 400, 0, Y + 40); riel(m, 400, Y); const marcas = grupo(m); for (let i = -1; i < 9; i++) linea(marcas, i * 60, Y + 9, i * 60, Y + 17, 'fg-eje'); cortinas(m, 400, Y - 4, Y + 24);
    const c = carrito(capa, W, 2); c.en([X, Y]); const y = Y - c.alto(2) - 18, bw = W * .46, F = [-1, 1].map(s => { const f = flecha(capa, 'tz-flecha', 14), x = X + s * bw / 2 - V * K / 2; f(x, y, x + V * K, y); return { f, x }; });
    rotulo(capa, X - bw / 2, y - 14, '3 m/s', 'fg-t--acento'); rotulo(capa, X + bw / 2, y - 14, '3 m/s', 'fg-t--acento'); const pesa = rotulo(capa, X, Y + 40, '2 kg', 'fg-t');
    recta(capa, XB, YB, 2 * V * L, H, 'ba-h'); const cae = [barra(capa, 1, H, 23), barra(capa, 1, H, 23)], suma = rotulo(capa, XB + V * L, YB + H + 32, '2 × 3 = 6 kg·m/s', '');
    return {
      pinta: ({ t }) => {
        pon(marcas, { transform: `translate(${r2(-(t * V * S) % 60)} 0)` }); const o = seVe(t, DURA);
        cae.forEach((b, i) => { const u = va(t, 1.4 + i * 1.1, 2.6 + i * 1.1), x = mezcla(F[i].x, XB + i * V * L, u), w = mezcla(V * K, V * L, u); b(x, mezcla(y - 3, YB, u), [[w, 'a', u === 1 ? '3' : '']], u > 0 ? o : 0); });
        claro(pesa, 1 - entre(t, 1.3, 1.6) + entre(t, 3.8, 4.1));   // mientras las barras pasan por enfrente, no estorba
        claro(suma, entre(t, 3.8, 4.4) * o);
      },
      corre: vuelve(DURA)
    };
  }
});

/* ---------- C = mv, con signo ---------- */
const CN = { Y: 156, W: 132, S: 30, K: 28, X: 280, U: 15, YB: 214, H: 38, XM: [204, 480], YM: 372 };
const cantidad = con({ m: 2, v: 3, x: 130 }, { m: 2, v: 3, x: 250 }, {
  caja: () => [0, 0, 560, 404],
  arma: capa => {
    const { Y, W, S, K, X, U, YB, H, XM, YM } = CN, m = escena(capa, 560, 0, Y + 12); riel(m, 560, Y); const c = carrito(m, W, 2); cortinas(m, 560, 0, Y + 12, 30); const f = veloz(capa, K);
    linea(capa, 34, YB + H + 12, 526, YB + H + 12, 'fg-eje'); for (const q of [-16, -12, -8, -4, 0, 4, 8, 12, 16]) { linea(capa, X + q * U, YB + H + 12, X + q * U, YB + H + 19, 'fg-eje'); rotulo(capa, X + q * U, YB + H + 40, String(q), 'fg-t--num'); }
    linea(capa, X, YB - 12, X, YB + H + 12, 'fg-eje'); rotulo(capa, 34, YB - 14, '−', 'pc-signo'); rotulo(capa, 526, YB - 14, '+', 'pc-signo'); const b = barra(capa, 4, H, 20);
    const masa = rotulo(capa, 34, YM + 7, '', '', der); linea(capa, XM[0], YM, XM[1], YM, 'pc-guia'); for (let i = 0; i < 4; i++) { linea(capa, mezcla(XM[0], XM[1], i / 3), YM - 6, mezcla(XM[0], XM[1], i / 3), YM + 6, 'pc-guia'); }
    return {
      pinta: ({ m: kg, v, x }) => { c.pone(kg); c.en([x, Y]); f(x, Y - c.alto(kg) - 18, v, `${num(v)} m/s`, lejosDeLaOrilla(x, x + v * K, 560)); b(X, YB, veces(kg, [v * U, 'a', num(v)])); escribe(masa, `m = ${kg} kg`); },
      corre: ({ v, x }, seg) => { if (!v) return null; let q = x + v * S * seg; if (q > 640) q = -80; if (q < -80) q = 640; return { x: q }; },
      asas: [
        { nombre: 'La cantidad de movimiento', en: ({ m: kg, v }) => [X + kg * v * U, YB + H + 12], r: 11, dicho: ({ m: kg, v }) => `${num(kg * v)} kilogramos metro por segundo`, mueve: (e, px) => ({ v: clamp(Math.round((px - X) / U / e.m * 2) / 2, -4, 4) }), pasa: (e, d) => ({ v: clamp(e.v + d / 2, -4, 4) }) },
        { nombre: 'La masa', en: ({ m: kg }) => [mezcla(XM[0], XM[1], (kg - 1) / 3), YM], r: 11, dicho: ({ m: kg }) => `${kg} kilogramos`, mueve: (e, px) => ({ m: clamp(Math.round((px - XM[0]) / (XM[1] - XM[0]) * 3) + 1, 1, 4) }), pasa: (e, d) => ({ m: clamp(e.m + d, 1, 4) }) }
      ]
    };
  },
  dice: ({ m, v }) => ({ c: `${m} × ${v < 0 ? `(${num(v)})` : num(v)} = ${num(m * v)}&nbsp;kg·m/s` }),
  todos: () => [{ m: 3, v: -2.5 }],
  guion: { de: () => 3, pone: v => ({ v: Math.round(v * 2) / 2 }), pasos: [[3, 0, 3000], [-3, 2400, 3200], [2, 1900, 0]] }
});

/* ---------- La bala y el carrito: la misma ---------- */
const IG = { XB: 52, L: 316, YB: 196, H: 38 };
const iguales = con({ t: 0 }, { t: 5 }, {
  caja: () => [0, 0, 420, 240],
  arma: (capa, e) => {
    const { XB, L, YB, H } = IG, b = barra(capa, 1, H, 22); b(XB, YB, [[L, 'a', '4 kg·m/s']]);
    const m = escena(capa, 420, 0, 176);
    if (e.que === 'bala') {
      // La vista va con la bala: lo que corre es el aire. Las rayas nunca se le enciman.
      const R = [[16, 90, 0], [30, 150, .37], [44, 70, .71], [128, 120, .2], [142, 80, .55], [156, 140, .84], [58, 60, .1], [114, 60, .62]].map(([y, w, f]) => ({ l: linea(m, 0, y, w, y, 'pc-aire'), w, f }));
      ilustra(m, 'potencia-bala', 86, 45, 248); cortinas(m, 420, 0, 176, 60);
      return { pinta: ({ t }) => R.forEach(({ l, w, f }) => { const x = 440 - ((t * 1.15 + f) % 1) * (460 + w); pon(l, { x1: r1(x), x2: r1(x + w) }); }), corre: ({ t }, seg) => ({ t: t + seg }) };
    }
    const S = 150, V = .2, w = 148, h = 426 / 480 * w; linea(m, 0, 170, 420, 170, 'fg-eje'); let d = ''; for (let x = 10; x < 420; x += 50) d += `M${x} 170v6`; traza(m, d, 'fg-eje');
    const g = grupo(m); ilustra(g, 'potencia-carrito-super', 0, 170 - h, w); cortinas(m, 420, 0, 176, 40);
    return { pinta: ({ t }) => { const x = (t * V * S + 130) % 600 - 160; lleva(g, x, 0); }, corre: ({ t }, seg) => ({ t: t + seg }) };
  }
});

/* ---------- El impulso: una fuerza durante un tiempo ---------- */
// La persona empuja el carrito: 10 N sobre 20 kg, 0.5 m/s cada segundo. Al soltarlo, ella se detiene y él sigue parejo.
const EP = { INCLINA: 17 * RAD, HUECO: .47, BAJA: .03, GIRO: -50 * RAD };
// El carrito, de 1.16 m de largo, y dónde está su manubrio, en metros: atrás y a la altura de la cintura.
const SU = { LARGO: 1.16, ALTO: 1.16 * 426 / 480, X: 1.16 * 40 / 480, Y: 1.16 * 396 / 480 };
function empujando(x, m, baja) {
  const cadera = [x + m.cadera[0], m.cadera[1]], inclina = EP.INCLINA * (1 - baja), p = [cadera[0] + EP.HUECO, SU.Y], hombro = hombroDe(cadera, inclina), q = [0, 1].map(i => { const c = cuelga(hombro, i ? .1 : -.06, .26), a = { p: [p[0] + (i ? 0 : .03), p[1]], g: EP.GIRO }; return { p: [mezcla(a.p[0], c.p[0], baja), mezcla(a.p[1], c.p[1], baja)], g: mezcla(a.g, c.g, baja), tipo: baja > .3 ? 'suelta' : 'puno' }; });
  return postura({ cadera, inclina, cabeza: 4 * RAD * (1 - baja), pies: m.pies.map(r => [x + r[0], r[1], r[2]]), manos: q });
}
const IM = { S: 104, Y: 236, X: .46, F: 10, M: 20, A: .5, U: 13.6, XB: 56, YB: 312, H: 40, PASOS: { 1: [.34, 1], 2: [.62, 2], 3: [.6, 5] }, FIN: 5.2 };
// Cuánto ha caminado: mientras empuja, A t²/2; luego se detiene en un paso completo.
function camina(T, t) { const [L, n] = IM.PASOS[T], D = L * n, d = IM.A * T * T / 2, v = IM.A * T, fr = 2 * (D - d) / v; return t <= T ? IM.A * t * t / 2 : t < T + fr ? d + v * (t - T) - v * (t - T) ** 2 / (2 * fr) : D; }
const impulso = con({ T: 2, t: -1 }, { T: 2, t: 2.1 }, {
  caja: () => [0, 0, 560, 392],
  arma: capa => {
    const { S, Y, X, F, A, U, XB, YB, H, PASOS, FIN } = IM, w = SU.LARGO * S, h = SU.ALTO * S, mano = (X + EP.HUECO) * S, x0 = mano - SU.X * S, esc = escena(capa, 560, 0, Y + 8); linea(capa, 0, Y, 560, Y, 'fg-eje');
    const c = { atras: grupo(esc), cuerpo: grupo(esc) }, car = grupo(esc); c.adelante = grupo(esc); const quien = repartidor(c, S, Y); ilustra(car, 'potencia-carrito-super', 0, -h, w); cortinas(esc, 560, 0, Y - 1, 26);
    const f = sobre(capa, 'tz-flecha', 15), nf = rotulo(capa, 0, 0, 'F = 10 N', 'fg-t--acento'), v = veloz(capa, 40, 'tz-flecha tz-flecha--neutra', 13);
    recta(capa, XB, YB, 30 * U, H, 'ba-h'); const b = barra(capa, 3, H), s = [1, 2, 3].map(i => rotulo(capa, XB + i * 10 * U, YB + H + 25, `${i} s`, 'fg-t--num')), nc = rotulo(capa, XB, YB - 13, '', 'tz-t', der);
    return {
      pinta: ({ T, t }) => {
        const q = Math.max(0, t), e = Math.min(q, T), d = A * e * e / 2 + A * T * Math.max(0, q - T), [L, n] = PASOS[T]; quien(empujando(X, marcha(camina(T, q), L, n, EP.BAJA), va(q, T + .12, T + .8))); const x = x0 + d * S; lleva(car, x, Y);
        const o = t > 0 && t < T ? Math.min(entre(t, 0, .15), 1 - entre(t, T - .1, T)) : 0, ym = Y - SU.Y * S, xm = x + SU.X * S + 9; f.ver(o); if (o) f(xm, ym, xm + 58, ym); claro(nf, o); pon(nf, { x: r1(xm + 36), y: r1(Y - h - 12) });
        const c1 = F * e; b(XB, YB, [0, 1, 2].map(i => { const k = clamp(e - i, 0, 1); return [k * F * U, 'a', k > .99 ? '10' : '']; })); s.forEach((r, i) => claro(r, e >= i + .99 ? 1 : 0)); escribe(nc, `C = ${num(c1, 0)} kg·m/s`);
        const g = q > T + .1 ? Math.min(entre(q, T + .1, T + .5), 1 - entre(x, 400, 470)) : 0; v(x + w * .55, Y - h - 14, A * T, `${num(A * T)} m/s`, g);
      },
      corre: ({ T, t }, seg) => t < FIN + T ? { t: t + seg } : null,
      asas: [{ nombre: 'Cuánto tiempo empuja', en: ({ T }) => [XB + T * 10 * U, YB + H / 2], r: 10, dicho: ({ T }) => `${T} segundos: ${10 * T} newtons segundo`, mueve: (e, x) => ({ T: clamp(Math.round((x - XB) / (10 * U)), 1, 3), t: 9 }), pasa: (e, d) => ({ T: clamp(e.T + d, 1, 3), t: -.5 }), suelta: () => ({ t: -.5 }) }]
    };
  },
  dice: ({ T }) => ({ i: `10 × ${T} = ${10 * T}&nbsp;N·s`, c: `${10 * T} − 0 = ${10 * T}&nbsp;kg·m/s` }),
  todos: () => [{ T: 3 }]
});

/* ---------- Sin bolsa y con bolsa de aire ----------
   El coche se detiene; el maniquí sigue a 10 m/s hasta que algo lo detiene. Contra el volante, sus 600 kg·m/s se van en 0.01 s; con la
   bolsa, en 0.1 s. Cada 0.01 s del choque son 0.42 s del dibujo. Gira desde la cadera; el torso y la bolsa nunca se atraviesan. */
const BO = { K: .245, SEG: .42, X: 86, Y: 165, VX: 330, VY: -251, XB: 60, L: 300, YB: 288, H: 32, DURA: 11.5, EMPIEZA: 1.2 };
const CASO = { tablero: { ta: 7.6, dura: 1, toca: 36, tope: 40, F: 150 }, bolsa: { ta: 3, dura: 10, toca: 7, tope: 27, F: 15 } };   // ta y dura, en centésimas de segundo
// El ángulo del torso en la centésima s: se va hacia adelante cada vez más aprisa, y al tocar se detiene sin saltos.
function dobla(c, s) {
  if (s <= 0) return 0; if (s < c.ta) return c.toca * (s / c.ta) ** 2;
  const w0 = 2 * c.toca / c.ta, D = c.tope - c.toca, u = entre(s, c.ta, c.ta + c.dura), n = w0 * c.dura / D; return c.toca + D * (n >= 1 ? 1 - (1 - u) ** n : u * (n + (1 - n) * u * (2 - u)));
}
const bolsa = con({ t: YA }, { t: 4.6 }, {   // quieto, el instante en que las dos fuerzas actúan
  caja: () => [0, 0, 420, 326],
  arma: (capa, e) => {
    const { K, SEG, X, Y, VX, VY, XB, L, YB, H, DURA, EMPIEZA } = BO, c = CASO[e.que], k = K / .6, pone = (g, n, punto) => { const [a, b] = IL[n][punto]; return ilustra(g, n, -a * k, -b * k, IL[n].de[0] * k).i; };
    const m = escena(capa, 420, 0, 268), T = grupo(m, X + VX * K, Y + VY * K), bol = e.que === 'bolsa' ? grupo(m) : null; pone(T, 'potencia-choque-tablero', 'volante'); if (bol) pone(bol, 'potencia-choque-bolsa', 'sale');
    const as = grupo(m, X, Y); pone(as, 'potencia-choque-asiento', 'cadera'); const man = grupo(m); pone(man, 'potencia-choque-maniqui', 'cadera'); if (bol) m.insertBefore(as, bol);
    const f = sobre(capa, 'tz-flecha', 15), nf = rotulo(capa, 0, 0, 'F', 'fg-t--acento'), n = c.dura; recta(capa, XB, YB, L, H, 'ba-h'); for (let i = 1; i < n; i++) linea(capa, XB + L * i / n, YB + 1, XB + L * i / n, YB + H - 1, 'ba-h'); const b = barra(capa, n, H, 20);
    return {
      pinta: ({ t }) => {
        const s = (t - EMPIEZA) / SEG, a = dobla(c, s) * RAD, o = seVe(t, DURA), queda = 600 * (1 - entre(s, c.ta, c.ta + c.dura)); lleva(man, X, Y, a / RAD);
        // el pecho, girado con el torso: lo que toca primero
        const px = X + (119 * Math.cos(a) + 306 * Math.sin(a)) * K, py = Y + (119 * Math.sin(a) - 306 * Math.cos(a)) * K, cede = e.que === 'tablero' ? 6 * entre(s, c.ta, c.ta + 1) * (1 - .4 * entre(s, c.ta + 1, c.ta + 4)) : 0;
        lleva(T, X + VX * K + cede, Y + VY * K); if (bol) { const infla = blando(entre(s, .2, 2.6)), xv = X + VX * K, W = 242 * k, hueco = (xv - px + 26 * K / .245) / W; pon(bol, { transform: `translate(${r2(xv)} ${r2(Y + VY * K)}) scale(${r2(Math.max(.05, Math.min(.62, hueco) * infla))} ${r2(Math.max(.05, infla * (.92 + .12 * entre(s, 3, 13))))})` }); ver(bol, infla > .02); }
        const si = s > c.ta && s < c.ta + c.dura ? 1 : 0, L1 = c.F * .9; f.ver(si); if (si) f(px + 2, py, px + 2 - L1, py); claro(nf, si); pon(nf, { x: r1(px - L1 / 2 - (L1 < 20 ? 18 : 0)), y: r1(py + (L1 < 20 ? 7 : -14)) });
        const w = L / n; b(XB, YB, Array.from({ length: n }, (_, i) => { const q = clamp((queda / 600 * L - i * w) / w, 0, 1); return [q * w, 'a', n === 1 && q === 1 ? '600 kg·m/s' : '']; }), o);
      },
      corre: vuelve(DURA)
    };
  }
});

/* ---------- La misma área: F por t ---------- */
const AR = { X: 70, Y: 356, W: 316, H: 322, T: .125, F: 66000, C: 600 };
// Los tiempos con cuentas limpias, donde se detiene el dedo; lo que se escribe sale siempre del tiempo que se escribe.
const AT = [.01, .012, .015, .02, .025, .03, .04, .05, .06, .075, .08, .1, .12], milesimas = s => Math.round(s * 1000) / 1000;
const area = con({ s: .01 }, { s: .05 }, {
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { X, Y, W, H, T, F, C } = AR, x = t => X + t / T * W, y = f => Y - f / F * H, P = [], Q = []; for (let i = 0; i <= 300; i++) { const t = C / F * (T * F / C) ** (i / 300); P.push([x(t), y(C / t)]); if (t >= .01 && t <= .12) Q.push([t, x(t), y(C / t)]); }
    for (const f of [20000, 40000, 60000]) { linea(capa, X, y(f), X + W, y(f), 'fg-reja'); rotulo(capa, X - 8, y(f) + 6, miles(f), 'fg-t--num', izq); } for (const t of [.05, .1]) { linea(capa, x(t), Y, x(t), Y + 6, 'fg-eje'); rotulo(capa, x(t), Y + 25, String(t), 'fg-t--num'); }
    rotulo(capa, X + 8, 20, 'F (N)', 'fg-t--eje', der); rotulo(capa, X + W, Y + 48, 't (s)', 'fg-t--eje', izq); traza(capa, camino(...P), 'pc-curva');
    const r = recta(capa, X, 0, 0, 0, 'ba-b'), n = rotulo(capa, 0, 0, '600 kg·m/s', 'fg-t--acento'); linea(capa, X, Y, X + W + 6, Y, 'fg-eje'); linea(capa, X, Y, X, Y - H - 6, 'fg-eje');
    for (const [t, s, dx, dy, a] of [[.01, 'sin bolsa', 26, 6, der], [.1, 'con bolsa', 4, -16, {}]]) { crea('circle', { cx: r1(x(t)), cy: r1(y(C / t)), r: 5, class: 'fg-punto' }, capa); rotulo(capa, x(t) + dx, y(C / t) + dy, s, 'tz-t', a); }
    return {
      pinta: ({ s }) => { const w = x(s) - X, h = Y - y(C / s), dentro = w > 122 && h > 30; pon(r, { x: X, y: r2(Y - h), width: r2(w), height: r2(h) }); pon(n, dentro ? { x: r1(X + w / 2), y: r1(Y - h / 2 + 7), 'text-anchor': 'middle' } : { x: r1(X + (w < 122 ? w : 0) + 10), y: r1(w < 122 ? Y - 14 : Y - h - 12), 'text-anchor': 'start' }); },
      asas: [{ nombre: 'El tiempo', en: ({ s }) => [x(s), y(C / s)], dicho: ({ s }) => `${num(s, 3)} segundos: ${miles(C / milesimas(s))} newtons`, mueve: (e, px, py) => { let mejor = [1e9, e.s]; for (const [t, a, b] of Q) { const d = Math.hypot(a - px, b - py); if (d < mejor[0]) mejor = [d, t]; } return { s: imana(mejor[1], AT, mejor[1] < .03 ? .0004 : .0015) }; }, pasa: (e, d) => ({ s: d > 0 ? AT.find(t => t > e.s + 1e-6) || .12 : [...AT].reverse().find(t => t < e.s - 1e-6) || .01 }) }]
    };
  },
  dice: ({ s }) => ({ f: `<span class="fr"><span class="fr__n">600</span><span class="fr__d">${num(s, 3)}</span></span> = ${miles(AR.C / milesimas(s))}&nbsp;N` }),
  todos: () => [{ s: .012 }],
  guion: { de: () => 0, pone: v => ({ s: .01 * 10 ** v }), pasos: [[0, 0, 1800], [1, 6000, 0]] }
});

/* ---------- Los choques en el riel ----------
   a y b, las masas; u y w, las velocidades de antes, en m/s; S, cuántos puntos por segundo avanza cada m/s; junta, cuánto se aplasta la
   plastilina o el resorte. Se tocan en el instante 0 y durante «tau» cambian de velocidad con fuerzas iguales y contrarias. Todo va en
   cámara lenta y, alrededor del contacto, más despacio, sin saltos: «mira» segundos para verlo. */
function choque({ a, b, u, w = 0, rebota = false, S = 34, junta = 8, antes = 330, luego = 5, mira = 1.5 }) {
  const C = a * u + b * w, v = C / (a + b), va1 = rebota ? ((a - b) * u + 2 * b * w) / (a + b) : v, vb = rebota ? ((b - a) * w + 2 * a * u) / (a + b) : v;
  const tau = (rebota ? Math.PI : 2) * junta / (S * (u - w)), lento = Math.min(1, tau / mira), t0 = -antes / (S * u), t1 = tau + luego, h = 1 / 400, N = Math.ceil((t1 - t0) / h), T = new Float64Array(N + 1);
  for (let i = 1; i <= N; i++) { const t = t0 + (i - .5) * h, d = Math.max(0, -t, t - tau); T[i] = T[i - 1] + h / (lento + (1 - lento) * blando(Math.min(1, d / .16))); }
  const dePantalla = s => { if (s <= 0) return t0; if (s >= T[N]) return t1; let i = 0, j = N; while (j - i > 1) { const k = (i + j) >> 1; if (T[k] <= s) i = k; else j = k; } return t0 + (i + (s - T[i]) / (T[j] - T[i])) * h; };
  // q: qué parte del cambio ya pasó; Q, su suma en el tiempo.
  const q = t => t <= 0 ? 0 : t >= tau ? 1 : rebota ? (1 - Math.cos(Math.PI * t / tau)) / 2 : t / tau;
  const Q = t => t <= 0 ? 0 : t >= tau ? t - tau / 2 : rebota ? (t - tau / Math.PI * Math.sin(Math.PI * t / tau)) / 2 : t * t / (2 * tau);
  const en = t => { const k = q(t); return { t, k, a: u + (va1 - u) * k, b: w + (vb - w) * k, xa: S * (u * t + (va1 - u) * Q(t)), xb: S * (w * t + (vb - w) * Q(t)) }; };
  const alla = t => T[clamp(Math.round((t - t0) / h), 0, N)];
  return { a, b, u, w, va: va1, vb, C, tau, junta, toca: alla(0), suelta: alla(tau), fin: T[N], instante: en, en: s => en(dePantalla(s)) };
}
const Ec = (m, v) => m * v * v / 2;
// Lo que va entre los dos: la plastilina, pegada al carrito de la derecha, o el resorte, al de la izquierda. x1 y x2, de una defensa a la otra.
function enMedio(p, rebota, alto) {
  const n = traza(p, '', rebota ? 'pc-resorte' : 'pc-plastilina');
  return Object.assign((x1, x2, y, area) => {
    const L = Math.max(1, x2 - x1); if (rebota) { let d = `M${r2(x1)} ${y}`; for (let i = 0; i < 6; i++) d += `L${r2(x1 + L * (i + .5) / 6)} ${r2(y + (i % 2 ? alto / 2 : -alto / 2))}`; pon(n, { d: d + `L${r2(x2)} ${y}` }); return; }
    const h = Math.min(alto * 1.7, area / L) / 2; pon(n, { d: `M${r2(x1)} ${r2(y - h * .8)}Q${r2(x1 + L / 2)} ${r2(y - h * 1.2)} ${r2(x2)} ${r2(y - h * .9)}V${r2(y + h * .9)}Q${r2(x1 + L / 2)} ${r2(y + h * 1.2)} ${r2(x1)} ${r2(y + h * .8)}Z` });
  }, { n });
}
/* La escena del riel: los dos carritos, lo que va entre ellos y sus velocidades. */
function pista(capa, { W, Y, X, w = 148, a, b, rebota, K = 25, kilosA = `${a} kg`, kilosB = `${b} kg`, marco = 30, letra = true, en }) {
  const esc = escena(capa, W, -20, Y + 12); riel(esc, W, Y); const largo = r1(w * (rebota ? .2 : .1)), medio = enMedio(esc, rebota, w * .1), A = carrito(esc, w, a), B = carrito(esc, w, b), y = Y - A.h + w * .042, yv = Y - Math.max(A.alto(a), A.alto(b)) - 20;
  cortinas(esc, W, Y - Math.max(A.alto(a), A.alto(b)) - 3, Y + 12, marco); const ma = rotulo(capa, 0, 0, kilosA, ''), mb = rotulo(capa, 0, 0, kilosB, ''), fa = veloz(capa, K, 'tz-flecha', 14, en), fb = veloz(capa, K, 'tz-flecha', 14, en), fj = veloz(capa, K);
  return { A, B, pinta(c, e, o = 1, dice = v => `${num(v)} m/s`) {
    // la defensa de la izquierda llega a X; la otra espera a «largo» de ahí
    const xa = X + e.xa, xb = X + largo + e.xb, ca = xa - w / 2, cb = xb + w / 2; A.en([ca, Y]); B.en([cb, Y]); claro(A.g, o); claro(B.g, o); claro(medio.n, o);
    const libre = rebota ? Math.min(largo, xb - xa) : Math.min(largo, xb - xa); medio(rebota ? xa : xb - libre, rebota ? xa + libre : xb, y, largo * w * .1);
    for (const [n, x] of [[ma, ca], [mb, cb]]) { pon(n, { x: r1(x), y: Y + 34 }); claro(n, o * lejosDeLaOrilla(x, x, W, 26, 58)); }
    // Cada flecha sale con su carrito ya adentro. Pegados son un solo cuerpo: una sola flecha para los dos.
    const fuera = (x, v) => lejosDeLaOrilla(x, x + v * K, W), quieta = e.k === 0 || e.k === 1, j = rebota ? 0 : entre(e.t, c.tau, c.tau + .14), xj = (ca + cb - e.a * K) / 2;
    fa(ca, yv, e.a, quieta && letra && !j ? dice(e.a) : '', o * (1 - j) * fuera(ca, e.a)); fb(cb, yv, e.b, quieta && letra && !j ? dice(e.b) : '', o * (1 - j) * fuera(cb, e.b)); fj(xj, yv, e.a, letra ? dice(e.a) : '', o * j * fuera(xj, e.a));
  } };
}
// Antes y después: la copia de la barra sale por debajo de la de antes, cae y se vuelve a repartir entre los kilos.
function antesDespues(capa, { x, y1, y2, H, L, C, de, n = 9, px = 21, titulo }) {
  if (titulo) rotulo(capa, x, y1 - 12, titulo, 'tz-t', der); recta(capa, x, y1, L, H, 'ba-h'); recta(capa, x, y2, L, H, 'ba-h'); const b2 = barra(capa, n, H, px), b1 = barra(capa, n, H, px), U = L / C, mudas = Q => Q.map(([w, tono]) => [w, tono]);
  return (c, e, s, o) => { b1(x, y1, de(c, { ...e, a: c.u, b: c.w, k: 0 }, U)); const cae = va(s, c.toca - .75, c.toca - .1); const Q = de(c, e, U); b2(x, mezcla(y1, y2, cae), cae < .85 ? mudas(Q) : Q, cae > 0 ? o : 0); };
}
const reparte = (c, e, U) => { const q = e.k === 0 || e.k === 1; return [...veces(c.a, [e.a * U, 'a', q ? num(e.a) : '']), ...veces(c.b, [e.b * U, 'b', q ? num(e.b) : ''])]; };
const energia = (c, e, U) => { const E0 = Ec(c.a, c.u) + Ec(c.b, c.w), E = Ec(c.a, e.a) + Ec(c.b, e.b), q = e.k === 0 || e.k === 1, falta = E0 - E; return [[E * U, 'e', q ? `${num(E)} J` : ''], [falta * U, c.rebota ? 'h' : 'q', q && falta > .1 ? `${num(falta)} J` : '']]; };

/* ---------- choca: 5, 6, 19, 21, 26 y 27 ---------- */
const PC = { Y: 168, X: 215, XR: 180, DURA: .8 };
const hechos = new Map(), hazChoque = o => { const k = JSON.stringify(o); if (!hechos.has(k)) hechos.set(k, choque(o)); return hechos.get(k); };
const choca = {
  final: { t: 1e3 },
  inicio: o => ({ a: 2, b: 1, u: 6, t: sinMovimiento.matches || o.fijo ? 1e3 : YA }),
  caja: (modo, e) => [0, e.a > 2 ? 0 : 24, 560, e.energia ? 338 : e.mueve ? 412 : e.a > 2 ? 384 : 360],
  arma: (capa, e0, modo) => {
    const { Y, DURA } = PC, W = 560, xi = modo === 'cel' ? 104 : 88, L1 = modo === 'cel' ? 204 : 214, x2 = modo === 'cel' ? 346 : 336, LL = 528 - xi, R = e0.rebota, X = R ? PC.XR : PC.X, S = (R ? 57 : 78) / e0.u, dos = e0.energia, y1 = dos ? 266 : 234, y2 = dos ? 316 : 288, H = dos ? 38 : 42, haz = e => hazChoque({ a: e.a, b: e.b, u: e.u, S, rebota: R, junta: R ? 17 : 9, antes: R ? 215 : 250, luego: R ? 2.9 : 165 / (S * e.a * e.u / (e.a + e.b)) });
    const cuerpo = grupo(capa); let P = null, F = [], hecho = '';
    const cot = dos ? null : cota(capa, { dy: 26, letra: 'fg-t' }), barras = grupo(capa); let masa = null;
    if (e0.mueve) { linea(capa, 214, 416, 478, 416, 'pc-guia'); for (let i = 0; i < 4; i++) linea(capa, 214 + 88 * i, 410, 214 + 88 * i, 422, 'pc-guia'); rotulo(capa, 0, 423, 'el quieto', 'tz-t', der); masa = rotulo(capa, 108, 423, '', '', der); }
    const arma = e => {
      hecho = `${e.a} ${e.b}`; cuerpo.replaceChildren(); barras.replaceChildren(); P = pista(cuerpo, { W, Y, X, a: e.a, b: e.b, rebota: R }); const c = haz(e), E0 = Ec(e.a, e.u);
      rotulo(barras, 0, y1 + H / 2 + 7, 'antes', 'tz-t', der); rotulo(barras, 0, y2 + H / 2 + 7, 'después', 'tz-t', der);
      F = dos ? [antesDespues(barras, { x: xi, y1, y2, H, L: L1, C: c.C, de: reparte, titulo: 'C (kg·m/s)' }), antesDespues(barras, { x: x2, y1, y2, H, L: L1, C: E0, de: energia, titulo: 'E_c' })] : [antesDespues(barras, { x: xi, y1, y2, H, L: LL, C: c.C, de: reparte, px: 23 })];
      if (cot) cot(xi, y2 + H + 16, 528, y2 + H + 16, `${num(c.C)} kg·m/s`);
    };
    const vez = e => haz(e).fin + DURA;
    return {
      pinta: e => { if (hecho !== `${e.a} ${e.b}`) arma(e); if (masa) escribe(masa, `${e.b} kg`); const c = haz(e), s = Math.min(e.t, c.fin), o = seVe(Math.min(e.t, vez(e) - DURA * .5), vez(e), DURA), z = c.en(s); P.pinta(c, z, e.t > 900 ? 1 : o); F.forEach(f => f(c, z, s, e.t > 900 ? 1 : o)); },
      corre: (e, seg) => ({ t: e.t > 900 ? 0 : (e.t + seg) % vez(e) }),
      asas: e0.mueve ? [{ nombre: 'Los kilos que están quietos', en: e => [214 + (e.b - 1) * 88, 416], r: 11, dicho: e => `${e.b} kilogramos quietos: siguen a ${num(e.a * e.u / (e.a + e.b))} metros por segundo`, mueve: (e, x) => { const b = clamp(Math.round((x - 214) / 88) + 1, 1, 4); return b === e.b ? null : { b, t: haz(e).toca * .35 }; }, pasa: (e, d) => ({ b: clamp(e.b + d, 1, 4), t: haz(e).toca * .35 }) }] : []
    };
  },
  dice: e => { const C = e.a * e.u, v = C / (e.a + e.b); return { b: `${e.b}&nbsp;kg`, junta: `(${e.a} + ${e.b})v = ${C}`, v: `v = ${num(v)}&nbsp;m/s` }; },
  todos: e => [{ ...e, b: 3 }]
};

/* ---------- Lo que gana uno lo pierde el otro: el contacto, de cerca ---------- */
const KO = { X: 250, Y: 176, W: 158, L: 46, XB: 50, LB: 460, YB: 244, H: 44, XS: [136, 424], YS: 372, F: 96 };
const contacto = con({ s: 0 }, { s: .5 }, {
  caja: () => [0, 0, 560, 404],
  arma: capa => {
    const { X, Y, W, L, XB, LB, YB, H, XS, YS, F } = KO, c = hazChoque({ a: 2, b: 1, u: 3, rebota: true, S: 27, junta: 27, antes: 60, luego: 4 }), m = escena(capa, 560, -20, Y + 12); riel(m, 560, Y);
    const r = enMedio(m, true, 20), A = carrito(m, W, 2), B = carrito(m, W, 1), y = Y - A.h + W * .042, yf = Y - A.h - A.bh * .5; cortinas(m, 560, Y - A.alto(2) - 3, Y + 12, 30);
    const fa = sobre(capa, 'tz-flecha', 17), fb = sobre(capa, 'tz-flecha', 17), na = rotulo(capa, 0, 0, '', '', {}), nb = rotulo(capa, 0, 0, '', '', {}), b = barra(capa, 2, H, 23), k = LB / c.C; recta(capa, XB, YB, LB, H, 'pc-orilla-barra');
    const cot = cota(capa, { dy: 26, letra: 'fg-t' }); cot(XB, YB + H + 14, XB + LB, YB + H + 14, '6 kg·m/s'); linea(capa, XS[0], YS, XS[1], YS, 'pc-guia'); rotulo(capa, XS[0] - 18, YS + 7, 'antes', 'tz-t', izq); rotulo(capa, XS[1] + 18, YS + 7, 'después', 'tz-t', der);
    // Lo que se escribe sale de una sola velocidad redondeada: así 2 × v, lo del otro y la suma siempre cuadran.
    const tiempo = s => mezcla(-.42, 1.42, s) * c.tau, dice = e => { const v = Math.round(e.a * 10) / 10; return [v, 2 * v, 6 - 2 * v]; };
    return {
      pinta: ({ s }) => {
        const e = c.instante(tiempo(s)), xa = X + e.xa, xb = X + L + e.xb, f = e.t > 0 && e.t < c.tau ? Math.sin(Math.PI * e.t / c.tau) * F : 0; A.en([xa - W / 2, Y]); B.en([xb + W / 2, Y]); r(xa, xa + Math.min(L, xb - xa), y);
        fa.ver(f > 3 ? 1 : 0); fb.ver(f > 3 ? 1 : 0); if (f > 3) { fa(xa - 3, yf, xa - 3 - f, yf); fb(xb + 3, yf, xb + 3 + f, yf); }
        const yn = Y - A.alto(2) - 14; const [v1, c1, c2] = dice(e); escribe(na, `2 kg a ${num(v1)} m/s`); pon(na, { x: r1(xa - W / 2), y: yn }); escribe(nb, c2 < .05 ? '1 kg quieto' : `1 kg a ${num(c2)} m/s`); pon(nb, { x: r1(xb + W / 2), y: yn });
        b(XB, YB, [[2 * e.a * k, 'a', num(c1)], [e.b * k, 'b', num(c2)]]);
      },
      asas: [{ nombre: 'El choque, instante por instante', en: ({ s }) => [mezcla(XS[0], XS[1], s), YS], r: 11, dicho: ({ s }) => { const [, c1, c2] = dice(c.instante(tiempo(s))); return `${num(c1)} más ${num(c2)}: 6 kilogramos metro por segundo`; }, mueve: (e, x) => ({ s: r2(clamp((x - XS[0]) / (XS[1] - XS[0]), 0, 1)) }), pasa: (e, d) => ({ s: r2(clamp(e.s + d * .05, 0, 1)) }) }]
    };
  },
  guion: { de: () => 0, lineal: true, pone: v => ({ s: v }), pasos: [[0, 0, 1200], [1, 6500, 2200], [0, 100, 700], [1, 6500, 1200], [.5, 1500, 0]] }
});

/* ---------- Los patinadores ---------- */
const PT = { H: 34, SOBA: .5, EMPIEZA: 1.6, DURA: 9, tele: { W: 880, X: 500, Y: 216, K: .312, S: 38, X0: 440, U: 3, KV: 24, sale: [160, 200, 700, 740], dice: ['40 × (−3) = −120', '60 × 2 = 120'] }, cel: { W: 480, X: 262, Y: 186, K: .25, S: 17, X0: 240, U: 1.8, KV: 16, sale: [118, 136, 352, 368], dice: ['−120', '120'] } };
const patinadores = con({ t: YA }, { t: 3.6 }, {
  caja: modo => { const M = PT[modo] || PT.tele; return [0, 0, M.W, M.Y + 90]; },
  arma: (capa, e0, modo) => {
    const { H, SOBA, EMPIEZA, DURA } = PT, { W, X, Y, K, S, X0, U, KV, sale, dice } = PT[modo] || PT.tele, YB = Y + 22, m = escena(capa, W, -10, Y + 10); recta(m, 0, Y, W, 8, 'pc-hielo'); linea(m, 0, Y, W, Y, 'pc-hielo__filo');
    // Los dos se voltean: ella sale a la izquierda y él, a la derecha.
    const quien = n => { const g = grupo(m), q = crea('g', { transform: 'scale(-1 1)' }, g), [w, h] = IL[n].de, [px] = IL[n].palmas; ilustra(q, n, -px * K, -h * K, w * K); return { g, ancho: w * K }; }, ella = quien('potencia-patinadora'), el = quien('potencia-patinador'); cortinas(m, W, 22, Y + 10, 34);
    const fa = sobre(capa, 'tz-flecha', 14), fb = sobre(capa, 'tz-flecha', 14), ve = veloz(capa, KV, 'tz-flecha tz-flecha--neutra', 13), vl = veloz(capa, KV, 'tz-flecha tz-flecha--neutra', 13), n40 = rotulo(capa, 0, 16, '40 kg', ''), n60 = rotulo(capa, 0, 16, '60 kg', '');
    const be = barra(capa, 1, H, 21), bl = barra(capa, 1, H, 21); linea(capa, X0, YB - 7, X0, YB + H + 7, 'fg-eje'); rotulo(capa, X0, YB + H + 27, '0', 'fg-t--num');
    return {
      pinta: ({ t }) => {
        const s = t - EMPIEZA, k = entre(s, 0, SOBA), d = s <= 0 ? 0 : s < SOBA ? s * s / (2 * SOBA) : s - SOBA / 2, o = seVe(t, DURA), xe = X - 3 * d * S, xl = X + 2 * d * S; lleva(ella.g, xe, Y); lleva(el.g, xl, Y); claro(ella.g, o); claro(el.g, o);
        const empuja = s > 0 && s < SOBA ? 1 : 0, yp = Y - (IL['potencia-patinador'].de[1] - IL['potencia-patinador'].palmas[1]) * K; fa.ver(empuja); fb.ver(empuja); if (empuja) { fa(xe - 6, yp + 24, xe - 60, yp + 24); fb(xl + 6, yp + 24, xl + 60, yp + 24); }
        const ya = entre(s, SOBA, SOBA + .3) * o, ce = xe - ella.ancho * .72, cl = xl + el.ancho * .7; for (const [n, x] of [[n40, ce], [n60, cl]]) { pon(n, { x: r1(x) }); claro(n, o * lejosDeLaOrilla(x, x, W, 26, 58)); } ve(xe - ella.ancho - 4, Y - 74, -3, '−3 m/s', ya * entre(xe, sale[0], sale[1])); vl(xl + el.ancho + 4, Y - 74, 2, '2 m/s', ya * (1 - entre(xl, sale[2], sale[3])));
        be(X0, YB, [[-120 * U * k, 'b', k === 1 ? dice[0] : '']], o); bl(X0, YB, [[120 * U * k, 'a', k === 1 ? dice[1] : '']], o);
      },
      corre: vuelve(DURA)
    };
  }
});

/* ---------- Elástico y pegados: el mismo golpe ---------- */
const CO = { Y: 112, X: 178, W: 106, XB: 52, L: 344, Y1: 156, Y2: 206, H: 32, DURA: .7 };
const compara = {
  final: { t: 1e3 },
  inicio: o => ({ t: sinMovimiento.matches || o.fijo ? 1e3 : YA }),
  caja: () => [0, 0, 420, 250],
  arma: (capa, e0) => {
    const { Y, X, W, XB, L, Y1, Y2, H, DURA } = CO, R = e0.que === 'elastico', c = hazChoque({ a: 2, b: 2, u: 3, S: 24, rebota: R, junta: R ? 13 : 7, antes: 230, luego: 4.2 }), P = pista(capa, { W: 420, Y, X, w: W, a: 2, b: 2, rebota: R, K: 18, letra: false, kilosA: '', kilosB: '' }), dura = 9.6;
    // Los dos casos duran lo mismo: empiezan, chocan y vuelven a empezar juntos.
    const E0 = Ec(2, 3); for (const [y, s] of [[Y1, 'C'], [Y2, 'E_c']]) { rotulo(capa, 20, y + 23, s, 'fg-t--eje'); recta(capa, XB, y, L, H, 'ba-h'); } const b1 = barra(capa, 4, H, 20), b2 = barra(capa, 2, H, 20);
    return {
      pinta: ({ t }) => { const s = t > 900 ? c.suelta + 1.2 : Math.min(t, c.fin), e = c.en(s), o = t > 900 ? 1 : seVe(t, dura, DURA); P.pinta(c, e, o); b1(XB, Y1, [...veces(2, [e.a * L / 6, 'a']), ...veces(2, [e.b * L / 6, 'b'])], o); const E = Ec(2, e.a) + Ec(2, e.b); b2(XB, Y2, [[E * L / E0, 'e'], [(E0 - E) * L / E0, R ? 'h' : 'q', e.k === 1 && !R ? 'calor y sonido' : '']], o); },
      corre: ({ t }, seg) => ({ t: t > 900 ? 0 : (t + seg) % dura })
    };
  }
};

/* ---------- De frente: una positiva y una negativa ---------- */
const SI = { Y: 122, X: 300, X0: 120, U: 56, Y1: 196, Y2: 248, Y3: 318, H: 36, DURA: .8 };
const signos = {
  final: { t: 1e3 },
  inicio: o => ({ t: sinMovimiento.matches || o.fijo ? 1e3 : YA }),
  caja: () => [0, 0, 560, 372],
  arma: capa => {
    const { Y, X, X0, U, Y1, Y2, Y3, H, DURA } = SI, c = hazChoque({ a: 3, b: 1, u: 2, w: -4, junta: 9, antes: 250, luego: 5 }), P = pista(capa, { W: 560, Y, X, w: 92, a: 3, b: 1, K: 18, en: .1 }), x = q => X0 + q * U;
    for (const [q, y0, y1] of [[0, Y1 - 10, Y3 + H + 8], [6, Y1 - 4, Y2 + H + 4], [2, Y2 - 4, Y3 + H + 4]]) linea(capa, x(q), y0, x(q), y1, q ? 'fg-linea fg-linea--punteada' : 'fg-eje');
    const A = barra(capa, 3, H, 21), B = barra(capa, 1, H, 21), S = barra(capa, 4, H, 20); rotulo(capa, X0 - 14, Y1 + 25, '3 × 2', 'tz-t', izq); rotulo(capa, X0 - 14, Y2 + 25, '1 × (−4)', 'tz-t', izq); rotulo(capa, X0 - 14, Y3 + 25, 'la suma', 'tz-t', izq); const suma = rotulo(capa, x(2) + 14, Y3 + 25, '2 kg·m/s', 'fg-t--acento', der);
    A(X0, Y1, veces(3, [2 * U, 'a', '2'])); B(x(6), Y2, [[-4 * U, 'b', '−4']]);
    return {
      pinta: ({ t }) => { const s = Math.min(t, c.fin), e = c.en(s), o = t > 900 ? 1 : seVe(t, c.fin + DURA, DURA); P.pinta(c, e, o); const k = va(s, c.suelta + .1, c.suelta + .9) * o; S(X0, Y3, veces(4, [.5 * U, 'a']), k); claro(suma, k); },
      corre: ({ t }, seg) => ({ t: t > 900 ? 0 : (t + seg) % (c.fin + DURA) })
    };
  }
};

/* ---------- Tres caballos: tres veces 746 W ---------- */
const CB = { W: 206, Y: 4, ALTO: 118, XB: 226, AB: 96, CADA: 1.15 };
const caballos = con({ t: 0 }, { t: 9 }, {
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const { W, Y, ALTO, XB, AB, CADA } = CB, q = IL['potencia-caballo'], h = q.de[1] * W / q.de[0]; recta(capa, XB, Y, AB, 3 * ALTO, 'ba-h');
    const F = [0, 1, 2].map(i => { const y = Y + i * ALTO, g = grupo(capa); ilustra(g, 'potencia-caballo', 0, y + (ALTO - h) / 2, W); return { g, y, b: recta(capa, XB + 1, y + 1, AB - 2, 0, 'ba-a'), n: rotulo(capa, XB + AB / 2, y + ALTO / 2 + 8, '746 W', 'ba-en-a') }; });
    const c = cota(capa, { letra: 'fg-t', dx: 12 }), n = rotulo(capa, XB + AB / 2, Y + 3 * ALTO + 30, '2,238 W', 'fg-t--acento'); c(XB + AB + 14, Y, XB + AB + 14, Y + 3 * ALTO, '3 hp');
    return {
      pinta: ({ t }) => { F.forEach((f, i) => { const u = va(t, .4 + i * CADA, 1 + i * CADA), k = va(t, .8 + i * CADA, 1.4 + i * CADA); claro(f.g, u); ver(f.b, k > .01); pon(f.b, { height: r2(Math.max(0, (ALTO - 2) * k)) }); claro(f.n, entre(t, 1.3 + i * CADA, 1.5 + i * CADA)); }); const f = entre(t, 1.6 + 2 * CADA, 2 + 2 * CADA); claro(c.g, f); claro(n, f); },
      corre: ({ t }, seg) => t < 5 ? { t: t + seg } : null
    };
  }
});

/* ---------- El tinaco de la azotea ----------
   El edificio, de 12 m, y el tinaco, a la misma escala; las lupas acercan el tinaco y la bomba. 300 L suben el agua de un tinaco de
   1,100 L un poco más de la cuarta parte. */
const TI = { S: 20.4, X: 66, Y: 318, R: 67, A: [323, 74], B: [323, 254], SEG: 9, DURA: 11.5, LLENO: 592, DE: [66, 338, 591, 926] };
const tinaco = con({ t: 0 }, { t: 9.6 }, {
  caja: () => [0, 0, 400, 330],
  arma: capa => {
    const { S, X, Y, R, A, B, SEG, DURA, LLENO, DE } = TI, ed = IL['potencia-edificio'], k = 12 * S / (ed.piso[1] - ed.azotea[1]), ancho1 = ed.de[0] * k, techo = Y - 12 * S, xp = X + ancho1 + 5;
    linea(capa, 0, Y, 400, Y, 'fg-eje'); ilustra(capa, 'potencia-edificio', X, techo - ed.azotea[1] * k, ancho1); cota(capa, { lado: -1, dx: 10, letra: 'fg-t' })(X - 14, Y, X - 14, techo, '12 m');
    // El tinaco y la bomba, a la escala del edificio, y el tubo por la pared
    const wt = 1.1 * S, xt = X + ancho1 - 36, ht = wt * 1000 / 668, wb = .5 * S, kb = wb / 380; traza(capa, `M${r1(xp)} ${Y - 7}V${r1(techo - ht * .72)}H${r1(xt + wt - 2)}`, 'pc-tubo pc-tubo--fino'); const corre1 = traza(capa, `M${r1(xp)} ${Y - 7}V${r1(techo - ht * .72)}H${r1(xt + wt - 2)}`, 'pc-tubo__agua pc-tubo__agua--fina');
    crea('image', { href: './img/densidad-tinaco.webp', x: r1(xt), y: r1(techo - ht), width: r1(wt), height: r1(ht) }, capa); ilustra(capa, 'potencia-bomba-agua', xp - 85 * kb, Y - 233 * kb, wb);
    const lupa = ([cx, cy], [ox, oy], r) => { const a = Math.atan2(cy - oy, cx - ox); traza(capa, `M${r1(ox + r * Math.cos(a))} ${r1(oy + r * Math.sin(a))}L${r1(cx - R * Math.cos(a))} ${r1(cy - R * Math.sin(a))}`, 'pc-lupa__mango'); crea('circle', { cx: r1(ox), cy: r1(oy), r, class: 'pc-lupa__mira' }, capa); const id = unico('pc-lupa'), g = grupo(capa); crea('circle', { cx, cy, r: R }, crea('clipPath', { id }, crea('defs', {}, g))); crea('circle', { cx, cy, r: R, class: 'pc-lupa' }, g); const q = crea('g', { 'clip-path': `url(#${id})` }, g); crea('circle', { cx, cy, r: R, class: 'pc-lupa__orilla' }, g); return q; };
    const la = lupa(A, [xt + wt / 2, techo - ht / 2], 24), lb = lupa(B, [xp + 2, Y - 5], 11);
    // De cerca, el tinaco: el agua es la de su propia ilustración, que sube
    const w = 82, kt = w / 668, x0 = A[0] - w / 2 - 6, y0 = A[1] - 500 * kt, piso = y0 + 1000 * kt, P = (u, v) => `${r1(x0 + u * kt)} ${r1(y0 + v * kt)}`, xl = x0 + w + 13, ye = y0 + 262 * kt, tubo = `M${r1(xl)} ${A[1] + R}V${r1(ye + 7)}Q${r1(xl)} ${r1(ye)} ${r1(xl - 7)} ${r1(ye)}H${r1(x0 + 628 * kt)}`;
    recta(la, A[0] - R, piso - 1, 2 * R, R, 'pc-azotea'); traza(la, tubo, 'pc-tubo'); const corre2 = traza(la, tubo, 'pc-tubo__agua'), img = p => crea('image', { href: './img/densidad-tinaco.webp', x: r2(x0), y: r2(y0), width: w, height: r2(1000 * kt) }, p); img(la);
    const [a, b, c, d] = DE, id = unico('pc-hueco'), id2 = unico('pc-agua'), defs = crea('defs', {}, la); traza(crea('clipPath', { id }, defs), `M${P(a, 300)}V${r1(y0 + 872 * kt)}Q${P(a, 905)} ${P(120, 911)}Q${P(330, 940)} ${P(540, 911)}Q${P(c, 905)} ${P(c, 872)}V${r1(y0 + 300 * kt)}Z`, null); recta(crea('clipPath', { id: id2 }, defs), x0 + a * kt, y0 + 328 * kt, (c - a) * kt, (d - 328) * kt);
    const hueco = crea('g', { 'clip-path': `url(#${id})` }, la); recta(hueco, x0, y0 + 300 * kt, w, 700 * kt, 'pc-tinaco'); const chorro = traza(hueco, '', 'pc-chorro'), agua = grupo(hueco); img(crea('g', { 'clip-path': `url(#${id2})` }, agua));
    // De cerca, la bomba y el tubo que sube
    const wp = 116, kp = wp / 380, xb = B[0] - wp / 2, yb = B[1] + 38; recta(lb, B[0] - R, yb, 2 * R, R, 'pc-azotea'); const sube = `M${r1(xb + 85 * kp)} ${r1(yb - 228 * kp)}V${B[1] - R}`, entra = `M${B[0] - R} ${r1(yb - 97 * kp)}H${r1(xb + 5)}`; for (const s of [sube, entra]) traza(lb, s, 'pc-tubo'); const corre3 = [entra, sube].map(s => traza(lb, s, 'pc-tubo__agua')); ilustra(lb, 'potencia-bomba-agua', xb, yb - 233 * kp, wp);
    const reloj = rotulo(capa, X, techo - 16, '', 'fg-t--acento', der); rotulo(capa, A[0], A[1] + R + 25, '300 kg', 'fg-t');
    return {
      pinta: ({ t }) => {
        const s = clamp(t / SEG, 0, 1), o = seVe(t, DURA), nivel = mezcla(300, 300 - LLENO * 300 / 1100, s); lleva(agua, 0, nivel * kt); claro(agua, o); const y = y0 + (338 + nivel) * kt, cae = s < 1 && t > .05; ver(chorro, cae); if (cae) pon(chorro, { d: `M${r1(x0 + 600 * kt)} ${r1(ye)}Q${r1(x0 + 545 * kt)} ${r1(ye)} ${r1(x0 + 540 * kt)} ${r1(ye + 12)}V${r1(y)}` });
        for (const [q, v] of [[corre1, 14], [corre2, 26], ...corre3.map(q => [q, 26])]) pon(q, { 'stroke-dashoffset': r1(-t * v), opacity: s < 1 ? null : .35 }); const seg = Math.round(120 * s); escribe(reloj, `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')} min`);
      },
      corre: vuelve(DURA)
    };
  }
});

/* ---------- Dos vagones que se enganchan ----------
   Las masas, en toneladas; los dos vagones son iguales: el de 6,000 kg va cargado. */
const VA = { tele: { W: 880, w: 206, S: 24, X: 392, Y: 126, K: 24, antes: 330 }, cel: { W: 480, w: 150, S: 17, X: 232, Y: 112, K: 17, antes: 220 } };
const vagones = {
  final: { t: 1e3 },
  inicio: o => ({ t: sinMovimiento.matches || o.fijo ? 1e3 : YA }),
  caja: modo => { const M = VA[modo] || VA.tele; return [0, 0, M.W, M.Y + 44]; },
  arma: (capa, e0, modo) => {
    const { W, w, S, X, Y, K, antes } = VA[modo] || VA.tele, c = hazChoque({ a: 6, b: 2, u: 4, S, junta: 6, antes, luego: 4.6 }), k = w / 700, h = 233 * k, esc = escena(capa, W, 0, Y + 44), dura = c.fin + .9; recta(esc, -10, Y - 1, W + 20, 5, 'pc-via'); let d = ''; for (let x = 6; x < W; x += 26) d += `M${x} ${Y + 8}h14`; traza(esc, d, 'pc-durmiente');
    const V = [0, 1].map(() => { const g = grupo(esc); ilustra(g, 'potencia-vagon', 0, -h, w); return g; }), M = ['6,000 kg', '2,000 kg'].map(s => rotulo(capa, 0, 0, s, 'fg-t')); cortinas(esc, W, 0, Y + 12, 30); const fa = veloz(capa, K), fj = veloz(capa, K);
    return {
      pinta: ({ t }) => {
        const s = t > 900 ? c.suelta + 1.6 : Math.min(t, c.fin), e = c.en(s), o = t > 900 ? 1 : seVe(t, dura, .7), xa = X + e.xa - w, xb = X + e.xb; [[V[0], xa], [V[1], xb]].forEach(([g, x], i) => { lleva(g, x, Y); claro(g, o); pon(M[i], { x: r1(x + w / 2), y: Y + 34 }); claro(M[i], o * lejosDeLaOrilla(x + w / 2, x + w / 2, W, 52, 86)); });
        const y = Y - h - 14, junto = e.k === 1, x = xa + w / 2; fa(x - 2 * K, y, e.a, e.k === 0 ? '4 m/s' : '', junto ? 0 : o * entre(x, 60, 120)); fj((xa + xb + w) / 2 - 1.5 * K, y, e.b, junto ? 'v = ?' : '', junto ? o : 0);
      },
      corre: ({ t }, seg) => ({ t: t > 900 ? 0 : (t + seg) % dura })
    };
  }
};

/* ---------- Se comprueba al cargar ---------- */
(() => {
  const falla = s => { throw new Error('potencia: ' + s); }, casi = (a, b, d = 1e-9) => Math.abs(a - b) <= d;
  for (const v of RAPIDEZ) { const P = pedazos(v, 99), J = P.reduce((s, [w]) => s + w, 0); if (!casi(J, MO.L, 1e-6)) falla(`motores: la barra mide ${J}`); if (!casi(MO.F * v * tarda(v), MO.T, 1e-6)) falla('motores: P por t no es T'); }
  // En cada choque, la suma es la misma en cada instante; la energía sólo baja si quedan pegados, y los carritos no se atraviesan
  for (const o of [{ a: 2, b: 1, u: 3 }, { a: 2, b: 2, u: 3, rebota: true, junta: 13 }, { a: 2, b: 1, u: 6 }, { a: 2, b: 3, u: 6 }, { a: 4, b: 1, u: 5 }, { a: 3, b: 1, u: 2, w: -4 }, { a: 6, b: 2, u: 4, S: 24, junta: 6 }, { a: 2, b: 1, u: 3, rebota: true, S: 27, junta: 27 }]) {
    const c = choque(o), E0 = Ec(o.a, o.u) + Ec(o.b, o.w || 0); let menor = 1e9;
    for (let i = 0; i <= 400; i++) { const e = c.instante(mezcla(-.5, c.tau + 1, i / 400)); if (!casi(o.a * e.a + o.b * e.b, c.C, 1e-9)) falla('la suma cambió'); if (Ec(o.a, e.a) + Ec(o.b, e.b) > E0 + 1e-9) falla('la energía subió'); menor = Math.min(menor, e.xb - e.xa); }
    if (!casi(menor, -c.junta, .3)) falla(`la defensa se aplasta ${menor.toFixed(2)} y no ${c.junta}`); const f = c.instante(c.tau + 1), E = Ec(o.a, f.a) + Ec(o.b, f.b); if (o.rebota ? !casi(E, E0) : !casi(f.a, f.b)) falla('el final del choque');
  }
  if (!casi(60 * 2, -40 * -3) || !casi(.01 * 400, 20 * .2) || 3 * 746 !== 2238 || 300 * 10 * 12 / 120 !== 300 || 1500 * 20 !== 30000) falla('una cuenta');
  for (const T of [1, 2, 3]) { const [L, n] = IM.PASOS[T]; if (L * n < IM.A * T * T / 2) falla('impulso: los pasos no alcanzan'); if (IM.F / IM.M !== IM.A) falla('impulso: la aceleración'); }
  for (const c of Object.values(CASO)) if (!casi(c.F * c.dura, 150)) falla('las flechas del choque no van con su tiempo');
})();

const PIEZAS = { gruas, motores, watt, carretera, tarima, kilos, cantidad, iguales, impulso, bolsa, area, contacto, patinadores, choca, compara, signos, caballos, tinaco, vagones };
arranca(PIEZAS);
// Impresa, la lección lleva el dibujo ya terminado.
addEventListener('beforeprint', () => piezas.forEach(p => { const P = PIEZAS[p.svg.dataset.pieza]; if (P.final) p.va(P.final); }));
