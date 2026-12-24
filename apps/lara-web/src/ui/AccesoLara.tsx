import type { Ref } from "react";
import { claseFoco } from "./components/foco";
import { LaraLogo } from "./components/LaraLogo";

/**
 * Botón flotante «Lara» de la maqueta: vuelve a abrir el chat cuando está oculto.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function AccesoLara({ onAbrir, botonRef }: { onAbrir: () => void; botonRef?: Ref<HTMLButtonElement> }) {
  return (
    <button
      className={`mb-3 mt-1 flex min-h-11 shrink-0 items-center gap-2 rounded-pill bg-accent px-4 text-sm font-bold text-accent-ink shadow-pop hover:bg-accent-hover ${claseFoco}`}
      onClick={onAbrir}
      ref={botonRef}
      type="button"
    >
      <LaraLogo className="" tamano={16} />
      Lara
    </button>
  );
}
