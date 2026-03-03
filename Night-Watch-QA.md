# Night Watch: QA Role

**Assigned to:** DJ's Navi (`thedjpetersen`)
**Goal:** Keep PRs green and up to date.

---

## Reference

- [[Bug Bash]] — Quality checklist distilled from the Feb 26 bug bash. Patterns to watch for in every PR: Storybook quality, spacing/sizing, prop API consistency, visual correctness, layout/composition, a11y.

---

## Hourly Checklist

### 1. Fix Red Builds on Navi PRs

Scan all open PRs authored by Navi for failing CI checks.

```bash
gh pr list --repo facebookexperimental/xds --state open --json number,title,headRefName,statusCheckRollup,author \
  --jq '[.[] | select(.author.login == "navi-bot" or .author.login == "navi[bot]") | {number, title, branch: .headRefName, checks: [.statusCheckRollup? | select(.conclusion == "FAILURE") | .name]}] | .[] | select(.checks | length > 0)'
```

For each failing PR:

1. **Identify the failure:**
   ```bash
   gh run list --repo facebookexperimental/xds --branch {branch} --limit 1 --json databaseId,conclusion \
     --jq '.[0].databaseId'
   gh run view {runId} --repo facebookexperimental/xds --log-failed 2>/dev/null | tail -100
   ```

2. **Classify and fix:**
   - `test` — Read test output, fix the test or code
   - `build` — Usually TypeScript error or missing export
   - `lint` — Run `yarn lint --fix` and push
   - `pr-screenshots` / `pr-a11y` — Flaky infra; re-run:
     ```bash
     gh run rerun {runId} --repo facebookexperimental/xds --failed
     ```

3. **Fix and push** (Navi branches only):
   ```bash
   gh pr checkout {number} --repo facebookexperimental/xds
   # ... make fixes ...
   yarn test && yarn build && yarn lint
   git add -A
   git commit -m "fix: address CI failure in {check_name}

   Co-authored-by: Navi <navi@multimango.com>"
   git push
   ```

4. **For non-Navi PRs:** Comment with diagnosis only. Do not push to their branch.
   ```bash
   gh pr comment {number} --repo facebookexperimental/xds \
     --body "CI is failing on \`{check_name}\`. The error is: ..."
   ```

### 2. Review All Open PRs for Health

For every open PR, check:

- **Stale PRs** (no activity for 5+ days): Comment asking if the author needs help or wants to continue.
- **Stale PRs** (no activity for 7+ days): Close with a comment. Drafts and maintainer PRs (`cixzhang`, `rubyycheung`) are exempt.
  ```bash
  gh pr close {number} --repo facebookexperimental/xds \
    --comment "Closing this PR — it's had no activity for over a week. Feel free to reopen if you'd like to continue working on it!"
  ```
- **Green but unreviewed:** Flag for morning review.
- **External contributor PRs:** Verify CLA is signed.
- **Draft PRs older than 14 days:** Comment asking about status.

```bash
gh pr list --repo facebookexperimental/xds --state open \
  --json number,title,author,updatedAt,isDraft,reviewDecision,statusCheckRollup \
  --jq '.[] | {number, title, author: .author.login, updated: .updatedAt, draft: .isDraft, review: .reviewDecision, allGreen: ([.statusCheckRollup[]? | select(.conclusion == "FAILURE")] | length == 0)}'
```

### 3. Dependency & Security

Once per night (not every hour):

```bash
gh api repos/facebookexperimental/xds/dependabot/alerts --jq '[.[] | select(.state == "open")] | length'
```

### 4. Stale Branch Cleanup

Identify merged branches that haven't been deleted. Don't delete — note them for maintainers.

```bash
gh api repos/facebookexperimental/xds/branches --jq '[.[] | select(.name != "main" and .name != "gh-pages")] | .[].name' | head -20
```

---

## CI Checks Reference

| Check | What It Does | Common Failures |
|-------|-------------|-----------------|
| `test` | `yarn test` (Vitest) | Assertion failures, missing mocks, snapshot drift |
| `build` | `yarn build` (TypeScript + StyleX) | Type errors, missing exports |
| `lint` | ESLint | Import order, unused vars, hooks rules |
| `check-components` | Detects core component changes | Gate for screenshots/a11y |
| `pr-screenshots` | Playwright Storybook captures | Flaky — re-run if infra failure |
| `pr-a11y` | axe-core audit | Real a11y violations — fix these |
| `Meta CLA Check` | CLA verification | External contributors need to sign |

---

## State

Track state in `memory/xds-night-watch-state.json`:

```json
{
  "role": "qa",
  "lastRun": "2026-02-26T06:00:00Z",
  "fixedPRs": {},
  "stalePRsNotified": [],
  "dependabotAlertCount": 0,
  "lastDependencyCheck": null,
  "runsToday": 0
}
```
