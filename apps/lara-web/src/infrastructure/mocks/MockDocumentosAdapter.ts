// MOCK: documentos ficticios, solo en memoria.
import type { DocumentosPort } from "../../application/ports/DocumentosPort";
import type { Documento, PaginaDocumento } from "../../domain/Documento";

const estadoDeCuenta: PaginaDocumento = {
  antetitulo: "Estado de cuenta",
  titulo: "Tarjeta A •••• 1234",
  subtitulo: "Periodo: 19 nov – 18 dic 2026 · Datos ficticios",
  filas: [
    { fecha: "02 dic", concepto: "Supermercado de ejemplo", importe: "-$642.00" },
    { fecha: "05 dic", concepto: "Suscripción de ejemplo", importe: "-$129.00" },
    { fecha: "11 dic", concepto: "Gasolinera de ejemplo", importe: "-$780.00" },
    { fecha: "16 dic", concepto: "Transferencia recibida", importe: "+$2,300.00" },
  ],
  totales: [
    { etiqueta: "Saldo al corte", valor: "$8,450.00" },
    { etiqueta: "Fecha límite de pago", valor: "28 dic 2026" },
  ],
};

const recibo = (antetitulo: string, titulo: string, importe: string): PaginaDocumento => ({
  antetitulo,
  titulo,
  subtitulo: "Documento de ejemplo · Datos ficticios",
  filas: [{ fecha: "01 dic", concepto: titulo, importe }],
  totales: [{ etiqueta: "Total", valor: importe }],
});

const notas = `# Presupuesto 2027 (borrador)

## Metas
- Ahorro mensual: **$3,000**
- Fondo de emergencia: 3 meses

## Pagos a meses
| Concepto | Plan | Mensualidad |
|---|---|---|
| Laptop de ejemplo | 3/12 sin intereses | $1,250 |
| Refrigerador de ejemplo | 2/6 con interés | $890 |
`;

/**
 * Cumple DocumentosPort con cuatro documentos de ejemplo.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export class MockDocumentosAdapter implements DocumentosPort {
  listar(): Promise<Documento[]> {
    return Promise.resolve([
      { id: "doc-1", nombre: "Estado de cuenta · dic 2026", detalle: "PDF · hoy", tipo: "pdf", pagina: estadoDeCuenta },
      { id: "doc-2", nombre: "Notas de presupuesto.md", detalle: "Markdown · hoy", tipo: "md", contenido: notas },
      { id: "doc-3", nombre: "Factura de luz · nov", detalle: "PDF · 12 dic", tipo: "pdf", pagina: recibo("Factura", "Servicio de luz de ejemplo", "$412.00") },
      { id: "doc-4", nombre: "Recibo de renta · dic", detalle: "PDF · 1 dic", tipo: "pdf", pagina: recibo("Recibo", "Renta de ejemplo", "$7,500.00") },
    ]);
  }
}
