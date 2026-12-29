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
      <>
        <header className="taHeader fixed inset-x-0 top-0 z-40 isolate h-[var(--header-h)] border-0 border-b border-white/60 bg-white/80 backdrop-blur-[40px] backdrop-saturate-150">
          <div className="page-container flex h-full items-center gap-6">
            <Link href={brandHref} className="flex shrink-0 items-center gap-3">
              <span className="bg-cta grid size-8 place-items-center rounded-[0.55rem] font-extrabold tracking-tight text-white">
                {brandMark}
              </span>
              <span className="flex flex-col leading-[1.05] text-foreground">
                <strong className="text-[1.05rem] tracking-[0.04em]">{brandTitle}</strong>
                <span className="text-[0.7rem] font-semibold text-foreground/70">{brandTagline}</span>
              </span>
            </Link>

            <div className="ml-auto flex items-center gap-6">
              <div className="hidden min-[901px]:flex">{menuWidget}</div>
              <div className="flex items-center gap-2">
                <ClientCmsButton />
                <CartBadge />
              </div>
            </div>

            <div className="min-[901px]:hidden">{menuWidget}</div>
          </div>
        </header>
        <div className="h-[var(--header-h)]" aria-hidden />
      </>
    );
  }
);

Header.displayName = "Header";
