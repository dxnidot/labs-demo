import { Link, useLocation } from "react-router";
import { claseFoco } from "./components/foco";
import { LaraLogo } from "./components/LaraLogo";

const rutasDeChat = ["/chat", "/finanzas/chat"];

/**
 * Botón «Lara» de la maqueta: abre el chat (el de Finanzas dentro de Finanzas); no se muestra en el chat.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function AccesoLara({ finanzas }: { finanzas: boolean }) {
  const { pathname } = useLocation();
  if (rutasDeChat.includes(pathname)) {
    return null;
  }
  const deFinanzas = finanzas && pathname.startsWith("/finanzas/");
  return (
    <Link
      className={`mb-3 mt-1 flex min-h-11 shrink-0 items-center gap-2 rounded-pill bg-accent px-4 text-sm font-bold text-accent-ink shadow-pop hover:bg-accent-hover ${claseFoco}`}
      to={deFinanzas ? "/finanzas/chat" : "/chat"}
    >
      <LaraLogo className="" tamano={16} />
      Lara
    </Link>
  );
}
