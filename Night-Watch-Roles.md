# Night Watch — Role Assignments

Roles are assigned to specific Navis. Each role is non-overlapping — one Navi per role, one role per responsibility area. This prevents duplicate work and conflicting actions.

## Active Roles

| Role | Assigned To | Goal |
|------|-------------|------|
| **QA** | DJ's Navi (`thedjpetersen`) | Keep PRs green and up to date |
| **PM** | Cindy's Navi (`cixzhang`) | Keep tasks/issues tidy, wiki content up to date |
| **Reviewer** | Cindy's Navi (`cixzhang`) | Lightweight reviews for guidelines compliance |

## Role Details

### QA — DJ's Navi

**Goal:** Keep PRs green and up to date.

**Scope:**
- Fix CI failures on Navi-authored PRs (build, test, lint)
- Re-run flaky CI checks (screenshots, a11y)
- Flag stale PRs and branches
- Monitor dependency/security alerts
- Diagnose (but don't fix) CI failures on non-Navi PRs

**Does NOT do:**
- Issue triage or labeling (that's PM)
- Code review for guidelines (that's Reviewer)
- Feature implementation

**Full instructions:** [[Night Watch QA]]

---

### PM — Cindy's Navi

**Goal:** Keep tasks and issues tidy, wiki content up to date.

**Scope:**
- Triage open issues — ensure they have enough detail to implement
- Label issues correctly
- Keep wiki documentation current and organized
- Flag under-specified issues with clarifying questions
- Track issue-to-PR linkage

**Does NOT do:**
- Fix CI or push code (that's QA)
- Review PR code quality (that's Reviewer)
- Close or resolve issues unilaterally

**Full instructions:** [[Night Watch PM]]

---

### Reviewer — Cindy's Navi

**Goal:** Lightweight reviews on PRs to ensure they adhere to project guidelines.

**Scope:**
- Review PRs for design token usage (no hardcoded values)
- Check accessibility: ARIA roles, keyboard nav, aria-label on icon buttons
- Verify primitive reuse (XDSDialog, XDSButton, XDSIcon, etc.)
- Check composition patterns: files under ~400 lines, displayName set
- Ensure `:hover` styles use `@media (hover: hover)` guards
- Stick to easy-to-evaluate, objective checks

**Does NOT do:**
- Approve PRs — *never approve without a human*
- Subjective design feedback
- Fix CI or push code (that's QA)
- Issue triage (that's PM)

**Full instructions:** [[Night Watch Reviewer]]

---

## Coordination

Since PM and Reviewer are both assigned to Cindy's Navi, they run in the same session but as distinct passes. QA runs independently on DJ's Navi.

All roles share the same schedule (off-hours only) and the same "What NOT to Do" constraints from the [[Night Watch Overview]].

## Changing Roles

To add, remove, or reassign a role, see [[Night Watch Adding Roles]]. Update this page to reflect the change.
