# KIPUGIA v2 | Identidad corporativa oficial

Estándar aprobado para KIPUGIA v2. La identidad se aplica en las 12 páginas y guía el trabajo futuro. La versión desplegada para revisión es local y permanece separada de la web original.

**Personalidad:** confiable, precisa e innovadora.  
**Estilo:** minimalista, tecnológico y corporativo.  
**Tipografía:** Sora.  
**Eslogan:** Tecnología que conecta y transforma.

## Paleta oficial

| Color | Token primitivo | Valor |
| --- | --- | --- |
| Azul corporativo | `--brand-corporate-blue` | `#071B49` |
| Azul tecnológico | `--brand-technology-blue` | `#087BC1` |
| Cian | `--brand-cyan` | `#00C7D9` |
| Verde turquesa | `--brand-turquoise` | `#00CBA5` |
| Blanco | `--brand-white` | `#FFFFFF` |

Los componentes consumen los roles semánticos de `sitio/assets/css/tokens.css`. Los valores oficiales aparecen una vez como primitivas. Los derivados se reservan para superficies, texto secundario, contraste de enlaces, foco y separadores. Las hojas base, de componentes y de secciones consumen estos tokens. Los nuevos valores cromáticos se registran y justifican aquí antes de incorporarlos.

## Aplicación semántica

| Elemento | Regla |
| --- | --- |
| Fondos | Cabecera, escenas oscuras y bandas de marca en azul corporativo. Blanco en contenido y azul casi blanco en zonas de lectura. Los módulos sobre azul se elevan con un azul derivado más claro. |
| Texto | Azul corporativo en fondos claros y blanco en fondos oscuros. El texto de apoyo usa tonos derivados de azul. El azul tecnológico puede destacar un titular grande sobre superficie clara. |
| Botones | La acción primaria usa azul tecnológico con texto blanco. El estado hover usa un azul más oscuro. En cabecera, el botón secundario conserva texto blanco y un borde visible sobre azul corporativo. |
| Enlaces y foco | En fondos claros, azul reforzado `#00629E` con subrayado en textos o estados hover. En fondos oscuros, texto blanco y foco cian. El foco en fondos claros usa el azul reforzado. |
| Bordes | Separadores tenues para jerarquía visual. Los controles tienen un borde más contrastado cuando el contorno comunica su estado o su límite. |
| Ilustraciones | Azul corporativo y tecnológico para estructura, blanco y metal neutro para legibilidad y relieve. Cian para conexión activa; turquesa para un punto de llegada, cierre o confirmación. Se conservan los nombres y las formas para que el significado no dependa del color. |
| Movimiento | Cian identifica el tramo que se activa. Turquesa identifica el estado alcanzado o la señal que recorre un tramo seleccionado. Las etiquetas y las formas comunican ambos estados con movimiento reducido. [MOTION.md](MOTION.md) define los tiempos, las secuencias y su aplicación. |

## Contraste de referencia

- Blanco sobre azul corporativo: **16,64:1**.
- Blanco sobre azul tecnológico, para el botón primario: **4,55:1**.
- Azul reforzado sobre blanco: **6,48:1**; sobre la superficie clara `#F3F7FC`: **6,02:1**.
- Cian sobre azul corporativo: **8,06:1**. Turquesa sobre azul corporativo: **7,99:1**.
- Cian y turquesa sobre blanco quedan reservados para detalles decorativos. Cuando una señal comunica un estado, se usa una base contrastante y una etiqueta o una forma diferenciada.

## Aplicación en KIPUGIA v2

- `plantillas/base.html` comparte logo, eslogan, navegación y contacto entre las 12 páginas. El generador toma el color de tema de la primitiva azul corporativo.
- `plantillas/inicio.html` compone el hero y las cuatro líneas. `plantillas/visuales/` contiene los iconos de acceso asociados por identificador. El texto de cada línea sigue en el catálogo JSON.
- `sitio/assets/img/direccion-artistica/` contiene el mapa de operación y las cuatro láminas conceptuales de la etapa 07. El generador inserta los SVG en el HTML para que compartan Sora y puedan identificarse sus capas de interfaces, trayectorias y estados.
- Las diez fichas reutilizan la misma plantilla. En móvil, la introducción tiene un encuadre más compacto. La aclaración orientativa precede a los indicadores comerciales.
