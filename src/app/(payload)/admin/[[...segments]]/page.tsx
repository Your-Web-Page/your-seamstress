/** Payload admin page, mounted from @yourweb/core. */
import config from '@payload-config';
import { createPayloadAdminMetadata, createPayloadAdminPage } from '@yourweb/core/payload/admin';
import { importMap } from '@/app/(payload)/admin/importMap.js';

/** generateMetadata. */
export const generateMetadata = createPayloadAdminMetadata({ config });

export default createPayloadAdminPage({ config, importMap });
