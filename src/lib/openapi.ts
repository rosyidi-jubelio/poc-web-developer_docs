import {createElement} from 'react';
import {createOpenAPI} from 'fumadocs-openapi/server';
import type {LoaderPlugin, MetaData, StaticSource} from 'fumadocs-core/source';
import MethodBadge from '@/components/MethodBadge';
import {toApiOperation} from './api-operation';
// Written by `npm run sync:spec` from the OpenAPI spec.
import pages from '../../spec/pages.json';

const openapi = createOpenAPI({
  input: Object.fromEntries(pages.operations.map((page) => [page, `spec/operations/${page}.json`])),
});

// One page per operation, at /docs/api/<module>/<sub-module>/<operation>.
export const openapiPages = await openapi.staticSource({
  baseDir: 'api',
  per: 'operation',
  name: ({schemaId}) => schemaId,
});

// Sidebar labels and order of the module folders.
const meta = (dir: string, data: MetaData) => ({type: 'meta' as const, path: `api/${dir}meta.json`, data});

export const apiMetas = {
  files: [
    meta('', {
      title: 'API Reference',
      root: true,
      pages: ['index', ...pages.folders.map((f) => f.dir).filter((dir) => !dir.includes('/'))],
    }),
    ...pages.folders.map((f) => meta(`${f.dir}/`, {title: f.label, pages: f.pages})),
  ],
} satisfies StaticSource<{metaData: MetaData; pageData: never}>;

// Shows the method before the label of API pages in the sidebar.
export const methodBadges: LoaderPlugin = {
  name: 'method-badges',
  transformPageTree: {
    file(node, filePath) {
      const file = filePath ? this.storage.read(filePath) : undefined;
      const data = file?.format === 'page' ? (file.data as {_openapi?: {method?: string}}) : undefined;
      const method = data?._openapi?.method;
      return method ? {...node, icon: createElement(MethodBadge, {method, size: 'sm'})} : node;
    },
  },
};

// The page of an operation, for src/components/ApiOperation.
export async function getApiOperation(slugs: string[]) {
  const {bundled} = await openapi.getSchema(slugs.slice(1).join('/'));
  return toApiOperation(bundled as never);
}
