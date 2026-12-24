export const nombresWidgets = {
  "proximo-pago": "Próximo pago",
  cifras: "Resumen del mes",
  grafica: "Ingresos vs gastos",
  categorias: "Gastos por categoría",
  "proximos-pagos": "Próximos pagos",
  movimientos: "Últimos movimientos",
  "trading-mx": "Trading MX",
  "trading-usa": "Trading USA",
  total: "Total",
  "cal-mes": "Calendario del mes",
  "cal-proximos": "Próximos",
  "cal-meses": "Pagos a meses",
  "ini-patrimonio": "Patrimonio disponible",
  "ini-presupuesto": "Presupuesto mensual",
  "ini-tarjetas": "Tus tarjetas",
  "ini-calendario": "Calendario de la semana",
  "ini-categorias": "Gasto del mes",
  "ini-acciones": "Acciones rápidas",
} as const;

export type IdWidget = keyof typeof nombresWidgets;

/** Catálogo de cada vista: qué widgets puede mostrar. */
export const catalogoFinanzas: IdWidget[] = [
  "proximo-pago",
  "cifras",
  "grafica",
  "categorias",
  "proximos-pagos",
  "movimientos",
  "trading-mx",
  "trading-usa",
  "total",
];
export const catalogoCalendario: IdWidget[] = ["cal-mes", "cal-proximos", "cal-meses"];
export const catalogoInicio: IdWidget[] = [
  "ini-patrimonio",
  "ini-presupuesto",
  "ini-tarjetas",
  "ini-calendario",
  "ini-categorias",
  "ini-acciones",
];

/** Widgets visibles en Finanzas al empezar; los de inversiones se agregan a mano o pidiéndoselos a Lara. */
export const widgetsPorDefecto: IdWidget[] = [
  "proximo-pago",
  "cifras",
  "grafica",
  "categorias",
  "proximos-pagos",
  "movimientos",
];

export interface ComandoWidgets {
  accion: "agregar" | "quitar" | "mover";
  widgets: IdWidget[];
  posicion?: "arriba" | "abajo";
}

/** Pone el widget en el índice pedido; si no estaba visible, lo agrega. */
export function colocarWidget(orden: IdWidget[], id: IdWidget, indice: number): IdWidget[] {
  const resto = orden.filter((actual) => actual !== id);
  const destino = Math.min(Math.max(indice, 0), resto.length);
  return [...resto.slice(0, destino), id, ...resto.slice(destino)];
}

export function quitarWidgets(orden: IdWidget[], ids: IdWidget[]): IdWidget[] {
  return orden.filter((actual) => !ids.includes(actual));
}

/** Nuevo orden tras un comando; "arriba" y "abajo" respetan el orden en que se nombraron. */
export function aplicarComando(orden: IdWidget[], comando: ComandoWidgets): IdWidget[] {
  if (comando.accion === "quitar") {
    return quitarWidgets(orden, comando.widgets);
  }
  if (comando.posicion === "arriba") {
    return [...comando.widgets, ...quitarWidgets(orden, comando.widgets)];
  }
  if (comando.posicion === "abajo") {
    return [...quitarWidgets(orden, comando.widgets), ...comando.widgets];
  }
  return [...orden, ...comando.widgets.filter((id) => !orden.includes(id))];
}
