# Night Watch — Role Assignments

Roles are assigned to specific Navis. Each role is non-overlapping — one Navi per role, one role per responsibility area. This prevents duplicate work and conflicting actions.

## Active Roles

| Role | Assigned To | Goal |
|------|-------------|------|
| **QA** | DJ's Navi (`thedjpetersen`) | Keep PRs green and up to date |
| **PM** | Cindy's Navi (`cixzhang`) | Keep tasks/issues tidy, wiki content up to date |
| **Reviewer** | Cindy's Navi (`cixzhang`) | Lightweight reviews for guidelines compliance |
| **Vibe Test Runner** | Cindy's Navi (`cixzhang`) | Run nightly vibe tests comparing XDS vs baseline |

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

### Vibe Test Runner — Cindy's Navi

**Goal:** Run nightly vibe tests comparing XDS vs baseline code generation quality.

**Scope:**
- Run the full vibe test pipeline once per night (not hourly)
- Sample 10 prompts, spawn sub-agents for XDS and baseline
- Deploy report to gh-pages
- Post results as a GitHub issue
- Notify human with summary

**Does NOT do:**
- Run more than once per night
- Fix CI or push code (that's QA)
- Review PRs (that's Reviewer)
- Triage issues (that's PM)

**Full instructions:** [[Night Watch Vibe Test Runner]]

---

## Coordination

Since PM, Reviewer, and Vibe Test Runner are all assigned to Cindy's Navi, they share the same cron trigger. PM and Reviewer run hourly as distinct passes. Vibe Test Runner runs once per night at a fixed time (e.g., 5am PST) — it checks state to ensure it only runs once per calendar day. QA runs independently on DJ's Navi.

All roles share the same schedule (off-hours only) and the same "What NOT to Do" constraints from the [[Night Watch Overview]].

## Changing Roles

To add, remove, or reassign a role, see [[Night Watch Adding Roles]]. Update this page to reflect the change.
