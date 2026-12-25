# Tercial · qué es y cómo decidimos

> Lo que ya está decidido, para no volver a preguntarlo ni adivinarlo. Los colores, las letras
> y los componentes están en `design-system.md`; cómo se arma una lección, en
> `molde-leccion.md`; cómo se cuenta un tema en video, en `videos.md`; qué se protege, en
> `seguridad.md`. Cuando Gil cambia una decisión, se corrige aquí el mismo día.

## Para quién

- **Alumnos de unos 15 años** que van a entrar a la prepa (ECOEMS) y **de unos 18** que van a
  la universidad (UNAM, IPN, UAM…).
- **En el salón:** una tele grande que se ve desde el fondo. Gil explica y resuelve en el
  pizarrón; la tele acompaña.
- **En casa:** un celular con datos. La tarea se copia en el cuaderno, no se imprime.
- **La meta:** que quien no toma la clase también entienda. Por eso la lectura está completa,
  aunque la tele no lo esté.

## Quién decide

- **Gil decide** qué se hace, con qué imagen se queda una lección y qué se publica.
- **Publicar pide su «publica»**, y cada uno cubre sólo ese cambio. «Me encantó» no es «publica».
- **Una lección publicada no se cambia sin preguntarle**, ni para mejorarla.
- **En lo técnico, una recomendación**, no un menú. **En lo visual, las opciones lado a lado**
  en una misma página, y él escoge.

## Principios

1. **Contenido primero.** Lecciones, tareas y exámenes antes que logotipos, mascotas o adornos.
2. **Una idea visual por lección.** Se escribe antes que las secciones y manda en todas las
   pantallas: qué se ve siempre, qué significa el movimiento, con qué se puede jugar. En Mendel,
   cada planta lleva arriba lo que se nota y abajo sus dos letras. En Energía mecánica, la
   energía es una columna que no cambia de alto y se reparte.
3. **La imagen es el dato**, no la decoración: el color de la semilla es la respuesta.
4. **Se explica moviéndolo.** Un dibujo se mueve con el dedo cuando moverlo enseña algo, y
   siempre dice cuánto vale lo que se mueve.
5. **La tele dice lo básico.** Una frase, y la fórmula o la figura en grande.
6. **No se explica lo obvio.** Nada de «toca el botón», «mira cómo se acerca» ni textos sobre la
   página misma. Sí van los datos, las leyendas («no está a escala») y las consignas de los
   ejercicios.
7. **Rigor.** Formas características, movimientos naturales, nada atraviesa nada, y la física
   comprobada con números en varios momentos, no a ojo.
8. **Despacio.** Una pausa en cada paso y unos 10 segundos como máximo por animación.
9. **3D sólo si las tres respuestas son sí:** ¿el alumno no lo puede ver?, ¿es un proceso con
   causa y efecto?, ¿la profundidad es parte de la idea? Si no, un esquema plano explica mejor.
10. **Pocas líneas y rótulos sobrios.** Se separa con aire, no con rayas. «Proyectar», no
    «Proyectar en la tele». En una lista con fechas no hacen falta flechas.

## Se enseña como enseña Gil

Si la lección enseña otro atajo, el alumno ve dos maneras distintas de la del pizarrón.
`npm run revisar:reglas` vigila varias de éstas.

| Tema | Así | Nunca |
|---|---|---|
| Gravedad | g = 10 m/s² | 9.8, salvo al dar el valor real |
| km/h ↔ m/s | un paréntesis para la distancia y otro para el tiempo | «entre 3.6» |
| Velocidad final | v_f | v, sin decir cuál |
| MRUA | v_f = v₀ + at · d = v₀t + ½at² · v_f² − v₀² = 2ad | otras formas |
| Tiro vertical | a = g = −10 m/s² y v_f = 0 arriba, con esas tres | t = v₀/g, h = v₀²/2g |
| Caída libre | v₀ = 0 y a = g = 10 m/s² | |
| Cuentas | una por renglón, fracciones apiladas, un solo signo de división | «con 12», sin decir qué es |

## Imágenes

- **Personas y dibujos quietos: los hace Codex**, con el contexto de la pantalla, en dos
  versiones: a color y **Tercial** (grabado antiguo, tinta café, papel crema y uno o dos acentos
  terracota). Gil escoge.
- **Lo que se mueve lo hace el código**, encima de esas imágenes: flechas, números, letreros y
  todo lo que se calcula. Una imagen nunca trae texto.
- **Lo que ha escogido hasta hoy:** los retratos, en Tercial (Mendel, Newton, los de Historia); todo
  lo demás, a color: objetos, paisajes, escenas y personas que hacen algo, como la ciclista.
- **Una serie la hace la misma mano:** todas las banderas o todos los retratos, con la misma receta.

## Tareas

- Se llega a ellas por el QR del final de la lección. Son para el cuaderno: hoja carta, dos
  temas por hoja, ejercicios numerados en 3 o 4 columnas, sin líneas, huecos ni «Nombre/Fecha».
- Muchos ejercicios parejos, de lo fácil a lo difícil, unos 20 por subtema. Sin tramos rotulados.
- Los ejercicios son nuestros. De los libros se toma la medida, nunca el ejercicio.
- La clave no entra a este repositorio (`seguridad.md`).
