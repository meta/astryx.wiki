#!/usr/bin/env node
/**
 * @file check-deadcode.mjs
 * Out-of-repo dead-code detector for the Night Watch Dead Code role.
 *
 * knip only READS a checkout: it resolves the module graph from the repo's
 * node_modules, tsconfig, and each package's `exports`/`bin`. So knip, its
 * config (knip.jsonc), and this runner all live outside facebook/astryx and
 * point at a repo directory via --directory. Nothing is added to the public
 * repo's toolchain or lockfile.
 *
 * Usage:
 *   node check-deadcode.mjs --repo /path/to/astryx/checkout [-- <knip args>]
 *   node check-deadcode.mjs --repo <checkout> --reporter json > findings.json
 *
 * --repo must point at a checkout that has node_modules installed (knip needs
 * them to resolve imports). Everything after the known flags is forwarded to
 * knip, so `--reporter json`, `--production`, `--workspace <name>`, etc. work.
 *
 * On Linux with little RAM and no swap, oxc (knip's parser) can fail to reserve
 * its virtual buffer. We set vm.overcommit_memory=1 when permitted (virtual
 * only; physical use tracks real data) and otherwise print an actionable hint.
 *
 * Exit code is knip's: non-zero when findings exist. This is a report.
 */
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OVERCOMMIT_PATH = '/proc/sys/vm/overcommit_memory';

function ensureOvercommitOnLinux() {
  if (process.platform !== 'linux') return;
  let current;
  try {
    current = fs.readFileSync(OVERCOMMIT_PATH, 'utf8').trim();
  } catch {
    return;
  }
  if (current === '1') return;
  try {
    fs.writeFileSync(OVERCOMMIT_PATH, '1');
  } catch {
    console.error(
      `[check-deadcode] Note: vm.overcommit_memory=${current}. On a small, ` +
        'swapless host knip may fail to allocate its parser buffer. If you see ' +
        '"Array buffer allocation failed", set vm.overcommit_memory=1 (needs ' +
        'privileges) or run on a host with more memory.',
    );
  }
}

const argv = process.argv.slice(2);
const repoIdx = argv.findIndex((a) => a === '--repo');
if (repoIdx === -1 || !argv[repoIdx + 1]) {
  console.error('[check-deadcode] Missing required --repo <checkout path>.');
  console.error('Usage: node check-deadcode.mjs --repo /path/to/astryx [-- <knip args>]');
  process.exit(2);
}
const repoDir = path.resolve(argv[repoIdx + 1]);
const passthrough = argv.filter((_, i) => i !== repoIdx && i !== repoIdx + 1).filter((a) => a !== '--');

if (!fs.existsSync(path.join(repoDir, 'package.json'))) {
  console.error(`[check-deadcode] ${repoDir} does not look like a checkout (no package.json).`);
  process.exit(2);
}
if (!fs.existsSync(path.join(repoDir, 'node_modules'))) {
  console.error(
    `[check-deadcode] ${repoDir} has no node_modules. knip needs installed ` +
      'dependencies to resolve the module graph. Run pnpm install there first.',
  );
  process.exit(2);
}

ensureOvercommitOnLinux();

const knipBin = path.resolve(
  __dirname,
  'node_modules',
  '.bin',
  process.platform === 'win32' ? 'knip.cmd' : 'knip',
);
if (!fs.existsSync(knipBin)) {
  console.error('[check-deadcode] knip is not installed in the tools dir. Run `npm install` here.');
  process.exit(2);
}

const configPath = path.join(__dirname, 'knip.jsonc');
const args = ['--directory', repoDir, '--config', configPath, '--no-progress', ...passthrough];

const result = spawnSync(knipBin, args, {
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_OPTIONS: [process.env.NODE_OPTIONS, '--max-old-space-size=3200'].filter(Boolean).join(' '),
  },
});

if (result.error) {
  console.error('[check-deadcode] Failed to run knip:', result.error.message);
  process.exit(1);
}
process.exit(result.status ?? 0);
