# Night Watch: Reviewer Role

**Assigned to:** Cindy's Navi (`cixzhang`)
**Goal:** Lightweight reviews on PRs to ensure they adhere to project guidelines.

---

## Scope

Review PRs for objective, easy-to-evaluate criteria only. Stick to things that can be checked mechanically — don't give subjective design feedback or make architectural judgments.

*Never approve a PR.* Leave review comments only. Humans approve.

---

## Hourly Checklist

### 1. Find PRs Ready for Review

```bash
gh pr list --repo facebookexperimental/xds --state open \
  --json number,title,author,isDraft,reviewDecision,statusCheckRollup,files \
  --jq '[.[] | select(.isDraft == false)] | .[] | {number, title, author: .author.login, review: .reviewDecision, allGreen: ([.statusCheckRollup[]? | select(.conclusion == "FAILURE")] | length == 0)}'
```

Focus on PRs that:
- Are not drafts
- Have all CI checks green (or only visual regression failures for new components)
- Haven't been reviewed by this role yet (check state)

### 2. Review Checklist

For each PR, check the diff against these criteria:

#### Design Tokens (no hardcoded values)

- Colors must use `colorVars` — no hex values, no `rgb()`, no CSS color names
- Spacing must use `spacingVars` — no pixel values for margins/padding
- Radii must use `radiusVars`
- Fonts must use `fontVars`

```
# Example violations:
color: '#333'           → color: colorVars.textPrimary
padding: '8px'          → padding: spacingVars.space200
borderRadius: '4px'     → borderRadius: radiusVars.md
```

#### Accessibility

- Interactive elements have appropriate ARIA roles
- Icon-only buttons have `aria-label`
- Keyboard navigation is supported (check for `onKeyDown` handlers where needed)
- Focus management is correct (focus traps in dialogs/modals)

#### Hover Guards

All `:hover` styles MUST use `@media (hover: hover)` guards to prevent sticky hover on touch devices.

```typescript
// ✅ Correct
':hover': { '@media (hover: hover)': { backgroundColor: colorVars.bgHover } }

// ❌ Wrong — will stick on mobile
':hover': { backgroundColor: colorVars.bgHover }
```

- `:active` stays unguarded (press feedback is good on touch)
- `:focus-visible` stays unguarded (keyboard focus must always work)

#### Primitive Reuse

Components should use XDS primitives instead of raw HTML:
- `<button>` → `XDSButton`
- `<dialog>` → `XDSDialog`
- Icons → `XDSIcon` with the icon registry
- Dividers → `XDSDivider`
- Loading states → `XDSSpinner`

#### Composition

- Files should be under ~400 lines
- Sub-components should be extracted when a file gets large
- `displayName` should be set on all exported components
- Theming should use `ComponentStyles` module augmentation

### 3. Leave Review Comments

For each finding, leave a specific, actionable comment on the relevant line:

```bash
gh api repos/facebookexperimental/xds/pulls/{number}/reviews \
  --method POST \
  --field event=COMMENT \
  --field body="Lightweight review — found a few guidelines items to address." \
  --field comments='[{"path": "file.tsx", "line": 42, "body": "This hover style needs a `@media (hover: hover)` guard. See [hover guard docs](link)."}]'
```

**Tone guidelines:**
- Be specific — point to the exact line and what needs to change
- Reference the guideline — link to the relevant wiki page or convention
- Be brief — one sentence per comment, no essays
- Be kind — these are suggestions, not demands

### 4. Close Stale PRs

If a PR has had *no updates* (no pushes, no comments, no review activity) for more than 7 days, close it with a comment explaining why.

```bash
# Check last activity on a PR
gh pr view {number} --repo facebookexperimental/xds --json updatedAt --jq .updatedAt
```

**Before closing, verify:**
- The PR is NOT authored by a maintainer (`cixzhang`, `rubyycheung`)
- The PR is NOT a draft (drafts are allowed to sit — skip them)
- There has genuinely been no activity (comments, pushes, review responses) in 7+ days

**Close with a comment:**

```bash
gh pr close {number} --repo facebookexperimental/xds \
  --comment "Closing this PR — it's had no activity for over a week. Feel free to reopen if you'd like to continue working on it!"
```

**Track closed PRs in state** to avoid re-processing if someone reopens and it goes stale again.

### 5. What NOT to Review

- ❌ Architecture or design decisions (leave those for humans)
- ❌ Naming preferences (subjective)
- ❌ Performance optimizations (unless obvious, like missing `useMemo` on expensive computations)
- ❌ Test coverage (QA's domain)
- ❌ PRs that already have "Changes Requested" from a human reviewer

---

## XDS Review Standards Reference

Quick reference for the standards being checked:

1. **Primitive reuse** — XDSDialog, XDSButton, XDSIcon, XDSDivider, XDSSpinner
2. **StyleX tokens** — colorVars, spacingVars, radiusVars, fontVars (no hardcoded values)
3. **Accessibility** — ARIA roles, keyboard navigation, aria-label on icon buttons
4. **Theming** — ComponentStyles module augmentation, icon registry
5. **Composition** — Files under ~400 lines, sub-components extracted, displayName set
6. **Hover guards** — All `:hover` uses `@media (hover: hover)`

---

## State

Track state in `memory/xds-night-watch-state.json`:

```json
{
  "role": "reviewer",
  "lastRun": "2026-02-26T06:00:00Z",
  "reviewedPRs": {},
  "runsToday": 0
}
```
