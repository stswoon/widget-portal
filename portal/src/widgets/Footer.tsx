import { FC, memo } from "react";
import Link from "next/link";
import { LINKS } from "@/constants/routes.const";
import { parseCmsJson } from "@/lib/cms-json";

interface FooterLink {
  title?: string;
  url?: string;
  label?: string;
  href?: string;
}

interface FooterColumn {
  title: string;
  links?: FooterLink[];
}

interface FooterProps {
  blurb?: string;
  columns?: FooterColumn[] | string;
  brandMark?: string;
  brandTitle?: string;
  brandTagline?: string;
}

const DEFAULT_COLUMNS: FooterColumn[] = [
  {
    title: "Магазин",
    links: [
      { label: "Каталог ключей", href: LINKS.catalog },
      { label: "Главная", href: LINKS.portal }
    ]
  },
  {
    title: "Помощь",
    links: [
      { label: "FAQ и активация", href: LINKS.support },
      { label: "shop@nexus.local", href: "mailto:shop@nexus.local" }
    ]
  }
];

function linkLabel(link: FooterLink): string {
  return link.label ?? link.title ?? "";
}

function linkHref(link: FooterLink): string {
  return link.href ?? link.url ?? "#";
}

export const Footer: FC<FooterProps> = memo(
  ({
    blurb = "Ключи игр с мгновенной выдачей. Лицензия остаётся в вашем лаунчере.",
    columns,
    brandMark = "N",
    brandTitle = "NEXUS",
    brandTagline = "digital store"
  }) => {
    const resolvedColumns = parseCmsJson<FooterColumn[]>(columns, DEFAULT_COLUMNS);

    return (
      <footer className="taFooter glass mt-auto border-t py-8 text-sm">
        <div className="page-container grid grid-cols-1 gap-6 min-[901px]:grid-cols-[1.4fr_1fr_1fr]">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span className="bg-cta grid size-8 place-items-center rounded-lg font-extrabold">
                {brandMark}
              </span>
              <span className="flex flex-col leading-tight">
                <strong className="text-foreground">{brandTitle}</strong>
                <span className="text-muted-foreground text-xs">{brandTagline}</span>
              </span>
            </div>
            <p className="text-muted-foreground max-w-sm">{blurb}</p>
          </div>
          {resolvedColumns.map((column) => (
            <div key={column.title} className="flex flex-col gap-2">
              <h4 className="text-foreground font-semibold">{column.title}</h4>
              {(column.links ?? []).map((link) => {
                const href = linkHref(link);
                const label = linkLabel(link);
                return (
                  <Link
                    key={`${column.title}-${href}`}
                    href={href}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    {label}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </footer>
    );
  }
);

Footer.displayName = "Footer";
