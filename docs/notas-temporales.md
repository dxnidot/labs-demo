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

Ya existe: Keycloak (login y roles), `kc-menu` (menú por rol), `kc-finanzas` (movimientos, tarjetas, calendario, resumen y serie mensual, importaciones con preview y confirmar) y `agents/` (Lara, ADK).

| Función de la UI | Estado | Qué haría falta | Dónde encaja |
| --- | --- | --- | --- |
| Resumen por mes | Existe | `resumen-mensual`, `serie-mensual`, `totales-mensuales`. | `kc-finanzas` |
| Resumen por año y de por vida | Extender | Consultas agregadas por periodo y categoría. | `kc-finanzas` |
| Tarjetas | Extender | Ya hay CRUD. Falta color o ícono genérico. | `kc-finanzas` |
| Calendario | Extender | Ya hay `calendario`. Falta incluir mensualidades de pagos a meses. | `kc-finanzas` |
| Pagos a meses | Nuevo | Plan: tarjeta, tipo (sin intereses o con interés), total, meses, mensualidad, mes actual. | `kc-finanzas` |
| Preferencias (color, modo, orden y visibilidad de widgets, favoritos, posición del chat) | Nuevo | `GET/PUT /preferencias` por usuario. **Ventaja:** evita ampliar la excepción de `localStorage`. | `kc-finanzas` o servicio nuevo |
| Importar estados de cuenta | Extender | Ya hay importación con preview. Falta PDF, evitar duplicados y **cola de revisión** antes de confirmar. | `agents/` + `kc-finanzas` |
| Lara configura la pantalla | Nuevo | Tools del agente: cambiar modo y color, mostrar, ocultar y reordenar widgets, navegar. Guardan en `/preferencias`. | `agents/` |
| Google Calendar | Nuevo | OAuth y sincronización de un solo sentido al inicio. Credenciales solo en variables de entorno. Verificar la doc oficial de Google. | servicio nuevo |
| Documentos | Nuevo | Subir, listar, descargar y previsualizar (PDF, Markdown, CSV, imagen). Archivos en `agents/data/` (ignorado por Git). Validar tipo y tamaño. | servicio nuevo |
| Tarjetas A2UI | Nuevo | Contrato JSON por tarjeta (pago, gráfica, formulario) y una acción por botón. Catálogo visible y editable solo con rol administrador. | `agents/` + `kc-menu` |
| Contabilidad (futuro) | Nuevo | Perfil fiscal (sensible, solo local), facturas, conciliación, reglas de categorías, reportes. | por definir |
| App móvil (futuro) | Transversal | Misma API; publicar la especificación OpenAPI. | transversal |

Transversal: usar el `traceId` del contexto, roles desde Keycloak y logs sin datos sensibles.

## 3. Notas para después

- **Selector de color:** resuelto con `RadioGroup` y `Slider` de Radix (paquete `radix-ui`, MIT), dentro de una fila con scroll nativo. Falta probarlo con lector de pantalla y en un teléfono real.
- **Íconos por tarjeta:** usar más íconos en general. Al registrar una tarjeta, detectar el emisor y mostrar su ícono. **Ojo con las reglas del repo público:** no van nombres de bancos ni logos reales. En el repo, íconos genéricos con color; los logos reales serían archivos locales ignorados por Git. Detectar el emisor por los primeros dígitos necesita una tabla de rangos: verificar con fuente oficial.
- **Estados de cuenta:** automatizar su lectura es la base de Finanzas y de Contabilidad. Los reales son sensibles: solo archivos ficticios en el repo.
- **Situación fiscal:** para saber qué se puede facturar hace falta un registro inicial («perfil fiscal»). Lara organiza y recuerda; las reglas fiscales las valida una persona contadora o la fuente oficial, y cada regla indica de dónde salió.
- **Login con el estilo de Lara (Keycloak):** opción elegida: tema propio de Keycloak solo con CSS (`infra/keycloak/themes/lara/login/`, montado como `./themes:/opt/keycloak/themes:ro` y activado con `loginTheme` en el realm `lab`). Descartadas: Keycloakify (dependencia y build extra) y un formulario propio en Lara (Lara vería la contraseña). Antes de implementar, verificar en la doc oficial de Keycloak 26 la estructura del tema y `loginTheme`.
- **Color en el login:** el color solo se cambia dentro de la app; el login no tiene selector. Si se cambió, el login lo muestra en el siguiente inicio. Sin usuario no hay `/preferencias`, así que propuesta: guardar también el color en `localStorage` con la clave `lara.color` (preferencia visual no sensible, con `try/catch` y valor por defecto). Requiere aprobar la excepción en `.github/copilot-instructions.md`. Keycloak es otro origen: el color y el modo tendrían que viajar como parámetros de la redirección (por verificar).
- **Visor de documentos:** el Markdown debe renderizarse con un parser que limpie el contenido (regla: nunca `innerHTML` con datos de API o agente).

## 4. Pendientes de decisión

- Color en el login tras recargar: sigue la propuesta `lara.color` del punto 3, sin aprobar. Hoy se ve Grafito.
- Órdenes de Lara para Inicio y Calendario: hoy solo mueven widgets de Finanzas.
- Estados (cargando, vacío, error, sin permiso), catálogo A2UI (administrador) y móvil siguen sin diseño en la maqueta.

## 5. Pendientes de seguridad

- Arrancar siempre la API del agente con `orquestador.api:create_app`.
- Cliente `finanzas-agent`: definir dónde se guarda su secreto y cada cuánto se rota.
- `kc-finanzas`: añadir la validación de audiencia del token.
- Agente: comprobar `user_id` contra `sub` antes de llamar a `kc-finanzas`.

## 6. Pendientes de la interfaz

- **Chats anteriores y mensajes guardados en el panel:** bloqueados hasta que se integre el cambio previo en `agents/`.
- **Pruebas que faltan:** lector de pantalla, teléfono real y los flujos con el agente y `kc-finanzas` reales. `axe-core` no reporta fallos en las pantallas en modo mock.
- **Historial de órdenes:** las órdenes sobre widgets, modo y color no llegan al agente y no quedan en la conversación guardada.
- **Tipo de cambio del widget Total:** en el mock es fijo y ficticio (17.50). Falta definir el origen real; candidato a verificar: el tipo de cambio que publica Banco de México, consultado desde el backend.
- **Resumen anual y de por vida:** `kc-finanzas` solo calcula meses. Falta un endpoint que, para un año o todo lo registrado y por moneda, devuelva primer mes con datos, ingresos, gastos, «te queda», gasto por categoría y la serie (por mes en un año, por semestre en el total). Hoy solo lo calcula el mock.
- **Pagos a meses:** falta registrar concepto, tarjeta, tipo, mensualidad en curso, plazo, importe y día de cargo.
- **Inicio:** faltan patrimonio, presupuesto mensual y saldo por tarjeta.
- **Presupuesto por categoría:** la maqueta lo muestra, pero no hay presupuestos en el backend; no se inventan cifras.
- **Documentos e inversiones:** no hay servicio ni importador todavía.
