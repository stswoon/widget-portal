export interface CmsPageResponse {
  data: CmsPage[];
}

export interface CmsPage {
  /**
   * "/product/:id"
   */
  urlPattern: string;
  headerWidget?: CmsWidgetReference;
  footerWidget?: CmsWidgetReference;
  contentZone: CmsWidgetReference[];
}

export interface CmsWidgetReference {
  id?: number;
  documentId?: string;
  name: string;
  colSpan?: number;
  /**
   * Dynamic zone payload. Nested WidgetInstance relations are often returned
   * without this field (populate-deep skips a collection it already visited).
   */
  widget?: CmsWidget[];
}

export interface CmsWidget {
  /**
   *  "widgets.header-widget"
   */
  __component: string;

  /**
   * component props
   */
  [key: string]: unknown | CmsWidgetReference;
}
