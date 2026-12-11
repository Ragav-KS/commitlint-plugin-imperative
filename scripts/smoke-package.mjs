import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const fixture = mkdtempSync(join(root, '.package-smoke-'));
const npm = process.env.npm_execpath;
assert.ok(npm, 'Run this script via npm run test:package.');
try {
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const [pack] = JSON.parse(
    execFileSync(
      process.execPath,
      [
        npm,
        'pack',
        '--json',
        '--ignore-scripts',
        '--pack-destination',
        fixture,
        '--cache',
        join(fixture, '.npm-cache'),
      ],
      { cwd: root, encoding: 'utf8' },
    ),
  );
  const installed = join(fixture, 'node_modules', manifest.name);
  mkdirSync(installed, { recursive: true });
  // Use the actual published file layout and the checkout's locked runtime dependencies.
  execFileSync('tar', [
    '-xzf',
    join(fixture, pack.filename),
    '--strip-components',
    '1',
    '-C',
    installed,
  ]);
  writeFileSync(
    join(fixture, 'package.json'),
    JSON.stringify({ private: true, type: 'module' }),
  );
  const cliRoot = join(root, 'node_modules', '@commitlint', 'cli');
  const cliPackage = JSON.parse(
    readFileSync(join(cliRoot, 'package.json'), 'utf8'),
  );
  const cli = resolve(cliRoot, cliPackage.bin.commitlint);
  const config = `import myPlugin from '${manifest.name}';
export default {
  extends: ['@commitlint/config-conventional'],
  plugins: [myPlugin],
  defaultIgnores: false,
  rules: { 'imperative-subject': [2, 'always'] },
};
`;
  writeFileSync(
    join(fixture, 'commitlint.config.ts'),
    `import type { UserConfig } from '@commitlint/types';\n` +
      config.replace(/};\n$/, '} satisfies UserConfig;\n'),
  );
  writeFileSync(join(fixture, 'commitlint.config.mjs'), config);

  const cases = [
    [true, 'feat: implement user authentication'],
    [true, 'fix: patch security vulnerability'],
    [true, 'chore: do not skip validation'],
    [false, 'fix: please fix parser'],
    [false, 'fix: build is broken'],
    [false, 'fix: update failed'],
    [false, 'feat: fixes the parser'],
  ];
  const msg = join(fixture, 'COMMIT_EDITMSG');
  for (const name of ['commitlint.config.ts', 'commitlint.config.mjs']) {
    for (const [accept, message] of cases) {
      writeFileSync(msg, message + '\n');
      const run = spawnSync(
        process.execPath,
        [cli, '--config', join(fixture, name), '--edit', msg],
        { cwd: fixture, encoding: 'utf8' },
      );
      const label = `${name}: ${message}\n${run.stdout}\n${run.stderr}`;
      assert.equal(run.status, accept ? 0 : 1, label);
      if (!accept) assert.match(run.stdout, /\[imperative-subject\]/, label);
    }
  }
  console.log(
    `Packed ${manifest.name}@${manifest.version}: ${2 * cases.length} CLI checks passed (.ts and .mjs).`,
  );
} finally {
  rmSync(fixture, { recursive: true, force: true });
}
