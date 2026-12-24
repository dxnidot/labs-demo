import type { LucideIcon } from "lucide-react";
import type { SeccionFavorita } from "../../domain/PreferenciasUi";

export interface Destino {
  etiqueta: string;
  ruta: string;
  icono: LucideIcon;
}

export interface Seccion extends Destino {
  favorito?: SeccionFavorita;
  /** Rutas internas que también marcan la sección como activa. */
  prefijo?: string;
}

export function seccionActiva(seccion: Seccion, ruta: string): boolean {
  return seccion.ruta === ruta || (seccion.prefijo !== undefined && ruta.startsWith(seccion.prefijo));
}
