/* piezas-espejos-lentes.js — lo que se mueve en «Espejos y lentes» (Física, semana 20). El motor es
   assets/js/piezas.js.

   Todo está en centímetros y se dibuja a escala. Hay un solo banco óptico: una vela frente a una lente o a un
   espejo, y su imagen donde dice 1/f = 1/dₒ + 1/dᵢ, del tamaño que dice M = −dᵢ/dₒ. Los rayos salen de la punta de
   la flama; se dibujan los que caben en la lente o en el espejo y todos llegan a la punta de la imagen. La lente
   es delgada, como en los libros: los rayos se doblan en su plano central. El espejo es un arco de su radio de
   verdad, y ahí rebotan.
     lente, espejo   el banco: la vela se mueve;                 rayos      un espejo que se dobla con el dedo;
     juntan          un espejo y una lente que se doblan a la vez;   radio  la esfera de la que sale el espejo;
     dos             la misma vela frente a uno cóncavo y a uno convexo;    fila  el banco chiquito de la tabla;
     curva           la esfera contra la parábola;               telescopio el de Cassegrain;
     pantalla        una hoja que atrapa la imagen real;         ojo        miopía, hipermetropía y sus lentes.
   En rayos, curva y telescopio cada rayo rebota con la ley de la reflexión en la curva dibujada: nada va a ojo. */
import { arranca, camino, clamp, crea, escribe, imana, num, pon, rotulo } from '../assets/js/piezas.js?v=20261224-celular';

let cuantas = 0;
const GR = 180 / Math.PI, r1 = v => Math.round(v * 10) / 10;
const linea = (p, x1, y1, x2, y2, c) => crea('line', { x1, y1, x2, y2, class: c }, p);
const punta = p => crea('path', { d: 'M7.5 0L-5.5 -5.4L-5.5 5.4Z', class: 'op-punta' }, p);
const enRayo = (n, a, b, k) => pon(n, { display: null, transform: `translate(${r1(a[0] + (b[0] - a[0]) * k)} ${r1(a[1] + (b[1] - a[1]) * k)}) rotate(${r1(Math.atan2(b[1] - a[1], b[0] - a[0]) * GR)})` });
const quita = n => pon(n, { display: 'none' });
const ver = (n, si) => pon(n, { display: si ? null : 'none' });
// Una cota: su raya con topes y lo que mide, en medio de la raya; si no cabe, a un lado o debajo («bajo»: −1, pegado a su orilla derecha; 1, a la izquierda). «sale»: el lado por el que se
// va de la pantalla, con flecha.
function cota(p, letra = 1) {
  const l = crea('path', { class: 'op-cota' }, p), t = rotulo(p, 0, 0, '', 'op-t');
  return (a, b, y, s, { sale = 0, lado = 1, bajo = 0 } = {}) => {
    const o = r1(Math.min(a, b)), z = r1(Math.max(a, b)), va = !!s && z - o > 1;
    escribe(t, va ? s : '');
    if (!va) return pon(l, { d: null });
    const w = s.replace(/[_^{}]/g, '').length * 9.4 * letra, cabe = z - o > w + 18, c = (o + z) / 2;
    const tope = (x, q) => sale === q ? `M${x - 9 * q} ${y - 5}L${x} ${y}L${x - 9 * q} ${y + 5}` : `M${x} ${y - 6}V${y + 6}`;
    pon(l, { d: (cabe ? `M${o} ${y}H${r1(c - w / 2 - 7)}M${r1(c + w / 2 + 7)} ${y}H${z}` : `M${o} ${y}H${z}`) + tope(o, -1) + tope(z, 1) });
    pon(t, cabe ? { x: c, y: y + 7, 'text-anchor': 'middle' } : bajo ? { x: bajo < 0 ? z - 9 : o + 9, y: y + 27, 'text-anchor': bajo < 0 ? 'end' : 'start' } : lado < 0 ? { x: o - 11, y: y + 7, 'text-anchor': 'end' } : { x: z + 11, y: y + 7, 'text-anchor': 'start' });
  };
}

/* ---------- La vela, en centímetros: mide 7 de la base a la punta de la flama ----------
   La cera, el pabilo y el platito son un dibujo quieto, ./img/espejos-vela.webp, con su base en 0 y su pabilo en 5.6; la
   flama se mueve. El contorno la separa del fondo; en la imagen virtual, va punteado. */
const VELA = { de: [313, 700], cx: 156, base: 698.96, k: 5.6 / 698.44 }, BAJO = 8;   // BAJO: su asa, bajo el platito, para no taparla
const FLAMA = (w, b, a, s) => `M0 ${b}C${w * 1.15} ${b + .08} ${w + s} ${b + .75} 0 ${a}C${-w + s} ${b + .75} ${-w * 1.15} ${b + .08} 0 ${b}Z`;
function vela(p, id) {
  const g = crea('g', {}, p);
  crea('circle', { cx: 0, cy: 6, r: 2.6, fill: `url(#${id}-luz)`, class: 'op-halo' }, g);
  const { de, cx, base, k } = VELA; crea('image', { href: './img/espejos-vela.webp', x: -cx * k, y: -base * k, width: de[0] * k, height: de[1] * k, transform: 'scale(1 -1)' }, g);
  crea('path', { d: 'M-1.22 0H1.22V.28H.78V5.1H-.78V.28H-1.22Z', class: 'op-cera' }, g);
  const f = crea('path', { class: 'op-flama' }, g), q = crea('path', { class: 'op-flama op-flama--dentro' }, g);
  const flamea = t => { const w = .56 + .035 * Math.sin(t * 7.3) + .025 * Math.sin(t * 12.1 + 1), s = .05 * Math.sin(t * 5.1) + .03 * Math.sin(t * 9.7 + 2); f.setAttribute('d', FLAMA(w, 5.32, 7, s)); q.setAttribute('d', FLAMA(w * .5, 5.4, 6.3, s)); };
  flamea(0);
  return { g, flamea };
}
// Lo que se lee en la página, para la lupa: una letra de 1 de alto.
function letraA(p) { const g = crea('g', {}, p), t = crea('text', { class: 'op-letra', 'text-anchor': 'middle', transform: 'scale(.01433 -.01433)', style: 'font-size:100px' }, g); t.textContent = 'A'; return { g, flamea() { /* no se mueve */ } }; }
function luces(capa, id) {
  const defs = crea('defs', {}, capa), lu = crea('radialGradient', { id: id + '-luz' }, defs);
  for (const [o, a] of [[0, .34], [.35, .16], [1, 0]]) crea('stop', { offset: o, 'stop-color': '#f2a541', 'stop-opacity': a }, lu);
  return defs;
}
// Lo que se sale de la franja se desvanece, no se corta.
function orilla(defs, id, x0, x1, ya, yb) {
  const gr = crea('linearGradient', { id: id + '-orilla', gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: ya, y2: yb }, defs);
  for (const [p, a] of [[0, 0], [.05, 1], [.95, 1], [1, 0]]) crea('stop', { offset: p, 'stop-color': '#fff', 'stop-opacity': a }, gr);
  const mk = crea('mask', { id: id + '-m', maskUnits: 'userSpaceOnUse', x: x0 - 40, y: ya, width: x1 - x0 + 80, height: yb - ya }, defs);
  crea('rect', { x: x0 - 40, y: ya, width: x1 - x0 + 80, height: yb - ya, fill: `url(#${id}-orilla)` }, mk);
  return `url(#${id}-m)`;
}

/* ---------- El banco óptico ---------- */
export const imagen = (f, d) => Math.abs(d - f) < 1e-9 ? { di: Infinity, M: Infinity } : { di: f * d / (d - f), M: -f / (d - f) };
export function dicho(f, d) {
  if (f > 0 && d === f) return 'No hay imagen: los rayos salen paralelos.';
  if (f < 0) return 'Imagen virtual, derecha y más chica.';
  return d < f ? 'Imagen virtual, derecha y más grande.' : d === 2 * f ? 'Imagen real, de cabeza y del mismo tamaño.' : `Imagen real, de cabeza y más ${d > 2 * f ? 'chica' : 'grande'}.`;
}
// cuánto se aparta de su plano un espejo de radio R a la altura y (cóncavo: la orilla queda del lado de la luz)
const hunde = (R, y) => Number.isFinite(R) ? -Math.sign(R) * (Math.abs(R) - Math.sqrt(R * R - y * y)) : 0;
// El espejo: su cara y, atrás, el vidrio que lo sostiene.
function espejo(p) {
  const at = crea('path', { class: 'op-atras' }, p), ca = crea('path', { class: 'op-espejo' }, p);
  return (X, Y, R, a, gr = 9) => { const P = []; for (let i = -20; i <= 20; i++) { const y = a * i / 20; P.push([X(hunde(R, y)), Y(y)]); } pon(at, { d: camino(...P, ...P.map(([x, y]) => [x + gr, y]).reverse()) + 'Z' }); pon(ca, { d: camino(...P) }); };
}
/* o: tipo, f y h en cm; K y KY, unidades por cm a lo ancho y a lo alto (estirar lo alto no mueve los cruces);
   CX, EJE; x0 y x1, hasta dónde llegan los rayos; abre, media altura de la lente o del espejo; ry, la franja donde se ven. */
function banco(capa, o) {
  const { tipo, f, h, K, KY = K, CX, EJE, x0, x1, abre, objeto = 'vela' } = o, id = 'op' + ++cuantas, q = tipo === 'lente' ? 1 : -1, R = 2 * f;
  const X = x => CX + K * x, Y = y => EJE - KY * y, FIN = q > 0 ? (x1 - CX) / K : (CX - x0) / K, [ya, yb] = o.ry || [EJE - KY * abre - 60, EJE + KY * abre + 60];
  const g = crea('g', { mask: orilla(luces(capa, id), id, x0, x1, ya, yb) }, capa);
  linea(g, x0, EJE, x1, EJE, 'op-eje');
  if (tipo === 'lente') vidrio(g, X(0), EJE, abre * KY, f, o.grueso); else espejo(g)(X, Y, R, abre);
  const luz = crea('g', { class: o.resp ? 'op-resp' : null }, g), obj = crea('g', {}, g), nom = crea('g', {}, g);
  // F y 2F de los dos lados de la lente; F y C del lado del centro del espejo
  const marca = (x, s, dx, dy, circulo) => { if (X(x) < x0 + 4 || X(x) > x1 - 4) return; if (circulo) crea('circle', { cx: X(x), cy: EJE, r: o.punto || 4.8, class: 'op-foco' }, g); else linea(g, X(x), EJE - 8, X(x), EJE + 8, 'op-marca'); if (o.marcas !== false) rotulo(nom, X(x) + dx, EJE + dy, s, 'op-t op-t--foco'); };
  const F1 = Math.abs(f);
  if (tipo === 'lente') for (const s of [-1, 1]) { marca(s * F1, 'F', s < 0 ? 0 : 14, s < 0 ? 34 : -16, true); if (o.dobles !== false) marca(2 * s * F1, '2F', s < 0 ? 0 : 7, s < 0 ? 34 : -18, false); }
  else { marca(-f, 'F', f > 0 ? 0 : 14, f > 0 ? -14 : -16, true); marca(-R, 'C', f > 0 ? 0 : 14, f > 0 ? 34 : -16, true); }
  const prol = [0, 1, 2].map(() => crea('line', { class: 'op-prol' }, luz)), ray = [0, 1, 2].map(() => crea('path', { class: 'op-rayo' }, luz)), sig = [0, 1, 2].map(() => crea('line', { class: 'op-rayo op-rayo--sigue' }, luz)), pts = [0, 1, 2, 3, 4, 5].map(() => punta(luz));
  const cosa = objeto === 'letra' ? letraA : p => vela(p, id), im = cosa(luz), ob = cosa(obj), alto = objeto === 'letra' ? 1 : 7;
  const cual = o.numeros ? [1, 2, 3].map(n => { const c = crea('g', { class: 'op-cual' }, luz); crea('circle', { r: 12.5 }, c); const t = crea('text', { y: 6, 'text-anchor': 'middle' }, c); t.textContent = n; return c; }) : [];
  // Los rayos que salen de la punta: [altura a la que llega al plano, cuánto sube por cada cm que avanza al salir]
  function rayos(d) {
    const { di, M } = imagen(f, d), L = [[h, -h / f], ...(Number.isFinite(di) ? [[M * h, 0]] : [])];
    if (tipo === 'lente') L.splice(1, 0, [0, -h / d]);
    else if (Math.abs(d - R) > 1e-6) L.push([-h * R / (d - R), h / (d - R)]);
    const V = L.filter(([y]) => Math.abs(y) <= abre);
    if (tipo === 'espejo' && V.length < 3) V.push([0, -h / d]);
    return V.slice(0, o.cuantos || 3);
  }
  function pinta(d, { conImagen = true, conRayos = true } = {}) {
    const { di, M } = imagen(f, d), real = di > 0 && Number.isFinite(di), T = [X(-d), Y(h)], V = conRayos ? rayos(d) : [];
    pon(ob.g, { transform: `translate(${X(-d)} ${EJE}) scale(${KY * h / alto * (o.ancha || 1)} ${-KY * h / alto})` });
    const ve = conImagen && Number.isFinite(di) && Math.abs(di) < 400;
    pon(im.g, { display: ve ? null : 'none', class: real ? null : 'op-virtual', transform: ve ? `translate(${X(q * di)} ${EJE}) scale(${KY * h / alto * Math.abs(M) * (o.ancha || 1)} ${-KY * h / alto * M})` : null });
    for (let i = 0; i < 3; i++) {
      const r = V[i];
      if (cual[i]) ver(cual[i], !!r);
      if (!r) { for (const n of [ray[i], sig[i], prol[i], pts[2 * i], pts[2 * i + 1]]) quita(n); continue; }
      // donde pega de verdad: en el arco, no en el plano
      let xs = 0, ys = r[0]; if (tipo === 'espejo') for (let k = 0; k < 4; k++) { xs = hunde(R, ys); ys = h + (r[0] - h) * (xs + d) / d; }
      const tP = q * xs, m = Number.isFinite(di) ? (M * h - ys) / (di - tP) : r[1], en = t => [X(q * t), Y(ys + m * (t - tP))];
      const P = [X(xs), Y(ys)], llega = real && di < FIN, B = en(llega ? di : FIN), Z = en(o.numeros ? Math.min(FIN, di + 3.6) : FIN);
      pon(ray[i], { display: null, d: camino(T, P, B) });
      if (llega) pon(sig[i], { display: null, x1: B[0], y1: B[1], x2: Z[0], y2: Z[1] }); else quita(sig[i]);
      if (!real && Number.isFinite(di) && conImagen) { const I = en(Math.max(di, -400)); pon(prol[i], { display: null, x1: P[0], y1: P[1], x2: I[0], y2: I[1] }); } else quita(prol[i]);
      if (o.puntas === false) { quita(pts[2 * i]); quita(pts[2 * i + 1]); } else {
        if (Math.abs(T[0] - P[0]) > 60) enRayo(pts[2 * i], T, P, cual[i] ? .62 : .55); else quita(pts[2 * i]);
        enRayo(pts[2 * i + 1], P, en(Math.min(llega ? di : FIN, 16) * .52), 1);
      }
      if (cual[i]) { const k = tipo === 'lente' ? .8 : i === 2 ? .8 : .4; pon(cual[i], { transform: `translate(${r1(T[0] + (P[0] - T[0]) * k)} ${r1(T[1] + (P[1] - T[1]) * k)})` }); }
    }
  }
  return { g, X, Y, FIN, q, pinta, luz, flamea: t => { ob.flamea(t); im.flamea(t); } };
}
// La lente vista de canto: convergente, gruesa en medio; divergente, delgada en medio.
function vidrio(p, x, y, H, f, grueso = 12.5) {
  const t = grueso, r = (H * H + t * t) / (2 * t);
  return crea('path', { class: 'op-vidrio', d: f > 0
    ? `M${x} ${y - H}A${r} ${r} 0 0 1 ${x} ${y + H}A${r} ${r} 0 0 1 ${x} ${y - H}Z`
    : `M${x - t - 3} ${y - H}H${x + t + 3}A${r} ${r} 0 0 0 ${x + t + 3} ${y + H}H${x - t - 3}A${r} ${r} 0 0 0 ${x - t - 3} ${y - H}Z` }, p);
}
// La que cambia de forma: c = 1, gruesa en medio; 0, un vidrio plano; −1, delgada en medio.
function vidrioVivo(p) {
  const n = crea('path', { class: 'op-vidrio' }, p);
  return (x, y, H, c, g = 11) => { const D = [], I = []; for (let i = -12; i <= 12; i++) { const u = i / 12, t = 3 + g * (c > 0 ? c * (1 - u * u) : -c * u * u); D.push([x + t, y + H * u]); I.unshift([x - t, y + H * u]); } pon(n, { d: camino(...D, ...I) + 'Z' }); };
}
// 1/f = 1/dₒ + 1/dᵢ, con sus números; el centro de la primera fracción va en x.
function ecuacion(capa, x, y, f) {
  const g = crea('g', {}, capa);
  const fr = (cx, c = '') => { const n = rotulo(g, cx, y - 10, '1', 'op-num' + c), l = linea(g, cx - 25, y, cx + 25, y, 'op-raya' + c), d = rotulo(g, cx, y + 28, '', 'op-num' + c); return { d, ver: s => [n, l, d].forEach(q => ver(q, s)) }; };
  const a = fr(x), b = fr(x + 92), mas = rotulo(g, x + 142, y + 9, '+', 'op-num'), c = fr(x + 200, ' op-busca'), cero = rotulo(g, x + 178, y + 9, '0', 'op-num op-busca');
  rotulo(g, x + 46, y + 9, '=', 'op-num'); a.d.textContent = num(f);
  return (d, di) => { b.d.textContent = num(d); const no = !Number.isFinite(di); c.ver(!no); ver(cero, no); mas.textContent = di < 0 ? '−' : '+'; if (!no) c.d.textContent = num(Math.abs(di)); };
}

const medio = d => Math.round(d * 2) / 2;
// Lo que se escribe para una distancia que va en medio: el medio centímetro más cercano, sin decir «en el foco» si no está.
const cual = (f, d) => d === f ? d : medio(d) === f ? f + (d > f ? .5 : -.5) : medio(d);
const MED = {
  lente: {
    tele: { K: 10, CX: 500, EJE: 292, x0: 40, x1: 970, ry: [130, 462], yc: 470, yv: 496, caja: [0, 0, 1000, 562.5] },
    lee: { K: 10, CX: 500, EJE: 292, x0: 40, x1: 970, ry: [130, 462], yc: 470, yv: 496, caja: [30, 128, 940, 386] },
    cel: { K: 6.1, KY: 9.6, CX: 262, EJE: 190, x0: 6, x1: 554, ry: [20, 352], yc: 362, yv: 392, grueso: 9, letra: 1.2, caja: [0, 24, 560, 384] },
    lado: { K: 6, KY: 14, CX: 200, EJE: 180, x0: 4, x1: 396, ry: [8, 352], yc: 372, yv: 398, grueso: 11, caja: [0, 0, 400, 412] }
  },
  espejo: {
    tele: { K: 15, CX: 770, EJE: 290, x0: 40, x1: 970, ry: [112, 462], yc: 470, yv: 496, caja: [0, 0, 1000, 562.5] },
    lee: { K: 15, CX: 770, EJE: 290, x0: 40, x1: 970, ry: [112, 462], yc: 470, yv: 496, caja: [30, 112, 940, 402] },
    cel: { K: 9.4, KY: 11, CX: 436, EJE: 178, x0: 6, x1: 554, ry: [24, 330], yc: 340, yv: 370, letra: 1.2, caja: [0, 24, 560, 362] },
    lado: { K: 8.6, KY: 15.6, CX: 354, EJE: 180, x0: 4, x1: 396, ry: [4, 356], yc: 374, yv: 402, caja: [0, 0, 400, 416] }
  }
};
/* El banco con su asa: la vela se arrastra; se detiene en las distancias que se calculan a mano. En data-o: lado (la
   mitad de la pantalla), f, d, h, abre, min, max, numeros, cotas (las letras en vez de los números), y cualquier medida. */
function conVela(tipo, base) {
  const med = (m, e) => ({ ...MED[tipo][e.lado ? 'lado' : m], ...(e.lado && tipo === 'espejo' && e.f < 0 ? { CX: 284 } : {}), ...(e.med || {}) });
  const uno = e => ({ ...base, ...e });
  return {
    inicio: { f: 10, d: 30, ...base },
    caja: (m, e) => med(m, e).caja,
    arma: (capa, e0, m) => {
      const G = med(m, e0), { f, h, abre, min, max } = uno(e0), B = banco(capa, { ...G, ...e0, tipo, f, h, abre }), le = G.letra || 1, c1 = cota(capa, le), gi = crea('g', { class: e0.resp ? 'op-resp' : null }, capa), c2 = cota(gi, le);
      const ec = m === 'tele' && !e0.lado && !e0.sinEcuacion ? ecuacion(capa, 720, 78, f) : null, ky = G.KY || G.K;
      // las alturas, cuando se piden: hₒ y hᵢ junto a cada vela
      const ho = e0.alturas && rotulo(capa, 0, 0, 'h_o', 'op-t'), hi = e0.alturas && rotulo(gi, 0, 0, 'h_i', 'op-t');
      let t = 0;
      return {
        pinta: e => {
          const d = e.d, { di, M } = imagen(f, d), dn = cual(f, d), dj = imagen(f, dn).di, so = e0.letras ? 'd_o' : `d_o = ${num(dn)} cm`, si = e0.letras ? 'd_i' : `d_i = ${num(dj)} cm`;
          B.pinta(d);
          if (ec) ec(dn, dj);
          if (ho) { pon(ho, { x: B.X(-d) - ky * h * .115 - 16, y: B.Y(h / 2) + 7 }); const ve = Number.isFinite(di) && B.X(B.q * di) > G.x0 && B.X(B.q * di) < G.x1; ver(hi, ve); if (ve) pon(hi, { x: B.X(B.q * di) + (tipo === 'lente' ? 1 : -1) * (ky * h * .115 * Math.abs(M) + 15), y: B.Y(M * h / 2) + 7 }); }
          if (e0.sinCotas) return;
          if (!Number.isFinite(di)) { c1(B.X(-d), G.CX, G.yc, so, { lado: -1 }); c2(0, 0, 0, ''); return; }
          if (tipo === 'lente') {
            c1(B.X(-d), G.CX, G.yc, so, { lado: di < 0 ? 1 : -1, bajo: (e.lado || m === 'cel') && di > 0 ? -1 : 0 });
            if (di < 0) { const s = Math.max(B.X(di), G.x0); c2(s, G.CX, G.yv, si, { sale: B.X(di) < G.x0 ? -1 : 0, lado: s > 130 * le ? -1 : 1 }); }
            else c2(G.CX, Math.min(B.X(di), G.x1), G.yc, si, { sale: B.X(di) > G.x1 ? 1 : 0, bajo: e.lado || m === 'cel' ? 1 : 0 });
          } else {
            c1(B.X(-d), G.CX, G.yc, so, { lado: di > 0 ? 1 : -1 });
            // en el espejo, la imagen real queda del lado de la vela: su cota va en el segundo renglón
            if (di > 0) c2(Math.max(B.X(-di), G.x0), G.CX, G.yv, si, { sale: B.X(-di) < G.x0 ? -1 : 0, lado: -1 });
            else { const z = Math.min(B.X(-di), G.x1), justo = z - G.CX < si.length * 9.4 * le + 18; c2(G.CX, z, justo ? G.yv : G.yc, si, { sale: B.X(-di) > G.x1 ? 1 : 0, lado: -1 }); }
          }
        },
        corre: (e, seg) => { t += seg; B.flamea(t); return true; },
        asas: [{ nombre: 'La vela', en: e => [B.X(-e.d), G.EJE + BAJO], dicho: e => `a ${num(cual(f, e.d))} centímetros. ${dicho(f, cual(f, e.d))}`, r: 12, zona: { x: -22, y: -ky * h - BAJO, width: 44, height: ky * h + 28 },
          mueve: (e, x) => ({ d: imana(clamp((G.CX - x) / G.K, min, max), base.imanes, .4) }), suelta: e => ({ d: medio(e.d) }), pasa: (e, s, k) => ({ d: clamp(medio(e.d) + (k === 'ArrowLeft' || k === 'ArrowUp' ? .5 : -.5), min, max) }) }]
      };
    },
    dice: e => { const d = cual(e.f, e.d), { di, M } = imagen(e.f, d), no = !Number.isFinite(di); return { estado: dicho(e.f, d), objeto: `d<sub>o</sub> = ${num(d)} cm`, imagen: no ? 'no hay imagen' : `d<sub>i</sub> = ${num(di)} cm`, aumento: no ? '' : `M = ${num(M, 2)}` }; },
    todos: e => { const { min, max } = uno(e); return [40, 30, 20, 15, 13.5, 10, 9.5, 5].filter(d => d >= min && d <= max).map(d => ({ ...e, d })); },
    guion: { de: e => e.d, pone: d => ({ d }), pasos: [[30, 0, 1800], [20, 2200, 1800], [15, 1700, 1800], [10, 1700, 2200], [5, 1700, 2600], [30, 2600, 0]] }
  };
}
const IMANES = [5, 10, 15, 20, 30, 40];

/* ---------- Un espejo que se dobla: c = 1 es cóncavo con R = 20 cm; 0, plano; −1, convexo ---------- */
const RADIO = c => Math.abs(c) < .004 ? Infinity : 20 / c;
// El rayo que llega paralelo al eje a la altura y, y rebota en una curva: ahí, la normal n (unitaria) → hacia dónde sale
const rebota = ([nx, ny]) => [1 - 2 * nx * nx, -2 * nx * ny];
const NORMAL = (R, x, y) => { if (!Number.isFinite(R)) return [-1, 0]; const a = -R - x, b = -y, l = Math.hypot(a, b); return [a / l, b / l]; };
// Los puntos de luz que recorren un camino quebrado: todos salen juntos.
function marcha(p, n, r = 4.6) {
  const D = Array.from({ length: n }, () => crea('circle', { r, class: 'op-luz' }, p));
  return (P, s0, cada) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    D.forEach((c, i) => { const s = s0 - i * cada; if (s < 0 || s >= L[L.length - 1]) return quita(c); let k = 1; while (L[k] < s) k++; const u = (s - L[k - 1]) / (L[k] - L[k - 1]); pon(c, { display: null, cx: r1(P[k - 1][0] + (P[k][0] - P[k - 1][0]) * u), cy: r1(P[k - 1][1] + (P[k][1] - P[k - 1][1]) * u) }); }); };
}
const DOBLA = {
  tele: { K: 20, CX: 560, EJE: 282, x0: 40, x1: 975, a: 9, ys: [6, 4, 2], yc: 476, yv: 500, ry: [132, 470], caja: [0, 0, 1000, 562.5] },
  lee: { K: 20, CX: 560, EJE: 282, x0: 40, x1: 975, a: 9, ys: [6, 4, 2], yc: 482, yv: 510, ry: [84, 474], caja: [30, 84, 950, 440] },
  cel: { K: 13, CX: 280, EJE: 150, x0: 6, x1: 554, a: 9, ys: [6, 4, 2], yc: 288, yv: 322, letra: 1.2, ry: [8, 284], caja: [0, 14, 560, 328] }
};
const dobla = {
  inicio: { c: 1 },
  caja: m => DOBLA[m].caja,
  arma: (capa, e0, m) => {
    const { K, CX, EJE, x0, x1, a, ys, yc, yv, letra: le, ry } = DOBLA[m], id = 'op' + ++cuantas, g = crea('g', { mask: orilla(crea('defs', {}, capa), id, x0, x1, ...ry) }, capa), X = x => CX + K * x, Y = y => EJE - K * y, TODOS = [...ys, ...ys.map(y => -y)], S = 20 - Math.sqrt(400 - a * a);
    linea(capa, x0, EJE, x1, EJE, 'op-eje');
    const rs = TODOS.map(() => ({ pr: crea('line', { class: 'op-prol' }, g), en: crea('path', { class: 'op-rayo' }, g), si: crea('line', { class: 'op-rayo op-rayo--sigue' }, g), a: punta(g), b: punta(g), l: marcha(g, 3) })), es = espejo(capa);
    const foco = crea('circle', { r: 5.4, class: 'op-foco', cy: EJE }, capa), cen = crea('circle', { r: 5.4, class: 'op-foco', cy: EJE }, capa), dl = m === 'cel' ? -8 : 34, tf = rotulo(capa, 0, EJE + dl, 'F', 'op-t op-t--foco'), tc = rotulo(capa, 0, EJE + dl, 'C', 'op-t op-t--foco'), cf = cota(capa, le), cr = cota(capa, le);
    let t = 0, caminos = [];
    const luz = () => caminos.forEach((P, i) => rs[i].l(P, (t * 300) % 1020 , 340));
    return {
      pinta: e => {
        const c = e.c, R = RADIO(c), F = -R / 2; es(X, Y, R, a, 10); caminos = [];
        TODOS.forEach((y, i) => {
          const x = hunde(R, y), P = [X(x), Y(y)], [dx, dy] = rebota(NORMAL(R, x, y)), largo = (X(x) - x0) / K / Math.max(-dx, .05), q = rs[i];
          // hasta el eje, el rayo; después de cruzarlo, tenue; en el convexo, su prolongación hasta el eje
          const corte = Math.abs(dy) > 1e-6 ? -y / dy : Infinity, al = s => [X(x + dx * s), Y(y + dy * s)], cruza = corte > 0 && corte < largo, B = al(cruza ? corte : largo), Z = al(largo);
          pon(q.en, { d: camino([x0, Y(y)], P, B) });
          if (cruza) pon(q.si, { display: null, x1: B[0], y1: B[1], x2: Z[0], y2: Z[1] }); else quita(q.si);
          if (corte < 0) { const I = al(corte); if (I[0] < 1400) pon(q.pr, { display: null, x1: P[0], y1: P[1], x2: Math.min(I[0], 1400), y2: I[1] }); else pon(q.pr, { display: null, x1: P[0], y1: P[1], x2: al(-(x1 - P[0]) / K / -dx)[0], y2: al(-(x1 - P[0]) / K / -dx)[1] }); } else quita(q.pr);
          enRayo(q.a, [x0, Y(y)], P, .34); enRayo(q.b, P, al(m === 'cel' ? 6 : 5.4), 1);
          caminos.push([[x0, Y(y)], P, Z]);
        });
        const dentro = x => X(x) > x0 + 6 && X(x) < x1 - 6, hay = Number.isFinite(R), lado = c > 0 ? -1 : 1;
        for (const [n, tx, x] of [[foco, tf, F], [cen, tc, -R]]) { const si = hay && dentro(x); ver(n, si); ver(tx, si); if (si) { pon(n, { cx: X(x) }); pon(tx, { x: X(x) }); } }
        const orill = x => clamp(X(x), x0, x1);
        if (hay) { cf(orill(F), CX, yc, 'f', { sale: dentro(F) ? 0 : lado }); cr(orill(-R), CX, yv, 'R', { sale: dentro(-R) ? 0 : lado }); } else { cf(0, 0, 0, ''); cr(0, 0, 0, ''); }
        luz();
      },
      corre: (e, seg) => { t += seg; luz(); return true; },
      asas: [{ nombre: 'La orilla del espejo', en: e => [X(hunde(RADIO(e.c), a)), Y(a)], dicho: e => DOBLADO(e.c), r: 13,
        mueve: (e, x) => { const s = clamp((CX - x) / K, -S, S); return { c: imana(clamp(20 * 2 * s / (a * a + s * s), -1, 1), [-1, 0, 1], .06) }; }, pasa: (e, s, k) => ({ c: clamp(r1(e.c + (k === 'ArrowLeft' || k === 'ArrowUp' ? .1 : -.1)), -1, 1) }) }]
    };
  },
  dice: e => ({ estado: DOBLADO(e.c) }),
  todos: e => [1, 0, -1].map(c => ({ ...e, c })),
  guion: { de: e => e.c, pone: c => ({ c }), pasos: [[1, 0, 3800], [0, 2200, 1600], [-1, 2200, 3800], [1, 3600, 0]] }
};
const DOBLADO = c => c > .03 ? 'Cóncavo: los junta en el foco.' : c < -.03 ? 'Convexo: los separa.' : 'Plano: ni los junta ni los separa.';

/* ---------- Un espejo y una lente que se doblan a la vez, con un solo mando ---------- */
const juntan = {
  inicio: { c: 1 },
  caja: (m, e) => [0, 0, 400, e.fijo ? 372 : 412],
  arma: (capa, e0) => {
    const K = 13, a = 6.4, CXe = 268, CXl = 200, E1 = 92, E2 = 280, x0 = 6, x1 = 394, ys = [4.4, 1.6, -1.6, -4.4], RY = 392, defs = luces(capa, 'op' + ++cuantas), id = 'op' + cuantas;
    linea(capa, x0, E1, x1, E1, 'op-eje'); linea(capa, x0, E2, x1, E2, 'op-eje');
    const es = espejo(capa), vi = vidrioVivo(capa), A = [[0, 184], [204, 372]].map((r, i) => { const g = crea('g', { mask: orilla(defs, id + 'ab'[i], x0, x1, ...r) }, capa); return ys.map(() => ({ pr: crea('line', { class: 'op-prol' }, g), en: crea('path', { class: 'op-rayo' }, g), si: crea('line', { class: 'op-rayo op-rayo--sigue' }, g), b: punta(g) })); });
    const f1 = crea('circle', { r: 4.8, cy: E1, class: 'op-foco' }, capa), f2 = crea('circle', { r: 4.8, cy: E2, class: 'op-foco' }, capa), n1 = rotulo(capa, 392, E1 - 58, '', 'op-t op-t--nombre', { 'text-anchor': 'end' }), n2 = rotulo(capa, x0, E2 - 67, '', 'op-t op-t--nombre', { 'text-anchor': 'start' });
    const t1 = rotulo(capa, 0, E1 + 30, 'F', 'op-t op-t--foco'), t2 = rotulo(capa, 0, E2 + 30, 'F', 'op-t op-t--foco');
    if (!e0.fijo) { linea(capa, 112, RY, 288, RY, 'op-riel'); rotulo(capa, 86, RY + 7, 'juntan', 'op-t', { 'text-anchor': 'end' }); rotulo(capa, 314, RY + 7, 'separan', 'op-t', { 'text-anchor': 'start' }); }
    return {
      pinta: e => {
        const c = e.c, R = RADIO(c), f = R / 2, X = x => CXe + K * x; es(X, y => E1 - K * y, R, a, 8); vi(CXl, E2, a * K, c, 10);
        ys.forEach((y, i) => {
          const x = hunde(R, y), [dx, dy] = rebota(NORMAL(R, x, y));
          // en el espejo, con la ley de la reflexión; en la lente delgada, hacia su foco
          for (const [q, P, vx, vy, E, fin] of [[A[0][i], [X(x), E1 - K * y], dx, dy, E1, x0], [A[1][i], [CXl, E2 - K * y], 1, Number.isFinite(f) ? -y / f : 0, E2, x1]]) {
            const largo = (fin - P[0]) / K / vx, corte = Math.abs(vy) > 1e-6 ? -y / vy : Infinity, al = s => [P[0] + K * vx * s, P[1] - K * vy * s], cruza = corte > 0 && corte < largo, B = al(cruza ? corte : largo), Z = al(largo);
            pon(q.en, { d: camino([x0, P[1]], P, B) });
            if (cruza) pon(q.si, { display: null, x1: B[0], y1: B[1], x2: Z[0], y2: Z[1] }); else quita(q.si);
            if (corte < 0) { const lim = E === E1 ? (x1 - P[0]) / K / vx : (x0 - P[0]) / K / vx, I = al(Math.max(corte, lim)); pon(q.pr, { display: null, x1: P[0], y1: P[1], x2: I[0], y2: I[1] }); } else quita(q.pr);
            enRayo(q.b, P, al(largo * .3), 1);
          }
        });
        const hay = Number.isFinite(R); for (const [n, t, x] of [[f1, t1, X(-f)], [f2, t2, CXl + K * f]]) { const si = hay && x > x0 + 6 && x < x1 - 6; ver(n, si); ver(t, si); if (si) { pon(n, { cx: x }); pon(t, { x }); } }
        const q = c > .03 ? 0 : c < -.03 ? 2 : 1; escribe(n1, ['cóncavo', 'plano', 'convexo'][q]); escribe(n2, ['convergente', 'plana', 'divergente'][q]);
      },
      asas: [{ nombre: 'La curva del espejo y de la lente', en: e => [200 - 88 * e.c, RY], dicho: e => e.c > .03 ? 'cóncavo y convergente: juntan' : e.c < -.03 ? 'convexo y divergente: separan' : 'planos', r: 12,
        mueve: (e, x) => ({ c: imana(clamp((200 - x) / 88, -1, 1), [-1, 0, 1], .07) }), pasa: (e, s, k) => ({ c: clamp(r1(e.c + (k === 'ArrowLeft' || k === 'ArrowUp' ? .1 : -.1)), -1, 1) }) }]
    };
  },
  guion: { de: e => e.c, pone: c => ({ c }), pasos: [[1, 0, 2600], [-1, 3400, 2600], [1, 3000, 0]] }
};

/* ---------- La esfera de la que sale el espejo: su centro se mueve y el foco va siempre a la mitad ---------- */
const radio = {
  inicio: { R: 40 },
  caja: () => [0, 0, 400, 420],
  arma: capa => {
    const K = 4, V = 372, EJE = 176, esf = crea('circle', { cy: EJE, class: 'op-guia' }, capa); linea(capa, 4, EJE, 396, EJE, 'op-eje');
    const es = espejo(capa), rs = [1, -1].map(() => ({ en: crea('path', { class: 'op-rayo' }, capa), a: punta(capa) })), c1 = cota(capa), c2 = cota(capa), f = crea('circle', { cy: EJE, r: 5.4, class: 'op-foco' }, capa), c = crea('circle', { cy: EJE, r: 5.4, class: 'op-foco' }, capa), tf = rotulo(capa, 0, EJE - 12, 'F', 'op-t op-t--foco'), tc = rotulo(capa, 0, EJE - 8, 'C', 'op-t op-t--foco', { 'text-anchor': 'end' });
    return {
      pinta: ({ R }) => {
        const X = x => V + K * x, Y = y => EJE - K * y, a = R * .6; pon(esf, { cx: X(-R), r: K * R }); es(X, Y, R, a, 8);
        [1, -1].forEach((s, i) => { const y = s * Math.max(R * .32, 7.1), x = hunde(R, y), [dx, dy] = rebota(NORMAL(R, x, y)), k = -y / dy, P = [X(x), Y(y)]; pon(rs[i].en, { d: camino([4, Y(y)], P, [X(x + dx * k), Y(0)]) }); enRayo(rs[i].a, [4, Y(y)], P, .3); });
        pon(f, { cx: X(-R / 2) }); pon(tf, { x: X(-R / 2) }); pon(c, { cx: X(-R) }); pon(tc, { x: X(-R) - 19 });
        c1(X(-R), V, 366, `R = ${num(Math.round(R))} cm`, { lado: -1 }); c2(X(-R / 2), V, 398, `f = ${num(Math.round(R) / 2)} cm`, { lado: -1 });
      },
      asas: [{ nombre: 'C, el centro de la esfera', en: e => [V - K * e.R, EJE], dicho: e => `R = ${num(Math.round(e.R))}, f = ${num(Math.round(e.R) / 2)}`, r: 12, mueve: (e, x) => ({ R: imana(clamp((V - x) / K, 20, 43), [20, 30, 40], .8) }), suelta: e => ({ R: Math.round(e.R) }), pasa: (e, s, k) => ({ R: clamp(Math.round(e.R) + (k === 'ArrowLeft' || k === 'ArrowUp' ? 1 : -1), 20, 43) }) }]
    };
  },
  dice: e => { const R = Math.round(e.R); return { cuenta: `f = <span class="fr"><span class="fr__n">${R}</span><span class="fr__d">2</span></span> = ${num(R / 2)} cm` }; },
  todos: e => [43, 40, 20].map(R => ({ ...e, R })),
  guion: { de: e => e.R, pone: R => ({ R }), pasos: [[40, 0, 1800], [20, 2400, 1600], [30, 1500, 1600], [40, 1500, 0]] }
};

/* ---------- La misma vela frente a un cóncavo, de cerca, y frente a un convexo ---------- */
const dos = {
  inicio: { d: 5 },
  caja: () => [0, 0, 400, 412],
  arma: capa => {
    const G = { tipo: 'espejo', K: 11, CX: 210, x0: 4, x1: 396, h: 5, abre: 7.4, cuantos: 2, dobles: false }, a = banco(capa, { ...G, f: 10, EJE: 150, ry: [4, 206] }), b = banco(capa, { ...G, f: -10, EJE: 340, ry: [228, 410], marcas: false });
    rotulo(capa, 4, 26, 'cóncavo', 'op-t op-t--nombre', { 'text-anchor': 'start' }); rotulo(capa, 396, 262, 'convexo', 'op-t op-t--nombre', { 'text-anchor': 'end' });
    return { pinta: e => { a.pinta(e.d); b.pinta(e.d); } };
  }
};

/* ---------- El banco chiquito de la tabla ---------- */
const fila = {
  inicio: { d: 30 },
  caja: () => [0, 0, 176, 54],
  arma: (capa, e0) => {
    const b = banco(capa, { tipo: 'lente', f: 10, h: 6, K: 2.6, CX: 84, EJE: e0.d < 10 ? 35 : 19, x0: 2, x1: 174, abre: 7, ry: [-6, 60], marcas: false, dobles: false, punto: 2, grueso: 3.6, puntas: false, cuantos: 2, ancha: 1.7 });
    return { pinta: e => b.pinta(e.d, { conRayos: e.d === 10 }) };
  }
};

/* ---------- La esfera contra la parábola: arriba, media esfera; abajo, media parábola del mismo foco ---------- */
const curva = {
  inicio: { y: 9 },
  caja: () => [0, 0, 460, 412],
  arma: (capa, e0, m) => {
    const K = 17, V = 404, EJE = 206, a = 11.6, R = 20, X = x => V + K * x, Y = y => EJE - K * y, p = y => -y * y / 40;
    linea(capa, 4, EJE, 456, EJE, 'op-eje');
    const E = [], P = []; for (let i = 0; i <= 24; i++) { const y = a * i / 24; E.push([X(hunde(R, y)), Y(y)]); P.push([X(p(y)), Y(-y)]); }
    for (const C of [E, P]) { crea('path', { d: camino(...C, ...C.map(([x, y]) => [x + 10, y]).reverse()) + 'Z', class: 'op-atras' }, capa); }
    // el rayo que llega a la altura y: arriba, en la esfera; abajo, en la parábola. Regresa el punto donde pega y donde cruza el eje
    const sale = (y, arriba) => { const x = arriba ? hunde(R, y) : p(y), yy = arriba ? y : -y, n = arriba ? NORMAL(R, x, y) : (() => { const l = Math.hypot(1, yy / 20); return [-1 / l, -yy / 20 / l]; })(), [dx, dy] = rebota(n), k = -yy / dy; return { P: [X(x), Y(yy)], C: [X(x + dx * k), EJE], cm: -(x + dx * k) }; };
    for (let y = 1.5; y <= 10.6; y += 1.5) for (const s of [true, false]) { const q = sale(y, s); crea('path', { d: camino([4, q.P[1]], q.P, q.C), class: 'op-rayo op-rayo--fino' }, capa); }
    crea('path', { d: camino(...E), class: 'op-espejo' }, capa); crea('path', { d: camino(...P), class: 'op-espejo' }, capa);
    const r = [true, false].map(() => ({ n: crea('path', { class: 'op-rayo op-rayo--manda' }, capa), a: punta(capa), c: crea('circle', { r: 5, class: 'op-luz' }, capa) }));
    crea('circle', { cx: X(-10), cy: EJE, r: 5.4, class: 'op-foco' }, capa);
    rotulo(capa, X(-10), EJE + 34, 'F', 'op-t op-t--foco'); rotulo(capa, 456, 34, 'esfera', 'op-t op-t--nombre', { 'text-anchor': 'end' }); rotulo(capa, m === 'cel' ? 464 : 456, 394, 'parábola', 'op-t op-t--nombre', { 'text-anchor': 'end' });
    void e0;
    return {
      pinta: ({ y }) => [true, false].forEach((s, i) => { const q = sale(y, s), I = [4, q.P[1]]; pon(r[i].n, { d: camino(I, q.P, q.C) }); enRayo(r[i].a, I, q.P, .42); pon(r[i].c, { cx: q.C[0], cy: q.C[1] }); }),
      asas: [{ nombre: 'La altura del rayo', en: e => [40, Y(e.y)], dicho: e => `a ${num(e.y)} centímetros del eje`, r: 12, mueve: (e, x, yy) => ({ y: clamp((EJE - yy) / K, 1, 11) }), pasa: (e, s) => ({ y: clamp(r1(e.y + s * .5), 1, 11) }) }]
    };
  },
  dice: e => { const n = hunde(20, e.y), [dx, dy] = rebota(NORMAL(20, n, e.y)); return { esfera: `${(-(n - dx * e.y / dy)).toFixed(1).replace('.0', '')} cm` }; },
  todos: e => [1, 4, 8, 11].map(y => ({ ...e, y })),
  guion: { de: e => e.y, pone: y => ({ y }), pasos: [[9, 0, 1600], [2, 3200, 2200], [10.6, 3600, 1800], [7, 1800, 0]] }
};

/* ---------- El telescopio de Cassegrain: el grande, parábola con foco a 22; el espejito, hipérbola con un foco ahí y el
   otro 5 detrás. Los puntos de luz salen juntos y llegan juntos: eso hacen esas dos curvas. ---------- */
const TELES = {
  tele: { K: 15.4, V: 700, EJE: 324, caja: [0, 0, 1000, 562.5], x0: 60 }, lee: { K: 19, V: 742, EJE: 312, caja: [70, 84, 880, 456], x0: 90 },
  cel: { K: 13.4, V: 428, EJE: 168, caja: [0, 0, 560, 336], x0: 4 }
};
const telescopio = {
  inicio: { t: 0 },
  caja: m => TELES[m].caja,
  arma: (capa, e0, m) => {
    const { K, V, EJE, x0 } = TELES[m], X = x => V + K * x, Y = y => EJE - K * y, gde = y => -y * y / 88, chi = y => -8.5 - 6.5 * Math.sqrt(1 + y * y / 140), ALT = [10, 8.2, 6.4, 4.6], gr = m === 'cel' ? 8 : 11;
    linea(capa, x0, EJE, X(8.6), EJE, 'op-eje');
    // el tubo
    for (const s of [1, -1]) linea(capa, X(-24.5), Y(s * 11.7), X(1.4), Y(s * 11.7), 'op-tubo');
    for (const s of [1, -1]) { const C = []; for (let i = 0; i <= 16; i++) { const y = 2 + 9 * i / 16; C.push([X(gde(y)), Y(s * y)]); } crea('path', { d: camino(...C, ...C.map(([x, y]) => [x + gr, y]).reverse()) + 'Z', class: 'op-atras' }, capa); crea('path', { d: camino(...C), class: 'op-espejo' }, capa); }
    const H = []; for (let i = -12; i <= 12; i++) { const y = 3.7 * i / 12; H.push([X(chi(y)), Y(y)]); } crea('path', { d: camino(...H, [X(-17), Y(3.7)], [X(-17), Y(-3.7)]) + 'Z', class: 'op-atras' }, capa); crea('path', { d: camino(...H), class: 'op-espejo' }, capa);
    // la cámara, con su sensor en el segundo foco
    crea('path', { d: `M${X(5)} ${Y(1.9)}H${X(8)}V${Y(-1.9)}H${X(5)}Z`, class: 'op-camara' }, capa); linea(capa, X(5), Y(1.5), X(5), Y(-1.5), 'op-espejo');
    const caminos = [];
    for (const s of [1, -1]) for (const y0 of ALT) {
      const y = s * y0, P = [gde(y), y]; let a = 0, b = 1; const en = k => [P[0] + (-22 - P[0]) * k, y * (1 - k)];
      for (let i = 0; i < 40; i++) { const k = (a + b) / 2, [x, yy] = en(k); if (x > chi(yy)) a = k; else b = k; }
      const Q = en(a), L = [[x0, Y(y)], [X(P[0]), Y(y)], [X(Q[0]), Y(Q[1])], [X(5), EJE]];
      linea(capa, L[2][0], L[2][1], X(-22), EJE, 'op-prol op-prol--fina'); crea('path', { d: camino(...L), class: 'op-rayo' }, capa); caminos.push(L);
    }
    caminos.forEach(L => { enRayo(punta(capa), L[0], L[1], .3); }); enRayo(punta(capa), caminos[0][1], caminos[0][2], .42); enRayo(punta(capa), caminos[4][1], caminos[4][2], .42);
    crea('circle', { cx: X(-22), cy: EJE, r: 5, class: 'op-foco' }, capa); rotulo(capa, X(-22), EJE + 32, 'F', 'op-t op-t--foco');
    const nombre = (x, y, s, a = 'middle') => rotulo(capa, X(x), Y(y), s, 'op-t op-t--nombre', { 'text-anchor': a });
    if (m === 'cel') { nombre(1.6, 9.2, 'parábola', 'start'); nombre(8.6, 2.9, 'cámara', 'end'); } else { nombre(1.6, 9.6, 'parábola', 'start'); nombre(6.5, 2.9, 'cámara'); }
    linea(capa, X(-22.3), Y(3.4), X(-17.15), Y(3.4), 'op-guia op-guia--fina'); pon(nombre(-22.7, 3.4, 'hipérbola', 'end'), { y: Y(3.4) + (m === 'cel' ? 8 : 6) });
    const luz = caminos.map(() => marcha(capa, 3)), LARGO = caminos[0].reduce((s, p, i, A) => i ? s + Math.hypot(p[0] - A[i - 1][0], p[1] - A[i - 1][1]) : 0, 0), CADA = LARGO / 2;
    let t = .9; const mide = () => caminos.forEach((L, i) => luz[i](L, (t * (m === 'cel' ? 170 : 240)) % CADA + 2 * CADA, CADA));
    return { pinta: mide, corre: (e, seg) => { t += seg; mide(); return true; } };
  }
};

/* ---------- Una hoja que atrapa la imagen: si está donde se juntan los rayos, se ve; si no, sale borrosa ---------- */
const HOJA = {
  tele: { K: 12, CX: 322, EJE: 300, caja: [0, 0, 1000, 562.5], x0: 40, x1: 940, ry: [140, 492] }, lee: { K: 12, CX: 322, EJE: 292, caja: [30, 128, 940, 352], x0: 40, x1: 940, ry: [118, 480] },
  cel: { K: 8, CX: 156, EJE: 150, caja: [0, 14, 560, 290], x0: 4, x1: 552, ry: [8, 302] }, lado: { K: 7.2, CX: 122, EJE: 98, caja: [0, 0, 400, 400], x0: 4, x1: 396, ry: [0, 196] }
};
const hojaDe = e => { const { di } = imagen(10, e.d); return di < 0 ? -1 : Math.abs(e.x - di) < Math.max(.7, di * .03) ? 1 : 0; };
const pantalla = {
  inicio: { d: 15, x: 12 },
  caja: (m, e) => HOJA[e.lado ? 'lado' : m].caja,
  arma: (capa, e0, m) => {
    const { K, CX, EJE, x0, x1, ry } = HOJA[e0.lado ? 'lado' : m], f = 10, h = 4.6, a = 7.4, X = x => CX + K * x, Y = y => EJE - K * y, id = 'op' + ++cuantas, defs = luces(capa, id), g = crea('g', { mask: orilla(defs, id, x0, x1, ...ry) }, capa);
    // la hoja, vista un poco de lado: se aprieta a lo ancho y se inclina
    const AN = 5.2, AL = 10.8, SK = -16, fil = crea('filter', { id: id + '-b', x: '-1.5', y: '-1', width: '4', height: '3' }, defs), bl = crea('feGaussianBlur', { stdDeviation: 0 }, fil), cp = crea('clipPath', { id: id + '-h' }, defs); crea('rect', { x: -AN * K, y: -AL * K, width: 2 * AN * K, height: 2 * AL * K }, cp);
    linea(g, x0, EJE, x1, EJE, 'op-eje'); const ho = crea('g', {}, g); vidrio(g, X(0), EJE, a * K, f, K); for (const s of [-1, 1]) { crea('circle', { cx: X(s * f), cy: EJE, r: 4.8, class: 'op-foco' }, g); rotulo(g, X(s * f), s > 0 ? EJE - 16 : EJE + 32, 'F', 'op-t op-t--foco'); }   // la de la derecha, arriba: por abajo pasan los rayos
    const mn = crea('radialGradient', { id: id + '-mn' }, defs); for (const [o, q] of [[0, 1], [.55, .9], [1, 0]]) crea('stop', { offset: o, 'stop-color': '#ee9a3a', 'stop-opacity': q }, mn);
    crea('rect', { x: -AN * K, y: -AL * K, width: 2 * AN * K, height: 2 * AL * K, class: 'op-hoja' }, ho); const den = crea('g', { 'clip-path': `url(#${id}-h)` }, ho), man = crea('ellipse', { fill: `url(#${id}-mn)`, class: 'op-mancha', cx: 0 }, den), im = crea('g', { filter: `url(#${id}-b)` }, den), vi = vela(im, id);
    const ray = [0, 1, 2].map(() => crea('path', { class: 'op-rayo' }, g)), pts = [0, 1, 2].map(() => punta(g)), pr = [0, 1, 2].map(() => crea('line', { class: 'op-prol' }, g)), v = vela(g, id);
    let t = 0;
    return {
      pinta: e => {
        const { di, M } = imagen(f, e.d), x = e.x, S = [X(x), EJE];
        pon(v.g, { transform: `translate(${X(-e.d)} ${EJE}) scale(${K * h / 7} ${-K * h / 7})` });
        // cada punto de la vela da una mancha de radio a·|1 − x/dᵢ|, con su centro en el rayo que pasa por el centro de la lente
        const r = a * Math.abs(1 - x / di), al = h * x / e.d, luz = clamp(1.2 / (1 + (r / 1.6) ** 2) - .06, 0, 1);
        pon(ho, { transform: `translate(${S[0]} ${S[1]}) skewY(${SK}) scale(.62 1)` }); pon(im, { transform: `scale(${r1(K * al / 7 * 10) / 10} ${r1(K * al / 7 * 10) / 10})`, opacity: r1(luz * 10) / 10 });
        pon(bl, { stdDeviation: Math.min(r * .5, 2.2) * 7 / al }); pon(man, { rx: r * 1.15 * K, ry: (r * 1.15 + al * .3) * K, cy: K * al * .6, opacity: r < .5 ? 0 : r1(clamp((r - .5) / 1.6, 0, 1) * Math.max(.75 / (1 + (r / 3.4) ** 2), .07) * 100) / 100 });
        [h, 0, -h].forEach((y, i) => { const T = [X(-e.d), Y(h)], P = [X(0), Y(y)], m = Number.isFinite(di) ? (M * h - y) / di : -h / f, xb = Math.abs(y + m * x) > AL ? (x1 - CX) / K : x, B = [X(xb), Y(y + m * xb)]; pon(ray[i], { d: camino(T, P, B) }); if (P[0] - T[0] > 60) enRayo(pts[i], T, P, .6); else quita(pts[i]); if (di < 0) { const l = Math.max(di, -(CX - x0) / K); pon(pr[i], { display: null, x1: P[0], y1: P[1], x2: X(l), y2: Y(y + m * l) }); } else quita(pr[i]); });
      },
      corre: (e, seg) => { t += seg; v.flamea(t); vi.flamea(t); return true; },
      asas: [
        { nombre: 'La vela', en: e => [X(-e.d), EJE + BAJO], dicho: e => `a ${num(e.d)} centímetros de la lente`, r: 12, zona: { x: -24, y: -K * h - BAJO, width: 48, height: K * h + 28 }, mueve: (e, x) => ({ d: imana(clamp((CX - x) / K, 5, 23), [5, 10, 15, 20], .5) }), suelta: e => ({ d: medio(e.d) }), pasa: (e, s, k) => ({ d: clamp(medio(e.d) + (k === 'ArrowLeft' ? .5 : -.5), 5, 23) }) },
        { nombre: 'La hoja', en: e => [X(e.x), EJE + AL * K - (AN * 0)], dicho: e => `a ${num(Math.round(e.x))} centímetros de la lente. ${HOJAS[hojaDe(e) + 1]}`, r: 12, zona: { x: -40, y: -2 * AL * K, width: 80, height: 2 * AL * K }, mueve: (e, x) => { const { di } = imagen(f, e.d); return { x: imana(clamp((x - CX) / K, 6, 46), di > 0 ? [di] : [], .7) }; }, pasa: (e, s, k) => ({ x: clamp(Math.round(e.x) + (k === 'ArrowRight' ? 1 : -1), 6, 46) }) }]
    };
  },
  dice: e => ({ estado: HOJAS[hojaDe(e) + 1] }),
  todos: e => [{ ...e, d: 5 }, { ...e, x: 12, d: 15 }, { ...e, x: 30, d: 15 }],
  guion: { de: () => 0, pone: v => v <= 1 ? { d: 15, x: 12 + 18 * v } : v <= 2 ? { d: 15 - 10 * (v - 1), x: 30 } : { d: 5, x: 30 - 16 * Math.sin((v - 2) * Math.PI) }, pasos: [[0, 0, 1200], [1, 3200, 2600], [2, 2400, 1600], [3, 3600, 900]] }
};
// La de la lupa y la del proyector, cada una con su hoja: en una no hay nada; en la otra, la vela.
const hojas = {
  inicio: { d: 5 },
  caja: () => [0, 0, 400, 400],
  arma: capa => { const L = [[5, 24], [15, 30]].map(([d, x], i) => { const e = { d, x, lado: true }; return [pantalla.arma(crea('g', { transform: `translate(0 ${i * 200 + 2})` }, capa), e, 'tele'), e]; }); return { pinta: () => L.forEach(([D, e]) => D.pinta(e)) }; }
};
const HOJAS = ['Los rayos se separan: ninguna hoja la atrapa. Es virtual.', 'Aquí no se juntan los rayos: sale borrosa.', 'Aquí se juntan los rayos: la imagen es real.'];

/* ---------- El ojo ----------
   El ojo reducido: una sola superficie, la córnea, y 24 mm hasta la retina (n = 1.336). Miope de 3 dioptrías quiere
   decir que le hace falta un lente de −3, a 12 mm de la córnea: con ése, la luz de lejos cae justo en la retina. Los
   rayos vienen paralelos, de la punta de una vela lejana. Lo borroso de «lo que ve» sale de la misma cuenta. */
const NA = 1.336, LARGO = .024, DV = .012, P0 = NA / LARGO, enCornea = L => L / (1 - DV * L);
const defecto = e => enCornea(e.len) - enCornea(e.ojo);   // positivo: enfoca antes de la retina
const OJO = {
  tele: { U: 12500, X0: 408, EJE: 300, caja: [0, 0, 1000, 562.5], ve: [866, 300, 92], s1: [100, 370, 484], s2: [560, 860, 484], xi: 110 }, lee: { U: 12500, X0: 408, EJE: 300, caja: [30, 130, 940, 384], ve: [866, 300, 92], s1: [100, 370, 484], s2: [560, 860, 484], xi: 110 },
  cel: { U: 9600, X0: 168, EJE: 142, caja: [0, 4, 560, 420], ve: [482, 142, 70], s1: [110, 450, 316], s2: [110, 450, 392], xi: 4, letra: 1.2, ret: [.62, .92] }   // «retina», más arriba: en el celular se pisaba con «lo que ve»
};
const ojo = {
  inicio: { ojo: -3, len: 0 },
  caja: m => OJO[m].caja,
  arma: (capa, e0, m) => {
    const { U, X0, EJE, ve, s1, s2, xi, ret = [.8, .78] } = OJO[m], RG = .012 * U, CG = X0 + RG, id = 'op' + ++cuantas, defs = luces(capa, id), Y = y => EJE - U * y, RET = X0 + U * LARGO, RC = .0078 * U, XL = X0 - U * DV;
    const sag = y => RC - Math.sqrt(Math.max(RC * RC - U * U * y * y, 0));
    linea(capa, xi, EJE, X0, EJE, 'op-eje');
    // el globo, la córnea, el iris, el cristalino, la retina y el nervio
    crea('path', { d: `M${CG + RG * .93} ${EJE + RG * .36}q${RG * .2} ${RG * .06} ${RG * .3} ${RG * .3}l${-RG * .2} ${RG * .1}q${-RG * .1} ${-RG * .2} ${-RG * .26} ${-RG * .24}Z`, class: 'op-ojo__nervio' }, capa);
    crea('circle', { cx: CG, cy: EJE, r: RG, class: 'op-ojo__globo' }, capa);
    const yc = RG * .5, xc = CG - Math.sqrt(RG * RG - yc * yc); crea('path', { d: `M${xc} ${EJE - yc}A${RC} ${RC} 0 0 0 ${xc} ${EJE + yc}`, class: 'op-ojo__cornea' }, capa);
    const xi2 = xc + RG * .06; for (const s of [-1, 1]) crea('path', { d: `M${xi2} ${EJE + s * RG * .27}L${xi2 - 2} ${EJE + s * RG * .52}`, class: 'op-ojo__iris' }, capa);
    crea('ellipse', { cx: xi2 + RG * .15, cy: EJE, rx: RG * .13, ry: RG * .33, class: 'op-vidrio' }, capa);
    const A = 58 / GR; crea('path', { d: `M${CG + (RG - 4) * Math.cos(A)} ${EJE - (RG - 4) * Math.sin(A)}A${RG - 4} ${RG - 4} 0 0 1 ${CG + (RG - 4) * Math.cos(A)} ${EJE + (RG - 4) * Math.sin(A)}`, class: 'op-ojo__retina' }, capa);
    rotulo(capa, CG + RG * ret[0], EJE - RG * ret[1], 'retina', 'op-t', { 'text-anchor': 'start' });
    const lente = vidrioVivo(capa), vidr = capa.lastChild, pr = [0, 1, 2].map(() => crea('line', { class: 'op-prol' }, capa)), ray = [0, 1, 2].map(() => crea('path', { class: 'op-rayo' }, capa)), cruce = crea('circle', { r: 5, class: 'op-luz' }, capa);
    // la vela de cabeza, en la retina
    const fr = crea('filter', { id: id + '-r', x: '-1.5', y: '-.6', width: '4', height: '2.2' }, defs), br = crea('feGaussianBlur', { stdDeviation: 0 }, fr), en = crea('g', { filter: `url(#${id}-r)` }, crea('g', {}, capa)), vr = vela(en, id), ALTO = U * LARGO * .11 / NA; pon(en.parentNode, { transform: `translate(${RET - 9} ${EJE}) scale(${r1(ALTO / 7 * 100) / 100})` });
    // lo que ve
    const fil = crea('filter', { id: id + '-b', x: '-1.5', y: '-.6', width: '4', height: '2.2' }, defs), bl = crea('feGaussianBlur', { stdDeviation: 0 }, fil), cp = crea('clipPath', { id: id + '-c' }, defs); crea('circle', { cx: ve[0], cy: ve[1], r: ve[2] }, cp);
    crea('circle', { cx: ve[0], cy: ve[1], r: ve[2], class: 'op-hoja' }, capa); const den = crea('g', { 'clip-path': `url(#${id}-c)` }, capa), mv = crea('g', { transform: `translate(${ve[0]} ${ve[1] + ve[2] * .66}) scale(${ve[2] * 1.3 / 7} ${-ve[2] * 1.3 / 7})` }, den), vf = crea('g', { filter: `url(#${id}-b)` }, mv), vi = vela(vf, id);
    rotulo(capa, ve[0], ve[1] - ve[2] - 14, 'lo que ve', 'op-t');
    // los dos mandos
    const marcas = (s, L, y) => { linea(capa, s[0], s[2], s[1], s[2], 'op-riel'); const x = v => s[0] + (s[1] - s[0]) * (v + 6) / 12; L.forEach(([v, n]) => { linea(capa, x(v), s[2] - 7, x(v), s[2] + 7, 'op-marca'); rotulo(capa, x(v), s[2] - y, n, 'op-t'); }); return x; };
    const x1 = marcas(s1, [[-6, 'miope'], [0, 'sano'], [6, 'hipermétrope']], 22), x2 = marcas(s2, [[0, '']], 22), tl = rotulo(capa, (s2[0] + s2[1]) / 2, s2[2] - 22, '', 'op-t op-t--nombre'); let t = 0;
    return {
      pinta: e => {
        const Pe = P0 - enCornea(e.ojo), v = NA / (Pe + enCornea(e.len)), m0 = -.11, D = P => camino(...P);
        ver(vidr, Math.abs(e.len) > .2); lente(XL, EJE, .0068 * U, e.len / 6, 12);
        [.0027, 0, -.0027].forEach((d, i) => {
          const ya = -m0 * DV + d, m1 = m0 - e.len * ya, yb = ya + m1 * DV, m2 = (m1 - Pe * yb) / NA, q = [[xi, Y(ya + m0 * (xi - XL) / U)], [XL, Y(ya)], [X0 + sag(yb), Y(yb)], [RET - 5, Y(yb + m2 * (LARGO - 5 / U))]];
          pon(ray[i], { d: D(q) });
          if (v > LARGO + .0002) pon(pr[i], { display: null, x1: RET, y1: q[3][1], x2: X0 + U * v, y2: Y(yb + m2 * v) }); else quita(pr[i]);
          if (i === 1) pon(cruce, { cx: X0 + U * Math.min(v, .0275), cy: Y(yb + m2 * v) });
        });
        // radio de la mancha en la retina entre el alto de la imagen: igual en lo que ve
        const man = .0027 * Math.abs(1 - LARGO / v), alto = LARGO * .11 / NA; for (const b of [bl, br]) pon(b, { stdDeviation: r1(man / alto * 7 * .5 * 100) / 100 });
        const n = Math.round(e.len); escribe(tl, n ? `${num(n)} dioptría${Math.abs(n) === 1 ? '' : 's'}` : 'sin lente');
      },
      corre: (e, seg) => { t += seg; vi.flamea(t); vr.flamea(t); return true; },
      asas: [
        { nombre: 'El ojo', en: e => [x1(e.ojo), s1[2]], dicho: e => e.ojo < 0 ? `miope de ${num(-e.ojo)} dioptrías` : e.ojo > 0 ? `hipermétrope de ${num(e.ojo)} dioptrías` : 'sano', r: 12, mueve: (e, x) => ({ ojo: clamp(Math.round((x - s1[0]) / (s1[1] - s1[0]) * 12 - 6), -6, 6) }), pasa: (e, s) => ({ ojo: clamp(e.ojo + s, -6, 6) }) },
        { nombre: 'El lente', en: e => [x2(e.len), s2[2]], dicho: e => `${num(e.len)} dioptrías. ${VISTA(e)}`, r: 12, mueve: (e, x) => ({ len: clamp(Math.round((x - s2[0]) / (s2[1] - s2[0]) * 12 - 6), -6, 6) }), pasa: (e, s) => ({ len: clamp(e.len + s, -6, 6) }) }]
    };
  },
  dice: e => ({ estado: VISTA(e), lente: Math.round(e.len) ? `f = ${num(1 / Math.round(e.len), 2)} m` : '' }),
  todos: () => [{ ojo: -3, len: 0 }, { ojo: 3, len: 0 }, { ojo: -3, len: -3 }, { ojo: 3, len: 3 }],
  guion: { de: () => 0, pone: v => ({ ojo: v <= 1 ? -3 * v : v <= 2 ? -3 : -3 + 6 * Math.min(1, v - 2), len: v <= 1 ? 0 : v <= 2 ? -3 * (v - 1) : v <= 3 ? -3 + 3 * (v - 2) : 3 * (v - 3) }), pasos: [[0, 0, 2200], [1, 1600, 2400], [2, 2000, 2600], [3, 2600, 2200], [4, 2000, 0]] }
};
function VISTA(e) {
  const d = defecto(e), o = Math.round(e.ojo), l = Math.round(e.len);
  if (Math.abs(d) < .3) return !o ? 'Ojo sano: la imagen cae en la retina, real y de cabeza.' : `Con un lente ${l < 0 ? 'divergente' : 'convergente'} ya cae en la retina.`;
  const donde = d > 0 ? 'antes de la retina' : 'detrás de la retina';
  return !l && o ? `${o < 0 ? 'Miopía' : 'Hipermetropía'}: la imagen se forma ${donde}.` : `La imagen se forma ${donde}.`;
}

const PIEZAS = {
  lente: conVela('lente', { h: 6, abre: 10, imanes: IMANES, min: 4, max: 42 }),
  espejo: conVela('espejo', { h: 4.6, abre: 10.5, imanes: IMANES, min: 4, max: 45 }),
  dobla, juntan, radio, dos, fila, curva, telescopio, pantalla, hojas, ojo
};
// un banco sin recorrido propio, para cuando la vela sólo se mueve con el dedo
PIEZAS.banco = { ...PIEZAS.lente, guion: null }; PIEZAS.bancoEspejo = { ...PIEZAS.espejo, guion: null };

arranca(PIEZAS);
export { PIEZAS };
