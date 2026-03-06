# Release Process

> **Status: Active.** All packages ship at the same version to the internal registry. v0.0.1 shipped March 2026. Releases use changesets for versioning and include codemods for breaking API changes.

## Overview

XDS releases all packages at the same version number for clear compatibility. The release process:

1. **Accumulate changes** — PRs land on `main` with changesets
2. **Identify codemods** — Breaking changes get AST-based codemods
3. **Version bump** — `yarn version-packages` applies changesets
4. **Build & publish** — `yarn release` builds and publishes to the internal registry

---

## Packages

All non-private packages are published together at the same version:

| Package | Contents |
|---------|----------|
| `@xds/core` | Components, hooks, utilities, tokens, CSS |
| `@xds/cli` | CLI commands: init, swizzle, upgrade, agent-docs, component, docs, template |
| `@xds/theme-default` | Default theme (Heroicons) |
| `@xds/theme-neutral` | Neutral theme (Lucide icons) |

**Rule: All packages bump to the same version.** This eliminates compatibility guesswork — if you're on `@xds/core@0.0.3`, you use `@xds/theme-default@0.0.3`.

---

## Step 1: Changesets

Every PR that changes published package behavior should include a changeset.

### Creating a changeset

```bash
yarn changeset
```

This prompts you to:
1. Select which packages are affected
2. Choose bump type (patch/minor/major)
3. Write a summary of the change

The changeset file is committed with the PR:

```md
---
'@xds/core': minor
'@xds/cli': minor
---

Added XDSCommandPalette component and `xds upgrade` CLI command.
```

### When to create a changeset

| Change type | Bump | Changeset needed? |
|-------------|------|-------------------|
| New component | minor | Yes |
| New feature/prop | minor | Yes |
| Bug fix | patch | Yes |
| Prop rename | minor | Yes — also needs a codemod |
| Component removal | minor (pre-1.0) | Yes — also needs a codemod |
| Docs only | — | No |
| Tests only | — | No |
| Internal tooling (storybook, vibe-tests) | — | No (these are in `ignore` list) |

### Changeset conventions

- Write the summary as a user-facing changelog entry
- If there's a breaking change, mention the codemod:

```md
---
'@xds/core': minor
---

Renamed `items` prop to `options` on XDSSelector for clarity.

**Codemod:** `npx xds upgrade --codemod rename-selector-items-to-options`
```

---

## Step 2: Identify Codemods

Before releasing, audit all changesets for breaking API changes that need codemods.

### What needs a codemod

| Change | Codemod needed? | Example |
|--------|----------------|---------|
| Prop renamed | ✅ Yes | `items` → `options` on XDSSelector |
| Prop removed | ✅ Yes | Remove deprecated prop, add TODO comment |
| Component renamed | ✅ Yes | `XDSHStack` → `XDSStack direction="horizontal"` |
| Component removed | ✅ Yes | Replace with new component + direction/variant prop |
| Callback signature changed | ✅ Yes | `onHide: () => void` → `onOpenChange: (isOpen: boolean) => void` |
| Two props merged into one | ✅ Yes | `onShow`/`onHide` → `onOpenChange` |
| New required prop added | ⚠️ Maybe | If there's a sensible default, no codemod needed |
| New optional prop | ❌ No | Additive, non-breaking |
| New component | ❌ No | Additive |
| Bug fix | ❌ No | Unless it changes expected behavior |
| Import path changed | ✅ Yes | `@xds/core/Layout` → `@xds/core/Stack` |

### How to audit

```bash
# List all commits since last release tag
git log v0.0.1..HEAD --oneline -- packages/core/src/ | grep -iE 'rename|remove|refactor|unify|deprecat|breaking'
```

Or check the accumulated changesets:

```bash
ls .changeset/*.md
```

### Writing a codemod

Codemods live in `packages/cli/src/codemods/transforms/v{VERSION}/`. Each transform is a jscodeshift module:

```js
// packages/cli/src/codemods/transforms/v0.0.2/rename-foo-to-bar.mjs

export const meta = {
  title: 'Rename foo → bar',
  description: 'Renames the `foo` prop to `bar` on XDSWidget.',
  pr: '#123',
};

export default function transformer(file, api) {
  const j = api.jscodeshift;
  const root = j(file.source);
  let hasChanges = false;

  root
    .find(j.JSXOpeningElement, {name: {name: 'XDSWidget'}})
    .forEach((path) => {
      path.node.attributes.forEach((attr) => {
        if (attr.type === 'JSXAttribute' && attr.name.name === 'foo') {
          attr.name.name = 'bar';
          hasChanges = true;
        }
      });
    });

  return hasChanges ? root.toSource() : undefined;
}
```

### Codemod patterns

**Prop rename (simple):**
```js
// Find <XDSComponent oldProp={...}> → <XDSComponent newProp={...}>
root.find(j.JSXOpeningElement, {name: {name: 'XDSComponent'}})
  .forEach((path) => {
    path.node.attributes.forEach((attr) => {
      if (attr.type === 'JSXAttribute' && attr.name.name === 'oldProp') {
        attr.name.name = 'newProp';
        hasChanges = true;
      }
    });
  });
```

**Component rename with prop addition:**
```js
// <XDSHStack> → <XDSStack direction="horizontal">
root.find(j.JSXOpeningElement, {name: {name: 'XDSHStack'}})
  .forEach((path) => {
    path.node.name.name = 'XDSStack';
    path.node.attributes.unshift(
      j.jsxAttribute(j.jsxIdentifier('direction'), j.stringLiteral('horizontal'))
    );
    hasChanges = true;
  });
// Don't forget closing elements
root.find(j.JSXClosingElement, {name: {name: 'XDSHStack'}})
  .forEach((path) => { path.node.name.name = 'XDSStack'; });
```

**Import rewrite:**
```js
root.find(j.ImportDeclaration).forEach((path) => {
  if (!path.node.source.value.startsWith('@xds/core')) return;
  path.node.specifiers.forEach((spec) => {
    if (spec.type === 'ImportSpecifier' && spec.imported.name === 'XDSOldName') {
      spec.imported.name = 'XDSNewName';
      if (spec.local.name === 'XDSOldName') spec.local.name = 'XDSNewName';
      hasChanges = true;
    }
  });
});
```

### Registering a codemod

1. Create the transform file in `transforms/v{VERSION}/`
2. Create a test file in `transforms/v{VERSION}/__tests__/`
3. Add it to `transforms/v{VERSION}/index.mjs` manifest
4. If it's a new version directory, add it to `codemods/registry.mjs`

### Testing codemods

Each transform gets a test file with inline fixtures:

```js
import {describe, it, expect} from 'vitest';

async function applyTransform(source) {
  const {default: transform} = await import('../rename-foo-to-bar.mjs');
  const jscodeshift = (await import('jscodeshift')).default;
  const api = {jscodeshift, stats: () => {}, report: () => {}};
  return transform({source, path: 'test.tsx'}, api) ?? source;
}

describe('rename-foo-to-bar', () => {
  it('renames foo on XDSWidget', async () => {
    const input = '<XDSWidget foo={value} />';
    const output = await applyTransform(input);
    expect(output).toContain('bar={value}');
    expect(output).not.toContain('foo=');
  });

  it('does not rename foo on other components', async () => {
    const input = '<OtherWidget foo={value} />';
    const output = await applyTransform(input);
    expect(output).toBe(input);
  });
});
```

Run codemod tests:

```bash
yarn test --run packages/cli/src/codemods/
```

---

## Step 3: Version Bump

Once all PRs are merged and codemods are ready:

```bash
# Apply all pending changesets → bumps versions, generates CHANGELOG
yarn version-packages
```

This:
- Reads all `.changeset/*.md` files
- Bumps versions in each package's `package.json`
- Generates/updates `CHANGELOG.md` in each package
- Deletes the consumed changeset files

**Important:** All packages should end up at the same version. If changesets only touched `@xds/core`, manually bump the other packages to match, or use a changeset that references all packages.

Commit the version bump:

```bash
git add .
git commit -m "chore: version packages for v0.0.2"
git push
```

---

## Step 4: Build & Publish

Publishing must happen from a machine that can reach `npmuat.thefacebook.com` (typically your MacBook on the corp network).

### Prerequisites

- Auth token active (re-run `npm adduser --registry https://npmuat.thefacebook.com/` if expired — tokens last ~7 days)
- On the `main` branch with the version bump commit

### Publish

```bash
# Build all packages and publish via changesets
yarn release
```

This runs `yarn build && changeset publish`, which:
1. Builds `@xds/core` (tsup + CSS extraction)
2. Builds `@xds/theme-default` and `@xds/theme-neutral`
3. Publishes all non-private packages with new versions to the registry

### Manual publish (if changeset publish doesn't work)

```bash
yarn build

cd packages/core
npm publish --registry https://npmuat.thefacebook.com/

cd ../cli
npm publish --registry https://npmuat.thefacebook.com/

cd ../themes/default
npm publish --registry https://npmuat.thefacebook.com/

cd ../themes/neutral
npm publish --registry https://npmuat.thefacebook.com/
```

### Verify

```bash
# Check versions on the registry
curl -s https://npmuat.thefacebook.com/@xds/core | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['dist-tags'])"
curl -s https://npmuat.thefacebook.com/@xds/cli | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['dist-tags'])"
curl -s https://npmuat.thefacebook.com/@xds/theme-default | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['dist-tags'])"
curl -s https://npmuat.thefacebook.com/@xds/theme-neutral | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['dist-tags'])"
```

---

## Step 5: Post-Release

1. **Tag the release** in git:
   ```bash
   git tag v0.0.2
   git push --tags
   ```

2. **Update agent docs** in consumer projects:
   ```bash
   npx xds agent-docs
   ```
   This updates the AGENTS.md/CLAUDE.md with the new version number.

3. **Notify consumers** — post in the XDS chat spaces that a new version is available with a summary of changes and the upgrade command:
   ```
   npx xds upgrade --apply
   ```

---

## Quick Reference

```bash
# During development — add a changeset to your PR
yarn changeset

# Before release — check what's pending
ls .changeset/*.md

# Audit for breaking changes that need codemods
git log v0.0.1..HEAD --oneline -- packages/core/src/ | grep -iE 'rename|remove|refactor|unify'

# Run codemod tests
yarn test --run packages/cli/src/codemods/

# Version bump
yarn version-packages

# Build + publish
yarn release

# Consumers upgrade
npx xds upgrade --apply
```

---

## Related

- [[Publishing to Internal NPM Registry]] — Registry details, auth, troubleshooting
- [[Distribution Strategy]] — Long-term packaging and distribution plans
- [[API Conventions]] — Naming and prop conventions that inform when codemods are needed
