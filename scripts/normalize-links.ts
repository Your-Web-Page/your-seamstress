import { getPayload } from 'payload';
import config from '../src/payload.config';
import { normalizeCmsLinks } from '../src/payload/seed/lib/internal-links';

const apply = process.argv.includes('--apply');
const payload = await getPayload({ config });

try {
  const report = await normalizeCmsLinks(payload, { apply });
  console.log(`Checked ${report.scanned} structured links.`);
  console.log(
    report.changes.length
      ? `${report.changes.length} custom internal link(s) to upgrade:`
      : 'Every structured internal link already points at a page or entry.',
  );
  for (const change of report.changes) {
    console.log(
      `- [${change.collection}] ${change.where}: ${change.from} -> ${change.to} (${change.relationTo} ${change.id})`,
    );
  }
  console.log(apply ? 'Changes applied.' : 'Dry run: rerun with --apply to write these changes.');
} finally {
  await payload.destroy();
}
