/** Operaciones de color y contraste (WCAG 2.x) sobre hexadecimales #rrggbb. */

export function hslAHex(matiz: number, saturacion: number, luz: number): string {
  const h = ((matiz % 360) + 360) % 360;
  const s = saturacion / 100;
  const l = luz / 100;
  const a = s * Math.min(l, 1 - l);
  const canal = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return aHex([canal(0), canal(8), canal(4)].map((valor) => valor * 255));
}

function aHex(canales: number[]): string {
  return `#${canales.map((c) => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, "0")).join("")}`;
}

function canalesDe(hex: string): number[] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

/** Color que se ve al poner `encima` con opacidad `alfa` sobre `debajo`. */
export function mezclar(encima: string, debajo: string, alfa: number): string {
  const base = canalesDe(debajo);
  return aHex(canalesDe(encima).map((canal, i) => alfa * canal + (1 - alfa) * base[i]));
}

function luminancia(hex: string): number {
  const [r, g, b] = canalesDe(hex).map((c) => {
    const canal = c / 255;
    return canal <= 0.03928 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a: string, b: string): number {
  const [claro, oscuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (oscuro + 0.05);
}

export function peorContraste(color: string, fondos: string[]): number {
  return Math.min(...fondos.map((fondo) => contraste(color, fondo)));
}

/**
 * Aclara (mezclando con blanco) o oscurece (con negro) lo justo para alcanzar el mínimo contra todos los
 * fondos; si ya lo cumple, no cambia el color.
 */
export function ajustarContraste(color: string, fondos: string[], minimo: number, aclarar: boolean): string {
  const extremo = aclarar ? hslAHex(0, 0, 100) : hslAHex(0, 0, 0);
  let ajustado = color;
  for (let paso = 0; paso <= 50 && peorContraste(ajustado, fondos) < minimo; paso += 1) {
    ajustado = mezclar(extremo, color, paso / 50);
  }
  return ajustado;
}
