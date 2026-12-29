"use client";

import { FC, memo, useMemo, useState } from "react";
import { Gamepad2Icon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ProductCard } from "@/components/ProductCard";
import { GenreDto, ProductDto } from "@/models/product.model";
import { filterProducts } from "@/lib/catalog";
import { colSpanClass } from "@/lib/col-span";
import { cn } from "@/lib/utils";

const SORT_ITEMS = [
  { label: "По названию", value: "name" },
  { label: "Сначала дешёвые", value: "price-asc" },
  { label: "Сначала дорогие", value: "price-desc" }
];

const GENRE_CHIP =
  "glass h-[3.35rem] w-full rounded-[var(--radius)] border-white/50 bg-white/10 font-bold text-foreground hover:bg-white/45 hover:text-foreground data-pressed:!border-white/40 data-pressed:!bg-primary data-pressed:!text-white data-pressed:shadow-[inset_0_1px_0_hsl(0_0%_100%_/_0.22),0_10px_22px_hsl(199_90%_40%_/_0.28)] data-pressed:hover:!bg-primary data-pressed:hover:!text-white aria-pressed:!border-white/40 aria-pressed:!bg-primary aria-pressed:!text-white";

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
        <div className="mt-2 grid items-center gap-5 min-[901px]:grid-cols-[auto_1fr]">
          {title ? <h2 className="text-[1.4rem] font-extrabold tracking-tight">{title}</h2> : null}
          {showSearch ? (
            <form
              className="min-w-0"
              onSubmit={(e) => {
                e.preventDefault();
                setShown(pageSize);
              }}
              role="search"
            >
              <InputGroup className="glass h-[3.15rem] rounded-full px-2">
                <InputGroupAddon>
                  <InputGroupButton type="submit" size="icon-sm" aria-label="Найти" className="text-primary">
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
            spacing={3}
            className="mt-1 grid w-full max-w-full grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-3"
            variant="outline"
          >
            {genres.map((item) => (
              <ToggleGroupItem
                key={item.id}
                value={item.id}
                className={GENRE_CHIP}
              >
                {item.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        ) : null}

        {showSort ? (
          <div className="text-muted-foreground mt-1 flex flex-wrap items-center justify-between gap-3 text-[0.95rem]">
            <Field orientation="horizontal" className="w-auto items-center gap-2">
              <FieldLabel htmlFor="catalog-sort" className="text-muted-foreground font-normal whitespace-nowrap">
                Сортировать по:
              </FieldLabel>
              <Select
                items={SORT_ITEMS}
                value={sort}
                onValueChange={(value) => {
                  if (value) {
                    setSort(value);
                    setShown(pageSize);
                  }
                }}
              >
                <SelectTrigger
                  id="catalog-sort"
                  size="sm"
                  className="h-9 min-w-[13.5rem] rounded-[var(--radius)] border-white/70 bg-white/75 px-3 text-[0.95rem] font-extrabold text-foreground shadow-[inset_0_1px_0_hsl(0_0%_100%_/_0.9)] hover:bg-white dark:bg-white/75 dark:hover:bg-white"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent
                  align="start"
                  alignItemWithTrigger={false}
                  className="min-w-[13.5rem] rounded-xl p-1 shadow-lg ring-1 ring-black/8"
                >
                  <SelectGroup>
                    {SORT_ITEMS.map((item) => (
                      <SelectItem
                        key={item.value}
                        value={item.value}
                        className="rounded-lg py-2 font-semibold data-highlighted:bg-primary/12 data-highlighted:text-foreground data-selected:text-primary"
                      >
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <span className="text-[0.92rem]">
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
