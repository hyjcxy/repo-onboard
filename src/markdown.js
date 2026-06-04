export function renderOnboardingMarkdown(report) {
  const packageManager = report.packageManagers[0] || 'npm';
  const installCommand = installFor(packageManager);

  return [
    `# ${report.name} Onboarding`,
    '',
    '## Project Snapshot',
    '',
    `- Repository: \`${report.root}\``,
    `- Detected type: ${report.projectTypes.join(', ')}`,
    report.readmeSummary ? `- README note: ${report.readmeSummary}` : '- README note: No README summary detected.',
    '',
    '## Quick Start',
    '',
    ...quickStartLines(report, installCommand),
    '',
    '## Common Commands',
    '',
    ...commandLines(report.scripts),
    '',
    '## Environment Variables',
    '',
    ...environmentLines(report.environmentVariables),
    '',
    '## Repository Map',
    '',
    ...repositoryMapLines(report),
    '',
    '## Suggested First Read',
    '',
    ...firstReadLines(report),
    '',
    '## Notes For Maintainers',
    '',
    '- Keep this guide close to the commands and setup flow that actually work.',
    '- Re-run `repo-onboard` after changing scripts, environment variables, or project layout.',
    ''
  ].join('\n');
}

function quickStartLines(report, installCommand) {
  if (report.projectTypes.includes('Node.js')) {
    return [
      `1. Install dependencies with \`${installCommand}\`.`,
      '2. Copy `.env.example` to `.env` if the file exists.',
      '3. Run the development or test command listed below.'
    ];
  }

  if (report.projectTypes.includes('Java Maven')) {
    return [
      '1. Confirm a compatible JDK is installed.',
      '2. Run `mvn test` to verify the project.',
      '3. Run `mvn package` when you need a build artifact.'
    ];
  }

  return [
    '1. Review the repository map below.',
    '2. Check the common commands section.',
    '3. Read existing docs before making changes.'
  ];
}

function commandLines(scripts) {
  if (!scripts.length) return ['No common commands were detected.'];
  return scripts.map((script) => `- \`${script.name}\`: \`${script.command}\``);
}

function environmentLines(names) {
  if (!names.length) return ['No environment variables were detected from `.env.example`.'];
  return names.map((name) => `- \`${name}\``);
}

function repositoryMapLines(report) {
  const entries = [...report.directories, ...report.files].slice(0, 30);
  if (!entries.length) return ['No top-level files or directories were detected.'];
  return entries.map((entry) => `- ${entry.kind === 'directory' ? 'Directory' : 'File'}: \`${entry.path}\``);
}

function firstReadLines(report) {
  const suggestions = [];
  if (report.files.some((entry) => /^README\.md$/i.test(entry.path))) suggestions.push('`README.md`');
  if (report.files.some((entry) => entry.path === 'package.json')) suggestions.push('`package.json`');
  if (report.files.some((entry) => entry.path === 'pom.xml')) suggestions.push('`pom.xml`');
  if (report.directories.some((entry) => entry.path === 'src')) suggestions.push('`src/`');
  if (!suggestions.length) return ['Start with the smallest top-level source or configuration file.'];
  return suggestions.map((item) => `- ${item}`);
}

function installFor(packageManager) {
  if (packageManager === 'pnpm') return 'pnpm install';
  if (packageManager === 'yarn') return 'yarn install';
  return 'npm install';
}
