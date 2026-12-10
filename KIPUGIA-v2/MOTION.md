# Sistema de movimiento de KIPUGIA v2

El hero muestra el intercambio entre las cuatro líneas de negocio y un núcleo común. Cada lámina técnica explica el orden de los pasos de un flujo conceptual. En las interacciones, el movimiento confirma qué conexión o etapa se seleccionó.

## Tokens

Los tiempos y curvas se centralizan en `sitio/assets/css/movimiento.css`. El módulo `sitio/assets/js/movimiento.js` lee esos tokens desde CSS al iniciarse.

| Propósito | Escritorio | Móvil hasta 700 px | Curva |
| --- | ---: | ---: | --- |
| Respuesta al pulsar o pasar el cursor | 120 ms | 120 ms | `ease` |
| Confirmación en el mapa y las demos | 220 ms | 220 ms | Salida desacelerada |
| Revelación editorial y de capas | 360 ms | 300 ms | Salida desacelerada |
| Activación de un estado | 270 ms | 270 ms | Salida desacelerada |
| Barrido del lector WMS | 470 ms | 400 ms | Aceleración y desaceleración |
| Trazado de conexiones | 400 ms | 330 ms | Salida desacelerada |
| Recorrido de una señal | 420 ms | 360 ms | `linear` |
| Escalonado de módulos | 65 ms | 45 ms | — |
| Pausa entre fases | 270 ms | 235 ms | — |
| Desplazamiento editorial en CSS | 6 px | 3 px | Salida desacelerada |

La curva de entrada es `cubic-bezier(.23, 1, .32, 1)`. La de barrido del lector es `cubic-bezier(.77, 0, .175, 1)`. El cian indica actividad, el turquesa señala avance y el azul de enlace mantiene contraste sobre fondos claros. Las formas y los textos de los estados permanecen visibles en el gráfico final.

## Inventario

| Superficie | Secuencia |
| --- | --- |
| Portada | Se ilumina el circuito del núcleo, se activan los cuatro módulos, se trazan rutas desde el centro, circulan señales de entrada y salida y se confirman los estados. Las capas de activación se superponen a la ilustración completa y legible. Dura hasta 1,82 s en escritorio y 1,51 s en móvil. El título, el texto y los enlaces quedan disponibles desde el inicio. |
| Software logístico | Una línea recorre el código de barras. La señal viaja del lector al inventario, se destaca el lote conceptual y un marcador indica el recorrido hacia picking y despacho. |
| Automatización e IA | Entra la solicitud, se destacan la clasificación y la consulta y las dos ramas muestran los destinos posibles de borrador y revisión. |
| Consultoría | La señal llega a validación y enlaza con el punto de espera. Se destacan el tiempo de ciclo y el retrabajo como indicadores por medir. |
| Soporte y activos TI | Se destaca el identificador, se vincula al registro de custodia y se recorre la línea hasta devolución. |
| Entrada de secciones | Los encabezados editoriales seleccionados tienen un cambio breve de posición y opacidad. Las ilustraciones se activan una vez por visita al entrar en pantalla. |
| Integraciones | La ruta seleccionada es visible de inmediato. Un trazo breve indica por dónde podría circular la información. En móvil recorre la guía vertical y sale por la conexión elegida. El fragmento de URL identifica la selección. |
| Demostraciones | Las tres demos atenúan brevemente el cambio visual de la interfaz ficticia. El texto, el foco, el estado y los controles se actualizan al instante. |
| Controles, enlaces y directorio | Color, subrayado y borde muestran respuesta o selección. Las flechas tienen un desplazamiento breve al pulsar o usar un puntero fino. |

## Accesibilidad y ejecución

- El SVG estático es el estado inicial en HTML y el estado final. Conserva las etiquetas y descripciones de cada flujo conceptual.
- La propiedad `prefers-reduced-motion: reduce` deja los gráficos estáticos. Los estados visuales, los focos y el teclado siguen respondiendo. Cambiar la preferencia durante una secuencia cancela los efectos activos.
- Sin JavaScript se conservan los textos, los gráficos, las seis rutas de integración y la lectura de las trece etapas ficticias. El avance interactivo requiere JavaScript.
- `IntersectionObserver` activa las secuencias al alcanzar el 20 % visible. Salir del área visible cancela la secuencia de portada o de una lámina y deja el gráfico completo. Ocultar la pestaña cancela los efectos activos.
- Las animaciones trabajan principalmente con transformación y opacidad. El trazado usa `stroke-dashoffset` sobre trayectos SVG concretos. Las señales se crean al iniciar la secuencia y se eliminan al terminar o cancelar. Toda secuencia tiene una duración fija.
- El mapa y las demos siguen siendo responsables de su propia lógica. El módulo de movimiento observa sus estados `aria-current` y `hidden`. Cada nueva selección interrumpe el efecto anterior.
- Para agregar una animación, conserva el estado estático como referencia. Asocia el recurso con los tokens existentes, comprueba la versión reducida y prueba la interrupción, la navegación por teclado y el tamaño móvil.
