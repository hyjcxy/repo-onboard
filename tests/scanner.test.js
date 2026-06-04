import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { scanRepository } from '../src/scanner.js';

test('scanRepository detects Node metadata and environment variables', async () => {
  const root = await mkdtemp(join(tmpdir(), 'repo-onboard-node-'));
  try {
    await writeFile(join(root, 'package.json'), JSON.stringify({
      name: 'sample-app',
      scripts: {
        dev: 'vite',
        test: 'node --test'
      },
      dependencies: {
        express: '^5.0.0'
      }
    }, null, 2));
    await writeFile(join(root, '.env.example'), 'PORT=3000\nAPI_KEY=\n# ignored\n');
    await mkdir(join(root, 'src'));
    await writeFile(join(root, 'src', 'index.js'), 'console.log("hello");\n');

    const result = await scanRepository(root);

    assert.equal(result.name, 'sample-app');
    assert.deepEqual(result.projectTypes, ['Node.js']);
    assert.deepEqual(result.scripts, [
      { name: 'dev', command: 'vite' },
      { name: 'test', command: 'node --test' }
    ]);
    assert.deepEqual(result.environmentVariables, ['PORT', 'API_KEY']);
    assert.ok(result.directories.some((entry) => entry.path === 'src' && entry.kind === 'directory'));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('scanRepository detects Maven and Docker projects', async () => {
  const root = await mkdtemp(join(tmpdir(), 'repo-onboard-java-'));
  try {
    await writeFile(join(root, 'pom.xml'), '<project><artifactId>billing-service</artifactId></project>\n');
    await writeFile(join(root, 'docker-compose.yml'), 'services:\n  app:\n    image: billing\n');

    const result = await scanRepository(root);

    assert.equal(result.name, 'billing-service');
    assert.deepEqual(result.projectTypes, ['Java Maven', 'Docker']);
    assert.deepEqual(result.scripts, [
      { name: 'compile', command: 'mvn compile' },
      { name: 'test', command: 'mvn test' },
      { name: 'package', command: 'mvn package' },
      { name: 'docker:up', command: 'docker compose up' }
    ]);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
