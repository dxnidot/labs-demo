import { RadioGroup, Slider } from "radix-ui";
import { hslAHex } from "../../domain/Color";
import {
  esDisenada,
  matizDe,
  nombreDeColor,
  paletasDisenadas,
  paletasGeneradas,
  type IdPaleta,
  type PreferenciaColor,
  type Tono,
} from "../../domain/Paletas";
import { claseFoco, claseFocoInterno } from "../components/foco";

interface SelectorColorProps {
  color: PreferenciaColor;
  onCambiar: (color: PreferenciaColor) => void;
}

const tonos: Array<{ id: Tono; nombre: string }> = [
  { id: "pastel", nombre: "Pastel" },
  { id: "normal", nombre: "Normal" },
  { id: "intenso", nombre: "Intenso" },
];

const muestras: Array<{ id: IdPaleta; nombre: string; fondo?: string }> = [
  ...paletasDisenadas.map(({ id, nombre }) => ({ id, nombre, fondo: `var(--color-muestra-${id})` })),
  ...paletasGeneradas.map(({ id, nombre, matiz }) => ({ id, nombre, fondo: hslAHex(matiz, 72, 45) })),
  { id: "libre", nombre: "Personalizado" },
];

/**
 * Selector de color de la maqueta sobre componentes de Radix: fila de muestras (radio group con scroll),
 * deslizador de matiz y tono.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function SelectorColor({ color, onCambiar }: SelectorColorProps) {
  const matiz = matizDe(color);
  // Los diseñados no tienen tono: elegir uno pasa al color libre con su mismo matiz.
  const tonoActivo = esDisenada(color.paleta) ? null : color.tono;

  return (
    <div className="flex flex-col gap-1.5">
      <RadioGroup.Root
        aria-label="Colores"
        className="flex snap-x overflow-x-auto"
        loop
        onValueChange={(paleta) => onCambiar({ ...color, paleta: paleta as IdPaleta })}
        orientation="horizontal"
        value={color.paleta}
      >
        {muestras.map((muestra) => (
          <RadioGroup.Item
            aria-label={muestra.nombre}
            className={`group/muestra flex size-11 shrink-0 snap-start items-center justify-center rounded-pill ${claseFocoInterno}`}
            key={muestra.id}
            title={muestra.nombre}
            value={muestra.id}
          >
            <span
              aria-hidden="true"
              className={`size-6 rounded-pill border-2 border-border group-data-[state=checked]/muestra:outline-2 group-data-[state=checked]/muestra:outline-offset-2 group-data-[state=checked]/muestra:outline-text ${muestra.fondo ? "" : "muestra-libre"}`}
              style={muestra.fondo ? { background: muestra.fondo } : undefined}
            />
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
      <p className="m-0 text-sm">{nombreDeColor(color)}</p>
      <Slider.Root
        className="relative flex h-11 touch-none select-none items-center"
        max={359}
        min={0}
        onValueChange={([valor]) => onCambiar({ ...color, paleta: "libre", matiz: valor })}
        step={1}
        value={[matiz]}
      >
        <Slider.Track className="pista-matiz h-2.5 w-full rounded-pill" />
        <Slider.Thumb
          aria-label="Tono del color"
          className={`block size-5 rounded-pill border-2 border-text bg-surface shadow-pop ${claseFoco}`}
        />
      </Slider.Root>
      <div aria-label="Intensidad" className="flex gap-0.5 rounded-pill border border-border bg-glass p-0.5" role="group">
        {tonos.map((tono) => (
          <button
            aria-pressed={tonoActivo === tono.id}
            className={`min-h-11 flex-1 rounded-pill px-2 text-compact font-semibold text-text-2 hover:bg-surface-hover aria-pressed:bg-accent aria-pressed:text-accent-ink ${claseFoco}`}
            key={tono.id}
            onClick={() => onCambiar({ paleta: "libre", matiz, tono: tono.id })}
            type="button"
          >
            {tono.nombre}
          </button>
        ))}
      </div>
      <p className="m-0 text-xs text-text-2">
        Cualquier color se ajusta solo para que se lea bien. O pídeselo a Lara: «azul pastel».
      </p>
    </div>
  );
}
