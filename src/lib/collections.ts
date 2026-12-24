// The browser runs this module too, so it must not import server-only code such as src/lib/openapi.ts.
import {defineDocs} from 'fumadocs-mdx/macro';

export const docs = defineDocs({
  dir: 'content/docs',
});

export const docsClient = docs.client();
