# Instrucciones para Claude Code

Sigue las reglas del repo:
@.github/copilot-instructions.md
@.github/instructions/typescript.instructions.md

- Para UI: guía visual en docs/design/lara/README.md; abre la maqueta docs/design/lara/maqueta/index.html y compara el resultado contra ella.

## UI de Lara

- Guía: docs/design/lara/README.md (tokens, pantallas y reglas).
- Maqueta (aspecto y medidas): docs/design/lara/maqueta/index.html, un solo archivo HTML legible. Se abre en el navegador; las medidas están en su CSS. Notas y pendientes: docs/notas-temporales.md.
- Antes de construir una pantalla mira su equivalente en la maqueta y compara el resultado contra ella; lista las diferencias.
- Reglas compartidas (tokens, localStorage, mocks y datos de relleno, capturas): sección «UI de Lara y datos de relleno» de `.github/copilot-instructions.md`, importado arriba.

Motion: CSS, duraciones cortas, easing coherente y respeto a `prefers-reduced-motion`. No agregues una librería de animación sin preguntar.

Verificación visual: compara antes y después con capturas en .capturas/ cuando sea posible.

No subas capturas, videos ni trazas a PRs, issues ni al repo; viven en `.capturas/` (ignorada).

## Skills

Instaladas en `.claude/skills/`: `vercel-react-best-practices`, `vercel-composition-patterns`, `web-design-guidelines` y `frontend-design` (fuentes: vercel-labs/agent-skills y anthropics/skills). La guía visual de Lara (README, maqueta, tokens de `index.css`) manda sobre cualquier skill; si una skill la contradice, repórtalo y pregunta antes de aplicar.
