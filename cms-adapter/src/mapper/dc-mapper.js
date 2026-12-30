const NEXUS_PAGE_TYPE = '/page/nexus';
const COMPONENT_PREFIX = '/component/';

const SYSTEM_KEYS = new Set([
  'content-type',
  'display-template',
  'no-template-required',
  'merge-strategy',
  'objectId',
  'objectGroupId',
  'file-name',
  'folder-name',
  'internal-name',
  'createdDate',
  'createdDate_dt',
  'lastModifiedDate',
  'lastModifiedDate_dt',
  'disabled',
  'placeInNav',
  'navLabel',
  'orderDefault_f',
]);

const SUFFIXES = [
  ['_html', 'html'],
  ['_dt', 'dt'],
  ['_s', 's'],
  ['_t', 't'],
  ['_i', 'i'],
  ['_f', 'f'],
  ['_b', 'b'],
  ['_o', 'o'],
];

export function toNumber(value, fallback) {
  if (value == null || value === '') {
    return fallback;
  }
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function toBoolean(value) {
  if (typeof value === 'boolean') {
    return value;
  }
  if (value === 'true' || value === '1' || value === 'on') {
    return true;
  }
  if (value === 'false' || value === '0' || value === 'off' || value === '') {
    return false;
  }
  return Boolean(value);
}

function splitSuffix(key) {
  for (const [suffix, kind] of SUFFIXES) {
    if (key.endsWith(suffix) && key.length > suffix.length) {
      return { name: key.slice(0, -suffix.length), kind };
    }
  }
  return { name: key, kind: null };
}

export function contentTypeToWidgetName(contentType) {
  if (typeof contentType !== 'string' || !contentType.startsWith(COMPONENT_PREFIX)) {
    return undefined;
  }
  return `widgets.${contentType.slice(COMPONENT_PREFIX.length)}`;
}

export function isWidgetInclude(item) {
  if (item == null || typeof item !== 'object' || Array.isArray(item)) {
    return false;
  }
  return (
    typeof item.key === 'string' ||
    typeof item.include === 'string' ||
    (item.component != null && typeof item.component === 'object')
  );
}

export function asItemArray(node) {
  if (node == null || node === '') {
    return [];
  }
  if (Array.isArray(node)) {
    return node;
  }
  if (typeof node !== 'object') {
    return [];
  }
  if (Object.prototype.hasOwnProperty.call(node, 'item')) {
    const item = node.item;
    if (item == null || item === '') {
      return [];
    }
    return Array.isArray(item) ? item : [item];
  }
  if (isWidgetInclude(node)) {
    return [node];
  }
  return [];
}

export function normalizeStorePath(id) {
  if (typeof id !== 'string') {
    return id;
  }
  const trimmed = id.trim();
  if (trimmed.startsWith('site/')) {
    return `/${trimmed}`;
  }
  return trimmed;
}

function isValueOnlyRow(row) {
  if (typeof row === 'string' || typeof row === 'number') {
    return true;
  }
  if (row == null || typeof row !== 'object' || Array.isArray(row)) {
    return false;
  }
  const keys = Object.keys(row);
  return keys.length === 1 && keys[0] === 'value';
}

function mapRepeatingOrSelector(value) {
  const items = asItemArray(value);
  if (items.length === 0) {
    return [];
  }

  if (items.some(isWidgetInclude)) {
    const refs = items.map(mapSelectorItemToReference).filter(Boolean);
    if (refs.length === 0) {
      return undefined;
    }
    return refs.length === 1 ? refs[0] : refs;
  }

  const mapped = items.map((item) => {
    if (item == null || typeof item !== 'object' || Array.isArray(item)) {
      return item;
    }
    return stripObject(item);
  });

  if (mapped.length > 0 && mapped.every(isValueOnlyRow)) {
    return mapped.map((row) =>
      row != null && typeof row === 'object' && !Array.isArray(row) ? row.value : row
    );
  }

  return mapped;
}

function stripObject(obj) {
  const out = {};
  for (const [key, raw] of Object.entries(obj)) {
    if (SYSTEM_KEYS.has(key)) {
      continue;
    }
    if (raw == null) {
      continue;
    }
    if (raw === '') {
      continue;
    }

    const { name, kind } = splitSuffix(key);
    let value;
    if (kind === 'o') {
      value = mapRepeatingOrSelector(raw);
    } else if (kind === 'i' || kind === 'f') {
      value = toNumber(raw);
      if (value === undefined) {
        continue;
      }
    } else if (kind === 'b') {
      value = toBoolean(raw);
    } else {
      value = raw;
    }

    if (value === undefined) {
      continue;
    }
    out[name] = value;
  }
  return out;
}

export function mapComponentProps(component) {
  const props = stripObject(component);
  if (Object.prototype.hasOwnProperty.call(props, 'productName')) {
    props.name = props.productName;
    delete props.productName;
  } else {
    delete props.name;
  }
  delete props.colSpan;
  return props;
}

export function mapComponentToWidget(component) {
  if (component == null || typeof component !== 'object') {
    return null;
  }
  const __component = contentTypeToWidgetName(component['content-type']);
  const props = mapComponentProps(component);
  if (!__component) {
    return Object.keys(props).length > 0 ? props : null;
  }
  return { __component, ...props };
}

export function mapSelectorItemToReference(item) {
  if (item == null || typeof item !== 'object') {
    return null;
  }
  const component = item.component && typeof item.component === 'object' ? item.component : null;
  const documentId = item.key || item.include || undefined;
  const name =
    (component && (component.name_s || component['internal-name'])) ||
    item.value ||
    '';
  const colSpan = toNumber(component?.colSpan_i, 12) ?? 12;
  const ref = { name, colSpan };
  if (documentId) {
    ref.documentId = documentId;
  }
  if (component) {
    const widget = mapComponentToWidget(component);
    if (widget) {
      ref.widget = [widget];
    }
  }
  return ref;
}

export function mapPageDescriptor(page) {
  if (page == null || typeof page !== 'object') {
    return null;
  }
  if (page['content-type'] !== NEXUS_PAGE_TYPE) {
    return null;
  }
  const urlPattern = page.urlPattern_s;
  if (typeof urlPattern !== 'string' || urlPattern.length === 0) {
    return null;
  }

  const headerItems = asItemArray(page.headerWidget_o)
    .map(mapSelectorItemToReference)
    .filter(Boolean);
  const footerItems = asItemArray(page.footerWidget_o)
    .map(mapSelectorItemToReference)
    .filter(Boolean);
  const contentZone = asItemArray(page.contentZone_o)
    .map(mapSelectorItemToReference)
    .filter(Boolean);

  const cmsPage = { urlPattern, contentZone };
  if (headerItems[0]) {
    cmsPage.headerWidget = headerItems[0];
  }
  if (footerItems[0]) {
    cmsPage.footerWidget = footerItems[0];
  }
  return cmsPage;
}

export function mapItemJsonToPage(itemJson) {
  const page = itemJson?.descriptorDom?.page ?? itemJson?.page;
  return mapPageDescriptor(page);
}

export function mapComponentToReference(component, { documentId, value } = {}) {
  if (component == null || typeof component !== 'object') {
    return null;
  }
  const name = component.name_s || component['internal-name'] || value || '';
  const colSpan = toNumber(component.colSpan_i, 12) ?? 12;
  const ref = { name, colSpan };
  if (documentId) {
    ref.documentId = documentId;
  }
  const widget = mapComponentToWidget(component);
  if (widget) {
    ref.widget = [widget];
  }
  return ref;
}

export function mapItemJsonToWidgetReference(itemJson, fallbackId) {
  const component =
    itemJson?.descriptorDom?.component ??
    itemJson?.component ??
    (itemJson?.descriptorDom?.page ? null : itemJson);
  if (component == null || typeof component !== 'object' || Array.isArray(component)) {
    return null;
  }
  if (!component['content-type'] && !component.name_s && fallbackId == null) {
    return null;
  }
  const documentId = itemJson?.url || itemJson?.descriptorUrl || fallbackId;
  return mapComponentToReference(component, {
    documentId,
    value: itemJson?.name,
  });
}

function isPageDescriptorNode(node) {
  if (node == null || typeof node !== 'object') {
    return false;
  }
  if (node.folder === true) {
    return false;
  }
  const url = node.descriptorUrl || node.url;
  if (typeof url !== 'string' || !url.toLowerCase().endsWith('.xml')) {
    return false;
  }
  const base = url.split('/').pop() || '';
  if (
    base.includes('level-descriptor') ||
    base.endsWith('.level.xml') ||
    base.endsWith('.meta.xml')
  ) {
    return false;
  }
  return true;
}

export function collectDescriptorUrls(tree) {
  const urls = [];
  const seen = new Set();

  function walk(node) {
    if (node == null) {
      return;
    }
    const nodes = Array.isArray(node) ? node : [node];
    for (const child of nodes) {
      if (child == null || typeof child !== 'object') {
        continue;
      }
      if (isPageDescriptorNode(child)) {
        const url = child.descriptorUrl || child.url;
        if (!seen.has(url)) {
          seen.add(url);
          urls.push(url);
        }
      }
      if (child.children) {
        walk(child.children);
      }
    }
  }

  walk(tree);
  return urls;
}
