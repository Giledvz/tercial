/* piezas-separacion.js — los dibujos de «Separación de mezclas» (Química, tema 1). El motor es assets/js/piezas.js.

   Una sola idea manda: una diferencia los separa. Cada dibujo empieza con lo revuelto y acaba con cada cosa por su lado; las
   cosas son las mismas al principio y al final. Cuando se separan, sale en terracota la diferencia que lo hizo.
     aparatos  los cinco en la misma mesa, uno tras otro; al tocar uno, se repite;
     pasos     agua, arena y sal: filtrar y luego evaporar o destilar. La lente dice qué hay en cada lugar;
     revuelto  un vaso con lo revuelto, quieto;
     mapa      los diez métodos, juntos por la diferencia que aprovechan;
     iman      el dedo lleva el imán: el hierro responde; el cobre, no.
   Cada aparato se dibuja en los puntos de su imagen original. Nada va a ojo: los granos y las gotas caen con g, en cámara lenta;
   el aceite sube con el cuadrado de su tamaño (Stokes) y su capa crece con lo que ya llegó; el frente del papel avanza con √t
   (Lucas–Washburn) y cada color, en su proporción; el líquido que sale de un recipiente es el que llega al otro. */
import { arranca, avisa, clamp, crea, piezas, pon, rotulo } from '../../assets/js/piezas.js?v=20261224-celular';
import { circulo, grupo, lleva, mezcla, r1, r2, recta, traza, ver } from '../../fisica/trazos.js?v=20261224-celular';
import { frasco } from './frasco.js?v=20261223';

const TAU = 2 * Math.PI, entre = (t, a, b) => clamp((t - a) / (b - a), 0, 1), blando = u => u * u * (3 - 2 * u), va = (t, a, b) => blando(entre(t, a, b));
const claro = (n, o) => { ver(n, o > .004); pon(n, { opacity: o >= .996 ? null : r2(o) }); };
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
// Cada dibujo empieza desde el principio. Quieto (sin movimiento, impreso o en una copia fija), es el final.
const con = (principio, final, P) => ({ ...P, final, inicio: o => ({ ...principio, ...(o.fijo || sinMovimiento.matches ? final : {}) }) });
let van = 0;
const unico = s => `se-${s}-${++van}`;
function azar(semilla) {   // siempre los mismos números, para que el dibujo salga igual cada vez
  let s = semilla >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// Una imagen en el lugar que tenía en su dibujo original: [x, y, x final, y final].
const imagen = (p, n, [x0, y0, x1, y1], a = {}) => crea('image', { href: `./img/separa-${n}.webp`, x: x0, y: y0, width: x1 - x0, height: y1 - y0, preserveAspectRatio: 'none', ...a }, p);
// El valor de una lista [[x, y], …] en x, en línea recta entre sus puntos.
function sigue(L, x, k = 1) { let i = 1; while (i < L.length - 1 && L[i][0] < x) i++; const a = L[i - 1], b = L[i]; return mezcla(a[k], b[k], clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); }
const bolitas = (L) => L.map(([x, y, r]) => `M${r1(x - r)} ${r1(y)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0`).join('');
const puntos = (L) => L.map(([x, y]) => `M${r1(x)} ${r1(y)}h.01`).join('') || 'M0 0';

/* ---------- Los recipientes ---------- */
// Un recipiente, por sus orillas de adentro: [y, izquierda, derecha]. Es redondo: lo que cabe va con el cuadrado de su ancho.
function recipiente(B) {
  const Y0 = B[0][0], Y1 = B[B.length - 1][0], en = y => { y = clamp(y, Y0, Y1); return [sigue(B, y, 1), sigue(B, y, 2)]; }, hw = y => { const [l, r] = en(y); return (r - l) / 2; };
  return {
    Y0, Y1, en, hw,
    cabe(y) { let v = 0; for (let q = Y1 - .5; q > y; q--) v += hw(q) ** 2; return v; },
    nivel(v) { let y = Y1, s = 0; while (s < v && y > Y0) { const d = hw(y - .5) ** 2; if (s + d > v) return y - (v - s) / d; s += d; y--; } return y; },
    forma(y, hasta = Y1) {
      const F = B.filter(b => b[0] > y && b[0] < hasta), [l, r] = en(y), [m, n] = en(hasta);
      return `M${r1(l)} ${r1(y)}${F.map(b => `L${b[1]} ${b[0]}`).join('')}L${r1(m)} ${r1(hasta)}L${r1(n)} ${r1(hasta)}${F.reverse().map(b => `L${b[2]} ${b[0]}`).join('')}L${r1(r)} ${r1(y)}Z`;
    }
  };
}
// El líquido de un recipiente: su cuerpo y su superficie, vista un poco desde arriba.
function liquido(p, R, c = 'se-agua', chata = .07) {
  const cuerpo = traza(p, 'M0 0', c), cara = crea('ellipse', { class: `${c} se-cara` }, p);
  return (y, hasta) => { const si = y < (hasta || R.Y1) - 1.5; ver(cuerpo, si); ver(cara, si); if (!si) return; const [l, r] = R.en(y), w = (r - l) / 2; pon(cuerpo, { d: R.forma(y, hasta) }); pon(cara, { cx: r1((l + r) / 2), cy: r1(y), rx: r1(w), ry: r1(w * chata) }); };
}
const G = 1900;   // la caída, en puntos por segundo cuadrado: g, a un cuarto de su velocidad
// La gota: se hincha en la punta, cae y hace una onda donde llega. Una cada P segundos.
function goteo(p, x, y0, P, r = 11) {
  const gota = traza(p, `M0 ${-1.9 * r}C${.35 * r} ${-.9 * r} ${r} ${-.45 * r} ${r} ${.25 * r}A${r} ${r} 0 0 1 ${-r} ${.25 * r}C${-r} ${-.45 * r} ${-.35 * r} ${-.9 * r} 0 ${-1.9 * r}Z`, 'se-gota'), onda = crea('ellipse', { class: 'se-onda', cx: x }, p);
  return (t, y, si = true) => {
    const cae = Math.sqrt(2 * Math.max(4, y - y0 - 1.9 * r) / G), u = ((t % P) + P) % P, w = u + P - cae, k = Math.max(0, Math.min(1, (w % P) / .5));
    ver(gota, si && u < cae + .16); if (si) { const s = u < .16 ? .35 + .65 * u / .16 : 1, q = Math.max(0, u - .16); pon(gota, { transform: `translate(${x} ${r1(Math.min(y - r, y0 + 1.9 * r * s + G * q * q / 2))}) scale(${r2(s)})` }); }
    ver(onda, si && t > cae + .16 && k < 1); pon(onda, { cy: r1(y), rx: r1(12 + 62 * k), ry: r1((12 + 62 * k) * .13), 'stroke-opacity': r2(.8 * (1 - k)) });
  };
}
function flama(p, x, y, k) {   // y: la boca del mechero
  const g = crea('g', {}, p); imagen(g, 'flama', [-26, -62, 26, 0]);
  return (t, prende) => { claro(g, prende); pon(g, { transform: `translate(${x} ${y}) scale(${r2(k * (1 + .03 * Math.sin(23 * t)))} ${r2(k * prende * (1 + .06 * Math.sin(17 * t) + .04 * Math.sin(31 * t + 1)))})` }); };
}

/* ---------- Tamaño: el tamiz ---------- */
// La malla deja pasar la arena; la grava no cabe. El montón crece con lo que ya cayó.
const MONTON = [[54, 842], [86, 821], [138, 806], [190, 786], [242, 766], [294, 741], [346, 732], [398, 724], [450, 701], [476, 696], [502, 697], [554, 714], [606, 729], [658, 743], [710, 764], [762, 773], [814, 789], [866, 803], [918, 821], [966, 842]];
function tamiz(p) {
  const BAJA = 200, PISO = 842 + BAJA, T0 = .5, TD = 3.4, z = azar(12), id = unico('arena'), monton = crea('g', {}, p), cae = [traza(p, 'M0 0', 'se-grano se-grano--a'), traza(p, 'M0 0', 'se-grano se-grano--b')], g = crea('g', {}, p);
  imagen(monton, 'arena', [54, 694 + BAJA, 968, 846 + BAJA]); imagen(g, 'tamiz', [48, 273, 975, 549]);
  const tapa = traza(crea('clipPath', { id }, g), 'M0 0'), capa = crea('g', { 'clip-path': `url(#${id})` }, g); imagen(capa, 'arena', [-162, 242, 1300, 485]);
  const alto = x => 842 - sigue(MONTON, x), N = 340, L = [];
  while (L.length < N) { const x = 120 + 780 * z(); if (z() * 146 < alto(x)) L.push([x, T0 + TD * (L.length + z()) / N, alto(x)]); }
  return t => {
    const s = entre(t, T0 + .55, T0 + TD + .55), q = 1 - entre(t, T0, T0 + TD), F = [[], []], mece = 11 * va(t, .1, T0) * (1 - va(t, T0 + TD - .2, T0 + TD + .5));
    pon(g, { transform: `translate(${r1(mece * Math.sin(TAU * 1.5 * t))} 0)` });
    ver(monton, s > .01); pon(monton, { transform: `translate(0 ${r1(PISO * (1 - s))}) scale(1 ${r2(s) || .01})` });
    ver(capa, q > .01); const a = 92 * q ** .7; pon(tapa, { d: `M108 467${Array.from({ length: 33 }, (_, i) => { const x = 108 + i * 25; return `L${x} ${r1(466 - a * (.74 + .2 * Math.sin(i * .9 + 1) + .1 * Math.sin(i * 2.3)))}`; }).join('')}L908 467Z` });
    L.forEach(([x, t0, h], i) => { const u = t - t0; if (u <= 0) return; const y = 496 + G * u * u / 2; if (y < PISO - h * s) F[i % 2].push([x, y]); });
    cae.forEach((n, k) => pon(n, { d: puntos(F[k]) }));
  };
}

/* ---------- Densidad: el embudo de separación ---------- */
const EMBUDO = [[416, 321, 693], [440, 325, 690], [464, 330, 684], [488, 339, 675], [512, 350, 664], [536, 364, 650], [560, 380, 634], [584, 397, 617], [608, 417, 597], [632, 439, 576], [656, 462, 552], [680, 483, 530], [704, 497, 517], [716, 499, 515]];
const ALTO = 440, FASE = 528;   // la superficie, y donde se juntan el aceite y el agua al final
function embudo(p) {
  const R = recipiente(EMBUDO), agua = liquido(p, R, 'se-agua'), gotas = traza(p, 'M0 0', 'se-aceite se-aceite--gota'), aceite = liquido(p, R, 'se-aceite'), raya = traza(p, 'M0 0', 'se-fase'); imagen(p, 'embudo', [300, 29, 715, 988]);
  const area = y => { let a = 0; for (let q = ALTO; q < y; q += 2) a += 4 * R.hw(q); return a; }, total = area(FASE), z = azar(31), D = []; let suma = 0;
  while (suma < total) {   // el aceite de la capa, hecho gotas y repartido por todo el líquido
    const r = Math.min(12 + 12 * z(), Math.sqrt((total - suma) / Math.PI) + .5); let q = null;
    for (let i = 0; i < 260; i++) { const y = ALTO + r + 6 + z() * 226, w = R.hw(y) - r - 9; if (w < 2) continue; const x = 507 + (2 * z() - 1) * w; q = [x, y, r, .26 * r * r, 99]; if (i > 240 || D.every(d => Math.hypot(d[0] - x, d[1] - y) > (d[2] + r) * (i < 140 ? .98 : .8))) break; }
    D.push(q); suma += Math.PI * r * r;
  }
  // La capa crece con el área de cada gota que llega a ella: se calcula una vez, paso a paso.
  const Y = [ALTO]; for (let k = 1, y = ALTO, junto = 0; k < 400; k++) { const t = k / 30; for (const d of D) if (d[4] > 90 && d[1] - d[3] * t - d[2] * .6 < y) { d[4] = t; junto += Math.PI * d[2] * d[2]; } let q = y; while (area(q) < junto && q < FASE) q += .5; y += (q - y) * .2; Y.push(y); }
  return t => {
    const u = Math.max(0, t - .5), k = Math.min(Y.length - 2, u * 30), y = mezcla(Y[k | 0], Y[(k | 0) + 1], k % 1); agua(ALTO); aceite(ALTO, y); ver(raya, y > ALTO + 3);
    const [l, r] = R.en(y); pon(raya, { d: `M${r1(l)} ${r1(y)}H${r1(r)}` }); pon(gotas, { d: bolitas(D.filter(d => u < d[4]).map(d => [d[0] + 2.5 * Math.sin(2 * u + d[2]), d[1] - d[3] * u, d[2]])) || 'M0 0' });
  };
}

/* ---------- Solubilidad: la tinta en el papel ---------- */
const TINTA = [['azul', .83], ['morado', .62], ['rojo', .4], ['amarillo', .18]];   // qué parte del camino del agua recorre cada color
function papel(p) {
  const g = crea('g', { class: 'se-papel' }, p), T = 6.5; imagen(g, 'papel', [96, 43, 939, 965]); const moja = recta(g, 392, 0, 244, 0, 'se-moja');
  const M = TINTA.map(([n, rf]) => { const id = unico(n), q = crea('radialGradient', { id }, g); for (const [o, a] of [[0, .96], [.5, .8], [.78, .3], [1, 0]]) crea('stop', { offset: o, class: `se-tinta se-tinta--${n}`, 'stop-opacity': a }, q); return [crea('ellipse', { cx: 514, class: 'se-mancha', fill: `url(#${id})` }, g), rf]; });
  return t => {
    const y = 912 - 792 * Math.sqrt(entre(t, .4, .4 + T)), D = Math.max(0, 850 - y); pon(moja, { y: r1(y), height: r1(944 - y) });
    for (const [n, rf] of M) { const d = rf * D, w = Math.sqrt(D / 730); pon(n, { cy: r1(850 - d), rx: r1(74 + 40 * w), ry: r1(24 + 36 * w) }); }
  };
}

/* ---------- Magnetismo: el imán ---------- */
const TIERRA = [[223, 977], [255, 951], [303, 915], [351, 901], [399, 860], [447, 832], [495, 808], [519, 807], [567, 827], [615, 856], [663, 882], [711, 911], [759, 938], [806, 977]];
function iman(p) {
  const z = azar(5), g = crea('g', {}, p), pelo = crea('g', {}, g), D = 172; imagen(p, 'tierra', [223, 804, 806, 980]); const polvo = traza(p, 'M0 0', 'se-lima');
  imagen(pelo, 'limaduras', [386, 569, 649, 773]); imagen(g, 'iman', [415, 33, 620, 572]);
  const L = Array.from({ length: 76 }, () => { const x = 517 + 330 * (z() - .5) * (.6 + .4 * z()), y = sigue(TIERRA, x) + 6 + 34 * z(); return { x, y, a: Math.PI * z(), d: Math.hypot(x - 517, y - 744), fx: 517 + 170 * (z() - .5), l: 9 + 6 * z() }; }).sort((a, b) => a.d - b.d);
  L.forEach((q, i) => { q.t = 1.05 + 1.5 * i / L.length; });
  return t => {
    const dy = D * (va(t, .2, 1.25) - va(t, 3, 4.5)), cara = 572 + dy, ya = L.filter(q => t > q.t + .34).length / L.length; pon(g, { transform: `translate(0 ${r1(dy)})` });
    const s = Math.min(ya, (812 - cara) / 204); ver(pelo, s > .02); pon(pelo, { transform: `translate(517 570) scale(${r2(.55 + .45 * Math.min(1, s * 1.6))} ${r2(Math.max(.02, s))}) translate(-517 -570)` });
    pon(polvo, { d: L.map(q => {   // cada limadura se voltea hacia el imán y salta: cuanto más cerca, más la jala
      const u = clamp((t - q.t) / .34, 0, 1); if (u >= 1) return ''; const k = u ** 3, f = Math.atan2(cara + 14 - q.y, q.fx - q.x), a = mezcla(q.a, f, va(t, q.t - .3, q.t)), x = mezcla(q.x, q.fx, k), y = mezcla(q.y, cara + 14, k), c = q.l * Math.cos(a), n = q.l * Math.sin(a); return `M${r1(x - c)} ${r1(y - n)}l${r1(2 * c)} ${r1(2 * n)}`;
    }).join('') || 'M0 0' });
  };
}

/* ---------- Punto de ebullición: la destilación ---------- */
const BULBO = Array.from({ length: 23 }, (_, i) => { const y = 418 + i * 9, w = Math.sqrt(Math.max(9, 106 ** 2 - (y - 516) ** 2)); return [y, r1(284 - w), r1(284 + w)]; });
const COLECTOR = [[692, 1313, 1373], [764, 1311, 1375], [788, 1302, 1384], [812, 1292, 1394], [836, 1283, 1402], [860, 1274, 1411], [884, 1264, 1420], [908, 1255, 1429], [932, 1246, 1439], [952, 1238, 1447], [962, 1244, 1441], [968, 1256, 1429]];
const SUBE = [[284, 505], [284, 440], [300, 398], [316, 366], [346, 352], [432, 374], [520, 396], [830, 461]], BAJA = [[640, 433], [900, 487], [1168, 543], [1240, 545], [1296, 552], [1332, 578], [1345, 616]];
function ruta(P) { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return u => { const s = u * L[L.length - 1]; let i = 1; while (i < L.length - 1 && L[i] < s) i++; const k = (s - L[i - 1]) / (L[i] - L[i - 1]); return [mezcla(P[i - 1][0], P[i][0], k), mezcla(P[i - 1][1], P[i][1], k)]; }; }
const sube = ruta(SUBE), baja = ruta(BAJA), grado = T => 268 - 2.3 * (T - 22);   // dónde va el termómetro
/* de, a: el nivel del matraz al empezar y al acabar. hierve: la temperatura del vapor. dura: segundos. sal: lo que se queda. */
function destilador(p, { de = 498, a = 562, hierve = 78, dura = 9, sal = false } = {}) {
  const M = recipiente(BULBO), C = recipiente(COLECTOR), V0 = M.cabe(de), V = V0 - M.cabe(a), T1 = 2.6, z = azar(8), costra = sal ? crea('g', {}, p) : null, mat = liquido(p, M), hervor = traza(p, 'M0 0', 'se-burbuja'), col = liquido(p, C), vapor = traza(p, 'M0 0', 'se-vapor'), rueda = traza(p, 'M0 0', 'se-gotita'), cae = goteo(p, 1345, 618, .62);
  imagen(p, 'destilador', [75, 58, 1468, 983]); const llama = flama(p, 286, 712, 1.12), rojo = traza(p, 'M0 0', 'se-termo');
  if (sal) for (let i = 0; i < 46; i++) { const x = 284 + 120 * (z() - .5), y = 516 + Math.sqrt(105 ** 2 - (x - 284) ** 2) - 4 - 9 * z(), s = 6 + 6 * z(); recta(costra, r1(x - s), r1(y - s), r1(2 * s), r1(2 * s), 'se-sal', { transform: `rotate(${r1(90 * z())} ${r1(x)} ${r1(y)})` }); }
  const B = Array.from({ length: 13 }, () => [z(), z(), 3 + 5 * z()]), N = Array.from({ length: 30 }, (_, i) => [i / 30, z() - .5, z() - .5]);
  return t => {
    const prende = va(t, .2, .7) * (1 - va(t, dura + .4, dura + .9)), f = entre(t, T1 - .9, dura), y = M.nivel(V0 - V * f), g = entre(t, T1, dura + .4), yc = C.nivel(V * g), hay = va(t, .9, 1.6) * (1 - va(t, dura - .3, dura + .3));
    llama(t, prende); mat(y); col(yc); if (costra) claro(costra, va(f, .72, .98));
    ver(hervor, hay > .05); pon(hervor, { d: bolitas(B.map(([u, x, r]) => { const k = (u + t * .9) % 1, b = 612 - k * (612 - y - 6); return [284 + (x - .5) * 1.5 * M.hw(b), b, r * (.5 + .5 * k) * hay]; }).filter(q => q[2] > .8)) || 'M0 0' });
    const llega = entre(t, 1.1, 2.5); pon(vapor, { d: puntos(N.map(([u, m, n]) => { const k = (u + t * .2) % 1; if (k > llega || !hay) return null; const [x, b] = sube(k), q = k < .16 ? 78 : k < .3 ? 26 : 9; return k < .02 ? null : [x + q * m, Math.max(b, y - 500 + b) + q * n * .5]; }).filter(Boolean)), 'stroke-opacity': r2(.85 * hay) });
    const c = entre(t, 1.9, 2.7), d = 1 - entre(t, dura - .2, dura + .4); pon(rueda, { d: puntos(Array.from({ length: 9 }, (_, i) => { const k = (i / 9 + t * .18) % 1; return k < c && k > 1 - d - .001 ? baja(k ** 1.25) : null; }).filter(Boolean)) }); cae(t - T1 + .3, yc, t > T1 - .3 && t < dura + .3);
    const T = mezcla(22, hierve, va(t, 1.5, 2.9)), yt = grado(T); ver(rojo, yt < 194); pon(rojo, { d: `M284.5 194V${r1(yt)}` });
    return T;
  };
}

/* ---------- Agua, arena y sal: filtrar y luego evaporar o destilar ---------- */
const TURBIA = [[165, 380, 630], [181, 370, 628], [205, 376, 615], [229, 388, 601], [253, 401, 587], [268, 411, 576]];
const MATRAZ = [[521, 442, 549], [557, 426, 563], [629, 394, 594], [701, 361, 625], [773, 329, 656], [845, 296, 687], [881, 280, 702], [905, 271, 709], [930, 272, 707], [946, 282, 696], [957, 300, 678]];
const PORCELANA = [[284, 243, 789], [310, 254, 778], [330, 262, 770], [350, 271, 760], [365, 280, 750], [380, 293, 736], [392, 308, 720], [397, 322, 704]];
function filtro(p, dura = 6.4) {
  const id = unico('turbia'), M = recipiente(MATRAZ), P = recipiente(TURBIA), agua = liquido(p, M), cae = goteo(p, 497, 692, .52); imagen(p, 'filtro', [230, 44, 767, 978]);
  const corte = recta(crea('clipPath', { id }, p), 350, 0, 300, 0), g = crea('g', { 'clip-path': `url(#${id})` }, p); imagen(g, 'turbia', [366, 165, 632, 266]); const cara = crea('ellipse', { cx: 499, class: 'se-turbia' }, p), V0 = M.cabe(884), V = P.cabe(186);
  return t => {   // lo que baja en el papel es lo que sube en el matraz
    const f = entre(t, .3, dura), y = P.nivel(V * (1 - f)), hay = f < .985; ver(g, hay); ver(cara, hay); pon(corte, { y: r1(y), height: r1(280 - y) }); pon(cara, { cy: r1(y), rx: r1(P.hw(y)), ry: r1(P.hw(y) * .1) });
    const ym = M.nivel(V0 + V * entre(t, .7, dura + .4)); agua(ym); cae(t + .1, ym, t > .1 && t < dura + .3);
  };
}
// Las hebras de vapor: [dibujo, su caja vista desde su punta de abajo, dónde nace, hacia qué lado]. Suben, se estiran y se deshacen.
const HEBRAS = [['a', [-56, -178, 52, 0], -96, 1], ['b', [-58, -132, 32, 0], 74, 1], ['b', [-58, -132, 32, 0], -28, -1], ['a', [-56, -178, 52, 0], 110, -1], ['b', [-58, -132, 32, 0], -132, 1], ['a', [-56, -178, 52, 0], 12, 1]];
function capsula(p, dura = 7) {
  const R = recipiente(PORCELANA), llama = flama(p, 510, 517, 1.5); imagen(p, 'capsula', [199, 251, 831, 948]); const agua = liquido(p, R, 'se-agua', .035), V0 = R.cabe(296), vaho = HEBRAS.map(([n, caja]) => { const g = crea('g', {}, p); imagen(g, `vapor-${n}`, caja); return g; });
  return t => {
    const prende = va(t, .2, .7) * (1 - va(t, dura + .3, dura + .8)), f = entre(t, 1, dura), hay = va(t, .9, 1.8) * (1 - va(t, dura - .4, dura + .3)), y = R.nivel(V0 * (1 - f)); llama(t, prende); agua(f > .995 ? 999 : y);
    vaho.forEach((g, i) => { const k = (Math.max(0, t) * .19 + i / 6) % 1, [, , x, s] = HEBRAS[i]; claro(g, .92 * hay * Math.sin(Math.PI * k) ** .8); pon(g, { transform: `translate(${r1(515 + x + 8 * Math.sin(1.1 * t + 2 * i))} ${r1(Math.min(y, 372) - 4 - 74 * k)}) rotate(${r1(3 * Math.sin(.9 * t + i))}) scale(${r2(s * (.8 + .4 * k))} ${r2(.62 + .5 * k)})` }); });
  };
}
/* La lente. Las moléculas son las de «Estados de agregación»: el oxígeno, oscuro, y sus dos hidrógenos. La sal va en
   terracota para seguirla de un recipiente al otro: disuelta son iones sueltos, Na⁺ y Cl⁻; seca, un cristal en orden.
   10.5 unidades miden 1 Å; la arena no cabe a esa escala: se ve sólo la orilla de un grano. */
const ESC = 10.5, ANG = 52.25 * Math.PI / 180, OH = .96 * ESC;
function lente(p, R) {
  const id = unico('lente'), g = crea('g', {}, p); circulo(crea('clipPath', { id }, g), 0, 0, R); circulo(g, 0, 0, R, 'se-lente__fondo');
  const dentro = crea('g', { 'clip-path': `url(#${id})` }, g), suelto = crea('g', {}, dentro), pared = crea('g', {}, dentro), cristal = crea('g', {}, dentro); circulo(g, 0, 0, R, 'se-lente');
  const L = 2 * R / 25 + 3, f = frasco({ cols: 9, filas: 9, W: L, H: L, peso: [0, 0], T: .5, semilla: 5 }), E = 25; for (let i = 0; i < 900; i++) f.paso(.006);
  const X = i => (f.x[i] - L / 2) * E, Y = i => (f.y[i] - L / 2) * E, carga = new Int8Array(f.N);
  for (const [s, x, y] of [[1, -.44, -.42], [-1, .36, -.5], [1, .56, .16], [-1, -.12, .1], [1, .1, .62], [-1, -.68, .3]]) { let m = -1, d = 1e9; for (let i = 0; i < f.N; i++) { const q = Math.hypot(X(i) - x * R, Y(i) - y * R); if (!carga[i] && q < d) { d = q; m = i; } } carga[m] = s; }
  const ion = (c, s, x = 0, y = 0) => { const n = grupo(c, x, y); circulo(n, 0, 0, (s > 0 ? 1.02 : 1.81) * ESC, s > 0 ? 'se-ion se-ion--mas' : 'se-ion se-ion--menos'); traza(n, s > 0 ? 'M-5 0h10M0 -5v10' : 'M-7 0h14', s > 0 ? 'se-signo' : 'se-signo se-signo--menos'); return n; };
  const mol = c => { const n = crea('g', {}, c); for (const s of [1, -1]) circulo(n, r1(OH * Math.cos(ANG)), r1(s * OH * Math.sin(ANG)), 6, 'se-h'); circulo(n, 0, 0, 9.1, 'se-o'); return n; };
  const M = Array.from({ length: f.N }, () => mol(suelto)), I = M.map((_, i) => carga[i] ? ion(suelto, carga[i]) : null), A = M.map((_, i) => i * 2.39996);
  for (let j = -4; j <= 6; j++) for (let i = -7; i <= 7; i++) { const x = i * 27 + (j & 1 ? 13.5 : 0), y = j * 23.4; if (y > .2 * R + .42 * x + 6 && Math.hypot(x, y) < R + 16) circulo(pared, r1(x), r1(y), 14.2, 'se-silice'); }
  const Q = []; for (const s of [-1, 1]) for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (((i + j) & 1) === (s > 0 ? 1 : 0) && Math.hypot(i, j) * 29.6 < R + 18) Q.push([ion(cristal, s), i * 29.6, j * 29.6, i * 3 + j * 5]);
  let reloj = 0;
  // Cada molécula gira hasta acomodarse: el oxígeno hacia el Na⁺; un hidrógeno hacia el Cl⁻.
  function gira(seg, sal) {
    for (let i = 0; i < f.N; i++) {
      let tq = 0; const x = X(i), y = Y(i);
      for (let j = 0; j < f.N; j++) { if (j === i) continue; const dx = X(j) - x, dy = Y(j) - y, d = Math.hypot(dx, dy); if (d > 44) continue; const h = Math.atan2(dy, dx), s = sal ? carga[j] : 0;
        if (s > 0) tq += 5 * Math.sin(h + Math.PI - A[i]); else if (s < 0) { const a = Math.sin(h - A[i] - ANG), b = Math.sin(h - A[i] + ANG); tq += 5 * (Math.cos(h - A[i] - ANG) > Math.cos(h - A[i] + ANG) ? a : b); }
        else for (const u of [ANG, -ANG]) { const hx = OH * Math.cos(A[i] + u), hy = OH * Math.sin(A[i] + u), ex = hx - dx, ey = hy - dy, l = Math.hypot(ex, ey); if (l < 17 && l > .1) tq += (hx * ey - hy * ex) * (17 - l) / l * .05; } }
      A[i] += clamp(tq, -9, 9) * seg + .25 * (i % 2 ? 1 : -1) * seg;
    }
  }
  const acomoda = sal => { for (let i = 0; i < f.N; i++) { const n = I[i], q = sal && n; ver(M[i], !q); if (n) ver(n, q); pon(q ? n : M[i], { transform: `translate(${r1(X(i))} ${r1(Y(i))})${q ? '' : ` rotate(${r1(A[i] * 180 / Math.PI)})`}` }); } };
  for (let i = 0; i < 80; i++) gira(1 / 60, true); acomoda(true);
  // que: 'mezcla', 'salada', 'agua', 'sal' o nada. a: qué tan claro se ve.
  return { g, pinta(que, a, seg) {
    const sal = que !== 'agua', liq = que && que !== 'sal'; claro(dentro, a); ver(suelto, liq); ver(pared, que === 'mezcla' || que === 'arena'); ver(cristal, que === 'sal');
    if (liq) { if (seg) { for (let i = Math.max(1, Math.round(seg * 2.2 / .006)); i > 0; i--) f.paso(.006); gira(seg, sal); } acomoda(sal); }
    if (que === 'sal') { reloj += seg || 0; for (const [n, x, y, q] of Q) lleva(n, x + 1.1 * Math.sin(9 * reloj + q), y + 1.1 * Math.cos(8 * reloj + 1.7 * q)); }
  } };
}
// Las dos rectas que unen por fuera a dos círculos, [x, y, r]: el cono de una lente.
function tangentes([ax, ay, ar], [bx, by, br]) {
  const d = Math.hypot(bx - ax, by - ay); if (d <= Math.abs(ar - br) + 1) return 'M0 0';
  const f = Math.atan2(by - ay, bx - ax), q = Math.acos((ar - br) / d);
  return [-q, q].map(s => { const c = Math.cos(f + s), n = Math.sin(f + s); return `M${r1(ax + ar * c)} ${r1(ay + ar * n)}L${r1(bx + br * c)} ${r1(by + br * n)}`; }).join('');
}
// Un botón dentro del dibujo: se toca o se elige con el teclado, y también viaja al espejo de la tele.
function boton(g, svg, dice, hace) {
  pon(g, { role: 'button', tabindex: 0, 'aria-label': dice, class: `${g.getAttribute('class') || ''} se-boton` });
  const va = ev => { const P = svg.__pieza; if (!P) return; ev.preventDefault(); P.va(hace(P.estado())); avisa(svg); };
  g.addEventListener('click', va); g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') va(ev); });
}
const DICE = { mezcla: 'agua, sal y arena', arena: 'arena', salada: 'agua y sal', sal: 'sal', agua: 'agua' }, HAY = { mezcla: [1, 1, 1], arena: [0, 0, 1], salada: [1, 1, 0], sal: [0, 1, 0], agua: [1, 0, 0] };
/* Dónde va cada cosa: filtro, cápsula y destilador, [x, y, escala] de su esquina; la lente, [x, y, radio]. */
const PA = {
  tele: { caja: [0, 0, 880, 330], F: [0, 12, .29], C: [566, 76, .3], D: [470, 12, .292], L: [266, 100, 84], y: 318, uno: 78, dos: [560, 710], arena: [112, 92], agua: [788, 270], sal: [[766, 122], [576, 176]], aire: [718, 40], hay: [374, 74, 36], va: [[172, 262, 540, 262], [172, 262, 452, 262]] },
  cel: { caja: [0, 0, 560, 960], F: [6, 6, .34], C: [150, 650, .42], D: [6, 590, .39], L: [404, 124, 118], y: 524, uno: 97, dos: [156, 348], arena: [136, 104], agua: [430, 938], sal: [[428, 722], [146, 806]], aire: [396, 612], hay: [330, 284, 42], va: [[97, 392, 97, 466], [97, 392, 97, 466]] }
};
PA.lee = PA.tele;
const T2 = 7.9, DE = 10.4, DD = 12.6;   // cuándo empieza el segundo paso y cuánto dura cada camino
const pasos = con({ t: 0, m: 'e', t2: T2, solo: true, mano: null }, { t: 60, m: 'd', t2: 20, solo: false, mano: 1 }, {
  caja: modo => PA[modo].caja,
  arma(capa, e0, modo, svg) {
    const o = PA[modo], cel = modo === 'cel', cono = traza(capa, 'M0 0', 'se-cono'), en = ([x, y, k], [x0, y0]) => { const g = crea('g', { transform: `translate(${x} ${y}) scale(${k}) translate(${-x0} ${-y0})` }, capa); return [g, (px, py) => [x + (px - x0) * k, y + (py - y0) * k]]; };
    const [gf, pf] = en(o.F, [230, 44]), [gc, pc] = en(o.C, [199, 251]), [gd, pd] = en(o.D, [75, 58]), F = filtro(gf), C = capsula(gc), D = destilador(gd, { de: 498, a: 612, hierve: 100, dura: 10.5, sal: true });
    const nota = (q, s, c = 'se-nota') => rotulo(capa, q[0], q[1], s, c, { 'text-anchor': 'start' });
    const arena = nota(o.arena, 'arena'), aire = nota(o.aire, 'el agua se va'), agua = rotulo(capa, ...o.agua, 'agua', 'se-nota', { 'text-anchor': 'end' }), sal = o.sal.map(q => nota(q, 'sal')), grados = rotulo(capa, ...pd(326, grado(100) + 14), '100 °C', 'se-nota', { 'text-anchor': 'start' });
    rotulo(capa, o.uno, cel ? 372 : o.y, '1. Filtrar', 'se-paso'); const dos = crea('g', {}, capa); rotulo(dos, o.dos[0] - (cel ? 110 : 84), o.y, '2.', 'se-paso'); rotulo(dos, (o.dos[0] + o.dos[1]) / 2, o.y, 'o', 'se-nota');
    const lleve = crea('g', {}, dos), punta = traza(lleve, 'M0 0', 'se-flecha'), dice = rotulo(lleve, 0, 0, 'agua y sal', 'se-nota');
    const W = cel ? 156 : 124, H = cel ? 46 : 36, bot = ['e', 'd'].map((m, i) => { const g = grupo(dos, o.dos[i], o.y, 'se-pill'); recta(g, -W / 2 - 8, -H * .7 - 14, W + 16, H + 28, 'se-toca'); recta(g, -W / 2, -H * .7, W, H, 'se-pill__caja', { rx: H / 2 }); rotulo(g, 0, 0, i ? 'Destilar' : 'Evaporar', 'se-pill__t'); boton(g, svg, i ? 'Destilar el agua' : 'Evaporar el agua', e => ({ m, t2: Math.max(e.t, .01), t: Math.max(e.t, T2), solo: false, mano: null })); return g; });
    const lupa = lente(capa, o.L[2]); lleva(lupa.g, o.L[0], o.L[1]); const chica = circulo(capa, 0, 0, 13, 'se-lente se-lente--chica');
    const hayq = ['agua', 'sal', 'arena'].map((s, i) => { const g = grupo(capa, o.hay[0], o.hay[1] + (2 - i) * o.hay[2]), k = cel ? 1.25 : 1, y = cel ? -11 : -9; if (i === 0) { for (const v of [1, -1]) circulo(g, OH * Math.cos(ANG) * k, y + v * OH * Math.sin(ANG) * k, 6 * k, 'se-h'); circulo(g, 0, y, 9.1 * k, 'se-o'); } else if (i === 1) { circulo(g, 4 * k, y, 9 * k, 'se-ion se-ion--menos'); circulo(g, -6 * k, y, 6.5 * k, 'se-ion se-ion--mas'); } else circulo(g, 0, y, 9.5 * k, 'se-silice'); rotulo(g, cel ? 28 : 20, 0, s, 'se-hay', { 'text-anchor': 'start' }); return g; });
    // Los lugares que se pueden ver de cerca, en cada camino
    const S = { e: [pf(500, 218), pf(420, 918), pc(510, 372)], d: [pf(500, 218), pf(420, 918), pd(284, 588), pd(1345, 948)] };
    const que = (e, i) => { const u = e.t - e.t2; if (i === 0) return e.t < 6.6 ? 'mezcla' : 'arena'; if (i === 1) return 'salada'; if (i === 2) return u < 0 ? null : e.m === 'e' ? (u < 6.6 ? 'salada' : 'sal') : (u < 10 ? 'salada' : 'sal'); return u > 3.4 ? 'agua' : null; };
    const guia = e => { const u = e.t - e.t2, a = va(e.t, 2.8, 3.8) + va(u, 3.6, 4.8); return e.m === 'd' ? a + va(u, 11, 12.2) : a; };   // por dónde va sola
    const lugar = e => { if (Array.isArray(e.mano)) return e.mano; const L = S[e.m], v = clamp(e.mano ?? guia(e), 0, L.length - 1), i = Math.min(L.length - 2, Math.floor(v)); return [mezcla(L[i][0], L[i + 1][0], v - i), mezcla(L[i][1], L[i + 1][1], v - i)]; };
    const cerca = (e, [x, y]) => { let m = 0, d = 1e9; S[e.m].forEach((q, i) => { const l = Math.hypot(q[0] - x, q[1] - y); if (l < d) { d = l; m = i; } }); return [m, d]; };
    let seg = 0;
    return {
      pinta(e) {
        const u = e.t - e.t2, ev = e.m === 'e'; F(e.t - .6); claro(arena, va(e.t, 5.6, 6.4));
        const hay = va(u, -.3, .3); claro(gc, ev ? hay : 0); claro(gd, ev ? 0 : hay); claro(dos, va(e.t, T2 - .8, T2 - .2)); if (ev) C(u); else D(u);
        claro(sal[0], ev ? va(u, 6.8, 7.5) : 0); claro(aire, ev ? va(u, 2, 2.8) : 0); claro(sal[1], ev ? 0 : va(u, 10, 10.8)); claro(agua, ev ? 0 : va(u, 4.4, 5.2)); claro(grados, ev ? 0 : va(u, 2.6, 3.2));
        { const [x1, y1, x2, y2] = o.va[ev ? 0 : 1]; pon(punta, { d: `M${x1} ${y1}L${x2} ${y2}${Math.abs(x2 - x1) > 20 ? `M${x2 - 11} ${y2 - 9}L${x2} ${y2}L${x2 - 11} ${y2 + 9}` : `M${x2 - 9} ${y2 - 11}L${x2} ${y2}L${x2 + 9} ${y2 - 11}`}` }); pon(dice, cel ? { x: x1 + 16, y: (y1 + y2) / 2 + 9, 'text-anchor': 'start' } : { x: (x1 + x2) / 2, y: y1 - 13 }); }
        bot.forEach((b, i) => { const si = ev === !i; b.classList.toggle('es-activa', si); pon(b, { 'aria-pressed': si }); });
        const q = lugar(e), [i, d] = cerca(e, q), v = que(e, i), a = v ? 1 - va(d, 16, 44) : 0; lleva(chica, q[0], q[1]); pon(cono, { d: tangentes([...o.L], [...q, 13]) });
        lupa.pinta(v, a, seg); seg = 0; hayq.forEach((g, k) => claro(g, v && HAY[v][k] ? a : 0));
      },
      corre(e, s) { seg = s; const t = e.t + s; return e.solo && e.m === 'e' && t - e.t2 > DE ? { t, m: 'd', t2: t, solo: false } : { t }; },
      asas: [{ nombre: 'La lente', r: 13, clase: 'se-asa', zona: { x: -30, y: -30, width: 60, height: 60, rx: 30 }, en: lugar, mueve: (e, x, y) => ({ mano: [x, y], solo: false }), suelta: e => ({ mano: cerca(e, lugar(e))[0] }), pasa: (e, s) => ({ mano: clamp(cerca(e, lugar(e))[0] + Math.sign(s), 0, S[e.m].length - 1), solo: false }), dicho: e => { const v = que(e, cerca(e, lugar(e))[0]); return v ? DICE[v] || v : 'vacío'; } }]
    };
  }
});

/* ---------- Los cinco, en la misma mesa ---------- */
// [diferencia, qué está revuelto, dibujo, su caja en puntos, cuándo sale la palabra, cuánto dura]
const CINCO = [['tamaño', 'grava y arena', tamiz, [48, 273, 975, 1044], 1.7, 4.6], ['densidad', 'aceite y agua', embudo, [300, 29, 715, 988], 2.2, 8], ['solubilidad', 'tinta negra', papel, [96, 43, 939, 965], 3, 7.2], ['magnetismo', 'hierro y tierra', iman, [223, 33, 806, 980], 1.9, 4.8], ['punto de ebullición', 'agua y alcohol', destilador, [75, 58, 1468, 983], 3.4, 10.2]];
const ME = {   // el centro, el renglón donde se apoya y la escala de cada uno
  tele: { caja: [0, 0, 880, 312], L: [[83, 222, .178], [225, 222, .222], [366, 222, .186], [521, 222, .216], [738, 222, .204]] },
  cel: { caja: [0, 0, 560, 1290], L: [[140, 300, .28], [420, 300, .3], [140, 716, .28], [420, 716, .29], [280, 1180, .36]] }
};
ME.lee = ME.tele;
const aparatos = con({ t: 0, h: [.4, 2.6, 5, 7.4, 9.6] }, { t: 99, h: [0, 0, 0, 0, 0] }, {
  caja: modo => ME[modo].caja,
  arma(capa, e0, modo, svg) {
    const cel = modo === 'cel', P = CINCO.map(([dif, que, dibuja, [x0, y0, x1, y1]], i) => {
      const [cx, base, k] = ME[modo].L[i], g = crea('g', {}, capa), W = (x1 - x0) * k, H = (y1 - y0) * k; recta(g, cx - Math.max(W, 90) / 2, base - H, Math.max(W, 90), H + (cel ? 88 : 72), 'se-toca');
      const pinta = dibuja(crea('g', { transform: `translate(${r2(cx - W / 2)} ${r2(base - H)}) scale(${k}) translate(${-x0} ${-y0})` }, g)), palabra = rotulo(g, cx, base + (cel ? 46 : 38), dif, 'se-dif'); rotulo(g, cx, base + (cel ? 80 : 66), que, 'se-que');
      boton(g, svg, `Repetir: ${dif}`, e => ({ h: e.h.map((q, j) => j === i ? e.t : q) })); return [pinta, palabra];
    }), [cx, base, k] = ME[modo].L[4], C = CINCO[4][3], G78 = rotulo(capa, cx - (C[2] - C[0]) * k / 2 + (330 - C[0]) * k, base - (C[3] - grado(78)) * k + 7, '78 °C', 'se-que', { 'text-anchor': 'start' });
    return {
      pinta: ({ t, h }) => P.forEach(([f, palabra], i) => { const u = t - h[i]; f(Math.max(0, u)); const sale = Math.min(ME_0[i], h[i] + CINCO[i][4]); claro(palabra, va(t, sale, sale + .7)); if (i === 4) claro(G78, va(u, 2.4, 3)); }),
      corre: ({ t, h }, seg) => CINCO.some((q, i) => t < h[i] + q[5] + .3) ? { t: t + seg } : null
    };
  }
});
const ME_0 = [.4, 2.6, 5, 7.4, 9.6].map((q, i) => q + CINCO[i][4]);

/* ---------- Un vaso con lo revuelto ---------- */
const VASO = [[0, 6.5, 182.3], [170, 6.5, 182.3], [179, 8.5, 180.5], [183, 13, 176]];   // las paredes de adentro, medidas en su imagen
const revuelto = con({}, {}, {
  caja: () => [-6, -50, 212, 238],
  arma(capa, { que }) {
    if (que === 'hierro') { imagen(capa, 'tierra', [4, 122, 196, 180]); const z = azar(5); traza(capa, Array.from({ length: 58 }, () => { const x = 100 + 150 * (z() - .5) * (.6 + .4 * z()), y = 180 - sigue([[4, 0], [40, 24], [66, 44], [96, 57], [104, 57], [132, 41], [160, 24], [196, 0]], x) + 3 + 14 * z(), a = Math.PI * z(); return `M${r1(x - 4 * Math.cos(a))} ${r1(y - 4 * Math.sin(a))}l${r1(8 * Math.cos(a))} ${r1(8 * Math.sin(a))}`; }).join(''), 'se-lima se-lima--fina'); return { pinta() {} }; }
    const R = recipiente(VASO); liquido(capa, R)(62); if (que === 'aceite') liquido(capa, R, 'se-aceite')(62, 100);
    if (que === 'arena') { const id = unico('fondo'); traza(crea('clipPath', { id }, capa), `M6.5 142C46 132 84 140 112 135S160 132 182.3 141V170L180.5 179L176 183H13L8.5 179L6.5 170Z`); imagen(crea('g', { 'clip-path': `url(#${id})` }, capa), 'arena', [-66, 106, 254, 185]); }
    crea('image', { href: '../../fisica/img/calor-vaso.webp', x: -1, y: -46, width: 207, height: 233.8 }, capa); return { pinta() {} };
  }
});

/* ---------- El mapa: los diez, por la diferencia que aprovechan ---------- */
const MAPA = [
  [['tamaño de partícula', ['filtracion', 'Filtración', 'arena y agua', 158], ['tamizado', 'Tamizado', 'grava y arena', 222]], ['densidad', ['decantacion', 'Decantación', 'aceite y agua', 164], ['centrifugacion', 'Centrifugación', 'sangre', 166]], ['magnetismo', ['imantacion', 'Imantación', 'hierro y tierra', 170]]],
  [['el líquido|se evapora', ['evaporacion', 'Evaporación', 'agua de mar', 160]], ['punto de|ebullición', ['destilacion', 'Destilación', 'agua y alcohol', 248]], ['solubilidad', ['cristalizacion', 'Cristalización', 'sulfato de cobre', 158], ['cromatografia', 'Cromatografía', 'tinta', 162]], ['capacidad|de sublimar', ['sublimacion', 'Sublimación', 'yodo', 152]]]
];
const TAM = { filtracion: [299, 519], tamizado: [650, 402], decantacion: [225, 520], centrifugacion: [148, 521], imantacion: [320, 521], evaporacion: [380, 520], destilacion: [650, 431], cristalizacion: [605, 520], cromatografia: [475, 520], sublimacion: [503, 520] };
const mapa = con({ pag: 0 }, {}, {
  caja: (modo, { pag }) => modo === 'cel' ? [0, pag ? -36 : 0, 560, 1288 + (pag ? 36 : 0)] : pag ? [0, -14, 880, 370] : [0, 0, 880, 356],
  arma(capa, { pag }, modo) {
    const cel = modo === 'cel', alto = cel ? 236 : 238; let x = 0, fila = 0;
    MAPA[pag].forEach(([dif, ...L], j) => {   // en el celular van de dos en dos; los que se quedan solos, juntos si caben
      const n = L.length, A = L.map(q => cel ? 280 : q[3]), par = cel && n === 1 && MAPA[pag][j + 1]?.length === 2, segundo = cel && n === 1 && x === 280 && fila > 0, y0 = cel ? (segundo ? fila - 1 : fila) * 446 : 0, y = y0 + (cel ? 76 : 48) + alto;
      if (cel) x = segundo ? 280 : par ? 0 : 280 - n * 140;
      const X = A.map((a, i) => x + A.slice(0, i).reduce((m, q) => m + q, 0) + a / 2), medio = (X[0] + X[n - 1]) / 2, R = (cel ? par || segundo : n === 1 && A[0] < 200) ? dif.split('|') : [dif.replace('|', ' ')];
      R.forEach((r, i) => rotulo(capa, medio, y0 + 24 + (R.length > 1 ? (i ? 12 : -16) : 0) * (cel ? 1.25 : 1), r, 'se-dif'));
      if (n > 1) traza(capa, `M${X[0]} ${y0 + 46}V${y0 + 38}H${X[n - 1]}V${y0 + 46}`, 'se-llave');
      L.forEach(([f, nombre, que], i) => { const [w, h] = TAM[f], k = Math.min((A[i] - (cel ? 40 : 12)) / w, alto / h); crea('image', { href: `./img/separa-m-${f}.webp`, x: r1(X[i] - w * k / 2), y: r1(y - h * k), width: r1(w * k), height: r1(h * k) }, capa); rotulo(capa, X[i], y + (cel ? 38 : 34), nombre, 'se-nombre'); rotulo(capa, X[i], y + (cel ? 70 : 60), que, 'se-que'); });
      if (!cel) x += A.reduce((m, q) => m + q, 0); else { if (!segundo) fila++; x = par ? 280 : 0; }
    });
    return { pinta() {} };
  }
});

/* ---------- El imán: el hierro responde; el cobre, no ---------- */
// El dedo lleva el imán. Cuando su cara queda cerca de un clavo, el clavo salta y se queda colgado; el cobre y la arena no se mueven.
const LOMA = [[150, 352], [200, 339], [260, 324], [330, 307], [385, 301], [440, 282], [470, 278], [510, 287], [560, 299], [620, 313], [680, 327], [730, 343], [760, 352]];
const CLAVOS = [[262, 316, 78], [352, 296, -64], [476, 272, 84], [604, 303, -72]], CARA = 158, CUELGA = [-20, 7, -7, 20], LARGO = 62;
const IM = { tele: [0, 0, 880, 380], lee: [0, 0, 880, 380], cel: [140, 0, 640, 420] };
const piso = x => sigue(LOMA, clamp(x, 150, 760));
const guiado = t => { const u = va(t, 1.4, 6.6), x = mezcla(190, 712, u), baja = va(t, .5, 1.4) * (1 - va(t, 6.8, 8)); return [mezcla(x, 440, va(t, 6.9, 8.3)), mezcla(10, piso(x) - 82 - CARA, baja)]; };
const iman7 = con({ t: 0, m: null, p: [0, 0, 0, 0] }, { t: 40, m: [440, 10], p: [1, 1, 1, 1] }, {
  caja: modo => IM[modo],
  arma(capa, e0, modo) {
    imagen(capa, 'arena', [150, 251, 764, 353]); const cob = crea('g', {}, capa); imagen(cob, 'cobre', [386, 246, 452, 309]); imagen(cob, 'cobre', [650, 278, 712, 337]);
    const clavos = CLAVOS.map(() => { const g = crea('g', {}, capa); crea('image', { href: '../../fisica/img/corriente-clavo.webp', x: -7.4, y: -LARGO / 2, width: 14.8, height: LARGO }, g); return g; }), M = crea('g', {}, capa); imagen(M, 'iman', [-30, 0, 30, CARA]);
    const h = rotulo(capa, 0, 0, 'hierro', 'se-dif', { 'text-anchor': 'start' }); rotulo(capa, modo === 'cel' ? 778 : 736, modo === 'cel' ? 268 : 306, 'cobre', 'se-que', { 'text-anchor': modo === 'cel' ? 'end' : 'start' }); rotulo(capa, 440, modo === 'cel' ? 392 : 376, 'arena', 'se-que');
    const en = e => e.m || guiado(e.t);
    return {
      pinta(e) {
        const [x, y] = en(e); lleva(M, x, y);
        clavos.forEach((g, i) => { const [a, b, f] = CLAVOS[i], k = e.p[i] ? clamp((e.t - e.p[i]) / .26, 0, 1) ** 2.4 : 0; lleva(g, mezcla(a, x + CUELGA[i], k), mezcla(b, y + CARA + LARGO / 2 - 1.5, k), mezcla(f, -CUELGA[i] * .5, k)); });
        const n = e.p.filter((q, i) => q && e.t - q > .3).length; claro(h, n ? 1 : 0); const der = x < (modo === 'cel' ? 620 : 760); pon(h, { x: r1(x + (der ? 46 : -46)), y: r1(y + CARA - 12), 'text-anchor': der ? 'start' : 'end' });
      },
      corre(e, seg) {
        const t = e.t + seg, [x, y] = en({ ...e, t }); let p = e.p;   // salta el que queda al alcance de la cara del imán
        CLAVOS.forEach(([a, b], i) => { if (!p[i] && Math.hypot(a - x, (b - y - CARA) * .9) < 82) { p = [...p]; p[i] = r2(t); } });
        return e.m && p === e.p && p.every(q => !q || t - q > .5) ? null : !e.m && t > 9 ? null : { t, p };
      },
      asas: [{ nombre: 'El imán', r: 12, clase: 'se-asa', zona: { x: -34, y: -84, width: 68, height: 168, rx: 8 }, en: e => { const [x, y] = en(e); return [x, y + 78]; }, toma: e => ({ m: en(e) }), mueve: (e, x, y) => { const q = clamp(x, modo === 'cel' ? 170 : 40, modo === 'cel' ? 740 : 840); return { m: [r1(q), r1(clamp(y - 78, 0, piso(q) - 78 - CARA))] }; }, pasa: (e, s, k) => { const [x, y] = en(e), v = k === 'ArrowUp' || k === 'ArrowDown', q = v ? x : clamp(x + s * 16, 40, 840); return { m: [q, clamp(v ? y - s * 12 : y, 0, piso(q) - 78 - CARA)] }; }, dicho: e => `${e.p.filter(Boolean).length} de 4 clavos` }]
    };
  }
});

const PIEZAS = { aparatos, pasos, revuelto, mapa, iman: iman7 };
arranca(PIEZAS);
// Impresa, la lección lleva cada dibujo ya terminado.
addEventListener('beforeprint', () => piezas.forEach(p => { const P = PIEZAS[p.svg.dataset.pieza]; if (P && P.final && Object.keys(P.final).length) p.va(P.final); }));
