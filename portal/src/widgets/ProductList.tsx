import { FC, memo } from "react";
import { ProductDto, GenreDto } from "@/models/product.model";
import { ProductCard } from "@/components/ProductCard";
import { ProductCatalog } from "@/components/ProductCatalog";
import { ROUTES } from "@/constants/routes.const";
import { colSpanClass } from "@/lib/col-span";
import { cn } from "@/lib/utils";

interface ProductListProps {
  title?: string;
  source?: "featured" | "catalog";
  limit?: number;
  pageSize?: number;
  cardColSpan?: number;
  showSearch?: boolean | string;
  showFilters?: boolean | string;
  showSort?: boolean | string;
  q?: string;
  genre?: string;
  sort?: string;
}

function asBool(value: boolean | string | undefined, fallback: boolean): boolean {
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "string") {
    return value === "true";
  }
  return fallback;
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

export const ProductList: FC<ProductListProps> = memo(async (props) => {
  const source = props.source === "catalog" ? "catalog" : "featured";
  const limit = Number(props.limit) || 4;
  const pageSize = Number(props.pageSize) || 9;
  const cardColSpan = Number(props.cardColSpan) || (source === "catalog" ? 4 : 3);
  const showSearch = asBool(props.showSearch, source === "catalog");
  const showFilters = asBool(props.showFilters, source === "catalog");
  const showSort = asBool(props.showSort, source === "catalog");

  const products = await fetchJson<ProductDto[]>(ROUTES.products, []);
  const genres = await fetchJson<GenreDto[]>(ROUTES.genres, [{ id: "all", label: "Все жанры" }]);

  if (source === "catalog") {
    return (
      <ProductCatalog
        title={props.title}
        products={products}
        genres={genres}
        pageSize={pageSize}
        cardColSpan={cardColSpan}
        showSearch={showSearch}
        showFilters={showFilters}
        showSort={showSort}
        initialQ={props.q ?? ""}
        initialGenre={props.genre ?? "all"}
        initialSort={props.sort ?? "name"}
      />
    );
  }

  const featured = products.slice(0, limit);

  return (
    <section className="taProductList flex flex-col gap-4">
      {props.title ? <h2 className="text-xl font-extrabold tracking-tight">{props.title}</h2> : null}
      <div className="grid grid-cols-12 gap-4">
        {featured.map((product) => (
          <div key={product.id} className={cn("min-w-0", colSpanClass(cardColSpan))}>
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
});

ProductList.displayName = "ProductList";
