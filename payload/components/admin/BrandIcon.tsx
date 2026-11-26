import Image from 'next/image';

/** Collapsed admin nav mark: the full Your Seamstress wordmark on its brand plate. */
export function BrandIcon() {
  return (
    <Image
      src="/icon.png"
      alt="Your Seamstress"
      width={26}
      height={26}
      unoptimized
      style={{ display: 'block', width: 26, height: 26 }}
    />
  );
}
