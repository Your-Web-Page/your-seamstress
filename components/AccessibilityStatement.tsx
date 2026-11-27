import { Check, Mail, Phone } from 'lucide-react';
import { AutoLinkText } from '@/components/AutoLinkText';
import { LexicalContent } from '@/components/LexicalContent';
import { Card } from '@/components/ui/card';
import { COMPANY } from '@/data/company';

type TextRow = { id?: string; text?: string };

export type AccessibilityStatementBlock = {
  commitmentLabel?: string;
  commitmentHeading?: string;
  commitment?: unknown;
  featuresLabel?: string;
  featuresHeading?: string;
  features?: TextRow[];
  limitationsLabel?: string;
  limitationsHeading?: string;
  limitations?: TextRow[];
  feedbackLabel?: string;
  feedbackHeading?: string;
  feedback?: string;
  reviewedLabel?: string;
  reviewedDate?: string;
  reviewedNote?: string;
};

const pageWrap = 'mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-11';
const pageSection =
  'theme-band-wine relative overflow-x-clip border-b border-border py-10 md:py-14 lg:py-20';
const cardTitle =
  'mt-3 font-heading text-[clamp(1.45rem,2.2vw,2rem)] font-medium leading-tight tracking-tight';
const bodyCopy = 'mt-4 text-base leading-[1.75] text-muted-foreground';
const label =
  'font-mono text-label font-semibold uppercase leading-5 tracking-[0.12em] text-primary-strong';
const contactLink =
  'inline-flex w-fit items-center gap-2 break-all font-medium text-primary-strong underline underline-offset-4 transition-colors hover:text-primary';

export function AccessibilityStatement({ block }: { block: AccessibilityStatementBlock }) {
  const features = (block.features ?? []).filter((item) => item.text);
  const limitations = (block.limitations ?? []).filter((item) => item.text);

  return (
    <section className={pageSection}>
      <div className={pageWrap}>
        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="grid gap-5">
            <Card className="p-6 md:p-8">
              {block.commitmentLabel ? <span className={label}>{block.commitmentLabel}</span> : null}
              {block.commitmentHeading ? <h2 className={cardTitle}>{block.commitmentHeading}</h2> : null}
              {block.commitment ? (
                <LexicalContent
                  className="mt-4 text-base leading-[1.75] text-muted-foreground [&_a]:font-medium [&_a]:text-primary-strong [&_a]:underline [&_a]:underline-offset-2 [&_p+p]:mt-4"
                  data={block.commitment}
                />
              ) : null}
            </Card>

            {features.length ? (
              <Card className="p-6 md:p-8">
                {block.featuresLabel ? <span className={label}>{block.featuresLabel}</span> : null}
                {block.featuresHeading ? <h2 className={cardTitle}>{block.featuresHeading}</h2> : null}
                <ul className="mt-5 grid list-none gap-3 p-0 sm:grid-cols-2">
                  {features.map((feature) => (
                    <li className="flex gap-3 text-copy leading-relaxed" key={feature.id || feature.text}>
                      <Check
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-primary-strong"
                        strokeWidth={2.5}
                      />
                      <span>
                        <AutoLinkText text={feature.text ?? ''} />
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            ) : null}

            {limitations.length ? (
              <Card className="p-6 md:p-8">
                {block.limitationsLabel ? <span className={label}>{block.limitationsLabel}</span> : null}
                {block.limitationsHeading ? <h2 className={cardTitle}>{block.limitationsHeading}</h2> : null}
                <ul className="mt-5 grid list-none gap-3 p-0">
                  {limitations.map((limitation) => (
                    <li
                      className="relative pl-6 text-copy leading-relaxed text-muted-foreground before:absolute before:left-0 before:top-[0.68em] before:size-[7px] before:bg-primary before:content-['']"
                      key={limitation.id || limitation.text}
                    >
                      <AutoLinkText text={limitation.text ?? ''} />
                    </li>
                  ))}
                </ul>
              </Card>
            ) : null}
          </div>

          <aside className="grid content-start gap-5">
            <Card className="p-6 md:p-8">
              {block.feedbackLabel ? <span className={label}>{block.feedbackLabel}</span> : null}
              {block.feedbackHeading ? <h2 className={cardTitle}>{block.feedbackHeading}</h2> : null}
              {block.feedback ? (
                <p className={bodyCopy}>
                  <AutoLinkText text={block.feedback} />
                </p>
              ) : null}
              <div className="mt-5 grid gap-3">
                <a className={contactLink} href={`mailto:${COMPANY.email}`}>
                  <Mail aria-hidden="true" className="size-4 shrink-0" />
                  {COMPANY.email}
                </a>
                <a className={contactLink} href={COMPANY.phoneHref}>
                  <Phone aria-hidden="true" className="size-4 shrink-0" />
                  {COMPANY.phone}
                </a>
              </div>
            </Card>

            {block.reviewedLabel || block.reviewedDate || block.reviewedNote ? (
              <Card className="p-6 md:p-8">
                {block.reviewedLabel ? <span className={label}>{block.reviewedLabel}</span> : null}
                {block.reviewedDate ? (
                  <p className="mt-3 font-heading text-[clamp(1.6rem,2.4vw,2rem)] font-medium leading-tight">
                    {block.reviewedDate}
                  </p>
                ) : null}
                {block.reviewedNote ? (
                  <p className={bodyCopy}>
                    <AutoLinkText text={block.reviewedNote} />
                  </p>
                ) : null}
              </Card>
            ) : null}
          </aside>
        </div>
      </div>
    </section>
  );
}
