import { GenreDto, ProductDto } from "@/models/product.model";

export type CatalogSort = "name" | "price-asc" | "price-desc";

function normQuery(s: string): string {
  return String(s || "")
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/\s+/g, " ")
    .trim();
}

function productHaystack(product: ProductDto, genres: GenreDto[]): string {
  const genreLabel = genres.find((g) => g.id === product.genre)?.label || "";
  return normQuery(
    [
      product.name,
      product.description,
      genreLabel,
      product.genre,
      ...(product.aliases || []),
      ...(product.launchers || []),
      ...(product.regions || [])
    ].join(" ")
  );
}

export function matchesQuery(product: ProductDto, q: string, genres: GenreDto[]): boolean {
  const s = normQuery(q);
  if (!s) {
    return true;
  }
  const hay = productHaystack(product, genres);
  return s.split(" ").every((word) => hay.includes(word));
}

export function filterProducts({
  products,
  genres,
  genre,
  q,
  sort
}: {
  products: ProductDto[];
  genres: GenreDto[];
  genre?: string;
  q?: string;
  sort?: string;
}): ProductDto[] {
  let list = products.slice();
  if (genre && genre !== "all") {
    list = list.filter((p) => p.genre === genre);
  }
  if (q) {
    list = list.filter((p) => matchesQuery(p, q, genres));
  }
  if (sort === "price-asc") {
    list.sort((a, b) => a.price - b.price);
  }
  if (sort === "price-desc") {
    list.sort((a, b) => b.price - a.price);
  }
  if (sort === "name") {
    list.sort((a, b) => a.name.localeCompare(b.name, "ru"));
  }
  return list;
}
