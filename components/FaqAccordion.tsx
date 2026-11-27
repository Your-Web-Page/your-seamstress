'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import type { FaqItem } from '@/lib/cms';
import { Card } from '@/components/ui/card';
import { Reveal } from './Reveal';

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  return (
    <Card className="w-full gap-0 overflow-hidden py-0">
      <Accordion type="single" collapsible className="faq-accordion">
        {items.map((item) => (
          <Reveal key={item.id}>
            <AccordionItem value={item.id}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          </Reveal>
        ))}
      </Accordion>
    </Card>
  );
}
