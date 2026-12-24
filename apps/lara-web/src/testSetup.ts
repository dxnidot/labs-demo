// Radix UI (DropdownMenu, Tooltip, Select...) llama a estos métodos de puntero que jsdom no implementa;
// sin el stub, los componentes de shadcn/ui basados en Radix no abren en los tests.
if (typeof Element !== "undefined") {
  if (!Element.prototype.hasPointerCapture) {
    Element.prototype.hasPointerCapture = () => false;
  }
  if (!Element.prototype.setPointerCapture) {
    Element.prototype.setPointerCapture = () => undefined;
  }
  if (!Element.prototype.releasePointerCapture) {
    Element.prototype.releasePointerCapture = () => undefined;
  }
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => undefined;
  }
}

// jsdom no trae ResizeObserver y el deslizador de Radix lo necesita para medir su asa.
globalThis.ResizeObserver ??= class {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
};
