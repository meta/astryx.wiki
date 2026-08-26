# Accessibility Checklist

The accessibility bar for Astryx components. Every new component — and any change to an interactive one — must clear this checklist before review. Reviewers block on it (see the blocking criteria in [`.github/copilot-instructions.md`](https://github.com/facebook/astryx/blob/main/.github/copilot-instructions.md)), and it is a hard requirement for a lab → core promotion (see [`packages/lab/README.md`](https://github.com/facebook/astryx/blob/main/packages/lab/README.md)).

This page is the canonical, editable home of the checklist so accessibility experts can refine it without a code PR. It is referenced by [`CONTRIBUTING.md`](https://github.com/facebook/astryx/blob/main/CONTRIBUTING.md#accessibility-checklist) and consumed by the [[Night Watch Component Auditor]].

**This page owns *what the bar is*. [[Component Audit Rubric]] §1 owns *how each item is verified, how severe a failure is, and how it scores*** — it expands the ten items below into the graded checks A1–A19 and cites this page as their source. Change the bar here; change how it is checked there.

> ⚠️ **Keep in sync.** The checklist items map to shared primitives and CI enforcement in the repo. If you add or reword an item, check whether [[Component Audit Rubric]] §1 and the CONTRIBUTING pointer need a matching update.

## Use the shared primitives

Compose the shared primitives — `VisuallyHidden`, `useAnnounce`, `useFocusTrap`, and the focus hooks (`useListFocus`, `useGridFocus`, `useTreeFocus`) — rather than hand-rolling equivalents. They implement the WAI-ARIA APG patterns and are tested once; a bespoke reimplementation of one is a review reject.

## The checklist

Ten items. Each has its own section below so a review or an audit can cite it precisely — the rubric's §1 rows cite them as *§Name*, *§Role*, and so on. For a promotion PR, copy all ten and tick each one in the PR body.

### Name

- [ ] Every interactive element has an accessible name, and the widget itself is labeled (visible label, `aria-label`, or `aria-labelledby`).

### Role

- [ ] The correct ARIA pattern from the [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/) is implemented; link the pattern you implemented in the PR description.

### State

- [ ] Every state (selected, expanded, disabled, invalid, busy, …) is exposed via ARIA, never by color or shape alone.

### Keyboard

- [ ] Full APG keyboard support for the pattern, including RTL arrow-key flipping via the shared focus hooks (they auto-detect direction from the container's computed `direction`, read lazily on keydown — the `isRtl` override is deprecated and must not be passed).

### Focus

- [ ] Overlays trap focus while open and restore it on close via `useFocusTrap`; focus is never dropped to `<body>` on a state change; the focus ring is visible in every theme.

### Announcements

- [ ] Async state changes (loading, results, errors) announce via `useAnnounce`. Never render a live region that is born with content — assistive tech only announces _changes_ to a live region, so it will be silent.

### Reduced motion

- [ ] Entry/exit animation goes through `useEntryAnimation` or is guarded by `prefers-reduced-motion`.

### Forced colors

- [ ] Painted state (selection fills, custom checkmarks, focus indicators) has system-color fallbacks so it survives `forced-colors: active`.

### i18n

- [ ] Every AT-facing string (labels, announcements, hints) goes through `useTranslator()` / the i18n key system, same as visible text.

### Target size

- [ ] Interactive targets meet [WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (AA): a 24×24 CSS-px square fits inside the target — **or** one of the five exceptions holds. Under 24px is not an automatic fail.
  - **Spacing** — an undersized target passes if a 24px-diameter circle centered on its bounding box clears every neighboring target and every other undersized target's circle (two 20×20 targets 4px apart pass; touching, they fail; equal targets of side `s` need `24 − s` px of clearance).
  - **Inline** — the target sits in a sentence or is sized by surrounding line-height (prose links); reflow makes its position unknowable, so it is exempt.
  - **Equivalent** — the same function is reachable through a ≥24px control on the same page.
  - **User-agent** — native rendering the author has not resized (native date picker, scrollbars, number spin buttons).
  - **Essential** — the presentation is required or legally mandated (dense data-viz points, map pins).
- [ ] The rule does not apply to a target while it is obscured by interaction-triggered content (open dropdown, modal, cookie banner); a spatially-selected control (Slider thumb, color-picker gradient, cursor-positioning area) counts as **one** target.
- [ ] Beyond the AA floor, a compact visual still expands to a ~44px hit area on coarse pointers — that is [2.5.5 Target Size (Enhanced), AAA](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) / platform HIGs, a house best-practice, not 2.5.8.

## What CI enforces (and what it can't)

CI is the enforcement layer, not a replacement for the checklist: the `pr-a11y` workflow runs an axe audit on every PR, a weekly workflow scans the full component surface, and the `useAnnounce` lint rule rejects hand-wired `aria-live` regions. axe only catches static, DOM-level issues — it cannot see keyboard behavior, focus management, or announcement timing. Those are exactly what this checklist and the component's unit tests cover.
