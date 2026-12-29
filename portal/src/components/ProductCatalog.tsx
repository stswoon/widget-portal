"use client";

import { FC, memo, useMemo, useState } from "react";
import { SearchIcon } from "lucide-react";
import { Gamepad2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Field, FieldLabel } from "@/components/ui/field";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ProductCard } from "@/components/ProductCard";
import { GenreDto, ProductDto } from "@/models/product.model";
import { filterProducts } from "@/lib/catalog";
import { colSpanClass } from "@/lib/col-span";
import { cn } from "@/lib/utils";

interface ProductCatalogProps {
  title?: string;
  products: ProductDto[];
  genres: GenreDto[];
  pageSize: number;
  cardColSpan: number;
  showSearch?: boolean;
  showFilters?: boolean;
  showSort?: boolean;
  initialQ?: string;
  initialGenre?: string;
  initialSort?: string;
}

export const ProductCatalog: FC<ProductCatalogProps> = memo(
  ({
    title,
    products,
    genres,
    pageSize,
    cardColSpan,
    showSearch = true,
    showFilters = true,
    showSort = true,
    initialQ = "",
    initialGenre = "all",
    initialSort = "name"
  }) => {
    const [q, setQ] = useState(initialQ);
    const [genre, setGenre] = useState(initialGenre || "all");
    const [sort, setSort] = useState(initialSort || "name");
    const [shown, setShown] = useState(pageSize);

    const filtered = useMemo(
      () => filterProducts({ products, genres, genre, q, sort }),
      [products, genres, genre, q, sort]
    );
    const visible = filtered.slice(0, shown);
    const done = shown >= filtered.length;

    return (
      <section className="taProductCatalog flex flex-col gap-4">
        <div className="flex flex-col gap-3 min-[901px]:flex-row min-[901px]:items-center min-[901px]:justify-between">
          {title ? <h2 className="text-xl font-extrabold tracking-tight">{title}</h2> : null}
          {showSearch ? (
            <form
              className="min-w-[min(24rem,100%)]"
              onSubmit={(e) => {
                e.preventDefault();
                setShown(pageSize);
              }}
              role="search"
            >
              <InputGroup className="glass">
                <InputGroupAddon>
                  <InputGroupButton type="submit" size="icon-xs" aria-label="Найти">
                    <SearchIcon />
                  </InputGroupButton>
                </InputGroupAddon>
                <InputGroupInput
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setShown(pageSize);
                  }}
                  type="search"
                  placeholder="Введите название игры"
                  autoComplete="off"
                />
              </InputGroup>
            </form>
          ) : null}
        </div>

        {showFilters ? (
          <ToggleGroup
            value={[genre]}
            onValueChange={(value) => {
              if (value[0]) {
                setGenre(value[0]);
                setShown(pageSize);
              }
            }}
            spacing={2}
            className="flex max-w-full flex-wrap"
            variant="outline"
          >
            {genres.map((item) => (
              <ToggleGroupItem key={item.id} value={item.id}>
                {item.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        ) : null}

        {showSort ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Field>
              <FieldLabel htmlFor="catalog-sort">Сортировать по</FieldLabel>
              <select
                id="catalog-sort"
                className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setShown(pageSize);
                }}
              >
                <option value="name">По названию</option>
                <option value="price-asc">Сначала дешёвые</option>
                <option value="price-desc">Сначала дорогие</option>
              </select>
            </Field>
            <span className="text-muted-foreground text-sm">
              {Math.min(shown, filtered.length)} из {filtered.length}
            </span>
          </div>
        ) : null}

        {visible.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Gamepad2Icon />
              </EmptyMedia>
              <EmptyTitle>Ничего не нашлось</EmptyTitle>
              <EmptyDescription>Смените фильтр или поисковый запрос</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="grid grid-cols-12 gap-4">
            {visible.map((product) => (
              <div key={product.id} className={cn("min-w-0", colSpanClass(cardColSpan))}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}

        {!done && visible.length > 0 ? (
          <div className="flex justify-center">
            <Button variant="outline" onClick={() => setShown((n) => n + pageSize)}>
              Показать ещё
            </Button>
          </div>
        ) : null}
      </section>
    );
  }
);

ProductCatalog.displayName = "ProductCatalog";
