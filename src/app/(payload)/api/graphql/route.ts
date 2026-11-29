/** Module for route (app/(payload)/api/graphql/route.ts). */
import config from '@payload-config';
import { GRAPHQL_POST, REST_OPTIONS } from '@payloadcms/next/routes';

/** POST. */
export const POST = GRAPHQL_POST(config);
/** OPTIONS. */
export const OPTIONS = REST_OPTIONS(config);
