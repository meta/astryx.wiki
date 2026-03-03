# Night Watch: Doc Reviewer Role

**Assigned to:** Cindy's Navi (`cixzhang`)
**Goal:** Keep component documentation accurate, complete, and compatible with both Storybook autodocs and the XDS CLI.
**Frequency:** Once per night.

---

## Why This Role Exists

XDS docs serve three audiences simultaneously:

1. **Humans** reading READMEs and Storybook for API reference
2. **LLMs** consuming CLI output (`xds component --brief`, `--compact`) for code generation
3. **Storybook autodocs** parsing JSDoc `@example` blocks for live previews

Each has different parsing rules. A doc that works for humans can silently break for the CLI or Storybook. This role catches drift before it accumulates.

---

## Nightly Checklist

This role runs once per night. Check state to see if it has already run today — if so, skip.

### Phase 1: Audit

Run all checks against `origin/main`. Collect findings into categories.

#### 1. Storybook Compatibility — Docblock `@example` Blocks

Scan every `XDS*.tsx` file (excluding `*Context*`, `*test*`, `*story*`) for JSDoc `@example` blocks.

**Rules:**

- **No `\`\`\`tsx` language tag.** Storybook's autodocs parser chokes on the `tsx` tag — use bare `\`\`\`` instead.
- **Single concise example.** Each `@example` should have exactly one code block showing the most common usage. Multiple code blocks confuse Storybook and bloat LLM context.
- **Every exported component needs an `@example`.** If a component's JSDoc has no `@example`, Storybook autodocs shows nothing.

```bash
# Find ```tsx in docblocks
grep -rn '```tsx' packages/core/src/*/XDS*.tsx

# Find files with multiple code blocks in @example
# (parse JSDoc blocks, count ``` pairs within @example sections)

# Find components missing @example
# (check each XDS*.tsx for @example in its main JSDoc)
```

#### 2. CLI Parser Compatibility — README Structure

The CLI (`xds component --brief`, `--compact`, `--props`) parses READMEs with specific regex patterns. Validate every `README.md` under `packages/core/src/`.

**Rules:**

- **Title format:** Must be `# ComponentName` — not `# /packages/core/src/ComponentName` (old path format). The CLI's `cleanReadme` rewrites `# /` titles, but `extractBrief` uses the first paragraph as the description, which breaks if the title is a path.
- **Props section header:** Must be `## Props` or `### Props` — not `## Key Props`. The `extractBrief` function uses `/^#{2,3}\s+Props/` which won't match `Key Props`. (Note: `extractProps` uses `/^#{2,3}\s+.*Props/` which does match — this inconsistency means `--brief` misses props that `--props` finds.)
- **Props table format:** Must use `| \`propName\` | \`type\` | \`default\` | description |` format. The CLI extracts props by splitting on `|` and stripping backticks.
- **Multi-component READMEs:** When a README covers multiple components (e.g., Stack → XDSHStack, XDSVStack, XDSStackItem), each component needs a `### XDSComponentName` subsection with its own props table. The CLI uses `componentSectionRe` to find the right section.
- **Import section:** Should have `## Import` with a code block showing the import path. The CLI auto-injects this for `--compact` mode via `ensureImportStatement`, but having it in the README is better for humans and for `--brief` mode.
- **Usage section:** Should have `## Usage` with code examples. The CLI's `extractBrief` looks for the first `<XDS*` JSX line inside a `\`\`\`tsx` or `\`\`\`jsx` code block.

#### 3. Prop Documentation Drift

Compare props defined in TypeScript interfaces/types against props documented in README tables.

For each `XDS*.tsx` file:
1. Extract prop names from the `type XDSFooProps` or `export type XDSFooProps` definition
2. Extract documented prop names from the corresponding README's props table
3. Flag any props that exist in code but not in docs (undocumented)
4. Skip internal props: `xstyle`, `data-testid`, `className`, `style`, `ref`

**Priority:** Focus on user-facing props that affect behavior. Props inherited from HTML attributes (e.g., `onClick`, `onFocus`) don't need explicit documentation unless they have XDS-specific behavior.

#### 4. Example Quality

For each README's `## Usage` section, check:
- At least one code example exists
- Examples use `\`\`\`tsx` (READMEs should use tsx — it's only the JSDoc `@example` blocks that can't)
- Examples show realistic composition (not just `<XDSFoo />` with no props)
- Import statements are present in at least the first example

---

### Phase 2: Fix

Group findings and create PRs. Each PR should be focused on one category of fix to keep reviews manageable.

#### PR Categories

| Category | Branch Name | Scope |
|----------|------------|-------|
| Storybook compat | `navi/docs/storybook-compat` | Fix `\`\`\`tsx` → `\`\`\``, consolidate multiple examples, add missing `@example` |
| README structure | `navi/docs/readme-structure` | Fix titles, rename `Key Props` → `Props`, add missing `## Import` |
| Prop drift | `navi/docs/prop-docs-{component}` | Add undocumented props to README tables |
| Example quality | `navi/docs/examples-{component}` | Improve or add usage examples |

#### Creating Fix PRs

1. Create a worktree:
   ```bash
   cd /vercel/sandbox/repos/xds
   git worktree add /vercel/sandbox/repos/xds-worktrees/night-watch-docs origin/main --detach
   cd /vercel/sandbox/repos/xds-worktrees/night-watch-docs
   git checkout -b navi/docs/{category}
   ```

2. Make fixes. For each fix:
   - Read the source file to understand the actual props/behavior
   - Update the docblock or README accordingly
   - Keep changes minimal — fix what's wrong, don't rewrite what's fine

3. Validate fixes:
   ```bash
   # Verify CLI can parse the updated README
   node packages/cli/src/index.mjs component {Name} --brief
   node packages/cli/src/index.mjs component {Name} --props

   # Build to ensure no breakage
   yarn build
   ```

4. Commit and PR:
   ```bash
   git add -A
   git commit -m "docs({scope}): {description}

   Found during Night Watch doc review.

   Co-authored-by: Navi <navi@multimango.com>"
   git push -u origin navi/docs/{category}
   gh pr create --title "docs({scope}): {description}" \
     --body "## What

   {summary of findings and fixes}

   ## Checklist
   - [ ] CLI \`--brief\` output verified
   - [ ] CLI \`--props\` output verified
   - [ ] No Storybook \`\`\`tsx\` in docblocks
   - [ ] Single concise \`@example\` per component

   ---
   *Crafted with care by Navi — Night Watch Doc Reviewer*"
   ```

5. If there are no findings in a category, skip that PR. Don't create empty PRs.

#### Fix Guidelines

- **Docblock examples:** Write one concise example showing the most common usage pattern. If the component has variants, show the default variant. Don't try to demonstrate every prop.
- **README prop tables:** Match the exact prop name and type from the TypeScript definition. Use `—` for props with no default. Mark required props clearly.
- **Don't rewrite good docs.** If a README is well-structured and just missing one prop, add the prop. Don't reorganize the whole file.
- **Don't add props that are intentionally undocumented.** Some internal props (like `xstyle`) are exported but not meant for public use. If unsure, skip it and note it in the PR description.

---

### Phase 3: Report

#### 5. Log Results

Write a summary to `memory/xds-night-watch/{date}.md` (append to existing if other roles have already logged):

```markdown
## Doc Reviewer — {timestamp}

### Findings
- Storybook compat: {n} files with ```tsx, {n} with multiple examples, {n} missing @example
- README structure: {n} old titles, {n} Key Props headers, {n} missing Import sections
- Prop drift: {n} components with undocumented props ({total} props total)
- Example quality: {n} READMEs with no usage examples

### PRs Created
- #{number}: {title}
- #{number}: {title}

### Skipped (already clean)
- {n} components passed all checks
```

#### 6. Notify

Send a summary card to your human with:
- Count of findings per category
- Links to PRs created
- Any components that need human judgment (e.g., "should this prop be documented or is it internal?")

---

## Does NOT Do

- ❌ Fix CI or push code fixes (that's QA)
- ❌ Review PR code quality (that's Reviewer)
- ❌ Triage issues (that's PM)
- ❌ Rewrite component implementations
- ❌ Add new components or features
- ❌ Make subjective documentation style changes
- ❌ Approve or merge PRs

---

## State

Track state in `memory/xds-night-watch-state.json`:

```json
{
  "role": "doc-reviewer",
  "lastRun": null,
  "lastRunDate": null,
  "prsCreated": [],
  "findings": {
    "storybookCompat": 0,
    "readmeStructure": 0,
    "propDrift": 0,
    "exampleQuality": 0
  },
  "runsToday": 0
}
```
