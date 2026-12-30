import assert from 'node:assert/strict';
import { once } from 'node:events';
import { describe, it } from 'node:test';
import { createApp, readWidgetInstanceId } from '../src/app.js';

async function withServer(app, fn) {
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  try {
    await fn(port);
  } finally {
    server.close();
    await once(server, 'close');
  }
}

describe('readWidgetInstanceId', () => {
  it('decodes encodeURIComponent store paths and leading site/', () => {
    const encoded = encodeURIComponent('/site/components/widgets/nexus-header.xml');
    assert.equal(
      readWidgetInstanceId({ originalUrl: `/api/widget-instances/${encoded}?pLevel` }),
      '/site/components/widgets/nexus-header.xml'
    );
    assert.equal(
      readWidgetInstanceId({
        originalUrl: '/api/widget-instances/site/components/widgets/nexus-header.xml',
      }),
      '/site/components/widgets/nexus-header.xml'
    );
  });
});

describe('createApp routes', () => {
  it('GET /api/meta returns provider and adminUrl', async () => {
    const app = createApp({
      config: {
        cmsProvider: 'dc',
        dcStudioUrl: 'http://localhost:8081/studio',
        strapiUrl: 'http://localhost:3401',
      },
      provider: { getPages: async () => ({ data: [] }) },
    });
    await withServer(app, async (port) => {
      const res = await fetch(`http://127.0.0.1:${port}/api/meta`);
      assert.equal(res.status, 200);
      assert.deepEqual(await res.json(), {
        provider: 'dc',
        adminUrl: 'http://localhost:8081/studio',
      });
    });
  });

  it('GET /api/pages ignores unknown query and returns provider payload', async () => {
    const app = createApp({
      config: { cmsProvider: 'dc', dcStudioUrl: 'http://localhost:8081/studio' },
      provider: {
        getPages: async () => ({ data: [{ urlPattern: '/', contentZone: [] }] }),
      },
    });
    await withServer(app, async (port) => {
      const res = await fetch(`http://127.0.0.1:${port}/api/pages?pLevel`);
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.data[0].urlPattern, '/');
    });
  });

  it('GET /api/widget-instances/* passes decoded store path to provider', async () => {
    let received;
    const app = createApp({
      config: { cmsProvider: 'dc', dcStudioUrl: 'http://localhost:8081/studio' },
      provider: {
        getWidgetInstance: async (id) => {
          received = id;
          return { data: { name: 'nexus-header', documentId: id } };
        },
      },
    });
    await withServer(app, async (port) => {
      const id = encodeURIComponent('/site/components/widgets/nexus-header.xml');
      const res = await fetch(`http://127.0.0.1:${port}/api/widget-instances/${id}?pLevel`);
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(received, '/site/components/widgets/nexus-header.xml');
      assert.equal(body.data.name, 'nexus-header');
    });
  });

  it('returns 502 JSON { error } when provider throws', async () => {
    const app = createApp({
      config: { cmsProvider: 'dc', dcStudioUrl: 'http://localhost:8081/studio' },
      provider: {
        getPages: async () => {
          const err = new Error('DC Engine unreachable: fetch failed');
          err.status = 502;
          throw err;
        },
      },
    });
    await withServer(app, async (port) => {
      const res = await fetch(`http://127.0.0.1:${port}/api/pages`);
      assert.equal(res.status, 502);
      const body = await res.json();
      assert.equal(typeof body.error, 'string');
      assert.match(body.error, /DC Engine unreachable/);
    });
  });
});
