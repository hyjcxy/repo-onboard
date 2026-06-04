# repo-onboard

Generate a practical `ONBOARDING.md` for any repository.

`repo-onboard` scans the files that usually explain how a project works, then turns them into a starter guide for new contributors. It is designed to be small, predictable, and easy to run in any repo.

## Features

- Detects Node.js, Java Maven, and Docker projects
- Reads scripts from `package.json`
- Extracts environment variable names from `.env.example`
- Builds a top-level repository map
- Writes `ONBOARDING.md` by default
- Supports dry-run output for review before writing
- Uses only built-in Node.js APIs

## Quick Start

```bash
npm install
npm test
node src/cli.js --dry-run
```

Generate onboarding docs for the current repository:

```bash
node src/cli.js
```

Generate docs for another repository:

```bash
node src/cli.js /path/to/repo
```

Preview without writing:

```bash
node src/cli.js /path/to/repo --dry-run
```

Write to a custom path relative to the target repo:

```bash
node src/cli.js /path/to/repo --output docs/ONBOARDING.md
```

## CLI

```text
repo-onboard [repo-path] [--output ONBOARDING.md]
repo-onboard [repo-path] --dry-run
```

Options:

- `--dry-run`: print generated Markdown instead of writing a file
- `-o, --output`: output path relative to the target repository
- `-h, --help`: show help

## Project Structure

```text
src/
  cli.js        CLI argument parsing and file output
  scanner.js    Repository detection and metadata extraction
  markdown.js   ONBOARDING.md rendering
tests/
  cli.test.js
  scanner.test.js
  markdown.test.js
```

## Roadmap

- Detect Python, Go, Gradle, and Rust projects
- Add deeper README and docs summarization
- Add `--check` mode for CI
- Add optional AI summaries behind an explicit flag

## License

MIT
