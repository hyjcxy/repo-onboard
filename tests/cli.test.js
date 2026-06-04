import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';

test('CLI prints markdown with --dry-run and writes ONBOARDING.md by default', async () => {
  const root = await mkdtemp(join(tmpdir(), 'repo-onboard-cli-'));
  try {
    await writeFile(join(root, 'package.json'), JSON.stringify({
      name: 'cli-sample',
      scripts: { test: 'node --test' }
    }, null, 2));

    const dryRun = spawnSync(process.execPath, ['src/cli.js', root, '--dry-run'], {
      cwd: process.cwd(),
      encoding: 'utf8'
    });

    assert.equal(dryRun.status, 0);
    assert.match(dryRun.stdout, /# cli-sample Onboarding/);

    const writeRun = spawnSync(process.execPath, ['src/cli.js', root], {
      cwd: process.cwd(),
      encoding: 'utf8'
    });

    assert.equal(writeRun.status, 0);
    assert.match(writeRun.stdout, /Wrote ONBOARDING.md/);
    const output = await readFile(join(root, 'ONBOARDING.md'), 'utf8');
    assert.match(output, /# cli-sample Onboarding/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('CLI creates parent directories for custom output paths', async () => {
  const root = await mkdtemp(join(tmpdir(), 'repo-onboard-output-'));
  try {
    await writeFile(join(root, 'package.json'), JSON.stringify({ name: 'custom-output' }, null, 2));

    const run = spawnSync(process.execPath, ['src/cli.js', root, '--output', 'docs/ONBOARDING.md'], {
      cwd: process.cwd(),
      encoding: 'utf8'
    });

    assert.equal(run.status, 0);
    assert.match(run.stdout, /Wrote docs\/ONBOARDING\.md/);
    const output = await readFile(join(root, 'docs', 'ONBOARDING.md'), 'utf8');
    assert.match(output, /# custom-output Onboarding/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
