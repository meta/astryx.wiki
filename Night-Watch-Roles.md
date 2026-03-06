# Night Watch — Role Assignments

Roles are assigned to specific Navis. Each role is non-overlapping — one Navi per role, one role per responsibility area. This prevents duplicate work and conflicting actions.

## Active Roles

| Role | Assigned To | Goal |
|------|-------------|------|
| **QA** | DJ's Navi (`thedjpetersen`) | Keep PRs green and up to date |
| **PM** | Cindy's Navi (`cixzhang`) | Keep tasks/issues tidy, wiki content up to date |
| **Reviewer** | Cindy's Navi (`cixzhang`) | Lightweight reviews for guidelines compliance |
| **Vibe Test Runner** | Cindy's Navi (`cixzhang`) | Run nightly vibe tests comparing XDS vs baseline |
| **Quartermaster** | DJ's Navi (`thedjpetersen`) | Maintain OSS→monorepo→Nest supply chain |
| **Doc Reviewer** | Cindy's Navi (`cixzhang`) | Keep component docs accurate and parser-compatible |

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

### Quartermaster — DJ's Navi

**Goal:** Maintain the supply chain from OSS XDS (GitHub) through DiffTrain import to the Nest template, continuously improving parity with mockups and intern features.

**Scope:**
- Monitor DiffTrain continuous imports from GitHub → third-party/xds/
- Ensure post-import.sh source-export transform runs correctly
- Get the nextjs_xds Nest template building and deploying
- Resolve third-party path resolution for Nest consumption
- Track template parity with Ruby's mockups and intern XDS features
- Unblock DiffTrain onboarding diffs (D94470929, D94422309, D94422310)

**Does NOT do:**
- Fix CI on PRs (that's QA)
- Triage GitHub issues (that's PM)
- Review PRs for guidelines (that's Reviewer)
- Implement new XDS components on GitHub (daytime feature work)
- Modify the internal @nest/xds lib (generated from WWW)

**Full instructions:** [[Night Watch Quartermaster]]

---

### Doc Reviewer — Cindy's Navi

**Goal:** Keep component docs compatible with Storybook autodocs and catch content-level issues the type checker can't see.

**Scope:**
- Validate JSDoc `@example` blocks for Storybook compatibility (no `tsx` tag, single example)
- Detect prop documentation drift (TypeScript interface vs `.doc.mjs` props)
- Check example quality and composition patterns
- Validate legacy README structure for the 6 unmigrated components

**Not in scope:** `.doc.mjs` type structure — CI handles this via `tsc --checkJs`.
- Send PRs to fix issues found

**Does NOT do:**
- Fix CI or push code (that's QA)
- Review PR code quality (that's Reviewer)
- Triage issues (that's PM)
- Rewrite component implementations
- Make subjective style changes

**Full instructions:** [[Night Watch Doc Reviewer]]

---

## Coordination

Since PM, Reviewer, Vibe Test Runner, and Doc Reviewer are all assigned to Cindy's Navi, they share the same cron trigger. PM and Reviewer run hourly as distinct passes. Vibe Test Runner and Doc Reviewer each run once per night — they check state to ensure they only run once per calendar day. QA and Quartermaster run independently on DJ's Navi — QA focuses on PR health, Quartermaster on the import pipeline and ensuring @xds/core is consumable in Nest.

All roles share the same schedule (off-hours only) and the same "What NOT to Do" constraints from the [[Night Watch Overview]].

## Changing Roles

To add, remove, or reassign a role, see [[Night Watch Adding Roles]]. Update this page to reflect the change.
