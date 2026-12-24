import type {ReactNode} from 'react';
import clsx from 'clsx';

const COLORS: Record<string, string> = {
  get: 'bg-fd-accent text-fd-primary',
  post: 'bg-[#e8f5e9] text-[#2e7d32]',
  put: 'bg-[#fef3c7] text-[#b45309]',
  patch: 'bg-[#fef3c7] text-[#b45309]',
  delete: 'bg-[#fdecec] text-[#c62828]',
};

export default function MethodBadge({method, size = 'md'}: {method: string; size?: 'sm' | 'md'}): ReactNode {
  const name = method.toLowerCase();
  return (
    <span
      data-method={name}
      className={clsx(
        'inline-block flex-none whitespace-nowrap rounded px-[0.45rem] py-[0.15rem] text-center font-bold',
        size === 'sm' ? 'min-w-[2.9rem] text-[0.625rem]' : 'min-w-12 text-[0.7rem]',
        COLORS[name],
      )}>
      {name === 'delete' ? 'DEL' : name.toUpperCase()}
    </span>
  );
}
