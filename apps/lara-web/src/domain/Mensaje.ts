/** Paso de un flujo determinista que un agente delegado ejecuta tras una transferencia A2A. */
export interface PasoFlujo {
  clave: string;
  nombre: string;
  completado: boolean;
}

export interface Mensaje {
  /** "evento" es el separador A2A centrado en mono ("orquestador → finanzas · A2A · transfiere el control"). */
  rol: "usuario" | "agente" | "evento" | "superficie";
  texto: string;
  fecha: Date;
  /** Solo para rol "evento": lista de pasos del flujo determinista, con check cuando completado. */
  pasos?: PasoFlujo[];
  /** Solo para rol "superficie": mensajes A2UI sin validar, tal como los devolvió la herramienta. */
  a2ui?: unknown[];
}
