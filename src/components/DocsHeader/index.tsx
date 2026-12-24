// Top bar of the docs, with the buttons that open and close the sidebar.
import type {ComponentProps, ReactNode} from 'react';
import {useNotebookLayout} from 'fumadocs-ui/layouts/notebook';
import TopBar, {barButton} from '@/components/TopBar';

export default function DocsHeader(props: ComponentProps<'header'>): ReactNode {
  const {slots} = useNotebookLayout();
  const icon = (
    <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M9 3v18" />
    </svg>
  );

  return (
    <TopBar
      id="nd-subnav"
      {...props}
      slots={slots}
      className="top-(--fd-docs-row-1) [grid-area:header] layout:[--fd-header-height:--spacing(16)]">
      <slots.sidebar.trigger className={`${barButton} md:hidden`}>{icon}</slots.sidebar.trigger>
      {/* Stays at the top of the sidebar, in the same place when the sidebar is closed. */}
      <slots.sidebar.collapseTrigger className={`${barButton} absolute start-3 top-full mt-2 max-md:hidden`}>
        {icon}
      </slots.sidebar.collapseTrigger>
    </TopBar>
  );
}
