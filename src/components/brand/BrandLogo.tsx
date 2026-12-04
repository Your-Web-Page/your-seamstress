/**
 * The site's brand wordmark, drawn from the `logo-name` macro in the site's own
 * fonts.
 *
 * One component renders in the header, the mobile drawer and the footer, so
 * those surfaces cannot drift apart. It also means the wordmark takes its
 * colour from the surface it sits on instead of shipping light/dark image
 * variants generated from the logo sets. Those `/brand` crops remain the admin
 * panel's logo only.
 */
import { COMPANY } from '@/content/seed/company';

/** Props for the `BrandLogo` component. */
interface BrandLogoProps {
  /** Resolved `logo-name` macro; falls back to the seeded logo name. */
  name?: string;
}

/**
 * Split a name into the script lead and the smaller qualifier, so a name that
 * gains an "and …" clause stays on two lines. The seeded logo name has no
 * clause and renders on one line.
 */
function splitSiteName(name: string): [string, string] {
  const match = name.trim().match(/^(.*?)\s+and\s+(.+)$/i);
  return match ? [match[1], `and ${match[2]}`] : [name.trim(), ''];
}

/** Logo wordmark shared by the header, mobile drawer and footer. */
export function BrandLogo({ name = COMPANY.legal.entity }: BrandLogoProps) {
  const [lead, qualifier] = splitSiteName(name || COMPANY.legal.entity);

  return (
    <span className="grid min-w-0 max-w-[48vw] gap-0.5 break-words leading-none sm:max-w-56">
      <span className="font-script text-[1.65rem] font-normal tracking-[-0.01em] text-primary-strong sm:text-[2.15rem]">
        {lead}
      </span>
      {qualifier ? (
        <span className="font-heading text-[0.62rem] italic leading-none tracking-[0.08em] text-muted-foreground sm:text-[0.7rem]">
          {qualifier}
        </span>
      ) : null}
    </span>
  );
}
