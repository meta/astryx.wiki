# API Conventions

Consolidated reference for XDS component API conventions. This is a decision doc — it states what the conventions **are**.

For related decisions, see:
- [[Why StyleX]] — Styling architecture rationale
- [[StyleX Distribution]] — How components are packaged

---

## Component Naming

### Anatomy

```
<System><Namespace><Variant><Type><Postfixes>
```

| Segment   | Required | Example           | Notes                                                                          |
| --------- | -------- | ----------------- | ------------------------------------------------------------------------------ |
| System    | ✓        | `XDS`             | Always `XDS` for this design system                                            |
| Namespace |          | `Layout`          | Groups related components (e.g. `XDSLayoutHeader`, `XDSLayoutPanel`)           |
| Variant   |          | `Icon`            | Distinguishes visual/behavioral variants (use sparingly — prefer concise APIs) |
| Type      | ✓        | `Input`, `Button` | The component's role                                                           |
| Postfixes |          | `Item`, `Group`   | Compositional parts                                                            |

**Examples:** `XDSButton`, `XDSTextInput`, `XDSSelector`, `XDSCheckboxInput`, `XDSVStack`

### File Naming

Files match export names (prefixed). This is the LLM-friendly default — no re-export indirection.

```
packages/core/src/Button/
├── XDSButton.tsx          → exports XDSButton
├── XDSButton.test.tsx
├── Button.doc.mjs     → typed docs (ComponentDoc)
└── index.ts               → re-exports from XDSButton.tsx

apps/storybook/stories/
└── Button.stories.tsx     → Storybook stories (separate from core)
```

> **Tip:** A `create-component` CLI command exists to scaffold this structure, though it may need manual adjustments.

### File Structure

Component source lives in `packages/core/src/`, stories live in `apps/storybook/stories/`:

| File                                          | Purpose                      |
| --------------------------------------------- | ---------------------------- |
| `packages/core/src/<Name>/XDS<Name>.tsx`      | Component implementation     |
| `packages/core/src/<Name>/XDS<Name>.test.tsx` | Colocated unit tests         |
| `packages/core/src/<Name>/index.ts`           | Public exports               |
| `packages/core/src/<Name>/<Name>.doc.mjs`     | Typed component documentation |
| `packages/core/src/<Name>/types.ts`           | Shared types (if needed)     |
| `packages/core/src/<Name>/utils.ts`           | Internal helpers (if needed) |
| `packages/core/src/<Name>/hooks.ts`           | Internal hooks (if needed)   |
| `apps/storybook/stories/<Name>.stories.tsx`   | Storybook stories            |

### File Header

Every component file includes a structured header for traceability:

```tsx
/**
 * @file XDSButton.tsx
 * @input Uses React forwardRef, ButtonHTMLAttributes, ReactNode
 * @output Exports XDSButton component, XDSButtonProps, XDSButtonVariant types
 * @position Core implementation; consumed by index.ts, tested by XDSButton.test.tsx
 *
 * SYNC: When modified, update these files to stay in sync:
 * - /packages/core/src/Button/Button.doc.mjs
 * - /packages/core/src/Button/XDSButton.test.tsx
 * - /packages/core/src/Button/index.ts
 * - /apps/storybook/stories/Button.stories.tsx
 */
```

---

## Hook Naming

Public hooks use the `useXDS` prefix:

| Prefix | Scope | Examples |
|--------|-------|---------|
| `useXDS` | Public API | `useXDSCollapsible`, `useXDSPopover`, `useXDSTheme` |
| `use` (no prefix) | Internal only | `useFocusTrap`, `useControllableState` |

Utility hooks that can be generally applied and have no strict connection to XDS concepts can skip the prefix (e.g., `useGridFocus`, `useListFocus`).

---

## Prop Naming

### Booleans

Always prefix with `is` or `has`.

| Prefix | Meaning            | Examples                                                               |
| ------ | ------------------ | ---------------------------------------------------------------------- |
| `is`   | State or condition | `isDisabled`, `isRequired`, `isOptional`, `isLabelHidden`, `isLoading` |
| `has`  | Feature toggle     | `hasAutoFocus`, `hasClear`, `hasSeconds`                               |

### Callbacks

Pattern: `on{Verb}{Scope?}`

Scope is optional — use it when a component has multiple parts that could apply to the same verb, to disambiguate. When there's only one thing the verb could apply to, omit the scope.

| Type           | Pattern           | Examples                                         |
| -------------- | ----------------- | ------------------------------------------------ |
| Sync handler   | `on{Verb}`        | `onClick`, `onChange`, `onBlur`                  |
| Scoped handler | `on{Verb}{Scope}` | `onSidebarCollapsedChange`, `onVisibilityChange` |
| Async action   | `on{Verb}Action`  | `onClickAction`, `onChangeAction`                |

**When to add scope:** If a component has multiple things that could toggle, change, or collapse, add scope to clarify which one. For example, `XDSAppShell` has `onSidebarCollapsedChange` because the shell could have multiple collapsible areas.

#### Visibility Callbacks

All components with open/close behavior use a single unified callback:

```ts
onOpenChange?: (isOpen: boolean) => void;
```

The boolean parameter tells you whether the component is opening (`true`) or closing (`false`). This applies to: `XDSDialog`, `XDSDialogHeader`, `XDSHoverCard`, `XDSTooltip`, `XDSPopover`, `XDSDropdownMenu`, `XDSMobileNav`.

> **Note:** Internal hooks (`useXDSPopover`, `useXDSHoverCard`, `useXDSTooltip`) still use `onShow`/`onHide` internally. These are implementation details — the public component API is `onOpenChange`.

#### Primary Change Callback

Use `onChange` for the primary value-change callback on a component. Don't scope it unless the component has multiple independent values that can change.

```ts
// ✅ Primary callback — no scope needed
onChange?: (value: string) => void;

// ❌ Don't use onValueChange, onSelectionChange for the primary callback
onValueChange?: (value: string) => void;
```

> **Decision (March 2026 API audit):** `XDSCollapsibleGroup` was renamed from `onValueChange` to `onChange` to follow this convention.

### Enums / String Unions

Use `camelCase` values:

```ts
variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
size?: 'sm' | 'md' | 'lg';
```

### Common Enum Values

Enum values should align with CSS token names where applicable:

| Prop      | Values                 | Matches Token                         |
| --------- | ---------------------- | ------------------------------------- |
| `size`    | `'sm' \| 'md' \| 'lg'` | `--size-sm`, `--size-md`, `--size-lg` |
| `padding` | `'sm' \| 'md' \| 'lg'` | `--spacing-*` tokens                  |
| `margin`  | `'sm' \| 'md' \| 'lg'` | `--spacing-*` tokens                  |
| `variant` | component-specific     | —                                     |

### Directional Props

Use `start`/`end` instead of `left`/`right` for RTL support:

| ✅ Do        | ❌ Don't       |
| ------------ | -------------- |
| `startIcon`  | `leftIcon`     |
| `paddingEnd` | `paddingRight` |
| `endContent` | `rightContent` |

### HTML Attribute Collisions

Prefix with `html` when wrapping native attributes to avoid collisions:

```ts
htmlName?: string;   // maps to <input name="...">
htmlFor?: string;    // maps to <label htmlFor="...">
```

---

## Required vs Optional Props

| Prop Category                  | Required? | Rationale                                                                                                                                     |
| ------------------------------ | --------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `label` (interactive elements) | ✓         | Accessibility — buttons and inputs need labels. Not required for display components (e.g. `XDSText`, `XDSLink` where content _is_ the label). |
| `value` / `onChange`           | ✓         | Controlled components need both                                                                                                               |
| `children`                     | ✓         | When the component has no meaningful output without content (e.g. `XDSButton` needs a label or children)                                      |
| Visual variants                | Optional  | Safe defaults exist (`variant='secondary'`, `size='md'`)                                                                                      |
| Boolean flags                  | Optional  | Default to `false`                                                                                                                            |
| Event handlers                 | Optional  | Not all uses need them                                                                                                                        |

**Principle:** Make behavioral/structural props required. Make presentation props optional with sensible defaults.

---

## Composition vs Config

| Use Composition When                        | Use Config (Props) When                   |
| ------------------------------------------- | ----------------------------------------- |
| Content is arbitrary/user-defined           | Options are finite and well-known         |
| Children need access to parent context      | Prop controls a single visual attribute   |
| Flexibility is needed for unknown use cases | Consistency matters more than flexibility |

**Examples:**

- **Config:** `variant`, `size`, `isDisabled` — finite, well-known values
- **Composition:** `children`, `icon` as ReactNode, render functions for custom items

```tsx
// Config: finite variants
<XDSButton variant="primary" size="md" label="Save" />

// Composition: custom content via render function
<XDSSelector items={items} value={v} onChange={setV} label="Pick">
  {(item) => <CustomItem icon={item.icon} label={item.label} />}
</XDSSelector>
```

### Slot Props

When a parent component accepts composed children via named props (slots), follow these rules:

**1. Slots are passthrough.** The parent renders the slot content directly — it never wraps it in another component.

```tsx
// ✅ Consumer composes the full element, parent just renders it
<XDSAppShell
  topNav={<XDSTopNav items={navItems} />}
  sideNav={<XDSSideNav sections={sections} />}
  mobileNav={<XDSMobileNav isOpen={isOpen} onOpenChange={setIsOpen} />}
/>

// ❌ Parent wraps slot content in its own component
<XDSAppShell mobileNav={content} isMobileNavOpen={isOpen} onMobileNavOpenChange={setOpen} />
```

**2. Don't hoist child props onto parents.** If `isOpen` and `onOpenChange` belong to `XDSMobileNav`, they stay on `XDSMobileNav`. Adding parallel props to the parent duplicates the API surface and breaks the composition pattern.

**3. Every slot follows the same pattern.** The contract is `slotName={<XDSComponent props />}` — no exceptions. If you find yourself adding slot-specific props to the parent, you've broken the pattern.

### Escape Hatches

Don't add flexibility without a demonstrated use case.

- If a separate component already handles the behavior, don't add it as a mode on another component. Example: `XDSHoverCard` handles hover triggers — don't add `trigger="hover"` to `XDSPopover`.
- If an escape hatch overlaps with an existing slot (e.g., a `customContent` prop that does what `endContent` already does), remove it.
- Prefer enforced good practices over toggles. Example: focus trapping in a popover should be the default behavior, not a `hasFocusTrap` toggle — unless there's a real use case for disabling it.

---

## Use the System

When building a component, use existing XDS primitives for everything they cover. Don't reimplement behavior that already exists in the system.

### Rules

1. **No raw HTML elements when an XDS equivalent exists.** Use `XDSButton` instead of `<button>`, `XDSDivider` instead of `<hr>`, `XDSDialog` instead of building your own modal. Raw elements bypass theming and swizzle — consumers can't customize them.

2. **Icons come from `XDSIconRegistry`.** Never embed inline SVGs. Registry icons are themable; hardcoded SVGs are not.

3. **Use existing hooks.** If `useListFocus` handles keyboard navigation, use it. If `useFocusTrap` handles focus trapping, use it. Don't roll custom versions.

4. **Check sibling components for prior art.** Before adding a feature (anchorRef, animation, alignment), check whether a related component (Tooltip, HoverCard, Popover) already implements it. Match the API.

### Why This Matters

Every raw element or reimplemented behavior is a point where the system breaks down:
- **Theming** — raw elements don't respond to theme changes
- **Swizzle** — consumers can't replace what isn't a system component
- **Consistency** — reimplementations drift from the canonical version over time

### Component Size and Swizzle

Large monolithic components are hard to swizzle — consumers can't replace one part without replacing everything. Break components down so each piece is independently replaceable.

If a component has repeated blocks that look similar but you can't tell from reading whether they're semantically equivalent, extract them into named sub-components with clear contracts.

---

## Component Families

Components in the same family must share visual treatment. When building a new component, check its siblings first.

### Shared Properties

| Property | Rule |
|----------|------|
| Padding | Match the family default (e.g., Popover and HoverCard share the same content padding) |
| Animation | Same entry/exit animation within a family |
| Elevation | Use `elevationTokens` — never raw `boxShadow` strings. Match the family level (e.g., all menus use `elevationTokens.menu`) |
| Radius | Interactive states (hover, selected) use `radiusTokens.content`. Divider mode uses radius 0 |
| Status borders | Error/warning/success states need a visible border on the input wrapper, not just a field message below |

### Divider Mode

When a list-like component supports dividers between items:
- Remove inter-item padding (items should feel like a continuous strip)
- Set item radius to 0
- This is a distinct visual treatment, not just "add a line between items"

### Selection Indicators

Maintain consistent selection appearance across all combobox-like components (Selector, Typeahead, CommandPalette):
- Selected items show a checkmark at the end and slightly bolder text
- This pattern comes from `XDSSelector` and should be reused, not reinvented

## Code Smells

Patterns to watch for during review. These aren't always wrong, but they're usually a sign something needs rethinking.

| Smell | Why It's a Problem | Fix |
|-------|-------------------|-----|
| `useEffect` for state sync | Effects run after render — causes flicker and extra renders. State sync belongs in the hook or initializer. | Push initial/controlled state handling into the hook itself |
| Wrapper component with no branch | If a conditional was removed but the wrapper component remains, it's dead abstraction. | Inline the remaining path |
| Repeated optional blocks | If you can't tell from reading whether repeated blocks are semantically equivalent, the API is unclear. | Extract into a named sub-component with a clear contract |
| `addEventListener` in React | Bypasses React's event system. Breaks keyboard interaction, synthetic events, and event delegation. | Use `onClick`, `onKeyDown` on React elements |
| Conditional rendering that removes focusable elements | Users lose keyboard focus when elements disappear from the DOM. | Hide visually (`display: none` or `opacity: 0`) but keep in DOM, or manage focus explicitly |
| Raw `boxShadow` strings | Hardcoded shadows bypass theming. | Use `elevationTokens.base`, `.dialog`, `.menu`, etc. |

---

## Styling

### Rules

1. **No `className` or `style` props.** Components `Omit` these from HTML attributes.
2. **Use `xstyle` for overrides** — accepts `StyleXStyles` only (compile-time validated).
3. **Constrained over freeform:** Higher-level components (Button, TextInput) expose specific props (`variant`, `size`). Primitive/layout components (Stack, Box) accept `xstyle`.

### `xstyle` Pattern

```tsx
import type {StyleXStyles} from '@stylexjs/stylex';

interface Props {
  xstyle?: StyleXStyles;
}

// Apply xstyle last so consumer styles override defaults
<div {...stylex.props(styles.base, xstyle)} />;
```

### Theme Overrides

Components read from `ThemeContext` for theme-level variant overrides. Theme styles are applied after base styles but before consumer `xstyle`:

```tsx
const themeOverride = themeContext?.theme.components?.button?.variants?.[variant];
// Order: base → theme override → consumer xstyle
{...stylex.props(styles.base, variants[variant], themeOverride)}
```

---

## Input Component Props

All input components that represent a form field implement a standard set of props for consistency.

### Core Field Props

| Prop            | Type      | Default | Required | Description                                                        |
| --------------- | --------- | ------- | -------- | ------------------------------------------------------------------ |
| `label`         | `string`  | -       | ✓        | Accessible label text (always rendered for screen readers)         |
| `isLabelHidden` | `boolean` | `false` |          | Visually hide the label while keeping it accessible                |
| `description`   | `string`  | -       |          | Helper text displayed between label and input                      |
| `isOptional`    | `boolean` | `false` |          | Shows "(Optional)" indicator. Mutually exclusive with `isRequired` |
| `isRequired`    | `boolean` | `false` |          | Marks field as required. Mutually exclusive with `isOptional`      |
| `isDisabled`    | `boolean` | `false` |          | Disables the input                                                 |

### Optional Common Props

| Prop           | Type               | Default | Applicable To              | Description                        |
| -------------- | ------------------ | ------- | -------------------------- | ---------------------------------- |
| `placeholder`  | `string`           | varies  | Text-based inputs          | Placeholder text when empty        |
| `size`         | `'sm' \| 'md'`     | `'md'`  | Most inputs                | Size variant                       |
| `status`       | `{type, message?}` | -       | Inputs with validation     | Error/warning/success state        |
| `labelTooltip` | `string`           | -       | Inputs needing explanation | Tooltip on info icon next to label |
| `startIcon`    | `XDSIconType`      | -       | Inputs with icon support   | Icon at start of input             |

### Size Variants

| Size | Input Height | Use Case                         |
| ---- | ------------ | -------------------------------- |
| `sm` | 18px         | Compact UIs, tables, dense forms |
| `md` | 26px         | Default, most forms              |

---

## State Management

### Controlled Components

All input components are controlled — they require `value` and `onChange`/`onChangeAction`.

| Prop             | Type                         | Description                      |
| ---------------- | ---------------------------- | -------------------------------- |
| `value`          | varies                       | Current value (source of truth)  |
| `onChange`       | `(value, event?) => void`    | Sync change handler              |
| `onChangeAction` | `(value, event?) => Promise` | Async action (replaces onChange) |
| `isLoading`      | `boolean`                    | External loading state           |

### Uncontrolled Defaults

When supporting uncontrolled mode, prefix default values with `default`. For booleans, maintain the `is`/`has` prefix after `default`:

```ts
defaultValue?: string;
defaultIsOpen?: boolean;       // not initialIsOpen, not defaultOpen
defaultIsExpanded?: boolean;
defaultHasSelection?: boolean;
```

This follows React's convention (`defaultValue`, `defaultChecked`) while preserving XDS's boolean prefix rules. The ESLint rule `@xds/boolean-prop-naming` enforces `defaultIs`/`defaultHas` prefixes.

### onChange Signature

The `onChange` signature varies by input type:

| Input Type   | Signature                                    |
| ------------ | -------------------------------------------- |
| Text-based   | `(value: string, e: ChangeEvent) => void`    |
| Boolean      | `(checked: boolean, e: ChangeEvent) => void` |
| Parsed value | `(value: T \| undefined) => void` (no event) |
| Selection    | `(value: string) => void`                    |

**Convention:** Include the event when the raw DOM element is useful. Omit it when the value is parsed/transformed.

---

## Async Actions (React Transitions)

### Two Patterns

| Pattern        | Prop             | Hook            | Used By    |
| -------------- | ---------------- | --------------- | ---------- |
| Button actions | `onClickAction`  | `useTransition` | XDSButton  |
| Input actions  | `onChangeAction` | `useOptimistic` | All inputs |

### Input Pattern: `onChangeAction` + `useOptimistic`

```tsx
const [optimisticValue, setOptimisticValue] = useOptimistic(value);
const isBusy = isLoading || optimisticValue !== value;

const handleChange = e => {
  const newValue = e.target.value;
  if (onChangeAction) {
    startTransition(() => {
      setOptimisticValue(newValue); // Immediate UI feedback
      onChangeAction(newValue, e); // Async — auto-rollback on failure
    });
  } else if (onChange) {
    onChange(newValue, e);
  }
};
```

- Render `optimisticValue`, not `value`
- `isBusy` drives visual feedback (opacity, `aria-busy`) — **never** disables the input (prevents focus loss)
- `onChangeAction` has the same signature as `onChange`

### Button Pattern: `onClickAction` + `useTransition`

```tsx
const [isPending, startTransition] = useTransition();
const isBusy = isLoading || isPending;

const handleClick = e => {
  if (onClickAction) {
    startTransition(() => {
      onClickAction(e);
    });
  } else if (onClick) {
    onClick(e);
  }
};
```

- `isBusy` disables the button and shows a spinner
- When combined with `href`, navigation defers until action completes

### Naming

- `onClick` / `onChange` — synchronous, immediate
- `onClickAction` / `onChangeAction` — async, wrapped in transition
- `isLoading` — external loading state

---

## Accessibility

### Required Patterns

| Requirement       | Implementation                                        |
| ----------------- | ----------------------------------------------------- |
| Label             | `label` prop → `<label htmlFor={id}>` or `aria-label` |
| Hidden label      | `isLabelHidden` — visually hidden, still in DOM       |
| Description       | `aria-describedby` linking to description element     |
| Required state    | `aria-required="true"` when `isRequired`              |
| Invalid state     | `aria-invalid="true"` when `status.type === 'error'`  |
| Disabled state    | Native `disabled` attribute (correct semantics)       |
| Busy state        | `aria-busy="true"` during async operations            |
| Icon-only buttons | `label` used as `aria-label` when no visible text     |

### Disabled vs Busy

| State        | Interaction        | Focus | `disabled` attr | Visual                                          |
| ------------ | ------------------ | ----- | ---------------- | ----------------------------------------------- |
| `isDisabled` | Blocked            | Lost  | ✓                | 50% opacity, `not-allowed` cursor               |
| `isBusy`     | Guarded in handler | Kept  | ✗                | Reduced opacity, spinner (buttons), `aria-busy` |

**Key rule:** Neither inputs nor buttons use native `disabled` for busy state. Busy is visual-only (`aria-busy`, `aria-disabled`, opacity). Buttons guard against re-triggering in the click handler. This prevents focus loss during async operations.

### Focus Preservation

Never remove interactive elements from the DOM when state changes — hide them visually but keep them available for keyboard users.

- When a max limit is reached (e.g., max tokens in a tokenizer), keep the input in the DOM so backspace still works.
- After a state transition (popover close, dialog dismiss), restore focus to the trigger element.
- Focus must always go somewhere intentional — never let it fall to `<body>`.

### ARIA Pattern Enforcement

Components that implement established ARIA patterns (button + dialog, button + menu, combobox + listbox) must enforce the pattern:

- Event handlers (click, keydown) should target the correct semantic element — e.g., the `<button>` or `[role="button"]` inside children, not an arbitrary wrapper `<div>`.
- Don't switch ARIA roles mid-component (e.g., changing `listbox` to `list` in a combobox breaks the pattern).
- Use React's event system for interaction handling. Don't imperatively attach `addEventListener` to child DOM elements — it bypasses React and breaks keyboard interaction (Enter/Space on buttons).

## Refs

### `ref` as a Prop (React 19)

XDS uses React 19, where `ref` is a regular prop — no `forwardRef` wrapper needed. New components accept `ref` on their props interface and pass it to the root DOM element:

```tsx
interface XDSButtonProps {
  ref?: React.Ref<HTMLButtonElement>;
  // ... other props
}

export function XDSButton({ ref, label, ...props }: XDSButtonProps) {
  return <button ref={ref} {...props}>{label}</button>;
}

XDSButton.displayName = 'XDSButton';
```

**Always set `displayName`** — required for React DevTools and error messages.

> **Note:** Some existing components still use `forwardRef`. New components should use the `ref` prop pattern. The remaining `forwardRef` usages will be cleaned up before v1.

### Ref Types

| Component Type | Ref Target          |
| -------------- | ------------------- |
| Button         | `HTMLButtonElement` |
| Text input     | `HTMLInputElement`  |
| Container      | `HTMLDivElement`    |
| Link button    | `HTMLAnchorElement` |

---

## Variant and Size Types

### Deriving from StyleX

Derive variant/size types from the StyleX object keys:

```tsx
const variants = stylex.create({
  primary: { ... },
  secondary: { ... },
  ghost: { ... },
});

export type XDSButtonVariant = keyof typeof variants;
```

### Standard Sizes

| Size | Height Token       | Use Case                  |
| ---- | ------------------ | ------------------------- |
| `sm` | `--size-sm` (18px) | Compact UIs, tables       |
| `md` | `--size-md` (26px) | Default for most contexts |
| `lg` | `--size-lg`        | Prominent actions         |

---

## Status / Validation

### Status Object

```ts
interface XDSInputStatus {
  type: 'error' | 'warning' | 'success';
  message?: string;
}
```

- `type` controls border color and status icon
- `message` is optional — renders below the input when provided
- Components re-export with component-specific aliases: `XDSTextInputStatus`, `XDSSelectorStatus`, etc.

---

## Test ID Convention

Use the `data-testid` prop for test framework integration:

```tsx
interface Props {
  'data-testid'?: string;
}

// In JSX
<button data-testid={testId} />;
```

Pass through to the primary interactive element (the button, input, or trigger — not a wrapper div).

---

## Module Augmentation for Themes

Components register their variant types with the theme system via module augmentation. This avoids circular dependencies between components and the theme type system:

```tsx
declare module '../theme/types' {
  interface ComponentStyles {
    button?: {
      variants?: Partial<Record<XDSButtonVariant, StyleXStyles>>;
    };
  }
}
```

---

## Export Conventions

### From Component `index.ts`

Export the component, its props type, and any variant/status types:

```ts
export {XDSButton} from './XDSButton';
export type {
  XDSButtonProps,
  XDSButtonVariant,
  XDSButtonSize,
} from './XDSButton';
```

### From Package `src/index.ts`

Re-export all component directories:

```ts
export * from './Button';
export * from './TextInput';
```

### `tsup.config.ts`

Add each component directory as a separate entry point for tree-shaking:

```ts
entry: [
  'src/index.ts',
  'src/Button/index.ts',
  'src/TextInput/index.ts',
],
```

---

## JSDoc Convention

All exported props and components should have JSDoc comments. These serve both human developers and LLM code generation:

````tsx
/**
 * A text input component for collecting user input.
 *
 * @example
 * ```tsx
 * <XDSTextInput label="Name" value={name} onChange={setName} />
 * ```
 */
export const XDSTextInput = forwardRef<HTMLInputElement, XDSTextInputProps>(
````

For props, describe what it does, not how:

```tsx
/**
 * Whether the input is in a loading state.
 * Shows a spinner and disables interaction.
 * @default false
 */
isLoading?: boolean;
```
