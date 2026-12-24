import {createFileRoute, Outlet} from '@tanstack/react-router';
import {createServerFn} from '@tanstack/react-start';
import {staticFunctionMiddleware} from '@tanstack/start-static-server-functions';
import {useFumadocsLoader} from 'fumadocs-core/source/client';
import {DocsLayout} from 'fumadocs-ui/layouts/notebook';
import DocsHeader from '@/components/DocsHeader';
import {baseOptions, siteLinks} from '@/lib/layout.shared';
import {source} from '@/lib/source';

export const Route = createFileRoute('/docs')({
  component: Layout,
  loader: () => loader(),
  // The page tree is the same for every page, load it once.
  staleTime: Infinity,
});

const loader = createServerFn({method: 'GET'})
  .middleware([staticFunctionMiddleware])
  .handler(async () => ({
    pageTree: await source.serializePageTree(source.getPageTree()),
  }));

function Layout() {
  const {pageTree} = useFumadocsLoader(Route.useLoaderData());
  const {nav, ...base} = baseOptions();

  return (
    <DocsLayout {...base} nav={{...nav, mode: 'top'}} links={siteLinks} tabs={false} slots={{header: DocsHeader}} tree={pageTree}>
      <Outlet />
    </DocsLayout>
  );
}
