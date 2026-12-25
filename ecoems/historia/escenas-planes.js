/*
 * escenas-planes.js — Historia de México: Los planes.
 *
 * Al leer: la pregunta de entrada, «Sigue a» y las flechas punteadas «llega al poder».
 * En la tele: cada pantalla de la cadena tiene la misma retícula, con el que gobierna a la izquierda y el que
 * se levanta a la derecha. Al pasar a la siguiente con →, el retrato de quien triunfó cruza a la izquierda; si
 * el plan no triunfó, el que gobierna llega de fuera. Es lo único que se mueve en la lección. Con ←, al entrar
 * directo a una pantalla o con «reducir movimiento», la pantalla sale ya completa. Una → a media animación la
 * termina; la siguiente revela cómo acaba el plan.
 */
(function () {
  'use strict';

  /* ---- La pregunta de entrada: una oportunidad, se marca la buena y se explica ---- */
  function responde(grupo, boton) {
    if (grupo.hasAttribute('data-respondida')) return;
    grupo.setAttribute('data-respondida', '');
    var buena = grupo.querySelector('.opcion[data-ok]');
    var acierto = boton === buena;
    boton.classList.add(acierto ? 'es-ok' : 'es-err');
    boton.insertAdjacentHTML('beforeend', '<span class="marca">' + (acierto ? '✓' : '✗') + '</span>');
    if (!acierto) {
      buena.classList.add('es-ok');
      buena.insertAdjacentHTML('beforeend', '<span class="marca">✓</span>');
    }
    grupo.querySelectorAll('.opcion').forEach(function (o) { o.setAttribute('aria-disabled', 'true'); });
    var retro = grupo.parentElement.querySelector('.retro');
    retro.innerHTML = acierto
      ? '<b>¡Eso!</b> ' + buena.dataset.nota
      : '<b>No.</b> ' + boton.dataset.nota + ' La respuesta es la ' + buena.querySelector('.letra').textContent + '. ' + buena.dataset.nota;
    retro.hidden = false;
  }
  document.querySelectorAll('.opciones').forEach(function (grupo) {
    grupo.addEventListener('click', function (e) {
      var b = e.target.closest('.opcion');
      if (b) responde(grupo, b);
    });
  });

  /* ---- Sigue a: una persona a la vez; tocarla otra vez la suelta ---- */
  var marco = document.querySelector('.cadena-marco');
  var fijate = document.querySelector('.fijate');
  var notas = {
    diaz: 'Díaz se levanta dos veces contra la reelección (1871 y 1876). Ya en el poder, se reelige una y otra vez… y en 1910 Madero lo desconoce justo por eso.',
    madero: 'Madero llevaba 22 días como presidente cuando Zapata lo desconoce con el Plan de Ayala: la tierra no llega. Pero no lo tumba un plan, sino el golpe de Huerta.',
    carranza: 'Carranza se levanta contra Huerta para volver al orden constitucional. Siete años después, el Plan de Agua Prieta lo desconoce a él.'
  };
  document.querySelectorAll('.seguir .pill').forEach(function (pill) {
    pill.addEventListener('click', function () {
      var quien = pill.dataset.p;
      var soltar = marco.dataset.sigue === quien;
      marco.dataset.sigue = soltar ? '' : quien;
      document.querySelectorAll('.seguir .pill').forEach(function (o) {
        o.setAttribute('aria-pressed', String(!soltar && o === pill));
      });
      fijate.hidden = soltar;
      fijate.innerHTML = soltar ? '' : '<b>Fíjate:</b> ' + notas[quien];
    });
  });

  /* ---- Flechas punteadas «llega al poder» (sólo al leer, en pantallas anchas) ---- */
  var svg = marco.querySelector('.conexiones');
  var ancho = window.matchMedia('(min-width: 900px)');
  var NS = 'http://www.w3.org/2000/svg';
  function dibuja() {
    if (document.documentElement.hasAttribute('data-proyeccion')) return;
    svg.innerHTML =
      '<defs>' +
      '<marker id="punta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill: var(--color-text-meta); stroke: none"/></marker>' +
      '<marker id="punta-acento" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill: var(--accent-terracota); stroke: none"/></marker>' +
      '</defs>';
    if (!ancho.matches) return;
    var base = marco.getBoundingClientRect();
    marco.querySelectorAll('.fila[data-llega]').forEach(function (fila) {
      var sig = fila.nextElementSibling;
      if (!sig) return;
      var tarjeta = fila.querySelector('.plan').getBoundingClientRect();
      var res = fila.querySelector('.resultado').getBoundingClientRect();
      var eje = sig.querySelector('.eje'), caja = eje.getBoundingClientRect();
      var nudo = parseFloat(getComputedStyle(eje).getPropertyValue('--nudo')) || 36;
      var sx = tarjeta.left - base.left - 3, sy = res.top - base.top + 12;
      var ex = caja.left - base.left + caja.width / 2 + 7, ey = caja.top - base.top + nudo - 9;
      var ruta = document.createElementNS(NS, 'path');
      ruta.setAttribute('d', 'M ' + sx + ' ' + sy + ' C ' + (sx - 55) + ' ' + sy + ', ' + (ex + 22) + ' ' + (ey - 48) + ', ' + ex + ' ' + ey);
      ruta.setAttribute('class', 'conexion');
      ruta.setAttribute('data-p', fila.dataset.llega);
      svg.appendChild(ruta);
      var texto = document.createElementNS(NS, 'text');
      texto.setAttribute('x', sx - 10);
      texto.setAttribute('y', sy - 8);
      texto.setAttribute('text-anchor', 'end');
      texto.setAttribute('class', 'conexion-etiqueta');
      texto.setAttribute('data-p', fila.dataset.llega);
      texto.textContent = 'llega al poder';
      svg.appendChild(texto);
    });
  }
  if (window.ResizeObserver) new ResizeObserver(dibuja).observe(marco);
  window.addEventListener('resize', dibuja);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(dibuja);
  dibuja();

  /* ================= En la tele ================= */
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
  var filas = Array.prototype.slice.call(document.querySelectorAll('.fila[data-diapositiva]'));
  var enMarcha = null;      // la animación de la pantalla actual
  var recien = false;       // empezó en este mismo instante

  // Los retratos grandes se piden al empezar a proyectar, para que cada uno llegue antes que su pantalla.
  var pedidos = false;
  function pideGrandes() {
    if (pedidos) return;
    pedidos = true;
    document.querySelectorAll('.cadena .retrato').forEach(function (i) { i.loading = 'eager'; i.sizes = '19vw'; });
    document.querySelectorAll('.relevo .retrato').forEach(function (i) { i.loading = 'eager'; i.sizes = '11vw'; });
  }
  document.querySelectorAll('[data-diapositiva]').forEach(function (d) { d.addEventListener('tercial:diapositiva', pideGrandes); });

  function para() {
    if (!enMarcha) return false;
    var m = enMarcha;
    enMarcha = null;
    m.anims.forEach(function (a) { a.cancel(); });
    m.sobran.forEach(function (n) { n.remove(); });
    m.anios.forEach(function (x) { x.el.textContent = x.t; });
    cancelAnimationFrame(m.cuadro);
    return true;
  }

  function entra(fila, previa) {
    var cara = fila.querySelector('.cara');
    var g = cara.querySelector('.gob-retrato'), s = cara.querySelector('.plan-retrato');
    var antesG = previa.querySelector('.gob-retrato'), antesS = previa.querySelector('.plan-retrato');
    var triunfo = previa.hasAttribute('data-llega');
    var mismo = s && antesS && s.getAttribute('src') === antesS.getAttribute('src');   // Díaz, otra vez, contra Lerdo
    var m = enMarcha = { anims: [], sobran: [], anios: [], cuadro: 0 };
    recien = true;
    setTimeout(function () { recien = false; }, 0);
    var u = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')) || window.innerWidth / 100;
    var z = g.currentCSSZoom || 1;

    function de(cual) { return cara.querySelector(':scope > .gob > ' + cual + ', :scope > .plan > ' + cual + ', :scope > ' + cual); }
    function mueve(el, cuadros, desde, dura, curva) {
      if (!el) return;
      m.anims.push(el.animate(cuadros, { delay: desde, duration: dura, easing: curva || 'ease-out', fill: 'both' }));
    }
    function aparece(el, desde, dura) { mueve(el, [{ opacity: 0 }, { opacity: 1 }], desde, dura || 500); }
    function fantasma(img, lado) {
      var c = img.cloneNode();
      c.className = 'retrato fantasma fantasma--' + lado;
      c.alt = '';
      c.decoding = 'sync';
      cara.appendChild(c);
      m.sobran.push(c);
      return c;
    }
    var T = 350;
    fila.classList.add('es-relevo');               // sin el desvanecido con que entra cualquier pantalla: las caras ya estaban ahí

    // Lo escrito en la pantalla anterior se desvanece; las caras se quedan un momento más.
    var eco = previa.querySelector('.cara').cloneNode(true);
    eco.className = 'cara eco';
    eco.setAttribute('aria-hidden', 'true');
    cara.appendChild(eco);
    m.sobran.push(eco);
    mueve(eco, [{ opacity: 1 }, { opacity: 0 }], 0, T, 'ease-out');

    // 1. El que gobernaba se va.
    mueve(fantasma(antesG, 'g'), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + (-4 * u) + 'px)' }], T, 700, 'ease-in');

    // 2. Quién llega a ese lugar.
    var llega, borra;                              // cuándo queda en su lugar y cuándo se borra su camino
    if (triunfo) {
      var dx = (enfrente(cara, g) - g.getBoundingClientRect().left) / z;
      var arco = [];
      for (var k = 0; k <= 16; k++) {
        var t = k / 16, e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;   // arranca y se detiene despacio
        arco.push({ transform: 'translate(' + (dx * (1 - e)).toFixed(2) + 'px,' + (-1.6 * u * Math.sin(Math.PI * e)).toFixed(2) + 'px)', offset: t });
      }
      var desde = T + 550, dura = 1700;
      llega = desde + dura;
      mueve(g, arco, desde, dura, 'linear');
      // Su camino: de donde estaba a donde llega.
      var estela = document.createElement('div');
      estela.className = 'estela';
      estela.innerHTML = '<span>llega al poder</span>';
      cara.insertBefore(estela, cara.firstChild);
      m.sobran.push(estela);
      mueve(estela, [{ clipPath: 'inset(-6em 0 -1em 100%)', opacity: 1 }, { clipPath: 'inset(-6em 0 -1em 0%)', opacity: 1 }], desde + 250, dura - 400, 'ease-in-out');
      // Díaz llega joven en 1876 y sale viejo en 1911: su retrato envejece mientras corren los años.
      if (g.getAttribute('src') !== antesS.getAttribute('src')) {
        var joven = fantasma(antesS, 'g');
        mueve(joven, arco, desde, dura, 'linear');
        m.anims.push(g.animate([{ opacity: 0 }, { opacity: 1 }], { delay: llega + 500, duration: 1500, easing: 'linear', fill: 'both' }));
        m.anims.push(joven.animate([{ opacity: 1 }, { opacity: 0 }], { delay: llega + 1100, duration: 1300, easing: 'linear', fill: 'both' }));
        cuenta(de('.gob-anios'), llega + 500, 1900);
        borra = llega + 350;
        aparece(de('.gob-nombre'), llega - 250);
        aparece(de('.gob-anios'), llega - 100);
        aparece(de('.gob-motivo'), llega + 2200);
        llega += 2300;
      } else {
        aparece(de('.gob-nombre'), llega - 250);
        aparece(de('.gob-anios'), llega - 100);
        aparece(de('.gob-motivo'), llega + 150);
      }
      m.anims.push(estela.animate([{ opacity: 1 }, { opacity: 0 }], { delay: borra || llega + 250, duration: 450, fill: 'forwards' }));
    } else {
      // No triunfó: el que gobierna no viene de enfrente, sino de fuera.
      mueve(g, [{ opacity: 0, transform: 'translateX(' + (-9 * u) + 'px)' }, { opacity: 1, transform: 'none' }], T + 800, 1000, 'cubic-bezier(.2,.7,.2,1)');
      llega = T + 1700;
      aparece(de('.gob-nombre'), llega - 250);
      aparece(de('.gob-anios'), llega - 100);
      aparece(de('.gob-motivo'), llega + 150);
      if (s && !mismo) mueve(fantasma(antesS, 's'), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + (4 * u) + 'px)' }], T, 700, 'ease-in');
    }

    // 3. El que se levanta ahora, y su plan.
    var sigue = llega + 350;
    if (s && !mismo) {
      mueve(s, [{ opacity: 0, transform: 'translateX(' + (7 * u) + 'px)' }, { opacity: 1, transform: 'none' }], sigue, 900, 'cubic-bezier(.2,.7,.2,1)');
      aparece(de('.papel--levanta'), sigue);
      aparece(de('.plan-quien'), sigue + 500);
      sigue += 800;
    }
    aparece(de('.plan-nombre'), sigue);
    aparece(de('.plan-fecha'), sigue + 150);
    mueve(de('.flecha'), [{ clipPath: 'inset(-4em 0 -2em 100%)' }, { clipPath: 'inset(-4em -1em -2em -2em)' }], sigue + 400, 700, 'ease-in-out');
    aparece(de('.flecha span'), sigue + 900, 400);
    aparece(de('.plan-pide'), sigue + 1100);

    // Al terminar, no queda nada de la animación.
    Promise.all(m.anims.map(function (a) { return a.finished; })).then(function () { if (enMarcha === m) para(); }, function () {});
  }
  // La orilla izquierda del lugar de enfrente: la retícula es simétrica.
  function enfrente(cara, g) {
    var c = cara.getBoundingClientRect(), r = g.getBoundingClientRect();
    return c.right - (r.right - c.left);
  }

  // Los años corren: «1876» y luego «1876–1877», «1876–1878»… al paso de la animación.
  function cuenta(el, desde, dura) {
    var texto = el.textContent, a = texto.match(/(\d{4})\D+(\d{4})/), m = enMarcha;
    if (!a) return;
    var reloj = el.animate([{ outlineOffset: '0px' }, { outlineOffset: '0px' }], { delay: desde, duration: dura, fill: 'both' });
    m.anims.push(reloj);
    m.anios.push({ el: el, t: texto });
    (function paso() {
      if (enMarcha !== m) return;
      var t = Math.max(0, Math.min(1, ((reloj.currentTime || 0) - desde) / dura));
      el.textContent = t ? a[1] + '–' + Math.round(+a[1] + (a[2] - a[1]) * t) : a[1];
      m.cuadro = requestAnimationFrame(paso);
    })();
  }

  filas.forEach(function (fila, i) {
    fila.addEventListener('tercial:diapositiva', function (e) {
      para();
      if (!i || quieto.matches || !fila.animate || !(e.detail && e.detail.direccion > 0)) return;
      entra(fila, filas[i - 1]);
    });
    fila.addEventListener('tercial:sale', function () { para(); fila.classList.remove('es-relevo'); });
    // leccion.js ya puso los pasos (lo que se revela): una → a media animación sólo la termina.
    var pasos = fila.__pasos;
    if (pasos) {
      var siguiente = pasos.siguiente;
      pasos.siguiente = function () { return para() || siguiente(); };
    }
    // En la tele, el paso que manda el iPad también la termina; el que llega junto con la pantalla, no.
    var espejo = fila.__espejo;
    if (espejo) {
      var aplica = espejo.aplica;
      espejo.aplica = function (n) { if (!recien) para(); aplica(n); };
    }
  });
})();
