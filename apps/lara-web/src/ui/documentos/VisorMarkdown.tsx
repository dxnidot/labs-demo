import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

export type ModoVista = "vista" | "codigo" | "dividido";

const componentes: Components = {
  // La página ya tiene su h1: los títulos del documento bajan un nivel.
  h1: ({ children }) => <h2 className="mb-1.5 mt-0 text-brand font-extrabold">{children}</h2>,
  h2: ({ children }) => <h3 className="mb-1 mt-3.5 text-heading font-bold">{children}</h3>,
  ul: ({ children }) => <ul className="my-1 list-disc pl-5">{children}</ul>,
  table: ({ children }) => (
    <div aria-label="Tabla del documento" className="mt-1.5 overflow-x-auto" role="region" tabIndex={0}>
      <table className="w-full border-collapse text-left">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border border-paper-line px-2 py-1">{children}</th>,
  td: ({ children }) => <td className="border border-paper-line px-2 py-1">{children}</td>,
  a: ({ children, href }) => (
    <a className="underline" href={href} rel="noopener noreferrer" target="_blank">
      {children}
    </a>
  ),
  // Sin imágenes remotas: pedirlas revelaría que se abrió el documento.
  img: ({ alt }) => <span>{alt}</span>,
};

/**
 * Markdown en vista previa, código o ambos. El HTML crudo se descarta (skipHtml).
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function VisorMarkdown({ contenido, modo }: { contenido: string; modo: ModoVista }) {
  return (
    <div className={`grid min-h-0 flex-1 gap-2.5 ${modo === "dividido" ? "wide:grid-cols-2" : ""}`}>
      {modo !== "vista" && (
        <pre
          aria-label="Código Markdown"
          className="m-0 overflow-auto whitespace-pre-wrap break-words rounded-inner bg-code p-3.5 font-mono text-xs leading-normal text-code-ink"
          tabIndex={0}
          role="region"
        >
          {contenido}
        </pre>
      )}
      {modo !== "codigo" && (
        <div aria-label="Vista previa" className="overflow-auto rounded-inner bg-paper px-5 py-4 text-paper-ink" role="region" tabIndex={0}>
          <ReactMarkdown components={componentes} remarkPlugins={[remarkGfm]} skipHtml>
            {contenido}
          </ReactMarkdown>
        </div>
      )}
    </div>
  );
}
