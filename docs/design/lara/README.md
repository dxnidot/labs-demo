# Lara · Guía de UI para `lara-web`

Referencia de diseño para construir Lara (`apps/lara-web`, React + Vite + Tailwind).
La referencia visual y de medidas es la maqueta interactiva `maqueta/index.html` (ábrela en el navegador; un solo archivo legible). Si la maqueta y este texto no coinciden, **manda la maqueta**. Las decisiones y pendientes vigentes están en [`../../notas-temporales.md`](../../notas-temporales.md).

> Todos los datos de la maqueta son ficticios. La maqueta solo es diseño: no se conecta a nada.

## Cómo usar esta guía

- No la cargues completa en cada tarea: pasa solo lo necesario más la parte de la maqueta que se va a construir.
- Construye **una pantalla por tarea**. Antes de empezar, compara con su equivalente en la maqueta y lista las diferencias.
- Los tokens van en `apps/lara-web/src/index.css` una sola vez; los componentes usan solo tokens semánticos.

## Dirección de diseño

- **Tarjetas de vidrio** sobre fondo con degradado. Barra izquierda y chat de Lara a la derecha.
- **Color principal: Grafito.** Modo Claro, Oscuro o Sistema.
- **Color y modo** se eligen en el menú del nombre (abajo a la izquierda), junto con Configuración y Ayuda; también se le pueden pedir a Lara. Hay colores diseñados, colores generados y un color libre con tono Pastel, Normal o Intenso. Todo se ajusta solo para cumplir contraste.
- **Íconos:** usar muchos. Las tarjetas llevan ícono genérico y color, nunca nombres ni logos de bancos (repo público). Los logos reales, si se usan, serían archivos locales ignorados por Git.
- **Movimiento:** CSS, duraciones cortas, respeto a `prefers-reduced-motion`.

## Estructura de la app

- **Barra izquierda:** buscador arriba, secciones, favoritos con estrella y el menú del nombre abajo. Se oculta con un botón; oculta, se abre al pasar el mouse.
- **Barra inferior:** solo aparece si hay favoritos.
- **Chat de Lara:**
  - Se arrastra desde el título para acoplarlo a la derecha o abajo, y el borde cambia su tamaño.
  - Pantalla completa deja solo barra y chat; el otro botón lo oculta.
  - En ventana angosta pasa abajo solo.
- **Tarjetas** del Inicio, Finanzas y Calendario: se arrastran (también con teclado) y Lara las acomoda por texto.
- **Roles:** vienen de Keycloak. El catálogo de tarjetas A2UI es solo para administrador.

## Pantallas (ver la maqueta)

| Pantalla | Contenido |
| --- | --- |
| Inicio | Tarjetas reordenables: resumen, próximo pago, calendario, atajos. |
| Finanzas | Selector Mes, Año y Todo (de por vida). Resumen, categorías, movimientos. |
| Calendario | Cortes, pagos y pagos a meses: ◆ sin intereses, ▲ con interés, insignia A o B por tarjeta. Botón de Google Calendar con estado. |
| Documentos | Lista, visor y chat al lado. PDF con zoom; Markdown con Vista previa, Código o Dividido (íconos con tooltip) y copiar. |
| Contabilidad | Boceto descriptivo con opciones y «Me interesa». Sin decidir. |
| Chat de Lara | Conversación; eventos del agente como separador; salida siempre como texto. |

Por diseñar: Login, estados (cargando, vacío, error, sin permiso), catálogo A2UI (administrador) y móvil.

## Tokens

La fuente de verdad son los tokens de `apps/lara-web/src/index.css`. Esta guía solo fija los principios.

- **Tema:** cada token semántico se define una vez con `light-dark()`. `data-theme="claro" | "oscuro"` en `<html>` lo fuerza; sin él sigue el sistema. La preferencia se guarda en `lara.tema`.
- **Color:** el color de la persona cambia los acentos; los fondos y textos mantienen el contraste.
- **Contraste:** texto >= 4.5:1, controles y estados >= 3:1 en ambos temas (`src/contraste.test.ts`). Un color decorativo con menos contraste siempre va con etiqueta de texto.
- **Estados:** nunca solo con color. Siempre texto y forma: círculo lleno (ok), rombo (warn), anillo hueco (danger). Se evita rojo/verde a propósito por daltonismo.
- **Componentes:** solo tokens semánticos, sin valores arbitrarios (`text-[13px]`, `rounded-[10px]`) ni escalas crudas; lo verifica `src/tokens.test.ts`.

### Tipografía

- Interfaz: **Manrope** por defecto; **IBM Plex Sans** e **IBM Plex Mono** como opciones, con `data-font` en `<html>` y la clave `lara.fuente`.
- Datos técnicos (••••, puertos, ids, tokens): siempre la fuente monoespaciada del sistema.
- Fechas, montos y porcentajes: fuente de la interfaz con cifras tabulares (utilidad `num`).
- Fuentes servidas desde el repo con Fontsource; sin Google Fonts en ejecución.
- Tamaños: usar la escala de tokens `text-label`, `text-compact`, `text-body`, `text-heading`, `text-brand`, `text-stat`, `text-title`, `text-hero`, `text-display`. Cortes: `shell:` 760px y `wide:` 1180px; por debajo de 900px la barra queda en solo íconos.

### Medidas

Las medidas exactas están en el CSS de la maqueta. Reglas generales: área táctil mínima de 44px en la navegación; por debajo de 900px la barra izquierda (196px) queda en 68px con solo íconos; por debajo de 760px pasa a menú desplegable y las cuadrículas van a una columna; barras de desplazamiento ocultas sin quitar el desplazamiento.

## Reglas para implementar

- Arquitectura hexagonal ligera: `AuthPort`, `AgentePort` y un puerto por fuente de datos de cada vista.
- Tokens solo en memoria. `localStorage` solo para `lara.fuente` y `lara.tema`, con `try/catch` y valor por defecto. La maqueta usa otra clave solo para demostrar; en la app real el resto de preferencias (color, widgets, favoritos, posición del chat) irá al backend (`/preferencias`).
- Datos de relleno: un único composition root (`src/infrastructure/composition.ts`) elige adaptadores. Con `VITE_USE_MOCKS=true` usa los mocks de `src/infrastructure/mocks/` (ficticios, solo en memoria, marcados `// MOCK`) y se ve una pill «MOCK». Copia `apps/lara-web/.env.example` a `.env.local` (ignorado por Git).
- Finanzas: datos en `kc-finanzas`; al LLM solo llegan resultados calculados. Qué falta de backend: ver `docs/notas-temporales.md`.
- Nunca `innerHTML` ni `dangerouslySetInnerHTML` con datos de la API o del agente; el Markdown se renderiza con un parser que limpia.
- Botones reales (`<button>`, `<a>`), `aria-label` en los de solo ícono, contraste AA.
- Estados comunes: carga con esqueletos (quietos con `prefers-reduced-motion`) y aviso `role="status"`; vacío con una frase clara; error con `role="alert"` y botón **Reintentar**.
