---
name: publicar
description: Publica en la página de Tercial un cambio que Gil ya aprobó y comprueba que quedó en línea. Sólo cuando Gil dijo «publica» en el chat, para ese cambio.
user-invocable: true
---

# Publicar en Tercial

**El permiso.** Gil lo dio en el chat, con sus palabras y para este cambio. «Me encantó» no es
«publica», y el permiso de ayer no cubre lo de hoy. Si hay duda, pregunta y espera.

1. **El commit.** Sólo los archivos del cambio, uno por uno; nunca `git add .`: el repositorio es
   público (`design/seguridad.md`). El mensaje dice qué gana quien estudia.

2. **Una copia limpia**, para que no pase por estar en tu carpeta:

       git worktree add --detach <carpeta> <commit>
       ln -s <carpeta con node_modules>/node_modules <carpeta>/node_modules
       npm run revisar

   Si algo falla, no se publica.

3. **Subir.** `git push origin HEAD:main`, nunca con `--force`. Sigue el despliegue con
   `gh run watch`: si GitHub no encuentra el sitio recién subido, lo intenta solo otra vez. Si aun
   así falla con «No artifacts named "github-pages"», no es el cambio:
   `gh workflow run pages.yml --ref main` y confírmalo con `gh run view`.

4. **Comprobar en línea.** Los archivos que cambiaron, idénticos a los del commit (la caché tarda
   hasta 10 minutos), y la lección abierta desde ahí:

       npm run leccion -- fisica/luz --base https://giledvz.github.io/tercial --solo carga,tele,letreros

5. **Avisar.** Qué quedó publicado, con su liga, y qué no se probó. Después,
   `git worktree remove <carpeta>`.
