"use client";

import { FC, memo } from "react";
import Link from "next/link";
import { ShoppingCartIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LINKS } from "@/constants/routes.const";
import { useCart } from "@/lib/cart";

export const CartBadge: FC = memo(() => {
  const cart = useCart();

  return (
    <Button
      variant="ghost"
      size="icon-lg"
      className="taCartBadge glass relative rounded-full"
      render={<Link href={LINKS.checkout} aria-label="Корзина" />}
      nativeButton={false}
    >
      <ShoppingCartIcon />
      {cart ? (
        <Badge className="absolute -top-1 -right-1 min-w-4 px-1" variant="default">
          1
        </Badge>
      ) : null}
    </Button>
  );
});

CartBadge.displayName = "CartBadge";
