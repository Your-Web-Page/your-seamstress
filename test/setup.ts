import { configurePostEmailRenderer } from '@your-web-page/yourweb-core/lib/email/renderer';
import { configureSiteTimeZone } from '@your-web-page/yourweb-core/lib/site/site-timezone';
import { renderPostEmail } from '@/content/email/post-email';

// Payload config configures this at boot; unit tests call core helpers
// directly, so give them the same site timezone and email renderer.
configureSiteTimeZone('America/Halifax');
configurePostEmailRenderer(renderPostEmail);
