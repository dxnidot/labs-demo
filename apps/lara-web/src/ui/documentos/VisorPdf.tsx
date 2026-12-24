import type { PaginaDocumento } from "../../domain/Documento";

/**
 * Hoja simulada de un PDF; el zoom cambia su ancho y su tipografía.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function VisorPdf({ pagina, zoom }: { pagina: PaginaDocumento; zoom: number }) {
  return (
    <div className="min-h-0 flex-1 overflow-auto rounded-inner bg-surface-active p-3 sm:p-4" tabIndex={0} role="region" aria-label="Vista del documento">
      <article
        className="mx-auto w-full rounded-sm bg-paper p-6 text-paper-ink shadow-pop sm:p-9"
        style={{ maxWidth: `${Math.round(620 * zoom)}px`, fontSize: `${12.5 * zoom}px` }}
      >
        <p className="m-0 uppercase tracking-label text-paper-muted">{pagina.antetitulo}</p>
        <h2 className="m-0 text-heading font-bold">{pagina.titulo}</h2>
        <p className="m-0 text-paper-muted">{pagina.subtitulo}</p>
        <table className="mt-3.5 w-full border-collapse text-left">
          <thead>
            <tr>
              <th className="border-b border-paper-line py-1.5 pr-2" scope="col">Fecha</th>
              <th className="border-b border-paper-line py-1.5 pr-2" scope="col">Concepto</th>
              <th className="border-b border-paper-line py-1.5 text-right" scope="col">Importe</th>
            </tr>
          </thead>
          <tbody>
            {pagina.filas.map((fila) => (
              <tr key={`${fila.fecha}-${fila.concepto}`}>
                <td className="border-b border-paper-line py-1.5 pr-2 align-top whitespace-nowrap">{fila.fecha}</td>
                <td className="border-b border-paper-line py-1.5 pr-2">{fila.concepto}</td>
                <td className="num border-b border-paper-line py-1.5 text-right align-top whitespace-nowrap">{fila.importe}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="m-0 mt-3.5 flex flex-col gap-1">
          {pagina.totales.map((total) => (
            <div className="flex justify-between gap-3" key={total.etiqueta}>
              <dt className="text-paper-muted">{total.etiqueta}</dt>
              <dd className="num m-0 font-bold">{total.valor}</dd>
            </div>
          ))}
        </dl>
      </article>
    </div>
  );
}
