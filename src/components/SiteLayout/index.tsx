// Layout of the pages outside the docs: the top bar, with a menu on small screens, and the footer.
import {useState, type ReactNode} from 'react';
import {Menu} from 'lucide-react';
import {HomeLayout, useHomeLayout} from 'fumadocs-ui/layouts/home';
import Footer from '@/components/Footer';
import TopBar, {barButton, SiteLinks} from '@/components/TopBar';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {baseOptions} from '@/lib/layout.shared';

function SiteHeader(): ReactNode {
  const {slots} = useHomeLayout();
  const [open, setOpen] = useState(false);
  return (
    // As wide as the docs layout, so that nothing moves between the two.
    <TopBar slots={slots} className="top-0 mx-auto w-full max-w-[97rem]">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className={`${barButton} cursor-pointer lg:hidden`} aria-label="Menu">
          <Menu aria-hidden className="size-4.5" />
        </PopoverTrigger>
        <PopoverContent align="end" className="w-52 gap-0">
          <SiteLinks className="rounded-md px-2.5 py-2 hover:bg-accent" onClick={() => setOpen(false)} />
        </PopoverContent>
      </Popover>
    </TopBar>
  );
}

export default function SiteLayout({children}: {children: ReactNode}): ReactNode {
  return (
    <HomeLayout {...baseOptions()} slots={{header: SiteHeader}} className="overflow-x-clip">
      {children}
      <Footer />
    </HomeLayout>
  );
}
