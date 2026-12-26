import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { revisar, leerArgumentos } from './revisar-reglas.mjs';
const raiz = await fs.mkdtemp(path.join(os.tmpdir(), 'revisar-reglas-'));
const configuracion = { omitir: ['omitida/'], permitidos: [] };
async function escribir(a, s) { await fs.mkdir(path.dirname(path.join(raiz, a)), { recursive: true }); await fs.writeFile(path.join(raiz, a), s); }
try {
  const casos = [
    ['tres-punto-seis', '54 km/h ÷ 3.6 = 15 m/s', '3.6 m y una velocidad de 54 km/h'],
    ['tres-punto-seis', 'km/h: multiplica por 3,6', 'x = 3.6; 3.6 N'],
    ['tres-punto-seis', String.raw`$54\text{ km/h} \div 3{.}6$`, 'Tarea 3.6 · ECOEMS · Química'],
    ['tres-punto-seis', String.raw`$15\text{ m/s}\times 3{,}6$`, '54 km/h (1,000 m / 1 km)(1 h / 3,600 s) = 15 m/s'],
    ['tiro-vertical', String.raw`$t_{subida} = \dfrac{v_{0}}{g}$`, String.raw`$t = \frac{v_f}{g}$`],
    ['tiro-vertical', 't_s = v₀/g', 'v_f = gt'],
    ['tiro-vertical', String.raw`$h_{máx} = \tfrac{v_{0}^{2}}{2g}$`, 'h = ½gt²'],
    ['tiro-vertical', 'h = v₀²/(2g)', 'v_f² = 2gh'],
    ['tiro-vertical', 'a = −g', 'a = −g = −10 m/s²'],
    ['tiro-vertical', String.raw`a = {-}g`, String.raw`v_f = v_0 + at`],
    ['g-diez', 'g = 9.8 m/s²', 'g = 10 m/s²'],
    ['g-diez', 'gravedad: 9,81 m/s²', 'Una longitud de 9.81 m'],
    ['g-diez', String.raw`g = 9{.}81`, 'M:6e+24|R:6400000|g:9.8'],
    ['g-diez', 'con g=9.8 m/s2', 'Se disuelven 9.8 g de sal en un litro de agua'],
    ['tiro-vertical', String.raw`$d = \dfrac{v_0^{2}}{2g}$`, String.raw`$d = v_0 t + \tfrac{1}{2} a t^2$`],
    ['tres-punto-seis', 'Para pasar de km/h a m/s, dividiendo entre 3.6', 'Divide 7.2 entre 3.6'],
    ['tiro-vertical', 't<sub>vuelo</sub> = 2v<sub>y</sub>/g', 'v<sub>f</sub> = v<sub>0</sub> + at'],
    ['tiro-vertical', String.raw`$t = \dfrac{2v_{0}}{g}$`, String.raw`$t = \dfrac{v_f}{g}$`],
  ];
  for (let i = 0; i < casos.length; i++) {
    const [regla, mal, bien] = casos[i];
    await escribir(`caso-${i}.html`, `<p>${mal}</p>`);
    await escribir(`bien-${i}.html`, `<p>${bien}</p>`);
    const r = await revisar(raiz, configuracion, [`caso-${i}.html`, `bien-${i}.html`]);
    assert.equal(r.problemas.length, 1, JSON.stringify({ i, problemas: r.problemas }));
    assert.equal(r.problemas[0].regla, regla);
    assert.equal(r.problemas[0].archivo, `caso-${i}.html`);
  }
  await escribir('codigo.js', '// "km/h / 3.6"\nconst v = 54 / 3.6; const s = `km/h entre 3.6 ${v / 3.6}`; const t = "g = 9.8";');
  assert.equal((await revisar(raiz, configuracion, ['codigo.js'])).problemas.length, 2);
  await escribir('sin-texto.html', '<!-- g = 9.8 --><style>g = 9.8</style><script>var x = 9.8 * 2; /* g = 9.8 */</script><svg><path d="km/h / 3.6"/></svg>');
  assert.equal((await revisar(raiz, configuracion, ['sin-texto.html'])).problemas.length, 0);
  // Las cadenas de los <script> de una página sí son texto para el alumno (como en cinematica.html).
  await escribir('con-script.html', "<script>var pasos = [{d:'Convierte km/h → m/s dividiendo entre 3.6'}];</script>");
  const conScript = await revisar(raiz, configuracion, ['con-script.html']);
  assert.deepEqual(conScript.problemas.map(p => [p.regla, p.linea]), [['tres-punto-seis', 1]]);
  // Un permitido con «fragmento» deja pasar sólo esa frase.
  await escribir('dos.html', '<p>Calculada así, g = 9.8 m/s², que en clase redondeamos a 10.</p>\n<p>Con g = 9.8 m/s², ¿cuánto tarda?</p>');
  const dos = await revisar(raiz, { ...configuracion, permitidos: [{ pagina: 'dos.html', regla: 'g-diez', fragmento: 'redondeamos a 10', motivo: 'Prueba' }] }, ['dos.html']);
  assert.deepEqual([dos.resumen.errores, dos.resumen.permitidos], [1, 1]);
  assert.equal(dos.problemas.find(p => !p.permitido).linea, 2);
  // El modo claro: «only light» en tokens.css o en la propia página; ni «light» a secas ni en un comentario.
  const esquema = { 'claro/tokens.css': [':root { color-scheme: only light; } [data-theme="dark"] { color-scheme: dark; }', 0], 'claro/mal/tokens.css': [':root { color-scheme: light; }', 2],
    'claro/con-tokens.html': ['<html><link rel="stylesheet" href="/tercial/assets/css/tokens.css"><p>Hola</p></html>', 0], 'claro/propia.html': ['<html><style>:root { color-scheme: light only }</style></html>', 0],
    'claro/sin-nada.html': ['<html><style>/* como tokens.css; color-scheme: only light */ p { margin: 0 }</style></html>', 1], 'claro/a-secas.html': ['<html><style>:root{color-scheme:light}</style></html>', 2], 'examenes-pdf/hoja.html': ['<html><p>Para imprimir</p></html>', 0] };
  for (const [a, [s, cuantos]] of Object.entries(esquema)) {
    await escribir(a, s); const r = await revisar(raiz, configuracion, [a]);
    assert.deepEqual(r.problemas.map(p => p.regla), Array(cuantos).fill('modo-claro'), a); await fs.rm(path.join(raiz, a));
  }
  const reto = '<aside class="reto" data-diapositiva="reto" data-reto=\'{"cuantas":4}\'></aside>';
  const tarea = '<aside class="ahora-tu" data-diapositiva="ahora"><p class="ahora-tu__liga">giledvz.github.io/<wbr>tercial/output/pdf/tarea-prueba.pdf</p></aside>';
  const descarga = '<a download href="../output/pdf/tarea-prueba.pdf?v=1">PDF</a>';
  await escribir('output/pdf/tarea-prueba.pdf', 'PDF de prueba');
  await escribir('examenes-pdf/tarea-prueba.html', '<p>Tarea</p>');
  const cierre = reto + tarea + descarga;
  const variantes = [
    ['', cierre],
    ['sin-reto', tarea + descarga],
    ['tres', cierre.replace('"cuantas":4', '"cuantas":3')],
    ['orden', tarea + reto + descarga],
    ['extra', cierre + '<div data-diapositiva="una">Extra</div>'],
    ['liga', cierre.replace('giledvz.github.io/', 'otro.example/')],
    ['descarga', cierre.replace('href="../output/pdf/tarea-prueba', 'href="../output/pdf/tarea-otra')],
    ['falta', cierre.replaceAll('tarea-prueba', 'tarea-ausente')],
    ['quimica-bien', cierre.replace(reto, '<aside class="reto" data-diapositiva="reto" data-reto><script type="application/json">{"preguntas":[{},{},{},{}]}</script></aside>')],
    ['quimica-mal', cierre.replace(reto, '<aside class="reto" data-diapositiva="reto" data-reto><script type="application/json">{"preguntas":[{},{},{}]}</script></aside>')],
  ];
  for (const [nombre, s] of variantes) {
    const archivo = `fisica/${nombre || 'bien'}.html`;
    await escribir(archivo, s);
    const r = await revisar(raiz, configuracion, [archivo]);
    assert.equal(r.lecciones.length, 1);
    assert.equal(r.problemas.length > 0, !['', 'quimica-bien'].includes(nombre), nombre);
    assert.ok(r.problemas.every(p => p.regla === 'cierre'));
  }
  // La lección que sigue: la semana que sigue de la materia, la de la otra si ya no hay, el catálogo de Química y prepa.html.
  const leccion = (ojal, enlaces) => `<p class="eyebrow">${ojal}</p><div data-diapositiva="portada"></div>${enlaces}${cierre.replaceAll('../output', '/tercial/output')}`;
  const liga = (href, dice, c = 'material-meta__sigue') => `<a class="${c}" rel="next" href="${href}">${dice} →</a>`;
  const serie = {
    'fisica/uno.html': ['Semana 1 · Física', liga('./dos.html', 'Semana 2') + liga('./dos.html', 'Semana 2: dos', ''), 0],
    'fisica/dos.html': ['Semana 2 · Física', liga('../matematicas/tres.html', 'Semana 3'), 0],
    'matematicas/tres.html': ['Semana 3&nbsp;·&nbsp;Matemáticas', '', 0],
    'ecoems/quimica/a.html': ['Tema 1', liga('./b.html', 'Siguiente: b'), 0], 'ecoems/quimica/b.html': ['Tema 1', '', 0],
    'ecoems/biologia/c.html': ['Biología', liga('./d.html', 'Siguiente', 'kicker__sigue'), 0], 'ecoems/biologia/d.html': ['Biología', '', 0],
  };
  await escribir('ecoems/quimica/catalogo-quimica.js', "export const S = [{ href: './a.html' }, { href: './b.html' }];");
  await escribir('prepa.html', ['c', 'd'].map(x => `<a class="card-link" href="/tercial/ecoems/biologia/${x}.html">${x}</a>`).join(''));
  const revisaSerie = async cambios => {
    const todas = { ...serie, ...cambios }; for (const [a, [ojal, enlaces]] of Object.entries(todas)) await escribir(a, leccion(ojal, enlaces));
    for (const [a, [, , cuantos]] of Object.entries(todas)) assert.deepEqual((await revisar(raiz, configuracion, [a])).problemas.map(p => p.regla), Array(cuantos).fill('siguiente'), a);
  };
  await revisaSerie({});
  await revisaSerie({ 'fisica/uno.html': ['Semana 1 · Física', '', 1], 'matematicas/tres.html': ['Semana 3 · Matemáticas', liga('../fisica/uno.html', 'Semana 4'), 1], 'ecoems/quimica/a.html': ['Tema 1', liga('./c.html', 'Siguiente: c'), 1] });
  await revisaSerie({ 'fisica/uno.html': ['Semana 1 · Física', liga('./dos.html', 'Semana 3'), 1], 'fisica/dos.html': ['Semana 2 · Física', liga('../matematicas/tres.html', 'Semana 3') + liga('./uno.html', 'Semana 3: uno', ''), 1] });
  for (const a of [...Object.keys(serie), 'prepa.html', 'ecoems/quimica/catalogo-quimica.js']) await fs.rm(path.join(raiz, a));
  await escribir('omitida/mal.html', '<p>g = 9.8</p>');
  assert.equal((await revisar(raiz, configuracion, ['omitida/'])).problemas.length, 0);
  const permitido = await revisar(raiz, { ...configuracion, permitidos: [{ pagina: 'caso-0.html', regla: 'tres-punto-seis', motivo: 'Prueba' }] }, ['caso-0.html']);
  assert.equal(permitido.resumen.errores, 0);
  assert.equal(permitido.resumen.permitidos, 1);
  assert.throws(() => leerArgumentos(['--json']));
  assert.throws(() => leerArgumentos(['../fuera']));
  execFileSync('git', ['init', '-q'], { cwd: raiz });
  execFileSync('git', ['add', 'fisica/bien.html', 'output/pdf/tarea-prueba.pdf', 'examenes-pdf/tarea-prueba.html'], { cwd: raiz });
  assert.equal((await revisar(raiz, configuracion)).resumen.errores, 0);
  execFileSync('git', ['rm', '--cached', 'output/pdf/tarea-prueba.pdf'], { cwd: raiz });
  assert.equal((await revisar(raiz, configuracion)).resumen.errores, 1);
  const cli = fileURLToPath(new URL('./revisar-reglas.mjs', import.meta.url));
  const json = path.join(raiz, 'resultado.json');
  const proceso = spawnSync(process.execPath, [cli, '--raiz', raiz, '--json', json], { encoding: 'utf8' });
  assert.equal(proceso.status, 1, proceso.stderr);
  assert.equal(JSON.parse(await fs.readFile(json, 'utf8')).resumen.errores, 1);
  console.log('Correcto: reglas, variantes LaTeX, cadenas (también en <script>), modo claro, cierre, siguiente, filtros, omitir, permitidos (con fragmento), git y CLI. QR sin implementar.');
} finally { await fs.rm(raiz, { recursive: true, force: true }); }
