// Revisión de la forma de enseñar de Gil (estática: lee los archivos, no ejecuta el sitio).
//
// Reglas: tres-punto-seis (km/h ↔ m/s con dos paréntesis, nunca 3.6), tiro-vertical (a = g = −10 y
// las tres fórmulas del MRUA, sin t = v₀/g ni h = v₀²/2g), g-diez (g = 10 m/s²), cierre (toda
// lección termina con el reto de 4 preguntas y «Tu tarea» con su PDF), siguiente (arriba y en el pie,
// el enlace a la lección que sigue) y modo-claro (cada página declara «only light»; con «light» a
// secas, Safari 27.3 la oscurece por su cuenta). Revisa el texto de las páginas, sus fórmulas y las cadenas de texto de los .js y de los <script> de las páginas.
//
// Uso: npm run revisar:reglas            (todo el sitio; también va dentro de npm run revisar)
//      node tools/revisar-reglas.mjs fisica/mrua.html matematicas/
//      opciones: --detalle (lista lecciones y páginas fuera) · --json archivo · --raiz carpeta
// Permitidos (tools/revisar-reglas.config.json): {pagina, regla, motivo[, fragmento]}; con
// «fragmento», sólo se permite el hallazgo cuya frase lo contiene.
// Primera versión de Codex (2026-12-16), revisada y corregida por Claude.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
const carpeta = path.dirname(fileURLToPath(import.meta.url));
const coincide = (archivo, patron) => patron.endsWith('/') ? archivo.startsWith(patron) : archivo === patron;
export async function leerConfiguracion() {
  const c = JSON.parse(await fs.readFile(path.join(carpeta, 'revisar-reglas.config.json'), 'utf8'));
  if (!Array.isArray(c.omitir) || !c.omitir.every(x => typeof x === 'string') || !Array.isArray(c.permitidos)) throw new Error('Configuración inválida');
  for (const p of c.permitidos) if (typeof p.pagina !== 'string' || typeof p.regla !== 'string' || !p.motivo?.trim() || (p.fragmento !== undefined && typeof p.fragmento !== 'string')) throw new Error('Permitido inválido: requiere pagina, regla y motivo (fragmento es opcional)');
  return c;
}
export function leerArgumentos(args) {
  const o = { raiz: path.resolve(carpeta, '..'), filtros: [] };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--detalle') o.detalle = true;
    else if (['--raiz', '--json'].includes(a)) {
      if (!args[i + 1] || args[i + 1].startsWith('--')) throw new Error(`Falta valor para ${a}`);
      o[a.slice(2)] = path.resolve(args[++i]);
    } else {
      if (a.startsWith('-') || path.isAbsolute(a) || a.split('/').includes('..')) throw new Error(`Filtro u opción inválido: ${a}`);
      o.filtros.push(a.replace(/^\.\//, ''));
    }
  }
  return o;
}
const entidades = s => s.replace(/&(#x[\da-f]+|#\d+|nbsp|minus|times|divide|middot|sup2|amp|lt|gt|quot|apos);/gi, (m, x) => x[0] === '#' ? String.fromCodePoint(x[1].toLowerCase() === 'x' ? parseInt(x.slice(2), 16) : +x.slice(1)) : ({nbsp:' ',minus:'−',times:'×',divide:'÷',middot:'·',sup2:'²',amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[x.toLowerCase()]));
// Árbol mínimo: conserva posiciones originales y excluye comentarios, atributos y código.
export function analizarHtml(s) {
  const raiz = { etiqueta: '', atributos: {}, hijos: [], inicio: 0, fin: s.length };
  const pila = [raiz];
  const tokens = /<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>|<\/?[a-z][^>]*>|[^<]+/gi;
  for (const m of s.matchAll(tokens)) {
    const t = m[0], padre = pila.at(-1);
    if (t.startsWith('<!--')) continue;
    if (!t.startsWith('<')) { padre.hijos.push({ texto: entidades(t), inicio: m.index }); continue; }
    if (/^<\//.test(t)) {
      const nombre = t.match(/^<\/([^\s>]+)/)[1].toLowerCase();
      const i = pila.findLastIndex(n => n.etiqueta === nombre);
      if (i > 0) { for (const n of pila.slice(i)) n.fin = m.index + t.length; pila.length = i; }
      continue;
    }
    const etiqueta = t.match(/^<([^\s/>]+)/)[1].toLowerCase(), atributos = {};
    const cabecera = t.slice(etiqueta.length + 1, t.indexOf('>'));
    for (const a of cabecera.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) atributos[a[1].toLowerCase()] = entidades(a[2] ?? a[3] ?? a[4] ?? '');
    const n = { etiqueta, atributos, hijos: [], inicio: m.index, fin: m.index + t.length };
    padre.hijos.push(n);
    if (['script','style'].includes(etiqueta)) { n.codigo = t.slice(t.indexOf('>') + 1, t.lastIndexOf('</')); continue; }
    if (!/\/$/.test(cabecera) && !['wbr','br','img','meta','link','input','hr','source'].includes(etiqueta)) pila.push(n);
  }
  return raiz;
}
const nodos = n => [n, ...(n.hijos || []).flatMap(nodos)];
const texto = n => {
  if (n.texto !== undefined) return n.texto;
  const dentro = (n.hijos || []).map(texto).join('');
  return n.etiqueta === 'sub' ? `_{${dentro}}` : n.etiqueta === 'sup' ? `^{${dentro}}` : dentro;
};
const clase = (n, c) => (n.atributos?.class || '').split(/\s+/).includes(c);
// Lexer de cadenas: omite comentarios y expresiones ${...}; nunca evalúa JavaScript.
export function cadenas(s) {
  const salida = [];
  function recorrer(inicio, interpolacion = false) {
    let profundidad = 0;
    for (let i = inicio; i < s.length;) {
      if (s.startsWith('//', i)) { i = s.indexOf('\n', i); if (i < 0) return s.length; continue; }
      if (s.startsWith('/*', i)) { const fin = s.indexOf('*/', i + 2); i = fin < 0 ? s.length : fin + 2; continue; }
      if (interpolacion && s[i] === '}' && profundidad-- === 0) return i + 1;
      if (interpolacion && s[i] === '{') profundidad++;
      if (!['"', "'", '`'].includes(s[i])) { i++; continue; }
      const comilla = s[i++], inicioCadena = i; let t = '';
      while (i < s.length && s[i] !== comilla) {
        if (s[i] === '\\') {
          const siguiente = s[i + 1];
          if (siguiente === '\\' || siguiente === comilla) { t += siguiente; i += 2; }
          else if (siguiente === 'n' || siguiente === 'r' || siguiente === 't') { t += ' '; i += 2; }
          else { t += s[i++]; }
        } else if (comilla === '`' && s.startsWith('${', i)) { t += ' '; i = recorrer(i + 2, true); }
        else t += s[i++];
      }
      salida.push({ texto: texto(analizarHtml(t)), inicio: inicioCadena }); i++;
    }
    return s.length;
  }
  recorrer(0); return salida;
}
export function normalizar(s) {
  return s.replace(/\\(?:left|right)/g, '').replace(/\\[dt]frac/g, '\\frac').replace(/\\(?:text|mathrm|operatorname)\{([^{}]*)\}/g, '$1').replace(/₀/g, '_0').replace(/²/g, '^2').replace(/[−–]/g, '-').replace(/\{([.,-])\}/g, '$1').replace(/([_^])\{([^{}])\}/g, '$1$2').replace(/[\s\u200b-\u200d\ufeff]+/g, '');
}
function revisarTexto(unidad, agregar) {
  // Firmas internas del banco de ejercicios: no son texto que se presente al alumno.
  if (/^[A-Za-z][\w]*:[^|]+(?:\|[A-Za-z][\w]*:[^|]+)+$/.test(unidad.texto)) return;
  // Párrafos y oraciones evitan tomar unidades de otra frase; el decimal no corta.
  for (const m of unidad.texto.matchAll(/[^!?;\n]+/g)) {
    const frase = m[0], n = normalizar(frase);
    if (/(?:km\/h|m\/s|\\frac\{km\}\{h\}|\\frac\{m\}\{s\})/i.test(n)) {
      const factor = /(?:[÷×/·*]|\\(?:div|times|cdot))\s*\$?\s*3(?:[.,]|\{[.,]\})6\b|\b3(?:[.,]|\{[.,]\})6\s*\$?\s*(?:[÷×/·*]|\\(?:div|times|cdot))|(?:entre|por|div[ií]d\w*|multiplic\w*|factor).{0,35}?3(?:[.,]|\{[.,]\})6\b|\b3(?:[.,]|\{[.,]\})6.{0,35}?(?:entre|por|div[ií]d\w*|multiplic\w*|factor)/i;
      if (factor.test(frase)) agregar('tres-punto-seis', unidad.inicio + m.index, frase, 'Convierte la velocidad con dos factores, uno de distancia y otro de tiempo.');
    }
    const gravedad = [...n.matchAll(/(?<![\d])9[.,]8(?:1)?(?!\d)/g)].some(v => {
      const cerca = n.slice(Math.max(0, v.index - 60), v.index + v[0].length + 60);
      return /gravedad|m\/s\^?2|\\frac\{m\}\{s\^2\}|g[=≈:]9[.,]8/.test(cerca);
    });
    if (gravedad) agregar('g-diez', unidad.inicio + m.index, frase, 'Gil usa g = 10 m/s².');
    if (/(?:^|[^a-z])t(?:_\{[^}]+\}|_[\p{L}]+)?=(?:\\frac\{2?v_(?:0|y|\{0y\})\}\{g\}|2?v_(?:0|y|\{0y\})\/g)/u.test(n) || /(?:^|[^a-z])[hdy](?:_\{[^}]+\}|_[\p{L}]+)?=(?:\\frac\{v_0\^2\}\{2g\}|v_0\^2\/?\(?2g\)?)/u.test(n) || /(?:^|[^a-z])a=-g(?![a-z])(?![{}]*=-10(?![\d.]))/.test(n)) agregar('tiro-vertical', unidad.inicio + m.index, frase, 'Usa las tres fórmulas del MRUA y a = g = −10; evita atajos de tiro vertical.');
  }
}
// El modo claro: el navegador respeta «only light» y repinta «light». Los comentarios no cuentan.
const soloClaro = css => /color-scheme\s*:\s*(?:only\s+light|light\s+only)\b/.test(css.replace(/\/\*[\s\S]*?\*\//g, ''));
function revisarEsquema(css, inicio, agregar) {
  const limpio = css.replace(/\/\*[\s\S]*?\*\//g, m => ' '.repeat(m.length));
  for (const m of limpio.matchAll(/color-scheme\s*:\s*light\s*(?=[;}!])/g)) agregar('modo-claro', inicio + m.index, m[0], 'Usa «color-scheme: only light»: con «light» a secas, Safari 27.3 y Chrome oscurecen la página por su cuenta.');
}
// Qué lección sigue de cada una: en Física y Matemáticas, la de la semana que sigue (de la misma materia y, si ya no hay, de
// la otra); en Química, la que sigue en su catálogo; en las demás, la que sigue en prepa.html. Las últimas no llevan a nada.
async function siguientes(raiz, existentes) {
  const lee = a => existentes.has(a) ? fs.readFile(path.join(raiz, a), 'utf8').catch(() => '') : '', sigue = new Map(), semanas = new Map();
  for (const a of existentes) {
    const materia = a.match(/^(fisica|matematicas)\/[^/]+\.html$/)?.[1]; if (!materia) continue;
    const s = await lee(a), semana = +(s.match(/<p class="eyebrow">[^<]*semana (\d+)/i)?.[1] || 0);
    if (!semana || !s.includes('data-diapositiva="portada"')) continue;
    if (!semanas.has(semana)) semanas.set(semana, { fisica: [], matematicas: [] });
    semanas.get(semana)[materia].push(a);
  }
  for (const [n, s] of semanas) for (const materia of ['fisica', 'matematicas']) for (const a of s[materia]) {
    const otra = semanas.get(n + 1), propias = otra?.[materia] || [];
    sigue.set(a, { destinos: propias.length ? propias : otra ? [...otra.fisica, ...otra.matematicas] : [], dice: `Semana ${n + 1}` });
  }
  const enFila = lista => lista.forEach((a, i) => sigue.set(a, { destinos: lista[i + 1] ? [lista[i + 1]] : [], dice: 'Siguiente' }));
  enFila([...(await lee('ecoems/quimica/catalogo-quimica.js')).matchAll(/href: '\.\/([\w-]+\.html)'/g)].map(m => `ecoems/quimica/${m[1]}`).filter(a => existentes.has(a)));
  const tarjetas = [...(await lee('prepa.html')).matchAll(/class="card-link" href="\/tercial\/(ecoems\/(biologia|geografia|historia)\/[\w-]+\.html)"/g)];
  for (const c of ['biologia', 'geografia', 'historia']) enFila(tarjetas.filter(m => m[2] === c && existentes.has(m[1])).map(m => m[1]));
  return sigue;
}
export async function revisar(raiz, configuracion, filtros = []) {
  const inicio = Date.now(); let archivos = [];
  const git = await fs.lstat(path.join(raiz, '.git')).then(() => true, () => false);
  if (git) archivos = execFileSync('git', ['ls-files', '-z'], { cwd: raiz, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\0').filter(Boolean);
  else {
    async function recorrer(dir, prefijo = '') {
      for (const e of await fs.readdir(dir, { withFileTypes: true })) {
        if (['.git','node_modules','_site'].includes(e.name)) continue;
        if (e.isDirectory()) await recorrer(path.join(dir, e.name), prefijo + e.name + '/');
        else if (e.isFile()) archivos.push(prefijo + e.name);
      }
    }
    await recorrer(raiz);
  }
  const existentes = new Set(archivos), problemas = [], lecciones = [], excluidas = [];
  const seleccionados = archivos.filter(a => /\.(html|js|css)$/.test(a)).sort(), sigue = await siguientes(raiz, existentes);
  for (const archivo of seleccionados) {
    const motivo = configuracion.omitir.some(p => coincide(archivo, p)) ? 'omitir' : filtros.length && !filtros.some(p => coincide(archivo, p)) ? 'fuera del filtro' : null;
    if (motivo) { if (archivo.endsWith('.html')) excluidas.push({ archivo, motivo }); continue; }
    const s = await fs.readFile(path.join(raiz, archivo), 'utf8');
    const agregar = (regla, posicion, fragmento, explicacion) => {
      // Para cifras partidas entre etiquetas, señala la línea de la cifra original.
      const cifra = regla === 'g-diez' ? /9(?:[.,]|\{[.,]\})8(?:1)?/ : regla === 'tres-punto-seis' ? /3(?:[.,]|\{[.,]\})6/ : null;
      if (cifra) { const encontrado = cifra.exec(s.slice(posicion)); if (encontrado) posicion += encontrado.index; }
      const frase = fragmento.replace(/\s+/g, ' ').trim();
      const permiso = configuracion.permitidos.find(p => coincide(archivo, p.pagina) && p.regla === regla && (!p.fragmento || frase.includes(p.fragmento)));
      problemas.push({ archivo, linea: s.slice(0, posicion).split('\n').length, regla, fragmento: frase, explicacion, permitido: !!permiso, ...(permiso ? { motivo: permiso.motivo } : {}) });
    };
    if (archivo.endsWith('.js')) { for (const u of cadenas(s)) revisarTexto(u, agregar); continue; }
    if (archivo.endsWith('.css')) {
      revisarEsquema(s, 0, agregar);
      if (/(?:^|\/)tokens\.css$/.test(archivo) && !soloClaro(s)) agregar('modo-claro', 0, 'tokens.css', 'Falta «color-scheme: only light»: de aquí lo toma todo el sitio.');
      continue;
    }
    const arbol = analizarHtml(s), todos = nodos(arbol), estilos = todos.filter(n => n.etiqueta === 'style');
    for (const n of estilos) revisarEsquema(n.codigo, s.indexOf('>', n.inicio) + 1, agregar);
    // Una página sin tokens.css lo declara ella misma (los calendarios). Las hojas de examenes-pdf sólo se imprimen.
    const conTokens = todos.some(n => n.etiqueta === 'link' && /(?:^|\/)tokens\.css/.test(n.atributos.href || ''));
    if (!archivo.startsWith('examenes-pdf/') && todos.some(n => n.etiqueta === 'html') && !conTokens && !estilos.some(n => soloClaro(n.codigo))) agregar('modo-claro', 0, archivo, 'No carga tokens.css: declara «color-scheme: only light» en su <style>.');
    // Bloques completos conservan fórmulas partidas entre elementos inline.
    function unidades(n) {
      if (n.etiqueta === 'style') return;
      if (n.etiqueta === 'script') {
        // Los scripts de la página también arman texto para el alumno: se revisan sus cadenas.
        const desde = s.indexOf('>', n.inicio) + 1;
        for (const u of cadenas(n.codigo || '')) revisarTexto({ texto: u.texto, inicio: desde + u.inicio }, agregar);
        return;
      }
      const bloques = new Set(['p','div','section','aside','li','td','th','h1','h2','h3','figure','article','header','footer','main','body','html','ul','ol','table','tr','svg','text']);
      let grupo = [], posicion = n.inicio;
      const vaciar = () => { if (grupo.length) revisarTexto({ texto: grupo.join(''), inicio: posicion }, agregar); grupo = []; };
      for (const h of n.hijos || []) {
        if (bloques.has(h.etiqueta) || ['script','style'].includes(h.etiqueta)) { vaciar(); unidades(h); }
        else { if (!grupo.length) posicion = h.inicio; grupo.push(texto(h)); }
      }
      vaciar();
    }
    unidades(arbol);
    const diapositivas = todos.filter(n => n.atributos && 'data-diapositiva' in n.atributos);
    if (!/^(fisica|matematicas|ecoems)\//.test(archivo) || !diapositivas.length) { excluidas.push({ archivo, motivo: !/^(fisica|matematicas|ecoems)\//.test(archivo) ? 'fuera de las carpetas de lecciones' : 'sin data-diapositiva' }); continue; }
    lecciones.push(archivo);
    const ruta = href => { try { const u = new URL(href, `https://giledvz.github.io/tercial/${archivo}`); return u.origin === 'https://giledvz.github.io' ? decodeURIComponent(u.pathname) : ''; } catch { return ''; } };
    if (sigue.has(archivo)) {
      const { destinos, dice } = sigue.get(archivo), van = todos.filter(n => n.etiqueta === 'a' && n.atributos.rel === 'next'), arriba = van.filter(n => clase(n, 'material-meta__sigue') || clase(n, 'kicker__sigue'));
      const mal = (n, detalle) => agregar('siguiente', n?.inicio || 0, n ? texto(n) : '(sin enlace)', detalle);
      if (destinos.length ? arriba.length !== 1 : van.length) mal(van[0], destinos.length ? `Falta arriba el enlace a la que sigue: ${destinos[0]}.` : 'Es la última: no debe llevar a otra.');
      if (destinos.length) for (const n of van) if (!destinos.some(d => ruta(n.atributos.href) === '/tercial/' + d) || !texto(n).trim().startsWith(dice)) mal(n, `Debe decir «${dice}» y llevar a ${destinos.join(' o ')}.`);
    }
    const reto = todos.find(n => n.etiqueta === 'aside' && clase(n, 'reto') && n.atributos['data-diapositiva'] === 'reto');
    const tarea = todos.find(n => n.etiqueta === 'aside' && clase(n, 'ahora-tu') && n.atributos['data-diapositiva'] === 'ahora');
    const fallo = (n, detalle) => agregar('cierre', n?.inicio || 0, n ? s.slice(n.inicio, s.indexOf('>', n.inicio) + 1) : '(cierre ausente)', detalle);
    if (!reto || !tarea || diapositivas.at(-2) !== reto || diapositivas.at(-1) !== tarea) fallo(reto || tarea, 'Las dos últimas diapositivas deben ser el aside reto y después el aside Tu tarea.');
    if (reto) {
      let datos;
      try { datos = JSON.parse(reto.atributos['data-reto'] || nodos(reto).find(n => n.etiqueta === 'script' && n.atributos.type === 'application/json')?.codigo || 'null'); } catch { /* Se reporta como cantidad inválida. */ }
      if (!(datos?.preguntas ? datos.preguntas.length === 4 : datos?.cuantas === 4)) fallo(reto, 'El reto debe contener exactamente cuatro preguntas.');
    }
    if (tarea) {
      const liga = nodos(tarea).find(n => clase(n, 'ahora-tu__liga'));
      const destino = texto(liga || {}).trim();
      const m = destino.match(/^giledvz\.github\.io\/tercial\/(output\/pdf\/tarea-([^/\s]+)\.pdf)$/);
      if (!m) fallo(liga || tarea, 'La liga visible debe indicar giledvz.github.io/tercial/output/pdf/tarea-<x>.pdf.');
      else {
        for (const a of [m[1], `examenes-pdf/tarea-${m[2]}.html`]) if (!existentes.has(a)) fallo(liga, `Falta ${a}${git ? ' en git' : ''}.`);
        const enlaces = todos.filter(n => n.etiqueta === 'a' && 'download' in n.atributos);
        if (!enlaces.some(n => ruta(n.atributos.href) === '/tercial/' + m[1])) fallo(tarea, 'El enlace a[download] debe apuntar al mismo PDF que la liga.');
      }
    }
  }
  return { archivos: seleccionados, lecciones, excluidas, qr: { implementada: false, motivo: 'No se dispone de un decodificador propio validado para todos los QR de esta copia; no se comprueba su contenido.' }, problemas, resumen: { errores: problemas.filter(p => !p.permitido).length, permitidos: problemas.filter(p => p.permitido).length, duracionMs: Date.now() - inicio } };
}
export async function ejecutar(o) {
  const r = await revisar(o.raiz, await leerConfiguracion(), o.filtros);
  if (o.detalle) {
    for (const archivo of r.lecciones) console.log(`Lección: ${archivo}`);
    for (const p of r.excluidas) console.log(`Fuera: ${p.archivo} · ${p.motivo}`);
    console.log(`QR: ${r.qr.motivo}`);
  }
  for (const p of r.problemas) console.log(`${p.permitido ? '✓' : '✗'} ${p.archivo}:${p.linea} · ${p.regla} · ${p.fragmento} · ${p.explicacion}${p.permitido ? ` (permitido: ${p.motivo})` : ''}`);
  console.log(`Reglas de Gil: ${r.resumen.errores} errores · ${r.resumen.permitidos} permitidos · ${r.lecciones.length} lecciones · ${r.resumen.duracionMs} ms`);
  if (o.json) await fs.writeFile(o.json, JSON.stringify(r, null, 2) + '\n');
  return r.resumen.errores ? 1 : 0;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { process.exitCode = await ejecutar(leerArgumentos(process.argv.slice(2))); }
  catch (e) { console.error(`No se pudo revisar el sitio: ${e.message}`); process.exitCode = 1; }
}
