import { getPayload } from 'payload';
import config from '@payload-config';
import { migrateLegacyNewsletterCategories } from '../lib/migrations/newsletterCategories';

const payload = await getPayload({ config });
const migrated = await migrateLegacyNewsletterCategories(payload);
console.log(`Linked newsletter categories on ${migrated} document(s).`);
process.exit(0);
