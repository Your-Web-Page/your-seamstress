/** Module for brand nav (payload/components/admin/BrandNav.tsx). */
import Link from 'next/link';
import { BrandLogo } from '@/payload/components/admin/BrandLogo';
import { COMPANY } from '@/content/seed/company';

/**
 * Payload's sidebar does not render `graphics.Logo` (only the login and auth
 * views do), so the wordmark is injected above the nav links as well.
 */
export function BrandNav() {
  return (
    <Link
      href="/admin"
      aria-label={`${COMPANY.brand} dashboard`}
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '14px 20px 10px',
        textDecoration: 'none',
      }}
    >
      <BrandLogo />
    </Link>
  );
}
