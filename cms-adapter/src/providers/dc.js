import {
  collectDescriptorUrls,
  mapItemJsonToPage,
  mapItemJsonToWidgetReference,
  normalizeStorePath,
} from '../mapper/dc-mapper.js';

function httpError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export function createDcProvider(config) {
  const engine = String(config.dcEngineUrl || 'http://localhost:8080').replace(/\/$/, '');
  const site = config.dcSite || 'nexus';

  async function engineJson(pathnameAndQuery) {
    const url = `${engine}${pathnameAndQuery}`;
    let response;
    try {
      response = await fetch(url, { signal: AbortSignal.timeout(20000) });
    } catch (err) {
      throw httpError(`DC Engine unreachable: ${err.cause?.message || err.message}`, 502);
    }
    if (!response.ok) {
      const status = response.status === 404 ? 404 : 502;
      throw httpError(`DC Engine returned ${response.status} for ${url}`, status);
    }
    return response.json();
  }

  function encodeParam(value) {
    return encodeURIComponent(value).replace(/%2F/gi, '/');
  }

  function itemQuery(storePath) {
    return `/api/1/site/content_store/item.json?url=${encodeParam(storePath)}&site=${encodeParam(site)}&flatten=true`;
  }

  return {
    async getPages() {
      const tree = await engineJson(
        `/api/1/site/content_store/tree.json?url=/site/website&depth=5&site=${encodeParam(site)}`
      );
      const urls = collectDescriptorUrls(tree);
      const pages = [];

      const results = await Promise.all(
        urls.map(async (storePath) => {
          try {
            const item = await engineJson(itemQuery(storePath));
            return mapItemJsonToPage(item);
          } catch (err) {
            if (err.status === 404) {
              return null;
            }
            throw err;
          }
        })
      );

      for (const page of results) {
        if (page) {
          pages.push(page);
        }
      }
      return { data: pages };
    },

    async getWidgetInstance(id) {
      const storePath = normalizeStorePath(id);
      const item = await engineJson(itemQuery(storePath));
      const ref = mapItemJsonToWidgetReference(item, storePath);
      if (!ref) {
        throw httpError(`Widget instance not found: ${storePath}`, 404);
      }
      return { data: ref };
    },
  };
}
