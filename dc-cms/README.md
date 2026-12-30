# DC CMS NEXUS seed

Git XML content types + instance content for Digital Chief CMS (Crafter fork). Mirrors the Strapi NEXUS pages/widgets.

## Run seed

Studio must be up (`http://localhost:8090/studio` or gateway `http://localhost:8081/studio`). Login `admin` / `admin`.

```powershell
cd D:\work\_workcode\proto\gaming-shop\widget-portal\dc-cms
node seed.mjs
```

Env overrides: `STUDIO_URL` (default `http://localhost:8090`), `DEPLOYER_URL` (`http://127.0.0.1:9191`), `SITE` (`nexus`), `STUDIO_USER`, `STUDIO_PASSWORD`.

The script authenticates with HTTP Basic (`admin`/`admin` — DC CMS replaced `login.json` with JWT), creates site `nexus` from template `ru.dc.cms.template.empty` if missing, writes types → templates → widgets → pages via Studio `write-content`, then asks Deployer to reindex `preview/nexus`. Idempotent (overwrites). If Studio is down, files in this folder are still the source of truth.

Studio preview (`/studio/preview#/?page=/&site=nexus`) needs the page FTL to call `<@cms.body_bottom/>` so Experience Builder can handshake. Empty stub templates produce HTTP 200 with an empty body and the UI error *Communication with the preview application was interrupted*.
