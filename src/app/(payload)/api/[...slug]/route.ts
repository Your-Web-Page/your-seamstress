/** Module for route (app/(payload)/api/[...slug]/route.ts). */
import config from '@payload-config';
import {
  REST_DELETE,
  REST_GET,
  REST_OPTIONS,
  REST_PATCH,
  REST_POST,
  REST_PUT,
} from '@payloadcms/next/routes';

/** GET. */
export const GET = REST_GET(config);
/** POST. */
export const POST = REST_POST(config);
/** DELETE. */
export const DELETE = REST_DELETE(config);
/** PATCH. */
export const PATCH = REST_PATCH(config);
/** PUT. */
export const PUT = REST_PUT(config);
/** OPTIONS. */
export const OPTIONS = REST_OPTIONS(config);
