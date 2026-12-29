import { FC, memo, ReactNode } from "react";
import Link from "next/link";
import { LINKS } from "@/constants/routes.const";
import { ClientCmsButton } from "@/components/ClientCmsButton";
import { CartBadge } from "@/components/CartBadge";

interface HeaderProps {
  menuWidget?: ReactNode;
  brandMark?: string;
  brandTitle?: string;
  brandTagline?: string;
  brandHref?: string;
}

export const Header: FC<HeaderProps> = memo(
  ({
    menuWidget,
    brandMark = "N",
    brandTitle = "NEXUS",
    brandTagline = "digital store",
    brandHref = LINKS.portal
  }) => {
    return (
      <header className="taHeader glass sticky top-0 z-40 h-[var(--header-h)] border-0 border-b">
        <div className="page-container flex h-full items-center gap-4">
          <Link href={brandHref} className="flex shrink-0 items-center gap-3">
            <span className="bg-cta grid size-8 place-items-center rounded-lg font-extrabold tracking-tight">
              {brandMark}
            </span>
            <span className="flex flex-col leading-tight">
              <strong>{brandTitle}</strong>
              <span className="text-muted-foreground text-xs">{brandTagline}</span>
            </span>
          </Link>

          <div className="hidden min-w-0 flex-1 min-[901px]:flex">{menuWidget}</div>

          <div className="ml-auto flex items-center gap-2">
            <ClientCmsButton />
            <CartBadge />
          </div>

          <div className="min-[901px]:hidden">{menuWidget}</div>
        </div>
      </header>
    );
  }
);

Header.displayName = "Header";
