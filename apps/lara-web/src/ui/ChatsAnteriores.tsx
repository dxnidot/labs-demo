import { useState } from "react";
import { History, SquarePen } from "lucide-react";
import { Popover } from "radix-ui";
import { AvisoCarga, Esqueleto } from "./components/Esqueleto";
import { claseFoco, claseFocoInterno } from "./components/foco";
import { useChatSessions } from "./useChatSessions";

const claseBoton = `inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-pill border border-border bg-glass px-3 text-sm font-semibold hover:bg-surface-hover ${claseFoco}`;

function Historial({ onElegir }: { onElegir: (sessionId: string) => void }) {
  const { activeSessionId, historyError, isLoadingHistory, refreshSessions, sessions } = useChatSessions();
  return (
    <nav aria-label="Historial de chats" className="flex min-h-0 flex-col gap-0.5 overflow-y-auto">
      {isLoadingHistory && <AvisoCarga texto="Cargando conversaciones…" />}
      {sessions.map((session) => (
        <button
          aria-current={session.id === activeSessionId ? "page" : undefined}
          className={`min-h-11 shrink-0 truncate rounded-pill px-3 text-left text-sm hover:bg-surface-hover aria-[current=page]:bg-surface-active aria-[current=page]:font-bold ${claseFocoInterno}`}
          key={session.id}
          onClick={() => onElegir(session.id)}
          type="button"
        >
          {session.titulo}
        </button>
      ))}
      {!isLoadingHistory && sessions.length === 0 && (
        <p className="m-0 px-3 py-2 text-xs text-text-2">Aún no hay conversaciones.</p>
      )}
      {historyError && (
        <div className="flex flex-col items-start gap-1 px-3 py-2">
          <p className="m-0 text-xs text-danger" role="alert">
            {historyError}
          </p>
          <button
            className="inline-flex min-h-11 items-center text-xs text-accent-text underline"
            onClick={() => void refreshSessions().catch(() => undefined)}
            type="button"
          >
            Reintentar
          </button>
        </div>
      )}
      {isLoadingHistory && sessions.length === 0 && (
        <div aria-hidden="true" className="flex flex-col gap-2 px-3 py-2">
          <Esqueleto className="h-3.5 w-4/5" />
          <Esqueleto className="h-3.5 w-3/5" />
        </div>
      )}
    </nav>
  );
}

/**
 * Chat nuevo y chats anteriores, en la cabecera del chat mientras no existe el panel.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function ChatsAnteriores({ onNuevo }: { onNuevo: () => void }) {
  const { selectSession, setActiveSessionId } = useChatSessions();
  const [abierto, setAbierto] = useState(false);

  return (
    <div className="flex shrink-0 items-center gap-2">
      <button
        aria-label="Nuevo chat"
        className={claseBoton}
        onClick={() => {
          setActiveSessionId(null);
          onNuevo();
        }}
        type="button"
      >
        <SquarePen aria-hidden="true" className="size-4" strokeWidth={1.9} />
        <span className="max-shell:sr-only">Nuevo chat</span>
      </button>
      <Popover.Root onOpenChange={setAbierto} open={abierto}>
        <Popover.Trigger asChild>
          <button aria-label="Chats anteriores" className={claseBoton} type="button">
            <History aria-hidden="true" className="size-4" strokeWidth={1.9} />
            <span className="max-shell:sr-only">Anteriores</span>
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align="end"
            aria-label="Chats anteriores"
            className="z-50 flex max-h-(--radix-popover-content-available-height) w-72 flex-col rounded-card border border-border bg-surface p-2 text-text shadow-pop"
            collisionPadding={8}
            sideOffset={6}
          >
            <Historial
              onElegir={(sessionId) => {
                selectSession(sessionId);
                setAbierto(false);
              }}
            />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
