# ADR 0008: CSS Modules + Design Tokens over Tailwind CSS

## Status

Accepted

## Context

The original project scaffolding story (ABCAA-17) specified Tailwind CSS for frontend styling. During initial frontend development, the team adopted CSS Modules with CSS custom properties (design tokens) instead. By the time this decision was formalized, the statistics feature was already built using this approach.

Key considerations:
- CSS Modules provide type-safe, scoped styles with zero runtime cost
- Design tokens via CSS custom properties give us a consistent theming system with light/dark mode support
- Tailwind's utility-first approach would require a full restyle of existing components
- The project's component count is modest — Tailwind's productivity gains are less pronounced at this scale

## Decision

Use **CSS Modules** for component-scoped styles and **CSS custom properties** for design tokens (colors, spacing, typography, radii) instead of Tailwind CSS.

The design token system lives in `frontend/src/styles/tokens.css` and provides light/dark theme variants via `prefers-color-scheme`.

## Consequences

- **Positive**: No build-time CSS processing dependency beyond Vite's built-in CSS Modules support. Styles are co-located with components and scoped by default. Theming is handled natively.
- **Positive**: Smaller bundle — no unused utility purging step needed.
- **Negative**: More verbose than Tailwind for common patterns (flex, spacing). Developers write more CSS.
- **Negative**: No utility-class consistency enforcement — relies on token usage discipline.
- **Update to ABCAA-17**: The "Tailwind CSS" acceptance criterion is superseded by this ADR. The styling system is functionally equivalent in capability.
