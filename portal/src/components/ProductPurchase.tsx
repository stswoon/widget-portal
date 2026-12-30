"use client";

import { FC, memo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProductDto } from "@/models/product.model";
import { formatPrice } from "@/lib/assets";
import { setCart } from "@/lib/cart";
import { LINKS } from "@/constants/routes.const";

interface ProductPurchaseProps {
  product: ProductDto;
}

const CHIP_TOGGLE =
  "rounded-full px-3.5 py-2 text-[0.8rem] font-extrabold tracking-wide data-pressed:border-white/40 data-pressed:bg-primary/90 data-pressed:text-white aria-pressed:border-white/40 aria-pressed:bg-primary/90 aria-pressed:text-white";

export const ProductPurchase: FC<ProductPurchaseProps> = memo(({ product }) => {
  const router = useRouter();
  const [launcher, setLauncher] = useState(product.launchers[0] ?? "Steam");
  const [region, setRegion] = useState(product.regions[0] ?? "Global");
  const [edition, setEdition] = useState(product.editions[0] ?? "Standard");

  const buy = () => {
    setCart({
      id: product.id,
      name: product.name,
      price: product.price,
      launcher,
      region,
      edition,
      img: product.img,
      type: product.type
    });
    router.push(LINKS.checkout);
  };

  return (
    <div className="flex flex-col gap-4">
      <Card className="glass">
        <CardHeader>
          <CardTitle>{product.name}</CardTitle>
          <CardDescription>{product.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel>Выбери лаунчер</FieldLabel>
              <ToggleGroup
                value={[launcher]}
                onValueChange={(value) => value[0] && setLauncher(value[0])}
                spacing={2}
                variant="outline"
              >
                {product.launchers.map((item) => (
                  <ToggleGroupItem key={item} value={item} className={CHIP_TOGGLE}>
                    {item.toUpperCase()}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </Field>
            <Field>
              <FieldLabel>Выбери регион</FieldLabel>
              <ToggleGroup
                value={[region]}
                onValueChange={(value) => value[0] && setRegion(value[0])}
                spacing={2}
                variant="outline"
              >
                {product.regions.map((item) => (
                  <ToggleGroupItem key={item} value={item} className={CHIP_TOGGLE}>
                    {item.toUpperCase()}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <FieldDescription>Регионы активации: {product.regions.join(", ")}</FieldDescription>
            </Field>
            <Field>
              <FieldLabel>Выбери издание</FieldLabel>
              <ToggleGroup
                value={[edition]}
                onValueChange={(value) => value[0] && setEdition(value[0])}
                spacing={2}
                variant="outline"
              >
                {product.editions.map((item) => (
                  <ToggleGroupItem key={item} value={item} className={CHIP_TOGGLE}>
                    {item.toUpperCase()}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </Field>
            <p className="text-2xl font-extrabold">{formatPrice(product.price)}</p>
            <Button
              className="bg-cta h-[3.15rem] w-full rounded-full text-[1.05rem] font-bold shadow-[0_12px_28px_hsl(268_70%_50%_/_0.28),inset_0_1px_0_hsl(0_0%_100%_/_0.42)]"
              onClick={buy}
            >
              Купить
            </Button>
          </FieldGroup>
        </CardContent>
      </Card>
    </div>
  );
});

ProductPurchase.displayName = "ProductPurchase";

export const ProductSysReqs: FC<{ product: ProductDto }> = memo(({ product }) => {
  return (
    <Card className="glass">
      <CardHeader>
        <CardTitle>Системные требования</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="min">
          <TabsList>
            <TabsTrigger value="min">Минимальные</TabsTrigger>
            <TabsTrigger value="rec">Рекомендуемые</TabsTrigger>
          </TabsList>
          <TabsContent value="min">
            <SpecList rows={product.sysMin} />
          </TabsContent>
          <TabsContent value="rec">
            <SpecList rows={product.sysRec} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
});

ProductSysReqs.displayName = "ProductSysReqs";

function SpecList({ rows }: { rows: [string, string][] }) {
  return (
    <div className="flex flex-col gap-2 pt-3">
      {rows.map(([label, value]) => (
        <div key={label} className="text-muted-foreground flex gap-2">
          <span>{label}:</span>
          <strong className="text-foreground">{value}</strong>
        </div>
      ))}
    </div>
  );
}
