/**
 * Site-wide footer component displaying the brand wordmark, contact details,
 * navigation columns, social media links, and legal/credit information.
 */
import Link from 'next/link';
import { Facebook, Github, Instagram, Linkedin, X } from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { FooterLink } from '@/components/site-footer/FooterLink';
import { LexicalContent } from '@/components/content/LexicalContent';
import { GoogleIcon } from '@/components/site-footer/GoogleIcon';
import { lexicalValue } from '@your-web-page/yourweb-core/lib/lexical/text';
import { YelpIcon } from '@/components/site-footer/YelpIcon';
import { NewsletterForm } from '@/components/newsletter/NewsletterForm';
import { Button } from '@/components/ui/button';
import { disabledSectionForPath, feedRoute, type ContentRoutes } from '@your-web-page/yourweb-core/lib/routing/content-routes';
import { resolveItemLink, resolveLink, type ResolvedLink } from '@your-web-page/yourweb-core/lib/routing/links';
import { getSocialLinks } from '@your-web-page/yourweb-core/lib/site/social-links';

/** Props for the `SiteFooter` component. */
interface SiteFooterProps {
  settings: any;
  footer: any;
  /** Resolved `logo-name` macro for the wordmark. */
  logoName?: string;
  routes: ContentRoutes;
}

/** Mapping of social platform keys to their icon components. */
const socialIcons = {
  facebook: Facebook,
  instagram: Instagram,
  googleBusiness: GoogleIcon,
  yelp: YelpIcon,
  linkedin: Linkedin,
  github: Github,
  x: X,
};

/** Site-wide footer with brand wordmark, contact details, navigation columns, and social links. */
export function SiteFooter({ settings, footer, routes, logoName = '' }: SiteFooterProps) {
  const year = new Date().getFullYear();
  const socialLinks = getSocialLinks(settings.social);
  const brandName = settings.brand?.trim() ?? '';
  const legalName = settings.legal?.entity?.trim() || brandName;
  const contact = typeof footer.contact === 'string' ? footer.contact.trim() : '';
  const contactContent = lexicalValue(footer.contact);
  const credit = settings.credit;
  const creditLabel = credit?.label?.trim() ?? '';
  const creditName = credit?.name?.trim() ?? '';
  const creditUrl = credit?.url?.trim() ?? '';
  const hasCredit = Boolean(creditLabel && creditName && creditUrl);
  // The signup is the site's own updates, so it takes the feed section's name
  // from Settings rather than a label of its own that can drift from it.
  const updatesLabel = feedRoute(routes)?.label ?? '';
  const bottomLinks = (footer.bottomLinks || [])
    .map((item: any) => resolveLink(item.link ?? item, '', routes))
    .filter(
      (link: ResolvedLink | null): link is ResolvedLink =>
        Boolean(link) && !disabledSectionForPath(link!.href, routes),
    );

  return (
    <footer className="theme-site-footer relative z-10 backdrop-blur-md text-foreground">
      <div className="mx-auto w-full max-w-[1360px] px-4 py-12 sm:px-6 md:py-16 lg:px-11">
        <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,minmax(0,1fr))]">
          <div className="flex min-w-0 flex-col items-start gap-4 py-6 sm:pr-6 lg:py-8 lg:pr-10">
            <Link aria-label={legalName ? `${legalName} home` : 'Home'} className="flex items-center no-underline" href="/">
              <BrandLogo name={logoName} />
            </Link>
            <p className="max-w-[34ch] break-words text-copy leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{footer.tagline}</p>
            <NewsletterForm title={updatesLabel} />
            {contactContent ? (
              <address className="not-italic">
                <LexicalContent
                  data={contactContent}
                  className="grid gap-1 font-sans text-copy font-normal text-muted-foreground [&_a]:font-normal [&_a]:text-muted-foreground [&_a]:decoration-transparent [&_a:hover]:text-primary-strong [&_a:hover]:decoration-current [&_p]:m-0"
                />
              </address>
            ) : contact ? (
              <address className="whitespace-pre-line font-sans text-copy font-normal not-italic text-muted-foreground">
                {contact}
              </address>
            ) : null}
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
                  const link = item.link
                    ? resolveItemLink(item, routes)
                    : resolveLink(item, '', routes);
                  if (!link || disabledSectionForPath(link.href, routes)) return null;
                  return (
                    <li key={item.id || link.href}>
                      <FooterLink href={link.href} newTab={link.newTab}>
                        {link.label}
                      </FooterLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-6 border-t border-border/60 pt-6 font-mono text-label font-medium leading-relaxed tracking-[0.04em] text-muted-foreground">
          {bottomLinks.length > 0 ? (
            <nav aria-label="Site information" className="mb-3 flex flex-wrap gap-x-6 gap-y-2">
              {bottomLinks.map((link: any) => (
                <FooterLink href={link.href} key={`${link.href}-${link.label}`} newTab={link.newTab}>
                  {link.label}
                </FooterLink>
              ))}
            </nav>
          ) : null}
          <div className="flex flex-wrap justify-between gap-x-7 gap-y-2">
            <p>© {year} {settings.legal?.copyrightHolder} All rights reserved.</p>
            <p className="whitespace-pre-line">{settings.location?.summary}</p>
            {hasCredit ? (
              <p>
                {creditLabel}{' '}
                <FooterLink href={creditUrl} newTab>
                  {creditName}
                </FooterLink>
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </footer>
  );
}
