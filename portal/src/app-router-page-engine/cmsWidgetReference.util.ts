import type { CmsWidgetReference } from "./PageEngine.model";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Nested WidgetInstance relations come back from populate-deep without `widget`
 * when the same collection already appears higher in the tree (page → header → menu).
 * Detect both a full reference and that shallow Strapi shape.
 */
export function isCmsWidgetReference(value: unknown): value is CmsWidgetReference {
  if (!isRecord(value) || typeof value.name !== "string") {
    return false;
  }
  if (Array.isArray(value.widget)) {
    return true;
  }
  return typeof value.colSpan === "number" && ("documentId" in value || "id" in value);
}

export function hasWidgetComponent(
  ref: Pick<CmsWidgetReference, "widget"> | null | undefined
): ref is CmsWidgetReference & { widget: NonNullable<CmsWidgetReference["widget"]> } {
  return Array.isArray(ref?.widget) && ref.widget[0] != null;
}
