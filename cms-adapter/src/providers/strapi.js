function httpError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export function createStrapiProvider(config) {
  const base = String(config.strapiUrl || 'http://localhost:3401').replace(/\/$/, '');
  const headers = {};
  if (config.strapiToken) {
    headers.Authorization = `Bearer ${config.strapiToken}`;
  }

  async function strapiGet(path) {
    const url = `${base}${path}`;
    let response;
    try {
      response = await fetch(url, { headers, signal: AbortSignal.timeout(20000) });
    } catch (err) {
      throw httpError(`Strapi unreachable: ${err.cause?.message || err.message}`, 502);
    }
    if (!response.ok) {
      const status = response.status >= 500 ? 502 : response.status;
      throw httpError(`Strapi returned ${response.status} for ${url}`, status);
    }
    return response.json();
  }

  return {
    async getPages() {
      const json = await strapiGet('/api/pages?pLevel');
      if (json && Array.isArray(json.data)) {
        return json;
      }
      if (Array.isArray(json)) {
        return { data: json };
      }
      return json;
    },

    async getWidgetInstance(id) {
      return strapiGet(`/api/widget-instances/${encodeURIComponent(id)}?pLevel`);
    },
  };
}
