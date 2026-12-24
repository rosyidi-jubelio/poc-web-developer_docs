import {createRootRoute, HeadContent, Outlet, Scripts} from '@tanstack/react-router';
import {RootProvider} from 'fumadocs-ui/provider/tanstack';
import appCss from '@/styles/app.css?url';
import SearchDialog from '@/components/search';
import {siteTitle, withBase} from '@/lib/shared';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {charSet: 'utf-8'},
      {name: 'viewport', content: 'width=device-width, initial-scale=1'},
      {title: siteTitle},
    ],
    links: [
      {rel: 'stylesheet', href: appCss},
      {rel: 'icon', href: withBase('/img/favicon.ico')},
      {rel: 'apple-touch-icon', href: withBase('/img/apple-touch-icon.png')},
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="flex flex-col min-h-screen">
        <RootProvider search={{SearchDialog}} theme={{enabled: false}}>
          <Outlet />
        </RootProvider>
        <Scripts />
      </body>
    </html>
  );
}
