import urlJoin from "url-join";

const SELF = "http://localhost:3400";

export const ROUTES = {
  products: `${SELF}/api/proxy/data/products`,
  genres: `${SELF}/api/proxy/data/genres`,
  defaultProductImg: "/default-product.png",
  productImg: (imgSrc: string) => urlJoin("/api/proxy/data", imgSrc),
  product: (id: string) => `${SELF}/api/proxy/data/products/${encodeURIComponent(id)}`,
  cmsPages: `${SELF}/api/proxy/cms/api/pages?pLevel`,
  cmsWidgetInstance: (documentId: string) =>
    `${SELF}/api/proxy/cms/api/widget-instances/${encodeURIComponent(documentId)}?pLevel`,
  postOrder: `/api/proxy/data/orders`,
  getOrder: (id: string) => `/api/proxy/data/orders/${id}`
};

const PORTAL_LINK = "/portal";

export const LINKS = {
  root: "/",
  portal: PORTAL_LINK,
  catalog: `${PORTAL_LINK}/catalog`,
  checkout: `${PORTAL_LINK}/checkout`,
  support: `${PORTAL_LINK}/support`,
  product: (id: string) => `${PORTAL_LINK}/product/${id}`
};
