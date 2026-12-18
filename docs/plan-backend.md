# Plan del backend: cuántos microservicios y cómo reutilizar (borrador 2026-12-18)

Borrador para leer con calma. No cambia código. Parte de `docs/notas-temporales.md` §2 (backend aproximado) y de lo que hay hoy en `services/` y `agents/`.

## 1. Recomendación corta

**Pocos servicios, grupos por tema, y una librería común.** No uno por función de la UI.

| # | Servicio | Estado | Qué contiene | Puerto |
| --- | --- | --- | --- | --- |
| 0 | `libs/kc-commons` (librería, no servicio) | Nuevo | Piezas técnicas repetidas: seguridad JWT, `ApiError` y manejador de excepciones, filtro de log con `traceId`, resolución del dueño (`sub`), convenciones de pruebas | — |
| 1 | `kc-menu` → ampliar como **«configuración de la UI»** | Existe | Menú por rol + **preferencias** (color, modo, widgets, favoritos, posición del chat) + **catálogo A2UI** (admin) | 8081 |
| 2 | `kc-finanzas` | Existe | Movimientos, tarjetas, calendario, **pagos a meses**, resúmenes por mes/año/vida, **cola de revisión** de importaciones | 8083 |
| 3 | `kc-documentos` | Nuevo | Subir, listar, descargar, previsualizar; validar tipo y tamaño | 8084 (por confirmar) |
| 4 | `kc-integraciones` | Nuevo, **después** | Google Calendar (OAuth y sincronización de un solo sentido) | 8085 (por confirmar) |
| 5 | `agents/` | Existe | Orquestador y tools de Lara. Se ordena por dentro (ver §4) | 8000 / 8010 |
| — | `kc-contabilidad` | **No empezar** | Perfil fiscal, facturas, conciliación. Sensible y sin decidir | — |

Resultado: **2 servicios nuevos** (`kc-documentos`, `kc-integraciones`) + 1 librería + ordenar lo existente. Hoy hay 3 piezas; quedarían 5 y una librería.

## 2. Por qué esta división (criterio)

Un servicio se separa solo si cumple **al menos uno**:

1. **Datos propios** (su BD o su almacenamiento) que ningún otro toca.
2. **Sensibilidad distinta** (credenciales externas, archivos personales, datos fiscales).
3. **Ciclo de cambio distinto** (cambia por otras razones y a otro ritmo).
4. **Tecnología distinta** (Python para el agente, Java para las APIs).

Y se mantiene junto si comparte dato y razón de cambio. Aplicado:

- **Preferencias en `kc-menu` y no en un servicio nuevo:** son pocas tablas, pertenecen al mismo concepto («qué ve y cómo ve este usuario») y `kc-menu` ya tiene el rol y el JWT. Un servicio solo para 3 endpoints sería más infraestructura que código. El catálogo A2UI (solo admin) cae en el mismo sitio por la misma razón. Si crece, se separa después; el puerto del front no cambia.
- **Documentos aparte de finanzas:** guardan archivos, no filas; tienen otras reglas (tipo, tamaño, antivirus a futuro, almacenamiento) y se usarán también para contabilidad. Finanzas solo guardaría una referencia (`documentoId`).
- **Integraciones aparte:** son las únicas con credenciales de un tercero (OAuth de Google). Aislarlas limita qué servicio tiene secretos y evita que un fallo de Google arrastre a finanzas.
- **Pagos a meses y resúmenes por año/vida en `kc-finanzas`:** es el mismo dato (movimientos, tarjetas) y el mismo dueño. Separarlos obligaría a replicar datos.
- **Contabilidad no se separa todavía:** sin decisión ni modelo, un servicio vacío es deuda.

### Opciones descartadas

| Opción | Por qué no |
| --- | --- |
| Un servicio por pantalla (calendario, preferencias, A2UI…) | Muchos arranques, puertos, BD y pipelines para poco código; el calendario ya sale de `kc-finanzas`. |
| Todo en `kc-finanzas` | Mezcla archivos, credenciales de Google y preferencias con datos financieros; crece sin límite. |
| API Gateway ahora | Es útil con muchos servicios y clientes. Con 4 APIs basta el proxy de Vite en desarrollo. Revisar si aparece la app móvil. |
| Mensajería (colas/eventos) | Todo es consulta y comando directos. Sin necesidad hoy. |

## 3. Cómo evitar servicios con demasiado código

### 3.1 Tamaño y forma (reglas de bolsillo)

- Hexagonal ligera como hoy: `domain/`, `application/ports`, `application/usecases`, `infrastructure/adapters`.
- Un caso de uso = una clase (como ya hace `kc-finanzas`: 62 archivos main, bien separados).
- Señal de alerta para dividir un servicio: más de ~100 clases main, más de una razón de cambio, o dos equipos/ritmos distintos. `kc-finanzas` está en ~62.
- Paquetes **por contexto** dentro del servicio (`movimiento`, `tarjeta`, `pago-a-meses`, `importacion`) para que sacar uno a otro servicio sea mover una carpeta.

### 3.2 `libs/kc-commons` (lo reutilizable hoy)

Hoy hay código técnico duplicado entre `kc-menu` y `kc-finanzas`. Candidatos reales a extraer (confirmados en el repo):

| Pieza | Hoy en | Nota |
| --- | --- | --- |
| Configuración de seguridad JWT (resource server, roles desde Keycloak) | `kc-menu/SecurityConfig` (61 líneas) y `kc-finanzas/SecurityConfig` (28) | Parametrizar el `issuer` y la política de rutas |
| `ApiError` + `ApiExceptionHandler` | `kc-finanzas` | Mismo formato de error en todas las APIs |
| `SolicitudLoggingFilter` (traceId, sin datos sensibles) | `kc-finanzas` (84 líneas) | Cumple la regla de logs del repo |
| `OwnerSubResolver` (sub del JWT como dueño) | `kc-finanzas` | Lo necesitan preferencias, documentos e integraciones |

Reglas de la librería:

- **Solo técnica, nunca dominio.** Nada de `Movimiento` ni `Tarjeta`; si dos servicios comparten una entidad, es señal de que deberían ser uno.
- Se extrae ahora porque llegamos a **tres consumidores** (menú, finanzas, documentos); con dos era prematuro.
- Se versiona y se publica en el repositorio local de Maven (sin registro externo, repo público).
- Cuidar que no obligue a todos los servicios a actualizarse a la vez: cambios compatibles hacia atrás.

### 3.3 Contrato único y reutilizable

- Cada servicio publica **OpenAPI**. Es la base para la app móvil (nota del §2) y para generar o validar los tipos del front.
- Los puertos del front (`FinanzasPort`, `MenuPort`…) siguen siendo la frontera; cada servicio nuevo suma un puerto (`DocumentosPort`, `PreferenciasPort`) con su adaptador HTTP y su mock (`VITE_USE_MOCKS`).
- `PreferenciasVisualesPort` hoy usa `localStorage` (solo `lara.fuente` y `lara.tema`). Con `/preferencias` el adaptador cambia; **la excepción de `localStorage` no se amplía**. Pendiente aparte: el color del login (§5).

## 4. Ordenar `agents/` (Python) para reutilizar tools

`agents/orquestador/finanzas.py` tiene 655 líneas y mezcla cliente HTTP, validaciones, flujo de confirmación y tools. Con más tools (preferencias, documentos, calendario) crecería sin freno. Propuesta:

```
agents/
  comun/            # reutilizable por todos los agentes/tools
    api_client.py     # cliente HTTP base (token del usuario, traceId, timeouts)
    validaciones.py   # _required_text, _validate_day, _validate_iso_date…
    confirmacion.py   # patrón «previsualizar → confirmar» (_write_or_preview y afines)
    identidad.py      # _tool_identity y control de llamadas
  finanzas/         # tools de finanzas (cliente propio de kc-finanzas)
  preferencias/     # tools de «Lara configura la pantalla»
  documentos/       # tools de documentos
  orquestador/      # enrutamiento y modelos (agent.py, model_router.py, api.py, auth.py)
```

Cada carpeta nueva (agente o grupo de tools) = un cliente fino + tools; lo repetido vive en `comun/`. Se hace como refactor **sin cambiar comportamiento**, con los tests actuales (`test_finanzas.py`, `test_api.py`, `test_model_router.py`) como red.

## 5. Orden de trabajo propuesto (cada paso entrega algo usable)

| Paso | Qué | Servicio | Por qué en este orden |
| --- | --- | --- | --- |
| 0 | Extraer `kc-commons` y usarla en `kc-menu` y `kc-finanzas` | libs, 2 servicios | Antes de crear el tercero; sin cambio funcional |
| 1 | `GET/PUT /preferencias` | `kc-menu` | Quita la dependencia de `localStorage`; pocas líneas |
| 2 | Pagos a meses, resumen por año y de por vida, calendario con mensualidades | `kc-finanzas` | Lo más usado de Finanzas y Calendario |
| 3 | Ordenar `agents/` (`comun/`) | `agents/` | Antes de agregar tools nuevas |
| 4 | Cola de revisión persistente (hoy el preview está en memoria: `InMemoryImportacionPreviewStore`) y PDF | `kc-finanzas` + `agents/` | Base de Finanzas y Contabilidad |
| 5 | `kc-documentos` | nuevo | Visor de documentos de la maqueta |
| 6 | Tools de Lara que configuran la pantalla | `agents/` | Necesita el paso 1 |
| 7 | `kc-integraciones` (Google Calendar) | nuevo | Al final: depende de credenciales y doc de Google |
| 8 | Contabilidad | por decidir | Solo cuando se decida |

El paso a construir primero depende de la pantalla que elijas (pendiente en `notas-temporales.md` §4: Finanzas, Calendario o Documentos). El 0 y el 1 sirven a todas.

## 6. Confirmado / Inferido / Pendiente

**Confirmado (leído en el repo)**
- Servicios, puertos y estructura hexagonal de `kc-menu`, `kc-finanzas` y `agents/` (checkpoint 2026-12-18).
- `SecurityConfig` existe duplicado en `kc-menu` y `kc-finanzas`; filtro de log, `ApiError`, manejador y resolver del dueño solo en `kc-finanzas`.
- `finanzas.py` tiene 655 líneas; el almacén de previews de importación es en memoria.
- El front ya tiene puertos y mocks por servicio.

**Inferido (mi criterio, sin verificar)**
- Que preferencias y A2UI caben bien en `kc-menu`.
- Los umbrales de tamaño (~100 clases).
- Los puertos 8084 y 8085 libres (solo vi los del mapa; 8082 no aparece en uso).

**Pendiente**
- Verificar con la doc oficial y la versión instalada: módulos Maven con Spring Boot 4 (publicar `kc-commons` y consumirla), OAuth de Google Calendar, parser de PDF.
- Decidir: ¿preferencias en `kc-menu` o servicio propio? ¿Renombrar `kc-menu`?
- Decidir el orden (pantalla primero) y si `kc-integraciones` entra al alcance.
- Excepción de `localStorage` para `lara.color` en el login (requiere aprobar cambio en `.github/copilot-instructions.md`).
- Dónde viven los archivos de documentos (`agents/data/` según notas) y política de retención.

## 7. Skills para este trabajo

Ya instalados y útiles aquí:

| Skill | Cuándo |
| --- | --- |
| `verificar-docs-oficiales` | Antes de decidir módulos Maven, OAuth de Google, parser de PDF, Flyway, Keycloak |
| `java21-secure-kraken` y `owasp-top10-2021-review` | Cada endpoint nuevo (control de acceso por dueño, subida de archivos, mass assignment) |
| `sonar-kraken-java` | Al escribir o revisar Java y sus tests antes de commit |
| `checkmarx-sast-triage` | Cuando haya hallazgos SAST |
| `code-review`, `security-review`, `simplify` | Revisar cada paso antes de cerrarlo |
| `claude-api` | Si las tools de Lara pasan a usar la API de Claude directamente |

Sugeridas para crear en `.claude/skills/` (propias del repo, para no repetirse):

1. **`nuevo-microservicio`**: plantilla hexagonal ligera, `kc-commons`, Flyway, OpenAPI, pruebas, `README`, entrada en el mapa del repo y puerto.
2. **`nueva-tool-agente`**: crear tool en `agents/` con `comun/`, patrón previsualizar→confirmar, validaciones y tests.
3. **`nuevo-puerto-front`**: puerto + adaptador HTTP + mock `// MOCK` + selección con `VITE_USE_MOCKS` + prueba.
4. **`contrato-api`**: checklist de endpoint (dueño por `sub`, `ApiError`, OpenAPI, logs sin datos sensibles).
