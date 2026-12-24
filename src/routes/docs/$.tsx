import {Suspense, use} from 'react';
import {createFileRoute, notFound} from '@tanstack/react-router';
import {createServerFn} from '@tanstack/react-start';
import {staticFunctionMiddleware} from '@tanstack/start-static-server-functions';
import type {TOCItemType} from 'fumadocs-core/toc';
import {DefaultNotFound} from 'fumadocs-ui/layouts/home/not-found';
import {DocsBody, DocsPage, DocsTitle} from 'fumadocs-ui/layouts/notebook/page';
import ApiOperation from '@/components/ApiOperation';
import {mdxComponents} from '@/components/mdx';
import {docsClient} from '@/lib/collections';
import {operationToc, type Operation} from '@/lib/api-operation';
import {getApiOperation} from '@/lib/openapi';
import {pageMeta} from '@/lib/shared';
import {source} from '@/lib/source';

export const Route = createFileRoute('/docs/$')({
  component: Page,
  notFoundComponent: NotFound,
  loader: async ({params, parentMatchPromise}) => {
    const slugs = (params._splat ?? '').split('/').filter(Boolean);
    // The data of an unknown page is a missing file on the static site, so look it up first.
    const tree = (await parentMatchPromise).loaderData?.pageTree.data;
    const url = ['/docs', ...slugs].join('/');
    if (tree && !tree.includes(`"url":${JSON.stringify(url)}`)) throw notFound();
    const data = await loader({data: slugs});
    if (data.type === 'docs') await docsClient.getPage(data.path)?.preload();
    return data;
  },
  head: ({loaderData}) => ({
    meta: loaderData ? pageMeta(loaderData.title, loaderData.description) : [],
  }),
});

const loader = createServerFn({method: 'GET'})
  .validator((slugs: string[]) => slugs)
  .middleware([staticFunctionMiddleware])
  .handler(async ({data: slugs}) => {
    const page = source.getPage(slugs);
    if (!page) throw notFound();
    const title = page.data.title ?? '';
    const description = page.data.description;

    if (page.type === 'openapi') {
      // Sent as text: example values are too open for the server function's type check.
      return {type: 'openapi' as const, title, description, operation: JSON.stringify(await getApiOperation(slugs))};
    }
    return {type: 'docs' as const, title, description, path: page.path};
  });

// Inside DocsPage, so that it takes the place of a page and the sidebar stays.
function NotFound() {
  return (
    <DocsPage footer={{enabled: false}}>
      <DefaultNotFound />
    </DocsPage>
  );
}

const titleClass = 'text-[1.875rem] font-extrabold';

function Guide({path, title}: {path: string; title: string}) {
  const page = docsClient.getPage(path);
  if (!page) throw new Error(`unknown page: ${path}`);
  const {toc, _exports} = use(page.load());
  // Headings that a component of the page renders, see ScopeTable.
  const extraToc = (_exports.extraToc ?? []) as TOCItemType[];
  const MDX = page.body;

  return (
    <DocsPage footer={pager} toc={[...toc, ...extraToc]}>
      <DocsTitle className={titleClass}>{title}</DocsTitle>
      <DocsBody>
        <MDX components={mdxComponents} />
      </DocsBody>
    </DocsPage>
  );
}

// Previous always sits on the left half and Next on the right half, also when only one is shown.
const pager = {className: 'grid-cols-2 @lg:[&>.text-end]:col-start-2'};

function Page() {
  const data = Route.useLoaderData();

  if (data.type === 'openapi') {
    const operation = JSON.parse(data.operation) as Operation;
    return (
      <DocsPage footer={pager} toc={operationToc(operation)} breadcrumb={{includePage: true}}>
        <DocsTitle className={titleClass}>{data.title}</DocsTitle>
        <DocsBody>
          <ApiOperation key={operation.id} operation={operation} />
        </DocsBody>
      </DocsPage>
    );
  }
  return (
    <Suspense>
      <Guide path={data.path} title={data.title} />
    </Suspense>
  );
}
