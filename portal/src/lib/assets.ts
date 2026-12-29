import { ROUTES } from "@/constants/routes.const";

export function resolveAssetUrl(src?: string | { url?: string } | null): string {
  if (!src) {
    return ROUTES.defaultProductImg;
  }

  const raw = typeof src === "string" ? src : src.url;
  if (!raw) {
    return ROUTES.defaultProductImg;
  }
  if (raw.startsWith("http://") || raw.startsWith("https://")) {
    return raw;
  }

  const path = raw.startsWith("/") ? raw : `/${raw}`;
  return ROUTES.productImg(path);
}

export function formatPrice(value: number): string {
  return `${value.toLocaleString("ru-RU")} ₽`;
}

export function makeKey(): string {
  const block = () => Math.random().toString(36).slice(2, 6).toUpperCase();
  return `NEXUS-${block()}-${block()}-${block()}`;
}
