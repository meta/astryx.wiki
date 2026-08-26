# Theming Infrastructure

Astryx theming is built on a single principle: **a theme config is the codified representation of a design system**. The `defineTheme()` function takes a declarative config and produces outputs consumable by two different paths.

For related docs, see:
- [[API Conventions]] — Component API rules (naming, structure, composition)
- [[Night Watch Component Auditor]] — Automated nightly enforcement of theming and API conventions

> ⚠️ **Keep in sync.** The [[Night Watch Component Auditor]] enforces theming conventions automatically. When updating rules here, update the corresponding auditor check. When the auditor finds a gap not documented here, add it.

## Architecture Overview

```
                          defineTheme() input
                    ┌───────────────────────────────┐
                    │  name: 'ocean'                │
                    │  color: { accent: '#0077B6' } │
                    │  typography: { scale, body }  │
                    │  motion: { fast, medium }     │
                    │  tokens: { --color-*, ... }   │
                    │  components: { button: {...} }│
                    │  fonts: [{ family, url }]     │
                    │  icons: { ... }               │
                    └──────────┬────────────────────┘
                               │
                    ┌──────────▼────────────────────┐
                    │   Higher-Order Transforms     │
                    │                               │
                    │  color ───────► accent, bg,   │
                    │                surface, border│
                    │                text tokens    │
                    │  typography ──► text/heading  │
                    │                size tokens    │
                    │  motion ──────► duration      │
                    │                min/max tokens │
                    │                               │
                    │  Explicit tokens override     │
                    │  generated values (highest    │
                    │  precedence)                  │
                    └──────────┬────────────────────┘
                               │
                    ┌──────────▼────────────────────┐
                    │     DefinedTheme           │
                    │                               │
                    │  name: string                 │
                    │  tokens: Record<string,string>│
                    │  components: ComponentStyles  │
                    │  fonts: ThemeFontSource[]     │
                    │  icons: IconRegistry          │
                    │  css: string (generated)      │
                    └──────────┬────────────────────┘
                               │
                 ┌─────────────┴───────────────┐
                 │                             │
      ┌──────────▼───────────┐     ┌───────────▼───────────┐
      │  Runtime Path        │     │  Built Path           │
      │                      │     │                       │
      │  <Theme           │     │  astryx theme build   │
      │    theme={ocean}>    │     │    → ocean.css        │
      │                      │     │    → ocean.js         │
      │  Injects <style> at  │     │    → ocean.d.ts       │
      │  runtime with CSS    │     │                       │
      │  custom properties   │     │  Static CSS file with │
      │  on :scope           │     │  all tokens + @scope  │
      │                      │     │  component overrides + │
      │  Good for: dev,      │     │  variant type defs    │
      │  dynamic themes,     │     │                       │
      │  theme switching     │     │  Good for: production,│
      └──────────────────────┘     │  CDN delivery, SSR,   │
                                   │  zero runtime cost    │
                                   └───────────────────────┘
```

Both paths produce the same CSS custom properties. Components don't know or care which path delivered the tokens.

## Token Layers

| Group | Prefix | Examples |
|-------|--------|---------|
| **Color** | `--color-*` | `--color-accent`, `--color-text-primary`, `--color-border` |
| **Spacing** | `--spacing-*` | `--spacing-1` through `--spacing-12` |
| **Size** | `--size-*` | `--size-element-sm`, `--size-element-md`, `--size-element-lg` |
| **Radius** | `--radius-*` | `--radius-none`, `--radius-inner`, `--radius-element`, `--radius-container`, `--radius-page`, `--radius-full` |
| **Shadow** | `--shadow-*` | `--shadow-low`, `--shadow-med`, `--shadow-high`, `--shadow-inset-*` |
| **Duration** | `--duration-*` | `--duration-fast`, `--duration-medium`, `--duration-slow` (each with `-min`/`-max`) |
| **Ease** | `--ease-*` | `--ease-standard` |
| **Typography** | `--font-*`, `--text-*` | `--font-family-body`, `--font-size-base`, `--text-body-size`, `--text-body-leading` |

All color tokens use `light-dark()` for automatic dark mode:
```ts
'--color-accent': 'light-dark(#0064E0, #2694FE)'
```

### Neutral Gray Tokens

Four tokens cover "gray" backgrounds. Choosing the right one depends on what the element **is**, not what shade you want:

| Token | Role | Use for |
|-------|------|---------|
| `--color-neutral` | Neutral fill for self-contained elements | Buttons (secondary), badges, tokens, kbd, avatar fallback, pagination items, segmented control, selected nav items, chat bubbles, thumbnails |
| `--color-background-muted` | Background for containers with content inside | Sections, cards, code blocks, table zebra stripes, disabled input fills, progress/slider fill tracks, list rows |
| `--color-track` | Slim channel affordances read against body luminance | Slider rails, Spinner track |
| `--color-overlay-hover` | Translucent hover/active feedback | Hover on ghost buttons, list/menu item highlights, table row hover. Always applied via `@media (hover: hover)` or keyboard-highlight state. `--color-overlay-pressed` is its active-state twin |

**Decision tree:**
1. Is it a **hover, active, or keyboard-highlighted state**? → `--color-overlay-hover` (`--color-overlay-pressed` when active)
2. Is it a **slim track/rail** (slider, spinner)? → `--color-track`
3. Is it a **container with other content inside** (text, icons, controls)? → `--color-background-muted`
4. Is it a **self-contained element sitting on a surface**? → `--color-neutral`

> **`--color-background-body`** is reserved for **page-level backgrounds** only — `AppShell` is its one consumer. It should never appear on individual components; use `--color-background-muted` or `--color-neutral` instead.

> **Note:** `--color-overlay-hover` and `--color-background-muted` share a hex value in the default light theme (`#0536590C`). They are **semantically different** — overlay-hover is translucent and composites on top of any background; background-muted is a resting fill for content areas. Themes can (and do) differentiate them independently.

## Higher-Order Transforms

Instead of manually setting every token, themes can use **scale configs** that generate related tokens from a few parameters:

### color
```ts
color: { accent: '#0064E0', neutralStyle: 'cool', contrast: 'standard' }
```
Derives a full color palette from a single accent hex using the HCT perceptual color model — accent shades, backgrounds, surfaces, borders, and text colors for both light and dark modes. Status colors and fixed tokens (on-dark/on-light) use defaults.

### typography.scale
```ts
typography: { scale: { base: 14, ratio: 1.2 } }
```
Generates `--text-*` and heading sizes using a geometric progression. Typography also configures font families, weights, and roles (body, heading, code).

### radius
```ts
radius: { base: 4, multiplier: 1 }
```
Generates `--radius-inner` through `--radius-page` as `base × step × multiplier`. `--radius-none` and `--radius-full` are fixed and never scale. Setting `multiplier: 0` gives a sharp/brutalist look.

### motion
```ts
motion: { fast: 175, medium: 410, ratio: 0.75 }
```
Generates duration min/max variants.

**Precedence:** Explicit `tokens` always override scale-generated values.

## Cascade Model

The expected cascade for any visual property on a component, from lowest to highest priority:

1. **Component base** — the default look from `stylex.create()` in the component source
2. **Theme base overrides** — `defineTheme` component overrides targeting `base`
3. **Component variant/prop styles** — size, color, orientation from component props
4. **Theme variant overrides** — `defineTheme` overrides targeting specific variants or states
5. **Consumer overrides** — `xstyle`, `className`, or external CSS from the builder

Every theming decision should be evaluated against this model. A mechanism that breaks this ordering (e.g. a theme base override winning over a consumer's `xstyle`) is a bug, not a feature.

**Current implementation:** CSS layers partially express this (`@layer stylex` < `@layer astryx-theme` < unlayered consumer styles), but layers can't distinguish between levels 1/3 or 2/4 within the same layer. Component CSS vars sidestep the cascade entirely — they don't participate in specificity or layer conflicts. This is an area of active work.

## Component Theming

Use the [[Architecture Cheat Sheet]] for the component-side golden path; this section owns the detailed theming rules.

Astryx provides three mechanisms for per-component theming, each for a different use case.

### 1. Class targeting via `themeProps` (primary)

Every component and its visually distinct sub-elements render stable CSS class names. Theme authors override any CSS property directly on these targets.

**Rule:** `themeProps` should only be applied on visible elements that have base styles. Do not apply it on structural wrappers (display: contents, layout containers) or elements that exist only for positioning/event handling.

#### Principles for authoring theming targets

A theming target is a public API commitment — a stable seam consumers build against and we can't easily remove. Adding one is a design decision, not a mechanical convenience. These principles keep targets coherent across the system; apply them before exposing a new target.

1. **Target the element that carries the styling.** A target must sit on the element that actually paints the thing you're theming — never a wrapper that exists only for layout, positioning, or event handling. If a decorative glyph is wrapped in an inert/positioning div, the target belongs on the glyph, not the wrapper. If nothing at that spot paints, there is no target to add.

2. **State and size are data on the target, not new targets.** Reflect variants and runtime state (`selected`, `disabled`, `checked`, `expanded`, `size`, …) through `themeProps({ ... })` on the one target, which emits both the class token and the kebab-cased `data-*` attribute together. Never mint a separate `-disabled` / `-selected` sub-target for a state, and never hand-author a `data-*` attribute on the element — it must flow through `themeProps` so state stays consistent with how every other component exposes it. An option that can be selected and sized must carry `selected` and `size` in its `themeProps`, or a theme cannot express "selected option at large."

3. **One name and shape per concept, across components.** The same visual role uses the same target shape everywhere. An option row is `{component}-option` in every list-like component; a selection indicator, a radio dot, a caret, etc. share a consistent naming and state vocabulary across Selector, MultiSelector, DropdownMenu, RadioList, and so on. Independent components must not invent parallel names (`-item` vs `-option`, `-checkbox` vs `-marker`) for the same concept. When touching one, check the siblings and converge.

4. **Prefer inheritance over child targets.** If a CSS property cascades (font, color), put it on the parent target and let it propagate — do not add a child target just to restyle inherited content. Styling the option row's font should reach both the default label and any `renderOption` output; a dedicated `-label` target that only wraps the fallback span is both redundant and inconsistent (it silently misses custom-rendered content).

5. **Do not expose internal or non-guaranteed structure.** Dividers, decorative scaffolding, and layout wrappers are implementation details, not API. Do not add a target whose main purpose is to *remove* or *hide* an internal element — that is a signal the element's presence is itself a design question, not a theming one. Promote an internal element to a target only when there is a real consumer need and the element is a stable part of the contract.

6. **A target needs a stated visual intent — ideally a real use case.** "Structural selectors are brittle, so here's a seam" is not sufficient justification. Each target should say what appearance it unlocks, driven by an actual consumer need rather than exposed speculatively. Speculative targets are hard to remove once shipped.

7. **Consolidate at the design level first.** If components disagree on a visual (indicator glyph, checkbox size, separator treatment), resolve the design convergence before deciding it's themeable. Reach for a target only when the system genuinely needs per-theme variation — not to paper over an inconsistency that should be fixed once, in the design.

8. **Name the target `<component-kebab>-<part>`.** The root target is the component's own name kebab-cased — every word separated, exactly as the component spells it: `CheckboxInput` → `checkbox-input`, `ProgressBar` → `progress-bar`, `CodeBlock` → `code-block`. A sub-element appends its part to that root: `checkbox-input-label`, `progress-bar-fill`, `code-block-title`. **Never run a compound name together** (`progressbar`, `codeblock`, `hovercard`) — the key a theme author writes is the target minus the `astryx-` prefix, and a key that matches no target **fails silently**: no error, no warning, the rule simply never emits. Someone who writes `'progress-bar'` because the component is `ProgressBar` gets nothing and no explanation.

   Two deliberate exceptions:

   - **A container names its parts for the part, not the container.** `TabList` owns `tab`, `tab-strip`, `tab-indicator`; `Breadcrumbs` owns `breadcrumb-item`; `Stepper` owns `step`. A theme author is styling *a tab*, not *the tab list's tab*, and the plural-container prefix reads worse for no gain.
   - **A shared primitive owns the shared name.** `Indicator` owns `checkbox-indicator` and `radio-indicator` because it is the element both render; `Field` owns `input-clear-button` and `input-status-icon`, and the components that once shipped their own copies now deprecate onto it. One concept, one target — see principle 3.

   Neither exception licenses a run-together spelling. When the root is wrong, fix it with `deprecatedFor` (below) rather than a second parallel name.

```ts
defineTheme({
  name: 'meta',
  components: {
    // Base styles for all buttons
    button: {
      base: { fontWeight: '600', borderRadius: 'var(--radius-full)' },
      // Variant-specific — targets .astryx-button.secondary
      'variant:secondary': { backgroundColor: 'rgba(0,0,0,0.06)' },
    },
    // Sub-element: radio circle
    radio: {
      base: { borderWidth: '2px', borderColor: 'var(--color-border-emphasized)' },
      // State-specific — targets .astryx-radio.checked
      checked: { borderColor: 'var(--color-accent)', backgroundColor: 'var(--color-accent)' },
      disabled: { opacity: '0.5' },
    },
    // Sub-element: switch track
    switch: {
      base: { backgroundColor: 'var(--color-gray-background)' },
      checked: { backgroundColor: 'var(--color-positive)' },
    },
    // Sub-element: calendar day
    'calendar-day': {
      today: { fontWeight: '700', color: 'var(--color-accent)' },
      selected: { backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' },
    },
    // Sub-element: progressbar fill per variant
    'progressbar-fill': {
      'variant:positive': { backgroundColor: 'var(--color-positive)' },
      'variant:warning': { backgroundColor: 'var(--color-warning)' },
    },
    // Sub-element: banner icon per status
    'banner-icon': {
      'status:error': { color: 'var(--color-negative)' },
    },
  },
});
```

**Key syntax:**
- `base` → targets the class always
- `variant:value` or `prop:value` → targets the class + variant class (e.g. `.astryx-button.secondary`)
- `stateName` → targets the class + state class (e.g. `.astryx-radio.checked`)
- `state+state` → compound state (e.g. `.astryx-radio.checked.disabled`)
- `variant:value+state` → variant + state (e.g. `.astryx-button.destructive.disabled`)

**Combining variants and states:**

```ts
defineTheme({
  name: 'meta',
  components: {
    button: {
      // All destructive buttons
      'variant:destructive': { backgroundColor: 'var(--color-negative)' },
      // Destructive + disabled
      'variant:destructive+disabled': { backgroundColor: 'var(--color-background-muted)', opacity: '0.5' },
    },
    radio: {
      // Checked + disabled
      'checked+disabled': { borderColor: 'var(--color-border)', backgroundColor: 'var(--color-background-muted)' },
    },
  },
});
```

These generate `@scope` rules targeting stable `.astryx-*` class names, scoped under the theme's `data-astryx-theme` attribute.

### 2. Component CSS variables

Components expose CSS custom properties for values that participate in `calc()` expressions or need to cascade to children. There are two kinds:

#### Private vars — set via standard CSS properties

Some component vars are marked `private: true` in their doc file. These are internal implementation details managed by the **derived var expansion pipeline**. Theme authors don't set them directly — they write standard CSS properties instead:

```ts
defineTheme({
  name: 'rounded',
  components: {
    // borderRadius is expanded into the card's internal radius var automatically
    // padding is expanded into container layout tokens
    card: { base: { borderRadius: '20px', padding: '24px' } },
    'dropdown-menu': { base: { borderRadius: '16px', padding: '8px' } },
  },
});
```

The pipeline reads `derived` entries in each component's `.doc.mjs` and the compiled `derivedVarRegistry.ts` to know which CSS properties expand into which internal vars. `astryx theme build` errors if a theme tries to set a private var directly.

Concentric radius falls out naturally — child elements read the parent's internal radius and padding vars via `calc()`, and theme authors never need to know about it.

#### Public vars — set directly

Some vars don't map to any standard CSS property. These are marked as public in their doc file and set directly in component overrides:

```ts
defineTheme({
  name: 'meta',
  components: {
    button: {
      base: {
        '--button-press-scale': 'scale(0.95)',
        '--button-disabled-opacity': '0.4',
      },
    },
  },
});
```

Run `npx astryx component <Name>` to see which vars a component exposes. The CLI shows public vars that can be set directly and derived CSS properties that expand into private vars.

#### Container padding expansion

Container components (Card, Section, Dialog) have `expand: 'container'` in their derived entries. Writing `padding` on these components expands into downstream container tokens that drive padding, edge-to-edge dividers, and layout bleed. Padding longhands (`paddingBlock`, `paddingInline`, etc.) are also supported. See [[Container Padding System]] for the full token flow.

#### CSS variable naming convention

Component CSS variables follow this pattern:

```
--[_]<component>[-<part>]-<property>
```

- **`<component>`** — lowercase component name without Astryx prefix, matching `themeProps` output (e.g. `button`, `dropdown-menu`, `segmented-control`)
- **`<part>`** (optional) — sub-element within the component (e.g. `composer` in `chat-composer`, `icon-only` in `button-icon-only`)
- **`<property>`** — what the var controls (e.g. `radius`, `padding`, `opacity`)
- **`--_` prefix** — private vars use the underscore prefix; public vars omit it

Examples:
- `--_card-radius` — private, Card component, radius property
- `--_chat-composer-padding` — private, Chat component, composer part, padding property
- `--button-press-scale` — public, Button component, press-scale property

#### Adding vars to new components

1. Name the var following the convention above
2. Add it to StyleX styles with `private: true` in the doc if it's derivable from a standard CSS property
3. Document it in the component's `.doc.mjs` `theming.vars[]`
4. If derivable, add a `derived` entry in the doc and `derivedVarRegistry.ts`
5. The consistency test catches drift between source, docs, and registry

### 3. Custom variants (extensibility)

Themes add new prop values through `components` — the same field used for overrides. Any `prop:value` key where the value isn't a built-in gets treated as a new variant:

```ts
defineTheme({
  name: 'meta',
  components: {
    button: {
      // Override an existing variant
      'variant:secondary': { backgroundColor: 'rgba(0,0,0,0.06)' },
      // Add a new variant
      'variant:primary-muted': {
        backgroundColor: 'light-dark(#F2F4F6, #28292C)',
        color: 'var(--color-text-primary)',
      },
    },
    banner: {
      // Add a new status (Banner's extensible axis is status, not variant)
      'status:neutral': {
        backgroundColor: 'var(--color-background-muted)',
        color: 'var(--color-text-secondary)',
      },
    },
  },
});
```

**One API for overrides and extensions.** There is no separate `variants` field — `components` handles both. The CLI detects unknown values by reading the component's `.doc.mjs` file and generates TypeScript module augmentations for them.

**Extensible prop pattern.** All visual props use the `Map` interface pattern (`ButtonVariantMap`, `BannerStatusMap`, etc.), making any prop axis extensible via module augmentation:

```ts
// Generated by `astryx theme build`
declare module '@astryxdesign/core/Button' {
  interface ButtonVariantMap {
    'primary-muted': true;
  }
}
declare module '@astryxdesign/core/Banner' {
  interface BannerStatusMap {
    'neutral': true;
  }
}
```

#### Authoring extensible prop maps

`astryx theme build` generates module augmentations from theme component keys. For a key like `button: { 'variant:primary-muted': ... }`, the generated type output targets the public component subpath:

```ts
declare module '@astryxdesign/core/Button' {
  interface ButtonVariantMap {
    'primary-muted': true;
  }
}
```

That public module must own the map interface. Do **not** declare the map only in the implementation file and re-export it from the barrel; augmenting a re-exporting module creates a separate interface and the component prop type will not widen for consumers.

Correct pattern:

```ts
// packages/core/src/Button/index.ts
export interface ButtonVariantMap {
  primary: true;
  secondary: true;
  ghost: true;
  destructive: true;
}

export {Button} from './Button';
export type {ButtonProps, ButtonVariant} from './Button';

// packages/core/src/Button/Button.tsx
import type {ButtonVariantMap} from './index';

export type ButtonVariant = keyof ButtonVariantMap;

export interface ButtonProps {
  variant?: ButtonVariant;
}
```

Why this matters: consumers compile against `@astryxdesign/core/Button` (the package export). With `moduleResolution: "bundler"`, deep implementation files like `@astryxdesign/core/dist/Button/Button` are not public exports and cannot be used as augmentation targets. The map and the generated augmentation therefore need to meet at the public subpath.

Subtargets follow the same rule, but the owner module may be the parent component. For example, a target such as `avatar-status-dot` is documented under the `Avatar` component family, so its generated augmentation targets `@astryxdesign/core/Avatar` and the `AvatarStatusDotVariantMap` must be exported there. If a subtarget has its own exact public subpath and docs, prefer that exact module.

**Runtime fall-through.** Unknown values need no component change to render: `variantStyles[value]` is `undefined` for a key the component does not know, StyleX drops it, and the element gets base styles only. The theme's `components` entry supplies the visual definition through the class that `themeProps` puts on the element.

For every extensible visual prop:

1. Declare the `*Map` interface in the public subpath barrel that theme build will augment.
2. Import that map into the implementation with a normal `import type` and derive the prop type from it (`keyof FooVariantMap`). Avoid `import()` type annotations for this pattern.
3. Keep `.doc.mjs` `theming.targets[].className` and `visualProps` in sync with `themeProps()`; theme build uses docs to resolve public augmentation targets and known built-in values.
4. Add a regression that builds a theme with a custom value, imports the generated `.d.ts`, and type-checks consumer JSX through the public component subpath under `moduleResolution: "bundler"`.
5. Run `pnpm -F @astryxdesign/core build` and `pnpm -F @astryxdesign/cli sync:api-types` after changing these maps or the theme build generator.

**Pseudo-class overrides.** Component overrides support pseudo-class selectors for interaction states, eliminating the need for CSS custom property escape hatches:

```ts
components: {
  radio: {
    base: {
      borderColor: '#8F9296',
      ':hover': { borderColor: 'color-mix(in srgb, #8F9296, black 20%)' },
      ':focus-visible': { outline: '2px solid var(--color-accent)' },
    },
  },
}
```

**Runtime theme limitation:** Runtime themes get correct behavior but no TypeScript autocomplete. Build-time themes via `astryx theme build` are the primary path for full type safety.


## On-Media Theming (Inverted Surfaces)

Components like toasts, tooltips, and dark popovers render on surfaces with a different luminance than the page. `MediaTheme` handles the token inversion so children render correctly.

### How it works

1. **`color-scheme`** is the primary mechanism — setting `color-scheme: dark` on the media element makes all `light-dark()` tokens resolve to their dark-side values automatically.
2. A small set of tokens need explicit overrides (text/icon primary use `var(--color-on-dark)` instead of dark-mode grey, accent collapses to on-color).
3. Parent theme's **component overrides flow through** — structural styling (border-radius, font-weight, text-transform) is preserved. Only color tokens change.
4. Themes can further customize components on media surfaces via `onDark.components` / `onLight.components`.

### defineTheme config

```ts
defineTheme({
  name: 'default',
  tokens: { ... },
  components: {
    button: {
      'variant:secondary': {
        backgroundColor: 'light-dark(rgba(5, 54, 89, 0.1), rgba(223, 226, 229, 0.2))',
      },
    },
  },

  // On-media overrides — same shape as the main theme (tokens + components)
  onDark: {
    // tokens: { ... },  // override defaults if needed
    components: {
      button: {
        'variant:secondary': {
          backgroundColor: 'color-mix(in srgb, white 20%, transparent)',
        },
      },
    },
  },
  onLight: {
    components: {
      button: {
        'variant:secondary': {
          backgroundColor: 'color-mix(in srgb, black 10%, transparent)',
        },
      },
    },
  },
});
```

### Generated CSS

On-media rules live in a separate `@scope` block with the same `to ([data-astryx-theme])` boundary as the main theme rules:

```css
@scope ([data-astryx-theme="default"]) to ([data-astryx-theme]) {
  [data-astryx-media="dark"] {
    color-scheme: dark;
    --color-text-primary: var(--color-on-dark);
    --color-icon-primary: var(--color-on-dark);
    --color-accent: var(--color-on-dark);
  }

  [data-astryx-media="dark"] .astryx-button.secondary {
    background-color: color-mix(in srgb, white 20%, transparent);
  }

  [data-astryx-media="light"] {
    color-scheme: light;
    --color-text-primary: var(--color-on-light);
    --color-icon-primary: var(--color-on-light);
    --color-accent: var(--color-on-light);
  }

  [data-astryx-media="light"] .astryx-button.secondary {
    background-color: color-mix(in srgb, black 10%, transparent);
  }
}
```

### MediaTheme component

```tsx
// Dark surface (e.g. toast on a light page)
<div style={{ backgroundColor: 'var(--color-background-inverted)' }}>
  <MediaTheme mode="dark">
    <Button label="Undo" variant="ghost" />
    <Link href="#">View details</Link>
  </MediaTheme>
</div>
```

The component renders `display: contents` with `data-astryx-media` + `color: var(--color-text-primary)` for inherited text color. No runtime token computation — everything is resolved via CSS.

### Token rules for `--color-on-dark` / `--color-on-light`

These tokens must be **absolute values**, not mode-relative `light-dark()` tuples:

- `--color-on-dark` should always be light (e.g. white) — it's "the color to use ON a dark surface"
- `--color-on-light` should always be dark (e.g. near-black) — it's "the color to use ON a light surface"

If a theme defines these as `light-dark()` tuples, the `color-scheme` flip on the media element will resolve to the wrong side.

### useImageMode hook

Auto-detects whether an image is predominantly dark or light:

```tsx
function ImageCard({ src }: { src: string }) {
  const mode = useImageMode(src);
  return (
    <div style={{ backgroundImage: `url(${src})` }}>
      <MediaTheme mode={mode ?? 'dark'}>
        <Text>Auto-detected text color</Text>
      </MediaTheme>
    </div>
  );
}
```

Uses `OffscreenCanvas` with 10×10 sampling and perceptual brightness (BT.709 luma). Supports regional sampling via normalized coordinates.

## Theming Targets Reference
Each component documents its theming targets in its `.doc.mjs` file. Targets have **variants** (from props) and **states** (from runtime state), both expressed as CSS class names.

```ts
// Example: Button has variant and size as visual props
components: {
  button: {
    base: { fontWeight: '600' },
    'variant:secondary': { backgroundColor: 'rgba(0,0,0,0.06)' },
    'size:sm': { padding: '4px 8px' },
  },
  // Sub-elements have their own targets
  'calendar-day': {
    today: { fontWeight: '700', color: 'var(--color-accent)' },
    selected: { backgroundColor: 'var(--color-accent)' },
  },
}
```

Run `npx astryx component <Name>` for the full theming section of any component — targets, variants, states, vars, and `defineTheme` examples. The doc files are the source of truth; this wiki intentionally avoids exhaustive lists that go stale.

### Renaming a target

A shipped target is frozen: someone's theme selects it, and removing it breaks their app silently. Rename by **emitting both names** and marking the old one, never by swapping.

```js
// {Name}.doc.mjs — the old target keeps working, and says what replaced it
{className: 'astryx-progressbar', deprecatedFor: 'progress-bar'},
{className: 'astryx-progress-bar'},
```

The component renders both classes, so existing themes resolve unchanged and new ones use the correct name. `deprecatedFor` names the **key**, not the class — the same string a theme author writes in `components: {}`. The old spelling drops in the next major.

An **unreleased** target — merged but not in a published version — is not frozen. Rename it outright, in place, before the cut.


### CLI theme config

Set the active theme so the CLI includes custom variants automatically:

```json
{
  "astryx": { "theme": "./src/theme.ts" }
}
```

Or: `ASTRYX_THEME=@astryxdesign/theme-meta npx astryx component Button`

Resolution order: file path → package name → `@astryxdesign/theme-{name}` convention.

## Font Declarations

Themes declare font dependencies via a `fonts` field:

```ts
defineTheme({
  name: 'meta',
  fonts: [
    { family: 'Figtree', url: 'https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700' },
  ],
  tokens: { '--font-body': 'Figtree, -apple-system, sans-serif' },
});
```

**Loading (layered approach):**
1. **Best:** Consumer loads fonts in `<head>` — no FOUC
2. **Good:** `astryx theme build` prints a warning with the `<link>` snippet
3. **Fallback:** `<Theme>` injects `<link>` at runtime — late but correct, with a dev warning

```tsx
// Vite / plain HTML
<link rel="stylesheet" href={theme.fonts[0].url} />

// Next.js
import { Figtree } from 'next/font/google';
```

Themes with system font stacks have no `fonts` field — no action needed.

## Domain Tokens

Feature-specific tokens beyond the core set (syntax highlighting, dataviz palettes). Live in `domainTokens/` and `syntax/` for tree-shaking — importing core components doesn't pull these in.

| Domain | Prefix | Token Count | Package |
|--------|--------|------------|---------|
| **Syntax highlighting** | `--color-syntax-*` | 14 | `@astryxdesign/core/theme/syntax` |
| **Data visualization** | `--color-data-*` | TBD | `@astryxdesign/core/theme` |

## Syntax Highlighting Themes

Code components (`CodeBlock`, `CodeEditor`) use 14 syntax tokens for coloring. These are independent from the core theme — they can be configured at multiple levels.

### The 14 Syntax Tokens

| Token | Role | Default (derived from palette) |
|-------|------|-------------------------------|
| `--color-syntax-keyword` | Control flow (`if`, `return`, `const`) | `var(--color-text-accent)` |
| `--color-syntax-string` | String literals | `var(--color-text-green)` |
| `--color-syntax-comment` | Comments (passive, subdued) | `var(--color-text-secondary)` |
| `--color-syntax-number` | Numeric literals | `var(--color-text-orange)` |
| `--color-syntax-function` | Function/method names | `var(--color-text-blue)` |
| `--color-syntax-type` | Types, interfaces, classes | `var(--color-text-purple)` |
| `--color-syntax-variable` | Identifiers (neutral) | `var(--color-text-primary)` |
| `--color-syntax-operator` | Operators (`=`, `+`, `=>`) | `var(--color-text-cyan)` |
| `--color-syntax-constant` | Built-in constants (`true`, `null`) | `var(--color-text-orange)` |
| `--color-syntax-tag` | HTML/JSX tags | `var(--color-text-red)` |
| `--color-syntax-attribute` | HTML/JSX attributes | `var(--color-text-teal)` |
| `--color-syntax-property` | Object properties | `var(--color-text-cyan)` |
| `--color-syntax-punctuation` | Brackets, semicolons | `var(--color-text-disabled)` |
| `--color-syntax-background` | Code block surface | `var(--color-background-muted)` |

**Key design decision:** Defaults derive from the theme's named palette via `var()` references. Any theme that defines its color ramp gets coherent syntax highlighting for free — no explicit syntax configuration needed.

### Cascading Priority

Syntax tokens resolve in this order (highest priority wins):

```
1. SyntaxTheme provider (closest ancestor)
2. Theme tokens (--color-syntax-* in defineTheme)
3. Built-in defaults (var() references to palette)
```

### Configuration Approaches

#### 1. Automatic (no config needed)

Every theme gets syntax highlighting by default. The `var()` fallbacks resolve to the theme's named palette:

```ts
// This theme gets syntax highlighting automatically —
// keywords use the theme's accent, strings use green, etc.
const myTheme = defineTheme({
  name: 'my-theme',
  tokens: {
    '--color-text-accent': '#e11d48',
    '--color-text-green': '#16a34a',
    // ... the named palette drives syntax colors
  },
});
```

#### 2. Explicit tokens in defineTheme

Override individual syntax tokens alongside other theme tokens:

```ts
const myTheme = defineTheme({
  name: 'my-theme',
  tokens: {
    // Regular theme tokens
    '--color-accent': ['#0077B6', '#48CAE4'],

    // Explicit syntax overrides
    '--color-syntax-keyword': 'light-dark(#c678dd, #c678dd)',
    '--color-syntax-string': 'light-dark(#98c379, #98c379)',
    '--color-syntax-background': 'light-dark(#fafafa, #282c34)',
  },
});
```

This is the approach used by the default and neutral themes — they set all 14 syntax tokens explicitly for precise control over the code highlighting palette.

#### 3. SyntaxTheme provider (runtime override)

Wrap a region of the app to apply a different syntax theme. Useful for coding tools where users pick their preferred theme:

```tsx
import {SyntaxTheme} from '@astryxdesign/core/theme/syntax';
import {dracula} from '@astryxdesign/theme-syntax';

// User picks "Dracula" in settings
<SyntaxTheme theme={userPreferredSyntaxTheme}>
  <CodeEditor />
  <CodePreview />
</SyntaxTheme>
```

The provider sets CSS custom properties on a wrapper div. Child code components inherit via cascade — no context reads needed.

#### 4. Custom syntax themes

Create your own with `defineSyntaxTheme()`:

```ts
import {defineSyntaxTheme} from '@astryxdesign/core/theme/syntax';

const cyberpunk = defineSyntaxTheme({
  name: 'cyberpunk',
  tokens: {
    keyword: '#ff2a6d',
    string: '#05d9e8',
    comment: '#4a5568',
    number: '#d1f7ff',
    function: '#ff6ac1',
    type: '#7efff5',
    variable: '#e2e8f0',
    operator: '#ff9e64',
    constant: '#d1f7ff',
    tag: '#ff2a6d',
    attribute: '#7efff5',
    property: '#05d9e8',
    punctuation: '#718096',
    background: '#0d0221',
  },
});
```

### Community Theme Presets

`@astryxdesign/theme-syntax` ships 11 presets mapped to the 14-token architecture. All original themes are MIT licensed.

| Dark Themes | Light Themes |
|-------------|-------------|
| One Dark Pro | GitHub Light |
| Dracula | Solarized Light |
| Monokai | One Light |
| Nord | Catppuccin Latte |
| Tokyo Night | Tokyo Night Light |
| Catppuccin Mocha | |

```ts
import {dracula, nord, githubLight} from '@astryxdesign/theme-syntax';
```

See `THIRD_PARTY_LICENSES.md` in the package for full attribution.

### Architecture

```
┌─────────────────────────────────────────────────────┐
│ @astryxdesign/core                                  │
│                                                     │
│  theme/syntax/                                      │
│    tokens.ts          14 CSS custom property defaults│
│    defineSyntaxTheme  API for custom themes          │
│    SyntaxTheme     Provider component             │
│    useSyntaxTheme     Context hook                   │
│                                                     │
│  theme/domainTokens/  Aggregator for defineTheme     │
│                                                     │
│  CodeBlock/           Consumes --color-syntax-*      │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ @astryxdesign/theme-syntax     Separate package     │
│                                                     │
│  11 community presets (6 dark, 5 light)              │
│  All MIT licensed                                    │
│  THIRD_PARTY_LICENSES.md                             │
└─────────────────────────────────────────────────────┘
```

Syntax tokens are **not** StyleX vars — they're plain CSS custom properties set via `var()` fallbacks, inline styles (from SyntaxTheme), or theme token overrides. This keeps them tree-shakeable and independent of the StyleX compilation step.

## Consumption Paths

### Source build (StyleX interop)
Import components from `@astryxdesign/core`, theme from `@astryxdesign/theme-neutral`. StyleX compiler extracts and deduplicates styles at build time.

**If using theme component overrides**, enable `useCSSLayers: true` in your StyleX plugin config. This establishes the correct cascade:

1. `@layer stylex` — component base styles
2. `@layer astryx-theme` — theme overrides
3. Unlayered — consumer styles (always win)

Without `useCSSLayers`, StyleX output is unlayered and will beat layered theme overrides regardless of specificity (per the CSS cascade spec).

```ts
// vite.config.ts
stylexPlugin({ useCSSLayers: true })
```

### Dist build (any styling library)
Import pre-built CSS: `@astryxdesign/core/dist/astryx.css` + `@astryxdesign/theme-neutral/dist/theme.css`. StyleX output is already layered — theme overrides work out of the box.

### CDN (zero build)
Link to CSS files directly. No bundler required. Layers are pre-configured.

## Theme Switching

`<Theme>` sets a `data-astryx-theme` attribute on its root element. Switching themes is a single attribute change — all components respond instantly via CSS custom properties.

```tsx
<Theme theme={isDark ? darkTheme : lightTheme} mode="system">
  <App />
</Theme>
```

For `light-dark()` tokens, the `mode` prop controls `color-scheme` on the scope element. Mode `"system"` follows `prefers-color-scheme`.
