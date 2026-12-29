// @ts-nocheck — mixed dynamic-zone seed payloads do not match generated Input<> unions
import type { Core } from '@strapi/strapi';

const PAGE_UID = 'api::page.page' as const;
const WIDGET_UID = 'api::widget-instance.widget-instance' as const;

const NEXUS_URLS = ['/', '/catalog', '/product/:id', '/checkout', '/support'] as const;

const NAMES = {
  menu: 'nexus-menu',
  header: 'nexus-header',
  footer: 'nexus-footer',
  homeBanner: 'nexus-home-banner',
  homeFeatured: 'nexus-home-featured',
  homeGenres: 'nexus-home-genres',
  homeStepEdition: 'nexus-home-step-edition',
  homeStepLauncher: 'nexus-home-step-launcher',
  homeStepActivate: 'nexus-home-step-activate',
  homeCta: 'nexus-home-cta',
  catalogBreadcrumb: 'nexus-catalog-breadcrumb',
  catalogHeading: 'nexus-catalog-heading',
  catalogList: 'nexus-catalog-list',
  productBreadcrumb: 'nexus-product-breadcrumb',
  productDetails: 'nexus-product-details',
  checkoutBreadcrumb: 'nexus-checkout-breadcrumb',
  checkoutHeading: 'nexus-checkout-heading',
  checkout: 'nexus-checkout',
  checkoutSummary: 'nexus-checkout-summary',
  supportBreadcrumb: 'nexus-support-breadcrumb',
  supportLead: 'nexus-support-lead',
  supportFaq: 'nexus-support-faq',
} as const;

const NEXUS_WIDGET_NAMES = new Set<string>(Object.values(NAMES));

type WidgetInput = {
  name: string;
  colSpan?: number;
  widget: Array<Record<string, unknown> & { __component: string }>;
};

// Strapi generated Input<> types are too narrow for mixed dynamic-zone seed payloads.
type SeedData = Record<string, unknown>;

function relSet(documentIds: string | string[]) {
  const ids = Array.isArray(documentIds) ? documentIds : [documentIds];
  return { set: ids.map((documentId) => ({ documentId })) };
}

async function ensurePublicPermissions(strapi: Core.Strapi) {
  const publicRole = await strapi.db
    .query('plugin::users-permissions.role')
    .findOne({ where: { type: 'public' } });

  if (!publicRole) {
    strapi.log.warn('[nexus-seed] public role not found, skip permissions');
    return;
  }

  const actions = [
    'api::page.page.find',
    'api::page.page.findOne',
    'api::widget-instance.widget-instance.find',
    'api::widget-instance.widget-instance.findOne',
  ];

  for (const action of actions) {
    const existing = await strapi.db
      .query('plugin::users-permissions.permission')
      .findOne({ where: { action, role: { id: publicRole.id } } });

    if (!existing) {
      await strapi.db.query('plugin::users-permissions.permission').create({
        data: { action, role: publicRole.id },
      });
    }
  }
}

async function upsertWidget(strapi: Core.Strapi, input: WidgetInput) {
  const colSpan = input.colSpan ?? 12;
  const existing = await strapi.documents(WIDGET_UID).findFirst({
    filters: { name: { $eq: input.name } },
  });

  const data = {
    name: input.name,
    colSpan,
    widget: input.widget,
  };

  const saved = existing
    ? await strapi.documents(WIDGET_UID).update({
        documentId: existing.documentId,
        data: data as SeedData,
      })
    : await strapi.documents(WIDGET_UID).create({ data: data as SeedData });

  strapi.log.info(`[nexus-seed] widget ${input.name} (${existing ? 'update' : 'create'})`);
  return saved;
}

async function upsertPage(
  strapi: Core.Strapi,
  input: {
    urlPattern: string;
    headerDocumentId: string;
    footerDocumentId: string;
    contentDocumentIds: string[];
  }
) {
  const existing = await strapi.documents(PAGE_UID).findFirst({
    filters: { urlPattern: { $eq: input.urlPattern } },
  });

  const data = {
    urlPattern: input.urlPattern,
    headerWidget: relSet(input.headerDocumentId),
    footerWidget: relSet(input.footerDocumentId),
    contentZone: relSet(input.contentDocumentIds),
  };

  const saved = existing
    ? await strapi.documents(PAGE_UID).update({
        documentId: existing.documentId,
        data: data as SeedData,
      })
    : await strapi.documents(PAGE_UID).create({ data: data as SeedData });

  strapi.log.info(`[nexus-seed] page ${input.urlPattern} (${existing ? 'update' : 'create'})`);
  return saved;
}

async function deleteLeftoverPages(strapi: Core.Strapi) {
  const leftovers = await strapi.documents(PAGE_UID).findMany({
    filters: { urlPattern: { $notIn: [...NEXUS_URLS] } },
    limit: 1000,
  });

  for (const page of leftovers) {
    await strapi.documents(PAGE_UID).delete({ documentId: page.documentId });
    strapi.log.info(`[nexus-seed] deleted leftover page ${page.urlPattern}`);
  }
}

async function deleteLeftoverWidgets(strapi: Core.Strapi) {
  for (let pass = 0; pass < 2; pass += 1) {
    const leftover = (await strapi.documents(WIDGET_UID).findMany({ limit: 1000 })).filter(
      (widget) => !NEXUS_WIDGET_NAMES.has(widget.name)
    );

    for (const widget of leftover) {
      try {
        await strapi.documents(WIDGET_UID).delete({ documentId: widget.documentId });
        strapi.log.info(`[nexus-seed] deleted leftover widget ${widget.name}`);
      } catch (error) {
        if (pass === 1) {
          strapi.log.warn(`[nexus-seed] could not delete widget ${widget.name}`);
          strapi.log.warn(error);
        }
      }
    }
  }
}

export async function seedNexus(strapi: Core.Strapi) {
  strapi.log.info('[nexus-seed] starting NEXUS pages upsert');
  await ensurePublicPermissions(strapi);

  const menu = await upsertWidget(strapi, {
    name: NAMES.menu,
    widget: [
      {
        __component: 'widgets.menu-widget',
        menu: [
          { title: 'Главная', url: '/portal' },
          { title: 'Каталог', url: '/portal/catalog' },
          { title: 'Поддержка', url: '/portal/support' },
        ],
      },
    ],
  });

  const header = await upsertWidget(strapi, {
    name: NAMES.header,
    widget: [
      {
        __component: 'widgets.header-widget',
        menuWidget: { set: [{ documentId: menu.documentId }] },
        brandMark: 'N',
        brandTitle: 'NEXUS',
        brandTagline: 'digital store',
        brandHref: '/portal',
      },
    ],
  });

  const footer = await upsertWidget(strapi, {
    name: NAMES.footer,
    widget: [
      {
        __component: 'widgets.footer-widget',
        blurb: 'Ключи игр с мгновенной выдачей. Лицензия остаётся в вашем лаунчере.',
        columns: [
          {
            title: 'Магазин',
            links: [
              { label: 'Каталог ключей', href: '/portal/catalog' },
              { label: 'Главная', href: '/portal' },
            ],
          },
          {
            title: 'Помощь',
            links: [
              { label: 'FAQ и активация', href: '/portal/support' },
              { label: 'shop@nexus.local', href: 'mailto:shop@nexus.local' },
            ],
          },
        ],
      },
    ],
  });

  const homeBanner = await upsertWidget(strapi, {
    name: NAMES.homeBanner,
    widget: [
      {
        __component: 'widgets.banner-widget',
        image: '/img/banner.jpg',
        kicker: 'Магазин ключей',
        title: 'Игра остаётся у тебя',
        text: 'Цифровые ключи для Steam, Epic, Ubisoft и Rockstar. Оплатил — активировал в своём лаунчере.',
        ctaLabel: 'Открыть каталог',
        ctaHref: '/portal/catalog',
        searchEnabled: true,
      },
    ],
  });

  const homeFeatured = await upsertWidget(strapi, {
    name: NAMES.homeFeatured,
    widget: [
      {
        __component: 'widgets.product-list',
        title: 'Сейчас в фокусе',
        source: 'featured',
        limit: 4,
        cardColSpan: 3,
        showSearch: false,
        showFilters: false,
        showSort: false,
      },
    ],
  });

  const homeGenres = await upsertWidget(strapi, {
    name: NAMES.homeGenres,
    widget: [
      {
        __component: 'widgets.genre-mosaic',
        title: 'Жанры',
        hrefTemplate: '/portal/catalog?genre=:id',
      },
    ],
  });

  const homeStepEdition = await upsertWidget(strapi, {
    name: NAMES.homeStepEdition,
    colSpan: 4,
    widget: [
      {
        __component: 'widgets.steps-widget',
        title: 'Выбери издание',
        text: 'Сравни цены и регион активации до оплаты. Доставки нет — только код.',
        emoji: '🪙',
      },
    ],
  });

  const homeStepLauncher = await upsertWidget(strapi, {
    name: NAMES.homeStepLauncher,
    colSpan: 4,
    widget: [
      {
        __component: 'widgets.steps-widget',
        title: 'Свой лаунчер',
        text: 'Steam, Epic, Ubisoft Connect или Rockstar. Ключ привязывается к тебе.',
        emoji: '🎮',
      },
    ],
  });

  const homeStepActivate = await upsertWidget(strapi, {
    name: NAMES.homeStepActivate,
    colSpan: 4,
    widget: [
      {
        __component: 'widgets.steps-widget',
        title: 'Активируй сразу',
        text: 'После оплаты копируешь ключ и вставляешь в лаунчер. Готово.',
        emoji: '⚡',
      },
    ],
  });

  const homeCta = await upsertWidget(strapi, {
    name: NAMES.homeCta,
    widget: [
      {
        __component: 'widgets.cta-strip',
        title: '18+ игр в каталоге',
        text: 'Листай, фильтруй по жанру, покупай ключ.',
        ctaLabel: 'Перейти в каталог',
        ctaHref: '/portal/catalog',
      },
    ],
  });

  const catalogBreadcrumb = await upsertWidget(strapi, {
    name: NAMES.catalogBreadcrumb,
    widget: [
      {
        __component: 'widgets.breadcrumb-widget',
        items: [
          { label: 'Главная', href: '/portal' },
          { label: 'Каталог' },
        ],
      },
    ],
  });

  const catalogHeading = await upsertWidget(strapi, {
    name: NAMES.catalogHeading,
    widget: [
      {
        __component: 'widgets.html-widget',
        content: '# Купить ключи игр для ПК',
      },
    ],
  });

  const catalogList = await upsertWidget(strapi, {
    name: NAMES.catalogList,
    widget: [
      {
        __component: 'widgets.product-list',
        title: 'Игры',
        source: 'catalog',
        pageSize: 9,
        cardColSpan: 4,
        showSearch: true,
        showFilters: true,
        showSort: true,
      },
    ],
  });

  const productBreadcrumb = await upsertWidget(strapi, {
    name: NAMES.productBreadcrumb,
    widget: [
      {
        __component: 'widgets.breadcrumb-widget',
        items: [
          { label: 'Главная', href: '/portal' },
          { label: 'Каталог', href: '/portal/catalog' },
          { label: 'Игра' },
        ],
      },
    ],
  });

  const productDetails = await upsertWidget(strapi, {
    name: NAMES.productDetails,
    widget: [
      {
        __component: 'widgets.product-widget',
        name: ':id',
      },
    ],
  });

  const checkoutBreadcrumb = await upsertWidget(strapi, {
    name: NAMES.checkoutBreadcrumb,
    widget: [
      {
        __component: 'widgets.breadcrumb-widget',
        items: [
          { label: 'Главная', href: '/portal' },
          { label: 'Оформление' },
        ],
      },
    ],
  });

  const checkoutHeading = await upsertWidget(strapi, {
    name: NAMES.checkoutHeading,
    widget: [
      {
        __component: 'widgets.html-widget',
        content: '# Оформление заказа',
      },
    ],
  });

  const checkout = await upsertWidget(strapi, {
    name: NAMES.checkout,
    colSpan: 8,
    widget: [
      {
        __component: 'widgets.checkout-widget',
        emailPrefill: 'demo@nexus.local',
        payMethods: ['card', 'sbp'],
      },
    ],
  });

  const checkoutSummary = await upsertWidget(strapi, {
    name: NAMES.checkoutSummary,
    colSpan: 4,
    widget: [
      {
        __component: 'widgets.checkout-summary',
        title: 'Заказ',
      },
    ],
  });

  const supportBreadcrumb = await upsertWidget(strapi, {
    name: NAMES.supportBreadcrumb,
    widget: [
      {
        __component: 'widgets.breadcrumb-widget',
        items: [
          { label: 'Главная', href: '/portal' },
          { label: 'Поддержка' },
        ],
      },
    ],
  });

  const supportLead = await upsertWidget(strapi, {
    name: NAMES.supportLead,
    widget: [
      {
        __component: 'widgets.html-widget',
        content:
          '# Поддержка\n\nКак устроены ключи, регионы и активация. Кабинета нет — после оплаты код сразу на экране.',
      },
    ],
  });

  const supportFaq = await upsertWidget(strapi, {
    name: NAMES.supportFaq,
    widget: [
      {
        __component: 'widgets.faq-widget',
        multiOpen: true,
        items: [
          {
            question: 'Что такое цифровой ключ?',
            answer:
              'Это код активации для лаунчера. После оплаты копируете его и активируете в Steam, Epic, Ubisoft или Rockstar — игра появляется в вашей библиотеке.',
          },
          {
            question: 'Как выбрать регион активации?',
            answer:
              'Смотрите чип региона на карточке товара. RU+CIS обычно для аккаунтов, созданных в этом регионе.',
          },
          {
            question: 'Можно ли купить ключ в подарок?',
            answer:
              'Да. После оплаты копируете ключ и отправляете человеку сами — регистрация не нужна.',
          },
          {
            question: 'Как активировать ключ в Steam?',
            answer:
              'Клиент Steam → «Игры» → «Активировать через Steam…» → вставьте ключ. Регион должен совпадать с регионом аккаунта.',
          },
          {
            question: 'Что делать, если ключ не подошёл?',
            answer:
              'Напишите на shop@nexus.local с номером заказа и скрином ошибки лаунчера. В мокапе это заглушка.',
          },
        ],
      },
    ],
  });

  const chrome = {
    headerDocumentId: header.documentId,
    footerDocumentId: footer.documentId,
  };

  await upsertPage(strapi, {
    urlPattern: '/',
    ...chrome,
    contentDocumentIds: [
      homeBanner.documentId,
      homeFeatured.documentId,
      homeGenres.documentId,
      homeStepEdition.documentId,
      homeStepLauncher.documentId,
      homeStepActivate.documentId,
      homeCta.documentId,
    ],
  });

  await upsertPage(strapi, {
    urlPattern: '/catalog',
    ...chrome,
    contentDocumentIds: [
      catalogBreadcrumb.documentId,
      catalogHeading.documentId,
      catalogList.documentId,
    ],
  });

  await upsertPage(strapi, {
    urlPattern: '/product/:id',
    ...chrome,
    contentDocumentIds: [productBreadcrumb.documentId, productDetails.documentId],
  });

  await upsertPage(strapi, {
    urlPattern: '/checkout',
    ...chrome,
    contentDocumentIds: [
      checkoutBreadcrumb.documentId,
      checkoutHeading.documentId,
      checkout.documentId,
      checkoutSummary.documentId,
    ],
  });

  await upsertPage(strapi, {
    urlPattern: '/support',
    ...chrome,
    contentDocumentIds: [
      supportBreadcrumb.documentId,
      supportLead.documentId,
      supportFaq.documentId,
    ],
  });

  await deleteLeftoverPages(strapi);
  await deleteLeftoverWidgets(strapi);

  strapi.log.info('[nexus-seed] done');
}
