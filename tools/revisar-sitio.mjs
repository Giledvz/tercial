// Revisión del sitio en el navegador. Abre cada página publicada en Chromium,
// en celular (390 px) y en compu (1280 px), y reporta errores de JavaScript,
// archivos que no cargan, páginas que se salen de lado (con el elemento que
// las empuja) y el menú que no abre y cierra. Complementa la revisión estática
// de design/verify-site.mjs.
//
//   npm run revisar      todo antes de publicar (npm test + estática + navegador)
//   node tools/revisar-sitio.mjs [páginas o carpetas] [--tamanos celular,compu]
//        [--paralelo N] [--json archivo] [--sin-red] [--todo] [--raiz carpeta]
//
// Con .git sólo se sirven archivos versionados, como en la publicación (--todo
// sirve todo). Lo que es así a propósito va en revisar-sitio.config.json, en
// «permitidos», con su motivo. Hecha por Codex y revisada por Claude (2026-12-15).

import http from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promises as fs } from 'node:fs';
import { execFileSync } from 'node:child_process';

const carpeta = path.dirname(fileURLToPath(import.meta.url));
const tamanos = {
  celular: { width: 390, height: 844, isMobile: true, hasTouch: true },
  compu: { width: 1280, height: 800 },
};
const tipos = { html: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', ico: 'image/x-icon', woff2: 'font/woff2', pdf: 'application/pdf', txt: 'text/plain' };
const pausa = ms => new Promise(resolver => setTimeout(resolver, ms));
const coincide = (pagina, patron) => patron.endsWith('/') ? pagina.startsWith(patron) : pagina === patron;

export async function leerConfiguracion() {
  const configuracion = JSON.parse(await fs.readFile(path.join(carpeta, 'revisar-sitio.config.json'), 'utf8'));
  if (!Array.isArray(configuracion.omitir) || !configuracion.omitir.every(x => typeof x === 'string') || !Array.isArray(configuracion.permitidos)) throw new Error('Configuración inválida');
  for (const permitido of configuracion.permitidos) {
    if (typeof permitido.pagina !== 'string' || !['celular', 'compu', '*'].includes(permitido.tamano) || typeof permitido.regla !== 'string' || !permitido.motivo?.trim()) throw new Error('Permitido inválido');
  }
  return configuracion;
}

export async function listarPaginas(raiz, configuracion, filtros = []) {
  let paginas = [];
  const hayGit = await fs.lstat(path.join(raiz, '.git')).then(() => true, () => false);
  if (hayGit) {
    paginas = execFileSync('git', ['ls-files', '-z', '--', '*.html'], { cwd: raiz, encoding: 'utf8' }).split('\0').filter(Boolean);
  } else {
    async function recorrer(directorio, prefijo = '') {
      for (const entrada of await fs.readdir(directorio, { withFileTypes: true })) {
        if (['.git', 'node_modules', '_site'].includes(entrada.name)) continue;
        const relativa = prefijo + entrada.name;
        if (entrada.isDirectory()) await recorrer(path.join(directorio, entrada.name), relativa + '/');
        else if (entrada.isFile() && relativa.endsWith('.html')) paginas.push(relativa);
      }
    }
    await recorrer(raiz);
  }
  return paginas.filter(p => !configuracion.omitir.some(o => coincide(p, o)) && (!filtros.length || filtros.some(f => coincide(p, f)))).sort();
}

// Se valida también el destino real para impedir escapes mediante enlaces simbólicos.
export async function resolverRuta(raiz, ruta) {
  try {
    const nombre = decodeURIComponent(ruta.split('?')[0]);
    if (!nombre.startsWith('/tercial/') || nombre.includes('\\') || nombre.includes('\0') || nombre.split('/').includes('..')) return null;
    const base = await fs.realpath(raiz);
    let archivo = path.resolve(base, nombre.slice('/tercial/'.length));
    const dentro = destino => destino === base || destino.startsWith(base + path.sep);
    if (!dentro(archivo)) return null;
    archivo = await fs.realpath(archivo);
    if (!dentro(archivo)) return null;
    if ((await fs.stat(archivo)).isDirectory()) archivo = await fs.realpath(path.join(archivo, 'index.html'));
    if (!dentro(archivo) || !(await fs.stat(archivo)).isFile()) return null;
    return archivo;
  } catch { return null; }
}

// Con .git, sólo se sirve lo versionado: un archivo que existe en la carpeta
// pero no está en git daría 404 al publicarse, y aquí también.
export async function listarVersionados(raiz) {
  const hayGit = await fs.lstat(path.join(raiz, '.git')).then(() => true, () => false);
  if (!hayGit) return null;
  return new Set(execFileSync('git', ['ls-files', '-z'], { cwd: raiz, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\0').filter(Boolean));
}

export async function crearServidor(raiz, versionados = null) {
  const base = await fs.realpath(raiz);
  const servidor = http.createServer(async (peticion, respuesta) => {
    const archivo = await resolverRuta(raiz, peticion.url);
    const relativa = archivo && path.relative(base, archivo).split(path.sep).join('/');
    if (!archivo || (versionados && !versionados.has(relativa))) { respuesta.writeHead(404); respuesta.end('No encontrado'); return; }
    try {
      const contenido = await fs.readFile(archivo);
      respuesta.writeHead(200, { 'Content-Type': tipos[path.extname(archivo).slice(1)] || 'application/octet-stream' });
      respuesta.end(contenido);
    } catch { respuesta.writeHead(404); respuesta.end('No encontrado'); }
  });
  await new Promise((resolver, rechazar) => { servidor.once('error', rechazar); servidor.listen(0, '127.0.0.1', resolver); });
  return { servidor, origen: `http://127.0.0.1:${servidor.address().port}` };
}

export function leerArgumentos(argumentos) {
  const opciones = { raiz: path.resolve(carpeta, '..'), tamanos: ['celular', 'compu'], paralelo: 4, filtros: [], sinRed: false, todo: false };
  for (let i = 0; i < argumentos.length; i++) {
    const argumento = argumentos[i];
    if (argumento === '--sin-red') opciones.sinRed = true;
    else if (argumento === '--todo') opciones.todo = true;
    else if (['--raiz', '--tamanos', '--paralelo', '--json'].includes(argumento)) {
      const valor = argumentos[++i];
      if (!valor || valor.startsWith('--')) throw new Error(`Falta valor para ${argumento}`);
      if (argumento === '--raiz') opciones.raiz = path.resolve(valor);
      if (argumento === '--json') opciones.json = path.resolve(valor);
      if (argumento === '--tamanos') opciones.tamanos = [...new Set(valor.split(','))];
      if (argumento === '--paralelo') opciones.paralelo = Number(valor);
    } else if (argumento.startsWith('-')) throw new Error(`Opción desconocida: ${argumento}`);
    else {
      const filtro = argumento.replace(/^\.\//, '');
      if (path.isAbsolute(filtro) || filtro.split('/').includes('..')) throw new Error(`Filtro inválido: ${filtro}`);
      opciones.filtros.push(filtro);
    }
  }
  if (!Number.isInteger(opciones.paralelo) || opciones.paralelo < 1 || opciones.paralelo > 64) throw new Error('--paralelo debe estar entre 1 y 64');
  if (opciones.tamanos.some(t => !tamanos[t])) throw new Error('Tamaños válidos: celular,compu');
  return opciones;
}

async function revisarPagina(navegador, origen, pagina, tamano, agregar, externos, sinRed) {
  const pestaña = await navegador.newPage();
  const registrar = (regla, detalle, nivel = 'error', extra = {}) => agregar({ pagina, tamano, regla, detalle, nivel, ...extra });
  const consolas = [];
  const recursos = new Set();
  const registrarRecurso = (url, detalle, explicito = true) => {
    const direccion = new URL(url);
    if (direccion.origin !== origen) {
      if (['http:', 'https:'].includes(direccion.protocol) && !externos.has(direccion.hostname)) externos.set(direccion.hostname, detalle);
    } else if (!(direccion.pathname === '/favicon.ico' && !explicito) && !recursos.has(url)) {
      recursos.add(url); registrar('recurso-roto', `${url}: ${detalle}`, 'error', { url });
    }
  };
  try {
    await pestaña.setViewport(tamanos[tamano]);
    if (sinRed) {
      // Con --sin-red sólo se permiten las peticiones al servidor propio. Por
      // defecto se deja cargar KaTeX y las fuentes: sin ellas, la página no se
      // ve como la ven los alumnos y el desborde se mediría mal.
      await pestaña.setRequestInterception(true);
      pestaña.on('request', peticion => {
        const url = new URL(peticion.url());
        const accion = ['http:', 'https:'].includes(url.protocol) && url.origin !== origen ? peticion.abort('blockedbyclient') : peticion.continue();
        accion.catch(() => {});
      });
    }
    pestaña.on('dialog', dialogo => { dialogo.dismiss().catch(() => {}); });
    pestaña.on('pageerror', error => registrar('error-js', error.message));
    pestaña.on('requestfailed', peticion => (peticion.failure()?.errorText || '').includes('ERR_ABORTED') || registrarRecurso(peticion.url(), peticion.failure()?.errorText || 'Petición fallida', peticion.resourceType() !== 'other' || !!peticion.initiator()?.url));
    pestaña.on('response', respuesta => {
      if (respuesta.status() >= 400) registrarRecurso(respuesta.url(), `HTTP ${respuesta.status()}`, respuesta.request().resourceType() !== 'other' || !!respuesta.request().initiator()?.url);
    });
    pestaña.on('console', mensaje => { if (mensaje.type() === 'error') consolas.push({ texto: mensaje.text(), url: mensaje.location().url }); });
    try {
      await pestaña.goto(`${origen}/tercial/${pagina.split('/').map(encodeURIComponent).join('/')}`, { waitUntil: 'load', timeout: 30000 });
    } catch (error) { registrar('no-cargo', error.message); return; }
    // Cada espera tiene su propio tope; si se acaba, se revisa como esté.
    await pestaña.waitForNetworkIdle({ concurrency: 2, idleTime: 500, timeout: 10000 }).catch(() => {});
    await Promise.race([pestaña.evaluate(() => document.fonts.ready.then(() => undefined)), pausa(5000)]).catch(() => {});
    await pausa(300);
    const final = pestaña.url();
    if (new URL(final).origin === origen && decodeURIComponent(new URL(final).pathname) !== `/tercial/${pagina}`) registrar('redireccion', `Destino: ${final}`, 'aviso', { destino: final });
    const desborde = await pestaña.evaluate(() => {
      const ancho = document.documentElement.clientWidth;
      const diferencia = Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth || 0) - ancho;
      if (diferencia <= 1) return null;
      const culpables = [...document.querySelectorAll('body *')].filter(elemento => {
        const borde = elemento.getBoundingClientRect();
        if (borde.width <= 0 || !(borde.right > ancho + 1 || borde.left < -1)) return false;
        for (let padre = elemento.parentElement; padre; padre = padre.parentElement) {
          const rectangulo = padre.getBoundingClientRect();
          if (getComputedStyle(padre).overflowX !== 'visible' && rectangulo.left >= -1 && rectangulo.right <= ancho + 1) return false;
        }
        return true;
      });
      const conjunto = new Set(culpables);
      return { diferencia, culpables: culpables.filter(e => !conjunto.has(e.parentElement)).slice(0, 4).map(e => ({ elemento: e.tagName.toLowerCase() + [...e.classList].map(c => '.' + c).join(''), seccion: e.closest('section')?.id || '', texto: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 50), derecha: Math.round(e.getBoundingClientRect().right * 10) / 10 })) };
    });
    if (desborde) registrar('desborde', `${desborde.diferencia} px; ${desborde.culpables.map(c => `${c.elemento} sección #${c.seccion || '—'} «${c.texto}» derecha ${c.derecha} px`).join('; ')}`, 'error', desborde);
    if (await pestaña.$('site-nav')) {
      try {
        if (!await pestaña.$('.site-nav')) throw new Error('No se creó .site-nav');
        const selector = tamano === 'celular' ? '.site-nav__menu' : '.site-nav__materias';
        for (const abierto of [true, false]) {
          await pestaña.click(selector);
          await pestaña.waitForFunction((selector, abierto) => {
            const panel = document.querySelector('#site-nav-panel');
            return panel && panel.hasAttribute('hidden') !== abierto && document.querySelector(selector)?.getAttribute('aria-expanded') === String(abierto);
          }, { timeout: 2000 }, selector, abierto);
        }
      } catch (error) { registrar('menu', `No abre y cierra correctamente: ${error.message}`); }
    }
  } finally {
    for (const consola of consolas) {
      // Los recursos que no cargan ya los cubren recurso-roto y el aviso por dominio.
      if (/^Failed to load resource/i.test(consola.texto)) continue;
      registrar('consola', consola.texto, 'aviso');
    }
    await pestaña.close();
  }
}

export async function ejecutar(opciones) {
  const inicio = Date.now();
  const configuracion = await leerConfiguracion();
  const paginas = await listarPaginas(opciones.raiz, configuracion, opciones.filtros);
  console.log(`Revisión: ${paginas.length} páginas · ${opciones.tamanos.join(', ')} (${opciones.tamanos.length} tamaños)`);
  const problemas = [];
  const agregar = problema => {
    const permiso = configuracion.permitidos.find(p => coincide(problema.pagina, p.pagina) && (p.tamano === '*' || p.tamano === problema.tamano) && p.regla === problema.regla);
    problemas.push({ ...problema, permitido: !!permiso, ...(permiso ? { motivo: permiso.motivo } : {}) });
  };
  const externos = new Map();
  let servidor, navegador;
  try {
    const servicio = await crearServidor(opciones.raiz, opciones.todo ? null : await listarVersionados(opciones.raiz));
    servidor = servicio.servidor;
    const { default: puppeteer } = await import('puppeteer');
    navegador = await puppeteer.launch({ headless: 'shell' });
    const pendientes = paginas.flatMap(pagina => opciones.tamanos.map(tamano => ({ pagina, tamano })));
    await Promise.all(Array.from({ length: Math.min(opciones.paralelo, pendientes.length) }, async () => {
      while (pendientes.length) {
        const { pagina, tamano } = pendientes.shift();
        try { await revisarPagina(navegador, servicio.origen, pagina, tamano, agregar, externos, opciones.sinRed); }
        catch (error) { agregar({ pagina, tamano, regla: 'revision', detalle: error.message, nivel: 'error' }); }
      }
    }));
  } finally {
    try { if (navegador) await navegador.close(); }
    finally { if (servidor) await new Promise((resolver, rechazar) => servidor.close(error => error ? rechazar(error) : resolver())); }
  }
  for (const [dominio, error] of [...externos].sort()) agregar({ pagina: '*', tamano: '*', regla: 'recurso-roto', nivel: 'aviso', detalle: opciones.sinRed ? `${dominio}: peticiones externas bloqueadas (sin red)` : `${dominio}: no cargó (${error})`, dominio });
  problemas.sort((a, b) => `${a.pagina}/${a.tamano}/${a.regla}`.localeCompare(`${b.pagina}/${b.tamano}/${b.regla}`));
  for (const p of problemas) console.log(`${p.permitido ? '✓' : p.nivel === 'error' ? '✗' : '⚠'} ${p.pagina} · ${p.tamano} · ${p.regla}: ${p.detalle}${p.permitido ? ` (permitido: ${p.motivo})` : ''}`);
  const resumen = { errores: problemas.filter(p => !p.permitido && p.nivel === 'error').length, avisos: problemas.filter(p => !p.permitido && p.nivel === 'aviso').length, permitidos: problemas.filter(p => p.permitido).length, duracionMs: Date.now() - inicio };
  if (opciones.json) await fs.writeFile(opciones.json, JSON.stringify({ paginas, tamanos: opciones.tamanos, problemas, resumen }, null, 2) + '\n');
  console.log(`${resumen.errores} errores · ${resumen.avisos} avisos · ${resumen.permitidos} permitidos · ${(resumen.duracionMs / 1000).toFixed(1)} s`);
  return resumen.errores ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { process.exitCode = await ejecutar(leerArgumentos(process.argv.slice(2))); }
  catch (error) { console.error(`No se pudo revisar el sitio: ${error.message}`); process.exitCode = 1; }
}
