# Design Conventions

The design-side sibling of [[API Conventions]]. Where API Conventions states what the *code* conventions are, this page states what *good design* looks like in Astryx — and **why** the defaults are what they are — so designers and engineers can build in compliance and reviewers can evaluate against a shared bar.

> **Consolidation, not invention.** Every convention here already lives in the token system, component source, theming infrastructure, or the review rubrics. This page gathers them into one reference and, where possible, into checks you can run. New standards enter via the [[Component Specification Protocol]]; [[Component Hardening Protocol|Hardening]] Layer 3 decisions roll *up* into this page so judgments compound. Over time the checkable ones become [[Night Watch Component Auditor|Component Auditor]] checks.

---

## Principles

- **Understand the intention behind a decision.** Tokens encode the system's design thinking, so they're a reliable guide — follow the token when in doubt. But they're a guide, not absolute law: a token used in the wrong role is still wrong. Know *why* a value exists so you can tell the difference.
- **Themes control look, core controls structure.** Every visual value references a token; the theme decides what it resolves to.
- **Minimize visuals per state.** Every distinct visual for the same state is overhead a user must learn. Reuse an existing representation before inventing a new one.
- **Consistency is scoped to the family first**, then the system.
- **Design for every state** — rest, hover, focus, active, disabled, loading, and the relevant status/selected states.
- **Guidance over enforcement.** Capability, not runtime design guardrails.

---

## Design Foundations — the intention behind token choices

Each foundation pairs a **design principle** with the **token category** that expresses it. The defaults aren't arbitrary — they encode these intentions, which are also the rubric for judging whether a custom theme is well-designed.

### Clear relationship hierarchy
 <sub>· spacing</sub>

|  |  |
|---|---|
| **Principle** | Space is the primary signal for how elements relate. Closely-related things sit tight; separate concerns sit apart; and the gap *grows with each level of grouping* — label→input < fields in a group < groups in a section < section→section. The 4px grid (`--spacing-*`, 2px half-steps for optical work) gives enough steps to express these tiers. |
| **Why it matters** | Before a word is read, proximity has already told the user what belongs together (Gestalt). Get relationships right and a dense screen still feels organized; get them wrong and no color or border will rescue it. Spacing does structural work — so it must be *varied and intentional*, not one value everywhere. |
| **Smells** <br><sub>checkable</sub> | <ul><li>**Monotonous spacing** — one value carrying most gaps (≤3 unique values across a screen) flattens relationships</li><li>**Inverted nesting** — a child gap wider than its parent reads backwards</li><li>**Off-grid values** — anything off the 4px scale</li><li>**Nested cards** — containers inside containers instead of spacing to group</li></ul> |
| **Got it right** | you can squint at the layout and still see the groupings; gaps step up monotonically with grouping order; every value traces to a spacing token. Tight where related, generous where separate — never uniform. |

### Consistent vertical rhythm <sub>· size & density</sub>

|  |  |
|---|---|
| **Principle** | Elements come in two flavors: **fixed-height** ones use **size** props (control heights sm 28 / md 32 / lg 36px); **variable-height** ones (inputs, list rows, menu items) use **density** props (internal padding). Both must be tuned *together* so a stack of mixed elements shares one vertical rhythm — a `md` Button and a default-density input should land on the same height. |
| **Why it matters** | Rhythm is what makes a stack of controls feel engineered rather than assembled. Because size and density are set by different props, they drift apart easily. Visual size and *touch* size are also different jobs: a control can look compact but must still offer a ~44px hit area. |
| **Smells** <br><sub>checkable</sub> | <ul><li>**Size/density mismatch** — a fixed-height control and a variable-height one that don't align in the same row</li><li>**Off-scale heights** — a height that isn't 28/32/36</li><li>**Cramped padding** — density padding too low for the font size, or text flush to the container edge</li><li>**Inflated visuals** — enlarging the whole control to reach a touch target instead of expanding the hit area</li></ul> |
| **Got it right** | fixed- and variable-height elements in a row share a baseline; size and density were adjusted together; touch targets clear ~44px without the visual growing to match. *(Open: density padding may deserve a themeable token so rhythm can be tuned system-wide.)* |

### Concentric shapes <sub>· radius + spacing</sub>

|  |  |
|---|---|
| **Principle** | Radius is chosen by an element's *role* (`--radius-inner` 4 · `-element` 8 · `-container` 12 · `-page` 28 · `-full`), and a nested element's radius equals its parent's minus the padding between them (`r_inner = r_outer − gap`) so curves stay parallel. This ties radius to the spacing scale, not to free choice. |
| **Why it matters** | Non-concentric corners are one of the most recognizable tells of unconsidered UI — the inner curve visibly fights the outer. Astryx derives child radii via `calc()` so concentricity falls out; a theme that sets radius freely breaks it. |
| **Smells** <br><sub>checkable</sub> | <ul><li>**Non-concentric nesting** — `r_inner ≠ r_outer − gap` (a 10px radius in a 12px card with 8px padding should be ~4px)</li><li>**Thick accent border on a rounded corner** — border clashes with the radius</li><li>**Side-tab accent** — a thick colored stripe on one edge of a rounded card (a classic AI tell). **Radius off the documented scale.**</li></ul> |
| **Got it right** | every nested pair satisfies `r_inner ≈ r_outer − gap`; radius comes from a role token; sharpness/roundness is one theme dial (`radius.multiplier`), not per-element overrides. |

### Predictable stacking <sub>· elevation</sub>

|  |  |
|---|---|
| **Principle** | Outer shadows ascend `--shadow-low` < `-med` < `-high` to signal height, and height implies a *stacking order*: base < dropdown < sticky < overlay/modal < toast < tooltip. Input state rings are a separate inset family, not elevation. |
| **Why it matters** | Elevation is a promise about what sits above what. Get the order wrong and content renders *underneath* where it should cover (a dropdown clipped by a sticky header, a toast behind a modal). Shadow strength carries meaning too — an over-strong shadow reads as a higher layer than intended. |
| **Smells** <br><sub>checkable</sub> | <ul><li>**Elevation/z-index mismatch** — a surface that looks higher but stacks lower, so something appears beneath it</li><li>**Clipped overflow** — an `overflow:hidden` ancestor cutting off a menu/tooltip/popover that must escape</li><li>**Arbitrary z-index** — magic numbers instead of the semantic order. **Hairline border + wide diffuse shadow** together, or</li><li>**colored glow shadows** — commit to a defined edge *or* soft elevation, and keep it quiet</li></ul> |
| **Got it right** | each surface's shadow tier matches its place in the stacking order; nothing renders underneath a higher layer; popovers escape their containers; shadows are subtle enough that you feel depth without noticing the blur. |

### Content legibility <sub>· typography</sub>

|  |  |
|---|---|
| **Principle** | Type is a geometric scale (base 14, ratio 1.2) exposed as **roles** — headings 1–6, body/large/label/code/supporting, display 1–3 — with four meaningful weights (400 body · 500 label+dataviz · 600 titles+headings · 700 strong). Base+ratio is a personality dial: lower/tighter reads dense (dashboards), higher/larger reads editorial (reading surfaces). |
| **Why it matters** | Hierarchy is what lets the eye triage a screen, and it comes from real *contrast* in size and weight — not many sizes that are almost the same. Line-heights snap to the 4px grid so text shares the spacing rhythm. |
| **Smells** <br><sub>checkable</sub> | <ul><li>**Flat hierarchy** — size steps under ~1.25× (14/15/16 blur together)</li><li>**Tight leading** — line-height under 1.3 on body (aim 1.5–1.7)</li><li>**Tiny text** — body under 12px</li><li>**Crushed or wide tracking** — letter-spacing that destroys word shapes (>0.05em on body, or display crushed past legibility). **All-caps body**, **justified body**, **gradient text**, and **over-long lines** (>~75ch)</li><li>**Off-role sizing** — a raw size instead of a role token</li></ul> |
| **Got it right** | heading, body, and supporting text are unmistakably different at a glance; sizes come from role tokens; leading gives multi-line text room; line length stays ~65–75ch; and the scale's density matches the surface's intent. |

### Appropriate visual emphasis <sub>· color</sub>

|  |  |
|---|---|
| **Principle** | A color is only meaningful relative to what it sits on, so foreground and background are decided together. Every token ships a `light-dark()` pair; neutrals are chosen by *role* — `--color-overlay-hover` (states), `--color-track` (rails), `--color-muted` (containers with content), `--color-secondary` (self-contained elements). `--color-wash` is page-level only. |
| **Why it matters** | Contrast is legibility, and emphasis is hierarchy: color is how the eye finds the primary action and reads status. The wrong neutral (a resting fill where an overlay belongs) reads as the wrong *thing* even when the shade looks similar. Overlays must be alpha, not opaque, so a tint composites over any surface. |
| **Smells** <br><sub>checkable</sub> | <ul><li>**Low contrast** — any fg/bg below WCAG AA (4.5:1 text, 3:1 large/UI); light-gray placeholder on white is the classic fail</li><li>**Gray on color** — washed-out and dead</li><li>**Pure black/white** — untinted `#000`/`#fff` instead of tinted neutrals</li><li>**Opaque overlay** — a solid hover fill instead of an alpha tint</li><li>**Color alone** — status by hue with no icon/text</li><li>**Every action emphasized** — when every button is primary, nothing is</li></ul> |
| **Got it right** | every fg/bg pair passes AA in both modes; the neutral matches the element's role; interaction tints are alpha overlays; status pairs color with an icon; and one clear primary action carries the emphasis. |

### Predictable movement <sub>· motion</sub>

|  |  |
|---|---|
| **Principle** | Motion matches the visual weight of the change: micro-interactions use the fast band (~175ms), entrances/exits medium (~410ms), continuous/large motions slow, all eased with `--ease-standard`. Reduced-motion collapses transitions to 0s. |
| **Why it matters** | Motion should clarify a change, not perform. Natural movement decelerates smoothly and animates cheap properties; anything else reads as either janky or gimmicky, and unbounded motion is an accessibility problem. |
| **Smells** <br><sub>checkable</sub> | <ul><li>**Bounce / elastic easing** — dated and tacky; real objects decelerate smoothly (ease-out-quart/quint/expo)</li><li>**Layout-property animation** — animating width/height/margin causes jank; animate `transform`/`opacity` instead</li><li>**Decorative motion** — image hover scale/rotate and other movement without meaning. **Ignoring `prefers-reduced-motion`.**</li></ul> |
| **Got it right** | duration matches the change's weight; easing decelerates smoothly; only transform/opacity animate; motion carries meaning; and reduced-motion is honored. |
---

## State Representations

Every component expresses **state**. Astryx organizes state visuals by *who drives the change* — the user (**Foundation**), the system (**Async**), or an agent (**Generative**). Each state has a small set of **approved visual representations**; reuse one before inventing. Where a state has clearly different visual treatments, each is its own row. Captions read *`token`* + how it's applied.

> **Design names vs. API names.** Labels are *design* states (how it looks); the API / ARIA reference is in each state's cell. Per [[API Conventions]]: booleans use `is`/`has` (`isDisabled`, `isLoading`); validation uses `status={type, message?}` with `type: 'error' | 'warning' | 'success'`; selection varies by component. Rest, hover, and focus are CSS states, not props.

### Foundation States — *user interaction*

States a person drives directly by pointing, clicking, typing, or tabbing.

| State | Approved visuals |
|---|---|
| **Rest**<br><sub>neutral default · base tokens</sub> | <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-button--secondary.png" width="190"><br>base tokens |
| **Hovered**<br><sub>cursor over · `:hover`, guarded</sub> | <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-button--secondary__hover.png" width="190"><br>`--color-overlay-hover` tint |
| **Pressed**<br><sub>being clicked · `:active`</sub> | <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-button--secondary__active.png" width="190"><br>`scale(0.98)` + `--color-overlay-pressed` |
| **Focused**<br><sub>keyboard focus · `:focus-visible`</sub> | <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-button--secondary__focus.png" width="190"><br>`--color-accent` outline (2px, 3px offset) |
| **Focused (Input)**<br><sub>keyboard focus on a field</sub> | <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-textinput--with-value__focus.png" width="190"><br>`--color-accent` border + inset ring |
| **Selected (Toggles)**<br><sub>on/off · `aria-checked`, `value`</sub> | <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-checkboxinput--checked.png" width="190"><br>`--color-accent` fill (checkbox) <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-radiolist--default.png" width="190"><br>`--color-accent` fill (radio) <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-switch--on.png" width="190"><br>`--color-accent` track (switch) |
| **Selected (Control)**<br><sub>active segment · `aria-checked`</sub> | <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-segmentedcontrol--default.png" width="190"><br>`--color-background-surface` + `--shadow-low` |
| **Selected (Navigation)**<br><sub>current tab / entry / step · `aria-selected`/`-current`</sub> | <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-tablist--default.png" width="190"><br>`--color-accent` underline (tabs) <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-outline--basic.png" width="190"><br>`--color-accent` edge bar + bold text (outline) <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-stepper--status-all-states.png" width="190"><br>`--color-accent` bar (stepper) |
| **Selected (Container)**<br><sub>chosen card · `isSelected`</sub> | <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-selectablecard--single-select.png" width="190"><br>`--color-accent` border + inset ring |
| **Selected (List)**<br><sub>current row · `aria-current`, `aria-selected`</sub> | <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-navmenu--default.png" width="190"><br>`--color-neutral` fill (nav item) <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-checkboxlist--default.png" width="190"><br>`--color-accent-muted` fill (list row) |
| **Disabled**<br><sub>non-interactive · `isDisabled` → native `disabled`; `disabledMessage`</sub> | <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-button--disabled.png" width="190"><br>`--color-text-disabled` <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-selector--disabled-with-message.png" width="190"><br>`--color-text-disabled` + message |

*Selection is one intention with many treatments **and** many code states — split above by the kind of thing being selected. Pick the row that matches your component and stay consistent within its family.*

### Async States — *system interaction*

States the system drives: waiting, validating, reporting outcome. Status always pairs a semantic token with an icon — **never color alone**. Status rows show the three **prominence tiers** side by side — same meaning, scaled by prominence and permanence (muted surface for persistent in-flow messages, solid fill for compact chips, inverted surface for transient toasts).

| State | Approved visuals |
|---|---|
| **Loading / Processing**<br><sub>waiting or computing · `isLoading` → `aria-busy`</sub> | <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-button--loading.png" width="190"><br>`color: transparent` + spinner (action) <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-skeleton--default.png" width="190"><br>skeleton placeholder (content) <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-checkboxlist--loading.png" width="190"><br>busy overlay (input group) |
| **Success**<br><sub>succeeded · `status.type='success'`</sub> | <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-textinput--success-status.png" width="190"><br>input — `--color-success` border + `--shadow-inset-success` <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-banner--success.png" width="190"><br>muted surface — `--color-success-muted` |
| **Warning**<br><sub>non-blocking · `status.type='warning'`</sub> | <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-textinput--warning-status.png" width="190"><br>input — `--color-warning` border + `--shadow-inset-warning` <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-banner--warning.png" width="190"><br>muted surface — `--color-warning-muted` |
| **Error**<br><sub>blocking · `status.type='error'` → `aria-invalid`</sub> | <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-textinput--error-status.png" width="190"><br>input — `--color-error` border + `--shadow-inset-error` + message <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-banner--error.png" width="190"><br>muted surface — `--color-error-muted` <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/dc-badge--status-labels.png" width="190"><br>compact chip — `--color-{status}` solid fill <img src="https://raw.githubusercontent.com/wiki/facebook/astryx/toast-error.png" width="190"><br>transient — `--color-error` solid fill |

> **Prominence tiers, one meaning.** Info/success/warning/error each render across tiers: **muted surface** (Banner — persistent, in-flow), **solid fill** (Badge — compact chip), **inverted / solid** (Toast — transient). A low-severity toast inverts (`--color-background-inverted`) to stand off the page; a high-severity toast escalates to the solid status color, the same fill a Badge uses. The token + icon keep the meaning constant across all tiers.

### Generative States — *agent interaction*

**Mostly undefined.** The intentions are named but the visuals aren't settled — the highest-value open design questions for an AI-native system. Propose treatments via the [[Component Specification Protocol|spec loop]]; keep new visuals close to the Foundation / Async language.

| State | Description | Approved visuals |
|---|---|---|
| **Thinking** | agent reasoning / processing | 🔲 open |
| **Reasoning** | chain-of-thought, thinking out loud | 🔲 open |
| **Streaming** | receiving incremental text | 🔲 open |
| **Tool Executing** | backend tool running | 🔲 open |
| **Awaiting Input** | waiting for user response | 🔲 open |
| **Syncing / Synchronized** | state synchronization | 🔲 open |
| **Inspecting** | agent browsing / inspecting UI | 🔲 open |
| **Rendering** | UI being generated & mounted | 🔲 open |
---

## Making Conventions Evaluatable

Let designers and engineers build *in compliance* with objective feedback, not taste alone. Many conventions can be expressed as deterministic detectors with a clear pass/fail signal. Conventions tier by how they can be checked:

| Convention | Tier |
|---|---|
| Tokens only — no raw color/space/radius/shadow | 🟢 Automatable |
| Spacing on the 4px grid; child gap ≤ parent gap | 🟢 Automatable |
| Concentric radius (`r_inner ≈ r_outer − gap`) | 🟢 Automatable |
| Size/density aligned for vertical rhythm | 🟡 Assisted |
| WCAG AA contrast; overlays use alpha; no color-alone status | 🟢 Automatable |
| Type hierarchy ≥1.25 ratio; leading ≥1.3; body ≥12px | 🟢 Automatable |
| Hover guarded; focus-visible; reduced-motion; transform/opacity only | 🟢 Automatable |
| Elevation ↔ z-index order; popovers escape overflow | 🟢 Automatable |
| Right state representation for the archetype | 🔴 Human |
| Proportions / density / composition feel | 🔴 Human |

**Direction:** the 🟢 rows are candidates for a design linter / [[Night Watch Component Auditor|Component Auditor]] checks and a theme-quality report (the concentric + contrast checks). The 🔴 rows stay in [[Component Hardening Protocol|Hardening]] Layer 3. This is how design quality becomes enforceable, not just documented — mirroring how the API side already works.

---

## Design Conventions for Templates

Templates — **page templates** (full-page scaffolds) and **blocks** (drop-in patterns) — carry design responsibility beyond any single component. These consolidate the existing [[Contributing Templates]] rubric, the [[Night Watch Designer|design-judge]] axes, and [[Component Hardening Protocol|Hardening]] L3 — a checklist, not a new invention.

**Component & token purity**
- Compose from Astryx, not raw HTML (`VStack`/`Grid`/`Card` over `<div>`, `Text`/`Heading`, `Button`, `Link`, `Table`, `FormLayout`). Necessary exceptions: `<img>` with a CDN src, `<form>` for native submit.
- Icons via `Icon` / icon props — never raw `<svg>`.
- Style through props, not custom CSS. Tokens, never raw values.

**Layout & structure**
- Page root is `Layout` or `Center`, content-only — templates don't ship `AppShell` (the host owns chrome); the exception is the `Shell -` category.
- App chrome vs in-page nav: omit global nav; section nav → `LayoutPanel` start slot; page headers → `LayoutHeader`.
- Responsive grids use `Grid` + `minChildWidth`, not fixed columns. Blocks are single-pattern, ~20–100 lines, with a correct `aspectRatio`.

**Content & imagery**
- Realistic mock data — never "Lorem ipsum" / "Item 1". Images from the astryx CDN only. Accurate `.doc.mjs` (required fields, complete `componentsUsed`).

**Visual quality (the design-judge axes)** — beyond purity, a template is judged as a *design* on the same 5 axes the vision judge uses, the page-level analog of Hardening L3:

| Axis | What it checks |
|---|---|
| **Layout fidelity** | Structural regions, grid, stacking — reads as an intentional page |
| **Visual hierarchy** | Sizing, weight, eye flow — passes the squint test |
| **Spacing & alignment** | Consistent, on-grid, proportional |
| **Component fidelity** | Right components/variants, correct affordances |
| **Color & theming** | Correct surface/accent usage, holds in light + dark |

> **Bar:** every gallery template should grade **B or above** on the [[Contributing Templates]] rubric *and* read well on the 5 visual axes. Purity/structure is largely automatable; the visual axes are the human layer.

---

## Design-vs-Structure Boundary

Themes control what things look like; core controls what things are.

| Change | Where | Why |
|---|---|---|
| "This gray should be darker" | **Theme** | Already references the right token |
| "Buttons rounder" | **Theme** | Role fixed; value is a theme call (respect concentricity) |
| "Badge should use a different gray than body text" | **Core** | Token *selection* changes the contract |
| "Add a compact Card variant" | **Core** | Variants are structural |
| "This needs a hover state" | **Core** | Interaction states are behavior |

**Corollary:** a raw value in core is fixed by replacing it with the right token reference — never by swapping one raw value for another.

---

## Using These Conventions

**Designers:** you don't write specs. Highest-value contributions: **themes** (judged against the foundations' rationale), **gap reports**, **stories**, **templates**, and **hardening review**. See [[Contributing with AI Assistants]].

**Reviewers (Hardening L3):** run the 🟢 automatable checks first (tokens, grid, concentric radius, contrast, z-index), then judge state representation, proportions, density, and composition. When a review resolves a new design question, **record the decision back into this page** so the conventions compound.

---

## Related

- [[API Conventions]] — the code-side sibling
- [[Astryx Philosophy]] — the principles these express
- [[Theming Infrastructure]] — token layers, neutral-gray semantics, scales, concentric radius
- [[Container Padding System]] — the layout / bleed contract
- [[Component Hardening Protocol]] — where these apply as a review rubric
- [[Contributing Templates]] · [[Contributing with AI Assistants]]
