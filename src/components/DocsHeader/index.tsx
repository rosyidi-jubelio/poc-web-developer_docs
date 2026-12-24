// Top bar of the docs: one row with the logo and links on the left and search on the right,
// the same as the pages outside the docs. The background is wider than the bar so that it reaches
// the edges of wide screens.
import type {ComponentProps, ReactNode} from 'react';
import {usePathname} from 'fumadocs-core/framework';
import Link from 'fumadocs-core/link';
import {useNotebookLayout} from 'fumadocs-ui/layouts/notebook';
import {siteLinks} from '@/lib/layout.shared';

function activeUrl(pathname: string) {
  if (pathname === '/docs/api' || pathname.startsWith('/docs/api/')) return '/docs/api';
  return pathname === '/docs/changelog' ? pathname : '/docs';
}

export default function DocsHeader(props: ComponentProps<'header'>): ReactNode {
  const {slots} = useNotebookLayout();
  const active = activeUrl(usePathname());
  const icon = (
    <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M9 3v18" />
    </svg>
  );
  const button = 'rounded-md p-2 text-fd-muted-foreground transition-colors hover:bg-fd-accent';

  return (
    <header
      id="nd-subnav"
      {...props}
      className="sticky top-(--fd-docs-row-1) z-30 flex h-16 items-center gap-6 px-4 before:absolute before:-inset-x-[100vw] before:inset-y-0 before:-z-10 before:bg-fd-background before:shadow-[0_4px_20px_rgba(0,0,0,0.1)] [grid-area:header] layout:[--fd-header-height:--spacing(16)] md:px-10">
      {slots.navTitle && <slots.navTitle className="inline-flex items-center gap-2.5" />}
      <nav className="flex items-center gap-6 max-lg:hidden">
        {siteLinks.map((link) => (
          <Link
            key={link.url}
            href={link.url}
            data-active={link.url === active}
            className="text-sm font-semibold transition-colors hover:text-fd-primary data-[active=true]:text-fd-primary">
            {link.text}
          </Link>
        ))}
      </nav>
      <div className="flex flex-1 items-center justify-end gap-2">
        {slots.searchTrigger && (
          <>
            <slots.searchTrigger.full className="w-full max-w-60 rounded-xl ps-2.5 max-md:hidden" />
            <slots.searchTrigger.sm className="p-2 md:hidden" />
          </>
        )}
        <slots.sidebar.trigger className={`${button} md:hidden`}>{icon}</slots.sidebar.trigger>
      </div>
      {/* Stays at the top of the sidebar, in the same place when the sidebar is closed. */}
      <slots.sidebar.collapseTrigger className={`${button} absolute start-3 top-full mt-2 max-md:hidden`}>
        {icon}
      </slots.sidebar.collapseTrigger>
    </header>
  );
}
