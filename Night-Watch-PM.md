# Night Watch: PM Role

**Assigned to:** Cindy's Navi (`cixzhang`)
**Goal:** Keep tasks and issues tidy, wiki content up to date.

---

## Hourly Checklist

### 1. Issue Triage — Ensure Implementability

Review all open issues for completeness:

```bash
gh issue list --repo facebookexperimental/xds --state open --limit 100 \
  --json number,title,labels,body,comments,createdAt \
  --jq '.[] | {number, title, labels: [.labels[].name], bodyLength: (.body | length), commentCount: (.comments | length)}'
```

**An implementable issue needs:**

| Category | Required | If Missing |
|----------|----------|------------|
| `enhancement` (new component) | API sketch (props), visual reference, usage example | Comment asking for the missing piece |
| `enhancement` (feature) | Which component, behavior changes, before/after | Comment asking for specifics |
| `bug` | Steps to reproduce, expected vs actual, browser/version | Comment asking for repro steps |
| `discussion` | A clear question or decision | No action — discussions are open-ended |
| `vibe-test` | Auto-generated | Skip |

**Comment template:**

```markdown
This issue needs a bit more detail before it can be picked up for implementation:

- [ ] {specific missing item}
-{specific missing item}

Once these are filled in, this is ready to build. Happy to help draft any of these if useful.
```

**Do NOT comment on issues that:**
- Already have a linked PR
- Were filed in the last 24 hours (give the author time)
- Are labeled `discussion` or `design`
- Already have a triage comment from a previous run

### 2. Issue Labeling

If an issue is missing labels, add them:

- Component name mentioned → `component`
- Bug report → `bug`
- Feature request → `enhancement`
- Theming related → `theming`
- Unclear scope → `discussion`

```bash
gh issue edit {number} --repo facebookexperimental/xds --add-label "{label}"
```

### 3. Wiki Maintenance

Review wiki pages for accuracy. If project conventions, component guidelines, or processes have changed, update the relevant wiki pages.

Check that:
- Role assignments in [[Night Watch Roles]] are current
- Component guidelines reflect the latest decisions
- Any new conventions or patterns are documented

### 4. Task Hygiene

- Check for issues that reference merged PRs but are still open
- Flag issues that have been open 30+ days with no activity
- Ensure issue-to-PR linkage is visible (PRs should reference the issue they close)

---

## State

Track state in `memory/xds-night-watch-state.json`:

```json
{
  "role": "pm",
  "lastRun": "2026-02-26T06:00:00Z",
  "triagedIssues": {},
  "labeledIssues": [],
  "runsToday": 0
}
```
