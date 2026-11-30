/** Payload admin page, mounted from @abdulmalik813/yourweb-core. */
import config from '@payload-config';
import { createPayloadAdminMetadata, createPayloadAdminPage } from '@abdulmalik813/yourweb-core/payload/admin';
import { importMap } from '@/app/(core)/(payload)/admin/importMap.js';

/** generateMetadata. */
export const generateMetadata = createPayloadAdminMetadata({ config });

export default createPayloadAdminPage({ config, importMap });
