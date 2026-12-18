# Instrucciones para Claude Code

Sigue las reglas del repo:
@.github/copilot-instructions.md
@.github/instructions/typescript.instructions.md

- Para UI: guía visual en docs/design/lara/README.md; lee el PNG del mockup y compara el resultado contra él.

## UI de Lara

- Guía: docs/design/lara/README.md (tokens, pantallas y reglas).
- Medidas exactas: docs/design/lara/html/src/<NN>-<pantalla>.html y docs/design/lara/html/src/_shell.css (fuente legible; lara-canvas.html es el original empaquetado). Aspecto: docs/design/lara/png/<NN>-<pantalla>.png.
- Antes de construir una pantalla lee su PNG de docs/design/lara/png/ y compara el resultado contra él; lista las diferencias.
- Reglas compartidas (tokens, localStorage, mocks y datos de relleno, capturas): sección «UI de Lara y datos de relleno» de `.github/copilot-instructions.md`, importado arriba.

Motion: CSS, duraciones cortas, easing coherente y respeto a `prefers-reduced-motion`. No agregues una librería de animación sin preguntar.

Verificación visual: compara antes y después con capturas en .capturas/ cuando sea posible.

No subas capturas, videos ni trazas a PRs, issues ni al repo; viven en `.capturas/` (ignorada).
