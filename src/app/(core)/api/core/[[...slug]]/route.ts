/**
 * One universal binding for this site's non-Payload API.
 *
 * Every method delegates to the core dispatcher; Payload keeps its own
 * single `(core)/(payload)/api/[[...slug]]` binding.
 */
export { GET, POST, DELETE, PATCH, PUT } from '@your-web-page/yourweb-core/lib/http/api';
