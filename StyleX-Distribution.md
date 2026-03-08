# StyleX Distribution

## Context

XDS is a component library that uses StyleX internally for styling. This page describes how XDS is distributed to consuming applications.

> **Updated March 2026:** XDS has moved from source-only distribution to a pre-compiled CSS model. Consumers no longer need StyleX in their build pipeline. See [#506](https://github.com/facebookexperimental/xds/issues/506) for the full rationale and evidence.

---

## The Pattern

**XDS compiles StyleX internally and ships pre-compiled CSS. Consumers import CSS files — no StyleX plugins required.**

### Component Library (`@xds/core`)

- Uses StyleX internally for authoring (compile-time constraints, type safety)
- Ships pre-compiled CSS + compiled JS components
- All components accept `className`, `style`, and `xstyle` props for consumer overrides

The published package includes:

| Export | Path | Description |
|--------|------|-------------|
| Components | `@xds/core/Button`, `@xds/core/Card`, etc. | Compiled JS (ESM + CJS) with TypeScript declarations |
| Reset CSS | `@xds/core/reset.css` | Opinionated CSS reset (`@layer reset`) |
| Typography CSS | `@xds/core/typography.css` | Base prose styles for HTML elements (`@layer typography`) |
| Component CSS | `dist/xds.css` | Pre-compiled StyleX CSS for all components (`@layer xds`) |
| Theme tokens | `@xds/core/theme/tokens.stylex` | Token definitions (for theme authors who use StyleX) |

> **Note:** `xds.css` is generated at build time to `dist/xds.css` but is not yet a named export in `package.json`. Import it by path: `import '@xds/core/dist/xds.css'` or reference it directly.

### Theme Packages

Themes are separate packages that export both a JS theme object and a compiled CSS stylesheet:

| Package | JS export (`.`) | CSS export (`./theme.css`) |
|---------|-----------------|---------------------------|
| `@xds/theme-default` | `defaultTheme` object + icon registry | `dist/theme.css` (5KB) |
| `@xds/theme-neutral` | `neutralTheme` object + icon registry | `dist/theme.css` (14KB) |
| `@xds/theme-brutalist` | `brutalistTheme` object | `dist/theme.css` (3KB) |

Theme CSS is built via `xds build-theme src/theme.ts -o dist/theme.css` and wrapped in `@layer xds.theme` with `@scope` for isolation.

### Consuming App

Consumers import the CSS files and use components — no build plugin configuration needed:

```tsx
// App entry point — import CSS layers in order
import '@xds/core/reset.css';           // @layer reset — clean slate
import '@xds/core/typography.css';       // @layer typography — prose styles
import '@xds/core/dist/xds.css';         // @layer xds — component styles
import '@xds/theme-default/theme.css';   // @layer xds.theme — theme overrides

// Use components
import { XDSButton } from '@xds/core/Button';
import { defaultTheme } from '@xds/theme-default';

function App() {
  return (
    <XDSTheme theme={defaultTheme}>
      <XDSButton variant="primary">Click me</XDSButton>
    </XDSTheme>
  );
}
```

#### Styling overrides

Components accept `className`, `style`, and `xstyle` for consumer-side styling:

```tsx
// className — works with any CSS approach (Tailwind, CSS Modules, plain CSS)
<XDSButton className="mt-4 w-full" variant="primary">Submit</XDSButton>

// style — inline styles
<XDSButton style={{ marginTop: 16 }} variant="primary">Submit</XDSButton>

// xstyle — for consumers who use StyleX (compile-time validated)
import * as stylex from '@stylexjs/stylex';
const overrides = stylex.create({
  custom: { marginTop: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
});
<XDSButton xstyle={overrides.custom} variant="primary">Save</XDSButton>
```

#### Theming

Themes are authored as TypeScript files using `defineTheme()` from `@xds/core/theme`. The `xds build-theme` CLI compiles them into CSS stylesheets:

```typescript
// @xds/theme-brand/src/theme.ts
import { defineTheme } from '@xds/core/theme';

export const brandTheme = defineTheme({
  name: 'brand',
  tokens: {
    colorAccent: ['#8b5cf6', '#a78bfa'],  // [light, dark]
    colorSurface: ['#fafafa', '#1a1a1a'],
  },
  components: {
    button: {
      'variant:primary': {
        borderRadius: '9999px',
      },
    },
  },
});
```

```bash
# Build to CSS
xds build-theme src/theme.ts -o dist/theme.css
```

The compiled CSS uses `@scope` to isolate theme styles:

```css
@layer xds.theme {
  @scope ([data-xds-theme="brand"]) to ([data-xds-theme]) {
    /* Theme token overrides and component styles */
  }
}
```

For quick overrides without a theme package, consumers can also set CSS custom properties directly:

```css
:root {
  --color-accent: #8b5cf6;
  --color-surface: #fafafa;
}
```

---

## CSS Layers

XDS uses CSS layers for clean specificity ordering:

```
@layer reset        — CSS reset (lowest priority)
@layer typography   — Base prose styles for HTML elements
@layer xds          — Component styles (pre-compiled StyleX)
  @layer xds.theme  — Theme overrides (scoped via @scope)
(unlayered)         — Consumer styles (highest priority, always win)
```

This means: reset < typography < component styles < theme overrides < consumer styles. No `!important` needed.

---

## Build Output

After `yarn build`, the dist structure is:

```
packages/core/
├── src/
│   ├── reset.css                    # Exported as @xds/core/reset.css
│   └── typography.css               # Exported as @xds/core/typography.css
└── dist/
    ├── xds.css                      # Pre-compiled StyleX (~60KB, @layer xds)
    ├── index.{js,mjs,d.ts,d.mts}    # Barrel export
    ├── Button/index.{js,mjs,d.ts}   # Per-component compiled JS
    ├── Card/index.{js,mjs,d.ts}
    ├── ...                          # ~45 component directories
    ├── theme/index.{js,mjs,d.ts}    # Theme utilities (defineTheme, etc.)
    └── hooks/index.{js,mjs,d.ts}    # Shared hooks

packages/themes/
├── default/dist/
│   ├── theme.css                    # Compiled theme CSS (~5KB)
│   └── index.{js,mjs,d.ts}         # Theme object + icon registry
├── neutral/dist/
│   ├── theme.css                    # Compiled theme CSS (~14KB)
│   └── index.{js,mjs,d.ts}
└── brutalist/dist/
    ├── theme.css                    # Compiled theme CSS (~3KB)
    └── brutalist.{js,d.ts}
```

---

## Previous Approach (Source Distribution)

> **Superseded.** Kept here for historical context.

The original approach followed the StyleX team's recommendation: ship raw `.tsx` source files and have consumers run the StyleX build plugins (`@stylexjs/babel-plugin`, `@stylexjs/postcss-plugin`). This was essentially a "source distribution."

This was abandoned because:

1. **Consumer build requirement** — Every consuming app needed StyleX plugins configured, even if they only wanted to use XDS components with typed props
2. **`stylex.createTheme` doesn't cross the dist boundary** — Themes broke when consuming pre-compiled packages
3. **LLMs cannot write StyleX** — Vibe test data showed XDS code was 37–60% more verbose than baseline because LLMs fell back to inline styles instead of StyleX utilities
4. **The `xstyle` prop confused LLMs** — They treated it like `style` and passed inline objects, which compiles but breaks StyleX's static extraction. `xstyle` is still supported for consumers who use StyleX, but `className` is now the primary override mechanism

---

## What Stays the Same

- **XDS uses StyleX internally** — The system team still gets compile-time constraints, type-safe tokens, and atomic CSS deduplication
- **Token architecture** — CSS custom properties remain the token format
- **Component APIs** — Props, composition patterns, variant system unchanged

## What Changed

| Before | After |
|--------|-------|
| Ship raw `.tsx` source | Ship compiled JS + pre-compiled CSS |
| Consumer runs StyleX plugins | Consumer imports CSS files |
| `xstyle` as primary override | `className`, `style`, and `xstyle` — consumers choose what fits their stack |
| Themes require `stylex.createTheme` at consumer build | Themes are TS files compiled to CSS via `xds build-theme` |
| Consumer must configure include paths | Zero configuration |

---

## References

- [#506 — Styling strategy](https://github.com/facebookexperimental/xds/issues/506) — Full rationale with vibe test evidence
- [#451 — Pre-compiled CSS dist](https://github.com/facebookexperimental/xds/pull/451) — Implementation
- [[Why StyleX]] — Why XDS uses StyleX internally (authoring, not consumption)
