"use client";

import { useEffect, useState } from "react";
import { CartItem } from "@/models/order.model";

export const CART_KEY = "nexus-cart";
export const CART_EVENT = "nexus-cart";

export function getCart(): CartItem | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "null") as CartItem | null;
  } catch {
    return null;
  }
}

export function setCart(item: CartItem | null): void {
  if (typeof window === "undefined") {
    return;
  }
  if (item) {
    localStorage.setItem(CART_KEY, JSON.stringify(item));
  } else {
    localStorage.removeItem(CART_KEY);
  }
  window.dispatchEvent(new Event(CART_EVENT));
}

export function useCart(): CartItem | null {
  const [cart, setCartState] = useState<CartItem | null>(null);

  useEffect(() => {
    const sync = () => setCartState(getCart());
    sync();
    window.addEventListener(CART_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CART_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return cart;
}
