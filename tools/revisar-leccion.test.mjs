// Sin navegador: node tools/revisar-leccion.test.mjs --sin-navegador
// La corrida completa deja su sitio temporal para inspeccionar los fallos.
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { leerArgumentos, listarLecciones, permitir, resumirPeso, ejecutar, partes } from './revisar-leccion.mjs';
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const raiz = await fs.mkdtemp(path.join(os.tmpdir(), 'leccion-prueba-'));
assert.equal(leerArgumentos(['fisica/luz.html']).filtros[0], 'fisica/luz');
assert.equal(leerArgumentos(['fisica/']).paralelo, 2);
for (const a of [['x','--solo','otra'], ['../x'], ['x','--paralelo','0'], ['x','--pantalla','1.5'], ['x','--json']]) assert.throws(() => leerArgumentos(a));
const configuracion = { topes: { imagenKB: 200, leccionMB: 2.5 }, permitidos: [] };
assert.equal(permitir({leccion:'a',parte:'dedo',detalle:'quieta'},configuracion).permitido,false);
assert.equal(permitir({leccion:'a',parte:'dedo',detalle:'quieta'}, {permitidos:[{leccion:'a',parte:'dedo',fragmento:'quieta',motivo:'ejemplo'}]}).motivo,'ejemplo');
assert.deepEqual(resumirPeso([{url:'a',tipo:'Image',bytes:200*1024}],configuracion.topes).avisos,[]);
assert.equal(resumirPeso([{url:'a',tipo:'Image',bytes:3*1024**2}],configuracion.topes).avisos.length,2);
// la misma imagen en varios dibujos se baja una vez
assert.equal(resumirPeso([1,2,3].map(()=>({url:'a',tipo:'Image',bytes:100*1024})),configuracion.topes).bytes,100*1024);
await fs.writeFile(path.join(raiz,'sin-commit.html'),'<p>archivo nuevo</p>');
assert.deepEqual(await listarLecciones(raiz,['sin-commit']),['sin-commit']);
assert.deepEqual(await listarLecciones(raiz,['sin-commit'],['sin-commit.html']),[]);
console.log('✓ argumentos, permitidos, topes y listado sin Git');
// Usa los motores reales; las variantes sólo alteran el sitio temporal.
await fs.cp(path.join(repo,'assets'),path.join(raiz,'assets'),{recursive:true});
await fs.cp(path.join(repo,'matematicas'),path.join(raiz,'matematicas'),{recursive:true});
await fs.copyFile(path.join(repo,'tele.html'),path.join(raiz,'tele.html'));

// Un dibujo con un asa. Trae cuatro cosas que NO son errores: una raya por debajo de un letrero (su halo la tapa), otra que
// cruza el letrero pero está recortada antes de llegar a él, un cuerpo que lo taparía si su <svg> de adentro no lo recortara, y una imagen enorme de la que sólo se ve
// un cuadrito, lejos de los botones de la tele; lo mismo si la recorta un clip-path, como un mapa que se acerca.
const dibujo = (despues = '') => `import { arranca, crea, rotulo, clamp } from './assets/js/piezas.js';
const raya = (p, y, a = {}) => crea('line', { x1: 60, y1: y, x2: 440, y2: y, stroke: 'currentColor', 'stroke-width': 3, ...a }, p);
arranca({ prueba: { inicio: { x: 200, y: 170 }, caja: () => [0, 0, 500, 340], arma(capa) {
  raya(capa, 46);
  rotulo(capa, 250, 50, 'Una figura');
  crea('rect', { x: 0, y: 0, width: 150, height: 340 }, crea('clipPath', { id: 'corte' }, capa));
  raya(crea('g', { 'clip-path': 'url(#corte)' }, capa), 46);
  crea('rect', { x: 0, y: 0, width: 500, height: 60 }, crea('svg', { x: 0, y: 20, width: 150, height: 60, viewBox: '0 0 150 60' }, capa));
  crea('image', { href: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E', x: 0, y: 0, width: 3000, height: 3000 }, crea('svg', { x: 10, y: 300, width: 8, height: 8, viewBox: '0 0 8 8' }, capa));
  crea('rect', { x: 0, y: 0, width: 8, height: 8 }, crea('clipPath', { id: 'mapa' }, capa));
  crea('image', { href: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E', x: 0, y: 0, width: 3000, height: 3000 }, crea('g', { 'clip-path': 'url(#mapa)', transform: 'translate(30 300)' }, capa));
  ${despues}
  return { pinta() {}, asas: [{ nombre: 'punto', en: e => [e.x, e.y],
    mueve: (e, x, y) => ({ x: clamp(x, 90, 410), y: clamp(y, 100, 260) }),
    pasa: (e, d, k) => ({ x: clamp(e.x + (k === 'ArrowRight' ? 20 : k === 'ArrowLeft' ? -20 : 0), 90, 410), y: clamp(e.y + (k === 'ArrowDown' ? 20 : k === 'ArrowUp' ? -20 : 0), 100, 260) }) }] };
} } });`;
const pagina = (nombre, { antes = '', dentro = '', despues = '', seccion = '' }) => `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,">
<link rel="stylesheet" href="assets/css/tokens.css"><link rel="stylesheet" href="assets/css/leccion.css"><link rel="stylesheet" href="matematicas/matematicas.css">
<style>body{margin:0}svg{width:500px;max-width:95vw;height:340px}p{font-size:24px}.fg-asa{touch-action:none;user-select:none}</style>${antes}
<main><section data-diapositiva="una"><h2>Prueba</h2><p>Una frase breve.</p>${dentro}<svg data-pieza="prueba"></svg></section>${seccion}</main>
<script src="assets/js/leccion.js"></script><script type="module" src="${nombre}.js"></script>${despues}`;

const plantados = [
  { nombre: 'error', parte: 'carga', dice: /plantado carga/, despues: '<script>throw new Error("plantado carga")</script>' },
  // la imagen sólo sale en la tele, así que en el celular ni se pide: igual tiene que existir
  { nombre: 'imagen', parte: 'carga', dice: /no-existe\.webp/, dibujo: "crea('image', { href: './no-existe.webp', x: 0, y: 200, width: 50, height: 50 }, capa);", dentroDeTele: true },
  { nombre: 'tapada', parte: 'tele', dice: /tapa [1-9]/, dibujo: "crea('image', { href: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E', x: 0, y: 0, width: 3000, height: 3000 }, capa);" },
  { nombre: 'desborde', parte: 'tele', dice: /sobra/, antes: '<style>[data-diapositiva]::after{content:"";display:block;width:6000px;height:6000px}</style>' },
  { nombre: 'chica', parte: 'tele', dice: /letra de .* px «no se alcanza a leer»/, dentro: '<div style="font-size:3px !important"><b style="font-size:3px !important">no se alcanza a leer</b></div>' },
  { nombre: 'encimadas', parte: 'tele', dice: /«Una frase breve\.» encima de|encima de «Una frase breve\.»/, dentro: '<p>Otra frase en su lugar.</p>', antes: '<style>section p{position:absolute!important;top:300px!important;left:200px!important}</style>' },
  { nombre: 'solo-en-la-tele', parte: 'tele', dice: /falla al proyectar/, antes: '<script>addEventListener("tercial:diapositiva",()=>{throw new Error("falla al proyectar")},true)</script>' },
  { nombre: 'prosa', parte: 'texto', dice: /palabras de prosa/, dentro: '<p>' + 'palabra '.repeat(31) + '</p>' },
  { nombre: 'encimado', parte: 'movimiento', dice: /ENCIMADOS/, dibujo: "rotulo(capa, 250, 50, 'Encimado');" },
  { nombre: 'pegado', parte: 'movimiento', dice: /PEGADOS/, dibujo: "const mono = { style: 'font-family:monospace' }, q = rotulo(capa, 150, 300, 'Pegado', '', mono).getBBox(); rotulo(capa, q.x + q.width + .3, 300, 'seguido', '', { ...mono, 'text-anchor': 'start' });" },
  { nombre: 'raya', parte: 'movimiento', dice: /TRAZO/, dibujo: 'raya(capa, 46);' },
  { nombre: 'quieta', parte: 'dedo', dice: /no se mueve/, antes: '<style>.fg-asa{pointer-events:none!important}</style>' },
  // lo que pasaba en las 41 de Matemáticas: el navegador toma el gesto y el asa se queda atrás. Con el ratón no se nota
  { nombre: 'suelta', parte: 'dedo', dice: /se suelta/, antes: '<script>{const pon=EventTarget.prototype.addEventListener;EventTarget.prototype.addEventListener=function(t,...r){if(t!=="touchstart")return pon.call(this,t,...r)}}</script>' },
  { nombre: 'vacio', parte: 'letreros', dice: /letrero vacío/, despues: '<span data-dice="plantado"></span>' },
  { nombre: 'mudo', parte: 'espejo', dice: /./, antes: '<script>window.BroadcastChannel=undefined</script>' },
  { nombre: 'pesada', parte: 'peso', dice: /pesada\.svg/, despues: '<img src="pesada.svg" alt="Imagen pesada">' },
];
await fs.writeFile(path.join(raiz,'pesada.svg'),'<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><!--'+'x'.repeat(210*1024)+'--></svg>');
for (const p of [{ nombre: 'buena' }, ...plantados]) {
  await fs.writeFile(path.join(raiz,p.nombre+'.js'), dibujo(p.dentroDeTele ? `if (capa.closest('[data-solo-proyeccion]')) ${p.dibujo}` : p.dibujo));
  await fs.writeFile(path.join(raiz,p.nombre+'.html'), pagina(p.nombre, { ...p, seccion: p.dentroDeTele ? '<section data-diapositiva="una" data-solo-proyeccion><h2>Sólo en la tele</h2><svg data-pieza="prueba"></svg></section>' : '' }));
}
if (!process.argv.includes('--sin-navegador')) {
  const buena = await ejecutar(leerArgumentos(['buena']),{raiz,configuracion});
  assert.deepEqual(buena.problemas,[],JSON.stringify(buena.problemas,null,2));
  assert.deepEqual([...new Set(plantados.map(p=>p.parte))].sort(),[...partes].sort(),'cada parte tiene su error plantado');
  for (const { nombre, parte, dice } of plantados) {
    const { problemas } = await ejecutar(leerArgumentos([nombre,'--solo',parte,'--rapido']),{raiz,configuracion});
    assert.ok(problemas.some(p=>p.parte===parte&&dice.test(p.detalle)),`No detectó «${nombre}»: ${JSON.stringify(problemas)}`);
    assert.ok(problemas.every(p=>p.parte===parte),`Error atribuido a otra parte: ${nombre}`);
  }
  console.log(`✓ una lección buena, sin falsas alarmas, y ${plantados.length} errores plantados`);
}
console.log(`Sitio temporal conservado: ${raiz}`);
