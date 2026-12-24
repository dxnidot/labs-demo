"""Arma superficies A2UI v1.0 para Lara a partir de datos ya filtrados para el modelo.

El código decide la interfaz y calcula los totales; el modelo no escribe JSON.

Autor: Daniel Tovar
Desde: 2026-12-24
"""

from __future__ import annotations

from typing import Any

_VERSION = "1.0"
_CATALOGO = "lara:catalogo/v1"


def _superficie(
    surface_id: str, componentes: list[dict[str, Any]], datos: dict[str, Any]
) -> list[dict[str, Any]]:
    """Envuelve los componentes en una tarjeta y devuelve los tres mensajes del protocolo."""
    raiz = [
        {"id": "root", "component": "Card", "child": "columna"},
        {
            "id": "columna",
            "component": "Column",
            "children": [componente["id"] for componente in componentes],
        },
    ]
    return [
        {
            "version": _VERSION,
            "createSurface": {"surfaceId": surface_id, "catalogId": _CATALOGO},
        },
        {
            "version": _VERSION,
            "updateDataModel": {"surfaceId": surface_id, "path": "/", "value": datos},
        },
        {
            "version": _VERSION,
            "updateComponents": {"surfaceId": surface_id, "components": raiz + componentes},
        },
    ]


def _tabla(caption: str, columnas: dict[str, str]) -> dict[str, Any]:
    return {
        "id": "tabla",
        "component": "Table",
        "caption": caption,
        "columns": [{"key": key, "label": label} for key, label in columnas.items()],
        "rows": {"@path": "/filas"},
    }


def _boton(etiqueta: str, texto: str) -> dict[str, Any]:
    """Botón que envía un mensaje al chat como si lo escribiera la persona."""
    return {
        "id": "boton",
        "component": "Button",
        "label": etiqueta,
        "action": {"event": {"name": "enviar_mensaje", "context": {"texto": texto}}},
    }


def _es_monto(valor: Any) -> bool:
    return isinstance(valor, (int, float)) and not isinstance(valor, bool)


def superficie_resumen(periodo: str, filas: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Resumen mensual: gasto total y gráfica por moneda, más el detalle completo."""
    gastos: dict[str, list[dict[str, Any]]] = {}
    for fila in filas:
        if fila.get("tipo") == "GASTO" and _es_monto(fila.get("total")):
            gastos.setdefault(str(fila.get("moneda")), []).append(fila)

    componentes: list[dict[str, Any]] = []
    datos: dict[str, Any] = {"filas": filas}
    for moneda, propias in sorted(gastos.items()):
        total = sum(fila["total"] for fila in propias)
        datos[f"serie{moneda}"] = [
            {"label": str(fila.get("categoria")), "value": fila["total"]} for fila in propias
        ]
        componentes.append(
            {
                "id": f"total{moneda}",
                "component": "Indicator",
                "label": f"Gasto de {periodo} ({moneda})",
                "value": f"${total:,.2f}",
            }
        )
        componentes.append(
            {
                "id": f"grafica{moneda}",
                "component": "Chart",
                "title": f"Gasto por categoría ({moneda})",
                "data": {"@path": f"/serie{moneda}"},
            }
        )

    componentes.append(
        _tabla(
            f"Detalle de {periodo}",
            {"categoria": "Categoría", "tipo": "Tipo", "moneda": "Moneda", "total": "Total"},
        )
    )
    componentes.append(_boton("Ver próximos pagos", "¿Cuáles son mis próximos pagos?"))
    return _superficie(f"resumen-{periodo}", componentes, datos)


def superficie_calendario(desde: str, eventos: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Calendario de cortes y pagos en una tabla."""
    componentes = [
        _tabla(
            f"Cortes y pagos desde {desde}",
            {"fecha": "Fecha", "tipo": "Tipo", "alias": "Tarjeta"},
        )
    ]
    return _superficie(f"calendario-{desde}", componentes, {"filas": eventos})


def con_superficie(
    resultado: dict[str, Any], construir: Any, referencia: str
) -> dict[str, Any]:
    """Añade ``a2ui`` a una consulta correcta que trajo filas; si no, la deja igual."""
    filas = resultado.get("data")
    if resultado.get("status") != "success" or not isinstance(filas, list) or not filas:
        return resultado
    return {**resultado, "a2ui": construir(referencia, filas)}
