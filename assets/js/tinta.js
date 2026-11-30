/*
 * tinta.js — escribir con el lápiz encima de la proyección.
 *
 * Al proyectar, el botón «Escribir» de los controles (abajo a la derecha) prende la tinta: el
 * Apple Pencil, o el mouse, escribe encima de la pantalla. El dedo sigue haciendo lo de
 * siempre: oprimir botones y pasar pantallas con ← →. La palma no raya, porque sólo escribe el
 * lápiz. El trazo engorda con la presión.
 * Con la tinta prendida aparecen sus herramientas:
 *   - tres colores: el del texto, el acento de la página y rojo para lo muy importante (Gil,
 *     2026-11-23);
 *   - el «Resaltador», amarillo y transparente, que marca encima del texto sin taparlo;
 *   - el «Borrador», que quita un trazo completo al tocarlo. Mientras está prendido aparece
 *     «Borrar todo», que pide un segundo toque para no borrar por accidente;
 *   - «Apuntes», cuando ya hay algo escrito: arma un PDF con las pantallas donde se escribió,
 *     con su tinta, para compartirlo (apuntes.js, que se carga al oprimirlo).
 * Lo demás va sin botones, como en Goodnotes, Notability o Procreate (Gil, 2026-11-30):
 *   - un toque con dos dedos deshace lo último y uno con tres lo rehace (⌘Z y ⇧⌘Z en la compu);
 *   - un trazo más o menos recto se endereza si el lápiz se queda quieto un momento antes de
 *     levantarse. Mientras no se levante, la punta de la recta sigue al lápiz, y cerca de lo
 *     horizontal o de lo vertical se acomoda sola. Las letras no se enderezan: son cortas.
 * Cada pantalla guarda su tinta: al regresar a ella, ahí sigue. La tinta se mide en unidades de
 * la tele (--u), desde la esquina de arriba a la izquierda del contenido, así que se queda sobre
 * lo que se escribió aunque la ventana cambie de tamaño, la pantalla se ajuste o se desplace.
 * Se guarda en la pestaña unas horas: si Safari recarga la página a media clase, la tinta sigue.
 *
 * leccion.js lo carga al entrar a la proyección. Este archivo no toca leccion.js: sigue la
 * pantalla actual por la clase «es-proyectada» y pone sus botones en los controles.
 * El espejo (espejo.js) copia la tinta a la otra ventana con window.TercialTinta: cada trazo se
 * avisa mientras se escribe, y los que llegan de la otra ventana se dibujan igual. La tinta sólo
 * se dibuja dentro de la pantalla: en el iPad conectado a la tele, lo de abajo son los controles.
 */
(function () {
  'use strict';

  if (window.__tercialTinta) return;
  window.__tercialTinta = true;

  var raiz = document.documentElement;
  var diapositivas = Array.prototype.slice.call(document.querySelectorAll('[data-diapositiva]'));
  if (!diapositivas.length) return;

  // Su hoja de estilos vive junto a las demás: …/css/tinta.css, con la misma versión.
  var propio = document.currentScript && document.currentScript.src;
  if (propio && /\/js\/tinta\.js/.test(propio)) {
    var hoja = document.createElement('link');
    hoja.rel = 'stylesheet';
    hoja.href = propio.replace(/\/js\/tinta\.js/, '/css/tinta.css');
    document.head.appendChild(hoja);
  }

  var GROSOR = 0.34;                 // en u, con la presión de en medio
  var RESALTADOR = 2.1;              // ancho del resaltador, en u: el de un renglón de la tele
  var BORRADOR = 1.1;                // radio del borrador, en u
  var QUIETO = 450;                  // ms con el lápiz quieto para que un trazo recto se enderece
  var RECTA_MIN = 4;                 // largo mínimo, en u, para enderezarse: las letras no llegan
  var VIGENCIA = 6 * 60 * 60 * 1000; // lo guardado vale seis horas: la siguiente clase empieza limpia
  var CLAVE = 'tercial:tinta:' + location.pathname;

  // pantalla (índice) → trazos { c: 'texto' | 'acento' | 'roja' | 'resaltador', p: [x, y, grosor, …] }
  var tinta = {};
  var escribiendo = false, color = 'texto', borrador = false, resaltando = false;
  var lienzo = null, ctx = null, fondo = null, ctxR = null, barra = null, recortado = false;
  var actual = -1, marco = null;
  var trazo = null, puntero = null, borrando = null, presion = 0.5, ultimo = -1e9;
  var quieto = null, ancla = null;   // el reloj del lápiz quieto y dónde empezó a contar
  var pregunta = null, aviso = null;
  // Lo que se puede deshacer y rehacer, por pantalla: cómo estaba su tinta antes de cada cambio.
  var atras = {}, adelante = {}, anotado = false;
  // El espejo: quién escucha lo que se escribe aquí, y los trazos que llegan a medias de la otra ventana.
  var oyentes = [], ajenos = {}, enviados = 0;
  var serie = Math.random().toString(36).slice(2, 7), cuenta = 0;
  function avisa(m) {
    oyentes.forEach(function (f) { try { f(m); } catch (e) { /* un oyente roto no detiene la tinta */ } });
  }

  // ---------- Dónde está el contenido ----------

  // Las piezas de la pantalla, como las cuenta leccion.js: sus hijos y los de cada herramienta abierta.
  function piezas(d) {
    var lista = [];
    Array.prototype.forEach.call(d.children, function (h) {
      if (h.hasAttribute('data-abre')) lista = lista.concat(piezas(h));
      else lista.push(h);
    });
    return lista;
  }

  // El marco de la tinta: la esquina del contenido (el borde izquierdo de la pantalla, sin su
  // margen, y lo más alto de sus piezas) y la unidad, que es la u de la tele por el zoom con que
  // leccion.js acomodó las piezas. Si el contenido crece, se encoge o se desplaza, la tinta va con él.
  function mide() {
    var d = diapositivas[actual];
    if (!d || !raiz.hasAttribute('data-proyeccion')) return null;
    var lista = piezas(d), arriba = Infinity, zoom = 1;
    lista.forEach(function (n) {
      var b = n.getBoundingClientRect();
      if (!b.height) return;
      if (b.top < arriba) arriba = b.top;
      if (zoom === 1 && n.style.zoom) zoom = parseFloat(n.style.zoom) || 1;
    });
    var caja = d.getBoundingClientRect(), cs = getComputedStyle(d);
    var u = parseFloat(raiz.style.getPropertyValue('--u')) || parseFloat(cs.getPropertyValue('--u')) || 10;
    if (!isFinite(arriba)) arriba = caja.top + parseFloat(cs.paddingTop);
    return { x: caja.left + parseFloat(cs.paddingLeft), y: arriba, k: u * zoom };
  }

  // ---------- Los lienzos ----------
  // Dos: el del resaltador, abajo, que se mezcla con la pantalla (tinta.css), y el de la pluma, encima.

  function prepara() {
    if (lienzo) return;
    fondo = document.createElement('canvas');
    fondo.className = 'tinta-lienzo tinta-lienzo--resaltador';
    fondo.setAttribute('aria-hidden', 'true');
    lienzo = document.createElement('canvas');
    lienzo.className = 'tinta-lienzo';
    lienzo.setAttribute('aria-hidden', 'true');
    // La pluma va primero en el documento (es la que buscan las pruebas y el espejo); el
    // resaltador queda debajo por su z-index, no por el orden.
    document.body.appendChild(lienzo);
    document.body.appendChild(fondo);
    ctxR = fondo.getContext('2d');
    ctx = lienzo.getContext('2d');
  }

  function dimensiona() {
    var r = window.devicePixelRatio || 1, w = window.innerWidth, h = window.innerHeight;
    var ancho = Math.round(w * r), alto = Math.round(h * r);
    if (recortado) { ctx.restore(); ctxR.restore(); recortado = false; }
    // Cambiar el tamaño de un lienzo lo deja como nuevo.
    [lienzo, fondo].forEach(function (c) {
      if (c.width !== ancho || c.height !== alto) { c.width = ancho; c.height = alto; }
    });
    [ctx, ctxR].forEach(function (g) {
      g.setTransform(ancho / w, 0, 0, alto / h, 0, 0);
      g.clearRect(0, 0, w, h);
    });
  }

  // La tinta sólo se ve dentro de la pantalla: en el iPad conectado a la tele, abajo van los controles.
  function recorta() {
    var d = diapositivas[actual];
    if (!d) return;
    var b = d.getBoundingClientRect();
    [ctx, ctxR].forEach(function (g) {
      g.save();
      g.beginPath();
      g.rect(b.left, b.top, b.width, b.height);
      g.clip();
    });
    recortado = true;
  }
  function dentro(e) {
    var d = diapositivas[actual];
    if (!d) return false;
    var b = d.getBoundingClientRect();
    return e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom;
  }

  // Los colores salen de la página (cambian con el tema y con el nivel): se piden al dibujar.
  var TOKEN = { acento: '--color-accent', roja: '--tinta-roja', resaltador: '--tinta-resaltador', texto: '--color-text-primary' };
  var RESPALDO = { acento: '#c2410c', roja: '#d0172f', resaltador: '#ffd23f', texto: '#1f1a16' };
  function tono(c) {
    var d = diapositivas[actual] || raiz, cs = getComputedStyle(d);
    return cs.getPropertyValue(TOKEN[c] || TOKEN.texto).trim() || RESPALDO[c] || RESPALDO.texto;
  }
  function estilo(c) {
    ctx.strokeStyle = ctx.fillStyle = tono(c);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }

  function X(p, i) { return marco.x + p[3 * i] * marco.k; }
  function Y(p, i) { return marco.y + p[3 * i + 1] * marco.k; }
  function G(p, i) { return Math.max(0.75, p[3 * i + 2] * marco.k); }

  // El trazo se suaviza con curvas que pasan por la mitad entre dos puntos. El tramo i va del punto
  // medio anterior al siguiente, con el punto i de control y su propio grosor; el primero sale del
  // primer punto y el último llega al último. Así se puede dibujar mientras se escribe, tramo a
  // tramo, y queda igual que al dibujarlo entero.
  function tramo(p, i, n) {
    ctx.beginPath();
    ctx.lineWidth = G(p, i);
    if (i === 0) {
      ctx.moveTo(X(p, 0), Y(p, 0));
      ctx.lineTo((X(p, 0) + X(p, 1)) / 2, (Y(p, 0) + Y(p, 1)) / 2);
    } else if (i === n - 1) {
      ctx.moveTo((X(p, i - 1) + X(p, i)) / 2, (Y(p, i - 1) + Y(p, i)) / 2);
      ctx.lineTo(X(p, i), Y(p, i));
    } else {
      ctx.moveTo((X(p, i - 1) + X(p, i)) / 2, (Y(p, i - 1) + Y(p, i)) / 2);
      ctx.quadraticCurveTo(X(p, i), Y(p, i), (X(p, i) + X(p, i + 1)) / 2, (Y(p, i) + Y(p, i + 1)) / 2);
    }
    ctx.stroke();
  }
  function punto(p) {
    ctx.beginPath();
    ctx.arc(X(p, 0), Y(p, 0), G(p, 0) / 2, 0, 2 * Math.PI);
    ctx.fill();
  }
  // El resaltador es de un solo ancho y transparente: se dibuja entero, de un trazo, para que sus
  // tramos no se encimen y se vean más oscuros en las uniones. Su punta es plana, como la de un plumón.
  function resaltado(t) {
    var p = t.p, n = p.length / 3;
    if (n < 2) return;
    ctxR.strokeStyle = tono('resaltador');
    ctxR.lineWidth = G(p, 0);
    ctxR.lineCap = 'butt';
    ctxR.lineJoin = 'round';
    ctxR.beginPath();
    ctxR.moveTo(X(p, 0), Y(p, 0));
    for (var i = 1; i < n - 1; i++) {
      ctxR.quadraticCurveTo(X(p, i), Y(p, i), (X(p, i) + X(p, i + 1)) / 2, (Y(p, i) + Y(p, i + 1)) / 2);
    }
    ctxR.lineTo(X(p, n - 1), Y(p, n - 1));
    ctxR.stroke();
  }
  function dibuja(t) {
    if (t.c === 'resaltador') { resaltado(t); return; }
    var p = t.p, n = p.length / 3;
    if (!n) return;
    estilo(t.c);
    if (n === 1) { punto(p); return; }
    for (var i = 0; i < n; i++) tramo(p, i, n);
  }

  function pinta() {
    if (!lienzo) return;
    dimensiona();
    marco = mide();
    if (!marco) return;
    recorta();
    (tinta[actual] || []).forEach(dibuja);
    Object.keys(ajenos).forEach(function (id) { if (ajenos[id].n === actual) dibuja(ajenos[id]); });
    if (trazo) dibuja(trazo);
  }

  // Los tramos que faltan de un trazo que creció de k a n puntos: los mismos que dibuja agrega()
  // al escribir, para que la tele lo vea crecer igual que el iPad.
  function dibujaDesde(t, k) {
    var p = t.p, n = p.length / 3;
    estilo(t.c);
    for (var c = k + 1; c <= n; c++) {
      if (c === 1) punto(p);
      else tramo(p, c === 2 ? 0 : c - 2, c === 2 ? Infinity : c);
    }
  }

  // ---------- Escribir ----------

  function presionDe(e) { return e.pressure > 0 ? e.pressure : 0.5; }
  function redondea(v) { return Math.round(v * 100) / 100; }

  function eventos(e) {
    var lista = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    return lista && lista.length ? lista : [e];
  }

  function agrega(e) {
    var p = trazo.p, n = p.length / 3;
    var x = (e.clientX - marco.x) / marco.k, y = (e.clientY - marco.y) / marco.k;
    if (trazo.recta) { estira(x, y); return; }
    if (n) {
      var dx = (x - p[3 * n - 3]) * marco.k, dy = (y - p[3 * n - 2]) * marco.k;
      if (dx * dx + dy * dy < 0.8) return;   // menos de un pixel: no aporta
      presion = presion * 0.6 + presionDe(e) * 0.4;
    } else {
      presion = presionDe(e);
    }
    var g = trazo.c === 'resaltador' ? RESALTADOR : GROSOR * (0.4 + 1.2 * Math.min(1, presion));
    p.push(redondea(x), redondea(y), redondea(g));
    vigila(x, y);
    if (trazo.c === 'resaltador') { pinta(); return; }
    n = p.length / 3;
    estilo(trazo.c);
    if (n === 1) punto(p);
    else tramo(p, n === 2 ? 0 : n - 2, n === 2 ? Infinity : n);
  }

  function empieza(e) {
    marco = mide();
    if (!marco) return;
    trazo = { c: resaltando ? 'resaltador' : color, p: [], id: serie + '-' + (++cuenta) };
    enviados = 0;
    ancla = null;
    puntero = e.pointerId;
    agrega(e);
    envia();
  }

  // Lo nuevo del trazo, para el espejo. Una recta se manda entera cada vez (r: 1): son dos puntos.
  function envia() {
    if (!trazo) return;
    if (trazo.recta) {
      if (enviados) return;
      avisa({ tipo: 'trazo', n: actual, id: trazo.id, c: trazo.c, p: trazo.p.slice(), r: 1 });
      enviados = trazo.p.length;
      return;
    }
    if (trazo.p.length <= enviados) return;
    avisa({ tipo: 'trazo', n: actual, id: trazo.id, c: trazo.c, p: trazo.p.slice(enviados) });
    enviados = trazo.p.length;
  }

  function termina() {
    if (!trazo) return;
    clearTimeout(quieto);
    quieto = null;
    var p = trazo.p, n = p.length / 3, plano = trazo.recta || trazo.c === 'resaltador';
    if (!plano && n >= 2 && marco) { estilo(trazo.c); tramo(p, n - 1, n); }
    envia();
    avisa({ tipo: 'fin', n: actual, id: trazo.id });
    // Un toque del resaltador no deja nada: le hace falta largo.
    var sirve = trazo.c === 'resaltador' ? n >= 2 : n >= 1;
    if (sirve) {
      anota(actual);
      (tinta[actual] = tinta[actual] || []).push({ c: trazo.c, p: p });
    }
    trazo = null;
    puntero = null;
    ultimo = performance.now();
    if (plano || !sirve) pinta();
    guarda();
    refresca();
  }

  // ---------- La recta: dibujar y dejar el lápiz quieto ----------

  // Cada vez que el lápiz se mueve de verdad (un cuarto de u), el reloj vuelve a empezar.
  function vigila(x, y) {
    if (ancla && Math.abs(x - ancla.x) < 0.25 && Math.abs(y - ancla.y) < 0.25) return;
    ancla = { x: x, y: y };
    clearTimeout(quieto);
    quieto = setTimeout(endereza, QUIETO);
  }

  // El trazo se vuelve recta si es largo y casi recto: ningún punto se aleja de la línea entre sus
  // extremos más de un octavo de su largo. Una curva o una letra se quedan como están.
  function endereza() {
    quieto = null;
    if (!trazo || trazo.recta || !marco) return;
    var p = trazo.p, n = p.length / 3;
    if (n < 2) return;
    var x0 = p[0], y0 = p[1], x1 = p[3 * n - 3], y1 = p[3 * n - 2];
    var largo = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0));
    if (largo < RECTA_MIN) return;
    var desvio = 0, suma = 0;
    for (var i = 0; i < n; i++) {
      var xi = p[3 * i], yi = p[3 * i + 1];
      desvio = Math.max(desvio, Math.abs((x1 - x0) * (y0 - yi) - (x0 - xi) * (y1 - y0)) / largo);
      suma += p[3 * i + 2];
    }
    if (desvio > Math.max(0.4, largo / 8)) return;
    var g = redondea(trazo.c === 'resaltador' ? RESALTADOR : suma / n);
    trazo.recta = { x0: x0, y0: y0, g: g };
    estira(x1, y1);
    envia();
  }

  // La punta de la recta sigue al lápiz. A menos de 4° de lo horizontal o de lo vertical, se acomoda.
  function estira(x, y) {
    var r = trazo.recta, dx = x - r.x0, dy = y - r.y0;
    var angulo = Math.atan2(dy, dx), cuarto = Math.PI / 2;
    var cerca = Math.round(angulo / cuarto) * cuarto;
    if (Math.abs(angulo - cerca) < 4 * Math.PI / 180) {
      var l = Math.sqrt(dx * dx + dy * dy);
      dx = l * Math.cos(cerca);
      dy = l * Math.sin(cerca);
    }
    trazo.p = [r.x0, r.y0, r.g, redondea(r.x0 + dx), redondea(r.y0 + dy), r.g];
    enviados = 0;
    pinta();
  }

  // ---------- Borrar ----------

  function distancia(x, y, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
    var t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0;
    var cx = ax + t * dx - x, cy = ay + t * dy - y;
    return Math.sqrt(cx * cx + cy * cy);
  }
  function toca(t, x, y) {
    var p = t.p, n = p.length / 3;
    for (var i = 0; i < n; i++) {
      var j = Math.min(i + 1, n - 1);
      if (distancia(x, y, p[3 * i], p[3 * i + 1], p[3 * j], p[3 * j + 1]) <= BORRADOR + p[3 * i + 2] / 2) return true;
    }
    return false;
  }
  function borraEn(e) {
    var lista = tinta[actual];
    if (!lista || !lista.length) return;
    marco = mide();
    if (!marco) return;
    var x = (e.clientX - marco.x) / marco.k, y = (e.clientY - marco.y) / marco.k;
    var quedan = lista.filter(function (t) { return !toca(t, x, y); });
    if (quedan.length === lista.length) return;
    // Todo lo que se borra de una pasada se deshace de una vez.
    if (!anotado) { anota(actual); anotado = true; }
    tinta[actual] = quedan;
    avisa({ tipo: 'tinta', n: actual, trazos: quedan });
    pinta();
    guarda();
    refresca();
  }

  // «Borrar todo» pide un segundo toque: el primero sólo pregunta, durante tres segundos.
  function borraTodo() {
    if (!(tinta[actual] || []).length) return;
    var boton = barra.querySelector('[data-tinta-limpia]');
    if (!pregunta) {
      boton.textContent = '¿Borrar todo?';
      boton.classList.add('es-pregunta');
      pregunta = setTimeout(sinPregunta, 3000);
      return;
    }
    sinPregunta();
    anota(actual);
    tinta[actual] = [];
    avisa({ tipo: 'tinta', n: actual, trazos: [] });
    pinta();
    guarda();
    refresca();
  }
  function sinPregunta() {
    clearTimeout(pregunta);
    pregunta = null;
    var boton = barra && barra.querySelector('[data-tinta-limpia]');
    if (!boton) return;
    boton.textContent = 'Borrar todo';
    boton.classList.remove('es-pregunta');
  }

  // ---------- Deshacer y rehacer ----------

  // Antes de cambiar la tinta de una pantalla se guarda cómo estaba. Lo nuevo cancela lo rehacible.
  function anota(n) {
    (atras[n] = atras[n] || []).push((tinta[n] || []).slice());
    if (atras[n].length > 200) atras[n].shift();
    adelante[n] = [];
  }
  function regresa(de, a, texto, vacio) {
    var pila = de[actual];
    if (actual < 0 || trazo || !pila || !pila.length) { avisoBreve(vacio); return; }
    (a[actual] = a[actual] || []).push((tinta[actual] || []).slice());
    tinta[actual] = pila.pop();
    avisa({ tipo: 'tinta', n: actual, trazos: tinta[actual] });
    sinPregunta();
    pinta();
    guarda();
    refresca();
    avisoBreve(texto);
  }
  function deshace() { regresa(atras, adelante, 'Deshacer', 'Nada que deshacer'); }
  function rehace() { regresa(adelante, atras, 'Rehacer', 'Nada que rehacer'); }

  // Un aviso corto arriba, como el de las aplicaciones de notas: dice qué hizo el gesto.
  function avisoBreve(texto) {
    if (!aviso) {
      aviso = document.createElement('p');
      aviso.className = 'tinta-aviso';
      aviso.setAttribute('role', 'status');
      document.body.appendChild(aviso);
    }
    aviso.textContent = texto;
    aviso.classList.add('es-visible');
    clearTimeout(avisoBreve.espera);
    avisoBreve.espera = setTimeout(function () { aviso.classList.remove('es-visible'); }, 900);
  }

  // Un toque con dos dedos deshace y uno con tres rehace. Es un toque: los dedos bajan casi juntos,
  // no se mueven y suben pronto. No cuenta si el lápiz está escribiendo (es la palma), si un dedo
  // es ancho (también la palma) ni si empezó en los controles.
  var dedos = null;
  function bajanDedos(e) {
    if (!activa() || enTele()) { dedos = null; return; }
    var ahora = performance.now();
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i];
      if (t.touchType === 'stylus') { if (dedos) dedos.malo = true; continue; }
      if (!dedos) dedos = { t: ahora, vivos: {}, max: 0, malo: !!trazo };
      if (ahora - dedos.t > 160 || enControles(t.target) || (t.radiusX || 0) > 30) dedos.malo = true;
      dedos.vivos[t.identifier] = { x: t.clientX, y: t.clientY };
      dedos.max = Math.max(dedos.max, Object.keys(dedos.vivos).length);
    }
    if (dedos && Object.keys(dedos.vivos).length >= 2) e.preventDefault();
  }
  function muevenDedos(e) {
    if (!dedos) return;
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i], v = dedos.vivos[t.identifier];
      if (v && Math.abs(t.clientX - v.x) + Math.abs(t.clientY - v.y) > 14) dedos.malo = true;
    }
  }
  function subenDedos(e) {
    if (!dedos) return;
    for (var i = 0; i < e.changedTouches.length; i++) delete dedos.vivos[e.changedTouches[i].identifier];
    if (e.type === 'touchcancel') dedos.malo = true;
    if (Object.keys(dedos.vivos).length) return;
    var d = dedos;
    dedos = null;
    if (d.malo || performance.now() - d.t > 400) return;
    if (d.max === 2) deshace();
    else if (d.max === 3) rehace();
  }
  document.addEventListener('touchstart', bajanDedos, { passive: false, capture: true });
  document.addEventListener('touchmove', muevenDedos, { passive: true, capture: true });
  document.addEventListener('touchend', subenDedos, { passive: true, capture: true });
  document.addEventListener('touchcancel', subenDedos, { passive: true, capture: true });

  // En la compu: ⌘Z (o Ctrl+Z) deshace; ⇧⌘Z (o Ctrl+Y) rehace.
  document.addEventListener('keydown', function (e) {
    if (!raiz.hasAttribute('data-proyeccion') || actual < 0 || enTele()) return;
    if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    var k = (e.key || '').toLowerCase();
    if (k === 'z' && !e.shiftKey) deshace();
    else if ((k === 'z' && e.shiftKey) || (k === 'y' && e.ctrlKey)) rehace();
    else return;
    e.preventDefault();
  });

  // ---------- Lo que se queda en la pestaña ----------

  function hayTinta() { return Object.keys(tinta).some(function (k) { return tinta[k].length; }); }
  function guarda() {
    if (window.TercialApuntes) window.TercialApuntes.caduca();
    clearTimeout(guarda.espera);
    guarda.espera = setTimeout(function () {
      try {
        if (hayTinta()) sessionStorage.setItem(CLAVE, JSON.stringify({ t: Date.now(), p: tinta }));
        else sessionStorage.removeItem(CLAVE);
      } catch (error) { /* sin almacenamiento, la tinta vive mientras la página esté abierta */ }
    }, 400);
  }
  function carga() {
    try {
      var datos = JSON.parse(sessionStorage.getItem(CLAVE) || 'null');
      if (datos && datos.p && Date.now() - datos.t < VIGENCIA) tinta = datos.p;
      else sessionStorage.removeItem(CLAVE);
    } catch (error) { /* lo mismo */ }
  }

  // ---------- Los apuntes (apuntes.js) ----------

  // Se carga la primera vez que se oprime «Apuntes», con la misma versión que este archivo.
  function apuntes(boton) {
    if (window.TercialApuntes) { window.TercialApuntes.prepara(boton); return; }
    if (boton.hasAttribute('data-ocupado')) return;
    boton.setAttribute('data-ocupado', '');
    var s = document.createElement('script');
    s.src = propio && /\/js\/tinta\.js/.test(propio) ? propio.replace(/\/js\/tinta\.js/, '/js/apuntes.js') : '/tercial/assets/js/apuntes.js';
    s.onload = function () { boton.removeAttribute('data-ocupado'); if (window.TercialApuntes) window.TercialApuntes.prepara(boton); };
    s.onerror = function () { boton.removeAttribute('data-ocupado'); avisoBreve('No se pudieron preparar'); };
    document.head.appendChild(s);
  }

  // ---------- Los botones ----------

  function botones() {
    if (barra && barra.isConnected) return;
    barra = document.querySelector('.proyeccion-controles');
    if (!barra || barra.querySelector('[data-tinta]')) return;
    var grupo = document.createElement('span');
    grupo.className = 'tinta-herramientas';
    grupo.innerHTML =
      '<button class="proyeccion-controles__boton tinta-color" type="button" data-tinta-color="texto" aria-label="Tinta del color del texto" aria-pressed="true"><span class="tinta-color__punto"></span></button>' +
      '<button class="proyeccion-controles__boton tinta-color tinta-color--acento" type="button" data-tinta-color="acento" aria-label="Tinta del color de acento" aria-pressed="false"><span class="tinta-color__punto"></span></button>' +
      '<button class="proyeccion-controles__boton tinta-color tinta-color--roja" type="button" data-tinta-color="roja" aria-label="Tinta roja, para lo muy importante" aria-pressed="false"><span class="tinta-color__punto"></span></button>' +
      '<button class="proyeccion-controles__salir" type="button" data-tinta-resaltador aria-pressed="false">Resaltador</button>' +
      '<button class="proyeccion-controles__salir" type="button" data-tinta-borrador aria-pressed="false">Borrador</button>' +
      '<button class="proyeccion-controles__salir tinta-limpia" type="button" data-tinta-limpia hidden>Borrar todo</button>' +
      '<button class="proyeccion-controles__salir" type="button" data-tinta-apuntes hidden>Apuntes</button>';
    var escribir = document.createElement('button');
    escribir.className = 'proyeccion-controles__salir';
    escribir.type = 'button';
    escribir.setAttribute('data-tinta', '');
    escribir.setAttribute('aria-pressed', 'false');
    escribir.textContent = 'Escribir';
    var antes = barra.querySelector('[data-proyeccion-completa]') || barra.querySelector('[data-proyeccion-salir]');
    barra.insertBefore(grupo, antes);
    barra.insertBefore(escribir, antes);

    escribir.addEventListener('click', function () {
      escribiendo = !escribiendo;
      if (!escribiendo) { borrador = false; sinPregunta(); }
      refresca();
    });
    Array.prototype.forEach.call(grupo.querySelectorAll('[data-tinta-color]'), function (b) {
      b.addEventListener('click', function () {
        color = b.getAttribute('data-tinta-color');
        borrador = false;
        resaltando = false;
        sinPregunta();
        refresca();
      });
    });
    grupo.querySelector('[data-tinta-resaltador]').addEventListener('click', function () {
      resaltando = !resaltando;
      borrador = false;
      sinPregunta();
      refresca();
    });
    grupo.querySelector('[data-tinta-borrador]').addEventListener('click', function () {
      borrador = !borrador;
      if (!borrador) sinPregunta();
      refresca();
    });
    grupo.querySelector('[data-tinta-limpia]').addEventListener('click', borraTodo);
    grupo.querySelector('[data-tinta-apuntes]').addEventListener('click', function () { apuntes(this); });
  }

  function refresca() {
    if (escribiendo) raiz.setAttribute('data-escribiendo', ''); else raiz.removeAttribute('data-escribiendo');
    if (borrador) raiz.setAttribute('data-borrando', ''); else raiz.removeAttribute('data-borrando');
    if (!barra) return;
    var marca = function (sel, si) { var b = barra.querySelector(sel); if (b) b.setAttribute('aria-pressed', si ? 'true' : 'false'); };
    var pluma = !borrador && !resaltando;
    marca('[data-tinta]', escribiendo);
    marca('[data-tinta-color="texto"]', pluma && color === 'texto');
    marca('[data-tinta-color="acento"]', pluma && color === 'acento');
    marca('[data-tinta-color="roja"]', pluma && color === 'roja');
    marca('[data-tinta-resaltador]', !borrador && resaltando);
    marca('[data-tinta-borrador]', borrador);
    var limpia = barra.querySelector('[data-tinta-limpia]');
    if (limpia) {
      limpia.hidden = !borrador;
      limpia.disabled = !(tinta[actual] || []).length;
    }
    var hoja = barra.querySelector('[data-tinta-apuntes]');
    if (hoja && !hoja.hasAttribute('data-ocupado')) hoja.hidden = !hayTinta();
  }

  // ---------- El lápiz ----------

  function activa() { return escribiendo && raiz.hasAttribute('data-proyeccion') && actual >= 0; }
  function enTele() { var P = window.TercialProyeccion; return !!(P && P.rol && P.rol() === 'tele'); }
  function enControles(t) { return !!(t && t.closest && t.closest('.proyeccion-controles')); }
  // Escribe el lápiz; el mouse también, para quien proyecta desde la compu. El dedo, nunca.
  function escribe(e) {
    if (e.pointerType === 'touch') return false;
    if (e.pointerType === 'mouse' && e.button !== 0) return false;
    return true;
  }

  document.addEventListener('pointerdown', function (e) {
    if (!activa() || !escribe(e) || enControles(e.target) || !dentro(e)) return;
    e.preventDefault();
    e.stopPropagation();
    // Si un trazo quedó abierto (se perdió el «soltar»), se cierra antes de empezar otro.
    if (trazo) termina();
    borrando = null;
    sinPregunta();
    if (borrador) { borrando = e.pointerId; anotado = false; borraEn(e); return; }
    empieza(e);
  }, true);

  document.addEventListener('pointermove', function (e) {
    if (e.pointerId === puntero && trazo) {
      e.preventDefault();
      e.stopPropagation();
      eventos(e).forEach(agrega);
      envia();
    } else if (e.pointerId === borrando) {
      e.preventDefault();
      e.stopPropagation();
      eventos(e).forEach(borraEn);
    }
  }, true);

  function suelta(e) {
    if (e.pointerId === puntero) { e.stopPropagation(); termina(); }
    if (e.pointerId === borrando) { e.stopPropagation(); borrando = null; ultimo = performance.now(); }
  }
  document.addEventListener('pointerup', suelta, true);
  document.addEventListener('pointercancel', suelta, true);

  // Al levantar el lápiz, el navegador todavía manda un clic: no debe oprimir lo que quedó debajo.
  // El del dedo pasa siempre, aunque llegue justo después de escribir.
  document.addEventListener('click', function (e) {
    if (!escribiendo || enControles(e.target) || performance.now() - ultimo > 500) return;
    if (e.pointerType === 'touch') return;
    e.preventDefault();
    e.stopPropagation();
  }, true);

  // En el iPad, el lápiz también desplaza y selecciona: con la tinta prendida, sus toques son sólo
  // para escribir. Los del dedo siguen libres.
  function lapiz(e) {
    if (!activa() || enControles(e.target)) return;
    for (var i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].touchType === 'stylus') { e.preventDefault(); return; }
    }
  }
  document.addEventListener('touchstart', lapiz, { passive: false, capture: true });
  document.addEventListener('touchmove', lapiz, { passive: false, capture: true });

  // ---------- La pantalla actual ----------

  function sincroniza() {
    var proyectando = raiz.hasAttribute('data-proyeccion');
    var k = -1;
    if (proyectando) {
      for (var i = 0; i < diapositivas.length; i++) {
        if (diapositivas[i].classList.contains('es-proyectada')) { k = i; break; }
      }
      botones();
      prepara();
    } else if (escribiendo) {
      escribiendo = false;
      borrador = false;
      resaltando = false;
    }
    if (k !== actual) {
      if (trazo) termina();
      borrando = null;
      actual = k;
      sinPregunta();
    }
    pinta();
    refresca();
  }

  // leccion.js cambia de pantalla con la clase «es-proyectada» y vuelve a medir quitando
  // «es-larga»: las dos cosas llegan aquí, ya acomodadas.
  var observador = new MutationObserver(sincroniza);
  observador.observe(raiz, { attributes: true, attributeFilter: ['data-proyeccion', 'data-theme', 'data-espejo'] });
  diapositivas.forEach(function (d) { observador.observe(d, { attributes: true, attributeFilter: ['class'] }); });

  // Una pantalla larga se desplaza: la tinta va con ella.
  document.addEventListener('scroll', function (e) {
    if (e.target === diapositivas[actual]) pinta();
  }, true);
  window.addEventListener('resize', function () { if (lienzo) pinta(); });

  // ---------- Lo que llega de la otra ventana (espejo.js) ----------

  function recibe(m) {
    if (!m) return;
    if (m.tipo === 'trazo' && m.id && m.p && m.p.length % 3 === 0) {
      var t = ajenos[m.id] || (ajenos[m.id] = { n: m.n, c: m.c, p: [] });
      var antes = t.p.length / 3;
      // Una recta llega entera cada vez: reemplaza lo que había.
      if (m.r) t.p = m.p.slice(); else Array.prototype.push.apply(t.p, m.p);
      if (t.n !== actual || !lienzo) return;
      if (m.r || t.c === 'resaltador') pinta();
      else if ((marco = mide())) dibujaDesde(t, antes);
    } else if (m.tipo === 'fin' && ajenos[m.id]) {
      var f = ajenos[m.id], n = f.p.length / 3;
      delete ajenos[m.id];
      if (f.n === actual && n >= 2 && f.c !== 'resaltador' && lienzo && (marco = mide())) { estilo(f.c); tramo(f.p, n - 1, n); }
      if (f.c === 'resaltador' ? n >= 2 : n >= 1) (tinta[f.n] = tinta[f.n] || []).push({ c: f.c, p: f.p });
      if (f.n === actual) pinta();
      guarda();
      refresca();
    } else if (m.tipo === 'tinta' && m.n >= 0) {
      tinta[m.n] = m.trazos || [];
      if (m.n === actual) pinta();
      guarda();
      refresca();
    }
  }

  window.TercialTinta = {
    escucha: function (f) { oyentes.push(f); },
    estado: function () { return tinta; },
    // Toda la tinta de la otra ventana, al conectarse.
    pon: function (t) { tinta = t || {}; ajenos = {}; pinta(); guarda(); refresca(); },
    recibe: recibe,
    repinta: function () { if (lienzo) pinta(); },
    // Para los apuntes: las pantallas con tinta, en orden, y los dos lienzos ya pintados.
    conTinta: function () {
      return Object.keys(tinta).map(Number).filter(function (k) { return k >= 0 && (tinta[k] || []).length; })
        .sort(function (a, b) { return a - b; });
    },
    lienzos: function () { return { pluma: lienzo, resaltador: fondo }; },
    aviso: avisoBreve,
    deshace: deshace,
    rehace: rehace
  };

  carga();
  sincroniza();
})();
