"""Pruebas de que cada persona solo accede a sus propias sesiones.

Autor: Daniel
Desde: 2026-12-24
"""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

from orquestador.api import create_app
from orquestador.auth import AuthenticatedUser, InvalidBearerToken

_DUENO = {"Authorization": "Bearer usuario-a"}
_OTRO = {"Authorization": "Bearer usuario-b"}
_SESIONES = "/apps/orquestador/users/usuario-a/sessions"


class _VerificadorFalso:
    """El token es el subject: dos personas sin validar JWT de verdad."""

    async def verify(self, token: str) -> AuthenticatedUser:
        if token not in {"usuario-a", "usuario-b"}:
            raise InvalidBearerToken("Token de prueba desconocido.")
        return AuthenticatedUser(subject=token, roles=frozenset())


@pytest.fixture(name="cliente")
def _cliente(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    # Sesiones en memoria: las pruebas no tocan la base local de desarrollo.
    monkeypatch.setenv("ADK_DISABLE_LOCAL_STORAGE", "1")
    return TestClient(create_app(verifier=_VerificadorFalso()))


@pytest.fixture(name="sesion")
def _sesion(cliente: TestClient) -> str:
    respuesta = cliente.post(_SESIONES, headers=_DUENO, json={"state": {"titulo": "ejemplo"}})
    assert respuesta.status_code == 200
    return respuesta.json()["id"]


def test_solo_el_dueno_lista_sus_sesiones(cliente: TestClient, sesion: str) -> None:
    propia = cliente.get(_SESIONES, headers=_DUENO)
    ajena = cliente.get(_SESIONES, headers=_OTRO)

    assert [item["id"] for item in propia.json()] == [sesion]
    assert ajena.status_code == 403
    assert sesion not in ajena.text


def test_solo_el_dueno_lee_su_sesion(cliente: TestClient, sesion: str) -> None:
    assert cliente.get(f"{_SESIONES}/{sesion}", headers=_DUENO).status_code == 200
    assert cliente.get(f"{_SESIONES}/{sesion}", headers=_OTRO).status_code == 403


def test_solo_el_dueno_edita_su_sesion(cliente: TestClient, sesion: str) -> None:
    ruta = f"{_SESIONES}/{sesion}"

    ajena = cliente.patch(ruta, headers=_OTRO, json={"stateDelta": {"titulo": "cambiado"}})

    assert ajena.status_code == 403
    assert cliente.get(ruta, headers=_DUENO).json()["state"]["titulo"] == "ejemplo"
    assert cliente.patch(ruta, headers=_DUENO, json={"stateDelta": {"titulo": "nuevo"}}).status_code == 200


def test_solo_el_dueno_borra_su_sesion(cliente: TestClient, sesion: str) -> None:
    ruta = f"{_SESIONES}/{sesion}"

    assert cliente.delete(ruta, headers=_OTRO).status_code == 403
    assert cliente.get(ruta, headers=_DUENO).status_code == 200
    assert cliente.delete(ruta, headers=_DUENO).status_code == 200


@pytest.mark.parametrize(
    "metodo,ruta",
    [
        ("POST", _SESIONES),
        ("POST", f"{_SESIONES}/fija"),
        ("GET", f"{_SESIONES}/fija/artifacts"),
        ("PATCH", "/apps/orquestador/users/usuario-a/memory"),
    ],
)
def test_las_demas_rutas_de_usuario_tambien_exigen_ser_el_dueno(
    cliente: TestClient, metodo: str, ruta: str
) -> None:
    assert cliente.request(metodo, ruta, headers=_OTRO, json={}).status_code == 403


@pytest.mark.parametrize("ruta", ["/run", "/run_sse"])
@pytest.mark.parametrize("clave", ["userId", "user_id"])
def test_no_se_ejecuta_el_agente_a_nombre_de_otro(
    cliente: TestClient, sesion: str, ruta: str, clave: str
) -> None:
    cuerpo = {
        "appName": "orquestador",
        "sessionId": sesion,
        clave: "usuario-a",
        "newMessage": {"role": "user", "parts": [{"text": "hola"}]},
    }

    assert cliente.post(ruta, headers=_OTRO, json=cuerpo).status_code == 403


def test_el_cuerpo_del_dueno_llega_completo_a_adk(cliente: TestClient) -> None:
    """Leer el cuerpo en el middleware no debe consumirlo: ADK lo procesa y no halla la sesión."""
    cuerpo = {"appName": "orquestador", "userId": "usuario-a", "sessionId": "no-existe"}

    respuesta = cliente.post("/run", headers=_DUENO, json=cuerpo)

    assert respuesta.status_code == 404


def test_no_hay_canal_websocket(cliente: TestClient, sesion: str) -> None:
    ruta = f"/run_live?app_name=orquestador&user_id=usuario-a&session_id={sesion}"

    with pytest.raises(WebSocketDisconnect), cliente.websocket_connect(ruta, headers=_DUENO):
        pass
