import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { leerConfiguracion, listarPaginas, resolverRuta, leerArgumentos } from './revisar-sitio.mjs';

const carpeta = path.dirname(fileURLToPath(import.meta.url));
const raiz = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'revisar-sitio-')));
const soloFunciones = process.argv.includes('--sin-navegador');
try {
  const cabecera = '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Prueba</title>';
  const paginas = {
    'bien.html': '<p>Todo bien</p>',
    'desborde.html': '<section id="prueba"><div class="culpable" style="width:900px">Desborde real</div><div style="width:100px;overflow:hidden"><div class="recortado" style="width:2000px">Recortado</div></div></section>',
    'error-js.html': '<script>throw new Error("Excepción de prueba")</script>',
    'roto.html': '<img src="/tercial/no-existe.png" alt="Prueba">',
  };
  for (const [nombre, cuerpo] of Object.entries(paginas)) await fs.writeFile(path.join(raiz, nombre), cabecera + cuerpo);
  const configuracion = await leerConfiguracion();
  assert.deepEqual(await listarPaginas(raiz, configuracion), Object.keys(paginas).sort());
  assert.deepEqual(await listarPaginas(raiz, configuracion, ['bien.html']), ['bien.html']);
  await fs.mkdir(path.join(raiz, 'carpeta'));
  await fs.writeFile(path.join(raiz, 'carpeta/index.html'), cabecera);
  await fs.writeFile(path.join(raiz, 'index.html'), cabecera);
  assert.equal(await resolverRuta(raiz, '/tercial/'), path.join(raiz, 'index.html'));
  assert.equal(await resolverRuta(raiz, '/tercial/carpeta/'), path.join(raiz, 'carpeta/index.html'));
  assert.equal(await resolverRuta(raiz, '/tercial/bien.html?prueba=1'), path.join(raiz, 'bien.html'));
  for (const ruta of ['/tercial/../fuera', '/tercial/%2e%2e/fuera', '/tercial/%2f..%2ffuera', '/otro/bien.html', '/tercial/no-existe', '/tercial/%ZZ']) assert.equal(await resolverRuta(raiz, ruta), null);
  assert.deepEqual(await listarPaginas(raiz, configuracion, ['carpeta/']), ['carpeta/index.html']);
  assert.throws(() => leerArgumentos(['--paralelo', '0']));
  assert.throws(() => leerArgumentos(['--tamanos', 'otro']));
  // Las páginas auxiliares sólo verifican las funciones, no forman parte de la corrida.
  await fs.rm(path.join(raiz, 'carpeta'), { recursive: true });
  await fs.rm(path.join(raiz, 'index.html'));
  console.log('Correcto: configuración, páginas, filtros, argumentos y rutas seguras.');
  if (!soloFunciones) {
    const archivo = path.join(raiz, 'resultado.json');
    const proceso = spawnSync(process.execPath, [path.join(carpeta, 'revisar-sitio.mjs'), '--raiz', raiz, '--json', archivo], { encoding: 'utf8', timeout: 90000 });
    if (proceso.error) throw proceso.error;
    if (!await fs.stat(archivo).then(() => true, () => false)) throw new Error(`La revisión no terminó:\n${proceso.stdout}\n${proceso.stderr}`);
    assert.equal(proceso.status, 1);
    const resultado = JSON.parse(await fs.readFile(archivo, 'utf8'));
    const errores = resultado.problemas.filter(p => p.nivel === 'error');
    assert.deepEqual(errores.map(p => `${p.pagina}/${p.tamano}/${p.regla}`).sort(), [
      'desborde.html/celular/desborde',
      'error-js.html/celular/error-js', 'error-js.html/compu/error-js',
      'roto.html/celular/recurso-roto', 'roto.html/compu/recurso-roto',
    ].sort());
    assert.equal(resultado.problemas.filter(p => p.pagina === 'bien.html').length, 0);
    const desborde = errores.find(p => p.regla === 'desborde');
    assert.deepEqual(desborde.culpables.map(c => c.elemento), ['div.culpable']);
    assert.equal(desborde.culpables[0].seccion, 'prueba');
    for (const problema of errores.filter(p => p.regla === 'recurso-roto')) assert.ok(problema.url.endsWith('/tercial/no-existe.png'));
    console.log('Correcto: cinco errores esperados en Chromium; ningún problema en bien.html ni culpable recortado.');
  }
} finally {
  await fs.rm(raiz, { recursive: true, force: true });
}
