import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> {
  "aria-label": string;
  children: ReactNode;
  ref?: Ref<HTMLButtonElement>;
  tamano?: "normal" | "compacto";
  tono?: "normal" | "atenuado";
}

const clasesTamano = { normal: "size-11", compacto: "size-11 shell:size-10" } as const;
const clasesTono = { normal: "text-text-2", atenuado: "text-muted-foreground" } as const;

/**
 * Botón compacto para controles que se representan con un icono.
 * @author Daniel
 * @since 2026-09-30
 * @modified Daniel Tovar 2026-09-30 Tamaño y tono por prop (los valores por defecto no cambian).
 * @modified Daniel Tovar 2026-09-30 Área táctil de 44px en angosto, hover:text-text de la maqueta y ref.
 * @modified Daniel Tovar 2026-12-24 Manrope, foco de 3px y acento de texto de la maqueta.
 */
export function IconButton({
  className = "",
  children,
  tamano = "normal",
  tono = "normal",
  ...props
}: IconButtonProps) {
  return (
    <button
      className={`inline-flex shrink-0 ${clasesTamano[tamano]} items-center justify-center rounded-button ${clasesTono[tono]} transition-colors hover:bg-surface-hover hover:text-text focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent-text disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
