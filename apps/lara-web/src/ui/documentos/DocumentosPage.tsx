import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import type { Documento } from "../../domain/Documento";
import { adaptadores } from "../../infrastructure/composition";
import { AvisoCarga, EsqueletoTabla } from "../components/Esqueleto";
import { EstadoError } from "../components/EstadoError";
import { EstadoVacio } from "../components/EstadoVacio";
import { claseFoco, claseFocoInterno } from "../components/foco";
import { PageLayout } from "../components/PageLayout";
import { ControlesMarkdown, ControlZoom } from "./BarraVisor";
import { VisorMarkdown, type ModoVista } from "./VisorMarkdown";
import { VisorPdf } from "./VisorPdf";

function Visor({ documento, onPreguntar }: { documento: Documento; onPreguntar: (nombre: string) => void }) {
  // Se monta por documento: el zoom y el modo empiezan de cero.
  const [zoom, setZoom] = useState(1);
  const [modo, setModo] = useState<ModoVista>("vista");
  return (
    <section
      aria-label={documento.nombre}
      className="flex min-h-120 min-w-0 flex-1 flex-col gap-2 rounded-card border border-border bg-glass p-2.5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <p className="m-0 mr-auto min-w-0 truncate font-bold">{documento.nombre}</p>
        {documento.tipo === "md" ? (
          <ControlesMarkdown contenido={documento.contenido} modo={modo} onCambiar={setModo} />
        ) : (
          <ControlZoom onCambiar={setZoom} zoom={zoom} />
        )}
        <button
          className={`min-h-11 rounded-pill bg-accent px-3.5 text-sm font-bold text-accent-ink hover:bg-accent-hover ${claseFoco}`}
          onClick={() => onPreguntar(documento.nombre)}
          type="button"
        >
          Preguntar a Lara
        </button>
      </div>
      {documento.tipo === "md" ? (
        <VisorMarkdown contenido={documento.contenido} modo={modo} />
      ) : (
        <VisorPdf pagina={documento.pagina} zoom={zoom} />
      )}
    </section>
  );
}

/**
 * Pantalla Documentos de la maqueta: lista y visor (PDF simulado con zoom, o Markdown), con el chat al lado.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function DocumentosPage({ onPreguntar }: { onPreguntar: (nombre: string) => void }) {
  const [documentos, setDocumentos] = useState<Documento[] | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  const [elegido, setElegido] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    setError(null);
    adaptadores.documentos
      .listar()
      .then((lista) => {
        if (activo) {
          setDocumentos(lista);
        }
      })
      .catch((reason: unknown) => {
        if (activo) {
          setError(reason instanceof Error ? reason.message : "No se pudieron cargar los documentos.");
        }
      });
    return () => {
      activo = false;
    };
  }, [intento]);

  const actual = documentos?.find((documento) => documento.id === elegido) ?? documentos?.[0];

  return (
    <PageLayout anchoColumna titulo="Documentos">
      {error && <EstadoError mensaje={error} onReintentar={() => setIntento((n) => n + 1)} />}
      {!error && documentos === undefined && (
        <>
          <AvisoCarga texto="Cargando documentos…" />
          <EsqueletoTabla />
        </>
      )}
      {documentos === null && <EstadoVacio mensaje="Los documentos aún no están disponibles." />}
      {documentos?.length === 0 && <EstadoVacio mensaje="Todavía no hay documentos." />}
      {actual && (
        <div className="flex min-w-0 flex-col gap-3 wide:flex-row">
          <nav aria-label="Lista de documentos" className="flex shrink-0 flex-col gap-1 rounded-card border border-border bg-glass p-2.5 wide:w-52">
            <div className="flex items-center justify-between gap-2 px-1.5 pb-1">
              <h2 className="m-0 text-label font-bold uppercase text-text-2">Documentos</h2>
              <button className="rounded-pill bg-surface-hover px-2 py-1 text-label text-text-2 opacity-60" disabled type="button">
                + Nuevo · pronto
              </button>
            </div>
            {documentos?.map((documento) => (
              <button
                aria-current={documento.id === actual.id ? "true" : undefined}
                className={`flex min-h-11 items-center gap-2.5 rounded-inner p-2 text-left hover:bg-surface-hover aria-[current=true]:bg-accent/20 ${claseFocoInterno}`}
                key={documento.id}
                onClick={() => setElegido(documento.id)}
                type="button"
              >
                <FileText aria-hidden="true" className="size-4.5 shrink-0 text-text-2" strokeWidth={1.9} />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{documento.nombre}</span>
                  <span className="block text-xs text-text-2">{documento.detalle}</span>
                </span>
              </button>
            ))}
          </nav>
          <Visor documento={actual} key={actual.id} onPreguntar={onPreguntar} />
        </div>
      )}
    </PageLayout>
  );
}
