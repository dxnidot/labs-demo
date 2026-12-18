import { herramientasConfig, type PermisoHerramienta } from "../domain/catalogoLab";
import { EstadoVacio } from "./components/EstadoVacio";
import { PageLayout } from "./components/PageLayout";
import { Pill, type PillTone } from "./components/Pill";

const tonoPermiso: Record<PermisoHerramienta, PillTone> = {
  permitida: "ok",
  "solo lectura": "accent",
  "escritura con confirmación": "warn",
};

/**
 * Pantalla "Herramientas MCP": function tools del orquestador y finanzas desde la configuración estática.
 * @author Daniel Tovar
 * @since 2026-09-30
 * @modified Daniel Tovar 2026-09-30 Sobre PageLayout (encabezado fijo, único scroll) y corte responsive a 980px.
 * @modified Daniel Tovar 2026-10-10 Catálogo importado de domain/catalogoLab.
 * @modified Daniel Tovar 2026-10-10 Vacío sin jerga.
 */
export function HerramientasPage() {
  return (
    <PageLayout
      subtitulo="Lo que el orquestador y sus agentes pueden hacer."
      titulo="Herramientas MCP"
    >
      <div className="overflow-x-auto rounded-card border border-border">
        <table className="w-full min-w-120 border-collapse text-compact">
          <thead>
            <tr>
              {["herramienta", "origen", "permiso"].map((columna) => (
                <th
                  className="border-b border-border bg-surface px-3.5 py-2.5 text-left font-medium text-muted-foreground"
                  key={columna}
                  scope="col"
                >
                  {columna}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {herramientasConfig.map((herramienta) => (
              <tr key={herramienta.nombre}>
                <td className="border-b border-border px-3.5 py-3 font-mono text-text-2">
                  {herramienta.nombre}
                </td>
                <td className="border-b border-border px-3.5 py-3 text-text-2">{herramienta.origen}</td>
                <td className="border-b border-border px-3.5 py-3">
                  <Pill tone={tonoPermiso[herramienta.permiso]}>{herramienta.permiso}</Pill>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <EstadoVacio mensaje="Las herramientas MCP de archivos aún no están conectadas; arriba se listan las que ya existen." />
    </PageLayout>
  );
}
