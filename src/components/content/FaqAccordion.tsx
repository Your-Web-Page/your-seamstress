/** Expandable FAQ accordion component with Lexical rich-text answers. */

import { ChevronDown, ChevronUp } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { FaqItem } from '@abdulmalik813/yourweb-core/lib/cms';
import { LexicalContent } from '@/components/content/LexicalContent';
import { Reveal } from '@/components/layout/Reveal';

/**
 * Expandable accordion list of FAQ items with Lexical rich-text answers.
 *
 * Uses native `<details>`/`<summary>` so the questions and answers are in the
 * server-rendered HTML, work without JavaScript, and do not ship an accordion
 * primitive on every page. The `name` attribute keeps one answer open at a time
 * in browsers that support exclusive details.
 */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  return (
    <Card className="w-full gap-0 overflow-hidden py-0">
      <div className="faq-accordion flex w-full flex-col">
        {items.map((item) => (
          <Reveal key={item.id}>
            <details
              name="faq"
              data-slot="accordion-item"
              className="group/faq not-last:border-b"
            >
              <summary
                data-slot="accordion-trigger"
                className="relative flex flex-1 cursor-pointer list-none items-start justify-between rounded-lg border border-transparent py-2.5 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden"
              >
                <span>{item.question}</span>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none ml-auto size-4 shrink-0 text-muted-foreground group-open/faq:hidden"
                />
                <ChevronUp
                  aria-hidden="true"
                  className="pointer-events-none ml-auto hidden size-4 shrink-0 text-muted-foreground group-open/faq:block"
                />
              </summary>
              <div data-slot="accordion-content" className="overflow-hidden text-sm">
                <div className="[&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4">
                  {item.answerContent ? (
                    <LexicalContent data={item.answerContent} className="[&_p]:mb-2 [&_p:last-child]:mb-0" />
                  ) : (
                    <span>{item.answer}</span>
                  )}
                </div>
              </div>
            </details>
          </Reveal>
        ))}
      </div>
    </Card>
  );
}
