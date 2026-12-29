"use client";

import { FC, memo, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, resolveAssetUrl } from "@/lib/assets";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";

interface CheckoutSummaryProps {
  title?: string;
}

const CARD = "glass h-full overflow-hidden rounded-[var(--radius-card)] [--card-spacing:1.3rem]";
const CARD_TITLE = "text-[1.25rem] font-extrabold";

export const CheckoutSummary: FC<CheckoutSummaryProps> = memo(({ title = "Заказ" }) => {
  const cart = useCart();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  if (!ready) {
    return <Skeleton className="taCheckoutSummary h-48 w-full" />;
  }

  if (!cart) {
    return null;
  }

  return (
    <Card className={cn("taCheckoutSummary", CARD)}>
      <CardHeader>
        <CardTitle className={CARD_TITLE}>{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center gap-[0.9rem]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resolveAssetUrl(cart.img)}
            alt=""
            className="h-[2.8rem] w-[4.5rem] shrink-0 rounded-[0.7rem] object-cover"
          />
          <div className="min-w-0">
            <strong className="block">{cart.name}</strong>
            <div className="text-muted-foreground mt-[0.2rem] text-sm">
              {cart.launcher} · {cart.region} · {cart.edition}
            </div>
          </div>
        </div>
        <p className="mt-[1.1rem] text-[2rem] leading-none font-extrabold tracking-tight">
          {formatPrice(cart.price)}
        </p>
      </CardContent>
    </Card>
  );
});

CheckoutSummary.displayName = "CheckoutSummary";
