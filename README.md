# Jubelio App Store Developers (POC)

Public documentation for developers building apps on the Jubelio App Platform, built with
[Fumadocs](https://fumadocs.dev/) 17 and `fumadocs-openapi` on
[TanStack Start](https://tanstack.com/start), and exported as a static site.
Target domain: `developers.jubelio.com`.

## Requirements

- Node.js 22.19 or newer

## Run and build

```bash
npm install
npm start          # dev server on http://localhost:3000
npm run build      # static site in dist/client/
npm run serve      # serve dist/client/ locally
```

`npm start` and `npm run build` first run `sync:spec`, which prepares the committed spec.
`npm run build` also runs `check:public` before the build and `check:links` after it.

| Script | What it does |
| ------ | ------------ |
| `update:spec` | Copies the spec from its source into `openapi/openapi.yaml`. Run by hand, then commit. |
| `sync:spec` | Prepares `openapi/openapi.yaml` for the site, writing derived files to `spec/`. |
| `check:public` | Fails if hand-written content contains internal details or the em-dash character. |
| `check:links` | Fails if a built page points at a page, heading, script, style or image that does not exist. |
| `typecheck` | Runs `tsc`. |

## Deploy to GitHub Pages

`.github/workflows/jekyll-gh-pages.yml` builds the site and deploys it to GitHub Pages on every
push to `main` (or by hand from the Actions tab). Despite the file name, it does not use Jekyll.

One-time setup: **Settings > Pages > Build and deployment > Source: GitHub Actions**. No secrets
are needed, since the build uses the committed spec in `openapi/openapi.yaml`.

The workflow passes the Pages URL and path to the build (`SITE_URL`, `BASE_URL`), so the site
works under `https://<owner>.github.io/<repo>/`. To try the same build locally:

```bash
BASE_URL=/poc-web-developer_docs npm run build
mkdir -p /tmp/site && cp -R dist/client /tmp/site/poc-web-developer_docs
npx serve /tmp/site   # open http://localhost:3000/poc-web-developer_docs
```

When the site moves to its own domain, add the domain in the Pages settings; `BASE_URL` then
becomes `/` automatically.

## Spec

The site is built from **`openapi/openapi.yaml`**, a committed, public-safe copy of the Open API
spec. Its source of truth is `docs/open-api/api/openapi.yaml` in the `app-store-technical-docs`
repository. Builds (local and CI) only read the committed copy, so they need no access to that
repository.

When the source spec changes, refresh the copy and commit it:

```bash
npm run update:spec
git add openapi/openapi.yaml
git commit -m "docs: update OpenAPI spec"
```

`update:spec` reads the first source that is set:

| Variable | Use |
| -------- | --- |
| `OPENAPI_SPEC_URL` | An http(s) URL to the raw YAML. If `GITHUB_TOKEN` is set it is sent as a bearer token. |
| `OPENAPI_SPEC_PATH` | A local file path. |
| (default) | `../app-store-technical-docs/docs/open-api/api/openapi.yaml`, a sibling checkout. |

Before writing the copy, `scripts/sync-openapi.mjs`:

1. Replaces `servers` with the public base URL from `PUBLIC_API_BASE_URL`
   (default in `scripts/api-config.mjs`, currently the staging host
   `https://kong.rnd.jubelio.io/openapi/v1` until production is ready; also
   update the example in `docs/getting-started/first-api-call.md` when it changes). Other
   servers in the source spec, such as local, are not published.
2. Removes details external developers do not need: every regex `pattern` on fields, and the
   format description of `merchant_id` (it is shown as a plain string).
3. Removes components that no endpoint uses, and stops if an endpoint fits no folder in
   `scripts/api-modules.mjs`.
4. Scans the result with `scripts/public-safety.mjs` and stops if it finds internal details
   (internal identifiers, internal headers, service or host names, storage names) or the em-dash
   character. Fix those in the source spec, not here. The word "tenant" only produces a warning,
   since the public term is "merchant".

`sync:spec` (run by `start` and `build`) applies the same steps to the committed copy, then
writes the derived files to `spec/` (gitignored). The API reference pages are generated from them
at build time, without writing files.

## API modules

The API reference mirrors the Open API modules. `scripts/api-modules.mjs` lists the folders in
sidebar order. A folder takes the operations with its `tag`. Finance has one tag for everything, so
its folders also set a `path`:

```
/docs/api/
  auth/                    Authentication
  merchant/                Merchant
  catalogue/products/      Catalogue > Products
  catalogue/prices/        Catalogue > Prices
  catalogue/categories/    Catalogue > Categories
  catalogue/category-mappings/   Catalogue > Category mappings
  catalogue/channel-categories/  Catalogue > Channel categories
  catalogue/promotions/    Catalogue > Promotions
  wms/locations/           WMS > Locations
  wms/orders/              WMS > Orders
  wms/picking/             WMS > Picking
  wms/packing/             WMS > Packing
  wms/shipments/           WMS > Shipments
  wms/inbound/             WMS > Inbound
  wms/putaway/             WMS > Putaway
  wms/outbound/            WMS > Outbound
  finance/invoices/        Finance > Invoices
  finance/...              Finance > Sales returns, Bills, Payments, Contacts, Assets, ...
  finance/accounts/        Finance > Accounts
  finance/journals/        Finance > Journals
  reference/               Reference
```

An operation that fits no folder fails the sync, so new modules are not published by accident. To
add a module or a Finance path, add its folder to the list.

`sync:spec` writes these files to `spec/`:

| File | Used by |
| ---- | ------- |
| `operations/` | API pages: one small spec per operation, holding only the schemas it uses |
| `pages.json` | `src/lib/openapi.ts` and `vite.config.ts`: the API pages and sidebar folders |
| `scopes.json` | The Scopes page |
| `testing-tool.json` | The API testing tool, the only page that loads it |

## Layout

```
content/docs/
  (guides)/                Guides, served under /docs; meta.json files set the sidebar order
  api/index.md             API reference landing page (/docs/api)
openapi/
  openapi.yaml             Committed public copy of the spec (npm run update:spec)
public/                    Logo and favicon
scripts/
  sync-openapi.mjs         Spec update, preparation and split per operation
  api-modules.mjs          API reference folders and their order
  check-public.mjs         Public-safety check for hand-written content
  check-links.mjs          Link check of the built site
  public-safety.mjs        Shared list of blocked terms
spec/                      Derived files, gitignored
src/
  routes/                  Pages: home, docs, API testing tool, search index, 404
  lib/openapi.ts           API reference pages and sidebar
  lib/api-operation.ts     What an API page shows of an operation
  lib/schema.ts            Schema helpers, also used by sync-openapi.mjs
  lib/source.ts            Guides and API reference combined
  components/              API page, scope table, Mermaid, footer, API testing tool parts
  components/ui/           shadcn components
source.config.ts           Markdown plugins (Mermaid, `:::info[Title]` callouts)
vite.config.ts             Build, base path and the list of pages to export
```

## Theme

The look follows the Jubelio Dev Console (`web-developer_console`): Nunito Sans, primary
`#4b68ef`, navy text `#163a50`, the light blue app surface, a white header and a
light primary tint for the active sidebar item. Light mode only, like the Dev Console. The tokens
live at the top of `src/styles/app.css`; when the Dev Console tokens in `src/app/styles/globals.css` change,
update them there. The logo and favicon are copied from the Dev Console `public/` folder.

Components are styled with Tailwind. The API testing tool uses shadcn with the same style as the
Dev Console (`base-nova`, on Base UI); add a component with `npx shadcn@latest add <name>`. The
navbar, sidebar and search come from Fumadocs, which reads the same theme tokens.

### API reference pages

`src/lib/api-operation.ts` turns an operation of the spec into what its page shows, and
`src/components/ApiOperation` renders it: required scope, URL and a link to the API testing tool,
then the description, the request and the success response. Fields are listed in Properties / Type /
Description tables (`src/components/SchemaTable`). Error responses are left out because they share
the format described in the API overview. `fumadocs-openapi` only reads the spec and creates the
pages.

An example without a value in the spec is built from the schema, using each field's `example`. Set
`example` on fields in the spec to get realistic values.

### API testing tool

`/api-testing` (`src/routes/api-testing.tsx`) is a separate page for sending real requests: pick
an endpoint, enter an access token and merchant ID, fill parameters and body, and see the
response. `sync:spec` writes its endpoint list to `spec/testing-tool.json`. API pages link to it
with `?op=<operationId>`. The token is kept in page memory only.

The tool calls the API from the browser, so the API must allow requests from the portal's origin
(CORS), or requests must go through a proxy. Set `API_TESTING_BASE_URL` at build time to point the
tool at that proxy; otherwise it uses the server URL from the spec.

```bash
API_TESTING_BASE_URL=https://<proxy-host>/openapi/v1 npm run build
```

## Writing rules

- Write for external developers: the flow and how to call the API, nothing more. Do not
  explain token formats or internal behavior.
- Public and English only. Apps only ever see `merchant_id`. Do not mention internal
  identifiers, service names, infrastructure, table or key names, or internal repo paths.
- Do not use the em-dash character.
- `npm run check:public` enforces part of this. Review still matters.
