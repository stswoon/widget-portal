import type { Core } from '@strapi/strapi';

const PAGE_UID = 'api::page.page';

/** urlPattern, then header, footer, content — each full width, stacked (no 2-col wrap). */
const PAGE_EDIT_LAYOUT = [
  [{ name: 'urlPattern', size: 12 }],
  [{ name: 'headerWidget', size: 12 }],
  [{ name: 'footerWidget', size: 12 }],
  [{ name: 'contentZone', size: 12 }],
];

function sameEditLayout(current: unknown): boolean {
  return JSON.stringify(current) === JSON.stringify(PAGE_EDIT_LAYOUT);
}

export async function configurePageLayout(strapi: Core.Strapi) {
  const contentType = strapi.contentTypes[PAGE_UID];
  if (!contentType) {
    strapi.log.warn('[page-layout] api::page.page not found');
    return;
  }

  const service = strapi.plugin('content-manager').service('content-types');
  const current = await service.findConfiguration(contentType);

  if (sameEditLayout(current.layouts?.edit)) {
    return;
  }

  await service.updateConfiguration(contentType, {
    settings: current.settings,
    metadatas: current.metadatas,
    layouts: {
      ...current.layouts,
      edit: PAGE_EDIT_LAYOUT,
    },
  });

  strapi.log.info('[page-layout] Content Manager edit view: header, footer, content stacked');
}
