/*
 * espejo.js — la misma lección en dos ventanas: la del iPad y la de la tele.
 *
 * Si el iPad duplica su pantalla, la tele copia la forma del iPad y quedan franjas negras a los
 * lados. Con el Organizador visual, en cambio, la tele es una pantalla aparte. Ahí se deja
 * abierta tele.html, que carga en un marco la lección que se proyecta en el iPad, sin controles y
 * llenando la pantalla. Las dos ventanas se hablan por un BroadcastChannel y se copian:
 *   - la pantalla y su paso: lo revelado, la parte de una tabla y la pregunta del reto, con sus
 *     mismas preguntas, que salen al azar;
 *   - el zoom de cada pantalla, que decide el iPad;
 *   - la tinta, mientras se escribe;
 *   - los toques dentro de la pantalla (los botones de una escena, las opciones del reto), los
 *     valores de los controles y el desplazamiento de una pantalla larga.
 * En el iPad, la pantalla toma la forma de la tele y va arriba; los controles quedan abajo. Así,
 * cada trazo cae sobre lo mismo en las dos. Al tocar «Salir» en el iPad, la tele vuelve a su
 * pantalla de espera.
 * Sólo se hablan ventanas del mismo navegador en el mismo aparato. leccion.js lo carga al
 * proyectar, después de la tinta.
 */
(function () {
  'use strict';

  if (window.__tercialEspejo) return;
  window.__tercialEspejo = true;

  var P = window.TercialProyeccion;
  if (!P || typeof BroadcastChannel !== 'function') return;

  // Su hoja de estilos vive junto a las demás: …/css/espejo.css, con la misma versión.
  var propio = document.currentScript && document.currentScript.src;
  if (propio && /\/js\/espejo\.js/.test(propio)) {
    var hoja = document.createElement('link');
    hoja.rel = 'stylesheet';
    hoja.href = propio.replace(/\/js\/espejo\.js/, '/css/espejo.css');
    document.head.appendChild(hoja);
  }

  var RUTA = location.pathname;
  var ROL = P.rol();                     // 'tele' dentro de tele.html; 'mando' en cualquier otra ventana
  var LATIDO = 2500;                     // cada cuánto se reporta cada ventana, en ms
  var OLVIDO = 12000;                    // sin noticias de una ventana en este tiempo, se da por cerrada
  var yo = Math.random().toString(36).slice(2, 10);
  var canal = new BroadcastChannel('tercial-espejo');
  var pares = {};                        // las otras ventanas de esta lección: id → { rol, visto, w, h }
  var aplicando = 0;                     // > 0 mientras se repite aquí algo de la otra ventana
  var anunciado = 0, desplazado = -1e9, cuadroScroll = 0;

  function manda(m) {
    m.de = yo;
    m.ruta = RUTA;
    try { canal.postMessage(m); } catch (e) { /* lo que no se puede copiar no detiene la clase */ }
  }
  // Lo que llega de la otra ventana se repite aquí sin volver a mandarlo.
  function repite(f) {
    aplicando++;
    try { f(); } finally { aplicando--; }
  }
  function proyectando() { return P.proyectando(); }
  function conectado() { return proyectando() && Object.keys(pares).length > 0; }
  function conTamano(m) { m.rol = ROL; m.w = window.innerWidth; m.h = window.innerHeight; return m; }

  // ---------- Las otras ventanas ----------

  function registra(m) {
    var antes = pares[m.de];
    pares[m.de] = { rol: m.rol, visto: Date.now(), w: m.w, h: m.h };
    if (!antes || antes.rol !== m.rol || antes.w !== m.w || antes.h !== m.h) acomoda();
    // Una tele nueva recibe todo: la pantalla, su paso, el zoom y la tinta.
    if (!antes && ROL === 'mando' && m.rol === 'tele') manda(estado());
  }
  function olvida(id) {
    if (!pares[id]) return;
    delete pares[id];
    acomoda();
  }
  function poda() {
    var ahora = Date.now();
    Object.keys(pares).forEach(function (id) { if (ahora - pares[id].visto > OLVIDO) olvida(id); });
  }

  // En el iPad, con la tele conectada: la pantalla con la forma de la tele y «En la tele» en los
  // controles. Sin tele, como siempre.
  function acomoda() {
    if (ROL !== 'mando') return;
    var tele = null;
    Object.keys(pares).forEach(function (id) {
      var p = pares[id];
      if (p.rol === 'tele' && p.w > 0 && p.h > 0 && (!tele || p.visto > tele.visto)) tele = p;
    });
    var si = !!tele && proyectando();
    P.espejo(si ? 'mando' : null, si ? tele.w / tele.h : 0);
    marca(si);
    if (window.TercialTinta) window.TercialTinta.repinta();
  }

  function marca(si) {
    var barra = document.querySelector('.proyeccion-controles');
    if (!barra) return;
    var etiqueta = barra.querySelector('.espejo-estado');
    if (si && !etiqueta) {
      etiqueta = document.createElement('span');
      etiqueta.className = 'espejo-estado';
      etiqueta.textContent = 'En la tele';
      barra.insertBefore(etiqueta, barra.firstChild);
    } else if (!si && etiqueta) {
      etiqueta.remove();
    }
  }

  // ---------- La pantalla y su paso ----------

  function widget(n) {
    var d = P.diapositivas[n];
    return d && d.__espejo ? d.__espejo.estado() : null;
  }
  function posicion(dir) {
    var n = P.actual();
    return { tipo: 'pos', n: n, dir: dir || 0, w: widget(n), z: P.zoom(n) };
  }
  function estado() {
    var m = posicion(0);
    m.tipo = 'estado';
    m.tinta = window.TercialTinta ? window.TercialTinta.estado() : null;
    return m;
  }

  // Ir a la pantalla y al paso de la otra ventana; en la tele, con el zoom del iPad.
  function ponPosicion(m) {
    if (!(m.n >= 0) || m.n >= P.diapositivas.length) return;
    repite(function () {
      if (m.z != null) P.dictaZoom(m.n, m.z);
      if (P.actual() !== m.n) P.ir(m.n, m.dir || 0);
      var d = P.diapositivas[m.n];
      if (m.w != null && d && d.__espejo) d.__espejo.aplica(m.w);
    });
  }

  P.escucha(function (tipo, datos) {
    if (tipo === 'entra') { pares = {}; saluda(); if (ROL === 'mando') anuncia(true); return; }
    if (tipo === 'sale') {
      if (ROL === 'mando') manda({ tipo: 'sale' });
      pares = {};
      acomoda();
      return;
    }
    if (aplicando || !conectado()) return;
    if (tipo === 'pantalla' || tipo === 'paso') manda(posicion(datos.dir));
    else if (tipo === 'zoom' && ROL === 'mando') manda({ tipo: 'zoom', n: datos.n, z: datos.z });
  });

  // Un cambio dentro de la pantalla que no pasa por las flechas, como un toque en el reto.
  document.addEventListener('tercial:cambia', function (e) {
    if (aplicando || !conectado()) return;
    var d = P.diapositivas[P.actual()];
    if (d && d.__espejo && d.contains(e.target)) manda(posicion(0));
  });

  // ---------- Los toques dentro de la pantalla ----------

  // El camino de un elemento dentro de su pantalla: su número de hijo en cada nivel. Las dos
  // ventanas tienen la misma lección, así que el mismo camino lleva al mismo botón.
  function camino(el, d) {
    var pasos = [];
    while (el && el !== d) {
      var padre = el.parentElement;
      if (!padre) return null;
      pasos.unshift(Array.prototype.indexOf.call(padre.children, el));
      el = padre;
    }
    return el === d ? pasos : null;
  }
  function sigue(d, pasos) {
    var el = d;
    for (var i = 0; el && i < pasos.length; i++) el = el.children[pasos[i]];
    return el || null;
  }
  function enPantalla(t) {
    var d = P.diapositivas[P.actual()];
    if (!d || !t || t.nodeType !== 1 || !d.contains(t) || t.closest('.proyeccion-controles')) return null;
    return d;
  }

  // La tinta ya canceló el clic que deja el lápiz al levantarse: ése no se repite.
  document.addEventListener('click', function (e) {
    if (aplicando || !conectado() || e.defaultPrevented) return;
    var d = enPantalla(e.target);
    // Una liga llevaría a la otra ventana a otra página.
    if (!d || e.target.closest('a[href]')) return;
    var pasos = camino(e.target, d);
    if (pasos) manda({ tipo: 'clic', n: P.actual(), c: pasos });
  }, true);

  function clic(m) {
    if (m.n !== P.actual()) return;
    var el = sigue(P.diapositivas[m.n], m.c || []);
    if (!el) return;
    repite(function () {
      if (typeof el.click === 'function') el.click();
      else el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
    });
  }

  // Los controles con valor: un deslizador, un desplegable, un buscador. Las casillas no, porque
  // su toque ya se repite como clic.
  function conValor(t) {
    if (!t || !/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return false;
    return !(t.tagName === 'INPUT' && /^(checkbox|radio|button|submit|reset)$/i.test(t.type));
  }
  ['input', 'change'].forEach(function (tipo) {
    document.addEventListener(tipo, function (e) {
      if (aplicando || !conectado() || !conValor(e.target)) return;
      var d = enPantalla(e.target), pasos = d && camino(e.target, d);
      if (pasos) manda({ tipo: 'valor', n: P.actual(), c: pasos, v: e.target.value, ev: tipo });
    }, true);
  });
  function valor(m) {
    if (m.n !== P.actual()) return;
    var el = sigue(P.diapositivas[m.n], m.c || []);
    if (!conValor(el)) return;
    repite(function () {
      el.value = m.v;
      el.dispatchEvent(new Event(m.ev === 'change' ? 'change' : 'input', { bubbles: true }));
    });
  }

  // Una pantalla larga se desplaza en las dos, en la misma proporción. El desplazamiento que
  // llega de la otra ventana no se devuelve.
  document.addEventListener('scroll', function (e) {
    var d = P.diapositivas[P.actual()];
    if (aplicando || !conectado() || e.target !== d || cuadroScroll) return;
    if (performance.now() - desplazado < 200) return;
    cuadroScroll = requestAnimationFrame(function () {
      cuadroScroll = 0;
      var largo = d.scrollHeight - d.clientHeight;
      manda({ tipo: 'scroll', n: P.actual(), f: largo > 0 ? d.scrollTop / largo : 0 });
    });
  }, true);
  function desplaza(m) {
    var d = P.diapositivas[m.n];
    if (m.n !== P.actual() || !d) return;
    desplazado = performance.now();
    d.scrollTop = (m.f || 0) * (d.scrollHeight - d.clientHeight);
  }

  // ---------- La tinta ----------

  if (window.TercialTinta) {
    window.TercialTinta.escucha(function (m) {
      if (!aplicando && conectado()) manda(m);
    });
  }

  // ---------- Los mensajes ----------

  function saluda() { manda(conTamano({ tipo: 'hola' })); }

  // Para tele.html: la lección que se está proyectando. Al tocar una ventana, la tele la sigue.
  function anuncia(ya) {
    var ahora = Date.now();
    if (!ya && ahora - anunciado < 2000) return;
    anunciado = ahora;
    manda({ tipo: 'leccion', url: RUTA + '#tele' });
  }
  document.addEventListener('pointerdown', function () {
    if (ROL === 'mando' && proyectando()) anuncia(false);
  }, true);

  canal.onmessage = function (e) {
    var m = e.data;
    if (!m || m.de === yo) return;
    if (m.tipo === 'tele-hola') { if (ROL === 'mando' && proyectando()) anuncia(true); return; }
    if (m.ruta !== RUTA || !proyectando()) return;
    switch (m.tipo) {
      case 'hola':
        registra(m);
        manda(conTamano({ tipo: 'aqui' }));
        break;
      case 'aqui':
      case 'latido':
        registra(m);
        break;
      case 'adios':
        olvida(m.de);
        break;
      case 'estado':
        if (ROL !== 'tele') break;
        ponPosicion(m);
        if (m.tinta && window.TercialTinta) window.TercialTinta.pon(m.tinta);
        break;
      case 'pos':
        ponPosicion(m);
        break;
      case 'zoom':
        if (ROL === 'tele') P.dictaZoom(m.n, m.z);
        break;
      case 'trazo':
      case 'fin':
      case 'tinta':
        if (window.TercialTinta) window.TercialTinta.recibe(m);
        break;
      case 'clic':
        clic(m);
        break;
      case 'valor':
        valor(m);
        break;
      case 'scroll':
        desplaza(m);
        break;
    }
  };

  setInterval(function () {
    if (!proyectando()) return;
    manda(conTamano({ tipo: 'latido' }));
    poda();
  }, LATIDO);
  // La tele avisa su nuevo tamaño (al entrar a pantalla completa): el iPad toma su forma.
  window.addEventListener('resize', function () {
    if (proyectando()) manda(conTamano({ tipo: 'latido' }));
  });
  window.addEventListener('pagehide', function () { manda({ tipo: 'adios' }); });

  if (proyectando()) {
    saluda();
    if (ROL === 'mando') anuncia(true);
  }
})();
