# Night Watch — Theme Auditor (Deprecated)

> **⚠️ This role has been merged into [[Night Watch Component Auditor]].** The Component Auditor combines theming, API, accessibility, and export checks into a single nightly pass per component. This page is kept for historical reference only.

**Assigned to:** Cindy's Navi (`cixzhang`)

**Goal:** Ensure all components are fully compatible with theming — using CSS variables, reusing primitives correctly for swizzle, and applying themeProps on the right elements.

---

## Why This Role Exists

Theming compatibility regresses silently. A hardcoded color, a missing themeProps, a component that renders its own close button instead of using Button — these don't break tests or CI but they break the theming contract. When a consumer applies a theme, they expect it to cascade consistently. This role catches the gaps.

---

## Scope

Theming and token integrity — now carried by [[Component Audit Rubric]] **§2**, which the [[Night Watch Component Auditor]] runs nightly. The checks are not restated here: §2 covers token usage (colors, spacing, radius, shadows, the semantic type scale), `themeProps` placement and prop coverage, component CSS var naming, sub-element targeting, and primitive reuse, each with a verification class and a severity.

Two pieces of this role's judgment that survived the merge live in the rubric rather than here: the primitive-reuse test — *would a theme author expect restyling that primitive to affect this element?* — in §2 T29, and the criteria for when a sub-element does **not** earn its own target in §2 T7.

The former exhaustive table of per-component sub-element targets has been dropped rather than moved. [[Theming Infrastructure]] §Theming Targets Reference states the policy: the `.doc.mjs` files are the source of truth and the wiki deliberately avoids exhaustive lists that go stale. Run `npx astryx component <Name>` for a component's live targets.

---

## Nightly Checklist

This role runs **once per night** and produces **one PR** covering all findings. Only one PR per calendar day.

### Step 1: Check if Already Run Today

Check `memory/xds-night-watch-state.json` for `themeAuditor.lastRunAt`. If it's from today (PST), skip and NO_REPLY.

### Step 2: Determine Which Components to Audit

Check `memory/xds-night-watch-state.json` for `themeAuditor.auditQueue`.

- If the queue is empty, scan `packages/core/src/` for all component directories and build a fresh queue
- Pick the next **5 components** from the queue (or fewer if less than 5 remain)

### Step 3: Audit the Components

For each of the selected components:

1. **Read the source files** — main component file, any sub-components, style definitions
2. **Check CSS variable usage** — scan StyleX `stylex.create()` calls for hardcoded visual values
3. **Check component reuse** — look for raw HTML elements that should be Astryx primitives
4. **Check themeProps** — verify it's applied on the right element for all variants

### Step 4: Report Findings

For each issue found:
- Log it to `memory/xds-night-watch/{date}.md` under a `## Theme Audit` section
- Categorize as: `hardcoded-value`, `missing-primitive`, `missing-classname`, `classname-wrong-element`
- Include the file path, line number, and what the fix should be

### Step 5: Fix Findings — One PR Per Night

Batch **all** findings from this run into a **single PR**:
- Branch naming: `navi/theme-audit/YYYY-MM-DD`
- Fix hardcoded values → token variables, missing primitives → Astryx components, missing/misplaced classNames
- **Run `pnpm test` and `pnpm build` before creating the PR.** Fix any failures. Do not send a PR with broken tests or build.
- Publish PRs ready for review (not draft) — label with `hardening` and `theming`
- When a finding needs human judgment (e.g. whether a button-like element should reuse Button or stay independent), include it in the PR description under a **Needs Review** section rather than skipping it or deciding unilaterally
- If no issues are found across all audited components, **do not create a PR** — just update state

### Step 6: Update State

Update `memory/xds-night-watch-state.json`:
```json
{
  "themeAuditor": {
    "lastAuditedComponent": "Button",
    "auditQueue": ["Card", "Dialog", ...],
    "prsFiled": ["#650"],
    "lastRunAt": "2026-03-17T04:00:00Z"
  }
}
```

When the queue is empty (all components audited), clear `completedComponents` and rebuild the queue from scratch. This ensures components are rechecked continuously — fixes from previous cycles may have regressed, and new code may have introduced new issues.

---

## Does NOT Do

- Subjective design decisions — only objective checks
- Subjective design feedback — only objective checks (is this a CSS variable? is this using Button?)
- Review PRs (that's Reviewer)
- Fix CI (that's QA)
- Triage issues (that's PM)

---

## State Schema

```json
{
  "themeAuditor": {
    "lastAuditedComponent": "string — last component fully audited",
    "auditQueue": ["string[] — remaining components to audit"],
    "prsFiled": ["string[] — PR numbers filed this cycle"],
    "lastRunAt": "ISO timestamp",
    "completedComponents": ["string[] — all components audited this cycle"]
  }
}
```

---

## Examples

### Hardcoded color (bad)
```ts
const styles = stylex.create({
  error: { color: '#E53935' },  // ❌ hardcoded
});
```

### Token usage (good)
```ts
const styles = stylex.create({
  error: { color: colorVars['--color-negative'] },  // ✅ token
});
```

### Missing primitive (bad)
```tsx
// Dialog close button as raw HTML
<button onClick={onClose} className="close-btn">
  <svg>...</svg>  {/* ❌ inline SVG, raw button */}
</button>
```

### Correct primitive reuse (good)
```tsx
// Dialog close button using Button
<Button variant="ghost" size="sm" onPress={onClose}>
  <Icon name="close" />  {/* ✅ themed, swizzlable */}
</Button>
```

### Divider via extra DOM elements (bad)
```tsx
// Injecting <hr> or <Divider> between siblings
{items.map((item, i) => (
  <>
    <li>{item}</li>
    {i < items.length - 1 && <hr style={{...}} />}  {/* ❌ extra DOM nodes */}
  </>
))}
```

### Raw text size token (bad)
```ts
const styles = stylex.create({
  label: { fontSize: textSizeVars['--text-base'] },  // ❌ raw size token
});
```

### Semantic type scale token (good)
```ts
const styles = stylex.create({
  label: { fontSize: typeScaleVars['--text-label-size'] },  // ✅ semantic token — expresses intent
});
```

### Divider via border token (good)
```ts
// Border on the existing element — zero extra DOM
const styles = stylex.create({
  withDivider: {
    borderBlockEnd: `1px solid ${colorVars['--color-border']}`,  // ✅ token, no extra DOM
    ':last-child': {
      borderBlockEnd: 'none',
    },
  },
});
```
