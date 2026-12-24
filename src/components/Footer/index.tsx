import type {ReactNode} from 'react';
import Link from 'fumadocs-core/link';
import {siteTagline, withBase} from '@/lib/shared';

const columns = [
  {
    title: 'Get started',
    items: [
      {label: 'Introduction', to: '/docs'},
      {label: 'Create an app', to: '/docs/getting-started/create-an-app'},
      {label: 'First API call', to: '/docs/getting-started/first-api-call'},
    ],
  },
  {
    title: 'Build',
    items: [
      {label: 'Authentication', to: '/docs/authentication'},
      {label: 'Webhooks', to: '/docs/webhooks'},
      {label: 'Embedded apps', to: '/docs/embedded-apps'},
    ],
  },
  {
    title: 'Reference',
    items: [
      {label: 'API Reference', to: '/docs/api'},
      {label: 'API Testing Tool', to: '/api-testing'},
      {label: 'Changelog', to: '/docs/changelog'},
    ],
  },
];

export default function Footer(): ReactNode {
  return (
    <footer className="bg-[#303846] text-[0.82rem] text-[#c3c8d0]">
      <div className="mx-auto max-w-7xl px-4 pt-7 lg:px-[2.625rem] lg:pt-8">
        <div className="grid gap-6 pb-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-12">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5 text-white">
              <img src={withBase('/img/logo.svg')} alt="Jubelio" width={26} height={26} />
              <span className="flex flex-col leading-[1.15]">
                <strong className="text-[0.95rem] font-bold">Jubelio App Store</strong>
                <small className="text-[0.8rem] text-[#a5b4fc]">Developers</small>
              </span>
            </Link>
            <p className="mt-2.5 max-w-80 text-[0.8rem] leading-normal text-[#9aa1ad]">
              {siteTagline}. Guides, API reference and tools for building apps that merchants install from the
              Jubelio App Store.
            </p>
          </div>
          <nav className="grid grid-cols-2 gap-x-8 gap-y-5 md:grid-cols-3" aria-label="Footer">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="mb-2 text-[0.7rem] font-bold tracking-[0.06em] text-white uppercase">{column.title}</h3>
                <ul className="space-y-1">
                  {column.items.map((item) => (
                    <li key={item.label}>
                      <Link href={item.to} className="transition-colors hover:text-white">{item.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-3.5 pb-4 text-xs text-[#9aa1ad]">
          <span>© {new Date().getFullYear()} Jubelio. All rights reserved.</span>
          <a href="https://jubelio.com" className="text-[#c3c8d0] transition-colors hover:text-white">jubelio.com</a>
        </div>
      </div>
    </footer>
  );
}
