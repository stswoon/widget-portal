import { FC, memo } from "react";
import Link from "next/link";
import Image from "next/image";
import { ZapIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LINKS } from "@/constants/routes.const";
import { ProductDto } from "@/models/product.model";
import { formatPrice, resolveAssetUrl } from "@/lib/assets";

interface ProductCardProps {
  product: ProductDto;
}

export const ProductCard: FC<ProductCardProps> = memo(({ product }) => {
  const imgSrc = resolveAssetUrl(product.img);

  return (
    <Link
      href={LINKS.product(product.id)}
      className="taProductCard group relative block h-full overflow-hidden rounded-[calc(var(--radius)+0.25rem)] border border-white/55 shadow-[0_18px_50px_hsl(222_40%_18%_/_0.12)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_28px_56px_hsl(222_40%_18%_/_0.16)]"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={imgSrc}
          alt={product.name}
          fill
          unoptimized
          sizes="(max-width: 900px) 100vw, 25vw"
          className="object-cover"
        />
        {product.badge ? (
          <Badge className="absolute top-3 left-3 border-white/30 bg-[hsl(222_20%_10%_/_0.38)] text-white backdrop-blur-md">
            {product.badge}
          </Badge>
        ) : null}
        <span
          className="absolute top-3 right-3 grid size-8 place-items-center rounded-full border border-white/30 bg-[hsl(222_20%_10%_/_0.38)] backdrop-blur-md"
          title="Мгновенная выдача"
        >
          <ZapIcon className="size-4 fill-yellow-400 text-yellow-400" />
        </span>
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 border-t border-white/30 bg-white/15 px-3 py-2 text-white shadow-[inset_0_1px_0_hsl(0_0%_100%_/_0.4)] backdrop-blur-xl">
          <h3 className="min-w-0 truncate text-[0.98rem] font-bold">{product.name}</h3>
          <span className="shrink-0 text-[1.05rem] font-extrabold">{formatPrice(product.price)}</span>
        </div>
      </div>
    </Link>
  );
});

ProductCard.displayName = "ProductCard";
