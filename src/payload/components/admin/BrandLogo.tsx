/** Module for brand logo (payload/components/admin/BrandLogo.tsx). */
import Image from 'next/image';
import { COMPANY } from '@/content/seed/company';

/**
 * Admin wordmark. Uses the transparent logo sets: set 2 (magenta) when the
 * admin is light and set 1 (pale pink) when it is dark. Payload applies
 * `data-theme` to the document element, so the switch is pure CSS.
 */
const themeStyles = `
  .ys-admin-logo-light { display: block; }
  .ys-admin-logo-dark { display: none; }
  html[data-theme='dark'] .ys-admin-logo-light { display: none; }
  html[data-theme='dark'] .ys-admin-logo-dark { display: block; }
`;

/** BrandLogo. */
export function BrandLogo() {
  return (
    <>
      <style>{themeStyles}</style>
      <Image
        className="ys-admin-logo-light"
        src="/brand/your-seamstress-on-light.png"
        alt={COMPANY.brand}
        width={1467}
        height={483}
        unoptimized
        style={{ width: '100%', maxWidth: 230, height: 'auto' }}
      />
      <Image
        className="ys-admin-logo-dark"
        src="/brand/your-seamstress-on-dark.png"
        alt=""
        aria-hidden="true"
        width={1467}
        height={483}
        unoptimized
        style={{ width: '100%', maxWidth: 230, height: 'auto' }}
      />
    </>
  );
}
