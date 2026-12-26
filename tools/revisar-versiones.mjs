// Revisión de versiones (estática): un archivo que cambió respecto a lo publicado tiene que pedirse con otro «?v=» en cada
// lugar que lo carga. Si no, el navegador de quien ya entró a la página puede usar el archivo viejo con la página nueva.
//
// Uso: npm run revisar:versiones                        (también va dentro de npm run revisar)
//      node tools/revisar-versiones.mjs --pon 20261226-objetos     escribe esa versión donde falte, y en quien cargue lo que tocó
//      opciones: --base commit o rama (origin/main) · --raiz carpeta
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
const EXT = 'js|css|webp|png|jpg|svg|json|pdf', FUERA = /^(?:(?:tools|design|migrar|pruebas|\.claude|\.github)\/|package)/;
// Una carga: una ruta entre comillas o dentro de url(…), con su versión si la trae.
const CARGA = new RegExp(`(["'\`(])([^"'\`()\\s]+?\\.(?:${EXT}))(?:\\?v=([\\w.-]+))?(?=["'\`)#])`, 'g');
// Lo que dicen los comentarios no carga nada: se tapa sin mover las posiciones.
const tapa = m => m.replace(/[^\n]/g, ' ');
const sinComentarios = s => s.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, tapa).replace(/(^|\s)\/\/[^\n]*/g, tapa);
const cargas = (s, archivo) => [...sinComentarios(s).matchAll(CARGA)].filter(m => !/^(?:https?:|data:)/.test(m[2])).map(m => ({
  ruta: m[2].startsWith('/tercial/') ? m[2].slice(9) : path.posix.normalize(path.posix.join(path.posix.dirname(archivo), m[2])).replace(/^\//, ''),
  version: m[3], inicio: m.index + 1, fin: m.index + m[0].length, nombre: m[2] }));
export function revisar(raiz, base = 'origin/main') {
  const git = (...a) => execFileSync('git', a, { cwd: raiz, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
  const lista = s => s.split('\0').filter(Boolean), publicado = a => { try { return git('show', `${base}:${a}`); } catch { return ''; } };
  const cambiados = new Set(lista(git('diff', '-z', '--name-only', '--no-renames', '--diff-filter=M', base)).filter(a => new RegExp(`\\.(?:${EXT})$`).test(a) && !FUERA.test(a)));
  const problemas = [], cargados = new Set();
  if (cambiados.size) for (const archivo of lista(git('ls-files', '-z'))) {
    if (!/\.(?:html|js|css)$/.test(archivo) || FUERA.test(archivo)) continue;
    const s = readFileSync(path.join(raiz, archivo), 'utf8'), hoy = cargas(s, archivo).filter(c => cambiados.has(c.ruta));
    if (!hoy.length) continue;
    const antes = new Set(cargas(publicado(archivo), archivo).map(c => `${c.ruta} ${c.version}`));
    for (const c of hoy) { cargados.add(c.ruta); if (antes.has(`${c.ruta} ${c.version}`)) problemas.push({ archivo, linea: s.slice(0, c.inicio).split('\n').length, ...c }); }
  }
  return { cambiados: cambiados.size, problemas, sinCarga: [...cambiados].filter(a => !cargados.has(a)) };
}
export function pon(raiz, base, version) {
  if (!/^[\w.-]+$/.test(version || '')) throw new Error('La versión lleva sólo letras, números, puntos y guiones');
  const tocados = new Set();
  for (let r; (r = revisar(raiz, base)).problemas.length;) {
    if (r.problemas.some(p => p.version === version)) throw new Error(`«${version}» ya es la versión publicada: escoge otra`);
    for (const a of new Set(r.problemas.map(p => p.archivo))) {
      let s = readFileSync(path.join(raiz, a), 'utf8');
      for (const p of r.problemas.filter(p => p.archivo === a).sort((x, y) => y.inicio - x.inicio)) s = s.slice(0, p.inicio) + `${p.nombre}?v=${version}` + s.slice(p.fin);
      writeFileSync(path.join(raiz, a), s); tocados.add(a);
    }
  }
  return [...tocados];
}
function ejecutar(args) {
  const de = (n, otro) => { const i = args.indexOf(n); if (i < 0) return otro; if (!args[i + 1] || args[i + 1].startsWith('--')) throw new Error(`Falta valor para ${n}`); return args[i + 1]; };
  const raiz = path.resolve(de('--raiz', path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'))), base = de('--base', 'origin/main');
  try { execFileSync('git', ['rev-parse', '--verify', '-q', `${base}^{commit}`], { cwd: raiz, stdio: 'ignore' }); } catch { console.log(`Versiones: sin comprobar, no encuentro ${base} para comparar.`); return 0; }
  if (args.includes('--pon')) { const t = pon(raiz, base, de('--pon')); console.log(`Versión puesta en ${t.length} archivos.`); for (const a of t) console.log('  ' + a); }
  const r = revisar(raiz, base);
  for (const p of r.problemas) console.log(`✗ ${p.archivo}:${p.linea} · versión · ${p.nombre}${p.version ? `?v=${p.version}` : ' (sin ?v=)'} · Cambió y se pide como lo publicado: ponle otra versión (--pon la escribe).`);
  if (r.sinCarga.length) console.log(`  Nadie los carga por su nombre completo, míralos a mano: ${r.sinCarga.join(', ')}`);
  console.log(`Versiones: ${r.problemas.length} errores · ${r.cambiados} archivos cambiaron respecto a ${base}`);
  return r.problemas.length ? 1 : 0;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { process.exitCode = ejecutar(process.argv.slice(2)); } catch (e) { console.error(`No se pudieron revisar las versiones: ${e.message}`); process.exitCode = 1; }
}
