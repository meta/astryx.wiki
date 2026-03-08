# Night Watch: Doc Reviewer Role

**Assigned to:** Cindy's Navi (`cixzhang`)
**Goal:** Keep component documentation compatible with Storybook autodocs and catch content-level issues the type checker can't see.
**Frequency:** Once per night.

---

## Why This Role Exists

XDS docs serve three audiences simultaneously:

1. **Humans** browsing Storybook or reading `.doc.mjs` files for API reference
2. **LLMs** consuming CLI output (`xds component --brief`, `--compact`) for code generation
3. **Storybook autodocs** parsing JSDoc `@example` blocks for live previews

The `.doc.mjs` files are type-checked by `tsc --checkJs` in CI — structural issues (wrong fields, missing required properties, bad types) are caught automatically. This role focuses on what the type checker *can't* catch: Storybook docblock formatting, prop documentation drift against source code, and example quality.

---

## Background: The Doc Format

As of PR #454, component docs live in typed `.doc.mjs` files — not `README.md`. Each component directory has a `{Name}.doc.mjs` that exports a `docs` constant typed as `ComponentDoc` (defined in `packages/core/src/docs-types.ts`).

The CLI imports these directly with `import()` — no markdown parsing. Type checking runs via `tsc --checkJs` in CI (`yarn workspace @xds/core typecheck:docs`), so structural validity is already enforced before merge.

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
- **No blank lines inside code blocks.** Storybook's markdown renderer can interpret a blank line as ending the code fence, causing the rest of the example to render as raw text/HTML. If you need to separate examples, use separate `@example` blocks or JS comments without blank line gaps.
- **No JS comments (`//`) inside code blocks.** Comments inside `@example` code blocks can confuse Storybook's markdown parser. If context is needed, put it in the JSDoc description above the `@example` tag, or use the example's surrounding description.
- **No bare `>` on its own line inside code blocks.** If the code fence breaks (due to blank lines or parser issues), a bare `>` becomes a markdown blockquote. Restructure multi-line JSX to avoid a lone `>` — e.g., put `>` on the same line as the last prop or use a self-closing pattern.
- **Single concise example.** Each `@example` should have exactly one code block showing the most common usage. Multiple code blocks confuse Storybook and bloat LLM context.
- **Every exported component needs an `@example`.** If a component's JSDoc has no `@example`, Storybook autodocs shows nothing.

**Good example format:**
```
/**
 * Avatar component for displaying user profile pictures.
 *
 * @example
 * ```
 * <XDSAvatar src="/user.jpg" name="John Doe" />
 * <XDSAvatar name="Jane Smith" size="large" />
 * ```
 */
```

**Bad example format (will break Storybook):**
```
/**
 * @example
 * ```
 * // Basic usage           ← JS comment breaks parser
 * <XDSComponent foo="bar">
 *                          ← blank line ends code fence
 *   <Child />
 * </XDSComponent>
 *                          ← blank line
 * // Advanced usage        ← now renders as raw text
 * <XDSComponent baz="qux"
 * >                        ← bare > becomes blockquote
 *   <Child />
 * </XDSComponent>
 * ```
 */
```

**Audit commands:**
```bash
# Find ```tsx in docblocks
grep -rn '```tsx' packages/core/src/*/XDS*.tsx

# Find components missing @example
# (check each XDS*.tsx for @example in its main JSDoc)
```

Use the audit script to find blank lines, comments, and bare `>` inside code blocks:
```bash
# Scan all components for @example issues
python3 -c "
import re, glob, os
for f in sorted(glob.glob('packages/core/src/*/XDS*.tsx')):
    if 'test' in f or 'story' in f or 'Context' in f: continue
    comp = os.path.basename(f).replace('.tsx', '')
    with open(f) as fh: content = fh.read()
    for m in re.finditer(r'/\*\*(.*?)\*/', content, re.DOTALL):
        block = m.group(1)
        if '@example' not in block: continue
        ex = block[block.index('@example'):]
        in_code = False
        issues = []
        for i, line in enumerate(ex.split('\n')):
            s = line.lstrip(' *')
            if s.startswith('\`\`\`'): in_code = not in_code; continue
            if in_code:
                if s.strip() == '': issues.append(f'  blank line at {i}')
                if '//' in s: issues.append(f'  JS comment at {i}: {s.strip()}')
                if s.strip() == '>': issues.append(f'  bare > at {i}')
        if issues:
            print(f'{comp}:')
            for issue in issues: print(issue)
"
```

#### 2. Prop Documentation Drift

The type checker validates `.doc.mjs` *structure* but can't verify that the documented props match what the component actually accepts. For each component, compare:

1. Props in the TypeScript interface (`XDS*Props`)
2. Props in the `.doc.mjs` `props` array

Flag any user-facing props that exist in code but not in docs. Skip props inherited from HTML attributes (e.g., `onClick`, `onFocus`) unless they have XDS-specific behavior.

**Priority:** Focus on props that affect behavior. Props inherited from HTML attributes (e.g., `onClick`, `onFocus`) don't need explicit documentation unless they have XDS-specific behavior.

#### 3. Example Quality

For each `.doc.mjs` `examples` array, check:
- At least one example exists per component
- Examples show realistic composition (not just `<XDSFoo />` with no props)
- Example `code` strings are valid JSX snippets
- Multi-component docs have examples at both the top level (composition) and per component

#### 4. Common Props Consistency

Several props appear across many components and must have consistent, accurate JSDoc comments in the TypeScript source (`.tsx` files) **and** entries in the `.doc.mjs` props arrays. These are NOT internal props — they're part of the public API and LLMs rely on them heavily.

For each component that accepts these props, verify:

**`xstyle`** — Must have this exact JSDoc pattern:
```typescript
/**
 * StyleX styles for layout customization (margins, positioning, sizing).
 * Must be a `stylex.create()` value — not an inline style object.
 *
 * @example
 * ```
 * const styles = stylex.create({ wrapper: { marginTop: 8 } });
 * <XDSComponent xstyle={styles.wrapper} />
 * ```
 */
xstyle?: StyleXStyles;
```

And this `.doc.mjs` entry:
```javascript
{
  name: 'xstyle',
  type: 'StyleXStyles',
  description: 'StyleX styles for layout customization (margins, positioning, sizing). Must be a stylex.create() value — not an inline style object like style={{}}.',
}
```

> **Why this matters:** LLMs frequently pass inline style objects to `xstyle` (e.g., `xstyle={{ marginTop: 8 }}`). This compiles but breaks StyleX's static extraction. The JSDoc and doc entry must make clear that only `stylex.create()` values are valid.

**`id`** — If the component accepts an `id` prop (via HTML attributes or explicit declaration):
```javascript
{
  name: 'id',
  type: 'string',
  description: 'HTML id attribute. Useful for anchor links, label associations, and test selectors.',
}
```

**`data-testid`** — If the component accepts `data-testid`:
```javascript
{
  name: 'data-testid',
  type: 'string',
  description: 'Test selector for automated testing frameworks.',
}
```

**`className`** — If the component accepts `className`:
```javascript
{
  name: 'className',
  type: 'string',
  description: 'CSS class name for the root element. Prefer xstyle for styling — className is provided for integration with non-StyleX systems.',
}
```

**`style`** — If the component accepts `style`:
```javascript
{
  name: 'style',
  type: 'CSSProperties',
  description: 'Inline styles for the root element. Prefer xstyle for styling — inline styles bypass StyleX optimization.',
}
```

**Audit steps:**

1. For each component with `xstyle` in its props interface, check the JSDoc comment. If it's a generic description like "StyleX styles to apply to the container" — flag it for the `stylex.create()` guidance.
2. For `.doc.mjs` files, check if common props are present when the component accepts them. Add missing entries.
3. Don't add common prop entries for components that don't accept them (e.g., don't add `xstyle` to a component that doesn't have it in its interface).

#### 5. Legacy README Compatibility (Transitional)

For the 6 components still using `README.md` (FormLayout, MobileNav, MoreMenu, Pagination, Tokenizer, Typeahead), validate the old format still parses correctly:

- **Title format:** Must be `# ComponentName` — not `# /packages/core/src/ComponentName`
- **Props section header:** Must be `## Props` or `### Props` (not `## Key Props`)
- **Import section:** Should have `## Import` with a code block
- **Usage examples:** Should have `## Usage` with ` ```tsx ` code blocks

These will be migrated to `.doc.mjs` in a follow-up — flag any that are broken but don't prioritize style improvements.

---

### Phase 2: Fix

Group findings and create PRs. Each PR should be focused on one category of fix.

#### PR Categories

| Category | Branch Name | Scope |
|----------|------------|-------|
| Storybook compat | `navi/docs/storybook-compat` | Fix ` ```tsx ` → ` ``` `, remove blank lines/comments/bare `>` from code blocks, consolidate multiple examples, add missing `@example` |
| Common props | `navi/docs/common-props` | Add/standardize `xstyle`, `id`, `className`, `data-testid`, `style` prop docs |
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
   - [ ] No blank lines, JS comments, or bare \`>\` inside \`@example\` code blocks
   - [ ] Single concise \`@example\` per component
   - [ ] Common props (\`xstyle\`, \`id\`, \`className\`, etc.) documented consistently

   ---
   *Crafted with care by Navi — Night Watch Doc Reviewer*"
   ```

5. If there are no findings in a category, skip that PR. Don't create empty PRs.

#### Fix Guidelines

- **`.doc.mjs` props:** Match the exact prop name and type from the TypeScript definition. Use `required: true` for required props. Omit `default` for required props or props with no default.
- **Examples:** Write concise, realistic code snippets. For the primary example, show the most common usage. Don't try to demonstrate every prop.
- **Don't rewrite good docs.** If a `.doc.mjs` is well-structured and just missing one prop, add the prop. Don't reorganize the whole file.
- **Don't add props that are intentionally undocumented.** If a prop exists in the TypeScript interface but seems purely internal, skip it and note it in the PR description. However, common props like `xstyle`, `id`, `className`, and `data-*` attributes should always be documented — see "Common Props Consistency" below.

---

### Phase 3: Report

#### 5. Log Results

Write a summary to `memory/xds-night-watch/{date}.md` (append to existing if other roles have already logged):

```markdown
## Doc Reviewer — {timestamp}

### Findings
- Storybook compat: {n} files with ```tsx, {n} with blank lines/comments in code blocks, {n} with multiple examples, {n} missing @example
- Common props: {n} components missing xstyle/id/className docs
- Prop drift: {n} components with undocumented props ({total} props total)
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
- ❌ Validate `.doc.mjs` type structure (CI handles this via `tsc --checkJs`)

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
    "propDrift": 0,
    "exampleQuality": 0
  },
  "runsToday": 0
}
```
