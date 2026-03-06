# Vibe Tests

Vibe tests are structured evaluations that measure how well an LLM can use XDS components to build real UIs. They're both a quality metric for the design system and a design tool for making API decisions.

---

## Why Vibe Test?

Design systems exist to make building UIs faster and more consistent. In an AI-assisted world, that means the system needs to work well not just for humans reading docs, but for LLMs generating code from those docs.

A vibe test answers: **given only the documentation, can an LLM use this component correctly?** If not, the problem is either the API (confusing, too many options, wrong naming) or the docs (missing examples, unclear guidance).

More importantly, vibe tests are a **design tool**. When debating between API options — hook vs prop, dedicated component vs composition, one name vs another — stop arguing and test both. Throw the same prompts at each option and see which one the LLM naturally reaches for. The results often surprise you.

---

## When to Run One

Vibe tests are most valuable when:

- **Debating API options.** Hook vs prop vs context? Build both, vibe test both, feel the difference. This is how `XDSAccordion` became `XDSCollapsibleGroup` — the rename alone jumped discoverability from 3.5/5 to 4.7/5 because "Accordion" triggered Radix-style hallucinations.

- **Adding a new component.** Before shipping, verify that an LLM can use it correctly from the CLI docs alone (`xds component <Name>`). If it can't, the docs or the API need work before it lands.

- **Evaluating a prop addition.** Is a new prop the right solution, or is there a better abstraction? If an LLM reaches for the prop naturally and uses it correctly, it's well-designed. If it ignores it or misuses it, reconsider.

- **Comparing with other systems.** XDS vs baseline (shadcn/Tailwind) vs raw HTML — where does XDS win, where does it lose, and why?

You don't need a vibe test for every PR. Bug fixes, token changes, story updates — just ship them. Vibe tests are for API design decisions where the right answer isn't obvious.

---

## What Gets Measured

### Five Dimensions

| Dimension | What it measures | Why it matters |
|-----------|-----------------|----------------|
| **Correctness** | Valid component usage, no hallucinated props or imports | The baseline — does it work at all? |
| **Accessibility** | Labels, semantics, keyboard support, ARIA attributes | Design systems should make a11y the default path |
| **Code Quality** | Complexity, patterns, TypeScript usage, readability | Does the API lead to clean consumer code? |
| **Efficiency** | Decisions per element, DRYness, conciseness | Fewer decisions = fewer chances to get it wrong |
| **Maintainability** | Semantic tokens vs magic values, dark mode support, locality | Will this code survive a theme change? |

### Key Metrics

- **Decisions/element** — How many styling decisions the LLM had to make per UI element. XDS typically scores ~1.7 vs ~2.3 for raw Tailwind. Lower is better — it means the system is absorbing complexity.
- **Semantic ratio** — What percentage of styling uses semantic tokens vs raw values. Higher means more maintainable, more themeable.
- **Escape hatches** — Did the LLM drop out of the design system to raw CSS/HTML? Where and why?
- **Quality tiers** — Gold (excellent), Silver (good), Bronze (acceptable), Needs Work. Distribution across tiers matters more than averages.

---

## How to Run One

### Quick Start

The simplest way is through the `/vibe-test` command in Claude Code, or by asking Navi:

```
/vibe-test 5              # 5 stratified sample prompts
"Run a vibe test with 5 samples"
```

### Manual Setup

```bash
cd internal/vibe-tests

# 1. Set up an iteration with sampled prompts
yarn interactive --target xds --persona naive --sample 10

# 2. Reuse the same prompts for comparison targets
yarn interactive --target baseline --persona naive --prompts <ids>
yarn interactive --target html --persona naive --prompts <ids>
```

Each iteration creates task files in `results/<iteration>/tasks/`. Sub-agents (or API calls) generate code for each prompt, then results are aggregated and compared.

### Targets

| Target | What it uses | Docs provided |
|--------|-------------|---------------|
| **XDS** | `@xds/core` components + StyleX | Auto-generated from source via CLI |
| **Baseline** | shadcn/ui + Tailwind CSS | `.baseline-docs/` |
| **HTML** | Raw HTML + CSS | None (just HTML/CSS knowledge) |

### Aggregate and Compare

```bash
# Aggregate results for each iteration
yarn aggregate --iteration <xds-id>
yarn aggregate --iteration <baseline-id>

# Compare across targets
yarn compare --iterations <xds-id>,<baseline-id>,<html-id>
```

### Deploy a Report

```bash
yarn report:deploy --iteration <xds-id> --baseline <baseline-id> --html <html-id>
```

Reports are self-contained HTML deployed to GitHub Pages at:
`https://facebookexperimental.github.io/xds/reports/<iteration-id>/`

---

## Using Vibe Tests for API Decisions

### The Pattern

1. **Identify the question.** "Should we call this Accordion or CollapsibleGroup?" "Should density be a prop or a context?"
2. **Build both options** on separate branches (or in the same branch with a flag).
3. **Write 5–10 targeted prompts** that exercise the decision point. Don't test everything — focus on the specific API question.
4. **Run both options** against the same prompts.
5. **Compare.** Look at correctness and escape hatches first. Then check whether the generated code feels natural — would a human write it this way?

### Example: Accordion → CollapsibleGroup

**Question:** What should the coordinated-collapsible component be called?

**Option A:** `XDSAccordion` + `XDSAccordionItem` (matches Radix/shadcn naming)
**Option B:** `XDSCollapsibleGroup` wrapping any `isCollapsible` component (composition primitive)

**What the vibe test revealed:**
- `XDSAccordion` caused LLMs to hallucinate `AccordionTrigger`, `AccordionContent`, `AccordionHeader` — sub-components that don't exist in XDS. The Radix naming triggered Radix-shaped code.
- `XDSCollapsibleGroup` had no such baggage. LLMs used it correctly as a wrapper and reached for `isCollapsible` on the children.
- Discoverability: 3.5/5 → 4.7/5 just from the rename.

**Decision:** Ship `XDSCollapsibleGroup`. Naming matters enormously for LLM-facing APIs.

### Example: MobileNav Slots

**Question:** Should mobile nav state live on the parent (`AppShell`) or the child (`MobileNav`)?

**Option A:** `<XDSAppShell isMobileNavOpen={...} onMobileNavOpenChange={...} mobileNav={content} />`
**Option B:** `<XDSAppShell mobileNav={<XDSMobileNav isOpen={...} onClose={...} />} />`

**What the vibe test revealed:**
- Option A hoisted child state onto the parent — LLMs had to manage state in the wrong place and the prop list got unwieldy.
- Option B kept state local to the component that owns it. Generated code was cleaner and more intuitive.

**Decision:** Slots are passthrough, not wrappers. The parent renders what it's given; the child manages its own behavior.

---

## Prompt Design

Good prompts are realistic and don't name-drop components:

| ❌ Bad prompt | ✅ Good prompt |
|---|---|
| "Create an accordion with XDSCollapsibleGroup" | "Build a FAQ page where users can expand/collapse individual questions" |
| "Use XDSTable with sorting" | "Build an admin dashboard showing recent orders with sortable columns" |

The prompt should describe the *user experience*, not the *components*. This tests whether the LLM can discover the right components from the docs.

### Stratified Sampling

The prompt battery covers categories: layout, data display, forms, navigation, feedback, composition. Sampling ensures coverage across categories rather than over-testing one area.

---

## Interpreting Results

### What "winning" looks like

- **XDS vs baseline:** XDS should win on accessibility and maintainability (that's the value proposition). If baseline wins on correctness, the API or docs have a problem.
- **Escape hatches:** Zero is ideal. Each escape hatch is a signal that the component system has a gap.
- **Decisions/element:** Lower means the system is doing more work so the consumer doesn't have to.

### What to watch for

- **Token cost:** XDS docs are larger than baseline docs (~2.5KB vs ~600B per component). If token cost is 2x+ higher, consider whether docs can be more concise.
- **Hallucinated props:** If LLMs consistently invent props that don't exist, the API shape might not match expectations. Consider whether those hallucinated props *should* exist.
- **Naming confusion:** If LLMs confuse XDS components with similarly-named components from other systems, consider renaming.

---

## Trend Tracking

Results are posted as GitHub issues with the `vibe-test` label. Track trends across runs:

| Date | XDS | Baseline | HTML | Notes |
|------|-----|----------|------|-------|
| Feb 23 | 92 | 88 | — | XDS wins 6/10, 30% gold tier |
| Feb 24 | 90 | 90 | — | First tie. XDS +7 accessibility, baseline +efficiency |
| Feb 26 | 90 | 91 | — | Baseline edges ahead. StyleX overhead drags efficiency |
| Feb 28 | 94 | 92 | 77 | XDS bounces back. HTML added as third target |

The trend matters more than any single run. If baseline is catching up, investigate why — are XDS docs getting stale? Is the API getting harder to use?
