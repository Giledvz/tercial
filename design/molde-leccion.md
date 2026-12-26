# Molde de lección · lectura y tele

Cómo está hecha una lección de Tercial y cómo se agrega la siguiente. Qué se enseña y cómo se
decide está en `producto.md`; aquí, cómo se arma. Lo usan las 102 lecciones publicadas (diciembre
de 2026): 41 de Matemáticas, 31 de Física, 25 de Química (`ecoems/quimica/`) y 5 de Biología,
Geografía e Historia (`ecoems/`). Para empezar una nueva, las mejores muestras son las últimas:
`fisica/luz.html`, `fisica/energia-mecanica.html` y `ecoems/biologia/mendel.html`.

El molde nació con los fundamentos: 8 semanas, una lección de cada materia en cada una.

| Semana | Matemáticas (`matematicas/`) | Física (`fisica/`) |
|---|---|---|
| 1 | `signos` | `magnitudes-unidades` |
| 2 | `fracciones` | `conversiones-unidades` |
| 3 | `potencias-radicales` | `notacion-cientifica` |
| 4 | `expresiones-algebraicas` | `analisis-dimensional` |
| 5 | `productos-notables` | `graficas-leer` |
| 6 | `factorizacion` | `graficas-movimiento` |
| 7 | `ecuaciones-primer-grado` | `despejes` |
| 8 | `cuadraticas-sistemas` | `vectores-proporcionalidad` |

## Archivos

| Archivo | Qué hace |
|---|---|
| `assets/css/leccion.css` | Componentes de lección (copiados de Química), práctica sin fin, modo tele y reto |
| `assets/js/leccion.js` | Modo tele: tecla P o botón, flechas, Esc, ajuste al alto, tablas por partes, `#tele` |
| `assets/js/reto.js` | El reto relámpago: opción múltiple con cronómetro, sólo en la tele |
| `assets/js/ejercicios-motor.js` | Copia publicada del motor de Codex, con generadores de signos; los cambios van listados en su encabezado |
| `assets/js/ejercicios-fisica.js` | Generadores de la semana 1 de Física (`si-unidades`, `si-derivadas`, `si-escritura`, `si-signo`) y, en `M.fisica`, las ayudas que usan los demás: `armar`, `juntar`, `azar`, `barajar`, `conSigno`, `numero`, `opcion` |
| `assets/js/ejercicios-<lección>.js` | Los generadores de la práctica de esa lección (desde la semana 2) |
| `assets/js/practica-sin-fin.js` | La práctica: modos, niveles, tandas de 10, opciones A–D y explicación del error |
| `assets/css/materia.css` | Casa de cada materia: la ruta de 8 semanas |
| `matematicas/figuras.js` | Las figuras quietas (`data-fig`), las asas, los letreros y el espejo de lo que se mueve |
| `matematicas/moviles.js` | En Matemáticas, los dibujos que se mueven con el dedo (`data-movil`) |
| `assets/js/piezas.js` | En las demás materias: lo mismo y, además, con su propio reloj (`data-pieza`) |
| `<materia>/piezas-<lección>.js` y `<materia>/<lección>.css` | Los dibujos y los estilos de cada lección |
| `assets/css/tele-figuras.css` | La tele llena, las figuras y las asas, para lo que no es Matemáticas |
| `fisica/trazos.js` | Líneas, flechas a escala, cotas, gráficas y dibujos de `./img` con sus letreros |
| `<materia>/escenas-<lección>.js` | Las escenas de las primeras lecciones y de Biología, Geografía e Historia (contrato `{ update(dt), still() }`); lo nuevo que se mueve con el dedo va con piezas |

Química carga `leccion.css` antes de `quimica-material.css`; las reglas de la tele para sus
piezas propias (tablas de fórmulas, modelos atómicos, herramientas) también viven en
`leccion.css`, en su sección de proyección.

## Una lección, dos modos

La misma página sirve para leer en la compu o la tableta y para proyectar en la tele.

**Lectura.** Arriba lo que se proyecta (idea, escena, reglas, ejemplo) y abajo la
práctica y la tarea en PDF. Nada de lo que se agrega para la tele cambia la lectura: se
comprueba comparando capturas pixel por pixel contra el último commit (ver «Revisión»).

**Tele.** Con P, con el botón «Proyectar» o con `#tele` en la liga, cada elemento
con `data-diapositiva` llena una pantalla 16:9. Todo se mide en `--u`, el 1 % del ancho de
la pantalla 16:9 que cabe en la ventana, así que no quedan franjas en ninguna tele. La letra
base (1 rem) vale 1.25u: lo que el sistema mide en rem crece con la pantalla.

| Atributo | Efecto en la tele |
|---|---|
| `data-diapositiva="portada"` | El encabezado: título grande y entrada |
| `data-diapositiva="una"` | Una columna |
| `data-diapositiva="dos"` | Texto a la izquierda; el hijo con `data-lado="figura"` va a la derecha |
| `data-figura="compacta"` / `"amplia"` | En «dos»: la figura ocupa sólo su ancho, o más de la mitad |
| `data-abre` | Una herramienta envuelta se abre: sus piezas se reparten en las dos columnas |
| `data-diapositiva="reto"` + `data-solo-proyeccion` | El reto relámpago |
| `data-diapositiva="ahora"` + `data-solo-proyeccion` | «Tu tarea»: el QR que descarga el PDF de la tarea |
| `data-solo-proyeccion` en otra pantalla | Una pantalla que sólo existe en la tele (los frascos de Estados) |
| `data-solo-lectura` | Se oculta en la tele (instrucciones para el alumno, notas largas) |
| `data-solo-proyeccion` en un bloque o un `span` | La versión corta que sólo existe en la tele (ver «La tele dice lo básico») |
| `data-revela` | Aparece con →, uno por uno; ← lo vuelve a ocultar (la respuesta de un ejemplo) |
| `<table data-filas-por-pantalla="5">` | Una tabla larga se ve por partes, con su encabezado en cada una. Con varios `<tbody>`, tantas filas como tenga cada grupo, para ver uno a la vez |
| `data-contexto` | En una sección que no es pantalla: le presta su título a las que lleva adentro. La primera lo muestra grande si trae la clase `abre` |

La pantalla que está en la tele lleva la clase `es-proyectada`. Ninguna pieza de una lección
debe usar ese nombre para otra cosa (el paso actual de una animación, por ejemplo).

**Pantallas dentro de otras.** Un elemento con `data-diapositiva` dentro de una sección es su
propia pantalla y no se ve mientras se proyecta la sección: así una secuencia larga (la
historia de los modelos atómicos, los ejemplos de cambios de estado) se reparte en varias.
- Debe ser un contenedor (`div`, `figure`, `article`, `li`, `aside`), nunca un párrafo: la
  pantalla es una rejilla y partiría su texto. Una nota se envuelve en un `div`.
- `leccion.js` le pone arriba, en pequeño, el título de su sección, para que se lea como
  continuación.
- Si al leer era una rejilla de varias columnas (dos tarjetas, dos moléculas), su regla en la
  tele le devuelve las columnas: la de la pantalla es de una sola.

**Ajuste al alto.** Cada pantalla se mide al llegar, cuando la escena termina de cargar, al
tocar algo dentro y con el evento `tercial:cambia`:
- si se pasa de alto, sus piezas se encogen por igual, lo justo (hasta 65 %);
- si le sobra más de un tercio, crecen (hasta 130 %);
- si ni así cabe, se puede desplazar (último recurso: hay que repartirla).
Una tabla por partes usa el zoom de su parte más alta, para que la letra no cambie entre partes.

**Teclas.** → y ← (o Avance y Retroceso de página, lo que manda un control de presentaciones)
cambian de pantalla; ↑ y ↓ no, porque son de los controles: un desplegable, una lista. Una
tecla que un control ya atendió no llega al modo tele. Se sale con «Salir», Esc o P. La
pantalla completa es un extra: si el navegador la quita (Esc en la Mac; en el iPad, el
teclado o un gesto), la proyección sigue y los controles ofrecen «Pantalla completa».

**Pasos dentro de una pantalla.** El reto y las tablas por partes exponen
`__pasos.siguiente()` y `__pasos.anterior()`: la flecha les pregunta primero a ellos. Al
llegar de regreso (←) a una tabla por partes se ve la última parte.

**Eventos.** La pantalla que llega recibe `tercial:diapositiva` (con `detail.direccion`) y su
escena vuelve a empezar; la que se va recibe `tercial:sale`.

**Letra en la tele.** Párrafos 2u, notas 1.6u, pies de figura 1.5u, etiquetas al menos 1.2u.
Una pieza nueva con letra propia (un texto que explica una escena, una etiqueta mono) lleva su
regla en `leccion.css`; si no, se queda con los 11–13 px de la lectura.

## La tele dice lo básico

Gil explica y resuelve en el pizarrón; la tele acompaña. Los alumnos la ven desde el fondo del
salón, y una pantalla con párrafos hace que pierdan el interés. La muestra es Despejes.

- **Una pantalla, una idea.** La idea va en una frase, la fórmula o la figura en grande y, si
  acaso, un apoyo corto: unas 30 palabras de prosa como máximo. El reto y «Tu tarea» no cambian.
- **Lo largo queda para la lectura.** La versión corta va con `data-solo-proyeccion` y lo largo,
  con `data-solo-lectura`. Dentro de una frase: `<span data-solo-lectura>…</span><span
  data-solo-proyeccion>…</span>`. La lectura no cambia ni un pixel.
- **Ejemplos.** Se proyecta sólo el problema. La respuesta va al final, en
  `<div class="tele-respuesta" data-solo-proyeccion data-revela>`, y aparece con → cuando el
  grupo ya lo resolvió. En el primer ejemplo, los tres pasos (Datos, Unidades y Fórmula) van ahí mismo,
  en una `.tele-pasos`: solos, en una pantalla aparte, no se entendían. Si ese ejemplo ya trae un dibujo
  grande, se quedan aparte: juntarlos encogía el dibujo a menos de la mitad.
- **Una trampa por pantalla.** Si no cabe con lo demás, va en una pantalla anidada:
  `<div data-diapositiva="una" data-solo-proyeccion>`.
- **Las figuras se quedan.** Una escena que ya explica algo no se recorta: se recorta la prosa
  que la rodea.

**Notación de pizarrón.** Lo que no se lee de un vistazo, se pierde; recortar palabras no basta
si lo que queda es una tira de símbolos.
- Una ecuación por renglón.
- Los datos llevan nombre: «m = 12», nunca «con 12».
- Las fracciones van apiladas (`.fr`, con `.fr__n` y `.fr__d`), con un solo signo de división.
- Cada cuenta llega a su resultado. En una comprobación, «sí» o «no» al final (`.tele-veredicto`).

**La letra de las cuentas.** En la tele, las cuentas van con `--tele-cuenta` (IBM Plex Sans):
cifras sin adornos y griegas de verdad. Fraunces no trae ρ, Δ ni Ω, y su 3 y su 4 se leen mal de
lejos. Vale también para los textos de las escenas con cifras: su regla va en el CSS de la
lección (o de la materia), sólo en `html[data-proyeccion] .es-proyectada`. Una escena que mide
su texto (`getComputedTextLength`) se arma otra vez al llegar a su pantalla y al recibir
`tercial:sale`, un instante después, cuando la página ya volvió a la lectura (así lo hace
`escenas-despejes.js`).

**Las piezas** (`leccion.css`, sólo en la tele):

| Pieza | Para qué |
|---|---|
| `.tele-idea` con `__frase` y `__apoyo` | La idea en una frase y su apoyo |
| `.tele-formulas` (`__rotulo`, `__flecha`) | Fórmulas en grande, alineadas en la flecha: rótulo · antes → después |
| `.tele-contraste` (`__marca`, `__mal`, `__bien`) | Así no / así sí: lo malo en gris, sin tachar (la raya se come los signos menos) |
| `.tele-pizarron` (`__columna`, `__rotulo`, `__pregunta`, `__mal`) | Columnas con una ecuación por renglón: inventa / prueba |
| `.tele-veredicto` (`--no`) | «sí» o «no» al final del renglón |
| `.tele-respuesta` + `data-revela` | El recuadro punteado que espera la respuesta y se llena con → |

**La tele llena** (`tele-figuras.css`; en Matemáticas, `matematicas.css`). Una pieza con `--crece` se agranda hasta
llenar la pantalla o hasta que su letra mida eso, en u; `--crece: initial` lo cancela. El título nunca cambia de
tamaño, y la frase no se encoge con la cuenta. Si ocupa dos renglones, salen parejos y casi nunca
acaban en «la» o «de»: lo hacen `text-wrap: balance` y `ata()`, en `leccion.js`, sin poner `&nbsp;` a mano. `ata()`
decide ya con el tamaño final, y no ata si hiciera falta otro renglón. Para que quepa mejor:

| Clase | Para qué |
|---|---|
| `dibujo-ancho`, en una pantalla «dos» | Un dibujo de 1.8 de ancho por 1 de alto, o más: va debajo de su frase, con todo lo ancho |
| `escena-lado`, en una animación con «Repetir» | Un dibujo casi cuadrado (menos de 1.75 por 1): la frase va a su izquierda y el dibujo tiene todo el alto |
| `tabla-acostada`, en una tabla | Pocos datos cortos: cada renglón pasa a ser una columna, y la letra sale mucho más grande |
| `tele-barra`, en una celda, con `--v` y `--de` | Una barra junto al número, para comparar de un vistazo |
| `tele-formulas--fila` | Fórmulas cortas y altas, con fracciones: una junto a la otra, con su rótulo arriba |
| `tele-formulas--letras` | «Las letras de hoy»: cada letra en grande y su nombre abajo |
| `tal-cual`, dentro de un rótulo en mayúsculas | Una unidad, una variable o una letra griega se queda como es: kg no es KG, «G no es g» no puede salir «G NO ES G», y θ en mayúscula parece un cero |

## Dibujos que se mueven

Lo que se entiende moviéndolo, se mueve con el dedo: un asa (el círculo hueco) cambia el dibujo y,
en la misma pantalla, lo que vale cada cosa. Antes de dibujar se escribe la idea visual de la
lección (`producto.md`).

```html
<svg data-pieza="prisma" data-o='{"angulo":40}' role="group" aria-label="…"></svg>
<p>Se desvía <span data-dice="desvio"></span></p>
```

La pieza `prisma` vive en `piezas-<lección>.js`; su contrato completo está al principio de
`piezas.js` (y el de Matemáticas, en `moviles.js`). Lo que siempre se cumple:

- **Su estado son datos** (`{ angulo: 40 }`): con eso se vuelve a dibujar, se mide y viaja al espejo.
- **Tres tamaños:** `caja(modo)` da el suyo en `tele`, `lee` y `cel`. En el celular la letra no se
  encoge: el dibujo se acomoda de otra manera.
- **El asa se detiene en valores que se calculan a mano**, y también se mueve con las flechas.
- **Si algo se mueve solo, lo hace una vez**, al llegar a su pantalla, y se detiene en cuanto
  alguien toma el dibujo. Con «reducir movimiento», no se mueve.
- **`"fijo": true`** es el mismo dibujo, quieto: acompaña a una cuenta.
- **Todos los archivos de la lección piden `piezas.js` con la misma etiqueta `?v=`**; si no,
  el navegador carga dos motores.
- **Un archivo que cambia lleva otra etiqueta `?v=` en cada lugar que lo carga.** `npm run revisar` avisa si
  falta, y `node tools/revisar-versiones.mjs --pon <versión>` la escribe.
- **La letra de un dibujo vale lo mismo que la de la página:** al menos 13 px en 1280 × 720.
- **Un brillo es un degradado radial**, no `filter: blur()`: Safari no lo aplica adentro de un `<svg>` y
  deja un círculo parejo. Un `<filter>` de SVG sí funciona.

**Con imágenes.** Van en `<materia>/img/` como WebP, sin texto y de menos de 200 KB. Las pone el
código (`crea('image', …)` de `piezas.js`), y encima van las flechas, los números y lo que se
calcula. En un celular, cada una se pide cuando su dibujo está por verse: la que sólo sale en la tele
no le cuesta datos a nadie. En una compu se piden todas al terminar de cargar, para poder imprimir.

## Cierre de la lección

En la tele, la lección termina con dos pantallas:

1. **Reto relámpago.** Cuatro preguntas de opción múltiple con cronómetro. El grupo contesta
   en voz alta (A, B, C o D); la flecha revela la respuesta con su «porque» y luego pasa a la
   siguiente pregunta.
2. **Tu tarea.** El QR descarga directo el PDF de la tarea (`…/output/pdf/tarea-<lección>.pdf`).

El reto puede generar preguntas nuevas cada vez, con los generadores de la práctica
(fundamentos):

```html
<aside class="reto" data-diapositiva="reto" data-solo-proyeccion aria-label="Reto relámpago"
  data-reto='{"segundos": 20, "cuantas": 4, "nivel": 2, "generadores": ["signos-suma", "signos-mul"]}'></aside>
```

o traerlas escritas (Química), en un JSON dentro del reto:

```html
<aside class="reto" data-diapositiva="reto" data-solo-proyeccion aria-label="Reto relámpago" data-reto>
  <script type="application/json">
    {"segundos": 30, "preguntas": [
      {"pregunta": "…", "opciones": ["…", "…", "…", "…"], "correcta": 2, "porque": "…"}
    ]}
  </script>
</aside>
```

El tiempo por pregunta va de 20 a 30 segundos, según lo que haya que pensar:
- 20 para una cuenta de un paso (Signos);
- 25 para una cuenta corta (Potencias, Conversiones);
- 30 para leer una gráfica, factorizar o hacer dos pasos de cuenta mental (Gráficas, Despejes).

Las preguntas escritas de Química usan 30.

Al escribir un reto:
- cuatro preguntas: la idea central, reconocer un ejemplo, aplicar, y una trampa que la
  lección advierte;
- pregunta de hasta 120 caracteres, opciones de hasta 45, «porque» de hasta 170;
- los distractores son errores reales; la respuesta correcta cambia de letra;
- ninguna pregunta repite un ejercicio de la tarea ni adelanta su respuesta;
- se permiten `<sub>`, `<sup>`, `<strong>` y `<em>`.

## Tipografía

- Una operación dentro de un párrafo va en `<span class="expresion">`, que no se parte.
- El número y su unidad se unen con un espacio que no se rompe: «5 m», «15 m/s». En la
  práctica de Física lo hace `juntar()`; en las páginas y las tareas, un paso automático
  sobre el texto (sin tocar los SVG).

## La práctica sin fin

```html
<div data-sin-fin data-clave="matematicas:signos" data-tanda="10" data-modos='[
  {"id":"suma","nombre":"Sumas y restas","generadores":["signos-suma"]}, …]'></div>
```

Con `data-tanda="10"` la práctica va en tandas de 10: marcador «Ejercicio N de 10 · X bien ·
tu mejor tanda» y, al final, la calificación, los errores con su respuesta correcta y «Otra
tanda».

Cada generador devuelve `{ enunciado, correcta, opciones: [{ val, ok, err }], meta }`:
- las opciones falsas son errores reales, y cada una explica el suyo;
- `meta.pasos` se abre al fallar;
- `meta.texto` marca las preguntas de frase, que van en letra más chica.

Antes de publicar un generador, se prueba con miles de ejercicios al azar. Se revisa que:
- la opción correcta valga lo que dice;
- las cuatro opciones sean distintas;
- no haya guion en vez de signo menos.

## El código QR

Va dentro del SVG, con un margen de 4 módulos, y apunta al PDF de la tarea. Se genera con
el paquete `qrcode` en nivel M. Antes de pegarlo se comprueba leyéndolo con el lector
de macOS (Core Image) desde una captura de la tele, en claro y en oscuro.

## Tarea y clave

- La tarea pública va en `examenes-pdf/tarea-<lección>.html` y su PDF en `output/pdf/`.
- Usa `exam-pdf--fundamentos`, en coñac, el color por omisión.
- Ninguna cuenta de la tarea puede aparecer resuelta en la lección, en la práctica ni en el reto,
  ni en la lección pareja de la otra materia: las dos de una semana comparten temas (Fracciones
  resolvía «3/4 h = 45 min», que estaba en la tarea de Conversiones).
- Una tarea con fracciones apiladas trae sus estilos `.fr` en su propio `<style>`:
  `tarea-print.css` todavía no los tiene.
- La clave nunca entra al repositorio: se arma fuera y queda en
  `~/Documents/Respuestas - <Tema>.pdf`.

## Color

Los fundamentos son de prepa y de universidad. La página toma el color del nivel desde
el que se llegó: `prepa.html` y `uni.html` guardan `tercial-nivel` en el navegador. Sin
ese dato, el acento es coñac, el de la universidad. Química ECOEMS es de prepa: terracota.

## Revisión

Tres pasos, en este orden. Lo automático dice si algo está roto; no dice si se entiende.

1. **`npm run leccion -- <materia>/<lección> --hojas <carpeta>`** abre la lección de verdad y la
   usa: que cada pantalla quepa, que la letra se lea, que cada dibujo recorra todos sus estados sin
   letreros encimados ni tapados, que cada asa siga al dedo, que el iPad y la tele se vean iguales y
   que en el celular no pese de más. Lo que es así a propósito se anota en
   `tools/revisar-leccion.config.json`, con su motivo.
2. **Mirarla.** `--hojas` deja todas las pantallas en tres láminas (clara, oscura y los dibujos en
   celular y al leer). ¿Se entiende sin leer? ¿Hay un hueco? ¿Algo atraviesa algo? ¿El dibujo dice
   lo mismo que la cuenta?
3. **La física y las cuentas, con números**, en varios momentos del movimiento. No a ojo.

Además:
- Una pantalla que baja de 70 % de zoom se reparte: una pieza a su propia pantalla, una tabla por
  partes, dos columnas.
- La lectura no cambia, salvo lo que se cambió a propósito.
- Antes de publicar, `npm run revisar` sobre todo el sitio, en una copia limpia.

## Siguiente semana

1. Escribe la idea visual de la lección. Después, copia la última de la misma materia y cambia el
   contenido: la página, sus dibujos (`piezas-<lección>.js`) y sus estilos (`<lección>.css`).
2. Escribe los generadores en `assets/js/ejercicios-<lección>.js` y pruébalos con miles de
   ejercicios al azar.
3. Arma el cierre: el reto y «Tu tarea» con su QR, comprobado.
4. Haz la tarea y su clave, y revisa que no repita nada de las dos lecciones de la semana.
5. Cuando las dos lecciones de la semana estén listas, ábrela en las dos casas
   (`matematicas/index.html` y `fisica/index.html`):
   - la tarjeta pasa a `ruta__semana--lista`;
   - su tema se vuelve liga a la lección;
   - en la frase puente, el nombre de la lección pareja se vuelve liga;
   - «Próximamente» cambia a «Lección · práctica · tarea»;
   - la cuenta sube («N de 8 listas»).
   - en las lecciones de la semana anterior, «Semana N →» lleva a la nueva: a la derecha del renglón de «← Física» y en el
     pie, con el nombre completo. `npm run revisar:reglas` avisa si falta o si lleva a otra.
6. Haz la revisión completa.
