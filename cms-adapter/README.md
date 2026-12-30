# cms-adapter

Express backend on **port 3403**. Maps Strapi or Digital Chief (Crafter) content to the portal `CmsPage` / `CmsWidgetReference` contract so React widget props stay identical.

## Start

```bash
cd cms-adapter
cp .env.example .env   # then set STRAPI_TOKEN if using Strapi
npm install
npm run cms-adapter:start
```

Listens on `0.0.0.0:3403` (override with `PORT`).

```bash
npm test
# or
npm run cms-adapter:test
```

## Switch CMS

| `CMS_PROVIDER` | Upstream | `GET /api/meta` adminUrl |
|---|---|---|
| `dc` (default) | `DC_ENGINE_URL` Engine content_store | `DC_STUDIO_URL` |
| `strapi` | `STRAPI_URL` `/api/pages?pLevel` | `STRAPI_URL` |

## Env

See `.env.example`. Engine preview tenant query is `site` (not `dcSite`).

## API

- `GET /api/pages` → `{ data: CmsPage[] }`
- `GET /api/widget-instances/*` → `{ data: CmsWidgetReference }` (id is Strapi `documentId` or DC store path; may be URL-encoded and contain slashes)
- `GET /api/meta` → `{ provider, adminUrl }`

If the upstream CMS is down, responses are `502 { "error": "..." }`.
