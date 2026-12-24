// The top bar of every page: logo and links on the left, search and `children` on the right.
// The background is wider than the bar so that it reaches the edges of wide screens.
import type {ComponentProps, ReactNode} from 'react';
import {cn} from 'cn';
import {usePathname} from 'fumadocs-core/framework';
import Link from 'fumadocs-core/link';
import type {useHomeLayout} from 'fumadocs-ui/layouts/home';
import {siteLinks} from '@/lib/layout.shared';

type Slots = Pick<ReturnType<typeof useHomeLayout>['slots'], 'navTitle' | 'searchTrigger'>;

export const barButton = 'rounded-md p-2 text-fd-muted-foreground transition-colors hover:bg-fd-accent';

function activeUrl(pathname: string) {
  if (pathname === '/docs/api' || pathname.startsWith('/docs/api/')) return '/docs/api';
  if (siteLinks.some((link) => link.url === pathname)) return pathname;
  return pathname.startsWith('/docs/') ? '/docs' : null;
}

export function SiteLinks({className, onClick}: {className?: string; onClick?: () => void}): ReactNode {
  const active = activeUrl(usePathname());
  return siteLinks.map((link) => (
    <Link
      key={link.url}
      href={link.url}
      data-active={link.url === active}
      onClick={onClick}
      className={cn(
        'text-sm font-semibold transition-colors hover:text-fd-primary data-[active=true]:text-fd-primary',
        className,
      )}>
      {link.text}
    </Link>
  ));
}

export default function TopBar({
  slots,
  className,
  children,
  ...props
}: ComponentProps<'header'> & {slots: Slots}): ReactNode {
  return (
    <header
      {...props}
      className={cn(
        'sticky z-30 flex h-16 items-center gap-6 px-4 before:absolute before:-inset-x-[100vw] before:inset-y-0 before:-z-10 before:bg-fd-background before:shadow-[0_4px_20px_rgba(0,0,0,0.1)] md:px-10',
        className,
      )}>
      {slots.navTitle && <slots.navTitle className="inline-flex items-center gap-2.5" />}
      <nav className="flex items-center gap-6 max-lg:hidden">
        <SiteLinks />
      </nav>
      <div className="flex flex-1 items-center justify-end gap-2">
        {slots.searchTrigger && (
          <>
            <slots.searchTrigger.full className="w-full max-w-60 rounded-xl ps-2.5 max-md:hidden" />
            <slots.searchTrigger.sm className="p-2 md:hidden" />
          </>
        )}
        {children}
      </div>
    </header>
  );
}
