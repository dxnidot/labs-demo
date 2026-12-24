import { createComponentImplementation } from "@a2ui/react";
import { Catalog } from "@a2ui/web_core";
import { CommonSchemas } from "@a2ui/web_core/v1_0";
import { z } from "zod";
import { idCatalogoLara } from "../../domain/A2ui";
import { EstadoVacio } from "../components/EstadoVacio";
import { Button } from "../components/Button";
import { PuntoEstado } from "../components/PuntoEstado";
import { formatearCelda, leerFilas, leerPuntos } from "./datos";

const Tarjeta = createComponentImplementation(
  { name: "Card", schema: z.object({ child: CommonSchemas.Child }).strict() },
  ({ props, buildChild }) => (
    <div className="flex min-w-0 flex-col gap-2 rounded-card border border-border bg-surface-hover p-3">
      <span className="self-end rounded-pill bg-accent px-2 text-label font-bold text-accent-ink">A2UI</span>
      {props.child && buildChild(props.child)}
    </div>
  ),
);

const Columna = createComponentImplementation(
  { name: "Column", schema: z.object({ children: CommonSchemas.ChildList }).strict() },
  ({ props, buildChild }) => (
    <div className="flex min-w-0 flex-col gap-3">
      {Array.isArray(props.children) &&
        props.children.map((hijo) =>
          typeof hijo === "string" ? buildChild(hijo) : buildChild(hijo.id, hijo.basePath),
        )}
    </div>
  ),
);

const Texto = createComponentImplementation(
  { name: "Text", schema: z.object({ text: CommonSchemas.DynamicString }).strict() },
  ({ props }) => <p className="m-0 whitespace-pre-wrap break-words">{props.text}</p>,
);

const Tabla = createComponentImplementation(
  {
    name: "Table",
    schema: z
      .object({
        caption: CommonSchemas.DynamicString,
        columns: z.array(z.object({ key: z.string(), label: z.string() }).strict()).min(1),
        rows: CommonSchemas.DynamicValue,
      })
      .strict(),
  },
  ({ props }) => {
    const filas = leerFilas(props.rows);
    const columnas = props.columns ?? [];
    if (filas.length === 0) {
      return <EstadoVacio mensaje={`${props.caption}: sin filas que mostrar.`} />;
    }
    return (
      <div className="overflow-x-auto">
        <table className="num w-full border-collapse text-left text-sm">
          <caption className="pb-2 text-left font-semibold">{props.caption}</caption>
          <thead>
            <tr>
              {columnas.map((columna) => (
                <th className="border-b border-border px-3 py-2 font-medium" key={columna.key} scope="col">
                  {columna.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas.map((fila, indice) => (
              <tr key={indice}>
                {columnas.map((columna) => (
                  <td className="border-b border-divider px-3 py-2" key={columna.key}>
                    {formatearCelda(fila[columna.key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  },
);

const Grafica = createComponentImplementation(
  {
    name: "Chart",
    schema: z.object({ title: CommonSchemas.DynamicString, data: CommonSchemas.DynamicValue }).strict(),
  },
  ({ props }) => {
    const puntos = leerPuntos(props.data);
    const maximo = Math.max(0, ...puntos.map((punto) => punto.value));
    if (puntos.length === 0) {
      return <EstadoVacio mensaje={`${props.title}: sin datos que graficar.`} />;
    }
    return (
      <figure className="m-0 flex min-w-0 flex-col gap-2">
        <figcaption className="text-sm font-semibold">{props.title}</figcaption>
        <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
          {puntos.map((punto, indice) => (
            <li className="flex flex-col gap-1" key={indice}>
              <span className="flex justify-between gap-3">
                <span className="min-w-0 break-words">{punto.label}</span>
                <span className="num">{formatearCelda(punto.value)}</span>
              </span>
              <svg aria-hidden="true" className="h-2 w-full">
                <rect
                  className="fill-chart-1"
                  height="100%"
                  rx="4"
                  width={`${maximo === 0 ? 0 : (punto.value / maximo) * 100}%`}
                />
              </svg>
            </li>
          ))}
        </ul>
      </figure>
    );
  },
);

const Indicador = createComponentImplementation(
  {
    name: "Indicator",
    schema: z
      .object({
        label: CommonSchemas.DynamicString,
        value: CommonSchemas.DynamicString,
        status: z.enum(["ok", "warn", "danger"]).optional(),
      })
      .strict(),
  },
  ({ props }) => (
    <div className="flex flex-col gap-1">
      <span className="text-compact text-muted-foreground">{props.label}</span>
      <span className="num flex items-center gap-2 text-stat font-semibold">
        {props.status && <PuntoEstado estado={props.status} />}
        {props.value}
      </span>
    </div>
  ),
);

const Boton = createComponentImplementation(
  {
    name: "Button",
    schema: z
      .object({
        label: CommonSchemas.DynamicString,
        action: CommonSchemas.Action,
        variant: z.enum(["primary", "ghost"]).optional(),
      })
      .strict(),
  },
  ({ props }) => (
    <Button className="self-start" onClick={() => props.action?.()} type="button" variant={props.variant}>
      {props.label}
    </Button>
  ),
);

/**
 * Catálogo A2UI de Lara: los componentes que el agente puede pedir, pintados con los tokens propios.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export const catalogoLara = new Catalog(idCatalogoLara, "1.0", [
  Tarjeta,
  Columna,
  Texto,
  Tabla,
  Grafica,
  Indicador,
  Boton,
]);
