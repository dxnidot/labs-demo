/** Página simulada de un PDF: datos ya extraídos, sin el archivo. */
export interface PaginaDocumento {
  antetitulo: string;
  titulo: string;
  subtitulo: string;
  filas: Array<{ fecha: string; concepto: string; importe: string }>;
  totales: Array<{ etiqueta: string; valor: string }>;
}

interface DocumentoBase {
  id: string;
  nombre: string;
  /** Tipo y fecha, p. ej. "PDF · hoy". */
  detalle: string;
}

export type Documento =
  | (DocumentoBase & { tipo: "pdf"; pagina: PaginaDocumento })
  | (DocumentoBase & { tipo: "md"; contenido: string });
