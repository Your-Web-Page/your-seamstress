/** Payload admin not-found page, mounted from @yourweb/core. */
import config from '@payload-config';
import { createPayloadAdminMetadata, createPayloadAdminNotFound } from '@yourweb/core/payload/admin';
import { importMap } from '@/app/(core)/(payload)/admin/importMap.js';

export const generateMetadata = createPayloadAdminMetadata({ config });
export default createPayloadAdminNotFound({ config, importMap });
