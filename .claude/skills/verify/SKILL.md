---
name: verify
description: Revisa una lección de Tercial abriéndola de verdad (tele, celular, dedo y espejo) y mirándola. Úsala al terminar o cambiar una lección, un dibujo, una imagen o un motor compartido, y antes de cada commit.
user-invocable: true
---

# Revisar una lección de Tercial

1. **Úsala.** Por cada lección que cambió (`git status --short`), con las hojas en una carpeta temporal:

       npm run leccion -- fisica/luz --hojas <carpeta>

   Arregla hasta que no quede ningún ✗ y vuelve a correrla. Lo que es así a propósito va en
   `tools/revisar-leccion.config.json`, con su motivo. No subas un tope para que pase.

2. **Mírala.** Abre las láminas `-claro.png`, `-oscuro.png` y `-dibujos.png`. Busca lo que notaría
   alguien desde el fondo del salón: un hueco, letra chica, algo que atraviesa algo, un dibujo que
   dice una cosa y la cuenta otra. Compárala con `design/producto.md`: una idea visual, pocas
   palabras, nada que explique lo obvio.

3. **Compruébala con números.** La física y las cuentas, con un script y en tres momentos o más de
   cada movimiento. No a ojo.

4. **Si cambió algo que comparten varias** (`leccion.js`, `leccion.css`, `piezas.js`, `moviles.js`,
   `figuras.js`, `trazos.js`, `tele-figuras.css`, `matematicas.css`), todas las que lo usan, y
   `/code-review low` del cambio:

       npm run leccion -- matematicas/ fisica/ ecoems/ --solo carga,tele,letreros,movimiento,dedo --rapido

   Son 102 lecciones y tarda más de una hora: déjalo corriendo aparte, y mientras no toques esos archivos.

5. **Di qué corriste y qué no.** Esto usa Chromium: no prueba la tele del salón, el iPad ni Safari.
