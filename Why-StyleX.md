# Why StyleX

XDS uses [StyleX](https://stylexjs.com/) for all **internal** component styling. This page explains the decision and the reasoning behind it.

> **Updated March 2026** — XDS consumers no longer need StyleX. Components ship as pre-compiled CSS and accept `className`, `style`, and `xstyle` for overrides. StyleX remains the authoring tool for the system team. See [[StyleX Distribution]] for the consumer experience.

---

## The Decision

XDS uses StyleX internally instead of Tailwind CSS. This was a deliberate choice driven by XDS's core architectural requirements: compile-time constraint enforcement, scoped theming, and evolution safety.

Tailwind is a great tool — it's ergonomic, well-known by developers and AI models alike, and has a massive ecosystem. But XDS is a design system that ships to many consumers, and the properties that matter most for **authoring** a design system are different from what matters for **consuming** one.

---

## Key Reasons

### 1. Compile-Time Constraint Enforcement

StyleX uses TypeScript to enforce that only valid tokens are used. There are no escape hatches — if a token doesn't exist, the code doesn't compile.

Tailwind v4's `@theme` directive can constrain which utility classes are generated, but arbitrary values (`mt-[13px]`, `bg-[#ff0000]`) still compile. This is fine for applications, but for a design system where constraints are the product, enforcement needs to be at the language level.

```tsx
// StyleX: invalid tokens are compile errors
import { colors } from './tokens.stylex';
const styles = stylex.create({
  bad: { color: colors.doesNotExist }, // ← TypeScript error
});

// Tailwind: arbitrary values bypass the theme
<div className="bg-[#ff0000]" /> // ← compiles fine
```

### 2. Scoped Theming (Internal)

StyleX's `createTheme()` applies token overrides to a DOM subtree. This is first-class for authoring themes within the system — you define a theme and all components inside use those values.

```tsx
// Theme authoring with StyleX (system team)
const darkPanel = stylex.createTheme(colors, {
  background: '#1a1a1a',
  primaryText: 'white',
});
```

Themes are authored as TypeScript files and compiled into CSS stylesheets. Consumers import the theme stylesheet — no StyleX needed. For scoped overrides, consumers can also set CSS custom properties directly. See [[StyleX Distribution]].

### 3. Type-Safe Theming

StyleX tokens are TypeScript values. Theme overrides are type-checked against the original token definitions. If a token is renamed or removed, every theme gets a compile error.

```tsx
// Theme override — type-checked against the definition
const myTheme = stylex.createTheme(colors, {
  primaryText: 'purple',
  accent: 'red',
  typo: 'green', // ← TypeScript error: 'typo' doesn't exist
});
```

This matters for the system team maintaining multiple themes. Themes are authored as TypeScript files using `stylex.createTheme()` for type safety, then compiled into CSS stylesheets that consumers import. The "contract" is the documented CSS custom property names.

### 4. No Public CSS Classes

StyleX generates atomic, deterministic class names that are implementation details. Consumers interact with components through typed props, not class strings. This means XDS can refactor its internal styling without breaking consumers.

With Tailwind, class names are semantic (`bg-primary`, `text-lg`) and become an implicit public API. Consumers inspect the DOM, depend on class names, and breakage becomes invisible until production.

### 5. Bundle Scaling

StyleX deduplicates identical style property-value pairs across the entire application. CSS size grows sublinearly — it plateaus as more components reuse the same atomic styles. For a 40+ component library, this keeps the pre-compiled CSS bundle small.

---

## Token Tier Model

XDS uses a three-tier token architecture that controls what consumers can access:

```
┌─────────────────────────────────────────────────────┐
│  PRIMITIVE TOKENS (never exposed)                  │
│  --color-purple-500: #8b5cf6                       │
│  --spacing-16: 1rem                                │
├─────────────────────────────────────────────────────┤
│  SEMANTIC TOKENS (CSS custom properties)           │
│  --xds-color-primary: var(--color-purple-500)      │
│  --xds-spacing-md: var(--spacing-16)               │
│  Consumers override these with plain CSS           │
├─────────────────────────────────────────────────────┤
│  COMPONENT API (the public contract)               │
│  <XDSButton variant="primary" />                   │
│  Props + className — no StyleX needed              │
└─────────────────────────────────────────────────────┘
```

- **Standard users** interact through props, `className`, and `style` — maximum evolution freedom for the system.
- **Theme authors** write TypeScript theme files that compile to CSS stylesheets — type-safe authoring, zero-config consumption.
- **Swizzlers** override semantic CSS variables for consistency while customizing.
- **Primitive tokens** are not exposed — they can change without notice.

StyleX makes this tiered model natural internally: you choose what to export via `defineVars()`. Internal tokens stay internal. The compiled output exposes only the semantic tier as CSS custom properties.

---

## Authoring vs Consuming

A key insight: the styling technology choice is **separate** for system authors and system consumers.

| Concern | System Authors | System Consumers |
|---------|---------------|-----------------|
| **Styling tool** | StyleX | Any (Tailwind, CSS Modules, plain CSS) — or StyleX via `xstyle` |
| **Override mechanism** | `stylex.create()` + tokens | `className` + `style` as primary; `xstyle` for StyleX consumers |
| **Build requirement** | StyleX Babel plugin | None — import pre-compiled CSS |
| **Constraint enforcement** | Compile-time (TypeScript) | Convention (documented tokens) |
| **Theme authoring** | `stylex.createTheme()` (type-safe) | TS theme file → compiled CSS stylesheet |

This separation was a deliberate evolution. Early versions required consumers to run StyleX, which created friction — especially for AI-assisted development where LLMs couldn't reliably write StyleX. By compiling internally and shipping CSS, XDS keeps StyleX's benefits for authoring while giving consumers a zero-config experience.

---

## Tradeoffs Acknowledged

### AI Familiarity

Tailwind dominates AI training data. LLMs generate Tailwind fluently and struggle with StyleX's less common patterns. This matters for **component authors** on the system team.

For consumers, the AI gap is eliminated: components use typed props (`<XDSButton variant="primary" />`), and custom styling uses `className` or `style` — which every LLM handles natively. Consumers who use StyleX can also use `xstyle` for compile-time validated overrides.

### Verbose Syntax

StyleX uses JavaScript objects where Tailwind uses concise class strings. A Tailwind `group-hover:opacity-100` is two words; the equivalent StyleX pattern requires defining CSS variables across multiple files. This is the cost of StyleX's encapsulation guarantees — worth it for a component library, but real for component authors.

### Smaller Ecosystem

Tailwind has far more community components, templates, and tooling. XDS is a self-contained system so this matters less, but contributors coming from Tailwind backgrounds face a learning curve when authoring components.

### Complex Selectors

Parent-child state relationships (e.g., "show delete button when list item is hovered") are ergonomic in Tailwind (`group-hover:*`) but require a CSS variables workaround in StyleX. The pattern works and is pure CSS (no runtime), but it's more verbose to set up.

---

## Tailwind Interop

XDS ships pre-compiled CSS and accepts `className`, `style`, and `xstyle` on all components. Consumers who use StyleX get `xstyle` for compile-time validated overrides; everyone else uses `className` with their preferred CSS tool. This makes Tailwind interop straightforward:

```tsx
// Use Tailwind utilities directly on XDS components
<XDSButton className="mt-4 shadow-lg" variant="primary">Save</XDSButton>

// Use XDS tokens in Tailwind via CSS custom properties
<div className="bg-[var(--xds-color-surface)] p-[var(--xds-spacing-space4)]">
  <XDSCard>...</XDSCard>
</div>
```

For deeper integration, a Tailwind preset can map XDS tokens to Tailwind utilities:

```css
@theme {
  --color-primary: var(--xds-color-accent);
  --color-surface: var(--xds-color-surface);
  --spacing-sm: var(--xds-spacing-space2);
}
```

This gives Tailwind consumers access to the same design tokens without compromising XDS's internal enforcement. The tokens are the bridge — not the class names.

---

## Summary

| Factor                  | StyleX (internal authoring)             | Consumer experience              |
|-------------------------|-----------------------------------------|----------------------------------|
| Constraint enforcement  | Compile-time via TypeScript             | Convention (documented tokens)   |
| Scoped theming          | First-class (`createTheme`)             | Import compiled theme CSS or override CSS variables |
| Type safety             | Full — tokens, themes, variants         | Props are typed, CSS vars are not |
| Build requirement       | StyleX Babel plugin                     | None — import CSS file           |
| Override mechanism      | `stylex.create()` + tokens              | `className`, `style`, or `xstyle` |
| AI familiarity          | Lower (system team concern)             | High (`className` is universal)  |
| Bundle scaling          | Sublinear (atomic dedup)                | Single CSS file, gzip-friendly   |

StyleX is the right choice for **authoring** a design system where constraints are the product. The pre-compiled CSS distribution means consumers never need to know or care that StyleX is used internally.
