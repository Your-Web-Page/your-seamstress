import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { siteCardClass, siteCardHoverClass } from '@/components/siteStyles';
import { getCmsSettings } from '@/lib/cms';
import { resolveLink, type CmsLink } from '@/lib/links';
import { Reveal } from './Reveal';

interface CtaBandProps {
  title?: string;
  text?: string;
  primaryLink?: CmsLink | null;
  secondaryLink?: CmsLink | null;
}

export async function CtaBand({
  title = 'Ready for your perfect fit?',
  text = 'Book an appointment to talk through alterations, a custom piece or an embroidery order.',
  primaryLink,
  secondaryLink,
}: CtaBandProps) {
  const settings = await getCmsSettings();
  const primary = resolveLink(primaryLink) ?? { href: '/contact', label: 'Book an appointment', newTab: false };
  const secondary = resolveLink(secondaryLink);

  return (
    <section className="theme-band-cta relative overflow-hidden border-b border-border text-foreground">
      <div className="mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-6 md:py-10 lg:py-14 lg:px-11">
        <Reveal>
          <div className={`relative isolate grid gap-8 overflow-hidden ${siteCardClass} ${siteCardHoverClass} p-6 sm:p-9 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:p-12`}>
            <Reveal className="relative min-w-0">
              <p className="mb-4 font-mono text-xs font-semibold uppercase leading-5 tracking-[0.12em] text-primary-strong">Book a fitting</p>
              <h2 className="mb-5 max-w-[18ch] break-words font-heading text-[clamp(2rem,4.6vw,4rem)] font-medium leading-[0.98] tracking-[-0.045em] [overflow-wrap:anywhere]">{title}</h2>
              <p className="max-w-[62ch] break-words leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{text}</p>
            </Reveal>
            <Reveal className="relative flex min-w-0 flex-col items-start gap-3 lg:items-end">
              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link
                    href={primary.href}
                    target={primary.newTab ? '_blank' : undefined}
                    rel={primary.newTab ? 'noopener noreferrer' : undefined}
                  >
                    <span>{primary.label}</span>
                    <ArrowRight size={15} strokeWidth={2.5} aria-hidden="true" />
                  </Link>
                </Button>
                {secondary ? (
                  <Button asChild variant="outline" size="lg">
                    <Link
                      href={secondary.href}
                      target={secondary.newTab ? '_blank' : undefined}
                      rel={secondary.newTab ? 'noopener noreferrer' : undefined}
                    >
                      {secondary.label}
                    </Link>
                  </Button>
                ) : null}
              </div>
              <p className="break-words font-mono text-xs font-medium uppercase leading-5 tracking-[0.08em] text-muted-foreground [overflow-wrap:anywhere]">
                {settings.email} · {settings.phone}
              </p>
            </Reveal>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
