/** Payload's generic REST API, mounted from @yourweb/core. */
import config from '@payload-config';
import { createPayloadRestRoutes } from '@yourweb/core/payload/rest';

const routes = createPayloadRestRoutes(config);

/** GET. */
export const GET = routes.GET;
/** POST. */
export const POST = routes.POST;
/** DELETE. */
export const DELETE = routes.DELETE;
/** PATCH. */
export const PATCH = routes.PATCH;
/** PUT. */
export const PUT = routes.PUT;
/** OPTIONS. */
export const OPTIONS = routes.OPTIONS;
