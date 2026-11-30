/** Payload's GraphQL endpoint, mounted from @yourweb/core. */
import config from '@payload-config';
import { createPayloadGraphQLRoutes } from '@yourweb/core/payload/graphql';

const routes = createPayloadGraphQLRoutes(config);

/** POST. */
export const POST = routes.POST;
/** OPTIONS. */
export const OPTIONS = routes.OPTIONS;
