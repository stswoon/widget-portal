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
      className="taProductCard group relative block h-full overflow-hidden rounded-[calc(var(--radius)+0.25rem)]"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={imgSrc}
          alt={product.name}
          fill
          unoptimized
          sizes="(max-width: 900px) 100vw, 25vw"
          className="object-cover transition-transform duration-200 group-hover:-translate-y-0.5"
        />
        {product.badge ? (
          <Badge className="absolute top-3 left-3" variant="secondary">
            {product.badge}
          </Badge>
        ) : null}
        <span
          className="glass absolute top-3 right-3 grid size-8 place-items-center rounded-full"
          title="Мгновенная выдача"
        >
          <ZapIcon />
        </span>
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-black/80 to-transparent px-3 py-2 text-white">
          <h3 className="min-w-0 truncate font-semibold">{product.name}</h3>
          <span className="shrink-0 font-extrabold">{formatPrice(product.price)}</span>
        </div>
      </div>
    </Link>
  );
});

ProductCard.displayName = "ProductCard";
