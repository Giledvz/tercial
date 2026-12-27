/* coche.js — los coches de las animaciones de Física, a escala: una camioneta blanca (una Honda CR-V 2018, de 4.6 m de defensa a defensa),
   vista de lado o desde arriba, y el sedán rojo (4 m) que la acompaña en MRU, sólo desde arriba. Están dibujados; cada escena los mueve.
   Las medidas de las imágenes, en pixeles de cada una. */
const NS = 'http://www.w3.org/2000/svg', IMG = n => new URL(`./img/${n}.webp`, import.meta.url).href;
const r3 = v => Math.round(v * 1000) / 1000;
const crea = (tag, attrs, capa) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, typeof v === 'number' ? r3(v) : v); capa.appendChild(n); return n; };

export const LARGO = 4.6, LARGO_ROJO = 4;        // metros, de la defensa de atrás a la de adelante
/*MEDIDAS*/
// Desde arriba, con el frente hacia arriba: el lienzo, las dos defensas y el eje.
const ARRIBA = {
  blanca: { img: 'crv-arriba', largo: LARGO, de: [313, 640], frente: 5.5, atras: 634.1, eje: 156.5 },
  rojo: { img: 'coche-arriba-rojo', largo: LARGO_ROJO, de: [337, 640], frente: 5.3, atras: 634.7, eje: 168.5 }
};
// De lado, mirando a la derecha: el lienzo, las dos defensas, el piso, el techo (sin la antena) y los huecos donde van las llantas.
const LADO = { de: [760, 233], atras: 7.1, frente: 752.9, suelo: 285.7, techo: 14.2, huecos: [[159.3, 217.3], [615.8, 217.3]], radio: 67.68 };
/*FIN MEDIDAS*/

/* Desde arriba, en metros y con su centro en (0, 0): el frente mira hacia +x. Se mueve con translate, rotate y scale. */
export function cocheArriba(capa, cual = 'blanca') {
  const g = crea('g', {}, capa), { img, largo, de: [W, H], frente, atras, eje } = ARRIBA[cual], k = largo / (atras - frente);
  crea('image', { href: IMG(img), x: -eje * k, y: -(frente + atras) / 2 * k, width: W * k, height: H * k, transform: 'rotate(90)' }, g);
  return g;
}

/* De lado, a S pixeles por metro. pon(x, y, metros, sentido): el centro de la camioneta en x, las llantas en el piso y; «metros» es lo
   que ha avanzado hacia su frente, y con eso ruedan sin patinar. sentido −1: mira a la izquierda. «cuerpo» es la carrocería sin las
   llantas, para que cabecee al frenar; «ejes», dónde quedan las dos llantas desde el centro, y R, su radio. */
export const ALTO = (LADO.suelo - LADO.techo) * LARGO / (LADO.frente - LADO.atras);      // metros, del piso al techo
export function cocheLado(capa, S) {
  const g = crea('g', {}, capa), { de: [W, H], atras, frente, suelo, huecos, radio } = LADO, k = LARGO * S / (frente - atras), centro = (atras + frente) / 2, R = radio * k * 1.01, ejes = huecos.map(([u]) => (u - centro) * k);
  const cuerpo = crea('g', {}, g); crea('image', { href: IMG('crv-lado'), x: -centro * k, y: -suelo * k, width: W * k, height: H * k }, cuerpo);
  const ruedas = ejes.map(x => crea('image', { href: IMG('crv-rueda'), x: -R, y: -R, width: 2 * R, height: 2 * R }, crea('g', {}, crea('g', { transform: `translate(${r3(x)} ${r3(-R)})` }, g))).parentNode);
  const pon = (x, y, metros, sentido = 1) => {
    g.setAttribute('transform', `translate(${r3(x)} ${r3(y)})` + (sentido < 0 ? ' scale(-1 1)' : ''));
    ruedas.forEach(z => z.setAttribute('transform', `rotate(${r3(metros * S / R * 180 / Math.PI % 360)})`));
  };
  return { g, cuerpo, ejes, R, pon };
}
