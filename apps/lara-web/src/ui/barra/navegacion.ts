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
import type { GrupoSecciones, Seccion } from "./secciones";

interface Permisos {
  finanzas: boolean;
  agentes: boolean;
  onChatNuevo: () => void;
}

const finanzas: Seccion[] = [
  {
    etiqueta: "Finanzas",
    ruta: "/finanzas/resumen",
    icono: Wallet,
    favorito: "finanzas",
    hijos: [
      { etiqueta: "Chat de Finanzas", ruta: "/finanzas/chat", icono: MessageCircle },
      { etiqueta: "Gastos", ruta: "/finanzas/gastos", icono: ArrowDownRight },
      { etiqueta: "Ingresos", ruta: "/finanzas/ingresos", icono: ArrowUpLeft },
      { etiqueta: "Tarjetas y pagos", ruta: "/finanzas/tarjetas", icono: CreditCard },
      { etiqueta: "Inversiones MX", ruta: "/finanzas/inversiones/mx", icono: TrendingUp, sigla: "MX" },
      { etiqueta: "Inversiones USA", ruta: "/finanzas/inversiones/usa", icono: TrendingUp, sigla: "US" },
    ],
  },
  { etiqueta: "Calendario", ruta: "/calendario", icono: Calendar, favorito: "calendario" },
  { etiqueta: "Documentos", ruta: "/documentos", icono: FileText, favorito: "documentos" },
  { etiqueta: "Contabilidad", ruta: "/contabilidad", icono: LayoutGrid, favorito: "contabilidad" },
];

/** Secciones visibles según los roles: sin permiso no aparecen en el DOM. */
export function crearNavegacion({ finanzas: verFinanzas, agentes, onChatNuevo }: Permisos): GrupoSecciones[] {
  return [
    {
      items: [
        { etiqueta: "Inicio", ruta: "/inicio", icono: House },
        { etiqueta: "Chat", ruta: "/chat", icono: MessageCircle, onClick: onChatNuevo },
        ...(verFinanzas ? finanzas : []),
      ],
    },
    {
      titulo: "Laboratorio",
      items: [
        ...(agentes ? [{ etiqueta: "Agentes", ruta: "/agentes", icono: Network }] : []),
        { etiqueta: "Estado del lab", ruta: "/estado", icono: LayoutDashboard },
      ],
    },
  ];
}
