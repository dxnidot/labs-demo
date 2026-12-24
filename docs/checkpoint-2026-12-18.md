# Checkpoint del proyecto — 2026-12-18

Estado vivo y resumido del lab. Reemplaza al estado anterior (no se acumulan). El historial vive en git.

## Qué es

Lab personal, monorepo público. Lara (front) + finanzas personales con agente, sobre Keycloak como IdP. Alcance recortado el 2026-12-18 a lo que está terminado y se puede demostrar.

| Carpeta | Qué es | Puerto |
| --- | --- | --- |
| `infra/keycloak/` | Keycloak 26 + PostgreSQL, realm `lab` | 8080 |
| `services/kc-menu/` | Spring Boot 4, Java 21, menú por rol vía JWT | 8081 |
| `services/kc-finanzas/` | Spring Boot 4, Java 21, finanzas personales, Postgres propio | 8083 |
| `agents/` | Orquestador ADK (Python) con el agente de finanzas | 8000 / 8010 |
| `apps/lara-web/` | React + Vite + Tailwind 4 + shadcn/ui, login Keycloak | 5173 |
| `scripts/` | `arrancar-lab.ps1`: Lara con mocks, o todo el lab con `-Todo` | — |

## Qué se queda (terminado)

- **Keycloak** como código (`infra/keycloak/import/lab-realm.json`), clients `kc-menu`, `lara-web`, `finanzas-agent`.
- **kc-menu**: valida JWT y arma el menú por rol, con pruebas.
- **kc-finanzas + Finanzas en Lara**: movimientos, tarjetas y calendario, ingresos, inversiones, resumen con totales y serie mensual, chat con importación CSV.
- **Orquestador** con agente de finanzas y enrutamiento de modelos por rol.
- **Lara**: Chat, Estado del lab, Agentes (orquestador y finanzas), Finanzas completa, Apariencia (tema y fuente), modo mock con `VITE_USE_MOCKS=true`.

## A2UI (añadido el 2026-12-24)

- Protocolo v1.0 con `@a2ui/react` 0.17.3, `@a2ui/web_core` 0.19.1 y `zod` 3.25.76 (versiones exactas).
- Catálogo propio `lara:catalogo/v1`: Card, Table, Chart, Indicator, Button, Column y Text (`apps/lara-web/src/ui/a2ui/`).
- El agente lo emite en la respuesta de `consultar_resumen` y `consultar_calendario` (`agents/orquestador/a2ui.py`); el modelo no escribe JSON.
- Contrato compartido: `src/ui/a2ui/__fixtures__/a2ui-agente.json` (lo comprueban `test_a2ui.py` y `a2uiAgente.test.ts`).
- Los botones envían un mensaje al chat; no pueden enviar «Confirmo».
- Pendiente: probar con un LLM y `kc-finanzas` reales; `npm audit` marca `zod` 3 (GHSA-mrhx-c7xc-m3w5), que A2UI exige.

## Qué se quitó el 2026-12-18 (sigue en el historial de git)

- Pantallas de Lara solo con mock: Base de datos, Memoria vectorizada, Herramientas MCP, Menú por rol, Usuarios y roles, Gastos fijos.
- Tarjetas de agentes inexistentes (`calculos-financieros`, `traductor`).
- Memoria vectorizada (pgvector): `infra/memoria/` y `agents/memoria/`, con la dependencia `psycopg`.
- Ramas remotas ya fusionadas y la rama histórica `appmod/java-upgrade-*`.

## Conocido

- Test `AppShell.layout.test.tsx` "Escape lo cierra y devuelve el foco al botón ☰" falla (ya fallaba en `feat/new-front`).
- Un conflicto de tokens entre el puente de shadcn y los de Lara se corrigió en `index.css` (muted, accent, border, chart, sidebar); si se añade un componente nuevo de shadcn con `bg-accent`, usar `bg-surface-active`.
- Si se vuelve a necesitar algo de lo quitado: está en el historial de git antes de este commit.

## Reglas que no cambian

- `localStorage` en Lara: solo `lara.fuente` y `lara.tema`, con `try/catch` y valor por defecto.
- Datos de relleno ficticios, marcados `// MOCK`, seleccionados con `VITE_USE_MOCKS`.
- Nada de secretos, tokens, contraseñas ni datos del autor en el repo (público).
- Keycloak: nunca `docker compose down -v`.
