import { PAGE_ENGINE_REGISTER } from "@/app-router-page-engine/PageEngineRegister";

import { Header } from "@/widgets/Header";
import { HeaderMenu } from "@/widgets/HeaderMenu";
import { HtmlWidget } from "@/widgets/HtmlWidget";
import { Splitter } from "@/widgets/Splitter";
import { Footer } from "@/widgets/Footer";
import { BreadcrumbWidget } from "@/widgets/BreadcrumbWidget";
import { StepsWidget } from "@/widgets/StepsWidget";
import { CtaStrip } from "@/widgets/CtaStrip";
import { ProductList } from "@/widgets/ProductList";
import { ProductDetails } from "@/widgets/ProductDetails";
import { Banner } from "@/widgets/Banner";
import { Checkout } from "@/widgets/Checkout";
import { CheckoutSummary } from "@/widgets/CheckoutSummary";
import { GenreMosaic } from "@/widgets/GenreMosaic";
import { FaqWidget } from "@/widgets/FaqWidget";

export const registerPageRenderWidgets = () => {
  PAGE_ENGINE_REGISTER.register("widgets.header-widget", Header);
  PAGE_ENGINE_REGISTER.register("widgets.menu-widget", HeaderMenu);
  PAGE_ENGINE_REGISTER.register("widgets.footer-widget", Footer);
  PAGE_ENGINE_REGISTER.register("widgets.html-widget", HtmlWidget);
  PAGE_ENGINE_REGISTER.register("widgets.splitter", Splitter);
  PAGE_ENGINE_REGISTER.register("widgets.breadcrumb-widget", BreadcrumbWidget);
  PAGE_ENGINE_REGISTER.register("widgets.steps-widget", StepsWidget);
  PAGE_ENGINE_REGISTER.register("widgets.cta-strip", CtaStrip);
  PAGE_ENGINE_REGISTER.register("widgets.product-list", ProductList);
  PAGE_ENGINE_REGISTER.register("widgets.product-widget", ProductDetails);
  PAGE_ENGINE_REGISTER.register("widgets.banner-widget", Banner);
  PAGE_ENGINE_REGISTER.register("widgets.checkout-widget", Checkout);
  PAGE_ENGINE_REGISTER.register("widgets.checkout-summary", CheckoutSummary);
  PAGE_ENGINE_REGISTER.register("widgets.genre-mosaic", GenreMosaic);
  PAGE_ENGINE_REGISTER.register("widgets.faq-widget", FaqWidget);
};
