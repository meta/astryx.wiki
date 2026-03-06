# Night Watch: Doc Reviewer Role

**Assigned to:** Cindy's Navi (`cixzhang`)
**Goal:** Keep component documentation accurate, complete, and compatible with Storybook autodocs and the XDS CLI.
**Frequency:** Once per night.

---

## Why This Role Exists

XDS docs serve three audiences simultaneously:

1. **Humans** browsing Storybook or reading `.doc.mjs` files for API reference
2. **LLMs** consuming CLI output (`xds component --brief`, `--compact`) for code generation
3. **Storybook autodocs** parsing JSDoc `@example` blocks for live previews

Each has different parsing rules. A doc that works for humans can silently break for the CLI or Storybook. This role catches drift before it accumulates.

---

## Background: The Doc Format

As of PR #454, component docs live in typed `.doc.mjs` files — not `README.md`. Each component directory has a `{Name}.doc.mjs` that exports a `docs` constant typed as `ComponentDoc` (defined in `packages/core/src/docs-types.ts`).

The CLI imports these directly with `import()` — no markdown parsing. Type checking runs via `tsc --checkJs` using `tsconfig.docs.json`.

**6 components still use `README.md`** (not yet migrated): FormLayout, MobileNav, MoreMenu, Pagination, Tokenizer, Typeahead. These will be converted in a follow-up. The CLI handles both formats during the transition.

---

## Nightly Checklist

This role runs once per night. Check state to see if it has already run today — if so, skip.

### Phase 1: Audit

Run all checks against `origin/main`. Collect findings into categories.

#### 1. Storybook Compatibility — Docblock `@example` Blocks

Scan every `XDS*.tsx` file (excluding `*Context*`, `*test*`, `*story*`) for JSDoc `@example` blocks.

**Rules:**

- **No ` ```tsx ` language tag.** Storybook's autodocs parser chokes on the `tsx` tag — use bare ` ``` ` instead.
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

#### 2. `.doc.mjs` Type Validity

Run the doc type checker to catch structural issues:

```bash
yarn workspace @xds/core typecheck:docs
```

This runs `tsc --checkJs` against all `.doc.mjs` files. Fix any type errors — they mean the doc structure is wrong and the CLI will misrender it.

Also check for:

- **Missing `.doc.mjs` files** — every component directory should have one (except the 6 legacy components still on `README.md`). Check `packages/core/src/*/` for directories that have `XDS*.tsx` but no `*.doc.mjs`.
- **Empty or thin docs** — `props: []`, `examples: []`, or a one-word `description` are signs the doc was scaffolded but not filled in.
- **Prop drift** — for each component, compare props in the `.doc.mjs` against props in the TypeScript interface. Flag undocumented user-facing props.

```bash
# Find component directories missing a .doc.mjs
for dir in packages/core/src/*/; do
  name=$(basename "$dir")
  if ls "$dir"XDS*.tsx &>/dev/null && ! ls "$dir"*.doc.mjs &>/dev/null; then
    echo "Missing .doc.mjs: $dir"
  fi
done

# Verify CLI can render each component
node packages/cli/bin/xds.mjs component Button --brief
node packages/cli/bin/xds.mjs component Button --props
node packages/cli/bin/xds.mjs component --all
```

#### 3. Legacy README Compatibility (Transitional)

For the 6 components still using `README.md` (FormLayout, MobileNav, MoreMenu, Pagination, Tokenizer, Typeahead), validate the old format still parses correctly:

- **Title format:** Must be `# ComponentName` — not `# /packages/core/src/ComponentName`
- **Props section header:** Must be `## Props` or `### Props` (not `## Key Props`)
- **Import section:** Should have `## Import` with a code block
- **Usage examples:** Should have `## Usage` with ` ```tsx ` code blocks

These will be migrated to `.doc.mjs` in a follow-up — flag any that are broken but don't prioritize style improvements.

#### 4. Example Quality

For each `.doc.mjs` `examples` array, check:
- At least one example exists per component
- Examples show realistic composition (not just `<XDSFoo />` with no props)
- Example `code` strings are valid JSX snippets
- Multi-component docs have examples at both the top level (composition) and per component

---

### Phase 2: Fix

Group findings and create PRs. Each PR should be focused on one category of fix.

#### PR Categories

| Category | Branch Name | Scope |
|----------|------------|-------|
| Storybook compat | `navi/docs/storybook-compat` | Fix ` ```tsx ` → ` ``` `, consolidate multiple examples, add missing `@example` |
| Doc type errors | `navi/docs/typecheck-fix` | Fix `.doc.mjs` structural issues caught by `tsc --checkJs` |
| Prop drift | `navi/docs/prop-docs-{component}` | Add undocumented props to `.doc.mjs` props arrays |
| Example quality | `navi/docs/examples-{component}` | Improve or add usage examples in `.doc.mjs` |
| Legacy README | `navi/docs/readme-{component}` | Fix legacy README structure for the 6 unmigrated components |
| New .doc.mjs | `navi/docs/migrate-{component}` | Migrate a legacy README to `.doc.mjs` format |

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
   - Update the `.doc.mjs` (or JSDoc `@example` for Storybook fixes)
   - Keep changes minimal — fix what's wrong, don't rewrite what's fine

3. Validate fixes:
   ```bash
   # Verify type checking passes
   yarn workspace @xds/core typecheck:docs

   # Verify CLI renders correctly
   node packages/cli/bin/xds.mjs component {Name} --brief
   node packages/cli/bin/xds.mjs component {Name} --props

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
   - [ ] \`yarn workspace @xds/core typecheck:docs\` passes
   - [ ] CLI \`--brief\` output verified
   - [ ] CLI \`--props\` output verified
   - [ ] No Storybook \`\`\`tsx\` in docblocks
   - [ ] Single concise \`@example\` per component

   ---
   *Crafted with care by Navi — Night Watch Doc Reviewer*"
   ```

5. If there are no findings in a category, skip that PR. Don't create empty PRs.

#### Fix Guidelines

- **`.doc.mjs` props:** Match the exact prop name and type from the TypeScript definition. Use `required: true` for required props. Omit `default` for required props or props with no default.
- **Examples:** Write concise, realistic code snippets. For the primary example, show the most common usage. Don't try to demonstrate every prop.
- **Don't rewrite good docs.** If a `.doc.mjs` is well-structured and just missing one prop, add the prop. Don't reorganize the whole file.
- **Don't add props that are intentionally undocumented.** Some internal props (like `xstyle`) are exported but not meant for public use. If unsure, skip it and note it in the PR description.

---

### Phase 3: Report

#### 5. Log Results

Write a summary to `memory/xds-night-watch/{date}.md` (append to existing if other roles have already logged):

```markdown
## Doc Reviewer — {timestamp}

### Findings
- Storybook compat: {n} files with ```tsx, {n} with multiple examples, {n} missing @example
- Doc type errors: {n} .doc.mjs files failing tsc --checkJs
- Prop drift: {n} components with undocumented props ({total} props total)
- Missing .doc.mjs: {n} component directories (excluding the 6 legacy README components)
- Example quality: {n} components with thin or missing examples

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
    "docTypeErrors": 0,
    "propDrift": 0,
    "missingDocMjs": 0,
    "exampleQuality": 0
  },
  "runsToday": 0
}
```
