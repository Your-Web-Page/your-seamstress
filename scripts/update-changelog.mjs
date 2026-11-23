/**
 * Records a published release in CHANGELOG.md.
 *
 * Runs in the release GitHub Actions job after the GitHub Release is created:
 * dates the version heading, points the [Unreleased] comparison at the new tag,
 * and adds the release link reference. The workflow commits the file back to
 * the default branch when it changes.
 *
 * Usage: update-changelog.mjs <version> <tag> <repo-url> <date>
 */

import { readFile, writeFile } from 'node:fs/promises';

const [version, tag, repoUrl, date] = process.argv.slice(2);

if (!version || !tag || !repoUrl || !date) {
  console.error('Usage: update-changelog.mjs <version> <tag> <repo-url> <date>');
  process.exit(1);
}

const changelogPath = new URL('../CHANGELOG.md', import.meta.url);
const original = await readFile(changelogPath, 'utf8');
const eol = original.includes('\r\n') ? '\r\n' : '\n';
const lines = original.split(/\r?\n/);

const heading = `## [${version}]`;
const headingIndex = lines.findIndex(
  (line) => line.trimEnd() === heading || line.startsWith(`${heading} - `),
);

if (headingIndex === -1) {
  console.error(`CHANGELOG.md has no "${heading}" section for ${tag}.`);
  process.exit(1);
}

if (lines[headingIndex].trimEnd() === heading) {
  lines[headingIndex] = `${heading} - ${date}`;
}

// Keep a fresh Unreleased list above the released versions.
const unreleasedHeading = '## [Unreleased]';
if (!lines.some((line) => line.trimEnd() === unreleasedHeading)) {
  const firstVersionIndex = lines.findIndex((line) => /^## \[/.test(line));
  const insertAt = firstVersionIndex === -1 ? lines.length : firstVersionIndex;
  lines.splice(insertAt, 0, unreleasedHeading, '', 'No unreleased changes yet.', '');
}

const isReference = (line) => /^\[[^\]]+\]:\s/.test(line);
const blockStart = lines.findIndex(isReference);
const block = blockStart === -1 ? [] : lines.slice(blockStart);
const body = (blockStart === -1 ? lines : lines.slice(0, blockStart)).filter(
  (line) => !isReference(line),
);

while (body.length && body.at(-1).trim() === '') body.pop();

const references = [
  `[Unreleased]: ${repoUrl}/compare/${tag}...HEAD`,
  `[${version}]: ${repoUrl}/releases/tag/${tag}`,
  ...block.filter(
    (line) =>
      isReference(line) &&
      !line.startsWith('[Unreleased]:') &&
      !line.startsWith(`[${version}]:`),
  ),
];

const updated = [...body, '', ...references].join(eol) + eol;

if (updated !== original) {
  await writeFile(changelogPath, updated, 'utf8');
  console.log(`Recorded ${tag} in CHANGELOG.md.`);
} else {
  console.log(`CHANGELOG.md is already current for ${tag}.`);
}
