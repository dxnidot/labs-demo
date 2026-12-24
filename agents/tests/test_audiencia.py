"""Pruebas de la validación de audiencia del token.

Autor: Daniel Tovar
Desde: 2026-12-24
"""

from __future__ import annotations

import asyncio
import time

import pytest
from authlib.jose import JsonWebKey, jwt

from orquestador.auth import InvalidBearerToken, TokenVerifier

_ISSUER = "https://issuer.invalid/realms/prueba"
_AUDIENCIA = "api-prueba"
_CLAVE = JsonWebKey.generate_key("RSA", 2048, is_private=True)


def _verificar(audiencia: object) -> str:
    claims = {"iss": _ISSUER, "sub": "usuario-a", "exp": int(time.time()) + 60}
    if audiencia is not None:
        claims["aud"] = audiencia
    token = jwt.encode({"alg": "RS256"}, claims, _CLAVE).decode()
    verificador = TokenVerifier(issuer=_ISSUER, audience=_AUDIENCIA)

    async def claves() -> object:
        return JsonWebKey.import_key_set({"keys": [_CLAVE.as_dict()]})

    verificador._fetch_key_set = claves
    return asyncio.run(verificador.verify(token)).subject


@pytest.mark.parametrize("audiencia", [_AUDIENCIA, ["otra-api", _AUDIENCIA]])
def test_acepta_un_token_para_esta_api(audiencia: object) -> None:
    assert _verificar(audiencia) == "usuario-a"


@pytest.mark.parametrize("audiencia", [None, "otra-api", ["otra-api"], ""])
def test_rechaza_un_token_para_otra_api(audiencia: object) -> None:
    with pytest.raises(InvalidBearerToken):
        _verificar(audiencia)
