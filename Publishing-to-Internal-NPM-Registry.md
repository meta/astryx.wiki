# Publishing to Internal NPM Registry

> **Status: Active.** `@xds/core@0.0.1` and `@xds/cli@0.0.1` are published to the internal Nest NPM registry as of March 2026.

## Overview

XDS packages are published to Meta's internal NPM registry at `npmuat.thefacebook.com` for consumption by Nest apps and other internal projects. This page documents the registry, how to publish, and how to consume packages.

---

## The Registry

| Property | Value |
|----------|-------|
| **URL** | `https://npmuat.thefacebook.com/` |
| **Software** | [Verdaccio](https://verdaccio.org/) 6.1.6 |
| **Title** | "Meta Internal NPM Server for Oculus Developers" |
| **Supported clients** | npm, yarn, pnpm |
| **Auth** | Username/password (self-registration) or mTLS via fwdproxy |

The registry is a Verdaccio instance maintained by the Nest team (Brian Armstrong / armstrongb). It hosts internal packages that aren't published to the public npm registry.

---

## Published Packages

| Package | Version | Size | Contents |
|---------|---------|------|----------|
| `@xds/core` | 0.0.1 | 329 kB (301 files) | All components, theme tokens, hooks, utilities, CSS |
| `@xds/cli` | 0.0.1 | 35 kB (26 files) | CLI commands: init, swizzle, theme, templates, agent-docs |

### Not Published (private: true)

These packages are marked `"private": true` in their `package.json` and are excluded from publishing:

- `@xds/theme-default` — Default theme (Heroicons)
- `@xds/theme-neutral` — Neutral theme (Lucide icons)
- `@xds/eslint-plugin` — ESLint plugin for token enforcement
- `@xds/test-utils` — Shared testing utilities
- `@xds/vibe-tests` — Vibeability test harness

To publish any of these, set `"private": false` in their `package.json` and follow the publishing steps below.

---

## Publishing (for maintainers)

### Prerequisites

1. An account on the registry (see [Authentication](#authentication) below)
2. A built `dist/` directory (for `@xds/core`)
3. The `.npmrc` configured with auth

### Step 1: Authenticate

#### Option A: From any machine (username/password)

```bash
npm adduser --registry https://npmuat.thefacebook.com/
```

This prompts for username, password, and email. On success, npm stores a JWT token in your `~/.npmrc`. The token is valid for approximately 7 days.

#### Option B: From a devvm/OD (mTLS via fwdproxy)

```bash
YARN_FWDPROXY_MTLS=1 yarn publish \
  --https-proxy=https://fwdproxy-regional-corp.lla.fbinfra.net:8082 \
  --registry=https://npmuat.thefacebook.com
```

This uses your machine's mTLS certificate via the corp fwdproxy for authentication. No username/password needed.

### Step 2: Configure .npmrc

Add to your project root `.npmrc` (or `~/.npmrc`):

```ini
@xds:registry=https://npmuat.thefacebook.com/
//npmuat.thefacebook.com/:_authToken=YOUR_TOKEN_HERE
```

- Line 1 scopes all `@xds/*` packages to the internal registry
- Line 2 provides the auth token from `npm adduser`

> ⚠️ **Important:** Add `.npmrc` to your `.gitignore` to avoid committing auth tokens.

### Step 3: Build

```bash
yarn build
```

This builds `@xds/core`, `@xds/theme-default`, and `@xds/theme-neutral`.

### Step 4: Publish

```bash
# Publish @xds/core
cd packages/core
npm publish --registry https://npmuat.thefacebook.com/

# Publish @xds/cli
cd ../cli
npm publish --registry https://npmuat.thefacebook.com/
```

### Step 5: Verify

```bash
# Check the registry
curl -s https://npmuat.thefacebook.com/@xds/core | python3 -m json.tool
curl -s https://npmuat.thefacebook.com/@xds/cli | python3 -m json.tool

# Or browse the web UI
open https://npmuat.thefacebook.com/
```

---

## Consuming (for users)

### Step 1: Configure .npmrc

Add to your project's `.npmrc`:

```ini
@xds:registry=https://npmuat.thefacebook.com/
```

No auth token needed for read access — the registry allows unauthenticated reads.

### Step 2: Install

```bash
# npm
npm install @xds/core

# yarn
yarn add @xds/core

# pnpm
pnpm add @xds/core
```

### Step 3: Use

```tsx
import { XDSButton } from '@xds/core/Button';
import { XDSText } from '@xds/core/Text';
```

---

## Workspace Dependencies

XDS uses yarn workspaces. Internal cross-references use `"*"` version specs:

```json
{
  "dependencies": {
    "@xds/core": "*",
    "@xds/theme-default": "*"
  }
}
```

These resolve locally via yarn workspaces during development. They do **not** affect consumers — consumers install `@xds/core` directly from the registry.

---

## Token Expiry & Renewal

JWT tokens from Verdaccio expire after approximately 7 days. When your token expires:

1. Publishing will fail with `ENEEDAUTH`
2. Re-run `npm adduser --registry https://npmuat.thefacebook.com/` to get a fresh token
3. Update the token in your `.npmrc`

---

## Version Management

XDS uses [Changesets](https://github.com/changesets/changesets) for version management:

```bash
# Create a changeset
yarn changeset

# Apply version bumps
yarn version-packages

# Build and publish
yarn release
```

The `yarn release` script runs `yarn build && changeset publish`, which publishes all non-private packages with pending version bumps.

> **Note:** As of the initial publish, packages are at `0.0.1`. The changeset workflow will manage version bumps going forward.

---

## Troubleshooting

### `ENEEDAUTH` on publish
Your token expired or `.npmrc` is misconfigured. Re-run `npm adduser`.

### `npm warn publish npm auto-corrected some errors`
The `@xds/cli` package triggers a warning about the bin script name. This is cosmetic and doesn't affect functionality. Run `npm pkg fix` in the cli package to suppress it.

### Registry unreachable from devvm
The devvm may not be able to reach `npmuat.thefacebook.com` directly. Use the fwdproxy approach (Option B above) or publish from a laptop on the corp network.

### Theme packages not found
The theme packages (`@xds/theme-default`, `@xds/theme-neutral`) are currently `private: true` and not published. If consumers need them, update their `package.json` and publish.

---

## Related Pages

- [[Distribution Strategy]] — Long-term packaging and distribution plans
- [[StyleX Distribution]] — How XDS ships source code for consumer-side compilation
- [[System Architecture]] — Overall system design and module structure
