import type {BaseLayoutProps, MainItemType} from 'fumadocs-ui/layouts/shared';
import {withBase} from './shared';

export const siteLinks: MainItemType[] = [
  {text: 'Guides', url: '/docs'},
  {text: 'API Reference', url: '/docs/api', active: 'nested-url'},
  {text: 'API Testing', url: '/api-testing'},
  {text: 'Changelog', url: '/docs/changelog'},
];

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <>
          <img src={withBase('/img/logo.svg')} alt="Jubelio" className="h-8" />
          <span className="flex flex-col whitespace-nowrap leading-tight">
            <strong className="font-extrabold">Jubelio App Store</strong>
            <small className="text-[0.8rem] font-semibold text-fd-primary">Developers</small>
          </span>
        </>
      ),
    },
    themeSwitch: {enabled: false},
  };
}
