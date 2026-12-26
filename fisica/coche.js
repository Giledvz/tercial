/* coche.js — el coche de las animaciones de Física: un sedán chico, visto desde arriba o de lado, a escala: 4 m de defensa a
   defensa. Está dibujado; cada escena lo mueve. Las medidas de las imágenes, en pixeles de cada una. */
const NS = 'http://www.w3.org/2000/svg', IMG = n => new URL(`./img/${n}.webp`, import.meta.url).href;
const r3 = v => Math.round(v * 1000) / 1000;
const crea = (tag, attrs, capa) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, typeof v === 'number' ? r3(v) : v); capa.appendChild(n); return n; };

export const LARGO = 4;                          // metros, de la defensa de atrás a la de adelante
/*MEDIDAS*/
// Desde arriba, con el frente hacia arriba: el lienzo, las dos defensas y el eje.
const ARRIBA = { de: [337, 640], frente: 5.3, atras: 634.7, eje: 168.5 };
// De lado, mirando a la derecha: el lienzo, las dos defensas, el piso y los huecos donde van las llantas.
const LADO = { de: [760, 292], atras: 6.7, frente: 753.8, suelo: 322.7, techo: 26.4, huecos: [[146.4, 258.3], [615.5, 258.9]], radio: 63.54 };
/*FIN MEDIDAS*/

/* Desde arriba, en metros y con su centro en (0, 0): el frente mira hacia +x. Se mueve con translate, rotate y scale. */
export function cocheArriba(capa, color = 'rojo') {
  const g = crea('g', {}, capa), { de: [W, H], frente, atras, eje } = ARRIBA, k = LARGO / (atras - frente);
  crea('image', { href: IMG('coche-arriba-' + color), x: -eje * k, y: -(frente + atras) / 2 * k, width: W * k, height: H * k, transform: 'rotate(90)' }, g);
  return g;
}

/* De lado, a S pixeles por metro. pon(x, y, metros, sentido): el centro del coche en x, las llantas en el piso y; «metros» es lo
   que ha avanzado hacia su frente, y con eso ruedan sin patinar. sentido −1: mira a la izquierda. */
export const ALTO = (LADO.suelo - LADO.techo) * LARGO / (LADO.frente - LADO.atras);      // metros, del piso al techo
export function cocheLado(capa, S) {
  const g = crea('g', {}, capa), { de: [W, H], atras, frente, suelo, huecos, radio } = LADO, k = LARGO * S / (frente - atras), centro = (atras + frente) / 2, R = radio * k * 1.01;
  crea('image', { href: IMG('coche-lado-rojo'), x: -centro * k, y: -suelo * k, width: W * k, height: H * k }, g);
  const ruedas = huecos.map(([u]) => crea('image', { href: IMG('trabajo-rueda'), x: -R, y: -R, width: 2 * R, height: 2 * R }, crea('g', {}, crea('g', { transform: `translate(${r3((u - centro) * k)} ${r3(-R)})` }, g))).parentNode);
  const pon = (x, y, metros, sentido = 1) => {
    g.setAttribute('transform', `translate(${r3(x)} ${r3(y)})` + (sentido < 0 ? ' scale(-1 1)' : ''));
    ruedas.forEach(z => z.setAttribute('transform', `rotate(${r3(metros * S / R * 180 / Math.PI % 360)})`));
  };
  return { g, pon };
}
