// MOCK: superficie A2UI ficticia, como la que devolvería una herramienta del agente.
import { idCatalogoLara } from "../../domain/A2ui";

export function superficieEjemplo(surfaceId: string): unknown[] {
  const version = "1.0";
  return [
    { version, createSurface: { surfaceId, catalogId: idCatalogoLara } },
    {
      version,
      updateDataModel: {
        surfaceId,
        path: "/",
        value: {
          filas: [
            { categoria: "Despensa", total: 1200 },
            { categoria: "Transporte", total: 450 },
          ],
          serie: [
            { label: "Despensa", value: 1200 },
            { label: "Transporte", value: 450 },
          ],
        },
      },
    },
    {
      version,
      updateComponents: {
        surfaceId,
        components: [
          { id: "root", component: "Card", child: "columna" },
          { id: "columna", component: "Column", children: ["total", "grafica", "tabla", "boton"] },
          { id: "total", component: "Indicator", label: "Gasto de ejemplo del mes", value: "$1,650.00", status: "ok" },
          { id: "grafica", component: "Chart", title: "Por categoría", data: { "@path": "/serie" } },
          {
            id: "tabla",
            component: "Table",
            caption: "Detalle de ejemplo (MXN)",
            columns: [
              { key: "categoria", label: "Categoría" },
              { key: "total", label: "Total" },
            ],
            rows: { "@path": "/filas" },
          },
          {
            id: "boton",
            component: "Button",
            label: "Ver próximos pagos",
            action: { event: { name: "enviar_mensaje", context: { texto: "¿Cuáles son mis próximos pagos?" } } },
          },
        ],
      },
    },
  ];
}
