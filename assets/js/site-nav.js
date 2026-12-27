/*
  site-nav.js — Web component <site-nav>
  Sistema "Editorial cálido funcional" · menú por materias (2026-12-15)

  Inyecta la barra de navegación persistente. Light DOM (consume
  el CSS global de components.css, sección 4.1). El elemento mismo
  recibe la clase .site-nav + role="navigation" + aria-label.

  Uso:
    <site-nav active="fisica"></site-nav>

  Si no se pasa 'active', se infiere de location.pathname. Las rutas
  viejas de materia (fisica, matematicas, quimica) marcan «Materias».

  Barra: Tercial · Inicio · Materias ▾ · Exámenes · Tarjetas · Notas.
  - «Materias» abre un panel con las materias del nivel del alumno.
    El nivel es el que el sitio ya recuerda: prepa.html y uni.html
    guardan «tercial-nivel» en localStorage al entrar (eso es escoger
    en la portada) y los fundamentos lo leen para tomar el color. Este
    menú sólo lo lee; si no hay, usa el data-nivel de la página.
  - Con nivel: sólo sus materias y una línea para cambiarse al otro;
    Inicio y Exámenes llevan a los de su nivel. Sin nivel (páginas de
    los dos niveles, sin haber escogido): las dos columnas.
  - En el celular (<760px) los enlaces de la barra no caben: el botón
    «Menú» abre el mismo panel a todo lo ancho, con las materias y
    después Inicio, Exámenes, Tarjetas y Notas.
  - El panel se abre y se cierra con el mismo botón, con Esc o tocando
    fuera, y se cierra al escoger. No se abre al pasar el cursor.
  - Matemáticas y Física son las mismas lecciones para los dos niveles:
    sólo cambia el color.
  - El brand "Tercial" lleva a la portada en todos los tamaños.
*/
(function () {
  'use strict';

  /* Hrefs absolutos a /tercial/* para que la nav funcione desde
     cualquier profundidad. El path /tercial/ es fijo: coincide con el
     despliegue en GitHub Pages (giledvz.github.io/tercial/) y con el
     dev local servido desde la raíz. Si cambiara, editar SÓLO esto. */
  const HOME = '/tercial/';
  const CLAVE_NIVEL = 'tercial-nivel';
  const CASA = { prepa: HOME + 'prepa.html', uni: HOME + 'uni.html' };

  const FISICA_SUELTA = /^(fluidos|electricidad|cinematica|dinamica|trabajo_energia|cantidad_movimiento|termodinamica|optica|ondas|magnetismo|fisica_moderna)\.html$/;
  const esFisica = (p, ruta) => ruta.includes('/fisica/') || FISICA_SUELTA.test(p);
  const esMatematicas = (p, ruta) => ruta.includes('/matematicas/') || (/^(calculo|geometria|trigonometria)/.test(p) && p.endsWith('.html'));

  const NAV_ITEMS = [
    // Sólo la portada: el index.html de una carpeta (una materia) no es el inicio.
    { route: 'inicio', label: 'Inicio', href: HOME,
      test: (p, ruta) => ruta === HOME || ruta === HOME + 'index.html' },
    { route: 'materias', boton: true },
    { route: 'examenes', label: 'Exámenes', href: HOME + 'uni.html#examenes',
      test: (p) => p.startsWith('examen') && p.endsWith('.html') },
    { route: 'tarjetas', label: 'Tarjetas', href: HOME + 'practicar.html',
      test: (p) => p === 'practicar.html' || p === 'flashcards.html' },
    { route: 'notas', label: 'Notas', href: HOME + 'repaso.html',
      test: (p) => p === 'repaso.html' || p === 'formulario.html' }
  ];
  const RUTAS_DE_MATERIA = ['fisica', 'matematicas', 'quimica'];

  const NIVELES = [
    { id: 'prepa', nombre: 'Prepa · ECOEMS', corto: 'prepa', materias: [
      { nombre: 'Matemáticas', pista: 'signos, fracciones, ecuaciones y funciones', href: HOME + 'matematicas/', test: esMatematicas },
      { nombre: 'Física', pista: 'movimiento, energía, ondas y electricidad', href: HOME + 'fisica/', test: esFisica },
      { nombre: 'Química', pista: 'materia, átomo y reacciones', href: HOME + 'ecoems/quimica/',
        test: (p, ruta) => ruta.includes('/ecoems/quimica/') },
      { nombre: 'Biología', pista: 'mitosis y meiosis, Mendel y la cadena alimenticia', href: HOME + 'prepa.html#biologia',
        test: (p, ruta) => ruta.includes('/ecoems/biologia/') },
      { nombre: 'Geografía', pista: 'mapas, coordenadas y husos horarios', href: HOME + 'prepa.html#geografia',
        test: (p, ruta) => ruta.includes('/ecoems/geografia/') },
      { nombre: 'Historia', pista: 'los planes y la Segunda Guerra Mundial', href: HOME + 'prepa.html#historia',
        test: (p, ruta) => ruta.includes('/ecoems/historia/') }
    ] },
    { id: 'uni', nombre: 'Uni · UNAM', corto: 'uni', materias: [
      { nombre: 'Matemáticas', pista: 'álgebra, funciones, trigonometría y cálculo', href: HOME + 'matematicas/', test: esMatematicas },
      { nombre: 'Física', pista: 'movimiento, energía, ondas y electricidad', href: HOME + 'fisica/', test: esFisica }
    ] }
  ];

  /* Iconos Lucide stroke 1.5 — base.css aplica stroke:currentColor
     y stroke-width:var(--icon-stroke-width) globalmente. Los nuevos
     traen tamaño propio por si el CSS llega después que este archivo. */
  const ICONS = {
    moon:    '<svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    sun:     '<svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
    sunmoon: '<svg class="icon-sunmoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8a2.83 2.83 0 0 0 4 4 4 4 0 1 1-4-4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.3 17.7-1.4 1.4"/><path d="m19.1 4.9-1.4 1.4"/></svg>',
    chevron: '<svg class="site-nav__chevron" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    menu:    '<svg class="site-nav__icono-menu" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg>',
    cerrar:  '<svg class="site-nav__icono-cerrar" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>'
  };

  function rutaActual() {
    const ruta = location.pathname.toLowerCase();
    return { ruta, basename: ruta.split('/').pop() || '' };
  }

  function nivelDelAlumno() {
    let guardado = null;
    try { guardado = localStorage.getItem(CLAVE_NIVEL); } catch (_) {}
    if (guardado === 'prepa' || guardado === 'uni') return guardado;
    const marca = document.documentElement.dataset.nivel;
    return marca === 'prepa' || marca === 'uni' ? marca : null;
  }

  function materiaActual(niveles) {
    const { ruta, basename } = rutaActual();
    for (const nivel of niveles) {
      for (const m of nivel.materias) if (m.test && m.test(basename, ruta)) return m;
    }
    return null;
  }

  function resolveActive(explicit, actual) {
    if (explicit && RUTAS_DE_MATERIA.includes(explicit)) return 'materias';
    if (explicit && NAV_ITEMS.some((i) => i.route === explicit)) return explicit;
    if (actual) return 'materias';
    const { ruta, basename } = rutaActual();
    const match = NAV_ITEMS.find((item) => item.test && item.test(basename, ruta));
    return match ? match.route : null;
  }

  function hrefDe(item, nivel) {
    if (!nivel) return item.href;
    if (item.route === 'inicio') return CASA[nivel];
    if (item.route === 'examenes') return CASA[nivel] + '#examenes';
    return item.href;
  }

  function panelHTML(niveles, actual, nivel) {
    const grupos = niveles.map((n) => {
      const items = n.materias.map((m) => {
        const cur = m === actual ? ' aria-current="page"' : '';
        return `<li><a class="site-nav__materia" href="${m.href}"${cur}>` +
          `<span class="site-nav__materia-nombre">${m.nombre}</span>` +
          `<span class="site-nav__materia-pista">${m.pista}</span></a></li>`;
      }).join('');
      return `<section class="site-nav__grupo" aria-labelledby="site-nav-${n.id}">
          <a class="site-nav__nivel" id="site-nav-${n.id}" href="${CASA[n.id]}">${n.nombre} <span aria-hidden="true">→</span></a>
          <ul class="site-nav__materias-lista">${items}</ul>
        </section>`;
    }).join('');
    const otro = nivel ? NIVELES.find((n) => n.id !== nivel) : null;
    const cambiar = otro
      ? `<p class="site-nav__cambiar">¿Eres de ${otro.corto}? <a href="${CASA[otro.id]}">Cámbiate a ${otro.corto}</a></p>`
      : '';
    const mas = NAV_ITEMS.filter((i) => !i.boton)
      .map((i) => `<li><a href="${hrefDe(i, nivel)}">${i.label}</a></li>`).join('');
    return `<div class="site-nav__panel${nivel ? ' site-nav__panel--un-nivel' : ''}" id="site-nav-panel" hidden>
        <div class="site-nav__grupos">${grupos}</div>
        ${cambiar}
        <ul class="site-nav__mas">${mas}</ul>
      </div>`;
  }

  class SiteNav extends HTMLElement {
    connectedCallback() {
      const nivel = nivelDelAlumno();
      const niveles = nivel ? NIVELES.filter((n) => n.id === nivel) : NIVELES;
      const actual = materiaActual(niveles);
      const active = resolveActive(this.getAttribute('active'), actual);
      const links = NAV_ITEMS.map((item) => {
        if (item.boton) {
          const cur = active === 'materias' ? ' is-current' : '';
          return `<li><button class="site-nav__materias${cur}" type="button" aria-expanded="false" aria-controls="site-nav-panel">Materias${ICONS.chevron}</button></li>`;
        }
        const ariaCurrent = item.route === active ? ' aria-current="page"' : '';
        return `<li><a href="${hrefDe(item, nivel)}"${ariaCurrent}>${item.label}</a></li>`;
      }).join('');

      this.classList.add('site-nav');
      this.setAttribute('role', 'navigation');
      this.setAttribute('aria-label', 'principal');
      this.innerHTML = `
        <a class="site-nav__brand" href="${HOME}" aria-label="Tercial — ir al inicio">Tercial</a>
        <ul class="site-nav__links">${links}</ul>
        <button class="site-nav__theme" type="button" aria-label="Cambiar modo de color">
          ${ICONS.moon}${ICONS.sun}${ICONS.sunmoon}
        </button>
        <button class="site-nav__menu" type="button" aria-expanded="false" aria-controls="site-nav-panel">${ICONS.menu}${ICONS.cerrar}<span class="site-nav__menu-texto">Menú</span></button>
        ${panelHTML(niveles, actual, nivel)}`;

      this.querySelector('.site-nav__theme').addEventListener('click', () => {
        if (window.ClasesTheme) window.ClasesTheme.toggle();
      });

      const panel = this.querySelector('.site-nav__panel');
      const botones = [...this.querySelectorAll('.site-nav__materias, .site-nav__menu')];
      const textoMenu = this.querySelector('.site-nav__menu-texto');
      let abridor = null;

      const poner = (abierto, boton) => {
        panel.hidden = !abierto;
        this.classList.toggle('is-open', abierto);
        botones.forEach((b) => b.setAttribute('aria-expanded', String(abierto)));
        textoMenu.textContent = abierto ? 'Cerrar' : 'Menú';
        abridor = abierto ? (boton || abridor) : null;
      };

      botones.forEach((b) => b.addEventListener('click', (e) => {
        e.stopPropagation();
        poner(panel.hidden, b);
      }));
      document.addEventListener('click', (e) => {
        if (!panel.hidden && !this.contains(e.target)) poner(false);
      });
      // Una materia de la misma página (Biología en prepa.html) no recarga: el panel se quedaba abierto, encima.
      panel.addEventListener('click', (e) => {
        if (e.target.closest('a')) poner(false);
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !panel.hidden) {
          const volver = abridor;
          poner(false);
          if (volver) volver.focus();
        }
      });
    }
  }

  if (!customElements.get('site-nav')) {
    customElements.define('site-nav', SiteNav);
  }
})();
