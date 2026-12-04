/** Module for brand icon (payload/components/admin/BrandIcon.tsx). */
import Image from 'next/image';
import { COMPANY } from '@/content/seed/company';

/** Collapsed admin nav mark: the YS monogram on its brand plate. */
export function BrandIcon() {
  return (
    <Image
      src="/icons/android-chrome-192x192.png"
      alt={COMPANY.brand}
      width={26}
      height={26}
      unoptimized
      style={{ display: 'block', width: 26, height: 26 }}
    />
  );
}
