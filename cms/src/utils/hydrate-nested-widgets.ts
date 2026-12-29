import type { Core } from '@strapi/strapi';

const WIDGET_UID = 'api::widget-instance.widget-instance' as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/**
 * populate-deep puts each collectionName on an ignore list, so a nested
 * WidgetInstance (header.menuWidget) is returned as scalars only — no `widget`.
 */
function isShallowWidgetInstance(value: unknown): value is Record<string, unknown> {
  if (!isRecord(value) || Array.isArray(value)) {
    return false;
  }
  return (
    typeof value.name === 'string' &&
    typeof value.colSpan === 'number' &&
    typeof value.documentId === 'string' &&
    !Array.isArray(value.widget)
  );
}

export async function hydrateNestedWidgetInstances(
  strapi: Core.Strapi,
  node: unknown,
  cache = new Map<string, unknown>(),
  seen = new WeakSet<object>()
): Promise<void> {
  if (node == null || typeof node !== 'object') {
    return;
  }
  if (seen.has(node)) {
    return;
  }
  seen.add(node);

  if (Array.isArray(node)) {
    for (const item of node) {
      await hydrateNestedWidgetInstances(strapi, item, cache, seen);
    }
    return;
  }

  if (isShallowWidgetInstance(node)) {
    const documentId = node.documentId as string;
    if (!cache.has(documentId)) {
      const full = await strapi.documents(WIDGET_UID).findOne({
        documentId,
        populate: { widget: true },
      });
      cache.set(documentId, (full as { widget?: unknown } | null)?.widget ?? null);
    }
    const widget = cache.get(documentId);
    if (widget) {
      node.widget = widget;
    }
  }

  for (const value of Object.values(node)) {
    await hydrateNestedWidgetInstances(strapi, value, cache, seen);
  }
}
