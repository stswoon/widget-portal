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
    <Accordion className="taFaqWidget glass rounded-[var(--radius)] px-4" multiple={allowMultiple}>
      {faqs.map((item, index) => (
        <AccordionItem key={`${item.question}-${index}`} value={`faq-${index}`}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
});

FaqWidget.displayName = "FaqWidget";
