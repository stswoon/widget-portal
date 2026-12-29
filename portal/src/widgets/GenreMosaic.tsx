import { FC, memo } from "react";
import Link from "next/link";
import Image from "next/image";
import { GenreDto, ProductDto } from "@/models/product.model";
import { LINKS, ROUTES } from "@/constants/routes.const";
import { resolveAssetUrl } from "@/lib/assets";

interface GenreMosaicProps {
  title?: string;
  hrefTemplate?: string;
}

async function fetchJson<T>(url: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      return fallback;
    }
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export const GenreMosaic: FC<GenreMosaicProps> = memo(async ({ title = "Жанры", hrefTemplate }) => {
  const products = await fetchJson<ProductDto[]>(ROUTES.products, []);
  const genres = await fetchJson<GenreDto[]>(ROUTES.genres, []);
  const template = hrefTemplate || `${LINKS.catalog}?genre=:id`;

  const genreCover: Record<string, string> = {};
  products.forEach((product) => {
    if (!genreCover[product.genre]) {
      genreCover[product.genre] = product.img;
    }
  });

  const tiles = genres.filter((genre) => genre.id !== "all");

  return (
    <section className="taGenreMosaic flex flex-col gap-4">
      {title ? <h2 className="text-xl font-extrabold tracking-tight">{title}</h2> : null}
      <div className="grid grid-cols-1 gap-3 min-[901px]:grid-cols-5">
        {tiles.map((genre) => {
          const href = template.replace(":id", genre.id);
          const imgSrc = resolveAssetUrl(genreCover[genre.id] || "/img/banner.jpg");
          return (
            <Link
              key={genre.id}
              href={href}
              className="relative flex min-h-[118px] items-end overflow-hidden rounded-[var(--radius)] p-3 font-extrabold text-white"
            >
              <Image src={imgSrc} alt="" fill unoptimized className="object-cover" sizes="20vw" />
              <span className="absolute inset-0 bg-linear-to-t from-black/80 to-transparent" />
              <span className="relative z-1">{genre.label}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
});

GenreMosaic.displayName = "GenreMosaic";
