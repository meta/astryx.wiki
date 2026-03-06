# Publishing to Internal NPM Registry

> **Status: Active.** 4 packages published to the internal registry. See [[Release Process]] for the full end-to-end release workflow including changesets and codemods.

## Overview

XDS packages are published to Meta's internal NPM registry at `npmuat.thefacebook.com` for consumption by Nest apps and other internal projects. This page covers registry details, authentication, and troubleshooting. For the full release workflow, see [[Release Process]].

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

| Package | Description |
|---------|-------------|
| `@xds/core` | All components, theme tokens, hooks, utilities, pre-compiled CSS |
| `@xds/cli` | CLI: init, swizzle, upgrade, agent-docs, component, docs, template |
| `@xds/theme-default` | Default theme (Heroicons) |
| `@xds/theme-neutral` | Neutral theme (Lucide icons) |

All packages are published at the same version for clear compatibility.

---

## Authentication

### Option A: From any machine (username/password)

```bash
npm adduser --registry https://npmuat.thefacebook.com/
```

Prompts for username, password, and email. Stores a JWT token in `~/.npmrc`. Token is valid for ~7 days.

### Option B: From a devvm/OD (mTLS via fwdproxy)

```bash
YARN_FWDPROXY_MTLS=1 yarn publish \
  --https-proxy=https://fwdproxy-regional-corp.lla.fbinfra.net:8082 \
  --registry=https://npmuat.thefacebook.com
```

Uses your machine's mTLS certificate. No username/password needed.

### .npmrc configuration

For publishing, add to `~/.npmrc`:

```ini
@xds:registry=https://npmuat.thefacebook.com/
//npmuat.thefacebook.com/:_authToken=YOUR_TOKEN_HERE
```

> ⚠️ **Important:** Add `.npmrc` to your `.gitignore` to avoid committing auth tokens.

---

## Publishing

See [[Release Process]] for the full workflow. Quick version:

```bash
# Build all packages
yarn build

# Publish via changesets (preferred)
yarn release

# Or publish manually
cd packages/core && npm publish --registry https://npmuat.thefacebook.com/
cd ../cli && npm publish --registry https://npmuat.thefacebook.com/
cd ../themes/default && npm publish --registry https://npmuat.thefacebook.com/
cd ../themes/neutral && npm publish --registry https://npmuat.thefacebook.com/
```

### Verify

```bash
curl -s https://npmuat.thefacebook.com/@xds/core | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['dist-tags'])"
```

---

## Consuming (for users)

### Step 1: Configure .npmrc

Add to your project's `.npmrc`:

```ini
@xds:registry=https://npmuat.thefacebook.com/
```

No auth token needed for read access.

### Step 2: For Nest apps

Nest apps also need:

```json
// nest.json
{ "node_registry": "internal" }
```

And to install with the fwdproxy flag:

```bash
export YARN_FWDPROXY_MTLS=1
rm yarn.lock
yarn install
```

### Step 3: Install

```bash
yarn add @xds/core @xds/theme-default
```

### Step 4: Upgrade between versions

```bash
# Preview what API changes need migration
npx xds upgrade

# Apply codemods automatically
npx xds upgrade --apply
```

---

## Troubleshooting

### `ENEEDAUTH` on publish
Token expired. Re-run `npm adduser --registry https://npmuat.thefacebook.com/`.

### Registry unreachable from devvm
Use the fwdproxy approach (Option B) or publish from a laptop on the corp network.

### `tunneling socket could not be established, statusCode=502`
The fwdproxy is having issues. Try again, or use a different proxy region.

### Nest app `yarn install` fails
Make sure you have:
1. `"node_registry": "internal"` in `nest.json`
2. `export YARN_FWDPROXY_MTLS=1` set
3. Deleted `yarn.lock` before installing

### Token expiry
JWT tokens last ~7 days. When expired, re-run `npm adduser`.

---

## Related

- [[Release Process]] — Full release workflow: changesets, codemods, version bumps, publishing
- [[Distribution Strategy]] — Long-term packaging and distribution plans
- [[StyleX Distribution]] — How XDS ships source code for consumer-side compilation
