"use client";

import { FC, memo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList
} from "@/components/ui/navigation-menu";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { LINKS } from "@/constants/routes.const";
import { parseCmsJson } from "@/lib/cms-json";

export interface HeaderMenuLink {
  title?: string;
  url?: string;
  label?: string;
  href?: string;
}

interface HeaderMenuProps {
  menu?: HeaderMenuLink[] | string;
}

function normalizeMenu(menu?: HeaderMenuLink[] | string): { title: string; url: string }[] {
  const items = parseCmsJson<HeaderMenuLink[]>(menu, []);
  return items.map((item) => ({
    title: item.title ?? item.label ?? "",
    url: item.url ?? item.href ?? "#"
  }));
}

function isActivePath(pathname: string, url: string): boolean {
  if (url === LINKS.portal || url === `${LINKS.portal}/`) {
    return pathname === LINKS.portal || pathname === `${LINKS.portal}/`;
  }
  return pathname === url || pathname.startsWith(`${url}/`);
}

export const HeaderMenu: FC<HeaderMenuProps> = memo(({ menu }) => {
  const pathname = usePathname();
  const items = normalizeMenu(menu);

  return (
    <>
      <NavigationMenu className="hidden min-[901px]:flex">
        <NavigationMenuList className="gap-[1.35rem]">
          {items.map(({ url, title }) => {
            const active = isActivePath(pathname, url);
            return (
              <NavigationMenuItem key={url}>
                <NavigationMenuLink
                  render={<Link href={url} />}
                  className={cn(
                    "rounded-none bg-transparent p-0 text-[0.95rem] font-semibold hover:bg-transparent focus:bg-transparent data-active:bg-transparent",
                    active
                      ? "text-foreground font-extrabold"
                      : "text-foreground/75 hover:text-foreground"
                  )}
                >
                  {title}
                </NavigationMenuLink>
              </NavigationMenuItem>
            );
          })}
        </NavigationMenuList>
      </NavigationMenu>

      <Sheet>
        <SheetTrigger render={<Button variant="ghost" size="icon" className="glass min-[901px]:hidden" />}>
          <MenuIcon />
          <span className="sr-only">Меню</span>
        </SheetTrigger>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>Меню</SheetTitle>
          </SheetHeader>
          <nav className="flex flex-col gap-2 px-4">
            {items.map(({ url, title }) => (
              <Button
                key={url}
                variant={isActivePath(pathname, url) ? "secondary" : "ghost"}
                className="justify-start font-semibold"
                render={<Link href={url} />}
                nativeButton={false}
              >
                {title}
              </Button>
            ))}
            <Button
              variant="ghost"
              className="justify-start"
              render={<Link href={LINKS.checkout} />}
              nativeButton={false}
            >
              Корзина
            </Button>
          </nav>
        </SheetContent>
      </Sheet>
    </>
  );
});

HeaderMenu.displayName = "HeaderMenu";
