import { FC, memo } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductPurchase, ProductSysReqs } from "@/components/ProductPurchase";
import { ProductDto } from "@/models/product.model";
import { ROUTES } from "@/constants/routes.const";
import { resolveAssetUrl } from "@/lib/assets";

interface ProductDetailsProps {
  id?: string;
  name?: string;
}

function pickProductId(id?: string, name?: string): string | undefined {
  const candidates = [id, name].filter(
    (value): value is string => typeof value === "string" && value.length > 0 && value !== ":id"
  );
  return candidates.find((value) => Number.isNaN(Number(value))) ?? candidates[0];
}

async function getProductDetails(id: string): Promise<ProductDto | undefined> {
  const res = await fetch(ROUTES.product(id));
  if (!res.ok) {
    return undefined;
  }
  const data = await res.json();
  if (Array.isArray(data)) {
    return data[0];
  }
  return data as ProductDto;
}

export const ProductDetails: FC<ProductDetailsProps> = memo(async ({ id, name }) => {
  const productId = pickProductId(id, name);
  if (!productId) {
    notFound();
  }

  const product = await getProductDetails(productId);
  if (!product) {
    notFound();
  }

  const imgSrc = resolveAssetUrl(product.img);

  return (
    <div className="taProductDetails flex flex-col gap-6">
      <h1 className="text-[clamp(1.8rem,4vw,2.4rem)] font-extrabold tracking-tight">
        Купить ключ {product.name}
      </h1>

      <div className="grid grid-cols-1 gap-4 min-[901px]:grid-cols-12 min-[901px]:items-start">
        <div className="contents min-[901px]:col-span-6 min-[901px]:flex min-[901px]:flex-col min-[901px]:gap-4">
          <div className="relative order-1 min-h-[280px] w-full min-w-0 overflow-hidden rounded-[calc(var(--radius)+0.25rem)] aspect-video">
            <Image src={imgSrc} alt={product.name} fill unoptimized priority className="object-cover" />
            {product.badge ? (
              <Badge className="absolute top-3 left-3" variant="secondary">
                {product.badge}
              </Badge>
            ) : null}
          </div>
          <Card className="glass order-2">
            <CardHeader>
              <CardTitle>О ключе</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <div>
                Дата выхода: <strong>{product.meta.release}</strong>
              </div>
              <div>
                Способ покупки: <strong>Ключ</strong>
              </div>
              <div>
                Доступность: <span className="text-success">в наличии</span>
              </div>
              <div>
                Разработчик: <strong>{product.meta.dev}</strong>
              </div>
              <div>
                Издатель: <strong>{product.meta.publisher}</strong>
              </div>
            </CardContent>
          </Card>
          <Card className="glass order-4">
            <CardHeader>
              <CardTitle>Об игре</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{product.description}</p>
            </CardContent>
          </Card>
        </div>
        <div className="contents min-[901px]:col-span-6 min-[901px]:flex min-[901px]:flex-col min-[901px]:gap-4">
          <div className="order-3 min-w-0">
            <ProductPurchase product={product} />
          </div>
          <div className="order-5 min-w-0">
            <ProductSysReqs product={product} />
          </div>
        </div>
      </div>
    </div>
  );
});

ProductDetails.displayName = "ProductDetails";
