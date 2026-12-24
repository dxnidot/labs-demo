import { useState } from "react";
import { Search } from "lucide-react";
import { Dialog } from "radix-ui";
import { Link, useNavigate } from "react-router";
import { claseFocoInterno } from "../components/foco";
import { useFocoDevuelto } from "../useFocoDevuelto";
import type { GrupoSecciones } from "./secciones";

interface BuscadorSeccionesProps {
  abierto: boolean;
  grupos: GrupoSecciones[];
  onCerrar: () => void;
  focoAlternativo: () => HTMLElement | null;
}

function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

function Resultados({ grupos, onCerrar }: Pick<BuscadorSeccionesProps, "grupos" | "onCerrar">) {
  // Se monta al abrir: la búsqueda empieza vacía cada vez.
  const [texto, setTexto] = useState("");
  const navigate = useNavigate();
  const resultados = grupos
    .flatMap((grupo) => grupo.items)
    .flatMap((seccion) => [seccion, ...(seccion.hijos ?? [])])
    .filter((seccion) => normalizar(seccion.etiqueta).includes(normalizar(texto.trim())));

  return (
    <>
      <form
        className="flex items-center gap-2 rounded-pill border border-border-control px-3"
        onSubmit={(evento) => {
          evento.preventDefault();
          if (resultados[0]) {
            navigate(resultados[0].ruta);
            onCerrar();
          }
        }}
      >
        <Search aria-hidden="true" className="size-4 text-text-2" />
        <input
          aria-label="Buscar sección"
          className="min-h-11 min-w-0 flex-1 bg-transparent text-body outline-none"
          onChange={(evento) => setTexto(evento.target.value)}
          placeholder="Buscar sección…"
          type="search"
          value={texto}
        />
      </form>
      <ul className="m-0 flex min-h-0 list-none flex-col gap-0.5 overflow-y-auto p-0">
        {resultados.map((seccion) => (
          <li key={seccion.ruta}>
            <Link
              className={`flex min-h-11 items-center gap-2.5 rounded-pill px-3 text-sm hover:bg-surface-hover ${claseFocoInterno}`}
              onClick={onCerrar}
              to={seccion.ruta}
            >
              <seccion.icono aria-hidden="true" className="size-4" strokeWidth={1.9} />
              {seccion.etiqueta}
            </Link>
          </li>
        ))}
      </ul>
      {resultados.length === 0 && (
        <p className="m-0 px-3 text-sm text-text-2" role="status">
          Ninguna sección coincide.
        </p>
      )}
    </>
  );
}

/**
 * Buscador de secciones (⌘K): filtra la navegación; Enter abre el primer resultado.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function BuscadorSecciones({ abierto, grupos, onCerrar, focoAlternativo }: BuscadorSeccionesProps) {
  const foco = useFocoDevuelto(focoAlternativo);
  return (
    <Dialog.Root onOpenChange={(siguiente) => !siguiente && onCerrar()} open={abierto}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <Dialog.Content
          {...foco.propiedades}
          aria-describedby={undefined}
          className="fixed left-1/2 top-20 z-50 flex max-h-3/4 w-11/12 max-w-100 -translate-x-1/2 flex-col gap-2 rounded-card border border-border bg-surface p-3 text-text shadow-pop"
        >
          <Dialog.Title className="sr-only">Buscar</Dialog.Title>
          <Resultados grupos={grupos} onCerrar={onCerrar} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
