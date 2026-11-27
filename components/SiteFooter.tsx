import Link from 'next/link';
import { Facebook, Github, Instagram, Linkedin, X } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { ConsentSettingsButton } from '@/components/ConsentSettingsButton';
import { YelpIcon } from '@/components/YelpIcon';
import { Button } from '@/components/ui/button';
import { resolveSocialLinks } from '@/data/company';
import { normalizeEmailAddress } from '@/lib/email-address';
import { resolveLink } from '@/lib/links';

interface SiteFooterProps {
  settings: any;
  footer: any;
  analyticsEnabled: boolean;
}

const footerLink = 'w-fit text-muted-foreground underline decoration-transparent underline-offset-4 transition-colors hover:text-primary-strong hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';
const socialIcons = {
  facebook: Facebook,
  instagram: Instagram,
  yelp: YelpIcon,
  linkedin: Linkedin,
  github: Github,
  x: X,
};

export function SiteFooter({ settings, footer, analyticsEnabled }: SiteFooterProps) {
  const year = new Date().getFullYear();
  const socialLinks = resolveSocialLinks(settings.social);
  const brandName = settings.brand?.trim() || settings.shortMark?.trim() || 'Your Seamstress';
  const email = normalizeEmailAddress(settings.email);
  const credit = settings.credit;
  const creditLabel = credit?.label?.trim() || 'Made by';
  const creditName = credit?.name?.trim() || 'Your Web Page';
  const creditUrl = credit?.url?.trim() || 'https://yourwebpage.ca';

  return (
    <footer className="theme-site-footer relative z-10 backdrop-blur-md text-foreground">
      <div className="mx-auto w-full max-w-[1360px] px-4 py-12 sm:px-6 md:py-16 lg:px-11">
        <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,minmax(0,1fr))]">
          <div className="flex min-w-0 flex-col items-start gap-4 py-6 sm:pr-6 lg:py-8 lg:pr-10">
            <Link aria-label={`${brandName} home`} className="flex items-center no-underline" href="/">
              <span className="grid gap-0.5">
                <BrandLogo className="h-9 sm:h-10" />
              </span>
            </Link>
            <p className="max-w-[34ch] break-words text-copy leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{footer.tagline}</p>
            <address className="grid gap-1 not-italic font-mono text-label font-medium leading-5 tracking-[0.1em]">
              <a className={footerLink} href={`mailto:${email}`}>{email}</a>
              <a className={footerLink} href={settings.phoneHref}>{settings.phone}</a>
            </address>
            {socialLinks.length > 0 ? (
              <nav aria-label="Social media" className="flex flex-wrap gap-3">
                {socialLinks.map(({ key, label, href }) => {
                  const Icon = socialIcons[key];
                  return (
                    <Button
                      asChild
                      key={key}
                      variant="outline"
                      size="icon"
                      data-social={key}
                    >
                      <a
                        aria-label={label}
                        title={label}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Icon aria-hidden="true" className="size-5" strokeWidth={2.25} />
                      </a>
                    </Button>
                  );
                })}
              </nav>
            ) : null}
          </div>
          {(footer.columns || []).map((column: any) => (
            <div className="min-w-0 border-t border-border/60 py-6 sm:py-7 lg:border-l lg:border-t-0 lg:pl-6" key={column.id || column.label}>
              <h2 className="mb-4 border-l-4 border-primary pl-3 font-mono text-label font-bold uppercase leading-5 tracking-[0.12em] text-foreground">{column.label}</h2>
              <ul className="m-0 grid list-none gap-2 p-0">
                {(column.items || []).map((item: any) => {
                  const link = resolveLink(item.link ?? item);
                  if (!link) return null;
                  return (
                    <li key={item.id || link.href}>
                      <Link
                        className={footerLink}
                        href={link.href}
                        target={link.newTab ? '_blank' : undefined}
                        rel={link.newTab ? 'noopener noreferrer' : undefined}
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-6 border-t border-border/60 pt-6 font-mono text-label font-medium leading-relaxed tracking-[0.04em] text-muted-foreground">
          <nav aria-label="Site information" className="mb-3 flex flex-wrap gap-x-6 gap-y-2">
            <Link className={`${footerLink} text-copy`} href="/accessibility">Accessibility</Link>
            <Link className={`${footerLink} text-copy`} href="/sitemap">Sitemap</Link>
            <ConsentSettingsButton enabled={analyticsEnabled} className={`${footerLink} text-copy cursor-pointer text-left`} />
          </nav>
          <div className="flex flex-wrap justify-between gap-x-7 gap-y-2">
            <p>© {year} {settings.legal?.copyrightHolder} All rights reserved.</p>
            <p>{settings.legal?.tradeNameStatement}</p>
            <p>{settings.location?.summary}</p>
            <p>
              {creditLabel}{' '}
              <a
                className="underline decoration-border underline-offset-4 transition-colors hover:text-primary-strong hover:decoration-current"
                href={creditUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {creditName}
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
