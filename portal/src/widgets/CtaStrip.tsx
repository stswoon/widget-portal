import { FC, memo } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LINKS } from "@/constants/routes.const";

interface CtaStripProps {
  title?: string;
  text?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export const CtaStrip: FC<CtaStripProps> = memo(
  ({
    title = "18+ игр в каталоге",
    text = "Подгружаем по 9 — листай, фильтруй по жанру, покупай ключ.",
    ctaLabel = "Перейти в каталог",
    ctaHref = LINKS.catalog
  }) => {
    return (
      <section className="taCtaStrip glass flex flex-col items-start justify-between gap-6 rounded-[calc(var(--radius)+0.25rem)] p-6 min-[901px]:flex-row min-[901px]:items-center">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-extrabold tracking-tight">{title}</h2>
          <p className="text-muted-foreground">{text}</p>
        </div>
        <Button className="bg-cta" render={<Link href={ctaHref} />} nativeButton={false}>
          {ctaLabel}
        </Button>
      </section>
    );
  }
);

CtaStrip.displayName = "CtaStrip";
