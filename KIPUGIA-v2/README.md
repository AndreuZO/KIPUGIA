# KIPUGIA v2

Versión corporativa aislada. Su estructura y contenido se basan en el prototipo aprobado y en el Catálogo de Soluciones de KIPUGIA.

## Generar y abrir

Con Python 3, desde esta carpeta:

```powershell
python scripts/render.py
python -m http.server 5501 --bind 127.0.0.1 --directory sitio
```

La salida ya generada está en `sitio/`. Se puede abrir en [localhost:5501](http://localhost:5501/) o abrir `sitio/index.html` localmente. No requiere npm, dependencias de Python ni conexiones externas para cargar el sitio. WhatsApp se abre solo al accionar el enlace de contacto.

## Identidad corporativa

[DESIGN.md](DESIGN.md) define la paleta oficial, el eslogan y los roles de color. Los valores que usa la web se centralizan en `sitio/assets/css/tokens.css`. La cabecera se mantiene en una sola plantilla.

## Editar el contenido

- `contenido/catalogo.json` reúne las líneas, las integraciones, el número de contacto del catálogo y los datos de las diez fichas.
- `plantillas/` define la base, el inicio, el directorio, la ficha y el bloque de contacto. Los gráficos de portada y de las líneas viven en `sitio/assets/img/direccion-artistica/`. Los cambios en contenido o plantillas se reflejan al ejecutar el generador.
- Cada industria usa `plantillas/industria.html`. Su entrada en el catálogo reúne el título y el texto alternativo de la ilustración. Los archivos WebP de 480 y 960 px se guardan en `sitio/assets/img/industrias/` con el slug de la ficha.
- `sitio/assets/css/` separa tokens, estilos base, componentes y secciones. `sitio/assets/js/navegacion.js` controla el cierre del menú móvil.
- `contenido/demostraciones.json` reúne los estados y datos ficticios de los recorridos. `scripts/experiencias.py` genera el mapa de integraciones y reutiliza la plantilla `plantillas/demostracion.html` para los tres simuladores.
- Las 30 cifras de las fichas se presentan como metas de referencia a 90 días, con la aclaración del catálogo.

## Alcance

El entorno incluye tres demostraciones interactivas con datos ficticios, navegación por las diez industrias y contacto por el WhatsApp del catálogo. Solo el enlace de contacto abre WhatsApp. Los simuladores funcionan en el navegador y mantienen su estado durante la visita. El correo queda pendiente de confirmación. El sistema de movimiento de la web está descrito en [MOTION.md](MOTION.md). La salida conserva `noindex` y `robots.txt` con bloqueo de rastreo porque esta entrega es para revisión local.
