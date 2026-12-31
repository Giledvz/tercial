/* piezas-mundo.js — el mapamundi de «Placas, volcanes, sismos y relieve» (Geografía). El motor es assets/js/piezas.js.
     mundo   cada punto es un sismo de verdad. Año con año van dibujando las orillas de las placas; luego se trazan los límites, y el
             mapa se recorre hasta dejar al Pacífico en medio, rodeado por el Cinturón de Fuego. Al final cada placa se pinta de su
             color, una por una y con su nombre.
   Los datos salen de placas-mundo.js, que escribe scratch/imagenes-geografia/placas/leccion/mundo.py. El mundo se repite de lado, así
   que el mapa puede recorrerse: lo que sale por una orilla entra por la otra. */
import { arranca, clamp, crea, pon } from '../../assets/js/piezas.js?v=20261224-celular';
import { linea, r1, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { alImprimir, blando, claro, entre, unico, va } from '../quimica/utiles-piezas.js?v=20261229-disuelve';
import { dibujo, letra, linea2, rango, recorte, texto, ya } from './utiles-placas.js?v=20261230-placas';
import { MUNDO } from './placas-mundo.js?v=20261230-placas';

const W = MUNDO.ancho, H = MUNDO.alto, miles = n => n.toLocaleString('es-MX');
// Los sismos vienen en base 64: dos letras de x y dos de y
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', num = (s, i) => 64 * LETRAS.indexOf(s[i]) + LETRAS.indexOf(s[i + 1]);
const puntos = s => rango(s.length / 4, i => `M${r1(num(s, 4 * i) * W / 4096)} ${r1(num(s, 4 * i + 2) * H / 4096)}h0`).join('');
const SUMA = MUNDO.cuantos.reduce((L, n) => [...L, (L.at(-1) || 0) + n], []);
// Con el Pacífico en medio, el mapa se corta a los 23° O: ningún continente queda partido, ni la placa de Scotia
const PACIFICO = 203 * W / 360, PASO = .34;
// Los colores de las placas: dos vecinas nunca llevan el mismo, y se distinguen también con daltonismo. Van en el orden en que se pintan
const TONO = { PA: 'azul', NA: 'verde', JF: 'amarillo', RI: 'rosa', CO: 'amarillo', CA: 'rosa', NZ: 'lila', SA: 'amarillo', SC: 'azul', AN: 'gris', AU: 'turquesa', PS: 'lila', EU: 'rosa', IN: 'azul', AR: 'verde', AF: 'lila' }, ORDEN = Object.keys(TONO), CADA = .42;
// Los nombres: dónde va el centro de cada uno con América a la izquierda. A las muy chicas el suyo les va al lado, con una guía.
// «placas» son los del final, uno por color: clave, nombre, x, y, si va en letra chica y hasta dónde llega su guía
const MU = {
  tele: { caja: [0, 0, W, H], cuenta: [14, 109], fuego: [572, 106, 34], mex: [794, 129], nombres: [['Norteamericana', 234, 64], ['Sudamericana', 338, 219], ['Africana', 522, 176], ['Euroasiática', 676, 48], ['India', 690, 164], ['Australiana', 836, 268], ['Antártica', 690, 344], ['Pacífico', 92, 242], ['Nazca', 246, 254], ['Cocos', 156, 179], ['Caribe', 284, 159]],
    placas: [['PA', 'Pacífico', 92, 242], ['NA', 'Norteamericana', 234, 64], ['JF', 'Juan de Fuca', 66, 76, 1, 135], ['RI', 'Rivera', 142, 146, 1, 192], ['CO', 'Cocos', 156, 179, 0, 226], ['CA', 'Caribe', 284, 159], ['NZ', 'Nazca', 246, 254], ['SA', 'Sudamericana', 338, 219], ['SC', 'Scotia', 356, 350, 1], ['AN', 'Antártica', 690, 344], ['AU', 'Australiana', 836, 268], ['PS', 'Filipina', 836, 146, 1], ['EU', 'Euroasiática', 676, 48], ['IN', 'India', 690, 164], ['AR', 'Arábiga', 607, 132, 1], ['AF', 'Africana', 522, 176]] },
  cel: { caja: [311, 0, 649, H], cuenta: [500, 109], fuego: [572, 103, 36], mex: [794, 129], nombres: [['Norteamericana', 236, 64], ['Sudamericana', 324, 219], ['Euroasiática', 812, 54], ['Australiana', 836, 268], ['Pacífico', 92, 242], ['Nazca', 240, 257], ['Cocos', 148, 181], ['Caribe', 288, 161]],
    placas: [['PA', 'Pacífico', 92, 242], ['NA', 'Norteamericana', 236, 64], ['JF', 'Juan de Fuca', 56, 78, 1, 135], ['RI', 'Rivera', 134, 147, 1, 192], ['CO', 'Cocos', 148, 181, 0, 226], ['CA', 'Caribe', 288, 161], ['NZ', 'Nazca', 240, 257], ['SA', 'Sudamericana', 324, 219], ['SC', 'Scotia', 356, 352, 1], ['AN', 'Antártica', 800, 356, 1], ['AU', 'Australiana', 836, 268], ['PS', 'Filipina', 836, 146, 1], ['EU', 'Euroasiática', 812, 54], ['IN', 'India', 690, 164], ['AR', 'Arábiga', 607, 132, 1], ['AF', 'Africana', 522, 176]] }
};
const mundo = dibujo(MU, 4, [9.6, 10.8, 14.5, 25], (capa, o, modo) => {
  const [X, , ancho] = o.caja, cel = modo === 'cel', r = crea('g', recorte(capa, `M${X} 0h${ancho}v${H}h${-ancho}Z`).a, capa); recta(r, X, 0, ancho, H, 'pl-agua');
  const g = crea('g', {}, r), dos = hace => { const id = unico('mundo'), a = crea('g', { id }, g); hace(a); crea('use', { href: `#${id}`, x: -W }, g); return a; }, chica = a => crea('g', { transform: 'scale(.1)' }, a);
  dos(a => { const m = chica(a); traza(m, MUNDO.tierra, 'pl-costa pl-costa--mundo'); traza(m, MUNDO.tierra, 'pl-tierra'); });
  const banda = crea('g', { class: 'pl-fuego' }, g), fuego = MUNDO.fuego.map(L => traza(banda, linea2(L), '', { pathLength: 1 })), mex = traza(chica(g), MUNDO.mexico, 'pl-sacude'), anos = [];
  const sismos = dos(a => MUNDO.sismos.forEach(L => { const n = crea('g', {}, a); L.forEach((s, c) => s && traza(n, puntos(s), `pl-sismo pl-sismo--${c}`)); anos.push(n); }));
  const P = {}, placas = dos(a => { const m = chica(a); ORDEN.forEach(k => { P[k] = traza(m, MUNDO.placas[k], `pl-placa pl-tono--${TONO[k]}`); }); }), velo = dos(a => { const m = chica(a); traza(m, MUNDO.tierra, 'pl-costa pl-costa--mundo'); traza(m, MUNDO.tierra, 'pl-velo'); });
  const lim = ['limites', 'chicos'].map(k => ['pl-limite pl-limite--fondo pl-limite--mundo', 'pl-limite pl-limite--mundo'].map(c => dos(a => traza(chica(a), MUNDO[k], c))));
  const l = crea('g', {}, r), tam = cel ? ' pl-nombre--cel' : '', nombre = (s, x, y, clase, mitad, guia) => { const n = crea('g', {}, l); letra(n, 0, y, s, `pl-nombre${clase}`); if (guia) linea(n, r1(mitad + 4), y - (/chica/.test(clase) ? 6 : 8), guia - x, y - (/chica/.test(clase) ? 6 : 8), 'pl-guia'); return [n, x, mitad]; };
  const N = o.nombres.map(([s, x, y]) => nombre(s, x, y, tam + (/Norte|Sud|Afr|Euro|Austral|India/.test(s) ? ' pl-en-tierra' : ''), s.length * (cel ? 6.9 : 5.9), s === 'Cocos' && 226));
  const F = o.placas.map(([k, s, x, y, ch, guia]) => nombre(s, x, y, `${ch ? ` pl-nombre--chica${tam}` : tam} pl-tono--${guia ? TONO.PA : TONO[k]}${/NA|SA|AF|EU|AU|AR/.test(k) ? ' pl-en-placa' : ''}`, s.length * (cel ? 6.9 : 5.9) * (ch ? .77 : 1), guia));
  const [cx, cy] = o.cuenta, cual = letra(l, cx, cy, '', 'pl-cifra', 'start'), van = letra(l, cx, cy + 27, '', `pl-chico${tam}`, 'start'), [fx, fy, fh] = o.fuego, anillo = crea('g', {}, l), mx = letra(l, ...o.mex, 'México', `pl-nombre${tam}`, 'start');
  letra(anillo, fx, fy, 'Cinturón', 'pl-nombre pl-nombre--fuego'); letra(anillo, fx, fy + fh, 'de Fuego', 'pl-nombre pl-nombre--fuego');
  let antes = -2;
  return (t, h) => {
    const a = ya(t, h[0]), b = ya(t, h[1]), c = ya(t, h[2]), d = ya(t, h[3]), n = a >= 0 ? anos.length - 1 : Math.min(anos.length - 1, Math.floor((t - .8) / PASO)), queda = 1 - va(d, 0, .8);
    // En el celular sólo cabe el Pacífico: al final el mapa se recorre para enseñar las demás y regresa
    const s = cel ? PACIFICO + 311 * (blando(entre(d, 6, 10)) - blando(entre(d, 12.5, 16.5))) : PACIFICO * blando(entre(c, 0, 4.2));
    if (n !== antes) { anos.forEach((q, i) => ver(q, i <= n)); texto(cual, n < 0 ? '' : String(MUNDO.desde + n)); texto(van, n < 0 ? '' : `${miles(SUMA[n])} sismos`); antes = n; }
    claro(cual, 1 - va(a, 0, .5)); claro(van, 1 - va(a, 0, .5)); claro(sismos, (1 - .42 * va(a, .2, 1.4)) * queda); lim.forEach((L, i) => L.forEach(q => claro(q, va(a, .2, 1.4) * (i ? queda : 1)))); pon(g, { transform: `translate(${r1(s)} 0)` });
    // Un nombre que llega a la orilla se borra antes de cortarse y vuelve a salir del otro lado
    const enSuLugar = ([q, x, w], cuanto) => { const v = (x + s) % W; pon(q, { transform: `translate(${r1(v)} 0)` }); claro(q, cuanto * clamp(Math.min(v - w - X, X + ancho - v - w) / 4, 0, 1)); };
    N.forEach((q, i) => enSuLugar(q, va(b, .12 * i, .5 + .12 * i) * queda)); claro(velo, va(d, 0, .6)); ver(placas, d > 0);
    F.forEach((q, i) => { const v = va(d, .8 + CADA * i, 1.5 + CADA * i); claro(P[ORDEN[i]], v); enSuLugar(q, v); });
    const f = cel ? c : c - 3.9; claro(mex, va(f, 0, .8) * queda); claro(mx, va(f, 0, .8) * queda); claro(anillo, va(f, 1.2, 2.2) * queda); ver(banda, f > .3 && queda > 0); claro(banda, queda); fuego.forEach((q, i) => pon(q, { 'stroke-dashoffset': (1 - blando(entre(f, i ? 1.7 : .3, i ? 3 : 3.3))).toFixed(4) }));
  };
}, { dice: ({ h }) => ({ mundo: h[3] !== null ? 'Son siete placas grandes y muchas chicas.' : h[2] !== null ? 'Dos de cada tres rodean al Pacífico: es el <strong>Cinturón de Fuego</strong>.' : h[0] !== null ? '9 de cada 10 caen junto a un <strong>límite</strong>: la orilla entre dos placas.' : 'Cada punto es un sismo de magnitud 5.5 o más.' }), todos: () => [[], [0], [0, 0, 0], [0, 0, 0, 0]].map(h => ({ h: [0, 1, 2, 3].map(i => h[i] ?? null) })) });

const PIEZAS = { mundo };
arranca(PIEZAS);
alImprimir(PIEZAS);
