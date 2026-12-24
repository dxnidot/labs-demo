import type { Tarjeta } from "../../domain/Tarjeta";

export interface Insignia {
  letra: string;
  /** Letra impar: círculo lleno; par: anillo. Se distinguen sin depender del color. */
  llena: boolean;
  nombre: string;
}

/** Una letra por tarjeta, en el orden en que las lista el servicio. */
export function insigniasDe(tarjetas: Tarjeta[]): Map<string, Insignia> {
  return new Map(
    tarjetas.map((tarjeta, indice) => [
      tarjeta.alias,
      { letra: String.fromCharCode(65 + (indice % 26)), llena: indice % 2 === 0, nombre: tarjeta.alias },
    ]),
  );
}

export function InsigniaTarjeta({ insignia, invertida = false }: { insignia?: Insignia; invertida?: boolean }) {
  if (!insignia) {
    return null;
  }
  const llena = invertida ? "bg-accent-ink text-accent" : "bg-text text-bg";
  const anillo = invertida ? "border-accent-ink text-accent-ink" : "border-text text-text";
  return (
    <span
      className={`inline-flex size-3.5 shrink-0 items-center justify-center rounded-pill text-label font-extrabold tracking-normal ${insignia.llena ? llena : `border ${anillo}`}`}
      title={insignia.nombre}
    >
      <span aria-hidden="true">{insignia.letra}</span>
      <span className="sr-only">{insignia.nombre}</span>
    </span>
  );
}
