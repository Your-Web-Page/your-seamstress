import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import type { FaqItem } from '@/lib/cms';
import { Card } from '@/components/ui/card';
import { AutoLinkText } from './AutoLinkText';
import { LexicalContent } from './LexicalContent';
import { Reveal } from './Reveal';

/** Expandable accordion list of FAQ items with Lexical rich-text answers. */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  return (
    <Card className="w-full gap-0 overflow-hidden py-0">
      <Accordion type="single" collapsible className="faq-accordion">
        {items.map((item) => (
          <Reveal key={item.id}>
            <AccordionItem value={item.id}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>
                {item.answerContent ? (
                  <LexicalContent data={item.answerContent} className="[&_p]:mb-2 [&_p:last-child]:mb-0" />
                ) : (
                  <AutoLinkText text={item.answer} />
                )}
              </AccordionContent>
            </AccordionItem>
          </Reveal>
        ))}
      </Accordion>
    </Card>
  );
}
