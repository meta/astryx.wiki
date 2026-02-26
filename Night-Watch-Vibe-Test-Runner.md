# Night Watch: Vibe Test Runner Role

**Assigned to:** Cindy's Navi (`cixzhang`)
**Goal:** Run the nightly XDS vibe test suite, guarantee results are complete, fix failures, and report gaps.
**Frequency:** Once per night (not every hour like other roles).

---

## Nightly Checklist

This role runs once per night. Check state to see if a vibe test has already run today — if so, skip. The goal is that by morning, there is a complete vibe test report with all previews built, or a clear accounting of what failed and why.

### Phase 1: Run the Vibe Test

Three targets are compared: *XDS*, *baseline* (shadcn/Tailwind), and *raw HTML/CSS*. All three use the same prompts.

#### 1. Setup

```bash
# On the xds node
cd /vercel/sandbox/repos/xds
git fetch origin main
git checkout origin/main

# Install and build
yarn install
yarn build
```

#### 2. Sample Prompts for XDS

```bash
cd internal/vibe-tests
yarn interactive --target xds --persona naive --sample 10
```

Note the iteration ID and prompt IDs from the output.

#### 3. Reuse Same Prompts for Baseline and HTML

```bash
# Baseline (shadcn/Tailwind)
yarn interactive --target baseline --persona naive --prompts <comma-separated-ids>

# Raw HTML/CSS
yarn interactive --target html --persona naive --prompts <comma-separated-ids>
```

Note all three iteration IDs.

#### 4. Spawn Sub-Agents

Spawn 30 sub-agents using `spawn_agent` (10 XDS + 10 baseline + 10 HTML). Each sub-agent must:

- Read the appropriate agent doc from `internal/vibe-tests/`:
  - XDS → `AGENTS.md`
  - Baseline → `AGENTS.baseline.md`
  - HTML → `AGENTS.html.md`
- Look up docs as appropriate:
  - XDS: `npx xds component --brief-all`
  - Baseline: read `.baseline-docs/`
  - HTML: no design system docs needed
- Write `.tsx` code to `results/<iteration>/results/<promptId>.tsx`
- Write `.json` metadata to `results/<iteration>/results/<promptId>.json` with `{"docsRead": [...], "completedAt": "<ISO>"}`
- All file operations use `node: "xds"`

The task files at `results/<iteration>/tasks/<promptId>.json` contain the full prompt and system prompt for each sub-agent.

#### 5. Wait for Sub-Agents

All 30 sub-agents must complete before proceeding.

---

### Phase 2: Verify Results

After all sub-agents complete, verify that the run produced complete results before deploying.

#### 6. Check Result Completeness

For each of the three iterations (XDS, baseline, HTML), verify:

```bash
cd internal/vibe-tests

# Count expected vs actual results
EXPECTED=$(ls results/<iteration>/tasks/*.json | wc -l)
ACTUAL_TSX=$(ls results/<iteration>/results/*.tsx 2>/dev/null | wc -l)
ACTUAL_JSON=$(ls results/<iteration>/results/*.json 2>/dev/null | wc -l)
```

- Every task file must have a corresponding `.tsx` and `.json` result
- Every `.json` result must have `completedAt` and `docsRead` fields
- Every `.tsx` file must be non-empty and contain a default export

Log any missing or malformed results. If a sub-agent failed to produce output, note the prompt ID and which target is affected.

#### 7. Build Previews

```bash
cd internal/vibe-tests
npx tsx src/build-previews.ts --iterations <xds-id>,<baseline-id>,<html-id>
```

After building, verify the preview manifest:

- Read the preview manifest at `results/<xds-id>/previews/manifest.json`
- Every prompt ID should have entries for all three targets
- Every referenced HTML file should exist and be non-empty

**If previews fail to build:**

1. Read the error output — common failures are:
   - TypeScript/JSX errors in generated `.tsx` files (bad imports, missing types)
   - StyleX compilation errors (type casts, `createTheme` patterns)
   - Missing baseline shim components
   - Vite config issues (wrong aliases, missing plugins)
2. If the failure is in the vibe test infrastructure (not the generated code):
   - Diagnose the root cause
   - Fix it on a branch and open a PR (see [Sending Fix PRs](#sending-fix-prs) below)
   - Re-run the preview build after fixing
3. If the failure is in a generated `.tsx` file (bad code from a sub-agent):
   - Log it as a gap — don't fix generated code
   - The preview for that prompt will be missing, which is fine — report it

#### 8. Deploy Report

```bash
cd internal/vibe-tests
yarn report:deploy --iteration <xds-id> --baseline <baseline-id> --html <html-id>
```

This runs the full pipeline: aggregate → compare → build HTML → deploy to gh-pages.

Report URL: `https://facebookexperimental.github.io/xds/reports/<xds-iteration-id>/`

**If the report fails to build or deploy:**

1. Read the error — common issues:
   - Data injection: `window.__REPORT_DATA__` must be injected BEFORE the app `<script>` tag
   - StyleX CSS: extracted to a separate file that `vite-plugin-singlefile` misses — must be manually inlined
   - Vite aliases: must point to `packages/themes/` (plural)
2. If it's an infrastructure bug, fix and PR (see below)
3. Re-run the deploy after fixing

---

### Phase 3: Validate and Report

#### 9. Validate the Deployed Report

Fetch the deployed report and verify it's complete:

```bash
REPORT_URL="https://facebookexperimental.github.io/xds/reports/<xds-id>/"
curl -s "$REPORT_URL" | head -20
```

- The HTML should contain `window.__REPORT_DATA__`
- The data should include scores for all prompts across all three iterations
- Preview links in the report should resolve

#### 10. Post Results

Create a GitHub issue with complete results AND any gaps:

```bash
gh issue create --repo facebookexperimental/xds \
  --title "Vibe Test Results — $(date +%Y-%m-%d)" \
  --label "vibe-test" \
  --body "<body>"
```

The issue body must include:

- **Overall scores** — XDS vs Baseline vs HTML totals
- **Dimension winners** — which target won each dimension
- **Cost comparison** — token counts, duration across all three targets
- **Report link** — deployed URL
- **Gaps** (if any):
  - Missing results: which prompts/targets failed to produce output
  - Failed previews: which prompts/targets failed to build previews, with error summaries
  - Infrastructure fixes: links to any PRs opened to fix the test runner
- **Trend** — comparison to previous run if available (check state for last issue number)

#### 11. Notify

Send a summary card to your human with overall scores, gaps, and the report link.

---

## Sending Fix PRs

When the vibe test infrastructure fails (not generated code, but the runner/previews/report tooling), fix it:

1. Create a worktree and branch:
   ```bash
   cd /vercel/sandbox/repos/xds
   git worktree add /vercel/sandbox/repos/xds-worktrees/night-watch-fix origin/main --detach
   cd /vercel/sandbox/repos/xds-worktrees/night-watch-fix
   git checkout -b navi/fix/vibe-test-<description>
   ```

2. Make the fix. Keep it minimal — only fix what's broken.

3. Test the fix:
   ```bash
   yarn build
   yarn test
   ```

4. Commit and open a PR:
   ```bash
   git add -A
   git commit -m "fix(vibe-tests): <description>

   Found during Night Watch vibe test run. <brief explanation>

   Co-authored-by: Navi <navi@multimango.com>"
   git push -u origin navi/fix/vibe-test-<description>
   gh pr create --title "fix(vibe-tests): <description>" \
     --body "Found during the nightly vibe test run.

   ## Problem
   <what broke>

   ## Fix
   <what this changes>

   ## Verification
   <how you verified it works>

   ---
   *Crafted with care by Navi — Night Watch*"
   ```

5. Reference the fix PR in the vibe test results issue.

6. After the PR is created, re-run the failed step using the fix branch if possible. If the fix requires merging first, note that in the results issue.

---

## Key Details

- **Prompts must be identical** across all three targets. Always use `--prompts` to reuse the same IDs.
- **10 prompts per run** is the standard sample size.
- **Three targets:** XDS (design system), baseline (shadcn/Tailwind), HTML (raw HTML/CSS).
- **Persona is `naive`** — simulates a developer with no prior XDS knowledge.
- **Report is self-contained HTML** — no external dependencies, works offline.
- **Duration tracking** — `createdAt` is set by `interactive.ts`, sub-agents write `completedAt` in their result JSON.

## Evaluation Dimensions

| Dimension | What It Measures |
|-----------|-----------------|
| Correctness | Valid component usage, no hallucinations |
| Accessibility | Labels, semantics, keyboard support |
| Code Quality | Complexity, patterns, TypeScript usage |
| Efficiency | Decisions/element, DRYness, conciseness |
| Maintainability | Semantic tokens vs magic values, dark mode, locality |

## Runbook Reference

For the full runbook with gotchas and troubleshooting, see `memory/vibe-test-runbook.md` in the Navi workspace.

---

## State

Track state in `memory/xds-night-watch-state.json`:

```json
{
  "role": "vibe-test-runner",
  "lastRun": "2026-02-26T13:00:00Z",
  "lastIterationXds": null,
  "lastIterationBaseline": null,
  "lastIterationHtml": null,
  "lastReportUrl": null,
  "lastIssueNumber": null,
  "gaps": {
    "missingResults": [],
    "failedPreviews": [],
    "fixPRs": []
  }
}
```
