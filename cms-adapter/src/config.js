import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(packageRoot, '.env') });

const rawProvider = String(process.env.CMS_PROVIDER || 'dc').trim().toLowerCase();

export const config = {
  port: Number(process.env.PORT) || 3403,
  cmsProvider: rawProvider === 'strapi' ? 'strapi' : 'dc',
  strapiUrl: process.env.STRAPI_URL || 'http://localhost:3401',
  strapiToken: process.env.STRAPI_TOKEN || '',
  dcEngineUrl: process.env.DC_ENGINE_URL || 'http://localhost:8080',
  dcSite: process.env.DC_SITE || 'nexus',
  dcStudioUrl: process.env.DC_STUDIO_URL || 'http://localhost:8081/studio',
};

export function adminUrlFor(cfg = config) {
  return cfg.cmsProvider === 'strapi' ? cfg.strapiUrl : cfg.dcStudioUrl;
}
