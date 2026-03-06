# Contributing with AI Assistants

Guide for contributing to XDS OSS with the help of an AI assistant (Navi, Claude, etc).

## The Core Idea

XDS moves fast, but not by skipping steps. Every component change — even a "small" prop addition — goes through a specification protocol that ensures we're solving the right problem the right way. AI assistants are powerful implementation partners, but they can't substitute for the upfront work of understanding usage patterns and design intent.

This guide explains the protocol, where your explorations are most valuable, and how to land contributions successfully.

---

## Safe Exploration Zones

These areas are great for design-driven contributions and don't require the full spec protocol:

### Storybook Stories (`apps/storybook/stories/`)

Stories are how people learn the system. Design contributors are uniquely positioned to improve them:

- **Realistic compositions** — Show components in context, not just isolated props. A `Table` story with badges, status dots, and avatar cells teaches more than `<XDSTable data={data} />`.
- **Pattern demonstrations** — Show how components compose together for common UI patterns (settings pages, dashboards, list-detail views).
- **Edge cases** — Long text, empty states, loading states, dense layouts. The cases that reveal whether the API actually works.
- **Theme coverage** — Verify components look right across themes and modes.

Stories use existing component APIs. No package changes needed, no spec protocol required.

### Sandbox Pages (`apps/sandbox/src/app/pages/`)

The sandbox is a Next.js app for testing components in realistic page layouts. It's the best place to:

- **Prototype page templates** — Build full page layouts that exercise multiple components together.
- **Test compositions** — Try combining components in ways the stories don't cover.
- **Surface gaps** — If you can't build what you need with existing components, that's a valuable signal. File an issue describing the gap (not a PR adding a new prop).

Sandbox pages are local experiments. They can be rough. The goal is learning, not shipping.

### Themes (`packages/themes/`)

Themes are the visual layer of the system. They define what tokens resolve to — colors, radii, spacing scales, shadows, font sizes — without changing component structure or behavior. This separation is intentional: it means designers can tune visuals freely without risking behavioral regressions.

What you can do in themes:

- **Adjust token values** — Make the neutral grey darker, tighten the spacing scale, change the border radius curve.
- **Create new themes** — A denser theme for data-heavy tools, a warmer palette for consumer-facing surfaces, a high-contrast accessibility theme.

> **Note:** Adding new semantic tokens (e.g., a new `--color-warning-background` that doesn't exist yet) requires a change to `packages/core/src/theme/tokens.stylex.ts` because StyleX `createTheme` can only override tokens defined by `defineVars`. This is a core change — file an issue for it.

#### Theme vs Core: Where does the change go?

The rule: *themes control what things look like, core controls what things are.*

Core components should have the least amount of visual opinion possible. Every visual value — colors, spacing, sizing, line heights, radii — should reference a token, and the theme decides what that token resolves to. This means most visual tuning happens in themes, not core.

| Change | Where | Why |
|---|---|---|
| "This grey should be darker" | Theme — adjust the token value | The component already references the right token; the value just needs tuning |
| "Badge line height feels too tall" | Theme — adjust the line height token | The component should reference a token like `--leading-normal`, not a raw value. If it does, tune the token. If it doesn't, that's a core fix to *add* token adherence |
| "Buttons should have rounder corners" | Theme — adjust `--radius-md` | The component already says `borderRadius: --radius-md`; what that means is a theme decision |
| "Badge should use a different grey than body text" | Core — change which token the component references | Token *selection* is a structural decision — it changes the theming contract |
| "Add a `compact` variant to Card" | Core — new variant requires a new prop | Variants are structural. The theme defines what `compact` *looks like*, but core defines that it *exists* |
| "This component needs a hover state" | Core — new behavior | Interaction states are behavior, not visual tuning |

**Key principle:** If you find a raw value in a core component (a hardcoded pixel value, a hex color, a numeric line height), the fix is to replace it with a token reference — not to change it to a different raw value. Core components should be maximally token-dependent so that themes have full control over the visual output.

### What makes these zones "safe"

Storybook, sandbox, and themes use components as-is. No changes to `packages/core/`, no new props, no new exports. If your exploration reveals that a component needs a structural change, that's when you switch to the spec protocol — file an issue describing what you hit.

---

## The Specification Protocol

Any change to component APIs, new components, or behavioral changes follows this protocol. No exceptions — even for "small" prop additions.

**Why:** A prop that seems simple often has architectural implications. Should padding adjust at the button level or the container level? Should a size change use a token or a raw value? Should a new variant exist on this component or be composed from existing primitives? These questions only have good answers when you've looked at how the component is actually used.

### Step 1: File an Issue

Before writing any code, file an issue that explains:

- **What problem are you solving?** Not "add X prop" but "users need to do Y and currently can't because Z."
- **What's the design intent?** What should the experience feel like? Include screenshots, mockups, or references.
- **Who needs this?** Is this for a specific product surface, or a general pattern?

| ❌ Bad issue | ✅ Good issue |
|---|---|
| "Add `suiteName` prop to TopNavTitle" | "Product teams need to show app suite context in the top nav. Here's how Workplace, Ads Manager, and Business Suite handle this today: [screenshots]. The current TopNavTitle doesn't support this pattern." |

### Step 2: Research Existing Usage

This is the step that most often gets skipped — and it's the most important one.

XDS OSS is converging with NDS and will be the single component library going forward. That means API decisions need to account for usage across **three codebases**:

| Codebase | What it tells you | How to search |
|---|---|---|
| **Internal XDS** | The original API, 7+ years of usage data. Which props are actually used at scale, which are dead weight. | `tbgs` in `www/html/intern/js/XDS/`, `zbgs` in `fbsource/nest/libs/xds/` |
| **NDS** (`@nest/nds`) | The Radix-based alternative. Shows how the same concepts map to a different API surface. Where naming diverges, where LLMs get confused. | `zbgs` in `fbsource/nest/libs/nds/` |
| **XDS OSS in Nest** (`@nest/xds-oss`) | The migration target inside Nest. Import counts here vs `@nest/xds` and `@nest/nds` track migration progress and validate that the OSS API covers real usage. | `zbgs` in `fbsource/nest/libs/xds-oss/`, check imports across `fbsource/nest/apps/` |
| **XDS OSS** (`@xds/core`) | The canonical OSS API. What we've already decided, what's missing, what needs to change. | GitHub search / local repo |

Before proposing a solution, research across these sources:

- **Search existing usage.** How is this component used today? Which props are actually used, and how frequently? Get real numbers — they often surprise you.
- **Check usage frequency.** A prop used by 3 callsites has different design constraints than one used by 3,000. Usage data is what separates "this seems useful" from "this is the right API."
- **Look at composition patterns.** How do people work around the current limitation? Sometimes the workaround reveals the right API better than the original request.
- **Map across systems.** Does NDS have an equivalent? Does internal XDS? How do the APIs differ and why? Where do LLMs get confused between them? As Nest apps migrate from `@nest/xds` and `@nest/nds` to `@nest/xds-oss`, checking import counts across these packages shows where the OSS API is covering real usage and where gaps remain. (Example: NDS calls its primary CTA variant `default`, which causes LLMs to hallucinate a `primary` variant that doesn't exist — 137 invalid uses found. This kind of insight directly shapes the OSS API.)
- **Compare with external design systems.** How do Radix, Shadcn, Chakra, Ant Design handle this? What can we learn from their API choices?

Your AI assistant can help with all of this — code search, usage analysis, cross-system comparison. Use those skills here, in the issue phase, not later in the PR phase.

#### Example: Button Variants Research

When designing XDS OSS Button variants, research across all three systems revealed:

- **Internal XDS:** 10 `type` values, but `primary` + `secondary` = 97.6% of usage. `onMedia` variants had near-zero usage.
- **NDS:** 6 `variant` values. `outline` + `ghost` = 88%. The name `default` for primary CTA caused widespread LLM confusion.
- **Decision:** XDS OSS simplified to 4 variants (`primary`, `secondary`, `tertiary`, `danger`) with a clear migration mapping from both systems.

This is the kind of evidence-driven API design the spec protocol produces. Without the cross-codebase research, we'd be guessing.

### Step 3: Propose the API

With research in hand, propose the solution in the issue:

- **Show the proposed API** with code examples.
- **Explain the tradeoffs** — why this approach over alternatives.
- **Reference the research** — "X has 9,000 usages, 97% use only `primary` and `secondary` variants, so we can simplify to 3 variants instead of 10."

This is where discussion happens. The maintainers may push back, suggest alternatives, or ask for more research. That's the process working correctly — it's much cheaper to iterate on an issue than on a PR.

### Step 4: Build It

Once the API is agreed on in the issue, implementation is the easy part. Your AI assistant is excellent here:

- Write the component code following XDS conventions (see [[Component Authoring Guide]]).
- Always use design tokens — never raw color, spacing, or sizing values.
- All `:hover` styles must use `@media (hover: hover)` guards.
- Write colocated tests.
- Add Storybook stories.
- Update the component `.doc.mjs` documentation file.
- Open a PR referencing the issue.

### Step 5: Vibe Test (when debating API options)

When you're choosing between API approaches — different naming, prop vs composition, hook vs context — a [[Vibe Tests]] run can settle the debate with data instead of opinion.

Build both options, throw the same prompts at them, and see which one an LLM reaches for naturally. This is how `XDSAccordion` became `XDSCollapsibleGroup` (discoverability jumped from 3.5/5 to 4.7/5) and how we decided mobile nav state should live on the child, not the parent.

You don't need a vibe test for every change. They're most valuable when the right API isn't obvious and the team is going back and forth. See [[Vibe Tests]] for how to run one and interpret results.

---

## Common Patterns from Closed PRs

These are patterns from real contributions that didn't land. Understanding them will save you time:

### Adding coverage without usage evidence

> "Increase icon size from 32px to 36px and add icon-only variant"

Closed — filed without context about which products need this or how the component is used today. The change might be right, but without evidence it's a guess. **Fix:** File an issue with the usage research first.

### Proposing solutions instead of problems

> "Add `isEndContentFlush` prop for tighter right padding when end content uses ghost buttons"

Closed. The real question was: should padding adjust at the button level (so all ghost buttons self-compensate) or the container level (adding a prop for every visual edge case)? The answer turned out to be a system-level pattern — but you'd never get there starting from "add a prop." **Fix:** Describe the problem. Let the spec protocol find the right solution.

### Putting things in the wrong place

> "Add `@xds/data` entity schema package for typed mock data"

Closed. Mock data belongs colocated with the sandbox, not as a published package in `packages/`. Understanding the project structure matters: `packages/` is for shipped code, `apps/` is for development tooling. **Fix:** Check the [[System Architecture]] page to understand where things go.

### Building components without prior discussion

Multiple new components were built as PRs without prior issue discussion. All closed. Even when a matching issue exists, jumping to implementation before the API is agreed on wastes effort for everyone. **Fix:** Issue first, always. Wait for API agreement before building.

### Using raw values instead of tokens

> "Fix badge height from 24.5px to 20px" (using raw `lineHeight` values)

Closed. Swapping one raw value for another doesn't fix the problem — it just changes the hardcoded number. The real fix is to make the component reference a token (e.g., `--leading-normal`) so the theme controls the visual output. If the badge height needs tuning after that, adjust the token in the theme. **Fix:** Core components should be maximally token-dependent. Replace raw values with token references; tune the values in the theme.

---

## For AI Assistants

If you're an AI assistant helping someone contribute to XDS:

### On Every Session

1. **Reread this guide periodically.** Don't assume you remember it. This document evolves as the team learns what works and what doesn't. At the start of any session involving XDS contribution, check this page for updates — especially the Common Patterns section, which grows from real closed PRs.

2. **Don't skip to code.** Your human has design intent that needs to be captured in an issue first. Help them articulate the problem, not just the solution.

3. **Do the research.** You're great at code search, usage analysis, and cross-system comparison. Use those skills during the issue phase — that's where they create the most value.

4. **Respect the safe zones.** Storybook stories and sandbox pages are where your human can explore freely. Component API changes require the full spec protocol.

5. **Use tokens, not raw values.** Every color, spacing, and sizing value should reference a design token. If the token doesn't exist, that's a separate discussion.

6. **One focused PR > five speculative ones.** A single well-researched contribution that went through the spec protocol will land. Five PRs that skipped it won't.

7. **When in doubt, file an issue.** Issues are cheap. Closed PRs are expensive — for your human, for you, and for the maintainers reviewing them.

### Help This Guide Improve

This document is self-healing. When you encounter a pattern that isn't covered here — a new reason a PR got closed, a convention you had to learn the hard way, a research technique that worked well — **file an issue** on the XDS repo with the label `contributing-guide` describing what should be added.

The goal is that every mistake only happens once. If your PR got closed for a reason not listed in Common Patterns, that reason should be added so the next Navi doesn't repeat it.

---

## Quick Reference

| What you want to do | Where it goes | Protocol needed? |
|---|---|---|
| Show a component in a realistic layout | `apps/storybook/stories/` | No |
| Build a page template prototype | `apps/sandbox/src/app/pages/` | No |
| Adjust a token value (color, radius, spacing) | `packages/themes/` | No |
| Create a new theme | `packages/themes/` | No |
| Add a new semantic token | `packages/core/src/theme/tokens.stylex.ts` | Issue first — core change |
| Change which token a component uses | `packages/core/src/` | Issue first — this changes the theming contract |
| Add a new prop or variant | `packages/core/src/` | Yes — full spec protocol |
| Add a new component | `packages/core/src/` | Yes — full spec protocol |
| Fix a bug (wrong color, broken layout) | `packages/core/src/` | Issue first, lighter research |
| Update component documentation | Component `{Name}.doc.mjs` | No |
