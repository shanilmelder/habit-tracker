# ADR-0003: Frontend Theming Strategy

## Status

Accepted

## Context

ABCAA-25 requires dark and light theme support with system-preference detection, user persistence, and no flash of wrong theme on load. The app has no styling infrastructure yet, so this decision also establishes the foundational approach to design tokens and theme application.

Key constraints from the acceptance criteria:
- Must detect `prefers-color-scheme` and use it as default
- Must persist the user's explicit choice across sessions
- Theme switch must be smooth (no flash on page load)
- All UI components must render correctly in both themes

## Decision

### 1. CSS Custom Properties for Theme Tokens

Define semantic design tokens as CSS custom properties on `:root`. Theme variants override these tokens via a `data-theme` attribute on the `<html>` element.

```css
:root,
[data-theme="light"] {
  --color-bg-primary: #ffffff;
  --color-bg-secondary: #f5f5f5;
  --color-text-primary: #1a1a1a;
  --color-text-secondary: #6b7280;
  --color-border: #e5e7eb;
  --color-accent: #6366f1;
  /* ... */
}

[data-theme="dark"] {
  --color-bg-primary: #0f0f0f;
  --color-bg-secondary: #1a1a1a;
  --color-text-primary: #f5f5f5;
  --color-text-secondary: #9ca3af;
  --color-border: #2d2d2d;
  --color-accent: #818cf8;
  /* ... */
}
```

Components reference tokens (`var(--color-bg-primary)`) rather than raw colors. This makes theme switching instant — changing the `data-theme` attribute triggers a repaint with no JavaScript per-component overhead.

### 2. Three-State Theme Preference

The user can choose between three options: `light`, `dark`, or `system`. When `system` is selected (or no preference is stored), the app follows the OS/browser `prefers-color-scheme` setting.

Storage key: `habittracker-theme` in `localStorage`.
Valid values: `"light"` | `"dark"` | `"system"`.
Default (no stored value): `"system"`.

### 3. Flash Prevention via Inline Head Script

Place a blocking `<script>` tag in `index.html` `<head>`, before any stylesheet or app bundle loads:

```js
(function() {
  var stored = localStorage.getItem('habittracker-theme');
  var theme = stored === 'dark' || stored === 'light'
    ? stored
    : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
})();
```

This runs synchronously before first paint, eliminating flash-of-wrong-theme (FOWT). The React app later hydrates the same state.

### 4. React Integration: ThemeProvider + useTheme

A `ThemeProvider` context wraps the app and exposes:
- `theme`: the resolved theme (`"light"` | `"dark"`)
- `preference`: the stored preference (`"light"` | `"dark"` | `"system"`)
- `setPreference(pref)`: updates localStorage, applies the attribute, and re-renders

The provider also registers a `matchMedia` listener for `prefers-color-scheme` changes, so when the user's OS switches themes and preference is `"system"`, the app follows immediately.

### 5. No Backend Involvement

Theme preference is stored exclusively in `localStorage`. No API endpoint, no database column. Rationale:
- Theme is a device-level preference, not a user-level one (different devices may have different ambient lighting)
- Avoids unnecessary backend coupling for a UI-only concern
- If cross-device sync is needed later, a generic user-preferences API can be added without changing the frontend architecture — the `ThemeProvider` would add a secondary sync to the server alongside localStorage

### 6. Transition Smoothing

Apply a CSS transition on `background-color` and `color` properties at the `body` level to animate theme switches. Disable this transition during initial page load (via a `no-transition` class removed after mount) to avoid the initial paint being animated.

```css
body:not(.no-transition) {
  transition: background-color 0.2s ease, color 0.2s ease;
}
```

## Alternatives Considered

1. **Tailwind CSS `dark:` variant**: Viable if we adopt Tailwind, but couples theming to a specific utility framework. CSS custom properties work regardless of styling approach and are easier to maintain centrally. If Tailwind is adopted later, it can be configured to use the `data-theme` attribute selector.

2. **CSS-in-JS theming (styled-components ThemeProvider)**: Adds runtime cost for theme application. Every styled component re-renders on theme change. CSS custom properties avoid this entirely.

3. **Separate CSS files per theme**: Requires swapping stylesheets, which causes a flash during load and adds complexity to the build. CSS custom properties toggle instantly via a single attribute change.

4. **Server-side theme storage**: Adds API complexity for a device-local preference. Not justified for single-user habit tracking. Can be layered on later if needed.

## Consequences

**Positive:**
- Zero runtime cost for theme switching — CSS custom properties repaint natively without React re-renders.
- Flash prevention is robust — works even if JS bundle is slow to load.
- Framework-agnostic — tokens work with plain CSS, CSS Modules, Tailwind, or any other approach.
- Three-state preference (light/dark/system) respects OS settings while allowing user override.
- No backend coupling — simplifies implementation and keeps the feature frontend-only.

**Negative:**
- Theme preference does not sync across devices. Acceptable for MVP; a user-preferences API can be added later.
- Inline script in `<head>` is a minor maintenance surface. Mitigated by keeping it minimal and well-commented.

**Triggered by:** ABCAA-25 Dark and Light Theme Support