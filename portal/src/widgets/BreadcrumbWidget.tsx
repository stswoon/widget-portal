import { FC, Fragment, memo } from "react";
import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@/components/ui/breadcrumb";
import { parseCmsJson } from "@/lib/cms-json";

interface BreadcrumbEntry {
  label?: string;
  href?: string;
  title?: string;
  url?: string;
}

interface BreadcrumbWidgetProps {
  items?: BreadcrumbEntry[] | string;
  id?: string;
  name?: string;
}

export const BreadcrumbWidget: FC<BreadcrumbWidgetProps> = memo(({ items, id, name }) => {
  const resolved = parseCmsJson<BreadcrumbEntry[]>(items, []).map((item) => {
    let label = item.label ?? item.title ?? "";
    if (label === ":id" || label === "{id}") {
      label = name || id || label;
    }
    return { label, href: item.href ?? item.url };
  });

  return (
    <Breadcrumb className="taBreadcrumbWidget py-3">
      <BreadcrumbList>
        {resolved.map((item, index) => {
          const isLast = index === resolved.length - 1;
          return (
            <Fragment key={`${item.label}-${index}`}>
              {index > 0 ? <BreadcrumbSeparator /> : null}
              <BreadcrumbItem>
                {isLast || !item.href ? (
                  <BreadcrumbPage>{item.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink render={<Link href={item.href} />}>{item.label}</BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
});

BreadcrumbWidget.displayName = "BreadcrumbWidget";
