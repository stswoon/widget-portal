"use client";

import { FC, FormEvent, memo, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Gamepad2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { LINKS, ROUTES } from "@/constants/routes.const";
import { formatPrice, makeKey, resolveAssetUrl } from "@/lib/assets";
import { setCart, useCart } from "@/lib/cart";
import { parseCmsJson } from "@/lib/cms-json";
import { cn } from "@/lib/utils";
import { OrderDto } from "@/models/order.model";
import { postFetcher } from "@/utils/utils";

interface PayMethod {
  id: string;
  label: string;
}

interface CheckoutProps {
  emailPrefill?: string;
  payMethods?: PayMethod[] | string[] | string;
}

const CHIP_TOGGLE =
  "glass h-auto min-h-0 rounded-full border-white/50 bg-white/10 px-3.5 py-[0.45rem] text-[0.8rem] font-extrabold tracking-wide hover:bg-white/40 data-pressed:!border-white/40 data-pressed:!bg-primary/90 data-pressed:!text-white data-pressed:hover:!bg-primary/90 aria-pressed:!border-white/40 aria-pressed:!bg-primary/90 aria-pressed:!text-white";

const CARD = "glass h-full overflow-hidden rounded-[var(--radius-card)] [--card-spacing:1.3rem]";
const CARD_TITLE = "text-[1.25rem] font-extrabold";
const FIELD_LABEL = "text-[0.95rem] font-extrabold";
const CTA_BTN =
  "bg-cta h-[3.15rem] w-full rounded-full text-[1.05rem] font-bold shadow-[0_12px_28px_hsl(268_70%_50%_/_0.28),inset_0_1px_0_hsl(0_0%_100%_/_0.42)]";
const LINK_MORE = "text-primary h-auto px-0 text-[0.95rem] font-bold";

function normalizePayMethods(payMethods?: PayMethod[] | string[] | string): PayMethod[] {
  const parsed = parseCmsJson<PayMethod[] | string[]>(payMethods, []);
  if (!parsed.length) {
    return [
      { id: "card", label: "Карта" },
      { id: "sbp", label: "СБП" }
    ];
  }
  return parsed.map((item) =>
    typeof item === "string" ? { id: item, label: item === "sbp" ? "СБП" : "Карта" } : item
  );
}

export const Checkout: FC<CheckoutProps> = memo(({ emailPrefill = "demo@nexus.local", payMethods }) => {
  const cart = useCart();
  const methods = normalizePayMethods(payMethods);
  const [email, setEmail] = useState(emailPrefill);
  const [pay, setPay] = useState(methods[0]?.id ?? "card");
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<OrderDto | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <div className="taCheckout flex flex-col gap-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!cart && !order) {
    return (
      <Empty className="taCheckout gap-2 border-0 py-12">
        <EmptyHeader className="gap-2">
          <EmptyMedia variant="default" className="mb-0 text-[hsl(268_90%_72%)] [&_svg]:size-14">
            <Gamepad2Icon strokeWidth={1.8} />
          </EmptyMedia>
          <EmptyTitle className="text-base font-bold text-foreground">Корзина пуста</EmptyTitle>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="link" className={LINK_MORE} render={<Link href={LINKS.catalog} />} nativeButton={false}>
            Перейти в каталог
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  if (order) {
    return (
      <Card className={cn("taCheckout", CARD)}>
        <CardContent className="flex flex-col gap-4 pt-1">
          <div className="mb-4 flex flex-col gap-[0.35rem]">
            <h2 className="text-success m-0 text-[1.25rem] font-extrabold">Оплата прошла</h2>
            <p className="text-muted-foreground m-0 text-sm">
              Ключ уже в вашем инвентаре. Сохраните его — повторно не показываем в этом мокапе.
            </p>
          </div>
          <Field>
            <FieldLabel htmlFor="key-code" className={FIELD_LABEL}>
              Ваш ключ
            </FieldLabel>
            <InputGroup className="glass h-12 bg-[hsl(0_0%_100%_/_0.22)]">
              <InputGroupInput
                id="key-code"
                readOnly
                value={order.key}
                className="h-12 font-mono text-[0.95rem] font-bold tracking-wide"
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  type="button"
                  variant="outline"
                  className="glass h-9 px-3"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(order.key);
                    } catch {
                      /* ignore */
                    }
                    toast.success("Ключ скопирован");
                  }}
                >
                  Копировать
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </Field>
          <Accordion defaultValue={["activate"]} className="mt-[0.2rem] gap-[0.55rem]">
            <AccordionItem value="activate" className="glass overflow-hidden rounded-[var(--radius)] border-0">
              <AccordionTrigger className="px-[1.15rem] py-4 font-extrabold hover:no-underline">
                Как активировать
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground px-[1.15rem] pb-[1.1rem]">
                Откройте {order.launcher}. Меню «Активировать продукт» → вставьте ключ. Регион: {order.region}.
                Издание: {order.edition}.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          <p className="mt-4">
            <Button variant="link" className={LINK_MORE} render={<Link href={LINKS.portal} />} nativeButton={false}>
              Вернуться в магазин
            </Button>
          </p>
        </CardContent>
      </Card>
    );
  }

  const onPay = async (event: FormEvent) => {
    event.preventDefault();
    if (!cart) {
      return;
    }
    setSubmitting(true);
    try {
      const payload: Omit<OrderDto, "id"> = {
        productId: cart.id,
        name: cart.name,
        price: cart.price,
        launcher: cart.launcher,
        region: cart.region,
        edition: cart.edition,
        email,
        key: makeKey()
      };
      const created = await postFetcher<OrderDto>(ROUTES.postOrder, { arg: payload });
      setOrder(created);
      setCart(null);
      toast.success("Ключ выдан");
    } catch {
      toast.error("Не удалось оформить заказ");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="taCheckout flex flex-col gap-[1.1rem]">
      <h1 className="text-[clamp(1.8rem,4vw,2.4rem)] font-extrabold tracking-tight">Оформление заказа</h1>
      <div className="grid grid-cols-1 items-stretch gap-4 min-[901px]:grid-cols-[1.1fr_0.9fr]">
        <Card className={CARD}>
          <CardHeader>
            <CardTitle className={CARD_TITLE}>Доставка на почту</CardTitle>
            <CardDescription>Физической доставки нет — только цифровой код.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onPay}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="email" className={FIELD_LABEL}>
                    Email
                  </FieldLabel>
                  <Input
                    id="email"
                    type="email"
                    required
                    placeholder="you@mail.ru"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="glass h-12 rounded-[calc(var(--radius)-0.4rem)] px-[0.9rem] text-base md:text-base"
                  />
                </Field>
                <Field>
                  <FieldLabel className={FIELD_LABEL}>Способ оплаты</FieldLabel>
                  <ToggleGroup
                    value={[pay]}
                    onValueChange={(value) => value[0] && setPay(value[0])}
                    spacing={2}
                    variant="outline"
                    className="flex-wrap"
                  >
                    {methods.map((method) => (
                      <ToggleGroupItem key={method.id} value={method.id} className={CHIP_TOGGLE}>
                        {method.label}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </Field>
                <Button className={CTA_BTN} type="submit" disabled={submitting}>
                  {submitting ? <Spinner data-icon="inline-start" /> : null}
                  Оплатить {formatPrice(cart!.price)}
                </Button>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
        <Card className={CARD}>
          <CardHeader>
            <CardTitle className={CARD_TITLE}>Заказ</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex items-center gap-[0.9rem]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveAssetUrl(cart!.img)}
                alt=""
                className="h-[2.8rem] w-[4.5rem] shrink-0 rounded-[0.7rem] object-cover"
              />
              <div className="min-w-0">
                <strong className="block">{cart!.name}</strong>
                <div className="text-muted-foreground mt-[0.2rem] text-sm">
                  {cart!.launcher} · {cart!.region} · {cart!.edition}
                </div>
              </div>
            </div>
            <p className="mt-[1.1rem] text-[2rem] leading-none font-extrabold tracking-tight">
              {formatPrice(cart!.price)}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
});

Checkout.displayName = "Checkout";
