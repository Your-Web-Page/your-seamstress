/** Module for brand icon (payload/components/admin/BrandIcon.tsx). */
import Image from 'next/image';

/** Collapsed admin nav mark: the YS monogram on its brand plate. */
export function BrandIcon() {
  return (
    <Image
      src="/icons/android-chrome-192x192.png"
      alt="Your Seamstress"
      width={26}
      height={26}
      unoptimized
      style={{ display: 'block', width: 26, height: 26 }}
    />
  );
}
