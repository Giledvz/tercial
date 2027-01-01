// Revisión de una lección, abierta de verdad: proyectada, en celular y al leer, con un dedo y con el espejo.
// Complementa a revisar-sitio.mjs, que abre todas las páginas pero no mueve sus dibujos.
//
//   npm run leccion -- fisica/luz                    todo, con los archivos de esta carpeta (aunque no tengan commit)
//   npm run leccion -- fisica/ --solo carga,dedo     sólo esas partes, en todas las de una carpeta
//   npm run leccion -- fisica/luz --hojas ~/hojas    además, hojas de contacto para mirarlas
//   npm run leccion -- fisica/luz --base https://giledvz.github.io/tercial     sobre lo publicado
//   [--pantalla N] [--rapido: lo que se mueve, sólo en la tele] [--paralelo N] [--detalle] [--json archivo]
//
//   carga       errores de JavaScript, archivos e imágenes que no llegan, dibujos que no arrancan
//   tele        pantallas que no caben, algo bajo los controles, letra chica (1920 × 1080 y 1280 × 720)
//   texto       más de 30 palabras de prosa en una pantalla (aviso)
//   movimiento  cada dibujo por todos sus estados: letreros encimados, pegados, cortados o tapados, trazos sobre letras, NaN
//   dedo        cada asa con un dedo y con el ratón: que siga, que la página no se corra, que no se seleccione texto
//   letreros    que mover un dibujo no cambie el letrero de otra pantalla
//   espejo      que el iPad y tele.html se vean igual
//   peso        lo que baja un celular la primera vez (aviso)
//
// Lo que es así a propósito va en revisar-leccion.config.json, en «permitidos», con su motivo. Las mediciones son las que
// se usaron para rehacer Matemáticas y Física (diciembre de 2026): sus umbrales están afinados contra falsos positivos.
// Hecha por Codex y revisada por Claude (2026-12-24).
import path from 'node:path';
import os from 'node:os';
import { promises as fs } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { crearServidor, leerConfiguracion as leerConfiguracionSitio } from './revisar-sitio.mjs';
export const medirMovimiento = async (k, modo) => {
    const d = modo === 'tele' ? document.querySelector('.es-proyectada') : null;
    const L = modo === 'tele' ? [...d.querySelectorAll('svg[data-pieza],svg[data-movil]')].filter(s => s.getBoundingClientRect().width > 0) : [document.querySelectorAll('svg[data-pieza],svg[data-movil]')[k - 1]], S = [];
    const ve = (e, tope) => { let o = 1; for (let x = e; x && x !== tope; x = x.parentElement) { const c = getComputedStyle(x); if (c.visibility === 'hidden' || c.display === 'none') return 0; o *= +c.opacity; } return o; };
    const html = [];
    if (d) { const w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT), rg = document.createRange(); while (w.nextNode()) { const t = w.currentNode, e = t.parentElement; if (!t.textContent.trim() || e.closest('svg,script,style,annotation,.visually-hidden,.katex-mathml')) continue; if (ve(e, d.parentElement) < .05) continue; rg.selectNodeContents(t); for (const q of rg.getClientRects()) if (q.width > 1) html.push({ t: 'PÁGINA ' + t.textContent.trim().slice(0, 30), l: q.left + 1, r: q.right - 1, a: q.top + q.height * .2, b: q.bottom - q.height * .2 }); } const c = document.querySelector('.proyeccion-controles').getBoundingClientRect(); html.push({ t: 'CONTROLES', l: c.left, r: c.right, a: c.top, b: c.bottom }); }
    for (const svg of L) {
      // los de Matemáticas no tienen reloj propio: sólo se mueven con la mano
      const P = svg.__pieza || svg.__figura && { ...svg.__figura, avanza: () => false, empieza() {} }, nombre = svg.dataset.pieza || svg.dataset.movil;
      if (!P) { S.push({ k, pieza: nombre, n: 0, malos: { 'NO ARRANCÓ': { n: 1 } } }); continue; }
      const malos = {}, vistos = new Set(), q0 = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, U = q0.width / vb.width;
      const mal = (c, e, x = 1) => { const m = malos[c] = malos[c] || { n: 0, max: 0, e: '' }; if (m.en !== e) { m.en = e; m.n++; } if (!m.e || x > m.max) { m.max = +x.toFixed(1); m.e = e; } };
      const T0 = () => [...svg.querySelectorAll('text')], G0 = () => [...svg.querySelectorAll('path,line,polyline,polygon,circle,ellipse,rect')].filter(n => !n.closest('defs,clipPath,mask,marker,symbol,pattern') && !n.closest('.fg-asa'));
      const lum = c => { const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }, rgba = s => { const m = (s || '').match(/[\d.]+/g); return m && /^rgb/.test(s) ? [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]] : null; }, mezclada = s => { const m = /^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.e-]+))?\)/.exec(s || ''); return m && [m[1] * 255, m[2] * 255, m[3] * 255, m[4] === undefined ? 1 : +m[4]]; }, con = (a, b) => { const x = lum(a) + .05, y = lum(b) + .05; return Math.max(x, y) / Math.min(x, y); };
      const F = rgba(getComputedStyle(document.body).backgroundColor) || [246, 239, 227, 1], cuenta = {}, veces = {};
      // lo que recorta a un trazo: sus clip-path, sus máscaras y los <svg> de adentro. Un punto recortado no se ve.
      const recortan = new WeakMap(), recortes = g => { if (recortan.has(g)) return recortan.get(g); const R = []; for (let x = g; x && x !== svg; x = x.parentElement) { const q = /url\("?#([^")]+)"?\)/.exec(getComputedStyle(x).clipPath || ''), c = q && document.getElementById(q[1]); if (c) R.push({ de: x, formas: [...c.children] }); const k = /url\("?#([^")]+)"?\)/.exec(x.getAttribute('mask') || ''), mk = k && document.getElementById(k[1]); if (mk && mk.getAttribute('maskUnits') === 'userSpaceOnUse') R.push({ de: x, region: ['x', 'y', 'width', 'height'].map(a => +mk.getAttribute(a)) }); if (x !== g && x.tagName === 'svg') R.push({ de: x }); } recortan.set(g, R); return R; };
      const seVe = (g, x, y) => recortes(g).every(({ de, formas, region }) => { if (region) { const p = new DOMPoint(x, y).matrixTransform(de.getScreenCTM().inverse()), [a, b, w, h] = region; return p.x >= a && p.x <= a + w && p.y >= b && p.y <= b + h; } if (!formas) { const p = new DOMPoint(x, y).matrixTransform(de.parentNode.getScreenCTM().inverse()), [a, b, w, h] = ['x', 'y', 'width', 'height'].map(k => de[k].baseVal.value); return p.x >= a && p.x <= a + w && p.y >= b && p.y <= b + h; } const p = new DOMPoint(x, y).matrixTransform(de.getScreenCTM().inverse()); return formas.some(f => { const m = f.transform.baseVal.consolidate(); return f.isPointInFill(m ? p.matrixTransform(m.matrix.inverse()) : p); }); });
      // de una imagen sólo cuenta lo que se ve: su recorte es transparente alrededor
      const opaca = {};
      for (const href of new Set([...svg.querySelectorAll('image')].map(i => i.getAttribute('href') || i.dataset.href).filter(Boolean))) {
        const i = new Image(); i.src = href; try { await i.decode(); } catch (_) { continue; }
        const w = 240, h = Math.max(1, Math.round(240 * i.naturalHeight / i.naturalWidth)), c = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true });
        c.drawImage(i, 0, 0, w, h); opaca[href] = { w, h, d: c.getImageData(0, 0, w, h).data };
      }
      const punto = (g, x, y) => { const o = opaca[g.getAttribute('href')], b = g.getBBox(), p = new DOMPoint(x, y).matrixTransform(g.getScreenCTM().inverse()); if (!o) return null; const u = (p.x - b.x) / b.width, v = (p.y - b.y) / b.height; if (u < 0 || v < 0 || u >= 1 || v >= 1) return null; const i = (Math.floor(v * o.h) * o.w + Math.floor(u * o.w)) * 4; return o.d[i + 3] > 60 ? [o.d[i], o.d[i + 1], o.d[i + 2]] : null; }, pinta = (g, x, y) => !!punto(g, x, y);
      // una raya que pasa por detrás de un cuerpo tampoco se ve ahí
      // (los cuerpos que pueden tapar algo se buscan una sola vez por estado, y sólo se mide el que tiene al punto dentro de su caja)
      let tapan = null;
      const cuerpos = () => tapan ||= C0().filter(b => !b.closest('.fg-asa')).map(b => { const { left, right, top, bottom } = b.getBoundingClientRect(), t = { b, left, right, top, bottom, im: b.tagName === 'image' }; if (t.im) return t; const c = getComputedStyle(b), q = rgba(c.fill) || mezclada(c.fill); if (!(q || /^url/.test(c.fill)) || ve(b, svg.parentElement) * +c.fillOpacity * (q ? q[3] : 1) < .9) return null; t.M = b.getScreenCTM().inverse(); return t; }).filter(Boolean);
      const detras = (g, x, y) => cuerpos().some(({ b, left, right, top, bottom, im, M }) => x >= left - 1 && x <= right + 1 && y >= top - 1 && y <= bottom + 1 && debajo(g, b) && (im ? pinta(b, x, y) : b.isPointInFill(new DOMPoint(x, y).matrixTransform(M))) && seVe(b, x, y));
      // los puntos por donde pasa un trazo: se vuelven a sacar sólo si cambió su forma
      const FORMA = ['d', 'points', 'x', 'y', 'width', 'height', 'rx', 'ry', 'cx', 'cy', 'r', 'x1', 'y1', 'x2', 'y2'], recorridos = new WeakMap();
      const recorrido = (g, len, N) => { const k = [len, N, ...FORMA.map(a => g.getAttribute(a))].join('|'), ya = recorridos.get(g); if (ya && ya.k === k) return ya.L; const L = Array.from({ length: N + 1 }, (_, i) => g.getPointAtLength(len * i / N)); recorridos.set(g, { k, L }); return L; };
      const conHalo = n => { const c = getComputedStyle(n); return /^stroke/.test(c.paintOrder) && c.stroke !== 'none' && parseFloat(c.strokeWidth) >= 3; };
      const debajo = (g, n) => !!(g.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING);
      const C0 = () => [...svg.querySelectorAll('path,polygon,circle,ellipse,rect,image')].filter(n => !n.closest('defs,clipPath,mask,marker,symbol,pattern') && !n.matches('.fg-asa__zona,.fg-asa__halo'));
      // el color de una barra degradada en un punto, según sus topes
      const grado = (g, x, y) => { const q = /^url\("?#([^")]+)/.exec(getComputedStyle(g).fill), G = q && document.getElementById(q[1]); if (!G || G.tagName !== 'linearGradient' || G.hasAttribute('gradientTransform')) return null; const uso = G.getAttribute('gradientUnits') === 'userSpaceOnUse'; if (uso && ['x1', 'y1', 'x2', 'y2'].some(k => !/^-?[\d.]+$/.test(G.getAttribute(k) || ''))) return null; const b = uso ? { x: 0, y: 0, width: 1, height: 1 } : g.getBBox(), p = new DOMPoint(x, y).matrixTransform(g.getScreenCTM().inverse()), [x1, y1, x2, y2] = [['x1', 0], ['y1', 0], ['x2', 1], ['y2', 0]].map(([k, v]) => { const s = G.getAttribute(k); return s === null ? v : parseFloat(s) / (/%/.test(s) ? 100 : 1); }), dx = x2 - x1, dy = y2 - y1, u = (((p.x - b.x) / b.width - x1) * dx + ((p.y - b.y) / b.height - y1) * dy) / (dx * dx + dy * dy), S = [...G.querySelectorAll('stop')].map(s => { const c = getComputedStyle(s).stopColor; return [s.offset.baseVal, rgba(c) || mezclada(c)]; }); if (!S.length || S.some(s => !s[1] || s[1][3] < 1)) return null; const j = S.findIndex(s => s[0] >= u); if (j < 1) return S[j < 0 ? S.length - 1 : 0][1]; const [a, A] = S[j - 1], [c, C] = S[j], k = (u - a) / (c - a || 1); return A.map((v, i) => v + (C[i] - v) * k); };
      const revisaCuerpos = () => {
        const E = JSON.stringify(P.estado());  const lim = s => '«' + s.replace(/[\d.,]+/g, '#') + '»';
        const T = []; for (const t of T0()) { const s = t.textContent.trim(); if (!s) continue; if (ve(t, svg.parentElement) < .3) continue; const q = t.getBoundingClientRect(); if (q.width < 1) continue; T.push({ t: lim(s), l: q.left + 1.5, r: q.right - 1.5, a: q.top + q.height * .25, b: q.bottom - q.height * .25, n: t }); }
        for (const h of html) T.push({ ...h, n: null }); for (const t of new Set(T.map(t => t.t))) veces[t] = (veces[t] || 0) + 1; const ya = new Set();
        for (const g of C0()) { const cs = getComputedStyle(g), o = ve(g, svg.parentElement), im = g.tagName === 'image'; let al = o, col = null; if (!im) { col = rgba(cs.fill); if (!col && !/^url/.test(cs.fill)) continue; al = o * +cs.fillOpacity * (col ? col[3] : 1); } if (al < .35) continue; const br = g.getBoundingClientRect(); if (br.width < 2) continue;
          const comp = col ? [0, 1, 2].map(i => col[i] * al + F[i] * (1 - al)) : null; const M = im ? null : g.getScreenCTM().inverse();
          for (const t of T) { if (t.l >= br.right || t.r <= br.left || t.a >= br.bottom || t.b <= br.top) continue; let n = 0; const N = 24; for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { const x = t.l + (t.r - t.l) * (i + .5) / 8, y = t.a + (t.b - t.a) * (j + .5) / 3; if ((im ? pinta(g, x, y) : g.isPointInFill(new DOMPoint(x, y).matrixTransform(M))) && seVe(g, x, y) && !detras(g, x, y)) n++; } if (n < 3) continue;
            const frente = !t.n || !!(t.n.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING); const c = t.n ? rgba(getComputedStyle(t.n).fill) : null; if (!frente && conHalo(t.n)) continue; if (!frente && comp && con(comp, F) < 1.6) continue; if (!frente && comp && c && con(c, comp) >= 4) { continue; }
            // un número escrito sobre una imagen (la carátula de una báscula) se lee si contrasta con lo que tiene debajo
            if (!frente && im && c) { const P = []; for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { const q = punto(g, t.l + (t.r - t.l) * (i + .5) / 8, t.a + (t.b - t.a) * (j + .5) / 3); if (q) P.push(q); } if (P.length && con(c, [0, 1, 2].map(k => P.reduce((s, q) => s + q[k], 0) / P.length)) >= 3) continue; }
            // sobre una barra degradada, cada pedacito del letrero tiene que contrastar con el color que le toca
            if (!frente && !im && !comp && c) { const P = []; for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) P.push(grado(g, t.l + (t.r - t.l) * (i + .5) / 8, t.a + (t.b - t.a) * (j + .5) / 3)); if (P.every(q => q && con(c, q) >= 4)) continue; }
            const kk = (frente ? 'TAPADO ' : 'SOBRE CUERPO ') + t.t + ' por ' + (im ? 'imagen ' + (g.getAttribute('href') || '').split('/').pop() : '.' + (g.getAttribute('class') || g.tagName).split(' ').pop()); if (ya.has(kk)) continue; ya.add(kk); const m = cuenta[kk] = cuenta[kk] || { n: 0, max: 0, e: '', t: t.t }; m.n++; if (n / N > m.max) { m.max = +(n / N).toFixed(2); m.e = E; } } }
      };
      const revisa = () => {
        const E = JSON.stringify(P.estado()); if (vistos.has(E)) return; vistos.add(E); tapan = null; revisaCuerpos();
        const T = []; for (const t of T0()) { const s = t.textContent.trim(); if (!s) continue; if (/NaN|undefined|Infinity|null/.test(s)) mal('TEXTO ROTO «' + s + '»', E); const o = ve(t, svg.parentElement); if (o < .3) continue; const q = t.getBoundingClientRect(); if (q.width < 1) continue; T.push({ t: s, l: q.left + 1.5, r: q.right - 1.5, a: q.top + q.height * .25, b: q.bottom - q.height * .25, n: t }); }
        const lim = s => '«' + s.replace(/[\d.,]+/g, '#') + '»';
        const clip = getComputedStyle(svg).overflow !== 'visible';
        for (const t of T) { if (clip) { const f = Math.max(q0.left - t.l, t.r - q0.right, q0.top - t.a, t.b - q0.bottom); if (f > 0) mal('CORTADO ' + lim(t.t), E, f); } else { const f = Math.max(-t.l, t.r - innerWidth, ...(modo === 'tele' ? [t.b - innerHeight, -t.a] : [])); if (f > -4) mal('AL BORDE ' + lim(t.t), E, f); } }
        for (let i = 0; i < T.length; i++) { for (let j = i + 1; j < T.length; j++) { const A = T[i], B = T[j], x = Math.min(A.r, B.r) - Math.max(A.l, B.l), y = Math.min(A.b, B.b) - Math.max(A.a, B.a); if (x > 0 && y > 0 && [A, B].every(q => seVe(q.n, (Math.max(A.l, B.l) + Math.min(A.r, B.r)) / 2, (Math.max(A.a, B.a) + Math.min(A.b, B.b)) / 2))) mal('ENCIMADOS ' + lim(A.t) + ' ' + lim(B.t), E, Math.min(x, y)); else if (x > -5 && x <= 0 && y > .5 * Math.min(A.b - A.a, B.b - B.a) && /\p{L}{3}/u.test(A.t) && /\p{L}{3}/u.test(B.t)) mal('PEGADOS ' + lim(A.t) + ' ' + lim(B.t), E, 5 + x); } for (const B of html) { const A = T[i], x = Math.min(A.r, B.r) - Math.max(A.l, B.l), y = Math.min(A.b, B.b) - Math.max(A.a, B.a); if (x > 0 && y > 0 && seVe(A.n, (Math.max(A.l, B.l) + Math.min(A.r, B.r)) / 2, (Math.max(A.a, B.a) + Math.min(A.b, B.b)) / 2)) mal('SOBRE LA PÁGINA ' + lim(A.t) + ' ' + B.t, E, Math.min(x, y)); } }
        const M = [...T, ...html];
        for (const g of G0()) { const cs = getComputedStyle(g), tr = cs.stroke !== 'none' && parseFloat(cs.strokeWidth) > 0, re = cs.fill !== 'none'; if (!tr && !re) continue; if (ve(g, svg.parentElement) < .25) continue; const br = g.getBoundingClientRect(); const c = M.filter(t => !(t.n && conHalo(t.n) && debajo(g, t.n)) && (tr || t.t.startsWith('PÁGINA') || t.t === 'CONTROLES') && t.l < br.right && t.r > br.left && t.a < br.bottom && t.b > br.top); if (!c.length) continue;
          for (const a of ['d', 'x', 'y', 'cx', 'cy', 'r', 'points', 'transform']) if (/NaN|undefined|Infinity/.test(g.getAttribute(a) || '')) mal('NaN en ' + (g.getAttribute('class') || g.tagName), E);
          let len; try { len = g.getTotalLength(); } catch (x) { continue; } if (!len) continue; const m = g.getScreenCTM(), N = Math.min(300, Math.max(8, Math.round(len * m.a / 6))), H = new Map();
          for (const u of recorrido(g, len, N)) { const z = u.matrixTransform(m); for (const t of c) if (z.x > t.l && z.x < t.r && z.y > t.a && z.y < t.b && seVe(g, z.x, z.y) && !detras(g, z.x, z.y)) H.set(t, (H.get(t) || 0) + 1); }
          for (const [t, n] of H) { if (t.n && t.n.closest('g') === g.closest('g') && g.tagName !== 'line' && /circle|rect/.test(g.tagName)) continue; const z = n * len * m.a / N; if (z > 5) mal('TRAZO .' + (g.getAttribute('class') || g.tagName).split(' ').pop() + ' sobre ' + (t.t.startsWith('PÁG') || t.t === 'CONTROLES' ? t.t : lim(t.t)), E, z); } }
      };
      for (const g of G0()) for (const a of ['d', 'x', 'y', 'cx', 'cy', 'r', 'points', 'transform']) if (/NaN|undefined|Infinity/.test(g.getAttribute(a) || '')) mal('NaN en ' + (g.getAttribute('class') || g.tagName), '');
      revisa(); const ini = P.estado(), asas = [...svg.querySelectorAll('.fg-asa')].filter(a => a.style.display !== 'none'), tec = (a, k) => a.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
      // todos los estados de cada asa y de cada par
      const barre = (a, tope) => { const E0 = P.estado(), v = []; for (const t of ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown']) { P.va(E0); for (let i = 0; i < tope; i++) { const x = JSON.stringify(P.estado()); tec(a, t); if (JSON.stringify(P.estado()) === x) break; revisa(); v.push(P.estado()); } } P.va(E0); return v; };
      for (const a of asas) { P.va(ini); const v = barre(a, 160); if (asas.length > 1) for (const o of asas) if (o !== a) for (let i = 0; i < 7 && v.length; i++) { P.va(v[Math.round(i * (v.length - 1) / 6)]); barre(o, 60); } }
      // su recorrido y su propio movimiento
      P.empieza(); for (let i = 0; i < 400; i++) { if (P.avanza(1 / 12) === false && i > 5) break; if (i % 2 === 0) revisa(); }
      P.empieza(); for (const [c, m] of Object.entries(cuenta)) if (!/\.fg-asa__punto$/.test(c) || m.n > veces[m.t] / 2) malos[c] = m; for (const m of Object.values(malos)) delete m.en; S.push({ k, pieza: nombre, o: svg.dataset.o || '', n: vistos.size, asas: asas.length, malos });
    }
    return S;
  };
export const medirTele = () => {
      const d = document.querySelector('.es-proyectada');
      const cb = document.querySelector('.proyeccion-controles').getBoundingClientRect();
      let fuera = 0, tapa = 0;
      // hasta dónde se ve lo que hay en un <svg>: el que va dentro de otro dibujo recorta a su medida, y Chrome da por su caja la de lo que trae adentro
      const hasta = s => { if (!s) return { left: -Infinity, top: -Infinity, bottom: Infinity, right: Infinity }; const F = hasta(s.ownerSVGElement); if (getComputedStyle(s).overflow === 'visible') return F; if (!s.ownerSVGElement) return s.getBoundingClientRect(); const M = s.parentNode.getScreenCTM(), [x, y, w, h] = ['x', 'y', 'width', 'height'].map(k => s[k].baseVal.value), P = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => new DOMPoint(a, b).matrixTransform(M)), X = P.map(p => p.x), Y = P.map(p => p.y); return { left: Math.max(F.left, Math.min(...X)), right: Math.min(F.right, Math.max(...X)), top: Math.max(F.top, Math.min(...Y)), bottom: Math.min(F.bottom, Math.max(...Y)) }; };
      // y lo que recorta un clip-path, como un mapa que se acerca
      const recorta = (el, s) => {
        let R = hasta(s);
        for (let x = s && el; x && x !== d; x = x.parentElement) {
          const id = /#([^)"']+)/.exec(x.getAttribute('clip-path') || ''), c = id && document.getElementById(id[1]); if (!c || !x.getScreenCTM) continue;
          const M = x.getScreenCTM(), P = [...c.children].map(f => f.getBBox()).flatMap(q => [[q.x, q.y], [q.x + q.width, q.y], [q.x, q.y + q.height], [q.x + q.width, q.y + q.height]]).map(([a, b]) => new DOMPoint(a, b).matrixTransform(M)), X = P.map(p => p.x), Y = P.map(p => p.y);
          if (P.length) R = { left: Math.max(R.left, Math.min(...X)), right: Math.min(R.right, Math.max(...X)), top: Math.max(R.top, Math.min(...Y)), bottom: Math.min(R.bottom, Math.max(...Y)) };
        }
        return R;
      };
      d.querySelectorAll('*').forEach(el => {
        const b = el.getBoundingClientRect();
        if (!b.width || !b.height) return;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden') return;
        const dentroDeUnDibujo = el.closest('svg');
        if (dentroDeUnDibujo && !el.matches('text, image') || parseFloat(cs.opacity) === 0) return;
        const caja = recorta(el, dentroDeUnDibujo);
        // una imagen puede sangrar por la orilla; una letra, no
        if (el.tagName !== 'image' && (Math.min(b.bottom, caja.bottom) > innerHeight + 1 || Math.min(b.right, caja.right) > innerWidth + 1)) fuera++;
        if ((dentroDeUnDibujo || el.matches('p, li, td, th, h2, h3, button, img')) && Math.min(b.right, caja.right, cb.right) - Math.max(b.left, caja.left, cb.left) > 12 && Math.min(b.bottom, caja.bottom, cb.bottom) - Math.max(b.top, caja.top, cb.top) > innerHeight * .015) tapa++;   // rozarlos no es taparlos, y lo recortado no se ve
      });
      const k = d.querySelector('.lesson-section__kicker, .eyebrow, .pantalla-contexto');
      const z = [d, ...d.querySelectorAll('*')].map(n => parseFloat(n.style.zoom) || 1).reduce((a, b) => Math.min(a, b), 1);
      const revelados = d.querySelectorAll('.es-revelado').length;
      return {
        cuenta: document.querySelector('.proyeccion-controles__cuenta').textContent.trim(),
        titulo: (k ? k.textContent : '').trim().replace(/\s+/g, ' ').slice(0, 28),
        sobra: d.scrollHeight - d.clientHeight, sobraAncho: d.scrollWidth - d.clientWidth, fuera, tapa,
        zoom: Math.round(z * 100), firma: document.querySelector('.proyeccion-controles__cuenta').textContent + '|' + revelados + '|' + d.innerText.slice(0, 400),
      };
    };
// Letras de dos bloques distintos, o de un bloque y un dibujo, que se pisan. Las de un mismo dibujo las ve «movimiento».
export const medirEncimadas = () => {
      const d = document.querySelector('.es-proyectada'), w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT), rg = document.createRange(), L = [], S = new Set();
      while (w.nextNode()) { const t = w.currentNode, e = t.parentElement;
        if (!t.data.trim() || e.closest('script,style,title,desc,.visually-hidden,.katex-mathml') || getComputedStyle(e).visibility === 'hidden') continue;
        let o = 1; for (let x = e; x && x !== d.parentElement; x = x.parentElement) { const c = getComputedStyle(x); o *= x instanceof HTMLElement && c.overflow === 'hidden' && x.clientWidth < 3 ? 0 : +c.opacity; }   // lo que sólo oye un lector de pantalla no se pisa
        if (o < .3) continue;
        let b = e.closest('svg'); while (b && b.parentElement.closest('svg')) b = b.parentElement.closest('svg');
        b = b || e.closest('p,li,dt,dd,td,th,h1,h2,h3,button,figcaption') || e; rg.selectNodeContents(t);
        // lo que su <svg> recorta tampoco se ve
        const c = b.tagName === 'svg' && getComputedStyle(b).overflow !== 'visible' ? b.getBoundingClientRect() : null;
        for (const q of rg.getClientRects()) if (q.width > 2 && q.height > 4 && !(c && (q.left >= c.right || q.right <= c.left || q.top >= c.bottom || q.bottom <= c.top))) L.push({ b, e, t: t.data.trim().replace(/\s+/g, ' ').slice(0, 40), x: q.left, X: q.right, y: q.top + q.height * .2, Y: q.bottom - q.height * .2 }); }
      const corta = (e, x, y) => { for (let g = e; g instanceof SVGElement; g = g.parentElement) { const q = /url\("?#([^")]+)"?\)/.exec(getComputedStyle(g).clipPath || ''), c = q && document.getElementById(q[1]); if (!c) continue; const p = new DOMPoint(x, y).matrixTransform(g.getScreenCTM().inverse()); if (![...c.children].some(f => { const m = f.transform.baseVal.consolidate(); return f.isPointInFill(m ? p.matrixTransform(m.matrix.inverse()) : p); })) return true; } return false; };
      L.forEach((a, i) => { for (const b of L.slice(i + 1)) { const x = Math.max(a.x, b.x), X = Math.min(a.X, b.X), y = Math.max(a.y, b.y), Y = Math.min(a.Y, b.Y); if (a.b !== b.b && X - x > 4 && Y - y > 3 && ![a, b].some(q => corta(q.e, (x + X) / 2, (y + Y) / 2))) S.add(`«${a.t}» encima de «${b.t}»`); } });
      return [...S];
    };
export const medirTexto = () => {
      const d = document.querySelector('.es-proyectada');
      // Para contar, todo lo que se revela con → cuenta como visible (es lo que termina en pantalla).
      // aria-hidden sólo cuenta dentro de la pantalla: al proyectar una pantalla anidada, leccion.js
      // se lo pone a la sección que la contiene, y entonces no se contaría nada.
      const fuera = 'svg, button, .pantalla-contexto, .proyeccion-controles, .visually-hidden, [aria-hidden="true"]:not([data-diapositiva]):not(:has(.es-proyectada)), script, style';
      const visible = el => {
        if (!el.getClientRects().length) return false;
        if (el.closest('[data-revela]')) return true;
        const cs = getComputedStyle(el);
        return cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.05;
      };
      const palabras = t => t.split(/\s+/).filter(w => /\p{L}{2}/u.test(w)).length;   // «v = 3 × 10⁸ m/s» es una cuenta, no prosa
      let prosa = 0, tabla = 0, titulo = 0, mayor = 0;
      const bloques = new Map();
      const w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        const el = n.parentElement;
        if (!el || el.closest(fuera) || !visible(el)) continue;
        const k = palabras(n.textContent);
        if (!k) continue;
        if (el.closest('td, th, caption')) { tabla += k; continue; }
        if (el.closest('h1, h2, h3, .lesson-section__kicker, .eyebrow, .section-header__title')) { titulo += k; continue; }
        prosa += k;
        const b = el.closest('p, li, figcaption, blockquote, dd, dt, div');
        bloques.set(b, (bloques.get(b) || 0) + k);
      }
      for (const v of bloques.values()) mayor = Math.max(mayor, v);
      const kick = d.querySelector('.lesson-section__kicker, .eyebrow');
      const h = d.querySelector('h1, h2, h3');
      const z = [d, ...d.querySelectorAll('*')].map(n => parseFloat(n.style.zoom) || 1).reduce((a, b) => Math.min(a, b), 1);
      const ctx = d.querySelector('.pantalla-contexto');
      return {
        cuenta: document.querySelector('.proyeccion-controles__cuenta').textContent.trim(),
        tipo: d.getAttribute('data-diapositiva'),
        seccion: (kick ? kick.textContent : ctx ? ctx.textContent : '').trim().replace(/\s+/g, ' ').slice(0, 40),
        titulo: (h ? h.textContent : '').trim().replace(/\s+/g, ' ').slice(0, 70),
        prosa, tabla, texto: prosa + tabla, encabezado: titulo, mayor, zoom: Math.round(z * 100),
        firma: document.querySelector('.proyeccion-controles__cuenta').textContent + '|' + d.innerText.slice(0, 400),
      };
    };
export const medirLetreros = async (pantalla) => {
    const D = [...document.querySelectorAll('[data-dice]')], dia = n => n.closest('[data-diapositiva]'), foto = () => D.map(n => n.innerHTML), S = new Set(), espera = ms => new Promise(z => setTimeout(z, ms));
    const vacios = D.filter(n => !n.textContent.trim()).map(n => n.dataset.dice);
    const asas = [...document.querySelectorAll('svg [role="slider"], svg [tabindex="0"]')].filter(a => a.getAttribute('role') !== 'button');
    for (const a of asas) { const svg = a.closest('svg'), d = dia(svg); if (pantalla && [...document.querySelectorAll('[data-diapositiva]')].filter(d => !d.hasAttribute('data-solo-lectura')).indexOf(d) + 1 !== pantalla) continue; const A = foto(); for (const k of ['ArrowRight', 'ArrowUp', 'ArrowRight']) a.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); await espera(60); const B = foto();
      D.forEach((n, i) => { if (A[i] !== B[i] && dia(n) !== d) S.add(`${svg.dataset.pieza || svg.dataset.movil || svg.id || svg.getAttribute('class')} → ${n.dataset.dice}`); }); }
    return { n: D.length, asas: asas.length, vacios, malos: [...S] };
  };
async function probarDedo(pg, modo, vp, pantalla) { const sl = pausa, c = await pg.createCDPSession();
  const lista = modo === 'tele' ? await pg.evaluate(() => [...document.querySelectorAll('[data-diapositiva]')].filter(d => !d.hasAttribute('data-solo-lectura')).map((d, i) => d.querySelector('.fg-asa') ? i : -1).filter(i => i >= 0)) : await pg.evaluate(() => [...document.querySelectorAll('svg')].filter(s => s.querySelector('.fg-asa') && s.getBoundingClientRect().width > 0).map((s, i) => { s.dataset.prueba = i; return i; }));
  let asas = 0; const quietas = [], sueltas = [], corridas = [], sel = [];
  for (const k of lista) {
    if (pantalla && modo === 'tele' && k + 1 !== pantalla) continue;
    if (pantalla && modo !== 'tele' && !await pg.evaluate((k, n) => [...document.querySelectorAll('[data-diapositiva]')].filter(d => !d.hasAttribute('data-solo-lectura')).indexOf(document.querySelector('svg[data-prueba="' + k + '"]').closest('[data-diapositiva]')) + 1 === n, k, pantalla)) continue;
    if (modo === 'tele') { await pg.evaluate(k => TercialProyeccion.ir(k, 1), k); await sl(900); } else { await pg.evaluate(k => document.querySelector(`svg[data-prueba="${k}"]`).scrollIntoView({ block: 'center', behavior: 'instant' }), k); await sl(450); }
    const raiz = modo === 'tele' ? '.es-proyectada svg' : `svg[data-prueba="${k}"]`, n = await pg.evaluate(q => [...document.querySelectorAll(q)].flatMap(s => [...s.querySelectorAll('.fg-asa')]).filter(g => g.getBoundingClientRect().width > 0).length, raiz);
    for (let i = 0; i < n; i++) {
      const donde = () => pg.evaluate((q, i) => { const g = [...document.querySelectorAll(q)].flatMap(s => [...s.querySelectorAll('.fg-asa')]).filter(g => g.getBoundingClientRect().width > 0)[i]; if (!g) return null; const z = (g.querySelector('.fg-asa__punto') || g).getBoundingClientRect(); return { x: z.x + z.width / 2, y: z.y + z.height / 2, w: g.ownerSVGElement.getBoundingClientRect().width, sy: scrollY, dice: g.getAttribute('aria-valuetext') }; }, raiz, i);
      // cada rumbo sale del mismo lugar: así el dedo y el ratón se pueden comparar
      const guarda = () => pg.evaluate(async q => { const P = [...document.querySelectorAll(q)].map(s => s.__pieza || s.__figura).filter(Boolean); for (const p of P) if (p.empieza) p.va({}); await new Promise(r => setTimeout(r, 350)); window.__salida = P.map(p => [p, JSON.stringify(p.estado())]); }, raiz);
      const regresa = () => pg.evaluate(async () => { for (const [p, e] of window.__salida) p.va(JSON.parse(e)); await new Promise(r => setTimeout(r, 40)); });
      await guarda(); if (!await donde()) continue; asas++;
      const fue = { dedo: {}, raton: {} }, id = `${modo === 'tele' ? 'pantalla ' + (k + 1) : 'figura ' + (k + 1)}, asa ${i + 1}`; let corre = false, letras = '';
      for (const con of ['dedo', 'raton']) {
        // con el dedo se prueba al menos un rumbo a lo ancho y uno a lo alto, que es cuando la página se corre o se
        // selecciona texto; con el ratón basta con que ceda en uno. Un asa que salta entre dos lugares pide ir más lejos
        let cede = false, rumbos = 0;
        for (const [dx, dy] of [[.16, 0], [0, .16], [-.16, 0], [0, -.16], [.32, 0], [0, .32], [-.32, 0], [0, -.32]]) {
          if (cede && (con === 'raton' || rumbos >= 2)) break;
          await regresa(); const o = await donde(), X = clamp(o.x + dx * o.w, 2, vp.width - 2), Y = clamp(o.y + dy * o.w, 2, vp.height - 2); if (o.x < 1 || o.x > vp.width - 1 || o.y < 1 || o.y > vp.height - 1) continue;
          const paso = async u => { const x = o.x + (X - o.x) * u, y = o.y + (Y - o.y) * u; if (con === 'dedo') await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] }); else await pg.mouse.move(x, y); };
          if (con === 'dedo') await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: o.x, y: o.y }] }); else { await pg.mouse.move(o.x, o.y); await pg.mouse.down(); }
          for (let j = 1; j <= 6; j++) await paso(j / 6); await sl(260); rumbos++;
          const z = await donde(), s = await pg.evaluate(() => String(getSelection()).trim()), va = Math.hypot(z.x - o.x, z.y - o.y), cambia = va > 3 || z.dice !== o.dice;
          fue[con][[dx, dy]] = { ...z, va, cambia }; if (cambia) cede = true; if (Math.abs(z.sy - o.sy) > 1) corre = true; if (s) letras = s;
          if (con === 'dedo') await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); else await pg.mouse.up(); await pg.evaluate(() => getSelection().removeAllRanges()); await sl(20);
        }
        if (!cede) quietas.push(`${id}, ${con === 'dedo' ? 'dedo' : 'ratón'}`);
      }
      // si con el ratón llega más lejos que con el dedo, el navegador le está quitando el gesto
      const r = Object.keys(fue.raton).find(d => fue.raton[d].cambia), m = fue.raton[r], d = fue.dedo[r];
      if (m && d && d.cambia && Math.hypot(m.x - d.x, m.y - d.y) > Math.max(8, m.va * .35)) sueltas.push(`${id}, dedo (${Math.round(d.va)} de ${Math.round(m.va)} px)`);
      if (corre) corridas.push(id); if (letras) sel.push(id + ' «' + letras.replace(/\s+/g, ' ').slice(0, 40) + '»');
      await regresa();
    }
  }
  await c.detach(); return { asas, quietas, sueltas, corridas, sel };
}

async function probarEspejo(tele, ipad, base, ruta, pantalla) { const sl = pausa;
  await tele.goto(base + '/tele.html', { waitUntil: 'networkidle0' }); await ipad.bringToFront();
  await ipad.goto(base + '/' + ruta + '.html', { waitUntil: 'networkidle0' }); await ipad.evaluate(() => document.fonts.ready); await ipad.keyboard.press('p'); await sl(1800);
  const marco = () => tele.frames().find(f => f.url().includes('/' + ruta.split('/').pop())); if (!marco()) { throw new Error('la tele no cargó la lección'); }
  await sl(900); const total = await ipad.evaluate(() => +document.querySelector('.proyeccion-controles__cuenta').textContent.split(' ')[2]), res = []; let bien = 0, piezas = 0;
  const est = f => f.evaluate(() => JSON.stringify([...document.querySelectorAll('.es-proyectada svg[data-pieza],.es-proyectada svg[data-movil]')].filter(z => z.getBoundingClientRect().width > 0).map(z => (z.__pieza || z.__figura)?.estado()).filter(e => e && !e.fijo))), cu = f => f.evaluate(() => parseInt(document.querySelector('.proyeccion-controles__cuenta')?.textContent, 10) || null);
  for (let k = 1; k <= total; k++) { if (pantalla && pantalla !== k) continue;
    await ipad.evaluate(k => TercialProyeccion.ir(k - 1, 1), k); await sl(420); const cA = await cu(ipad), cB = await cu(marco()); if (cA !== cB) { await sl(500); const c2 = await cu(marco()); if (c2 !== cA) res.push(`pantalla ${cA} en el iPad, ${c2} en la tele`); }
    if (await est(ipad) === '[]') continue; piezas++;
    for (const t of ['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown']) { const cambio = await ipad.evaluate(t => { const L = [...document.querySelectorAll('.es-proyectada svg[data-pieza],.es-proyectada svg[data-movil]')].filter(z => z.getBoundingClientRect().width > 0 && (z.__pieza || z.__figura)), E = () => JSON.stringify(L.map(z => (z.__pieza || z.__figura).estado())); const a = E(); for (const s of L) for (const h of s.querySelectorAll('.fg-asa')) h.dispatchEvent(new KeyboardEvent('keydown', { key: t, bubbles: true })); return a !== E(); }, t); await sl(170); const A = await est(ipad); let B = await est(marco()); if (A !== B) { await sl(500); B = await est(marco()); } if (A !== B) { res.push(`${k} ${t}: iPad ${A.slice(0, 120)} · tele ${B.slice(0, 120)}`); break; } if (cambio) bien++; }
  }
  return {piezas, bien, res};
}

const carpeta = path.dirname(fileURLToPath(import.meta.url));
const pausa = ms => new Promise(resolver => setTimeout(resolver, ms));
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export const partes = ['carga', 'tele', 'texto', 'movimiento', 'dedo', 'letreros', 'espejo', 'peso'];
const vistas = { tele: { width: 1920, height: 1080 }, lee: { width: 1440, height: 900 }, cel: { width: 390, height: 844, isMobile: true, hasTouch: true } };
export function leerArgumentos(args) {
  const o = { filtros: [], partes: [...partes], paralelo: 2, rapido: false, detalle: false };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--rapido') o.rapido = true;
    else if (a === '--detalle') o.detalle = true;
    else if (['--solo', '--hojas', '--base', '--json', '--paralelo', '--pantalla'].includes(a)) {
      const v = args[++i]; if (!v || v.startsWith('--')) throw new Error(`Falta valor para ${a}`);
      const k = a.slice(2);
      if (k === 'solo') o.partes = [...new Set(v.split(','))];
      else o[k] = ['paralelo', 'pantalla'].includes(k) ? Number(v) : v;
    } else if (a.startsWith('-')) throw new Error(`Opción desconocida: ${a}`);
    else {
      const f = a.replace(/^\.\//, '').replace(/\.html$/, '');
      if (path.isAbsolute(f) || f.split('/').includes('..') || /[?#\\]/.test(f)) throw new Error(`Ruta inválida: ${a}`);
      o.filtros.push(f);
    }
  }
  if (!o.filtros.length) throw new Error('Indica una lección o carpeta');
  if (o.partes.some(p => !partes.includes(p))) throw new Error(`Partes válidas: ${partes.join(',')}`);
  if (!Number.isInteger(o.paralelo) || o.paralelo < 1 || o.paralelo > 64) throw new Error('--paralelo debe estar entre 1 y 64');
  if (o.pantalla !== undefined && (!Number.isInteger(o.pantalla) || o.pantalla < 1)) throw new Error('--pantalla debe ser un entero positivo');
  if (o.base && !['http:', 'https:'].includes(new URL(o.base).protocol)) throw new Error('--base requiere HTTP o HTTPS');
  return o;
}
export function permitir(problema, configuracion) {
  const p = configuracion.permitidos.find(p => p.leccion === problema.leccion && p.parte === problema.parte && problema.detalle.includes(p.fragmento));
  return { ...problema, permitido: !!p, ...(p ? { motivo: p.motivo } : {}) };
}
export async function listarLecciones(raiz, filtros, omitir = []) {
  const archivos = [];
  async function recorrer(dir, prefijo = '') {
    for (const e of await fs.readdir(dir, { withFileTypes: true })) {
      if (['node_modules', '.git', '_site'].includes(e.name)) continue;
      const r = prefijo + e.name;
      if (e.isDirectory()) await recorrer(path.join(dir, e.name), r + '/');
      else if (e.isFile() && r.endsWith('.html')) archivos.push(r.slice(0, -5));
    }
  }
  await recorrer(raiz);
  return [...new Set(filtros.flatMap(f => f.endsWith('/') ? archivos.filter(a => a.startsWith(f)) : [f]))].filter(a => !omitir.some(p => p.endsWith('/') ? (a + '.html').startsWith(p) : a + '.html' === p)).sort();
}
async function abrir(navegador, base, leccion, modo, viewport, { manual = false, sinMovimiento = false, alFallar } = {}) {
  const pg = await navegador.newPage();
  try {
    await pg.setViewport(viewport || vistas[modo]);
    if (alFallar) pg.on('pageerror', e => alFallar(`${modo}, error de JavaScript: ${e.message}`));
    if (sinMovimiento) await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    if (manual) await pg.evaluateOnNewDocument(() => { window.__relojAMano = true; });
    await pg.goto(`${base}/${leccion}.html${modo === 'tele' ? '#tele' : ''}`, { waitUntil: 'networkidle0' });
    await pg.evaluate(() => document.fonts.ready.then(() => undefined)); await pausa(500);
    return pg;
  } catch (e) { await pg.close(); throw e; }
}
async function recorrerTele(pg, opciones, medir, recibir) {
  let anterior = '';
  for (let i = 0; i < 120; i++) {
    await pausa(220);
    const m = await pg.evaluate(medir);
    if (m.firma === anterior) return;
    anterior = m.firma;
    if (!opciones.pantalla || parseInt(m.cuenta) === opciones.pantalla) await recibir(m);
    await pg.keyboard.press('ArrowRight');
  }
  throw new Error('No se terminó el recorrido en 120 pasos');
}
export function resumirPeso(todos, topes) {
  // se mide sin caché, y así una imagen repetida se pide otra vez; en un celular de verdad cada archivo se baja una sola vez
  const recursos = [...todos.reduce((m, r) => (m.has(r.url) && m.get(r.url).bytes >= r.bytes ? m : m.set(r.url, r)), new Map()).values()], tipos = {};
  for (const r of recursos) tipos[r.tipo] = (tipos[r.tipo] || 0) + r.bytes;
  const bytes = recursos.reduce((s, r) => s + r.bytes, 0);
  const avisos = recursos.filter(r => r.tipo === 'Image' && r.bytes > topes.imagenKB * 1024).map(r => `imagen ${(r.bytes / 1024).toFixed(1)} KB: ${r.url}`);
  if (bytes > topes.leccionMB * 1024 ** 2) avisos.push(`lección ${(bytes / 1024 ** 2).toFixed(2)} MB`);
  return { bytes, tipos, mayores: [...recursos].sort((a, b) => b.bytes - a.bytes).slice(0, 5), avisos };
}
async function cargaYPeso(navegador, base, leccion, registrar, datos) {
  const pg = await navegador.newPage();
  try {
    await pg.setViewport(vistas.cel); await pg.setCacheEnabled(false); await pg.setBypassServiceWorker(true);
    const sesion = await pg.createCDPSession(), recursos = new Map();
    await sesion.send('Network.enable');
    sesion.on('Network.responseReceived', e => recursos.set(e.requestId, { url: e.response.url, tipo: e.type, bytes: 0 }));
    sesion.on('Network.loadingFinished', e => { if (recursos.has(e.requestId)) recursos.get(e.requestId).bytes = e.encodedDataLength; });
    pg.on('pageerror', e => registrar('carga', e.message));
    // también lo de fuera: sin KaTeX no hay fórmulas
    pg.on('response', r => { if (r.status() >= 400) registrar('carga', `HTTP ${r.status()}: ${r.url()}`); });
    pg.on('requestfailed', r => { if (r.failure()?.errorText !== 'net::ERR_ABORTED') registrar('carga', `no llegó ${r.url()}: ${r.failure()?.errorText}`); });
    await pg.goto(`${base}/${leccion}.html`, { waitUntil: 'networkidle0' }); await pausa(500);
    const alAbrir = resumirPeso([...recursos.values()], datos.topes).bytes;
    // se lee completa: las imágenes de los dibujos se piden conforme están por verse
    await pg.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * .8) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 90)); } });
    await pg.waitForNetworkIdle({ idleTime: 500 });
    datos.peso = { ...resumirPeso([...recursos.values()], datos.topes), alAbrir };
    datos.peso.avisos.forEach(f => registrar('peso', f, 'aviso'));
    const fallos = await pg.evaluate(async () => {
      const fallos = [...document.querySelectorAll('.katex-error')].map(n => 'fórmula mal escrita: ' + n.textContent.slice(0, 80));
      // las que sólo salen en la tele no se piden al leer (loading="lazy", data-href), pero tienen que existir
      const existe = url => new Promise(r => { const i = new Image(); i.onload = () => r(true); i.onerror = () => r(false); i.src = url; });
      const faltan = new Set();
      for (const img of document.querySelectorAll('img')) if ((!img.complete || !img.naturalWidth) && !await existe(img.currentSrc || img.src)) faltan.add(img.src);
      for (const img of document.querySelectorAll('svg image')) {
        const url = img.dataset.href || img.href.baseVal;
        if (!await existe(url)) faltan.add(new URL(url, location.href).href);
        else if (img.dataset.href && img.getBoundingClientRect().width) fallos.push('imagen a la vista y sin pedir: ' + url);
      }
      for (const url of faltan) fallos.push('imagen que no está: ' + url);
      for (const svg of document.querySelectorAll('svg[data-pieza],svg[data-movil]')) if (svg.dataset.pieza ? !svg.__pieza : !svg.querySelector('.fg-asa') && !svg.children.length) fallos.push('dibujo no arrancó: ' + (svg.dataset.pieza || svg.dataset.movil));
      return fallos;
    });
    fallos.forEach(f => registrar('carga', f));
  } finally { await pg.close(); }
}
async function ejecutarParte(parte, modos, navegador, base, leccion, o, registrar, datos) {
  const paginas = [];
  const abre = async (modo, vp, manual) => { const pg = await abrir(navegador, base, leccion, modo, vp, { manual, sinMovimiento: parte === 'tele' || parte === 'texto', alFallar: d => registrar(parte, d) }); paginas.push(pg); return pg; };
  try {
    if (parte === 'carga' || parte === 'peso') {
      await cargaYPeso(navegador, base, leccion, (p, d, n) => { if (p === parte) registrar(p, d, n); }, datos);
      const kb = n => Math.round(n / 1024).toLocaleString('es-MX') + ' KB', p = datos.peso;
      return parte === 'peso' ? `${kb(p.alAbrir)} al abrir, ${kb(p.bytes)} al leerla completa · imágenes ${kb(p.tipos.Image || 0)}, letras ${kb(p.tipos.Font || 0)}, código ${kb(p.tipos.Script || 0)}` + (o.detalle ? ' · las mayores: ' + p.mayores.map(r => `${r.url.split('/').pop().split('?')[0]} ${kb(r.bytes)}`).join(', ') : '') : 'sin errores, con todo en su lugar';
    }
    if (parte === 'tele' || parte === 'texto') {
      let pasos = 0;
      for (const vp of parte === 'tele' ? [vistas.tele, { width: 1280, height: 720 }] : [vistas.tele]) {
        const pg = await abre('tele', vp);
        await recorrerTele(pg, o, parte === 'tele' ? medirTele : medirTexto, async m => {
          pasos++;
          if (parte === 'texto') {
            if (m.prosa > 30 && !['reto', 'ahora'].includes(m.tipo) && !/Tu tarea/i.test(m.titulo)) registrar(parte, `pantalla ${m.cuenta}: ${m.prosa} palabras de prosa`, 'aviso');
          } else {
            const mal = m => m.sobra > 8 || m.sobraAncho > 8 || m.fuera || m.tapa || m.zoom < 70;
            if (mal(m)) { await pausa(900); m = await pg.evaluate(medirTele); }
            if (mal(m)) registrar(parte, `${vp.width}×${vp.height}, pantalla ${m.cuenta}: sobra ${m.sobra}px, ancho ${m.sobraAncho}px, fuera ${m.fuera}, tapa ${m.tapa}, ajuste ${m.zoom}%`);
            if (vp.width === 1280) {
              for (const x of await pg.evaluate(medirEncimadas)) registrar(parte, `pantalla ${m.cuenta}: ${x}`);
              const letras = await pg.evaluate(() => {
                const d = document.querySelector('.es-proyectada'), w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT), rg = document.createRange(), L = [];
                while (w.nextNode()) { const t = w.currentNode, e = t.parentElement;
                  if (!t.textContent.trim() || e.closest('script,style,title,desc,.visually-hidden,svg,.section-header,.contexto,sup,sub,.int') || /contexto/.test(e.className)) continue;
                  rg.selectNodeContents(t); const q = rg.getClientRects()[0]; if (!q || q.width < 1) continue;
                  const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
                  let z = 1; for (let x = e; x && x !== document.documentElement; x = x.parentElement) z *= +getComputedStyle(x).zoom || 1;
                  const px = parseFloat(cs.fontSize) * z; if (px < 12.95) L.push({ px, texto: t.textContent.trim(), rotulo: !!e.closest('.lesson-section__kicker, .eyebrow') });
                } return L;
              });
              for (const px of new Set(letras.map(l => l.px.toFixed(1)))) { const L = letras.filter(l => l.px.toFixed(1) === px); registrar(parte, `pantalla ${m.cuenta}: letra de ${px} px «${L.slice(0, 3).map(l => l.texto).join(' · ')}»${L.length > 3 ? ` y ${L.length - 3} más` : ''}`, +px < 12 && L.some(l => !l.rotulo) ? 'error' : 'aviso'); }   // el nombre de la sección es chico a propósito
            }
          }
        });
      }
      return `${pasos} pasos`;
    }
    if (parte === 'dedo') {
      let asas = 0;
      for (const modo of modos) {
        const vp = modo === 'cel' ? { ...vistas.cel, deviceScaleFactor: 2 } : modo === 'lee' ? { width: 1180, height: 820, hasTouch: true } : { width: 1280, height: 720, hasTouch: true };
        const r = await probarDedo(await abre(modo, vp), modo, vp, o.pantalla); asas += r.asas;
        for (const [clave, mensaje] of [['quietas', 'no se mueve'], ['sueltas', 'se suelta'], ['corridas', 'la página se corrió'], ['sel', 'letras seleccionadas']]) r[clave].forEach(d => registrar(parte, `${modo}, ${d}: ${mensaje}`));
      }
      return asas;
    }
    if (parte === 'letreros') {
      const pg = await abre('lee', { width: 1280, height: 900 }, true);
      const r = await pg.evaluate(medirLetreros, o.pantalla);
      r.malos.forEach(d => registrar(parte, 'letrero ajeno: ' + d)); r.vacios.forEach(d => registrar(parte, 'letrero vacío: ' + d));
      return `${r.n} letreros · ${r.asas} asas`;
    }
    if (parte === 'espejo') {
      const tele = await navegador.newPage(); paginas.push(tele); await tele.setViewport(vistas.tele);
      const ipad = await navegador.newPage(); paginas.push(ipad); await ipad.setViewport({ width: 1180, height: 820 });
      for (const pg of [tele, ipad]) { await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); pg.on('pageerror', e => registrar(parte, `error de JavaScript: ${e.message}`)); }
      const r = await probarEspejo(tele, ipad, base, leccion, o.pantalla); r.res.forEach(d => registrar(parte, d));
      return `${r.piezas} pantallas · ${r.bien} cambios iguales`;
    }
    if (parte === 'movimiento') {
      let estados = 0;
      for (const modo of modos) {
        const pg = await abre(modo, null, true);
        const total = await pg.evaluate(modo => modo === 'tele' ? +document.querySelector('.proyeccion-controles__cuenta').textContent.split(' ')[2] : document.querySelectorAll('svg[data-pieza],svg[data-movil]').length, modo);
        for (let k = 1; k <= total; k++) {
          if (o.pantalla && modo === 'tele' && k !== o.pantalla) continue;
          if (o.pantalla && modo !== 'tele' && !await pg.evaluate((k,n) => [...document.querySelectorAll('[data-diapositiva]')].filter(d => !d.hasAttribute('data-solo-lectura')).indexOf(document.querySelectorAll('svg[data-pieza],svg[data-movil]')[k-1].closest('[data-diapositiva]')) + 1 === n, k, o.pantalla)) continue;
          if (modo === 'tele') { await pg.evaluate(n => TercialProyeccion.ir(n - 1, 1), k); await pausa(1250); }
          else { await pg.evaluate(n => document.querySelectorAll('svg[data-pieza],svg[data-movil]')[n - 1].scrollIntoView({ block: 'center', behavior: 'instant' }), k); await pausa(120); }
          for (const r of await pg.evaluate(medirMovimiento, k, modo)) {
            estados += r.n;
            // roto, siempre es un error; un letrero sobre otro, desde uno de cada diez estados; una raya que pasa por un
            // letrero, sólo si se queda ahí la mitad del tiempo (al mover algo, cruzar un número del eje es inevitable).
            // Lo que apenas roza, o llega a la orilla sin salirse, es un aviso
            const nivel = (d, m) => /NaN|TEXTO ROTO|NO ARRANCÓ|CORTADO|CONTROLES/.test(d) ? 'error' : d.startsWith('AL BORDE') && m.max <= 0 || /^(TAPADO|SOBRE CUERPO)/.test(d) && m.max < .25 ? 'aviso' : m.n >= r.n / (d.startsWith('TRAZO') ? 2 : 10) ? 'error' : 'aviso';
            for (const [d, medida] of Object.entries(r.malos)) registrar(parte, `${modo === 'tele' ? 'tele, pantalla' : modo === 'cel' ? 'celular, dibujo' : 'lectura, dibujo'} ${k}, ${r.pieza}: ${d}`, nivel(d, medida), { medida: { ...medida, de: r.n } });
          }
        }
      }
      return estados;
    }
  } finally { await Promise.all(paginas.map(pg => pg.close())); }
}
async function hojasContacto(navegador, base, leccion, o) {
  const destino = path.resolve(o.hojas.replace(/^~(?=\/|$)/, os.homedir())); await fs.mkdir(destino, { recursive: true });
  for (const tipo of ['claro', 'oscuro', 'dibujos']) {
    const capturas = [], paginas = [];
    try {
      for (const modo of tipo === 'dibujos' ? ['cel', 'lee'] : ['tele']) {
        const pg = await navegador.newPage(); paginas.push(pg); await pg.setViewport(modo === 'tele' ? { width: 1280, height: 720, deviceScaleFactor: .5 } : vistas[modo]);
        await pg.evaluateOnNewDocument(t => localStorage.setItem('tercial-theme-pref', t), tipo === 'oscuro' ? 'dark' : 'light');
        await pg.goto(`${base}/${leccion}.html${modo === 'tele' ? '#tele' : ''}`, { waitUntil: 'networkidle0' }); await pg.evaluate(() => document.fonts.ready.then(() => undefined));
        if (modo === 'tele') {
          await pg.addStyleTag({ content: '.proyeccion-controles{opacity:0!important}' });
          const n = await pg.evaluate(() => [...document.querySelectorAll('[data-diapositiva]')].filter(d => !d.hasAttribute('data-solo-lectura')).length);
          for (let i = 0; i < n; i++) {
            if (o.pantalla && i + 1 !== o.pantalla) continue;
            await pg.evaluate(i => TercialProyeccion.ir(i, 1), i); await pausa(1500);
            await pg.evaluate(() => { const d = document.querySelector('.es-proyectada'); let k = 0; while (d && d.__pasos && k++ < 14 && d.querySelector('[data-revela]:not(.es-revelado)')) d.__pasos.siguiente(); }); await pausa(300);
            capturas.push({ etiqueta: `pantalla ${i + 1}`, imagen: Buffer.from(await pg.screenshot()).toString('base64') });
          }
        } else {
          await pg.addStyleTag({ content: '.site-nav{visibility:hidden}' });   // el menú se queda arriba y taparía el dibujo
          const dibujos = await pg.$$('svg[data-pieza],svg[data-movil]');
          for (let i = 0; i < dibujos.length; i++) {
            const d = dibujos[i];
            if (o.pantalla && !await d.evaluate((s, n) => [...document.querySelectorAll('[data-diapositiva]')].filter(d => !d.hasAttribute('data-solo-lectura')).indexOf(s.closest('[data-diapositiva]')) + 1 === n, o.pantalla)) continue;
            if (!await d.boundingBox()) continue;
            await d.evaluate(s => s.scrollIntoView({ block: 'center' })); await pausa(300);
            capturas.push({ etiqueta: `${modo}, dibujo ${i + 1}`, imagen: Buffer.from(await d.screenshot()).toString('base64') });
          }
        }
      }
      const hoja = await navegador.newPage(); paginas.push(hoja); await hoja.setViewport({ width: 2592, height: 800, deviceScaleFactor: 1 });
      await hoja.setContent('<style>body{margin:0;background:#ccc;display:grid;grid-template-columns:repeat(4,640px);gap:8px;padding:4px}figure{margin:0;background:white}img{display:block;width:640px;height:360px;object-fit:contain}figcaption{font:20px sans-serif;padding:4px}</style>');
      await hoja.evaluate(cs => { for (const c of cs) { const f = document.createElement('figure'), i = new Image(), t = document.createElement('figcaption'); i.src = 'data:image/png;base64,' + c.imagen; t.textContent = c.etiqueta; f.append(i, t); document.body.append(f); } }, capturas);
      await hoja.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
      await hoja.screenshot({ path: path.join(destino, `${leccion.replaceAll('/', '-')}-${tipo}.png`), fullPage: true });
    } finally { await Promise.all(paginas.map(p => p.close())); }
  }
}
const cuentan = { movimiento: 'estados', dedo: 'asas' };
async function enSuNavegador(navegador, haz) {
  const contexto = await navegador.createBrowserContext();
  try { return await haz(contexto); } finally { await contexto.close().catch(() => {}); }
}
export async function ejecutar(o, dependencias = {}) {
  const inicio = Date.now(), raiz = dependencias.raiz || path.resolve(carpeta, '..');
  const configuracion = dependencias.configuracion || JSON.parse(await fs.readFile(path.join(carpeta, 'revisar-leccion.config.json'), 'utf8'));
  if (!configuracion.topes || !['imagenKB', 'leccionMB'].every(k => Number.isFinite(configuracion.topes[k]) && configuracion.topes[k] > 0) || !Array.isArray(configuracion.permitidos)) throw new Error('Configuración inválida');
  for (const p of configuracion.permitidos) if (!p.leccion || !partes.includes(p.parte) || !p.fragmento || !p.motivo?.trim()) throw new Error('Permitido inválido');
  const sitio = await leerConfiguracionSitio();
  const lecciones = await listarLecciones(raiz, o.filtros, sitio.omitir);
  const problemas = [], resultados = [];
  let servidor, navegador;
  try {
    let base = o.base?.replace(/\/$/, '');
    if (!base) { const servicio = await crearServidor(raiz); servidor = servicio.servidor; base = servicio.origen + '/tercial'; }
    const puppeteer = dependencias.puppeteer || (await import('puppeteer')).default;
    navegador = await puppeteer.launch({ headless: 'shell' });
    const imprime = r => {
      const suyos = problemas.filter(p => p.leccion === r.leccion);
      for (const parte of [...new Set([...o.partes, ...suyos.map(p => p.parte)])]) {
        const ps = suyos.filter(p => p.parte === parte), activos = ps.filter(p => !p.permitido).sort((a, b) => (b.nivel === 'error') - (a.nivel === 'error')), permisos = ps.filter(p => p.permitido);
        const ve = o.detalle ? activos : activos.slice(0, 4), que = r.partes[parte], seg = r.segundos[parte];
        for (const p of ve) console.log(`${p.nivel === 'error' ? '✗' : '⚠'} ${r.leccion} · ${parte} · ${p.detalle}${p.medida ? ` · en ${Math.min(p.medida.n, p.medida.de)} de ${p.medida.de} estados${o.detalle ? ' · ' + p.medida.e : ''}` : ''}`);
        if (activos.length > ve.length) console.log(`  … y ${activos.length - ve.length} más (--detalle los enseña todos)`);
        if (!activos.length) console.log(`${r.omitida ? '·' : '✓'} ${r.leccion} · ${parte} · ${que === undefined ? 'omitida' : typeof que === 'number' ? `${que} ${cuentan[parte]}` : que}${seg ? ` · ${Math.round(seg)} s` : ''}`);
        if (permisos.length) console.log(`· ${r.leccion} · ${parte} · ${permisos.length} a propósito${o.detalle ? ': ' + permisos.map(p => `${p.detalle} (${p.motivo})`).join('; ') : ''}`);
      }
      const n = nivel => suyos.filter(p => !p.permitido && p.nivel === nivel).length;
      console.log(`${r.leccion}: ${n('error')} errores · ${n('aviso')} avisos\n`);
    };
    const tareas = [];
    for (const leccion of lecciones) {
      const r = { leccion, partes: {}, segundos: {} }, datos = { topes: configuracion.topes }; resultados.push(r);
      const registrar = (parte, detalle, nivel = 'error', extra = {}) => { if (!problemas.some(p => p.leccion === leccion && p.parte === parte && p.detalle === detalle)) problemas.push(permitir({ leccion, parte, detalle, nivel, ...extra }, configuracion)); };
      let faltan = 0, esLeccion;
      // la primera tarea que toque a la página averigua si es una lección; las demás esperan esa respuesta
      const pregunta = () => esLeccion ||= enSuNavegador(navegador, async nav => { const pg = await abrir(nav, base, leccion, 'lee'); return !!await pg.$('[data-diapositiva]'); })
        .then(si => { if (!si) { registrar('carga', 'No es una lección: no tiene [data-diapositiva]', 'aviso'); r.omitida = true; } return si; }, e => { registrar('carga', e.message); r.omitida = true; return false; });
      const tarea = (parte, haz) => { faltan++; tareas.push(async () => {
        const t0 = Date.now();
        try { if (await pregunta()) { const que = await enSuNavegador(navegador, haz); if (que !== undefined) r.partes[parte] = typeof que === 'number' ? (r.partes[parte] || 0) + que : que; } }
        catch (e) { registrar(parte, `La revisión falló: ${e.message}`); }
        r.segundos[parte] = (r.segundos[parte] || 0) + (Date.now() - t0) / 1000;
        if (datos.peso) r.peso = datos.peso;
        if (!--faltan) imprime(r);
      }); };
      for (const parte of o.partes) for (const modos of !['movimiento', 'dedo'].includes(parte) ? [[]] : o.rapido ? [['tele']] : [['tele'], ['lee'], ['cel']])
        tarea(parte, nav => ejecutarParte(parte, modos, nav, base, leccion, o, registrar, datos));
      if (o.hojas) tarea('carga', nav => hojasContacto(nav, base, leccion, o));
    }
    await Promise.all(Array.from({ length: Math.min(o.paralelo, tareas.length) }, async () => { while (tareas.length) await tareas.shift()(); }));
  } finally {
    try { if (navegador) await navegador.close(); }
    finally { if (servidor) await new Promise((r, j) => servidor.close(e => e ? j(e) : r())); }
  }
  const resumen = { errores: problemas.filter(p => p.nivel === 'error' && !p.permitido).length, avisos: problemas.filter(p => p.nivel === 'aviso' && !p.permitido).length, duracionMs: Date.now() - inicio };
  if (!lecciones.length) { console.log('No se encontraron páginas con esos filtros'); resumen.errores++; }
  console.log(`Tiempo: ${(resumen.duracionMs / 1000).toFixed(1)} s`);
  const informe = { resultados, problemas, resumen };
  if (o.json) await fs.writeFile(o.json, JSON.stringify(informe, null, 2) + '\n');
  return informe;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { process.exitCode = (await ejecutar(leerArgumentos(process.argv.slice(2)))).resumen.errores ? 1 : 0; }
  catch (e) { console.error(`No se pudo revisar la lección: ${e.message}`); process.exitCode = 1; }
}
