/*
 * apuntes.js — los apuntes de la clase en PDF: cada pantalla donde se escribió, con su tinta.
 *
 * tinta.js lo carga la primera vez que se oprime «Apuntes» (el botón aparece junto a la tinta
 * cuando ya hay algo escrito). Así funciona, como «Exportar» en una aplicación de notas:
 *   1. Recorre las pantallas con tinta, en orden. Cada una se ve completa, como al llegar de
 *      regreso: con todo lo que se revela a la vista.
 *   2. De cada pantalla saca una imagen. El navegador dibuja la pantalla dentro de un SVG, con
 *      los estilos que tiene en la tele y sus letras; encima van el resaltador y la tinta.
 *   3. Arma un PDF, una pantalla por hoja, con la forma de la tele.
 *   4. El botón pasa a «Compartir PDF»: en el iPad abre «Compartir» (WhatsApp, Archivos, Drive,
 *      AirDrop…); en la compu, lo descarga. Se pide un segundo toque porque Safari sólo deja
 *      compartir justo después de tocar algo, y armar el PDF tarda unos segundos.
 * Al terminar, la lección vuelve a la pantalla y al paso donde estaba. Nada sale del aparato:
 * el PDF se arma ahí mismo. Sólo se piden otra vez las letras de la página (Google Fonts),
 * para meterlas en cada imagen.
 */
(function () {
  'use strict';

  if (window.TercialApuntes) return;

  var HTML = 'http://www.w3.org/1999/xhtml', SVG = 'http://www.w3.org/2000/svg';
  var ESCALA = 2;        // cada hoja, al doble de la tele: se lee bien aunque se acerque
  var CALIDAD = 0.86;    // JPEG: unas pantallas con tinta pesan poco y se ven bien

  function espera(ms) { return new Promise(function (listo) { setTimeout(listo, ms); }); }
  // El siguiente cuadro, o a lo más 120 ms: sin pantalla a la vista, el navegador deja de pintar cuadros.
  function cuadro() {
    return Promise.race([new Promise(function (listo) { requestAnimationFrame(function () { listo(); }); }), espera(120)]);
  }
  // Que la imagen esté lista: decode() si se puede; si no, su onload; a lo más 5 s.
  function lista(img) {
    var carga = new Promise(function (listo, falla) {
      if (img.complete && img.naturalWidth) { listo(); return; }
      img.onload = function () { listo(); };
      img.onerror = function () { falla(new Error('la imagen de la pantalla no cargó')); };
    });
    var decodifica = img.decode ? img.decode().catch(function () { return carga; }) : carga;
    return Promise.race([decodifica, espera(5000).then(function () { throw new Error('la imagen tardó demasiado'); })]);
  }

  // ---------- Los estilos: sólo lo que cambia ----------
  // Cada copia lleva en su atributo style lo que calculó el navegador, menos lo que ya es así por
  // defecto (o, si se hereda, lo que ya trae de su padre). Así la imagen sale igual sin pesar megas.

  var HEREDADAS = {};
  ('color font-family font-size font-style font-variant font-weight font-stretch font-size-adjust ' +
   'font-kerning font-feature-settings font-variation-settings font-optical-sizing font-synthesis ' +
   'font-variant-ligatures font-variant-caps font-variant-numeric font-variant-east-asian ' +
   'font-variant-position font-palette line-height letter-spacing word-spacing text-align text-align-last ' +
   'text-indent text-transform text-shadow text-rendering text-size-adjust -webkit-text-size-adjust ' +
   'white-space white-space-collapse text-wrap text-wrap-mode text-wrap-style word-break overflow-wrap ' +
   'word-wrap hyphens -webkit-hyphens tab-size direction writing-mode text-orientation visibility cursor ' +
   'list-style-type list-style-position list-style-image quotes orphans widows caret-color accent-color ' +
   '-webkit-text-fill-color -webkit-text-stroke-color -webkit-text-stroke-width -webkit-font-smoothing ' +
   'fill fill-opacity fill-rule stroke stroke-width stroke-linecap stroke-linejoin stroke-miterlimit ' +
   'stroke-dasharray stroke-dashoffset stroke-opacity paint-order text-anchor dominant-baseline clip-rule ' +
   'color-interpolation color-interpolation-filters color-rendering image-rendering shape-rendering ' +
   'marker marker-start marker-mid marker-end pointer-events color-scheme text-underline-position ' +
   'text-decoration-skip-ink text-emphasis-color text-emphasis-position text-emphasis-style line-break ' +
   '-webkit-line-break border-collapse border-spacing caption-side empty-cells print-color-adjust ' +
   '-webkit-print-color-adjust -webkit-nbsp-mode -webkit-user-modify math-style math-depth ruby-position ' +
   'hanging-punctuation text-justify').split(' ').forEach(function (p) { HEREDADAS[p] = true; });

  var caja = null, defectos = {};
  function arenero() {
    if (caja) return caja;
    var f = document.createElement('iframe');
    f.setAttribute('aria-hidden', 'true');
    f.tabIndex = -1;
    f.style.cssText = 'position:fixed;left:-10000px;top:0;width:800px;height:600px;border:0;visibility:hidden';
    document.body.appendChild(f);
    var d = f.contentDocument;
    d.open();
    d.write('<!doctype html><html><head></head><body><svg xmlns="' + SVG + '"></svg></body></html>');
    d.close();
    caja = { doc: d, svg: d.querySelector('svg') };
    return caja;
  }
  function porDefecto(ns, nombre) {
    var k = ns + '|' + nombre;
    if (defectos[k]) return defectos[k];
    var a = arenero(), e = ns === SVG ? a.doc.createElementNS(SVG, nombre) : a.doc.createElement(nombre);
    (ns === SVG && nombre !== 'svg' ? a.svg : a.doc.body).appendChild(e);
    var cs = a.doc.defaultView.getComputedStyle(e), m = {};
    for (var i = 0; i < cs.length; i++) m[cs[i]] = cs.getPropertyValue(cs[i]);
    e.remove();
    defectos[k] = m;
    return m;
  }
  function diferencias(cs, base, padre) {
    var s = '';
    for (var i = 0; i < cs.length; i++) {
      var p = cs[i];
      if (p.charCodeAt(0) === 45 && p.charCodeAt(1) === 45) continue;   // las variables ya están resueltas
      var v = cs.getPropertyValue(p);
      var igual = HEREDADAS[p] && padre ? v === padre.getPropertyValue(p) : v === base[p];
      if (!igual) s += p + ':' + v + ';';
    }
    return s;
  }

  // ---------- La copia de la pantalla ----------

  var reglas = [], cuentaPs = 0;
  function seudo(orig, copia, tipo, csDueno) {
    var cs = getComputedStyle(orig, tipo), contenido = cs.getPropertyValue('content');
    if (!contenido || contenido === 'none' || contenido === 'normal') return;
    var clase = 'tps' + (++cuentaPs);
    copia.setAttribute('class', ((copia.getAttribute('class') || '') + ' ' + clase).trim());
    reglas.push('.' + clase + tipo + '{' + diferencias(cs, porDefecto(HTML, 'span'), csDueno) + 'content:' + contenido + '}');
  }

  var FUERA = { script: 1, style: 1, link: 1, noscript: 1, template: 1 };
  function clona(orig, csPadre) {
    if (orig.nodeType === 3) return document.createTextNode(orig.nodeValue);
    if (orig.nodeType !== 1 || FUERA[orig.localName]) return null;
    var cs = getComputedStyle(orig);
    if (cs.display === 'none') return null;
    var ns = orig.namespaceURI, nombre = orig.localName, copia;
    if (nombre === 'canvas') {
      // Una escena dibujada en un lienzo va como imagen.
      copia = document.createElementNS(HTML, 'img');
      try { copia.setAttribute('src', orig.toDataURL()); } catch (e) { /* un lienzo ajeno se queda vacío */ }
      ns = HTML;
      nombre = 'img';
    } else {
      copia = orig.cloneNode(false);
    }
    copia.setAttribute('style', diferencias(cs, porDefecto(ns, nombre), csPadre));
    if (nombre === 'input' || nombre === 'textarea') copia.setAttribute('value', orig.value);
    if (ns === HTML) { seudo(orig, copia, '::before', cs); seudo(orig, copia, '::after', cs); }
    if (orig.localName !== 'canvas') {
      for (var h = orig.firstChild; h; h = h.nextSibling) {
        var k = clona(h, cs);
        if (k) copia.appendChild(k);
      }
    }
    return copia;
  }

  function leeDatos(blob) {
    return new Promise(function (listo, falla) {
      var f = new FileReader();
      f.onload = function () { listo(f.result); };
      f.onerror = falla;
      f.readAsDataURL(blob);
    });
  }
  function comoDatos(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.blob();
    }).then(leeDatos);
  }

  // Dentro de un SVG, las imágenes sólo se ven si van adentro, como datos.
  function incrusta(copia) {
    var tareas = [];
    Array.prototype.forEach.call(copia.querySelectorAll('img, image'), function (im) {
      var attr = im.localName === 'img' ? 'src' : (im.hasAttribute('href') ? 'href' : 'xlink:href');
      var src = im.getAttribute(attr);
      if (!src || /^data:/.test(src)) return;
      tareas.push(comoDatos(new URL(src, location.href).href).then(function (d) { im.setAttribute(attr, d); },
        function () { im.removeAttribute(attr); }));
    });
    return Promise.all(tareas);
  }

  // ---------- Las letras ----------
  // Las de la página vienen de Google Fonts. Para la imagen se piden otra vez y se meten como
  // datos, sólo los juegos de letras que cubren algún carácter de la lección.

  var fuentes = null;
  function rangos(bloque) {
    var m = bloque.match(/unicode-range:\s*([^;}]+)/i);
    if (!m) return null;
    return m[1].split(',').map(function (r) {
      var partes = r.trim().replace(/^U\+/i, '').split('-');
      if (/\?/.test(partes[0])) return [parseInt(partes[0].replace(/\?/g, '0'), 16), parseInt(partes[0].replace(/\?/g, 'F'), 16)];
      var a = parseInt(partes[0], 16);
      return [a, partes[1] ? parseInt(partes[1], 16) : a];
    });
  }
  function cubre(bloque, usados) {
    var lista = rangos(bloque);
    if (!lista) return true;
    for (var i = 0; i < usados.length; i++) {
      for (var j = 0; j < lista.length; j++) if (usados[i] >= lista[j][0] && usados[i] <= lista[j][1]) return true;
    }
    return false;
  }
  function letras() {
    if (fuentes) return fuentes;
    var usados = {}, texto = document.body.textContent;
    for (var i = 0; i < texto.length; i++) usados[texto.codePointAt(i)] = 1;
    usados = Object.keys(usados).map(Number);
    var ligas = Array.prototype.filter.call(document.querySelectorAll('link[rel~="stylesheet"]'), function (l) {
      return /fonts\.googleapis\.com/.test(l.href);
    });
    fuentes = Promise.all(ligas.map(function (l) { return fetch(l.href).then(function (r) { return r.text(); }); }))
      .then(function (hojas) {
        var bloques = (hojas.join('\n').match(/@font-face\s*\{[^}]*\}/g) || []).filter(function (b) { return cubre(b, usados); });
        return Promise.all(bloques.map(function (b) {
          var m = b.match(/url\((['"]?)([^'")]+)\1\)/);
          if (!m) return b;
          return comoDatos(m[2]).then(function (d) { return b.replace(m[0], 'url(' + d + ')'); }, function () { return ''; });
        }));
      })
      .then(function (lista) { return lista.join('\n'); }, function () { return ''; });
    return fuentes;
  }

  // ---------- Una hoja ----------

  function colorDeFondo(d) {
    var lista = [d, document.body, document.documentElement];
    for (var i = 0; i < lista.length; i++) {
      var c = getComputedStyle(lista[i]).backgroundColor;
      if (c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c)) return c;
    }
    return '#ffffff';
  }

  async function captura(d, css) {
    var b = d.getBoundingClientRect(), W = Math.round(b.width), H = Math.round(b.height);
    reglas = [];
    cuentaPs = 0;
    var copia = clona(d, null);
    var cs = getComputedStyle(d);
    copia.style.position = 'absolute';
    copia.style.left = '0';
    copia.style.top = '0';
    copia.style.width = W + 'px';
    copia.style.height = H + 'px';
    copia.style.margin = '0';
    copia.style.transform = 'none';
    copia.style.overflow = 'hidden';
    copia.style.boxSizing = 'border-box';
    // Una pantalla larga desplazada: se ve la parte que estaba a la vista.
    if (d.scrollTop) copia.style.paddingTop = (parseFloat(cs.paddingTop) - d.scrollTop) + 'px';
    await incrusta(copia);
    var fondo = colorDeFondo(d);
    var hoja = document.createElementNS(HTML, 'div');
    hoja.setAttribute('style', 'position:relative;width:' + W + 'px;height:' + H + 'px;overflow:hidden;background:' + fondo);
    var estilo = document.createElementNS(HTML, 'style');
    estilo.textContent = css + '\n' + reglas.join('\n');
    hoja.appendChild(estilo);
    hoja.appendChild(copia);
    var svg = '<svg xmlns="' + SVG + '" width="' + W + '" height="' + H + '">' +
      '<foreignObject x="0" y="0" width="' + W + '" height="' + H + '">' +
      new XMLSerializer().serializeToString(hoja) + '</foreignObject></svg>';
    var img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await lista(img);
    var lienzo = document.createElement('canvas');
    lienzo.width = Math.round(W * ESCALA);
    lienzo.height = Math.round(H * ESCALA);
    var g = lienzo.getContext('2d');
    // Safari a veces deja en blanco la primera vez que pinta un SVG con HTML: se pinta dos veces.
    for (var vez = 0; vez < 2; vez++) {
      g.fillStyle = fondo;
      g.fillRect(0, 0, lienzo.width, lienzo.height);
      g.drawImage(img, 0, 0, lienzo.width, lienzo.height);
      if (!vez) await espera(40);
    }
    // Encima, la tinta: los lienzos cubren toda la ventana; de ellos se toma el pedazo de la pantalla.
    var t = window.TercialTinta.lienzos();
    var r = t.pluma ? t.pluma.width / window.innerWidth : 1;
    var corte = [b.left * r, b.top * r, b.width * r, b.height * r, 0, 0, lienzo.width, lienzo.height];
    if (t.resaltador) {
      var cr = getComputedStyle(t.resaltador);
      g.save();
      g.globalAlpha = parseFloat(cr.opacity) || 1;
      g.globalCompositeOperation = /^(multiply|screen)$/.test(cr.mixBlendMode) ? cr.mixBlendMode : 'source-over';
      g.drawImage.apply(g, [t.resaltador].concat(corte));
      g.restore();
    }
    if (t.pluma) g.drawImage.apply(g, [t.pluma].concat(corte));
    var blob = await new Promise(function (listo) { lienzo.toBlob(listo, 'image/jpeg', CALIDAD); });
    return { ancho: lienzo.width, alto: lienzo.height, W: W, H: H, jpeg: new Uint8Array(await blob.arrayBuffer()) };
  }

  // ---------- El PDF ----------
  // Uno sencillo, hecho aquí: cada hoja es una imagen JPEG del tamaño de la pantalla.

  function textoPDF(s) {
    var h = 'FEFF';
    for (var i = 0; i < s.length; i++) h += ('000' + s.charCodeAt(i).toString(16).toUpperCase()).slice(-4);
    return '<' + h + '>';
  }
  function armaPDF(hojas, titulo) {
    var cod = new TextEncoder(), partes = [], largo = 0, lugar = [];
    function pon(x) { var b = typeof x === 'string' ? cod.encode(x) : x; partes.push(b); largo += b.length; }
    function objeto(n, cuerpo) { lugar[n] = largo; pon(n + ' 0 obj\n'); cuerpo(); pon('\nendobj\n'); }
    pon('%PDF-1.4\n');
    pon(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
    var hijos = hojas.map(function (h, i) { return (4 + 3 * i) + ' 0 R'; }).join(' ');
    var f = new Date(), dos = function (v) { return ('0' + v).slice(-2); };
    var fecha = 'D:' + f.getFullYear() + dos(f.getMonth() + 1) + dos(f.getDate()) + dos(f.getHours()) + dos(f.getMinutes()) + dos(f.getSeconds());
    objeto(1, function () { pon('<< /Type /Catalog /Pages 2 0 R >>'); });
    objeto(2, function () { pon('<< /Type /Pages /Kids [' + hijos + '] /Count ' + hojas.length + ' >>'); });
    objeto(3, function () { pon('<< /Title ' + textoPDF(titulo) + ' /Producer (Tercial) /CreationDate (' + fecha + ') >>'); });
    hojas.forEach(function (h, i) {
      var w = Math.round(h.W * 0.75 * 100) / 100, alto = Math.round(h.H * 0.75 * 100) / 100;   // 1 px = 0.75 pt
      var pagina = 4 + 3 * i, contenido = pagina + 1, imagen = pagina + 2;
      var dibujo = 'q ' + w + ' 0 0 ' + alto + ' 0 0 cm /Im0 Do Q';
      objeto(pagina, function () {
        pon('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + w + ' ' + alto + '] /Resources << /XObject << /Im0 ' +
          imagen + ' 0 R >> >> /Contents ' + contenido + ' 0 R >>');
      });
      objeto(contenido, function () { pon('<< /Length ' + dibujo.length + ' >>\nstream\n' + dibujo + '\nendstream'); });
      objeto(imagen, function () {
        pon('<< /Type /XObject /Subtype /Image /Width ' + h.ancho + ' /Height ' + h.alto +
          ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + h.jpeg.length + ' >>\nstream\n');
        pon(h.jpeg);
        pon('\nendstream');
      });
    });
    var total = 4 + 3 * hojas.length, xref = largo;
    var tabla = 'xref\n0 ' + total + '\n0000000000 65535 f \n';
    for (var k = 1; k < total; k++) tabla += ('000000000' + lugar[k]).slice(-10) + ' 00000 n \n';
    pon(tabla + 'trailer\n<< /Size ' + total + ' /Root 1 0 R /Info 3 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
    return new Blob(partes, { type: 'application/pdf' });
  }

  // ---------- Todo junto ----------

  function tituloLeccion() {
    var h = document.querySelector('.hero__title') || document.querySelector('h1');
    var t = (h ? h.textContent : document.title).replace(/\s+/g, ' ').trim();
    return t || 'Lección';
  }
  function nombreArchivo() {
    var fecha = new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }).replace(/\./g, '');
    return ('Apuntes - ' + tituloLeccion() + ' - ' + fecha + '.pdf').replace(/[\/\\:*?"<>|]/g, '');
  }

  async function exporta(alAvanzar) {
    var P = window.TercialProyeccion, T = window.TercialTinta;
    var lista = T ? T.conTinta() : [];
    if (!P || !lista.length) return null;
    var n0 = P.actual(), d0 = P.diapositivas[n0];
    var paso0 = d0 && d0.__espejo ? d0.__espejo.estado() : null;
    var quieto = document.createElement('style');
    quieto.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}';
    document.head.appendChild(quieto);
    var hojas = [];
    try {
      var css = await letras();
      for (var i = 0; i < lista.length; i++) {
        alAvanzar(i + 1, lista.length);
        P.ir(lista[i], -1);
        await cuadro();
        await cuadro();
        await espera(80);
        if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, espera(1500)]);
        T.repinta();
        hojas.push(await captura(P.diapositivas[lista[i]], css));
      }
    } finally {
      P.ir(n0, 0);
      if (paso0 !== null && d0 && d0.__espejo) d0.__espejo.aplica(paso0);
      quieto.remove();
      T.repinta();
    }
    return armaPDF(hojas, 'Apuntes · ' + tituloLeccion());
  }

  // ---------- El botón ----------

  var boton = null, pdf = null, vence = null, estado = '';
  function reinicia() {
    clearTimeout(vence);
    pdf = null;
    estado = '';
    if (!boton) return;
    boton.removeAttribute('data-ocupado');
    boton.disabled = false;
    boton.textContent = 'Apuntes';
    boton.setAttribute('aria-pressed', 'false');
    if (window.TercialTinta) window.TercialTinta.repinta();
  }
  function descarga(archivo) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(archivo);
    a.download = archivo.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  }
  function comparte() {
    var archivo = new File([pdf], nombreArchivo(), { type: 'application/pdf' });
    if (navigator.canShare && navigator.share && navigator.canShare({ files: [archivo] })) {
      navigator.share({ files: [archivo], title: 'Apuntes · ' + tituloLeccion() }).then(reinicia, function (e) {
        if (e && e.name === 'AbortError') return;   // cerró «Compartir»: el PDF sigue listo
        descarga(archivo);
        reinicia();
      });
    } else {
      descarga(archivo);
      reinicia();
    }
  }

  window.TercialApuntes = {
    prepara: function (b) {
      boton = b;
      if (estado === 'armando') return;
      if (estado === 'listo' && pdf) { comparte(); return; }
      estado = 'armando';
      boton.setAttribute('data-ocupado', '');
      boton.disabled = true;
      exporta(function (i, n) { boton.textContent = 'Preparando ' + i + ' de ' + n; }).then(function (hecho) {
        if (!hecho) { reinicia(); return; }
        pdf = hecho;
        estado = 'listo';
        boton.disabled = false;
        boton.textContent = 'Compartir PDF';
        boton.setAttribute('aria-pressed', 'true');
        // Si no se comparte en dos minutos, se suelta: con más tinta habría que armarlo otra vez.
        clearTimeout(vence);
        vence = setTimeout(reinicia, 120000);
      }, function () {
        reinicia();
        if (window.TercialTinta) window.TercialTinta.aviso('No se pudieron armar los apuntes');
      });
    },
    // La tinta cambió: un PDF ya armado quedó viejo.
    caduca: function () { if (estado === 'listo') reinicia(); },
    // Para las pruebas: arma el PDF sin compartirlo.
    exporta: exporta
  };
})();
