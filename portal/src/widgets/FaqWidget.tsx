"use client";

import { FC, memo } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion";
import { parseCmsJson } from "@/lib/cms-json";

interface FaqItem {
  question: string;
  answer: string;
}

interface FaqWidgetProps {
  items?: FaqItem[] | string;
  multiOpen?: boolean | string;
}

export const FaqWidget: FC<FaqWidgetProps> = memo(({ items, multiOpen = true }) => {
  const allowMultiple = multiOpen === true || multiOpen === "true";
  const faqs = parseCmsJson<FaqItem[]>(items, []);

  return (
    <Accordion className="taFaqWidget gap-2.5 bg-transparent shadow-none" multiple={allowMultiple}>
      {faqs.map((item, index) => (
        <AccordionItem
          key={`${item.question}-${index}`}
          value={`faq-${index}`}
          className="glass overflow-hidden rounded-[var(--radius)] border-white/50 not-last:border-b-0"
        >
          <AccordionTrigger className="px-4 py-4 text-base font-extrabold hover:no-underline">
            {item.question}
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground px-4 pb-4">
            {item.answer}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
});

FaqWidget.displayName = "FaqWidget";
