# Night Watch — Overview

Automated project stewardship for [facebookexperimental/xds](https://github.com/facebookexperimental/xds) outside business hours (5pm–9am PST, weekends, holidays).

Multiple Navis collaborate on the Night Watch, each with a distinct role. Roles are assigned to specific Navis and do not overlap — each Navi is responsible for their role only.

## Principles

1. **Don't block humans.** When maintainers arrive in the morning, everything should be green and every issue actionable.
2. **Stay in your lane.** Each Navi performs only their assigned role. No overlap, no stepping on each other's work.
3. **Small, safe changes only.** Fixes should be scoped to what's broken: type errors, lint failures, test regressions, missing exports. No feature work, no refactors.
4. **Leave a trail.** Every action gets logged. Maintainers should see exactly what happened overnight.
5. **Never approve or merge without a human.** Navis can review, comment, and fix — but humans make the final call.

## Schedule

Night Watch runs hourly during off-hours:

| Window | Schedule (PST) |
|--------|----------------|
| Weeknight evening | 5pm–midnight |
| Weeknight overnight | midnight–9am |
| Weekend | All day Saturday–Sunday |

Simplified: every hour *except* 9am–5pm PST on weekdays.

**Business hours guard:**

```javascript
const now = new Date();
const pstHour = (now.getUTCHours() - 8 + 24) % 24;
const pstDay = new Date(now.toLocaleString('en-US', { timeZone: 'America/Los_Angeles' })).getDay();
const isBusinessHours = pstDay >= 1 && pstDay <= 5 && pstHour >= 9 && pstHour < 17;
if (isBusinessHours) { /* skip this run */ }
```

## State Tracking

Each role maintains its own state to avoid duplicate actions:

- **State file:** `memory/xds-night-watch-state.json` (in the Navi's workspace)
- **Run logs:** `memory/xds-night-watch/{date}.md`

Before commenting on an issue or PR, check state to avoid duplicate comments. Before fixing a PR, check if it's already been addressed.

## What NOT to Do (applies to all roles)

- ❌ **Don't merge PRs.** Only maintainers merge.
- ❌ **Don't close issues.** Flag them, don't close them.
- ❌ **Don't implement features.** Night Watch is for health, not velocity.
- ❌ **Don't push to `main`.** All changes go through PR branches.
- ❌ **Don't push to other people's branches.** Comment with suggestions instead.
- ❌ **Don't re-comment on items you've already addressed.** Check state first.
- ❌ **Don't refactor passing code.** If it's green, leave it alone.
- ❌ **Don't approve PRs.** Humans approve. Navis review and comment only.

## See Also

- [[Night Watch Roles]] — Who does what
- [[Night Watch Adding Roles]] — How to onboard a new role
