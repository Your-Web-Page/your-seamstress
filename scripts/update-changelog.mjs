/**
 * Records an automatic release in CHANGELOG.md.
 *
 * Runs in the release GitHub Actions job before the GitHub Release is created:
 * turns the [Unreleased] entries into the tag's dated version section, starts a
 * fresh [Unreleased] list, and points the changelog links at the new tag.
 *
 * Usage: update-changelog.mjs <tag> <repo-url> <date>
 */

import { readFile, writeFile } from 'node:fs/promises';

const [tag, repoUrl, date] = process.argv.slice(2);

if (!tag || !repoUrl || !date) {
  console.error('Usage: update-changelog.mjs <tag> <repo-url> <date>');
  process.exit(1);
}

const changelogPath = new URL('../CHANGELOG.md', import.meta.url);
const original = await readFile(changelogPath, 'utf8');
const eol = original.includes('\r\n') ? '\r\n' : '\n';
const lines = original.split(/\r?\n/);

const unreleasedHeading = '## [Unreleased]';
const start = lines.findIndex((line) => line.trimEnd() === unreleasedHeading);

if (start === -1) {
  console.error('CHANGELOG.md has no "## [Unreleased]" section.');
  process.exit(1);
}

let end = start + 1;
while (end < lines.length && !/^## /.test(lines[end])) end += 1;

const content = lines.slice(start + 1, end);
while (content.length && content[0].trim() === '') content.shift();
while (content.length && content.at(-1).trim() === '') content.pop();

if (!content.some((line) => line.startsWith('- '))) {
  console.error('The [Unreleased] section has no entries to release.');
  process.exit(1);
}

lines.splice(
  start,
  end - start,
  unreleasedHeading,
  '',
  'No unreleased changes yet.',
  '',
  `## [${tag}] - ${date}`,
  '',
  ...content,
  '',
);

const isReference = (line) => /^\[[^\]]+\]:\s/.test(line);
const blockStart = lines.findIndex(isReference);
const body = (blockStart === -1 ? lines : lines.slice(0, blockStart)).filter(
  (line) => !isReference(line),
);

while (body.length && body.at(-1).trim() === '') body.pop();

const references = [
  `[Unreleased]: ${repoUrl}/compare/${tag}...HEAD`,
  `[${tag}]: ${repoUrl}/releases/tag/${tag}`,
  ...(blockStart === -1
    ? []
    : lines
        .slice(blockStart)
        .filter(
          (line) =>
            isReference(line) &&
            !line.startsWith('[Unreleased]:') &&
            !line.startsWith(`[${tag}]:`),
        )),
];

const updated = [...body, '', ...references].join(eol) + eol;
await writeFile(changelogPath, updated, 'utf8');
console.log(`Recorded ${tag} in CHANGELOG.md.`);
