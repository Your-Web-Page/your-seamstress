/** One Payload REST + GraphQL binding; behavior lives in @abdulmalik813/yourweb-core. */
import config from '@payload-config';
import { createPayloadApiHandlers } from '@abdulmalik813/yourweb-core/payload/api';

const routes = createPayloadApiHandlers(config);

export const GET = routes.GET;
export const POST = routes.POST;
export const DELETE = routes.DELETE;
export const PATCH = routes.PATCH;
export const PUT = routes.PUT;
export const OPTIONS = routes.OPTIONS;
