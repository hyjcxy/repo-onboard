import { readdir, readFile, stat } from 'node:fs/promises';
import { basename, join, relative } from 'node:path';

const IGNORED_DIRS = new Set(['.git', 'node_modules', 'dist', 'build', 'target', '.next', 'coverage']);

export async function scanRepository(root) {
  const files = await listTopLevelEntries(root);
  const projectTypes = [];
  const packageManagers = [];
  const scripts = [];
  let name = basename(root);
  let readmeSummary = '';

  const packageJson = await readJsonIfExists(join(root, 'package.json'));
  if (packageJson) {
    name = packageJson.name || name;
    projectTypes.push('Node.js');
    packageManagers.push(await detectNodePackageManager(root));
    for (const [scriptName, command] of Object.entries(packageJson.scripts || {})) {
      scripts.push({ name: scriptName, command });
    }
  }

  const pomXml = await readTextIfExists(join(root, 'pom.xml'));
  if (pomXml !== null) {
    name = findXmlTag(pomXml, 'artifactId') || name;
    projectTypes.push('Java Maven');
    scripts.push(
      { name: 'compile', command: 'mvn compile' },
      { name: 'test', command: 'mvn test' },
      { name: 'package', command: 'mvn package' }
    );
  }

  if (await fileExists(join(root, 'docker-compose.yml')) || await fileExists(join(root, 'compose.yml'))) {
    projectTypes.push('Docker');
    scripts.push({ name: 'docker:up', command: 'docker compose up' });
  }

  const readme = await readFirstExisting(root, ['README.md', 'readme.md']);
  if (readme) {
    readmeSummary = firstUsefulLine(readme) || 'Existing README found.';
  }

  const environmentVariables = await readEnvExample(root);

  return {
    name,
    root,
    projectTypes: unique(projectTypes.length ? projectTypes : ['General']),
    packageManagers: unique(packageManagers.filter(Boolean)),
    scripts,
    environmentVariables,
    directories: files.filter((entry) => entry.kind === 'directory'),
    files: files.filter((entry) => entry.kind === 'file'),
    readmeSummary
  };
}

async function listTopLevelEntries(root) {
  const entries = await readdir(root, { withFileTypes: true });
  return entries
    .filter((entry) => !IGNORED_DIRS.has(entry.name))
    .filter((entry) => !entry.name.startsWith('.') || entry.name === '.env.example')
    .map((entry) => ({
      path: relative(root, join(root, entry.name)),
      kind: entry.isDirectory() ? 'directory' : 'file'
    }))
    .sort((a, b) => a.path.localeCompare(b.path));
}

async function readJsonIfExists(path) {
  const text = await readTextIfExists(path);
  if (text === null) return null;
  return JSON.parse(text);
}

async function readTextIfExists(path) {
  try {
    return await readFile(path, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

async function fileExists(path) {
  try {
    const info = await stat(path);
    return info.isFile();
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

async function detectNodePackageManager(root) {
  if (await fileExists(join(root, 'pnpm-lock.yaml'))) return 'pnpm';
  if (await fileExists(join(root, 'yarn.lock'))) return 'yarn';
  if (await fileExists(join(root, 'package-lock.json'))) return 'npm';
  return 'npm';
}

async function readFirstExisting(root, names) {
  for (const name of names) {
    const text = await readTextIfExists(join(root, name));
    if (text !== null) return text;
  }
  return null;
}

async function readEnvExample(root) {
  const text = await readTextIfExists(join(root, '.env.example'));
  if (text === null) return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#') && line.includes('='))
    .map((line) => line.split('=')[0].trim())
    .filter(Boolean);
}

function findXmlTag(xml, tag) {
  const match = xml.match(new RegExp(`<${tag}>([^<]+)</${tag}>`));
  return match ? match[1].trim() : '';
}

function firstUsefulLine(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^#+\s*/, '').trim())
    .find(Boolean);
}

function unique(values) {
  return [...new Set(values)];
}
