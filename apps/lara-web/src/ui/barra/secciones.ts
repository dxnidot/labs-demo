import type { LucideIcon } from "lucide-react";
import type { SeccionFavorita } from "../../domain/PreferenciasUi";

export interface Subseccion {
  etiqueta: string;
  ruta: string;
  icono: LucideIcon;
  /** Texto corto que sustituye al ícono en la barra de solo íconos (dos entradas comparten ícono). */
  sigla?: string;
}

export interface Seccion {
  etiqueta: string;
  ruta: string;
  icono: LucideIcon;
  favorito?: SeccionFavorita;
  hijos?: Subseccion[];
  onClick?: () => void;
}

export interface GrupoSecciones {
  titulo?: string;
  items: Seccion[];
}

/** La sección está activa en su propia ruta o en la de cualquiera de sus subsecciones. */
export function seccionActiva(seccion: Seccion, ruta: string): boolean {
  return seccion.ruta === ruta || (seccion.hijos?.some((hijo) => hijo.ruta === ruta) ?? false);
}
