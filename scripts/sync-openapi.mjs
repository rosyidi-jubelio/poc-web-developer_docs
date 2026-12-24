#!/usr/bin/env node
// Prepares the OpenAPI spec for the site.
//
//   npm run sync:spec     (runs before start and build)
//     Reads the committed copy openapi/openapi.yaml and writes everything derived from it to
//     spec/ (gitignored):
//       operations/        one spec per operation, for its API page
//       pages.json         the API pages and sidebar folders (see scripts/api-modules.mjs)
//       scopes.json        every scope with its endpoints, for the Scopes page
//       testing-tool.json  the endpoints of the API testing tool
//
//   npm run update:spec   (run by hand when the source spec changes, then commit)
//     Pulls the spec from its source of truth, makes it public-safe, and overwrites
//     openapi/openapi.yaml. Source, first match wins:
//       OPENAPI_SPEC_URL   http(s) URL to the raw YAML. GITHUB_TOKEN is sent if set.
//       OPENAPI_SPEC_PATH  local file path.
//       default            ../app-store-technical-docs/docs/open-api/api/openapi.yaml
//
// Both modes set the public server URL, strip details developers do not need, and refuse to
// continue if the spec contains internal details.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { scan } from './public-safety.mjs';
import { exampleOf, resolveRefs } from '../src/lib/schema.ts';
import { MODULES } from './api-modules.mjs';
import { PUBLIC_API_BASE_URL, PUBLIC_AUTH_BASE_URL } from './api-config.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const committedFile = path.join(root, 'openapi', 'openapi.yaml');
const outDir = path.join(root, 'spec');
const upstreamPath = path.resolve(root, '..', 'app-store-technical-docs', 'docs', 'open-api', 'api', 'openapi.yaml');
const METHODS = ['get', 'post', 'put', 'patch', 'delete'];
const update = process.argv.includes('--update');

async function loadUpstream() {
  const url = process.env.OPENAPI_SPEC_URL;
  if (url) {
    const headers = process.env.GITHUB_TOKEN
      ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: 'application/vnd.github.raw' }
      : {};
    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`fetch ${url} failed: ${res.status} ${res.statusText}`);
    return { text: await res.text(), from: url };
  }
  const file = process.env.OPENAPI_SPEC_PATH ? path.resolve(process.env.OPENAPI_SPEC_PATH) : upstreamPath;
  if (!existsSync(file)) throw new Error(`spec not found at ${file}. Set OPENAPI_SPEC_PATH or OPENAPI_SPEC_URL.`);
  return { text: await readFile(file, 'utf8'), from: file };
}

const src = update
  ? await loadUpstream()
  : { text: await readFile(committedFile, 'utf8'), from: path.relative(root, committedFile) };

const doc = YAML.parse(src.text);
doc.servers = [{ url: PUBLIC_API_BASE_URL }];
// Operations with their own servers are the auth host's (the token endpoint), so they and the
// OAuth token URLs point at the public auth host.
for (const item of Object.values(doc.paths ?? {})) {
  for (const op of Object.values(item ?? {})) {
    if (op && Array.isArray(op.servers)) op.servers = [{ url: PUBLIC_AUTH_BASE_URL }];
  }
}
const oauthFlow = doc.components?.securitySchemes?.oauth2?.flows?.authorizationCode;
if (oauthFlow) {
  oauthFlow.tokenUrl = `${PUBLIC_AUTH_BASE_URL}/oauth/token`;
  oauthFlow.refreshUrl = `${PUBLIC_AUTH_BASE_URL}/oauth/token`;
}
toPublic(doc);
doc.components = componentsOf(doc.paths, doc.components);
const operations = listOperations(doc);
const out = YAML.stringify(doc, { lineWidth: 0 });

const { errors, warnings } = scan(out, 'openapi/openapi.yaml');
warnings.forEach((w) => console.warn(`[sync-openapi] warn ${w}`));
if (errors.length) {
  errors.forEach((e) => console.error(`[sync-openapi] error ${e}`));
  console.error('[sync-openapi] the spec contains internal details; fix it at the source.');
  process.exit(1);
}

const title = `${doc.info?.title} ${doc.info?.version}`;
if (update) {
  await writeFile(committedFile, out);
  console.log(`[sync-openapi] ${title} copied from ${src.from} to openapi/openapi.yaml`);
} else {
  await rm(outDir, { recursive: true, force: true });
  for (const o of operations) await writeJson(`operations/${o.page}.json`, operationSpec(o));
  await writeJson('pages.json', pages());
  await writeJson('scopes.json', scopes());
  await writeJson('testing-tool.json', testingTool());
  console.log(`[sync-openapi] ${title} prepared from ${src.from}, ${operations.length} operations`);
}

async function writeJson(file, data) {
  const target = path.join(outDir, file);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, JSON.stringify(data));
}

// Every operation in sidebar order, with its folder and page (its path under /docs/api/).
function listOperations(doc) {
  const all = Object.entries(doc.paths ?? {}).flatMap(([p, item]) =>
    METHODS.filter((method) => item[method]).map((method) => ({ path: p, item, method, op: item[method] })),
  );
  const folders = MODULES.flatMap((module) =>
    module.folders
      ? module.folders.map((sub) => ({ ...sub, dir: `${module.dir}/${sub.dir}`, module, sub }))
      : [{ ...module, module, sub: null }],
  );
  const fits = (folder, o) =>
    o.op.tags?.length === 1 &&
    o.op.tags[0] === folder.tag &&
    (!folder.path || `${o.path}/`.startsWith(`${folder.path}/`));

  for (const o of all) {
    const where = `${o.method} ${o.path}`;
    if (!o.op.operationId) throw new Error(`${where}: operationId is missing`);
    if (!folders.some((f) => fits(f, o))) {
      throw new Error(`${where}: tags [${o.op.tags ?? ''}] fit no folder in scripts/api-modules.mjs`);
    }
  }
  return folders.flatMap((folder) =>
    all
      .filter((o) => fits(folder, o))
      .map((o) => {
        const slug = slugOf(o.op.operationId);
        return { ...o, folder, slug, page: `${folder.dir}/${slug}` };
      }),
  );
}

// URL segment of an operation's page: getProduct becomes get-product.
function slugOf(operationId) {
  return operationId.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

// The components `node` points at, directly or through other components, and the security schemes.
function componentsOf(node, all) {
  const used = new Set();
  const visit = (n) => {
    if (Array.isArray(n)) return n.forEach(visit);
    if (!n || typeof n !== 'object') return;
    if (typeof n.$ref === 'string' && !used.has(n.$ref)) {
      used.add(n.$ref);
      const [, , kind, name] = n.$ref.split('/');
      visit(all[kind][name]);
    }
    Object.values(n).forEach(visit);
  };
  visit(node);
  return Object.fromEntries(
    Object.entries(all)
      .map(([kind, items]) => [
        kind,
        kind === 'securitySchemes'
          ? items
          : Object.fromEntries(Object.entries(items).filter(([name]) => used.has(`#/components/${kind}/${name}`))),
      ])
      .filter(([, items]) => Object.keys(items).length > 0),
  );
}

// A small spec with one operation and only the components it points at.
function operationSpec({ path: p, item, method, op }) {
  const shared = Object.fromEntries(Object.entries(item).filter(([k]) => !METHODS.includes(k)));
  const paths = { [p]: { ...shared, [method]: op } };
  return {
    openapi: doc.openapi,
    info: { title: doc.info.title, version: doc.info.version },
    servers: op.servers ?? doc.servers,
    paths,
    components: componentsOf(paths, doc.components),
  };
}

function pages() {
  const slugsIn = (dir) => operations.filter((o) => o.folder.dir === dir).map((o) => o.slug);
  return {
    operations: operations.map((o) => o.page),
    folders: MODULES.flatMap((m) =>
      m.folders
        ? [
            { dir: m.dir, label: m.label, pages: m.folders.map((f) => f.dir) },
            ...m.folders.map((f) => ({ dir: `${m.dir}/${f.dir}`, label: f.label, pages: slugsIn(`${m.dir}/${f.dir}`) })),
          ]
        : [{ dir: m.dir, label: m.label, pages: slugsIn(m.dir) }],
    ),
  };
}

// Every scope grouped by the first part of its code, with the endpoints it unlocks.
function scopes() {
  const names = doc.components?.securitySchemes?.oauth2?.flows?.authorizationCode?.scopes ?? {};
  const groups = new Map();
  for (const [code, name] of Object.entries(names)) {
    const id = code.split('.')[0];
    const unlocked = operations.filter((o) => o.op.security?.some((req) => req.oauth2?.includes(code)));
    if (!groups.has(id)) groups.set(id, { id, label: unlocked[0]?.folder.module.label ?? id, scopes: [] });
    groups.get(id).scopes.push({
      code,
      name,
      endpoints: unlocked.map((o) => ({
        method: o.method,
        summary: o.op.summary ?? o.path,
        doc: `/docs/api/${o.page}`,
      })),
    });
  }
  return [...groups.values()];
}

function testingTool() {
  const paramType = (schema) => {
    const type = Array.isArray(schema?.type) ? schema.type.find((t) => t !== 'null') : schema?.type;
    return type === 'array' ? `${paramType(schema.items)}[]` : (type ?? 'string');
  };

  return {
    baseUrl: doc.servers[0].url,
    operations: operations.map((o) => {
      const item = resolveRefs(o.item, doc);
      const op = item[o.method];
      const content = op.requestBody?.content ?? {};
      const form = content['application/x-www-form-urlencoded'];
      const media = content['application/json'] ?? form;
      const body = media && (Object.values(media.examples ?? {})[0]?.value ?? media.example ?? exampleOf(media.schema));
      return {
        id: op.operationId,
        doc: `/docs/api/${o.page}`,
        method: o.method.toUpperCase(),
        path: o.path,
        summary: op.summary ?? o.path,
        module: o.folder.module.label,
        sub: o.folder.sub?.label ?? null,
        baseUrl: op.servers?.[0]?.url ?? null,
        auth: op.security?.length !== 0,
        parameters: [...(item.parameters ?? []), ...(op.parameters ?? [])].map((p) => ({
          name: p.name,
          in: p.in,
          required: Boolean(p.required),
          type: paramType(p.schema),
          description: p.description ?? p.schema?.description ?? '',
          example: p.example ?? p.schema?.example ?? p.schema?.default ?? '',
        })),
        body: media ? JSON.stringify(body, null, 2) : null,
        form: !content['application/json'] && Boolean(form),
      };
    }),
  };
}

// Removes details external developers do not need: regex patterns on fields, and the
// format of merchant_id (treat it as an opaque string).
function toPublic(doc) {
  const strip = (node) => {
    if (Array.isArray(node)) return node.forEach(strip);
    if (!node || typeof node !== 'object') return;
    if (typeof node.pattern === 'string') delete node.pattern;
    Object.values(node).forEach(strip);
  };
  strip(doc);
  const merchantId = doc.components?.schemas?.MerchantId;
  if (merchantId) {
    merchantId.description =
      'The merchant your app acts on. You receive it with the access token from `POST /oauth/token`.';
  }
}
