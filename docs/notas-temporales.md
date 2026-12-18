# Notas temporales de Lara (2026-12-18)

Borrador de trabajo. Se reemplaza por la guía visual y el checkpoint cuando se decida.
Maqueta interactiva (solo diseño, datos ficticios): `docs/design/lara/maqueta/index.html` (se abre en el navegador).

## 1. Decisiones de UI ya tomadas

| Tema | Decisión |
| --- | --- |
| Diseño base | Tarjetas de vidrio sobre fondo con degradado, barra izquierda, chat de Lara a la derecha. |
| Color y modo | Color principal: **Grafito**. Modo Claro, Oscuro o Sistema. Se elige en el menú del nombre (abajo a la izquierda) o se le pide a Lara. |
| Colores | 7 diseñados + 8 generados + color libre (tono + Pastel, Normal o Intenso). Todo se ajusta solo para cumplir contraste. |
| Barra izquierda | Se oculta con un botón; oculta, se abre al pasar el mouse. Buscador (⌘K) arriba. Configuración y Ayuda dentro del menú del nombre. |
| Favoritos | Estrella en cada sección. La barra inferior solo aparece si hay favoritos. |
| Chat | Se arrastra del título para dejarlo a la derecha o abajo; el borde cambia su tamaño; pantalla completa deja solo barra y chat. En ventana angosta pasa abajo solo. |
| Tarjetas del inicio | Se arrastran (o con teclado) y Lara las acomoda: «pon el calendario arriba». Mismo arrastre en Finanzas y Calendario. |
| Finanzas | Selector Mes, Año y Todo (de por vida, se llena conforme se registra). |
| Calendario | Cortes, pagos y pagos a meses con distintivo: ◆ meses sin intereses, ▲ a meses con interés, insignia A o B por tarjeta. Botón de Google Calendar (solo diseño). |
| Documentos | Lista + visor + chat al lado. PDF con zoom; Markdown con Vista previa, Código o Dividido (íconos con tooltip). |
| Contabilidad | Solo boceto descriptivo con 6 opciones y «Me interesa». Sin decidir. |

## 2. Backend aproximado (por decidir)

Lo existente se reutiliza: Keycloak (login y roles), `kc-menu` (menú por rol), `kc-finanzas` (PostgreSQL), `agents/` (Lara, ADK).

| Función de la UI | Qué haría falta | Dónde encaja |
| --- | --- | --- |
| Preferencias (color, modo, orden y visibilidad de widgets, favoritos, posición del chat) | `GET/PUT /preferencias` guardado por usuario. **Ventaja:** evita ampliar la excepción de `localStorage`. | `kc-finanzas` o servicio nuevo |
| Resumen por mes, año y de por vida | Consultas agregadas por periodo y categoría. | `kc-finanzas` |
| Tarjetas | Alias, últimos 4 dígitos, color o ícono genérico, día de corte y de pago. | `kc-finanzas` |
| Pagos a meses | Plan: tarjeta, tipo (sin intereses o con interés), total, meses, mensualidad, mes actual. | `kc-finanzas` |
| Calendario | Eventos calculados a partir de tarjetas y planes (corte, pago, mensualidad). | `kc-finanzas` |
| Google Calendar | Autorización OAuth y sincronización de un solo sentido al inicio. Credenciales solo en variables de entorno. Verificar la doc oficial de Google antes de diseñar. | servicio nuevo |
| Documentos | Subir, listar, descargar y previsualizar (PDF, Markdown, CSV, imagen). Archivos en `agents/data/` (ignorado por Git). Validar tipo y tamaño. | servicio nuevo |
| Importar estados de cuenta | Subir archivo, extraer texto, normalizar movimientos, evitar duplicados y dejar una **cola de revisión** antes de confirmar. | `agents/` + `kc-finanzas` |
| Lara configura la pantalla | Herramientas del agente: cambiar modo y color, mostrar, ocultar y reordenar widgets, navegar. Guardan en `/preferencias`. | `agents/` |
| Tarjetas A2UI | Contrato JSON de cada tarjeta (pago, gráfica, formulario) y una acción por botón. El catálogo se ve y edita solo con rol administrador. | `agents/` + `kc-menu` |
| Contabilidad (futuro) | Perfil fiscal (sensible, solo local), facturas y comprobantes, conciliación, reglas de categorías, reportes, automatizaciones. | por definir |
| App móvil (futuro) | Misma API; conviene publicar la especificación OpenAPI. | transversal |

Transversal: usar el `traceId` del contexto, roles desde Keycloak y logs sin datos sensibles.

## 3. Notas para después

- **Selector de color deslizable:** hoy es un `input range` y una fila con scroll hechos a mano. Buscar componentes ya probados (selector de color accesible, carrusel con scroll horizontal) para mejorar teclado, lector de pantalla y táctil. Revisar versión, licencia y doc oficial antes de elegir.
- **Íconos por tarjeta:** usar más íconos en general. Al registrar una tarjeta, detectar el emisor y mostrar su ícono. **Ojo con las reglas del repo público:** no van nombres de bancos ni logos reales. En el repo, íconos genéricos con color; los logos reales serían archivos locales ignorados por Git. Detectar el emisor por los primeros dígitos necesita una tabla de rangos: verificar con fuente oficial.
- **Estados de cuenta:** automatizar su lectura es la base de Finanzas y de Contabilidad. Los reales son sensibles: solo archivos ficticios en el repo.
- **Situación fiscal:** para saber qué se puede facturar hace falta un registro inicial («perfil fiscal»). Lara organiza y recuerda; las reglas fiscales las valida una persona contadora o la fuente oficial, y cada regla indica de dónde salió.
- **Visor de documentos:** el Markdown debe renderizarse con un parser que limpie el contenido (regla: nunca `innerHTML` con datos de API o agente).

## 4. Pendientes de decisión

- La maqueta guarda sus preferencias con `localStorage` (clave `lara.maqueta3`) solo para demostrar. En la app real las reglas solo permiten `lara.fuente` y `lara.tema`; la propuesta es guardarlas en el backend.
- `PRODUCT.md` y `docs/design/lara/README.md` todavía dicen «sobrio». Actualizarlos cuando se confirme la dirección.
- Elegir qué pantalla se construye primero: Finanzas, Calendario o Documentos.
- Pantallas por diseñar: Login, estados (cargando, vacío, error, sin permiso), catálogo A2UI (administrador), móvil.
