import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { revisar, pon } from './revisar-versiones.mjs';
const raiz = await fs.mkdtemp(path.join(os.tmpdir(), 'revisar-versiones-')), git = (...a) => execFileSync('git', ['-c', 'user.name=Prueba', '-c', 'user.email=prueba@example.com', ...a], { cwd: raiz, stdio: ['ignore', 'pipe', 'ignore'] });
const escribe = async (a, s) => { await fs.mkdir(path.dirname(path.join(raiz, a)), { recursive: true }); await fs.writeFile(path.join(raiz, a), s); }, lee = a => fs.readFile(path.join(raiz, a), 'utf8');
const mal = () => revisar(raiz, 'HEAD').problemas.map(p => `${p.archivo}:${p.linea} ${p.ruta}`).sort();
try {
  git('init', '-q');
  await escribe('fisica/luz.html', '<link rel="stylesheet" href="/tercial/assets/css/base.css?v=1">\n<!-- usa "./luz.js?v=1" -->\n<script type="module" src="./luz.js?v=1"></script>\n<img src="./img/sol.webp?v=1">');
  await escribe('fisica/otra.html', '<script type="module" src="./otra.js?v=1"></script>');
  await escribe('fisica/luz.js', "import { a } from './comun.js?v=1'; // como './otra.js'\n/* y como './comun.js' */ export const u = 'https://ejemplo.org/comun.js';");
  await escribe('fisica/otra.js', "export const b = 'nada';");
  await escribe('fisica/comun.js', 'export const a = 1;'); await escribe('assets/css/base.css', 'p { margin: 0 }'); await escribe('fisica/img/sol.webp', 'uno');
  git('add', '.'); git('commit', '-qm', 'base');
  assert.deepEqual(mal(), []);
  // Cambia un módulo: falla quien lo importa; los comentarios y otros sitios no cuentan.
  await escribe('fisica/comun.js', 'export const a = 2;');
  assert.deepEqual(mal(), ['fisica/luz.js:1 fisica/comun.js']);
  // Con otra versión en el que lo importa, ahora cambió ese archivo: le toca a su página.
  await escribe('fisica/luz.js', (await lee('fisica/luz.js')).replace('comun.js?v=1', 'comun.js?v=2'));
  assert.deepEqual(mal(), ['fisica/luz.html:3 fisica/luz.js']);
  await escribe('fisica/img/sol.webp', 'dos'); await escribe('assets/css/base.css', 'p { margin: 1px }'); await escribe('fisica/nuevo.js', '1'); git('add', '-N', 'fisica/nuevo.js');
  assert.deepEqual(mal(), ['fisica/luz.html:1 assets/css/base.css', 'fisica/luz.html:3 fisica/luz.js', 'fisica/luz.html:4 fisica/img/sol.webp']);
  // --pon lo escribe todo, sin tocar el comentario, y no acepta la versión publicada.
  assert.throws(() => pon(raiz, 'HEAD', '1')); assert.throws(() => pon(raiz, 'HEAD', 'a b'));
  const cli = fileURLToPath(new URL('./revisar-versiones.mjs', import.meta.url)), corre = (...a) => spawnSync(process.execPath, [cli, '--raiz', raiz, '--base', 'HEAD', ...a], { encoding: 'utf8' });
  assert.equal(corre().status, 1); assert.equal(corre('--pon', '3').status, 0); assert.deepEqual(mal(), []);
  assert.equal(await lee('fisica/luz.html'), '<link rel="stylesheet" href="/tercial/assets/css/base.css?v=3">\n<!-- usa "./luz.js?v=1" -->\n<script type="module" src="./luz.js?v=3"></script>\n<img src="./img/sol.webp?v=3">');
  // Un archivo sin versión también se pide como lo publicado, y --pon sube de quien importa a su página.
  await escribe('fisica/otra.js', "import './comun.js';"); git('add', '.'); git('commit', '-qm', 'dos'); await escribe('fisica/comun.js', 'export const a = 3;');
  assert.deepEqual(pon(raiz, 'HEAD', '4').sort(), ['fisica/luz.html', 'fisica/luz.js', 'fisica/otra.html', 'fisica/otra.js']);
  assert.equal(await lee('fisica/otra.js'), "import './comun.js?v=4';"); assert.deepEqual(mal(), []);
  assert.equal(corre('--base', 'no-existe').status, 0);
  console.log('Correcto: versiones de páginas, módulos, estilos e imágenes; comentarios, archivos nuevos y --pon.');
} finally { await fs.rm(raiz, { recursive: true, force: true }); }
