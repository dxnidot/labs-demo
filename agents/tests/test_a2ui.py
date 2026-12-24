"""Pruebas de las superficies A2UI que devuelven las consultas de finanzas."""

from __future__ import annotations

import json
from pathlib import Path

from orquestador.a2ui import con_superficie, superficie_calendario, superficie_resumen

# El mismo archivo lo valida Lara contra su catálogo (a2uiAgente.test.ts).
_FIXTURE = (
    Path(__file__).resolve().parents[2]
    / "apps/lara-web/src/ui/a2ui/__fixtures__/a2ui-agente.json"
)
_RESUMEN = [
    {"categoria": "Despensa", "tipo": "GASTO", "moneda": "MXN", "total": 1200.5},
    {"categoria": "Transporte", "tipo": "GASTO", "moneda": "MXN", "total": 450},
    {"categoria": "Suscripciones", "tipo": "GASTO", "moneda": "USD", "total": 10},
    {"categoria": "Sueldo", "tipo": "INGRESO", "moneda": "MXN", "total": 9000},
]
_CALENDARIO = [{"fecha": "2026-12-28", "tipo": "PAGO", "alias": "Tarjeta de prueba"}]


def _componentes(mensajes: list) -> dict:
    return {c["id"]: c for c in mensajes[2]["updateComponents"]["components"]}


def test_las_superficies_coinciden_con_el_contrato_que_valida_lara() -> None:
    esperado = json.loads(_FIXTURE.read_text(encoding="utf-8"))

    assert superficie_resumen("2026-12", _RESUMEN) == esperado["resumen"]
    assert superficie_calendario("2026-12-24", _CALENDARIO) == esperado["calendario"]


def test_los_totales_no_mezclan_monedas_ni_ingresos() -> None:
    componentes = _componentes(superficie_resumen("2026-12", _RESUMEN))

    assert componentes["totalMXN"]["value"] == "$1,650.50"
    assert componentes["totalUSD"]["value"] == "$10.00"


def test_solo_se_adjunta_a_consultas_correctas_con_filas() -> None:
    for resultado in (
        {"status": "error", "mensaje": "x"},
        {"status": "success", "data": []},
        {"status": "success", "data": None},
    ):
        assert con_superficie(resultado, superficie_resumen, "2026-12") is resultado

    con_filas = con_superficie(
        {"status": "success", "data": _CALENDARIO}, superficie_calendario, "2026-12-24"
    )
    assert con_filas["data"] == _CALENDARIO
    assert con_filas["a2ui"][0]["createSurface"]["surfaceId"] == "calendario-2026-12-24"
