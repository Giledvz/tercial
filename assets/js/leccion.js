/*
 * leccion.js — lo que comparten las lecciones de Tercial.
 *
 * Modo proyección: cada elemento con [data-diapositiva] se vuelve una pantalla
 * que llena la tele. Se entra con el botón [data-proyectar] («Proyectar») o con la tecla P;
 * se avanza con las flechas → y ←, Avance/Retroceso de página (lo que manda un control de
 * presentaciones) o la barra espaciadora, y se sale con «Salir», Esc o P. Las flechas ↑ y ↓
 * no cambian de pantalla: son de los controles (un desplegable, una lista), y ninguna tecla
 * que un control ya atendió llega aquí. Si el navegador quita la pantalla completa (Esc en
 * la Mac, el teclado o un gesto en el iPad), la proyección sigue y aparece «Pantalla
 * completa» para volver a ella. Arranca en la sección que estaba a la vista y, al salir,
 * regresa a la que quedó en pantalla.
 * Lo marcado con [data-solo-proyeccion] (la pantalla «Ahora tú», con el código QR)
 * sólo existe en este modo. Cada pantalla que llega a la tele recibe el evento
 * «tercial:diapositiva» (las escenas lo usan para empezar desde el principio) y la que
 * se va, «tercial:sale». Una pantalla con pasos propios (el reto relámpago) expone
 * __pasos.siguiente() y __pasos.anterior(): las flechas le preguntan primero a ella.
 * Si una pantalla trae más de lo que cabe, sus piezas se encogen lo justo (zoom, hasta
 * 65 %), como hace un programa de presentaciones; si trae poco, crecen (hasta 130 %) para
 * no dejar media tele vacía. Se vuelve a medir al llegar, cuando la
 * escena termina de cargar, al tocar algo dentro y con el evento «tercial:cambia».
 * Una hoja de estilos puede pedir más: las piezas con la propiedad --crece (matematicas.css se la
 * pone a las cuentas) crecen hasta llenar la pantalla o hasta que su letra más grande mida eso
 * (en u). El encabezado conserva siempre su tamaño: el título no brinca entre pantallas.
 * Con data-figura-de="id" una pantalla lleva una copia del dibujo que está dentro de ese
 * elemento: el dibujo se queda a la vista mientras se hace la cuenta, sin repetirlo en el HTML.
 * Una tabla larga se ve por partes: <table data-filas-por-pantalla="5"> muestra 5 filas a la
 * vez, con su encabezado; las flechas recorren las partes (todas con la misma letra) antes de
 * cambiar de pantalla. Al llegar de regreso (←), se ve la última parte. Una pantalla dentro de
 * otra lleva arriba, en pequeño, el título de su sección.
 * Lo marcado con [data-revela] (la respuesta de un ejemplo, para cuando el grupo ya lo resolvió
 * en el pizarrón) aparece con la flecha →, uno por uno; ← lo vuelve a ocultar.
 * Con #tele en la liga (…/signos.html#tele) la lección abre ya en este modo: sirve
 * para el navegador de la propia tele o una compu conectada a ella, sin teclado.
 * La tinta (escribir con el Apple Pencil encima de la tele, con el botón «Escribir») vive en
 * tinta.js: se carga la primera vez que se proyecta, con la misma versión que este archivo.
 * El espejo (espejo.js, que se carga junto con la tinta) mantiene igual la lección en dos
 * ventanas: la del iPad, donde se escribe y se toca, y la de la tele (tele.html), que la abre
 * dentro de un marco. En la tele la lección va sin controles y llenando la pantalla. En el iPad,
 * la pantalla toma la forma de la tele y va arriba; los controles quedan abajo. Para eso,
 * este archivo publica window.TercialProyeccion: avisa cada cambio de pantalla, de paso y de
 * zoom, y deja que el espejo los repita. En la tele, el zoom de cada pantalla es el del iPad.
 * La tecla F pide la pantalla completa.
 */
(function () {
  'use strict';

  var raiz = document.documentElement;
  var propio = document.currentScript && document.currentScript.src;
  var diapositivas = Array.prototype.slice.call(document.querySelectorAll('[data-diapositiva]'));
  if (!diapositivas.length) return;

  var actual = 0;
  var controles = null;

  // El espejo. modo es null (una sola ventana), 'mando' (el iPad, con la tele conectada) o 'tele'
  // (dentro de tele.html). aspecto es la forma de la tele, que el iPad copia.
  var modo = enTele() ? 'tele' : null;
  var aspecto = 16 / 9;
  var zooms = {};                // el zoom con que quedó cada pantalla
  var dictado = {};              // en la tele: el zoom que le dicta el iPad a cada pantalla
  var oyentes = [];
  if (modo) raiz.setAttribute('data-espejo', modo);

  function enTele() {
    try { return !!(window.frameElement && window.frameElement.hasAttribute('data-tele')); } catch (e) { return false; }
  }
  function avisa(tipo, datos) {
    oyentes.forEach(function (f) {
      try { f(tipo, datos || {}); } catch (e) { /* un oyente roto no detiene la clase */ }
    });
  }

  // El escenario: el rectángulo donde se dibuja la pantalla. Sin espejo, y en la tele, es toda la
  // ventana. En el iPad con la tele conectada, es el más grande con la forma de la tele, pegado
  // arriba: así cada pieza cae en el mismo lugar en las dos, y abajo quedan los controles.
  function escenario() {
    var w = window.innerWidth, h = window.innerHeight;
    if (modo !== 'mando') return { x: 0, y: 0, w: w, h: h };
    var ancho = Math.min(w, h * aspecto);
    return { x: (w - ancho) / 2, y: 0, w: ancho, h: ancho / aspecto };
  }

  // La unidad de la tele (--u). El diseño mide 100 × 56.25 unidades, un 16:9. En una pantalla
  // más cuadrada (un iPad 4:3, una MacBook 16:10) sobra alto: la unidad crece hasta conservar
  // el área del diseño, como mucho 15 %, y el texto se reacomoda en más renglones. En 16:9 o
  // más ancha, la unidad es la de siempre. Se mide sobre el escenario.
  function medir() {
    var e = escenario(), w = e.w, h = e.h;
    var u = Math.min(h / 56.25, Math.sqrt(w * h / 5625), w / 100 * 1.15);
    raiz.style.setProperty('--u', u.toFixed(2) + 'px');
    var vars = { '--escenario-x': e.x, '--escenario-y': e.y, '--escenario-w': e.w, '--escenario-h': e.h,
      '--franja': window.innerHeight - e.h };
    Object.keys(vars).forEach(function (k) {
      if (modo === 'mando') raiz.style.setProperty(k, vars[k].toFixed(1) + 'px');
      else raiz.style.removeProperty(k);
    });
  }

  function crearControles() {
    controles = document.createElement('div');
    controles.className = 'proyeccion-controles';
    controles.hidden = true;
    controles.innerHTML =
      '<span class="proyeccion-controles__cuenta" aria-live="polite"></span>' +
      '<button class="proyeccion-controles__boton" type="button" data-proyeccion-anterior aria-label="Pantalla anterior">←</button>' +
      '<button class="proyeccion-controles__boton" type="button" data-proyeccion-siguiente aria-label="Pantalla siguiente">→</button>' +
      '<button class="proyeccion-controles__salir" type="button" data-proyeccion-completa hidden>Pantalla completa</button>' +
      '<button class="proyeccion-controles__salir" type="button" data-proyeccion-tema hidden></button>' +
      '<button class="proyeccion-controles__salir" type="button" data-proyeccion-salir>Salir</button>';
    document.body.appendChild(controles);
    controles.querySelector('[data-proyeccion-anterior]').addEventListener('click', function () { avanza(-1); });
    controles.querySelector('[data-proyeccion-siguiente]').addEventListener('click', function () { avanza(1); });
    controles.querySelector('[data-proyeccion-salir]').addEventListener('click', salir);
    controles.querySelector('[data-proyeccion-completa]').addEventListener('click', pantallaCompleta);
    // Modo claro u oscuro, según la luz del salón. theme.js lo guarda en este aparato (se queda
    // también para leer la lección) y avisa a las otras ventanas abiertas del sitio.
    var tema = controles.querySelector('[data-proyeccion-tema]');
    if (window.ClasesTheme) {
      var rotulaTema = function () {
        tema.textContent = window.ClasesTheme.applied() === 'dark' ? 'Modo claro' : 'Modo oscuro';
      };
      rotulaTema();
      tema.hidden = false;
      tema.addEventListener('click', function () {
        window.ClasesTheme.set(window.ClasesTheme.applied() === 'dark' ? 'light' : 'dark');
      });
      window.addEventListener('tercial:themechange', rotulaTema);
    }
  }

  // La pantalla completa es un extra: si el navegador no la da o la quita, la proyección sigue.
  function pantallaCompleta() {
    if (!raiz.requestFullscreen || document.fullscreenElement) return;
    raiz.requestFullscreen().catch(function () {}).then(botonCompleta);
  }
  function botonCompleta() {
    if (!controles) return;
    controles.querySelector('[data-proyeccion-completa]').hidden =
      !raiz.hasAttribute('data-proyeccion') || !raiz.requestFullscreen || !!document.fullscreenElement;
  }

  function ir(indice, direccion) {
    var antes = actual;
    actual = Math.max(0, Math.min(diapositivas.length - 1, indice));
    if (antes !== actual) { diapositivas[antes].dispatchEvent(new CustomEvent('tercial:sale')); suelta(diapositivas[antes]); }
    diapositivas.forEach(function (d, k) {
      var esta = k === actual;
      d.classList.toggle('es-proyectada', esta);
      if (esta) d.removeAttribute('aria-hidden'); else d.setAttribute('aria-hidden', 'true');
    });
    diapositivas[actual].dispatchEvent(new CustomEvent('tercial:diapositiva', { detail: { direccion: direccion || 0 } }));
    ajusta(diapositivas[actual]);
    vigila(diapositivas[actual]);
    controles.querySelector('.proyeccion-controles__cuenta').textContent = (actual + 1) + ' de ' + diapositivas.length;
    controles.querySelector('[data-proyeccion-anterior]').disabled = actual === 0;
    controles.querySelector('[data-proyeccion-siguiente]').disabled = actual === diapositivas.length - 1;
    avisa('pantalla', { n: actual, dir: direccion || 0 });
  }

  // Avanza o regresa: primero los pasos de la pantalla actual, si los tiene; luego, de pantalla.
  function avanza(direccion) {
    var pasos = diapositivas[actual].__pasos;
    if (pasos && (direccion > 0 ? pasos.siguiente() : pasos.anterior())) { avisa('paso', { n: actual, dir: direccion }); return; }
    // En la primera o la última pantalla no hay a dónde ir: volver a llegar a la misma la
    // reiniciaría (el reto relámpago, si es la última, empezaría otra vez).
    if (actual + direccion < 0 || actual + direccion > diapositivas.length - 1) return;
    ir(actual + direccion, direccion);
  }

  // Las piezas que acomoda la pantalla: sus hijos, y los de cada herramienta abierta.
  function piezas(d) {
    var lista = [];
    Array.prototype.forEach.call(d.children, function (h) {
      if (h.hasAttribute('data-abre')) lista = lista.concat(piezas(h));
      else lista.push(h);
    });
    return lista;
  }

  // Alto que ocupan las piezas, y alto disponible dentro de los márgenes de la pantalla.
  function altoPiezas(lista) {
    var arriba = Infinity, abajo = -Infinity;
    lista.forEach(function (n) {
      var b = n.getBoundingClientRect();
      if (!b.height) return;
      arriba = Math.min(arriba, b.top); abajo = Math.max(abajo, b.bottom);
    });
    return abajo > arriba ? abajo - arriba : 0;
  }
  function altoUtil(d) {
    var cs = getComputedStyle(d);
    return d.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  }

  // Cabe si no se pasa de alto ni de ancho (una cuenta larga en un renglón, en una tele 4:3).
  function cabe(d) {
    return d.scrollHeight <= d.clientHeight + 2 && d.scrollWidth <= d.clientWidth + 2;
  }

  // Ajuste: si la pantalla se pasa de alto o de ancho, todas sus piezas se encogen por igual, lo
  // justo; si le sobra más de un tercio del alto, crecen hasta llenar 9 de cada 10 partes.
  // Lo que crece hasta llenar la pantalla: las piezas con --crece, de afuera hacia adentro (la primera que
  // lo trae manda; lo de adentro va con ella).
  function crecen(d) {
    var u = parseFloat(getComputedStyle(raiz).getPropertyValue('--u')) || window.innerWidth / 100, lista = [];
    (function baja(padre) {
      Array.prototype.forEach.call(padre.children, function (n) {
        if (n.hasAttribute('data-diapositiva') || ENCABEZADO(n)) return;
        var cs = getComputedStyle(n);
        if (cs.display === 'none') return;
        var tope = parseFloat(cs.getPropertyValue('--crece'));
        if (!(tope > 0)) { baja(n); return; }
        lista.push({ n: n, tope: Math.max(1, tope * u / letraDe(n)), frase: n.matches('.tele-idea__frase, .tele-idea__apoyo') });
      });
    })(d);
    return lista;
  }
  // La letra de una pieza: la más grande que lleva al menos la octava parte de lo escrito. Así no cuentan los
  // rótulos (más chicos) ni un signo suelto más alto que los demás, como el de la integral.
  function letraDe(n) {
    var por = {}, total = 0, paseo = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), t;
    while ((t = paseo.nextNode())) {
      var largo = t.nodeValue.replace(/[\s∫]+/g, '').length;
      if (!largo) continue;
      var cs = getComputedStyle(t.parentElement);
      if (cs.display === 'none' || cs.position === 'absolute') continue;
      por[cs.fontSize] = (por[cs.fontSize] || 0) + largo; total += largo;
    }
    var tallas = Object.keys(por).filter(function (k) { return por[k] >= total / 8; }).map(parseFloat);
    return tallas.length ? Math.max.apply(null, tallas) : parseFloat(getComputedStyle(n).fontSize);
  }
  function ENCABEZADO(n) { return n.matches('.section-header, .pantalla-contexto'); }

  // Cabe dentro de los márgenes, de verdad: ni las piezas ni lo que llevan adentro se salen.
  function cabeEnMargen(d, lista) {
    if (!cabe(d)) return false;
    var cs = getComputedStyle(d), caja = d.getBoundingClientRect();
    var derecha = caja.right - parseFloat(cs.paddingRight) + 1.5, abajo = caja.bottom - parseFloat(cs.paddingBottom) + 1.5;
    return lista.every(function (n) {
      var b = n.getBoundingClientRect();
      // Una fracción asoma un poco de su renglón: eso no es salirse.
      return !b.width || n.getAttribute('data-lado') === 'figura' ||
        (b.right <= derecha && b.bottom <= abajo && n.scrollWidth <= n.clientWidth + 2 &&
         n.scrollHeight <= n.clientHeight + parseFloat(cs.paddingBottom) * 0.12);
    });
  }

  // z > 1: crece sólo la cuenta, cada pieza hasta su tope. z < 1: se encoge la cuenta y, sólo si no basta, también
  // la frase (nunca el encabezado).
  function pon(d, lista, z) {
    var suyas = lista.crecen, resto = z < 1 ? Math.min(1, z + 0.22) : 1;
    if (!suyas) { lista.forEach(function (n) { n.style.zoom = z !== 1 ? z.toFixed(3) : ''; }); return; }
    lista.forEach(function (n) { n.style.zoom = resto < 1 && n.getAttribute('data-lado') !== 'figura' ? resto.toFixed(3) : ''; });
    var hayCuenta = suyas.some(function (c) { return !c.frase; });
    suyas.forEach(function (c) {
      var suelta = lista.indexOf(c.n) >= 0;
      var k = z > 1 ? Math.min(z, c.tope) : c.frase && hayCuenta ? (suelta ? resto : 1) : suelta ? z : z / resto;
      c.n.style.zoom = k !== 1 ? k.toFixed(3) : '';
    });
  }
  function zoomLleno(d, lista) {
    var todas = lista.concat(lista.crecen.map(function (c) { return c.n; })), bajo, alto, z, k;
    pon(d, lista, 1);
    if (cabeEnMargen(d, todas)) {
      bajo = 1; alto = Math.max.apply(null, lista.crecen.map(function (c) { return c.tope; }));
      pon(d, lista, alto);
      if (cabeEnMargen(d, todas)) return alto;
    } else { bajo = 0.65; alto = 1; }
    for (k = 0; k < 8; k++) {
      z = (bajo + alto) / 2;
      pon(d, lista, z);
      if (cabeEnMargen(d, todas)) bajo = z; else alto = z;
    }
    // La misma holgura que abajo, y por la misma razón.
    z = bajo > 1 ? Math.max(1, bajo * 0.985) : Math.max(0.65, bajo * 0.97);
    for (k = 0; k < 8; k++) {
      pon(d, lista, z);
      if (cabeEnMargen(d, todas) || z <= 0.65) break;
      z = Math.max(0.65, z - 0.015);
    }
    return z;
  }

  function zoomJusto(d, lista) {
    if (lista.crecen) return zoomLleno(d, lista);
    var tipo = d.getAttribute('data-diapositiva');
    lista.forEach(function (n) { n.style.zoom = ''; });
    if (cabe(d)) {
      if (tipo !== 'una' && tipo !== 'dos') return 1;
      var util = altoUtil(d), ocupado = altoPiezas(lista);
      if (!ocupado || ocupado > util * 0.66) return 1;
      var menos = 1, mas = 1.3;
      for (var j = 0; j < 7; j++) {
        var z = (menos + mas) / 2;
        lista.forEach(function (n) { n.style.zoom = z; });
        if (cabe(d) && altoPiezas(lista) <= util * 0.9) menos = z; else mas = z;
      }
      return menos > 1.01 ? menos : 1;
    }
    var bajo = 0.65, alto = 1;
    for (var k = 0; k < 7; k++) {
      var medio = (bajo + alto) / 2;
      lista.forEach(function (n) { n.style.zoom = medio; });
      if (cabe(d)) bajo = medio; else alto = medio;
    }
    // Con el mismo zoom, el texto no siempre se reacomoda igual: un borde que se redondea distinto
    // cambia un pixel el ancho y baja un renglón que apenas cabía. Se deja un 3 % de holgura y se
    // confirma; si ya no cabe, se baja un poco más.
    bajo = Math.max(0.65, bajo * 0.97);
    for (var paso = 0; paso < 8 && bajo > 0.65; paso++) {
      lista.forEach(function (n) { n.style.zoom = bajo.toFixed(3); });
      if (cabe(d)) break;
      bajo = Math.max(0.65, bajo - 0.015);
    }
    return bajo;
  }
  var esperas = [];
  // Si el título no llega hasta el dibujo, el dibujo puede subir hasta arriba (la hoja decide qué hacer con la clase).
  function sube(d) {
    var cab = d.querySelector(':scope > .section-header, :scope > .pantalla-contexto'), fig = d.querySelector(':scope > [data-lado="figura"]');
    d.classList.remove('es-figura-alta');
    if (!cab || !fig) return;
    var paseo = document.createTreeWalker(cab, NodeFilter.SHOW_TEXT), t, derecha = 0, r = document.createRange();
    while ((t = paseo.nextNode())) {
      if (!t.nodeValue.trim()) continue;
      r.selectNodeContents(t); derecha = Math.max(derecha, r.getBoundingClientRect().right);
    }
    if (derecha && derecha < fig.getBoundingClientRect().left - 8) d.classList.add('es-figura-alta');
  }

  // Los renglones de una frase, con lo que mide cada uno.
  function renglones(p) {
    var r = document.createRange(), lista = [];
    r.selectNodeContents(p);
    Array.prototype.forEach.call(r.getClientRects(), function (c) {
      var u = lista[lista.length - 1], y = (c.top + c.bottom) / 2;
      if (!c.width) return;
      if (u && y > u.arriba && y < u.abajo) { u.de = Math.min(u.de, c.left); u.a = Math.max(u.a, c.right); }
      else lista.push({ arriba: c.top, abajo: c.bottom, de: c.left, a: c.right });
    });
    return lista.map(function (x) { return x.a - x.de; });
  }
  function parejo(anchos) { return Math.min.apply(null, anchos) / Math.max.apply(null, anchos); }

  // Si la frase ocupa dos renglones, son parejos (text-wrap: balance, en tele-figuras.css). Las palabras cortas van
  // pegadas a la que sigue, para que ninguno acabe en «la», «de» o «un». Se decide ya con el tamaño final: si así
  // hiciera falta otro renglón o quedaran disparejos, la frase se queda como estaba.
  var CORTA = /^[(¿¡«]?(a|al|con|cada|de|del|dos|e|el|en|es|la|las|lo|los|más|menos|ni|no|o|por|que|se|si|sin|su|sus|tu|tus|u|un|una|y)$/i;
  function desata(d) {
    (d.__atadas || []).forEach(function (x) { if (x[0].nodeValue === x[2]) x[0].nodeValue = x[1]; });
    d.__atadas = [];
  }
  function ata(d) {
    Array.prototype.forEach.call(d.querySelectorAll('.tele-idea__frase'), function (p) {
      if (getComputedStyle(p).getPropertyValue('text-wrap').indexOf('balance') < 0) return;
      var sin = renglones(p), antes = [], paseo = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), t, con;
      if (sin.length < 2) return;
      while ((t = paseo.nextNode())) {
        if (t.parentElement.closest('[data-dice]')) continue;
        antes.push([t, t.nodeValue]);
        // Un grupo de 14 letras ya no se alarga: en una columna angosta tiene que caber.
        var palabras = t.nodeValue.split(/[ \n\t\r]+/), grupo = palabras[0], hecho = '', k;
        for (k = 1; k < palabras.length; k++) {
          if (CORTA.test(palabras[k - 1]) && grupo.length < 14) grupo += '\u00a0' + palabras[k];
          else { hecho += grupo + ' '; grupo = palabras[k]; }
        }
        t.nodeValue = hecho + grupo;
        antes[antes.length - 1].push(t.nodeValue);
      }
      con = renglones(p);
      if (con.length > sin.length || p.scrollWidth > p.clientWidth + 2 || parejo(con) < Math.min(parejo(sin), 0.54)) {
        antes.forEach(function (x) { x[0].nodeValue = x[1]; });
      } else d.__atadas = (d.__atadas || []).concat(antes);
    });
  }

  // Cada rótulo va a la izquierda de su cuenta. Si así la cuenta tiene que encogerse, se prueba con el rótulo arriba
  // y se queda lo que dé la letra más grande.
  function apila(d, si) {
    var pilas = d.querySelectorAll('.tele-formulas--dos');
    Array.prototype.forEach.call(pilas, function (f) { f.classList.toggle('es-pila', si); });
    return pilas.length > 0;
  }
  function zoomApilado(d, lista) {
    var z = zoomJusto(d, lista), alto;
    if (z >= 1 || !apila(d, true)) return z;
    alto = zoomJusto(d, lista);
    if (alto > z * 1.08) return alto;
    apila(d, false);
    return z;
  }
  // En la tele: si con el zoom del iPad los rótulos no caben a la izquierda, es que allá van arriba.
  function apilaComoElIpad(d, lista, z) {
    pon(d, lista, z);
    if (!cabeEnMargen(d, lista.concat(lista.crecen.map(function (c) { return c.n; })))) apila(d, true);
  }

  function ajusta(d) {
    if (!d || !d.classList.contains('es-proyectada')) return;
    var lista = piezas(d), k = diapositivas.indexOf(d), z;
    lista.forEach(function (n) { n.style.zoom = ''; });
    desata(d);
    apila(d, false);
    sube(d);
    if (d.__largos) d.__largos(true);   // lo que cambia al moverse se mide con su valor más largo
    var suyas = crecen(d);
    if (suyas.length) {
      lista = lista.filter(function (n) { return !ENCABEZADO(n); });
      lista.crecen = suyas;
      d.__crecen = suyas;
    }
    d.classList.remove('es-larga');
    // En la tele manda el iPad: con el mismo zoom, cada renglón se corta igual en las dos y la
    // tinta cae sobre lo mismo.
    if (modo === 'tele' && dictado[k] != null) {
      z = dictado[k];
      if (lista.crecen) apilaComoElIpad(d, lista, z);
    } else if (d.__partes) z = d.__partes.menor(function () { return zoomJusto(d, lista); });
    else z = lista.crecen ? zoomApilado(d, lista) : zoomJusto(d, lista);
    pon(d, lista, z);
    ata(d);
    if (d.__largos) d.__largos(false);
    // Ni así cabe: se puede desplazar, en vez de cortarse.
    if (d.scrollHeight > d.clientHeight + 2) d.classList.add('es-larga');
    if (zooms[k] !== z) { zooms[k] = z; avisa('zoom', { n: k, z: z }); }
  }
  // Las escenas y las letras terminan de cargar un poco después: se mide otra vez.
  function vigila(d) {
    esperas.forEach(clearTimeout);
    esperas = [400, 1500].map(function (ms) { return setTimeout(function () { ajusta(d); }, ms); });
  }
  function suelta(d) {
    piezas(d).forEach(function (n) { n.style.zoom = ''; });
    (d.__crecen || []).forEach(function (c) { c.n.style.zoom = ''; });
    d.classList.remove('es-larga');
    d.classList.remove('es-figura-alta');
    desata(d);
    apila(d, false);
  }

  // Una tabla larga, por partes: las flechas las recorren antes de cambiar de pantalla.
  function partes(d) {
    var tabla = Array.prototype.filter.call(d.querySelectorAll('table[data-filas-por-pantalla]'), function (t) {
      return t.closest('[data-diapositiva]') === d;
    })[0];
    if (!tabla || !tabla.tBodies.length) return;
    var porParte = parseInt(tabla.getAttribute('data-filas-por-pantalla'), 10) || 6;
    var grupos = Array.prototype.slice.call(tabla.tBodies);
    var filas = grupos.reduce(function (todas, g) { return todas.concat(Array.prototype.slice.call(g.rows)); }, []);
    var total = Math.ceil(filas.length / porParte);
    if (total < 2) return;
    var parte = 0;
    var cuenta = document.createElement('p');
    cuenta.className = 'tabla-partes';
    var caja = tabla.closest('.reference-table-wrap');
    (caja && caja !== d ? caja : tabla).insertAdjacentElement('afterend', cuenta);
    function muestra(n) {
      parte = n;
      filas.forEach(function (f, k) { f.classList.toggle('es-otra-parte', Math.floor(k / porParte) !== n); });
      cuenta.textContent = (grupos.length > 1 ? 'Parte ' + (n + 1) + ' de ' + total :
        'Filas ' + (n * porParte + 1) + ' a ' + Math.min(filas.length, (n + 1) * porParte) + ' de ' + filas.length) +
        (n < total - 1 ? ' →' : '');
    }
    // El zoom de la pantalla es el que deja caber a la parte más alta: la letra no cambia entre partes.
    d.__partes = {
      menor: function (medida) {
        var vista = parte, z = Infinity;
        for (var k = 0; k < total; k++) { muestra(k); z = Math.min(z, medida()); }
        muestra(vista);
        return z;
      }
    };
    d.__pasos = {
      siguiente: function () { if (parte >= total - 1) return false; muestra(parte + 1); d.scrollTop = 0; return true; },
      anterior: function () { if (parte <= 0) return false; muestra(parte - 1); d.scrollTop = 0; return true; }
    };
    // El espejo pregunta en qué parte va y la pone igual en la otra ventana.
    d.__espejo = {
      estado: function () { return parte; },
      aplica: function (n) { if (n >= 0 && n < total && n !== parte) { muestra(n); d.scrollTop = 0; } }
    };
    d.addEventListener('tercial:diapositiva', function (evento) {
      muestra(evento.detail && evento.detail.direccion < 0 ? total - 1 : 0);
    });
    muestra(0);
  }
  // La pantalla que lleva el dibujo de otra: una copia, con sus id propios para no repetirlos.
  diapositivas.forEach(function (d, k) {
    var de = d.getAttribute('data-figura-de'), origen = de && document.getElementById(de);
    var dibujo = origen && (origen.matches('svg') ? origen : origen.querySelector('svg'));
    if (!dibujo) return;
    var copia = dibujo.cloneNode(true), caja = document.createElement('figure');
    [copia].concat(Array.prototype.slice.call(copia.querySelectorAll('[id]'))).forEach(function (n) {
      if (n.id) n.id = n.id + '-t' + k;
    });
    Array.prototype.forEach.call(copia.querySelectorAll('*'), function (n) {
      Array.prototype.forEach.call(n.attributes, function (a) {
        if (/url\(#/.test(a.value)) a.value = a.value.replace(/url\(#([^)]+)\)/g, 'url(#$1-t' + k + ')');
        else if (/^(xlink:)?href$/.test(a.name) && a.value.charAt(0) === '#') a.value += '-t' + k;
      });
    });
    if (copia.getAttribute('aria-labelledby')) copia.setAttribute('aria-labelledby', copia.getAttribute('aria-labelledby').split(/\s+/).map(function (i) { return i + '-t' + k; }).join(' '));
    caja.className = 'leccion-figura'; caja.setAttribute('data-lado', 'figura'); caja.setAttribute('data-solo-proyeccion', '');
    caja.appendChild(copia); d.appendChild(caja);
  });

  diapositivas.forEach(partes);

  // Lo que se revela con la flecha: aparece uno por uno con → y se oculta con ←. Al llegar de
  // regreso, ya está todo a la vista. Ocupa su lugar desde el principio: al revelarlo, nada se
  // mueve ni cambia el zoom.
  function revelables(d) {
    if (d.__pasos) return;
    var lista = Array.prototype.filter.call(d.querySelectorAll('[data-revela]'), function (n) {
      return n.closest('[data-diapositiva]') === d;
    });
    if (!lista.length) return;
    var vistos = 0;
    function muestra(n) {
      vistos = n;
      lista.forEach(function (el, k) { el.classList.toggle('es-revelado', k < n); });
    }
    d.__pasos = {
      siguiente: function () { if (vistos >= lista.length) return false; muestra(vistos + 1); return true; },
      anterior: function () { if (vistos <= 0) return false; muestra(vistos - 1); return true; }
    };
    d.__espejo = {
      estado: function () { return vistos; },
      aplica: function (n) { if (n >= 0 && n <= lista.length) muestra(n); }
    };
    d.addEventListener('tercial:diapositiva', function (evento) {
      muestra(evento.detail && evento.detail.direccion < 0 ? lista.length : 0);
    });
    muestra(0);
  }
  diapositivas.forEach(revelables);

  // Una pantalla dentro de otra (una figura, un ejemplo, una nota) lleva arriba, en pequeño, el
  // título de su sección: se lee como continuación. Sólo se ve en la tele. Una sección que no es
  // pantalla también lo presta si lleva data-contexto.
  function contexto(d) {
    if (d.querySelector('.section-header')) return;
    var padre = d, titulo = null;
    while (!titulo && (padre = padre.parentElement && padre.parentElement.closest('[data-diapositiva], [data-contexto]'))) {
      titulo = padre.querySelector(':scope > .section-header .section-header__title');
    }
    if (!titulo) return;
    var cabeza = document.createElement('span');
    cabeza.className = 'pantalla-contexto';
    cabeza.setAttribute('aria-hidden', 'true');
    Array.prototype.forEach.call(titulo.childNodes, function (n) { cabeza.appendChild(n.cloneNode(true)); });
    d.insertBefore(cabeza, d.firstChild);
  }
  diapositivas.forEach(contexto);

  // La sección cuyo borde superior está más cerca de la parte de arriba de la ventana.
  function laQueSeVe() {
    var mejor = 0, distancia = Infinity;
    diapositivas.forEach(function (d, k) {
      if (d.hasAttribute('data-solo-proyeccion')) return;
      var y = Math.abs(d.getBoundingClientRect().top);
      if (y < distancia) { distancia = y; mejor = k; }
    });
    return mejor;
  }

  // La tinta y el espejo, en ese orden: el espejo usa la tinta, y los dos escuchan los toques.
  var tintaPedida = false;
  function cargaTinta() {
    if (tintaPedida || !propio || !/leccion\.js/.test(propio)) return;
    tintaPedida = true;
    ['tinta.js', 'espejo.js'].forEach(function (nombre) {
      var s = document.createElement('script');
      s.async = false;
      s.src = propio.replace(/leccion\.js/, nombre);
      document.head.appendChild(s);
    });
  }

  // Una animación que deja aire en su recuadro se proyecta recortada a lo que usa: data-tele-caja="x y ancho alto".
  function recorta(dentro) {
    document.querySelectorAll('svg[data-tele-caja]').forEach(function (s) {
      if (dentro) s.setAttribute('data-caja', s.getAttribute('viewBox'));
      s.setAttribute('viewBox', s.getAttribute(dentro ? 'data-tele-caja' : 'data-caja'));
    });
  }

  function entrar() {
    if (raiz.hasAttribute('data-proyeccion')) return;
    if (!controles) crearControles();
    var inicio = laQueSeVe();
    medir();
    raiz.setAttribute('data-proyeccion', '');
    recorta(true);
    // En la tele no hay controles: se maneja desde el iPad (o con el teclado). El CSS de la
    // proyección los muestra aunque lleven hidden, así que se quitan en línea.
    controles.hidden = modo === 'tele';
    if (modo === 'tele') controles.style.display = 'none';
    ir(inicio);
    botonCompleta();
    if (modo !== 'tele') pantallaCompleta();
    cargaTinta();
    avisa('entra');
  }

  function salir() {
    if (!raiz.hasAttribute('data-proyeccion') || modo === 'tele') return;
    var vista = diapositivas[actual];
    vista.dispatchEvent(new CustomEvent('tercial:sale'));
    suelta(vista);
    esperas.forEach(clearTimeout);
    raiz.removeAttribute('data-proyeccion');
    recorta(false);
    raiz.style.removeProperty('--u');
    diapositivas.forEach(function (d) { d.classList.remove('es-proyectada'); d.removeAttribute('aria-hidden'); });
    controles.hidden = true;
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
    // Al salir, la liga deja de decir #tele: si se recarga, abre en lectura.
    if (location.hash === '#tele' && history.replaceState) history.replaceState(null, '', location.pathname + location.search);
    if (!vista.hasAttribute('data-solo-proyeccion')) vista.scrollIntoView({ block: 'start' });
    avisa('sale');
  }

  // Algo cambió dentro de la pantalla (un botón, la pregunta del reto): se mide otra vez.
  function cambio(evento) {
    var d = diapositivas[actual];
    if (!raiz.hasAttribute('data-proyeccion') || !d.contains(evento.target)) return;
    if (evento.detail && evento.detail.quieta) return;   // algo se arrastra: la letra no cambia de tamaño
    setTimeout(function () { ajusta(d); }, 60);
  }
  document.addEventListener('click', cambio);
  document.addEventListener('tercial:cambia', cambio);

  window.addEventListener('resize', function () {
    if (!raiz.hasAttribute('data-proyeccion')) return;
    medir();
    ajusta(diapositivas[actual]);
  });

  // Si el navegador quita la pantalla completa, la proyección sigue: sólo se ofrece volver.
  document.addEventListener('fullscreenchange', function () {
    botonCompleta();
    if (raiz.hasAttribute('data-proyeccion')) { medir(); ajusta(diapositivas[actual]); }
  });

  document.addEventListener('keydown', function (evento) {
    var t = evento.target;
    if (evento.defaultPrevented || evento.metaKey || evento.ctrlKey || evento.altKey) return;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    // Dentro de un control con teclas propias (un desplegable, una lista), las teclas son suyas.
    if (t && t.closest && t.closest('[role="listbox"], [role="combobox"], [role="menu"], [role="slider"], [aria-haspopup]')) return;
    var proyectando = raiz.hasAttribute('data-proyeccion');
    if (!proyectando) {
      if (evento.key === 'p' || evento.key === 'P') { entrar(); evento.preventDefault(); }
      return;
    }
    // La barra espaciadora sobre un botón lo oprime; no avanza la pantalla.
    if (evento.key === ' ' && t && t.tagName === 'BUTTON') return;
    switch (evento.key) {
      case 'ArrowRight': case 'PageDown': case ' ': avanza(1); break;
      case 'ArrowLeft': case 'PageUp': avanza(-1); break;
      case 'Home': ir(0); break;
      case 'End': ir(diapositivas.length - 1); break;
      // La tele no sale de la proyección: se sale desde el iPad.
      case 'Escape': case 'p': case 'P': if (modo === 'tele') return; salir(); break;
      case 'f': case 'F': completaDesdeTeclado(); break;
      default: return;
    }
    evento.preventDefault();
  });

  // En la tele, la pantalla completa es la de tele.html, que contiene a la lección.
  function completaDesdeTeclado() {
    if (modo !== 'tele') { pantallaCompleta(); return; }
    try {
      var arriba = window.parent.document;
      if (!arriba.fullscreenElement && arriba.documentElement.requestFullscreen) {
        arriba.documentElement.requestFullscreen().catch(function () {});
      }
    } catch (e) { /* sin acceso a la página de la tele: no pasa nada */ }
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-proyectar]'), function (boton) {
    boton.addEventListener('click', entrar);
  });

  // Lo que usa el espejo (espejo.js).
  window.TercialProyeccion = {
    diapositivas: diapositivas,
    actual: function () { return actual; },
    proyectando: function () { return raiz.hasAttribute('data-proyeccion'); },
    rol: function () { return modo === 'tele' ? 'tele' : 'mando'; },
    ir: function (n, direccion) { if (raiz.hasAttribute('data-proyeccion')) ir(n, direccion); },
    escucha: function (f) { oyentes.push(f); },
    zoom: function (n) { return zooms[n]; },
    // En la tele: el zoom que el iPad usó en la pantalla n.
    dictaZoom: function (n, z) {
      if (modo !== 'tele' || !(z > 0) || dictado[n] === z) return;
      dictado[n] = z;
      if (n === actual && raiz.hasAttribute('data-proyeccion')) ajusta(diapositivas[n]);
    },
    // En el iPad: 'mando' con la forma de la tele mientras está conectada; null si no.
    espejo: function (nuevo, forma) {
      if (modo === 'tele') return;
      var antes = modo + ':' + aspecto;
      modo = nuevo === 'mando' ? 'mando' : null;
      if (forma > 0) aspecto = forma;
      if (modo) raiz.setAttribute('data-espejo', modo); else raiz.removeAttribute('data-espejo');
      if (antes === modo + ':' + aspecto || !raiz.hasAttribute('data-proyeccion')) return;
      medir();
      ajusta(diapositivas[actual]);
    }
  };

  if (location.hash === '#tele') {
    window.scrollTo(0, 0);
    entrar();
  }
})();
