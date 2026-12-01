import { configureSiteTimeZone } from '@your-web-page/yourweb-core/lib/site/site-timezone';

// Payload config configures this at boot; unit tests call core helpers
// directly, so give them the same site timezone.
configureSiteTimeZone('America/Halifax');
