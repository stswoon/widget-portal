import express from 'express';
import { adminUrlFor } from './config.js';

export function readWidgetInstanceId(req) {
  const prefix = '/api/widget-instances/';
  const pathOnly = String(req.originalUrl || req.url || '').split('?')[0];
  const idx = pathOnly.indexOf(prefix);
  const raw = idx >= 0 ? pathOnly.slice(idx + prefix.length) : '';
  let id = raw;
  try {
    id = decodeURIComponent(raw);
  } catch {
    id = raw;
  }
  if (id.startsWith('site/')) {
    return `/${id}`;
  }
  return id;
}

export function createApp({ config, provider }) {
  const app = express();

  app.get('/api/meta', (_req, res) => {
    res.json({
      provider: config.cmsProvider,
      adminUrl: adminUrlFor(config),
    });
  });

  app.get('/api/pages', async (_req, res, next) => {
    try {
      const payload = await provider.getPages();
      res.json(payload);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/widget-instances/*', async (req, res, next) => {
    try {
      const id = readWidgetInstanceId(req);
      const payload = await provider.getWidgetInstance(id);
      res.json(payload);
    } catch (err) {
      next(err);
    }
  });

  app.use((err, _req, res, _next) => {
    const status = Number(err.status) || 502;
    res.status(status).json({ error: err.message || 'Upstream CMS error' });
  });

  return app;
}
