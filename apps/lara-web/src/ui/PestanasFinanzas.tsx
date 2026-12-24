import { Link, useLocation } from "react-router";
import { claseFocoInterno } from "./components/foco";

const pestanas = [
  { etiqueta: "Resumen", ruta: "/finanzas/resumen", prefijo: "/finanzas/resumen" },
  { etiqueta: "Gastos", ruta: "/finanzas/gastos", prefijo: "/finanzas/gastos" },
  { etiqueta: "Ingresos", ruta: "/finanzas/ingresos", prefijo: "/finanzas/ingresos" },
  { etiqueta: "Tarjetas y pagos", ruta: "/finanzas/tarjetas", prefijo: "/finanzas/tarjetas" },
  { etiqueta: "Inversiones", ruta: "/finanzas/inversiones/mx", prefijo: "/finanzas/inversiones" },
];

/**
 * Accesos a las pantallas de Finanzas, con la forma del selector segmentado de la maqueta.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function PestanasFinanzas() {
  const { pathname } = useLocation();
  return (
    <nav aria-label="Secciones de Finanzas" className="flex min-w-0">
      <ul className="m-0 flex max-w-full list-none gap-0.5 overflow-x-auto rounded-pill border border-border bg-glass p-0.5">
        {pestanas.map((pestana) => (
          <li className="shrink-0" key={pestana.ruta}>
            <Link
              aria-current={pathname.startsWith(pestana.prefijo) ? "page" : undefined}
              className={`flex min-h-11 items-center rounded-pill px-3.5 text-sm font-semibold text-text-2 hover:bg-surface-hover aria-[current=page]:bg-accent aria-[current=page]:text-accent-ink ${claseFocoInterno}`}
              to={pestana.ruta}
            >
              {pestana.etiqueta}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
