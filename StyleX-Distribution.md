# StyleX Distribution

## Context

XDS is a component library that uses StyleX internally for styling. This page describes how XDS is distributed to consuming applications.

> **Updated March 2026:** XDS has moved from source-only distribution to a pre-compiled CSS model. Consumers no longer need StyleX in their build pipeline. See [#506](https://github.com/facebookexperimental/xds/issues/506) for the full rationale and evidence.

---

## The Pattern

**XDS compiles StyleX internally and ships pre-compiled CSS. Consumers import a CSS file — no StyleX plugins required.**

### Component Library (`@xds/core`)

- Uses StyleX internally for authoring (compile-time constraints, type safety)
- Ships pre-compiled CSS as `xds.css` in `@layer xds`
- Exports compiled JS components + CSS custom properties for tokens
- All components accept `className` and `style` props for consumer overrides

```json
// @xds/core/package.json
{
  "exports": {
    ".": "./dist/index.js",
    "./xds.css": "./dist/xds.css",
    "./Button": "./dist/Button/index.js"
  }
}
```

### Consuming App

Consumers import the CSS file and use components — no build plugin configuration needed:

```tsx
// App entry point
import '@xds/core/xds.css';

// Use components
import { XDSButton } from '@xds/core/Button';

function App() {
  return <XDSButton variant="primary">Click me</XDSButton>;
}
```

#### Styling overrides

Components accept `className` and `style` for consumer-side styling. Use whatever CSS approach your project already uses — Tailwind, plain CSS, CSS modules, or inline styles:

```tsx
// Tailwind
<XDSButton className="mt-4 w-full" variant="primary">Submit</XDSButton>

// Plain CSS / CSS modules
<XDSButton className={styles.submitButton} variant="primary">Submit</XDSButton>

// Inline styles
<XDSButton style={{ marginTop: 16 }} variant="primary">Submit</XDSButton>
```

Consumers who use StyleX in their own codebase can also use the `xstyle` prop for compile-time validated overrides:

```tsx
import * as stylex from '@stylexjs/stylex';

const overrides = stylex.create({
  custom: { marginTop: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
});

<XDSButton xstyle={overrides.custom} variant="primary">Save</XDSButton>
```

#### Theming

Themes are authored as TypeScript files that compile to CSS stylesheets. A theme package exports token overrides that get built into a standalone CSS file:

```typescript
// @xds/theme-brand/src/theme.ts
import * as stylex from '@stylexjs/stylex';
import { colorTokens } from '@xds/core/tokens';

export const brandColors = stylex.createTheme(colorTokens, {
  accent: 'light-dark(#8b5cf6, #a78bfa)',
  surface: 'light-dark(#fafafa, #1a1a1a)',
});
```

This compiles to a CSS stylesheet that consumers import alongside the base XDS CSS:

```tsx
import '@xds/core/xds.css';
import '@xds/theme-brand/theme.css';  // Overrides token values
```

For quick overrides without a theme package, consumers can also set CSS custom properties directly:

```css
:root {
  --xds-color-accent: #8b5cf6;
  --xds-color-surface: #fafafa;
}
```

---

## CSS Layers

XDS CSS is wrapped in `@layer xds` so consumer styles always win in specificity:

```
@layer xds {
  /* All XDS component styles */
}

/* Consumer styles (unlayered) automatically override @layer xds */
```

Theme CSS uses `@layer xds.theme`, nested inside the `xds` layer:

```
@layer xds {
  @layer xds.theme {
    /* Theme token overrides */
  }
  /* Component styles */
}
```

This means: base styles < theme overrides < consumer styles. No `!important` needed.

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
| Ship raw `.tsx` source | Ship compiled JS + CSS |
| Consumer runs StyleX plugins | Consumer imports CSS file |
| `xstyle` as primary override | `className`, `style`, and `xstyle` — consumers choose what fits their stack |
| Themes require `stylex.createTheme` at consumer build | Themes are TS files that compile to CSS stylesheets |
| Consumer must configure include paths | Zero configuration |

---

## References

- [#506 — Styling strategy](https://github.com/facebookexperimental/xds/issues/506) — Full rationale with vibe test evidence
- [#451 — Pre-compiled CSS dist](https://github.com/facebookexperimental/xds/pull/451) — Implementation
- [[Why StyleX]] — Why XDS uses StyleX internally (authoring, not consumption)
