/* piezas-leyes-newton.js — lo que se mueve en los ejemplos de «Las leyes de Newton» (Física, semana 11). El motor es assets/js/piezas.js;
   los trazos, ./trazos.js; el tiempo que se repite, ./escena.js; la camioneta, ./coche.js.
     acelera   una camioneta que pasa de 5 a 20 m/s en 5 s: con la misma fuerza, su velocidad crece lo mismo cada segundo.
   Nada va a ojo: v = 5 + 3t; el piso pasa 5t + 1.5t² metros a la escala de la camioneta (4.6 m) y las llantas ruedan sin patinar. La
   fuerza neta sólo está mientras acelera. Va en cámara lenta: cada segundo dura 2.5. */
import { arranca, clamp, escribe, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';
import { flecha, grupo, linea, r1 } from './trazos.js?v=20261224-celular';
import { claro, con, cortinas, der, entre, escena, izq } from './escena.js?v=20261228';
import { LARGO, cocheLado } from './coche.js?v=20261226-crv';

const AC = { W: 400, S: 66, X: 160, PISO: 258, V0: 5, A: 3, T: 5, ANTES: .4, LUEGO: .8, LENTO: .4, U: 17, X0: 14, Y: 62, RAYA: 1.5 };
const avanza = t => { const { V0, A, T } = AC, a = clamp(t, 0, T); return V0 * t + A * a * a / 2 + A * T * Math.max(0, t - T); };
const acelera = con({ t: -AC.ANTES, d: false }, { t: AC.T }, {
  caja: () => [0, 16, AC.W, 286],
  arma: capa => {
    const { W, S, X, PISO, V0, A, T, ANTES, LUEGO, LENTO, U, X0, Y, RAYA } = AC, G = escena(capa, W, 90, 280), D = Array.from({ length: 6 }, () => linea(G, 0, PISO + 17, 40, PISO + 17, 'newton-raya')); cortinas(G, W, 90, 280, 30); linea(capa, 0, PISO, W, PISO, 'fg-eje');
    const c = cocheLado(capa, S), frente = X + LARGO * S / 2, yf = PISO - 44; pon(c.cuerpo.firstChild, { href: new URL('./img/crv-lado-b.webp', import.meta.url).href });
    // Cada segundo, una marca donde va la punta de la flecha: quedan a la misma distancia.
    const punta = t => X0 + (V0 + A * t) * U, M = Array.from({ length: T + 1 }, (_, s) => { const g = grupo(capa, punta(s), 0); linea(g, 0, Y + 13, 0, Y + 22, 'fg-eje'); rotulo(g, 0, Y + 42, s % T ? String(s) : `${s} s`, 'fg-t--num'); return g; });
    const f = flecha(capa, 'tz-flecha tz-flecha--neutra', 16), n = rotulo(capa, X0, Y - 26, '', '', der), F = grupo(capa), fuerza = flecha(F, 'tz-flecha', 17); fuerza(frente + 7, yf, W - 6, yf); rotulo(F, (frente + W) / 2, yf - 16, 'F', 'fg-t--acento newton-antes'); rotulo(F, W - 6, yf - 48, 'F = 4,500 N', 'fg-t--acento newton-resp', izq); rotulo(capa, W - 6, PISO + 40, 'cámara lenta', 'fg-t--eje', izq);
    return {
      pinta: ({ t }) => {
        const a = clamp(t, 0, T), x = avanza(t), v = V0 + A * a, o = Math.min(entre(t, -ANTES, -ANTES + .15), 1 - entre(t, T + LUEGO - .15, T + LUEGO)); c.pon(X, PISO, x); claro(c.g, o);
        D.forEach((l, k) => { const p = 6 * RAYA, u = (((k * RAYA - x) % p + p) % p - RAYA) * S; pon(l, { x1: r1(u), x2: r1(u + .6 * S) }); });
        f(X0, Y, punta(a), Y); escribe(n, `v = ${Math.round(v * 3.6)} km/h`); pon(n, { x: r1(Math.max(X0, punta(a) - 128)) }); M.forEach((g, s) => claro(g, entre(t, s - .04, s + .1))); claro(F, Math.min(entre(t, 0, .12), 1 - entre(t, T, T + .12)));
      },
      corre: ({ t, d }, seg) => d ? null : { t: t + seg * LENTO >= T + LUEGO ? -ANTES : Math.round((t + seg * LENTO) * 1e4) / 1e4 },
      asas: [{ nombre: 'El tiempo', en: ({ t }) => [punta(clamp(t, 0, T)) + 12, Y], r: 10, dicho: ({ t }) => `a los ${r1(clamp(t, 0, T))} segundos va a ${Math.round((V0 + A * clamp(t, 0, T)) * 3.6)} kilómetros por hora`, toma: () => ({ d: true }), suelta: () => ({ d: false }), mueve: (e, x) => ({ t: clamp(((x - 12 - X0) / U - V0) / A, 0, T), d: true }), pasa: (e, k) => ({ t: clamp(Math.round(clamp(e.t, 0, T)) + k, 0, T), d: true }) }]
    };
  }
});

arranca({ acelera });
