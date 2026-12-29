import { FC, memo } from "react";
import Image from "next/image";
import Link from "next/link";
import { SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { LINKS } from "@/constants/routes.const";
import { resolveAssetUrl } from "@/lib/assets";

interface BannerProps {
  image?: string | { url?: string };
  kicker?: string;
  title?: string;
  text?: string;
  ctaLabel?: string;
  ctaHref?: string;
  searchEnabled?: boolean;
}

export const Banner: FC<BannerProps> = memo(
  ({
    image = "/img/banner.jpg",
    kicker = "Магазин ключей",
    title = "Игра остаётся у тебя",
    text = "Цифровые ключи для Steam, Epic, Ubisoft и Rockstar. Оплатил — активировал в своём лаунчере.",
    ctaLabel = "Открыть каталог",
    ctaHref = LINKS.catalog,
    searchEnabled = true
  }) => {
    const imgSrc = resolveAssetUrl(image);

    return (
      <section className="taBanner relative left-1/2 min-h-[min(72vh,560px)] w-screen max-w-[100vw] -translate-x-1/2 -mt-[var(--header-h)] overflow-hidden">
        <Image
          src={imgSrc}
          alt=""
          fill
          unoptimized
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-linear-to-r from-black/80 via-black/35 to-transparent" />
        <div className="page-container relative z-1 flex min-h-[min(72vh,560px)] flex-col justify-end gap-4 pt-20 pb-12 text-white">
          <p className="text-[0.78rem] font-extrabold tracking-[0.08em] text-[hsl(199_97%_72%)] uppercase">
            {kicker}
          </p>
          <h1 className="max-w-[14ch] text-[clamp(2.4rem,5vw,3.6rem)] leading-none font-extrabold tracking-tight">
            {title}
          </h1>
          <p className="max-w-xl text-white/90">{text}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              className="bg-cta h-[3.15rem] rounded-full px-6 text-[1.05rem]"
              render={<Link href={ctaHref} />}
              nativeButton={false}
            >
              {ctaLabel}
            </Button>
            {searchEnabled ? (
              <form action={LINKS.catalog} method="get" role="search" className="min-w-[min(28rem,100%)]">
                <InputGroup className="h-[3.15rem] rounded-full border-white/40 bg-white/18">
                  <InputGroupAddon>
                    <InputGroupButton type="submit" size="icon-sm" aria-label="Найти">
                      <SearchIcon />
                    </InputGroupButton>
                  </InputGroupAddon>
                  <InputGroupInput name="q" type="search" placeholder="Найти игру" autoComplete="off" />
                </InputGroup>
              </form>
            ) : null}
          </div>
        </div>
      </section>
    );
  }
);

Banner.displayName = "Banner";
