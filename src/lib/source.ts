import {loader} from 'fumadocs-core/source';
import {docs} from './collections';
import {apiMetas, methodBadges, openapiPages} from './openapi';

export const source = loader(
  {
    docs: docs.toFumadocsSource(),
    openapi: openapiPages,
    apiMetas,
  },
  {
    baseUrl: '/docs',
    plugins: [methodBadges],
  },
);
