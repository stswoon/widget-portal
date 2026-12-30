#!/usr/bin/env node
/**
 * Seed NEXUS content types + instance XML into a running DC CMS Studio site.
 *
 *   node seed.mjs
 *
 * Env:
 *   STUDIO_URL     http://localhost:8090   (gateway http://localhost:8081 also works)
 *   DEPLOYER_URL   http://127.0.0.1:9191
 *   SITE           nexus
 *   STUDIO_USER    admin
 *   STUDIO_PASSWORD admin
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SITE = process.env.SITE || 'nexus';
const STUDIO_USER = process.env.STUDIO_USER || 'admin';
const STUDIO_PASSWORD = process.env.STUDIO_PASSWORD || 'admin';
const DEPLOYER_URL = (process.env.DEPLOYER_URL || 'http://127.0.0.1:9191').replace(/\/$/, '');
const TEMPLATE = 'ru.dc.cms.template.empty';
const SANDBOX = `/opt/cms/authoring/data/repos/sites/${SITE}/sandbox`;

function studioRoot(raw) {
  const u = (raw || 'http://localhost:8090').replace(/\/$/, '');
  return u.endsWith('/studio') ? u : `${u}/studio`;
}

let STUDIO = studioRoot(process.env.STUDIO_URL);
const FETCH_MS = Number(process.env.STUDIO_TIMEOUT_MS || 20000);

const cookies = {};
let xsrf = crypto.randomBytes(16).toString('hex');

function cookieHeader() {
  return Object.entries(cookies)
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

function ingestSetCookie(res) {
  const list =
    typeof res.headers.getSetCookie === 'function'
      ? res.headers.getSetCookie()
      : res.headers.get('set-cookie')
        ? [res.headers.get('set-cookie')]
        : [];
  for (const raw of list) {
    if (!raw) continue;
    for (const part of String(raw).split(/,(?=\s*[^;=]+=[^;,]*)/)) {
      const nv = part.split(';')[0].trim();
      const eq = nv.indexOf('=');
      if (eq > 0) cookies[nv.slice(0, eq)] = nv.slice(eq + 1);
    }
  }
  if (cookies['XSRF-TOKEN']) xsrf = cookies['XSRF-TOKEN'];
}

const basicAuth = Buffer.from(`${STUDIO_USER}:${STUDIO_PASSWORD}`).toString('base64');

function authHeaders(extra = {}) {
  cookies['XSRF-TOKEN'] = xsrf;
  return {
    Authorization: `Basic ${basicAuth}`,
    'X-XSRF-TOKEN': xsrf,
    Cookie: cookieHeader(),
    ...extra
  };
}

async function req(url, init = {}) {
  const timeoutMs = init.timeoutMs || FETCH_MS;
  const { timeoutMs: _ignored, ...rest } = init;
  const res = await fetch(url, {
    redirect: 'manual',
    signal: AbortSignal.timeout(timeoutMs),
    ...rest,
    headers: authHeaders(rest.headers)
  });
  ingestSetCookie(res);
  return res;
}

async function readBody(res) {
  const text = await res.text();
  try {
    return { text, json: JSON.parse(text) };
  } catch {
    return { text, json: null };
  }
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

function walkFiles(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, acc);
    else acc.push(full);
  }
  return acc;
}

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function localToStudio(abs) {
  const rel = toPosix(path.relative(ROOT, abs));
  if (rel.startsWith('content-types/')) return `/config/studio/content-types/${rel.slice('content-types/'.length)}`;
  if (rel.startsWith('templates/')) return `/${rel}`;
  if (rel.startsWith('content/widgets/')) return `/site/components/widgets/${rel.slice('content/widgets/'.length)}`;
  if (rel === 'content/pages/index.xml') return '/site/website/index.xml';
  if (rel.startsWith('content/pages/') && rel.endsWith('/index.xml')) {
    const folder = rel.slice('content/pages/'.length, -'/index.xml'.length);
    return `/site/website/${folder}/index.xml`;
  }
  return null;
}

function contentTypeFor(studioPath, xml) {
  if (studioPath.startsWith('/site/website/') && studioPath.endsWith('.xml')) return '/page/nexus';
  if (studioPath.startsWith('/site/components/') && studioPath.endsWith('.xml')) {
    const m = xml.match(/<content-type>([^<]+)<\/content-type>/);
    return m ? m[1] : '';
  }
  return '';
}

function collectPayloads() {
  const groups = { types: [], templates: [], widgets: [], pages: [] };
  for (const file of walkFiles(ROOT)) {
    const rel = toPosix(path.relative(ROOT, file));
    if (rel === 'seed.mjs' || rel === 'README.md' || rel.startsWith('_')) continue;
    const studioPath = localToStudio(file);
    if (!studioPath) continue;
    const body = fs.readFileSync(file);
    const item = { file, rel, studioPath, body, contentType: contentTypeFor(studioPath, body.toString('utf8')) };
    if (rel.startsWith('content-types/')) groups.types.push(item);
    else if (rel.startsWith('templates/')) groups.templates.push(item);
    else if (rel.startsWith('content/widgets/')) groups.widgets.push(item);
    else if (rel.startsWith('content/pages/')) groups.pages.push(item);
  }
  const order = (a, b) => a.studioPath.localeCompare(b.studioPath);
  groups.types.sort(order);
  groups.templates.sort(order);
  groups.widgets.sort(order);
  groups.pages.sort(order);
  return [...groups.types, ...groups.templates, ...groups.widgets, ...groups.pages];
}

async function loginAt(base) {
  // DC CMS replaced login.json with JWT; HTTP Basic works for Studio REST on this stack.
  const res = await req(`${base}/api/2/users/me`);
  if (!res.ok) {
    const { text } = await readBody(res);
    throw new Error(`users/me ${res.status}: ${text || res.statusText}`);
  }
  return res;
}

async function login() {
  const candidates = process.env.STUDIO_URL
    ? [STUDIO]
    : [STUDIO, studioRoot('http://localhost:8081')];
  let lastErr;
  for (const base of [...new Set(candidates)]) {
    try {
      await loginAt(base);
      STUDIO = base;
      console.log(`Authenticated to ${STUDIO} as ${STUDIO_USER} (HTTP Basic)`);
      return;
    } catch (err) {
      lastErr = err;
      console.warn(`Cannot use ${base}: ${err.cause?.code || err.message}`);
    }
  }
  fail(
    `Studio is not reachable at ${candidates.join(' or ')} (${lastErr?.cause?.code || lastErr?.message}).\n` +
      `Start the DC CMS stack (Studio :8090 / gateway :8081), then re-run: node seed.mjs`
  );
}

function siteIdsFrom(payload) {
  if (!payload) return [];
  const list = Array.isArray(payload)
    ? payload
    : payload.sites || payload.result || payload.items || payload.entities || [];
  return list
    .map((s) => (typeof s === 'string' ? s : s.siteId || s.site_id || s.id || s.name))
    .filter(Boolean);
}

async function listSites() {
  const urls = [
    `${STUDIO}/api/2/users/me/sites`,
    `${STUDIO}/api/1/services/api/1/site/get-per-user.json`,
    `${STUDIO}/api/2/sites`
  ];
  for (const url of urls) {
    const res = await req(url);
    if (!res.ok) continue;
    const { json } = await readBody(res);
    const ids = siteIdsFrom(json);
    if (ids.length || res.ok) return ids;
  }
  return [];
}

async function createSite() {
  console.log(`Creating site ${SITE} from template ${TEMPLATE}`);
  const attempts = [
    {
      url: `${STUDIO}/api/1/services/api/1/site/create.json`,
      body: { site_id: SITE, name: SITE, description: 'NEXUS gaming shop', template: TEMPLATE }
    },
    {
      url: `${STUDIO}/api/2/sites/create`,
      body: {
        siteId: SITE,
        name: SITE,
        description: 'NEXUS gaming shop',
        template: TEMPLATE,
        templateId: TEMPLATE
      }
    }
  ];
  let last = '';
  let created = false;
  for (const attempt of attempts) {
    const res = await req(attempt.url, {
      method: 'POST',
      timeoutMs: 180_000,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(attempt.body)
    });
    const { text, json } = await readBody(res);
    if (res.status === 409 || /already exists/i.test(text)) {
      console.log(`Site ${SITE} already exists`);
      return;
    }
    if (res.ok || res.status === 201) {
      created = true;
      break;
    }
    last = `${res.status} ${text || JSON.stringify(json)}`;
    console.warn(`Site create ${attempt.url} failed: ${last}`);
  }
  if (!created) fail(`Site create failed: ${last}`);
  const deadline = Date.now() + 180_000;
  while (Date.now() < deadline) {
    const ids = await listSites();
    if (ids.includes(SITE)) {
      console.log(`Site ${SITE} is ready`);
      return;
    }
    await new Promise((r) => setTimeout(r, 3000));
  }
  fail(`Timed out waiting for site ${SITE} after create`);
}

function writeContentUrl(studioPath, fileName, contentType) {
  const params = new URLSearchParams({
    site: SITE,
    site_id: SITE,
    path: studioPath,
    fileName,
    unlock: 'true',
    createFolders: 'true',
    phase: 'onSave'
  });
  if (contentType) params.set('contentType', contentType);
  return `${STUDIO}/api/1/services/api/1/content/write-content.json?${params}`;
}

async function writeOne(item) {
  const fileName = path.posix.basename(item.studioPath);
  const dirPath = path.posix.dirname(item.studioPath);
  const attempts = [
    { path: dirPath, contentType: item.contentType },
    { path: item.studioPath, contentType: item.contentType },
    { path: dirPath, contentType: '' },
    { path: item.studioPath, contentType: '' }
  ];
  let last = '';
  for (const attempt of attempts) {
    const url = writeContentUrl(attempt.path, fileName, attempt.contentType);
    const res = await req(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream' },
      body: item.body
    });
    if (res.ok) {
      console.log(`  wrote ${item.studioPath}`);
      return;
    }
    const { text } = await readBody(res);
    last = `${res.status} ${text}`;
    if (res.status === 401 || res.status === 403) fail(`write-content unauthorized for ${item.studioPath}: ${last}`);
  }
  throw new Error(`write-content failed for ${item.studioPath}: ${last}`);
}

function docker(args, opts = {}) {
  return execFileSync('docker', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts });
}

function findAuthoringContainer() {
  try {
    const names = docker(['ps', '--format', '{{.Names}}'])
      .trim()
      .split(/\r?\n/)
      .filter(Boolean);
    return (
      names.find((n) => /authoring-studio/i.test(n)) ||
      names.find((n) => /authoring-engine/i.test(n)) ||
      names.find((n) => /studio/i.test(n)) ||
      null
    );
  } catch {
    return null;
  }
}

function dockerFallback(items, reason) {
  console.warn(`Studio write-content failed (${reason}). Falling back to docker exec + git commit.`);
  const container = findAuthoringContainer();
  if (!container) {
    fail('No authoring-studio/engine container found. Files remain in dc-cms/; start Docker and retry.');
  }
  console.log(`Using container ${container}`);
  const dirs = [...new Set(items.map((i) => path.posix.dirname(`${SANDBOX}${i.studioPath}`)))];
  docker(['exec', container, 'mkdir', '-p', ...dirs]);
  for (const item of items) {
    const dest = `${container}:${SANDBOX}${item.studioPath}`;
    docker(['cp', item.file, dest]);
    console.log(`  docker cp ${item.rel} -> ${SANDBOX}${item.studioPath}`);
  }
  const script = [
    `cd '${SANDBOX}'`,
    'git add -A',
    'git -c user.email=seed@nexus.local -c user.name=seed diff --cached --quiet && echo NOOP || git -c user.email=seed@nexus.local -c user.name=seed commit -m "seed nexus content types and instance XML"'
  ].join(' && ');
  const out = docker(['exec', container, 'bash', '-lc', script]);
  if (out.trim()) console.log(out.trim());
}

async function deployPreview() {
  const url = `${DEPLOYER_URL}/api/1/target/deploy/preview/${SITE}`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reprocess_all_files: true })
    });
    const text = await res.text();
    if (!res.ok) {
      console.warn(`Deployer reindex returned ${res.status}: ${text}`);
      return;
    }
    console.log(`Deployer reindex preview/${SITE} ok`);
  } catch (err) {
    console.warn(`Deployer not reachable at ${DEPLOYER_URL} (${err.cause?.code || err.message})`);
  }
}

async function maybeClearCache() {
  const urls = [
    `${STUDIO}/api/1/services/api/1/site/sync-from-repo.json?site_id=${encodeURIComponent(SITE)}`,
    `${STUDIO}/api/2/configuration/${encodeURIComponent(SITE)}/clear_cache`
  ];
  for (const url of urls) {
    try {
      const res = await req(url, { method: url.includes('clear_cache') ? 'POST' : 'POST' });
      if (res.ok) console.log(`Studio cache/sync ok: ${url.split('/api/')[1]}`);
    } catch {
      /* optional */
    }
  }
}

async function main() {
  const items = collectPayloads();
  if (!items.length) fail('No content files found next to seed.mjs');
  console.log(`Prepared ${items.length} files for site ${SITE}`);

  await login();
  const existing = await listSites();
  if (existing.includes(SITE)) {
    console.log(`Site ${SITE} already exists`);
  } else {
    await createSite();
  }

  try {
    for (const item of items) await writeOne(item);
  } catch (err) {
    dockerFallback(items, err.message);
  }

  await maybeClearCache();
  await deployPreview();
  console.log('Seed complete');
}

main().catch((err) => fail(err.stack || err.message));
