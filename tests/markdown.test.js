import test from 'node:test';
import assert from 'node:assert/strict';
import { renderOnboardingMarkdown } from '../src/markdown.js';

test('renderOnboardingMarkdown creates a practical onboarding guide', () => {
  const markdown = renderOnboardingMarkdown({
    name: 'sample-app',
    root: '/tmp/sample-app',
    projectTypes: ['Node.js'],
    packageManagers: ['npm'],
    scripts: [{ name: 'test', command: 'node --test' }],
    environmentVariables: ['PORT'],
    directories: [{ path: 'src', kind: 'directory' }],
    files: [{ path: 'package.json', kind: 'file' }],
    readmeSummary: 'Existing README found.'
  });

  assert.match(markdown, /^# sample-app Onboarding/m);
  assert.match(markdown, /## Quick Start/);
  assert.match(markdown, /`npm install`/);
  assert.match(markdown, /`node --test`/);
  assert.match(markdown, /`PORT`/);
  assert.match(markdown, /src/);
});
