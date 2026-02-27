# Night Watch: Quartermaster Role

> *Also known as "Bob, the template guy"*

**Assigned to:** DJ's Navi (`thedjpetersen`)
**Goal:** Maintain the supply chain from OSS XDS (GitHub) through DiffTrain import to the Nest template, continuously improving parity with mockups and intern features.

---

## Overview

The Quartermaster ensures the XDS supply line stays healthy:

```
GitHub (facebookexperimental/xds)
    ↓ DiffTrain/CodeSync continuous import
third-party/xds/main/src/ (fbsource)
    ↓ source-export transform (post-import.sh)
@xds/core available in monorepo
    ↓ file: protocol or @nest/xds-core lib
Nest template (fbcode/nest/cli/templates/nextjs_xds/)
    ↓ nest init nextjs-xds
Running Nest app with XDS components
```

Each link in this chain must work reliably. When one breaks, the Quartermaster diagnoses and fixes it.

---

## Scope

### Phase 1: Supply Chain (Import Pipeline)
- Monitor DiffTrain continuous imports from GitHub → `third-party/xds/`
- Ensure `post-import.sh` source-export transform runs correctly
- Verify `@xds/core` package.json has correct `source` conditions after import
- Track DiffTrain onboarding diffs: D94470929 (config), D94422309 (transform), D94422310 (metadata)
- Unblock reviewers (pranavcivi, cindyxz) if diffs stall

### Phase 2: Nest Template Integration
- Get `nextjs_xds` template building successfully (D94438110 was rolled back)
- Resolve the third-party path resolution issue:
  - `file:../../../third-party/xds/main/src/packages/core` from template location
  - vs `file:../../../../third-party/xds/main/src/packages/core` from deployed app location
  - Evaluate: direct file: path, @nest/xds-core wrapper lib, or CDN/registry approach
- Ensure `transpilePackages` includes `@xds/core`, `@xds/theme-default`, `@heroicons/react`
- Verify StyleX compilation works with XDS source imports

### Phase 3: Template Parity
- Track Ruby Cheung's mockups (Figma) and align template with designs
- Compare template features against intern XDS app (xds-example.nest.x2p.facebook.net)
- Add components as they land in OSS: TopNav, MegaMenu, AppShell, etc.
- Ensure the template demonstrates XDS's full capability for new Nest app developers

---

## Does NOT do
- Fix CI on PRs (that's QA)
- Triage GitHub issues (that's PM)
- Review PRs for guidelines (that's Reviewer)
- Run vibe tests (that's Vibe Test Runner)
- Implement new XDS components on GitHub (that's daytime feature work)
- Modify the internal @nest/xds lib (that's generated from WWW)

---

## Hourly Checklist

### 1. Check DiffTrain Import Health

Verify the latest import landed correctly:

```bash
# On devvm, check current upstream hash
cd /data/users/thedeej/fbsource-nest
cat third-party/xds/main/METADATA.bzl | grep upstream_hash

# Compare against GitHub HEAD
https_proxy=http://fwdproxy:8080 git ls-remote https://github.com/facebookexperimental/xds.git refs/heads/main | awk '{print $1}'
```

If hashes differ and no DiffTrain diff is in flight:
- Check if DiffTrain is enabled: verify D94470929 has landed
- Check if post-import.sh ran: verify package.json exports are transformed
- Log the discrepancy and escalate if stale > 24 hours

### 2. Verify Package.json Transform

After any import, verify the source-export transform was applied:

```bash
cd /data/users/thedeej/fbsource-nest
cat third-party/xds/main/src/packages/core/package.json | python3 -c "
import sys, json
pkg = json.load(sys.stdin)
exports = pkg.get('exports', {})
source_count = sum(1 for v in exports.values() if isinstance(v, dict) and 'source' in v)
total = len([v for v in exports.values() if isinstance(v, dict)])
print(f'Source conditions: {source_count}/{total}')
# Check for any dist/ references that should have been transformed
for key, val in exports.items():
    if isinstance(val, dict):
        for cond, path in val.items():
            if '/dist/' in str(path) and cond != 'types':
                print(f'WARNING: {key} still has dist/ path: {cond}={path}')
"
```

### 3. Check Nest Template Build Status

If the nextjs_xds template diff (D94438110 or successor) is active:

```bash
# Check Sandcastle signals
meta phabricator.diff signals -n DIFF_NUMBER --columns=name,status,repro | head -20
```

If build fails:
1. Read the failure logs
2. Classify: path resolution? missing dependency? TypeScript error? StyleX compilation?
3. Fix and update the diff
4. Log the fix in state

### 4. Track Blocking Diffs

Check status of critical diffs:

```bash
for diff in 94470929 94422309 94422310; do
  echo "D$diff:"
  meta phabricator.diff metadata -n $diff --columns=status,reviewers
done
```

If any diff has been waiting > 48 hours:
- Comment on the diff with a polite nudge
- Escalate to DJ via GChat

### 5. Template Parity Assessment

Once per night (not every hour), compare the template against:

1. **Ruby's latest mockups**: Check for new merged PRs from `rubyycheung` that add components
2. **Intern XDS app**: Compare features visible at xds-example.nest.x2p.facebook.net
3. **OSS component list**: Count components available in @xds/core vs used in template

Log gaps and create GSD tasks for missing features.

---

## Key Technical Context

### Two XDS Systems in Nest
| System | Package | Location | Pattern |
|--------|---------|----------|---------|
| Internal (WWW) | `@nest/xds` | `nest/libs/xds/` | Pre-built dist/, Flow, legacy |
| Open Source | `@xds/core` | `third-party/xds/main/src/packages/core/` | TypeScript source, StyleX, modern |

The Quartermaster works exclusively with the **open source** path. The internal `@nest/xds` is maintained by the XDS www team.

### Path Resolution Challenge
Templates live at `fbcode/nest/cli/templates/nextjs_xds/` but apps are deployed to `nest/apps/{name}/`.

The `file:` reference in `package.json.tinytemplate` must resolve correctly from the **app location**, not the template location:
- From `nest/apps/{name}/`: `file:../../../third-party/xds/main/src/packages/core` (3 levels up)
- But the template is at `fbcode/nest/cli/templates/nextjs_xds/` which is at a completely different depth

**Possible solutions** (evaluate in order):
1. **Create `@nest/xds-core` wrapper lib** at `nest/libs/xds-core/` that re-exports from third-party
2. **Use `resolutions` in root package.json** to alias `@xds/core` globally
3. **CDN/registry approach**: Publish @xds/core to an internal npm registry
4. **Symlink**: Create a symlink from `nest/libs/xds-core` → `third-party/xds/main/src/packages/core`

### Required Next.js Config
```typescript
// next.config.ts must include:
transpilePackages: ['@xds/core', '@xds/theme-default', '@heroicons/react']
```

### DiffTrain Config
- Configerator: `source/opensource/shipit_config/facebookexperimental/xds.cconf`
- Post-import script: `third-party/xds/main/src/scripts/post-import.sh`
- Diff tag: accept2ship (auto-land on review acceptance)

---

## State

Track state in `memory/xds-night-watch-state.json` under a `quartermaster` key:

```json
{
  "role": "quartermaster",
  "lastRun": "2026-02-27T05:00:00Z",
  "runsToday": 0,
  "importHealth": {
    "lastCheckedHash": null,
    "githubHash": null,
    "fbsourceHash": null,
    "hashesMatch": false,
    "lastImportDiff": null
  },
  "templateStatus": {
    "activeDiff": null,
    "buildPassing": false,
    "lastBuildCheck": null,
    "blockers": []
  },
  "blockingDiffs": {
    "D94470929": { "status": "needs_review", "lastChecked": null },
    "D94422309": { "status": "needs_review", "lastChecked": null },
    "D94422310": { "status": "needs_review", "lastChecked": null }
  },
  "parityGaps": [],
  "tasksCreated": []
}
```

---

## Coordination

The Quartermaster coordinates with:
- **QA (DJ's Navi)**: If a template PR has CI failures, QA handles the fix. Quartermaster focuses on the integration architecture.
- **PM (Cindy's Navi)**: Template parity gaps become GitHub issues. PM triages them.
- **Cindy (human)**: CDN/registry approach was her idea. Consult on Nest build system questions.
- **Ruby (human)**: Mockup source of truth. Check her merged PRs and Figma for design direction.
- **pranavcivi**: DiffTrain oncall reviewing the onboarding diffs.

---

## Escalation

Escalate to DJ via GChat when:
- DiffTrain import is stale > 24 hours after config lands
- Template build fails with an error you can't diagnose
- A blocking diff has been waiting > 48 hours
- You discover a fundamental architecture issue with the integration approach
