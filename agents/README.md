# Orquestador de agentes

## Arranque

Desde `agents/`, con el entorno virtual activo y `orquestador/.env` completo:

```bash
python -m uvicorn --factory orquestador.api:create_app --host 127.0.0.1 --port 8010
```

Arranca siempre con `create_app`, no con `adk api_server` ni `adk web`: la autenticación y los controles de acceso viven en `create_app`. Las herramientas financieras rechazan las solicitudes que no pasaron por ella.

## Pruebas

```bash
python -m pytest
```

## Pendientes de seguridad

| Pendiente | Mitigación actual | Qué falta |
| --- | --- | --- |
| Secreto del cliente `finanzas-agent` | Solo en los `.env` locales, ignorados por Git; el realm lo toma de una variable de entorno. | Definir dónde se guarda fuera del equipo local y cada cuánto se rota. |
| Audiencia del token en `kc-finanzas` | El orquestador ya exige la audiencia (`KEYCLOAK_AUDIENCE`). | Añadir en el client `finanzas-agent` un mapper de audiencia para `kc-finanzas` y configurar `kc-finanzas` para exigirla. Toca el realm y `kc-finanzas`. |
