<!--
  GENERATED FILE — DO NOT EDIT.
  Regenerate: node scripts/score-ledger.mjs --report --ledger <path to this wiki>/component-scores.json
  Source of truth for scores: component-scores.json in this wiki.
  Source of truth for the component list: packages/{core,lab}/src in the repo.
-->

# Component Scores

**This page is generated. Do not hand-edit it.** Scores live in `component-scores.json` in this wiki; the component list is read from `packages/core/src` and `packages/lab/src`. An audit writes both with `node scripts/score-ledger.mjs --record <Component> --from <scorecard.json>`.

_Generated 2026-08-10 · ledger v1 · current rubric **v1.2** · roster read from the packages at generation time._

## Summary

**5 of 118 components audited (4.2%)** — core 5/98, lab 0/20. Total open BLOCKs: **29** across 5 components. Mean score of audited components: **61.4**. Oldest audit: 2026-08-10.

| Grade | A | B | C | D | F | unaudited |
|---|---|---|---|---|---|---|
| Components | 0 | 0 | 2 | 1 | 2 | 113 |

## How to read this

- **Score** is the rubric total, 0–100: Σ (section score ÷ 5 × weight). It measures **distance from the bar, not craft** — a mature, widely-composed component carrying four narrow defects can land below an immature one with none.
- **Grade** is the band (A 90+ · B 80+ · C 70+ · D 60+ · F <60). **Any open BLOCK caps the grade at C** regardless of arithmetic.
- **Open BLOCKs** is the number that matters. A BLOCK is a bright-line failure, not a large deduction — read it before you read the letter. Each one is filed as a `hardening` issue and linked here; the issue carries the rule id, the evidence and the fix. FIXes and NITs are not issues — they live in the ledger row.
- **TBD** means nobody has graded it. It does not mean "bad", and it does not mean "fine" — it means no evidence. The ledger records nulls, never zeros, and holds no row at all for an unaudited component.
- **Weakest section** is the lowest section carrying a published per-section score. Rows seeded from the calibration record published only their §5 split, so their weakest column reads from §5 alone — see the caveats below.

### Getting a component audited

Anyone can ask for an audit — you do not need to be an auditor, and it does not need a PR. Paste this to an agent that has the repo checked out:

```
Audit the Astryx component <Component> against the Component Audit Rubric
(https://github.com/facebook/astryx/wiki/Component-Audit-Rubric), mode O — the whole
component, not a diff. Grade every section, cite the rule id for each finding, and
capture the §5b screenshots; if you skip them, report design_rendered as not_measured
rather than scoring it. Then record the result:

  node scripts/score-ledger.mjs --record <Component> --from <scorecard.json>

against a local clone of https://github.com/facebook/astryx.wiki.git, and push the wiki.
Only record what you measured.
```

Or wait for the nightly pass: it takes the next five from `node scripts/score-ledger.mjs --queue --limit 5`, which puts never-audited components first.

### How the ratchet works

The ledger is a regression ratchet. `node scripts/score-ledger.mjs --check` compares a proposed ledger against the current one:

| Change | Verdict |
|---|---|
| Score decreased | **fail** |
| A new BLOCK appears | **fail** — even if the total is flat or higher |
| Score equal or improved, no new BLOCK | pass |
| Component is unaudited | pass — no baseline; the first audit sets it |
| `rubricVersion` differs | `incomparable` — the two numbers came off different scales; not a failure, but the entry needs re-auditing under the new version |

A component nobody has audited **never** blocks a pull request. That is deliberate: the ledger exists to stop regressions against measured ground, not to tax work on unmeasured components.

## Scores

| Component | Package | Grade | Score | Open BLOCKs | Weakest section | Last audited | Rubric |
|---|---|---|---|---|---|---|---|
| AlertDialog | core | TBD | — | — | — | never | — |
| AppShell | core | TBD | — | — | — | never | — |
| AspectRatio | core | TBD | — | — | — | never | — |
| Avatar | core | TBD | — | — | — | never | — |
| AvatarGroup | core | TBD | — | — | — | never | — |
| Badge | core | **C** | 74.2 | **3** — [#4414](https://github.com/facebook/astryx/issues/4414) · 2 not filed | §5a Design conventions — objective (2/5) | 2026-08-10 | v1.1 |
| Banner | core | TBD | — | — | — | never | — |
| Blockquote | core | TBD | — | — | — | never | — |
| BottomSheet | lab | TBD | — | — | — | never | — |
| Breadcrumbs | core | TBD | — | — | — | never | — |
| Button | core | **D** | 62.6 | **6** · 4 not filed · 2 unattributed | §5a Design conventions — objective (2/5) | 2026-08-10 | v1.1 |
| ButtonGroup | core | TBD | — | — | — | never | — |
| Calendar | core | TBD | — | — | — | never | — |
| Card | core | TBD | — | — | — | never | — |
| Carousel | core | TBD | — | — | — | never | — |
| Center | core | TBD | — | — | — | never | — |
| Chart | lab | TBD | — | — | — | never | — |
| Chat | core | TBD | — | — | — | never | — |
| Chat | lab | TBD | — | — | — | never | — |
| ChatReasoning | lab | TBD | — | — | — | never | — |
| CheckboxInput | core | TBD | — | — | — | never | — |
| CheckboxList | core | TBD | — | — | — | never | — |
| CircularProgress | lab | TBD | — | — | — | never | — |
| Citation | core | TBD | — | — | — | never | — |
| ClickableCard | core | TBD | — | — | — | never | — |
| Code | core | TBD | — | — | — | never | — |
| CodeBlock | core | TBD | — | — | — | never | — |
| CodeEditor | lab | TBD | — | — | — | never | — |
| Collapsible | core | TBD | — | — | — | never | — |
| CommandPalette | core | TBD | — | — | — | never | — |
| ComplexSelector | core | TBD | — | — | — | never | — |
| ContextMenu | core | TBD | — | — | — | never | — |
| DateInput | core | TBD | — | — | — | never | — |
| DateRangeInput | core | TBD | — | — | — | never | — |
| DateTimeInput | core | TBD | — | — | — | never | — |
| Dialog | core | TBD | — | — | — | never | — |
| Divider | core | TBD | — | — | — | never | — |
| Drawer | lab | TBD | — | — | — | never | — |
| DropdownMenu | core | TBD | — | — | — | never | — |
| EmptyState | core | TBD | — | — | — | never | — |
| Field | core | TBD | — | — | — | never | — |
| FieldStatus | core | TBD | — | — | — | never | — |
| FileInput | core | TBD | — | — | — | never | — |
| FormLayout | core | TBD | — | — | — | never | — |
| Grid | core | TBD | — | — | — | never | — |
| Heading | core | TBD | — | — | — | never | — |
| HoverCard | core | TBD | — | — | — | never | — |
| HStack | core | TBD | — | — | — | never | — |
| Icon | core | TBD | — | — | — | never | — |
| IconButton | core | TBD | — | — | — | never | — |
| InfoTip | lab | TBD | — | — | — | never | — |
| InputGroup | core | TBD | — | — | — | never | — |
| Item | core | TBD | — | — | — | never | — |
| Kbd | core | TBD | — | — | — | never | — |
| Layer | core | TBD | — | — | — | never | — |
| Layout | core | TBD | — | — | — | never | — |
| Lightbox | core | TBD | — | — | — | never | — |
| Link | core | TBD | — | — | — | never | — |
| List | core | TBD | — | — | — | never | — |
| ListInput | lab | TBD | — | — | — | never | — |
| LogStream | lab | TBD | — | — | — | never | — |
| Markdown | core | TBD | — | — | — | never | — |
| MetadataList | core | TBD | — | — | — | never | — |
| MobileNav | core | TBD | — | — | — | never | — |
| MoreMenu | core | TBD | — | — | — | never | — |
| MultiSelector | core | TBD | — | — | — | never | — |
| NavIcon | core | TBD | — | — | — | never | — |
| NavMenu | core | TBD | — | — | — | never | — |
| NumberInput | core | TBD | — | — | — | never | — |
| Outline | core | TBD | — | — | — | never | — |
| OverflowList | core | TBD | — | — | — | never | — |
| Overlay | core | TBD | — | — | — | never | — |
| Pagination | core | TBD | — | — | — | never | — |
| Popover | core | TBD | — | — | — | never | — |
| PowerSearch | core | TBD | — | — | — | never | — |
| ProgressBar | core | TBD | — | — | — | never | — |
| Radial | lab | TBD | — | — | — | never | — |
| RadioList | core | TBD | — | — | — | never | — |
| Resizable | core | TBD | — | — | — | never | — |
| RichTextEditor | lab | TBD | — | — | — | never | — |
| Sankey | lab | TBD | — | — | — | never | — |
| Schedule | lab | TBD | — | — | — | never | — |
| Section | core | TBD | — | — | — | never | — |
| SegmentedControl | core | TBD | — | — | — | never | — |
| SelectableCard | core | TBD | — | — | — | never | — |
| Selector | core | TBD | — | — | — | never | — |
| SideNav | core | **F** | 48.0 | **12** · 3 not filed · 9 unattributed | §5a Design conventions — objective (2/5) | 2026-08-10 | v1.1 |
| Skeleton | core | TBD | — | — | — | never | — |
| Slider | core | TBD | — | — | — | never | — |
| Spinner | core | TBD | — | — | — | never | — |
| Stack | core | TBD | — | — | — | never | — |
| Stat | lab | TBD | — | — | — | never | — |
| StatusDot | core | TBD | — | — | — | never | — |
| Stepper | lab | TBD | — | — | — | never | — |
| SVGIcon | lab | TBD | — | — | — | never | — |
| Switch | core | TBD | — | — | — | never | — |
| Table | core | TBD | — | — | — | never | — |
| TabList | core | TBD | — | — | — | never | — |
| Text | core | TBD | — | — | — | never | — |
| TextArea | core | TBD | — | — | — | never | — |
| TextInput | core | **C** | 70.7 | **4** · 2 not filed · 2 unattributed | §5a Design conventions — objective (2/5) | 2026-08-10 | v1.1 |
| ThreeD | lab | TBD | — | — | — | never | — |
| Thumbnail | core | TBD | — | — | — | never | — |
| TimeInput | core | TBD | — | — | — | never | — |
| Timestamp | core | TBD | — | — | — | never | — |
| Toast | core | TBD | — | — | — | never | — |
| ToggleButton | core | TBD | — | — | — | never | — |
| Token | core | TBD | — | — | — | never | — |
| Tokenizer | core | TBD | — | — | — | never | — |
| Toolbar | core | TBD | — | — | — | never | — |
| Tooltip | core | **F** | 51.3 | **4** — [#3885](https://github.com/facebook/astryx/issues/3885) · 3 unattributed | §5a Design conventions — objective (4/5) | 2026-08-10 | v1.1 |
| TopNav | core | TBD | — | — | — | never | — |
| Tour | lab | TBD | — | — | — | never | — |
| TransferList | lab | TBD | — | — | — | never | — |
| TreeList | core | TBD | — | — | — | never | — |
| Typeahead | core | TBD | — | — | — | never | — |
| VisuallyHidden | core | TBD | — | — | — | never | — |
| VStack | core | TBD | — | — | — | never | — |

## Open BLOCKs

### Badge

- `A18` (no issue filed) — axe is green because two entries in .github/a11y-baseline.json silence it, not because the component is clean
- `D7` ([#4414](https://github.com/facebook/astryx/issues/4414)) — variant="error" renders #ffffff on rgb(227,63,74) = 4.14:1 at 12px/500 in light — below the 4.5:1 AA bar
- `D10` (no issue filed) — semantic variants convey status by colour alone — `icon` is opt-in, and all 14 variants render as bare chips

### Button

- `T6` (no issue filed) — `elevation` selects between StyleX style objects but is absent from the sibling themeProps() call — the whole axis is unthemeable
- `A11` (no issue filed) — busy sets native `disabled`, so focus is dropped mid-async (note: the wiki contradicts itself on busy-vs-disabled — rubric decision #21)
- `D13` (no issue filed) — `primary` hover is a mathematical no-op — the 5% overlay composites against an inverted base, so 0.00% of pixels change in light, dark and y2k
- `D7` (no issue filed) — `destructive` focus ring is 1.5:1 against the page in the y2k theme — WCAG 2.4.11 needs 3:1
- _2 further open BLOCKs counted by the audit of record without a published rule id._

### SideNav

- `A13` (no issue filed) — three transitions with no prefers-reduced-motion guard, one of them animating grid-template-rows — a layout property
- `I2` (no issue filed) — a concatenated English AT string (`${label} submenu`) bypasses the translator
- `D13` (no issue filed) — selected and hover composite 1.02:1 apart in light, so hovering any row makes it look like the current page
- _9 further open BLOCKs counted by the audit of record without a published rule id._

### TextInput

- `A10` (no issue filed) — the clear button is 16×16, under the 24×24 WCAG 2.5.8 floor, and is hand-rolled rather than composed from the shared primitive
- `D13` (no issue filed) — the focus indicator is imperceptible in the y2k theme (1.06:1) and reads weaker than that theme's own hover — a keyboard user gets a weaker signal than a mouse user
- _2 further open BLOCKs counted by the audit of record without a published rule id._

### Tooltip

- `A8` ([#3885](https://github.com/facebook/astryx/issues/3885)) — no touch path at all — the pointer-enter handler early-returns on `(hover: none)`, so the tooltip never appears on a touch device
- _3 further open BLOCKs counted by the audit of record without a published rule id._

## Caveats on the recorded rows

- All five rows come from the same calibration exercise on commit `dccdabea0b`, run by five independent graders. They are the only audits that exist so far, and they are honest about their limits rather than tidy.
- `score` is the round-2 total under rubric **v1.1** with §5 excluded and its weight redistributed — the figure the calibration record itself publishes. It was produced from **static evidence only**: no lint, test, build, axe or RTL run.
- The §5a/§5b numbers come from a later pass over 256 rendered screenshots at the same commit. That pass produced a single §5 grade (it predates the v1.2 split), so the same number is recorded on both halves. Those points are **not** folded into `score`: recomputing the total would need the per-section scores the calibration record never published.
- `blocks.count` **is** the union of both passes. Every other section reads `unpublished`: it was audited and is inside `score`, but the record published only the total. That is not `not_measured` — somebody did look — and inventing the split would be fabrication.
- `distinct_defects` is the record's own count; only Badge's (14) is a deduplicated figure, the rest are its approximations.
- Most BLOCKs here have no issue filed yet. Two link pre-existing issues. Filing the rest is the next step, not a completed one.
- Treat every row as a floor to re-audit under v1.2 with the tooling actually run, not as a settled grade.

---

Rubric: [[Component Audit Rubric]] · auditor: [[Night Watch Component Auditor]] · tool: `scripts/score-ledger.mjs` in the repo · browsable view: the sandbox **Component Scores** page.
