/** The public site-name lockup shown in the header and mobile navigation. */
import { COMPANY } from '@/content/seed/company';

type SiteWordmarkProps = {
  name?: string;
  className?: string;
};

/**
 * Split "Your Seamstress and Embroidery" into the script lead and the
 * smaller qualifier. Falls back to one line when the owner renames the shop
 * without an "and" clause.
 */
function splitSiteName(name: string): [string, string] {
  const match = name.trim().match(/^(.*?)\s+and\s+(.+)$/i);
  return match ? [match[1], `and ${match[2]}`] : [name, ''];
}

export function SiteWordmark({ name = COMPANY.brand, className = '' }: SiteWordmarkProps) {
  const [lead, qualifier] = splitSiteName(name);
  return (
    <span
      className={`grid min-w-0 max-w-[48vw] gap-0.5 break-words leading-none sm:max-w-56 ${className}`.trim()}
    >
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
