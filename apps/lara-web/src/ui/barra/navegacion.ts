import {
  ArrowDownRight,
  ArrowUpLeft,
  Calendar,
  CreditCard,
  FileText,
  House,
  LayoutDashboard,
  LayoutGrid,
  MessageCircle,
  Network,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { Destino, Seccion } from "./secciones";

interface Permisos {
  finanzas: boolean;
  agentes: boolean;
  admin: boolean;
}

export interface Navegacion {
  /** Entradas de la barra: las de la maqueta. */
  barra: Seccion[];
  /** Entradas del menú del nombre, solo para administración. */
  administracion: Destino[];
  /** Todas las pantallas que la persona puede abrir, para el buscador. */
  destinos: Destino[];
}

const inicio: Seccion = { etiqueta: "Inicio", ruta: "/inicio", icono: House };

const seccionesFinanzas: Seccion[] = [
  { etiqueta: "Finanzas", ruta: "/finanzas/resumen", prefijo: "/finanzas/", icono: Wallet, favorito: "finanzas" },
  { etiqueta: "Calendario", ruta: "/calendario", icono: Calendar, favorito: "calendario" },
  { etiqueta: "Documentos", ruta: "/documentos", icono: FileText, favorito: "documentos" },
  { etiqueta: "Contabilidad", ruta: "/contabilidad", icono: LayoutGrid, favorito: "contabilidad" },
];

const pantallasFinanzas: Destino[] = [
  { etiqueta: "Chat de Finanzas", ruta: "/finanzas/chat", icono: MessageCircle },
  { etiqueta: "Gastos", ruta: "/finanzas/gastos", icono: ArrowDownRight },
  { etiqueta: "Ingresos", ruta: "/finanzas/ingresos", icono: ArrowUpLeft },
  { etiqueta: "Tarjetas y pagos", ruta: "/finanzas/tarjetas", icono: CreditCard },
  { etiqueta: "Inversiones MX", ruta: "/finanzas/inversiones/mx", icono: TrendingUp },
  { etiqueta: "Inversiones USA", ruta: "/finanzas/inversiones/usa", icono: TrendingUp },
];

const chat: Destino = { etiqueta: "Chat", ruta: "/chat", icono: MessageCircle };
const agentes: Destino = { etiqueta: "Agentes", ruta: "/agentes", icono: Network };
const estadoLab: Destino = { etiqueta: "Estado del lab", ruta: "/estado", icono: LayoutDashboard };

/** Lo visible según los roles: sin permiso no aparece en el DOM. */
export function crearNavegacion({ finanzas, agentes: verAgentes, admin }: Permisos): Navegacion {
  const barra = [inicio, ...(finanzas ? seccionesFinanzas : [])];
  return {
    barra,
    administracion: admin ? [agentes, estadoLab] : [],
    destinos: [
      ...barra,
      chat,
      ...(finanzas ? pantallasFinanzas : []),
      ...(verAgentes ? [agentes] : []),
      estadoLab,
    ],
  };
}
