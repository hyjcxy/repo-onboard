#!/usr/bin/env node
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { scanRepository } from './scanner.js';
import { renderOnboardingMarkdown } from './markdown.js';

async function main(argv) {
  const options = parseArgs(argv);

  if (options.help) {
    console.log(helpText());
    return;
  }

  const root = resolve(options.target || process.cwd());
  const report = await scanRepository(root);
  const markdown = renderOnboardingMarkdown(report);

  if (options.dryRun) {
    console.log(markdown);
    return;
  }

  const output = resolve(root, options.output || 'ONBOARDING.md');
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, markdown, 'utf8');
  console.log(`Wrote ${options.output || 'ONBOARDING.md'}`);
}

function parseArgs(argv) {
  const options = {
    target: '',
    output: '',
    dryRun: false,
    help: false
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else if (arg === '--dry-run') {
      options.dryRun = true;
    } else if (arg === '--output' || arg === '-o') {
      const value = argv[index + 1];
      if (!value) throw new Error(`${arg} requires a path`);
      options.output = value;
      index += 1;
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    } else if (!options.target) {
      options.target = arg;
    } else {
      throw new Error(`Unexpected argument: ${arg}`);
    }
  }

  return options;
}

function helpText() {
  return [
    'repo-onboard',
    '',
    'Generate a practical ONBOARDING.md for a repository.',
    '',
    'Usage:',
    '  repo-onboard [repo-path] [--output ONBOARDING.md]',
    '  repo-onboard [repo-path] --dry-run',
    '',
    'Options:',
    '  --dry-run       Print generated Markdown instead of writing a file.',
    '  -o, --output    Output path relative to the target repo.',
    '  -h, --help      Show this help message.'
  ].join('\n');
}

main(process.argv.slice(2)).catch((error) => {
  console.error(`repo-onboard: ${error.message}`);
  process.exitCode = 1;
});
