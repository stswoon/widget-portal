"use client";

import { FC, FormEvent, memo, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Gamepad2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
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
      <Empty className="taCheckout">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Gamepad2Icon />
          </EmptyMedia>
          <EmptyTitle>Корзина пуста</EmptyTitle>
          <EmptyDescription>Добавьте ключ с карточки игры, чтобы оформить заказ.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button render={<Link href={LINKS.catalog} />} nativeButton={false}>
            Перейти в каталог
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  if (order) {
    return (
      <Card className="taCheckout glass">
        <CardHeader>
          <CardTitle>Оплата прошла</CardTitle>
          <CardDescription>
            Ключ уже в вашем инвентаре. Сохраните его — повторно не показываем в этом мокапе.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Field>
            <FieldLabel htmlFor="key-code">Ваш ключ</FieldLabel>
            <InputGroup className="glass">
              <InputGroupInput id="key-code" readOnly value={order.key} />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  type="button"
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
          <Accordion>
            <AccordionItem value="activate">
              <AccordionTrigger>Как активировать</AccordionTrigger>
              <AccordionContent>
                Откройте {order.launcher}. Меню «Активировать продукт» → вставьте ключ. Регион:{" "}
                {order.region}. Издание: {order.edition}.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          <Button variant="link" render={<Link href={LINKS.portal} />} nativeButton={false}>
            Вернуться в магазин
          </Button>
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
    <div className="taCheckout flex flex-col gap-4">
      <h1 className="text-[clamp(1.8rem,4vw,2.4rem)] font-extrabold tracking-tight">Оформление заказа</h1>
      <div className="grid grid-cols-1 gap-4 min-[901px]:grid-cols-12">
        <div className="min-[901px]:col-span-7">
          <Card className="glass">
            <CardHeader>
              <CardTitle>Доставка на почту</CardTitle>
              <CardDescription>Физической доставки нет — только цифровой код.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onPay}>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="email">Email</FieldLabel>
                    <Input
                      id="email"
                      type="email"
                      required
                      placeholder="you@mail.ru"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Способ оплаты</FieldLabel>
                    <ToggleGroup
                      value={[pay]}
                      onValueChange={(value) => value[0] && setPay(value[0])}
                      spacing={2}
                      variant="outline"
                    >
                      {methods.map((method) => (
                        <ToggleGroupItem key={method.id} value={method.id}>
                          {method.label}
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  </Field>
                  <Button className="bg-cta" type="submit" disabled={submitting}>
                    {submitting ? <Spinner data-icon="inline-start" /> : null}
                    Оплатить {formatPrice(cart!.price)}
                  </Button>
                </FieldGroup>
              </form>
            </CardContent>
          </Card>
        </div>
        <div className="min-[901px]:col-span-5">
          <Card className="glass">
            <CardHeader>
              <CardTitle>Заказ</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolveAssetUrl(cart!.img)}
                  alt=""
                  className="size-20 rounded-lg object-cover"
                />
                <div className="flex flex-col gap-1">
                  <strong>{cart!.name}</strong>
                  <span className="text-muted-foreground text-sm">
                    {cart!.launcher} · {cart!.region} · {cart!.edition}
                  </span>
                </div>
              </div>
              <p className="text-2xl font-extrabold">{formatPrice(cart!.price)}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
});

Checkout.displayName = "Checkout";
