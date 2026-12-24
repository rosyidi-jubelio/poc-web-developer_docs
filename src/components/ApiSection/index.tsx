// One section of an API page (Header, Query, Body, Parameters, Example): a heading that
// the right-hand table of contents lists, and a Show less / Show more toggle.
import {useState, type ReactNode} from 'react';
import clsx from 'clsx';

export default function ApiSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}): ReactNode {
  const [open, setOpen] = useState(true);
  return (
    <section className="mt-5">
      <div className="mb-2 flex items-center justify-between gap-4">
        <h3 id={id} className="mt-0 mb-0 scroll-mt-32 text-base font-bold xl:scroll-mt-24">
          {title}
        </h3>
        <button
          type="button"
          className="inline-flex cursor-pointer items-center gap-1.5 py-1 text-[0.8rem] text-subtle hover:text-fd-primary"
          aria-expanded={open}
          aria-controls={`${id}-content`}
          onClick={() => setOpen(!open)}>
          {open ? 'Show less' : 'Show more'}
          <span
            className={clsx(
              'size-[0.4rem] border-r-[1.5px] border-b-[1.5px] border-current transition-transform duration-250',
              open ? 'translate-y-[20%] -rotate-135' : '-translate-y-[20%] rotate-45',
            )}
            aria-hidden
          />
        </button>
      </div>
      <div
        id={`${id}-content`}
        className={clsx(
          'grid transition-[grid-template-rows,opacity] duration-250',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0',
        )}
        aria-hidden={!open}
        inert={!open}>
        <div className="min-h-0 overflow-hidden">{children}</div>
      </div>
    </section>
  );
}
