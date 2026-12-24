import type { SesionChat } from "../../domain/SesionChat";
import { AvisoCarga, Esqueleto } from "../components/Esqueleto";
import { claseFocoInterno } from "../components/foco";

export interface RecientesProps {
  activeSessionId: string | null;
  enRutaChat: boolean;
  historyError: string | null;
  isLoadingHistory: boolean;
  onReintentar: () => void;
  onSeleccionar: (id: string) => void;
  sessions: SesionChat[];
}

/**
 * Historial de conversaciones dentro de la barra lateral.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function Recientes(recientes: RecientesProps) {
  return (
    <div className="flex shrink-0 flex-col gap-0.5">
      <div className="flex items-center justify-between px-3 pb-1 pt-3">
        <h2 className="m-0 text-label font-bold tracking-label text-text-2">RECIENTES</h2>
        {recientes.isLoadingHistory && <AvisoCarga texto="Cargando conversaciones…" />}
      </div>
      <nav aria-label="Historial de chats" className="flex flex-col gap-0.5">
        {recientes.sessions.map((session) => {
          const activa = recientes.enRutaChat && session.id === recientes.activeSessionId;
          return (
            <button
              aria-current={activa ? "page" : undefined}
              className={`min-h-11 shrink-0 truncate rounded-pill px-3 text-left text-sm text-text-2 hover:bg-surface-hover aria-[current=page]:bg-surface-active aria-[current=page]:font-bold aria-[current=page]:text-text ${claseFocoInterno}`}
              key={session.id}
              onClick={() => recientes.onSeleccionar(session.id)}
              type="button"
            >
              {session.titulo}
            </button>
          );
        })}
        {!recientes.isLoadingHistory && recientes.sessions.length === 0 && (
          <p className="m-0 px-3 py-2 text-xs text-text-2">Aún no hay conversaciones.</p>
        )}
        {recientes.historyError && (
          <div className="flex flex-col items-start gap-1 px-3 py-2">
            <p className="m-0 text-xs text-danger" role="alert">
              {recientes.historyError}
            </p>
            <button
              className="inline-flex min-h-11 items-center text-xs text-accent-text underline"
              onClick={recientes.onReintentar}
              type="button"
            >
              Reintentar
            </button>
          </div>
        )}
        {recientes.isLoadingHistory && recientes.sessions.length === 0 && (
          <div aria-hidden="true" className="flex flex-col gap-2 px-3 py-2">
            <Esqueleto className="h-3.5 w-4/5" />
            <Esqueleto className="h-3.5 w-3/5" />
          </div>
        )}
      </nav>
    </div>
  );
}
