/**
 * One universal binding for this site's non-Payload API.
 *
 * Every method delegates to the core dispatcher; Payload keeps its own
 * single `(payload)/api/[[...slug]]` binding.
 */
export {
  GET,
  POST,
  DELETE,
  PATCH,
  PUT,
  OPTIONS,
} from '@yourweb/core/lib/http/api';
