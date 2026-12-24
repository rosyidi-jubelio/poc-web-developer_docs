import type {ReactNode} from 'react';
import Link from 'fumadocs-core/link';
import {siteTagline, withBase} from '@/lib/shared';
import styles from './styles.module.css';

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
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <Link href="/" className={styles.brandLink}>
              <img src={withBase('/img/logo.svg')} alt="Jubelio" width={26} height={26} />
              <span>
                <strong>Jubelio App Store</strong>
                <small>Developers</small>
              </span>
            </Link>
            <p>
              {siteTagline}. Guides, API reference and tools for building apps that merchants install from the
              Jubelio App Store.
            </p>
          </div>
          <nav className={styles.columns} aria-label="Footer">
            {columns.map((column) => (
              <div key={column.title} className={styles.column}>
                <h3>{column.title}</h3>
                <ul>
                  {column.items.map((item) => (
                    <li key={item.label}>
                      <Link href={item.to}>{item.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className={styles.bottom}>
          <span>© {new Date().getFullYear()} Jubelio. All rights reserved.</span>
          <a href="https://jubelio.com">jubelio.com</a>
        </div>
      </div>
    </footer>
  );
}
