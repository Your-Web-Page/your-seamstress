'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import type { FaqItem } from '@/lib/cms';
import { Reveal } from './Reveal';
import { siteCardClass } from './siteStyles';

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  return (
    <Accordion type="single" collapsible className={`${siteCardClass} w-full overflow-hidden rounded-[1.75rem]`}>
      {items.map((item) => (
        <Reveal key={item.id}>
          <AccordionItem value={item.id}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>{item.answer}</AccordionContent>
          </AccordionItem>
        </Reveal>
      ))}
    </Accordion>
  );
}
