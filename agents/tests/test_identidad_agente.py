"""Pruebas de que las herramientas financieras actúan solo para la persona del token.

Autor: Daniel Tovar
Desde: 2026-12-24
"""

from __future__ import annotations

from collections.abc import AsyncGenerator, Iterator
from types import SimpleNamespace
from typing import Any
from unittest.mock import Mock

import pytest
from fastapi.testclient import TestClient
from google.adk.models.lite_llm import LiteLlm
from google.adk.models.llm_response import LlmResponse
from google.genai import types

from orquestador import finanzas
from orquestador.api import create_app
from orquestador.auth import AuthenticatedUser
from orquestador.model_router import ModelContext, reset_model_context, set_model_context


@pytest.fixture(name="api_finanzas")
def _api_finanzas(monkeypatch: pytest.MonkeyPatch) -> Mock:
    client = Mock()
    client.get.return_value = {"status": "success", "data": []}
    monkeypatch.setattr(finanzas, "FinanzasApiClient", lambda: client)
    return client


@pytest.fixture(name="token_de_usuario_a")
def _token_de_usuario_a() -> Iterator[None]:
    token = set_model_context(ModelContext(subject="usuario-a", roles=frozenset()))
    yield
    reset_model_context(token)


def _contexto(user_id: str) -> SimpleNamespace:
    return SimpleNamespace(
        session=SimpleNamespace(id="sesion", user_id=user_id, events=[]),
        invocation_id="invocacion",
        state={},
    )


def _usar_herramientas(context: SimpleNamespace) -> list[dict[str, Any]]:
    finanzas._contar_llamada_herramienta(None, {}, context)
    return [
        finanzas.consultar_resumen("2026-12", context),
        finanzas.consultar_calendario("2026-12-01", 30, context),
        finanzas.registrar_movimientos(context),
    ]


@pytest.mark.usefixtures("token_de_usuario_a")
def test_rechaza_una_sesion_de_otra_persona(api_finanzas: Mock) -> None:
    context = _contexto("usuario-b")

    resultados = _usar_herramientas(context)

    assert [resultado["status"] for resultado in resultados] == ["error"] * 3
    assert api_finanzas.method_calls == []
    assert finanzas._PENDING_STATE_KEY not in context.state


def test_rechaza_si_no_hay_token_validado(api_finanzas: Mock) -> None:
    resultados = _usar_herramientas(_contexto("usuario-a"))

    assert [resultado["status"] for resultado in resultados] == ["error"] * 3
    assert api_finanzas.method_calls == []


class _VerificadorFalso:
    async def verify(self, token: str) -> AuthenticatedUser:
        return AuthenticatedUser(subject=token, roles=frozenset())


def _llamada(nombre: str, argumentos: dict[str, Any]) -> types.Part:
    return types.Part(function_call=types.FunctionCall(name=nombre, args=argumentos))


def test_la_identidad_del_token_llega_hasta_la_herramienta(
    monkeypatch: pytest.MonkeyPatch, api_finanzas: Mock
) -> None:
    """Recorre API, ADK y herramienta con un modelo falso: cada persona consulta lo suyo."""
    pasos: list[types.Part] = []

    async def modelo_falso(*_: Any, **__: Any) -> AsyncGenerator[LlmResponse, None]:
        yield LlmResponse(content=types.Content(role="model", parts=[pasos.pop(0)]))

    monkeypatch.setattr(LiteLlm, "generate_content_async", modelo_falso)
    monkeypatch.setenv("ADK_DISABLE_LOCAL_STORAGE", "1")
    cliente = TestClient(create_app(verifier=_VerificadorFalso()))

    for usuario in ("usuario-a", "usuario-b"):
        pasos[:] = [
            _llamada("transfer_to_agent", {"agent_name": "finanzas"}),
            _llamada("consultar_resumen", {"periodo": "2026-12"}),
            types.Part(text="listo"),
        ]
        cabeceras = {"Authorization": f"Bearer {usuario}"}
        sesion = cliente.post(
            f"/apps/orquestador/users/{usuario}/sessions", headers=cabeceras, json={}
        ).json()["id"]

        respuesta = cliente.post(
            "/run_sse",
            headers=cabeceras,
            json={
                "appName": "orquestador",
                "userId": usuario,
                "sessionId": sesion,
                "newMessage": {"role": "user", "parts": [{"text": "resumen"}]},
            },
        )

        assert respuesta.status_code == 200
        assert api_finanzas.get.call_args.args[2] == usuario
