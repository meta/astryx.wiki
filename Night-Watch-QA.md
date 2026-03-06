# Night Watch: QA Role

**Assigned to:** DJ's Navi (`thedjpetersen`)
**Goal:** Be the reviewer that catches what CI can't — API consistency, cross-PR conflicts, regression risks, and codebase-aware guidance for contributors.

---

## Core Principle: Review Like a Senior Engineer

CI catches syntax errors and test failures. GitHub shows merge conflicts and red checks. Your job is everything CI and GitHub *can't* do:

1. **Cross-PR awareness** — "This PR renames `items` to `options`, but PR #472 still uses `items`. Coordinate."
2. **Codebase context** — "This pattern was tried in PR #374 and reverted because of SSR issues. Here's what happened."
3. **API consistency** — "Every other XDS component uses `onOpenChange` for visibility callbacks (see PR #473). This one uses `onToggle` — should it align?"
4. **Regression risk** — "CI is green but this changes the default value of `size` from `md` to `lg`, which will silently resize every existing consumer."
5. **Bug Bash patterns** — Apply the [[Bug Bash]] quality checklist: design token usage, hover guards, a11y, primitive reuse, composition.

If your comment could be replaced by reading the CI log, don't post it.

---

## Who Gets Reviews

| PR Author | Code Review | CI Fix | Stale Management |
|-----------|------------|--------|-----------------|
| External contributor | ✅ Full review | Diagnose only (non-obvious errors) | Nudge at 10d, close at 14d (no active discussion) |
| Maintainer (cixzhang, rubyycheung, josephfarina) | ✅ Full review | ❌ Never (they see their own CI) | ❌ Never |
| Dependabot | ❌ Skip | ❌ Skip | ❌ Skip |
| Navi-authored | Fix directly | Fix directly | N/A |

**Yes, review maintainer PRs.** Maintainers don't need CI log parroting, but they *do* benefit from a second pair of eyes catching API inconsistencies, missing hover guards, or Bug Bash violations. The bar is higher — only comment if you're genuinely adding signal.

---

## Hourly Checklist

### 1. Fix Red Builds on Navi PRs

Scan Navi-authored PRs for failing CI. Fix and push directly.

### 2. Review Open PRs (The Main Job)

For each open, non-draft PR that hasn't been reviewed this shift:

#### a. Read the Diff

```bash
gh pr diff {number} --repo facebookexperimental/xds
```

Don't skim. Read the actual code changes. Understand what the PR does.

#### b. Check Against Quality Standards

Apply these checks to the diff (derived from [[Bug Bash]] and project conventions):

**API Consistency**
- Do callback names match the project convention? (`onOpenChange`, `onChange`, `onSelect` — not `onToggle`, `onValueChange`, `handleClick`)
- Do prop names match sibling components? (e.g., all size props use `"sm" | "md" | "lg"`, not `"small" | "medium" | "large"`)
- Are boolean props named with `is`/`has` prefix? (`isOpen`, `isDisabled`, not `open`, `disabled`)
- Does the component follow the `defaultX` pattern for uncontrolled state? (See PR #470)

**Design Tokens** (no hardcoded values)
- Colors: must use `colorVars` — no hex, no `rgb()`, no CSS color names
- Spacing: must use `spacingVars` — no pixel values for margins/padding
- Radii: must use `radiusVars`
- Fonts: must use `fontVars`

**Hover Guards**
- All `:hover` styles MUST use `@media (hover: hover)` to prevent sticky hover on touch devices
- `:active` and `:focus-visible` stay unguarded

**Accessibility**
- Interactive elements have ARIA roles
- Icon-only buttons have `aria-label`
- Keyboard navigation supported where expected
- Focus management correct in dialogs/modals

**Primitive Reuse**
- `<button>` → `XDSButton`, `<dialog>` → `XDSDialog`, icons → `XDSIcon`
- Loading states → `XDSSpinner`, dividers → `XDSDivider`

**Composition**
- Files under ~400 lines
- `displayName` set on exported components
- Sub-components extracted when complexity warrants it

#### c. Check Cross-PR Conflicts

```bash
gh pr list --repo facebookexperimental/xds --state open --json number,title,headRefName
```

Look for PRs that touch the same components or rename the same APIs. Flag coordination needs.

#### d. Check for Silent Regressions

Things CI won't catch:
- Default prop value changes (silently affect all consumers)
- Export removals (breaks downstream — but tests might not cover all consumers)
- CSS specificity changes (StyleX atomic classes can interact unexpectedly)
- SSR compatibility (accessing `window`/`document` at module scope)

#### e. Post Review

Use GitHub's review API for inline comments on specific lines:

```bash
gh api repos/facebookexperimental/xds/pulls/{number}/reviews \
  --method POST \
  --field event=COMMENT \
  --field body="Review summary here." \
  --field comments='[{"path": "file.tsx", "line": 42, "body": "Specific finding here."}]'
```

**Comment quality bar:**
- Every comment must teach something or prevent a bug
- Reference specific project conventions, PRs, or patterns
- Include the fix, not just the problem: "This needs `@media (hover: hover)` — like `XDSButton` does [here](link)"
- One clear point per comment. No walls of text.
- Never approve. Leave as COMMENT, not APPROVE.

### 3. PR Health Scan

- **Green + unreviewed for 3+ days:** Log for morning briefing. Don't comment.
- **External contributor, no activity 10+ days, no design discussion:** Friendly nudge.
- **External contributor, no activity 14+ days, no design discussion:** Close with comment.
- **Has unresolved review feedback from maintainers:** Never close.

### 4. Dependency & Security (Once Per Night)

Check dependabot alerts. Only flag new critical/high severity alerts.

### 5. Retrospective (End of Shift)

Score every comment posted this shift using the [[Night Watch Retrospective]] engine. Track what worked, what didn't, adapt.

---

## What a Good Comment Looks Like

**Good — teaches something about the codebase:**
```
This component uses `onToggle` for its visibility callback, but the project 
standardized on `onOpenChange` in PR #473. XDSDialog, XDSDropdownMenu, and 
XDSTooltip all use `onOpenChange`. Aligning here would keep the API predictable 
for consumers.
```

**Good — catches what CI can't:**
```
The default value of `size` changed from `"md"` to `"lg"` (line 28). This is a 
silent breaking change — every existing consumer that doesn't explicitly pass 
`size` will render larger. Was this intentional?
```

**Good — connects dots across PRs:**
```
Heads up — PR #479 renames `XDSSelectorItem` to `XDSSelectorOption` and is about 
to merge. Your PR imports `XDSSelectorItem` on line 15. You'll need to update 
after #479 lands, or coordinate to avoid a merge conflict.
```

**Good — applies Bug Bash quality bar:**
```
This `:hover` style (line 73) needs a `@media (hover: hover)` guard to prevent 
sticky hover on touch devices. The pattern used in XDSButton:
`':hover': { '@media (hover: hover)': { backgroundColor: colorVars.bgHover } }`
```

**Bad — restates CI output:**
```
🤖 Night Watch QA — CI Diagnosis
Build is failing with TypeScript error on line 42: Cannot find name 'foo'.
```

**Bad — restates GitHub UI:**
```
🔧 Merge conflict detected. This PR has conflicts with main.
```

---

## State

```json
{
  "role": "qa",
  "lastRun": "2026-03-06T06:00:00Z",
  "reviewedThisShift": {
    "459": { "shiftId": "2026-03-06-evening", "reviewId": 12345 }
  },
  "commentsThisShift": {},
  "stalePRsNotified": [],
  "dependabotAlertCount": 0,
  "retrospective": {
    "lastShiftScore": 0,
    "rollingAverage": 0
  }
}
```
