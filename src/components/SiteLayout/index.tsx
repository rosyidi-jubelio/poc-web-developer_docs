// Layout of the pages outside the docs: top navigation and footer.
import type {ReactNode} from 'react';
import {HomeLayout} from 'fumadocs-ui/layouts/home';
import Footer from '@/components/Footer';
import {baseOptions, siteLinks} from '@/lib/layout.shared';

export default function SiteLayout({children}: {children: ReactNode}): ReactNode {
  return (
    <HomeLayout {...baseOptions()} links={siteLinks}>
      {children}
      <Footer />
    </HomeLayout>
  );
}
