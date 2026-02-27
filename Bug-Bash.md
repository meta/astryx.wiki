# XDS Quality Checklist

Distilled from the [Feb 26, 2026 Bug Bash](https://docs.google.com/document/d/1fUQSuVCmCKbWB079zf8Y3rCAEA8er2C8enx1AY4jG48/edit) across all XDS components. Use this as a living checklist when reviewing PRs, adding new components, or auditing existing ones.

---

## Storybook Quality

These were the single largest category of bugs found. Storybook *is* the documentation for external consumers — broken stories = broken first impression.

### Controls Must Work
- [ ] Every prop with a finite set of values has a working Storybook control (select/radio)
- [ ] Changing a control value in Storybook actually updates the rendered component
-  Boolean props (`isShown`, `isLoading`, etc.) toggle correctly in controls
- [ ] Controlled value props reflect changes during editing

**Anti-pattern:** Controls that render but don't affect the component. This appeared in Text (size), TabList (size), Dialog (width/isShown/purpose), DropdownMenu, and NumberInput.

### Descriptions Must Be Human-Written
-  Storybook description is present (not blank)
- [ ] Description is clearly written by a human, not AI-generated filler
- [ ] Description explains what the component does and when to use it

**Anti-pattern:** Missing descriptions (Skeleton), AI-generated gibberish (Spinner), or junk text (ProgressBar).

### Example Code Must Parse
- [ ] Code examples at the top of the story render correctly
- [ ] No display parsing issues in the code block

**Anti-pattern:** Malformed code examples appeared in Text, Collapsible, TopNav, SideNav, and AppShell.

### Stories Must Be Complete
- [ ] All prop variants have at least one story
- [ ] Interactive/stateful behavior is demonstrated (scrolling, dragging, toggling)
- [ ] Edge cases are shown (empty state, overflow, long text)
- [ ] Status variants (error, warning, success) have examples when applicable
- [ ] Loading states are demonstrated if the component supports them

**Anti-pattern:** Missing stories for `isLoading` (Switch), status variants (Field), scrolling content (Dialog), `isCurrent` not on last node (Breadcrumbs).

---

## Spacing & Sizing Consistency

Pixel-level precision matters for a design system. These bugs erode trust in the library's quality.

### Token Adherence
- [ ] Padding values match design spec exactly (not "close enough")
- [ ] Heights match spec (e.g., Badge should be 20px, not 24.5px)
- [ ] Border radius uses the correct token (8px vs 4px is noticeable)
- [ ] Font weight and type match the design system scale

**Anti-pattern:** Token padding was 12px instead of 8px, Badge height was 24.5px instead of 20px, List radius was 4px instead of 8px.

### Size Scale Gaps
- [ ] Size variants (sm/md/lg) have reasonable visual progression
- [ ] No jarring jumps between adjacent sizes

**Anti-pattern:** Avatar large was dramatically bigger than medium with nothing in between.

### Interactive Area Sizing
- [ ] Clickable/tappable areas are consistent with sibling elements
- [ ] Navigation items have uniform padding from container edges
- [ ] Gaps between repeated items (e.g., nav items) match spec

**Anti-pattern:** SideNav title had 4px edge padding while nav items had 8px. LeftNav items missing 2px gap.

---

## Prop API Consistency

Inconsistent APIs across components make the library feel uncoordinated.

### Naming Conventions
- [ ] Similar props use the same name across components (`onChange` vs `onValueChange` — pick one)
- [ ] Callback props follow a single convention (not `onChange` + `onChangeAction`)
- [ ] Boolean props use consistent prefixes (`is-` for state, not mixed)
- [ ] Compound props are consolidated where possible (not `labelIcon` + `labelTooltip` + `labelFoo`)

**Anti-pattern:** `onChange` vs `onValueChange` (Collapsible), `onChange` vs `onChangeAction` (TextInput), scattered `labelFoo` props (Switch).

### Boolean Pair Collapse
- [ ] Mutually exclusive booleans are expressed as a single enum (e.g., `requirement: 'optional' | 'required'` instead of `isRequired` + `isOptional`)

### Form Element Consistency
- [ ] All form elements using `Field` expose the same set of field-level props (`description`, `status`, `statusMessage`, etc.)
- [ ] `isLabelHidden` hides all label-adjacent content (label + description), not just the label
- [ ] Labels use consistent typography (weight, color) across all input types

**Anti-pattern:** Some form elements missing `description` prop. `isLabelHidden` only hiding label, not description. Inconsistent label typography across inputs.

---

## xstyle / StyleX Overrides

This is an unresolved design question that affects every component.

### Current State
- [ ] Components that expose `xstyle` do so intentionally (not accidentally left in)
- If `xstyle` is supported, it's named consistently (consider `stylexOverrides` for LLM discoverability)
- [ ] Common override patterns (margin, width, height) are evaluated for promotion to first-class props

**Open question:** Should `xstyle` be exposed at all? If yes, which components? If common patterns emerge, convert them to props instead.

---

## Visual Correctness

### Dark Mode
- Component is visually correct in dark theme
- [ ] Interactive states (hover, focus, active) have sufficient contrast in dark mode
- [ ] Colors aren't too faint or washed out

**Anti-pattern:** Switch color in dark mode was too faint.

### Hover & Focus States
- [ ] Hover state is visually distinct from default (especially on primary/filled variants)
- [ ] Focus ring is visible on all interactive elements

**Anti-pattern:** Button primary hover state was nearly invisible.

### Directional Indicators
- [ ] Arrows/chevrons point in the correct direction for expand/collapse state
- Icons match the intended variant (outline vs filled per design guidance)

**Anti-pattern:** Collapsible arrows pointed wrong direction. Avatar fallback used filled icon instead of outline.

---

## Layout & Composition

### Container Awareness
- [ ] Components render correctly on both `surface` and `wash` backgrounds
- [ ] Borders/boundaries use consistent colors regardless of background
- [ ] Examples demonstrate the component in realistic container contexts (inside cards, sections, etc.)

**Anti-pattern:** Card boundaries tried to be "special" on wash backgrounds instead of always using divider color.

### Overflow & Clipping
- [ ] Scrolling content actually scrolls when it should
-  Drag interactions don't persist state after releasing outside bounds
- [ ] `minChildWidth` constrains minimum, not actual width
- [ ] Sidenav/nav elements span full height of content area

**Anti-pattern:** Dialog scrolling example didn't scroll. Slider drag state persisted after releasing outside bounds. Grid `minChildWidth` capped actual width.

### Alignment
- [ ] Text and icons are vertically centered with siblings
- [ ] Multi-line content (label + description) aligns correctly with adjacent elements

**Anti-pattern:** Breadcrumb leaf node not vertically centered. Checkbox content text-aligned instead of top-aligned when description present.

---

## Component Merging Decisions

When porting from www to OSS, related components are often merged. Track these decisions:

### Merge Checklist
- [ ] Merged component covers all use cases of its predecessors
- [ ] API surface doesn't bloat — merging should simplify, not complicate
- [ ] Stories demonstrate all the scenarios that were previously separate components

**Completed merges:** Avatar (2→1), Divider (2→1), Grid (2→1), Section (2→1), DateInput (4→1), Slider (2→1)

**Open:** HStack/VStack → Stack (props identical since hAlign/vAlign), StackItem → merge into Stack story

---

## Naming

Components get renamed during the www→OSS port. These names are permanent for external consumers.

- [ ] Name is clear and standard (not internal jargon)
- [ ] Name matches what the component *does*, not what it was called internally
- [ ] Density/size variant names are neutral (sm/md/lg, not fancy names)

**Renames made:** XDSModal→Dialog, XDSMeter→ProgressBar, XDSGlimmer→Skeleton

**Open question:** AppShell naming.

---

## Accessibility

- [ ] ARIA attributes are present and correct
- [ ] Keyboard navigation works for all interactive elements
- [ ] Focus states are visible
- [ ] Interactive previews (e.g., hover range preview in Calendar) also work via keyboard/focus
- [ ] Autocomplete is disabled on inputs where it doesn't make sense (DateInput)

**Anti-pattern:** Calendar range preview only worked on hover, not keyboard focus.

---

## Severity Guide

When filing issues from this checklist:

| Severity | Criteria | Examples |
|---|---|---|
| P0 - Broken | Component doesn't render, crashes, or a core feature is non-functional | Controls don't work, missing descriptions, scroll doesn't work |
| P1 - Major | Significant visual or functional bug visible to most users | Wrong dimensions, missing variants, keyboard a11y gaps |
| P2 - Minor | Cosmetic issue, missing story, or confusing API | Parsing issues in examples, unclear prop names, minor spacing |
| P3 - Nit | Polish items | Naming preferences, description cleanup, story organization |

---

## Priority Components

These are highest-traffic for early adopters — prioritize quality here:

**Button, TextInput, Dialog, Table, Avatar, Card, Banner**

---

_Derived from the [Feb 26, 2026 Bug Bash](https://docs.google.com/document/d/1fUQSuVCmCKbWB079zf8Y3rCAEA8er2C8enx1AY4jG48/edit). Examples reference specific bugs found during that audit to illustrate each pattern._
