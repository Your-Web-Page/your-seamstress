/** Call-to-action band component with primary/secondary links and contact macros. */

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { EditableAttributes } from '@your-web-page/yourweb-core/visual-editor';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getCmsMacros, getCmsSettings } from '@your-web-page/yourweb-core/lib/cms';
import { contentRoutes } from '@your-web-page/yourweb-core/lib/routing/content-routes';
import { resolveLink, type CmsLink } from '@your-web-page/yourweb-core/lib/routing/links';
import { MacroText } from '@/components/content/MacroText';
import { Reveal } from '@/components/layout/Reveal';

/** Props for the {@link CtaBand} component. */
interface CtaBandProps {
  title?: string;
  text?: string;
  primaryLink?: CmsLink | null;
  secondaryLink?: CmsLink | null;
  /** Preview-only click-to-edit attributes for individual fields. */
  fieldAttributes?: {
    title?: EditableAttributes;
    text?: EditableAttributes;
    primaryLink?: EditableAttributes;
    secondaryLink?: EditableAttributes;
  };
}

/** Full-width call-to-action band with primary and optional secondary action links. */
export async function CtaBand({
  title = 'Ready for your perfect fit?',
  text = 'Book an appointment to talk through alterations, a custom piece or an embroidery order.',
  primaryLink,
  secondaryLink,
  fieldAttributes,
}: CtaBandProps) {
  const [settings, macros] = await Promise.all([getCmsSettings(), getCmsMacros()]);
  const routes = contentRoutes(settings);
  const emailMacro = macros.email;
  const phoneMacro = macros.phone;
  // Detail pages use the standard booking button when no CTA link is passed.
  // A link group the editor explicitly disabled stays hidden.
  const primary =
    primaryLink == null
      ? { href: '/contact', label: 'Book an appointment', newTab: false }
      : resolveLink(primaryLink, '', routes);
  const secondary = resolveLink(secondaryLink, '', routes);

  return (
    <section className="theme-band-cta relative overflow-hidden border-b border-border text-foreground">
      <div className="mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-6 md:py-10 lg:py-14 lg:px-11">
        <Reveal>
          <Card className="relative isolate grid gap-8 overflow-hidden p-6 sm:p-9 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:p-12">
            <Reveal className="relative min-w-0">
              <p className="mb-4 font-mono text-label font-semibold uppercase leading-5 tracking-[0.12em] text-primary-strong">Book a fitting</p>
              <h2 {...fieldAttributes?.title} className="mb-5 max-w-[18ch] break-words font-heading text-[clamp(2rem,4.6vw,4rem)] font-medium leading-[0.98] tracking-[-0.045em] [overflow-wrap:anywhere]">{title}</h2>
              <p {...fieldAttributes?.text} className="max-w-[62ch] break-words whitespace-pre-line leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
                {text}
              </p>
            </Reveal>
            <Reveal className="relative flex min-w-0 flex-col items-start gap-3 lg:items-end">
              <div className="flex flex-wrap gap-3">
                {primary ? (
                  <Button asChild size="lg">
                    <Link
                      {...fieldAttributes?.primaryLink}
                      href={primary.href}
                      target={primary.newTab ? '_blank' : undefined}
                      rel={primary.newTab ? 'noopener noreferrer' : undefined}
                    >
                      <span>{primary.label}</span>
                      <ArrowRight size={15} strokeWidth={2.5} aria-hidden="true" />
                    </Link>
                  </Button>
                ) : null}
                {secondary ? (
                  <Button asChild variant="outline" size="lg">
                    <Link
                      {...fieldAttributes?.secondaryLink}
                      href={secondary.href}
                      target={secondary.newTab ? '_blank' : undefined}
                      rel={secondary.newTab ? 'noopener noreferrer' : undefined}
                    >
                      {secondary.label}
                    </Link>
                  </Button>
                ) : null}
              </div>
              {(emailMacro?.value || phoneMacro?.value) && (
                <p className="break-words font-mono text-label font-medium leading-5 tracking-[0.08em] text-muted-foreground [overflow-wrap:anywhere]">
                  <MacroText macro={emailMacro} />
                  {emailMacro?.value && phoneMacro?.value ? ' · ' : null}
                  <MacroText macro={phoneMacro} />
                </p>
              )}
            </Reveal>
          </Card>
        </Reveal>
      </div>
    </section>
  );
}
