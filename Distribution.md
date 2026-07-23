# Distribution

How Astryx packages are structured, built, versioned, and shipped. Covers the monorepo layout, what consumers install, what's in each bundle, and how theming works across the dist boundary.

---

## Packages

Astryx is a pnpm workspaces monorepo. The published packages (all versioned together as a Changesets `fixed` group) are `@astryxdesign/core`, `@astryxdesign/cli`, `@astryxdesign/build`, and the public themes (`@astryxdesign/theme-neutral`, `@astryxdesign/theme-butter`, `@astryxdesign/theme-chocolate`, `@astryxdesign/theme-gothic`, `@astryxdesign/theme-matcha`, `@astryxdesign/theme-stone`, `@astryxdesign/theme-y2k`):

| Package | Purpose | Current Version |
|---------|---------|-----------------|
| `@astryxdesign/core` | Components, hooks, utilities, tokens, CSS | 0.1.1 |
| `@astryxdesign/cli` | CLI tooling (`npx astryx component`, `npx astryx theme build`, etc.) | 0.1.1 |
| `@astryxdesign/build` | Shared build tooling (tsup/StyleX config) | 0.1.1 |
| `@astryxdesign/theme-neutral` | Default theme (ships with core) | 0.1.1 |
| `@astryxdesign/theme-*` | Additional published themes (butter, chocolate, gothic, matcha, stone, y2k) | 0.1.1 |

All published packages are versioned together — a single version bump applies to all. See the [[Release Process]] for the `fixed`-group mechanics. (`@astryxdesign/lab` and `@astryxdesign/vega` are private and not published.)

### Package Scopes

```
packages/
├── core/           → @astryxdesign/core
├── cli/            → @astryxdesign/cli
└── themes/
    ├── neutral/    → @astryxdesign/theme-neutral
    └── butter/     → @astryxdesign/theme-butter
```

---

## What Ships in @astryxdesign/core

`@astryxdesign/core` ships **both source and dist**. The `files` field includes `dist/`, `src/`, and `astryx.md`:

### dist/ — Pre-compiled output

The primary consumption path. Built by `pnpm build` (tsup + StyleX compilation):

```
dist/
├── index.js          # CJS bundle
├── index.mjs         # ESM bundle  
├── index.d.ts        # CJS type declarations
├── index.d.mts       # ESM type declarations
├── astryx.css        # Pre-compiled StyleX → atomic CSS (@layer astryx-base)
├── index.css         # Component CSS (imported by JS)
├── Button/
│   ├── index.js      # Per-component CJS entry
│   ├── index.mjs     # Per-component ESM entry
│   ├── index.d.ts
│   └── index.d.mts
├── ...               # One directory per component
└── theme/
    └── ...           # Token definitions, theme utilities
```

Each component is a separate entry point for tree-shaking:

```tsx
// Barrel import (entire library)
import { Button, Card } from '@astryxdesign/core';

// Direct import (tree-shakeable)
import { Button } from '@astryxdesign/core/Button';
```

### src/ — Source code

Shipped for transparency and advanced use cases:

- **Swizzle**: `npx astryx swizzle Button` copies from `src/` so consumers get the real implementation
- **Source maps**: IDEs can jump to source for debugging
- **StyleX consumers**: Apps that run StyleX in their own build can compile from source for optimal atomic dedup

### CSS files

| File | What it contains | When to import |
|------|-----------------|----------------|
| `@astryxdesign/core/astryx.css` | All component styles, pre-compiled from StyleX, wrapped in `@layer astryx-base` | Always — this is the main CSS entry point |
| `@astryxdesign/core/reset.css` | Minimal CSS reset (box-sizing, margin reset) | Optional — if you don't have your own reset |
| `@astryxdesign/core/tailwind-theme.css` | Astryx tokens mapped to Tailwind theme variables | Optional — if you consume Astryx tokens from Tailwind |

### astryx.md

A machine-readable summary of all components, props, and examples. Used by the CLI (`astryx component --brief-all`) and AI assistants as context.

---

## Consumer Setup

### Minimal (no StyleX required)

```tsx
// 1. Import CSS (once, in your app root)
import '@astryxdesign/core/astryx.css';

// 2. Use components
import { Button } from '@astryxdesign/core';

<Button variant="primary" className="mt-4">Save</Button>
```

No Babel plugin. No PostCSS config. The CSS is pre-compiled — consumers just import the file.

The `@layer astryx-base` wrapper means consumer styles (Tailwind, CSS modules, plain CSS) naturally win over Astryx defaults in specificity, without needing `!important`.

### With a theme

```tsx
import '@astryxdesign/core/astryx.css';
import { Theme } from '@astryxdesign/core';
import { neutral } from '@astryxdesign/theme-neutral';

<Theme theme={neutral}>
  <App />
</Theme>
```

Themes override CSS custom properties. `Theme` is a pure CSS variable setter — no runtime style computation. See [[Why StyleX]] for the full theming story.

### With StyleX (optional, for advanced consumers)

Consumers who use StyleX in their own apps can compile Astryx from source for optimal atomic dedup:

```js
// postcss.config.mjs or vite/webpack config
stylexPlugin({
  include: [
    'src/**/*.{ts,tsx}',
    'node_modules/@astryxdesign/core/src/**/*',  // Compile from source
  ],
});
```

This is the power-user path. Most consumers should use the pre-compiled CSS.

---

## Stable Class Names

Every component renders stable, predictable class names for CSS-based theming and overrides:

```html
<!-- Button variant="primary" size="md" -->
<button class="astryx-button primary md xfa3kd x1jk2e ...">Save</button>
```

The pattern is `astryx-{component}` plus variant values as additional classes. The `xfa3kd`-style classes are internal StyleX atomics — don't target those.

Stable class names enable:
- CSS-based theme overrides via `defineTheme()` component styles
- Consumer CSS targeting (`.astryx-button.primary { ... }`)
- Test selectors (`[class~="astryx-button"]`)

---

## Theme Packages

Theme packages (`@astryxdesign/theme-neutral`, `@astryxdesign/theme-butter`) ship the same dual structure:

```
dist/
├── index.js       # Theme definition (JS)
├── index.mjs
├── index.d.ts
└── index.d.mts
src/
└── index.ts       # Theme source
```

Themes are JavaScript objects created with `defineTheme()`. They can optionally be pre-compiled to static CSS via `npx astryx theme build` for zero-runtime theming.

---

## CLI Package

`@astryxdesign/cli` ships executable scripts and templates:

```
bin/
├── astryx.mjs     # CLI entry point
src/
├── commands/       # Command implementations
templates/
├── ...             # Scaffolding templates
docs/
├── ...             # Generated doc data
```

Key commands:
- `npx astryx component <Name>` — View component docs
- `npx astryx component --brief-all` — All components in brief format (for AI context)
- `npx astryx theme build <file>` — Pre-compile a theme to static CSS
- `npx astryx init` — Scaffold a new project

---

## Versioning

All packages are versioned together on the same number. This keeps dependency alignment simple — if you're on `@astryxdesign/core@0.1.1`, you use `@astryxdesign/theme-neutral@0.1.1`.

### 0.x versioning

Current versions are `0.1.x`. We follow standard semver for the `0.x.y` range: a **breaking** change bumps the **minor** (`0.x.y → 0.(x+1).0`, the breaking tier under caret ranges like `^0.1.8`), and everything else bumps the **patch**. The [[Release Process]] documents the full workflow: changesets, version bumps, build, publish, tag.

### Registry

Packages are published to the registry. CI publishes automatically when a version bump merges to main — no manual publish step needed.

---

## Build Pipeline

`pnpm build` runs tsup across all packages:

1. **TypeScript compilation** — tsup compiles `.tsx` → `.js` + `.mjs` + `.d.ts` + `.d.mts`
2. **StyleX extraction** — StyleX plugin extracts all `stylex.create()` calls → atomic CSS
3. **CSS bundling** — Extracted CSS is concatenated into `astryx.css`, wrapped in `@layer astryx-base`
4. **Per-component entries** — Each component directory gets its own entry point for tree-shaking

The `sync-exports.js` script auto-generates `package.json` exports from the source directory structure. Manual export additions go in `STATIC_EXPORTS` in that script (otherwise they get clobbered on the next sync).

---

## What Changed

Astryx originally shipped source-only — consumers had to run StyleX's Babel + PostCSS plugins to compile component styles. This meant every consuming app needed StyleX build configuration, which was a significant adoption barrier.

The shift to pre-compiled CSS (issue [#506](https://github.com/facebook/astryx/issues/506)) decoupled the internal authoring tool from the consumer experience. Astryx still uses StyleX internally for all the reasons documented in [[Why StyleX]] — but consumers never need to know or care. They get a CSS file and typed React components.

---

## Related

- [[Why StyleX]] — Why StyleX is the right internal authoring tool
- [[Release Process]] — Version bumps, changesets, publishing workflow
- [[System Architecture]] — Overall system design
- [[API Conventions]] — The three styling escape hatches (`className`, `style`, `xstyle`)
