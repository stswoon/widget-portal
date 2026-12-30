import assert from "node:assert/strict";
import { hasWidgetComponent, isCmsWidgetReference } from "./cmsWidgetReference.util";

const shallowMenu = {
  id: 16,
  documentId: "t6vcqup1jbdiavtsnfy91zjm",
  createdAt: "2026-12-29T10:27:27.937Z",
  updatedAt: "2026-12-29T13:03:28.676Z",
  publishedAt: "2026-12-29T13:03:28.665Z",
  name: "nexus-menu",
  colSpan: 12
};

const fullMenu = {
  ...shallowMenu,
  widget: [{ __component: "widgets.menu-widget", menu: [{ title: "Каталог", url: "/portal/catalog" }] }]
};

assert.equal(isCmsWidgetReference(shallowMenu), true, "shallow widget-instance is a nested ref");
assert.equal(hasWidgetComponent(shallowMenu), false, "shallow ref has no widget to render");
assert.equal(isCmsWidgetReference(fullMenu), true, "hydrated widget-instance is a nested ref");
assert.equal(hasWidgetComponent(fullMenu), true, "hydrated ref can render");
assert.equal(
  isCmsWidgetReference({ brandMark: "N", brandTitle: "NEXUS" }),
  false,
  "header brand fields are not a widget ref"
);
assert.equal(
  isCmsWidgetReference({ name: ":id", id: 19, __component: "widgets.product-widget" }),
  false,
  "widget component with name is not a WidgetInstance"
);

console.log("cmsWidgetReference.util.test.ts ok");
